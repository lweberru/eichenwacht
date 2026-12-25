import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { places, troupe, tables, views, pillars, bar, move, clear } from '../client/hirsch/plan.js'
import { seats, company, availableSeats } from '../client/tavern.js'

test('Lichtfurt study preserves every player seat, story guest and musician', () => {
  assert.equal(places.length, seats.length)
  assert.deepEqual(
    troupe.map((p) => [p.id, p.seat, p.action]),
    company.map((p) => [p.id, p.seat, p.action])
  )
  assert.equal(places.filter((p, i) => !troupe.some((g) => g.seat === i)).length, 15)
  for (const [i, p] of places.entries()) {
    assert.equal(p.place, seats[i].place)
    const [x, z] = i < 7 ? [bar.x, bar.z] : tables[Math.floor((i - 7) / 4)]
    assert.ok(Math.cos(p.a) * (z - p.z) + Math.sin(p.a) * (x - p.x) > 1.45)
    assert.ok(!clear(p.x, p.z))
    for (const q of places.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > 0.78)
  }
  for (const file of ['sudkessel', 'hirsch']) {
    const model = readFileSync(new URL('../client/hirsch/' + file + '.glb', import.meta.url))
    assert.equal(model.toString('ascii', 0, 4), 'glTF')
    assert.equal(model.readUInt32LE(8), model.length)
  }
})

test('All five views and all available places connect to the front door on foot', () => {
  const queue = [[0, 90]],
    seen = new Set()
  for (let n = 0; n < queue.length; n++) {
    const [x, z] = queue[n]
    for (const [i, j] of [
      [x + 1, z],
      [x - 1, z],
      [x, z + 1],
      [x, z - 1],
    ]) {
      const key = i + ',' + j
      if (seen.has(key)) continue
      seen.add(key)
      if (clear(i / 10, j / 10)) queue.push([i, j])
    }
  }
  function near(x, z, r) {
    return queue.some(([u, v]) => (x - u / 10) ** 2 + (z - v / 10) ** 2 < r * r)
  }
  for (const [name, [x, z]] of Object.entries(views)) {
    assert.ok(clear(x, z) && near(x, z, 0.1), name)
  }
  assert.ok(near(0, -8.56, 0.25), 'The two standing guests leave room to reach the rear window')
  for (const seat of availableSeats) {
    const p = places[Number(seat.id.slice(5))]
    assert.ok(near(p.x, p.z, 1.3), seat.id)
  }
  for (const [x, z] of [...tables, ...pillars, [bar.x, bar.z], [4, -4], [-12, 0.6]]) assert.ok(!clear(x, z))
})

test('Movement slides along the stage and cannot cross a counter on a slow frame', () => {
  const p = { x: bar.x + 0.87, z: 0.25 }
  assert.ok(clear(p.x, p.z))
  move(p, 0, -12)
  assert.ok(p.z > bar.z + bar.radius && clear(p.x, p.z))
  const q = { x: 4, z: 0 }
  move(q, 0.82, -7)
  assert.ok(q.z > -1.65 && q.x > 4.8 && clear(q.x, q.z))
})
