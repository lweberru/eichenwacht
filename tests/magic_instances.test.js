import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { spells, portals, dist, localObjects } from '../client/world.js'
import { depths, depthAt } from '../client/depths.js'
import {
  orderedSpells,
  spellRackLayout,
  spellCategory,
  maxRackPerCategory,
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
        resin: 20,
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

test('3-category spell rack enforces 2x3 per category, max 16 total, add/remove and blocks edits during combat', () => {
  const { g, a } = setup()
  const layout = spellRackLayout(a.p)
  assert.equal(layout.combat.length, maxRackPerCategory)
  assert.equal(layout.support.length, maxRackPerCategory)
  assert.equal(layout.utility.length, 4)
  assert.equal(orderedSpells(a.p).length, maxRackTotal)
  assert.equal(spellCategory('fire'), 'combat')
  assert.equal(spellCategory('ward'), 'support')
  assert.equal(spellCategory('portal'), 'utility')
  assert.equal(spellCategory('light'), 'utility')

  // Cannot exceed 16 total by adding invisible while already at 16
  g.handle(a.s, { op: 'addRackSpell', spell: 'invisible' })
  assert.equal(orderedSpells(a.p).length, 16)
  assert.ok(!orderedSpells(a.p).includes('invisible'))

  // Removing one spell frees a slot so invisible can be added
  g.handle(a.s, { op: 'removeRackSpell', spell: 'disguise' })
  assert.equal(orderedSpells(a.p).length, 15)
  g.handle(a.s, { op: 'addRackSpell', spell: 'invisible' })
  assert.equal(orderedSpells(a.p).length, 16)
  assert.ok(orderedSpells(a.p).includes('invisible'))

  // Replacing a combat slot directly keeps combat at 6 and total at 16
  g.handle(a.s, { op: 'addRackSpell', spell: 'meteor', before: 'fire' })
  assert.equal(spellRackLayout(a.p).combat.length, 6)
  assert.equal(spellRackLayout(a.p).combat[0], 'meteor')
  assert.equal(orderedSpells(a.p).length, 16)

  // Combat blocks all spell rack modifications (outside safe town)
  Object.assign(a.p, { x: 40, z: 40, engagedUntil: g.now + 10000 })
  const beforeCombat = [...orderedSpells(a.p)]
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
  g.handle(b.s, { op: 'team', action: 'portal' })
  assert.equal(depthAt(b.p), crypt)
  assert.equal(b.p.instance, a.p.instance)
})

test('STT uses single-shot mode on Safari/iPadOS without auto-restart loops and commits interim Safari transcripts on end', () => {
  const instances = []
  class FakeRecognition {
    constructor() {
      instances.push(this)
    }
    start() {
      this.started = true
      this.onstart?.()
    }
    abort() {
      this.aborted = true
    }
    stop() {
      this.stopped = true
    }
  }
  const storage = new Map([['eichenwacht.stt.1', JSON.stringify({ enabled: true, commands: true })]])
  const host = {
    webkitSpeechRecognition: FakeRecognition,
    navigator: {
      userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      platform: 'iPad',
      maxTouchPoints: 5,
    },
    localStorage: {
      getItem: (k) => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, v),
    },
  }
  const received = []
  const stt = speechInput(host, {
    getWeapon: () => 'magic',
    onTranscript: (v) => received.push(v),
  })
  // Never auto-starts on Safari/iPadOS even if localStorage previously had enabled=true
  assert.equal(stt.singleShot, true)
  assert.equal(stt.enabled, false)
  stt.setPlaying(true)
  assert.equal(instances.length, 0)

  // Manual tap starts a single-shot (continuous=false) recognition
  stt.setEnabled(true)
  assert.equal(instances.length, 1)
  assert.equal(instances[0].continuous, false)

  // Safari delivers an interim transcript and closes with onend without isFinal=true -> still committed!
  instances[0].onresult({
    resultIndex: 0,
    results: [{ isFinal: false, 0: { transcript: 'Hallo Merle' } }],
  })
  instances[0].onend()
  assert.equal(received.length, 1)
  assert.equal(received[0].text, 'Hallo Merle')
  // Does not re-arm enabled or schedule infinite restarts
  assert.equal(stt.enabled, false)
  assert.equal(instances.length, 1)
})
