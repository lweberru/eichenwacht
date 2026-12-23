import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { circuits, streetPose, streetLife } from '../client/streetLife.js'
import { settlements, ports } from '../client/provinces.js'
import { clear, nearby, objects } from '../client/world.js'
import { pavingAt } from '../client/streets.js'
import { altitude } from '../client/relief.js'
import { rigLeg, stride } from '../client/locomotion.js'
import { hero } from '../client/models.js'

test('Katzen und Hunde bleiben in jedem Ort auf begehbarem Pflaster und halten zwischendurch an', () => {
  const pos = new T.Vector3(), tangent = new T.Vector3()
  for (const town of [...settlements, ...ports.slice(1)]) {
    const paths = circuits.filter(r => r.town === town)
    assert.deepEqual(new Set(paths.map(r => r.kind)), new Set(['cat', 'dog']))
    for (const r of paths) {
      const cycle = r.curve.getLength() / r.speed + 0.45 + r.pause
      let stopped = false, moving = false
      for (let i = 0; i <= 600; i++) {
        const pose = streetPose(r, cycle * i / 600, pos, tangent)
        const label = town.name + ' ' + r.kind
        assert.ok(Number.isFinite(pose.yaw))
        assert.ok(pavingAt(pos.x, pos.z, -0.15), label)
        assert.ok(clear(pos, nearby(pos), 0.55), label)
        assert.equal(pos.y, altitude(pos) + 0.041)
        stopped ||= pose.walk === 0
        moving ||= pose.walk === 1
      }
      assert.ok(stopped && moving)
    }
  }
})

test('Straßentiere bleiben rein visuell und kehren beim Ortswechsel ohne Duplikate zurück', () => {
  const scene = new T.Scene(), paint = streetLife(scene)
  const contact = new T.InstancedMesh(new T.BufferGeometry(), new T.MeshBasicMaterial(), 12)
  const placement = new T.Matrix4(), count = objects.length
  const visit = p => {
    contact.count = 0
    paint(p, 1, contact, placement)
    const shown = scene.children.filter(m => m.visible)
    assert.equal(shown.length, contact.count)
    return shown
  }
  const first = visit(settlements[3])
  assert.ok(first.some(m => m.name === 'street-cat') && first.some(m => m.name === 'street-dog'))
  assert.equal(visit(null).length, 0)
  assert.equal(visit({ x: 900, z: 0 }).length, 0)
  assert.deepEqual(visit(settlements[3]), first)
  assert.equal(scene.children.length, first.length)
  assert.equal(objects.length, count)
})

test('Marktgang und Patrouille folgen bei wechselnder Bildrate dem Weg, auch nach Gesprächspausen', () => {
  for (const [type, speed, cycle] of [['npc', 0.6, 0.82], ['farmer', 0.55, 0.82], ['guard', 1.12, 1.16]]) {
    for (const fps of [20, 45, 60]) {
      const m = { pace: 0, walk: 0, run: 0, step: 0, scale: { y: 1 } }
      const frame = d => stride(m, d, 1 / fps, undefined, type)
      for (let i = 0; i < fps; i++) frame(speed / fps)
      assert.ok(m.strolling && m.walk > 0.99)
      assert.ok(Math.abs(m.step - speed * 2 * Math.PI / cycle) < 1e-8)
      const phase = m.step
      for (let i = 0; i < fps; i++) frame(0)
      assert.equal(m.walk, 0)
      assert.equal(m.step, phase)
      frame(4)
      assert.equal(m.step, phase)
      for (let i = 0; i < fps; i++) frame(4.8 / fps)
      assert.ok(!m.strolling && m.walk > 0.99)
    }
  }
})

test('Ein Standfuß gleicht den Weg des Körpers aus, während das andere Bein abhebt', () => {
  const hip = { y: 1.282, z: -0.009 }, knee = { y: 0.694, z: 0.037 }, ankle = { y: 0.099, z: 0.018 }
  const solve = rigLeg(hip, knee, ankle)
  const dz = (a, b, angle) => (b.y - a.y) * Math.sin(angle) + (b.z - a.z) * Math.cos(angle)
  const m = hero('npc', 1, 'wrestle', 'mira')
  const foot = m.children[0].children[1].children[0].children[0]
  const p = new T.Vector3()
  m.strolling = true
  m.travel = 0.82 / (2 * Math.PI)
  for (let i = -15; i <= 15; i++) {
    const phase = i / 10
    const drop = -0.024 - 0.042 * Math.sin(phase) ** 2
    const { thigh, calf, foot: boot } = solve(phase, m.travel, 0, drop, true)
    const position = hip.z + dz(hip, knee, thigh) + dz(knee, ankle, thigh + calf)
    assert.ok(Math.abs(position + phase * m.travel - ankle.z) < 1e-6)
    assert.ok(Math.abs(thigh + calf + boot) < 1e-6)
    m.position.z = m.travel * phase
    m.animate(0, Math.sin(phase), 0, 0, 0, 1, phase)
    foot.getWorldPosition(p)
    assert.ok(Math.abs(p.z) < 0.02)
  }
  m.animate(0, 0, 0, 0, 0, 1, Math.PI)
  foot.getWorldPosition(p)
  assert.ok(p.y > 0.23)
})

test('Auch auf kleinen Parzellen bleiben Türen groß und werden zusammen mit dem Gebäude ausgeblendet', async () => {
  const { fitEntrance, doorHeight } = await import('../client/facades.js')
  const { doorway } = await import('../client/models.js')
  const { resourceInstances } = await import('../client/resourceInstances.js')
  const scene = new T.Scene(), batch = resourceInstances(scene)
  const plots = [0.46, 0.8].map(scale => {
    const group = new T.Group(), model = new T.Group()
    group.add(model)
    group.rotation.y = Math.PI / 2
    group.position.x = 12
    model.scale.setScalar(scale)
    fitEntrance(group, model, 'house-tall', { type: 'district' }, doorway)
    assert.deepEqual(model.scale.toArray(), [scale, 1, scale])
    group.updateMatrixWorld(true)
    const size = new T.Box3().setFromObject(group.door, true).getSize(new T.Vector3())
    assert.ok(size.y > doorHeight && doorHeight > 2.7 && size.z > 1.3)
    batch.addDoor(group)
    assert.equal(group.door.visible, false)
    return group
  })
  const frustum = { intersectsObject: () => true }
  batch.flush(frustum)
  assert.equal(scene.children.length, 1)
  const [doors] = scene.children
  assert.equal(doors.count, 2)
  assert.ok(Math.abs(doors.position.x - (12 + 2.22 * 0.46)) < 0.001)
  for (const group of plots) {
    group.visible = false
    batch.addDoor(group)
  }
  batch.flush(frustum)
  assert.equal(doors.visible, false)
})
