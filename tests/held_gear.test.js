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
