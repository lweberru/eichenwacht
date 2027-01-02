import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { preloadAvatar, realisticHero, resolveHeroKey, avatarRevision } from '../client/realisticHero.js'
import { weapons } from '../client/progression.js'

// Load the real rigs, prop transforms and indexed geometry in Node. Only
// the network request and WebP decoding are replaced for the test.
function localAssets(t) {
  const loader = new GLTFLoader().register((parser) => ({
    name: 'omit-test-textures',
    beforeRoot() {
      for (const material of parser.json.materials) delete material.pbrMetallicRoughness?.baseColorTexture
    },
  }))
  const previous = globalThis.window
  globalThis.window = {}
  t.after(() => {
    if (previous === undefined) delete globalThis.window
    else globalThis.window = previous
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', (url) => {
    const raw = readFileSync(new URL('../client/' + url, import.meta.url))
    return loader.parseAsync(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), '')
  })
}

test('A work tool preserves the normal body and invalidates the weapon even for an axe wielder', async (t) => {
  localAssets(t)
  const tool = { weapon: 'axe', workTool: 'axe', poseWeapon: 'magic' }
  assert.equal(resolveHeroKey('', tool, 'axe'), 'mage')
  assert.equal(resolveHeroKey('', { ...tool, armorTier: 0 }), 'knight')
  assert.notEqual(avatarRevision({ weapon: 'axe' }), avatarRevision({ weapon: 'axe', workTool: 'axe' }))
  await preloadAvatar('ranger')
  const fallback = realisticHero('hero', 0, 'axe')
  assert.ok(fallback.getObjectByName('fallback-axe'))
  assert.ok(fallback.weaponTip().distanceTo(fallback.weaponGrip()) > 0.5)
  const before = avatarRevision(tool)
  await preloadAvatar('hero', tool)
  assert.notEqual(avatarRevision(tool), before)
  assert.equal(avatarRevision({ weapon: 'axe' }), avatarRevision({ weapon: 'blade' }))
})

test('Every equipped weapon mounts its own prop and aims its tip with the character', async (t) => {
  localAssets(t)
  const models = {
    axe: 'battle-axe', mace: 'war-mace', fencing: 'rapier', crossbow: 'crossbow',
    blade: 'sword-knight', magic: 'staff-mage', archery: 'bow-ranger',
  }
  assert.deepEqual(Object.keys(weapons).filter((key) => key !== 'wrestle').sort(), Object.keys(models).sort())
  for (const [weapon, name] of Object.entries(models)) {
    const kit = { weapon, shieldTier: 0, armorTier: 0, weaponRune: 'ember', shieldRune: 'frost' }
    await preloadAvatar('hero', kit)
    const actor = realisticHero('hero', 0, weapon, '', kit)
    const model = actor.getObjectByName(name)
    assert.ok(model?.getObjectByName('weaponRune'), name)
    assert.equal(model.parent.name, 'grip')
    const ranged = weapons[weapon].group === 'ranged'
    assert.equal(!!actor.getObjectByName('shieldRune'), !ranged)
    actor.position.set(12, 4, -7)
    actor.rotation.y = Math.PI / 2
    actor.motion = { weapon, slot: 0, ms: 1000, began: 0 }
    const time = ranged ? 0.58 : weapon === 'mace' || weapon === 'blade' ? 0.67 : 0.56
    actor.animate(time, 0, 0)
    const tip = actor.weaponTip(), grip = actor.weaponGrip()
    assert.ok(tip.x > grip.x + 0.4, name)
    assert.ok(Math.abs(tip.z - grip.z) < 0.3, name)
    if (ranged) {
      const arrow = actor.getObjectByName(weapon === 'archery' ? 'arrow' : 'bolt')
      assert.equal(arrow.visible, true)
      const head = arrow.localToWorld(new T.Vector3(0, 0, 0.465))
      assert.ok(head.distanceTo(tip) < 0.001)
      actor.animate(0.62, 0, 0)
      assert.equal(arrow.visible, false)
    }
    actor.animate(1, 0, 0)
    assert.equal(actor.motion, null)
    assert.ok(tip.distanceTo(actor.weaponTip()) > 0.3)
  }
})

test('Work tips track actual cutting edges and the end of the fishing pole without inheriting combat runes', async (t) => {
  localAssets(t)
  for (const [weapon, name] of [['axe', 'wood-axe'], ['pick', 'pickaxe'], ['rod', 'fishing-rod']]) {
    for (let race = 0; race < 4; race++) {
      const kit = { weapon, workTool: weapon, look: { race, gender: race % 2 }, shieldTier: 1, weaponRune: 'frost' }
      await preloadAvatar('hero', kit)
      const actor = realisticHero('hero', 0, weapon, '', kit)
      assert.equal(actor.getObjectByName('weaponRune'), undefined)
      assert.equal(actor.getObjectByName('shield'), undefined)
      actor.motion = { weapon, work: true, slot: 0, ms: 1000, began: 0 }
      actor.animate(weapon === 'pick' ? 0.67 : 0.56, 0, 0)
      const tip = actor.weaponTip(), grip = actor.weaponGrip()
      assert.ok(tip.z > grip.z + 0.4, name)
      if (weapon === 'pick') assert.ok(tip.y < grip.y - 0.45, name)
      if (weapon === 'rod') assert.ok(tip.distanceTo(grip) > 2, name)
      const point = new T.Vector3()
      let nearest = Infinity
      actor.getObjectByName(name).traverse((part) => {
        if (!part.isMesh) return
        const attr = part.geometry.getAttribute('position')
        part.updateWorldMatrix(true, false)
        for (let i = 0; i < attr.count; i++) {
          point.fromBufferAttribute(attr, i).applyMatrix4(part.matrixWorld)
          nearest = Math.min(nearest, point.distanceTo(tip))
        }
      })
      assert.ok(nearest < 0.005, name + ' tip distance ' + nearest)
    }
  }
})

test('A lunge leaves the belt and gloves intact on all 24 rigs', async (t) => {
  localAssets(t)
  for (let race = 0; race < 4; race++) {
    for (const gender of [0, 1]) {
      for (const style of [{}, { armorTier: 0, shieldTier: 0 }, { poseWeapon: 'magic' }]) {
        const kit = { ...style, look: { gender, race }, weapon: 'fencing' }
        await preloadAvatar('hero', kit)
        const actor = realisticHero('hero', 0, 'fencing', '', kit)
        actor.motion = { weapon: 'fencing', slot: 0, ms: 1000, began: 0 }
        actor.animate(0.56, 0, 0)
        actor.updateMatrixWorld(true)
        let body
        actor.traverse((part) => {
          if (part.isSkinnedMesh && part.material.name === 'Material_0') body = part
        })
        const { attributes, index } = body.geometry
        // Only compare edges at the belt and forearms in bind space. On the
        // broken poses a single triangle stretched up to a metre as the arm rose.
        const points = Array.from({ length: attributes.position.count }, (_, i) => {
          const height = 0.5 * (attributes.position.getY(i) + 1)
          if (height < 0.3 || height > [0.62, 0.61, 0.51, 0.56][race]) return
          return body.getVertexPosition(i, new T.Vector3()).applyMatrix4(body.matrixWorld)
        })
        let longest = 0
        for (let i = 0; i < index.count; i += 3) {
          for (let j = 0; j < 3; j++) {
            const a = points[index.getX(i + j)], b = points[index.getX(i + (j + 1) % 3)]
            if (a && b) longest = Math.max(longest, a.distanceTo(b))
          }
        }
        assert.ok(longest > 0 && longest < 0.2, resolveHeroKey('', kit) + ' longest belt edge ' + longest)
      }
    }
  }
})

test('Shipped hand surfaces, cloak seams and fitted panels follow the moving skeleton on every body', async (t) => {
  localAssets(t)
  const { avatarDyes } = await import('../client/avatarColors.js')
  const { avatarFit } = await import('../client/avatarFit.js')
  const keys = new Set()
  for (let race = 0; race < 4; race++)
    for (const gender of [0, 1, 2])
      for (const style of [{}, { armorTier: 4 }, { poseWeapon: 'magic' }]) {
        const kit = {
          ...style,
          look: { race, gender },
          accessories: 'helm4,cloak4,ring4,amulet4,legs4,boots4,bracers4,shoulders4,gorget4',
        }
        for (const weapon of ['blade', 'archery']) {
          await preloadAvatar('hero', kit, weapon)
          const actor = realisticHero('hero', 0, weapon, '', kit)
          const key = resolveHeroKey('', kit, weapon)
          const fit = avatarFit(key, gender === 2)
          keys.add(fit)
          const left = weapon === 'archery'
          const hand = actor.getObjectByName(left ? 'hand_l' : 'hand_r')
          assert.equal(actor.getObjectByName('grip').parent.parent, hand)
          let body
          actor.traverse((m) => {
            if (m.material?.name === 'Material_0' && m.isSkinnedMesh) body = m
          })
          const { position, skinIndex } = body.geometry.attributes
          const fingers = body.skeleton.bones.map(
            (b) => /hand|index|middle|pinky|ring|thumb/.test(b.name) && b.name.endsWith(left ? '_l' : '_r'),
          )
          const glove = []
          for (let i = 0; i < position.count; i++) if (fingers[skinIndex.getX(i)]) glove.push(i)
          // A fused thumb and belt used to pull the left glove 14 cm away
          // from the grip on the female dwarf mage during a bow shot.
          const cloak = actor.getObjectByName('cloak')
          assert.equal(cloak.parent.parent.parent.name, 'spine_03')
          actor.updateMatrixWorld(true)
          const hem = new T.Box3().setFromObject(cloak, true).min.y / actor.children[0].scale.y
          assert.ok(hem > fit.height * 0.19 && hem < fit.height * 0.24, key + ' hem ' + hem)
          if (!left) {
            // The test loader omits the texture, so attach a dummy atlas to exercise
            // the production panel selection on the real skin indices.
            body.material.map = new T.Texture()
            avatarDyes(body, null, key, undefined, { boots: 0 }, fit)
            const { plateFit } = body.geometry.attributes
            const counts = [0, 0, 0, 0, 0, 0]
            const seams = new Map()
            let split = 0
            for (let i = 0; i < position.count; i++) {
              const slot = plateFit.getW(i)
              if (slot >= 0) counts[slot]++
              const id = position.getX(i) + 65536 * position.getY(i) + 4294967296 * position.getZ(i)
              if (seams.has(id) && seams.get(id) !== slot) split++
              seams.set(id, slot)
            }
            assert.ok(
              counts.every((n) => n > 60),
              key + ' panels ' + counts,
            )
            assert.equal(split, 0, key + ' split seam')
            assert.ok(glove.every((i) => plateFit.getW(i) === -1))
          }
          actor.motion = { weapon, slot: 0, ms: 1000, began: 0 }
          for (const [t, move] of [
            [0, 0],
            [0.58, 0],
            [1.2, 1],
          ]) {
            actor.animate(t, move, 0, 0, 0, move, 0.8, 1, 0, false, move)
            actor.updateMatrixWorld(true)
            const palm = actor.weaponGrip()
            const anchor = actor.pathBones[left ? 'leftPalm' : 'rightPalm']
            assert.ok(hand.localToWorld(anchor.clone()).distanceTo(palm) < 1e-5, key + ' effect anchor')
            const box = new T.Box3()
            const v = new T.Vector3()
            for (const i of glove)
              box.expandByPoint(body.getVertexPosition(i, v).applyMatrix4(body.matrixWorld))
            const error = box.getCenter(v).distanceTo(palm)
            assert.ok(
              box.containsPoint(palm) && error < 0.065,
              key + ' ' + gender + ' ' + weapon + ' palm offset ' + error,
            )
          }
        }
      }
  assert.equal(keys.size, 36)
})

test('Repeated equipment swaps reuse effects and dispose only per-actor materials', async (t) => {
  localAssets(t)
  const kit = {
    armorTier: 4,
    weaponTier: 4,
    armorRune: 'ward',
    weaponRune: 'ember',
    accessories: 'cloak4,helm4,bracers4',
    lit: true,
  }
  await preloadAvatar('hero', kit, 'blade')
  let shared
  for (let i = 0; i < 22; i++) {
    const actor = realisticHero('hero', 0, 'blade', '', kit)
    const geometries = []
    let disposed = 0
    actor.traverse((m) => {
      if (!m.isMesh) return
      geometries.push(m.geometry)
      if (m.isSkinnedMesh) m.material.addEventListener('dispose', () => disposed++)
    })
    if (!shared) shared = geometries
    assert.equal(geometries.length, shared.length)
    assert.ok(geometries.every((g, i) => g === shared[i]))
    actor.disposeAvatar()
    actor.disposeAvatar()
    assert.equal(disposed, 2)
  }
})

test('The walking rig blends continuously into a stroke with the head above water', async (t) => {
  localAssets(t)
  for (let race = 0; race < 4; race++) {
    for (const gender of [0, 1, 2]) {
      const kit = { look: { race, gender }, shieldTier: 1 }
      await preloadAvatar('hero', kit, 'blade')
      const actor = realisticHero('hero', 0, 'blade', '', kit)
      const joints = ['head', 'hand_l', 'hand_r', 'foot_l', 'foot_r'].map(name => actor.getObjectByName(name))
      let previous
      for (let i = 0; i <= 100; i++) {
        const swim = i / 100
        actor.wade = 0.72 * (1 - swim)
        actor.animate(1, 0.6, 0, swim, 1, 0.8, 1)
        const points = joints.map(b => b.getWorldPosition(new T.Vector3()))
        assert(points[0].y > 0.1)
        if (previous) points.forEach((p, j) => assert(p.distanceTo(previous[j]) < 0.09))
        previous = points
      }
      for (const name of ['grip', 'shield']) assert(!actor.getObjectByName(name).visible)
      actor.animate(1, 0.6, 0)
      for (const name of ['grip', 'shield']) assert(actor.getObjectByName(name).visible)
    }
  }
})
