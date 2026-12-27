import { teacherFor } from '../client/academy.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { armament } from '../client/equipment.js'
import { maxima, weapons } from '../client/progression.js'
import { thresholdWear, arrowTravel } from '../client/combat.js'

function setup({ mode = 'blade', distance = 8, player = false, learn = true } = {}) {
  const g = new Game({ spawns: [] }, { martial: true, trialKit: true })
  g.now -= g.now % 1440000 - 720000 // noon, including runs started at night
  g.attackRoll = () => 0
  g.damageRoll = () => 0.5
  g.critRoll = () => 1
  const p = g.create('a', 'Alva')
  // These combat fixtures intentionally exercise ordinary inventory deductions.
  p.artSupplies = {}
  const { x, z } = teacherFor('melee')
  Object.assign(p, { x, z })
  const s = g.login('a', () => true)
  const send = (op, data) => g.handle(s, { op, ...data })
  if (learn) for (const art of ['N03', 'F12']) send('learnArt', { art })
  send('weapon', { item: mode })
  Object.assign(p, { x: 60, z: 60 })
  const pos = { x: 60, z: 60 + distance }
  const m = player ? g.create('b', 'Bero') : {
    type: 'bear', id: 'bear', a: 0, base: pos, hp: 500, max: 500, windupUntil: g.now + 60000,
  }
  if (player) g.login('b', () => true)
  else g.mobs.push(m)
  Object.assign(m, pos)
  const cast = (art = mode === 'blade' ? 'N03' : 'F12') => send('art', { id: m.id, art })
  const tick = ms => g.tick(Math.min(0.05, ms / 1000), g.now + ms)
  return { g, p, s, m, send, cast, tick }
}

test('Ordinary worlds never grant test equipment, enable lessons or accept art input', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('a', 'Alva')
  const s = g.login('a', () => true)
  assert.equal(p.bag.masterManual, undefined)
  p.skills.blade = 4
  p.bag.gold = 12
  g.handle(s, { op: 'learnArt', art: 'N03' })
  g.handle(s, { op: 'art', art: 'N03' })
  assert.equal(p.arts, undefined)
  assert.equal(p.bag.gold, 12)
  assert.equal(g.snapshot(s).artActions, undefined)
})

test('School rank unlocks learning once. Only active weapon rank unlocks use', () => {
  const { p, send, cast, s } = setup({ learn: false })
  send('learnArt', { art: 'N03' }) // far from the practice ground
  assert.equal(p.bag.gold, 1286)
  Object.assign(p, { x: teacherFor('melee').x, z: teacherFor('melee').z })
  Object.assign(p.skills, { blade: 3, archery: 19, crossbow: 19 })
  for (const art of ['N03', 'F12', '__proto__', null]) send('learnArt', { art })
  assert.deepEqual(p.arts, ['N01', 'N02', 'F01', 'F02'])
  assert.equal(p.bag.masterManual, 1)
  Object.assign(p.skills, { axe: 4, crossbow: 20 })
  for (const art of ['N03', 'F12', 'N03', 'F12']) send('learnArt', { art })
  assert.deepEqual(p.arts, ['N01', 'N02', 'F01', 'F02', 'N03', 'F12'])
  assert.equal(p.bag.masterManual, undefined)
  assert.equal(p.bag.gold, 1274)
  Object.assign(p, { x: 60, z: 60 })
  cast()
  cast('F12')
  assert.equal(s.art, undefined)
  p.skills.blade = 4
  cast()
  assert.equal(s.art.id, 'N03')
})

test('N03 checks distance, wear, resources, route and PvP boundaries before charging', () => {
  const { p, s, m, cast, g } = setup()
  for (const gap of [3.99, 12.01]) {
    m.z = p.z + gap
    cast()
    assert.equal(s.art, undefined)
  }
  m.z = p.z + 12
  p.wear = { starter: thresholdWear }
  cast()
  assert.equal(s.art, undefined)
  p.wear.starter--
  p.sp = 13
  cast()
  assert.equal(s.art, undefined)
  p.sp = 100
  g.db.homes.push({ x: p.x, z: p.z + 7, r: 0.6 })
  cast()
  assert.equal(s.art, undefined)
  assert.equal(p.bag.powerBalm, 10)
  g.db.homes.pop()
  cast()
  assert.equal(s.art.id, 'N03')
  const duel = setup({ player: true, distance: 10.1 })
  duel.cast()
  assert.equal(duel.s.art, undefined)
  duel.m.z = 70
  duel.cast()
  assert.equal(duel.s.art.id, 'N03')
})

test('N03 moves over 300 ms, pays once, trains once, never adds wear and cannot stack', () => {
  const { p, s, m, g, tick, cast } = setup()
  const at = g.now
  const damage = Math.round(armament(p).damage * 750 / weapons.blade.delay * 1.3)
  cast()
  cast()
  assert.equal(s.next - at, 750)
  tick(99)
  assert.equal(p.z, 60)
  assert.equal(p.bag.powerBalm, 10)
  tick(1)
  assert.equal(p.bag.powerBalm, 9)
  assert.equal(p.cooldowns.N03, at + 14100)
  tick(150)
  assert.ok(p.z > 63 && p.z < 64)
  assert.equal(m.hp, 500)
  tick(150)
  assert.equal(p.z, 66.35)
  assert.equal(m.hp, 500 - damage)
  assert.equal(m.slow, g.now + 1000)
  assert.equal(p.wear?.starter || 0, 0)
  assert.equal(p.practice.tactics, 1.15)
  assert.equal(p.practice.anatomy, 1.3)
  assert.equal(p.practice.focus, 3)
  tick(500)
  cast()
  assert.equal(s.art, undefined)
  assert.equal(p.bag.powerBalm, 9)
})

test('N03 stops before a new obstacle, charges only after the wind-up', () => {
  for (const paid of [true, false]) {
    const { p, s, m, cast, g, tick } = setup()
    cast()
    if (paid) tick(150)
    g.db.homes.push({ x: 60, z: 64, r: 0.5 })
    tick(400)
    assert.equal(s.art, undefined)
    assert.ok(p.z < 64)
    assert.equal(m.hp, 500)
    assert.equal(p.bag.powerBalm, paid ? 9 : 10)
  }
})

for (const mode of ['archery', 'crossbow']) {
  test('F12 · ' + mode + ' · 30 m, no critical, one payment at 2.8 s and damage only on impact', () => {
    const { p, s, g, m, tick, cast } = setup({ mode, distance: 30 })
    g.critRoll = () => 0
    const damage = Math.round(armament(p).damage * 950 / weapons[mode].delay * 6)
    p.invisibleUntil = g.now + 5000
    cast()
    assert.equal(p.invisibleUntil, undefined)
    assert.equal(s.next - g.now, 3200)
    tick(2799)
    assert.equal(p.bag.arrow, 40)
    assert.equal(p.bag.masterTip, 10)
    cast()
    tick(1)
    assert.equal(p.bag.arrow, 40)
    assert.equal(p.bag.masterTip, 9)
    assert.equal(p.cooldowns.F12, g.now + 22000)
    assert.equal(g.projectiles.pending.length, 1)
    tick(arrowTravel - 1)
    assert.equal(m.hp, 500)
    tick(1)
    assert.equal(m.hp, 500 - damage)
    assert.equal(p.practice.tactics, 1.15)
    assert.equal(p.practice.anatomy || 0, 0)
    assert.equal(s.art, undefined)
  })
}

test('F12 warning, movement between ticks and weapon swap cancel with a two-second shared pause', () => {
  const { g, p, m, s, send, cast, tick } = setup({ mode: 'archery', player: true })
  const view = () => g.snapshot(g.online.get(m.id)).artActions
  cast()
  assert.equal(view()[0].to, m.id)
  send('move', { dx: 1, dz: 0 })
  send('move', { dx: 0, dz: 0 })
  assert.deepEqual(view(), [])
  assert.equal(s.next - g.now, 2000)
  tick(2000)
  cast()
  assert.ok(s.art)
  send('weapon', { item: 'blade' })
  assert.equal(s.next - g.now, 2000)
  assert.equal(s.art, undefined)
  assert.equal(p.bag.arrow, 40)
  assert.equal(p.bag.masterTip, 10)
  assert.equal(p.cooldowns?.F12, undefined)
})

test('F12 rechecks materials, life and target identity and rejects a missed or invalid shot', () => {
  for (const reason of ['material', 'death', 'identity', 'range', 'miss', 'cover', 'logout']) {
    const { g, s, p, cast, m, tick } = setup({ mode: 'archery' })
    if (reason === 'cover') {
      Object.assign(p, { x: 500, z: 5 })
      Object.assign(m, { x: 500, z: 0 })
    }
    cast()
    if (reason === 'material') delete p.bag.masterTip
    if (reason === 'death') p.hp = 0
    if (reason === 'identity') g.mobs[0] = { ...m }
    if (reason === 'range') m.z += 31
    if (reason === 'miss') g.attackRoll = () => 1
    tick(2800)
    if (reason === 'cover') m.instance = 'other'
    if (reason === 'logout') g.leave(s, true)
    tick(400)
    assert.equal(m.hp, 500, reason)
    assert.equal(p.bag.arrow, 40, reason)
    if (reason !== 'material') assert.equal(p.bag.masterTip, ['miss', 'cover', 'logout'].includes(reason) ? 9 : 10, reason)
    assert.equal(p.practice?.tactics || 0, 0, reason)
  }
})

test('F12 respects PvP cap and rechecks alliances in flight', () => {
  for (const allied of [true, false]) {
    const { g, p, m, cast, tick } = setup({ mode: 'archery', player: true })
    const before = m.hp
    cast()
    tick(2800)
    if (allied) p.team = m.team = 'allies'
    tick(arrowTravel)
    assert.equal(m.hp < before, !allied)
    assert.ok(before - m.hp <= Math.ceil(maxima(m).hp * 0.35))
  }
})

test('Last 250 ms queue only one input. Switching back does not revive it', () => {
  const { s, g, cast, tick, send } = setup()
  s.next = g.now + 251
  cast()
  assert.equal(s.pendingCast, undefined)
  tick(1)
  cast()
  cast()
  assert.equal(s.pendingCast.message.art, 'N03')
  send('weapon', { item: 'archery' })
  send('weapon', { item: 'blade' })
  assert.equal(s.pendingCast, undefined)
  cast()
  tick(250)
  assert.equal(s.art.id, 'N03')
  assert.equal(s.pendingCast, undefined)
})

test('Reload preserves book, payment and absolute pauses without replaying casts or hits', () => {
  for (const released of [false, true]) {
    const { g, p, s, cast, tick } = setup({ mode: 'archery' })
    cast()
    tick(released ? 2800 : 1000)
    g.leave(s, true)
    const world = new Game(JSON.parse(JSON.stringify(g.db)), { martial: true })
    world.now = g.now
    const next = world.login('a', () => true)
    assert.deepEqual(next.p.arts, ['N01', 'N02', 'F01', 'F02', 'N03', 'F12'])
    assert.equal(next.p.cooldowns?.F12, p.cooldowns?.F12)
    assert.equal(next.next - world.now, released ? 400 : 2000)
    assert.equal(next.p.bag.masterTip, released ? 9 : 10)
    assert.equal(next.art, undefined)
    assert.equal(world.projectiles.pending.length, 0)
  }
})

test('Darkness and missing supplies cannot be bypassed by sending the target ID', () => {
  const { g, p, s, cast } = setup({ mode: 'archery', distance: 23 })
  g.now += 720000
  cast()
  assert.equal(s.art, undefined)
  p.litUntil = g.now + 6000
  delete p.bag.masterTip
  cast()
  assert.equal(s.art, undefined)
  assert.equal(p.bag.arrow, 40)
  p.bag.masterTip = 1
  cast()
  assert.equal(s.art.id, 'F12')
})

test('Legacy saves get no trial grants or skill changes when the pilot is enabled', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('a', 'Alva')
  Object.assign(p.skills, { blade: 28, archery: 42 })
  p.quick = ['sword', 'act8']
  const restored = new Game(JSON.parse(JSON.stringify(g.db)), { martial: true, trialKit: true })
  const { p: q } = restored.login('a', () => true)
  for (const key of ['bag', 'skills', 'book', 'quick', 'equipment']) assert.deepEqual(q[key], p[key])
  assert.deepEqual(q.arts, ['N01', 'N02', 'F01', 'F02'])
})

test('Pilot inventory artwork exists without adding trial items to normal shortcuts', async () => {
  const { martialItems } = await import('../client/martial.js')
  const { art } = await import('../client/itemArt.js')
  const { names } = await import('../client/world.js')
  for (const key of Object.keys(martialItems)) {
    assert.match(art(key), /background-image/)
    assert.equal(names[key], undefined)
  }
})

test('Telegraphs share two render batches and clear on cancellation, including first person', async () => {
  const T = await import('../client/vendor/three.module.min.js')
  const { martialFX } = await import('../client/martialFX.js')
  const scene = new T.Scene()
  const actor = new T.Object3D()
  actor.weaponTip = () => actor.position
  const target = new T.Object3D()
  const render = martialFX(scene, new Map([['a', actor], ['b', target]]), new T.Texture(), new T.Camera())
  const actions = Array.from({ length: 10 }, (_, i) =>
    ({ from: 'a', to: 'b', at: 100, until: 500, id: i % 2 ? 'N03' : 'F12' }))
  render(actions, 300)
  assert.deepEqual(scene.children.map(o => o.count), [15, 45])
  actor.visible = false
  render(actions, 320)
  assert.deepEqual(scene.children.map(o => o.count), [10, 0])
  render([], 330)
  assert.equal(scene.children.some(o => o.visible), false)
})
