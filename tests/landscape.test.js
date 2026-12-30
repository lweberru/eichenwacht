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

import { woodlandPools } from '../client/ponds.js'
import { pools, bankPoint, inPool } from '../client/pondSites.js'
import { breakers, surfStrip } from '../client/surf.js'
import { scree } from '../client/scree.js'
import { road, wet } from '../client/land.js'

const surfaceUniforms=()=>({time:{value:0},daylight:{value:1},grain:{value:new T.Texture()}})
test('Waldtümpel · trockene begehbare Lichtungen ohne Straßen und ohne Wechsel der Spielregeln',()=>{
  assert.equal(pools.length,10)
  for(const s of pools){
    assert.ok(inPool(s.x,s.z))
    for(let i=0;i<48;i++){
      const [x,z]=bankPoint(s,i*Math.PI/24)
      const p={x:s.x+x,z:s.z+z}
      assert.ok(inPool(p.x,p.z))
      assert.ok(!wet(p)&&clear(p,nearby(p)),JSON.stringify(p))
      assert.ok(road(p.x,p.z)>.3)
      assert.ok(Math.abs(ground(p.x,p.z)-ground(s.x,s.z))<.035)
    }
  }
})

test('Waldtümpel · zwei Zeichenvorgänge, Nahbereich, Qualität, Hausbau und Innenraumwechsel',()=>{
  const scene=new T.Scene(),update=woodlandPools(scene,surfaceUniforms())
  const p=pools[0]
  assert.equal(update({x:0,z:0},0,true,false,[]),undefined)
  assert.equal(scene.children.length,0)
  const signal=update(p,1.3,true,false,[])
  assert.equal(signal.gain,1)
  assert.ok(Math.abs(signal.phase-3.57)<.001)
  const geometry=scene.children[1].geometry
  assert.ok(geometry.attributes.position.count<11000)
  assert.ok(geometry.attributes.part.array.includes(5))
  update(p,2,true,false,[])
  assert.equal(scene.children[1].geometry,geometry)
  for(const s of pools){
    update(s,3,true,true,[])
    assert.equal(scene.children.length,2)
    assert.ok(scene.children[1].geometry.attributes.position.count<geometry.attributes.position.count)
    assert.ok(scene.children.every(m=>m.visible && !m.castShadow && m.geometry.attributes.position.array.every(Number.isFinite)))
    assert.equal(update(s,4,true,true,[{...s,r:5}]),undefined)
    assert.ok(scene.children.every(m=>!m.visible))
    update(s,5,false,true,[])
    assert.ok(scene.children.every(m=>!m.visible))
  }
})

test('Brandung · beide Meeresküsten mit korrekter Ausrichtung, Küstenfenster und Sparstufe',()=>{
  for(const eastSide of [true,false]){
    for (const lite of [true,false]){
      const g=surfStrip(eastSide,0,lite)
      g.computeVertexNormals()
      assert.ok(g.attributes.normal.array.every((n,i)=>i%3!==1 || n>.99))
      assert.ok(g.index.count/3 <= (lite?2160:10240))
      const q=g.attributes.wave,p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const d=eastSide?p.getX(i)-east(p.getZ(i)):p.getZ(i)-south(p.getX(i))
        assert.ok(Math.abs(d-q.getY(i))<.0001)
      }
    }
  }
  const scene=new T.Scene(),update=breakers(scene,surfaceUniforms())
  const p={x:-195,z:south(-195)}
  update({x:0,z:0},true,false,'sun')
  assert.equal(scene.children.length,0)
  update(p,true,false,'sun')
  const m=scene.children[0],g=m.geometry
  const mild=m.material.uniforms.swell.value
  update(p,true,false,'storm')
  assert.equal(m.geometry,g)
  assert.ok(m.material.uniforms.swell.value>mild)
  update(p,false,false,'sun')
  assert.equal(m.visible,false)
})

test('Geröll · eine gemeinsame Geometrie, feste Obergrenzen und keine Neuberechnung im selben Rasterfeld',()=>{
  const scene=new T.Scene(),update=scree(scene)
  const p={x:-187,z:-108}
  for(const lite of [true,false]){
    update(p,true,lite)
    const m=scene.children[0],version=m.instanceMatrix.version
    assert.ok(m.count>0 && m.count<=(lite?145:416))
    assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    update(p,true,lite)
    assert.equal(m.instanceMatrix.version,version)
    update(p,false,lite)
    assert.ok(!m.visible)
  }
  assert.equal(scene.children.length,1)
})
