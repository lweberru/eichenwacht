import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { objects, safe, clear, nearby } from '../client/world.js'
import { clearShot } from '../client/cover.js'
import { sight } from '../client/depths.js'
import { freePoint } from '../server/combat.js'

function line(id) {
  const o = objects.find(t => t.id === id)
  const d = o.r + 1.6
  const a = { x: o.x, z: o.z - d }, b = { x: o.x, z: o.z + d }
  assert.ok(sight(a, b))
  return { o, a, b }
}

function battle() {
  const g = new Game({ spawns: [] }, { martial: true })
  g.now += 720000 - g.now % 1440000
  g.attackRoll = () => 0
  const { o, a, b } = line('o334')
  for (const point of [a, b]) assert.ok(!safe(point) && clear(point, nearby(point)))
  const p = g.create('one', 'Alva'), s = g.login('one', () => {})
  Object.assign(p, a, { a: 0, weapon: 'archery', lastHit: g.now })
  p.skills.archery = 75
  p.equipment.ranged = 'bow'
  p.bag.bow = 1
  const m = { id: 'bear1', type: 'bear', hp: 1000, max: 1000, ...b, base: b }
  g.mobs = [m]
  return { g, s, p, m, o }
}

test('Schusslinien durch Scheune, Turm, Hütte und Stadtgebäude sind in beiden Richtungen gedeckt', () => {
  for (const id of ['o18154', 'o18444', 'o8175', 'o2', 'o8277']) {
    const { o, a, b } = line(id)
    assert.equal(clearShot({}, a, b), false, o.type)
    assert.equal(clearShot({}, b, a), false, o.type)
  }
})

test('Gedrehte Mauer und Torpfeiler schützen, Torbogen und Mauerende lassen Schüsse durch', () => {
  for (const o of objects.filter(t => t.type === 'wall' || t.type === 'arch')) {
    const point = (side, forward) => ({
      x: o.x + Math.cos(o.a)*side + Math.sin(o.a)*forward,
      z: o.z - Math.sin(o.a)*side + Math.cos(o.a)*forward,
    })
    const through = side => clearShot({}, point(side, -2.1), point(side, 2.1))
    assert.equal(through(0), o.type === 'arch', o.id)
    if (o.type === 'arch') assert.ok(!through(3.4) && !through(-3.4))
    else assert.ok(through(2.35) || through(-2.35))
  }
})

test('Baum und hoher Erzfelsen geben nur stehend Deckung. Spiel und Server stimmen überein', () => {
  for (const id of ['o334', 'o92']) {
    const { a, b } = line(id)
    assert.ok(!clearShot({spent: []}, a, b))
    assert.ok(clearShot({spent: [id]}, a, b))
    assert.ok(clearShot({now: 1, spent: {[id]: 2}}, a, b))
    assert.ok(!clearShot({now: 2, spent: {[id]: 2}}, a, b))
    assert.ok(clearShot({}, a, { ...b, x: b.x + 3 }))
  }
  const { o, a, b } = line('o334')
  assert.ok(!clearShot({spent: [o.id], blazes: [o]}, a, b))
  assert.ok(clearShot({}, a, o, true))
  assert.ok(!clearShot({}, a, b, true))
})

test('Spielerhäuser schützen ab Bau und bis zum Abbau, Figuren sind keine Schutzschilde', () => {
  const a = { x: 60, z: 60 }, b = { x: 60, z: 70 }, h = { x: 60, z: 65, r: 3.75 }
  const world = { db: { homes: [] }, players: [h] }
  assert.ok(clearShot(world, a, b))
  world.db.homes.push(h)
  assert.ok(!clearShot(world, a, b) && !clearShot({ homes: [h] }, a, b))
  world.db.homes.pop()
  assert.ok(clearShot(world, a, b))
})

test('Hinter dem Stamm ruhen Standardangriff und Zielerfassung, ein freier Schuss endet davor', () => {
  const { g, p, s, m, o } = battle()
  s.autoUntil = g.now + 900
  s.autoFocus = m.id
  m.target = p.id
  assert.ok(!g.enemy(p, m.id, 12))
  g.autoAttack(s)
  assert.equal(s.next, 0)
  assert.equal(g.projectiles.pending.length, 0)
  const point = freePoint(g, p, 0, 10)
  assert.ok(point.z < o.z && point.z > p.z)
  m.x += 3
  g.now += 200
  g.autoAttack(s)
  assert.ok(s.next > g.now)
  assert.equal(g.projectiles.pending.length, 1)
})

test('Ein Pfeil trifft nur, wenn beim Einschlag die Schusslinie vom Abschussort noch frei ist', () => {
  for (const hide of [true, false]) {
    const { g, p, s, m } = battle()
    m.x += 3
    g.handle(s, { op: 'act', key: 1, id: m.id })
    assert.equal(g.projectiles.pending.length, 1)
    if (hide) m.x -= 3
    p.x += 3
    g.now += 2000
    g.projectiles.tick()
    assert.equal(m.hp === m.max, hide)
  }
})

test('Feuerwand hinter Deckung wird abgelehnt. Eine liegende Fläche prüft vom Zentrum aus', () => {
  const { g, p, m, o } = battle()
  assert.ok(!g.fields.prepare(p, 'firewall', 12, m))
  const area = { key: 'frostfield', x: o.x, z: o.z - 1, a: 0 }
  m.z = o.z + 1
  assert.deepEqual(g.fields.targets({ area, owner: p }), [])
  g.spent[o.id] = g.now + 5000
  assert.deepEqual(g.fields.targets({ area, owner: p }), [m])
})

test('PvP und Magie prüfen Deckung vor Kosten und bei einem laufenden Fernangriff', () => {
  const { g, p, s, m } = battle()
  const other = g.create('two', 'Bero')
  g.login('two', () => {})
  Object.assign(other, { x: m.x, z: m.z })
  g.mobs = []
  p.weapon = 'magic'
  p.equipment.magic = 'wand'
  p.bag.wand = 1
  p.skills.magic = 75
  p.book = ['fire']
  p.artSupplies = {}
  p.bag.emberSalt = 10
  assert.ok(g.canPvP(p, other))
  const cast = () => g.handle(s, { op: 'cast', spell: 'fire', id: other.id })
  cast()
  assert.equal(p.bag.emberSalt, 10)
  assert.equal(g.projectiles.pending.length, 0)
  other.x += 3
  g.now += 500
  cast()
  assert.equal(p.bag.emberSalt, 9)
  assert.equal(g.projectiles.pending.length, 1)
  other.x -= 3
  const hp = other.hp
  g.now += 2000
  g.projectiles.tick()
  assert.equal(other.hp, hp)
})

test('Querbewegung in der freien Welt gilt auch bei Monsterangriffen und bei Schüssen auf Monster', () => {
  const { g, p, m, o } = battle()
  g.spent[o.id] = g.now + 10000
  assert.ok(clearShot(g,p,m))
  for (const [source, target, shot] of [[m,p,'bolt'], [p,m,'arrow']]) {
    let count = 0
    for (const step of [false, true]) {
      const start = target.x
      g.projectiles.launch(source, shot, target, undefined, () => count++)
      if (step) target.x += 1.8
      assert.ok(clearShot(g, source, target))
      g.now += 800
      g.projectiles.tick()
      assert.equal(count, 1)
      target.x = start
    }
  }
})
