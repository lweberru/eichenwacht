import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { treasure } from '../client/inventoryProps.js'
import { gear } from '../client/gear.js'
import { names } from '../client/world.js'
import { martialItems } from '../client/martial.js'

test('All consumables, ingredients and manuals have standalone, disposable inspection models', () => {
  const ids = Object.keys({ ...names, ...martialItems }).filter((id) => !gear[id] && !id.startsWith('glyph_'))
  assert.equal(ids.length, 83)
  for (const id of ids) {
    const model = treasure(id)
    assert.ok(model?.isObject3D, id)
    assert.ok(model.children.length <= 3, id)
    const size = new T.Box3().setFromObject(model, true).getSize(new T.Vector3())
    assert.ok(Math.min(...size.toArray()) > 0 && size.length() < 3, id)
    let triangles = 0
    model.traverse((part) => {
      if (!part.isMesh) return
      triangles += (part.geometry.index?.count ?? part.geometry.attributes.position.count) / 3
      assert.equal(part.material.map, null)
    })
    assert.ok(triangles > 0 && triangles < 12000, id)
    const second = treasure(id)
    assert.notEqual(model.children[0].material, second.children[0].material, id)
    assert.notEqual(model.children[0].geometry, second.children[0].geometry, id)
  }
  for (const id of ['sword', 'glyph_test', 'unknown', 'manualN99']) assert.equal(treasure(id), undefined)
})
