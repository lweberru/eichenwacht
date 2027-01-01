import test from 'node:test'
import assert from 'node:assert/strict'
import { finishFlights } from './flights.js'
import { Game } from '../server/game.js'
import { blueprints, houseCondition, maxHomes } from '../client/estate.js'
import {
  boatPlans,
  boatCondition,
  boatRepairCost,
  boatWeek,
  maxBoats,
  sailColors,
  sailPatterns,
  waterClear,
  boatSpeed,
} from '../client/boats.js'
import { privateBoat, hero } from '../client/models.js'
import { BRIDGES, bank, coast, river, swimming, streamBridges } from '../client/land.js'
import { guideBoat, journeyLabel, follow } from '../client/visits.js'
import { danger } from '../client/frontier.js'
import { species } from '../client/depths.js'
import { spells, skills, dist, travelSpeed, clear, nearby } from '../client/world.js'

function world(data = { spawns: [] }) {
  const g = new Game(data)
  g.attackRoll = () => 0
  const make = (id, name) => {
    const logs = []
    if (!g.db.players[id]) g.create(id, name)
    const s = g.login(id, (m) => logs.push(m))
    return {
      s,
      p: s.p,
      logs,
      op(op, body = {}, delta = 1500) {
        g.now += delta
        g.handle(s, { op, ...body })
        finishFlights(g)
      },
    }
  }
  return { g, a: make('a', 'Tilda'), b: make('b', 'Bram'), c: make('c', 'Nora') }
}

function equipBuilder(p) {
  for (const k of Object.keys(skills)) p.skills[k] = 100
  Object.assign(p.bag, {
    wood: 3000,
    ore: 1500,
    chest: 100,
    gold: 20000,
    core: 30,
    herb: 40,
    resin: 40, emberSalt: 40, frostSalt: 40, stormSalt: 40,
    root: 40,
    dew: 40,
    arrow: 40,
    bow: 1,
    potion: 10,
    shard: 30,
  })
  p.book = Object.keys(spells)
}

function freePlot(g, a, exclude = []) {
  for (let x = -115; x <= -40; x += 3) {
    for (let z = -75; z <= -25; z += 3) {
      if (exclude.some((q) => Math.hypot(q.x - x, q.z - z) < 12)) continue
      Object.assign(a.p, { x, z })
      if (g.snapshot(a.s).buildProblem === '') return { x, z }
    }
  }
  throw new Error('No free build plot found')
}

test('Characters can own at most two houses, see condition in percent and demolish an empty house safely', () => {
  const { g, a } = world()
  equipBuilder(a.p)
  const firstSpot = freePlot(g, a)
  a.op('build', { item: 0 })
  assert.equal(g.homesOf(a.p).length, 1)
  const first = g.homesOf(a.p)[0]
  assert.equal(houseCondition(first), 100)
  assert.equal(g.snapshot(a.s).homes[0].condition, 100)

  const secondSpot = freePlot(g, a, [firstSpot])
  a.op('build', { item: 0 })
  assert.equal(g.homesOf(a.p).length, maxHomes)
  assert.equal(g.snapshot(a.s).buildProblem, undefined)

  // A third house is rejected.
  Object.assign(a.p, { x: secondSpot.x + 15, z: secondSpot.z })
  a.op('build', { item: 0 })
  assert.equal(g.homesOf(a.p).length, 2)

  // House with items in chest cannot be demolished until emptied.
  Object.assign(a.p, { x: first.x, z: first.z + 4.3 })
  a.op('stash', { item: 'potion', house: first.id })
  assert.equal(first.bag.potion, 1)
  a.op('demolish', { item: first.id, house: first.id })
  assert.equal(g.homesOf(a.p).length, 2)

  // Emptying the chest allows demolition, and detaches any guild stone safely.
  a.op('stash', { item: 'potion', out: true, house: first.id })
  a.op('enter', { item: first.id })
  a.op('guild', { action: 'create', name: 'Seefahrer', crest: 3 })
  assert.ok(first.stone)
  a.op('demolish', { item: first.id, house: first.id })
  assert.equal(g.homesOf(a.p).length, 1)
  assert.equal(a.p.room, undefined)
  assert.equal(g.guilds.find(a.p.guild)?.name, 'Seefahrer')
  assert.equal(g.guilds.hall(g.guilds.find(a.p.guild)), undefined)
})

test('Private boats: three sizes, limit of two, removal, sail patterns, slow decay, wood repair and persistence', () => {
  const { g, a } = world()
  equipBuilder(a.p)
  // Stand on the bank of the river near Lichtfurt
  Object.assign(a.p, { x: river(-45) - 3.6, z: -45 })
  assert.equal(g.snapshot(a.s).boatProblem, '')

  a.op('boat', { action: 'build', size: 0 })
  assert.equal(g.boats.of(a.p).length, 1)
  const small = g.boats.of(a.p)[0]
  assert.equal(boatCondition(small), 100)

  // Build a second, larger boat further along the bank.
  Object.assign(a.p, { x: river(-56) - 3.6, z: -56 })
  a.op('boat', { action: 'build', size: 2 })
  assert.equal(g.boats.of(a.p).length, maxBoats)
  const large = g.boats.of(a.p)[1]

  // Third boat is blocked until one is removed.
  Object.assign(a.p, { x: river(-66) - 3.6, z: -66 })
  a.op('boat', { action: 'build', size: 1 })
  assert.equal(g.boats.of(a.p).length, 2)

  // Paint sails with color, accent and pattern.
  Object.assign(a.p, { x: large.x - 2, z: large.z })
  a.op('boat', { action: 'paint', id: large.id, color: 2, accent: 4, pattern: 5 })
  assert.equal(large.sailColor, 2)
  assert.equal(large.sailAccent, 4)
  assert.equal(large.sailPattern, 5)

  // All 3 boat sizes, wear stages and sail patterns produce finite 3D geometry.
  for (let size = 0; size < boatPlans.length; size++) {
    for (let stage = 0; stage <= 4; stage++) {
      const mesh = privateBoat({
        size,
        hp: boatPlans[size].hp * (1 - stage * 0.25),
        sailColor: stage % sailColors.length,
        sailAccent: (stage + 2) % sailColors.length,
        sailPattern: stage % sailPatterns.length,
      })
      mesh.updateMatrixWorld(true)
      mesh.traverse((o) => {
        if (o.geometry) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
      })
    }
  }

  // Slow decay: 3 weeks of vacation leaves the boat at 70%, never destroyed.
  g.now += boatWeek * 3
  g.boats.tick(0.05)
  assert.equal(boatCondition(large), 70)

  // Repair with wood restores +25% up to 100%.
  const woodBefore = a.p.bag.wood
  const cost = boatRepairCost(large).wood
  a.op('boat', { action: 'repair', id: large.id })
  assert.equal(woodBefore - a.p.bag.wood, cost)
  assert.equal(boatCondition(large), 95)

  // Persistence across restart and boat removal.
  const reloaded = new Game(structuredClone(g.db))
  assert.equal(reloaded.db.boats.length, 2)
  assert.equal(boatCondition(reloaded.boats.find(large.id)), 95)

  Object.assign(a.p, { x: small.x - 1.5, z: small.z })
  a.op('boat', { action: 'remove', id: small.id })
  assert.equal(g.boats.of(a.p).length, 1)
})

test('Boats outrun swimming, pass beneath river bridges and carry teammates only in larger hulls', () => {
  const { g, a, b, c } = world()
  equipBuilder(a.p)
  equipBuilder(b.p)

  // Speed comparison: even size 0 is faster than max-skill swimming.
  const swimMax = travelSpeed({ ...a.p, sp: 100 }, true, true, g.now)
  for (let size = 0; size < boatPlans.length; size++) {
    assert.ok(boatSpeed(a.p, { size }, false, g.now) > swimMax, 'boat size ' + size)
  }

  // River bridges are navigable from the water beneath them.
  for (const bz of BRIDGES) {
    assert.ok(waterClear({ x: river(bz), z: bz }, []), 'bridge at z=' + bz)
  }

  // Form a team between a and b; c stays outside.
  a.op('team', { action: 'create' })
  a.op('team', { action: 'invite', id: b.p.id })
  b.op('team', { action: 'accept', id: b.s.invite.id })

  // Small boat (1 seat): teammate b cannot board.
  Object.assign(a.p, { x: river(-45) - 3.6, z: -45 })
  a.op('boat', { action: 'build', size: 0 })
  const solo = g.boats.of(a.p)[0]
  a.op('boat', { action: 'board', id: solo.id })
  Object.assign(b.p, { x: solo.x - 1.5, z: solo.z })
  b.op('boat', { action: 'board', id: solo.id })
  assert.equal(b.p.boat, undefined)
  a.op('boat', { action: 'leave' })

  // Medium boat (3 seats): teammate b boards and moves with helm a, stranger c is refused.
  Object.assign(a.p, { x: 100, z: -100 })
  a.op('boat', { action: 'build', size: 1 })
  const yacht = g.boats.of(a.p)[1]
  a.op('boat', { action: 'board', id: yacht.id })
  Object.assign(b.p, { x: yacht.x - 1.5, z: yacht.z })
  Object.assign(c.p, { x: yacht.x - 1.5, z: yacht.z })
  b.op('boat', { action: 'board', id: yacht.id })
  c.op('boat', { action: 'board', id: yacht.id })
  assert.equal(b.p.boat, yacht.id)
  assert.equal(c.p.boat, undefined)

  const startZ = yacht.z
  a.op('move', { dx: 0, dz: 1, run: false }, 100)
  for (let i = 0; i < 10; i++) g.tick(0.05, g.now + 50)
  assert.ok(yacht.z > startZ + 1)
  assert.ok(dist(b.p, yacht) < 3)
})

test('Combat rules: boats block melee only, swimming blocks combat while allowing healing, and player HP is visible in PvP', () => {
  const { g, a, b } = world()
  g.rules.pvp = true
  equipBuilder(a.p)
  equipBuilder(b.p)

  // Place a in Drachensee (swimming) and b nearby in a boat.
  Object.assign(a.p, { x: 123, z: -103, hp: 40 })
  Object.assign(b.p, { x: 129, z: -103, hp: 90 })
  assert.ok(swimming(a.p))

  // Swimming player cannot attack with weapon or offensive spell, but CAN heal!
  a.op('weapon', { item: 'archery' })
  a.op('act', { key: 1, id: b.p.id })
  assert.equal(b.p.hp, 90)
  a.op('weapon', { item: 'magic' })
  a.op('cast', { spell: 'fire', id: b.p.id })
  assert.equal(b.p.hp, 90)
  a.op('cast', { spell: 'heal' })
  assert.ok(a.p.hp > 40)

  // Snapshot exposes both hp and max of rival players for PvP health bars.
  const rivalView = g.snapshot(a.s).entities.find((e) => e.id === b.p.id)
  assert.ok(rivalView && rivalView.hp > 0 && rivalView.max > 0)

  // Boat combat: melee blocked, archery and magic allowed!
  b.op('boat', { action: 'build', size: 0 })
  const skiff = g.boats.of(b.p)[0]
  b.op('boat', { action: 'board', id: skiff.id })
  const mob = { id: 'shark1', type: 'shark', x: skiff.x + 1.2, z: skiff.z, hp: 500, max: 500, base: { x: skiff.x + 1.2, z: skiff.z } }
  g.mobs.push(mob)

  b.op('weapon', { item: 'blade' })
  b.op('act', { key: 1, id: mob.id })
  assert.equal(mob.hp, 500)

  b.op('weapon', { item: 'archery' })
  b.op('act', { key: 1, id: mob.id })
  assert.ok(mob.hp < 500)
})

test('Fire ignites occupied boats only, burns faster, can be extinguished by action or frost, and parked boats stay safe', () => {
  const { g, a, b } = world()
  g.rules.pvp = true
  equipBuilder(a.p)
  equipBuilder(b.p)

  Object.assign(a.p, { x: 123, z: -103 })
  a.op('boat', { action: 'build', size: 0 })
  const boat = g.boats.of(a.p)[0]

  // Unoccupied boat cannot be ignited by fire spells.
  Object.assign(b.p, { x: boat.x - 6, z: boat.z })
  b.op('boat', { action: 'build', size: 0 })
  b.op('boat', { action: 'board', id: g.boats.of(b.p)[0].id })
  b.op('weapon', { item: 'magic' })
  b.op('cast', { spell: 'fire', point: { x: boat.x, z: boat.z } })
  assert.equal(boat.fireUntil, 0)

  // Once occupied, fire spell ignites the boat and causes rapid damage.
  a.op('boat', { action: 'board', id: boat.id })
  a.op('weapon', { item: 'magic' })
  assert.equal(a.p.weapon, 'magic')
  b.op('cast', { spell: 'fire', id: a.p.id })
  assert.ok(boat.fireUntil > g.now)
  const hpStart = boat.hp
  for (let i = 0; i < 20; i++) g.tick(0.1, g.now + 100)
  assert.ok(boat.hp < hpStart - 5)

  // Extinguish with E (act key 0).
  a.op('act', { key: 0 })
  assert.equal(boat.fireUntil, 0)

  // Re-ignite and extinguish with frost spell.
  b.op('cast', { spell: 'fire', id: a.p.id })
  assert.ok(boat.fireUntil > g.now)
  a.op('weapon', { item: 'blade' })
  assert.equal(a.p.weapon, 'magic')
  a.op('cast', { spell: 'ice', point: { x: boat.x, z: boat.z } })
  assert.equal(boat.fireUntil, 0)

  // Leaving / logging out protects the parked boat again.
  g.leave(a.s, true)
  assert.equal(boat.crew.length, 0)
  b.op('cast', { spell: 'fire', point: { x: boat.x, z: boat.z } })
  assert.equal(boat.fireUntil, 0)
})

test('Water fauna & amphibians obey terrain boundaries, ignore peaceful boaters, attack swimmers and retaliate against attacks from boats', () => {
  const full = new Game()
  const sharks = full.mobs.filter((m) => m.type === 'shark')
  const serpents = full.mobs.filter((m) => m.type === 'serpent')
  const crocs = full.mobs.filter((m) => m.type === 'croc')
  assert.ok(sharks.length >= 6 && serpents.length >= 4 && crocs.length >= 5)
  for (const m of sharks) assert.ok(coast(m.x, m.z) < 0 && danger(m) >= 2 && !species.shark.tame)
  for (const m of serpents) assert.ok(bank(m.x, m.z) < 0 && danger(m) >= 2 && !species.serpent.tame)
  for (const m of crocs) assert.ok(danger(m) >= 2 && !species.croc.tame)
  // Verify Spiegelsee and Drachensee (lakes) and coast (sea) all have water creatures.
  assert.ok(serpents.some((m) => Math.hypot(m.x + 120, m.z - 59) < 55), 'Spiegelsee has serpents')
  assert.ok(serpents.some((m) => Math.hypot(m.x - 123, m.z + 103) < 60), 'Drachensee has serpents')

  // Isolated encounter in Drachensee: shark attacks swimmer, ignores peaceful boater, retaliates when shot from boat!
  const { g, a } = world()
  equipBuilder(a.p)
  Object.assign(a.p, { x: 123, z: -103, hp: 200 })
  const shark = {
    id: 'sh1',
    type: 'shark',
    x: 126,
    z: -103,
    hp: 400,
    max: 400,
    base: { x: 126, z: -103 },
    level: 2,
  }
  g.mobs.push(shark)

  // Swimmer is attacked.
  for (let i = 0; i < 25; i++) g.tick(0.05, g.now + 50)
  assert.equal(shark.target, a.p.id)

  // Reset shark and wait out combat timer, then put player in a boat: shark does NOT attack peacefully!
  shark.target = null
  shark.retaliation = null
  shark.x = 128
  a.p.lastHit = 0
  a.p.engagedUntil = 0
  a.op('boat', { action: 'build', size: 0 }, 15000)
  const boat = g.boats.of(a.p)[0]
  a.op('boat', { action: 'board', id: boat.id })
  for (let i = 0; i < 20; i++) g.tick(0.05, g.now + 50)
  assert.equal(shark.target, undefined)

  // Attacking the shark from the boat provokes retaliation!
  a.op('weapon', { item: 'archery' })
  a.op('act', { key: 1, id: shark.id })
  assert.equal(shark.target, a.p.id)
  g.tick(0.05, g.now + 50)
  assert.equal(shark.target, a.p.id)

  // Terrain boundaries: shark cannot step onto land, wolf cannot step into water, croc can cross both.
  const shoreX = river(-45)
  assert.ok(!clear({ x: shoreX - 4, z: -45 }, [], 0.32, 'water'))
  assert.ok(!clear({ x: shoreX, z: -45 }, [], 0.32, false))
  assert.ok(clear({ x: shoreX - 4, z: -45 }, [], 0.32, true))
  assert.ok(clear({ x: shoreX, z: -45 }, [], 0.32, true))
})

test('Explosive trap lasts 60 seconds and allows up to three active traps before replacing the oldest', () => {
  const { g, a } = world()
  equipBuilder(a.p)
  Object.assign(a.p, { x: 0, z: -28, weapon: 'magic' })

  const place = (dx) => {
    g.now += 15000
    a.p.a = Math.PI
    a.p.mp = 250
    g.handle(a.s, { op: 'cast', spell: 'trap', point: { x: dx, z: -32 } })
  }

  place(0)
  const firstStart = g.fields.active[0].area.start
  assert.equal(g.fields.active[0].area.until - firstStart, 60000)

  place(3)
  place(6)
  assert.equal(g.fields.active.length, 3)

  // Placing a fourth trap extinguishes the oldest (x = 0) and keeps the three newest.
  place(9)
  assert.equal(g.fields.active.length, 3)
  assert.deepEqual(
    g.fields.active.map((f) => f.area.x),
    [3, 6, 9],
  )
})

test('Dornenwacht orc camp sits well away from Tammes farm and migrates old stock spawns once', () => {
  const fresh = new Game()
  const thorn = fresh.mobs.filter((m) => m.point.startsWith('orc-thorn-'))
  assert.equal(thorn.length, 4)
  for (const m of thorn) {
    assert.ok(Math.hypot(m.x - 76, m.z - 157) > 50)
    assert.ok(Math.hypot(m.x - 24, m.z - 116) < 10)
  }
  const legacy = {
    landscapeVersion: 3,
    settlements: 2,
    faunaVersion: 1,
    herdVersion: 1,
    waterFaunaVersion: 2,
    outposts: 1,
    habitats: 1,
    labyrinthVersion: 1,
    spawns: [
      { id: 'orc-thorn-0', type: 'orcChief', x: 56, z: 148.1, count: 1, seconds: 210 },
      { id: 'orc-thorn-1', type: 'orc', x: 53.2, z: 151.4, count: 1, seconds: 210, version: 2 },
    ],
  }
  const migrated = new Game(legacy)
  const chief = migrated.db.spawns.find((p) => p.id === 'orc-thorn-0')
  const edited = migrated.db.spawns.find((p) => p.id === 'orc-thorn-1')
  assert.equal(chief.x, 24)
  assert.equal(edited.x, 53.2)

  // Seated boat pose: legs stay bent in seated position even while moving at full pace.
  const seated = hero('hero', 0, 'archery', '', { boat: 'b1' })
  seated.animate(1.2, 0.9, 0, 0, 0, 1, 2.1, 0, 0, 0)
  seated.updateMatrixWorld(true)
  const walking = hero('hero', 0, 'archery', '', {})
  walking.animate(1.2, 0.9, 0, 0, 0, 1, 2.1, 0, 0, 0)
  walking.updateMatrixWorld(true)
  assert.notEqual(seated.children[0].position.y, walking.children[0].position.y)
})

test('Connected river-and-lake network reaches the sea and boat navigation guides owners to their boat', () => {
  // Check continuous water connectivity along key links and the river estuary into the sea.
  const links = [
    [
      [-80, 56],
      [-46, 56],
      [-12, 52],
      [16, 48],
    ], // Spiegelsee -> main river
    [
      [172, -82],
      [218, -76],
      [266, -78],
      [330, -80],
    ], // Drachensee -> eastern sea
    [
      [river(300), 300],
      [river(330), 330],
      [river(350), 350],
    ], // Main river mouth -> southern sea
  ]
  for (const pts of links) {
    for (let i = 1; i < pts.length; i++) {
      const [x1, z1] = pts[i - 1],
        [x2, z2] = pts[i]
      for (let k = 0; k <= 8; k++) {
        const pt = { x: x1 + ((x2 - x1) * k) / 8, z: z1 + ((z2 - z1) * k) / 8 }
        assert.ok(waterClear(pt, []), 'waterway blocked at ' + Math.round(pt.x) + ',' + Math.round(pt.z))
      }
    }
  }
  assert.ok(streamBridges.length >= 10)

  // Boat navigation works only for the owner and clears upon boarding.
  const owner = { id: 'o1', x: 0, z: 0 }
  const stranger = { id: 'o2', x: 0, z: 0 }
  const boat = { id: 'b1', owner: 'o1', x: 120, z: 80 }
  follow()
  guideBoat(stranger, boat)
  assert.equal(journeyLabel(stranger, 0), '')
  guideBoat(owner, boat)
  assert.match(journeyLabel(owner, 0), /Mein Boot/)
  assert.equal(journeyLabel({ ...owner, boat: 'b1' }, 0), 'Boot erreicht')
})

test('Bootsfahrt · Rumpf, Sitzplätze und Kamera gleiten zwischen den Nachrichten gemeinsam',async()=>{
  const {playback}=await import('../client/locomotion.js')
  const {sailingFrame,seatOffset,steerHull}=await import('../client/boats.js')
  const stream=playback()
  const player={id:'passenger'}
  const boat={id:'hull',a:0,helm:'captain',crew:['passenger','captain'],x:0,z:0,size:2}
  const entities=boat.crew.map(id=>({id,x:0,z:0,boat:boat.id,type:'player'}))
  for(const now of [0,50,100])stream.push({now,me:player,entities,boats:[{...boat,z:now/100}]},now)
  let previous
  for(let i=0;i<9;i++){
    const frame=sailingFrame(stream.sample(100+i*10),player)
    const b=frame.boats[0]
    assert.ok(Math.abs(seatOffset(b,1).z-player.z)<1e-8)
    assert.equal(frame.entities[1].z,seatOffset(b,0).z)
    if(previous)assert.ok(Math.abs(player.z-previous-.1)<1e-8)
    previous=player.z
  }
  assert.equal(entities[0].z,0)
  const vessel={...boat,x:380,z:0}
  const hull={...vessel}
  for(let i=0;i<5;i++)steerHull(hull,vessel,0,1,8,.01,.01*(i+1),[],[vessel])
  assert.ok(Math.abs(hull.z-.4)<1e-6)
  const captain={id:boat.helm,hull}
  const frame=sailingFrame({boats:[vessel],entities},captain)
  assert.equal(frame.boats[0].z,hull.z)
  assert.equal(captain.z,seatOffset(hull,0).z)
  assert.equal(vessel.z,0)
})

import { deckHeight } from '../client/bridgeProfile.js'
import { bindCrossings } from '../client/drawbridges.js'

test('Zugbrücke · fester Vorrang, Fußgänger im Wasser, Ufer sicher, danach wieder begehbar',()=>{
  const {g,a,b,c}=world()
  const z=-39, x=river(z)
  const boat={id:'test',owner:a.p.id,x:river(z-8),z:z-8,a:0,size:0,hp:100,crew:[a.p.id],helm:a.p.id,visited:g.now}
  g.db.boats.push(boat)
  a.p.boat=boat.id
  g.boats.placeCrew(boat)
  Object.assign(b.p,{x,z})
  Object.assign(c.p,{x:x+6,z})
  const step = () => {
    const d = river(boat.z+.5)-boat.x
    Object.assign(a.s,{dx:d/Math.hypot(d,.5),dz:.5/Math.hypot(d,.5),movingAt:g.now})
    g.tick(.05,g.now+50)
  }
  step()
  const opens=g.snapshot(b.s).crossings[0].opens
  assert.equal(opens,g.now+4000)
  for(let i=0;i<79;i++) step()
  assert.equal(g.snapshot(b.s).crossings[0].opens,opens)
  assert.ok(boat.z<z-4.8)
  assert.ok(!swimming(b.p,g.elements.ice))
  assert.ok(deckHeight(b.p,g.elements.ice)>.9)
  for(let i=0;i<10;i++) step()
  const state=g.snapshot(b.s)
  assert.ok(state.crossings[0].lift>0 && state.crossings[0].lift<1)
  assert.ok(swimming(b.p,g.elements.ice))
  assert.equal(deckHeight(b.p,g.elements.ice),0)
  assert.ok(swimming(b.p,bindCrossings(state.ice,state.crossings)))
  assert.ok(!swimming(c.p,g.elements.ice))
  assert.ok(boat.z<z-4.8)
  for(let i=0;i<80;i++) step()
  assert.ok(boat.z>z+6)
  assert.ok(!swimming(b.p,g.elements.ice))
  assert.equal(g.bridges.active.length,0)
})
test('Zugbrücke · kein Auslösen beim Wegfahren, keine Verlängerung durch weitere Boote',()=>{
  const {g}=world()
  const deck=streamBridges[0]
  const p={x:deck.x+deck.c*8,z:deck.z-deck.s*8,helm:'a'}
  g.bridges.approach(p,deck.c,-deck.s,g.now)
  assert.ok(!g.bridges.active.some(b=>b.x===deck.x))
  g.bridges.approach(p,-deck.c,deck.s,g.now)
  const entry=g.bridges.active.find(b=>b.x===deck.x)
  assert.equal(entry.opens,g.now+4000)
  g.bridges.approach(p,-deck.c,deck.s,g.now+2000)
  assert.equal(entry.opens,g.now+4000)
  g.bridges.tick([],g.now+2200)
  assert.equal(g.bridges.active.length,0)
})
