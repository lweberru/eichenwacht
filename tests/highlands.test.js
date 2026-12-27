import test from 'node:test'
import assert from 'node:assert/strict'
import '../client/world.js'
import { zones } from '../client/provinces.js'
import { bank, road, swimming } from '../client/land.js'
import { altitude, ground } from '../client/relief.js'
import { springs, brookAt } from '../client/springs.js'
import { brookGeometry, hillsideWater } from '../client/brooks.js'
import { Scene } from '../client/vendor/three.module.min.js'
import { affinityLabel } from '../client/affinityLabel.js'
import { elementMultiplier, monsterAffinities } from '../client/affinity.js'

test('High towns, their suburbs and the coastal districts retain level streets', () => {
  for (const t of zones) {
    const expected = { Goldhain: 10, Falkenfels: 20, Hochquell: 14, Weidenbrück: 12 }[t.name] || 0
    assert.equal(altitude(t), expected, t.name)
    for (let a = 0; a < 6.28; a += 0.05)
      assert.ok(Math.abs(ground(t.x + t.r * Math.cos(a), t.z + t.r * Math.sin(a)) - expected) < 0.24, t.name)
  }
  for (let x = -684; x < 396; x += 3)
    for (let z = -684; z < 396; z += 3) assert.ok(Number.isFinite(ground(x, z)))
})

test('All brooks descend into real water and remain walkable. Only nearby listeners hear them', () => {
  for (const s of springs) {
    const p = s.point(s.fall)
    assert(brookAt(p.x, p.z) > 0.25)
    assert.equal(brookAt(p.x - s.dz * 12, p.z + s.dx * 12), 0)
    assert(altitude(s.point(s.fall - 1.6)) - altitude(s.point(s.fall + 1.6)) > 1)
    let last = altitude(s)
    for (let d = 0.1; d < s.length; d += 0.1) {
      const q = s.point(d),
        y = altitude(q)
      assert(y <= last + 0.0001, [s.x, s.z, d, last, y].join(' '))
      assert(road(q.x, q.z) > 0)
      if (d < s.length - 4) assert(!swimming(q))
      last = y
    }
    const end = s.point(s.length)
    assert(bank(end.x, end.z) < 0)
    assert.equal(altitude(end), 0)
    const geo = brookGeometry(s)
    assert(geo.index.count < 16000)
    geo.dispose()
  }
  const scene = new Scene()
  const show = hillsideWater(scene, {})
  show(springs[0], false)
  assert.equal(scene.children.length, 1)
  show(springs[0], true)
  assert.equal(scene.children.length, 0)
})

test('Monster labels use the same affinities as hits for each language and omit neutral species', () => {
  for (const [type, { weak, resist }] of Object.entries(monsterAffinities)) {
    for (const element of weak) assert(elementMultiplier(type, element) > 1)
    for (const element of resist) assert(elementMultiplier(type, element) < 1)
    for (const lang of ['de', 'en', 'fr', 'es']) assert.equal(affinityLabel(type, lang).length, 2)
  }
  assert.deepEqual(affinityLabel('drake', 'de'), ['Schwach · Feuer / Luft', 'Resistent · Eis / Erde'])
  assert.equal(affinityLabel('wolf', 'de'), undefined)
  assert.equal(affinityLabel('player', 'de'), undefined)
})
