import { test } from 'node:test'
import assert from 'node:assert/strict'
import { onQuay, bank, river, BRIDGES, trails, biome, fishing, ridges, woods, meadows, woodAt, meadowAt, ridgeAt, landscapeName, east, south, pier, westWall, northWall, mountainWall } from '../client/land.js'
import { objects, towns, portals, clear, nearby, dist, safe, move, buildable } from '../client/world.js'
import { ground } from '../client/relief.js'
import { createWorldBorder } from '../client/worldBorder.js'
import * as T from '../client/vendor/three.module.min.js'
import { Game } from '../server/game.js'
test('Every trail centreline and all eleven bridges can be traversed continuously', () => {
  assert.equal(BRIDGES.length, 11)
  for (const [index, path] of trails.entries()) {
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [u, v] = path[i]
      for (let n = 0; n < 16; n++) {
        const p = { x: a + ((u - a) * n) / 16, z: b + ((v - b) * n) / 16 }
        const blocked = nearby(p)
        assert.ok(
          clear(p, blocked),
          'Trail ' +
            index +
            ' blocked near ' +
            [p.x, p.z].map(Math.round) +
            ' by ' +
            blocked.filter((o) => dist(o, p) < o.r + 0.32).map((o) => [o.type, o.x, o.z].join(' ')),
        )
      }
    }
  }
  for (const z of BRIDGES) {
    const p = { x: river(z) - 5.25, z }
    for (let i = 0; i < 105; i++) move(p, 0.1, 0, nearby(p))
    assert.ok(p.x > river(z) + 5, 'Bridge ' + z)
  }
})
test('Landmarks, towns, dungeon exits and resources are on dry ground', () => {
  const zones = new Set()
  for (const o of objects) {
    if (o.x > 360) continue
    assert.ok(bank(o.x, o.z) >= (o.barrier ? 0 : o.r) || ((o.parcel || o.barrier) && onQuay(o)), 'Water at ' + o.type + ' ' + o.id)
    zones.add(biome(o.x, o.z))
  }
  assert.ok(zones.size >= 5)
  for (const p of [...towns, ...portals.map((o) => o.dest)]) assert.ok(clear(p, nearby(p)))
  for (const [title] of ridges) assert.ok(objects.some((o) => o.title === title))
})
test('Banks stop land creatures and building, allow fishing at lakes and sea but not underground', () => {
  const g = new Game(),
    p = g.create('test', 'Kora'),
    s = g.login('test', () => {})
  for (const [x, z] of [
    [-41, -19],
    [123, -103],
    [east(82) + 3, 82],
  ]) {
    assert.ok(!clear({ x, z }, []))
    assert.ok(!buildable({ x, z, r: 3.75 }, [], [], []))
    let shore = { x, z }
    while (bank(shore.x, shore.z) < 1) shore.x -= 0.1
    assert.ok(fishing(shore))
    const before = p.bag.fish || 0
    Object.assign(p, shore)
    g.now += 2000
    g.handle(s, { op: 'act', key: 6 })
    assert.equal(p.bag.fish || 0, before)
    g.now += 5000
    g.handle(s, { op: 'act', key: 6 })
    assert.equal(p.bag.fish, before + 1)
  }
  const dock = { x: pier.x + pier.halfLength - 0.2, z: pier.z }
  assert.ok(bank(dock.x, dock.z) < 0 && clear(dock, nearby(dock)) && fishing(dock))
  for (const x of [500, 700]) assert.ok(!fishing({ x, z: 5 }))
})
test('Migration retains accounts, edited spawn IDs, inventories, and loot, discards obsolete homes and runs only once', () => {
  const old = new Game(),
    q = old.create('one', 'Mara')
  Object.assign(q, { x: -10, z: -244 })
  const item = { id: 'lost', x: 345, z: 92, bag: { ore: 22 } }
  const home = { id: 'mine', owner: q.id, x: 330, z: 328, r: 3.75, bag: { sword: 1 } }
  const point = { id: 'manual', x: 350, z: 85, type: 'bat', seconds: 26, count: 2, version: 3 }
  const g = new Game({ players: { one: q }, spawns: [{ ...point }], homes: [home], loot: [item] })
  assert.equal(q.name, 'Mara')
  assert.ok(safe(q))
  assert.equal(dist(q, towns[1]), 0)
  assert.equal(g.db.spawns.length, 1)
  const p = g.db.spawns[0]
  assert.deepEqual({ ...p, x: point.x, z: point.z }, point)
  assert.ok(!safe(p))
  assert.equal(g.mobs.length, 2)
  assert.equal(item.bag.ore, 22)
  assert.deepEqual(g.db.homes, [])
  for (const o of [p, item]) assert.ok(clear(o, nearby(o, g.db.homes)))
  const snapshot = JSON.stringify(g.db)
  assert.equal(JSON.stringify(new Game(JSON.parse(snapshot)).db), snapshot)
})

test('World borders are framed naturally by open sea in east/south and impassable high mountains in west/north', () => {
  // East and south borders lie cleanly in the open sea.
  assert.ok(bank(390, 0) < 0)
  assert.ok(bank(0, 390) < 0)

  // Dry western and northern borders rise steeply into high impassable mountains.
  assert.ok(ground(-680, 0) > 25, 'expected high western border mountain, got ' + ground(-680, 0))
  assert.ok(ground(0, -680) > 25, 'expected high northern border mountain, got ' + ground(0, -680))
  assert.ok(ground(-715, 0) > 25, 'expected outer terrain edge to stay elevated seamlessly')

  // Coastal corners taper down into sea cliffs cleanly.
  assert.ok(ground(-680, 390) < 2)
  assert.ok(ground(390, -680) < 2)

  // Players cannot cross the western or northern mountain barrier.
  const p = { x: westWall(0) + 5, z: 0 }
  assert.ok(clear(p, []))
  for (let i = 0; i < 120; i++) move(p, -0.5, 0, [])
  assert.ok(p.x >= westWall(p.z) - 0.5, 'west mountain wall must stop player movement')
  assert.equal(mountainWall({ x: westWall(0) - 5, z: 0 }), true)
  assert.equal(mountainWall({ x: 0, z: northWall(0) - 5 }), true)

  const q = { x: 0, z: northWall(0) + 5 }
  for (let i = 0; i < 120; i++) move(q, 0, -0.5, [])
  assert.ok(q.z >= northWall(q.x) - 0.5, 'north mountain wall must stop player movement')

  // 3D world border panorama builds valid outer ocean + mountain geometry cleanly.
  const scene = new T.Scene()
  const border = createWorldBorder(scene, { value: 0 }, new T.Texture())
  assert.ok(border.group.children.length >= 5)
  border.update(false, 0.8)
  assert.equal(border.group.visible, false)
  border.update(true, 0.9)
  assert.equal(border.group.visible, true)
})

test('Trees cluster in named forests, ore at ridges/hills and flowers on named meadows while keeping scattered singletons', () => {
  const trees = objects.filter((o) => o.type === 'tree' && o.x <= 360)
  const rocks = objects.filter((o) => o.type === 'rock' && o.x <= 360)
  const herbs = objects.filter((o) => o.type === 'herb' && o.x <= 360)
  const inWoods = trees.filter((o) => woodAt(o)).length
  const onHills = rocks.filter((o) => ridgeAt(o, 28) || ground(o.x, o.z) >= 1.35).length
  const onMeadows = herbs.filter((o) => meadowAt(o)).length

  // Clear natural clustering while preserving scattered single trees, rocks and blooms.
  assert.ok(inWoods / trees.length >= 0.45 && inWoods < trees.length, 'trees should cluster in named woods')
  assert.ok(onHills / rocks.length >= 0.65 && onHills < rocks.length, 'ore should cluster at mountains/hills')
  assert.ok(onMeadows / herbs.length >= 0.65 && onMeadows < herbs.length, 'herbs should cluster on named meadows')

  // Every named forest, meadow and ridge reports its proper name in landscapeName.
  assert.equal(landscapeName(woods[0]), woods[0].name)
  assert.equal(landscapeName(meadows[0]), meadows[0].name)
  assert.equal(landscapeName({ x: -104, z: -321 }), 'Weißgrat')
  assert.equal(landscapeName({ x: -640, z: 0 }), 'Westkamm')
  assert.equal(landscapeName({ x: -200, z: -640 }), 'Nordmauer')
})
