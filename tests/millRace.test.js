import test from 'node:test'
import assert from 'node:assert/strict'
import { objects, safe } from '../client/world.js'
import { swimming, wet } from '../client/land.js'
import { ground } from '../client/relief.js'
import { pavingAt } from '../client/streets.js'
import { buildingKeyFor, realisticProp } from '../client/realisticWorld.js'
import { millRace, atMillRace } from '../client/millRace.js'
import * as T from '../client/vendor/three.module.min.js'

test('Lichtfurt water flows with the paddles, while Westmühle and Goldmühle use wind rotors', () => {
  const mills = objects.filter((o) => o.type === 'mill')
  assert.deepEqual(
    mills.map((o) => [o.title, buildingKeyFor(o)]),
    [
      ['Westmühle', 'windmill'],
      ['Goldmühle', 'windmill'],
    ],
  )
  const o = objects.find((o) => o.kind === 'wood' && o.parcel?.city === 0)
  const house = realisticProp(buildingKeyFor(o), { ...o, x: 0, z: 0 })
  house.position.set(o.x, 0, o.z)
  const wheel = house.getObjectByName('lichtfurt').children[0]
  house.updateTown(0)
  const hub = wheel.getWorldPosition(new T.Vector3())
  const tip = wheel.localToWorld(new T.Vector3(0, -1.765, 0))
  house.updateTown(0.1)
  assert.ok(wheel.localToWorld(new T.Vector3(0, -1.765, 0)).z > tip.z)
  const race = millRace()
  const [, up, down] = race.children
  assert.equal(race.children.length, 3)
  assert.equal(up.material, down.material)
  race.updateTown(5)
  assert.equal(up.material.uniforms.time.value, 5)
  const pos = up.geometry.attributes.position
  let contact = false
  for (let i = 0; i < pos.count; i += 10) {
    if (Math.abs(pos.getZ(i) - hub.z) < 0.13) {
      assert.ok(Math.abs(pos.getX(i) - hub.x) < 0.04)
      assert.ok(pos.getY(i) > tip.y && pos.getY(i) < tip.y + 0.2)
      contact = true
    }
  }
  assert.ok(contact)
  race.disposeTown()
})

test('Two gently descending reaches leave the paved crossing dry and ordinary town rules intact', () => {
  const before = Array.from({ length: 29 }, (_, i) => safe({ x: -19, z: i - 17 }))
  const race = millRace()
  assert.deepEqual(
    Array.from({ length: 29 }, (_, i) => safe({ x: -19, z: i - 17 })),
    before,
  )
  assert.ok(before.includes(true) && before.includes(false))
  let z = -Infinity,
    y = Infinity
  for (const water of race.children.slice(1)) {
    const { position, uv } = water.geometry.attributes
    let time = -1
    for (let i = 0; i < position.count; i += 10) {
      const p = { x: position.getX(i), z: position.getZ(i) }
      assert.ok(p.z > z && uv.getY(i) > time)
      z = p.z
      time = uv.getY(i)
      assert.ok(atMillRace(p.x, z) && !wet(p) && !swimming(p))
      assert.ok(!pavingAt(p.x, z), 'over pavement at ' + z)
      const edge = position.getY(i + 4)
      assert.ok(edge > ground(p.x, z) && edge < y)
      y = edge
    }
  }
  assert.ok(safe({ x: -19, z: -5 }))
  assert.ok(pavingAt(-19, 0))
  assert.equal(atMillRace(-19, 0), false)
  race.disposeTown()
})
