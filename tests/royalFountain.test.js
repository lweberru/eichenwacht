import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { model } from '../client/models.js'
import { objects } from '../client/world.js'
import { park } from '../client/streets.js'

const spring = objects.find(o => o.type === 'fountain')
test('Der Kronenbrunnen bleibt am Auftragsort und die Wasserbögen treffen beide Becken', () => {
  const basin = model(spring)
  assert.deepEqual(basin.position.toArray(), [park.x, 0, park.z])
  assert.equal(basin.children.length, 1)
  const [water] = basin.children
  assert.ok(basin.castShadow && basin.receiveShadow)
  assert.ok(!water.castShadow && water.receiveShadow)
  for (const mesh of [basin, water]) {
    const { position } = mesh.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      assert.ok(Math.hypot(position.getX(i), position.getZ(i)) <= spring.r + 1e-5)
    }
  }

  // Group tube cross-sections by spout and flight time. Their centroids must
  // follow gravity and end at the actual water level inside each rim.
  const { position, flow } = water.geometry.attributes
  const jets = new Map()
  for (let i = 0; i < position.count; i++) {
    if (flow.getW(i) !== 0) continue
    const a = flow.getY(i), t = flow.getX(i)
    if (!jets.has(a)) jets.set(a, new Map())
    const samples = jets.get(a)
    if (!samples.has(t)) samples.set(t, [])
    samples.get(t).push(new T.Vector3().fromBufferAttribute(position, i))
  }
  assert.equal(jets.size, 16)
  const tiers = [0, 0]
  for (const samples of jets.values()) {
    const arc = Array.from(samples, ([t, points]) => ({
      t, p: points.reduce((sum, p) => sum.add(p), new T.Vector3()).divideScalar(points.length),
    }))
    const start = arc[0].p, { t, p } = arc.at(-1)
    const upper = start.y > 2
    tiers[Number(upper)]++
    assert.ok(Math.abs(p.y - (upper ? 1.59 : 0.56)) < 0.001)
    assert.ok(Math.abs(Math.hypot(p.x, p.z) - (upper ? 0.49 : 1.1)) < 0.001)
    const vy = (p.y - start.y) / t + 4.905 * t
    for (const q of arc) {
      assert.ok(Math.abs(q.p.y - start.y - q.t * (vy - 4.905 * q.t)) < 0.0001)
    }
  }
  assert.deepEqual(tiers, [8, 8])
})

test('Fließendes Wasser nutzt einen Zeitwert und behält die Puffer beim Wechsel der Grafikstufe', () => {
  const basin = model(spring)
  const { geometry, material } = basin.children[0]
  const shader = { ...T.ShaderLib.phong, uniforms: {} }
  material.onBeforeCompile(shader)
  const attrs = [...Object.values(geometry.attributes), geometry.index]
  const versions = attrs.map(a => a.version)
  for (const t of [0, 0.3, 5, 121]) {
    for (const low of [true, false]) {
      basin.updateWater(t, low)
      assert.equal(shader.uniforms.seconds.value, t)
      assert.equal(geometry.drawRange.count < geometry.index.count, low)
      if (low) {
        for (let i = 0; i < geometry.drawRange.count; i++)
          assert.ok(geometry.attributes.flow.getW(geometry.index.getX(i)) <= 0)
      }
    }
  }
  assert.deepEqual(attrs.map(a => a.version), versions)
  const returned = model(spring)
  assert.notEqual(returned, basin)
  assert.equal(returned.geometry, basin.geometry)
  assert.equal(returned.children[0].geometry, geometry)
})
