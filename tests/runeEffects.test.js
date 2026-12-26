import { drawInscription } from '../client/avatarRegalia.js'
import { inspectionEffect } from '../client/runeMount.js'
import { regaliaItem } from '../client/regaliaItem.js'
import { fitting } from '../client/itemViewer.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { runeKinds, runeItems, runeScript, stoneId } from '../client/runeLore.js'
import { socketEffect, weaponEffect, combineEffects } from '../client/runeEffects.js'
import { equipment } from '../client/gauntlets.js'
import { hero } from '../client/models.js'
import { equipmentView, gear } from '../client/gear.js'

const stone = (kind = 'storm', tier = 4) => stoneId(kind, tier)

test('Only eligible weapon stones add an effect, common and legacy engravings keep their original plate', () => {
  const grip = new T.Group()
  for (const id of [undefined, 'ember', 'focus', 'unknown', stone('iron'), stone('storm', 0)])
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
      ['blood', 6],
      ['split', 7],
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

test('All regular stones have drawable inscriptions, finite and distinct legendary meshes and correct grades', () => {
  const motifs = new Set(),
    marks = new Set()
  for (const { kind, slot } of Object.values(runeKinds)) {
    const id = stone(kind)
    const points = []
    const ctx = {
      beginPath() {},
      stroke() {},
      moveTo(x, y) {
        points.push(x, y)
      },
      lineTo(x, y) {
        points.push(x, y)
      },
    }
    drawInscription(ctx, runeScript(runeItems[id]))
    assert.ok(points.length >= 12 && points.every(Number.isFinite))
    marks.add(points.join())
    const host = new T.Group()
    assert.equal(socketEffect(host, id, (slot + 1) % 5), undefined)
    assert.equal(socketEffect(host, stone(kind, 0), slot), undefined)
    for (const grade of [1, 2, 3, 4]) {
      const fx = socketEffect(host, stone(kind, grade), slot)
      fx.show(0.5)
      const g = fx.mesh.geometry
      for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite))
      assert.ok(g.index.count / 3 <= 380)
      assert.ok(g.index.array.every((i) => i < g.attributes.position.count))
      if (grade === 4) {
        if (slot) motifs.add(g.attributes.position.array.join())
        assert.equal(socketEffect(new T.Group(), id, slot).mesh.geometry, g)
      } else assert.equal(g.index.count / 3, grade === 3 ? 90 : 26)
      fx.show(0.5, 12)
      assert.equal(fx.mesh.geometry.index.count, 78)
      fx.show(0.5, 25)
      assert.equal(fx.mesh.visible, false)
    }
  }
  assert.equal(marks.size, 25)
  assert.equal(motifs.size, 20)
})

const kinds = ['blood', 'iron', 'precision', 'wind', 'healing']
const mounts = ['sword', 'armor', 'bracers', 'boots', 'amulet']
const effects = (root) => root.getObjectsByProperty('name', 'runeEffect')
test('Socketed stacks, try-on and admin previews propagate each stone and clear removed items', () => {
  const p = { bag: {}, equipment: {}, weapon: 'blade', skills: {} }
  for (const [i, name] of mounts.entries()) {
    const id = name + '~' + stone(kinds[i], 1)
    p.equipment[gear[id].place] = id
    p.bag[id] = 1
  }
  const view = equipmentView(p)
  for (const [i, name] of mounts.entries()) {
    const key = (i ? name : 'weapon') + 'Rune'
    assert.equal(view[key], stone(kinds[i], 1))
    assert.equal(fitting(p, gear[name])[key], undefined)
    assert.equal(fitting(p, gear[name + '4~' + stone(kinds[i])])[key], stone(kinds[i]))
  }
  const actor = hero('armor', 0, 'blade', '', view)
  const meshes = effects(actor)
  assert.equal(meshes.length, 7)
  const visible = () => meshes.filter((m) => m.visible).length
  for (const [distance, low, count] of [
    [0, false, 7],
    [0, true, 5],
    [12, false, 5],
    [25, false, 0],
  ]) {
    actor.runeEffect.update(1, distance, low)
    assert.equal(visible(), count)
  }
  p.bag = {}
  assert.equal(effects(hero('hero', 0, 'blade', '', equipmentView(p))).length, 0)
  p.runeTrial = kinds.map((k) => stone(k))
  const kit = equipment()
  const look = { weapon: 'blade', skin: 1, cloth: 1, edge: 1, rim: 1 }
  kit.change({ ...look, ...equipmentView(p) })
  const hands = effects(kit.root)
  assert.equal(hands.length, 3)
  for (const m of hands) m.geometry.addEventListener('dispose', () => assert.fail('shared buffer released'))
  kit.change(look)
  assert.ok(hands.every((m) => !m.parent))
  assert.equal(effects(kit.root).length, 0)
})

test('Common and legendary inspection inlays are removable from paired and single gear', async () => {
  for (const slot of [1, 2, 3, 4]) {
    const model = await regaliaItem(gear[mounts[slot] + '4'])
    const before = model.children.slice()
    for (const tier of [0, 4, 0]) {
      const fx = inspectionEffect(model, stone(kinds[slot], tier))
      assert.equal(effects(model).length, tier ? [0, 1, 2, 2, 1][slot] : 0)
      model.updateMatrixWorld()
      for (const child of model.children) assert.ok(child.matrixWorld.elements.every(Number.isFinite))
      fx.detach()
      assert.deepEqual(model.children, before)
    }
  }
})

test('32 fully socketed actors stagger their five pulses and drop secondary and distant effects', () => {
  const actors = Array.from({ length: 32 }, () => {
    const root = new T.Group()
    root.runeEffect = weaponEffect(root, 'blade', stone('blood'))
    const sockets = [1, 2, 2, 3, 3, 4].map((i) => socketEffect(root, stone(kinds[i]), i))
    combineEffects(root, sockets)
    return { root, meshes: effects(root) }
  })
  for (const [d, low, limit] of [
    [0, false, 4],
    [12, false, 2],
    [0, true, 2],
    [25, false, 0],
  ]) {
    for (let i = 0; i < 120; i++) {
      for (const { root, meshes } of actors) {
        root.runeEffect.update(i / 10, d, low)
        const active = meshes.filter((m) => m.visible)
        assert.ok(active.length <= limit)
        if (low || d >= 12) assert.ok(active.every((m) => m.geometry.index.count === 78))
      }
    }
  }
})
