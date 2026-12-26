import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { species } from '../client/depths.js'
import { bosses } from '../client/finds.js'
import { monsterFalls } from '../client/monsterFalls.js'
import { lastWords, fallProfile } from '../client/lastWords.js'
import * as T from '../client/vendor/three.module.min.js'

function setup() {
  const scene = new T.Scene(),
    removed = [],
    actors = new Map(),
    p = { id: 'viewer', x: 0, z: 0 }
  const falls = monsterFalls(scene, null, (m) => {
    removed.push(m)
    m.removeFromParent()
  })
  function start(source, type = 'wolf', elite, lite = false) {
    const m = new T.Group()
    m.elite = elite
    m.shadow = new T.Group()
    m.telegraph = new T.Group()
    const head = new T.Bone()
    head.name = 'head'
    m.add(m.shadow, m.telegraph, head)
    scene.add(m)
    falls.mark({ source, type }, p, 0)
    assert.equal(falls.retire(source, m, p, 0.06, lite), true)
    assert.equal(m.telegraph.visible, false)
    return m
  }
  return {
    scene,
    removed,
    actors,
    p,
    falls,
    start,
    draw: (t, lite = false) => falls.update(p, t, lite, actors),
  }
}

test('Nur ein bestätigter Tod übernimmt das Modell. Fall, Asche und Schatten enden vollständig.', () => {
  const { scene, falls, removed, p, start, draw } = setup()
  assert.equal(falls.retire(0, new T.Group(), p, 0, false), false)
  const m = start(0)
  const profile = fallProfile('wolf')
  draw(profile.impact)
  assert.ok(Math.abs(m.rotation.z) > 1.3)
  assert.ok(m.getObjectByName('head').rotation.x > 0)
  draw((profile.decay + profile.end) / 2)
  assert.ok(m.position.y < 0)
  assert.ok(scene.children.some((o) => o.isPoints && o.visible))
  draw(profile.end + 0.1)
  assert.equal(falls.bodies.size, 0)
  assert.deepEqual(removed, [m])
  assert.ok(!m.shadow.parent && !m.parent)
  assert.ok(!scene.children.some((o) => o.visible))
})
test('Tod, Zähmung, Sichtverlust, Wiederkehr und Instanzwechsel bleiben getrennt', () => {
  const { actors, falls, p, start, draw } = setup()
  falls.mark({ source: 1, type: 'wolf' }, p, 0)
  draw(1)
  assert.ok(!falls.retire(1, new T.Group(), p, 1, false))
  const pet = new T.Group()
  pet.pet = true
  falls.mark({ source: 2, type: 'wolf' }, p, 1)
  assert.ok(!falls.retire(2, pet, p, 1, false))
  start(3)
  actors.set(3, new T.Group())
  draw(0.1)
  assert.equal(falls.bodies.size, 0)
  start(4)
  p.instance = 'elsewhere'
  draw(0.15)
  assert.equal(falls.bodies.size, 0)
})
test('Bei Flächenschaden bleibt der Weltboss sichtbar und alle teilen einen begrenzten Partikelpuffer', () => {
  for (const lite of [true, false]) {
    const { scene, falls, start, draw, removed } = setup()
    start('king', 'treant', 'boss', lite)
    for (let i = 0; i < 30; i++) start(i, 'wolf', null, lite)
    draw(0.76, lite)
    assert.equal(falls.bodies.size, lite ? 5 : 10)
    assert.ok(falls.bodies.has('king'))
    const particles = scene.children.filter((o) => o.isPoints)
    assert.equal(particles.length, 1)
    assert.ok(particles[0].geometry.drawRange.count <= 240)
    draw(8, lite)
    assert.equal(removed.length, 31)
    assert.ok(!scene.children.some((o) => o.visible))
  }
})
test('Alle Arten fallen zeitlich begrenzt, acht Weltbosse haben eigene zweisprachige letzte Worte', () => {
  for (const type of Object.keys(species)) {
    const { impact, decay, end } = fallProfile(type)
    assert.ok(impact > 0 && impact < decay && decay < end && end < 5)
    assert.equal(lastWords(type, null, '1', false), '')
    assert.ok(lastWords(type, 'champion', '1', false))
  }
  for (const en of [true, false]) {
    const lines = Object.keys(bosses).map((type) => lastWords(type, 'boss', 'boss', en))
    assert.equal(new Set(lines).size, 8)
    assert.ok(lines.every((line) => line.length < 60))
  }
})
test('Letzter Treffer sendet genau ein Todessignal auch außerhalb der Hörweite und vergibt Beute sofort', () => {
  const g = new Game({ spawns: [] })
  const observer = (id, x) => {
    const p = g.create(id, id),
      messages = []
    const s = g.login(id, (m) => messages.push(m))
    Object.assign(p, { x, z: -28 })
    return { p, s, deaths: () => messages.filter((m) => m.voice === 'death') }
  }
  const a = observer('Lara', 0),
    b = observer('Finn', 28),
    c = observer('Arno', 5)
  g.viewRange = () => 40
  c.p.room = { id: 'inn' }
  const m = { id: 'wolf', type: 'wolf', hp: 1, max: 56, x: 0, z: -29, seconds: 60 }
  g.mobs = [m]
  const before = a.p.bag.gold
  for (let i = 0; i < 2; i++) g.hit(a.p, m, 4)
  assert.equal(a.deaths().length, 1)
  assert.equal(b.deaths().length, 1)
  assert.equal(c.deaths().length, 0)
  assert.ok(!g.snapshot(a.s).entities.some((o) => o.id === m.id))
  assert.ok(a.p.bag.gold > before)
  assert.equal(m.returnAt, g.now + 60000)
  a.p.x = b.p.x = m.x = 500
  a.p.z = b.p.z = m.z = 0
  b.p.instance = 'other'
  a.p.instance = m.instance = 'first'
  g.cry(m, 'death')
  assert.equal(a.deaths().length, 2)
  assert.equal(b.deaths().length, 1)
})
