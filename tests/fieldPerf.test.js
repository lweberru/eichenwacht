import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from '../client/vendor/three.module.min.js'
import { loadEffects } from '../client/effectModels.js'
import { sorcery } from '../client/sorcery.js'

const data = await readFile(new URL('../client/art/weapons/effects.glb', import.meta.url))
await loadEffects(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength))

const fields = ['firewall', 'frostfield', 'vortex', 'hail', 'meteors', 'trap'].map((key, i) => ({
  key, start: 0, until: 6000, x: 2 + i, z: 6 - i, a: 0.51,
}))

function setup() {
  const scene = new T.Scene()
  const fx = sorcery(scene, null)
  function paint(list, clock, low = false) {
    fx.paint(clock / 1000, low, list, clock)
    return scene.children.filter((m) => m.renderOrder === -1 && m.visible)
  }
  function particles() {
    return scene.children.filter((m) => m.visible && m.isInstancedMesh).map((m) => [
      m.name, m.count, m.instanceMatrix.array.slice(0, 16 * m.count), m.instanceColor.array.slice(0, 3 * m.count),
    ])
  }
  return { paint, particles }
}

test('Auslaufende Felder lösen keine neuen Geländegitter-Uploads für verbleibende Zauber aus', () => {
  const { paint } = setup()
  const first = paint(fields, 250)
  const cached = first.map((m) => {
    const { position } = m.geometry.attributes
    const { tint, shade } = m.material.uniforms
    return { position, version: position.version, color: tint.value.getHex(), shade: shade.value }
  })
  for (const order of [[1, 2, 3, 4, 5], [5, 0, 4, 2, 1, 3]]) {
    const next = paint(order.map((i) => ({ ...fields[i] })), 500)
    assert.equal(next.length, order.length)
    next.forEach((m, slot) => {
      const old = cached[order[slot]]
      assert.equal(m, first[slot])
      assert.equal(m.geometry.attributes.position, old.position)
      assert.equal(old.position.version, old.version)
      assert.equal(m.material.uniforms.tint.value.getHex(), old.color)
      assert.equal(m.material.uniforms.shade.value, old.shade)
    })
  }
  assert.equal(paint(fields, 6000).length, 0)
})

test('Bodenpunkte bleiben bei Qualitätswechsel, Zeitsprung und ausgelöster Falle korrekt', () => {
  const cached = setup()
  cached.paint(fields, 200, true)
  const changed = fields.map((o) => o.key === 'trap' ? { ...o, blast: 1650 } : { ...o })
  for (const [clock, low, list] of [[810, false, fields], [1750, true, changed], [2020, false, changed]]) {
    const fresh = setup()
    const actual = cached.paint(list, clock, low)
    const expected = fresh.paint(list, clock, low)
    const particles = cached.particles()
    assert.ok(particles.some(([name, count]) => name === 'FX/crystal' && count >= (low ? 21 : 43)))
    assert.deepEqual(particles, fresh.particles())
    actual.forEach((m, i) => {
      assert.deepEqual(m.geometry.attributes.position.array, expected[i].geometry.attributes.position.array)
      assert.equal(m.material.uniforms.shade.value, expected[i].material.uniforms.shade.value)
    })
  }
})
