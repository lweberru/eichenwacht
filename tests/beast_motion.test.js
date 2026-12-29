import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { clone } from '../client/vendor/SkeletonUtils.js'
import { bindBeast } from '../client/beastMotion.js'
import { relatives, dressBeast } from '../client/rareBeasts.js'
import { mounts } from '../client/mounts.js'

const loader = new GLTFLoader().register((parser) => ({
  name: 'geometry-only',
  beforeRoot() {
    for (const material of parser.json.materials) {
      delete material.pbrMetallicRoughness?.baseColorTexture
      delete material.pbrMetallicRoughness?.metallicRoughnessTexture
      delete material.normalTexture
    }
  },
}))
const models = new Map()
const horses = Object.keys(mounts)
const species = [...horses, 'wolf', 'fox', 'boar', 'bear', 'stag', 'hare', 'cow', 'pig']
const paws = ['pawFL', 'pawFR', 'pawBL', 'pawBR']
const at = (root, name) => root.getObjectByName(name).getWorldPosition(new T.Vector3())
const angle = (root, name) => root.getObjectByName(name).rotation.x

async function animal(type, saddle = false) {
  const base = relatives[type] || type
  if (!models.has(type)) {
    const raw = readFileSync(new URL('../client/art/animals/' + base + '.glb', import.meta.url))
    const { scene } = await loader.parseAsync(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), '')
    models.set(type, scene)
  }
  const root = new T.Group(), rig = clone(models.get(type))
  root.add(rig)
  if (base !== type) dressBeast(type,rig)
  return bindBeast(root, rig, base, saddle)
}

test('All articulated animals plant each paw in stance and lift it in recovery', async () => {
  for (const type of species) {
    const model = await animal(type)
    const eyes = model.getObjectByName('eyes')
    assert.equal(eyes.parent.name, 'head', type)
    const sockets = new T.Box3().setFromObject(eyes)
    assert.ok(sockets.min.x < 0 && sockets.max.x > 0, type)
    const rest = paws.map((paw) => at(model, paw).y)
    for (const run of [0, 1]) {
      const lifted = [0, 0, 0, 0], planted = [0, 0, 0, 0]
      for (let frame = 0; frame < 64; frame++) {
        const phase = frame * Math.PI / 32
        const options = mounts[type] ? [run] : [1, 0, false, run]
        model.animate(phase / 8, Math.sin(phase), 0, 0, 0, 1, phase, ...options)
        paws.forEach((name, i) => {
          const y = at(model, name).y - rest[i]
          assert.ok(y > -0.02, type + ' ' + name + ' ground penetration ' + y)
          if (y < 0.015) planted[i]++
          lifted[i] = Math.max(lifted[i], y)
        })
      }
      assert.ok(planted.every((n) => n > 6), type + ' stance frames ' + planted)
      assert.ok(lifted.every((y) => y > 0.012), type + ' lift ' + lifted)
    }
  }
})

test('A galloping hind leg does not pull the tail or the belly into spikes', async () => {
  for (const type of species) {
    const model = await animal(type)
    const skin = model.getObjectByProperty('isSkinnedMesh', true)
    const indices = skin.geometry.index.array
    const vertices = Array.from({ length: skin.geometry.attributes.position.count }, () => new T.Vector3())
    const sample = () => {
      model.updateMatrixWorld(true)
      vertices.forEach((v, i) => skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld))
    }
    sample()
    const rest = vertices.map((v) => v.clone())
    const length = new T.Box3().setFromPoints(rest).getSize(new T.Vector3()).z
    const options = mounts[type] ? [1] : [1, 0, false, 1]
    let stretch = 0
    for (const u of [0, 0.16, 0.33, 0.5, 0.75]) {
      model.animate(u / 2, 0, 0, 0, 0, 1, u * 2 * Math.PI, ...options)
      sample()
      for (let i = 0; i < indices.length; i++) {
        const a = indices[i], b = indices[i % 3 === 2 ? i - 2 : i + 1]
        stretch = Math.max(stretch, vertices[a].distanceTo(vertices[b]) - rest[a].distanceTo(rest[b]))
      }
    }
    assert.ok(stretch < 0.06 * length, type + ' longest edge extension in metres ' + stretch)
  }
})

test('Idle swimming paddles with the muzzle above water, with a reversible dry pose', async () => {
  for (const type of species) {
    const model = await animal(type)
    assert.equal(model.paddles, true)
    model.animate(1, 0, 0)
    const dry = at(model, 'spine')
    const cycle = []
    for (let i = 0; i < 16; i++) {
      model.animate(1, 0, 0, 1, i * Math.PI / 8, 0)
      assert.ok(at(model, 'spine').y < dry.y * 0.48, type)
      assert.ok(at(model, 'jaw').y > 0, type + ' submerged snout')
      cycle.push(angle(model, 'upperFL') - angle(model, 'upperFR'))
    }
    assert.ok(Math.max(...cycle) > 0.9 && Math.min(...cycle) < -0.9, type)
    model.animate(1, 0, 0)
    assert.ok(at(model, 'spine').distanceTo(dry) < 0.00001, type)
  }
})

test('A bite, a shoulder charge, a paw swipe, a hop and grazing have distinct joint cues', async () => {
  const wolf = await animal('wolf')
  wolf.animate(0, 0, 0, 0, 0, 0.6)
  const low = at(wolf, 'spine').y
  wolf.pet = true
  wolf.animate(0, 0, 0, 0, 0, 0.6)
  assert.ok(at(wolf, 'spine').y > low)
  wolf.animate(0, 0, 0.5)
  assert.ok(angle(wolf, 'jaw') > 0.3)
  const boar = await animal('boar')
  const start = at(boar, 'spine')
  const jawHeight = at(boar, 'jaw').y
  boar.animate(0, 0, 1)
  assert.ok(at(boar, 'spine').z > start.z && angle(boar, 'neck') > 0.3)
  assert.ok(at(boar, 'jaw').y < jawHeight - 0.12 && at(boar, 'jaw').y > 0)
  const bear = await animal('bear')
  bear.animate(0, 0, 1)
  assert.ok(at(bear, 'pawFR').z > at(bear, 'pawFL').z + 0.1)
  const hare = await animal('hare')
  hare.animate(0, 1, 0)
  assert.ok(angle(hare, 'earL') < -0.8)
  const fox = await animal('fox')
  fox.animate(0, 0, 0)
  fox.rotation.y = Math.PI / 2
  fox.animate(0.1, 0, 0)
  assert.ok(fox.getObjectByName('tail').rotation.y < -0.3)
  for (const type of ['cow', 'pig', 'stag']) {
    const model = await animal(type)
    const upright = at(model, 'head').y
    model.nibble = 1
    model.animate(0, 0, 0)
    assert.ok(at(model, 'head').y < upright, type)
    if (type !== 'stag') {
      const jaw = at(model, 'jaw')
      assert.ok(jaw.y < 0.32 && jaw.z > at(model, 'pawFL').z + 0.16, type)
    }
  }
})

test('Riding tack follows the horse, hands and feet; coach and wild animals carry no saddle', async () => {
  for (const type of horses) {
    const wild = await animal(type)
    assert.equal(wild.getObjectByName('bridle'), undefined)
    const model = await animal(type, true)
    const y = at(model, 'spine').y
    const lift = model.animate(0, 1, 0, 0, 0, 1, 1.4, 1)
    assert.ok(Math.abs(at(model, 'spine').y - y - (lift - 1.22)) < 0.001)
    assert.ok(model.getObjectByName('saddle') && model.getObjectByName('bridle'))
    model.animate(0.1, 1, 0, 0, 0, 1, 1.4, 1, 0.7, 0.24)
    const tuck = angle(model, 'lowerFL')
    model.animate(0.2, 1, 0, 0, 0, 1, 1.4, 1, 0.7, 0.88)
    assert.ok(tuck > angle(model, 'lowerFL') + 0.8)
    const hand = new T.Vector3(0.31, 2.08, 0.52), foot = new T.Vector3(0.62, 1.03, 0.18)
    const empty = at(model, 'stirrupL')
    model.updateTack(hand, undefined, foot, undefined, 0.6, 0.4)
    assert.ok(at(model, 'stirrupL').distanceTo(empty.lerp(foot, 0.4)) < 0.001)
    model.updateTack(hand, undefined, foot)
    assert.ok(at(model, 'stirrupL').distanceTo(foot) < 0.001)
    const reins = model.getObjectsByProperty('name', 'rein')
    assert.equal(reins.length, 2)
    for (const line of reins) {
      const p = line.geometry.attributes.position
      const end = new T.Vector3().fromBufferAttribute(p, p.count - 1)
        .lerp(new T.Vector3().fromBufferAttribute(p, p.count - 2), 0.5)
      assert.ok(end.distanceTo(hand) < 0.0001)
    }
    let disposed = 0
    reins[0].geometry.addEventListener('dispose', () => disposed++)
    model.disposeTack()
    assert.equal(disposed, 1)
  }
  const coach = await animal('dun', 'coach')
  assert.ok(coach.getObjectByName('harness') && coach.getObjectByName('bridle'))
  assert.equal(coach.getObjectByName('saddle'), undefined)
  assert.equal(coach.getObjectByName('stirrupL'), undefined)
  coach.disposeTack()
})

test('Saddle travel stays smooth through both trot and gallop', async () => {
  for (const type of horses) {
    for (const run of [0, 1]) {
      const model = await animal(type, true)
      model.travel = run ? 1.32 : 1
      const samples = Array.from({ length: 120 }, (_, i) =>
        model.animate(i / 120, 0, 0, 0, 0, 1, Math.PI * 2 * i / 120, run))
      const range = Math.max(...samples) - Math.min(...samples)
      assert.ok(range > 0.015 && range < (run ? 0.10 : 0.06), type)
      assert.ok(samples.every((y, i) => Math.abs(y - samples[(i + 1) % samples.length]) < 0.01))
    }
  }
})
