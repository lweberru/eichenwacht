import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { lands } from '../server/combat.js'
import { fieldDamage } from '../client/vitals.js'
import { ground, altitude, levelPlot, highGround, slope, leap, leapPhase } from '../client/relief.js'
import {
  spells,
  dist,
  objects,
  siteProblem,
  nearby,
  travelSpeed,
  river,
  towns,
} from '../client/world.js'
import { swimming } from '../client/land.js'
import { zonesOfMagic, insideField } from '../client/elements.js'
import { sight } from '../client/depths.js'
import { recoverySeconds } from '../client/combat.js'
import { orientation, framing } from '../client/camera.js'
import { landTile } from '../client/hills.js'
import { Raycaster, Mesh, Vector3 } from '../client/vendor/three.module.min.js'

function realm() {
  const g = new Game({ spawns: [] })
  g.create('player', 'Morena')
  const logs = []
  const a = g.login('player', (m) => logs.push(m))
  const p = a.p
  Object.assign(p, { weapon: 'magic', book: Object.keys(spells), x: 0, z: -28, a: Math.PI })
  p.skills.magic = 70
  for (const s of Object.values(spells)) for (const k of Object.keys(s.cost)) p.bag[k] = 9
  g.mobs = []
  const wolf = (x, z = -32, type = 'wolf') => {
    const m = { x, z, type, id: 'monster' + g.mobs.length, hp: 500, max: 500, base: { x, z } }
    g.mobs.push(m)
    return m
  }
  const cast = (spell, point = { x: 0, z: -32 }) => g.handle(a, { op: 'cast', spell, point })
  const step = (ms) => {
    g.now += ms
    g.fields.tick()
  }
  return { g, a, p, logs, wolf, cast, step }
}

test('A wall is perpendicular to aim. Its ten pulses track entry and exit, use one payment and train only once', () => {
  const { g, a, p, logs, wolf, cast, step } = realm()
  const first = wolf(3.9),
    edge = wolf(0, -33.7),
    friend = wolf(0, -32, 'fox')
  const pulse = fieldDamage(p, zonesOfMagic.firewall, g.now)
  cast('firewall')
  assert.equal(first.hp,500)
  step(400)
  assert.equal(first.hp, 500 - pulse)
  assert.equal(edge.hp, 500)
  const field = g.snapshot(a).fields[0]
  assert.equal(field.until - field.start, 10000)
  assert(!('owner' in field))
  assert(insideField({ ...field, a: Math.PI / 2 }, { x: 0, z: -35 }))
  const bag = structuredClone(p.bag)
  const practice = structuredClone(p.practice)
  step(599)
  assert.equal(first.hp, 500 - pulse)
  first.x = 6.01
  edge.z = -32
  step(1)
  for (let i = 0; i < 8; i++) step(1000)
  step(1000)
  assert.equal(first.hp, 500 - pulse)
  assert.equal(edge.hp, 500 - pulse * 9)
  assert.equal(friend.hp, 500)
  assert.equal(g.snapshot(a).fields.length, 0)
  assert.equal(logs.filter((m) => m.pulse === 'firewall').length, 10)
  assert.equal(p.mp, 100 - spells.firewall.mana)
  assert.deepEqual(p.bag, bag)
  assert.deepEqual(p.practice, practice)
})

test('Six field spells use individual cooldowns, reject invalid coordinates, work without a target and expire', () => {
  for (const [key, def] of Object.entries(zonesOfMagic)) {
    const { g, p, a, cast, step } = realm()
    const stock = structuredClone(p.bag)
    for (const point of [
      null,
      { x: Infinity, z: 1 },
      { x: {}, z: 0 },
      { x: p.x + spells[key].range + 0.01, z: p.z },
    ]) {
      g.now += 1200
      cast(key, point)
      assert.equal(p.mp, 100)
      assert.deepEqual(p.bag, stock)
    }
    g.now += 1200
    g.handle(a, { op: 'cast', spell: key, heading: Math.PI })
    assert.equal(g.fields.active.length, 1)
    assert.equal(p.cooldowns[key], g.now + 1000 * recoverySeconds[key])
    const paid = structuredClone(p.bag)
    step(1200)
    cast(key)
    assert.deepEqual(p.bag, paid)
    assert.equal(g.fields.active.length, 1)
    step(def.duration * 1000 - 1200)
    assert.equal(g.fields.active.length, 0)
    assert(!p.practice?.magic)
  }
})

test('Frost slows on contact and freezes a river. Heat melts it. Hail puts fires out. Wind uproots herbs', () => {
  for (const key of ['frostfield', 'hail']) {
    const { g, p, cast, step, wolf } = realm()
    const w = wolf(1)
    cast(key)
    assert(w.hp < 500 && w.slow > g.now)
    const first = w.slow
    step(1000)
    assert(w.slow > first)
    const riverbed = { x: river(0), z: 0 }
    Object.assign(p, { x: river(0) - 4, z: 0 })
    g.now += 30000
    cast(key, riverbed)
    assert(!swimming(riverbed, g.elements.ice))
    step(10000)
    p.mp = 100
    cast('meteors', riverbed)
    assert(swimming(riverbed, g.elements.ice))
  }
  const { g, p, cast, step } = realm()
  const tree = objects.find((o) => o.type === 'tree' && dist(o, p) < 6)
  cast('firewall', tree)
  assert(g.elements.blazes[tree.id])
  step(10000)
  cast('hail', tree)
  assert(!g.elements.blazes[tree.id] && !g.spent[tree.id])
  step(9000)
  const herb = objects.find((o) => o.type === 'herb' && dist(o, p) < 14)
  Object.assign(p, { x: herb.x + 2, z: herb.z })
  cast('vortex', herb)
  assert(g.spent[herb.id] > g.now)
})

test('Vortex pushes away from its centre, but a dungeon wall blocks displacement and targeting', () => {
  const { g, p, wolf, cast, step } = realm()
  const w = wolf(1)
  cast('vortex')
  step(350)
  assert(w.x > 3.4 && w.x < 3.7)
  step(15000)
  Object.assign(p, { x: 500, z: 13 })
  Object.assign(w, { x: 501, z: 13 })
  cast('vortex', { x: 500, z: 13 })
  step(350)
  assert(w.x > 501 && w.x < 502)
  step(15000)
  const before = p.mp
  cast('vortex', { x: 505, z: 13 })
  assert.equal(p.mp, before)
})

test('Traps arm, wait for a hostile step, explode once at full radius and expire harmlessly if unused', () => {
  const { g, p, wolf, cast, step, logs } = realm()
  const entering = wolf(0.3),
    close = wolf(3),
    far = wolf(3.6)
  const tree = objects.find((o) => o.type === 'tree' && dist(o, p) < 6)
  cast('trap')
  step(500)
  assert.equal(entering.hp, 500)
  entering.x = 1.5
  step(1100)
  assert.equal(close.hp, 500)
  entering.x = 1
  step(50)
  assert(close.hp < 450 && close.hp === entering.hp)
  assert.equal(far.hp, 500)
  step(50)
  step(700)
  assert.equal(logs.filter((m) => m.pulse === 'trap').length, 1)
  assert.equal(g.fields.active.length, 0)
  step(13000)
  g.mobs = []
  cast('trap', tree)
  step(59999)
  assert.equal(g.fields.active.length, 1)
  step(2)
  assert.equal(g.fields.active.length, 0)
  assert(!g.spent[tree.id])
  assert.equal(logs.filter((m) => m.pulse === 'trap').length, 1)
  step(5000)
  cast('trap', tree)
  wolf(tree.x, tree.z)
  step(600)
  assert(g.elements.blazes[tree.id])
})

test('Only a deliberate PvP target is hit. Team, guild and PvP changes protect during a running spell', () => {
  const { g, a, p, cast, step } = realm()
  g.create('other', 'Kora')
  const q = g.login('other', () => {}).p
  Object.assign(q, { x: 0, z: -32 })
  cast('firewall', { x: q.x, z: q.z, id: q.id, name: q.name })
  assert.equal(q.hp, 100)
  step(17000)
  g.handle(a, { op: 'cast', spell: 'firewall', id: q.id })
  const hp = q.hp
  assert(hp < 100)
  p.team = q.team = 't'
  step(1000)
  assert.equal(q.hp, hp)
  delete p.team
  delete q.team
  p.guild = q.guild = 'guild'
  step(1000)
  assert.equal(q.hp, hp)
  delete p.guild
  delete q.guild
  g.rules.pvp = false
  step(1000)
  assert.equal(q.hp, hp)
  g.rules.pvp = true
  p.death = {}
  step(1000)
  assert.equal(g.fields.active.length, 0)
})

test('A standing jump crosses a narrow river while steering. No swim practice, torch loss or early repeat', () => {
  const { g, a, p } = realm()
  Object.assign(p, { x: river(0) - 2.7, z: 0, litUntil: g.now + 60000 })
  g.handle(a, { op: 'move', dx: 1, dz: 0 })
  g.handle(a, { op: 'leap' })
  const start = g.now
  assert.equal(p.cooldowns.leap, start + 1000)
  assert.equal(p.sp, 93)
  assert(Math.abs(leap(p, start + 360) - 1.2) < 0.00001)
  for (let i = 1; i <= 16; i++) {
    g.tick(0.05, start + i * 50)
    if (i === 5) {
      assert(swimming(p))
      assert(!g.snapshot(a).entities.find((o) => o.id === p.id).swimming)
    }
  }
  assert(p.x > river(0) + 2.32)
  assert(!p.swimMeters && p.litUntil > g.now && !leap(p, g.now))
  g.now = start + 999
  g.handle(a, { op: 'leap' })
  assert.equal(p.cooldowns.leap, start + 1000)
  g.now++
  g.handle(a, { op: 'leap' })
  assert.equal(p.cooldowns.leap, start + 2000)
})

test('The Hirschrücken is traversable, steep ascents train strength and cliffs obstruct line of sight', () => {
  const { g, p, a } = realm()
  Object.assign(p, { x: -25, z: -43 })
  const low = altitude(p)
  const grade = slope(p, 0, 1)
  assert(grade > 0.48)
  assert(!nearby(p).some((o) => o.type === 'peak'))
  const speed = travelSpeed(p, false, false, g.now, grade)
  assert(speed < travelSpeed(p, false, false, g.now))
  assert(speed < travelSpeed({ ...p, skills: { climb: 80 } }, false, false, g.now, grade))
  for (let i = 0; i < 60; i++) {
    g.handle(a, { op: 'move', dx: 0, dz: 1 })
    g.tick(0.05, g.now + 50)
  }
  assert(p.z > -38 && p.practice.climb > 0 && p.training.str > 0)
  assert(altitude(p) > low + 3)
  const bottom = { x: -25, z: -32 }
  assert(!sight(bottom, { x: -25, z: -43 }))
  assert.equal(highGround(p, bottom), 5)
  assert.equal(highGround(bottom, p), 0)
  g.attackRoll = () => 0.83
  assert(lands(g, p, bottom, 'fire', 'blade'))
  Object.assign(p, bottom)
  assert(!lands(g, p, { x: -25, z: -37 }, 'fire', 'blade'))
})

test('Ground picking and GPU triangles agree with simulation across both halves of a sloping cell', () => {
  const surface = new Mesh(landTile(-24, -24, 192))
  surface.position.set(-24, 0, -24)
  surface.updateMatrixWorld()
  for (const [x, z] of [
    [-24.8, -34.9],
    [-24.4, -34.1],
  ]) {
    const y = ground(x, z)
    const ray = new Raycaster(new Vector3(x, 25, z), new Vector3(0, -1, 0))
    assert(Math.abs(ray.intersectObject(surface)[0].point.y - y) < 0.00001)
    for (const tilt of [64, 18]) {
      const f = framing(orientation(0, tilt), { x, z: z + 1 }, 1080, 768, 1, 2.1, 48, ground)
      const v = f.project(x, z, y)
      assert(dist(f.world(v.x, v.y), { x, z }) < 0.001)
    }
  }
})

test('Level building clearings remain distributed throughout the map and all towns stay level', () => {
  for (const town of towns) assert(levelPlot({ ...town, r: 5 }))
  assert.equal(siteProblem({ x: -70, z: -52, r: 3.75 }, [], [], []), '')
  assert(!levelPlot({ x: -25, z: -39, r: 3.75 }))
  const count = [0, 0, 0, 0]
  for (let x = -670; x < 390; x += 10)
    for (let z = -670; z < 390; z += 10) {
      if (!siteProblem({ x, z, r: 3.75 }, [], [], [])) count[Number(x > -144) * 2 + Number(z > -144)]++
    }
  for (const n of count) assert(n > 150)
})

test('Mounted riders can jump over rivers without dismounting, get a higher leap arc, and broadcast sprinting state', () => {
  const { g, a, p } = realm()
  p.skills.tame = 10
  p.steeds = ['pinto']
  p.mount = 'pinto'
  // Wide wilderness river at z = 120 (~8.2 m water width)
  const z = 120
  Object.assign(p, { x: river(z) - 4.8, z, litUntil: g.now + 60000 })
  g.handle(a, { op: 'move', dx: 1, dz: 0, run: true })
  g.handle(a, { op: 'leap' })
  const start = g.now
  assert.equal(p.cooldowns.leap, start + 1250)
  assert.equal(p.sp, 93)
  assert(leap(p, start + 480) > 1.8)
  assert(Math.abs(leapPhase(p, start + 480) - 0.5) < 0.02)
  let sawSprinting = false
  for (let i = 1; i <= 22; i++) {
    g.tick(0.05, start + i * 50)
    const snap = g.snapshot(a).entities.find((o) => o.id === p.id)
    if (snap?.sprinting) sawSprinting = true
  }
  assert.ok(sawSprinting, 'server broadcasts sprinting state for gallop/run animations')
  assert.equal(p.mount, 'pinto', 'mount stays saddled when clearing wide wilderness river in midair')
  assert(p.x > river(z) + 4.2, 'mounted jump clears wide wilderness river')
  assert(!p.swimMeters && p.litUntil > g.now && !leap(p, g.now))

  // Landing short inside deep water still safely dismounts once airborne ends.
  Object.assign(p, { x: river(0) - 2.6, z: 0 })
  g.now = start + 1500
  g.handle(a, { op: 'move', dx: 0, dz: 0 })
  g.handle(a, { op: 'leap' })
  p.x = river(0)
  for (let i = 1; i <= 22; i++) g.tick(0.05, g.now + 50)
  assert.equal(p.mount, null)
})

test('A wet final step onto the bank keeps the flame, a short landing in the water saves only the remaining fuel', () => {
  for (const reachedBank of [true, false]) {
    const { g, a, p } = realm()
    const until = g.now + 60000
    Object.assign(p, { x: river(0) - 2.7, z: 0, litUntil: until })
    g.handle(a, { op: 'leap' })
    g.handle(a, { op: 'move', dx: 1, dz: 0 })
    p.x = river(0) + (reachedBank ? 2.23 : 0)
    assert.ok(swimming(p))
    g.tick(0.05, g.now + 750)
    assert.equal(swimming(p), !reachedBank)
    g.tick(0.05, g.now + 150)
    assert.equal(p.litUntil, reachedBank ? until : 0)
    if (!reachedBank) assert.equal(p.torchLeft, until - g.now)
  }
})
