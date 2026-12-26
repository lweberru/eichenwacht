import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { combatModels, gradedWeapon } from '../client/weaponGrades.js'
import { preloadAvatar, realisticHero, weaponTemplate } from '../client/realisticHero.js'
import { qualities } from '../client/gear.js'

test('All equipped weapon grades retain the original one-mesh budget and share their resources', async (t) => {
  const loader = new GLTFLoader().register((parser) => ({
    name: 'skip-images',
    beforeRoot() {
      for (const material of parser.json.materials) delete material.pbrMetallicRoughness.baseColorTexture
    },
  }))
  const requests = t.mock.method(GLTFLoader.prototype, 'loadAsync', (url) => {
    const raw = readFileSync(new URL('../client/' + url, import.meta.url))
    return loader.parseAsync(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), '')
  })
  assert.equal(await weaponTemplate('unknown'), undefined)
  for (const [mode, key] of Object.entries(combatModels)) {
    const template = await weaponTemplate(mode)
    assert.equal(await weaponTemplate(key), template)
    const source = template.children[0]
    const positions = source.geometry.attributes.position
    let previous = source
    for (const tier of qualities.keys()) {
      const model = gradedWeapon(template, mode, tier)
      const part = model.children[0]
      assert.equal(model.children.length, 1)
      assert.notEqual(part, source)
      assert.equal(part.geometry.index, source.geometry.index)
      assert.equal(part.geometry.attributes.uv, source.geometry.attributes.uv)
      assert.equal(part.geometry.attributes.position.count, positions.count)
      if (!tier) {
        assert.equal(part.geometry, source.geometry)
        continue
      }
      const copy = gradedWeapon(template, key, tier).children[0]
      assert.notEqual(copy, part)
      assert.equal(copy.geometry, part.geometry)
      assert.equal(copy.material, part.material)
      assert.equal(part.material.vertexColors, true)
      assert.equal(part.geometry.attributes.color.count, positions.count)
      assert.equal(part.position.distanceTo(source.position), 0)
      assert.equal(part.scale.distanceTo(source.scale), 0)
      assert.equal(part.geometry.attributes.color.array.byteLength, positions.count * 3)
      let delta = 0
      for (let i = 0; i < positions.count; i++) {
        const a = part.geometry.attributes.position,
          b = previous.geometry.attributes.position
        const x = positions.getX(i) * part.scale.x + part.position.x
        const y = positions.getY(i) * part.scale.y + part.position.y
        const z = positions.getZ(i) * part.scale.z + part.position.z
        const dist = Math.hypot(a.getX(i) - b.getX(i), a.getY(i) - b.getY(i), a.getZ(i) - b.getZ(i))
        delta = Math.max(delta, dist)
        const center = { archery: 0.084, magic: 0.061, fencing: 0.054 }[mode] || 0
        const grip = Math.abs(y) < 0.04 && Math.abs(x - center) < 0.045
        const string = mode === 'crossbow' && z > 0.045 && y < 0.475 && y > 0.44
        if (grip || string) assert.ok(dist < 1e-6, key)
      }
      assert.ok(delta > 0.004, key)
      previous = part
    }
    assert.equal(source.geometry.attributes.color, undefined)
    assert.equal(source.material.vertexColors, false)
  }
  assert.ok(await weaponTemplate('cloak'))
  assert.equal(requests.mock.callCount(), Object.keys(combatModels).length + 1)

  // Both independent prop previews and a fully mounted actor must use the
  // same resources. Engravings remain unique to the character.
  const previousWindow = globalThis.window
  t.after(() => {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  })
  globalThis.window = {}
  const kit = { weapon: 'blade', weaponTier: 4, weaponRune: 'ember', shieldTier: 3, shieldRune: 'frost' }
  await preloadAvatar('hero', kit)
  const actor = realisticHero('hero', 0, 'blade', '', kit)
  for (const [mode, grade, name, rune] of [
    ['blade', 4, 'sword-knight', 'weaponRune'],
    ['shield', 3, 'shield', 'shieldRune'],
  ]) {
    const preview = gradedWeapon(await weaponTemplate(mode), mode, grade)
    const mounted = actor.getObjectByName(name)
    assert.equal(mounted.children[0].geometry, preview.children[0].geometry)
    assert.equal(mounted.children[0].material, preview.children[0].material)
    assert.ok(mounted.getObjectByName(rune))
    assert.equal(preview.getObjectByName(rune), undefined)
  }
})
