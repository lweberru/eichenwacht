import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { isVeteran, onboardingView } from '../client/onboarding.js'
import { remember, recall, forgetEntity, speechFact } from '../server/memories.js'
import { residents } from '../client/quests.js'
import { portals } from '../client/world.js'

test('Onboarding path shows automatically for new and low-progress characters, hides for veterans, and awards rewards once', () => {
  const g = new Game()
  const p = g.create('tok_new', 'Neuling')
  const inbox = []
  const s = g.login('tok_new', (m) => {
    inbox.push(m)
    return true
  })

  // Fresh character is not a veteran and sees all 6 steps.
  assert.equal(isVeteran(p, g.db.homes, g.db.boats), false)
  const initial = onboardingView(p, g.db.homes, g.db.boats)
  assert.ok(initial && initial.total === 6 && initial.doneCount === 0)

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

  // Complete remaining 4 steps and claim all.
  for (const step of ['inn', 'gather', 'combat', 'magic', 'dungeon']) g.completeOnboarding(p, step)
  g.handle(s, { op: 'onboarding', action: 'claim' })
  assert.equal(p.onboarding.done, true)
  assert.equal(onboardingView(p, g.db.homes, g.db.boats), null)
  assert.equal(p.bag.gold, goldBefore + 15 + 15 + 25 + 20 + 40)

  // Dismiss permanently hides onboarding for another beginner.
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

  // 2) Gather resource -> 'gather'
  g.quests.collect(p, 'wood', 1)
  assert.equal(p.onboarding?.steps?.gather, true)

  // 3) Slay creature -> 'combat'
  g.quests.victory(p, { type: 'wolf', x: 50, z: 50 })
  assert.equal(p.onboarding?.steps?.combat, true)

  // 4) Cast a spell -> 'magic'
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
