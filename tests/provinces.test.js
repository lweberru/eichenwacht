import test from 'node:test'
import assert from 'node:assert/strict'
import { innPrograms } from '../client/innPrograms.js'
import { Game } from '../server/game.js'
import { sleep } from '../server/survival.js'
import { offRoad } from '../server/habitats.js'
import { nearby, dist, safe, clear, objects, price, sellPrice, town } from '../client/world.js'
import { lines, departures, journey, schedule, directions } from '../client/routes.js'
import { signs, sights, venues, zones, settlements, ports, trades, wards } from '../client/provinces.js'
import { chartFor, indexAt, seen, expandMap } from '../client/exploration.js'
import { road, bank, biome, piers } from '../client/land.js'
import { depthAt, species } from '../client/depths.js'
import { model, houseInterior, hero } from '../client/models.js'
import { fauna } from '../client/bestiary.js'
import { visitPanel } from '../client/visits.js'
import { atlas } from '../client/fog.js'

const approach = (o) => {
  for (let i = 0; i < 64; i++) {
    const a = o.a + (i * Math.PI) / 32,
      q = { x: o.x + (o.r + 1.4) * Math.sin(a), z: o.z + (o.r + 1.4) * Math.cos(a) }
    if (clear(q, nearby(q))) return q
  }
  assert.fail('Kein Zugang zu ' + o.title)
}
function setup() {
  const g = new Game({ spawns: [] })
  g.events.data.enabled = false
  const p = g.create('one', 'Mara'),
    messages = []
  const s = g.login('one', (m) => messages.push(m))
  function op(op, data = {}) {
    g.now += 180
    g.handle(s, { op, ...data })
  }
  function visit(o) {
    Object.assign(p, approach(o))
    op('act', { key: 0, id: o.id })
    if (o.type === 'venue') assert.equal(p.room?.venue, o.id, o.title)
  }
  p.bag.gold = 100
  return { g, p, s, messages, op, visit }
}
const station = (kind, i = 0) => venues.find((o) => o.kind === kind && o.station === i)

test('Known surface cells retain their world coordinates across migration, local cache and a second restart', () => {
  const old = Buffer.alloc(4050)
  for (let i = 0; i < old.length; i++) old[i] = (i * 311 + 47) % 256
  const cave = Buffer.alloc(800, 18).toString('base64')
  const db = new Game({ spawns: [], atlases: { x: { 0: old.toString('base64'), 500: cave } } }).db
  const next = Buffer.from(db.atlases.x[0], 'base64'),
    chart = chartFor({ x: 0, z: 0 })
  const fromCache = atlas(() => ({ getItem: () => old.toString('base64') }))({ id: 'x', x: 0, z: 0 })
  assert.deepEqual(Buffer.from(fromCache), next)
  assert.deepEqual(Buffer.from(expandMap(next)), next)
  assert.equal(chart.left, -684)
  for (let i = 0; i < 180 ** 2; i++)
    assert.equal(
      seen(next, indexAt(chart, (i % 180) * 4 - 358, Math.floor(i / 180) * 4 - 358)),
      seen(old, i),
    )
  assert.ok(!seen(next, indexAt(chart, -365, 0)))
  assert.equal(db.atlases.x[500], cave)
  assert.deepEqual(new Game(structuredClone(db)).db.atlases, db.atlases)
})

test('All seven settlements have working services. Shop doorsteps, signs and monument approaches are walkable.', () => {
  assert.equal(settlements.length, 7)
  assert.equal(wards.length, 11)
  for (const [i, t] of settlements.entries()) {
    assert.ok(town(t))
    for (const kind of ['post', 'forge', 'fish', 'baker', 'inn'])
      assert.ok(station(kind, i), kind + ' ' + t.name)
    assert.ok(
      objects.filter((o) => ['venue', 'district'].includes(o.type) && dist(o, t) < 65).length >= 12,
    )
  }
  for (const o of [...venues, ...signs, ...sights]) {
    const q = approach(o)
    if (o.type === 'venue') assert.ok(safe(q), o.title)
    assert.ok(model(o).geometry.attributes.position.array.every(Number.isFinite))
  }
  assert.ok(ports.every((p, i) => station('port', i) && safe(p) && safe(piers[i])))
})
test('Wayfinding uses the actual road network and shows nearby towns and ferry landings', () => {
  assert.ok(signs.length >= 25)
  const { visit, messages } = setup()
  for (const o of signs) {
    const destinations = directions(o)
    assert.equal(destinations.length, settlements.length + ports.length)
    for (const d of destinations) {
      assert.ok(d.distance > 0 && d.dir)
      assert.ok(d.points.every((p) => road(p.x, p.z) < 0))
      assert.ok(dist(d.points[0], o) < 6)
    }
    visit(o)
    assert.deepEqual(messages.at(-1), { panel: 'sign', shop: o.id })
  }
})
test('All 24 directions have a return trip, rotation, width for wheels or water under the keel and a protected landing', () => {
  assert.equal(lines.length, 24)
  for (const l of lines) {
    assert.ok(lines.some((r) => r.kind === l.kind && r.from === l.to && r.to === l.from))
    assert.ok(departures(station(l.kind, l.from)).includes(l))
    const { departure } = schedule(l, 130000)
    assert.ok(schedule(l, departure - 2000).open && !schedule(l, departure + 1).open)
    assert.ok(l.fare > 0 && l.duration >= 15000)
    let last
    for (let t = 0; t < l.duration; t += 20) {
      const p = journey(l, departure, departure + t)
      assert.ok(Number.isFinite(p.a))
      if (last) assert.ok(dist(p, last) < 0.27)
      last = p
      if (l.kind === 'port') assert.ok(bank(p.x, p.z) < -2, l.id)
      else assert.ok(road(p.x, p.z) < 0 && clear(p, nearby(p), 1.1), l.id)
    }
    assert.ok(safe(l.arrival) && clear(l.arrival, nearby(l.arrival)), l.id)
    assert.equal(journey(l, departure, departure + l.duration), undefined)
  }
})
for (const kind of ['post', 'port'])
  test(
    kind +
      ' validates origin, departure, payment and keeps passengers protected through reconnect and restart',
    () => {
      const { g, p, s, op, visit } = setup(),
        o = station(kind),
        l = departures(o)[0]
      const departure = schedule(l, g.now + 100000).departure
      const ticket = { item: l.id, departure }
      g.now = departure - 60000
      op('board', ticket)
      assert.equal(p.trip, undefined)
      visit(o)
      op('board', ticket)
      assert.equal(p.bag.gold, 100)
      g.now = departure - 15000
      op('board', { ...ticket, departure: departure - 1 })
      op('board', { ...ticket, item: lines.find((r) => r.kind !== kind).id })
      assert.ok(!p.trip)
      p.bag.gold = 0
      op('board', ticket)
      assert.ok(!p.trip)
      p.bag.gold = 100
      op('board', ticket)
      assert.ok(p.trip && !p.room)
      assert.equal(p.bag.gold, 100 - l.fare)
      op('board', ticket)
      op('move', { dx: 1, dz: 1 })
      op('act', { key: 1 })
      op('camp')
      g.hurt(p, 999, { type: 'wolf' })
      assert.equal(p.hp, 100)
      assert.equal(s.dx, 0)
      assert.ok(!p.death && !p.fire && safe(p))
      g.tick(0.05, departure + l.duration * 0.45)
      assert.ok(dist(journey(l, departure, g.now), p) < 0.01)
      assert.equal(g.snapshot(s).entities.find((q) => q.id === p.id).vehicle, kind)
      g.leave(s)
      assert.ok(!p.exposed)
      const restarted = new Game(structuredClone(g.db))
      restarted.now = departure + l.duration * 0.7
      const s2 = restarted.login('one', () => {})
      assert.ok(dist(s2.p, journey(l, departure, restarted.now)) < 0.01)
      restarted.tick(0.05, departure + l.duration + 100)
      assert.equal(s2.p.trip, undefined)
      assert.equal(s2.p.bag.gold, 100 - l.fare)
      assert.ok(dist(s2.p, l.arrival) < 0.01)
    },
  )
test('Specialist inventory, repair, shared interiors, inn, bedroom and the exit survive a reload', () => {
  const { g, s, p, op, visit } = setup()
  visit(station('baker'))
  const start = p.bag.bread
  op('buy', { item: 'bread' })
  op('buy', { item: 'sword' })
  assert.equal(p.bag.bread, start + 1)
  assert.equal(p.bag.sword, undefined)
  op('exit')
  visit(station('fish'))
  const n = p.bag.gold
  op('buy', { item: 'fish' })
  assert.equal(p.bag.fish, 1)
  const expectedReturn = sellPrice(p, 'fish')
  op('sell', { item: 'fish' })
  assert.equal(p.bag.fish, undefined)
  assert.equal(p.bag.gold, n - price.fish + expectedReturn)
  op('exit')
  p.wear = { starter: 27 }
  visit(station('forge'))
  op('mend', { item: 'starter' })
  assert.ok(!p.wear.starter)
  op('buy', { item: 'sword' })
  assert.equal(p.bag.sword, 1)
  op('buy', { item: 'sword4' })
  assert.ok(!p.bag.sword4)
  op('exit')
  visit(station('inn'))
  p.sp = 10
  p.hp = 10
  op('meal')
  assert.equal(p.hp, 100)
  assert.equal(p.sp, 100)
  assert.ok(sleep(g, s))
  g.leave(s, true)
  const after = new Game(structuredClone(g.db))
  const a = after.login('one', () => {})
  assert.equal(a.p.room.kind, 'inn')
  const door = a.p.room.door
  after.handle(a, { op: 'exit' })
  assert.equal(dist(door, a.p), 0)
  for (const kind of Object.keys(trades)) {
    const interior = houseInterior({ size: 1, x: 3000, venue: 'test', kind, items: {} })
    assert.ok(interior.attendant)
  }
})
test('Every discovery pays once per character, even across a save and rejoin', () => {
  const { p, op, g, s, visit } = setup()
  for (const o of sights) {
    op('act', { key: 0, id: o.id })
    visit(o)
    visit(o)
  }
  assert.equal(p.discoveries.length, 14)
  assert.equal(p.bag.gold, 100 + 14 * 12)
  g.leave(s)
  const after = new Game(structuredClone(g.db))
  const a = after.login('one', () => {})
  after.handle(a, { op: 'act', key: 0, id: sights.at(-1).id })
  assert.equal(a.p.bag.gold, p.bag.gold)
})
test('Wildlife occupies sparse regional groups. Migration keeps administrators’ choices and deleted points stay deleted.', () => {
  const g = new Game()
  const surface = g.db.spawns.filter((p) => !depthAt(p))
  assert.ok(surface.length < 480)
  for (const p of surface) {
    if (species[p.type].dmg) assert.ok(offRoad(p, 8) && !safe(p) && p.seconds >= 180, p.id)
    if (!p.rangeId) continue
    assert.ok(offRoad(p))
    if (fauna[p.type] && !fauna[p.type].aquatic) assert.equal(biome(p.x, p.z), fauna[p.type].habitat)
  }
  assert.ok(
    surface.filter(
      (m) => m.rangeId && surface.some((q) => m !== q && q.rangeId === m.rangeId && dist(m, q) < 22),
    ).length > 180,
  )
  for (const t of zones) assert.ok(!surface.some((p) => dist(p, t) < t.r && species[p.type].dmg))
  const edited = {
    ...surface.find((p) => p.type === 'wolf'),
    id: 'a2',
    version: 7,
    count: 3,
    seconds: 96,
  }
  const snapshot = new Game({
    spawns: [edited],
    landscapeVersion: 3,
    faunaVersion: 1,
    herdVersion: 1,
    waterFaunaVersion: 2,
    bastionVersion: 1,
    encounterVersion: 1,
    outposts: 1,
    labyrinthVersion: 2,
  }).db
  assert.deepEqual(snapshot.spawns, [edited])
  const saved = structuredClone(g.db)
  saved.spawns = saved.spawns.filter((p) => p.type !== 'wolf')
  assert.deepEqual(new Game(structuredClone(saved)).db.spawns, saved.spawns)
})
test('Mounted travel visuals stay finite at rest, on bends and in motion', () => {
  for (const vehicle of ['port', 'post']) {
    const m = hero('hero', 0, 'blade', '', { vehicle })
    for (const step of [0, 1, 2]) {
      m.animate(3 + step / 30, 0.8, 0, 0, 0, step / 2, step)
      m.updateMatrixWorld(true)
      m.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
    }
  }
})

test('Every timetable previews only direct destinations, even before boarding and with an empty purse', () => {
  const { p } = setup()
  p.bag.gold = 0
  const empty = () => ''
  for (const o of venues.filter((o) => departures(o).length)) {
    const routes = departures(o)
    p.room = { venue: o.id }
    const preview = (line, now) =>
      visitPanel({ me: p, now }, 'venue', o.id, empty, empty, empty, line.id)
    for (const line of routes) {
      const t = schedule(line, 185000).departure
      const before = preview(line, t - 48000)
      assert.doesNotMatch(before, /NaN|undefined/)
      assert.equal((before.match(/data-op="board"/g) || []).length, 1)
      assert.ok(before.includes('data-item="' + line.id + '" data-departure="' + t + '" disabled'))
      assert.equal((before.match(/data-route="/g) || []).length, routes.length * 2)
      assert.equal((before.match(/aria-pressed="true"/g) || []).length, 2)
      assert.ok(before.includes('data-route="' + line.id + '" aria-pressed="true"'))
      assert.ok(before.includes('→ ' + line.name))
      assert.ok(before.includes(Math.round(line.length) + ' m'))
      assert.match(before, /class="selected" points="/)
      assert.match(preview(line, t - 1500), line.id === 'post-0-3' ? />Einsteigen</ : />Gold fehlt</)
    }
  }
  assert.equal(p.trip, undefined)
  assert.equal(p.bag.gold, 0)
})

test('Bigger inns have reachable chairs, guests, all exits and a stage across all seven sites', async () => {
  const { seats, company, availableSeats, hall, innLayout, innStories, nextClue, guestName } =
    await import('../client/tavern.js')
  const { floorPlan, blueprints, layout, walkInside } = await import('../client/estate.js')
  assert.equal(seats.length, 27)
  assert.equal(company.length, 17)
  assert.deepEqual(company.slice(12).map(p => p.action), ['lute','drum','flute','fiddle','tambourine'])
  assert.equal(guestName(12, 0), 'Elva Sturm')
  assert.equal(company[13].id, 'patron13')
  assert.equal(availableSeats.length, 15)
  assert.equal(
    new Set(venues.filter((o) => o.kind === 'inn').flatMap((v) => company.map((_, i) => guestName(i, v.station))))
      .size,
    119
  )
  assert.equal(venues.filter((o) => o.kind === 'inn').length, 7)
  assert.ok(hall.d * hall.w > blueprints[2].w * blueprints[2].d * 1.8)
  const room = { venue: 'x', kind: 'inn', x: 200000, size: 2 }
  const items = layout(room)
  assert.equal(floorPlan(room), hall)
  assert.ok(availableSeats.some((s) => s.place === 'Tresen'))
  const reached = new Set(),
    pending = [[0, 6]]
  // Search the real walkable floor on a half-metre lattice, including the
  // bartender and the musicians behind their respective obstacles.
  const goals = items.filter((o) => o.r)
  for (let i = 0; i < pending.length; i++) {
    const [x, z] = pending[i],
      p = { room, x: x + room.x, z }
    for (const o of goals) if (dist(o, p) < 2.35 + o.r) reached.add(o)
    for (const [a, b] of [
      [0.5, 0],
      [0, 0.5],
      [-0.5, 0],
      [0, -0.5],
    ]) {
      const key = x + a + ',' + (z + b)
      if (reached.has(key)) continue
      const q = { ...p }
      walkInside(q, a, b)
      if (Math.abs(q.x - p.x - a) + Math.abs(q.z - p.z - b) < 0.001) {
        pending.push([x + a, z + b])
        reached.add(key)
      }
    }
  }
  assert.deepEqual(
    goals.filter((o) => !reached.has(o)),
    []
  )
  for (const chair of availableSeats) {
    const p = { room, x: chair.x + room.x, z: chair.z }
    walkInside(p, -Math.sin(chair.a) * 0.3, -Math.cos(chair.a) * 0.3)
    assert.ok(Math.hypot(p.x - room.x - chair.x, p.z - chair.z) > 0.21, 'must be able to leave ' + chair.id)
  }
  const scene = houseInterior(room)
  const roof = scene.getObjectByName('roof')
  scene.updateRoom({ x: room.x, y: 1.55, z: 0 }, 1, false)
  assert.ok(roof.visible)
  scene.updateRoom({ x: room.x, y: 12, z: 0 }, 2, true)
  assert.ok(!roof.visible)
  assert.ok(scene.getObjectByName('tap') && scene.getObjectByName('bandstand'))
  assert.equal(innLayout(0).filter((o) => o.type === 'patron').length, company.length)
  assert.ok(innStories.every((t, i) => nextClue({}, i).station === 0))
})

test('Only one visitor per inn seat, clear on movement, departure and logout', async () => {
  const { availableSeats } = await import('../client/tavern.js')
  const { g, s, p, op, visit } = setup()
  const seat = availableSeats[0]
  visit(station('inn'))
  const q = g.create('two', 'Rolf'),
    b = g.login('two', () => {})
  const enter = (i) => {
    g.now += 180
    Object.assign(q, approach(station('inn', i)))
    g.handle(b, { op: 'act', key: 0, id: station('inn', i).id })
    Object.assign(q, { x: q.room.x + seat.x, z: seat.z + 0.9 })
  }
  enter(0)
  const sit = () => op('act', { key: 0, id: seat.id })
  const other = () => {
    g.now += 180
    g.handle(b, { op: 'act', key: 0, id: seat.id })
  }
  sit()
  assert.equal(s.innSeat, undefined, 'must be in reach')
  Object.assign(p, { x: p.room.x + seat.x, z: seat.z + 0.86 })
  sit()
  assert.equal(s.innSeat, seat.id)
  assert.equal(g.snapshot(b).entities.find((e) => e.id === p.id).innSeat, seat.id)
  other()
  assert.ok(!b.innSeat)
  op('move', { dx: 0, dz: 0 })
  assert.equal(s.innSeat, seat.id, 'zero movement packets keep the seat')
  op('move', { dx: 0, dz: 1 })
  assert.ok(!s.innSeat)
  other()
  assert.equal(b.innSeat, seat.id)
  g.now += 180
  g.handle(b, { op: 'exit' })
  assert.ok(!b.innSeat)
  enter(1)
  other()
  sit()
  assert.equal(b.innSeat, seat.id)
  assert.equal(s.innSeat, seat.id, 'same chair in different inns')
  g.leave(s, true)
  const after = g.login('one', () => {})
  assert.ok(!after.innSeat)
  assert.equal(p.x, p.room.x)
  assert.equal(p.z, 5.85)
})

test('Both tavern mysteries require each named guest in person, persist clues and pay exactly once', async () => {
  const { innStories, nextClue } = await import('../client/tavern.js')
  const { innJournal, guideInn, journeyLabel, innDestination } = await import('../client/visits.js')
  for (const [i, tale] of innStories.entries()) {
    const { g, op, p, s, visit } = setup()
    g.handleOnboarding(s, { action: 'dismiss' })
    const start = p.bag.gold
    const button = (txt, op, item) => txt + ' ' + op + ' ' + item
    for (let j = 0; j < tale.steps.length; j++) {
      const clue = nextClue(p, i)
      assert.equal(clue.step, j)
      if (p.room) op('exit')
      guideInn(p, i)
      assert.ok(journeyLabel(p, g.now).includes(clue.name))
      const answer = () => op('innTale', { item: i + '.' + j })
      const talk = () => op('act', { key: 0, id: clue.id })
      visit(station('inn', (clue.station + 1) % 7))
      Object.assign(p, { x: p.room.x + clue.x, z: Math.max(-4.11, clue.z) })
      talk()
      answer()
      assert.equal(nextClue(p, i).step, j)
      op('exit')
      const here = station('inn', clue.station)
      assert.equal(innDestination(p).x, here.x)
      visit(here)
      talk()
      answer()
      assert.equal(innDestination(p).x, p.room.x + clue.x)
      assert.equal(nextClue(p, i).step, j)
      Object.assign(p, { x: p.room.x + clue.x, z: Math.max(-4.11, clue.z) })
      answer()
      assert.equal(nextClue(p, i).step, j)
      talk()
      assert.ok(
        visitPanel(g.snapshot(s), 'venue', clue.id, button, null, () => '', null).includes('innTale ' + i + '.' + j)
      )
      answer()
      answer()
      assert.equal(p.innTales[i], j + 1)
      assert.ok(visitPanel(g.snapshot(s), 'venue', clue.id, button, null, () => '', null).includes(clue.text))
      const saved = new Game(structuredClone(g.db))
      assert.equal(saved.db.players.one.innTales[i], j + 1)
    }
    assert.equal(nextClue(p, i), undefined)
    assert.ok(innJournal(p, button).includes('abgeschlossen'))
    assert.equal(p.bag.gold, start + tale.gold)
  }
})

test('Inn entrance, seats, stage conversation and old saves resolve the actual local floor in each town', async () => {
  const {innLayout} = await import('../client/tavern.js')
  for (let i=0;i<7;i++) {
    const {g,p,s,op,visit}=setup()
    visit(station('inn',i))
    assert.equal(p.room.station,i)
    assert.equal(g.snapshot(s).me.room.station,i)
    const list=innLayout(p.room.x,i)
    const singer=list.find(o=>o.id==='patron16')
    Object.assign(p,{x:singer.x,z:-1.16})
    op('act',{key:0,id:singer.id})
    assert.equal(s.innChat?.id,singer.id)
    const chair=list.find(o=>o.type==='stool' && o.place==='Tisch 5')
    Object.assign(p,{x:chair.x,z:chair.z+.83})
    op('act',{key:0,id:chair.id})
    assert.equal(s.innSeat,chair.id)
    assert.equal(p.x,chair.x)
    assert.equal(p.z,chair.z)
    g.leave(s,true)
    delete p.room.station
    const after=g.login('one',()=>{})
    assert.equal(p.room.station,i)
    assert.equal(p.x,p.room.x)
    assert.equal(p.z,5.85)
    g.now+=180
    g.handle(after,{op:'exit'})
    assert.ok(!p.room)
  }
})

test('Alle 105 Wirtshausplätze führen beim Aufstehen und Loslaufen auf einen begehbaren Weg zur Tür', async () => {
  const { innFor, innLayout } = await import('../client/tavern.js')
  const { walkInside } = await import('../client/estate.js')
  const { p, s, op, visit } = setup()
  for (let i = 0; i < 7; i++) {
    visit(station('inn', i))
    const { room } = p
    const plan = innFor(room)
    // Build paths back to the door once, then walk each route with real furniture collision.
    const paths = [{ x: 0, z: 9 }]
    const seen = new Set(['0,9'])
    for (const next of paths) {
      for (const [dx, dz] of [[0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]) {
        const x = next.x + dx, z = next.z + dz
        const key = x + ',' + z
        if (seen.has(key) || !plan.clear(x, z) || !plan.clear(x - dx / 2, z - dz / 2)) continue
        seen.add(key)
        paths.push({ x, z, next })
      }
    }
    const chairs = innLayout(room.x, i).filter(o => o.type === 'stool')
    assert.equal(chairs.length, 15)
    for (const chair of chairs) {
      const label = i + ' · ' + chair.place + ' · ' + chair.id
      const approach = paths.find(q => Math.hypot(q.x - (chair.x - room.x), q.z - chair.z) < 1.1)
      assert.ok(approach, label)
      for (const mode of ['stand', 'move']) {
        Object.assign(p, { x: room.x + approach.x, z: approach.z })
        op('act', { key: 0, id: chair.id })
        assert.equal(s.innSeat, chair.id, label)
        if (mode === 'stand') op('act', { key: 0, id: chair.id })
        else op('move', { dx: 1, dz: 0 })
        assert.ok(!s.innSeat, label)
        assert.ok(dist(p, chair) < 1.1 && plan.clear(p.x - room.x, p.z), label)
        const walker = { x: p.x, z: p.z, room }
        const start = paths.find(q => Math.hypot(q.x - (p.x - room.x), q.z - p.z) < 0.18)
        assert.ok(start, label)
        for (let point = start; point; point = point.next) {
          walkInside(walker, room.x + point.x - walker.x, point.z - walker.z)
          assert.ok(Math.hypot(walker.x - room.x - point.x, walker.z - point.z) < 0.001, label)
        }
      }
    }
    op('exit')
  }
})

test('Musikwunsch wird erst nach Bestätigung einmalig bezahlt und gilt nur für das eigene Wirtshaus', async () => {
  const {innPosition} = await import('../client/innPrograms.js')
  const {g,s,p,op,visit,messages} = setup()
  const origin = station('inn'), other = station('inn',1)
  const offer = {action:'offer',venue:origin.id,request:1,index:2,payment:'gold'}
  const ask = data => {
    messages.length=0
    op('band',{ ...offer,...data })
    return messages.find(m=>m.bandResult)?.bandResult
  }
  assert.equal(ask(),undefined)
  visit(origin)
  const period = innPrograms[0].reduce((ms, song) => ms + song.duration * 1000, 0)
  g.now = Math.ceil(g.now / period) * period + 10000
  assert.equal(ask({index:0}).status,'playing')
  assert.equal(ask({index:4}).status,'expired')
  assert.equal(ask({payment:'__proto__'}).status,'expired')
  assert.equal(ask({venue:other.id}),undefined)
  const cancelled=ask().ticket
  ask({action:'cancel'})
  assert.equal(ask({action:'confirm',ticket:cancelled}).status,'expired')
  const ticket=ask().ticket
  assert.ok(ticket)
  assert.equal(p.bag.gold,100)
  const confirm={action:'confirm',ticket,index:1,payment:'grain'}
  assert.equal(ask({...confirm,ticket:'wrong'}).status,'expired')
  assert.equal(ask(confirm).status,'done')
  assert.equal(p.bag.gold,95)
  const started=g.now
  assert.equal(ask(confirm).status,'expired')
  assert.equal(ask({index:3}).status,'busy')
  assert.equal(p.bag.gold,95)
  const guest=g.create('guest','Nele'), b=g.login('guest',()=>{})
  const enter = where => {
    g.now+=500
    Object.assign(guest,approach(where))
    g.handle(b,{op:'act',key:0,id:where.id})
  }
  enter(other)
  assert.ok(!g.snapshot(b).innShow)
  g.now+=500
  g.handle(b,{op:'exit'})
  enter(origin)
  const show=g.snapshot(s).innShow
  assert.deepEqual(g.snapshot(b).innShow,show)
  assert.deepEqual(innPosition(0,started+25000,show),{index:2,time:25})
  assert.deepEqual(innPosition(0,started+1000*innPrograms[0][2].duration,show),{index:3,time:0})
  assert.deepEqual(new Game(structuredClone(g.db)).db.innShows[0],show)
})

test('Bier für die Band, abgelaufene Angebote und konkurrierende Gäste in allen sieben Gaststuben', async () => {
  const {g,s,p,visit,op,messages} = setup()
  const other=g.create('guest','Nele'), out=[], b=g.login('guest',m=>out.push(m))
  other.bag.gold=90
  p.bag.grain=7
  for (let i=0;i<7;i++) {
    const inn=station('inn',i)
    visit(inn)
    Object.assign(other,approach(inn))
    g.handle(b,{op:'act',key:0,id:inn.id})
    const period=innPrograms[i].reduce((ms,song)=>ms+song.duration*1000,0)
    g.now=Math.ceil(g.now/period)*period+1000
    function offer(user,action='offer',ticket) {
      const buf=user===s?messages:out
      buf.length=0
      g.now+=180
      g.handle(user,{op:'band',venue:inn.id,request:i,action,ticket,index:1,payment:user===s?'grain':'gold'})
      return buf.find(m=>m.bandResult)?.bandResult
    }
    let ticket=offer(s).ticket
    op('exit')
    visit(inn)
    assert.equal(offer(s,'confirm',ticket).status,'expired')
    if (!i) {
      ticket=offer(s).ticket
      g.now+=46000
      assert.equal(offer(s,'confirm',ticket).status,'expired')
    }
    ticket=offer(s).ticket
    const stock=p.bag.grain
    p.bag.grain=0
    assert.equal(offer(s,'confirm',ticket).status,'empty')
    p.bag.grain=stock
    ticket=offer(s).ticket
    const rival=offer(b).ticket
    assert.equal(offer(s,'confirm',ticket).status,'done')
    assert.equal(offer(b,'confirm',rival).status,'busy')
    assert.equal(p.bag.grain||0,6-i)
    assert.equal(p.bag.gold,100)
    assert.equal(other.bag.gold,90)
    op('exit')
    g.handle(b,{op:'exit'})
  }
})

function bandTest() {
  const {g,s,p,visit,op,messages}=setup()
  const origin=station('inn')
  visit(origin)
  const period = innPrograms[0].reduce((ms, song) => ms + song.duration * 1000, 0)
  g.now = Math.ceil(g.now / period) * period + 10000
  p.bag.grain=10
  let request=0
  async function ask(data) {
    messages.length=0
    g.now+=1100
    await g.handle(s,{op:'band',venue:origin.id,request:++request,member:16,action:'talk',...data})
    return messages.find(m=>m.bandResult)?.bandResult
  }
  return {g,s,p,op,ask}
}

test('Die Band verhandelt über mehrere Runden. Titel, Gesangssprache und Preis werden verbindlich bestätigt',async()=>{
  const {g,s,p,ask}=bandTest()
  const prompts=[]
  const decisions=[
    {song:null,offer:'none',answer:'Was singt ihr in deiner Heimat?'},
    {song:5,offer:'beer',answer:'Das kennen wir!'},
    {song:'05 Ruf der weißen Eule',offer:'discount',answer:'Du stimmst die zweite Stimme an?'},
    {song:5,offer:'beer',answer:'Auf Englisch? Einverstanden.'},
  ]
  g.bandConverse=async messages=>{prompts.push(messages);return JSON.stringify(decisions.shift())}
  const intro=await ask({text:'Ich habe Heimweh.'})
  assert.equal(intro.ticket,undefined)
  assert.ok(intro.voice.endsWith('patron16'))
  const first=await ask({text:'Spielt den Ruf der weißen Eule aus Frostwacht.'})
  assert.match(first.line,/5 Bier/)
  assert.match(JSON.stringify(prompts[1]),/Heimweh/)
  const second=await ask({text:'Ich begleite euch auf der Flöte, zwei Runden?'})
  assert.equal(second.prices.grain,2)
  const third=await ask({text:'Könnt ihr es auf Englisch singen?'})
  assert.equal(third.sing,'en')
  assert.match(third.line,/Englisch · White Owl Calling – 2 Bier/)
  const change=await ask({action:'switch',ticket:third.ticket,payment:'gold'})
  assert.match(change.line,/10 Gold/)
  assert.equal(change.sing,'en')
  assert.equal((await ask({action:'confirm',ticket:second.ticket})).status,'expired')
  assert.ok(!g.db.innShows)
  const done=await ask({action:'confirm',ticket:change.ticket,sing:'de',payment:'grain',prices:{gold:0},song:'20'})
  assert.equal(done.status,'done')
  assert.equal(p.bag.gold,90)
  assert.equal(p.bag.grain,10)
  const show=g.snapshot(s).innShow
  assert.deepEqual(show,{start:g.now,index:1,guest:'05',sing:'en'})
  assert.equal((await ask({action:'confirm',ticket:change.ticket})).status,'expired')
  assert.ok(!JSON.stringify(g.db.innShows).includes('Heimweh'))
})

test('Ein Geschenk hat eine Pause je Gaststätte und die Band plaudert auch während des Wunschlieds',async()=>{
  const {g,p,ask}=bandTest()
  g.bandConverse=async()=>JSON.stringify({song:2,offer:'gift',answer:'Für dich!'})
  const result=await ask({text:'Heute wäre ihr Geburtstag.'})
  assert.match(result.line,/aufs Haus/)
  await ask({action:'confirm',ticket:result.ticket})
  assert.equal(p.bag.gold,100)
  assert.equal(p.bag.grain,10)
  const until=g.db.innShows[0].giftUntil
  assert.equal(until,g.now+900000)
  assert.equal((await ask({text:'Noch eins?'})).ticket,undefined)
  g.now+=180000
  g.bandConverse=async()=>JSON.stringify({song:4,offer:'gift',answer:'Ein Hoch auf dich.'})
  const next=await ask({text:'Und für mich?'})
  assert.equal(next.prices.grain,1)
  await ask({action:'confirm',ticket:next.ticket})
  assert.equal(p.bag.grain,9)
  assert.equal(g.db.innShows[0].giftUntil,until)
})

test('Abbruch, Verlassen, falsche Titel und Modellausfälle erzeugen keinen bezahlbaren KI-Wunsch',async()=>{
  const {g,s,p,op,ask}=bandTest()
  assert.equal((await ask({text:'Sing'})).status,'unavailable')
  for(const raw of ['nichts','{"song":76,"offer":"gift","answer":"Aha"}','{"song":4,"offer":"free","answer":"Aha"}']) {
    g.bandConverse=async()=>raw
    assert.equal((await ask({text:'Was singst du?'})).ticket,undefined)
  }
  for(const action of ['cancel','exit']) {
    let finish
    g.bandConverse=()=>new Promise(resolve=>{finish=resolve})
    const delayed=ask({text:'Spielt etwas.'})
    if (action==='exit') op('exit')
    else await ask({action:'cancel'})
    finish('{"song":3,"offer":"gift","answer":"Gerne!"}')
    assert.equal(await delayed,undefined)
    assert.equal(s.bandQuote,undefined)
  }
  assert.equal(g.db.innShows,undefined)
  assert.equal(p.bag.gold,100)
})

test('Neue Waldlichtungen verteilen rund 20 % mehr Gegner auf freies Land und bleiben einmalig', async()=>{
  const {landEnemy,fillWilderness}=await import('../server/wilderness.js')
  const g=new Game()
  const added=p=>p.id.startsWith('glade-')
  const before=g.db.spawns.filter(p=>!added(p))
  const extra=g.db.spawns.filter(added)
  const count=points=>points.reduce((n,p)=>n+p.count,0)
  assert.equal(count(extra),Math.round(count(before.filter(landEnemy))*.2))
  assert.ok(g.mobs.length<=1200)
  assert.equal(new Set(extra.map(p=>biome(p.x,p.z))).size,6)
  for(const p of extra){
    assert.ok(landEnemy(p)&&offRoad(p,18)&&!safe(p)&&bank(p.x,p.z)>=4)
    assert.ok(g.db.spawns.every(q=>q===p||!landEnemy(q)||dist(p,q)>=24))
  }
  const db={spawns:structuredClone(before),homes:[]}
  fillWilderness(db)
  assert.deepEqual(db.spawns,g.db.spawns)
  db.spawns.pop()
  const changed=structuredClone(db)
  fillWilderness(db)
  assert.deepEqual(db,changed)
})

test('Wegweiser zeigen für jede Abzweigung das nächste Ziel entlang der Straße', async()=>{
  const {exits,signText}=await import('../client/wayfinding.js')
  assert.ok(signs.some(sign=>town(sign)?.name==='Goldhain'))
  for(const sign of signs) {
    const all=directions(sign)
    const local=(town(sign)||town(sign.junction))?.name
    assert.equal(all.filter(r=>r.name==='Zentrum').length,local ? 1 : 0)
    if (local) assert.ok(!all.some(r=>r.name.split(' · ')[0]===local))
    const rows=exits(sign.id)
    assert.equal(rows.length,new Set(all.map(d=>d.dir)).size)
    assert.ok(rows.length)
    for(const row of rows){
      const closest=all.find(d=>d.dir===row.dir)
      assert.equal(row.name,closest.name)
      assert.equal(row.distance,closest.distance)
      assert.ok(signText(sign.id,row.bearing).includes('↑ '+row.name))
      assert.ok(signText(sign.id,row.bearing+Math.PI).includes('↓ '+row.name))
    }
  }
})

test('Kartendetails treffen versetzte Symbole, Namen und 3D-Bauten getrennt und verlieren alte Ziele beim Neuzeichnen',async()=>{
  const {beginDetails,placesAt,describe}=await import('../client/mapDetails.js')
  const c={width:900,height:900}
  const record=beginDetails(c,x=>x+100,z=>z+200,false,()=>undefined)
  const p={x:22,z:31}
  record(p,'town','Lichtfurt',15,122,203,{type:'town',id:'Lichtfurt'},65)
  record(p,'return','Brann',17,125,203)
  record({x:-210,z:0},'npc','Unsichtbar')
  assert.equal(placesAt(c,175,203,10)[0].title,'Lichtfurt')
  const hits=placesAt(c,125,203,12)
  assert.equal(hits.length,2)
  assert.match(describe(hits[0],{x:0,z:0}).text,/abgeben/)
  assert.equal(hits[1].action.type,'town')
  c.land={bounds:[{o:{type:'tree',x:20,z:0},left:20,top:50,right:54,bottom:85}]}
  assert.equal(placesAt(c,36,81,10)[0].kind,'tree')
  c.land=null
  beginDetails(c,x=>x,z=>z,false,()=>undefined)
  assert.deepEqual(placesAt(c,125,203,12),[])
})

test('Holzwegweiser haben pro Straßenrichtung ein Brett, einseitige Schrift und antippbare Spitzen', async () => {
  const { exits, signBoards, boardHit } = await import('../client/wayfinding.js')
  const { letteringGeometry } = await import('../client/signBoards.js')
  const T = await import('../client/vendor/three.module.min.js')
  const material = new T.MeshBasicMaterial()
  for (const post of signs) {
    const rows = exits(post.id)
    const boards = signBoards(post.id)
    assert.equal(boards.length, rows.length)
    const ink = new T.Mesh(letteringGeometry(boards), material)
    const wood = model(post)
    assert.equal(model(post).geometry, wood.geometry)
    for (const [i, board] of boards.entries()) {
      const row = rows[i]
      assert.equal(board.name + (board.port ? ' · Hafen' : ''), row.name)
      assert.equal(board.distance, row.distance)
      const tip = board.point(1, 0)
      assert.ok(Math.abs(tip.x - Math.sin(row.bearing)) < 1e-6)
      assert.ok(Math.abs(tip.z - Math.cos(row.bearing)) < 1e-6)
      const front = new T.Vector3(Math.sin(board.yaw), 0, Math.cos(board.yaw))
      const face = board.point(0.39, 0.207)
      const center = new T.Vector3(face.x, board.y, face.z)
      const ray = new T.Raycaster(center.clone().add(front), front.clone().negate())
      const textHit = ray.intersectObject(ink)[0]
      assert.ok(textHit)
      assert.ok(ray.intersectObject(wood)[0].distance > textHit.distance)
      ray.set(center.clone().sub(front), front)
      assert.equal(ray.intersectObject(ink).length, 0)
      const project = (x, z, y) => ({ x: (x - post.x) * 100, y: y * 100, scale: 100 })
      const end = board.point(1.86, 0.15)
      assert.ok(boardHit(post, end.x * 100, board.y * 100, project) < 1)
      assert.ok(boardHit(post, 400, board.y * 100, project) > 1)
    }
    ink.geometry.dispose()
  }
  material.dispose()
})
