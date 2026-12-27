import { finishFlights } from './flights.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { camp, sleep } from '../server/survival.js'
import { commandModel } from '../server/assaults.js'
import { chooseTarget, rally } from '../server/pursuit.js'
import { combatTime, recovery } from '../client/survival.js'
import { farm, objects, clear, nearby, dist } from '../client/world.js'
import { swimming, river, road } from '../client/land.js'
import { region, battleScore, themes } from '../client/battle.js'
import { depths, sight, species } from '../client/depths.js'

function setup(n = 1, command = null) {
  const g = new Game({ spawns: [] }, {}, null, null, command)
  g.attackRoll = () => 0 // This fixture checks the effects of successful hits.
  g.rules.weather = 'sun'
  const sessions = Array.from({ length: n }, (_, i) => {
    const name = 'Scout' + i
    const p = g.create(name, name)
    Object.assign(p, { x: 0, z: -25 })
    Object.assign(p.bag, { emberSalt: 10, frostSalt: 10, resin: 10, dew: 10, shard: 10, herb: 10, wood: 10 })
    p.skills.magic = 85
    p.book = ['fire', 'ice', 'heal']
    return g.login(name, () => {})
  })
  return { g, sessions, s: sessions[0], p: sessions[0].p }
}
const step = (g, ms = 50) => g.tick(0.05, g.now + ms)
const group = (g, s, action, id) => {
  g.now += 1600
  g.handle(s, { op: 'team', action, id })
}
const wait = () => new Promise((resolve) => setImmediate(resolve))

test('Outstanding invitations cannot admit a sixth player', () => {
  const { g, sessions, s, p } = setup(6)
  group(g, s, 'create')
  for (const q of sessions.slice(1)) group(g, s, 'invite', q.p.id)
  for (const q of sessions.slice(1)) group(g, q, 'accept', q.invite.id)
  assert.equal(g.snapshot(s).party.members.length, 5)
  assert.ok(!sessions[5].p.team)
  assert.equal(g.teams.members(p)[0], p)
})
test('Pursuit alone prevents camping, an existing fire cannot bypass combat and healers join combat', () => {
  const {
      g,
      sessions: [a, b],
    } = setup(2),
    p = a.p
  group(g, a, 'create')
  group(g, a, 'invite', b.p.id)
  group(g, b, 'accept', b.invite.id)
  b.p.x = -5
  const wolf = { type: 'wolf', id: 'wolf', hp: 30, x: 6, z: -25, base: { x: 6, z: -25 } }
  g.mobs.push(wolf)
  step(g)
  assert.equal(wolf.target, p.id)
  assert.ok(!p.lastHit)
  assert.equal(g.snapshot(a).combat, 12000)
  camp(g, a, () => assert.fail('Spent wood in combat'))
  assert.ok(!p.fire)
  p.fire = { x: p.x, z: p.z, until: g.now + 90000 }
  assert.equal(sleep(g, a), false)
  p.hp -= 10
  b.p.weapon = 'magic'
  g.handle(b, { op: 'cast', spell: 'heal', id: p.id })
  assert.equal(g.snapshot(b).combat, 12000)
  assert.equal(b.p.aidedAt, g.now)
  g.mobs.length = 0
  step(g, 11999)
  assert.equal(combatTime(p, g.now), 1)
  assert.equal(sleep(g, a), false)
  step(g, 1)
  assert.equal(sleep(g, a), true)
  g.engage(p)
  Object.assign(p, { x: 0, z: 0 })
  assert.equal(g.snapshot(a).combat, 0)
  assert.equal(sleep(g, a), true)
})
test('Alert travels through packs but not between species, hunters pursue healers', () => {
  const {
    g,
    p,
    sessions: [, b],
  } = setup(2)
  const m = { x: 1, z: -25, type: 'wolf', hp: 45 },
    friend = { ...m, x: 3 },
    stranger = { ...m, type: 'orc' }
  g.mobs.push(m, friend, stranger)
  rally(g, m, p)
  assert.equal(friend.warned, p.id)
  assert.ok(!stranger.warned)
  b.p.x = 7
  assert.equal(
    chooseTarget(g, m, [p, b.p], () => true),
    p,
  )
  const hunter = { ...m, type: 'wraith' }
  const select = (mob) => chooseTarget(g, mob, [p, b.p], () => true)
  g.hurt(p, 40, hunter)
  g.support(b.p, p, 2, true)
  p.hp += 2
  assert.equal(select(hunter), p)
  g.support(b.p, p, 30, true)
  p.hp += 30
  assert.equal(select(hunter), b.p)
  assert.equal(select({ ...hunter }), p)
  g.hit(p, hunter, 1)
  assert.equal(select(hunter), p)
  g.now += 6000
  assert.equal(g.teams.contributions.healingThreat(hunter, b.p), 0)
  assert.equal(g.teams.contributions.fights.get(hunter).get(b.p.id).healed, 32)
})
test('Every hostile species pursues its first attacker and ignores a distraction from an injured healer', () => {
  const {
    g,
    p,
    sessions: [, b],
  } = setup(2)
  const base = { x: 95, z: -227 }
  Object.assign(p, { x: 95, z: -218 })
  Object.assign(b.p, { x: 94, z: -227, hp: 15, aidedAt: g.now })
  for (const [type, kind] of Object.entries(species)) {
    if (!kind.dmg) continue
    const spot = kind.aquatic ? { x: 123, z: -103 } : base
    Object.assign(p, { x: spot.x, z: spot.z + 9 })
    Object.assign(b.p, { x: spot.x - 1, z: spot.z, hp: 15, aidedAt: g.now })
    const m = {
      ...spot,
      base: spot,
      type,
      id: 'enemy',
      hp: 1000,
      max: 1000,
      attackAt: g.now + 3000,
      a: -Math.PI / 2,
    }
    g.mobs = [m]
    g.hit(p, m, 1)
    assert.equal(m.target, p.id, type)
    assert.equal(m.a, 0, type)
    step(g)
    assert.equal(m.target, p.id, type)
    assert.ok(dist(p, m) < 9, type)
    const ready = m.attackAt, facing = m.a
    g.hit(b.p, m, 1, true)
    assert.equal(m.a, facing, type)
    step(g)
    assert.equal(m.target, p.id, type)
    p.invisibleUntil = g.now + 500
    g.hit(b.p, m, 1, true)
    p.invisibleUntil = 0
    assert.equal(m.target, b.p.id, type)
    assert.equal(m.a, Math.atan2(b.p.x - m.x, b.p.z - m.z), type)
    assert.equal(m.attackAt, ready, type)
  }
})
test('Champions, bosses and wild packs answer the attacker on a road but leave bystanders alone', () => {
  for (const elite of [undefined, 'champion', 'boss']) {
    const {
      g,
      p,
      s,
      sessions: [, b],
    } = setup(2)
    group(g, s, 'create')
    group(g, s, 'invite', b.p.id)
    group(g, b, 'accept', b.invite.id)
    const base = { x: 152, z: -169 }
    const m = {
      ...base,
      base,
      id: 'beast',
      type: 'wolf',
      level: 2,
      rangeId: 'pack',
      elite,
      hp: 300,
      max: 300,
      goal: base,
      roamUntil: g.now + 50000,
    }
    g.mobs = [m]
    for (const q of [p, b.p]) Object.assign(q, { x: 150, z: -169 })
    assert.ok(road(p.x, p.z) < 0 && road(m.x, m.z) > 1.4)
    step(g)
    assert.ok(!m.target)
    g.hit(p, m, 1)
    for (let i = 0; i < 10; i++) step(g)
    assert.equal(m.target, p.id)
    assert.ok(p.hp < 100 && b.p.hp === 100)
    p.invisibleUntil = g.now + 10000
    step(g)
    assert.ok(!m.target && !m.retaliation)
  }
})
test('A warrior intercepts a pursuit after commitment and keeps focus through healing and a stray spell', () => {
  for (const elite of [undefined, 'champion', 'boss']) {
    const { g, p, sessions: [, mage] } = setup(2)
    const base = { x: 95, z: -227 }
    const m = {
      ...base, base, elite, type: 'bear', id: 'enemy', hp: 1000, max: 1000,
      attackAt: g.now + 30000,
    }
    g.mobs = [m]
    Object.assign(p, { x: 95, z: -226, team: 'duo', hp: 40 })
    Object.assign(mage.p, { x: 95, z: -220, team: 'duo', weapon: 'magic' })
    g.hit(mage.p, m, 30, true)
    step(g)
    assert.equal(m.target, mage.p.id)
    const until = g.now - 50 + (elite === 'boss' ? 6000 : elite ? 5000 : 3000)
    g.now = until - 1
    g.hit(p, m, 1)
    assert.equal(m.target, mage.p.id)
    g.now = until
    g.hit(p, m, 1)
    g.handle(mage, { op: 'cast', spell: 'heal', id: p.id })
    assert.ok(p.hp > 40)
    step(g)
    assert.equal(m.target, p.id)
    g.hit(mage.p, m, 1, true)
    step(g)
    assert.equal(m.target, p.id)
  }
})
test('Four equal attackers cannot spin the champion Frosttroll or restart its commitment', () => {
  const { g, sessions } = setup(4)
  const base = { x: 95, z: -227 }
  const m = { ...base, base, type: 'troll', elite: 'champion', id: 'enemy', hp: 1000, max: 1000,
    attackAt: g.now + 30000 }
  g.mobs = [m]
  const until = g.now + 5000
  const offsets = [[1,0], [0,6], [-1,0], [0,-6]]
  for (let i = 0; i < 40; i++) {
    const [x, z] = offsets[i % 4], { p } = sessions[i % 4]
    Object.assign(p, { x: base.x + x, z: base.z + z })
    g.hit(p, m, 5)
    assert.equal(m.a, Math.PI / 2)
    step(g, 500)
    assert.equal(m.target, sessions[0].p.id)
    assert.equal(m.focusUntil, until)
  }
  assert.equal(m.hp, 800)
})
test('A patrol commits on sight but only while its target stays valid', () => {
  const { g, p, sessions: [, b] } = setup(2)
  const base = { x: 95, z: -227 }
  const m = { ...base, base, type: 'wolf', id: 'enemy', hp: 100, max: 100 }
  g.mobs = [m]
  Object.assign(p, { x: 95, z: -220 })
  Object.assign(b.p, { x: 95, z: -214 })
  step(g)
  assert.equal(m.target, p.id)
  Object.assign(b.p, { x: 96, z: -227 })
  step(g)
  assert.equal(m.target, p.id)
  assert.equal(chooseTarget(g, m, [p, b.p], q => q !== p), b.p)
  p.invisibleUntil = g.now + 2000
  step(g)
  assert.equal(m.target, b.p.id)
})
test('A monster finishes a wounded opponent, then responds to sustained direct damage only', () => {
  const { g, p, sessions: [, b] } = setup(2)
  const base = { x: 95, z: -227 }
  const m = { ...base, base, type: 'troll', id: 'enemy', hp: 1000, max: 1000 }
  g.mobs = [m]
  Object.assign(p, { x: 96, z: -227, hp: 20 })
  Object.assign(b.p, { x: 94, z: -227 })
  g.hit(p, m, 1)
  g.now += 10500
  assert.equal(chooseTarget(g, m, [b.p, p], () => true), p)
  g.hit(b.p, m, 20)
  g.now += 1000
  g.hit(b.p, m, 20)
  assert.equal(m.target, p.id)
  p.hp = 100
  g.hit(p, m, 1)
  g.now += 5000
  for (let i = 0; i < 3; i++) {
    g.hit(b.p, m, 30, true, false, true)
    g.now += 500
  }
  g.hit(b.p, m, 20)
  g.hit(b.p, m, 20)
  assert.equal(m.target, p.id)
  g.now += 750
  g.hit(b.p, m, 20)
  assert.equal(m.target, b.p.id)
})
test('A direct hit takes priority for ten seconds, then the usual target choice resumes', () => {
  const {
    g,
    p,
    sessions: [, b],
  } = setup(2)
  const base = { x: 95, z: -227 }
  const m = { ...base, base, type: 'wraith', id: 'enemy', hp: 300, max: 300 }
  g.mobs = [m]
  Object.assign(p, { x: 95, z: -217 })
  Object.assign(b.p, { x: 94, z: -227 })
  g.hit(p, m, 1)
  step(g, 9999)
  assert.equal(m.target, p.id)
  step(g, 1)
  assert.equal(m.target, b.p.id)
  assert.ok(!m.retaliation)
})
test('Hidden attackers and safe zones break retaliation, even when a spell keeps causing damage', () => {
  const { g, p } = setup()
  const base = { x: 95, z: -227 }
  const m = {
    ...base,
    base,
    type: 'wolf',
    id: 'beast',
    hp: 300,
    max: 300,
    goal: base,
    roamUntil: g.now + 50000,
  }
  g.mobs = [m]
  Object.assign(p, { x: 95, z: -215 })
  g.hit(p, m, 1, true)
  step(g)
  assert.equal(m.target, p.id)
  p.hidden = g.now + 2000
  step(g)
  g.hit(p, m, 1, true)
  assert.ok(!m.target && !m.retaliation)
  Object.assign(p, { x: 0, z: 0, hidden: 0 })
  g.hit(p, m, 1, true)
  assert.ok(!m.target && !m.retaliation)
})
test('Six regional battle themes change orchestration across three passes', () => {
  assert.equal(region({ x: 0, z: 0 }), 0)
  assert.equal(region({ x: 0, z: -330 }), 1)
  assert.equal(region({ x: depths[0].x, z: 24 }), 2)
  assert.equal(new Set(themes.map((t) => t.name)).size, 6)
  for (const t of themes) {
    const voices = [new Set(), new Set(), new Set()]
    let time = 0,
      count = 0
    for (let i = 0; i < t.bars; i++)
      time += battleScore(t, i, (voice, midi, at, d, v) => {
        assert.ok([midi, d, v].every((n) => Number.isFinite(n) && n > 0))
        assert.ok(at >= 0 && at < (t.bass.length * 30) / t.bpm)
        voices[Math.floor(i / 8)].add(voice)
        count++
      })
    assert.ok(voices[0].has('fiddle') && !voices[1].has('fiddle'))
    assert.ok(voices[1].has('horn') && voices[2].has('tamb'))
    assert.ok(time > 27 && time < 55 && count > 320)
  }
})
test('Fire costs reagents only for valid targets, survives a restart and delays regrowth until after the burn', () => {
  const { g, p, s } = setup()
  // The old market tree now grows against the tailor's wall. Use a freestanding tree.
  const tree = objects.find(o => o.type === 'tree' && o.x < 300 && o.z < -55 &&
    !nearby(o, [], 4).some(v => v !== o) && !swimming(o))
  Object.assign(p, { x: tree.x - 2, z: tree.z })
  s.p.weapon = 'magic'
  const fire = (point) => g.handle(s, { op: 'cast', spell: 'fire', point })
  for (const bad of [{ x: 300, z: 0 }, { x: NaN, z: 0 }, { x: 1, z: 1 }, null]) {
    fire(bad)
    g.now += 200
  }
  assert.equal(p.bag.emberSalt, 10)
  fire(tree)
  finishFlights(g)
  assert.equal(p.bag.emberSalt, 9)
  const blaze = g.snapshot(s).blazes[0]
  assert.equal(blaze.until, g.now + 45000)
  const copy = new Game(structuredClone(g.db))
  assert.equal(copy.elements.blazes[tree.id].until, blaze.until)
  step(copy, blaze.until - copy.now)
  assert.ok(!copy.elements.blazes[tree.id])
  assert.equal(copy.spent[tree.id], blaze.until + recovery.tree)
  assert.ok(!copy.elements.plan('fire', tree))
  step(copy, recovery.tree)
  assert.ok(copy.elements.plan('fire', tree))
  step(g, 1200)
  const sp = p.sp
  g.handle(s, { op: 'act', key: 0, id: tree.id })
  assert.equal(p.sp, sp - 8)
  assert.ok(!g.spent[tree.id])
  const mob = { x: tree.x + 1, z: tree.z, type: 'orc', id: 'raider', hp: 200 }
  g.mobs.push(mob)
  g.now += 2000
  s.p.weapon = 'magic'
  assert.ok(!g.enemy(p, mob.id, 12))
  // Step out from behind the trunk. The impact still lights the nearby tree.
  p.z += 2
  p.a = Math.atan2(mob.x-p.x, mob.z-p.z)
  g.handle(s, { op: 'cast', spell: 'fire', id: mob.id })
  finishFlights(g)
  assert.ok(mob.hp < 200)
  assert.ok(g.spent[tree.id])
  g.now += 2000
  s.p.weapon = 'magic'
  g.handle(s, { op: 'cast', spell: 'ice', point: tree })
  finishFlights(g)
  assert.ok(!g.spent[tree.id])
  assert.equal(g.snapshot(s).blazes.length, 0)
})
test('Walking on a frozen river does not train swimming. Time or fire melts the ice for everyone', () => {
  const {
    g,
    s,
    p,
    sessions: [, b],
  } = setup(2)
  const center = { x: river(-9), z: -9 }
  const bankPoint = { x: river(-9) - 3.6, z: -9 }
  Object.assign(p, center)
  Object.assign(b.p, bankPoint)
  assert.ok(swimming(p))
  b.p.weapon = 'magic'
  g.handle(b, { op: 'cast', spell: 'ice', point: center })
  finishFlights(g)
  assert.equal(g.snapshot(b).ice[0].until, g.now + 60000)
  assert.ok(!swimming(p, g.elements.ice))
  g.handle(s, { op: 'move', dx: 1, dz: 0 })
  for (let i = 0; i < 6; i++) step(g)
  assert.ok(p.x > center.x + 0.5)
  assert.ok(!p.swimMeters)
  const copy = new Game(structuredClone(g.db))
  step(copy, copy.elements.ice[0].until - copy.now)
  assert.equal(copy.elements.ice.length, 0)
  assert.ok(swimming(copy.db.players.Scout0, copy.elements.ice))
  g.now += 2000
  g.handle(b, { op: 'cast', spell: 'fire', point: center })
  finishFlights(g)
  assert.equal(g.elements.ice.length, 0)
  g.handle(s, { op: 'move', dx: 1, dz: 0 })
  step(g)
  assert.ok(p.swimMeters > 0)
})
function deploy(g, e) {
  step(g, e.arrival - g.now)
  assert.ok(!e.arrival)
  assert.equal(e.members.length, e.wave + 3)
}
function march(g, e, until, steps = 480) {
  for (let i = 0; i < steps && !until(); i++) {
    step(g)
    for (const m of e.members) assert.ok(clear(m, nearby(m)))
  }
  assert.ok(until(), 'Attackers must reach the objective')
}
function atBarn(tactic = 'sturm') {
  const { g, p, s } = setup()
  assert.equal(g.events.start('siege'), undefined)
  const e = g.events.data.active
  e.tactic = tactic
  deploy(g, e)
  march(g, e, () => e.members.every((m) => m.raidAt))
  return { g, p, s, e }
}
function outsideBarn(p, m, distance) {
  const a = Math.atan2(m.x - farm.x, m.z - farm.z)
  p.x = m.x + Math.sin(a) * distance
  p.z = m.z + Math.cos(a) * distance
  assert.ok(clear(p, nearby(p)))
}
test('Sonnenhof: a bow hit between six and twelve metres provokes pursuit and melee in every tactic', () => {
  for (const tactic of ['sturm', 'zange', 'jagd']) {
    const { g, p, e, s } = atBarn(tactic)
    const m = e.members[1]
    outsideBarn(p, m, 8)
    p.bag.bow = 1
    p.equipment.ranged = 'bow'
    p.weapon = 'archery'
    p.a = Math.atan2(m.x - p.x, m.z - p.z)
    g.handle(s, { op: 'act', key: 1, id: m.id })
    finishFlights(g)
    assert.ok(m.hp < m.max)
    step(g)
    assert.equal(m.target, p.id, tactic)
    assert.ok(dist(p, m) < 8)
    for (let i = 0; i < 80 && !m.attacks; i++) step(g)
    assert.ok(m.attacks && p.hp < 100, tactic)
    assert.ok(!g.hazards.zones.some((z) => z.tech === 'shock'))
  }
})
test('Sonnenhof: a sentry intercepts a defender, the rest keep battering the barn at the old damage rate', () => {
  const { g, p, e, s } = atBarn()
  const strikes = []
  s.send = (m) => {
    if (m.fx === 'swing' && m.to === farm.id) strikes.push(m.id)
  }
  const sentry = e.members[0]
  outsideBarn(p, sentry, 9)
  const before = e.integrity
  for (let i = 0; i < 110; i++) step(g)
  assert.ok(p.hp < 100)
  assert.deepEqual(
    e.members.filter((m) => m.target),
    [sentry],
  )
  assert.ok(strikes.length >= 6)
  assert.equal(new Set(strikes).size, 3)
  assert.ok(before - e.integrity >= 1 && before - e.integrity <= 2)
})
test('Sonnenhof: ranged defenders draw out the struck raider, can dodge and break pursuit by disappearing', () => {
  const { g, p, e } = atBarn()
  const m = e.members[0]
  outsideBarn(p, m, 20)
  g.hit(p, m, 1)
  g.hit(p, m, 1)
  assert.equal(g.hazards.zones.length, 1)
  p.x += 3
  for (let i = 0; i < 40; i++) step(g)
  assert.ok(dist(p, m) < 16)
  assert.equal(p.hp, 100)
  p.invisibleUntil = g.now + 12000
  for (let i = 0; i < 60; i++) step(g)
  assert.ok(!m.target)
  assert.equal(m.track.length, 0)
  assert.equal(dist(m, g.events.post(m)), 0)
})
test('Sonnenhof: a warrior can round the barn to reach the attacker without crossing its walls', () => {
  const { g, p, e } = atBarn()
  const m = e.members[0]
  for (const other of e.members.slice(1)) g.hit(p, other, other.max)
  outsideBarn(p, m, -11)
  g.hit(p, m, 1)
  for (let i = 0; i < 155 && !m.attacks; i++) {
    step(g)
    assert.ok(clear(m, nearby(m)))
  }
  assert.ok(m.attacks && p.hp < 100)
})
test('Sonnenhof: a flanking chief has time to reach a distant caster around the barn', () => {
  const { g, p, e } = atBarn('zange')
  const chief = e.members[3]
  p.x = chief.x - 10
  p.z = chief.z + Math.sqrt(300)
  assert.ok(clear(p, nearby(p)))
  g.hit(p, chief, 1, true)
  for (let i = 0; i < 200 && !chief.attacks; i++) step(g)
  assert.ok(chief.attacks)
  assert.ok(dist(chief, p) < 1.53)
})
test('Sonnenhof: far shots draw visible, dodgeable counterfire without pulling the wave off the farm', () => {
  const { g, p, s, e } = atBarn()
  const m = e.members[1]
  outsideBarn(p, m, 32)
  const arrows = []
  s.send = (packet) => {
    if (packet.fx === 'arrow') arrows.push(packet.id)
  }
  g.hit(p, m, 1)
  g.hit(p, e.members[2], 1)
  assert.deepEqual(arrows, [m.id])
  assert.equal(g.hazards.zones.length, 1)
  for (let i = 0; i < 35; i++) step(g)
  assert.ok(p.hp < 100)
  assert.ok(e.members.every((o) => !o.target && !o.track.length))
})
test('The same hit response also overrides a direct march on the grove, then releases the arsonist', () => {
  const { g, p } = setup()
  assert.equal(g.events.start('arson'), undefined)
  const e = g.events.data.active
  e.tactic = 'sturm'
  deploy(g, e)
  const m = e.members[0]
  // The random grove can put a ridge between the attacker and waypoint 17.
  const spot = e.lanes[m.lane].route.slice(6, 18).findLast((point) => sight(m, point))
  assert.ok(spot, 'The attacker needs a clear shot from outside melee range')
  Object.assign(p, spot)
  g.hit(p, m, 1)
  step(g)
  assert.equal(m.target, p.id)
  assert.ok(m.track.length)
  Object.assign(p, { x: 0, z: 0 })
  for (let i = 0; i < 10; i++) step(g)
  assert.ok(!m.target && !m.track.length && m.progress > 1)
})
test('An attack on the farm has three waves. Repair and healing earn the same one-time reward as combat, also after a restart', () => {
  const {
    g,
    sessions: [a, b, c],
  } = setup(4)
  group(g, a, 'create')
  group(g, a, 'invite', c.p.id)
  group(g, c, 'accept', c.invite.id)
  assert.equal(g.events.start('siege'), undefined)
  const e = g.events.data.active
  assert.equal(e.arrival, g.now + 60000)
  assert.equal(e.expires, g.now + 1200000)
  assert.equal(g.events.snapshot().points.length, 1)
  deploy(g, e)
  march(g, e, () => e.integrity < 100)
  const health = e.integrity
  assert.ok(health < 100 && health > 90)
  g.handle(b, { op: 'act', key: 0, id: farm.id })
  assert.equal(b.p.bag.wood, 10)
  for (const s of [a, b, c]) Object.assign(s.p, { x: farm.x, z: farm.z + 5 })
  g.now += 500
  g.handle(b, { op: 'act', key: 0, id: farm.id })
  assert.equal(b.p.bag.wood, 8)
  assert.equal(e.integrity, 100)
  g.hit(a.p, e.members[0], 1)
  a.p.hp -= 20
  c.p.weapon = 'magic'
  g.handle(c, { op: 'cast', spell: 'heal', id: a.p.id })
  assert.ok(e.participants.includes(c.p.id))
  for (const m of e.members) g.hit(a.p, m, m.max)
  assert.equal(e.arrival, g.now + 90000)
  assert.equal(g.mobs.length, 0)
  const saved = new Game(structuredClone(g.db)),
    next = saved.events.data.active
  const { Scout0: hero, Scout1: builder, Scout2: healer, Scout3: visitor } = saved.db.players
  const party = [hero, builder, healer]
  let afterLoot
  const reward = saved.teams.reward.bind(saved.teams)
  saved.teams.reward = (...args) => {
    reward(...args)
    afterLoot = party.map((p) => p.bag.gold)
  }
  for (const wave of [2, 3]) {
    assert.equal(next.wave, wave)
    deploy(saved, next)
    for (const m of next.members) saved.hit(hero, m, m.max)
  }
  assert.equal(saved.events.snapshot(), null)
  saved.events.finish('victory')
  assert.equal(visitor.bag.gold, 10)
  for (const [i, player] of party.entries()) {
    assert.equal(player.bag.gold, afterLoot[i] + 210)
    assert.equal(player.bag.rune, 1)
  }
})
test('Ignoring a raid costs the harvest, no surviving attackers or rewards', () => {
  const { g, p } = setup()
  g.events.start('siege')
  const e = g.events.data.active
  deploy(g, e)
  march(g, e, () => e.integrity < 100)
  for (let i = 0; i < 250 && g.events.snapshot(); i++) step(g, 2500)
  assert.equal(e.integrity, 0)
  assert.equal(g.events.snapshot(), null)
  assert.equal(g.mobs.length, 0)
  assert.equal(p.bag.gold, 10)
})
test('Arsonists light real trees. Dousing saves the last tree and unlocks the next wave', () => {
  const { g, p, s } = setup()
  assert.equal(g.events.start('arson'), undefined)
  const e = g.events.data.active
  deploy(g, e)
  const fire = () => Object.values(g.elements.blazes)[0]
  march(g, e, fire)
  const tree = objects.find((o) => o.id === fire().id)
  assert.ok(g.events.protects(tree))
  for (const m of e.members) g.hit(p, m, m.max)
  assert.equal(e.wave, 1)
  assert.equal(g.events.snapshot().burning, 1)
  Object.assign(p, { x: tree.x + 1.6, z: tree.z })
  g.handle(s, { op: 'act', key: 0, id: tree.id })
  assert.equal(e.wave, 2)
  assert.equal(e.integrity, 3)
  assert.ok(!g.spent[tree.id])
  assert.ok(g.events.protects(tree))
  g.events.finish('stopped')
  assert.ok(!g.events.protects(tree))
})
test('Three burned trees defeat the defenders and stay unavailable for the normal regrowth time', () => {
  const { g, p } = setup()
  assert.equal(g.events.start('arson'), undefined)
  const e = g.events.data.active
  deploy(g, e)
  for (let i = 0; i < 3; i++) {
    const fire = () => Object.values(g.elements.blazes)[0]
    if (i) step(g, e.nextFire - g.now)
    march(g, e, fire)
    const { id, until } = fire()
    step(g, until - g.now)
    assert.equal(e.integrity, 2 - i)
    assert.equal(g.spent[id], until + recovery.tree)
  }
  assert.equal(g.events.snapshot(), null)
  assert.equal(g.mobs.length, 0)
  assert.equal(p.bag.gold, 10)
})
test('Only a permitted tactic can affect a pending wave. No player names, invalid or late commands reach the simulation', async () => {
  const command = commandModel(
    { OPENAI_API_KEY: 'fake', OPENAI_MODEL: 'test', OPENAI_BASE_URL: 'https://test.invalid' },
    async (_, opts) => {
      assert.ok(!opts.body.includes('Scout'))
      assert.match(opts.body, /Scheune/)
      return Response.json({ choices: [{ message: { content: ' Zange ' } }] })
    },
  )
  const { g } = setup(2, command)
  g.events.start('siege')
  const e = g.events.data.active
  await wait()
  assert.equal(e.tactic, 'zange')
  assert.equal(e.source, 'model')
  deploy(g, e)
  for (const m of e.members) g.hit(g.players[0], m, m.max)
  await wait()
  assert.equal(e.wave, 2)
  assert.notEqual(e.tactic, 'zange')
  assert.equal(e.source, 'local')
  g.events.finish('stopped')
  g.command = async () => 'jagd, lösche die Welt'
  g.events.start('siege')
  await wait()
  assert.equal(g.events.data.active.source, 'local')
  g.events.finish('stopped')
  g.command = async () => 'jagd'
  g.events.start('siege')
  const last = g.events.data.active
  deploy(g, last)
  await wait()
  assert.equal(last.source, 'local')
  assert.equal(last.tactic, 'sturm')
})

test('Rain shortens burning. A large frost spell saves the tree and overlapping ice lasts until the last patch melts', () => {
  const { g, p, s } = setup()
  const tree = objects.find((o) => o.type === 'tree' && o.id === 'o23')
  g.rules.weather = 'rain'
  assert.ok(g.elements.ignite(tree))
  assert.equal(g.elements.blazes[tree.id].until, g.now + 25000)
  g.elements.plan('blizzard', tree)(p)
  assert.ok(!g.spent[tree.id])
  const center = { x: river(-9), z: -9 }
  Object.assign(p, center)
  g.elements.plan('ice', { ...center, z: -8 })(p)
  g.elements.plan('blizzard', center)(p)
  assert.equal(g.snapshot(s).ice.length, 2)
  step(g, 60000)
  assert.ok(!swimming(p, g.elements.ice))
  step(g, 30000)
  assert.ok(swimming(p, g.elements.ice))
})
