import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { stoneId } from '../client/runeLore.js'
import { weaponEffect } from '../client/runeEffects.js'
import { equipment } from '../client/gauntlets.js'
import { hero } from '../client/models.js'
import { equipmentView } from '../client/gear.js'

const stone = (kind = 'storm', tier = 4) => stoneId(kind, tier)

test('Only eligible weapon stones add an effect, common and legacy engravings keep their original plate', () => {
  const grip = new T.Group()
  for (const id of [undefined, 'ember', 'focus', 'unknown', stone('blood'), stone('storm', 0)])
    assert.equal(weaponEffect(grip, 'blade', id), undefined)
  for (const slot of ['shield', 'rod', 'gather', 'wrestle', 'pick'])
    assert.equal(weaponEffect(grip, slot, stone()), undefined)
  assert.equal(grip.children.length, 0)
  for (const grade of [1, 2, 3, 4]) {
    const { mesh, show } = weaponEffect(grip, 'blade', stone('frost', grade))
    assert.equal(mesh.visible, grade === 1)
    show(0.5)
    assert.ok(mesh.visible)
    const features = new Set()
    const info = mesh.geometry.attributes.info
    for (let i = 0; i < info.count; i++) features.add(info.getY(i))
    assert.deepEqual([...features], grade < 3 ? [0] : grade === 3 ? [0, 1] : [0, 1, 2])
    show(1)
    assert.equal(mesh.visible, grade === 1)
  }
})

test('All seven props share bounded buffers, one transparent pass, reduced quality and distance cutoffs', () => {
  for (const mode of ['blade', 'archery', 'crossbow', 'magic', 'axe', 'mace', 'fencing']) {
    for (const [kind, feature] of [
      ['ember', 3],
      ['frost', 2],
      ['storm', 4],
    ]) {
      const host = new T.Group()
      const a = weaponEffect(host, mode, stone(kind))
      const b = weaponEffect(new T.Group(), mode, stone(kind))
      a.show(0.45, 11.9)
      const g = a.mesh.geometry
      assert.equal(host.children.length, 1)
      assert.equal(a.mesh.children.length, 0)
      assert.equal(g, b.mesh.geometry)
      assert.equal(a.mesh.material, b.mesh.material)
      assert.ok(a.mesh.material.forceSinglePass && !a.mesh.material.depthWrite)
      assert.ok(!a.mesh.castShadow && !a.mesh.isLight)
      for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite))
      assert.ok(g.index.count / 3 <= 380)
      assert.ok(g.index.array.every((i) => i < g.attributes.position.count))
      assert.equal(g.attributes.info.getY(g.attributes.info.count - 1), feature)
      a.show(0.45, 12)
      assert.equal(a.mesh.geometry.index.count, 78)
      assert.equal(b.mesh.geometry, g)
      a.show(0.45, 0, true)
      assert.equal(a.mesh.geometry.index.count, 78)
      a.show(0.45, 25)
      assert.ok(!a.mesh.visible)
      a.show(0.45)
      assert.equal(a.mesh.geometry, g)
      b.show(0.16)
      for (const [fx, val] of [
        [a, 0.45],
        [b, 0.16],
        [a, 0.45],
      ]) {
        fx.mesh.onBeforeRender()
        assert.equal(fx.mesh.material.uniforms.phase.value, val)
      }
    }
  }
})

test('The discharge connects the actual bow tips. Pulses repeat every twelve seconds with separate phases', () => {
  const a = weaponEffect(new T.Group(), 'archery', stone())
  const b = weaponEffect(new T.Group(), 'archery', stone())
  const { position, info } = a.mesh.geometry.attributes
  const ends = []
  for (let i = 0; i < position.count; i++)
    if (info.getY(i) === 4 && !info.getZ(i) && [0, 1].includes(info.getX(i))) ends.push(position.getY(i))
  assert.deepEqual(
    ends.map((y) => Math.round(y * 100)),
    [-61, -61, 61, 61],
  )
  let seen = 0,
    different = false
  for (let t = 0; t < 120; t++) {
    a.update(t / 10)
    b.update(t / 10)
    if (a.mesh.visible) seen++
    if (a.mesh.visible !== b.mesh.visible) different = true
    const before = a.mesh.visible
    a.update(t / 10 + 12)
    assert.equal(a.mesh.visible, before)
  }
  assert.ok(different && seen >= 25 && seen <= 27)
})

test('Admin trial override travels to avatar and first-person kit, removal leaves shared geometry intact', () => {
  const view = equipmentView({ weapon: 'archery', bag: {}, equipment: {}, runeTrial: { 0: stone() } })
  assert.equal(view.weaponRune, stone())
  const actor = hero('hero', 0, 'archery', '', view)
  assert.equal(actor.runeEffect.mesh, actor.getObjectByName('runeEffect'))
  const kit = equipment()
  const look = { ...view, weapon: 'archery', skin: 1, cloth: 1, edge: 1, rim: 1 }
  kit.change(look)
  const { mesh } = kit.root.runeEffect
  assert.equal(mesh.parent, kit.weapon)
  mesh.geometry.addEventListener('dispose', () => assert.fail('shared buffer released'))
  kit.change({ ...look, weaponRune: undefined })
  assert.equal(kit.root.runeEffect, undefined)
  assert.equal(mesh.parent, null)
})
