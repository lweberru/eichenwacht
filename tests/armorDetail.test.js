import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from '../client/vendor/three.module.min.js'
import { gear } from '../client/gear.js'
import { regaliaItem } from '../client/regaliaItem.js'
import { regaliaMesh } from '../client/avatarRegalia.js'

test('Inspection grades change the silhouette and reuse bounded, finite detail geometry', async () => {
  for (const slot of [
    'armor',
    'bracers',
    'boots',
    'legs',
    'shoulders',
    'gorget',
    'cloak',
    'ring',
    'amulet',
  ]) {
    const sizes = new Set()
    const variants = Object.values(gear).filter((v) => v.slot === slot)
    for (const v of variants) {
      const first = await regaliaItem(v)
      const second = await regaliaItem(v)
      const geometry = (model) => {
        const parts = []
        model.traverse((part) => {
          if (part.isMesh) parts.push(part.geometry)
        })
        return parts
      }
      if (first.children.length === 2) {
        const [right, left] = first.children.map((mesh) => new Box3().setFromObject(mesh, true))
        assert.ok(left.max.x < right.min.x, v.id)
      }
      const parts = geometry(first)
      const copy = geometry(second)
      assert.ok(parts.length > 0 && parts.length <= 2, v.id)
      let triangles = 0
      for (const [i, g] of parts.entries()) {
        assert.equal(g, copy[i], v.id)
        assert.ok(g.attributes.normal.array.every(Number.isFinite), v.id)
        triangles += (g.index || g.attributes.position).count / 3
      }
      assert.ok(triangles <= 12000, v.id)
      const size = new Box3().setFromObject(first, true).getSize(new Vector3()).toArray()
      assert.ok(
        size.every((x) => Number.isFinite(x) && x > 0),
        v.id,
      )
      // A circular seal can have the same diameter at the cardinal axes
      // as another seal but a different arrangement of points in between.
      first.rotation.z = Math.PI / 7
      const rotated = new Box3().setFromObject(first, true).getSize(new Vector3())
      sizes.add([...size, rotated.x, rotated.y].map((x) => x.toFixed(3)).join(','))
      if (slot === 'ring' || slot === 'amulet') {
        const equipped = regaliaMesh(v)
        assert.equal(equipped.children.length, 0)
        assert.equal(equipped.geometry, parts[0])
      }
    }
    assert.equal(sizes.size, slot === 'ring' ? 13 : 5, slot)
  }
})
