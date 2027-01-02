import test from 'node:test'
import assert from 'node:assert/strict'
import { maxima } from '../client/progression.js'
import { Game } from '../server/game.js'
import { HunterFields } from '../server/hunterFields.js'

const point = z => ({ x: 60, z })
function setup() {
  const g = new Game({ spawns: [] }, { martial: true, trialKit: true })
  const player = (name, z = 60) => {
    const p = g.create(name, name)
    g.login(name, () => true)
    return Object.assign(p, point(z))
  }
  const add = z => {
    const m = { id: 'bear' + g.mobs.length, type: 'bear', ...point(z), base: point(z), hp: 1000, max: 1000 }
    g.mobs.push(m)
    return m
  }
  const p = player('Alva')
  const fields = new HunterFields(g)
  const tick = ms => {
    g.now += ms
    fields.tick()
  }
  // Inspect server-side weapon damage before armour and resistances.
  const hits = new Map()
  g.hit = (source, m, d, magic, ranged, periodic) => {
    assert.equal(periodic, true)
    hits.set(m, (hits.get(m) || 0) + d)
  }
  const view = q => {
    const actions = []
    fields.view(q, () => true, actions)
    return actions
  }
  return { g, p, player, add, fields, tick, hits, view }
}

test('F04/F17/F22 validate ground, enforce both trap limits and expire after 45 seconds', () => {
  const { p, fields, tick, view } = setup()
  assert.ok(fields.check(p, 'F17', point(NaN)))
  assert.ok(fields.check(p, 'F22', point(78.1)))
  assert.ok(!fields.check(p, 'F18', point(78)))
  assert.ok(!fields.check(p, 'F04'))
  fields.place(p, 'F04', point(78))
  assert.equal(view(p)[0].z, 60)
  fields.place(p, 'F04')
  assert.ok(fields.check(p, 'F04'))
  assert.ok(!fields.check(p, 'F17', point(64)))
  fields.place(p, 'F17', point(64))
  assert.ok(fields.check(p, 'F22', point(68)))
  tick(45000)
  assert.deepEqual(view(p), [])
  assert.ok(!fields.check(p, 'F04'))
})

test('F04 catches one enemy, F15 reveals only nearby traps without owner or victim', () => {
  const { g, p, player, add, fields, tick, view } = setup()
  const q = player('Bero', 79)
  let trained = 0
  fields.place(p, 'F04', null, 100, null, null, () => trained++)
  assert.equal(trained, 0)
  assert.deepEqual(view(q), [])
  q.scoutUntil = g.now + 15000
  assert.deepEqual(fields.scout(q), [])
  q.z = 78
  assert.deepEqual(fields.scout(q), [{ ...point(60), trap: true }])
  assert.equal(view(q)[0].from, undefined)
  assert.equal(view(q)[0].to, undefined)
  const m = add(61)
  const second = add(61.2)
  tick(50)
  assert.equal(m.rootUntil, g.now + 4000)
  tick(50)
  assert.ok(!second.rootUntil)
  assert.equal(trained, 1)
  assert.deepEqual(fields.scout(q), [])
})

test('F17 smoke only begins on trigger and updates occupants, including overlapping smoke', () => {
  const { g, p, player, add, fields, tick, view } = setup()
  const q = player('Bero', 62), m = add(67)
  fields.place(p, 'F17', point(64))
  tick(1000)
  assert.equal(view(p)[0].armed, true)
  assert.ok(!m.smokeUntil)
  add(65)
  tick(50)
  assert.equal(m.smokeUntil, g.now + 6000)
  assert.ok(!q.smokeUntil)
  tick(500)
  fields.place(q, 'F17', point(65))
  tick(50)
  assert.equal(m.smokeUntil, g.now + 6000)
  fields.clear(q)
  assert.equal(m.smokeUntil, g.now + 5450)
  m.z = 69
  tick(50)
  assert.ok(!m.smokeUntil)
  tick(5400)
  assert.deepEqual(view(p), [])
})

test('F18 applies one quarter per landed arrow. F21/F24 pulse eight times without critical hits or catch-up', () => {
  const { g, p, add, fields, tick, hits } = setup()
  const m = add(64), edge = add(68.5), outside = add(69.1)
  for (let step = 1; step <= 4; step++) {
    fields.place(p, 'F18', point(64), 100, null, step)
    assert.equal(hits.get(m), Math.round(175 * step / 4))
    assert.equal(m.suppressedUntil, g.now + 1250)
    tick(1250)
    assert.ok(!m.suppressedUntil)
  }
  let trained = 0
  fields.place(p, 'F21', m, 100, m.id, null, () => trained++)
  fields.place(p, 'F24', m, 100)
  assert.equal(m.cloudUntil, g.now + 8000)
  for (let i = 0; i < 8; i++) tick(1000)
  assert.equal(trained, 1)
  assert.equal(hits.get(m), 175 + 240 + 420)
  assert.equal(hits.get(edge), 420)
  assert.ok(!hits.has(outside))
  assert.ok(!m.cloudUntil)
  fields.place(p, 'F24', m, 100)
  tick(7000)
  assert.equal(hits.get(edge), 420 + 53 + 52)
})

test('F22 counts only the walked part inside the circle, never displacement, with one cap per target', () => {
  const { g, p, fields, tick, add, hits } = setup()
  const m = add(63), n = add(60)
  fields.place(p, 'F22', point(64), 100)
  assert.equal(m.caltropsUntil, g.now + 10000)
  m.z = 65
  tick(50)
  fields.moved(m, point(65))
  assert.ok(!hits.has(m))
  n.z = 61
  fields.moved(n, point(60))
  assert.equal(hits.get(n), 9)
  for (let i = 0; i < 200; i++) {
    const old = point(m.z)
    m.z += i % 2 ? -0.07 : 0.07
    fields.moved(m, old)
  }
  assert.equal(hits.get(m), 180)
  n.willUntil = g.now + 2000
  tick(50)
  assert.ok(!n.caltropsUntil)
  p.instance = 'other'
  tick(50)
  assert.ok(!m.caltropsUntil)
  n.z = 62
  fields.moved(n, point(61))
  assert.equal(hits.get(n), 9)
})

test('Ground fields leave bystanders untouched. Explicit PvP and arena hits respect target-specific caps', () => {
  const { g, p, player, fields, tick, hits } = setup()
  const q = player('Bero', 64), other = player('Cora', 64)
  fields.place(p, 'F24', q, 100)
  fields.place(p, 'F21', q, 100, q.id)
  for (let i = 0; i < 8; i++) tick(1000)
  assert.equal(hits.get(q), Math.floor(maxima(q).hp * 0.12))
  assert.ok(!hits.has(other))
  g.arena = true
  fields.place(p, 'F22', point(64), 100)
  for (const z of [67, 61, 64]) {
    const old = point(other.z)
    other.z = z
    fields.moved(other, old)
  }
  assert.equal(hits.get(other), Math.floor(maxima(other).hp * 0.10))
  assert.ok(!hits.has(p))
})

test('A cloaked caster leaves anonymous area geometry. Logout removes every effect and stops pulses', () => {
  const { g, p, player, add, fields, tick, hits, view } = setup()
  const q = player('Bero', 67), m = add(63)
  fields.place(p, 'F21', m, 100, m.id)
  assert.equal(view(q)[0].from, p.id)
  p.cloakUntil = g.now + 5000
  assert.equal(view(q)[0].from, undefined)
  assert.equal(view(q)[0].to, undefined)
  assert.equal(m.cloudUntil, g.now + 8000)
  g.online.delete(p.id)
  tick(1000)
  assert.deepEqual(view(q), [])
  assert.ok(!m.cloudUntil)
  assert.equal(hits.get(m), 30)
})

test('F21 and F24 share PvP source limits and the per-second damage budget with other ongoing effects', () => {
  const { g, p, player, fields, hits } = setup()
  const q = player('Bero', 64), third = player('Cora'), fourth = player('Dana')
  g.arena = true
  const cap = Math.floor(maxima(q).hp * 0.05)
  const spent = g.war.dotDamage(p, q, 'N01', cap - 1)
  g.war.dotDamage(third, q, 'F07', 1)
  fields.place(p, 'F24', q, 100)
  assert.ok(!hits.has(q))
  assert.equal(g.war.dotDamage(fourth, q, 'F03', 1), 0)
  assert.equal(spent, cap - 1)
  g.now += 1000
  g.war.dotDamage(third, q, 'F07', 1)
  g.war.dotDamage(fourth, q, 'F07', 1)
  fields.place(p, 'F21', q, 100, q.id)
  assert.ok(!hits.has(q))
})

function specialize(p, trapper) {
  p.weapon = 'archery'
  p.skills.archery = 75
  p.mastery = { plan: { trapper } }
}

test('Fangschlinge betäubt nur mit Ausbildung, teilt Schutzfenster mit Kriegern und lässt sich mit Willenskraft lösen', () => {
  for (const [training, duration] of [[24, 0], [25, 2000], [75, 2300]]) {
    const { g, p, fields, tick, player } = setup()
    const q = player('Bero', 61)
    specialize(p, training)
    fields.place(p, 'F04', null, 100, q.id)
    tick(50)
    if (!duration) {
      assert.equal(q.rootUntil, g.now + 1800)
      assert.ok(!q.stunnedUntil)
      continue
    }
    assert.equal(q.stunnedUntil, g.now + duration)
    assert.ok(!q.rootUntil)
    assert.equal(q.stunImmune, q.stunnedUntil + 8000)
    g.war.release(q, true)
    assert.ok(!q.stunnedUntil)
    tick(2100)
    assert.equal(g.war.stun('N10', p, q, 2000), false)
    fields.place(p, 'F04', null, 100, q.id)
    tick(50)
    assert.ok(!q.stunnedUntil)
    assert.equal(q.rootUntil, g.now + 1800)
  }
})

test('Vorbereitete Krähenfüße bleiben bis zum ersten Gegner verborgen und treffen nur einmal zusätzlich', () => {
  const { g, p, fields, tick, hits, view, player, add } = setup()
  const q = player('Bero', 70)
  specialize(p, 50)
  fields.place(p, 'F22', point(64), 100)
  assert.deepEqual(view(q), [])
  assert.equal(view(p)[0].armed, true)
  assert.equal(view(p)[0].until, g.now + 45000)
  q.scoutUntil = g.now + 1000
  assert.equal(view(q)[0].from, undefined)
  tick(12000)
  assert.deepEqual(view(q), [])
  const first = add(63), second = add(65)
  tick(50)
  assert.equal(hits.get(first), 207)
  assert.equal(hits.has(second), false)
  assert.equal(first.caltropsUntil, g.now + 10000)
  assert.equal(view(q)[0].until, first.caltropsUntil)
  tick(50)
  assert.equal(hits.get(first), 207)
  tick(10000)
  assert.deepEqual(view(p), [])
  fields.place(p, 'F22', point(64), 100)
  assert.equal(hits.get(first), 207)
  assert.ok(!view(p)[0].armed)
})

test('Krähenfüße lösen im freien PvP nur für das gewählte Ziel aus. Schutz vor erneutem Schaden beim Wiedereintritt', () => {
  const { fields, p, player, hits, view } = setup()
  const q = player('Bero', 70), other = player('Cora', 64)
  specialize(p, 75)
  fields.place(p, 'F22', point(64), 100, q.id)
  assert.equal(view(p)[0].armed, true)
  fields.moved(other, point(70))
  assert.ok(!hits.has(other))
  q.z = 64
  fields.moved(q, point(70))
  const hp = maxima(q).hp
  assert.equal(hits.get(q), Math.floor(hp * 0.12) + Math.floor(hp * 0.015 * 1.225 * 3.5 * 1.15))
  for (const z of [70, 64]) {
    const old = point(q.z)
    q.z = z
    fields.moved(q, old)
  }
  assert.equal(hits.get(q), Math.floor(hp * 0.12) + Math.floor(hp * 0.1))
})
