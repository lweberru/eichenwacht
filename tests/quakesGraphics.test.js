import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../client/vendor/three.module.min.js'
import { ground } from '../client/relief.js'
import { warnings } from '../client/hazards.js'
import { quakeCue } from '../client/quake.js'

const quake = Object.freeze({ x: 122.25, z: -310.7, r: 30, until: 3200, delay: 2200 })
function state() {
  return { boss: { x: 134, z: -310, quake }, me: { x: quake.x + 30, z: quake.z }, now: 1450 }
}

test('Weltenbeben · Warnung gilt relativ zum angekündigten Mittelpunkt, bis zum Rand und bis zum Einschlag', () => {
  const view = state()
  const cue = quakeCue(view, 'de')
  assert.equal(cue.text, 'Weltenbeben · 1,8 s · Schutz & Heilung')
  assert.equal(cue.outside, false)
  assert.equal(cue.remaining, '80%')
  assert.equal(quakeCue(view, 'en').text, 'Worldquake · 1.8 s · Shield & heal')
  view.me.x += 0.01
  assert.ok(quakeCue(view, 'de').outside)
  assert.match(quakeCue(view, 'en').text, /Out of range/)
  view.now = quake.until - 1
  assert.match(quakeCue(view, 'de').text, /0,1 s/)
  view.now++
  assert.equal(quakeCue(view, 'en'), undefined)
  assert.equal(quakeCue({ ...state(), boss: {} }, 'de'), undefined)
  assert.equal(quakeCue({ ...state(), boss: null }, 'en'), undefined)
})

test('Weltenbeben · ein Geländenetz je Szene, ohne Neubau pro Bild und ohne Spuren nach Abbruch', () => {
  const scene = new T.Scene()
  const draw = warnings(scene)
  const view = state()
  draw({ ...view, boss: {} })
  assert.equal(scene.children.length, 0)
  draw(view, 1000)
  assert.equal(scene.children.length, 1)
  const [wave] = scene.children
  assert.ok(wave.visible && wave.material.transparent && !wave.material.depthWrite)
  const { position, distanceToBoss } = wave.geometry.attributes
  const { progress, radius } = wave.material.uniforms
  assert.equal(progress.value, 0)
  assert.equal(radius.value, quake.r)
  for (let n = 0; n < position.count; n += 37) {
    const x = position.getX(n), z = position.getZ(n)
    assert.ok(Math.abs(position.getY(n) - ground(x,z) - 0.035) < 0.0001)
    assert.ok(Math.abs(distanceToBoss.getX(n) - Math.hypot(x - quake.x, z - quake.z)) < 0.0001)
  }
  const version = position.version
  view.boss.x += 3
  view.warnings = [{ x: 120, z: -310, r: 2, until: 2800, delay: 1800 }]
  draw(view, 2100)
  assert.equal(progress.value, 0.5)
  assert.equal(position.version, version)
  assert.ok(scene.children[1].visible && scene.children[1].renderOrder > wave.renderOrder)
  draw(view, quake.until)
  assert.equal(wave.visible, false)
  view.boss.quake = { ...quake, x: quake.x + 10, until: 7000 }
  draw(view, 6000)
  assert.ok(wave.visible)
  assert.equal(wave.geometry.attributes.position, position)
  assert.ok(position.version > version)
  draw({ ...view, boss: undefined, warnings: [] }, 6500)
  assert.ok(scene.children.every(o => !o.visible))
})
