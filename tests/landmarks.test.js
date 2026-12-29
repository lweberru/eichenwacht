import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { objects, landmarks, clear } from '../client/world.js'
import { sights } from '../client/provinces.js'
import { lines } from '../client/routes.js'
import { model } from '../client/models.js'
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
  await t.test('Coach wheels clear the visible corners of buildings along the route', async () => {
    const road = lines.filter(l => l.kind === 'post' && l.from < l.to).flatMap(l => l.path)
    // Probe the side facing each building from roof height to just above
    // the paving. A rotated plinth can protrude past its collision circle.
    const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 3.2)
    for (const o of objects) {
      if (!['venue', 'inn', 'district', 'hall', 'tailor', 'well', 'stall', 'palace'].includes(o.type)) continue
      const near = road.filter(p => Math.abs(p.x - o.x) < o.r + 3 && Math.abs(p.z - o.z) < o.r + 3)
      if (!near.length) continue
      const key = buildingKeyFor(o)
      await preloadBuilding(key)
      const group = realisticProp(key, o)
      group.updateMatrixWorld(true)
      for (const p of near) {
        const dx = o.x - p.x, dz = o.z - p.z, k = 1.12 / Math.hypot(dx, dz)
        ray.ray.origin.set(p.x + dx * k, 3.35, p.z + dz * k)
        assert.equal(ray.intersectObject(group, true).length, 0, o.id + ' ' + key)
      }
    }
  })
  await t.test('Town gates leave a four metre high and wide passage in both meshes', () => {
    for (const o of landmarks.filter(o => o.type === 'arch')) {
      const local = { ...o, x: 0, z: 0, a: 0 }
      for (const arch of [model(local), realisticProp(buildingKeyFor(o), local)]) {
        arch.updateMatrixWorld(true)
        const ray = new T.Raycaster()
        for (const y of [0.18, 1.2, 2.4, 3.2, 4]) {
          for (let x = -2; x <= 2; x += 0.25) {
            ray.set(new T.Vector3(x, y, 4), new T.Vector3(0, 0, -1))
            assert.equal(ray.intersectObject(arch, true).length, 0, o.title + ' ' + x + '/' + y)
          }
        }
        ray.set(new T.Vector3(3.4, 1, 4), new T.Vector3(0, 0, -1))
        assert.ok(ray.intersectObject(arch, true).length, o.title)
      }
    }
  })
  await t.test('Markt, Brunnen und Palast teilen je einen beweglichen Aufsatz pro Modell', async () => {
    for (const key of ['stall', 'well', 'palace']) {
      const o = objects.find(o => o.type === key)
      await preloadBuilding(key)
      const m = realisticProp(key, o)
      const g = m.fittings.geometry
      assert.equal(g, realisticProp(key, o).fittings.geometry)
      assert.ok(g.attributes.swing.array.some((v,i) => i%3 === 2 && v === (key === 'palace' ? 3 : 1)))
      const box = new T.Box3().setFromObject(m.fittings, true)
      assert.ok(box.min.y >= 2 && box.min.y < new T.Box3().setFromObject(m.children[0], true).max.y)
    }
  })
  await t.test('Taller landmarks keep their upper fittings and ground contact', () => {
    for (const [key, height] of [
      ['rafters-house', 5.97], ['sunken-chapel', 7.26], ['south-beacon', 12.11],
      ['harbor-beacon', 11.30], ['observatory', 7.35], ['eagle-gate', 8.67], ['solar-arch', 5.41],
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
  await t.test('Player homes retain life-size doors and share only matching roof profiles', async () => {
    for (const [size, width] of [6.35, 7.15, 7.4].entries()) {
      const plot = { type: 'house', x: 0, z: 0, size }
      const key = buildingKeyFor(plot)
      await preloadBuilding(key)
      const home = realisticProp(key, plot)
      const shell = home.children[0]
      const span = new T.Box3().setFromObject(shell, true).getSize(new T.Vector3())
      assert.ok(Math.abs(span.x - width) < 0.02, key + ' ' + span.x)
      assert.ok(home.structureHeight >= 6)
      const door = new T.Box3().setFromObject(home.door, true)
      assert.ok(door.max.y > 2.4 && door.min.y < 0.25, key)
      const steps = home.children.at(-1)
      assert.ok(Math.abs(steps.position.z + 2.3 - home.door.position.z) < 0.01)
      const worn = realisticProp(key, { ...plot, wear: 2, style: 1, decor: 2 })
      const mesh = g => g.getObjectByProperty('isMesh', true)
      assert.equal(mesh(shell).geometry, mesh(worn).geometry)
      assert.notEqual(mesh(shell).material, mesh(worn).material)
      const other = realisticProp(key, { x: 0, z: 0, parcel: { key, width: width + 1 } })
      assert.notEqual(mesh(other).geometry, mesh(shell).geometry)
    }
  })
  await t.test('The two windmills have separate clearances and aligned rotors', async () => {
    const mills = objects.filter(o => o.type === 'mill')
    assert.equal(mills.length, 2)
    for (const o of mills) {
      const group = realisticProp('windmill', { ...o, x: 0, z: 0 })
      group.updateMatrixWorld(true)
      const ray = new T.Raycaster(group.rotor.position, new T.Vector3(0, 0, -1))
      const axle = ray.intersectObject(group.children[0], true)[0]
      assert.ok(axle && axle.distance < 0.3)
    }
  })
  await t.test('Twelve residential facades and every trade fit their actual plots', async () => {
    const styles = new Set(), trades = new Set(), details = new Set()
    const samples = new Map()
    const harbours = new Map()
    const lots = objects.filter(o => o.parcel && !['well', 'stall', 'windmill'].includes(o.parcel.key))
    for (const o of lots) {
      const key = buildingKeyFor(o)
      await preloadBuilding(key)
      const model = realisticProp(key, { ...o, x: 0, z: 0, a: 0 })
      const mesh = model.fittings
      assert.ok(mesh?.isMesh && !mesh.castShadow, o.id)
      if (o.parcel.variant !== undefined) styles.add(mesh.name)
      else trades.add(mesh.name)
      if (o.type !== 'hall') {
        const { min, max } = new T.Box3().setFromObject(model.door, true)
        assert.ok(max.y - min.y > 2.7 && min.y < 0.3, o.id)
      }
      if (o.parcel.city === 8 || o.parcel.city === 9) {
        const sample = o.parcel.city + '/' + mesh.name
        harbours.set(sample, mesh.geometry)
      }
      if (details.has(mesh.geometry)) continue
      details.add(mesh.geometry)
      const vertices = mesh.geometry.attributes.position
      assert.ok(vertices.count <= 5400 && vertices.array.every(Number.isFinite), o.id)
      for (let i = 0; i < vertices.count; i++) {
        assert.ok(Math.abs(vertices.getX(i)) < o.parcel.width / 2, o.id)
        if (vertices.getY(i) < 2.35)
          assert.ok(Math.abs(vertices.getZ(i)) <= o.parcel.depth * 0.42, o.id)
      }
      const copy = realisticProp(key, o)
      assert.equal(copy.fittings.geometry, mesh.geometry)
      assert.equal(copy.fittings.material, mesh.material)
      samples.set(mesh.name, mesh.geometry)
    }
    assert.equal(lots.length, 246)
    assert.equal(styles.size, 12)
    assert.deepEqual([...trades].sort(), [
      'baker', 'council', 'fish', 'forge', 'herbs', 'inn', 'jewels', 'lodging', 'port', 'post', 'tailor', 'wood',
    ])
    assert.equal(new Set(samples.values()).size, 24)
    assert.equal(harbours.size, 12)
    for (const kind of ['port', 'fish', 'house-small/4', 'house-tall/4']) {
      const south = harbours.get('8/' + kind), north = harbours.get('9/' + kind)
      assert.ok(south && north)
      assert.notDeepEqual(south.attributes.position.array, north.attributes.position.array)
    }
    assert.ok(details.size <= 90, String(details.size))
    const { homes } = await import('../client/lichtfurtHouses.js')
    const scene = new T.Scene()
    const { templates } = await homes(scene)
    assert.ok(templates.get('hall').setHour && templates.get('windmill').rotor)
    for (const o of lots.filter(o => !o.parcel.city)) {
      const copy = scene.getObjectByName(o.id)
      const live = realisticProp(buildingKeyFor(o), o)
      assert.equal(copy.getObjectByName(live.fittings.name)?.geometry, live.fittings.geometry, o.id)
    }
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

test('Barn and ruin walls agree with combat cover, including the outer corners', async () => {
  const { clearShot } = await import('../client/cover.js')
  const sites = objects.filter(o => ['barn', 'farm', 'ruin'].includes(o.type))
  assert.equal(sites.length, 12)
  for (const o of sites) {
    const { x, z, hx, hz } = o
    const through = dx => clearShot({}, { x: x + dx, z: z + 5 }, { x: x + dx, z: z - 5 })
    assert.equal(clear({ x: x + hx - 0.2, z: z + hz - 0.2 }, [o], 0.1), false)
    assert.equal(through(hx - 0.2), false)
    assert.equal(through(hx + 0.3), true)
  }
})
