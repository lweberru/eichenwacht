import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { arts } from '../client/martial.js'
import { martialFX } from '../client/martialFX.js'
import { weaponFX } from '../client/weaponFX.js'

function stage() {
  const scene = new T.Scene(), actor = new T.Object3D(), target = new T.Object3D()
  actor.weaponTip = () => actor.position
  target.position.x = 8
  const actors = new Map([['a', actor], ['b', target]])
  const draw = martialFX(scene, actors, new T.Texture(), new T.Camera())
  return { draw, actors, target, meshes: scene.children }
}

function action(id, active = true) {
  const art = arts[id]
  const to = art.target === 'self' || art.target === 'ground' ? 'a' : 'b'
  const windup = art.windup + (art.travel || 0) + (art.hits - 1 || 0) * (art.interval || 0)
  const point = art.target === 'ground' || (active && (art.field || id === 'N24' || id === 'F21'))
  return { from: 'a', to, id, active, at: 0, until: active ? art.duration || 380 : windup,
    ...(point && { x: 2, z: 3 }), armed: active && id === 'F04' }
}

function check(meshes, id) {
  assert.ok(meshes.length <= 3, id)
  for (const mesh of meshes) {
    assert.equal(mesh.count > 0, mesh.visible, id)
    if (!mesh.visible) continue
    assert.ok(mesh.count < mesh.instanceMatrix.count, id)
    for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
      assert.ok(attr.array.subarray(0, mesh.count * attr.itemSize).every(Number.isFinite), id)
    }
  }
}

test('Both books draw finite poses in shared batches, then clear on cancel and expiry', () => {
  const { draw, meshes } = stage()
  assert.equal(Object.keys(arts).length, 50)
  for (const id of Object.keys(arts)) {
    let visible = false
    for (const active of [false, true]) {
      const a = action(id, active)
      if (!a.until) continue
      for (const clock of [0, a.until / 2, a.until - 1]) {
        draw([a], clock)
        check(meshes, id)
        visible ||= meshes.some(o => o.visible)
      }
      draw([a], a.until)
      assert.ok(meshes.every(o => !o.visible), id)
      draw([a], 1)
      draw([], 2)
      assert.ok(meshes.every(o => !o.visible), id)
    }
    assert.ok(visible, id)
  }
  const mixed = ['N06', 'N18', 'N17', 'N24', 'N25', 'F04', 'F17', 'F22', 'F24', 'F25']
  draw(mixed.map(id => action(id, id !== 'N17')), 200)
  check(meshes, 'mixed')
})

test('N06 offsets both contacts, N20 flows toward the owner and only confirms real healing', () => {
  const { draw, meshes: [, lights] } = stage()
  const x = () => lights.instanceMatrix.array[12]
  draw([{ ...action('N06'), step: 1 }], 100)
  assert.ok(x() < 8)
  draw([{ ...action('N06'), step: 2 }], 100)
  assert.ok(x() > 8)
  draw([action('N20')], 50)
  const first = x()
  draw([action('N20')], 300)
  assert.ok(x() < first)
  const withoutHeal = lights.count
  draw([{ ...action('N20'), healed: true }], 300)
  assert.equal(lights.count, withoutHeal + 1)
})

test('F12 warning reaches first person and never restarts on a dummy hit. Hidden actors leave no markers', () => {
  const { draw, actors, target, meshes } = stage()
  target.visible = false
  target.firstPerson = true
  draw([action('F12', false)], 150)
  assert.equal(meshes[0].count, 2)
  draw([action('F12')], 150)
  assert.ok(meshes.every(o => !o.visible))
  actors.clear()
  draw(['F19', 'F05', 'N08', 'N17', 'N25', 'F25'].map(id => action(id)), 150)
  assert.ok(meshes.every(o => !o.visible))
  // A smoke trap can be spotted without revealing its owner. Trigger
  // distance differs from the radius of the actual smoke cloud.
  const trap = { ...action('F17'), from: undefined, to: undefined }
  draw([{ ...trap, armed: true }], 150)
  assert.equal(meshes[0].instanceMatrix.array[0], arts.F04.radius)
  draw([trap], 150)
  assert.equal(meshes[0].instanceMatrix.array[0], arts.F17.radius)
})

test('Only launched arrows and bolts fly, misses never burst, pinning shots end low', () => {
  const shots = [], impacts = []
  const fx = weaponFX(new T.Scene(), {
    arrow: () => shots.push('arrow'), quarrel: () => shots.push('bolt'),
    scatter: at => impacts.push(at.y), ribbon() {}, braid() {}, light() {}, star() {},
  })
  for (const weapon of ['archery', 'crossbow']) {
    const v = { from: new T.Vector3(), to: new T.Vector3(8, 1.03, 0), key: 'arrow', travel: 0.29,
      motion: { weapon, art: 'F10', step: 1 } }
    fx.paint(v, 0.15)
    fx.paint(v, 0.3)
    assert.equal(impacts.length, 0)
    v.target = 'b'
    v.motion.art = 'F08'
    fx.paint(v, 0.3)
    assert.ok(Math.abs(impacts.pop() - 0.1) < 1e-6)
    assert.equal(v.to.y, 1.03)
  }
  assert.deepEqual(shots, ['arrow', 'bolt'])
})
