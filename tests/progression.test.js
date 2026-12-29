import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { ageSkills, ranking } from '../server/survival.js'
import {
  exercises,
  statExercises,
  skillValue,
  statValue,
  train,
  decimal,
  rank,
  maxima,
} from '../client/progression.js'
import { seatPhase, seatHeight, saddleTime } from '../client/mounts.js'
import { hero } from '../client/models.js'
import { objects, dist, random } from '../client/world.js'
import { longestShot } from '../client/combat.js'
import { species } from '../client/depths.js'

function setup() {
  const g = new Game({ spawns: [] })
  g.events.data.enabled = false
  const p = g.create('one', 'Marlis'),
    log = []
  const s = g.login('one', (m) => log.push(m))
  return { g, p, s, log }
}
const reload = (g) => new Game(JSON.parse(JSON.stringify(g.db)))
const step = (g, ms = 50) => g.tick(0.05, g.now + ms)

test('Each skill and attribute needs 100,000 points, including 5,500 from 99 to 100', () => {
  for (const [first, cost] of [
    [0, exercises],
    [25, statExercises],
  ]) {
    let total = 0,
      prev = 0
    for (let i = first; i < 100; i++) {
      assert.ok(Number.isInteger(cost(i)) && cost(i) > prev)
      prev = cost(i)
      total += prev
    }
    assert.equal(prev, 5500)
    assert.equal(total, 100000)
    assert.equal(cost(100), 0)
  }
  const { p } = setup()
  for (let n = 0; n < 33333; n++) train(p, 'focus')
  assert.equal(decimal(skillValue(p, 'focus')), '99,9')
  assert.equal(rank(p, 'focus'), 99)
  for (let n = 33333; n < 99999; n++) train(p, 'focus')
  for (const v of [statValue(p, 'dex'), statValue(p, 'agi')]) assert.equal(decimal(v), '99,9')
  for (let i = 0; i < 5; i++) train(p, 'focus')
  assert.equal(p.skills.focus, 100)
  assert.equal(p.stats.agi, 100)
  assert.equal(p.training.dex, 0)
  assert.equal(p.practice.focus, 0)
})

test('Tenths are counted on the leaderboard, a single swing gives no duplicate attribute credit', () => {
  const { p, g } = setup()
  const total = ranking(g)[0].total
  for (let i = 0; i < 3; i++) train(p, 'blade', 'tactics', 'anatomy')
  assert.equal(skillValue(p, 'blade'), 0.1)
  assert.equal(p.training.int, 3)
  assert.equal(p.training.str, 3)
  assert.equal(rank(p, 'blade'), 0)
  assert.equal(ranking(g)[0].total, total + 0.3)
  const q = reload(g).db.players.one
  assert.equal(q.practice.blade, 3)
  assert.equal(q.training.int, 3)
})

test('Existing figures get twice their reconstructed practice exactly once, including partial ranks', () => {
  const { g, p } = setup()
  delete p.trainingVersion
  Object.assign(p, {
    skills: { blade: 100, wood: 10, archery: 70, ore: 1, tame: 10 },
    practice: { wood: 1 },
    training: { str: 9, dex: 0, int: 0, agi: 0 },
    steeds: ['pinto'],
    mount: 'pinto',
    weapon: 'archery',
    stats: { str: 100, dex: 25, int: 25, agi: 25 },
    hp: 175,
    sp: 71,
    mp: 42,
  })
  p.book.push('ice')
  p.bag.bow4 = 1
  const copy = reload(g)
  const q = copy.db.players.one
  assert.equal(q.trainingVersion, 1)
  assert.equal(skillValue(q, 'blade'), 28.5)
  assert.equal(q.skills.wood, 1)
  assert.equal(q.practice.wood, 1)
  assert.equal(q.practice.ore, 2)
  assert.equal(
    q.training.str +
      Array.from({ length: q.stats.str - 25 }, (_, i) => statExercises(i + 25)).reduce((a, b) => a + b),
    1518,
  )
  assert.equal(q.hp, maxima(q).hp)
  assert.equal(q.sp, 71)
  assert.equal(q.mp, 42)
  assert.equal(q.mount, null)
  assert.equal(q.weapon, 'blade')
  for (const k of ['id', 'book', 'steeds', 'bag']) assert.deepEqual(q[k], p[k])
  assert.deepEqual(reload(copy).db.players.one, q)
})

test('Pending revival discards legacy loss previews, keeping escrow and accumulated practice intact', () => {
  const { p, g } = setup()
  p.skills.wood = 100
  g.die(p)
  p.death.losses = [{ key: 'wood', points: 2 }]
  delete p.trainingVersion
  const copy = reload(g),
    q = copy.db.players.one
  assert.equal(q.death.losses, undefined)
  assert.equal(q.hp, 0)
  const s = copy.login('one', () => {})
  copy.handle(s, { op: 'revive', choice: 'keep', id: q.death.id })
  assert.equal(q.skills.wood, 28)
  assert.deepEqual(q.bag, p.death.bag)
  q.skills.wood = 99
  q.practice.wood = 5499
  ageSkills(copy, q, 40 * 3600)
  assert.equal(q.skills.wood, 99)
  assert.equal(q.practice.wood, 5499)
  assert.equal(skillValue(q, 'wood'), 99.9)
})

test('Cartography can be practiced again after thirty-two other surveys without losing map data', () => {
  const { p, g, s } = setup()
  const survey = (x, z) => {
    Object.assign(p, { x, z })
    g.now += 2000
    g.handle(s, { op: 'skill', skill: 'map' })
  }
  survey(0, 0)
  survey(1, 1)
  assert.equal(p.practice.map, 12)
  for (let i = 0; i < 32; i++) survey(-320 + 40 * (i % 8), -320 + 40 * Math.floor(i / 8))
  const map = structuredClone(g.db.atlases)
  const prior = p.practice.map, level = rank(p,'map')
  survey(0, 0)
  assert.equal(p.practice.map + (rank(p,'map') > level ? exercises(level) : 0), prior + 12)
  assert.deepEqual(g.db.atlases, map)
})

test('Rider and nearby observer see the correct transition and the horse cannot speed up early', () => {
  const { g, p, s } = setup()
  p.steeds = ['pinto']
  p.skills.tame = 10
  g.create('two', 'Kuno')
  const other = g.login('two', () => {})
  g.handle(s, { op: 'ride' })
  const pending = g.snapshot(s).saddle
  assert.equal(pending.until, g.now + saddleTime)
  assert.deepEqual(g.snapshot(other).entities.find((q) => q.id === p.id).saddle, pending)
  assert.equal(seatPhase(pending, g.now), 0)
  g.handle(s, { op: 'move', dx: 1, dz: 0 })
  step(g, 600)
  assert.equal(p.x, 0)
  assert.ok(!p.mount)
  g.handle(s, { op: 'ride' })
  assert.equal(s.saddle, pending)
  step(g, 600)
  assert.equal(p.mount, 'pinto')
  assert.ok(!s.saddle)
  g.handle(s, { op: 'ride' })
  assert.equal(seatPhase(s.saddle, g.now), 1)
  step(g, 1199)
  assert.equal(p.mount, 'pinto')
  step(g, 1)
  assert.equal(p.mount, null)
  assert.equal(p.favorite, 'pinto')
})

test('Death cancels mounting and the transitional state is never restored on reconnect', () => {
  const { g, p, s } = setup()
  p.steeds = ['pinto']
  p.skills.tame = 10
  g.handle(s, { op: 'ride' })
  assert.ok(s.saddle)
  const copy = reload(g)
  assert.ok(!copy.db.players.one.mount)
  assert.ok(!copy.login('one', () => {}).saddle)
  g.die(p)
  step(g, 1500)
  assert.ok(!s.saddle && !p.mount)
})

test('Riders fight but cannot harvest by ID or keyboard shortcuts. Mounting interrupts work.', () => {
  const { g, p, s, log } = setup()
  const tree = objects.find((o) => o.type === 'tree')
  Object.assign(p, { x: tree.x + 1, z: tree.z, steeds: ['pinto'], skills: { tame: 10 } })
  g.handle(s, { op: 'act', key: 4, id: tree.id })
  assert.equal(s.work.done, 1)
  g.now += 1000
  g.handle(s, { op: 'ride' })
  assert.ok(!s.work)
  step(g, 1200)
  assert.equal(p.mount, 'pinto')
  const before = structuredClone(p.bag)
  for (const type of ['tree', 'herb', 'rock', 'cache', 'fish', 'loot']) {
    const o =
      type === 'fish'
        ? { x: 258, z: 86 }
        : type === 'loot'
          ? { x: 70, z: -100, id: 'drop', type, bag: { gold: 3 }, until: g.now + 50000 }
          : objects.find((o) => o.type === type)
    if (type === 'loot') g.db.loot.push(o)
    Object.assign(p, { x: o.x + 1, z: o.z })
    for (const key of [0, { tree: 4, rock: 5, fish: 6 }[type]].filter((k) => k !== undefined)) {
      g.now += 1000
      g.handle(s, { op: 'act', key, id: o.id })
      assert.match(log.at(-1).log, /Steig zum Sammeln ab/, type + ' ' + key + ' ' + log.at(-1).log)
      assert.ok(!s.work)
    }
  }
  assert.deepEqual(p.bag, before)
  const enemy = { x: p.x + 1, z: p.z, id: 'wolf', hp: 100, type: 'wolf' }
  g.mobs.push(enemy)
  g.attackRoll = () => 0
  g.now += 1000
  p.a = Math.PI / 2
  g.handle(s, { op: 'act', key: 1, id: 'wolf' })
  assert.ok(enemy.hp < 100 && p.mount)
  g.now += 1000
  g.handle(s, { op: 'ride' })
  step(g, 1200)
  Object.assign(p, { x: tree.x + 1, z: tree.z })
  g.handle(s, { op: 'act', key: 4, id: tree.id })
  assert.equal(s.work.done, 1)
})

test('Articulated rider steps into the stirrup, swings a leg and settles without leaving an offset', () => {
  const m = hero('hero', 0, 'blade', '', { mount: 'pinto' })
  const [body, horse] = m.children
  const pose = (u) => {
    m.animate(1, 0, 0, 0, 0, 0, 0, u)
    m.updateMatrixWorld(true)
    m.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
    return [body.position.y, horse.position.x, body.children[1].rotation.z]
  }
  const ground = pose(0),
    arc = pose(0.65),
    seat = pose(1)
  assert.ok(ground[1] > 1 && Math.abs(ground[0]) < 0.01)
  assert.ok(arc[0] > seat[0] && seat[0] > 0.7 && seat[1] === 0)
  assert.ok(Math.abs(arc[2]) > 1)
  assert.deepEqual(pose(0.65), arc)
  assert.deepEqual(pose(0), ground)
  assert.equal(seatHeight(0), 0)
})

test('Event units scale through waves and a saved legacy wave retains deaths and injury ratios', () => {
  const { g, p } = setup()
  g.events.start('orcs')
  const e = g.events.data.active
  const first = e.members[0]
  assert.ok(first.max > 3 * species.orcChief.hp && first.strike > species.orcChief.dmg)
  const old = structuredClone(g.db)
  const [dead, hurt] = old.events.active.members
  for (const m of old.events.active.members) delete m.strike
  Object.assign(dead, { max: 108, hp: 0 })
  Object.assign(hurt, { max: 48, hp: 24 })
  const loaded = new Game(old)
  assert.equal(loaded.mobs[0].hp, 0)
  assert.equal(loaded.mobs[1].hp, Math.ceil(loaded.mobs[1].max / 2))
  assert.equal(reload(loaded).mobs[1].hp, loaded.mobs[1].hp)
  for (const m of e.members) g.hit(p, m, m.max)
  step(g, 90000)
  assert.ok(e.members[0].max > first.max && e.members[0].strike > first.strike)
})

test('A marked response to long range hits can be dodged and the whole group shares a cooldown', (t) => {
  const { g, p } = setup()
  // Use a reproducible road. A random bend can put cover between the two shots.
  const roll = t.mock.method(Math, 'random', random(491))
  g.events.start('orcs')
  roll.mock.restore()
  const e = g.events.data.active
  const m = e.members[0]
  // Random roads bend. Both shots must originate inside the actual counter range.
  Object.assign(p, e.route.find(point => dist(point, m) >= 14))
  assert.ok(dist(p, m) > 12 && dist(p,m) <= longestShot)
  g.hit(p, m, 1)
  g.hit(p, m, 1)
  assert.equal(g.hazards.zones.length, 1)
  const z = g.hazards.zones[0]
  Object.assign(p, e.route.find(point => dist(point, m) >= 18 && dist(point,p) > z.r))
  assert.ok(dist(p,m) <= longestShot && dist(p,z) > z.r)
  step(g, z.delay)
  assert.equal(p.hp, 100)
  step(g, 5000)
  g.hit(p, m, 1)
  step(g, 1550)
  assert.ok(p.hp < 100)
})

test('With the same rank-28 sword build a lone stationary attacker falls and three clear the first orc wave', () => {
  for (const n of [1, 3]) {
    const g = new Game({ spawns: [] })
    g.attackRoll = () => 0
    g.events.start('orcs')
    const e = g.events.data.active,
      party = []
    const { x, z } = e.route[11]
    // Force the opening engagement at melee distance, independent of the random road.
    for (const [i, m] of e.members.entries()) {
      const a = (i * Math.PI) / 2
      Object.assign(m, { x: x + 1.4 * Math.cos(a), z: z + 1.4 * Math.sin(a) })
    }
    for (let i = 0; i < n; i++) {
      const name = 'Test' + i
      const p = g.create(name, name)
      Object.assign(p, {
        x,
        z,
        stats: { str: 37, int: 37, dex: 35, agi: 30 },
        skills: { blade: 28, anatomy: 28, tactics: 28 },
      })
      Object.assign(p, maxima(p))
      Object.assign(p.skills, { armoring: 28, parry: 28 })
      for (const [place, id] of Object.entries({
        melee: 'sword2',
        armor: 'armor2',
        shield: 'shield2',
        helm: 'helm2',
        gorget: 'gorget2',
        legs: 'legs2',
      })) {
        p.bag[id] = 1
        p.equipment[place] = id
      }
      const s = g.login(name, () => {})
      party.push(s)
      if (!i) g.handle(s, { op: 'team', action: 'create' })
      else {
        g.now += 1600
        g.handle(party[0], { op: 'team', action: 'invite', id: p.id })
        g.handle(s, { op: 'team', action: 'accept', id: s.invite.id })
      }
    }
    for (let i = 0; i < 300 && e.wave === 1 && party.some((s) => !s.p.death); i++) {
      step(g)
      for (const s of party) {
        const target = e.members.find((m) => m.hp > 0 && dist(m, s.p) < 2.8)
        if (target) s.p.a = Math.atan2(target.x - s.p.x, target.z - s.p.z)
        if (!s.p.death && s.next <= g.now && target) g.handle(s, { op: 'act', key: 1, id: target.id })
      }
    }
    if (n === 1) assert.ok(party[0].p.death && e.wave === 1)
    else assert.ok(party.every((s) => !s.p.death) && e.wave === 2)
  }
})
