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
  const drow = uniforms('drow-house')
  assert.ok(drow.ewGlass.value.z > drow.ewGlass.value.x)
  assert.ok(inn.ewGlass.value.x > inn.ewGlass.value.z)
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
  for (const key of ['streetlamp', 'well', 'stall', 'orc-lodge', 'oak-bridge'])
    assert.deepEqual(uniforms(key), {})
})

// Decode just the normalized position and index buffers, avoiding WebGL
// and image loading in Node. Survey data is local to the quantized mesh.
function building(key, applyTransform = false) {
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
  const model = new T.Mesh(shape, new T.MeshBasicMaterial())
  if (applyTransform) {
    const node = gltf.nodes.find((n) => n.mesh === 0)
    model.position.fromArray(node.translation)
    model.scale.fromArray(node.scale)
    model.updateMatrixWorld(true)
  }
  return model
}

test('Oak decks follow all river and stream crossings at the height of player feet', async () => {
  const { fitBridge } = await import('../client/bridgeViews.js')
  const { BRIDGES, river, streamBridges } = await import('../client/land.js')
  const {deckHeight}=await import('../client/bridgeProfile.js')
  const template = building('oak-bridge', true)
  const rivers = BRIDGES.map((z) => ({ x: river(z), z, s: 1, c: 0, halfLen: 5.4 }))
  const down = new T.Vector3(0, -1, 0)
  for (const crossing of [...rivers, ...streamBridges]) {
    const { x, z, s, c, halfLen } = crossing
    const classic = new T.Group()
    classic.position.set(x, 0, z)
    const deck = fitBridge(new T.Group().add(template.clone()), classic, crossing.a == null ? null : crossing)
    deck.updateMatrixWorld(true)
    for (const t of [-0.8, -0.5, 0, 0.5, 0.8]) {
      const start = new T.Vector3(x + s * halfLen * t, 3, z + c * halfLen * t)
      const [hit] = new T.Raycaster(start, down).intersectObject(deck)
      assert.ok(hit && Math.abs(hit.point.y-deckHeight(start)) < .045 && hit.point.y>.35, 'walkable deck at ' + [x, z, t])
    }
  }
})

test('Windmill sails meet the GLB axle and clear the tower and ground throughout a full turn', async () => {
  const { windmillRotor } = await import('../client/models.js')
  const a = windmillRotor(), b = windmillRotor()
  a.rotation.z = 1.24
  assert.equal(Math.abs(b.rotation.z), 0)
  assert.equal(a.geometry, b.geometry)
  const mill = building('windmill', true)
  const ray = new T.Raycaster(a.position, new T.Vector3(0, 0, -1))
  const axle = ray.intersectObject(mill)[0]
  assert.ok(axle && axle.distance < 0.3)
  const box = new T.Box3().setFromObject(mill)
  const pos = a.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const radius = Math.hypot(pos.getX(i), pos.getY(i))
    assert.ok(a.position.y > radius)
    if (radius > 0.32) assert.ok(a.position.z + pos.getZ(i) > box.max.z)
  }
})

test('Windows, hearths and runes meet the calibrated GLB surfaces on all four elevations', () => {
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
        } else if (style === 'rune') {
          assert.ok(data[i] > 170, name)
          assert.equal(data[i + 2], 0, name)
          const corner = i + 4 * (Math.floor(w / 3) + width * Math.floor(h / 3))
          assert.equal(data[corner], 0, name)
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

test('Erdgeschosse wachsen ohne Änderung von Grundriss und Fensterkoordinaten', async () => {
  const { raiseGroundFloor } = await import('../client/facades.js')
  for (const key of ['house-small', 'house-tall', 'tavern', 'bakery', 'smithy', 'post', 'woodshop',
    'tailor', 'herbalist', 'palace', 'barn']) {
    const mesh = building(key, true)
    mesh.material = new T.MeshStandardMaterial()
    const before = new T.Box3().setFromObject(mesh, true)
    const original = mesh.geometry.attributes.position
    raiseGroundFloor(mesh, key)
    const after = new T.Box3().setFromObject(mesh, true)
    assert.ok(after.max.y > before.max.y, key)
    assert.ok(Math.abs(after.min.y) < 0.02)
    assert.equal(mesh.geometry.attributes.facade, original)
    for (const axis of ['x', 'z']) {
      assert.ok(Math.abs(before.min[axis] - after.min[axis]) < 0.00001)
      assert.ok(Math.abs(before.max[axis] - after.max[axis]) < 0.00001)
    }
    assert.equal(mesh.material.defines.EW_FACADE, 1)
  }
})

test('Zugbrücke · beide Hälften heben sich aus der Mitte und geben das Fahrwasser frei',async()=>{
  const {liftAt,liftDeck,fitBridge}=await import('../client/bridgeViews.js')
  const {bridgeModel,streamBridgeModel}=await import('../client/models.js')
  const {streamBridges}=await import('../client/land.js')
  const oak=building('oak-bridge',true)
  for(const stream of [null,streamBridges[0]]){
    const classic=stream?streamBridgeModel(stream):bridgeModel(3)
    const {x,z}=classic.position
    const {s=1,c=0}=stream||{}
    const level=(d,crew=[1])=>liftAt({classic,stream},[{x:x+c*d,z:z-s*d,crew}])
    assert.equal(level(23),0)
    assert.equal(level(0),1)
    assert.equal(level(11,[]),0)
    assert.ok(level(8)>level(14) && level(-14)>level(-20))
    for(const model of [classic,fitBridge(new T.Group().add(oak.clone()),classic,stream)]){
      const deck=liftDeck(model,stream,model===classic)
      const ray=new T.Raycaster(new T.Vector3(x+.2*s,11,z+.2*c),new T.Vector3(0,-1,0))
      for(const open of [false,true,false]){
        deck.lift(open?1:0)
        deck.updateMatrixWorld(true)
        assert.equal(!ray.intersectObject(deck).length,open)
        if(open) for(const half of deck.children)assert.ok(new T.Box3().setFromObject(half).max.y>5)
      }
    }
  }
})
