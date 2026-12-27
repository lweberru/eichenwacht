import test from 'node:test'
import assert from 'node:assert/strict'
import { model } from '../client/models.js'
import { buildingKeyFor } from '../client/realisticWorld.js'
import { pavement } from '../client/pavement.js'
import { Game } from '../server/game.js'
import { visit, service } from '../server/visits.js'
import { objects, markets, castle, nearby, localObjects, clear, dist, town } from '../client/world.js'
import { settlements, zones, ports, venues } from '../client/provinces.js'
import { road } from '../client/land.js'
import { lines } from '../client/routes.js'
import { pavingAt, plazas, lanes, park, margin } from '../client/streets.js'
import { traders } from '../client/quests.js'

test('All seven councils, working markets and the palace garden have visible, walkable squares', () => {
  assert.equal(markets.length, 7)
  assert.equal(traders.length, 7)
  assert.equal(plazas.length, 14)
  const halls = objects.filter((o) => o.type === 'hall')
  assert.equal(halls.length, 7)
  for (const [i, t] of settlements.entries()) {
    assert.equal(halls[i].title, 'Rathaus von ' + t.name)
    assert.equal(buildingKeyFor(halls[i]), 'house-tall')
    const square = plazas.find((s) => s.city === i && s.kind === 'council')
    assert.ok(dist(square, halls[i]) < square.r + halls[i].r + 1)
    assert.ok(clear(square, nearby(square)))
    assert.equal(pavingAt(t.x, t.z).kind, 'market')
    assert.equal(pavingAt(markets[i].x, markets[i].z).kind, 'market')
    assert.equal(traders[i].market, markets[i])
    assert.ok(clear(traders[i], nearby(traders[i])))
    assert.equal(traders[i].city, t.name)
  }
  assert.equal(objects.filter((o) => o.type === 'parterre' && o.z > castle.z && dist(o, park) < 8).length, 4)
  assert.ok(objects.some((o) => o.type === 'fountain' && dist(o, park) < 0.01))
  for (const o of objects.filter((o) => ['hall', 'parterre', 'seat', 'fountain'].includes(o.type))) {
    const m = model(o)
    m.setHour?.(9.25)
    m.updateMatrixWorld(true)
    m.traverse((child) => {
      assert.ok(child.matrixWorld.elements.every(Number.isFinite))
      assert.ok(child.geometry.attributes.position.array.every(Number.isFinite))
    })
  }
  for (const p of [park, ...settlements]) {
    const m = pavement(Math.floor(p.x / 18) * 18, Math.floor(p.z / 18) * 18)
    assert.ok(m.receiveShadow)
    for (const a of Object.values(m.geometry.attributes)) assert.ok(a.array.every(Number.isFinite))
    assert.ok(m.geometry.index.array.every((v) => v < m.geometry.attributes.position.count))
    m.geometry.dispose()
  }
})

test('All neighbourhoods have verge lanterns, clear respawns and unobstructed streets', () => {
  const lights = objects.filter((o) => o.type === 'lamp')
  for (const t of zones) {
    assert.ok(clear(t, nearby(t)), t.quarter || t.name)
    assert.ok(lights.filter((l) => dist(l, t) < t.r).length >= 2, t.quarter || t.name)
  }
  for (const o of lights) assert.ok(pavingAt(o.x, o.z, 0.5), o.id)
  for (const s of lanes.filter((l) => l.kind !== 'door')) {
    for (let d = 0; d <= s.length; d += 0.3) {
      const p = { x: s.x + s.dx * d, z: s.z + s.dz * d }
      assert.ok(clear(p, nearby(p)), JSON.stringify(p))
    }
  }
  for (const o of objects.filter((o) => ['tree', 'rock', 'cache', 'herb', 'fence'].includes(o.type)))
    assert.ok(!pavingAt(o.x, o.z), o.id)
})

test('Post roads and lanes clear the frontages in every settlement', () => {
  const paths = lanes.filter(s => s.kind !== 'door')
  for (const o of objects.filter(o => ['venue', 'inn', 'hall', 'district', 'tailor', 'stall', 'well'].includes(o.type))) {
    for (const s of paths) {
      if(!o.parcel) assert.ok(margin(s,o.x,o.z)>=o.r, o.id+' '+s.kind)
      else if(margin(s,o.x,o.z)<8) {
        // Use the physical envelope at the lane centre, including the corners of long houses.
        const body=s.kind==='road'?1.23:.45
        for(let d=0;d<s.length;d+=.15)
          assert.ok(clear({x:s.x+d*s.dx,z:s.z+d*s.dz},[o],body,true),o.id+' '+s.kind)
      }
    }
  }
  assert.equal(objects[18592].type, 'cache')
  assert.equal(objects[18785].type, 'rescueOrder')
})

test('Both coach routes run under the gate, with solid piers on either side', () => {
  for (const [title, a, b] of [['Adlertor', 4, 3], ['Frosttor', 1, 0]]) {
    const gate = objects.find(o => o.title === title)
    const dx = Math.sin(gate.a), dz = Math.cos(gate.a)
    const at = (u, v) => ({ x: gate.x + u * dz + v * dx, z: gate.z - u * dx + v * dz })
    assert.equal(pavingAt(gate.x, gate.z).kind, 'road')
    for (const sign of [-1, 1]) {
      const pier = at(sign * 3.4, 0)
      assert.ok(!clear(pier, nearby(pier)), title)
      const edge = at(sign * 1.9, 0)
      assert.ok(clear(edge, nearby(edge)), title)
    }
    for (const [from, to] of [[a, b], [b, a]]) {
      const { path } = lines.find(l => l.id === 'post-' + from + '-' + to)
      const crossing = path.filter(p => dist(p, gate) < 3)
      assert.ok(crossing.length > 10 && crossing.some(p => dist(p, gate) < 0.25), title)
      for (const p of crossing) {
        assert.ok(clear(p, nearby(p), 1.23), title)
        assert.ok(Math.abs((p.x - gate.x) * dz - (p.z - gate.z) * dx) < 0.5, title)
      }
    }
  }
})

// Flood-fill only the surfaced network, never crossing a garden or a house.
function reachable(t) {
  const queue = [{ x: t.x, z: t.z }],
    seen = new Set(),
    reached = new Set()
  for (const p of queue) {
    for (const o of localObjects(p, 10)) if (dist(p, o) <= o.r + 1.6) reached.add(o)
    for (const [x, z] of [
      [p.x - 0.5, p.z],
      [p.x + 0.5, p.z],
      [p.x, p.z - 0.5],
      [p.x, p.z + 0.5],
    ]) {
      const key = 2 * x * 4096 + 2 * z
      if (seen.has(key) || Math.hypot(x - t.x, z - t.z) > 80) continue
      seen.add(key)
      const q = { x, z }
      if ((pavingAt(x, z) || road(x, z) < 0) && clear(q, nearby(q))) queue.push(q)
    }
  }
  return reached
}

test('A walk from the market reaches every service and house along roads and lanes', () => {
  const reached = [...settlements, ...ports.slice(1)].map(reachable)
  for (const v of venues) {
    const i = v.harbor ? v.harbor + 6 : v.kind === 'port' ? (v.station ? v.station + 6 : 2) : v.station
    assert.ok(reached[i].has(v), v.id + ' ' + v.title)
  }

  assert.equal(objects.filter((o) => o.type === 'district').length, 172)
  for (const o of objects.filter((o) =>
    ['district', 'tailor', 'hall', 'stall', 'well', 'palace', 'parterre', 'seat', 'fountain'].includes(o.type)
  )) {
    assert.ok(
      reached.some((r) => r.has(o)),
      o.id
    )
  }
  for (const o of objects.filter((o) => ['district', 'venue', 'hall'].includes(o.type))) {
    const q = { x: o.x + Math.sin(o.a) * (o.r + 0.71), z: o.z + Math.cos(o.a) * (o.r + 0.71) }
    assert.ok(pavingAt(q.x, q.z), o.id)
    assert.ok(clear(q, nearby(q)), o.id)
  }
})

test('Old logins stay local and a relocated shop still returns visitors to its door', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('old', 'Tessa')
  const t = settlements[3]
  const hall = objects.find((o) => o.type === 'hall' && o.style === 3)
  Object.assign(p, { x: hall.x, z: hall.z })
  const s = g.login('old', () => {})
  assert.equal(town(p)?.name, t.name)
  assert.ok(clear(p, nearby(p)))
  const shop = venues.find((o) => o.kind === 'post' && o.station === 3)
  visit(g, s, shop)
  assert.equal(p.room.venue, shop.id)
  // Original post by the eastern parterre, no longer a valid exit.
  p.room.door = { x: -133, z: 219 }
  service(g, s, { op: 'exit' }, shop)
  assert.ok(!p.room)
  assert.ok(dist(p, shop) < shop.r + 2)
  assert.ok(clear(p, nearby(p)))
})
