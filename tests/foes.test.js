import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { getAvatarMode, setAvatarMode } from '../client/avatarMode.js'
import { animal, classicAnimal } from '../client/models.js'
import { foeTypes, foeReady, preloadFoe, realisticFoe, releaseFoeShot, releaseVolley } from '../client/foes.js'
import { foeWeapons } from '../client/foeMotion.js'
import { impactTime } from '../client/combat.js'
import { sorcery } from '../client/sorcery.js'

const heights = {
  orc: 2.35, orcChief: 2.66, dreadKnight: 2.45,
  drowScout: 2.28, drowBlade: 2.28, drowMage: 2.2, cultist: 2.35,
}

test('Humanoid opponents in the game and gallery', async (t) => {
  const mode = getAvatarMode()
  t.after(() => setAvatarMode(mode))
  // Keep the real GLTF parser, rig, materials and animation. Only the image
  // decoder and the browser's relative fetch need stand-ins under Node.
  const mocks = { self: globalThis, window: {}, createImageBitmap: async () => ({ width: 1, height: 1 }) }
  for (const [k, value] of Object.entries(mocks)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { value, configurable: true })
    t.after(() => descriptor ? Object.defineProperty(globalThis, k, descriptor) : delete globalThis[k])
  }
  const requests = new Map()
  let now = Date.now()
  t.mock.method(Date, 'now', () => now)
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async function (url) {
    const id = url.split('/').pop()
    const count = (requests.get(id) || 0) + 1
    requests.set(id, count)
    if (count === 1 && (id === 'orc.glb' || id === 'war-mace.glb')) throw new Error('simulated outage')
    if (id === 'orc.glb' && count === 2) return { scene: new T.Mesh() }
    const bytes = readFileSync(new URL('../client/' + url, import.meta.url))
    return this.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })

  await t.test('Loading, missing rig or weapon, backoff, retry and changing mode mid-flight', async () => {
    setAvatarMode('classic')
    assert.ok(!animal('orc').isRealisticFoe)
    assert.equal(requests.size, 0)
    setAvatarMode('realistic')
    assert.equal(await preloadFoe('skeleton'), false)
    assert.ok(!animal('skeleton').isRealisticFoe)
    assert.equal(requests.size, 0)
    for (let attempt = 1; attempt <= 2; attempt++) {
      assert.equal(await preloadFoe('orc'), false)
      assert.ok(!animal('orc').isRealisticFoe)
      assert.equal(foeReady('orc'), false)
      assert.equal(requests.get('orc.glb'), attempt)
      now += 16000
    }
    assert.equal(await preloadFoe('orcChief'), false)
    assert.ok(!animal('orcChief').isRealisticFoe)
    now += 16000
    const retry = preloadFoe('orc')
    assert.equal(preloadFoe('orc'), retry)
    setAvatarMode('classic')
    assert.equal(await retry, true)
    assert.equal(foeReady('orc'), false)
    assert.ok(!animal('orc').isRealisticFoe)
    assert.ok(realisticFoe('orc').isRealisticFoe)
    assert.equal(getAvatarMode(), 'classic')
    setAvatarMode('realistic')
    assert.equal(foeReady('orc'), true)
  })

  await t.test('All seven enemies have independent poses, a fitted weapon and ground contact', async () => {
    assert.deepEqual(new Set(foeTypes), new Set(Object.keys(heights)))
    assert.ok((await Promise.all(foeTypes.map(preloadFoe))).every(Boolean))
    for (const type of foeTypes) {
      const a = animal(type), b = animal(type)
      assert.ok(a.isRealisticFoe && !classicAnimal(type).isRealisticFoe, type)
      const skin = a.getObjectByProperty('isSkinnedMesh', true)
      const other = b.getObjectByProperty('isSkinnedMesh', true)
      assert.ok(skin.castShadow && skin.receiveShadow, type)
      assert.equal(skin.geometry, other.geometry, type)
      assert.notEqual(skin.skeleton, other.skeleton, type)
      assert.notEqual(a.beastTargets[0], b.beastTargets[0], type)
      assert.equal(a.beastTargets[0].name, 'head', type)
      for (const id of foeWeapons[type]) {
        assert.ok(a.getObjectByName(id), type + ' ' + id)
        assert.notEqual(a.getObjectByName(id), b.getObjectByName(id), type)
      }
      a.updateMatrixWorld(true)
      const bounds = new T.Box3()
      a.traverse((part) => {
        if (!part.isSkinnedMesh) return
        bounds.union(new T.Box3().setFromObject(part, true))
        if (part.material.name === 'Mat_Face' && part.geometry.attributes.uv2)
          assert.equal(part.material.customProgramCacheKey(), 'foe-portrait', type)
      })
      assert.ok(Math.abs(bounds.min.y) < 0.06, type + ' ground ' + bounds.min.y)
      assert.ok(Math.abs(bounds.max.y - heights[type]) < 0.08, type + ' height ' + bounds.max.y)
      const idle = b.weaponTip()
      a.animate(1, 0, 0)
      const start = a.weaponTip()
      a.windup = 0.86
      a.windupKind = 'slam'
      a.animate(1.3, 0, 0)
      assert.ok(a.weaponTip().distanceTo(start) > 0.06, type)
      a.windup = 0
      a.swing = 0.79
      a.animate(1.4, 0, 0.68)
      assert.ok(a.foeRelease, type)
      a.swing = 0
      a.exposed = true
      a.hurt = 0.8
      a.rotation.y = 2.5
      a.animate(2, 0.83, 0, 0, 0, 0.88, 1.22)
      a.updateMatrixWorld(true)
      a.traverse((part) => assert.ok(part.matrixWorld.elements.every(Number.isFinite), type))
      assert.ok(b.weaponTip().equals(idle), type)
    }
    assert.equal(requests.get('staff-mage.glb'), 1)
    assert.equal(requests.get('sword-knight.glb'), 1)
  })

  await t.test('Scout volley stays inside the telegraphed sector and arrives when the warning expires', () => {
    const scout = animal('drowScout')
    const cone = { x: 7, z: 2, a: 2.45, r: 5.2, until: 1500 }
    const casts = []
    const magic = { cast: (...args) => casts.push(args) }
    scout.earlyVolley = true
    scout.windupKind = 'cleave'
    scout.windup = 0.84
    scout.animate(1.26)
    assert.ok(!scout.foeRelease)
    scout.windup = 0.9
    scout.animate(1.35)
    assert.ok(scout.foeRelease && scout.volley)
    releaseVolley(scout, magic, 1.35, 1350, cone)
    releaseVolley(scout, magic, 1.5, 1500, cone)
    assert.equal(casts.length, 3)
    for (const [i, [effect, source, , origin]] of casts.entries()) {
      assert.equal(source, scout)
      assert.equal(effect.flight, 150)
      assert.ok(origin.distanceTo(scout.weaponTip()) < 0.001)
      const angle = Math.atan2(effect.x - cone.x, effect.z - cone.z)
      assert.ok(Math.abs(angle - cone.a - (i - 1) * 0.23) < 0.001)
    }
  })

  await t.test('Arrows and bolts start at the moving weapon and keep the original impact time', () => {
    for (const role of ['drowScout', 'drowMage', 'cultist']) {
      const a = animal(role)
      a.role = role
      a.position.set(-11, 0.42, 8)
      a.rotation.y = 2.67
      const event = { fx: 'bolt', to: 'player', x: -7, z: 6, flight: impactTime('bolt') }
      const casts = []
      const magic = { cast: (...args) => casts.push(args) }
      a.foeShot = { event, began: 1 }
      a.swing = 0.94
      a.animate(1.03)
      releaseFoeShot(a, magic, 1.03)
      assert.equal(casts.length, 0, role)
      a.swing = 0.82
      a.animate(1.084)
      releaseFoeShot(a, magic, 1.084)
      assert.equal(casts.length, 1, role)
      const [effect, source, release, origin] = casts[0]
      assert.equal(effect.fx, role === 'drowScout' ? 'arrow' : 'bolt')
      assert.equal(event.fx, 'bolt')
      assert.equal(a.foeShot, null)
      assert.equal(source, a)
      assert.ok(origin.distanceTo(a.weaponTip()) < 0.001, role)
      assert.ok(Math.abs(release * 1000 + effect.flight - 1000 - event.flight) < 0.001)
    }
  })
})

test('Enemy staff effects respect release time without changing other casts', () => {
  const scene = new T.Scene()
  const magic = sorcery(scene, null)
  const rings = scene.children.find((part) => part.isInstancedMesh && part.geometry.type === 'TorusGeometry')
  const actor = new T.Group()
  actor.role = 'cultist'
  const bolt = { fx: 'bolt', x: 4, z: 2, flight: 80 }
  const tip = new T.Vector3(-3, 2.5, 1)
  magic.cast(bolt, actor, 0)
  magic.cast(bolt, actor, 0, tip)
  magic.paint(0.06, false)
  assert.equal(rings.count, 0)
  magic.paint(0.1, false)
  assert.equal(rings.count, 2)
  magic.paint(0.17, false)
  assert.equal(rings.count, 4)
  // The number of simultaneous boss projectiles can exceed the halo pool.
  for (let n = 0; n < 20; n++) magic.cast(bolt, actor, 1, tip)
  magic.paint(1.05, true)
  assert.equal(rings.count, 0)
  magic.paint(3, false)
  assert.ok(scene.children.filter((part) => part.isInstancedMesh).every((part) => !part.count))
})
