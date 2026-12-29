import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { objects, nearby, clear } from '../client/world.js'
import { settlements, ports } from '../client/provinces.js'
import { bank } from '../client/land.js'
import { ground } from '../client/relief.js'
import { lanes, pavingAt } from '../client/streets.js'
import { inYard, overlaps, districts } from '../client/townPlans.js'
import { sight } from '../client/depths.js'
import { footprint } from '../client/townMap.js'
import { townScenery } from '../client/lichtfurtStreet.js'
import { streetBatch } from '../client/streetBatches.js'
import { orientation, framing } from '../client/camera.js'
import * as T from '../client/vendor/three.module.min.js'

test('Goldhains drei südliche Zugänge bleiben auf dem Plateau und Ortswege haben keine Geländeabsätze', () => {
  for (const x of [-126, -120, -114])
    for (let z = 245; z <= 267; z += 0.5)
      for (const dx of [-1, 0, 1]) assert.equal(ground(x + dx, z), 10, [x + dx, z].join('/'))

  for (const lane of lanes) {
    const steps = Math.ceil(lane.length * 2)
    for (let i = 0; i <= steps; i++) {
      const x = lane.x + (lane.u - lane.x) * i / steps
      const z = lane.z + (lane.v - lane.z) * i / steps
      const dx = ground(x + 0.5, z) - ground(x - 0.5, z)
      const dz = ground(x, z + 0.5) - ground(x, z - 0.5)
      assert.ok(Math.hypot(dx, dz) < 0.3, `Stadt ${lane.city}, ${lane.kind} bei ${x}/${z}`)
    }
  }
})

test('Ortsumbau erhält Sammelstellen, Pflanzenarten und Zuordnung verbrauchter Vorräte', () => {
  const expected = { tree: 7586, rock: 5452, herb: 3944, wheat: 54, cache: 308 }
  const sources = objects.filter(o => Object.hasOwn(expected, o.type))
  // Baseline 1.3.80, before the move. Positions may change. IDs, plant type
  // and scale stay stable, including the chests on the dungeon floors.
  const signature = JSON.stringify(sources.map(o => [o.id, o.type, o.plant, o.s]))
  assert.equal(createHash('sha256').update(signature).digest('hex'),
    'aecd7b16cfd0bffcfc60940885cf547cd4a369548db89eb0376efe9b73212ca2')
  const counts = {}
  for (const o of sources) {
    if (o.x >= 400) continue
    counts[o.type] = (counts[o.type] || 0) + 1
    assert.ok(bank(o.x, o.z) >= o.r && !inYard(o.x, o.z) && !pavingAt(o.x, o.z), o.id)
    const obstacles = nearby(o)
    assert.ok(!obstacles.some(q => q.hx && overlaps(q, o.x, o.z, o.r || .15)), o.id)
    // A free gathering spot within interaction range, not necessarily
    // directly beneath a tree or on the ore itself.
    let accessible = false
    for (let i = 0; i < 32; i++) {
      const a = i * Math.PI / 8, r = o.r + (i < 16 ? .54 : 1.8)
      const p = { x: o.x + Math.cos(a) * r, z: o.z + Math.sin(a) * r }
      if (clear(p, obstacles) && sight(p, o)) {
        accessible = true
        break
      }
    }
    assert.ok(accessible, o.id)
  }
  assert.deepEqual(counts, expected)
})

test('Alle zehn Ortspläne sind eben und ihre Kartenumrisse stimmen mit der Kollision überein', () => {
  assert.equal(districts.length, 10)
  const lots = objects.filter(o => o.parcel)
  assert.equal(lots.length, 249)
  for (const o of lots) {
    const y = ground(o.x, o.z)
    for (const dx of [-o.hx, o.hx]) for (const dz of [-o.hz, o.hz])
      assert.ok(Math.abs(ground(o.x + dx, o.z + dz) - y) < .02, o.id)
  }
  const mapped = objects.filter(o => (o.parcel && o.cover > 0) ||
    ['pier', 'wall', 'leaf', 'fence'].includes(o.barrier))
  for (const o of mapped) {
    const { w, d } = footprint(o)
    const s = Math.abs(Math.sin(o.a)), c = Math.abs(Math.cos(o.a))
    assert.ok(Math.abs(w*c + d*s - o.hx) < .001, o.id)
    assert.ok(Math.abs(d*c + w*s - o.hz) < .001, o.id)
  }
  for (const g of districts[0].gateways) {
    // The southern coach path bends around a dungeon entrance. A person
    // must fit straight through the middle, a coach anywhere in the arch.
    function through(offset, radius) {
      for (let i = -1.5; i <= 1.5; i += .25) {
        const p = { x: g.x + (g.horizontal ? offset : i), z: g.z + (g.horizontal ? i : offset) }
        if (!clear(p, nearby(p), radius)) return false
      }
      return true
    }
    assert.ok(through(0, .32), JSON.stringify(g))
    if (g.width >= 5)
      assert.ok([0, -1, 1, -2, 2].some(x => through(x, 1.23)), JSON.stringify(g))
  }
})

test('Eine Mauer über mehrere Zellen bleibt am Rand sichtbar und wirft hinter der Kamera Schatten', () => {
  const scene = new T.Group()
  const rows = [[0, 24], [35, 2]].map(([x, width], i) => [
    new T.Matrix4().makeScale(width, 2, 1).setPosition(x, 0, 0), new T.Color(i ? 'blue' : 'red')])
  const update = streetBatch(scene, new T.BoxGeometry(), new T.MeshLambertMaterial(), rows)
  const view = x => ({ intersectsBox: b => b.min.x <= x && x <= b.max.x })
  update(view(11))
  assert.equal(scene.children.length, 1)
  const [mesh] = scene.children
  assert.equal(mesh.count, 1)
  const version = mesh.instanceMatrix.version
  update(view(11), view(35))
  assert.equal(mesh.instanceMatrix.version, version)
  const shadow = scene.children[1]
  assert.ok(shadow.castShadow && !mesh.castShadow)
  assert.equal(shadow.count, 0)
  shadow.onBeforeShadow()
  assert.equal(shadow.count, 1)
  assert.equal(shadow.instanceMatrix.array[12], 35)
  shadow.onAfterShadow()
  assert.equal(shadow.count, 0)
  update(view(20))
  assert.ok(!mesh.visible && !shadow.visible)
  update(view(35))
  assert.equal(mesh.instanceMatrix.array[12], 35)
  assert.deepEqual([...mesh.instanceColor.array.slice(0, 3)], [0, 0, 1])
})

test('Aufwand für Mauern, Tore und Gärten in allen Ortszentren bei drei Kamerawinkeln', t => {
  const scene = new T.Scene(), show = townScenery(scene)
  const all = new T.Frustum()
  for (const plane of all.planes) plane.constant = 10000
  function measure() {
    let triangles = 0, calls = 0
    scene.traverseVisible(mesh => {
      if (!mesh.isInstancedMesh || !mesh.count) return
      calls++
      triangles += (mesh.geometry.index || mesh.geometry.attributes.position).count * mesh.count / 3
    })
    return { triangles, calls }
  }
  for (const p of [...settlements, ...ports.slice(1)]) {
    show(p, true, false, all)
    const full = measure(), samples = []
    for (const tilt of [15, 45, 70]) {
      const f = framing(orientation(0, tilt), p, 1180, 755, 1, 1.7, 48, ground)
      const camera = f.perspective
        ? new T.PerspectiveCamera(2 * Math.atan(755 / (2 * f.focal)) * 180 / Math.PI, 1180/755, f.near, f.far)
        : new T.OrthographicCamera(-1180/755*8.4, 1180/755*8.4, 8.4, -8.4, .1, 180)
      camera.position.set(f.x, f.y, f.z)
      camera.rotation.x = -tilt * Math.PI / 180
      camera.updateMatrixWorld()
      const frustum = new T.Frustum().setFromProjectionMatrix(
        new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      show(p, true, false, frustum)
      const sample = measure()
      assert.ok(sample.calls <= full.calls && sample.triangles <= full.triangles)
      samples.push(sample.triangles)
    }
    t.diagnostic(p.name + ' · alle ' + full.triangles + ' · 15/45/70° ' + samples.join('/'))
    if (p === settlements[0]) assert.ok(full.triangles > 0 && samples[1] < full.triangles / 2)
  }
  show(settlements[0], false, false, all)
  assert.equal(measure().calls, 0)
})

test('Durch alle 29 Gartentore kommt man von der Straße zur Haustür und wieder zurück', () => {
  const gardens = districts.flatMap(d => d.gardens)
  assert.equal(gardens.length, 29)
  for (const { x, z, sign, gate, front } of gardens) {
    const house = objects.find(o => o.parcel && o.x === x && o.z === z)
    const door = x + (house.parcel.key === 'house-tall' ? sign : 0)
    const path = [
      [gate, front + sign],
      [gate, front - sign * 1.65],
      [door, z + sign * (house.r + .71)],
    ]
    for (let j = 1; j < path.length; j++) {
      const [a,b] = path[j-1], [c,d] = path[j]
      for (let i = 0; i <= 20; i++) {
        const p = { x: a + (c-a)*i/20, z: b + (d-b)*i/20 }
        assert.ok(clear(p, nearby(p), .39), house.id + ' ' + JSON.stringify(p))
      }
    }
  }
})
