import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { spells, portals, dist, localObjects } from '../client/world.js'
import { depths, depthAt } from '../client/depths.js'
import {
  orderedSpells,
  spellRackLayout,
  spellCategory,
  maxRackTotal,
} from '../client/bindings.js'
import { recoverySeconds } from '../client/combat.js'
import { speechInput } from '../client/stt.js'

function setup() {
  const g = new Game()
  g.events.data.enabled = false
  g.attackRoll = () => 0
  const make = (id, name) => {
    const p = g.create(id, name)
    const s = g.login(id, () => {})
    Object.assign(p, {
      weapon: 'magic',
      book: Object.keys(spells),
      mp: 250,
      hp: 250,
      skills: { ...p.skills, magic: 80, spirit: 60, heal: 60 },
      bag: {
        gold: 500,
        resin: 20, emberSalt: 20, frostSalt: 20, stormSalt: 20, lifeEssence: 20,
        herb: 20,
        dew: 20,
        shard: 20,
        nettle: 20,
        sunleaf: 20,
        bell: 20,
        ember: 20,
        lily: 20,
        rose: 20,
        root: 20,
        lotus: 20,
        lockpick: 5,
      },
    })
    return { p, s }
  }
  return { g, a: make('a', 'Alina'), b: make('b', 'Bodo'), c: make('c', 'Cora') }
}

test('Three mage chapters share sixteen slots without a per-chapter limit and lock during combat', () => {
  const { g, a } = setup()
  const layout = spellRackLayout(a.p)
  assert.deepEqual(Object.values(layout).map(list => list.length), [6, 5, 5])
  assert.equal(orderedSpells(a.p).length, maxRackTotal)
  assert.equal(spellCategory('fire'), 'combat')
  assert.equal(spellCategory('ward'), 'support')
  assert.equal(spellCategory('portal'), 'utility')
  assert.equal(spellCategory('light'), 'utility')

  // Full rack, then exchange a support spell for a seventh combat spell.
  g.handle(a.s, { op: 'addRackSpell', spell: 'aegis' })
  assert.equal(orderedSpells(a.p).length, 16)
  assert.ok(!orderedSpells(a.p).includes('aegis'))
  g.handle(a.s, { op: 'removeRackSpell', spell: 'ward' })
  assert.equal(orderedSpells(a.p).length, 15)
  g.handle(a.s, { op: 'addRackSpell', spell: 'meteor' })
  assert.equal(orderedSpells(a.p).length, 16)
  assert.equal(spellRackLayout(a.p).combat.length, 7)
  g.handle(a.s, { op: 'addRackSpell', spell: 'drain', before: 'fire' })
  assert.equal(spellRackLayout(a.p).combat[0], 'drain')
  assert.equal(orderedSpells(a.p).length, 16)

  // Combat blocks all spell rack modifications (outside safe town)
  Object.assign(a.p, { x: 40, z: 40, engagedUntil: g.now + 10000 })
  const beforeCombat = [...orderedSpells(a.p)]
  g.handle(a.s, { op: 'favorites', action: 'replace', group: 'magic', art: 'fire', to: 'meteor' })
  assert.deepEqual(orderedSpells(a.p), beforeCombat)
  g.handle(a.s, { op: 'removeRackSpell', spell: 'meteor' })
  g.handle(a.s, { op: 'addRackSpell', spell: 'disguise' })
  g.handle(a.s, { op: 'resetSpells' })
  assert.deepEqual(orderedSpells(a.p), beforeCombat)
})

test('Laternenlicht, Teamportal, Lebensstrom 20s/3s CD, Ward on teammate and close free-cast area spells', () => {
  const { g, a, b } = setup()
  // Put a and b in a team
  g.handle(a.s, { op: 'team', action: 'create' })
  a.p.x = b.p.x = 35
  a.p.z = b.p.z = 35
  g.handle(a.s, { op: 'team', action: 'invite', id: b.p.id })
  g.handle(b.s, { op: 'team', action: 'accept', id: b.s.invite.id })

  // Laternenlicht lasts 180 s (shorter than 360 s torch)
  const start = g.now
  g.handle(a.s, { op: 'cast', spell: 'light' })
  assert.equal(a.p.litUntil, start + 180000)

  // Lebensstrom lasts 20 s with 3 s cooldown
  assert.equal(spells.lifeflow.duration, 20)
  assert.equal(recoverySeconds.lifeflow, 3)

  // Mondschutz (ward) can protect a selected teammate
  g.now += 2000
  g.handle(a.s, { op: 'cast', spell: 'ward', id: b.p.id })
  assert.ok(b.p.ward > g.now + 20000)
  assert.ok(!a.p.ward)

  // Free-cast area spells without a foe land directly in front of the caster (~3-4 m instead of 18-21 m)
  g.now += 2000
  Object.assign(a.p, { x: 40, z: 40, a: 0 })
  g.handle(a.s, { op: 'cast', spell: 'firewall', heading: 0 })
  const wall = g.fields.active.find((f) => f.area.key === 'firewall')
  assert.ok(wall)
  const dWall = dist(a.p, wall.area)
  assert.ok(dWall >= 1.5 && dWall <= 4.0, 'expected close firewall, got ' + dWall)

  g.now += 2000
  g.handle(a.s, { op: 'cast', spell: 'meteors', heading: 0 })
  const shower = g.fields.active.find((f) => f.area.key === 'meteors')
  assert.ok(shower)
  const dShower = dist(a.p, shower.area)
  assert.ok(dShower >= 1.5 && dShower <= 4.5, 'expected close meteors, got ' + dShower)

  // Teamportal opens for 90 s and lets teammates travel to the caster
  g.now += 2000
  Object.assign(a.p, { x: 90, z: -20 })
  Object.assign(b.p, { x: 0, z: 0 })
  g.handle(a.s, { op: 'cast', spell: 'portal' })
  const snap = g.snapshot(b.s)
  assert.ok(snap.party?.portal && snap.party.portal.until > g.now)
  // Blocked in combat (outside safe town)
  Object.assign(b.p, { x: 40, z: 40, engagedUntil: g.now + 5000 })
  g.handle(b.s, { op: 'team', action: 'portal' })
  assert.equal(b.p.x, 40)
  // Allowed out of combat
  b.p.engagedUntil = 0
  g.handle(b.s, { op: 'team', action: 'portal' })
  assert.equal(b.p.x, 90)
  assert.equal(b.p.z, -20)
})

test('Instanced team dungeons group teammates into one shared instance while isolating other players and teams', () => {
  const { g, a, b, c } = setup()
  // a and b form a team; c is solo
  g.handle(a.s, { op: 'team', action: 'create' })
  g.handle(a.s, { op: 'team', action: 'invite', id: b.p.id })
  g.handle(b.s, { op: 'team', action: 'accept', id: b.s.invite.id })

  const crypt = depths[0]
  const gate = portals.find((o) => o.dest.x === crypt.x)
  // Team leader a enters first
  Object.assign(a.p, { x: gate.x, z: gate.z - 2 })
  g.handle(a.s, { op: 'act', key: 0, id: gate.id })
  assert.equal(depthAt(a.p), crypt)
  assert.ok(a.p.instance.startsWith('team:'))

  // Teammate b enters afterwards and automatically joins the exact same team instance
  Object.assign(b.p, { x: gate.x, z: gate.z - 2 })
  g.handle(b.s, { op: 'act', key: 0, id: gate.id })
  assert.equal(b.p.instance, a.p.instance)
  assert.ok(g.snapshot(a.s).entities.some((o) => o.id === b.p.id))

  // Solo player c enters the same portal and gets their own isolated instance
  Object.assign(c.p, { x: gate.x, z: gate.z - 2 })
  g.handle(c.s, { op: 'act', key: 0, id: gate.id })
  assert.notEqual(c.p.instance, a.p.instance)
  assert.ok(!g.snapshot(a.s).entities.some((o) => o.id === c.p.id))
  assert.ok(!g.snapshot(c.s).entities.some((o) => o.id === a.p.id))

  // Opening a chest in team a/b's instance leaves it untouched for c's instance
  const chest = localObjects(crypt, 35).find((o) => o.type === 'cache' && !o.vault)
  assert.ok(chest)
  g.now += 2000
  Object.assign(a.p, { x: chest.x, z: chest.z + 1 })
  g.handle(a.s, { op: 'act', key: 0, id: chest.id })
  assert.ok(g.snapshot(a.s).spent.includes(chest.id))
  assert.ok(g.snapshot(b.s).spent.includes(chest.id))
  assert.ok(!g.snapshot(c.s).spent.includes(chest.id))

  // Teamportal inside the dungeon brings teammate directly into the team's dungeon instance
  const exit = portals.find((o) => o.x === crypt.x)
  g.now += 2000
  Object.assign(b.p, { x: exit.x, z: exit.z - 1.5 })
  g.handle(b.s, { op: 'act', key: 0, id: exit.id })
  assert.equal(depthAt(b.p), undefined)
  assert.equal(b.p.instance, undefined)
  g.now += 2000
  g.handle(a.s, { op: 'cast', spell: 'portal' })
  assert.ok(g.teams.snapshot(a.s).portal.anchor)
  assert.equal(g.teams.snapshot(b.s).portal.anchor, undefined)
  g.handle(b.s, { op: 'team', action: 'portal' })
  assert.equal(depthAt(b.p), crypt)
  assert.equal(b.p.instance, a.p.instance)
})

test('Server STT rejects oversized or invalid PCM and ignores jailed/dead players without writing to disk', async () => {
  const { createSTT } = await import('../server/stt.js')
  let calls = 0
  const srv = createSTT({
    transcribe: async () => {
      calls++
      return 'Hallo Welt'
    },
  })
  const replies = []
  const player = { id: 'p1', death: null, jail: null }
  const handle = srv(player, (m) => replies.push(m))

  // Invalid base64 rejected
  handle.hear({ id: 1, pcm: '!!!not-base64!!!' })
  assert.match(replies.at(-1).sttResult.error, /Ungültige/)

  // Oversized clip (>12 s) rejected
  handle.hear({ id: 2, pcm: 'A'.repeat(530000) })
  assert.match(replies.at(-1).sttResult.error, /zu lang/)

  // Dead player silently ignored
  player.death = { id: 'd1' }
  handle.hear({ id: 3, pcm: Buffer.alloc(6400).toString('base64') })
  assert.equal(replies.at(-1).sttResult.text, '')
  assert.equal(calls, 0)

  // Valid clip transcribed cleanly
  player.death = null
  handle.hear({ id: 4, pcm: Buffer.alloc(6400).toString('base64') })
  await new Promise((r) => setTimeout(r, 15))
  assert.equal(calls, 1)
  assert.equal(replies.at(-1).sttResult.text, 'Hallo Welt')
})

test('Addressing nearby NPCs by voice opens a private conversation, accepts/turns in quests via AI intent and closes on farewell or walking away', async () => {
  const { matchVoiceCommand } = await import('../client/voiceCommands.js')
  assert.equal(matchVoiceCommand('Abstieg')?.op, 'ride')
  assert.equal(matchVoiceCommand('Absteigen')?.op, 'ride')
  assert.equal(matchVoiceCommand('Aufsteigen')?.op, 'ride')

  const llmReplies = [
    JSON.stringify({ reply: 'Super, ich zähle auf dich!', action: 'accept_order' }),
    JSON.stringify({ reply: 'Hervorragend, hier ist dein Lohn!', action: 'turn_in_order' }),
  ]
  const g = new Game(undefined, undefined, undefined, async () => llmReplies.shift() || '{"reply":"Alles klar.","action":"none"}')
  g.events.data.enabled = false
  const p = g.create('v1', 'Vala')
  const sent = []
  const s = g.login('v1', (m) => sent.push(m))
  g.handleOnboarding(s, { action: 'dismiss' })
  const otherSent = []
  g.create('v2', 'Bystander')
  g.login('v2', (m) => otherSent.push(m))

  const tilda = g.quests.people.find((n) => n.id === 'tilda')
  Object.assign(p, { x: tilda.x + 4.2, z: tilda.z })

  // Saying "Hallo Tilda" within 6 m opens voice talk, prepares offer and does NOT broadcast to world chat
  g.handle(s, { op: 'chat', text: 'Hallo Tilda' })
  assert.equal(s.talkNpc, 'tilda')
  assert.ok(sent.some((m) => m.talkNpc?.id === 'tilda'))
  assert.ok(sent.some((m) => m.greet === 'tilda'))
  assert.ok(s.offers?.get('tilda'))
  assert.ok(!otherSent.some((m) => m.chat === 'Hallo Tilda'))

  // Agreeing ("Übernehm ich") lets AI + server accept the quest
  g.now += 2000
  g.handle(s, { op: 'chat', text: 'Übernehm ich, mache ich gern!' })
  await new Promise((r) => setTimeout(r, 20))
  assert.equal(p.quests?.length, 1)
  assert.equal(p.quests[0].npc, 'tilda')
  assert.ok(!otherSent.some((m) => m.chat?.includes('Übernehm')))

  // Completing requirements and saying "Ich hab alles dabei" turns in the quest
  const q = p.quests[0]
  q.done = q.count
  q.visited = true
  if (q.hunt) q.hunt.kills = q.hunt.count
  p.bag[q.item] = (p.bag[q.item] || 0) + q.count
  const doneBefore = p.ordersDone || 0
  g.now += 2500
  g.handle(s, { op: 'chat', text: 'Ich hab alles dabei, hier bitte!' })
  await new Promise((r) => setTimeout(r, 20))
  assert.equal(p.ordersDone, doneBefore + 1)
  assert.equal(p.quests.length, 0)

  // Saying "Tschüss" ends the conversation cleanly; subsequent chat goes to world chat again
  g.now += 2500
  g.handle(s, { op: 'chat', text: 'Tschüss Tilda, machs gut!' })
  assert.equal(s.talkNpc, null)
  assert.ok(sent.some((m) => m.talkEnd === true))
  g.now += 1000
  g.handle(s, { op: 'chat', text: 'Hallo Weltchat!' })
  assert.ok(otherSent.some((m) => m.chat === 'Hallo Weltchat!'))

  // Walking away > 9.5 m also closes an active NPC conversation automatically
  g.now += 1000
  g.handle(s, { op: 'chat', text: 'Hallo Tilda' })
  assert.equal(s.talkNpc, 'tilda')
  p.x = tilda.x + 15
  g.dialogue.checkTalk(s)
  assert.equal(s.talkNpc, null)
})

test('Zeitboni und Schwächungen erreichen nur Teammitglieder ohne private Kampfdaten', () => {
  const { g, a, b, c } = setup()
  g.handle(a.s, { op: 'team', action: 'invite', id: b.p.id })
  if (b.s.invite) g.handle(b.s, { op: 'team', action: 'accept', id: b.s.invite.id })
  const end = g.now + 12345
  Object.assign(b.p, { x: 120, ward: end, lifeflow: { until: end, source: 'private' }, ironhide: end,
    suppressedUntil: end, rootUntil: end, stunnedUntil: g.now - 1 })
  const member = () => g.teams.snapshot(a.s).members.find(q => q.id === b.p.id)
  const own = g.snapshot(b.s).effects
  assert.deepEqual(member().effects, own)
  assert.ok(own.some(([id]) => id === 'ward'))
  assert.ok(own.some(([id]) => id === 'lifeflow'))
  assert.ok(own.some(([id]) => id === 'ironhide'))
  assert.ok(own.some(([id, until, bad]) => id === 'F18' && until === end && bad))
  assert.ok(!own.some(([id]) => id === 'stun'))
  assert.ok(!JSON.stringify(own).includes('private'))
  assert.ok(!g.teams.snapshot(c.s)?.members.some(q => q.id === b.p.id))
  g.now = end
  assert.equal(member().effects, undefined)
})
