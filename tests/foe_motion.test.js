import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../client/vendor/three.module.min.js'
import { GLTFLoader } from '../client/vendor/GLTFLoader.js'
import { clone } from '../client/vendor/SkeletonUtils.js'
import { bindFoe, foeWeapons } from '../client/foeMotion.js'

const loader = new GLTFLoader().register(parser => ({
  name: 'geometry-only',
  beforeRoot() {
    for (const mat of parser.json.materials) {
      delete mat.pbrMetallicRoughness?.baseColorTexture
      delete mat.pbrMetallicRoughness?.metallicRoughnessTexture
      delete mat.normalTexture
    }
  },
}))
const assets = new Map()
const at = (actor, name) => actor.getObjectByName(name).getWorldPosition(new T.Vector3())
async function load(path) {
  if (!assets.has(path)) {
    const bytes = readFileSync(new URL('../client/art/' + path + '.glb', import.meta.url))
    const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
    assets.set(path, scene)
  }
  return clone(assets.get(path))
}

async function enemy(type, idle = true) {
  const root = new T.Group()
  const rig = await load('foes/' + type)
  const weapons = {}
  for (const key of foeWeapons[type]) weapons[key] = await load('weapons/' + key)
  root.add(rig)
  bindFoe(root, rig, type, weapons)
  if (idle) root.animate(0)
  return root
}

function strike(actor, u) {
  actor.swing = 1 - u
  actor.animate(u, 0, Math.sin(u * Math.PI))
}

test('Each fighter plants its feet, winds up, strikes forward once and returns to guard', async () => {
  for (const type of Object.keys(foeWeapons)) {
    const actor = await enemy(type)
    for (const name of foeWeapons[type]) assert.ok(actor.getObjectByName(name), name)
    const rest = actor.weaponTip()
    let released = 0, previous
    const leading = [0, 0], planted = [0, 0]
    for (let frame = 0; frame <= 120; frame++) {
      const phase = frame * Math.PI / 60
      actor.animate(phase / 8, Math.sin(phase), 0, 0, 0, 1, phase)
      const stride = at(actor, 'foot_l').z - at(actor, 'foot_r').z
      leading[stride > 0 ? 0 : 1]++
      let supported = false
      for (const [i, side] of ['l', 'r'].entries()) {
        const height = at(actor, 'foot_' + side).y
        assert.ok(height > 0.035 && height < 0.45, type + ' ankle height ' + height)
        if (height < 0.13) {
          planted[i]++
          supported = true
        }
      }
      assert.ok(supported, type + ' ungrounded walking frame ' + frame)
    }
    assert.ok([...leading, ...planted].every(count => count > 15), type)
    for (let frame = 0; frame <= 120; frame++) {
      strike(actor, frame / 120)
      const elbow = at(actor, 'lowerarm_r')
      if (previous) assert.ok(previous.distanceTo(elbow) < 0.16, type + ' elbow discontinuity at ' + frame)
      previous = elbow
      if (actor.foeRelease) {
        released++
        assert.equal(frame, 72)
        assert.ok(actor.weaponTip().z > 1.25, type)
      }
    }
    assert.equal(released, 1, type)
    assert.ok(rest.distanceTo(actor.weaponTip()) < 0.04, type)
  }
})

test('The nock follows the archer’s fingers, the string snaps back, only this bow changes', async () => {
  const scout = await enemy('drowScout')
  const bow = scout.getObjectByName('bow-ranger').getObjectByProperty('isMesh', true)
  const source = assets.get('weapons/bow-ranger').getObjectByProperty('isMesh', true)
  assert.ok(bow.geometry.index.count < source.geometry.index.count)
  const other = await enemy('drowScout')
  const neutral = at(other, 'nock')
  scout.rotation.y = Math.PI / 2
  scout.position.set(1, 0, -4)
  strike(scout, 0.5)
  const nock = at(scout, 'nock')
  const arrow = scout.getObjectByName('arrow')
  assert.ok(arrow.visible)
  assert.ok(nock.distanceTo(at(scout, 'grip_r')) < 0.015)
  assert.ok(at(scout, 'grip_l').x > nock.x + 0.77)
  const halves = scout.getObjectsByProperty('name', 'bowstring')
  assert.equal(halves.length, 2)
  for (const half of halves)
    assert.ok(half.localToWorld(new T.Vector3(0, -0.5, 0)).distanceTo(nock) < 0.001)
  assert.ok(scout.weaponTip().x > nock.x + 1)
  assert.ok(Math.abs(scout.weaponTip().z - nock.z) < 0.001)
  strike(scout, 0.6)
  assert.ok(!arrow.visible)
  assert.ok(at(scout, 'nock').x > nock.x + 0.51)
  assert.ok(neutral.distanceTo(at(other, 'nock')) < 0.001)
})

test('Two weapons attack in succession while the lead foot lunges and returns', async () => {
  const fighter = await enemy('drowBlade')
  const foot = at(fighter, 'foot_r')
  strike(fighter, 0.6)
  assert.ok(at(fighter, 'foot_r').z > foot.z + 0.43)
  assert.ok(fighter.weaponTip().z > at(fighter, 'offhandTip').z + 0.58)
  strike(fighter, 0.75)
  assert.ok(at(fighter, 'offhandTip').z > fighter.weaponTip().z + 0.36)
  strike(fighter, 1)
  assert.ok(at(fighter, 'foot_r').distanceTo(foot) < 0.001)
})

test('A telegraphed fan has three arrows but a cancelled windup never releases them', async () => {
  const scout = await enemy('drowScout')
  const lateral = scout.getObjectsByProperty('name', 'volleyArrow')
  scout.windupKind = 'cleave'
  scout.windup = 0.9
  scout.animate(1)
  assert.equal(lateral.length, 2)
  assert.ok(lateral.every(arrow => arrow.visible))
  scout.windup = 0
  scout.exposed = true
  for (let frame = 1; frame <= 45; frame++) {
    scout.animate(1 + frame / 45)
    assert.equal(scout.foeRelease, false)
  }
  assert.ok(lateral.every(arrow => !arrow.visible))
  scout.exposed = false
  scout.windup = 1
  scout.animate(3)
  scout.windup = 0
  scout.swing = 0.82
  scout.animate(3.1)
  assert.ok(scout.foeRelease && scout.volley)
  assert.ok(lateral.every(arrow => !arrow.visible))
})

test('Telegraphs and short projectile flights release early from the visible bow and staff tips', async () => {
  for (const type of ['orcChief', 'drowScout', 'drowMage', 'cultist']) {
    const actor = await enemy(type)
    actor.position.set(-9, 0.3, 5)
    actor.rotation.y = -1.05
    actor.inBattle = true
    if (type === 'orcChief') {
      actor.windup = 1
      actor.animate(1, 0, 0)
      assert.ok(actor.weaponTip().y > 3.05)
      actor.windup = 0
    } else actor.foeShot = { began: 1 }
    strike(actor, 0.14)
    assert.equal(actor.foeRelease, false)
    strike(actor, 0.15)
    assert.equal(actor.foeRelease, true, type)
    assert.ok(actor.weaponTip().x < -10.1)
    if (type === 'cultist' || type === 'drowMage') {
      const focus = at(actor, type === 'cultist' ? 'ember' : 'amethyst')
      assert.ok(focus.distanceTo(actor.weaponTip()) < 0.0001)
    }
    actor.foeShot = null
    strike(actor, 0.28)
    assert.equal(actor.foeRelease, false)
  }
})

test('A live cone releases at 88 percent and never repeats during the follow-through', async () => {
  const scout = await enemy('drowScout')
  scout.earlyVolley = true
  scout.windupKind = 'cleave'
  for (const u of [0.1, 0.5, 0.87, 0.88, 0.91, 1]) {
    scout.windup = u
    scout.animate(u)
    assert.equal(scout.foeRelease, u === 0.88)
    assert.equal(scout.volley, true)
  }
  scout.windup = 0
  for (let frame = 0; frame <= 45; frame++) {
    scout.swing = 1 - frame / 45
    scout.animate(1 + frame / 45)
    assert.equal(scout.foeRelease, false)
  }
})

test('Sleeves do not drag armour and belt triangles along with a raised weapon', async () => {
  for (const type of Object.keys(foeWeapons)) {
    const root = await enemy(type, false)
    const mesh = root.getObjectsByProperty('isSkinnedMesh', true).find(part => part.material.name === 'Material_0')
    const { attributes, index } = mesh.geometry
    const positions = Array.from({ length: attributes.position.count }, () => new T.Vector3())
    const pose = () => {
      root.updateMatrixWorld(true)
      positions.forEach((v, i) => mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld))
    }
    pose()
    const rest = positions.map(v => v.clone())
    let stretch = 0
    for (const u of [0, 0.28, 0.41, 0.53, 0.6, 0.75]) {
      strike(root, u)
      pose()
      for (let i = 0; i < index.count; i++) {
        const a = index.getX(i), b = index.getX(i % 3 === 2 ? i - 2 : i + 1)
        const difference = positions[a].distanceTo(positions[b]) - rest[a].distanceTo(rest[b])
        stretch = Math.max(stretch, difference)
      }
    }
    assert.ok(stretch < 0.14, type + ' largest edge extension in metres ' + stretch)
  }
})
