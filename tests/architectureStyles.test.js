import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue, studies } from '../client/architectureCatalogue.js'
import { architecture } from '../client/architectureStyles.js'
import { settlements, ports } from '../client/provinces.js'
import { Box3 } from '../client/vendor/three.module.min.js'

test('All settlements and additional ports have one stable, translated gallery entry', () => {
  const names = new Set([...settlements, ...ports].map((t) => t.name))
  assert.equal(studies.length, names.size)
  assert.deepEqual(new Set(studies.map((s) => s[1])), names)
  const keys = [...catalogue('de').keys()]
  assert.equal(keys.length, 10)
  for (const lang of ['de', 'en', 'fr', 'es']) {
    const plans = catalogue(lang)
    assert.deepEqual([...plans.keys()], keys)
    for (const [key, plan] of plans) {
      assert.equal(key, 'stil-' + plan.id)
      assert.ok(plan.title.split(' · ')[2])
      assert.ok(plan.visitor.every(Number.isFinite))
    }
  }
  assert.throws(() => architecture('constructor'))
})

test('Each study has a bounded static batch, working motion and glazing, and releases its resources', () => {
  const shapes = new Set()
  for (const [id, , visitor] of studies) {
    const group = architecture(id)
    assert.ok(group.children.length <= 5, id)
    let triangles = 0,
      released = 0
    const materials = new Set()
    for (const mesh of group.children) {
      const g = mesh.geometry
      for (const field of ['position', 'normal', 'surface', 'color']) {
        assert.ok(g.attributes[field].array.every(Number.isFinite), id)
        assert.equal(g.attributes[field].count, g.attributes.position.count)
      }
      assert.ok(g.index.array.every((v) => v < g.attributes.position.count))
      triangles += g.index.count / 3
      materials.add(mesh.material)
      g.addEventListener('dispose', () => released++)
    }
    assert.ok(triangles > 1000 && triangles < 10000, id)
    const bounds = new Box3().setFromObject(group, true)
    assert.ok(bounds.min.y >= -0.05 && bounds.max.y < 13, id)
    assert.ok(visitor[1] + 1.8 < bounds.max.y)
    shapes.add([bounds.max.x, bounds.max.y, bounds.min.z].join(','))
    assert.equal(materials.size, 2)
    for (const mat of materials) mat.addEventListener('dispose', () => released++)
    const matrices = () => {
      group.updateMatrixWorld(true)
      return group.children.map((m) => m.matrix.toArray())
    }
    const day = matrices(),
      glass = group.children.find((m) => m.material.isMeshBasicMaterial).material
    const light = glass.color.clone()
    group.updateStyle(0.73, 1)
    assert.notDeepEqual(day, matrices(), id)
    assert.ok(glass.color.r > light.r)
    group.updateStyle(0, 0)
    assert.deepEqual(matrices(), day, id)
    group.disposeTown()
    assert.equal(released, group.children.length + materials.size, id)
  }
  assert.equal(shapes.size, studies.length)
})
