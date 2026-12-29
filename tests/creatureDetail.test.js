import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { animal } from '../client/models.js'
import { species } from '../client/depths.js'
import { preloadBeast } from '../client/beasts.js'
import { foeTypes, preloadFoe } from '../client/foes.js'
import {
  distantBody, applyDetail, animateCreature, creatureView, refreshShadows,
} from '../client/creatureDetail.js'

const data = (path) => {
  const b = readFileSync(new URL('../client/' + path, import.meta.url))
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
}

test('All creature bodies retain their skin, materials and near geometry across distance changes', async t => {
  const mocks = { self: globalThis, window: {}, createImageBitmap: async () => ({ width: 1, height: 1 }) }
  for (const [k, value] of Object.entries(mocks)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { value, configurable: true })
    t.after(() => descriptor ? Object.defineProperty(globalThis, k, descriptor) : delete globalThis[k])
  }
  t.mock.method(GLTFLoader.prototype, 'loadAsync', function (url) {
    return this.parseAsync(data(url), '')
  })
  for (const type of Object.keys(species)) {
    const load = foeTypes.includes(type) ? preloadFoe : preloadBeast
    assert.ok(await load(type), type)
    const a = animal(type), b = animal(type)
    a.role = b.role = type
    applyDetail(a, 9, false)
    applyDetail(b, 10, false)
    const { skin, body } = a.detail
    const { skeleton, material } = skin
    assert.equal(b.detail.body, body)
    let reduced
    applyDetail(a,24,false,(source,geometry)=>{
      reduced = distantBody(geometry, data('art/lod/' + source + '.bin'))
      return reduced
    })
    assert.ok(reduced && reduced.index.count < body.index.count * 0.4, type)
    assert.ok(reduced.index.count > body.index.count * 0.2, type)
    for (const [key, attribute] of Object.entries(body.attributes))
      assert.equal(reduced.attributes[key], attribute)
    applyDetail(a, 24, false, () => undefined)
    assert.equal(skin.geometry, body, 'full body while loading')
    applyDetail(a, 24, false, () => reduced)
    assert.equal(skin.geometry, reduced)
    assert.equal(skin.skeleton, skeleton)
    assert.equal(skin.material, material)
    assert.equal(skin.castShadow, false)
    assert.equal(b.detail.skin.geometry, body)
    assert.equal(b.detail.skin.castShadow, true)
    applyDetail(a, 17, false, () => reduced)
    assert.equal(skin.geometry, reduced, 'hysteresis')
    applyDetail(a, 24, true)
    assert.equal(skin.geometry, body, 'selected target')
    applyDetail(a, 24, false, () => reduced)
    applyDetail(a, 10, false)
    assert.equal(skin.geometry, body)
    assert.equal(skin.castShadow, true)
  }
})

test('Malformed or mismatched index lists fall back to the original body', () => {
  const body = new T.PlaneGeometry(1, 1)
  assert.equal(distantBody(body, new ArrayBuffer(17)), undefined)
  assert.equal(distantBody(body, data('art/lod/wolf.bin')), undefined)
  const bad = new ArrayBuffer(18)
  new Uint32Array(bad, 0, 3).set([4, 6, 3])
  new Uint16Array(bad, 12).set([0, 1, 4])
  assert.equal(distantBody(body, bad), undefined)
})

test('Culling preserves nearby actors, shadow casters, large silhouettes and re-entry on rotation', () => {
  const view = creatureView()
  const camera = new T.PerspectiveCamera(60, 1, 0.1, 60)
  view.begin(camera)
  const visible = (x, z, height = 2, shadow = false) =>
    view.visible({ x, z }, 0, Math.hypot(x, z), height, shadow)
  assert.ok(visible(0, 10))
  assert.ok(visible(0, 18, 2, true))
  assert.ok(!visible(0, 18))
  assert.ok(!visible(0, 36))
  assert.ok(visible(0, -36))
  assert.ok(!visible(17, -20))
  assert.ok(visible(17, -20, 7))
  camera.rotation.y = Math.PI
  view.begin(camera)
  assert.ok(visible(0, 36))
  assert.ok(!visible(0, -36))
})

test('Only distant poses slow down. Attacks and projectile release use every frame', () => {
  const m = { visible: true }
  assert.ok(animateCreature(m, 1, 27, false))
  assert.ok(!animateCreature(m, 1.01, 27, false))
  assert.ok(animateCreature(m, 1.07, 27, false))
  assert.ok(animateCreature(m, 1.08, 10, false))
  assert.ok(animateCreature(m, 1.09, 27, true))
  assert.ok(!animateCreature(m, 1.1, 16, false))
  m.foeShot = {}
  assert.ok(animateCreature(m, 1.101, 28, false))
  m.visible = false
  assert.ok(animateCreature(m, 1.102, 28, false))
  delete m.foeShot
  assert.ok(!animateCreature(m, 2, 28, false))
  m.visible = true
  assert.ok(animateCreature(m, 2.001, 28, false))
})

test('Shadows skip a busy frame but cannot starve or lag behind a region change', () => {
  assert.ok(!refreshShadows(0.06, false, false))
  assert.ok(refreshShadows(0.08, false, false))
  assert.ok(!refreshShadows(0.08, true, false))
  assert.ok(refreshShadows(0.15, true, false))
  assert.ok(refreshShadows(0.01, true, true))
})

import { shadowCadence } from '../client/creatureDetail.js'
test('Nur wiederholt langsame Schattenbilder senken vorübergehend die Aktualisierungsrate', () => {
  const refresh = shadowCadence()
  assert.ok(refresh(0, 1, false, true))
  assert.ok(refresh(.081, .081, false, false))
  assert.ok(!refresh(.162, .081, false, false))
  assert.ok(refresh(.24, .159, false, false))
  assert.ok(!refresh(.32, .08, false, false))
  assert.ok(refresh(.34, .1, false, true))
  assert.ok(refresh(.43, .09, false, false))
  assert.ok(refresh(9, .09, false, false))
})
