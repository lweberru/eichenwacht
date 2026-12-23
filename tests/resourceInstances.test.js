import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { model } from '../client/models.js'
import { resourceInstances } from '../client/resourceInstances.js'
import { creatureView } from '../client/creatureDetail.js'

function resource(type, x, z, depleted = false) {
  const m = model({ type, id: 'r4', x, z, a: 0.81, s: 1.18, depleted })
  m.base = m.material
  if (m.leaves) m.canopy = m.leaves.material
  return m
}

function setup() {
  const scene = new T.Scene()
  const resources = resourceInstances(scene)
  const camera = new T.OrthographicCamera(-16, 16, 16, -16, 0.1, 45)
  camera.position.set(0, 3, 10)
  const frustum = creatureView().begin(camera)
  function draw(list, sun, cut) {
    for (const m of list) resources.add(m, m === cut)
    resources.flush(frustum, sun)
    scene.updateMatrixWorld()
    return scene.children.filter(m => m.visible && m.isInstancedMesh)
  }
  return { scene, draw }
}

function sameTransform(batch, index, part) {
  assert.equal(batch.geometry, part.geometry)
  assert.equal(batch.material, part.material)
  const matrix = new T.Matrix4()
  batch.getMatrixAt(index, matrix)
  matrix.premultiply(batch.matrixWorld)
  matrix.elements.forEach((v, i) => assert.ok(Math.abs(v - part.matrixWorld.elements[i]) < 0.000002))
}

test('Erz behält Modell und Ausrichtung beim Abbau, Wachsen und Leeren der Gruppen', () => {
  const { draw } = setup()
  const rocks = Array.from({ length: 19 }, (_, i) => resource('rock', -9 + i * 0.91, -3))
  const [first] = draw(rocks.slice(0, 2))
  let disposed = false
  first.addEventListener('dispose', () => { disposed = true })
  const depleted = resource('rock', 4, 2, true)
  const batches = draw([...rocks, depleted])
  assert.equal(batches.length, 2)
  assert.ok(disposed)
  assert.equal(batches[0].count, 19)
  rocks.forEach((rock, i) => sameTransform(batches[0], i, rock))
  sameTransform(batches[1], 0, depleted)
  assert.equal(draw([]).length, 0)
  assert.equal(draw([rocks[0]])[0].count, 1)
})

test('Kronen bewegen sich einzeln, verdeckende und fallende Bäume bleiben eigene Objekte', () => {
  const { scene, draw } = setup()
  const a = resource('tree', 1, -24), b = resource('tree', 2, -24)
  for (const wind of [0.012, 0.24]) {
    a.leaves.rotation.z = wind
    b.leaves.rotation.z = -wind
    const [trunks, crowns] = draw([a, b])
    assert.equal(trunks.count, 2)
    sameTransform(trunks, 1, b)
    sameTransform(crowns, 0, a.leaves)
    sameTransform(crowns, 1, b.leaves)
  }
  a.material = new T.MeshLambertMaterial({ transparent: true })
  assert.deepEqual(draw([a, b]).map(m => m.count), [1, 1])
  assert.equal(a.parent, scene)
  a.material = a.base
  assert.equal(draw([a])[0].count, 1)
  assert.equal(a.parent, null)
  assert.equal(draw([a], null, a).length, 0)
  assert.equal(a.parent, scene)
})

test('Bäume und Erz hinter der Kamera können weiterhin Schatten werfen', () => {
  const { draw } = setup()
  const sun = new T.DirectionalLight()
  sun.position.set(0, 40, 20)
  sun.target.position.set(0, 0, 20)
  const near = resource('rock', 0, -6), behind = resource('rock', 1, 20)
  const list = [near, behind, resource('rock', 80, 20)]
  const [visible, shadow] = draw(list, sun)
  assert.equal(visible.count, 1)
  assert.ok(visible.receiveShadow && !visible.castShadow)
  sameTransform(visible, 0, near)
  assert.ok(shadow.castShadow)
  assert.equal(shadow.count, 0)
  shadow.onBeforeShadow()
  assert.equal(shadow.count, 1)
  sameTransform(shadow, 0, behind)
  shadow.onAfterShadow()
  assert.equal(shadow.count, 0)
  assert.deepEqual(draw(list), [visible])
})
