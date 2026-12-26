import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { combatModels, gradedWeapon } from '../client/weaponGrades.js'
import { preloadAvatar, realisticHero, weaponTemplate } from '../client/realisticHero.js'
import { qualities } from '../client/gear.js'

test('Graded weapons share one base mesh and at most one increasingly ornate fitting', async (t) => {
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
    let previous = source,
      ornamentCount = 0
    for (const tier of qualities.keys()) {
      const model = gradedWeapon(template, mode, tier)
      const part = model.children[0]
      assert.equal(model.children.length, tier ? 2 : 1)
      assert.notEqual(part, source)
      assert.equal(part.geometry.index, source.geometry.index)
      assert.equal(part.geometry.attributes.uv, source.geometry.attributes.uv)
      assert.equal(part.geometry.attributes.position.count, positions.count)
      if (!tier) {
        assert.equal(part.geometry, source.geometry)
        continue
      }
      const second = gradedWeapon(template, key, tier)
      const decoration = model.getObjectByName('weaponOrnaments')
      const detail = decoration.geometry
      const { position, normal, color } = detail.attributes
      assert.equal(position.count, normal.count)
      assert.equal(position.count, color.count)
      assert.ok(position.count > ornamentCount, key + ' ' + tier)
      assert.ok(position.count <= 3 * 720, key + ' budget')
      ornamentCount = position.count
      assert.ok(position.array.every(Number.isFinite))
      assert.equal(decoration.material.vertexColors, true)
      assert.equal(second.children[1].geometry, detail)
      assert.equal(second.children[1].material, decoration.material)
      assert.equal(detail.groups.length, 0)
      const copy = second.children[0]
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
  for (const [mode, key] of Object.entries(combatModels)) {
    if (mode === 'shield') continue
    const worn = { ...kit, weapon: mode, weaponRune: 'glyph_frost_4' }
    await preloadAvatar('hero', worn)
    const wearer = realisticHero('hero', 0, mode, '', worn)
    const fx = wearer.runeEffect
    assert.equal(fx.mesh.parent, wearer.getObjectByName(key))
    assert.ok(fx.mesh.parent.getObjectByName('weaponRune'))
    fx.show(0.5)
    wearer.animate(1, 0, 0)
    assert.ok(fx.mesh.visible)
    const clean = gradedWeapon(await weaponTemplate(mode), mode, 4)
    assert.equal(clean.getObjectByName('runeEffect'), undefined)
  }
  for (const [mode, grade, name, rune] of [
    ['blade', 4, 'sword-knight', 'weaponRune'],
    ['shield', 3, 'shield', 'shieldRune'],
  ]) {
    const preview = gradedWeapon(await weaponTemplate(mode), mode, grade)
    const mounted = actor.getObjectByName(name)
    assert.equal(mounted.children[0].geometry, preview.children[0].geometry)
    assert.equal(mounted.children[0].material, preview.children[0].material)
    assert.equal(mounted.getObjectByName('weaponOrnaments').geometry, preview.children[1].geometry)
    for (const [d, visible] of [
      [17, true],
      [19, false],
      [17, false],
      [14, true],
    ]) {
      actor.gearDetail(d)
      assert.equal(mounted.getObjectByName('weaponOrnaments').visible, visible)
      assert.ok(mounted.children[0].visible)
    }
    assert.ok(mounted.getObjectByName(rune))
    assert.equal(preview.getObjectByName(rune), undefined)
  }
})
