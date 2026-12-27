import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { isVeteran, onboardingView, ONBOARDING_STEPS } from '../client/onboarding.js'
import { remember, recall, forgetEntity, speechFact } from '../server/memories.js'
import { residents } from '../client/quests.js'
import { portals, localObjects, dist, clear, nearby } from '../client/world.js'
import { lessonGuide, startJournal } from '../client/startTrail.js'
import { restPanel } from '../client/records.js'
import { fishing } from '../client/land.js'
import { t } from '../client/i18n.js'

test('Onboarding path shows automatically for new and low-progress characters, hides for veterans, and awards rewards once', () => {
  const g = new Game()
  const p = g.create('tok_new', 'Neuling')
  const inbox = []
  const s = g.login('tok_new', (m) => {
    inbox.push(m)
    return true
  })

  // Fresh character is not a veteran and sees all steps.
  assert.equal(isVeteran(p, g.db.homes, g.db.boats), false)
  const initial = onboardingView(p, g.db.homes, g.db.boats)
  assert.ok(initial && initial.total === 18 && initial.doneCount === 0)

  // Low-progress existing character (e.g. total skill rank 6, 1 quest) STILL sees onboarding.
  p.skills.wood = 4
  p.skills.blade = 2
  p.lastOrder = { mira: 'wood' }
  assert.equal(isVeteran(p, g.db.homes, g.db.boats), false)
  assert.ok(onboardingView(p, g.db.homes, g.db.boats))

  // Veteran character (total skill rank >= 15 OR >= 2 completed orders OR crown stage >= 1 OR guild/house) does NOT see it.
  const vet = g.create('tok_vet', 'AlterHase')
  vet.skills.blade = 10
  vet.skills.magic = 6
  assert.equal(isVeteran(vet, g.db.homes, g.db.boats), true)
  assert.equal(onboardingView(vet, g.db.homes, g.db.boats), null)

  // Completing steps marks them done without mutating bag until claimed; claiming grants reward exactly once.
  const goldBefore = p.bag.gold || 0
  assert.equal(g.completeOnboarding(p, 'talk'), true)
  assert.equal(g.completeOnboarding(p, 'talk'), false) // idempotent
  assert.equal(p.bag.gold, goldBefore) // untouched until explicit claim!

  g.handle(s, { op: 'onboarding', action: 'claim', id: 'talk' })
  assert.equal(p.bag.gold, goldBefore + 15)
  g.handle(s, { op: 'onboarding', action: 'claim', id: 'talk' }) // double claim prevented!
  assert.equal(p.bag.gold, goldBefore + 15)

  // Complete remaining steps and claim all.
  for (const { id: step } of ONBOARDING_STEPS) g.completeOnboarding(p, step)
  g.handle(s, { op: 'onboarding', action: 'claim' })
  assert.equal(p.onboarding.done, true)
  assert.equal(onboardingView(p, g.db.homes, g.db.boats), null)
  assert.equal(p.bag.gold, goldBefore + 15 + 15 + 25 + 20 + 40)

  // A dismissed guide can still be reopened when the final reward is outstanding.
  delete p.onboarding.claimed.talk
  p.onboarding.done = false
  g.handle(s, { op: 'onboarding', action: 'dismiss' })
  assert.match(startJournal(p, null), /data-guide="resume"/)
  g.handle(s, { op: 'onboarding', action: 'resume' })
  assert.equal(onboardingView(p).unclaimed, 1)

  // Dismiss hides onboarding for another beginner.
  const p2 = g.create('tok_d', 'Eilig')
  const s2 = g.login('tok_d', () => true)
  assert.ok(onboardingView(p2, g.db.homes, g.db.boats))
  g.handle(s2, { op: 'onboarding', action: 'dismiss' })
  assert.equal(onboardingView(p2, g.db.homes, g.db.boats), null)
  assert.equal(g.completeOnboarding(p2, 'gather'), false)
})

test('Real gameplay actions (Mira greeting, gathering, killing, spellcasting, dungeon portal) trigger onboarding steps', () => {
  const g = new Game()
  const p = g.create('tok_play', 'Abenteurer')
  const s = g.login('tok_play', () => true)

  // 1) Open dialogue with Mira -> 'talk'
  const mira = g.quests.people.find((o) => o.id === 'mira')
  p.x = mira.x + 1
  p.z = mira.z
  g.dialogue.handle(s, { npc: 'mira', action: 'open' })
  assert.equal(p.onboarding?.steps?.talk, true)

  // Only picking a real plant completes this task.
  g.quests.collect(p, 'wood', 1)
  assert.ok(!p.onboarding.steps.gather)
  const plant = localObjects(p).find((o) => o.type === 'herb')
  Object.assign(p, { x: plant.x, z: plant.z })
  g.gatherRoll = () => 0
  for (let i = 0; i < 2; i++) {
    g.now += 1000
    g.handle(s, { op: 'act', key: 0, id: plant.id })
  }
  assert.equal(p.onboarding.steps.gather, true)

  // 3) Slay creature -> 'combat'
  g.quests.victory(p, { type: 'wolf', x: 50, z: 50 })
  assert.equal(p.onboarding?.steps?.combat, true)

  // 4) Cast a spell -> 'magic'
  g.now += 1000
  p.book = ['heal']
  p.bag.herb = 5
  p.mp = 50
  g.handle(s, { op: 'weapon', item: 'magic' })
  g.handle(s, { op: 'cast', spell: 'heal' })
  assert.equal(p.onboarding?.steps?.magic, true)

  // 5) Enter dungeon portal -> 'dungeon'
  g.now += 2000
  const gate = portals.find((o) => o.id === 'crypt-in') || portals[0]
  p.x = gate.x
  p.z = gate.z
  g.handle(s, { op: 'act', key: 0, id: gate.id })
  assert.equal(p.onboarding?.steps?.dungeon, true)
})

test('Cross-session long-term memory stores up to 5 deduplicated facts per NPC/AI, injects into prompts and respects forget', async () => {
  const seenPrompts = []
  const fakeReply = async (messages) => {
    seenPrompts.push(messages)
    return 'Schön dich wiederzusehen, mein Freund!'
  }
  const g = new Game(undefined, {}, undefined, fakeReply)
  const p = g.create('tok_mem', 'Liora')
  const s = g.login('tok_mem', () => true)

  // Store 6 facts -> keeps newest 5, deduplicates repeats, skips trivial greetings.
  assert.equal(speechFact('Hallo!'), '')
  assert.match(speechFact('Ich suche den Weg in die Aschengruft.'), /^Sprach über:/)

  for (let i = 1; i <= 6; i++) remember(g, p.id, 'npc:mira', 'Erinnerung Nummer ' + i)
  remember(g, p.id, 'npc:mira', 'Erinnerung Nummer 3') // duplicate moves to newest
  const list = recall(g, p.id, 'npc:mira')
  assert.equal(list.length, 5)
  assert.equal(list[4], 'Erinnerung Nummer 3')
  assert.ok(!list.includes('Erinnerung Nummer 1'))

  // Persists across Game reload!
  const g2 = new Game(JSON.parse(JSON.stringify(g.db)), {}, undefined, fakeReply)
  assert.deepEqual(recall(g2, p.id, 'npc:mira'), list)

  // Prompt sent to NPC model includes ErinnerungenAnReisenden!
  const s2 = g2.login('tok_mem', () => true)
  const mira = g2.quests.people.find((o) => o.id === 'mira')
  s2.p.x = mira.x + 1
  s2.p.z = mira.z
  await g2.dialogue.handle(s2, { npc: 'mira', action: 'say', text: 'Erinnerst du dich noch an unsere Gespräche?' })
  assert.equal(seenPrompts.length, 1)
  assert.ok(seenPrompts[0][0].content.includes('ErinnerungenAnReisenden'))
  assert.ok(seenPrompts[0][0].content.includes('Erinnerung Nummer 3'))
  // New speech topic was automatically remembered!
  assert.ok(recall(g2, p.id, 'npc:mira').some((m) => m.includes('Erinnerst du dich')))

  // Explicit forget clears memories for that NPC cleanly.
  await g2.dialogue.handle(s2, { npc: 'mira', action: 'forget' })
  assert.deepEqual(recall(g2, p.id, 'npc:mira'), [])
  assert.ok(residents.some((r) => r.id === 'mira'))
})

test('Startpfad speichert Auslassen und Nachholen pro Figur und wahrt einmalige Prämien alter Spielstände', () => {
  const g = new Game(),
    p = g.create('a', 'Fenja'),
    s = g.login('a', () => true)
  const other = g.create('b', 'Bela')
  const send = (action, id) => g.handle(s, { op: 'onboarding', action, id })
  send('skip', 'combat')
  assert.equal(onboardingView(p).current.id, 'talk')
  send('skip', 'talk')
  send('skip', 'talk')
  assert.equal(onboardingView(p).current.id, 'inn')
  assert.equal(onboardingView(other).current.id, 'talk')
  const before = p.bag.gold
  assert.equal(g.completeOnboarding(p, 'talk'), false)
  send('claim')
  assert.equal(p.bag.gold, before)
  send('dismiss')
  const copy = new Game(structuredClone(g.db))
  const restored = copy.login('a', () => true)
  assert.ok(restored.p.onboarding.skipped.talk)
  assert.equal(onboardingView(restored.p), null)
  copy.handle(restored, { op: 'onboarding', action: 'resume' })
  assert.equal(onboardingView(restored.p).current.id, 'talk')
  const old = Object.fromEntries(['talk', 'inn', 'gather', 'combat', 'magic', 'dungeon'].map((id) => [id, true]))
  p.onboarding = { steps: old, claimed: { ...old }, active: true, done: true }
  assert.equal(onboardingView(p), null)
  send('resume')
  assert.equal(onboardingView(p).current.id, 'post')
  send('claim')
  assert.equal(p.bag.gold, before)
  for (let i = 0; i < ONBOARDING_STEPS.length && onboardingView(p)?.current; i++)
    send('skip', onboardingView(p).current.id)
  assert.equal(p.onboarding.done, true)
  assert.equal(onboardingView(p), null)
  send('resume')
  assert.equal(onboardingView(p).current.id, 'post')
})

test('Startpfad führt zu nutzbaren Zielen und zählt nur erfolgreiche Arbeit, Fahrplan, Licht und Feuer', () => {
  const g = new Game(),
    p = g.create('c', 'Clara'),
    s = g.login('c', () => true)
  const guide = (id) =>
    lessonGuide(
      g.snapshot(s),
      ONBOARDING_STEPS.find((st) => st.id === id)
    )
  const send = (data) => {
    g.now += 2000
    g.handle(s, data)
  }
  const go = (o) => {
    p.x = o.x
    p.z = o.z
  }
  for (const step of ONBOARDING_STEPS) {
    for (const text of [step.title, step.hint]) assert.notEqual(t(text, 'en'), text)
  }
  assert.equal(guide('talk').point.id, 'mira')
  const gold = p.bag.gold
  for (const id of ['talk', 'inn', 'post']) {
    assert.equal(onboardingView(p).current.id, id)
    const target = guide(id).point
    go(target)
    send({ op: 'act', key: 0, id: target.id })
    assert.ok(p.onboarding.steps[id])
    if (id === 'inn') send({ op: 'exit' })
  }
  assert.ok(p.onboarding.steps.post)
  assert.equal(p.bag.gold, gold)
  assert.equal(guide('wood').id, 'exit')
  send({ op: 'exit' })
  send({ op: 'craft', item: 'torch' })
  assert.ok(!p.onboarding.steps.makeTorch)
  assert.equal(guide('makeTorch').id, 'wood')
  for (const [id, key] of [
    ['wood', 4],
    ['ore', 5],
  ]) {
    const target = guide(id).point
    go(target)
    send({ op: 'act', key, id: target.id })
    assert.ok(!p.onboarding.steps[id])
    assert.equal(guide(id).point.id, target.id)
    assert.match(guide(id).progress, /^1 \/ /)
    for (let i = 0; i < 6 && !p.onboarding.steps[id]; i++) send({ op: 'act', key, id: target.id })
    assert.ok(p.onboarding.steps[id])
    assert.notEqual(guide(id).point.id, target.id)
  }
  for (const item of ['torch', 'lockpick']) send({ op: 'craft', item })
  assert.ok(p.onboarding.steps.makeTorch && p.onboarding.steps.makePick)
  assert.ok(!p.onboarding.steps.gather)
  send({ op: 'torch' })
  assert.ok(p.onboarding.steps.light)
  const bank = guide('fish').point || { x: 11, z: -5 }
  assert.ok(fishing(bank) && clear(bank, nearby(bank)))
  go(bank)
  send({ op: 'act', key: 6 })
  assert.ok(!p.onboarding.steps.fish)
  g.now = s.work.biteAt
  assert.match(guide('fish').hint, /Biss/)
  g.handle(s, { op: 'act', key: 6 })
  assert.ok(p.onboarding.steps.fish)
  const well = guide('well').point
  go(well)
  send({ op: 'act', key: 0, id: well.id })
  assert.ok(p.onboarding.steps.well)
  p.bag.wood = 4
  go(guide('camp').point)
  g.campRoll = () => 1
  send({ op: 'camp' })
  assert.ok(!p.onboarding.steps.camp)
  g.campRoll = () => 0
  send({ op: 'camp' })
  assert.ok(p.onboarding.steps.camp)
  assert.equal(guide('sleep').id, 'sleep')
})

test('Startpfad markiert schwache Gegner und unterscheidet Angriff, Manöver und Sieg', () => {
  const g = new Game(),
    p = g.create('d', 'Dina'),
    s = g.login('d', () => true)
  g.handle(s, { op: 'onboarding', action: 'skip', id: 'talk' })
  const start = g.snapshot(s)
  const ground = lessonGuide({ ...start, entities: [] }, { id: 'basic' }).point
  assert.ok(g.db.spawns.some((o) => o.type === 'wolf' && dist(o, ground) < 0.01))
  const wolf = g.mobs.find((o) => o.type === 'wolf' && dist(o, p) < 70)
  p.x = wolf.x + 1
  p.z = wolf.z
  const state = g.snapshot(s)
  const foe = state.entities.find((o) => o.id === wolf.id)
  state.entities = [
    { ...foe, type: 'fox', id: 'fox', x: p.x },
    { ...foe, id: 'pet', pet: true, x: p.x },
    { ...foe, id: 'champ', elite: true, x: p.x },
    foe,
  ]
  assert.equal(lessonGuide(state, { id: 'basic' }).point.id, wolf.id)
  g.quests.victory(p, { type: 'fox', x: p.x, z: p.z })
  assert.ok(!p.onboarding?.steps?.combat)
  p.a = -Math.PI / 2
  g.handle(s, { op: 'act', key: 1, id: wolf.id })
  assert.ok(p.onboarding.steps.basic)
  assert.ok(!p.onboarding.steps.special)
  g.now += 3000
  g.handle(s, { op: 'act', key: 1, id: wolf.id, special: 0 })
  assert.ok(p.onboarding.steps.special)
})

test('Das Auftragsbuch zeigt die aktuelle Übung und offene Prämien vor der gefalteten Übersicht', () => {
  const p = { onboarding: { active: true, steps: { talk: true } } }
  const render = () => startJournal(p, onboardingView(p))
  const card = render().split('<details')[0]
  assert.match(card, /^<section class="start-current">/)
  assert.match(card, /Startpfad · 2 \/ 18/)
  assert.match(card, /Besuche den Stillen Hirsch/)
  assert.match(card, /Tippe beim Wirtshaus/)
  assert.match(card, /data-guide="skip" data-lesson="inn"/)
  assert.match(card, /data-guide="claim"/)
  assert.doesNotMatch(card, /Sprich mit Mira/)
  assert.match(render(), /<details class="ui-fold start-list"><summary>Alle Übungen/)
  assert.equal(t('Alle Übungen', 'en'), 'All tasks')
  assert.equal(t('Weiter im Spiel', 'en'), 'Back to the game')
  p.onboarding.dismissed = true
  assert.doesNotMatch(render(), /start-current/)
  assert.match(render(), /data-guide="resume"/)
  p.onboarding.dismissed = false
  p.onboarding.steps = Object.fromEntries(ONBOARDING_STEPS.map(({ id }) => [id, true]))
  const rewards = render().split('<details')[0]
  assert.match(rewards, /Belohnung abholen/)
  assert.doesNotMatch(rewards, /data-guide="skip"|data-go="quests"/)
  p.onboarding.claimed = { ...p.onboarding.steps }
  assert.doesNotMatch(render(), /start-current|data-guide=/)
})

test('Während des Startpfads bleiben Aufträge, Serien, Hinweise und alte Fortschritte zurückgestellt', async () => {
  const { collectTrackedQuests } = await import('../client/questTracker.js')
  const { questPins, legend } = await import('../client/markers.js')
  const { journal } = await import('../client/journal.js')
  const { cellVisible } = await import('../client/cells.js')
  const g = new Game({ spawns: [] })
  const p = g.create('one', 'Salma')
  const messages = []
  const s = g.login('one', m => messages.push(m))
  const send = m => {
    g.now += 400
    g.handle(s, m)
  }
  const mira = g.quests.people.find(n => n.id === 'mira')
  Object.assign(p, { x: mira.x, z: mira.z })
  const talk = () => send({ op: 'act', key: 0, id: 'mira' })
  talk()
  assert.equal(p.onboarding.steps.talk, true)
  assert.ok(!s.offers?.size)
  assert.ok(!messages.some(m => m.quest))
  const guided = g.snapshot(s)
  assert.equal(guided.guided, true)
  assert.equal(guided.voyage, undefined)
  assert.doesNotMatch(journal(guided, { conversation: 'mira' }), /data-op="journey"|data-op="quest"|Einzelauftrag/)
  assert.equal(cellVisible(guided, { type: 'rescueOrder' }), false)
  assert.doesNotMatch(legend(guided), /Hauptgeschichte/)
  send({ op: 'journey', series: 'cargo', step: -1, route: 0 })
  assert.ok(!p.journeys?.cargo)
  send({ op: 'onboarding', action: 'skip', id: 'inn' })
  assert.equal(g.snapshot(s).guided, true)
  send({ op: 'onboarding', action: 'dismiss' })
  assert.equal(g.snapshot(s).guided, false)
  talk()
  const q = s.offers.get('mira')
  assert.ok(q)
  const accept = { op: 'quest', npc: 'mira', id: q.id, action: 'accept' }
  send({ op: 'onboarding', action: 'resume' })
  send(accept)
  assert.ok(!p.quests?.length)
  send({ op: 'onboarding', action: 'dismiss' })
  send(accept)
  assert.equal(p.quests.length, 1)
  send({ op: 'onboarding', action: 'resume' })
  const before = structuredClone(p.quests)
  g.quests.collect(p, q.item, 1)
  assert.deepEqual(p.quests, before)
  assert.deepEqual(questPins(g.snapshot(s)), [])
  assert.equal(collectTrackedQuests(g.snapshot(s)).total, 0)
  const saved = new Game(structuredClone(g.db))
  const restored = saved.login('one', () => {})
  assert.equal(saved.snapshot(restored).guided, true)
  for (const step of ONBOARDING_STEPS.slice(1))
    saved.handle(restored, { op: 'onboarding', action: 'skip', id: step.id })
  assert.ok(onboardingView(restored.p).unclaimed > 0)
  assert.equal(saved.snapshot(restored).guided, false)
  assert.deepEqual(restored.p.quests, before)
  assert.ok(collectTrackedQuests(saved.snapshot(restored)).total > 0)
  saved.quests.collect(restored.p, q.item, 1)
  assert.equal(restored.p.quests[0].done, before[0].done + 1)
})

test('Lagerfeuer erklärt fehlendes Holz, Fehlversuche und den eigenen Schlafplatz getrennt', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('fire', 'Funke')
  const s = g.login('fire', () => true)
  Object.assign(p, { x: 0, z: -25 })
  const panel = () => restPanel(g.snapshot(s), (label, op, item, disabled) => disabled ? 'disabled' : '[' + op + ']')
  for (const wood of [0, 1]) {
    p.bag.wood = wood
    const guide = lessonGuide(g.snapshot(s), { id: 'camp' })
    assert.equal(guide.id, 'wood')
    assert.ok(guide.point)
    assert.match(guide.hint, /2 Holz/)
    assert.match(t(guide.hint, 'en'), /2 pieces of wood/)
    assert.match(panel(), /2 Holz.*\[camp\]/)
    assert.doesNotMatch(panel(), /\[sleep\]/)
    g.handle(s, { op: 'camp' })
    assert.equal(p.bag.wood || 0, wood)
    assert.equal(g.snapshot(s).campError, 'Du brauchst 2 Holz für das Lagerfeuer.')
    g.now += 11000
    assert.equal(g.snapshot(s).campError, undefined)
  }
  p.bag.wood = 4
  g.campRoll = () => 1
  g.handle(s, { op: 'camp' })
  assert.match(panel(), /Feuer geht aus/)
  g.handle(s, { op: 'camp' })
  assert.equal(p.bag.wood, 2)
  g.now += 2000
  g.campRoll = () => 0
  g.handle(s, { op: 'camp' })
  assert.equal(g.snapshot(s).campError, undefined)
  assert.match(panel(), /Feuer brennt.*\[sleep\]/)
  assert.doesNotMatch(panel(), /\[camp\]|Du brauchst 2 Holz/)
  assert.equal(p.bag.wood || 0, 0)
  assert.ok(p.fire)
  g.now = p.fire.until
  assert.match(panel(), /2 Holz.*\[camp\]/)
})
