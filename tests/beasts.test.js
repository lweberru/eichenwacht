import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { parkSeatTop } from '../client/civic.js'
import { animal, classicAnimal, hero } from '../client/models.js'
import { beastTypes, beastKeyFor, preloadBeast, realisticBeast } from '../client/beasts.js'
import { preloadAvatar, realisticHero } from '../client/realisticHero.js'
import { monsterTypes } from '../client/monsterMotion.js'
import { foeTypes } from '../client/foes.js'
import { species } from '../client/depths.js'
import { farmAnimals } from '../client/fieldguide.js'
import { dressElite, releaseElite } from '../client/eliteModels.js'
import { eliteScale } from '../client/combat.js'
import { bosses } from '../client/finds.js'

// Use the shipped geometry, skeletons, weights and materials. Only image
// decoding and the browser's relative-URL loader need stand-ins under Node.
test('Animal models in the game and gallery', async (t) => {
  const mocks = { self: globalThis, window: {}, createImageBitmap: async () => ({ width: 1, height: 1 }) }
  for (const [k, value] of Object.entries(mocks)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { value, configurable: true })
    t.after(() => descriptor ? Object.defineProperty(globalThis, k, descriptor) : delete globalThis[k])
  }
  const requests = []
  let now = Date.now()
  t.mock.method(Date, 'now', () => now)
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async function (url) {
    requests.push(url)
    if (requests.length === 1) throw new Error('simulated network error')
    if (requests.length === 2) return { scene: new T.Group() }
    const bytes = readFileSync(new URL('../client/' + url, import.meta.url))
    return this.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })

  await t.test('Automatic loading, missing models, retries and concurrent requests', async () => {
    assert.equal(requests.length, 0)
    assert.equal(await preloadBeast('unknown'), false)
    assert.ok(!classicAnimal('dragon').isRealisticBeast)
    assert.ok(!animal('wolf').isRealisticBeast)
    assert.equal(await preloadBeast('wolf'), false)
    assert.equal(beastKeyFor({ type: 'wolf' }), null)
    assert.equal(requests.length, 1)
    now += 16000
    assert.equal(await preloadBeast('wolf'), false)
    assert.ok(!animal('wolf').isRealisticBeast)
    now += 16000
    const retry = preloadBeast('wolf')
    assert.equal(retry, preloadBeast('wolf'))
    assert.equal(await retry, true)
    assert.equal(requests.length, 3)
    assert.ok(animal('wolf').isRealisticBeast)
    assert.ok(realisticBeast('wolf').isRealisticBeast)
    assert.equal(beastKeyFor({ type: 'wolf' }), 'wolf')
  })

  await t.test('Both personal fox quests upgrade after loading, share the fur and keep separate poses', async () => {
    const { encounterModel, encounterRevision } = await import('../client/encounterModels.js')
    const watch = { part: 'fox', index: 0, x: 0, z: 0, usable: true }
    const hurt = { ...watch, part: 'hurt', index: 2 }
    const loading = encounterModel(watch)
    assert.equal(loading.revision, '')
    assert.equal(await preloadBeast('fox'), true)
    assert.equal(encounterRevision(watch), 'fox')
    assert.equal(requests.filter(path => path.endsWith('/fox.glb')).length, 1)
    const awake = encounterModel(watch), patient = encounterModel(hurt)
    const [a] = awake.children, [b] = patient.children
    assert.ok(a.isRealisticBeast && b.isRealisticBeast)
    const skin = o => o.getObjectByProperty('isSkinnedMesh', true)
    assert.equal(skin(a).geometry, skin(b).geometry)
    assert.notEqual(skin(a).skeleton, skin(b).skeleton)
    const head = o => o.getObjectByName('head').getWorldPosition(new T.Vector3())
    const rest = head(b)
    for (let i = 0; i < 12; i++) {
      awake.update(watch, i * 0.4, 0.05, 0)
      patient.update(hurt, i * 0.4, 0.05, 0)
      patient.updateMatrixWorld(true)
      assert.ok(head(b).y < head(a).y - 0.25)
      assert.ok(Math.abs(new T.Box3().setFromObject(b, true).min.y) < 0.024)
      if (i === 0) rest.copy(head(b))
    }
    assert.ok(rest.distanceTo(head(b)) > 0.001)
  })

  await t.test('Every beast stands on the ground, faces forward and has independent animation bones', async () => {
    for (const type of beastTypes) {
      assert.equal(await preloadBeast(type), true, type)
      const a = animal(type), b = animal(type)
      assert.ok(a.isRealisticBeast && !classicAnimal(type).isRealisticBeast, type)
      assert.equal(beastKeyFor({ type, pet: true }), type)
      const skin = a.getObjectByProperty('isSkinnedMesh', true)
      const other = b.getObjectByProperty('isSkinnedMesh', true)
      assert.equal(skin.geometry, other.geometry, type)
      assert.notEqual(skin.skeleton, other.skeleton, type)
      assert.notEqual(a.beastTargets[0], b.beastTargets[0], type)
      const [head, rump] = a.beastTargets.map((bone) => bone.getWorldPosition(new T.Vector3()))
      assert.ok(head.z > rump.z, type)
      const bounds = new T.Box3().setFromObject(a, true)
      assert.ok(Math.abs(bounds.min.y) < 0.06, type + ' ground ' + bounds.min.y)
      assert.ok(bounds.max.y > 0.3 && bounds.max.y < 3.5, type + ' height ' + bounds.max.y)
      const rest = b.beastTargets[0].quaternion.clone()
      a.pet = true
      a.nibble = 0.75
      a.animate(1, 0.84, 0.48, 0.15, 2, 0.8, 1)
      a.updateMatrixWorld(true)
      assert.ok(!a.beastTargets[0].quaternion.equals(rest), type)
      assert.ok(b.beastTargets[0].quaternion.equals(rest), type)
      a.traverse((part) => assert.ok(part.matrixWorld.elements.every(Number.isFinite), type))
    }
  })

  await t.test('Every bestiary entry has exactly one model. All monster joints animate independently', async () => {
    const profiles = JSON.parse(readFileSync(new URL('../tools/studio/monster_profiles.json', import.meta.url)))
    assert.deepEqual([...monsterTypes, ...beastTypes, ...foeTypes].sort(), Object.keys({ ...species, ...farmAnimals }).sort())
    assert.deepEqual(Object.keys(profiles).sort(), [...monsterTypes].sort())
    for (const type of monsterTypes) {
      assert.equal(await preloadBeast(type), true, type)
      const a = animal(type), b = animal(type)
      assert.ok(a.isMonsterRig && b.isMonsterRig, type)
      const skin = a.getObjectByProperty('isSkinnedMesh', true)
      assert.ok(skin.geometry.index.count / 3 <= 26000, type)
      const bounds = new T.Box3().setFromObject(a, true)
      assert.ok(Math.abs(bounds.max.y - profiles[type].height) < 0.02, type)
      assert.ok(Math.abs(bounds.min.y) < 0.02, type)
      const head = a.beastTargets[0], untouched = b.beastTargets[0].quaternion.clone()
      assert.notEqual(head, b.beastTargets[0], type)
      a.windup = 0.9
      a.animate(1.47, 0, 0)
      a.updateMatrixWorld(true)
      const before = a.weaponTip(), pose = head.quaternion.clone()
      a.windup = 0
      a.hurt = 0.42
      a.animate(1.85, 0.58, 0.92, 0.72, 0.6, 0.82, 2.7)
      a.updateMatrixWorld(true)
      a.traverse(part => assert.ok(part.matrixWorld.elements.every(Number.isFinite), type + ' / ' + part.name))
      assert.ok(before.distanceTo(a.weaponTip()) > 0.01, type)
      assert.ok(!pose.equals(head.quaternion), type)
      assert.ok(b.beastTargets[0].quaternion.equals(untouched), type)
      const box = new T.Box3().setFromObject(a, true)
      assert.ok(Number.isFinite(box.min.y) && box.max.y - box.min.y > 0.18, type)
      assert.equal(beastKeyFor({ type }), type)
    }
  })

  await t.test('Champion and boss colours, scale and floor ring stay local to the individual', async () => {
    for (const type of [...Object.keys(bosses), 'wolf', 'hydra', 'harpy']) {
      const load = foeTypes.includes(type) ? (await import('../client/foes.js')).preloadFoe : preloadBeast
      assert.ok(await load(type), type)
      const normal = animal(type)
      const skin = normal.getObjectByProperty('isSkinnedMesh', true)
      const original = skin.material.emissive.clone()
      for (const rank of bosses[type] ? ['champion','boss'] : ['champion']) {
        const elite = animal(type)
        const scale = elite.scale.x
        dressElite(elite, rank, type)
        elite.animate(1.1, 0.5, 0.5)
        elite.updateBoss?.(1.1)
        assert.equal(elite.scale.x, scale * eliteScale[rank])
        assert.ok(elite.children.some(p => p.geometry?.type === 'RingGeometry'), type)
        assert.notEqual(elite.getObjectByProperty('isSkinnedMesh', true).material, skin.material)
        if (rank === 'boss') {
          assert.ok(elite.getObjectByProperty('isSkinnedMesh', true).material.emissive.equals(original))
          assert.equal(elite.children.find(p => p.geometry?.type === 'RingGeometry').material.color.getHex(), 0xb9edff)
        }
        releaseElite(elite)
        elite.disposeFoe?.()
        assert.ok(skin.material.emissive.equals(original))
      }
    }
  })

  await t.test('Mounting and traveling by coach use different tack', () => {
    const player = { type: 'player', saddle: { type: 'frostmare' } }
    assert.equal(beastKeyFor(player), 'frostmare')
    assert.equal(beastKeyFor({ type: 'player', mount: 'pinto' }), 'pinto')
    assert.equal(beastKeyFor({ type: 'player', vehicle: 'post' }), 'dun')
    assert.equal(beastKeyFor({ type: 'player', vehicle: 'port' }), null)
    const coach = hero('friend', 1, 'blade', '', { vehicle: 'post' })
    coach.animate(1, 0.5, 0)
    assert.ok(coach.getObjectByName('harness'))
    assert.ok(!coach.getObjectByName('saddle'))
    assert.ok(coach.getObjectByProperty('isRealisticBeast', true))
  })

  await t.test('All races seat their hips above the saddle and each boot on its own stirrup', async () => {
    for (const race of [0, 1, 2, 3]) for (const gender of [0, 1]) {
      const kit = { mount: 'pinto', look: { race, gender } }
      await preloadAvatar('', kit, 'blade')
      const actor = realisticHero('hero', 0, 'blade', '', kit)
      const mount = actor.getObjectByProperty('isRealisticBeast', true)
      assert.ok(mount?.getObjectByName('saddle'))
      const joint = (name) => actor.getObjectByName(name).getWorldPosition(new T.Vector3())
      actor.animate(1, 0, 0, 0, 0, 0, 0, 0)
      assert.ok(joint('foot_l').y < 0.16)
      const points = ['stirrupL', 'stirrupR']
      let prev = points.map(joint)
      for (let step = 1; step <= 60; step++) {
        actor.animate(1 + step / 50, 0, 0, 0, 0, 0, 0, step / 60)
        const next = points.map(joint)
        for (const [i, point] of next.entries()) assert.ok(point.distanceTo(prev[i]) < 0.2)
        prev = next
      }
      assert.ok(Math.abs(joint('pelvis').y - 1.91) < 0.08)
      for (const [side, sign] of [['l', 1], ['r', -1]]) {
        const boot = joint('foot_' + side)
        const iron = joint('stirrup' + side.toUpperCase())
        assert.ok(boot.x * sign > 0.48)
        assert.ok(boot.distanceTo(iron) < 0.22)
      }
      actor.animate(3, 0, 0, 0, 0, 0, 0, 0)
      assert.ok(joint('foot_r').y < 0.16)
    }
  })

  await t.test('Sword, staff, bow and crossbow can strike without moving the rider off the seat', async () => {
    for (const weapon of ['blade', 'magic', 'archery', 'crossbow']) {
      const kit = { mount: 'dun', look: { race: 0, gender: 0 } }
      await preloadAvatar('', kit, weapon)
      const actor = realisticHero('hero', 0, weapon, '', kit)
      actor.position.set(-5.3, 0.8, 12.4)
      actor.rotation.y = 1.17
      actor.animate(0, 0, 0)
      const tip = actor.weaponTip()
      actor.motion = { weapon, slot: 0, ms: 1000, began: 0 }
      actor.animate(0.55, 0, 0.8)
      assert.ok(actor.weaponTip().distanceTo(tip) > 0.1, weapon)
      const foot = actor.getObjectByName('foot_l').getWorldPosition(new T.Vector3())
      const iron = actor.getObjectByName('stirrupL').getWorldPosition(new T.Vector3())
      assert.ok(foot.distanceTo(iron) < 0.22, weapon)
      actor.animate(1.05, 0, 0)
      assert.equal(actor.motion, null)
    }
  })

  await t.test('Residents, court, staff and guards all use animated costumes with independent poses', async () => {
    const { residents } = await import('../client/quests.js')
    const { trades } = await import('../client/provinces.js')
    const { residents3D, residentModel } = await import('../client/residents3d.js')
    const ids = [...residents.map(o => o.id), ...Object.keys(trades).map(k => 'shop.' + k), 'farmer', 'guard']
    assert.deepEqual(new Set(Object.keys(residents3D)), new Set(ids))
    for (const id of ids) {
      const { kit } = residents3D[id]
      await preloadAvatar('', kit, kit.weapon)
      const model = residentModel(id)
      model.speak(0, 60)
      model.animate(0.5, 0, 0)
      model.updateMatrixWorld(true)
      assert.ok(model.activity.weight > 0, id)
      model.traverse(o => assert.ok(o.matrixWorld.elements.every(Number.isFinite), id))
      model.animate(7, 0, 0)
      assert.equal(model.speech, null)
    }
  })

  await t.test('Personal encounters use the world models and all nine prisoners get animated costumes', async () => {
    const { encounterModel } = await import('../client/encounterModels.js')
    const { objectives } = await import('../client/encounters.js')
    const { realisticProp, realisticPropKey } = await import('../client/realisticWorld.js')
    for (const parts of Object.values(objectives)) for (const [index, part] of parts.entries()) {
      const o = { part, index, x: 1, z: 1, usable: true }
      const m = encounterModel(o)
      m.update(o, 0, 0.05, 0)
      m.update({ ...o, x: 1.1 }, 0.1, 0.05, 0)
      m.updateMatrixWorld(true)
      m.traverse(node => assert.ok(node.matrixWorld.elements.every(Number.isFinite), part))
      if (['guide', 'sender', 'recipient', 'captive'].includes(part)) {
        assert.match(m.children[0].name, /^resident-/)
        assert.ok(m.getObjectByProperty('isSkinnedMesh', true))
        m.disposeAvatar()
      } else if (!['fox', 'hurt'].includes(part)) {
        let meshes = 0
        m.children[0].traverse(node => { if (node.isMesh) meshes++ })
        assert.ok(meshes > 0 && meshes <= 2, part)
        const geometry = actor => actor.children[0].getObjectByProperty('isMesh', true).geometry
        assert.equal(geometry(m), geometry(encounterModel(o)), part)
      }
    }
    for (let level = 500; level <= 2100; level += 200) {
      const cell = { type: 'captive', level, x: level, z: 5, a: 2 }
      const key = realisticPropKey(cell)
      assert.ok(key)
      const npc = realisticProp(key, cell)
      npc.updateCell(0.5)
      assert.equal(npc.position.x, level)
      assert.ok(npc.getObjectByProperty('isSkinnedMesh', true))
      npc.disposeAvatar()
    }
  })

  await t.test('Parkbänke tragen alle 24 Körpervorlagen oberhalb der Sitzbretter', async () => {
    for (const race of [0, 1, 2, 3]) for (const gender of [0, 1])
      for (const outfit of [{}, { outfit: 3 }, { armorTier: 2 }]) {
        const kit = { ...outfit, look: { race, gender }, innSeat: 'park', parkSeat: true }
        await preloadAvatar('', kit, 'wrestle')
        const actor = realisticHero('hero', 0, 'wrestle', '', kit)
        actor.animate(1, 0, 0, 0, 0, 0)
        const joint = name => actor.getObjectByName(name).getWorldPosition(new T.Vector3())
        for (const side of ['l', 'r']) {
          const thigh = joint('thigh_' + side), knee = joint('calf_' + side), ankle = joint('foot_' + side)
          assert.ok(thigh.y > parkSeatTop + 0.1 && thigh.y < parkSeatTop + 0.23)
          assert.ok(knee.y > parkSeatTop && knee.z > 0.31 && ankle.z > 0.31)
          assert.ok(ankle.y > 0 && ankle.y < knee.y)
        }
        actor.disposeAvatar()
      }
  })

  await t.test('The animated rider sits on the passenger bench of both lines and private craft', async () => {
    for (const kit of [{ boat: 'mine' }, { vehicle: 'port' }, { vehicle: 'post' }]) {
      await preloadAvatar('', kit, 'blade')
      const a = realisticHero('hero', 0, 'blade', '', kit)
      a.animate(1, 0.3, 0, 0, 0, 1)
      const height = name => a.getObjectByName(name).getWorldPosition(new T.Vector3()).y
      assert.ok(Math.abs(height('pelvis') - height('calf_l')) < 0.25)
      assert.ok(height('calf_l') - height('foot_l') > 0.22)
    }
  })
})
