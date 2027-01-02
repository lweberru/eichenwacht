import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from '../client/vendor/three.module.min.js'
import { loadEffects } from '../client/effectModels.js'
import { sorcery, palettes } from '../client/sorcery.js'
import { spells } from '../client/world.js'
import { timing, techniques, contact, arrowRelease, arrowTravel } from '../client/combat.js'
import { zonesOfMagic } from '../client/elements.js'
import { groupSpell } from '../server/combat.js'

const data = await readFile(new URL('../client/art/weapons/effects.glb', import.meta.url))
const shapes = await loadEffects(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength))
const setup = () => {
  const scene = new T.Scene(),
    actor = new T.Group()
  actor.weaponTip = () => new T.Vector3(-0.2, 1.43, 0.54)
  actor.weaponGrip = () => new T.Vector3(0.12, 0.98, 0.17)
  const target = new T.Vector3(1, 0.2, 6)
  const fx = sorcery(scene, null, (id) => (id === 'victim' ? target : null))
  const meshes = (name) => scene.children.filter((m) => m.name === 'FX/' + name && m.visible)
  const count = (name) => meshes(name).reduce((sum, m) => sum + m.count, 0)
  return { scene, actor, fx, target, meshes, count }
}
function check(scene) {
  let seen = false
  for (const m of scene.children) {
    if (!m.visible) continue
    if (m.isInstancedMesh) {
      assert.ok(m.instanceMatrix.array.subarray(0, m.count * 16).every(Number.isFinite), m.name)
      assert.ok(m.instanceColor.array.subarray(0, m.count * 3).every(Number.isFinite), m.name)
      if (m.name.startsWith('FX/') && m.count) seen = true
    }
    if (m.name === 'FX/streams') {
      const geo = m.geometry
      assert.ok(geo.drawRange.count <= geo.index.count)
      for (const field of Object.values(geo.attributes)) assert.ok(field.array.every(Number.isFinite))
    }
  }
  return seen
}
function cleared(scene) {
  assert.ok(scene.children.every((m) => (m.isLight ? !m.intensity : !m.visible)))
}
test('Effektpaket enthält eigenständige farbige 3D-Modelle mit endlichen Attributen', () => {
  for (const id of ['arrow', 'quarrel', 'star', 'leaf', 'thorn', 'crystal', 'aegis', 'stone', 'plume', 'funnel']) {
    const geo = shapes[id]
    assert.ok(geo, id)
    for (const k of ['position', 'normal', 'color']) {
      const a = geo.attributes[k]
      assert.ok(a.count >= 24 && a.array.every(Number.isFinite), id)
    }
    geo.computeBoundingBox()
    const size = geo.boundingBox.getSize(new T.Vector3())
    assert.ok(Math.min(...size.toArray()) > 0, id)
  }
  assert.notDeepEqual(shapes.arrow.attributes.position.array, shapes.quarrel.attributes.position.array)
})
test('Jeder Zauber erzeugt in beiden Qualitätsstufen ein Modell und räumt auch beim Gebietswechsel auf', () => {
  const { scene, fx, actor } = setup()
  for (const low of [false, true])
    for (const key of Object.keys(spells)) {
      assert.ok(palettes[key], key)
      const area = zonesOfMagic[key]
      const fields = area ? [{ key, x: 0, z: 4, a: 0.51, start: 0, until: area.duration * 1000 }] : []
      fx.cast({ fx: key, id: 'mage', to: 'victim', x: 1, z: 6 }, actor, 0)
      let seen = false
      for (const t of [0.12, 0.26, 0.54, 0.79, 1.2]) {
        fx.paint(t, low, fields, t * 1000, actor.position)
        seen = check(scene) || seen
      }
      assert.ok(seen, key)
      fx.clear()
      cleared(scene)
    }
})
test('Alle acht Waffengruppen und 24 Techniken zeigen ihre Modelle auch bei niedriger Bildrate', () => {
  const { scene, actor, fx } = setup()
  const size = scene.children.length
  for (const [weapon, moves] of Object.entries(techniques)) {
    for (let slot = -1; slot < moves.length; slot++) {
      const motion = {
        weapon,
        slot,
        ms: timing(weapon, slot),
        hits: slot >= 0 ? [{ to: 'other', x: 2, z: 5 }] : [],
      }
      const key = weapon === 'magic' ? 'spark' : ['archery', 'crossbow'].includes(weapon) ? 'arrow' : 'swing'
      fx.cast({ fx: key, motion, x: 1, z: 6, value: 2, to: 'victim' }, actor, 0)
      let seen = false
      for (let f = 1; f <= 24; f++) {
        fx.paint(f / 16, true)
        if (f % 3 === 0) seen = check(scene) || seen
      }
      assert.ok(seen, weapon + ' ' + slot)
      fx.paint(4, false)
      cleared(scene)
      assert.equal(scene.children.length, size)
    }
  }
})
test('Salve fliegt mit fünf Pfeilen, ein Armbrustschuss mit genau einem Bolzen bis zum bewegten Ziel', () => {
  const { scene, actor, fx, count, target, meshes } = setup()
  for (const [weapon, slot, model, n] of [
    ['archery', 2, 'arrow', 5],
    ['crossbow', -1, 'quarrel', 1],
  ]) {
    const motion = { weapon, slot, ms: timing(weapon, slot) }
    const release = arrowRelease(motion.ms),
      flight = slot === -1 ? release + arrowTravel : contact(motion)
    fx.cast({ fx: 'arrow', motion, x: 1, z: 6, to: 'victim', flight }, actor, 0)
    fx.paint((release - 2) / 1000, false)
    assert.equal(count(model), 0)
    fx.paint((release + 1) / 1000, false)
    assert.equal(count(model), n)
    assert.ok(Math.abs(meshes(model)[0].instanceMatrix.array[12] + 0.2) < 0.02)
    target.x = 3
    fx.paint((flight - 1) / 1000, false)
    assert.ok(Math.abs(meshes(model)[0].instanceMatrix.array[12] - 3) < 0.03)
    fx.paint((flight + 2) / 1000, false)
    assert.equal(count(model), 0)
    assert.ok(count('star') > 0)
    fx.clear()
    cleared(scene)
  }
})
test('Dauerzauber funktionieren beim späten Beitritt, die Falle wechselt genau einmal zur Explosion', () => {
  const { fx, scene, count } = setup()
  const field = { key: 'trap', x: 1, z: 4, a: 0, start: 0, until: 60000 }
  fx.paint(15, true, [field], 15000)
  assert.ok(count('crystal'))
  assert.equal(count('plume'), 0)
  Object.assign(field, { blast: 15300, until: 15990 })
  fx.paint(15.6, true, [field], 15600)
  assert.equal(count('crystal'), 0)
  assert.ok(count('plume'))
  fx.paint(16, true, [field], 16000)
  cleared(scene)
})
test('Gruppenzauber behalten den eigenen Namen für alle Empfänger', () => {
  const events = []
  const game = { event: (p, key, q) => events.push([key, q.id]), support() {}, note() {}, now: 5000 }
  const group = [{ id: 'one', skills:{}, stats:{ int:25 }, training:{} }, { id: 'two' }]
  groupSpell(game, group[0], 'aegis', group)
  assert.deepEqual(events, [
    ['aegis', 'one'],
    ['aegis', 'two'],
  ])
  assert.ok(group.every((q) => q.aegis === 17000))
})

test('Das Teamportal bleibt am Zauberort bis zum Ablauf, auch ohne sichtbaren Zaubernden', () => {
  const { scene, fx } = setup()
  const anchor = { x: 7, z: -11, facing: 0.3 }
  const lens = scene.children.find((m) => m.geometry?.type === 'PortalLens')
  const paint = (ms, low, point) => fx.paint(ms / 1000, low, [], ms, { x: 1, z: 2 }, [], null, { anchor: point, until: 90000 })
  paint(2200, false, anchor)
  assert.equal(lens.count, 1)
  paint(5000, true)
  assert.equal(lens.count, 0)
  paint(89999, true, anchor)
  assert.equal(lens.count, 1)
  const matrix = new T.Matrix4()
  lens.getMatrixAt(0, matrix)
  assert.equal(matrix.elements[12], anchor.x)
  assert.equal(matrix.elements[14], anchor.z)
  paint(90000, true, anchor)
  assert.equal(lens.count, 0)
})

test('Alle neun Meisterschaftszeichen teilen die Effektgeometrie und verschwinden ohne Nachlauf', () => {
  const scene = new T.Scene(), actor = new T.Group()
  const viewer = { id: 'hero', x:0, z:0, hp:50, type:'player' }
  const fx = sorcery(scene,null,() => actor.position,new Map([[viewer.id,actor]]))
  const size = scene.children.length
  // Sample 100 ms into the pulse. At its exact boundary, modulo can round to the preceding pause.
  const paint = (eyes,low=false) => fx.paint(1.8 - (actor.id * .317) % 1.7, low, [], 5000, viewer, [viewer], eyes)
  const visible = () => scene.children.some(o => o.visible && o.isInstancedMesh && o.count)
  for(const path of ['frost','storm','light','blood','flame','sniper','trapper','guard','assault']){
    viewer.pathGlow = {stage:4,paths:[path]}
    paint()
    assert.ok(visible(),path)
    check(scene)
    assert.equal(scene.children.length,size)
    paint('hero')
    assert.ok(!visible())
  }
  viewer.pathGlow = {stage:2,paths:['frost','light']}
  paint(null,true)
  check(scene)
  viewer.veiled = true
  paint()
  assert.ok(!visible())
})

test('Große Gruppe begrenzt Zeichen auf die nächste Umgebung inklusive der eigenen Figur', async () => {
  const {pathEffects} = await import('../client/pathEffects.js')
  const actors = new Map(), seen = new Set()
  const crowd = Array.from({length:20},(_,i) => {
    const actor = new T.Group()
    actor.position.x = i
    actors.set(i,actor)
    return {id:i,type:'player',hp:100,x:i/2,z:0,pathGlow:{stage:1,paths:['guard']}}
  }).reverse()
  const render = pathEffects({plate: p => seen.add(Math.round(p.x))},actors)
  const me = {...crowd[0],x:0}
  for (const [low,limit] of [[true,5],[false,12]]) {
    seen.clear()
    render(crowd,me,null,2,low)
    assert.deepEqual([...seen],[19,...Array.from({length:limit-1},(_,i)=>i)])
  }
})

test('Feuer folgt beiden Handflächen vor dem Rendern und staffelt Glut, Flammen und Funken', async () => {
  const { pathGlow } = await import('../server/masteries.js')
  const scene = new T.Scene(), actor = new T.Group(), mount = new T.Group()
  mount.add(actor)
  const left = new T.Bone(), right = new T.Bone()
  actor.add(left, right)
  actor.pathBones = {
    left, right, leftPalm: new T.Vector3(.13, -.03, .04), rightPalm: new T.Vector3(-.14, -.04, .02),
  }
  const q = { id: 1, type: 'player', hp: 100, x: 0, z: 0 }
  const fx = sorcery(scene, null, () => actor.position, new Map([[q.id, actor]]))
  const glow = scene.getObjectByName('FX/handGlow'), flames = scene.getObjectByName('FX/handFire')
  const draw = (points, low = false) => {
    q.pathGlow = pathGlow({ mastery: { plan: { flame: points } } })
    fx.paint(1.13, low, [], 1130, q, [q])
  }
  for (const [points, tongues, lights] of [[24,0,0], [25,0,4], [50,8,8], [75,10,12], [100,12,16]]) {
    mount.position.set(1, points / 20, -3)
    actor.rotation.y = points / 40
    right.rotation.x = -points / 80
    left.position.y = points / 100
    draw(points)
    assert.equal(flames.count, tongues)
    assert.equal(glow.count, lights)
    if (!lights) continue
    mount.updateMatrixWorld(true)
    for (const [i, side] of ['left', 'right'].entries()) {
      const m = new T.Matrix4()
      glow.getMatrixAt(i * lights / 2, m)
      const actual = new T.Vector3().setFromMatrixPosition(m)
      const palm = actor.pathBones[side + 'Palm'].clone().applyMatrix4(actor.pathBones[side].matrixWorld)
      palm.y += .012 * q.pathGlow.stage
      assert.ok(actual.distanceTo(palm) < 1e-5, side)
    }
  }
  draw(100, true)
  assert.equal(flames.count, 6)
  assert.equal(glow.count, 4)
  draw(24)
  assert.equal(flames.count + glow.count, 0)
})

test('Beide Sturmzweige enden auch bei bewegten Handknochen exakt in der Handfläche', async () => {
  const { pathEffects } = await import('../client/pathEffects.js')
  const actor = new T.Group(), left = new T.Bone(), right = new T.Bone()
  actor.add(left, right)
  actor.pathBones = {
    left, right, leftPalm: new T.Vector3(.16, 0, .04), rightPalm: new T.Vector3(-.14, 0, .05),
  }
  const q = { id: 7, type: 'player', hp: 100, x: 0, z: 0, pathGlow: { stage: 4, paths: ['storm'] } }
  const arcs = []
  const paint = pathEffects({
    ribbon: (color, width, power, sample) => arcs.push([sample(0).clone(), sample(1).clone()]),
    star() {},
  }, new Map([[q.id, actor]]))
  actor.rotation.y = 1.33
  left.rotation.z = .7
  right.position.y = .8
  paint([q], q, null, 1.8 - (actor.id * .317) % 1.7, false)
  assert.equal(arcs.length, 2)
  actor.updateMatrixWorld(true)
  for (const [a, b] of arcs) {
    assert.ok(a.distanceTo(actor.pathBones.leftPalm.clone().applyMatrix4(left.matrixWorld)) < 1e-6)
    assert.ok(b.distanceTo(actor.pathBones.rightPalm.clone().applyMatrix4(right.matrixWorld)) < 1e-6)
  }
})
