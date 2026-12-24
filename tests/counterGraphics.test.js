import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { counterColors, maneuver } from '../client/counterFX.js'
import { warnings } from '../client/hazards.js'
import { preloadFoe, foeWeapon } from '../client/foes.js'
import { ground } from '../client/relief.js'

const me = { x: 60, z: 60 }
const zone = (counter, shape = 'circle') => ({
  counter, shape, r: 3, x: 65, z: 62, a: 0.41, length: 10, width: 2.4, arc: 0.8,
  delay: 1450, until: 1450, source: 'boss',
})
const frame = (...warnings) => ({ me, warnings, now: 0, entities: [{ id: 'boss', ...me }] })

test('Neun Gegenmanöver nutzen eine gemeinsame Effektgruppe. Warnflächen verschwinden beim Abbruch.', () => {
  const scene = new T.Scene(), draw = warnings(scene)
  draw(frame(zone(undefined)))
  assert.ok(!scene.children.some(o => o.isInstancedMesh))
  assert.equal(new Set(Object.values(counterColors)).size, 9)
  const all = Object.keys(counterColors).map(id => zone(id,
    ['flame', 'frost'].includes(id) ? 'cone' : ['charge', 'volley'].includes(id) ? 'line' : 'circle'))
  all.push({ ...zone('roots'), linger: true })
  for (const t of [0, 715, 1430]) {
    draw(frame(...all), t)
    const meshes = scene.children.filter(o => o.isInstancedMesh)
    assert.equal(meshes.length, 1)
    const [mesh] = meshes
    assert.ok(mesh.count > 0 && mesh.count < mesh.instanceMatrix.count)
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
  }
  const cone = scene.children.find(o => o.arc)
  const geometry = cone.parts[0].geometry
  const size = scene.children.length
  draw(frame({ ...zone('flame', 'cone'), arc: 1.4 }), 1020)
  assert.equal(cone.parts[0].geometry, geometry)
  assert.ok(Math.abs(geometry.attributes.position.getX(1) + Math.sin(0.7)) < 0.00001)
  draw(frame(), 1040)
  assert.ok(scene.children.every(o => !o.visible))
  assert.equal(size, scene.children.length)
})

test('Sprünge und Untertauchen landen auf der angekündigten Stelle, selbst bei mehreren Warnungen', () => {
  for (const move of ['leap', 'pounce', 'burrow']) {
    const target = Object.freeze(zone(move))
    const windup = { until: target.until, maneuver: move }
    const actor = new T.Group()
    actor.shadow = new T.Group()
    actor.telegraph = new T.Group()
    const draw = (t, id) => {
      actor.position.set(me.x, ground(me.x, me.z), me.z)
      maneuver(actor, id, windup, [{ ...target, x: 70, until: 2000 }, target], t)
    }
    draw(0.7, 'other')
    assert.equal(actor.position.x, me.x)
    draw(0.7, 'boss')
    assert.equal(actor.departureX, me.x)
    assert.ok(actor.position.x > me.x && actor.position.x < target.x)
    const altitude = ground(actor.position.x, actor.position.z)
    assert.equal(actor.position.y > altitude, move !== 'burrow')
    assert.ok(Math.abs(actor.shadow.position.y + actor.position.y - altitude - 0.044) < 1e-5)
    draw(1, 'boss')
    assert.deepEqual(actor.position.toArray(), [target.x, ground(target.x, target.z), target.z])
  }
})

test('Der Torbrecher folgt der angekündigten Bahn bis zu ihrem Ende', () => {
  const lane = zone('charge', 'line')
  const actor = new T.Group()
  actor.shadow = new T.Group()
  actor.telegraph = new T.Group()
  for (const [t, travel] of [[0.35, 0], [0.73, 0.5], [1, 1]]) {
    actor.position.set(lane.x, ground(lane.x, lane.z), lane.z)
    maneuver(actor, 'boss', { maneuver: lane.counter, until: lane.until }, [lane], t)
    assert.ok(Math.abs(actor.position.x - lane.x - lane.length * Math.sin(lane.a) * travel) < 1e-5)
    assert.ok(Math.abs(actor.position.z - lane.z - lane.length * Math.cos(lane.a) * travel) < 1e-5)
    assert.equal(actor.position.y, ground(actor.position.x, actor.position.z))
  }
})

test('Grimmfaust ruft zwei Orks mit je einem Pfeil. Nach der Salve verschwinden beide.', async t => {
  for (const [k, value] of Object.entries({ self: globalThis, window: {},
    createImageBitmap: async () => ({ width: 1, height: 1 }) })) {
    const before = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { value, configurable: true })
    t.after(() => before ? Object.defineProperty(globalThis, k, before) : delete globalThis[k])
  }
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async function (url) {
    const file = readFileSync(new URL('../client/' + url, import.meta.url))
    return this.parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
  })
  const scene = new T.Scene(), draw = warnings(scene)
  const left = zone('volley', 'line')
  const s = frame(left, { ...left, x: left.x - 3 })
  draw(s, 100)
  const archers = () => scene.children.filter(o => o.visible && o.isRealisticFoe)
  await Promise.all([preloadFoe('orc'), foeWeapon('bow-ranger')])
  draw(s, 900)
  assert.equal(archers().length, 2)
  for (const archer of archers()) {
    assert.equal(archer.volley, false)
    assert.ok(archer.getObjectByName('arrow').visible)
    assert.ok(!archer.getObjectByName('volleyArrow').visible)
  }
  draw(s, 1390)
  for (const archer of archers()) assert.ok(!archer.getObjectByName('arrow').visible)
  const shots = scene.children.find(o => o.isInstancedMesh)
  assert.ok(shots.count >= 4)
  assert.ok(shots.instanceMatrix.array.every(Number.isFinite))
  draw(frame(), 1460)
  assert.equal(archers().length, 0)
  assert.ok(!shots.visible)
})
