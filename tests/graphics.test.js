import test from 'node:test'
import assert from 'node:assert/strict'
import { objects } from '../client/world.js'
import { animal, hero, meadow, model } from '../client/models.js'
import { species } from '../client/depths.js'
import { grain } from '../client/surfaces.js'
import * as T from '../client/vendor/three.module.min.js'

function check(root) {
  let count = 0
  root.updateMatrixWorld(true)
  root.traverse((part) => {
    assert.ok(part.matrixWorld.elements.every(Number.isFinite))
    if (!part.geometry) return
    const { position, normal, surface, color, uv } = part.geometry.attributes
    for (const attr of [normal, color, surface ?? uv, position]) {
      assert.equal(attr.count, position.count)
      assert.ok(attr.array.every(Number.isFinite))
    }
    const n = new T.Vector3()
    for (let i = 0; i < normal.count; i++)
      assert.ok(Math.abs(n.fromBufferAttribute(normal, i).length() - 1) < 0.002)
    count += position.count / 3
  })
  return count
}

test('All nine crown shapes share buffers but move and hide independently', () => {
  const trees = new Map()
  for (const o of objects.filter((o) => o.type === 'tree')) {
    const tree = model(o)
    if (trees.has(tree.geometry)) continue
    trees.set(tree.geometry, tree)
    const other = model(o)
    assert.equal(other.leaves.geometry, tree.leaves.geometry)
    assert.notEqual(other.leaves, tree.leaves)
    assert.equal(tree.leaves.parent, tree)
    tree.rotation.set(1.29, 0.3, 0, 'YXZ')
    tree.leaves.visible = false
    assert.ok(other.leaves.visible)
    const triangles = check(tree)
    assert.ok(triangles > 0 && triangles < 3500)
  }
  assert.equal(trees.size, 9)
})

test('Surface detail is shared, with independent channels for grain, timber, stone and water', () => {
  const map = grain()
  assert.equal(grain(), map)
  assert.equal(map.wrapS, T.RepeatWrapping)
  assert.equal(map.wrapT, T.RepeatWrapping)
  assert.ok(map.generateMipmaps)
  const { data, width, height } = map.image
  assert.equal(data.length, width * height * 4)
  const channels = Array.from({ length: 4 }, () => new Set())
  for (let i = 0; i < data.length; i++) channels[i % 4].add(data[i])
  for (const channel of channels) assert.ok(channel.size > 100)
  const inn = model(objects.find((o) => o.type === 'inn'))
  const { surface } = inn.geometry.attributes
  const materials = new Set()
  for (let i = 0; i < surface.count; i++) materials.add(surface.getZ(i))
  assert.deepEqual(materials, new Set([0, 1, 2, 3]))
  assert.ok(check(inn) < 16000)
})

test('Animated shoulders, mantle and bow keep valid transforms in water and on land', () => {
  const archer = hero('hero', 0, 'archery', '', {
    look: { gender: 1, race: 1, skin: 0, cut: 2, hair: 2 },
    outfit: 2,
  })
  for (const water of [0, 0.5, 1]) {
    archer.animate(1, 0.4, 0.7, water, 1.3, 0.52)
    assert.ok(check(archer) < 16000)
  }
  for (const type of Object.keys(species)) check(animal(type))
})

test('Grass and river banks have complete normals in both quality levels', () => {
  const normal = meadow(12, -29),
    lite = meadow(12, -29, true)
  const vertices = check(lite)
  assert.ok(vertices > 0 && vertices < check(normal))
  assert.deepEqual(
    meadow(12, -29, true).geometry.attributes.position.array,
    lite.geometry.attributes.position.array,
  )
})
