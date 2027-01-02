import { experience } from '../server/agentBonds.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { depths, depthAt, floors } from '../client/depths.js'
import { Game } from '../server/game.js'
import { biases, storyLimit, agentPanel, agentInput, traits } from '../client/agents.js'
import { catalog, skillValue } from '../client/progression.js'
import { approach, followRoute, travelPlan } from '../server/navigation.js'
import { localObjects, river, markets, price, recipes, dist } from '../client/world.js'
import { lakeEdge, swimming, bank } from '../client/land.js'
import { biographer, parseBiography } from '../server/biography.js'
import { chooseWeapon, outfit, nextProject, maneuver, shortages } from '../server/agentGear.js'
import { situation } from '../server/agentSocial.js'

const profile = {
  action: 'agentSave',
  name: 'Merle Bach',
  profile: 'hunter',
  ethic: 'good',
  story: 'Merle schnitzt ihre Bögen aus den Zweigen eines Apfelbaums am Kai von Dornhafen. '
    .repeat(9)
    .trim(),
  play: 20,
  sleep: 15,
  weights: { ...biases('hunter'), steal: 1 },
}
function setup(spawns = [], rules) {
  const g = new Game({ spawns }, rules)
  g.events.data.enabled = false
  g.attackRoll = () => 0
  g.gatherRoll = () => 0
  assert.equal(g.agents.manage(profile), undefined)
  const id = g.agents.report()[0].id
  g.agents.manage({ action: 'agentOn', id })
  const r = g.agents.active.get(id),
    s = r.s,
    p = s.p
  const join = (name) => {
    const messages = []
    g.create(name, name)
    const user = g.login(name, (m) => messages.push(m))
    return Object.assign(user, { messages })
  }
  function step(ms = 1500) {
    g.now += ms
    g.agents.tick()
  }
  return { g, r, s, p, join, step }
}
test('A red AI sprinting past the watch is intercepted, just like a human player', () => {
  const { g, p, join } = setup([], { martial: true })
  const visitor = join('Vera').p
  for (const actor of [p, visitor]) {
    const guard = g.watch.posts[0]
    Object.assign(guard, guard.start, { target: null, attackAt: 0 })
    Object.assign(actor, { x: 2.5, z: 18, karma: -1, hp: 100 })
    for (let i = 0; i < 32 && actor.hp === 100; i++) {
      g.now += 50
      actor.z -= 0.44
      g.watch.tick(0.05)
    }
    assert.equal(guard.target, actor.id)
    assert.ok(actor.hp < 100)
    Object.assign(actor, { x: 0, z: 23 })
    g.watch.tick(0.05)
    assert.equal(guard.target, null)
  }
})

const model = {
  OPENAI_API_KEY: 'fake',
  OPENAI_MODEL: 'test',
  OPENAI_BASE_URL: 'https://example.invalid/v1',
}
const settle = () => new Promise((resolve) => setImmediate(resolve))

test('Biografie und alle Neigungen werden gemeinsam entworfen, erst nach Bearbeitung gespeichert', async () => {
  const g = new Game({ spawns: [] })
  let prompt
  const author = biographer(model, async (url, { body }) => {
    prompt = JSON.parse(JSON.parse(body).messages[1].content)
    return Response.json({
      choices: [
        { message: { content: JSON.stringify({ story: profile.story, weights: profile.weights }) } },
      ],
    })
  })
  const draft = await author({ ...profile, hint: 'Bognerin am Hafen', note: 'intern' })
  assert.equal(prompt.Stichworte, 'Bognerin am Hafen')
  assert.equal(prompt.Figur, profile.name)
  assert.equal(Object.keys(prompt.Fertigkeiten).length, Object.keys(catalog).length)
  assert.equal(prompt.note, undefined)
  assert.equal(prompt.story, undefined)
  assert.equal(g.agents.report().length, 0)
  assert.deepEqual(draft.weights, profile.weights)
  assert.equal(draft.story, profile.story)
  draft.weights.archery = 4
  const edited = draft.story + ' Sie zieht nach Westen.'
  assert.equal(g.agents.manage({ ...profile, ...draft, story: edited }), undefined)
  const a = g.agents.report()[0]
  assert.equal(a.weights.archery, 4)
  assert.equal(a.story, edited)
  assert.equal(a.enabled, false)
  await author({ ...profile, hint: '' })
  assert.equal(new Set(prompt.Talente).size, 2)
})
test('Fehlerhafte oder unvollständige Entwürfe werden verworfen, Gesinnung setzt Grenzen', async () => {
  const parse = (change, ethic = 'good') =>
    parseBiography(JSON.stringify({ ...profile, ...change }), ethic)
  for (const change of [
    { story: 'zu kurz' },
    { story: 'x'.repeat(storyLimit + 1) },
    { story: '<b>' + profile.story },
    { weights: {} },
    { weights: { ...profile.weights, ore: 6 } },
    { weights: { ...profile.weights, ore: undefined, extra: 3 } },
  ]) {
    assert.equal(parse(change), null)
  }
  const weights = { ...profile.weights, steal: 5, ore: 1 }
  assert.equal(parse({ weights }).weights.steal, 1)
  assert.equal(parse({ weights }, 'evil').weights.steal, 5)
  assert.equal(biographer({}), null)
  const author = biographer(model, async () =>
    Response.json({ choices: [{ message: { content: 'unbrauchbar' } }] }),
  )
  assert.ok((await author({ ...profile, hint: 'x'.repeat(201) })).error)
  assert.ok((await author(profile)).error)
})
test('Planung kennt die eigene Lage, Geschichte, Engpässe und Ereignisse, aber keine Konten oder Mitspielernamen', async () => {
  const { g, r, p, join } = setup()
  join('PrivateName')
  p.bag.bow = 1
  outfit(g, r.s, profile)
  assert.equal(g.events.start('orcs'), undefined)
  let input
  g.agents.planner = async (messages) => {
    input = JSON.parse(messages[1].content)
    return '{"skill":"prepare"}'
  }
  await g.agents.steer(r, profile)
  assert.equal(r.intent, 'prepare')
  assert.equal(input.story, profile.story)
  assert.deepEqual(input.Neigungen, profile.weights)
  assert.equal(input.event.name, 'Orkbande')
  assert.equal(input.team.recruiting, true)
  assert.equal(input.nearbyPlayers, 1)
  assert.equal(input.weapon, p.weapon)
  assert.equal(input.equipment.ranged, 'bow')
  assert.equal(input.inventory.gold, p.bag.gold)
  assert.equal(input.missing.arrow, 1)
  assert.equal(input.missing.wood, 1)
  assert.equal(input.missing.ore, 1)
  assert.equal(input.project.item, 'arrow')
  assert.doesNotMatch(JSON.stringify(input), /PrivateName|accounts/)
})
test('Weltereignis startet sofortige, wiederholte Einladungen mit Anlass und Zustimmung', () => {
  const { g, r, p, join, step } = setup()
  const first = join('Heike'),
    second = join('Peter')
  first.p.x = 1
  second.p.x = p.x + 35
  second.p.z = p.z
  assert.equal(g.events.start('orcs'), undefined)
  step()
  assert.equal(first.invite.reason, 'Orkbande')
  assert.equal(first.invite.automated, true)
  assert.equal(first.p.team, undefined)
  assert.match(r.task, /Sucht ein Team/)
  g.handle(first, { op: 'team', action: 'accept', id: first.invite.id })
  assert.equal(first.p.team, p.team)
  step(4000)
  assert.ok(!second.invite)
  step(5500)
  assert.equal(second.invite.reason, 'Orkbande')
  g.handle(second, { op: 'team', action: 'decline', id: second.invite.id })
  step(10000)
  assert.ok(!second.invite)
  assert.equal(g.teams.members(p).length, 2)
})
function addBoss(g,x=80,z=-17) {
  const boss={x,z,base:{x,z},id:'chief',type:'orcChief',elite:'boss',title:'Grimmfaust',
    max:20000,hp:20000,until:g.now+2700000,huntVersion:1}
  g.hunts.data.roster.push(boss)
  g.mobs.push(boss)
  return boss
}

test('Unterlegene KI weicht dem Weltboss aus, ohne andere zum Überfall einzuladen', () => {
  const { g, p, join, step, r } = setup()
  const other = join('Janne')
  for (const q of [p, other.p]) Object.assign(q, { x: 79, z: -17 })
  const boss=addBoss(g)
  step()
  assert.ok(!other.invite?.reason)
  assert.ok(!situation(g,r,profile).boss)
  assert.match(r.task,/Weicht dem Weltboss aus/)
  assert.ok(r.dest.x<p.x)
  assert.equal(boss.hp,boss.max)
  assert.ok(!r.onMission)
})
test('Eine Rast unterbricht Bewegung, grüßt nur sichtbare Nachbarn, endet und hat eine Gesprächspause', async () => {
  const { g, p, join, r, s, step } = setup()
  const near = join('Gesa'),
    far = join('Sepp'),
    hidden = join('Wilhelm')
  far.p.x = 25
  hidden.p.invisibleUntil = g.now + 60000
  g.agents.converse = async (messages) => 'Wie steht es um die Ernte bei der Mühle?'
  r.restAt = g.now
  s.dx = 1
  step()
  await settle()
  assert.equal(s.dx, 0)
  assert.ok(r.restUntil > g.now)
  const local = (u) => u.messages.filter((m) => m.local)
  assert.equal(local(near).length, 1)
  assert.match(local(near)[0].chat, /Ernte/)
  assert.equal(local(far).length, 0)
  assert.equal(local(hidden).length, 0)
  r.restAt = g.now
  step(r.restUntil - g.now + 1)
  await settle()
  assert.equal(local(near).length, 1)
  r.restUntil = 0
  step()
  assert.ok(r.intent)
  assert.equal(p.death, undefined)
})
test('Nur direkte Anrede und lokaler Chat in 12 m erreichen das Modell; KI entscheidet frei über Bitten und nutzt TTS', async () => {
  const { g, p, r, join, step } = setup()
  const asker = join('Lutz'),
    neighbor = join('Mara'),
    far = join('Otto')
  far.p.x = 30
  let response, request
  g.agents.converse = (messages) =>
    new Promise((resolve) => {
      request = JSON.parse(messages[1].content)
      response = resolve
    })
  const say = (who, text) => g.handle(who, { op: 'chat', text })
  // Distant world chat never reaches the AI model.
  say(far, 'Weltgeheimnis')
  assert.equal(request, undefined)
  // Direct @-address stays private to the asker and attaches a stable agent voiceId for TTS.
  g.now += 1000
  say(asker, '@Merle Bach Wo ist dein Bogen?')
  assert.equal(request.anrede, 'Wo ist dein Bogen?')
  assert.equal(request.situation.story, profile.story)
  assert.doesNotMatch(JSON.stringify(request), /Weltgeheimnis|Lutz|Mara|Otto/)
  response('Beim Bogner am Kai.')
  await settle()
  assert.equal(asker.messages.at(-1).chat, 'Beim Bogner am Kai.')
  assert.equal(asker.messages.at(-1).voiceId, 'agent:' + p.id)
  assert.ok(!neighbor.messages.some((m) => m.local || m.chat?.includes('Bogen')))
  // Nearby plain chat (without @ or clicking) is overheard and can trigger an AI-chosen action.
  step(7000)
  say(asker, 'Kommst du mit Holz fällen?')
  assert.equal(request.anrede, 'Kommst du mit Holz fällen?')
  assert.equal(request.mitgehoert, true)
  assert.deepEqual(request.bisher, [])
  assert.doesNotMatch(JSON.stringify(request), /Beim Bogner am Kai|Wo ist dein Bogen/)
  assert.doesNotMatch(JSON.stringify(g.db), /Wo ist dein Bogen/)
  response(JSON.stringify({ say: 'Gern, ich gehe gleich ans Holz.', action: 'wood' }))
  await settle()
  assert.equal(asker.messages.at(-1).chat, 'Gern, ich gehe gleich ans Holz.')
  assert.equal(asker.messages.at(-1).voiceId, 'agent:' + p.id)
  assert.equal(r.intent, 'wood')
  // AI can freely decline a request (or invalid action is ignored by the server).
  step(7000)
  say(asker, 'Bau mir bitte ein Haus!')
  response(JSON.stringify({ say: 'Das mache ich nicht.', action: 'build' }))
  await settle()
  assert.equal(asker.messages.at(-1).chat, 'Das mache ich nicht.')
  assert.equal(r.intent, 'wood')
  // Walking away before the reply arrives discards the late answer.
  step(7000)
  say(asker, '@Merle Bach Und morgen?')
  asker.p.x = 60
  response('Auf der Reise.')
  await settle()
  assert.ok(!asker.messages.some((m) => m.chat === 'Auf der Reise.'))
})
test('Ausrüstung respektiert Fertigkeiten, wechselt nach Entfernung und schont knappe Vorräte', () => {
  const { g, s, p } = setup()
  Object.assign(p.bag, { bow: 1, bow4: 1, armor: 1, helm: 1, shield: 1, sword: 1, wand: 1 })
  outfit(g, s, profile)
  assert.equal(p.equipment.ranged, 'bow')
  assert.equal(p.equipment.melee, 'sword')
  assert.equal(p.equipment.magic, 'wand')
  assert.equal(p.equipment.armor, 'armor')
  assert.equal(p.equipment.helm, 'helm')
  chooseWeapon(g, s, profile, 'archery', 14)
  assert.equal(p.weapon, 'archery')
  assert.equal(maneuver(p, g.now), undefined)
  p.bag.arrow = 1
  assert.equal(maneuver(p, g.now), 0)
  chooseWeapon(g, s, profile, 'archery', 1)
  assert.equal(p.weapon, 'blade')
  p.sp = 0
  chooseWeapon(g, s, profile, 'archery', 12)
  assert.equal(p.weapon, 'magic')
  p.mp = 0
  assert.equal(chooseWeapon(g, s, profile, 'magic', 5), false)
})
test('Bogentraining holt den Bogen aus dem Rucksack und übt durch einen echten Treffer', () => {
  const { g, r, p, step } = setup([], { martial: true })
  Object.assign(p, { x: 70, z: -100, weapon: 'crossbow' })
  Object.assign(p.skills, { archery: 0, crossbow: 42 })
  Object.assign(p.bag, { bow: 1, bow2: 1, crossbow1: 1, arrow: 20 })
  p.equipment.ranged = 'crossbow1'
  r.profile.goal = { skill: 'archery', start: 0, best: 0, target: 4, stalls: 0 }
  Object.assign(r, { intent: 'archery', attempt: 'archery', rethink: g.now + 60000,
    equipAt: g.now + 6000, supplyAt: Infinity })
  const wolf = { id: 'target', type: 'wolf', x: p.x, z: p.z + 9, hp: 40, max: 40,
    base: { x: p.x, z: p.z + 9 }, a: 0, rootUntil: g.now + 3000 }
  g.mobs = [wolf]
  step()
  assert.equal(p.weapon, 'archery', r.task)
  assert.equal(p.equipment.ranged, 'bow')
  r.next = g.now + 3000
  for (let i = 0; i < 40 && wolf.hp === 40; i++) g.tick(0.05, g.now + 50)
  assert.ok(wolf.hp < 40, r.task)
  assert.ok(p.practice.archery > 0)
  assert.equal(skillValue(p, 'crossbow'), 42)
  assert.equal(p.practice.crossbow || 0, 0)
  assert.equal(p.bag.crossbow1, 1)
})
test('Persönliches Waffentraining respektiert Kampfsperre, Team und Ausrüstungswechsel', () => {
  const { g, p, s, r } = setup()
  Object.assign(p, { x: 79, z: -17, weapon: 'crossbow', lastAttack: g.now })
  Object.assign(p.bag, { bow: 1, crossbow1: 1 })
  p.skills.crossbow = 42
  p.equipment.ranged = 'crossbow1'
  const train = () => chooseWeapon(g, s, r.profile, 'archery', 10, true)
  assert.equal(train(), false)
  assert.equal(p.weapon, 'crossbow')
  g.now += 13000
  assert.ok(train())
  outfit(g, s, r.profile, 'archery')
  assert.equal(p.equipment.ranged, 'bow')
  outfit(g, s, r.profile)
  assert.equal(p.equipment.ranged, 'crossbow1')
  p.skills.archery = 45
  p.bag.bow2 = 1
  assert.ok(train())
  assert.equal(p.equipment.ranged, 'bow2')
  assert.ok(chooseWeapon(g, s, r.profile, 'crossbow', 10, true))
  assert.equal(p.equipment.ranged, 'crossbow1')
  p.team = 'party'
  s.teamRole = { team: p.team, key: 'heal' }
  p.weapon = 'magic'
  assert.ok(train())
  assert.equal(p.weapon, 'magic')
})
test('Fehlende Materialien werden am Markt bezahlt und zu Ausrüstung verarbeitet', () => {
  const { g, r, p, step } = setup()
  const { x, z } = markets[0]
  Object.assign(p, { x, z })
  p.bag.wood = 3
  const before = p.bag.gold
  assert.deepEqual(nextProject(p, profile), { item: 'bow' })
  assert.deepEqual(shortages(p, { item: 'bow' }), { wood: 1 })
  r.supplyAt = g.now
  step()
  assert.equal(p.bag.gold, before - price.wood)
  assert.equal(p.bag.wood, recipes.bow.cost.wood)
  step()
  assert.equal(p.bag.bow, 1)
  assert.ok(!p.bag.wood)
  step()
  assert.equal(p.equipment.ranged, 'bow')
})
test('Reparatur kostet Gold und läuft über den Schmied am Markt', () => {
  const { g, p, r, step } = setup()
  const { x, z } = markets[0]
  Object.assign(p, { x, z, wear: { starter: 54 } })
  r.supplyAt = g.now
  step()
  assert.equal(p.bag.gold, 1)
  assert.ok(!p.wear.starter)
})

test('Modelle dürfen genau ein erlaubtes Ziel wählen, auch bei alternativer JSON-Schreibweise', async () => {
  const { g, r } = setup()
  for (const [text, skill] of [
    ['{"prepare":true}', 'prepare'],
    ['{"skill":"map"}', 'map'],
    ['{"wood":true,"ore":true}', null],
    ['{"skill":"wood","gold":500}', null],
    ['{"steal":true}', null],
    ['{"agentOn":true}', null],
  ]) {
    r.intent = null
    g.agents.planner = async () => text
    await g.agents.steer(r, profile)
    assert.equal(r.intent, skill)
  }
})
test('Ansprechen ist nur für sichtbare KI-Figuren in der Nähe verfügbar', async () => {
  const { playerCard } = await import('../client/cooperation.js')
  const { g, p, join } = setup()
  const me = join('Heike').p
  const state = { me, rules: g.rules }
  assert.match(playerCard(state, p), /data-choice="talk"/)
  assert.doesNotMatch(playerCard(state, { ...p, automated: false }), /data-choice="talk"/)
  assert.doesNotMatch(playerCard(state, { ...p, x: 20 }), /data-choice="talk"/)
  assert.doesNotMatch(playerCard({ ...state, duel: {} }, p), /data-choice="talk"/)
})
test('Private Antworten überleben weder eine Profiländerung noch die Abschaltung der Figur', async () => {
  for (const mode of ['edit', 'off']) {
    const { g, p, join } = setup()
    const asker = join('Kuno')
    let finish
    g.agents.converse = () =>
      new Promise((resolve) => {
        finish = resolve
      })
    g.handle(asker, { op: 'chat', text: '@Merle Bach Woher kommst du?' })
    g.agents.manage(
      mode === 'edit'
        ? { ...profile, story: 'Eine neue Geschichte.', id: p.id }
        : { action: 'agentOff', id: p.id },
    )
    finish('Alte Antwort.')
    await settle()
    assert.ok(!asker.messages.some((m) => m.chat === 'Alte Antwort.'))
  }
})
test('Ohne Geld sammelt ein Bogner Holz für sein Vorhaben und rüstet den selbst gefertigten Bogen aus', () => {
  const { g, p, r } = setup()
  r.supplyAt = g.now
  p.bag.gold = 0
  for (let i = 0; i < 750 && !p.equipment.ranged; i++) g.tick(0.1, g.now + 100)
  assert.equal(p.equipment.ranged, 'bow', r.task)
  assert.ok(p.practice.wood || p.skills.wood)
  assert.ok(p.practice.fletcher || p.skills.fletcher)
})
test('Eine begleitende KI stellt im Stand ihre Pfeile her und bleibt bei der Gruppe', () => {
  const { g, p, s, r, step, join } = setup()
  const leader = join('Stina')
  g.handle(leader, { op: 'team', action: 'invite', id: p.id })
  Object.assign(p.bag, { bow: 1, wood: 1, ore: 1 })
  r.supplyAt = g.now
  step()
  assert.equal(leader.p.team, p.team)
  assert.equal(p.bag.arrow, recipes.arrow.qty)
  assert.ok(!p.bag.ore && !p.bag.wood)
  assert.ok(!s.dx && !s.dz)
})

function defeat(t, enemy = { type: 'wolf' }, where = { x: 79, z: -17 }) {
  const { g, p, step } = t
  Object.assign(p, where)
  g.die(p, enemy)
  step()
  assert.ok(p.death)
  step(4500)
  assert.ok(!p.death)
}
function veteran() {
  const t = setup()
  t.p.activeMs = 5 * 3600000
  t.p.skills.archery = 65
  t.p.bag = { bow: 1, arrow: 8, gold: 3 }
  outfit(t.g, t.s, profile)
  return t
}
test('Die KI nutzt die Schonzeit und erinnert sich auch nach einem Neustart an die Niederlage', () => {
  const t = setup(),
    { g, p, r } = t
  Object.assign(p.skills, { wood: 5, archery: 7, swim: 2, ore: 3 })
  p.bag.wood = 3
  const before = structuredClone(p.bag)
  defeat(t)
  assert.deepEqual(p.bag, before)
  assert.deepEqual(p.skills, { wood: 5, archery: 7, swim: 2, ore: 3 })
  assert.equal(p.recoveryEnd, undefined)
  assert.equal(g.db.loot.length, 0)
  const snapshot = situation(g, r, r.profile)
  assert.match(snapshot.lastDefeat, /Waldwolf.*Gepäck behalten/)
  assert.equal(snapshot.avoid[0].place, 'Lindenacker')
  const restored = new Game(structuredClone(g.db))
  restored.now = g.now
  restored.agents.tick()
  assert.match(restored.agents.report()[0].lastDefeat, /Waldwolf/)
  assert.equal(restored.agents.report()[0].lessons, undefined)
})
test('Die KI zahlt auch die Bergungsgebühr für wertvolle Beute und meidet gefährliche Rückwege', () => {
  for (const mode of [
    'rare',
    'boss',
    'champion',
    'event',
    'gold',
    'quest',
    'far',
    'unknown',
    'pvp',
    'novice',
  ]) {
    const t = veteran(),
      { g, p, r } = t
    const enemy = { type: 'wolf' }
    if (mode === 'rare') p.bag.sword4 = 1
    if (mode === 'gold') p.bag.gold = 500
    if (mode === 'quest') {
      p.quests = [{ item: 'wood', count: 3, done: 1 }]
      p.bag.wood = 1
    }
    if (mode === 'boss' || mode === 'champion') enemy.elite = mode
    if (mode === 'event') enemy.eventId = 'attack'
    if (mode === 'novice') p.skills = {}
    const killer = mode === 'pvp' ? t.join('PrivaterSpieler').p : mode === 'unknown' ? {} : enemy
    const bag = structuredClone(p.bag)
    defeat(t, killer, mode === 'far' ? { x: -600, z: -600 } : undefined)
    if (mode === 'gold') bag.gold -= 5
    assert.deepEqual(p.bag, bag, mode)
    assert.equal(p.recoveryEnd, p.activeMs + 1200000)
    assert.equal(g.db.loot.length, 0, mode)
    assert.equal(p.skills.archery, mode === 'novice' ? undefined : 65, mode)
    assert.doesNotMatch(JSON.stringify(situation(g, r, r.profile)), /PrivaterSpieler/)
  }
})
test('Bei laufender Erholung lohnt selbst ein kurzer Rückweg für die KI selten', () => {
  const t = veteran()
  const { p, g } = t
  p.recoveryEnd = p.activeMs + 19 * 60000
  const bag = structuredClone(p.bag)
  defeat(t)
  assert.deepEqual(p.bag, bag)
  assert.equal(g.db.loot.length, 0)
  assert.equal(p.recoveryEnd, p.activeMs + 20 * 60000)
})
test('Bergung geht vor Aufträgen und Weltereignissen. Rückweg, Einsammeln und Ausrüsten laufen über die Spielregeln', () => {
  const t = veteran(),
    { g, p, r } = t
  const bag = structuredClone(p.bag)
  defeat(t)
  assert.equal(p.skills.archery, 65)
  assert.deepEqual(p.bag, {})
  const [pack] = g.db.loot
  assert.equal(pack.ownerId, p.id)
  assert.equal(r.profile.retrieval.id, pack.id)
  assert.equal(pack.until - g.now, 600000)
  assert.ok(Math.hypot(pack.x - p.x, pack.z - p.z) > 20)
  g.db.loot.unshift({ ...pack, id: 'foreign', ownerId: 'another', bag: { gold: 5000 } })
  assert.equal(g.events.start('orcs'), undefined)
  for (let i = 0; i < 800 && r.profile.retrieval; i++) g.tick(0.1, g.now + 100)
  assert.ok(!r.profile.retrieval, r.task)
  assert.ok(Math.hypot(pack.x - p.x, pack.z - p.z) < 2.5)
  assert.deepEqual(p.bag, bag)
  assert.ok(g.db.loot.some((o) => o.id === 'foreign'))
  assert.match(g.agents.report()[0].lastDefeat, /geborgen/)
  t.step()
  assert.equal(p.equipment.ranged, 'bow')
})
test('Die Bergung übersteht einen Neustart, wartet bei Bewachung und setzt den Rückweg fort', () => {
  const t = veteran()
  defeat(t)
  const g = new Game(structuredClone(t.g.db))
  g.now = t.g.now + 2000
  g.agents.tick()
  const r = g.agents.active.get(t.p.id),
    { p } = r.s
  const pack = g.db.loot[0]
  assert.equal(r.profile.retrieval.id, pack.id)
  Object.assign(p, { x: pack.x - 10, z: pack.z })
  const wolf = { type: 'wolf', x: p.x + 1, z: p.z, hp: 40, id: 'wolf' }
  g.mobs.push(wolf)
  g.now += 500
  g.agents.tick()
  assert.match(r.task, /sicheren Weg/)
  assert.equal(r.s.dx, 0)
  assert.equal(r.s.dz, 0)
  wolf.hp = 0
  g.now += 500
  g.agents.tick()
  assert.match(r.task, /Holt sein Gepäck/)
})
test('Leergeplünderte, gesicherte und verfallene Beutel werden nie dupliziert', () => {
  for (const mode of ['expired', 'plundered', 'secured']) {
    const t = veteran(),
      { g, p, join, r, step } = t
    const other = join('Otto')
    if (mode === 'secured') {
      g.handle(other, { op: 'team', action: 'invite', id: p.id })
      g.handle(t.s, { op: 'team', action: 'accept', id: t.s.invite.id })
    }
    defeat(t)
    const pack = g.db.loot[0]
    if (mode === 'expired') pack.until = g.now
    else {
      Object.assign(other.p, { x: pack.x, z: pack.z })
      g.handle(other, { op: 'act', key: 0, id: pack.id })
      assert.equal(g.db.loot.length, 0)
    }
    step()
    assert.ok(!r.profile.retrieval)
    assert.deepEqual(p.bag, {})
    if (mode === 'secured') {
      assert.match(r.task, /gesichert/)
      Object.assign(other.p, { x: p.x, z: p.z })
      g.handle(other, { op: 'team', action: 'returnPack', id: pack.id })
      step()
      assert.equal(p.bag.bow, 1)
      assert.equal(p.equipment.ranged, 'bow')
    }
  }
})
test('Nach erneuter Niederlage wird der erste Beutel nicht vergessen. Die KI wartet auf Hilfe', () => {
  const t = veteran(),
    { g, p, step, r } = t
  defeat(t)
  const id = g.db.loot[0].id
  p.bag.wood = 1
  defeat(t)
  assert.equal(p.bag.wood, 1)
  assert.equal(g.db.loot.length, 1)
  assert.equal(r.profile.retrieval.id, id)
  step(65000)
  assert.match(r.task, /sicheren Weg/)
  assert.equal(r.profile.lessons[0].until - g.now, 835000)
  const ally = t.join('Ritter')
  Object.assign(ally.p, { x: p.x, z: p.z })
  g.handle(ally, { op: 'team', action: 'invite', id: p.id })
  step()
  assert.match(r.task, /Holt sein Gepäck/)
})
test('KI meidet den Gegner und den Todesort allein, verteidigt sich aber weiterhin', () => {
  const t = setup(),
    { g, p, r, step } = t
  defeat(t)
  const wolf = { id: 'wolf', type: 'wolf', x: p.x + 2, z: p.z, hp: 40, max: 40 }
  g.mobs.push(wolf)
  Object.assign(r, { intent: 'blade', rethink: g.now + 10000 })
  step()
  assert.notEqual(r.task, 'Kampf · Waldwolf')
  wolf.target = p.id
  step()
  assert.equal(r.task, 'Kampf · Waldwolf')
})
test('Ein Tod ohne Besitz erzeugt weder einen leeren Beutel noch unnötigen Rangverlust', () => {
  const t = veteran()
  defeat(t)
  const pack = t.g.db.loot[0]
  defeat(t)
  assert.equal(t.p.skills.archery, 65)
  assert.equal(t.g.db.loot.length, 1)
  assert.equal(t.r.profile.retrieval.id, pack.id)
  assert.match(t.g.agents.report()[0].lastDefeat, /Leerer Rucksack/)
})
test('Eine begonnene Modellantwort darf den Tod und die Bergung nicht überschreiben', async () => {
  const t = veteran()
  let finish
  t.g.agents.planner = () =>
    new Promise((resolve) => {
      finish = resolve
    })
  const pending = t.g.agents.steer(t.r, t.r.profile)
  defeat(t)
  finish('{"skill":"wood"}')
  await pending
  assert.equal(t.r.intent, null)
  assert.equal(t.r.profile.retrieval.id, t.g.db.loot[0].id)
})

test('Administrators can rename a running or sleeping agent without losing identity, inventory or offers', () => {
  const { g, p } = setup()
  const id = p.id, inventory = structuredClone(p.bag)
  g.db.offers.push({ owner: id, name: p.name, item: 'wood', amount: 1, price: 2 })
  g.create('human', 'Bereits Belegt', 1)
  for (const name of ['', 'A', '<Name>', 'bereits  belegt'])
    assert.ok(g.agents.manage({ ...profile, id, name }))
  assert.equal(p.name, profile.name)
  const update = name => g.agents.manage({ ...profile, id, name })
  assert.equal(update('  Mira   Fels  '), undefined)
  assert.equal(g.agents.active.get(id).s.p.name, 'Mira Fels')
  assert.equal(g.db.offers.at(-1).name, 'Mira Fels')
  assert.deepEqual(p.bag, inventory)
  g.agents.manage({ action: 'agentOff', id })
  assert.equal(update('Felswind'), undefined)
  assert.equal(update(undefined), undefined)
  const entry = new Game(structuredClone(g.db)).agents.report().find(o => o.id === id)
  assert.equal(entry.name, 'Felswind')
  assert.equal(entry.enabled, false)
  assert.equal(entry.story, profile.story)
})

test('KI folgt der Teamleitung um Seen, auch hinter Hügeln und über einen Zufluss', () => {
  for (const [x, z, end] of [
    [60, -103, 200],
    [200, -103, 60],
    [-266, -480, -90],
    [-620, -205, -418],
  ]) {
    const { g, p, s, join } = setup()
    const leader = join('Stina')
    g.handle(leader, { op: 'team', action: 'invite', id: p.id })
    g.handle(s, { op: 'team', action: 'accept', id: s.invite.id })
    Object.assign(leader.p, { x: end, z })
    Object.assign(p, { x, z })
    let crossed = false
    for (let i = 0; i < 1200 && dist(p, leader.p) > 6; i++) {
      g.tick(0.1, g.now + 100)
      if (swimming(p)) {
        crossed = true
        assert.ok(lakeEdge(p.x, p.z) >= 0, 'Im See bei ' + p.x + ' / ' + p.z)
      }
    }
    assert.ok(dist(p, leader.p) <= 6, 'Teamleitung verfehlt von ' + x + ' / ' + z)
    if (x === -266) assert.ok(crossed)
  }
})

test('KI schwimmt auch bei Verfolgung, Aktionssperre und leerer Ausdauer weiter ans Ufer', () => {
  const { g, p, r, s } = setup([{ id: 'see', type: 'serpent', count: 1, x: 126, z: -103, seconds: 100 }])
  Object.assign(p, { x: 123, z: -103, sp: 0 })
  const m = g.mobs.find((o) => o.type === 'serpent')
  // Keep the pursuit and slowing hits active for the whole crossing.
  m.strike = 2
  m.target = p.id
  r.detour = g.now + 60000
  s.next = g.now + 60000
  let hit = false
  for (let i = 0; i < 400 && swimming(p); i++) {
    g.tick(0.1, g.now + 100)
    assert.equal(r.task, 'Schwimmt ans Ufer')
    assert.ok(s.goal)
    assert.ok(!p.death)
    if (p.hp < 100) hit = true
  }
  assert.ok(hit)
  assert.ok(!swimming(p))
  assert.ok(p.x < 96)
  assert.equal(m.hp, m.max)
})

test('Schwimmtraining bleibt ufernah und wird bei Gefahr sofort abgebrochen, auch beim Heilen', () => {
  const { g, p, r, s, step } = setup()
  Object.assign(p, { x: 93, z: -103 })
  assert.ok(bank(p.x, p.z) > 0)
  Object.assign(r, { intent: 'swim', guided: true, rethink: g.now + 30000 })
  for (let i = 0; i < 50 && !swimming(p); i++) g.tick(0.1, g.now + 100)
  assert.ok(swimming(p))
  assert.ok(r.stroke && dist(r.stroke, r.shore) <= 4.01)
  p.hp = 30
  const m = { id: 'see', type: 'serpent', hp: 100, target: p.id, x: p.x + 2, z: p.z }
  g.mobs.push(m)
  step(300)
  assert.ok(p.hp > 30)
  assert.equal(r.intent, null)
  assert.equal(r.task, 'Schwimmt ans Ufer')
  assert.ok(s.goal && s.dx < 0 && !swimming(r.escape))
  Object.assign(p, { x: 93, z: -103, sp: 0 })
  m.x = 98
  step(1200)
  assert.equal(r.escape, null)
  assert.ok(!s.dx && !s.dz)
  assert.doesNotMatch(r.task, /Kampf/)
})

function calledParty(rules) {
  const t = setup([], rules)
  const { g, p, s, join } = t
  const caller = join('Stina'), other = join('Janne')
  g.handle(caller, { op: 'team', action: 'invite', id: p.id })
  g.handle(s, { op: 'team', action: 'accept', id: s.invite.id })
  assert.ok(p.team)
  const say = (text, team = p.team) => g.handle(caller, { op: 'chat', channel: 'team', team, text })
  return { ...t, caller, other, say }
}

test('Teamruf zur Orkbande steuert den Lauf trotz Torbrecher und endet beim Teamwechsel', () => {
  const { g, r, p, caller, other, say, step } = calledParty()
  for (const q of [p, caller.p]) Object.assign(q, { x: 79, z: -17 })
  g.events.start('orcs')
  const e = g.events.data.active
  Object.assign(e, { x: 79, z: -77 })
  for (const m of e.members) Object.assign(m, { x: 79, z: -77 })
  g.hunts.data.roster.push({ id: 'troll', title: 'Der Torbrecher', elite: 'boss', hp: 1000, x: -180, z: -17, until: g.now + 60000 })
  say('Kommt zur Orkbande', 'falsch')
  say('Kommt nicht zur Orkbande!')
  g.now += 800
  say('Die Orkbande steht im Westen.')
  assert.ok(!r.mission)
  g.now += 800
  say('Kommt bitte mit zur Orkbande!')
  assert.match(caller.messages.at(-1).chat, /komme mit · Orkbande/)
  assert.equal(caller.messages.at(-1).channel, 'team')
  assert.ok(!other.messages.some((m) => m.chat || m.guildChat))
  step()
  assert.deepEqual(r.dest, { x: e.x, z: e.z })
  const before = dist(p, e)
  for (let i = 0; i < 10; i++) g.tick(.05, g.now + 50)
  assert.ok(dist(p, e) < before)
  g.handle(caller, { op: 'team', action: 'leave' })
  step()
  assert.ok(!r.mission)
})

test('English calls reject missing goals and expire with the specific wave encounter', () => {
  const { g, r, caller, say, step } = calledParty()
  caller.lang = 'en'
  say('Come with me to the Orc Warband!')
  assert.match(caller.messages.at(-1).chat, /not active/)
  assert.ok(!r.mission)
  g.events.start('orcs')
  g.now += 800
  say('Come with me to the Orc Warband!')
  assert.equal(r.mission.target, g.events.data.active.id)
  g.events.data.active.id = 'different'
  step()
  assert.ok(!r.mission)
  g.now += 800
  say('Follow me')
  assert.equal(r.mission.kind, 'follow')
})

test('Region uses 40 m, rechecks pending replies and keeps private dialogue out', async () => {
  const { g, p, join, r } = setup()
  const caller = join('Stina'), near = join('Kuno'), far = join('Janne')
  caller.p.x = p.x + 37
  caller.p.z = near.p.z = far.p.z = p.z
  near.p.x = p.x + 12
  far.p.x = p.x + 45
  const say = (text) => g.handle(caller, { op: 'chat', channel: 'region', text })
  let resolve, payload
  g.agents.converse = async (messages) => {
    payload = JSON.parse(messages[1].content)
    return new Promise((ok) => { resolve = ok })
  }
  r.exchange = { listener: caller.p.id, line: 'Geheim', until: g.now + 60000 }
  say('Merle, kennst du den Hafen?')
  assert.equal(payload.kanal, 'region')
  assert.ok(!JSON.stringify(payload).includes('Geheim'))
  resolve('Dort liegt mein Boot.')
  await settle()
  const bot = (user) => user.messages.filter((m) => m.id === p.id && m.chat)
  assert.equal(bot(near)[0].channel, 'region')
  assert.equal(bot(caller)[0].chat, 'Dort liegt mein Boot.')
  assert.equal(bot(far).length, 0)
  g.now += 6500
  say('Merle, wo ist es?')
  caller.p.x += 8
  resolve('Am Kai.')
  await settle()
  assert.equal(bot(near).length, 1)
  g.now += 6500
  say('Komm mit!')
  assert.ok(!r.mission)
})

test('Regionsruf zum Orklager führt zu unabhängigen Antworten, Anreise und Kampf am gemeinsamen Ziel', async () => {
  const { g, r, p, join, step } = setup()
  const caller = join('Stina'), far = join('Janne')
  Object.assign(p,{x:79,z:-17})
  Object.assign(caller.p,{x:79,z:-15})
  Object.assign(far.p,{x:180,z:-15})
  assert.equal(g.agents.manage({...profile,name:'Ivo'}),undefined)
  const id = g.agents.report().find(p => p.name === 'Ivo').id
  g.agents.manage({action:'agentOn',id})
  const ally = g.agents.active.get(id)
  Object.assign(ally.s.p,{x:79,z:-55})
  const calls = []
  g.agents.regionDecision = async messages => {
    const c = JSON.parse(messages[1].content)
    calls.push(c)
    return c.name === 'Ivo' ? '{"action":"none","say":"Ich bleibe am Tor."}' :
      '{"action":"join","say":"Ich komme mit zur Dornenwacht!"}'
  }
  g.handle(caller,{op:'chat',channel:'region',text:'Wer mag mit zum Orc Lager? Privattext'})
  await settle()
  assert.equal(calls.length,2)
  assert.ok(calls.every(c => c.ziel.includes('Dornenwacht') && c.kanal === 'region' && c.persönlichkeit))
  assert.ok(!JSON.stringify(calls).includes('Privattext'))
  const heard = s => s.messages.filter(m=>m.channel === 'region' && m.voiceId)
  assert.equal(heard(caller).length,2)
  assert.equal(heard(far).length,0)
  assert.equal(r.mission.target,'camp:thorn')
  assert.equal(r.mission.caller,caller.p.id)
  assert.ok(!ally.mission && !p.team)
  step(600)
  assert.match(r.task,/Dornenwacht/)
  assert.ok(r.s.dx || r.s.dz)
  for (const q of [p,caller.p]) Object.assign(q,{x:24,z:115})
  const orc = { id:'orc1', type:'orc', hp:132, max:132, x:25, z:116, base:{x:25,z:116}, a:0, track:[] }
  g.mobs.push(orc)
  step(1800)
  assert.equal(r.reason,'Regionsruf')
  assert.match(r.task,/Kampf/)
  r.mission.until = g.now
  step(1500)
  assert.ok(!r.mission)
})

test('Regionsruf gilt nur für die aktuelle Nähe, sichtbare Figuren, freie Gefährten und gültige Ziele', async () => {
  for (const mode of ['weit','Raum','später','verborgen','Abreise','belegt','erschöpft','verspätet','abgesagt','stumm','Ausfall','anderes Team']) {
    const {g,r,p,join} = mode === 'anderes Team' ? calledParty() : setup()
    const caller = join('Kuno')
    Object.assign(caller.p,{x:p.x,z:p.z})
    if (mode === 'weit') caller.p.x += 40.1
    if (mode === 'Raum') caller.p.room = {id:'inn',kind:'inn'}
    if (mode === 'verborgen') p.invisibleUntil = g.now+5000
    if (mode === 'belegt') r.mission = {kind:'wait',caller:caller.p.id,until:g.now+30000}
    if (mode === 'erschöpft') p.hp = 5
    let calls = 0
    g.agents.regionDecision = async messages => {
      calls++
      if (mode === 'Abreise') caller.p.x += 50
      if (mode === 'verspätet') r.revision++
      if (mode === 'stumm') return '{"action":"silent"}'
      if (mode === 'Ausfall') throw new Error('offline')
      return '{"action":"join","say":"Bin dabei!"}'
    }
    const text = mode === 'später' ? 'Wer mag morgen mit zum Orklager?' :
      mode === 'abgesagt' ? 'Wer kommt nicht mit zum Orklager?' : 'Who wants to join me at the orc camp?'
    g.handle(caller,{op:'chat',channel:'region',text})
    await settle()
    assert.equal(calls,['weit','Raum','verborgen','später','abgesagt'].includes(mode)?0:1,mode)
    assert.equal(r.mission?.kind,mode === 'belegt'?'wait':undefined,mode)
    assert.ok(!caller.messages.some(m=>m.id === p.id && m.chat),mode)
    if (mode === 'stumm') assert.match(caller.messages.at(-1).log,/niemand/)
  }
})

test('Regionsruf erlaubt eine erneute Abwägung nur für die vorher angesprochenen Figuren', async () => {
  const {g,r,p,join} = setup()
  const caller = join('Kuno'), other = join('Janne')
  for (const q of [caller.p,other.p]) Object.assign(q,{x:p.x,z:p.z})
  const calls = []
  g.agents.regionDecision = async messages => {
    const c = JSON.parse(messages[1].content)
    calls.push(c)
    return c.nachfrage ? '{"action":"join","say":"Mit Heilung bin ich dabei."}' :
      '{"action":"none","say":"Zu gefährlich."}'
  }
  const say = async (s,text) => {
    g.now += 1800
    g.handle(s,{op:'chat',channel:'region',text})
    await settle()
  }
  await say(caller,'Wer hat Lust auf das Orklager Aschenzähne?')
  assert.ok(!r.mission)
  await say(other,'Ich heile euch')
  assert.equal(calls.length,1)
  await say(caller,'Ich heile euch, kommt schon!')
  assert.equal(calls[1].nachfrage,'Heilung angeboten')
  assert.equal(r.mission.target,'camp:ash')
  await say(caller,'Kommt schon!')
  assert.equal(calls.length,2)
})

test('Namentlicher Regionsruf, festes Lager und laufende Orkbande sind verschiedene Ziele', async () => {
  const {g,r,p,join} = setup()
  const caller = join('Kuno'), other = join('Janne')
  for (const q of [caller.p,other.p]) Object.assign(q,{x:p.x,z:p.z})
  const calls = []
  g.agents.regionDecision = async messages => {
    const c = JSON.parse(messages[1].content)
    calls.push(c)
    return '{"action":"join","say":"Ich begleite dich!"}'
  }
  async function send(text) {
    g.now += 7500
    g.handle(caller,{op:'chat',channel:'region',text})
    await settle()
  }
  await send('Wer kann mit einem Bogen schießen?')
  await send('Wer kommt aus dem Orklager?')
  await send('Janne, kommst du mit zum Orklager?')
  assert.equal(calls.length,0)
  await send('Merle kommst du mit zum Orklager Frostbrecher')
  assert.equal(calls[0].direktAngesprochen,true)
  assert.equal(r.mission.target,'camp:winter')
  delete r.mission
  g.events.start('orcs')
  await send('Wer kommt mit zur Orkbande?')
  assert.equal(r.mission.kind,'event')
  assert.equal(r.mission.target,g.events.data.active.id)
})

test('Gildenrufe bleiben intern, auch bei Austritt während der Antwort', async () => {
  const { g, p, caller, other, r } = calledParty()
  caller.p.x += 80
  const guild = { id: 'bund', name: 'Bund', requests: [] }
  g.guilds.groups.push(guild)
  g.guilds.join(caller.p, guild, 4)
  g.handle(caller, { op: 'guild', action: 'invite', guild: guild.id, id: p.id })
  assert.equal(p.guild, guild.id)
  assert.equal(p.guildRank, 1)
  const say = (text) => g.handle(caller, { op: 'guildChat', guild: guild.id, text })
  say('Kommt zu mir!')
  assert.equal(r.mission.caller, caller.p.id)
  assert.match(caller.messages.at(-1).guildChat, /komme mit/)
  assert.ok(!other.messages.some((m) => m.chat || m.guildChat))
  let resolve
  g.agents.converse = () => new Promise((ok) => { resolve = ok })
  g.now += 7000
  say('Merle, wie geht es dir?')
  delete caller.p.guild
  resolve('Sehr gut!')
  await settle()
  assert.ok(!caller.messages.some((m) => m.guildChat === 'Sehr gut!'))
  assert.ok(!caller.messages.some((m) => m.chat))
})

test('Eigene Meldungen wählen Team, Gilde oder Region einmalig nach Zuhörern', () => {
  for (const channel of ['team', 'guild', 'region']) {
    const { g, p, step, join, caller } = channel === 'team' ? calledParty() : setup()
    const listener = caller || join('Stina')
    if (channel === 'guild') {
      p.guild = listener.p.guild = 'bund'
      listener.p.x += 200
    }
    g.events.start('orcs')
    step()
    step()
    const lines = listener.messages.filter((m) => m.name === p.name && (m.chat || m.guildChat))
    assert.equal(lines.length, 1)
    if (channel === 'guild') assert.match(lines[0].guildChat, /Orkbande/)
    else assert.equal(lines[0].channel, channel)
  }
})

test('KI nutzt jedes Teamportal einmal, wartet den Kampf ab und ignoriert abgelaufene Tore', () => {
  const { g, r, p, caller, s, step, other } = calledParty()
  Object.assign(p, { x: 80, z: -17, engagedUntil: g.now + 4000 })
  const gate = g.teams.openPortal(caller.p, 'Lichtfurt', 90)
  assert.equal(g.teams.snapshot(other)?.portal, undefined)
  assert.equal(g.teams.snapshot(s).portal.anchor, undefined)
  step()
  assert.equal(p.x, 80)
  step(4100)
  assert.equal(p.x, gate.x)
  assert.equal(p.z, gate.z)
  assert.equal(r.usedPortal, gate.id)
  assert.equal(g.teams.snapshot(s).portal.anchor.x, gate.x)
  p.x = 80
  step()
  assert.equal(p.x, 80)
  g.teams.openPortal(caller.p, 'Lichtfurt', 1)
  g.handle(s, { op: 'team', action: 'portal', id: gate.id })
  assert.equal(p.x, 80)
  step()
  assert.equal(g.teams.snapshot(s).portal, undefined)
  assert.equal(p.x, 80)
})

test('Teamportal führt die KI in dieselbe Dungeoninstanz, anschließend nutzt sie den Ausgang', () => {
  const { g, p, caller, s, step } = calledParty()
  const floor = depths[0]
  Object.assign(caller.p, { x: floor.x, z: 24 })
  g.instances.enter(caller.p, floor)
  g.teams.openPortal(caller.p, floor.name, 90)
  assert.equal(g.teams.snapshot(s).portal.anchor, undefined)
  step()
  assert.equal(depthAt(p), floor)
  assert.equal(p.instance, caller.p.instance)
  assert.equal(g.teams.snapshot(s).portal.anchor.x, floor.x)
  g.instances.leave(caller.p)
  Object.assign(caller.p, { x: 0, z: 0 })
  p.z = 25.5
  step()
  assert.ok(!depthAt(p) && !p.instance)
  step()
  assert.ok(!depthAt(p))
})

test('Teamleiste enthält aktiven Blutungsschaden und echte Bannerreichweite ohne Trefferblitze', () => {
  const { g, caller, p } = calledParty({ martial: true })
  g.war.add('N24', caller.p, caller.p, 10000, { point: { x: p.x, z: p.z } })
  g.war.add('N01', caller.p, p, 5000, { total: 14 })
  g.war.flash('N07', caller.p, p)
  const list = g.teams.effects(p)
  assert.ok(list.some(([id, , bad]) => id === 'N01' && bad))
  assert.ok(list.some(([id]) => id === 'N24'))
  assert.ok(!list.some(([id]) => id === 'N07'))
  p.x += 50
  assert.ok(!g.teams.effects(p).some(([id]) => id === 'N24'))
})

function bearParty() {
  const group = calledParty({ martial:true })
  const { g, p, caller } = group
  for (const q of [p, caller.p]) Object.assign(q, { x:79, z:-17 })
  const bear = { id:'bear1', type:'bear', hp:132, max:132, x:81, z:-17, base:{x:81,z:-17}, a:0, track:[] }
  g.mobs.push(bear)
  // The stub chooses an action from the same constrained context as the live model.
  g.agents.converse = async messages => {
    const c = JSON.parse(messages[1].content)
    if (c.erlaubt.includes('hunt')) return JSON.stringify({ action:'hunt', say:c.sprache === 'English'
      ? 'Let’s hunt the bears!' : 'Bin dabei! Die Bären vor der Welle.' })
    if (c.sprache === 'English') return 'I see bears nearby.'
    if (c.ich.lebenProzent < 10) return 'Ich muss mich erholen.'
    if (c.sekundenBisWelle != null) return c.sekundenBisWelle < 20 ? 'Die Welle kommt gleich.' :
      'Nächste Welle in ' + c.sekundenBisWelle + ' s.'
    if (c.welle) return 'Bleiben wir bei Welle ' + c.welle
    return c.jagdvorschlag ? 'Ich sehe kein passendes Wild.' : 'Ich würde Vorräte kaufen.'
  }
  return { ...group, bear }
}

test('Bären in der Wellenpause gemeinsam jagen, dann den Einsatz fortsetzen und den nächsten Schritt vorschlagen', async () => {
  const { g, r, p, caller, other, say, step, bear } = bearParty()
  g.events.start('orcs')
  const e = g.events.data.active
  Object.assign(e,{ x:79,z:-17 })
  say('Kommt zur Orkbande!')
  await settle()
  const order = r.mission
  assert.equal(order.target,e.id)
  for (const m of e.members) m.hp = 0
  g.events.check(e)
  g.now += 800
  say('Sollen wir die Bären so lange erlegen?')
  await settle()
  assert.match(caller.messages.at(-1).chat,/Bin dabei.*Bären.*Welle/)
  assert.equal(caller.messages.at(-1).voiceId,'agent:'+p.id)
  assert.equal(caller.messages.at(-1).id,p.id)
  assert.equal(caller.messages.at(-1).channel,'team')
  assert.deepEqual(r.sideHunt.ids,[bear.id])
  step(350)
  assert.equal(r.reason,"Gemeinsame Jagd")
  assert.match(r.task,/Kampf · /)
  assert.equal(r.mission,order)
  for (let i=0;i<10;i++) g.tick(.05,g.now+50)
  assert.ok(bear.hp < 132)
  g.mobs = g.mobs.filter(m => m !== bear)
  step(2000)
  say('Was sollen wir nun machen?')
  await settle()
  assert.match(caller.messages.at(-1).chat,/Nächste Welle in 27 s/)
  assert.equal(r.sideHunt,undefined)
  assert.equal(r.mission,order)
  g.events.finish('victory')
  step(3000)
  say('Und was machen wir jetzt?')
  await settle()
  step(800)
  assert.match(caller.messages.at(-1).chat,/Vorräte/)
  assert.ok(!other.messages.some(m => m.chat))
})

test('Teamjagd prüft Nähe, Wild, Team und Absicht erneut und startet keine Bossjagd', async () => {
  const { g, r, caller, say, step, bear } = bearParty()
  for (const [i,extra] of [{elite:'boss'},{elite:'champion'},{pet:true},{eventId:'other'},{x:120},{tamer:'other'}].entries())
    g.mobs.push({...bear,id:'other'+i,...extra})
  say('Wo sind die Bären?')
  await settle()
  assert.ok(!r.sideHunt)
  g.now += 800
  say('Lasst uns die Bären nicht erlegen!')
  await settle()
  assert.ok(!r.sideHunt)
  g.now += 800
  say('Wollen wir solange die Zottelbären jagen?')
  await settle()
  assert.deepEqual(r.sideHunt.ids,[bear.id])
  g.now += 800
  say('Abbrechen')
  await settle()
  assert.ok(!r.sideHunt)
  caller.lang = 'en'
  g.now += 3000
  say('Shall we hunt the bears while we wait?')
  await settle()
  assert.match(caller.messages.at(-1).chat,/hunt the bears/)
  assert.deepEqual(r.sideHunt.ids,[bear.id])
  g.handle(caller, {op:'team',action:'leave'})
  step(350)
  assert.ok(!r.sideHunt)
})

test('Vorschläge beachten Sicht, Erholung und die Anrede. Regionschat löst keine Teamjagd aus', async () => {
  const { g, r, p, caller, say, bear } = bearParty()
  const hunt = 'Sollen wir die Bären erlegen?'
  g.handle(caller, { op:'chat', channel:'region', text:hunt })
  assert.ok(!r.sideHunt)
  g.now += 800
  say('@Janne ' + hunt)
  await settle()
  assert.ok(!r.sideHunt)
  g.now += 800
  g.viewRange = () => 12
  bear.x = p.x + 14
  say(hunt)
  await settle()
  assert.match(caller.messages.at(-1).chat,/kein passendes Wild/)
  assert.ok(!r.sideHunt)
  g.now += 3000
  bear.x = p.x + 2
  p.hp = 5
  say('Merle, was machen wir als nächstes?')
  await settle()
  assert.match(caller.messages.at(-1).chat,/erholen/)
  assert.ok(!r.sideHunt)
  g.now += 800
  p.hp = 100
  say('Wollen wir die Bären oder die Wölfe jagen?')
  await settle()
  assert.ok(!r.sideHunt)
  g.now += 13000
  say('Hey Merle, sollen wir bis zur nächsten Welle der Orkbande die Bären erlegen?')
  await settle()
  assert.deepEqual(r.sideHunt.ids,[bear.id])
})

test('Keine neue Jagd kurz vor oder während der nächsten Welle', async () => {
  const { g, caller, r, say, step } = bearParty()
  g.events.start('orcs')
  const e = g.events.data.active
  Object.assign(e,{ x:79,z:-17 })
  say('Wollen wir die Bären jagen?')
  await settle()
  assert.match(caller.messages.at(-1).chat,/Welle 1/)
  assert.ok(!r.sideHunt)
  for (const m of e.members) m.hp = 0
  g.events.check(e)
  e.arrival = g.now + 24000
  g.now += 3000
  say('Lasst uns die Baeren erlegen')
  await settle()
  assert.equal(r.sideHunt.until,e.arrival - 10000)
  step(14000)
  assert.ok(!r.sideHunt)
  say('Sollen wir die Bären erlegen?')
  await settle()
  step(700)
  assert.match(caller.messages.at(-1).chat,/Welle kommt gleich/)
  assert.ok(!r.sideHunt)
})

test('Kurze Sprechpause verschluckt keine Teamfrage und ein Teamwechsel verwirft die Antwort', async () => {
  for (const leave of [true,false]) {
    const { g, s, caller, p, say, step } = bearParty()
    caller.lang = 'en'
    s.chatAt = g.now + 450
    say('What shall we do now?')
    await settle()
    assert.equal(caller.messages.at(-1).id,caller.p.id)
    if (leave) g.handle(caller, {op:'team',action:'leave'})
    step(750)
    assert.equal(caller.messages.filter(m => m.id === p.id && m.chat?.includes('bears nearby')).length,leave ? 0 : 1)
  }
})

test('Die KI entscheidet selbst über dieselbe Jagd. Ohne Anrede gehen nur Spieldaten ins Modell', async () => {
  for (const decision of ['none','hunt','ausfall','verspätet']) {
    const { r, g, caller, say, bear } = bearParty()
    let context
    g.agents.converse = async messages => {
      context = JSON.parse(messages[1].content)
      if (decision === 'ausfall') throw new Error('offline')
      if (decision === 'verspätet') bear.hp = 0
      return JSON.stringify({action:decision === 'none' ? 'none' : 'hunt',
        say:decision === 'none' ? 'Ich spare meine Kräfte.' : 'Ich übernehme die Jagd.'})
    }
    say('Sollen wir die Bären so lange erlegen? Privattext')
    await settle()
    assert.deepEqual(context.persönlichkeit,r.profile.traits)
    assert.equal(context.jagdvorschlag,'Zottelbär')
    assert.ok(!JSON.stringify(context).includes('Privattext'))
    assert.equal(!!r.sideHunt,decision === 'hunt')
    assert.equal(caller.messages.at(-1).id,r.s.p.id)
    assert.match(caller.messages.at(-1).chat, {none:/Kräfte/,hunt:/übernehme/,ausfall:/Entscheide/,verspätet:/geändert/}[decision])
  }
})

test('Drei KI-Mitglieder urteilen unabhängig. Nur die Minderheit darf nach der Mehrheit neu entscheiden', async () => {
  for (const change of [true,false]) {
    const { r, g, caller, say } = bearParty()
    const friends = [r]
    for (const name of ['Rike','Jan']) {
      g.now += 1800
      assert.equal(g.agents.manage({...profile,name}),undefined)
      const id = g.agents.report().find(p => p.name === name).id
      g.agents.manage({action:'agentOn',id})
      const ally = g.agents.active.get(id)
      Object.assign(ally.s.p,{x:79,z:-17})
      g.handle(caller,{op:'team',action:'invite',id})
      g.handle(ally.s,{op:'team',action:'accept',id:ally.s.invite.id})
      assert.equal(ally.s.p.team,caller.p.team)
      friends.push(ally)
    }
    const calls = []
    g.agents.teamDecision = async messages => {
      const c = JSON.parse(messages[1].content)
      calls.push(c)
      if (c.name !== 'Jan') return '{"action":"hunt","say":"Ich bin dabei."}'
      if (change && c.mehrheit) return '{"action":"hunt","say":"Na gut, euch zuliebe."}'
      return '{"action":"none","say":"Ich halte lieber Wache."}'
    }
    say('Sollen wir die Bären erlegen?')
    await settle()
    assert.equal(calls.length,4)
    assert.equal(calls[3].name,'Jan')
    assert.equal(calls[3].ersteWahl,'none')
    assert.equal(calls[3].mehrheit,'hunt')
    assert.equal(calls[3].stimmen,2)
    assert.deepEqual(friends.map(f => !!f.sideHunt),[true,true,change])
    const lines = caller.messages.filter(m => m.channel === 'team' && m.id !== caller.p.id)
    assert.equal(lines.length,3)
    assert.equal(lines.find(m => m.name === 'Jan').chat,'Ich halte lieber Wache.')
    assert.ok(calls[3].diskussion.some(a => a.name === 'Rike' && a.aussage === 'Ich bin dabei.'))
    g.now += 750
    g.agents.tick()
    assert.equal(caller.messages.some(m => m.name === 'Jan' && m.chat === 'Na gut, euch zuliebe.'),change)
    g.now += 3500
    say('Was machen wir jetzt, Jan?')
    await settle()
    assert.equal(calls.length,5)
    assert.equal(calls[4].name,'Jan')
  }
})

test('Überreden im Team mit kurzer Erinnerung und erneuter Prüfung der Lage, ohne Chatarchiv', async () => {
  const { g, r, caller, say } = bearParty()
  const turns = []
  g.agents.teamDecision = async messages => {
    const c = JSON.parse(messages[1].content)
    turns.push(c)
    return c.nachfrage ? '{"action":"hunt","say":"Mit deiner Heilung traue ich mich."}' :
      '{"action":"none","say":"Ich will kein Risiko eingehen."}'
  }
  say('Wollen wir die Bären erlegen?')
  await settle()
  assert.ok(!r.sideHunt)
  g.now += 3400
  say('Ich heile euch, kommt schon!')
  await settle()
  assert.equal(turns[1].teamnachricht,undefined)
  assert.equal(turns[1].nachfrage,'Heilung angeboten')
  assert.match(turns[1].bisher[0].aussage,/Risiko/)
  assert.ok(r.sideHunt)
  assert.match(caller.messages.at(-1).chat,/traue ich mich/)
  assert.ok(!JSON.stringify(r.discussion).includes('Ich heile euch'))
  g.now += 91000
  say('Aber was sagt ihr dazu?')
  await settle()
  assert.equal(turns[2].bisher,undefined)
  assert.deepEqual(turns[2].erlaubt,['none'])
})

test('Ein KI-Teammitglied beantwortet kurze Folgefragen und erhält auch offene freie Fragen', async () => {
  const { g, p, caller, other, say } = calledParty()
  const questions = []
  g.agents.converse = async (messages) => {
    questions.push(JSON.parse(messages[1].content).teamnachricht)
    return 'Ich jage am Fluss.'
  }
  assert.ok(g.teams.snapshot(caller).members.find(q => q.id === p.id).automated)
  for (const [question, answer] of [
    ['Hallo', /gegrüßt/],
    ['Wo bist du?', /Ich bin in/],
    ['Wie geht es dir?', /Mir geht es/],
    ['Kannst du mich hören?', /Ich bin da/],
  ]) {
    say(question)
    const [echo, reply] = caller.messages.slice(-2)
    assert.equal(echo.chat, question)
    assert.equal(echo.id, caller.p.id)
    assert.equal(reply.id, p.id)
    assert.equal(reply.channel, 'team')
    assert.match(reply.chat, answer)
    g.now += 850
  }
  say('Wie war die Jagd?')
  await settle()
  assert.equal(caller.messages.at(-1).channel, 'team')
  assert.equal(caller.messages.at(-1).chat, 'Ich jage am Fluss.')
  g.now += 3000
  say('Wie war die Jagd, Merle Bach?')
  await settle()
  assert.deepEqual(questions, ['Wie war die Jagd?', 'Wie war die Jagd, Merle Bach?'])
  assert.equal(caller.messages.at(-1).chat, 'Ich jage am Fluss.')
  assert.ok(!other.messages.some(m => m.chat || m.guildChat))
})

test('Gespräch und Jagdzusage bleiben getrennt, auch bei einer unzulässigen Modellantwort', async () => {
  const { g, r, say } = bearParty()
  const prompts = []
  g.agents.teamDecision = async messages => {
    prompts.push(messages[0].content)
    return '{"action":"hunt","say":"Ich jage mit."}'
  }
  say('Was machen wir jetzt Merle')
  await settle()
  assert.ok(!r.sideHunt)
  assert.doesNotMatch(prompts[0],/"action":"hunt"/)
  g.now += 3500
  say('Sollen wir die Bären erlegen?')
  await settle()
  assert.match(prompts[1],/"action":"hunt"/)
  assert.ok(r.sideHunt)
})

test('Freie Teambeiträge, Anrede und Erwähnung lassen jede Figur auch schweigen', async () => {
  const { g, r, caller, say, other } = bearParty()
  g.now += 1800
  assert.equal(g.agents.manage({...profile,name:'Ivo'}),undefined)
  const id = g.agents.report().find(p => p.name === 'Ivo').id
  g.agents.manage({action:'agentOn',id})
  const ally = g.agents.active.get(id)
  Object.assign(ally.s.p,{x:79,z:-17})
  g.handle(caller,{op:'team',action:'invite',id})
  g.handle(ally.s,{op:'team',action:'accept',id:ally.s.invite.id})
  const calls = []
  g.agents.teamDecision = async messages => {
    const c = JSON.parse(messages[1].content)
    calls.push(c)
    return c.name === 'Merle Bach' && !c.nurErwaehnt && !c.jagdvorschlag ?
      '{"action":"none","say":"Ich würde angeln gehen."}' : '{"action":"silent","say":"Nicht vorlesen."}'
  }
  async function send(line) {
    calls.length = caller.messages.length = 0
    g.now += 3500
    say(line)
    await settle()
    return caller.messages.filter(m => m.channel === 'team' && m.id !== caller.p.id)
  }
  const lines = await send('Ich hätte Lust auf frischen Fisch.')
  assert.equal(calls.length,2)
  assert.deepEqual(lines.map(m=>m.voiceId),['agent:'+r.s.p.id])
  assert.deepEqual(await send('Merle kommt mit zum Boss.'),[])
  assert.ok(calls.length === 2 && calls.every(c => c.nurErwaehnt && !c.direktAngesprochen))
  assert.ok(!r.mission && !ally.mission)
  for (const msg of ['Hey Merle, wie findest du das?', 'Was meinst du Merle', 'Wie war die Jagd Merle', 'Merle was denkst du',
    'Kannst du Merle bitte warten?', 'What do you think, Merle Bach?']) {
    await send(msg)
    assert.deepEqual(calls.map(c=>[c.name,c.direktAngesprochen]),[['Merle Bach',true]],msg)
  }
  assert.deepEqual(await send('Sollen wir die Bären erlegen?'),[])
  assert.ok(!r.sideHunt && !ally.sideHunt)
  assert.match(caller.messages.at(-1).log,/nichts zu sagen/)
  await send('Ivo, warte hier!')
  assert.equal(ally.mission.kind,'wait')
  assert.ok(!r.mission)
  g.now += 1800
  Object.assign(other.p,{x:79,z:-17})
  g.handle(caller,{op:'team',action:'invite',id:other.p.id})
  g.handle(other,{op:'team',action:'accept',id:other.invite.id})
  for (const msg of ['Wie findest du das, Janne?', 'Janne komm mit']) {
    assert.deepEqual(await send(msg),[])
    assert.equal(calls.length,0)
    assert.ok(!r.mission)
    assert.equal(ally.mission.kind,'wait')
  }
})

test('Gleiche Vornamen erfordern einen eindeutigen Namen, auch bei Sprachtext ohne Kommas', async () => {
  const { teamAddress } = await import('../server/teamAddress.js')
  const roster = [{name:'Merle Bach',id:1},{name:'Merle West',id:2},{name:'Jörg',id:3}]
  assert.ok(teamAddress('Merle warte',roster).ambiguous)
  assert.deepEqual([...teamAddress('Warte bitte Merle West',roster).ids],[2])
  assert.deepEqual([...teamAddress('Merle Bach und Jorg, wartet hier',roster).ids],[1,3])
  for (const line of ['Merle ist hier','Wo ist Merle?','Ich war mit Merle unterwegs','Wie geht es Jörg?', 'Kannst du Jörg bitte helfen?', 'Kennst du Jörg?', 'Merle Bach und Jörg kommen mit'])
    assert.equal(teamAddress(line,roster).ids.size,0,line)
})

test('Teamchat meldet Wartezeiten privat und verwirft eine verspätete Antwort nach Austritt', async () => {
  const { g, caller, other, say } = calledParty()
  let answer
  g.agents.converse = () => new Promise(resolve => { answer = resolve })
  say('Merle, kennst du den Hafen?')
  say('Hallo?')
  assert.match(caller.messages.at(-1).log, /langsamer/)
  g.now += 800
  say('Merle, und den See?')
  assert.match(caller.messages.at(-1).log, /beschäftigt/)
  g.handle(caller, { op: 'team', action: 'leave' })
  answer('Ja, dort lebe ich.')
  await settle()
  assert.ok(!caller.messages.some(m => m.chat === 'Ja, dort lebe ich.'))
  assert.ok(!other.messages.some(m => m.chat || m.log?.includes('beschäftigt')))
})

test('Agents sometimes hide before entering a patrol and cannot retry a failed choice every tick', () => {
  for (const roll of [0, 0.99]) {
    const { g, r, p, step } = setup([], { martial: true })
    Object.assign(p, { x: 0, z: -16, karma: -1 })
    p.skills.stealth = 30
    let attempts = 0
    g.watchRoll = () => { attempts++; return roll }
    step(350)
    assert.equal(attempts, 1)
    assert.equal(p.hidden > g.now, roll === 0)
    if (roll === 0) assert.ok(!r.s.run)
    step(350)
    assert.equal(attempts, 1)
  }
})

test('AI invisibility during pursuit requires a learned spell and pays the real costs', () => {
  for (const lily of [0, 1]) {
    const { g, p, step } = setup([], { martial: true })
    Object.assign(p, { x: 0, z: 11, karma: -1, weapon: 'magic', mp: 100, book: ['invisible'] })
    p.skills.magic = 100
    p.artSupplies = {}
    Object.assign(p.bag, { lifeEssence: lily, dew: 1 })
    g.watchRoll = () => 0
    g.watch.tick(0.05)
    assert.ok(p.watchUntil > g.now)
    step(350)
    g.watch.tick(0.05)
    assert.equal(p.invisibleUntil > g.now, !!lily)
    assert.equal(g.watch.posts.some(m => m.target === p.id), !lily)
    if (lily) {
      assert.equal(p.mp, 68)
      assert.ok(!p.bag.lifeEssence && p.bag.dew === 1 && p.cooldowns.invisible > g.now)
    }
  }
})

test('An AI can jump or swim at the same stream and saves its jump when the crossing is too wide', () => {
  // Cross opposite the southern wicket. The new garden at z=12 routes walkers to the bridge.
  for (const [z, offset, roll, jump] of [[19, 2.67, 0, true], [19, 2.67, 0.99, false], [-193, 3.38, 0, false]]) {
    const { g, p, r } = setup()
    const x = river(z)
    Object.assign(p, { x: x - offset, z, sp: 100, litUntil: g.now + 60000 })
    g.crossingRoll = () => roll
    r.next = g.now + 300 // Normal decision interval before the next task can change course.
    approach(g, r, { x: x + offset + 5, z }, 1)
    assert.equal(r.crossingUntil > g.now, jump)
    for (let i = 0; i < 17; i++) g.tick(0.05, g.now + 50)
    assert.equal(p.litUntil > g.now, jump)
    if (jump) assert.ok(!swimming(p) && p.x > x && !p.swimMeters && p.cooldowns.leap > g.now)
    else assert.ok(p.swimMeters > 0)
  }
})

test('Persönlichkeit bleibt bei alten Spielständen, Neustart und Umbenennung erhalten', () => {
  const { g, p, r } = setup()
  const original = { ...r.profile.traits }
  assert.equal(Object.keys(original).length, 10)
  delete r.profile.traits
  const loaded = new Game(structuredClone(g.db))
  assert.deepEqual(loaded.agents.report()[0].traits, original)
  for (const traits of [null, [], { courage: 0 }, { greed: 5.2 }, { risk: '1' }, { admin: 5 }])
    assert.ok(loaded.agents.manage({ ...profile, id: p.id, traits }))
  assert.equal(loaded.agents.manage({ ...profile, id: p.id, name: 'Feline' }), undefined)
  assert.deepEqual(loaded.agents.report()[0].traits, original)
})

test('Admin kann einzelne Werte setzen, automatisch belassen und laufende Entscheidungen ändern', () => {
  const { g, r, p } = setup()
  const html = agentPanel({ agents: g.agents.report() }, String, () => '')
  const values = { ...profile }
  for (const key of Object.keys(traits)) {
    assert.ok(html.includes('name="trait-' + key + '"'))
    values['trait-' + key] = 'auto'
  }
  for (const [k,v] of Object.entries(profile.weights)) values['pref-' + k] = String(v)
  const save = n => {
    values['trait-courage'] = String(n)
    const input = agentInput({ dataset: { agent: p.id } }, values)
    assert.deepEqual(input.traits, { courage: n })
    assert.equal(g.agents.manage(input), undefined)
    return r.style.drink
  }
  assert.ok(save(1) > save(5))
  assert.deepEqual(situation(g, r, r.profile).Persönlichkeit, r.profile.traits)
  assert.match(g.agents.report()[0].behavior, /40 %/)
})

test('Gleiche Wunde, andere Entscheidung – Mut bestimmt den Trankeinsatz', () => {
  for (const courage of [1,5]) {
    const { p, r, g, step } = setup()
    assert.equal(g.agents.manage({ ...profile, id: p.id, traits: { courage } }), undefined)
    p.hp = 50
    p.bag.potion = 1
    r.s.next = 0
    step(2000)
    assert.equal(p.bag.potion || 0, courage === 1 ? 0 : 1)
  }
})

test('Nur echte Hilfe zählt, übersteht Neustart und verändert den Teamgruß', () => {
  const { g, r, p, caller, say } = calledParty()
  const mob = { id: 'bear', type: 'bear', hp: 100, x: p.x, z: p.z }
  g.support(caller.p, p, 20, true)
  assert.equal(r.profile.bonds, undefined)
  g.teams.contributions.hurt(p, mob, 80)
  p.hp = 20
  g.support(p, p, 10, true)
  assert.equal(r.profile.bonds, undefined)
  g.support(caller.p, p, 12, true)
  g.support(caller.p, p, 12, true)
  const [bond] = g.agents.report()[0].relationships
  assert.equal(bond.thanks, 5)
  assert.equal(bond.name, caller.p.name)
  const restored = new Game(JSON.parse(JSON.stringify(g.db)))
  assert.deepEqual(restored.agents.report()[0].relationships, [bond])
  say('Hallo')
  assert.ok(caller.messages.some(m => m.id === p.id && /Danke fürs Heilen/.test(m.chat)))
  assert.equal(g.agents.report()[0].bonds, undefined)
})

test('Gemeinsamer Sieg benötigt Beiträge und die KI lädt einen vertrauten Mitstreiter zuerst ein', () => {
  const { g, r, p, caller, other, step } = calledParty()
  const m = { id: 'bear', type: 'bear', hp: 100, max: 100, x: p.x, z: p.z }
  g.teams.contributions.hit(m, p, 100)
  g.teams.reward(m, {})
  assert.equal(r.profile.bonds, undefined)
  g.teams.contributions.hit(m, p, 60)
  g.teams.contributions.hit(m, caller.p, 40)
  g.teams.reward(m, {})
  assert.equal(g.agents.report()[0].relationships[0].respect, 2)
  g.handle(caller, {op:'team', action:'leave'})
  if (p.team) g.handle(r.s, {op:'team', action:'leave'})
  caller.p.x = 5
  other.p.x = 1
  r.inviteAt = 0
  step()
  assert.equal(caller.invite?.owner, p.id)
  assert.ok(!other.invite)
})

test('Ein Überfall wirkt nach, gemeinsame Hilfe kann ihn ausgleichen, die Liste ist begrenzt', async () => {
  const { experience, relationship } = await import('../server/agentBonds.js')
  const { g, r, p, join } = setup([], { pvp: true })
  const q = join('Vera').p
  for (const actor of [p,q]) Object.assign(actor,{x:79,z:-17})
  g.hurt(p, 15, q)
  g.hurt(p, 15, q)
  const view = () => relationship(r.profile, q.id, g.now)
  assert.equal(view().hostility, 3)
  assert.equal(view().status, 'Feindschaft')
  r.profile.traits.grudge = 1
  assert.equal(relationship(r.profile,q.id,g.now + 86400000).value, 0)
  experience(g,p,q,'rescue')
  experience(g,p,q,'boss')
  assert.ok(view().value > 0)
  for (let i=0;i<34;i++) experience(g,p,g.create('fake'+i,'Test '+i),'aid')
  assert.equal(r.profile.bonds.length,32)
  assert.equal(view(),undefined)
})

test('Alle sieben Gaststuben – freier Platz und sichere Rückkehr nach einer kurzen Rast', async () => {
  const { venues } = await import('../client/provinces.js')
  const { streetExit } = await import('../server/visits.js')
  const { tavernBreak } = await import('../server/agentDaily.js')
  for (const inn of venues.filter(o=>o.kind==='inn')) {
    const {g,p,r,s} = setup()
    const door = streetExit(inn, [], inn)
    Object.assign(p,door)
    r.innAt = r.restAt = g.now
    assert.ok(tavernBreak(g,r),inn.title)
    assert.equal(p.room?.kind,'inn',inn.title)
    for (let i=0;i<60 && !s.innSeat;i++) g.tick(0.1,g.now+100)
    assert.ok(s.innSeat, inn.title)
    r.visit.until = g.now
    for (let i=0;i<20 && p.room;i++) g.tick(0.1,g.now+100)
    assert.ok(!p.room && !s.innSeat)
    assert.ok(dist(p,door)<0.1)
  }
})
test('Gruppenplätze liegen versetzt, Engstellen und Wasser haben Vorrang', async () => {
  const {positionInParty,regroup} = await import('../server/agentDaily.js')
  const {g,p,r,caller,other}=calledParty()
  for (const q of [p,caller.p,other.p]) Object.assign(q,{x:79,z:-17,a:0})
  const party = [caller.p,p,other.p]
  // The left slot at x=77.55 now touches the barn corner at (77.18, -18.64).
  assert.equal(positionInParty(g,p,caller.p,party),undefined)
  for (const q of party) q.x += 2
  const x = positionInParty(g,p,caller.p,party), y = positionInParty(g,other.p,caller.p,party)
  assert.ok(x && y && x.x < p.x && y.x > p.x)
  g.db.homes.push({...x,r:1})
  assert.equal(positionInParty(g,p,caller.p,party),undefined)
  caller.p.x += 15
  assert.ok(regroup(g,r,p,[p,caller.p]))
  g.now+=9000
  assert.equal(regroup(g,r,p,[p,caller.p]),false)
})

test('Warten und Treffpunkt sind befristet, bleiben im Team und folgen keinem bewegten Ziel', () => {
  const {g,r,p,caller,other,say,step}=calledParty()
  for (const q of [p,caller.p]) Object.assign(q,{x:79,z:-17})
  say('Merle, warte hier 2 Minuten!')
  assert.equal(r.mission.until,g.now+120000)
  caller.p.x+=20
  step()
  assert.match(r.task,/Wartet auf das Team/)
  assert.ok(!r.s.goal)
  say('Treffpunkt hier')
  const here={x:caller.p.x,z:caller.p.z}
  caller.p.x+=20
  step()
  assert.deepEqual(r.dest,here)
  say('Abbrechen')
  assert.ok(!r.mission)
  step()
  caller.lang='en'
  say('Wait here 10 seconds')
  assert.equal(r.mission.until,g.now+10000)
  step(10100)
  assert.ok(!r.mission)
  assert.ok(caller.messages.some(m=>m.channel==='team' && m.chat.includes('agreed time')))
  assert.ok(!other.messages.some(m=>m.chat))
})
test('Team bittet um Heilung – erst bestätigen, wenn wirklich Leben angekommen ist', () => {
  const {g,r,p,caller,say}=calledParty()
  p.weapon='magic'
  p.bag.herb=2
  p.mp=75
  caller.p.hp=40
  say('Heile mich bitte')
  assert.ok(caller.p.hp>40)
  assert.equal(p.bag.herb,1)
  g.now+=1000
  caller.p.x+=40
  say('Merle, heil mich')
  assert.match(caller.messages.at(-1).chat,/nicht heilen/)
  assert.equal(p.bag.herb,1)
})

test('Ein Hilferuf im Team bei kritischem Leben, keine Schleife', async () => {
  const {callForAid}=await import('../server/agentChat.js')
  const {g,r,p,caller,other}=calledParty()
  const appeal = hp => {
    p.hp=hp
    callForAid(g,r,g.teams.members(p))
    g.now+=5000
  }
  for(const hp of [20,10,80,10]) appeal(hp)
  assert.equal(caller.messages.filter(m=>m.id===p.id && m.channel==='team' && m.chat.includes('verwundet')).length,1)
  assert.ok(!other.messages.some(m=>m.chat))
})

test('Persönliches Vorhaben überlebt Schlaf, lernt aus Fehlversuchen und zählt nur echte Fortschritte', async () => {
  const {planGoal,goalSummary}=await import('../server/agentGoals.js')
  const {g,p,r}=setup()
  const a=r.profile
  assert.ok(a.goal && goalSummary(a,p))
  const initial=structuredClone(a.goal)
  g.agents.manage({action:'agentOff',id:p.id})
  g.agents.manage({action:'agentOn',id:p.id})
  assert.deepEqual(initial,a.goal)
  const copy=new Game(structuredClone(g.db))
  assert.deepEqual(copy.agents.report()[0].goal,initial)
  for(let i=0;i<8;i++) planGoal(a,p,true)
  assert.notEqual(a.goal.skill,initial.skill)
  assert.ok(!a.completed)
  const target=a.goal
  p.skills[target.skill]=target.target
  planGoal(a,p)
  assert.equal(a.completed.skill,target.skill)
  assert.notEqual(a.goal.skill,target.skill)
  assert.match(g.agents.report()[0].behavior,/Erreicht/)
})

test('Ein Gruppensieg hebt die Vorsicht nach einer Niederlage erst mit Unterstützung auf', async () => {
  const {needsBackup,rememberWin}=await import('../server/agentGoals.js')
  const {g,p,r}=setup()
  const m={type:'wolf'}
  r.profile.lessons=[{type:'wolf',until:g.now-1}]
  assert.ok(needsBackup(g,r,m))
  rememberWin(g,p,m,1,3)
  assert.ok(needsBackup(g,r,m))
  r.escorted=true
  assert.ok(!needsBackup(g,r,m))
  r.escorted=false
  rememberWin(g,p,m,1,1)
  assert.ok(!needsBackup(g,r,m))
})

test('Expedition folgt dem Team ohne Teleport bis zum Siegel und über die Treppe', async () => {
  const {g,r,p,caller,step}=calledParty()
  const {portals,localObjects}=await import('../client/world.js')
  const floor=depths[0]
  const entrance=portals.find(o=>!depthAt(o) && depthAt(o.dest)===floor)
  Object.assign(p,{x:entrance.x+2,z:entrance.z})
  Object.assign(caller.p,entrance.dest)
  g.instances.enter(caller.p,floor)
  step()
  assert.equal(p.instance,caller.p.instance)
  assert.equal(depthAt(p),floor)
  const seal=localObjects({x:floor.x,z:0},80).find(o=>o.type==='seal')
  const next=portals.find(o=>o.down && depthAt(o)===floor)
  const setGoal=target=>Object.assign(caller.p,{x:target.x+1,z:target.z})
  setGoal(seal)
  g.mobs.length=0
  for(let i=0;i<1200 && !p.seals?.[floor.x];i++) g.tick(0.1,g.now+100)
  assert.ok(p.seals?.[floor.x],JSON.stringify({task:r.task,x:p.x,z:p.z}))
  Object.assign(caller.p,next.dest)
  step()
  assert.equal(depthAt(p),floor)
  p.seals[floor.x]=255
  for(let i=0;i<1200 && depthAt(p)===floor;i++) g.tick(0.1,g.now+100)
  assert.equal(depthAt(p)?.x,depthAt(caller.p)?.x,JSON.stringify({task:r.task,x:p.x,z:p.z}))
})

test('Zwei ausgeruhte KI-Mitglieder erkunden gemeinsam eine Ebene, ohne eine Figur zu versetzen', async () => {
  const {g,s,p,step}=setup()
  const {portals}=await import('../client/world.js')
  g.agents.manage({...profile,name:'Hannes'})
  const id=g.agents.report()[1].id
  g.agents.manage({action:'agentOn',id})
  const other=g.online.get(id)
  g.handle(s,{op:'team',action:'invite',id})
  g.handle(other,{op:'team',action:'accept',id:other.invite.id})
  const floor=depths[0]
  const gate=portals.find(o=>!depthAt(o) && depthAt(o.dest)===floor)
  for(const q of [p,other.p]) Object.assign(q,{x:gate.x+2,z:gate.z})
  step()
  assert.equal(depthAt(p)?.x,floor.x)
  assert.equal(p.instance,other.p.instance)
  for(let i=0;i<3500 && depthAt(p)===floor;i++) {
    g.mobs.length=0
    g.tick(0.1,g.now+100)
  }
  assert.equal(depthAt(p)?.x,floor.next,JSON.stringify(g.agents.report().map(o=>o.task)))
  assert.equal(p.seals[floor.x],3)
  assert.equal(other.p.seals[floor.x],3)
})

test('Ein Brief kommt nur auf ausdrückliche Bitte, privat und genau einmal', async () => {
  const {experience}=await import('../server/agentBonds.js')
  const {deliverLetters}=await import('../server/agentFriends.js')
  const {g,r,p,caller,other,say}=calledParty()
  experience(g,p,caller.p,'rescue')
  const letters = s=>s.messages.filter(m=>m.log?.includes('Brief von'))
  say('Schreib mir')
  deliverLetters(g,caller.p)
  assert.equal(letters(caller).length,0)
  g.now+=1000
  say('Merle, schreib mir')
  const saved=JSON.parse(JSON.stringify(g.db))
  const copy=new Game(saved)
  const messages=[]
  copy.login('Stina',m=>messages.push(m))
  assert.equal(letters({messages}).length,1)
  g.now+=1000
  say('Merle, keine Post')
  deliverLetters(g,caller.p)
  assert.equal(letters(caller).length,0)
  g.now+=1000
  say('Merle Bach, schreib mir')
  deliverLetters(g,caller.p)
  deliverLetters(g,caller.p)
  assert.equal(letters(caller).length,1)
  assert.equal(letters(other).length,0)
  assert.ok(!r.profile.bonds[0].letter)
})
test('Gemeinsame Wirtshausrast erfordert gegenseitige Bekanntschaft und freie Zeit', async () => {
  const {meetForMusic}=await import('../server/agentFriends.js')
  const {experience}=await import('../server/agentBonds.js')
  const {g,p,r}=setup()
  g.agents.manage({...profile,name:'Liese'})
  const id=g.agents.report()[1].id
  g.agents.manage({action:'agentOn',id})
  const q=g.agents.active.get(id), inn={x:p.x,z:p.z}
  r.visit={inn}
  q.innAt=0
  experience(g,p,q.s.p,'victory')
  meetForMusic(g,r,inn)
  assert.ok(!q.visit)
  experience(g,q.s.p,p,'victory')
  meetForMusic(g,r,inn)
  assert.equal(q.visit.friend,p.id)
  assert.equal(r.visit.friend,id)
})
test('Teammitglied kommt mit in die Gaststube und geht nach der Teamleitung wieder hinaus', async () => {
  const {venues}=await import('../client/provinces.js')
  const {streetExit}=await import('../server/visits.js')
  const {g,r,p,caller,step}=calledParty()
  const inn=venues.find(o=>o.kind==='inn')
  const door=streetExit(inn,[],inn)
  Object.assign(p,door)
  Object.assign(caller.p,door)
  g.now+=1000
  g.handle(caller,{op:'act',key:0,id:inn.id})
  step()
  assert.equal(p.room?.venue,inn.id)
  for(let i=0;i<50 && !r.s.innSeat;i++) g.tick(0.1,g.now+100)
  assert.ok(r.s.innSeat)
  g.handle(caller,{op:'exit'})
  step()
  assert.ok(!p.room && !r.s.innSeat)
})

test('Geächtete unterscheiden sich in der Zielwahl und achten Schutzzeiten auch nach Neustart', async () => {
  const {quarry,outlaw}=await import('../server/agentOutlaws.js')
  const {g,r,p,join}=setup([],{pvp:true})
  const near=join('Lutz').p, far=join('Fiona').p
  for(const q of [p,near,far]) Object.assign(q,{x:79,z:-17})
  far.x+=5
  far.hp=15
  const a=r.profile
  a.ethic='evil'
  Object.assign(a.traits,{greed:5,social:2,grudge:2})
  assert.equal(outlaw(a,p),'Opportunist')
  assert.equal(quarry(g,r,q=>g.canPvP(p,q)),far)
  far.aiGrace=g.now+120000
  assert.equal(quarry(g,r,q=>g.canPvP(p,q)),near)
  g.agents.tick()
  assert.equal(near.aiAmbush,g.now+600000)
  const copy=new Game(structuredClone(g.db))
  assert.equal(copy.teams.characters.get(near.id).aiAmbush,near.aiAmbush)
  assert.ok(!quarry(g,r,q=>g.canPvP(p,q)))
  p.karma=-10
  Object.assign(a.traits,{greed:1,helpful:5})
  assert.equal(outlaw(a,p),'Reumütig')
  g.now+=601000
  assert.ok(!quarry(g,r,q=>g.canPvP(p,q)))
})

test('Eine gute KI schützt nur vor einem beobachteten Überfall, niemals nur wegen roter Farbe', async () => {
  const {protectFriend}=await import('../server/agentOutlaws.js')
  const {g,r,p,caller}=calledParty({pvp:true})
  g.agents.manage({...profile,name:'Raban',ethic:'evil'})
  const id=g.agents.report()[1].id
  g.agents.manage({action:'agentOn',id})
  const attacker=g.online.get(id).p
  for(const q of [attacker,p,caller.p]) Object.assign(q,{x:79,z:-17})
  attacker.karma=-50
  const check=()=>protectFriend(g,r,[p,caller.p],q=>g.canPvP(p,q))
  assert.ok(!check())
  g.incoming(attacker,caller.p)
  assert.equal(check(),attacker)
  g.now+=13000
  assert.ok(!check())
})

import { ingredient, sellSurplus } from '../server/agentMarket.js'
test('K10 Echtes Holz vom Spielermarkt wird für den Bogen bezahlt und verbraucht',()=>{
  const {g,p,r,step,join}=setup()
  const seller=join('Handel')
  const {x,z}=markets[0]
  Object.assign(p,{x,z})
  Object.assign(seller.p,{x,z})
  seller.p.bag.wood=1
  const gold=seller.p.bag.gold
  g.handle(seller,{op:'offer',item:'wood',gold:4})
  assert.equal(g.db.offers.length,1)
  assert.ok(!seller.p.bag.wood)
  p.bag.wood=3
  p.bag.gold=4
  r.supplyAt=g.now
  step()
  assert.equal(g.db.offers.length,0)
  assert.equal(seller.p.bag.gold,gold+4)
  assert.ok(!p.bag.gold)
  step()
  assert.equal(p.bag.bow,1)
  assert.ok(!p.bag.wood)
})
test('K10 Keine Käufe bei KI, Team, Gilde oder über Marktpreis',()=>{
  const {g,p,join}=setup()
  const q=join('Verkauf').p
  const offer={owner:q.id,item:'herb',gold:price.herb+1}
  p.bag.gold=100
  g.db.offers.push(offer)
  assert.equal(ingredient(g,p,'herb'),undefined)
  offer.gold=5
  for (const k of ['team','guild']) {
    p[k]=q[k]='together'
    assert.equal(ingredient(g,p,'herb'),undefined)
    delete p[k];delete q[k]
  }
  q.automated=true
  assert.equal(ingredient(g,p,'herb'),undefined)
})
test('K10 Vorräte, Handwerk und Grenzen für Angebote am Markt',()=>{
  const {g,p,r}=setup()
  const {x,z}=markets[0]
  Object.assign(p,{x,z})
  Object.assign(r.profile.weights,{alchemy:5})
  Object.assign(p.bag,{potion:2,herb:10})
  p.quests=[{item:'herb',count:5}]
  assert.equal(sellSurplus(g,r),false)
  p.quests=[]
  g.now+=120001
  assert.ok(sellSurplus(g,r))
  assert.equal(p.bag.herb,8)
  assert.ok(p.bag.potion>=3)
  assert.equal(sellSurplus(g,r),false)
  g.now+=120001
  assert.ok(sellSurplus(g,r))
  assert.equal(g.db.offers[0].item,'potion')
  assert.ok(p.bag.potion>=2)
  Object.assign(r.profile.weights,{fish:5,wood:5})
  Object.assign(p.bag,{fish:20,wood:25})
  g.now+=120001
  assert.ok(sellSurplus(g,r))
  assert.equal(g.db.offers.length,2)
  g.now+=120001
  assert.equal(sellSurplus(g,r),false)
})

test('K11 Verwaltung erklärt Ausrüstungsbedarf ohne gespeicherte Diagnose',()=>{
  const {g,r,p,step}=setup()
  r.supplyAt=g.now
  step()
  const view=g.agents.report()[0]
  assert.match(view.behavior,/Eigener Ausrüstungsbedarf/)
  assert.match(view.behavior,/Nahkampf|Fernkampf|Magie/)
  assert.ok(!JSON.stringify(g.db.agents).includes('Eigener Ausrüstungsbedarf'))
  g.agents.manage({action:'agentOff',id:p.id})
  assert.doesNotMatch(g.agents.report()[0].behavior,/Eigener Ausrüstungsbedarf/)
})
test('K11 Freier Sammler bringt echten Überschuss zum Markt und behält Vorräte',()=>{
  const {g,p,r}=setup()
  const {x,z}=markets[0]
  Object.assign(p,{x:x+6,z})
  r.profile.since=g.now-61000
  r.profile.weights.wood=5
  p.bag.wood=20
  for (let i=0;i<180&&!g.db.offers.length;i++) g.tick(.05,g.now+50)
  assert.equal(g.db.offers[0]?.item,'wood')
  assert.equal(p.bag.wood,19)
  assert.ok(dist(p,markets[0])<3.8)
})

import { bossConcern, sameDefeat } from '../server/agentHunts.js'
import { rememberWin } from '../server/agentGoals.js'
function raiders(count=4) {
  const t=setup([], {martial:true}), {g,p}=t
  for (let i=1;i<count;i++) {
    g.agents.manage({...profile,name:'Wache '+i})
    const {id}=g.agents.report().at(-1)
    g.agents.manage({action:'agentOn',id})
  }
  const party=[...g.agents.active.values()].map(r=>r.s.p)
  assert.equal(party.length,count)
  g.teams.groups.raid=party.map(q=>q.id)
  for(const [i,q] of party.entries()) {
    Object.assign(q,{team:'raid',x:79,z:-17,weapon:i===1?'magic':'blade'})
    q.skills[q.weapon]=75
    q.hp=q.sp=q.mp=200
    q.book=['heal']
    q.bag.herb=4
  }
  const boss=addBoss(g,160,-17)
  return {...t,party,boss}
}
test('Nur eine versammelte, ausgerüstete KI-Gruppe plant von sich aus die Bossjagd',()=>{
  const {g,p,party,boss,step,r}=raiders()
  const [,mage,third,q]=party
  assert.ok(!bossConcern(g,p))
  for (const [obj,key,value] of [[q,'x',150],[third,'hp',10],[q.skills,'blade',59],
    [mage.bag,'herb',0],[mage,'mp',5],[mage,'book',[]],[g.online.get(q.id),'away',true]]) {
    const old=obj[key]
    obj[key]=value
    assert.ok(bossConcern(g,p),key)
    obj[key]=old
  }
  step()
  assert.equal(r.occasion,boss.id)
  assert.ok(r.dest.x>p.x)
  for(const q of party) {q.weapon='magic'; q.skills.magic=80}
  assert.match(bossConcern(g,p),/Front/)
})
test('Bossniederlage gilt für denselben Auftritt über Schlaf, Neustart und andere Niederlagen hinweg',()=>{
  const t=raiders(), {g,p,party,boss,r}=t
  defeat(t,boss)
  g.now+=16*60000
  r.profile.lessons=[]
  assert.ok(sameDefeat(g,p,boss))
  assert.match(bossConcern(g,party[1]),/Teammitglied/)
  assert.ok(!g.agents.report()[0].bossLosses)
  const restored=new Game(structuredClone(g.db),{martial:true})
  restored.now=g.now
  restored.agents.tick()
  const actor=restored.agents.active.get(p.id)
  assert.ok(sameDefeat(restored,actor.s.p,restored.hunts.boss))
  assert.match(restored.agents.report()[0].behavior,/Schon gegen diesen Weltboss/)
  assert.notEqual(actor.occasion,boss.id)
  for (const q of party) {q.skills[q.weapon]=75;q.hp=q.mp=q.sp=200;Object.assign(q,{x:79,z:-17})}
  boss.id='second'
  assert.match(bossConcern(g,p),/stärkeres Team/)
  for(const q of party) q.skills[q.weapon]=85
  assert.ok(!bossConcern(g,p))
  rememberWin(g,p,{type:boss.type},1,4)
  assert.ok(r.profile.bossLosses[boss.type])
  rememberWin(g,p,boss,1,4)
  assert.ok(!r.profile.bossLosses[boss.type])
})
test('Kein Bosszug bei zu schwacher Gruppe, ein Weltereignis bleibt erreichbar',()=>{
  const {g,p,r,party,step}=raiders()
  for (const q of party) q.skills[q.weapon]=30
  g.events.start('orcs')
  const e=g.events.data.active
  Object.assign(e,{x:p.x,z:p.z-70})
  for (const m of e.members) Object.assign(m,{x:e.x,z:e.z})
  step()
  assert.equal(r.occasion,e.id)
  assert.equal(r.dest.z,e.z)
})
test('Menschlicher Ruf ermöglicht einen Versuch, der Tod beendet die Zusage und den automatischen Rückweg',()=>{
  const t=calledParty(), {g,p,caller,step,say,r}=t
  const boss=addBoss(g)
  for(const q of [caller.p,p]) Object.assign(q,{x:79,z:-17})
  step()
  assert.equal(boss.hp,boss.max)
  say('Kommt zum Weltboss!')
  assert.equal(r.mission?.target,boss.id)
  step()
  assert.ok(boss.hp<boss.max)
  defeat(t,boss)
  step()
  assert.ok(!r.mission)
  assert.match(r.task,/Wartet außerhalb/)
  say('Kommt zum Weltboss!')
  assert.equal(r.mission?.target,boss.id)
})
test('Ein fünfter kampfbereiter Gefährte gleicht eine frühere Niederlage gegen dieselbe Bossart aus',()=>{
  const {g,p,party,boss,r}=raiders(5)
  r.profile.bossLosses={[boss.type]:'old'}
  assert.ok(!bossConcern(g,p))
  party[4].hp=1
  assert.match(bossConcern(g,p),/stärkeres Team/)
  boss.type='dragon'
  assert.ok(!bossConcern(g,p))
  boss.type='orcChief'
  r.profile.bossLosses[boss.type]=boss.id
  party[4].hp=200
  assert.ok(bossConcern(g,p))
  assert.ok(bossConcern(g,party[1]))
})

test('Graurücken im Regionschat · zwei gewarnte KI ziehen ab, nur eine antwortet im Umkreis',()=>{
  const {g,party,boss,join,step}=raiders(4)
  Object.assign(boss,{type:'bear',title:'Graurücken',x:84,z:-17,base:{x:84,z:-17},target:party[0].id})
  const caller=join('Stina'), far=join('Kuno')
  Object.assign(caller.p,{x:79,z:-17})
  Object.assign(far.p,{x:140,z:-17})
  for(const q of party.slice(2)) q.x=131
  for(const q of party.slice(0,2)) {
    const r=g.agents.active.get(q.id)
    r.mission={kind:'boss',target:boss.id,caller:caller.p.id,until:g.now+300000}
    r.occasion=boss.id
  }
  g.handle(caller,{op:'chat',channel:'region',text:'Ihr beiden, greift Graurücken bitte nicht an!'})
  const lines=user=>user.messages.filter(m=>m.id!==caller.p.id && m.channel==='region' && m.chat)
  assert.equal(lines(caller).length,1)
  assert.match(lines(caller)[0].chat,/Wir halten Abstand · Graurücken/)
  assert.equal(lines(far).length,0)
  step()
  for (const q of party.slice(0,2)) {
    const r=g.agents.active.get(q.id)
    assert.equal(r.bossWarning,boss.id)
    assert.ok(!r.mission)
    assert.ok(dist(r.dest,boss)>dist(q,boss))
  }
  assert.equal(boss.hp,boss.max)
  for(const q of party.slice(2)) assert.ok(!g.agents.active.get(q.id).bossWarning)
})
test('Bosswarnung berücksichtigt Namen, Sprache, Chatpause, Zuschauer und die nächste Erscheinung',()=>{
  const {g,p,r,step,join}=setup()
  const caller=join('Stina')
  caller.lang='en'
  Object.assign(caller.p,{x:78,z:-17})
  Object.assign(p,{x:79,z:-17})
  const boss=addBoss(g,85)
  const say=text=>g.handle(caller,{op:'chat',channel:'region',text})
  say('Do not attack Grayback!')
  assert.ok(!r.bossWarning)
  g.now+=800
  Object.assign(boss,{type:'bear',title:'Graurücken'})
  r.s.chatAt=g.now+500
  say("Don't attack Grayback!")
  assert.equal(r.bossWarning,boss.id)
  step()
  assert.ok(caller.messages.some(m=>m.id===p.id&&m.channel==='region'&&m.chat.includes('stay away from Grayback')))
  boss.id='other'
  assert.doesNotMatch(bossConcern(g,p),/Warnung/)
  say('Graurücken ist nicht zu stark')
  assert.notEqual(r.bossWarning,boss.id)
  g.now+=800
  say('Hört auf Grauruecken anzugreifen!')
  assert.equal(r.bossWarning,boss.id)
})
test('Fremde können eine menschlich geführte Bossgruppe nicht per Region stoppen, das Team schon',()=>{
  const {g,p,r,say,caller,other}=calledParty()
  const boss=addBoss(g,85)
  for(const q of [p,caller.p,other.p]) Object.assign(q,{x:79,z:-17})
  say('Kommt zum Weltboss!')
  g.now+=800
  g.handle(other,{op:'chat',channel:'region',text:'Lasst Grimmfaust in Ruhe!'})
  assert.equal(r.mission?.target,boss.id)
  assert.ok(!r.bossWarning)
  say('Grimmfaust ist zu stark, zieht euch zurück!')
  assert.equal(r.bossWarning,boss.id)
  assert.ok(!r.mission)
  g.now+=800
  say('Kommt zum Weltboss!')
  assert.equal(r.mission?.target,boss.id)
  assert.ok(!r.bossWarning)
})
test('Zwei angesprochene Namen erhalten die Warnung, dritte Figur und andere Ziele bleiben unberührt',()=>{
  const {g,party,join,boss}=raiders(4)
  const caller=join('Stina')
  Object.assign(caller.p,{x:79,z:-17})
  const say=text=>g.handle(caller,{op:'chat',channel:'region',text})
  say('Greift die Orkbande nicht an!')
  assert.ok(party.every(p=>!g.agents.active.get(p.id).bossWarning))
  g.now+=800
  say('Merle und Wache 1, ihr habt keine Chance gegen Grimmfaust!')
  assert.deepEqual(party.map(p=>g.agents.active.get(p.id).bossWarning),[boss.id,boss.id,undefined,undefined])
})

test('Beitritt bei KI-Leitung entscheidet sich nach Beziehung und aktueller Reichweite', () => {
  const { g, s, p, join } = setup()
  g.handle(s, { op: 'team', action: 'create' })
  for (const name of ['Rivale', 'Reisender', 'Freund']) {
    const user = join(name)
    Object.assign(user.p, { x: p.x, z: p.z })
    if (name === 'Rivale') experience(g, p, user.p, 'clash')
    g.handle(user, { op: 'team', action: 'requestJoin', id: p.team })
    assert.equal(g.teams.applications.size, 1)
    if (name === 'Reisender') user.p.x += 60
    g.now += 1500
    g.teams.expire()
    assert.equal(g.teams.applications.size, 0)
    assert.equal(user.p.team === p.team, name === 'Freund')
  }
})

test('KI bewirbt sich für den Weltboss bei der bestehenden Dreiergruppe und wartet auf Aufnahme', () => {
  const {g,party,boss,step}=raiders()
  const mage=party[1], r=g.agents.active.get(mage.id)
  g.handle(r.s,{op:'team',action:'leave'})
  step()
  const req=g.teams.snapshot(g.online.get(party[0].id)).requests[0]
  assert.equal(req.reason,'Weltboss · Grimmfaust')
  assert.equal(req.automated,true)
  assert.ok(!mage.team)
  assert.match(r.task,/Wartet auf Teambeitritt/)
  assert.match(g.agents.report().find(a=>a.id===mage.id).behavior,/Weltbossziel · Grimmfaust/)
  assert.equal(boss.hp,boss.max)
  g.now+=1300
  g.teams.expire()
  assert.equal(mage.team,party[0].team)
  assert.ok(!bossConcern(g,mage))
  step()
  assert.equal(r.occasion,boss.id)
  rememberWin(g,mage,boss,0.1,4)
  assert.equal(r.profile.huntGoal,boss.type)
  rememberWin(g,mage,boss,1,4)
  assert.equal(r.profile.lastHunt,boss.type)
  assert.ok(!r.profile.huntGoal)
})

function nearbyLeader(t) {
  const {g,p,join}=t
  const lead=join('Leitung')
  Object.assign(p,{x:79,z:-17,weapon:'blade',hp:200,sp:150})
  p.skills.blade=75
  Object.assign(lead.p,{x:114,z:-17})
  g.handle(lead,{op:'team',action:'create'})
  return lead
}
test('KI fragt im Regionsradius an, respektiert Ablehnung und läuft nach Zusage nicht allein zum Boss',()=>{
  const t=setup(), {g,p,r,step}=t
  const lead=nearbyLeader(t)
  const boss=addBoss(g,160,-17)
  const answer=action=>g.handle(lead,{op:'team',action,id:g.teams.snapshot(lead).requests[0].id})
  step()
  answer('rejectJoin')
  step(95000)
  assert.ok(!g.teams.snapshot(lead).requests && !p.team)
  assert.doesNotMatch(r.task,/Wartet auf Teambeitritt/)
  step(820000)
  answer('approveJoin')
  step()
  assert.equal(p.team,lead.p.team)
  assert.match(bossConcern(g,p),/Spieler entscheiden/)
  assert.notEqual(r.occasion,boss.id)
  assert.equal(boss.hp,boss.max)
})
test('Bosswarnung, Auftrittsende und Niederlage verhindern eine verspätete Aufnahme',()=>{
  for (const reason of ['warn','end','loss','timeout']) {
    const t=setup(), {g,p,r,step}=t
    const lead=nearbyLeader(t)
    const boss=addBoss(g,160,-17)
    step()
    const {id}=g.teams.snapshot(lead).requests[0]
    if (reason==='warn') g.handle(lead,{op:'chat',channel:'region',text:'Grimmfaust ist zu stark!'})
    if (reason==='end') boss.hp=0
    if (reason==='loss') r.profile.bossLosses={[boss.type]:boss.id}
    if (reason==='timeout') g.now+=45000
    g.handle(lead,{op:'team',action:'approveJoin',id})
    g.teams.expire()
    assert.ok(!p.team && !g.teams.applications.size,reason)
  }
})
test('KI bevorzugt auch beim Weltereignis ein Team, vermeidet Anfragestürme und respektiert die 40 m',()=>{
  const t=setup(),{g,p,step}=t
  const lead=nearbyLeader(t)
  lead.p.x=p.x+41
  g.events.start('orcs')
  step()
  assert.ok(!g.teams.snapshot(lead).requests)
  lead.p.x=p.x+40
  g.agents.manage({...profile,name:'Jorin'})
  const {id}=g.agents.report().at(-1)
  g.agents.manage({action:'agentOn',id})
  Object.assign(g.online.get(id).p,{x:p.x,z:p.z})
  step(10000)
  const list=g.teams.snapshot(lead).requests
  assert.equal(list.length,1)
  assert.equal(list[0].reason,'Orkbande')
})
test('KI bewirbt sich auch ohne Ereignis und wartet nur 45 Sekunden auf die Leitung',()=>{
  const t=setup(), {g,p,r,step}=t
  const lead=nearbyLeader(t)
  r.inviteAt=g.now
  step()
  assert.equal(g.teams.snapshot(lead).requests[0].reason,undefined)
  assert.ok(!p.team)
  g.now+=45000
  g.teams.expire()
  step()
  assert.ok(!g.teams.snapshot(lead).requests && !p.team)
  assert.doesNotMatch(r.task,/Wartet auf Teambeitritt/)
})
test('Persönlicher Regionsruf bleibt bei Aufnahme ins Team des Rufers gültig',()=>{
  const t=setup(), {g,p,r,step}=t
  const lead=nearbyLeader(t)
  const boss=addBoss(g,160,-17)
  g.handle(lead,{op:'chat',channel:'region',text:'Merle komm zum Weltboss!'})
  step()
  const request = g.teams.snapshot(lead).requests[0]
  g.handle(lead,{op:'team',action:'approveJoin',id:request.id})
  step()
  assert.equal(p.team,lead.p.team)
  assert.equal(r.mission.target,boss.id)
  assert.equal(r.mission.team,lead.p.team)
})

test('Teamrollen · zwei Freiwillige, gezielter Wechsel, eigene Rolle und Ende der Sitzung', async () => {
  const { g, r, p, caller, say } = bearParty()
  g.now += 1800
  g.agents.manage({...profile,name:'Rike'})
  const id = g.agents.report().find(p => p.name === 'Rike').id
  g.agents.manage({action:'agentOn',id})
  const second = g.agents.active.get(id).s
  for (const q of [p,second.p]) {
    Object.assign(q,{x:79,z:-17,weapon:'magic',mp:75,book:['heal']})
    q.bag.herb = 10
    q.skills.magic = q === p ? 45 : 75
  }
  g.handle(caller,{op:'team',action:'invite',id})
  g.handle(second,{op:'team',action:'accept',id:second.invite.id})
  const calls = []
  g.agents.teamDecision = async messages => {
    const c = JSON.parse(messages[1].content)
    calls.push(c)
    return c.erlaubt.includes('heal') ? '{"action":"heal","say":"Ich kümmere mich um euch."}' :
      '{"action":"damage","say":"Ich greife an."}'
  }
  say('Wer übernimmt die Heilung?')
  await settle()
  assert.equal(calls.length,2)
  assert.ok(calls.every(c=>c.rollenfrage && c.erlaubt.includes('heal')))
  assert.equal(second.teamRole.key,'heal')
  assert.ok(!r.s.teamRole)
  const replies = caller.messages.filter(m=>m.channel==='team' && m.id!==caller.p.id)
  assert.equal(replies.length,1)
  assert.equal(replies[0].id,id)
  assert.ok(replies[0].voiceId)
  g.now+=2200
  say('Merle, machst du bitte Schaden?')
  await settle()
  assert.equal(calls.length,3)
  assert.deepEqual(calls.at(-1).erlaubt,['none','damage'])
  assert.equal(r.s.teamRole.key,'damage')
  g.now+=2200
  caller.p.weapon = 'blade'
  say('Ich tanke.')
  assert.equal(caller.teamRole.key,'tank')
  assert.match(caller.messages.at(-1).chat,/Stina · Tank/)
  g.now+=2200
  say('Rollen?')
  assert.match(caller.messages.at(-1).chat,/Rike · Heilung/)
  assert.match(caller.messages.at(-1).chat,/Merle Bach · Schaden/)
  g.now+=2200
  say('Merle, übernimmst du bitte die Heilung?')
  await settle()
  assert.equal(r.s.teamRole.key,'heal')
  assert.equal(second.teamRole,undefined)
  g.now+=2200
  say('Merle, bitte heile und Rike, mach bitte Schaden.')
  await settle()
  assert.equal(r.s.teamRole.key,'heal')
  assert.equal(second.teamRole.key,'damage')
  g.handle(second,{op:'team',action:'leave'})
  assert.equal(second.teamRole,undefined)
  assert.ok(!JSON.stringify(g.db).includes('teamRole'))
})

test('Teamrollen · Absage, fehlende Mittel, Modellfehler und verspätete Zusage ändern keine Rolle', async () => {
  const { g, r, p, caller, say } = bearParty()
  p.weapon = 'blade'
  caller.lang = 'en'
  let calls = 0
  g.agents.teamDecision = async () => { calls++; return '{"action":"none","say":"I would rather guard the rear."}' }
  say('Merle, can you heal?')
  await settle()
  assert.equal(calls,0)
  assert.match(caller.messages.at(-1).chat,/No one available/)
  g.now+=2500
  say('Merle, can you tank?')
  await settle()
  assert.match(caller.messages.at(-1).chat,/guard the rear/)
  assert.ok(!r.s.teamRole)
  for (const answer of ['I will do it.', '{"action":"heal","say":"Sure."}', '{"action":"silent"}']) {
    g.now+=2500
    g.agents.teamDecision = async () => answer
    say('Who can tank?')
    await settle()
    assert.ok(!r.s.teamRole)
  }
  g.now+=2500
  let done
  g.agents.teamDecision = () => new Promise(resolve=>{done=resolve})
  say('Who can tank?')
  g.handle(r.s,{op:'team',action:'leave'})
  done('{"action":"tank","say":"I will hold the line."}')
  await settle()
  assert.ok(!r.s.teamRole && !r.speaking)
  assert.ok(!caller.messages.some(m=>m.chat?.includes('hold the line')))
})

import { asksForInvite } from '../server/agentRegionPlans.js'
import { normalize as normalizeInvite } from '../server/teamAddress.js'

test('Regionschat · eigene Aufnahmebitte von Reisevorschlägen und Absagen trennen',()=>{
  for (const text of ['nehmt mich ins team auf, bitte','Kann ich in euer Team?', 'Lad mich bitte ein!',
    'Könnt ihr mich bitte ins Team aufnehmen?', 'Kann mich jemand einladen?', 'Can I join your team?',
    'Please invite me', 'Invitez-moi dans le groupe', '¿Puedo unirme al equipo?'])
    assert.ok(asksForInvite(normalizeInvite(text)),text)
  for(const text of ['Nehmt mich bitte nicht auf','Wer mag mit zum Orklager?', 'Kannst du Ivo einladen?',
    'Sie wollen mich aufnehmen','Do not invite me','Can you invite him?', 'Nimm mich mit zum Orklager'])
    assert.equal(asksForInvite(normalizeInvite(text)),false,text)
})

test('Regionschat · Teamleitung entscheidet und lädt genau einmal ein, Beitritt erst nach Annahme',async()=>{
  const {g,s,p,join}=setup()
  const user=join('Stina')
  Object.assign(user.p,{x:p.x,z:p.z+3})
  g.handle(s,{op:'team',action:'create'})
  let calls=0
  g.agents.regionDecision=async messages=>{
    const context=JSON.parse(messages[1].content)
    calls++
    assert.ok(context.persönlichkeit && context.erlaubt.includes('team'))
    assert.equal(context.kanal,'region')
    return '{"action":"team","say":"Komm dazu, ich lade dich ein."}'
  }
  g.handle(user,{op:'chat',channel:'region',text:'nehmt mich ins team auf, bitte'})
  await settle()
  assert.equal(calls,1)
  assert.equal(user.invite?.owner,p.id)
  assert.ok(!user.p.team)
  assert.equal(user.messages.filter(m=>m.voiceId && m.channel==='region').length,1)
  g.handle(user,{op:'team',action:'accept',id:user.invite.id})
  assert.equal(user.p.team,p.team)
})

test('Regionschat · Absage, ausgefallenes Modell, Ortswechsel und volle Teams ohne falsche Zusage',async()=>{
  for(const mode of ['no','offline','moved','full','leader']) {
    const {g,s,p,join}=setup()
    const user=join('Stina')
    Object.assign(user.p,{x:p.x,z:p.z+2})
    let calls=0
    if(mode==='full'||mode==='leader') {
      p.team='group'
      g.teams.groups.group=mode==='full'?[p.id,'2','3','4','5']:['human',p.id]
    }
    g.agents.regionDecision=async()=>{
      calls++
      if(mode==='moved') user.p.x+=100
      if(mode==='offline') throw Error('offline')
      return mode==='no'?'{"action":"none","say":"Heute ziehe ich allein los."}':'{"action":"team","say":"Gerne, ich lade dich ein."}'
    }
    g.handle(user,{op:'chat',channel:'region',text:'Merle, nimm mich ins Team auf!'})
    await settle()
    assert.equal(calls,mode==='full'||mode==='leader'?0:1,mode)
    assert.ok(!user.invite && !user.p.team,mode)
    if(mode==='no') assert.ok(user.messages.some(m=>m.voiceId&&m.chat.includes('allein')))
    else assert.ok(user.messages.some(m=>m.log && /Keine Einladung|Teams sind voll/.test(m.log)),mode)
    assert.ok(!user.messages.some(m=>m.voiceId && m.chat.includes('Gerne')))
  }
})

function freeParty(mode='request',steps=['follow']) {
  const group = bearParty()
  const {g} = group, prompts=[], votes=[]
  g.agents.interpret=async messages=>{
    prompts.push(JSON.parse(messages[1].content))
    return JSON.stringify({mode,steps,...(steps.includes('wait')?{seconds:8}:{})})
  }
  g.agents.teamDecision=g.agents.regionDecision=async messages=>{
    const c=JSON.parse(messages[1].content)
    votes.push(c)
    return JSON.stringify(c.erlaubt.includes('yes') ? {action:'yes',say:'Das klingt vernünftig.'}
      : {action:'none',say:'Sollen wir es zusammen versuchen?'})
  }
  return {...group,prompts,votes}
}

test('K20 · Deutungsfehler, unpassende Aktionen und unklare Anliegen bleiben ein echtes Gespräch', async () => {
  for (const raw of ['kaputt', '{"mode":"request","steps":["revive"]}', '{"mode":"clarify","steps":[]}',
    '{"mode":"ignore","steps":[]}', '{"mode":"talk","steps":[],"reason":"other"}', null]) {
    const {g,r,p,caller,say} = freeParty()
    g.agents.interpret = async () => raw
    let question
    g.agents.teamDecision = g.agents.converse = async messages => {
      question = JSON.parse(messages[1].content)
      return 'Wenn ich die Augen schließe, höre ich noch das Knarren der Stege.'
    }
    say('Merle, vermisst du deine Heimat manchmal?')
    await settle()
    assert.equal(caller.messages.at(-1).voiceId, 'agent:'+p.id)
    assert.match(caller.messages.at(-1).chat, /Knarren/)
    assert.equal(question.name,p.name)
    assert.equal(question.geschichte,profile.story)
    assert.deepEqual(question.persönlichkeit,r.profile.traits)
    assert.deepEqual(question.erlaubt,['none'])
    assert.ok(!question.möglichkeiten && !question.vorschlag)
    assert.ok(!r.mission && !r.sideHunt)
  }
})

test('K20 · Nachfragen bleiben bei der angesprochenen Figur und im selben Teilnehmerkreis',async()=>{
  const {g,caller,say,other,r,prompts}=freeParty('talk',[])
  g.now+=1800
  g.agents.manage({...profile,name:'Ivo'})
  const id = g.agents.report().find(p => p.name==='Ivo').id
  g.agents.manage({action:'agentOn',id})
  const ally = g.agents.active.get(id)
  Object.assign(ally.s.p,{x:79,z:-17})
  g.handle(caller,{op:'team',action:'invite',id})
  g.handle(ally.s,{op:'team',action:'accept',id:ally.s.invite.id})
  const replies=[]
  g.agents.teamDecision=async messages=>{
    const context=JSON.parse(messages[1].content)
    replies.push(context)
    return 'Ich suche Federn am Kai.'
  }
  async function send(line) {
    g.now+=3000
    say(line)
    await settle()
  }
  await send('Ivo, was würdest du mit einem freien Tag anfangen?')
  await send('Und warum gerade das?')
  assert.deepEqual(replies.map(q=>q.name),['Ivo','Ivo'])
  assert.deepEqual(replies.at(-1).bisher[0],{frage:prompts[0].nachricht,antworten:[{name:'Ivo',aussage:'Ich suche Federn am Kai.'}]})
  await send('Merle, wie geht es dir nach dem Verlust?')
  assert.equal(replies.at(-1).name,r.s.p.name)
  await send('Und heute?')
  await send('Was erinnert dich daran?')
  assert.equal(replies.at(-1).bisher.length,3)
  await send('Und was meint ihr alle dazu?')
  assert.deepEqual(replies.slice(-2).map(q=>q.name).sort(),['Ivo','Merle Bach'])
  Object.assign(other.p,{x:79,z:-17})
  g.handle(caller,{op:'team',action:'invite',id:other.p.id})
  g.handle(other,{op:'team',action:'accept',id:other.invite.id})
  assert.equal(other.p.team,caller.p.team)
  await send('Merle, erzähl mir mehr.')
  assert.deepEqual(replies.at(-1).bisher,[])
  assert.doesNotMatch(JSON.stringify(g.db),/Federn am Kai|freien Tag/)
})

test('K20 · Eine Gesprächsantwort darf keine Zustimmung, keinen Befehl und keinen Folgeplan auslösen', async()=>{
  for (const response of ['{"action":"yes","say":"Ich folge dir!"}','{"action":"follow","say":"Ich folge dir!"}','Hallo\n/admin gold']) {
    const {g,r,caller,say}=freeParty('talk',[])
    g.agents.teamDecision=async()=>response
    say('Was denkst du über Gefolgschaft?')
    await settle()
    assert.ok(!r.mission && !r.itinerary && !r.companion)
    assert.ok(!caller.messages.some(m=>m.voiceId))
    assert.equal(r.dialogStats.result,'error')
  }
})

test('K20 · Beim Wechsel der Anrede kann eine Bestätigung kein früheres Angebot ausführen',async()=>{
  const {g,r,caller,say,prompts}=freeParty('suggest',['follow'])
  say('Merle, wäre ein gemeinsamer Weg sinnvoll?')
  await settle()
  g.now+=3000
  let context
  g.agents.interpret=async messages=>{
    context=JSON.parse(messages[1].content)
    return '{"mode":"confirm","steps":[]}'
  }
  say('Einverstanden.')
  await settle()
  assert.equal(context.bisher[0].frage,prompts[0].nachricht)
  assert.ok(!context.offen && !r.mission)
  assert.match(caller.messages.at(-1).log,/Lage/)
})

test('K20 · Privates Gespräch behält Rückfragen sitzungsgebunden, ohne Klartext in der Welt',async()=>{
  const {g,join}=setup()
  const a=join('Stina'), b=join('Janne')
  const input=[]
  g.agents.converse=async messages=>{
    input.push(JSON.parse(messages[1].content))
    return '{"action":"none","say":"Am liebsten die blauen Federn."}'
  }
  async function send(s,line) {
    g.now+=3000
    g.handle(s,{op:'chat',text:'@Merle Bach '+line})
    await settle()
  }
  await send(a,'Welche Federn behältst du für dich?')
  await send(b,'Was gibt es Neues?')
  assert.deepEqual(input.at(-1).bisher,[])
  await send(a,'Wieso gerade die?')
  assert.deepEqual(input.at(-1).bisher,[{frage:'Welche Federn behältst du für dich?',antwort:'Am liebsten die blauen Federn.'}])
  assert.doesNotMatch(JSON.stringify(g.db),/behältst du|blauen Federn/)
  g.now+=91000
  await send(a,'Wo gehst du sammeln?')
  assert.deepEqual(input.at(-1).bisher,[])
})


test('Teampläne nennen das gewählte Ereignis auch aus der Ferne und verwerfen erfundene Reiseziele',async()=>{
  const {g,r,p,caller,say,votes}=freeParty('plan',[])
  g.events.start('orcs')
  const e=g.events.data.active
  Object.assign(e,{x:p.x+280,z:p.z})
  for (const m of e.members) Object.assign(m,{x:e.x,z:e.z})
  r.occasion=e.id
  r.profile.story='Ich stamme aus Goldwacht.'
  g.agents.teamDecision=async messages=>{
    votes.push(JSON.parse(messages[1].content))
    return JSON.stringify({action:'none',say:'Gehen wir nach Goldwacht.'})
  }
  say('Was machen wir?')
  await settle()
  assert.equal(votes[0].einsatz.name,'Orkbande')
  assert.equal(votes[0].einsatz.vereinbart,false)
  assert.match(caller.messages.at(-1).chat,/Mein Vorschlag · Orkbande/)
  assert.ok(!r.mission)
  g.now+=3000
  say('Kommt zur Orkbande!')
  const mission=r.mission
  assert.equal(mission.target,e.id)
  g.now+=3000
  say('Woran arbeiten wir denn gerade gemeinsam?')
  await settle()
  assert.equal(votes.at(-1).einsatz.vereinbart,true)
  assert.match(caller.messages.at(-1).chat,/Unser vereinbartes Ziel · Orkbande/)
  assert.equal(r.mission,mission)
  g.now+=3000
  say('Was machen wir?')
  g.events.finish('victory')
  await settle()
  assert.match(caller.messages.at(-1).chat,/Lage hat sich geändert/)
})

test('Ein allgemeiner Weltruf ersetzt weder eine Warteabsprache noch ein anderes Ziel',async()=>{
  const {g,r,say,votes}=freeParty('plan',[])
  g.events.start('orcs')
  r.occasion=g.events.data.active.id
  say('Wartet hier 60 Sekunden')
  assert.equal(r.mission?.kind,'wait')
  g.now+=3000
  say('Was machen wir jetzt?')
  await settle()
  assert.equal(votes[0].absprache,'wait')
  assert.equal(votes[0].einsatz,undefined)
})

test('K13–K15 · freie Bitte im Regionschat löst genau eine echte Einladung aus, auch bei zwölf Figuren',async()=>{
  const {g,join,p} = setup()
  const user=join('Stina')
  let reads=0, decisions=0
  for (let i=1;i<12;i++) {
    assert.equal(g.agents.manage({...profile,name:'Probe '+i}),undefined)
    const {id}=g.agents.report().at(-1)
    g.agents.manage({action:'agentOn',id})
  }
  assert.equal(g.agents.active.size,12)
  for(const {s} of g.agents.active.values()) Object.assign(s.p,{x:user.p.x,z:user.p.z})
  const text='In eurer Truppe würde ich noch gut mitmischen, habt ihr ein Plätzchen?'
  g.agents.interpret=async messages=>{
    const c=JSON.parse(messages[1].content)
    reads++
    assert.equal(c.nachricht,text)
    assert.equal(c.figuren.length,2)
    assert.ok(c.figuren[0].möglichkeiten.invite)
    assert.ok(c.rufer.ort)
    assert.ok(!messages[1].content.includes(user.p.id))
    return '{"mode":"request","steps":["invite"]}'
  }
  g.agents.regionDecision=async ()=>{ decisions++; return '{"action":"yes","say":"Ich hätte noch Platz!"}' }
  g.handle(user,{op:'chat',channel:'region',text})
  await settle()
  assert.equal(reads,1)
  assert.equal(decisions,1)
  assert.equal(user.invite.owner,p.id)
  assert.ok(!user.p.team)
  assert.equal(user.messages.at(-1).channel,'region')
  assert.equal(user.messages.at(-1).chat,'Ich hätte noch Platz!')
})

test('K13 · vier Sprachen, direkte Anrede, Menschen und deterministische Rufe',async()=>{
  for (const [lang,line] of Object.entries({de:'Bleib mir auf den Fersen',en:'Shadow my footsteps',fr:'Reste dans mon sillage',es:'Pisa donde yo pise'})) {
    const {caller,say,r,prompts,votes,g,other} = freeParty()
    caller.lang=lang
    say('Merle, '+line)
    await settle()
    assert.equal(prompts[0].nachricht,'Merle, '+line)
    assert.equal(prompts[0].direkt,true)
    assert.equal(votes[0].sprache,prompts[0].sprache)
    assert.equal(r.mission.kind,'follow')
    g.now+=3000
    Object.assign(other.p,{x:79,z:-17})
    g.handle(caller,{op:'team',action:'invite',id:other.p.id})
    g.handle(other,{op:'team',action:'accept',id:other.invite.id})
    say('Janne, '+line)
    await settle()
    assert.equal(prompts.length,1)
    g.now+=3000
    say('Wartet hier 10 Sekunden')
    await settle()
    assert.equal(prompts.length,1)
    assert.equal(r.mission.kind,'wait')
  }
})

test('K14 · ungültige oder fehlende Vorschläge, Rückfragen und Ablehnung bleiben ohne Spielaktion',async()=>{
  for(const result of [null,'','invalid','{"mode":"request","steps":["follow"],"id":"fake"}',
    '{"mode":"request","steps":["heal"]}','{"mode":"request","steps":["/item"]}',
    '{"mode":"request","steps":["wait"],"seconds":601}','{"mode":"confirm","steps":[]}',
    '{"mode":"clarify","steps":[]}','{"mode":"request","steps":["follow"]}']) {
    const {g,r,say,caller}=freeParty()
    g.agents.interpret=async()=>result
    g.agents.teamDecision=async()=>'{"action":"none","say":"Ich bleibe lieber hier."}'
    say('Bleib mir dicht auf den Fersen')
    await settle()
    assert.ok(!r.mission && !r.sideHunt && !r.speaking)
    assert.notEqual(caller.messages.at(-1).id,caller.p.id)
    assert.ok(!JSON.stringify(g.agents.report()).includes('auf den Fersen'))
    assert.ok(!JSON.stringify(g.db).includes('auf den Fersen'))
  }
})

test('K16 · Angebot nur im gleichen Team kurz bestätigbar, keine Gesprächsdaten im Spielstand',async()=>{
  for (const age of [3000,91000]) {
    const {g,r,say,votes,caller}=freeParty('suggest',['follow'])
    say('Wäre ein gemeinsamer Weg sinnvoll?')
    await settle()
    assert.ok(!r.mission)
    g.now+=age
    let followup
    g.agents.interpret=async m=>{followup=JSON.parse(m[1].content);return '{"mode":"confirm","steps":[]}'}
    say('Einverstanden, machen wir so.')
    await settle()
    assert.equal(!!r.mission,age===3000)
    assert.equal(followup.bisher.length,age===3000?1:0)
    assert.equal(votes.length,age===3000?2:1)
    assert.ok(!JSON.stringify(g.db).includes('gemeinsamer Weg'))
    assert.ok(!JSON.stringify(g.agents.report()).includes('Einverstanden'))
    assert.ok(caller.messages.some(m=>m.chat==='Sollen wir es zusammen versuchen?'))
  }
})

test('K17 · eigene Stimmen, eine freiwillige Gegenrede, kein Zwang zur Mehrheit',async()=>{
  const {g,caller,say,r}=freeParty()
  const friends=[r]
  for(const name of ['Rike','Jan']) {
    g.now+=1800
    g.agents.manage({...profile,name})
    const {id}=g.agents.report().find(p=>p.name===name)
    g.agents.manage({action:'agentOn',id})
    const ally=g.agents.active.get(id)
    Object.assign(ally.s.p,{x:79,z:-17})
    g.handle(caller,{op:'team',action:'invite',id})
    g.handle(ally.s,{op:'team',action:'accept',id:ally.s.invite.id})
    friends.push(ally)
  }
  const voices=[]
  g.agents.teamDecision=async messages=>{
    const c=JSON.parse(messages[1].content)
    voices.push(c)
    return c.name==='Jan'?'{"action":"none","say":"Ich halte hier Wache."}':'{"action":"yes","say":"Ich bin dabei."}'
  }
  say('Bleibt mir dicht auf den Fersen.')
  await settle()
  assert.deepEqual(friends.map(a=>!!a.mission),[true,true,false])
  assert.equal(voices.length,4)
  assert.equal(voices[3].mehrheit,'yes')
  assert.equal(voices[3].diskussion.length,3)
})

test('K18 · Etappen prüfen Zeit, Wellen, Gefahr und neue Befehle',async()=>{
  for (const change of ['none','wave','injury','order','leave']) {
    const {g,say,r,caller,step,prompts}=freeParty('request',['wait','follow'])
    say('Erst acht Sekunden innehalten, dann hinter mir her.')
    await settle()
    assert.equal(r.mission.kind,'wait')
    step(4000)
    assert.equal(r.mission.kind,'wait')
    if(change==='wave') g.events.start('orcs')
    if(change==='injury') r.s.p.hp=10
    if(change==='order') say('Treffen wir uns hier')
    if(change==='leave') g.handle(caller,{op:'team',action:'leave'})
    step(4100)
    assert.equal(r.mission?.kind,change==='none'?'follow':change==='order'?'meet':undefined)
    assert.ok(!r.itinerary)
    assert.equal(prompts.length,1)
  }
})

test('K19 · verspätete Stimmen und Wechsel der Gruppe, Diagnose ohne Klartext',async()=>{
  const {g,say,r,caller}=freeParty()
  let release
  g.agents.teamDecision=()=>new Promise(resolve=>{release=resolve})
  say('Bleib mir auf den Fersen')
  await settle()
  g.handle(caller,{op:'team',action:'leave'})
  release('{"action":"yes","say":"Bin hinter dir."}')
  await settle()
  assert.ok(!r.mission && !r.speaking)
  assert.equal(g.agents.report()[0].dialogue.result,'changed')
  assert.ok(!caller.messages.some(m=>m.chat==='Bin hinter dir.'))
})

test('K14 · Heilung kostet echte Reagenzien, erst danach darf das Team los',async()=>{
  for(const reagents of [0,2]) {
    const {g,p,say,r,caller,step}=freeParty('request',['heal','follow'])
    Object.assign(p,{weapon:'magic',mp:75,book:['heal']})
    p.bag.herb=reagents
    p.skills.magic=70
    caller.p.hp=40
    say('Flicke mich zusammen, danach benötige ich deinen Geleitschutz.')
    await settle()
    if (reagents) {
      assert.equal(caller.p.hp,40)
      g.tick(0,r.s.art.release)
    }
    assert.equal(caller.p.hp>40,!!reagents)
    assert.equal(p.bag.herb,reagents?1:0)
    assert.ok(!r.mission)
    step(1500)
    assert.equal(r.mission?.kind,reagents?'follow':undefined)
    assert.equal(g.agents.report()[0].dialogue.actions,Number(!!reagents))
  }
})

test('K15 · ein verschwundenes Tier wird nicht durch einen neuen Spawn ersetzt',async()=>{
  const {g,say,r,caller}=freeParty('request',['hunt:bear'])
  let release
  g.agents.teamDecision=()=>new Promise(resolve=>{release=resolve})
  say('Das braune Tier neben uns, schnappen wir uns das!')
  await settle()
  const bear=g.mobs.find(m=>m.id==='bear1')
  g.mobs.push({...bear,id:'bear2'})
  bear.hp=0
  release('{"action":"yes","say":"Ich bin bereit."}')
  await settle()
  assert.ok(!r.sideHunt)
  assert.match(caller.messages.at(-1).chat,/geändert/)
})

test('K16 · keine Übernahme aus dem Team in die Gilde, Gildenantwort bleibt intern',async()=>{
  const {g,p,say,caller,other,prompts}=freeParty('talk',[])
  g.guilds.groups.push({id:'group'})
  p.guild=caller.p.guild='group'
  say('Was hältst du vom Kristallpass?')
  await settle()
  g.now+=3000
  g.handle(caller,{op:'guildChat',guild:p.guild,text:'Und was hältst du von den Minen?'})
  await settle()
  assert.equal(prompts[1].kanal,'guild')
  assert.deepEqual(prompts[1].bisher,[])
  assert.ok(!JSON.stringify(prompts[1]).includes('Kristallpass'))
  assert.match(caller.messages.at(-1).guildChat,/versuchen/)
  assert.ok(!other.messages.some(m=>m.guildChat))
})

test('K18 · rechtzeitig vor einer Welle wieder zum Ereignis und ohne erneute Modellabfrage',async()=>{
  const {g,say,r,step,prompts}=freeParty('request',['untilWave','event'])
  g.events.start('orcs')
  const e=g.events.data.active
  Object.assign(e,{x:79,z:-17})
  for(const m of e.members) m.hp=0
  g.events.check(e)
  e.arrival=g.now+24000
  say('Kurze Verschnaufpause, dann wieder zum Gefecht sobald die nächste Welle naht.')
  await settle()
  assert.equal(r.mission.kind,'wait')
  assert.equal(r.mission.until,e.arrival-10000)
  step(14200)
  assert.equal(r.mission.kind,'event')
  assert.equal(r.mission.target,e.id)
  assert.equal(prompts.length,1)
  assert.match(agentPanel({agents:g.agents.report()},String,()=>''),/Freie Gespräche · Team · Handlung begonnen/)
})

test('K19 · nach Ortswechsel keine Einladung, bei Ausfall Feedback ohne Befehl',async()=>{
  for (const leave of [true,false]) {
    const {g,p,join}=setup()
    const user=join('Stina')
    Object.assign(user.p,{x:p.x,z:p.z})
    let release
    g.agents.interpret=()=>new Promise(resolve=>{release=resolve})
    g.agents.regionDecision=async()=>'{"action":"yes","say":"Ich hätte Platz."}'
    g.handle(user,{op:'chat',channel:'region',text:'Ist noch ein Plätzchen unter euch frei?'})
    await settle()
    if(leave) user.p.x+=100
    release(leave?'{"mode":"request","steps":["invite"]}':null)
    await settle()
    assert.ok(!user.invite)
    assert.equal(g.agents.report()[0].dialogue.result,leave?'changed':'error')
    if(!leave) assert.match(JSON.stringify(user.messages.at(-1)),/antworten/)
  }
})

test('KI-Aussehen bleibt beim Speichern, bei Teiländerungen und nach dem Laden erhalten', () => {
  const g = new Game({spawns:[]})
  const look = {gender:1, race:3, skin:4, hair:0, cut:2}
  assert.equal(g.agents.manage({...profile,look,color:0}), undefined)
  const [a] = g.agents.report()
  assert.deepEqual(a.look,look)
  assert.equal(a.color,0)
  const change = {...profile,id:a.id}
  assert.equal(g.agents.manage({action:'agentOn',id:a.id}),undefined)
  assert.equal(g.agents.manage({...change,look:{race:2},color:4}),undefined)
  const expected = {...look,race:2}
  assert.deepEqual(g.agents.active.get(a.id).s.p.look,expected)
  for (const bad of [{race:4},{hair:-1},{gender:1.5},{race:'auto'},{id:1},[],null]) {
    assert.ok(g.agents.manage({...change,look:bad,name:'Keine Änderung'}))
  }
  assert.ok(g.agents.manage({...change,color:5,look:{race:0}}))
  assert.equal(g.agents.manage(change),undefined)
  const [copy] = new Game(JSON.parse(JSON.stringify(g.db))).agents.report()
  assert.equal(copy.id,a.id)
  assert.equal(copy.name,a.name)
  assert.deepEqual(copy.look,expected)
  assert.equal(copy.color,4)
})

test('KI-Verwaltung zeigt nur die gewählte Figur und lässt neue Figuren getrennt anlegen', () => {
  const g = new Game({spawns:[]})
  for(const name of ['Anna','Enno']) g.agents.manage({...profile,name})
  const agents = g.agents.report()
  const render = id => agentPanel({agents},String,(label,op,id)=>op+'-'+id,id)
  const second = render(agents[1].id)
  assert.equal(second.match(/class="traveller"/g).length,1)
  assert.ok(second.includes('editHero-'+agents[1].id))
  assert.match(second,/value="Enno" placeholder=/)
  assert.match(render('new'),/data-agent=""/)
})

test('Zwischen Entscheidungen folgt die KI dem geprüften Weg und respektiert einen Stopp',()=>{
  const g=new Game({spawns:[]})
  const p=g.create('probe','Test')
  p.automated=true
  const s=g.login('probe',()=>{})
  const path=[1,2,3].map(i=>({x:p.x+i,z:p.z}))
  const r={s,path,profile:{traits:{patience:5,ambition:1}}}
  const target={x:p.x+24,z:p.z}
  const calm=travelPlan(g,r,target)
  r.profile.traits={patience:1,ambition:5}
  assert.ok(travelPlan(g,r,target).pace>calm.pace)
  r.onMission=true
  assert.deepEqual(travelPlan(g,r,target),{sprint:true,pace:1})
  g.handle(s,{op:'move',dx:1,dz:0,...path[0],stop:.01})
  p.x=s.goal.x-.1
  followRoute(g,r)
  assert.equal(s.goal.x,target.x-22)
  g.handle(s,{op:'move',dx:0,dz:0})
  followRoute(g,r)
  assert.ok(!s.goal)
})

test('KI am Riss bleibt am Stein stehen und schließt das Ritual wie ein Spieler ab',()=>{
  const {g,p,step}=setup([],{adventures:true,martial:true})
  g.events.start('rift')
  const e=g.events.data.active
  g.now=e.arrival
  g.events.tick()
  const n=e.nodes[0]
  Object.assign(p,{x:n.x,z:n.z,hp:200})
  step()
  assert.equal(n.ritual?.id,p.id)
  step()
  g.now+=2800
  g.events.tick()
  assert.equal(e.progress,1)
  assert.ok(e.participants.includes(p.id))
  g.events.finish('defeat')
  assert.ok(p.eventSetbacks.rift>g.now)
})

test('Eine KI folgt dem Hinweis am Rosenstrand und prüft und pflückt selbst', () => {
  const {g,s,p,r} = setup()
  Object.assign(p,{x:-216,z:309})
  p.skills.herb=85
  Object.assign(r,{intent:'prepare',project:{resource:'rose'},guided:true,supplyAt:g.now+90000,rethink:g.now+90000})
  let searched=false,inspected=false
  for(let i=0;i<220 && !p.botany?.counts.rose;i++){
    g.tick(0.1,g.now+100)
    searched ||= !!s.search
    inspected ||= s.work?.kind==='herb'
  }
  assert.ok(searched,r.task)
  assert.ok(inspected,r.task)
  assert.equal(p.botany?.counts.rose,1,r.task)
  assert.ok(p.bag.rose>0)
})

import { arena, fight } from '../tools/lernarena/arena.mjs'
import { controller, demonstrations, fresh, imitate } from '../tools/lernarena/net.mjs'

test('Lernarena · echte Kampfaktionen, gleiche Startlagen und keine fortgeschriebenen Figuren', () => {
  const rand = Math.random
  const policy = controller(fresh(71))
  for (const scene of ['wolf', 'pack', 'champion']) {
    const base = arena(123, scene, 'A').frame()
    assert.equal(base.wolves.length, scene === 'pack' ? 3 : 1)
    if (scene === 'champion') assert.ok(base.wolves[0][3] >= 1450)
    for (const mode of ['B', 'C']) assert.deepEqual(arena(123, scene, mode, policy).frame(), base)
  }
  const first = [], second = []
  fight(123, 'wolf', 'B', policy, first)
  fight(123, 'wolf', 'B', policy, second)
  assert.deepEqual(first, second)
  assert.equal(first[1].t, 50)
  assert.ok(first.some(f => f.mp < first[0].mp))
  assert.throws(() => arena(123, 'wolf', 'B', () => { throw Error('Ausfall') }).step(), /Ausfall/)
  assert.equal(Math.random, rand)
})

test('Lernarena · blockierte Aktion bleibt gesperrt, Bewegungsbeispiele sind trotzdem möglich', () => {
  let decision
  const duel = arena(123, 'wolf', 'human', sample => {
    assert.deepEqual(sample, decision)
    return { move: 0, action: 1 }
  })
  for (let i = 0; i < 2; i++) {
    decision = duel.sample()
    assert.equal(decision.mask[1], i === 0)
    for (let tick = 0; tick < 6; tick++) duel.step()
  }
  assert.ok(duel.frame().mp >= duel.frame().mana * decision.x[1])
  const row = { ...decision, move: 1, action: null }
  const data = { format: 'lernarena-1', consent: true, rows: [row] }
  assert.deepEqual(demonstrations(data), [row])
  assert.throws(() => demonstrations({ ...data, consent: false }))
  for (const invalid of [{ move: 5 }, { action: 1 }, { x: [NaN] }, { mask: [] }])
    assert.throws(() => demonstrations({ ...data, rows: [{ ...row, ...invalid }] }))
})

test('Lernarena · Nachahmung lernt zwei verschiedene Entscheidungen eines künstlichen Lehrers', () => {
  const initial = fresh(81)
  const rows = []
  for (let i = 0; i < 40; i++) {
    const sample = arena(Math.imul(42000 + i, 0x9e3779b1), 'wolf', 'human').sample()
    const close = sample.x[3] < 0.4
    rows.push({ ...sample, move: close ? 1 : 0, action: close ? 3 : 2 })
  }
  const examples = demonstrations({ format: 'lernarena-1', consent: true, rows })
  const policy = controller(imitate(initial, examples.slice(0, 30), 60))
  const correct = examples.slice(30).filter(row => {
    const prediction = policy(row)
    return prediction.move === row.move && prediction.action === row.action
  })
  assert.ok(correct.length >= 8)
  assert.deepEqual(initial, fresh(81))
})

test('K21 · Nur bestätigte persönliche Erinnerungen überstehen einen Neustart, für genau dieses Paar', async()=>{
  const {g,join,p}=setup()
  const a=join('Stina'), b=join('Janne')
  let context
  const respond=async messages=>{
    context=JSON.parse(messages[1].content)
    return JSON.stringify({action:'none',say:'Das wäre eine schöne Zuflucht.',memory:{key:'wish',text:'Ein Haus am Kai'}})
  }
  g.agents.converse=respond
  async function ask(world,s,text) {
    world.now+=3000
    world.handle(s,{op:'chat',text:'@Merle Bach '+text})
    await settle()
  }
  const manage=(world,s,action='list',token)=>{
    world.handle(s,{op:'personalNotes',action,token,text:'Fremder Text'})
    return s.messages.at(-1).personalNotes
  }
  await ask(g,a,'Ich würde gerne ein Haus am Wasser bauen.')
  assert.deepEqual(context.persönlicheNotizen,[])
  assert.doesNotMatch(JSON.stringify(g.db),/Haus am Kai|Haus am Wasser/)
  const [offer]=manage(g,a)
  assert.equal(offer.seconds,90)
  assert.deepEqual(manage(g,b,'save',offer.token),[])
  const [saved]=manage(g,a,'save',offer.token)
  assert.equal(saved.days,30)
  assert.equal(saved.text,'Ein Haus am Kai')
  assert.deepEqual(manage(g,a,'save',offer.token),[saved])
  assert.deepEqual(manage(g,b,'forget',saved.token),[])
  await ask(g,b,'Was weißt du über mich?')
  assert.deepEqual(context.persönlicheNotizen,[])
  assert.doesNotMatch(JSON.stringify(g.agents.report()),/Haus am Kai/)
  g.leave(a)
  const copy=new Game(structuredClone(g.db))
  const messages=[]
  const s=Object.assign(copy.login('Stina',m=>messages.push(m)),{messages})
  copy.agents.tick()
  copy.agents.converse=respond
  assert.deepEqual(manage(copy,s).map(n=>n.text),['Ein Haus am Kai'])
  assert.ok(copy.agents.active.has(p.id))
  await ask(copy,s,'Was wollte ich noch einmal bauen?')
  assert.deepEqual(context.bisher,[])
  assert.match(context.persönlicheNotizen[0],/Haus am Kai/)
  assert.deepEqual(manage(copy,s,'forget',saved.token),[])
  await ask(copy,s,'Und sonst?')
  assert.deepEqual(context.persönlicheNotizen,[])
  assert.deepEqual(context.bisher,[])
  g.now+=31*86400000
  assert.deepEqual(manage(g,b),[])
  const c=g.login('Stina',()=>{})
  await ask(g,c,'Was weißt du noch?')
  assert.deepEqual(context.persönlicheNotizen,[])
})

test('K21 · Veraltete Angebote, fremde Daten und unzulässige Vorschläge werden nicht gespeichert',async()=>{
  const {g,join}=setup(),s=join('Matti')
  async function propose(text) {
    g.agents.converse=async()=>JSON.stringify({say:'Ich höre dir zu.',action:'none',memory:{key:'story',text}})
    g.now+=3000
    g.handle(s,{op:'chat',text:'@Merle Bach Ich bin in der Nähe der Mühle aufgewachsen.'})
    await settle()
    g.handle(s,{op:'personalNotes',action:'list'})
    return s.messages.at(-1).personalNotes
  }
  for(const text of ['<script>', 'x'.repeat(111), '/admin attack', 'Passwort 123', 'name@example.com'])
    assert.deepEqual(await propose(text),[])
  const [draft]=await propose('Kindheit an der Mühle')
  g.now+=90000
  g.handle(s,{op:'personalNotes',action:'save',token:draft.token})
  assert.deepEqual(s.messages.at(-1).personalNotes,[])
  assert.ok(!g.db.personalNotes)
})

import { agentKnowledge } from '../server/agentKnowledge.js'
import { venues as visitVenues } from '../client/provinces.js'

test('Admin · die manuelle Phase erhält den Zeitplan und doppelte Klicks verschieben ihn nicht', () => {
  const {g,p,r,step}=setup()
  const run = action=>g.agents.manage({id:p.id,action})
  const render = ()=>agentPanel({agents:g.agents.report()},String,(_,op)=>op,p.id)
  assert.match(render(),/agentSleep/)
  assert.equal(run('agentSleep'),undefined)
  assert.match(render(),/agentWake/)
  const deadline=g.now+15*60000
  assert.ok(r.profile.enabled && !g.agents.active.has(p.id))
  step(5000)
  run('agentSleep')
  assert.equal(r.profile.until,deadline)
  assert.equal(run('agentWake'),undefined)
  assert.equal(r.profile.until,g.now+20*60000)
  assert.ok(g.agents.active.has(p.id))
  step(20*60000+1000)
  assert.ok(!r.profile.awake)
  run('agentOff')
  assert.ok(run('agentWake'))
  assert.ok(!g.agents.active.has(p.id))
})

function atDoor(guild=false,group=setup()) {
  const {g,p,join}=group
  const host=group.caller || join('Vera')
  const h={id:'home1',size:0,x:142,z:-306,r:4,center:2600,items:{},guests:[],wear:0,
    owner:host.p.id,sleepers:[],bag:{}}
  if (guild) {
    h.stone={id:'group',name:'Die Raben'}
    g.guilds.groups.push({...h.stone})
    p.guild=host.p.guild=h.stone.id
  } else h.guests.push(p.id)
  g.db.homes.push(h)
  for(const a of [host.p,p]) Object.assign(a,{x:h.x+h.r+1,z:h.z})
  g.handle(host,{op:'enter',item:h.id})
  assert.equal(host.p.room?.id,h.id)
  const prompts=[]
  g.agents.converse=async messages=>{
    prompts.push(JSON.parse(messages[1].content))
    return JSON.stringify({action:'enter',say:'Gern, ich komme mit.'})
  }
  async function ask() {
    g.handle(host,{op:'chat',text:'@Merle Bach Willst du nicht mit rein?'})
    await settle()
  }
  return {...group,h,host,ask,prompts}
}

test('Hausbesuch · aus dem Innenraum eine KI mit Ersatzschlüssel einladen und wieder gehen',async()=>{
  const {ask,host,p,g,step,h,prompts}=atDoor()
  await ask()
  assert.equal(prompts[0]?.besuch?.zugang,true)
  step()
  assert.equal(p.room?.id,h.id)
  assert.ok(g.online.get(p.id).goal)
  g.handle(host,{op:'exit'})
  step()
  assert.ok(!p.room)
})

test('Hausbesuch · fehlender und nachträglich entzogener Schlüssel, Entfernung zur Tür',async()=>{
  for (const reason of ['missing','revoked','far']) {
    const {p,ask,host,h,step,r,prompts}=atDoor()
    if (reason==='missing') h.guests=[]
    if (reason==='far') p.x+=40
    await ask()
    if (reason==='revoked') {
      assert.ok(r.guest)
      h.guests=[]
    }
    if (reason==='far') assert.equal(prompts.length,0)
    step()
    assert.ok(!p.room && !r.guest)
    if (reason!=='far') assert.match(JSON.stringify(host.messages),/Zutrittsrecht/)
  }
})

test('Gildenstein · Einladung über Gildenchat, Besuchsnachweis und Ende bei Austritt',async()=>{
  const {g,p,host,h,step,r}=atDoor(true)
  g.agents.interpret=async()=>JSON.stringify({mode:'request',steps:['enter']})
  g.agents.teamDecision=g.agents.regionDecision=async()=>JSON.stringify({action:'yes',say:'Ich komme mit.'})
  g.handle(host,{op:'guildChat',guild:p.guild,text:'Merle Bach, willst du mit reinkommen?'})
  await settle()
  assert.ok(r.guest,JSON.stringify(host.messages).slice(-450))
  step()
  assert.equal(p.room?.id,h.id)
  assert.equal(r.profile.lastHall,h.id)
  assert.ok(!('lastHall' in g.agents.report()[0]))
  delete p.guild
  step()
  assert.ok(!p.room)
})

test('Hausbesuch · Einladung ins Wirtshaus führt über die normale Eingangstür',async()=>{
  const {g,p,join,step}=setup(),host=join('Vera')
  const inn=visitVenues.find(v=>v.kind==='inn')
  for(const a of [host.p,p]) Object.assign(a,{x:inn.x+inn.r+1,z:inn.z})
  g.handle(host,{op:'act',key:0,id:inn.id})
  assert.equal(host.p.room?.venue,inn.id)
  g.handle(host,{op:'chat',text:'@Merle Bach Komm mit rein!'})
  await settle()
  step()
  assert.equal(p.room?.venue,inn.id)
})

test('KI-Handbuch · öffentliche Regeln und Bezug zur letzten Frage ohne Verwaltungsbefehle',()=>{
  const text='Wie funktioniert der Gildenstein?'
  assert.match(JSON.stringify(agentKnowledge(text)),/Gildenstein/i)
  assert.match(JSON.stringify(agentKnowledge('Und dann?',[{frage:text}])),/Gildenstein/i)
  assert.doesNotMatch(JSON.stringify(agentKnowledge('Adminbefehle Passwort Serververwaltung'))||'',/\/beta|Passwort|\/test/i)
})

test('Hausbesuch · Teamzusage führt nur bei weiter bestehendem Team ins Haus',async()=>{
  for (const leave of [true,false]) {
    const {g,p,r,step,host,h,say}=atDoor(false,calledParty())
    g.agents.interpret=async()=>JSON.stringify({mode:'request',steps:['enter']})
    g.agents.teamDecision=async()=>JSON.stringify({action:'yes',say:'Gleich bin ich da.'})
    say('Komm doch auch zu uns herein.')
    await settle()
    assert.equal(r.guest?.channel,'team',JSON.stringify(host.messages).slice(-250))
    if (leave) g.handle(host,{op:'team',action:'leave'})
    step()
    assert.equal(p.room?.id,leave?undefined:h.id)
    if (!leave) {
      step(121000)
      assert.ok(!p.room)
    }
  }
})

function dungeonParty(index=0) {
  const group=calledParty({martial:true,runecraft:true,adventures:true})
  const {g,p,caller}=group
  const floor=depths[0], cell=floor.cells[index]
  g.lootRoll=()=>0.99
  for (const q of [caller.p,p]) {
    g.instances.enter(q,floor)
    Object.assign(q,{x:cell.x-cell.dx*2,z:cell.z-cell.dz*2})
  }
  return {...group,cell,floor}
}

test('KI fertigt eigene Dietriche, öffnet das Tor und holt den geteilten Zellenschatz',()=>{
  const {g,p,caller,cell}=dungeonParty()
  const gold=[p.bag.gold,caller.p.bag.gold]
  p.bag.ore=1
  caller.p.bag.lockpick=3
  for (let i=0;i<240;i++) {
    g.tick(.05,g.now+50)
    if (i===24) assert.ok(!g.instances.isSpent(p,cell))
    if (g.instances.isSpent(p,cell.content)) break
  }
  assert.ok(g.instances.isSpent(p,cell))
  assert.ok(g.instances.isSpent(p,cell.content))
  assert.equal(p.bag.ore || 0,0)
  // One ore gives two picks. The nearby ordinary chest and the gate cost
  // one each. The treasure behind the gate is unlocked.
  assert.ok(!p.bag.lockpick)
  assert.equal(caller.p.bag.lockpick,3)
  assert.equal(p.bag.gold,gold[0]+23)
  assert.equal(caller.p.bag.gold,gold[1]+23)
  assert.ok(caller.messages.some(m=>m.pickup?.from==='Dungeontruhe'))
  assert.ok(caller.messages.some(m=>m.pickup?.from==='Schatz der Tiefe' && m.log.includes('Teambeute')))
})

test('KI folgt einem weitergehenden Menschen und lässt das Tor ohne eigenes Werkzeug zu',()=>{
  const {p,caller,step,g,cell}=dungeonParty(6)
  caller.p.bag.lockpick=2
  for(let i=0;i<12;i++) step(350)
  assert.ok(!g.instances.isSpent(p,cell))
  p.bag.lockpick=2
  step(350)
  caller.p.x-=7
  for(let i=0;i<12;i++) step(350)
  assert.ok(!g.instances.isSpent(p,cell))
  assert.equal(p.bag.lockpick,2)
})

test('KI kann am Zellentor in einen echten Hinterhalt geraten',()=>{
  const {g,p,step,cell}=dungeonParty(1)
  const chest=localObjects(p,6).find(o=>o.type==='cache')
  g.instances.markSpent(p,chest,g.now+30000)
  p.bag.lockpick=1
  for(let i=0;i<10;i++) step(350)
  assert.equal(g.mobs.filter(m=>m.cellGuard && m.instance===p.instance).length,1)
  assert.ok(!p.bag.lockpick && !p.bag.ruby)
  assert.ok(g.instances.isSpent(p,cell.content))
})

test('Erfahrene KI sucht zur Erkundung selbst den Eingang und geht in eine eigene Instanz',()=>{
  const {g,r,p,step}=setup()
  Object.assign(p,{x:0,z:0})
  r.turn=1
  r.profile.goal={skill:'map',target:50,best:0,stalls:0}
  p.skills.blade=40
  step()
  assert.match(r.task,/Aschengruft/)
  for(let i=0;i<400 && !p.instance;i++) g.tick(.05,g.now+50)
  assert.equal(p.instance,'solo:'+p.id)
  step()
  assert.ok(!r.returning)
  assert.ok(r.s.trail?.cache)
})

test('Kronenschatz im Team bleibt gesperrt, bis Siegel und Wächter erledigt sind',()=>{
  const {g,p,caller,step}=dungeonParty()
  const floor=floors.find(d=>d.x===900)
  const vault=localObjects(floor,80).find(o=>o.vault)
  for(const q of [p,caller.p]) {
    Object.assign(q,{x:vault.x+1,z:vault.z})
    g.instances.enter(q,floor)
  }
  p.bag.lockpick=1
  for(let i=0;i<5;i++) step(350)
  assert.equal(p.bag.lockpick,1)
  p.seals={[floor.x]:255}
  const guard={type:'warden',hp:100,x:floor.x,z:24,instance:p.instance}
  g.mobs.push(guard)
  for(let i=0;i<5;i++) step(350)
  assert.equal(p.bag.lockpick,1)
  guard.hp=0
  const total=p.bag.gold+caller.p.bag.gold
  for(let i=0;i<5;i++) step(350)
  assert.ok(g.instances.isSpent(p,vault))
  assert.equal(p.bag.gold+caller.p.bag.gold,total+floor.grade*50)
  assert.ok(caller.p.deeds.vaults[floor.x])
  assert.equal((p.bag.core||0)+(caller.p.bag.core||0),1)
})

test('Dungeonbeute rotiert und bleibt bei anwesenden Teammitgliedern derselben Instanz und Ebene',()=>{
  const {g,p,caller,other,cell,floor}=dungeonParty()
  const q=caller.p, out=other.p
  out.team=q.team
  g.teams.groups[q.team].push(out.id)
  g.instances.enter(out,floor)
  const original=out.bag.gold, before=p.bag.gold+q.bag.gold
  const chest=cell.content
  const share=()=>g.teams.dungeonChest(q,chest,{gold:15,ruby:1},'Dungeontruhe')
  const outside=()=>Object.assign(out,{x:chest.x+19,z:chest.z})
  outside()
  share()
  Object.assign(out,{x:p.x,z:p.z,instance:'solo:'+out.id})
  share()
  assert.equal(p.bag.ruby,1)
  assert.equal(q.bag.ruby,1)
  Object.assign(out,{instance:q.instance,x:900})
  share()
  Object.assign(out,{x:p.x,death:{}})
  share()
  delete out.death
  other.away=true
  share()
  assert.equal(out.bag.gold,original)
  assert.ok(!out.bag.ruby)
  assert.equal(p.bag.gold+q.bag.gold,before+75)
  assert.equal(p.bag.ruby+q.bag.ruby,5)
  other.away=false
  share()
  assert.equal(out.bag.gold,original+5)
  assert.equal(p.bag.gold+q.bag.gold,before+85)
  assert.equal(p.bag.ruby+q.bag.ruby+(out.bag.ruby||0),6)
})

test('Dungeontruhe verschwindet nach dem Öffnen nur aus den Schatzspuren der eigenen Instanz',()=>{
  const {g,p,s,caller,other,floor}=dungeonParty()
  Object.assign(other.p,{x:p.x,z:p.z})
  g.instances.enter(other.p,floor)
  const survey=session=>g.handle(session,{op:'skill',skill:'map'})
  survey(caller)
  survey(other)
  const id=caller.trail.id
  assert.equal(id,other.trail.id)
  p.bag.lockpick=1
  g.handle(s,{op:'act',key:0,id})
  assert.equal(g.trail(caller),undefined)
  assert.ok(g.trail(other))
  g.now+=5000
  survey(caller)
  assert.notEqual(caller.trail?.id,id)
})

test('Weltchat · Wurzelkönig erreicht ein einsatzbereites KI-Team auch aus dem Kampf heraus', () => {
  const {g, join, party, boss, step} = raiders()
  Object.assign(boss, {type:'treant',title:'Der Wurzelkönig'})
  const caller = join('Tala')
  Object.assign(caller.p, {x: 150, z: -17, lastHit:g.now})
  const lines = () => caller.messages.filter(m => m.chat && m.id !== caller.p.id)
  g.handle(caller, {op:'chat', channel:'world', text:'Wer kommt mit zum Killen des Wurzelkönigs?'})
  assert.equal(lines().length, 1)
  assert.equal(lines()[0].channel, 'world')
  assert.match(lines()[0].chat, /Wurzelkönig.*Team/)
  assert.equal(lines()[0].id, party[0].id)
  assert.ok(party.every(p => !g.agents.active.get(p.id).mission))
  step()
  assert.equal(g.agents.active.get(party[0].id).occasion, boss.id)
  g.handle(caller,{op:'chat',text:'Hilfe beim Weltboss!'})
  assert.equal(lines().length, 1)
})

test('Weltchat · ein freier Helfer lässt sich einladen, Warnung oder Niederlage lösen keinen Alleingang aus', () => {
  const {g, join, r, p} = setup()
  const boss = addBoss(g)
  const caller = join('Tala')
  Object.assign(caller.p, {x: 150, z:-17})
  Object.assign(p,{weapon:'blade',hp:200,sp:200,mp:200})
  p.skills.blade = 75
  const lines = () => caller.messages.filter(m => m.chat && m.id === p.id)
  const call = text => { g.now+=21000; g.handle(caller,{op:'chat',channel:'world',text}) }
  call('Bitte Grimmfaust nicht angreifen!')
  call('Wie kann ich Grimmfaust killen?')
  call('Wer hat Grimmfaust besiegt?')
  call('Wer kommt mit zum Wurzelkönig?')
  r.profile.bossLosses = { orcChief:boss.id }
  call('Wer hilft bei Grimmfaust?')
  assert.equal(lines().length,0)
  assert.ok(caller.messages.some(m => m.log?.includes('keine KI')))
  delete r.profile.bossLosses
  call('Wer mag Grimmfaust besiegen?')
  assert.equal(lines().length,1)
  assert.match(lines()[0].chat,/Lad mich/)
  assert.ok(!r.mission && !p.team)
  g.handle(caller,{op:'team',action:'chatInvite',id:lines()[0].id})
  assert.equal(r.s.invite.owner, caller.p.id)
})

test('Weltchat · Bossrufe erkennen die Namen aus den vier Sprachfassungen', () => {
  for (const [lang, text] of [
    ['de','Wer hat Lust auf den Wurzelkoenig?'],
    ['en','Who wants to join me against the Root King?'],
    ['fr','Qui vient combattre le Roi des racines ?'],
    ['es','¿Quién viene a por el Rey de las Raíces?'],
  ]) {
    const {g, join, party, boss} = raiders()
    Object.assign(boss, {type:'treant',title:'Der Wurzelkönig'})
    const caller = join('Tala')
    caller.lang = lang
    Object.assign(caller.p, {x: 150, z: -17})
    g.handle(caller, {op:'chat', channel:'world', text})
    assert.ok(caller.messages.some(m => m.channel === 'world' && m.chat && m.id === party[0].id), lang)
  }
})

test('KI verstärkt einen aussichtsreichen Bosskampf, bricht nach einem Gruppenverlust ab',()=>{
  const {g,p,r,party,boss,step}=raiders()
  const base={x:-338,z:296}
  Object.assign(boss,base,{base,hp:12000,hurtAt:g.now})
  for (const q of party) {
    Object.assign(q,base)
    g.teams.contributions.hit(boss,q,200)
  }
  g.die(p,boss)
  assert.equal(bossConcern(g,party[1]),undefined)
  step(1000)
  step(5000)
  assert.ok(p.death)
  step(2000)
  assert.ok(!p.death && dist(p,boss)>35 && dist(p,boss)<41)
  assert.equal(r.returnHunt,boss.id)
  step()
  assert.equal(r.avoidBoss,null)
  assert.ok(r.dest && dist(r.dest,boss)<dist(p,boss),r.task)
  for(const q of party.slice(1)) g.die(q,boss)
  step()
  assert.equal(r.returnHunt,null)
  assert.ok(sameDefeat(g,p,boss))
})

test('KI vermeidet eine Todesschleife auch bei weiteren Kämpfern am Boss',()=>{
  const {g,p,r,party,boss,step}=raiders()
  const base={x:-338,z:296}
  Object.assign(boss,base,{base,hp:5000})
  for (let i=0;i<3;i++) {
    for (const q of party) Object.assign(q,base)
    g.teams.contributions.hit(boss,party[1],200)
    boss.hurtAt=g.now
    g.die(p,boss)
    step(1500)
    step(6500)
    assert.ok(!p.death)
    assert.equal(r.returnHunt,i<2 ? boss.id : null)
  }
  assert.ok(dist(p,boss)>42)
})
