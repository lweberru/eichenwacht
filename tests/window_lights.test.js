import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { darkness } from '../client/exploration.js'
import { openings, lightWindows, updateWindowLights } from '../client/windowLights.js'

function uniforms(key) {
  const material = new T.MeshStandardMaterial()
  const shader = { ...T.ShaderLib.standard, uniforms: {} }
  lightWindows(material, key)
  material.onBeforeCompile(shader)
  return shader.uniforms
}

test('Window emission follows dawn and dusk, leaving daylight, indoor scenes and unlit props alone', () => {
  const inn = uniforms('tavern')
  const shop = uniforms('bakery')
  assert.equal(inn.ewTwilight, shop.ewTwilight)
  assert.equal(inn.ewTime, shop.ewTime)
  assert.notEqual(inn.ewWindows.value, shop.ewWindows.value)
  const night = (hour) => {
    updateWindowLights(darkness(hour * 60000), hour * 60)
    return inn.ewTwilight.value
  }
  assert.equal(night(12), 0)
  assert.equal(night(21), 0)
  const dusk = night(21.3)
  assert.ok(dusk > 0 && dusk < 1)
  assert.equal(dusk, night(2.7))
  assert.equal(night(23), 1)
  assert.equal(inn.ewTime.value, 23 * 60)
  updateWindowLights(0, 0)
  assert.equal(shop.ewTwilight.value, 0)
  for (const key of ['streetlamp', 'well', 'stall', 'orc-lodge']) assert.deepEqual(uniforms(key), {})
})

// Decode just the normalized position and index buffers, avoiding WebGL
// and image loading in Node. Survey data is local to the quantized mesh.
function building(key) {
  const bytes = readFileSync(new URL('../client/art/buildings/' + key + '.glb', import.meta.url))
  const len = bytes.readUInt32LE(12)
  const gltf = JSON.parse(bytes.subarray(20, 20 + len))
  const mesh = gltf.meshes[0].primitives[0]
  const shape = new T.BufferGeometry()
  const pos = gltf.accessors[mesh.attributes.POSITION]
  const index = gltf.accessors[mesh.indices]
  const vertices = gltf.bufferViews[pos.bufferView]
  const faces = gltf.bufferViews[index.bufferView]
  assert.equal(pos.componentType, 5122)
  assert.equal(pos.normalized, true)
  assert.equal(index.componentType, 5123)
  const base = bytes.byteOffset + 28 + len
  const stride = vertices.byteStride / 2
  const xyz = new Int16Array(bytes.buffer, base + vertices.byteOffset, pos.count * stride)
  const ids = new Uint16Array(bytes.buffer, base + faces.byteOffset + (index.byteOffset || 0), index.count)
  shape.setAttribute('position', new T.InterleavedBufferAttribute(
    new T.InterleavedBuffer(xyz, stride), 3, (pos.byteOffset || 0) / 2, true,
  ))
  shape.setIndex(new T.BufferAttribute(ids, 1))
  return new T.Mesh(shape, new T.MeshBasicMaterial())
}

test('Every window and hearth meets its own GLB façade at the calibrated depth on all four elevations', () => {
  const ray = new T.Raycaster()
  const fire = []
  for (const [key, walls] of Object.entries(openings)) {
    const model = building(key)
    const { data, width } = uniforms(key).ewWindows.value.image
    const side = width / 2
    assert.equal(walls.length, 4)
    assert.ok(walls.flat().length > 0)
    for (const [angle, lights] of walls.entries()) {
      model.rotation.y = -angle * Math.PI / 2
      model.updateMatrixWorld(true)
      for (const [x, y, depth, w, h, style] of lights) {
        const name = key + ' ' + angle + ' ' + x + ',' + y
        ray.set(new T.Vector3((2 * x) / side - 1, 1 - (2 * y) / side, 6), new T.Vector3(0, 0, -1))
        const hit = ray.intersectObject(model)[0]
        assert.ok(hit, name)
        assert.ok(Math.abs((hit.point.z * side) / 2 - depth) < 10, name)
        const i = 4 * (x + (angle % 2) * side + (y + Math.floor(angle / 2) * side) * width)
        assert.equal(data[i + 3], depth, name)
        assert.ok(data[i + 1] > 0, name)
        if (style === 'forge' || style === 'oven') {
          assert.equal(data[i], 0, name)
          assert.ok(data[i + 2] > 0, name)
          fire.push(key)
        } else {
          assert.equal(data[i + 2], 0, name)
          const corner = i + 4 * (Math.floor(w / 4) + width * Math.floor(h / 4))
          assert.ok(data[corner] > 0, name)
        }
      }
    }
  }
  assert.deepEqual(fire.sort(), ['bakery', 'smithy'])
})
