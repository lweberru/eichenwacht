import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { objects, landmarks } from '../client/world.js'
import { sights } from '../client/provinces.js'
import { sites } from '../client/landmarkModels.js'
import { buildingKeyFor, preloadBuilding, realisticProp, realisticPropKey } from '../client/realisticWorld.js'

test('Each discovery has its own model and every named surface landmark has a 3D rendering path', () => {
  assert.equal(sights.length, 14)
  const keys = sights.map(buildingKeyFor)
  assert.equal(new Set(keys).size, sights.length)
  assert.ok(keys.every(Boolean))
  assert.equal(buildingKeyFor(sights.find((s) => s.title === 'Sternwarte')), 'observatory')
  assert.equal(buildingKeyFor(sights.find((s) => s.title === 'Zöllnerstein')), 'toll-stone')
  const locations = [...sights, ...landmarks]
  for (const o of locations) assert.ok(buildingKeyFor(o), o.title)
  for (const key of Object.keys(sites))
    assert.equal(locations.filter((o) => buildingKeyFor(o) === key).length, 1, key)
})

test('Permanent fires, active camps, narrow pitches and stationary shelter under flickering flames', () => {
  const brazier = objects.find((o) => o.type === 'brazier')
  assert.equal(realisticPropKey(brazier), 'firepit')
  const narrow = { x: 0, z: 0, type: 'brazier', until: 7000 }
  assert.equal(buildingKeyFor(narrow), 'firepit')
  const full = { ...narrow, shelter: { x: 1.82, z: 0 } }
  assert.equal(buildingKeyFor(full), 'bivouac')
  const pit = realisticProp('firepit', brazier)
  assert.ok(!pit.getObjectByName('bivouac'))
  const prev = pit.scale.clone()
  pit.updateFire(3.35)
  assert.ok(pit.scale.equals(prev))
  assert.equal(pit.position.x, brazier.x)
})

test('Painted landmarks fit their world positions and use the same models as the gallery', async (t) => {
  const mocks = { self: globalThis, window: {}, createImageBitmap: async () => ({ width: 1, height: 1 }) }
  for (const [k, v] of Object.entries(mocks)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { value: v, configurable: true })
    t.after(() => (old ? Object.defineProperty(globalThis, k, old) : delete globalThis[k]))
  }
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async function (url) {
    const bytes = readFileSync(new URL('../client/' + url, import.meta.url))
    assert.ok(bytes.length < 2500000, url)
    return this.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
  })
  for (const o of [...sights, ...landmarks]) {
    const key = buildingKeyFor(o)
    await preloadBuilding(key)
    assert.equal(realisticPropKey(o), key, o.title)
    const group = realisticProp(key, o)
    const bounds = new T.Box3().setFromObject(group, true)
    assert.ok(group.isRealistic3d && bounds.max.y > 0.15 && bounds.max.y < 17, o.title)
    assert.equal(group.position.x, o.x)
    assert.equal(group.position.z, o.z)
    assert.equal(group.rotation.y, o.a || 0)
    if (key === 'observatory') {
      const dial = group.getObjectByName('astrolabe')
      assert.ok(dial)
      assert.ok(Math.abs(new T.Box3().setFromObject(dial, true).min.y) < 0.03)
    }
  }
  await t.test('Taller landmarks keep their upper fittings and ground contact', () => {
    for (const [key, height] of [
      ['rafters-house', 5.38], ['sunken-chapel', 5.34], ['south-beacon', 12.11],
      ['harbor-beacon', 11.30], ['observatory', 7.35], ['eagle-gate', 5.78], ['solar-arch', 5.41],
    ]) {
      const group = realisticProp(key, { x: 0, z: 0 })
      const box = new T.Box3().setFromObject(group, true)
      assert.ok(Math.abs(box.min.y) < 0.03 && Math.abs(box.max.y - height) < 0.04, key)
      assert.ok(Math.abs(group.structureHeight - height) < 0.04, key)
    }
  })
  await t.test('Camp entrances fit the plots and leave headroom for the orc chief', async () => {
    for (const key of ['orc-lodge', 'drow-house', 'watchtower']) {
      await preloadBuilding(key)
      const plots = objects.filter(o => buildingKeyFor(o) === key)
      assert.ok(plots.length)
      for (const plot of plots) {
        const group = realisticProp(key, { ...plot, x: 0, z: 0, a: 0 })
        const bounds = new T.Box3().setFromObject(group, true)
        assert.ok(Math.abs(bounds.min.y) < 0.02)
        assert.ok(group.structureHeight > 6, key)
        if (key !== 'orc-lodge') continue
        // At shoulder height the actual hide flap should line up with the
        // collision radius, even for the smaller side huts.
        for (const y of [0.6, 1.5, 2.8]) {
          const ray = new T.Raycaster(new T.Vector3(0, y, 6), new T.Vector3(0, 0, -1))
          const hit = ray.intersectObject(group, true)[0]
          assert.ok(hit && Math.abs(hit.point.z - plot.r) < 0.12, plot.id)
        }
      }
    }
  })
  await t.test('The rotor still meets its axle after the mill entrance grows', async () => {
    await preloadBuilding('windmill')
    const mill = realisticProp('windmill', { type: 'mill', x: 0, z: 0 })
    mill.updateMatrixWorld(true)
    const ray = new T.Raycaster(mill.rotor.position, new T.Vector3(0, 0, -1))
    const axle = ray.intersectObject(mill.children[0], true)[0]
    assert.ok(axle && axle.distance < 0.3)
    assert.ok(mill.rotor.position.y > 6.9)
  })
  const fire = { type: 'brazier', x: 0, z: 0, shelter: { x: 1.82, z: 0 }, until: 180000 }
  const job = preloadBuilding('bivouac')
  assert.equal(realisticPropKey(fire), 'firepit')
  await job
  const scene = realisticProp(realisticPropKey(fire), fire)
  const bed = scene.getObjectByName('bivouac')
  assert.ok(bed)
  const before = bed.matrixWorld.clone()
  bed.updateWorldMatrix(true, false)
  before.copy(bed.matrixWorld)
  assert.ok(bed.getWorldDirection(new T.Vector3()).x < -0.99)
  scene.updateFire(0.45)
  scene.updateMatrixWorld(true)
  assert.ok(before.equals(bed.matrixWorld))
  const bounds = new T.Box3().setFromObject(bed, true)
  assert.ok(bounds.min.x > 0.63 && bounds.max.x < 3, 'clear of the burning logs')
})
