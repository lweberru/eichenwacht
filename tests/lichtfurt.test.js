import { test } from 'node:test'
import assert from 'node:assert/strict'
import { objects } from '../client/world.js'
import { lanes } from '../client/streets.js'
import { river } from '../client/land.js'
import { blocks, plots, paths, gardens, gateways, free, stops } from '../client/lichtfurtPlan.js'

test('Lichtfurt erhält alle Hauskennungen und gemeinsam bebaute Giebel', () => {
  const ids = new Set(plots.map((p) => p.id))
  assert.equal(ids.size, 31)
  for (const id of ids)
    assert.ok(
      objects.some((o) => o.id === id),
      id,
    )
  const rows = plots.filter((p) => p.row)
  assert.equal(rows.length, 12)
  for (const p of rows) {
    for (const side of [-1, 1]) {
      const neighbour = rows.find((q) => q.z === p.z && Math.abs(q.x - p.x - side * p.width) < 0.001)
      assert.equal(!!neighbour, side * (p.south ? 1 : -1) < 0 ? p.joinLeft : p.joinRight)
    }
  }
  let joined = 0
  for (const a of blocks)
    for (const b of blocks) {
      if (a === b || !ids.has(b.id)) continue
      const w = (a.width + b.width) / 2 - Math.abs(a.x - b.x)
      const d = (a.depth + b.depth) / 2 - Math.abs(a.z - b.z)
      if (w < 0.001 || d < 0.001) continue
      assert.ok(
        a.id === 'wall' && d < 0.14 && rows.some((p) => p.id === b.id && p.south),
        a.id + ' / ' + b.id,
      )
      joined++
    }
  assert.equal(joined, 3)
})

test('Kutschenwege der Spielwelt und gepflasterte Straßen bleiben frei', () => {
  const routes = lanes.filter((l) => l.kind === 'road' && l.city === 0)
  assert.ok(routes.length > 10)
  function check(p, r) {
    const steps = Math.ceil(Math.hypot(p.u - p.x, p.v - p.z) * 8)
    for (let i = 0; i <= steps; i++) {
      const x = p.x + ((p.u - p.x) * i) / steps,
        z = p.z + ((p.v - p.z) * i) / steps
      assert.ok(free(x, z, r), x + ' / ' + z)
    }
  }
  for (const p of routes) check(p, 1.23)
  for (const p of paths.filter((p) => p.width >= 2)) check(p, 0.35)
  assert.ok(!free(river(3), 0.12))
  assert.ok(!free(river(3), 5.88))
  assert.ok(!free(river(-10), -10))
})

test('Markt, beide Seiten aller Tore, Gartenwege und Hausfronten sind zu Fuß verbunden', () => {
  const key = (x, z) => Math.round(x * 2) * 256 + Math.round(z * 2)
  const queue = [[0, 0]],
    seen = new Set([key(0, 0)])
  for (const [x, z] of queue)
    for (const [u, v] of [
      [x + 0.5, z],
      [x - 0.5, z],
      [x, z + 0.5],
      [x, z - 0.5],
    ]) {
      const k = key(u, v)
      if (seen.has(k) || !free(u, v)) continue
      seen.add(k)
      queue.push([u, v])
    }
  const reach = (x, z) => assert.ok(free(x, z) && seen.has(key(x, z)), x + ' / ' + z)
  for (const p of stops) reach(p.x, p.z)
  assert.equal(gateways.length, 11)
  assert.equal(gateways.filter((g) => g.width >= 5).length, 4)
  for (const { x, z, horizontal, width } of gateways)
    for (let i = -1.25; i <= 1.25; i += 0.25) {
      const u = horizontal ? x : x + i,
        v = horizontal ? z + i : z
      reach(u, v)
      assert.ok(free(u, v, width >= 5 ? 1.23 : 0.45))
    }
  assert.equal(gardens.length, 4)
  for (const { x, gate, front, back, half, sign } of gardens) {
    assert.ok(!free(x + half, front))
    assert.ok(!free(x, back))
    for (let i = -1; i <= 2; i += 0.25) reach(gate, front - sign * i)
  }
  for (const p of plots) reach(p.x, p.z + (p.south ? 1 : -1) * (p.depth / 2 + 0.8))
})

test('Die 3D-Mauer hat eingetiefte Bruchstellen und verschieden hohe Zinnen bei gleichbleibendem Grundriss', async () => {
  const { masonry } = await import('../client/lichtfurtMauer.js')
  const { walls } = await import('../client/lichtfurtPlan.js')
  const blocks = []
  const builder = masonry((color, x, y, z, w, h, d, yaw, angle, shape) => {
    if (shape) blocks.push([x, y, z, w, h, d, yaw, angle, shape])
  })
  for (const wall of walls) builder.curtain(wall)
  assert.equal(new Set(blocks.map((b) => b[8])).size, 3)
  for (const shape of builder.shapes) {
    shape.computeBoundingBox()
    assert.ok(shape.boundingBox.max.z > 0.49 && shape.boundingBox.min.z < -0.49)
    assert.ok(shape.attributes.position.array.every(Number.isFinite))
  }
  assert.ok(blocks.every((b) => b[3] > 0 && b[4] > 0 && b[5] > 0))
  assert.ok(blocks.some((b) => b[1] < 3.56 && b[5] < 0.7))
  assert.ok(blocks.some((b) => b[1] > 3.8 && b[4] > 0.6))
  assert.ok(blocks.some((b) => b[1] > 3.8 && b[4] < 0.5))
})

test('Die Übungsplätze vor dem Nordtor bieten geschützte Bahnen mit freier Sicht und Kugelfang', async () => {
  const { instructors, ranges, practiceTargets } = await import('../client/martialGrounds.js')
  const { clearShot } = await import('../client/cover.js')
  const { clear, nearby, safe } = await import('../client/world.js')
  const { ground } = await import('../client/relief.js')
  const { runeStations } = await import('../client/runeLore.js')
  for (const p of [...instructors, ...runeStations]) {
    assert.ok(safe(p) && clear(p, nearby(p), 0.9), p.name)
  }
  assert.deepEqual(
    ranges.map((o) => o.length),
    [12, 30],
  )
  for (const [i, target] of practiceTargets.entries()) {
    const { length, half, alongZ } = ranges[i]
    function point(d, v = 0) {
      return { x: target.x + (alongZ ? v : d), z: target.z + (alongZ ? d : v) }
    }
    for (let d = 0; d <= length; d += 0.5)
      for (let v = -half; v <= half; v += 0.5) {
        const p = point(d, v)
        assert.ok(safe(p) && clear(p, nearby(p), 0.42), JSON.stringify(p))
        assert.equal(ground(p.x, p.z), 0)
      }
    assert.ok(clearShot({}, point(length), target))
    assert.ok(!clearShot({}, point(length), point(-3)))
    assert.ok(!clear(point(-1.6), nearby(target)))
  }
})

test('Die Spielwelt verwendet jeden Bauplatz genau einmal und hält alle Durchgänge frei', async () => {
  const { districts } = await import('../client/townPlans.js')
  const { clear, nearby, town } = await import('../client/world.js')
  const { clearShot } = await import('../client/cover.js')
  const ids = new Set()
  assert.equal(districts.length, 10)
  for (const group of districts)
    for (const plot of group.plots) {
      assert.ok(!ids.has(plot.id))
      ids.add(plot.id)
      const o = objects[Number(plot.id.slice(1))]
      assert.equal(o.parcel, plot)
      const p = { x: o.x + Math.sin(o.a) * (o.r + 0.71), z: o.z + Math.cos(o.a) * (o.r + 0.71) }
      assert.ok(town(p) && clear(p, nearby(p), 0.39), plot.id)
    }
  assert.equal(ids.size, 249)
  for (const { x, z, horizontal, width } of gateways) {
    const p = { x, z },
      dx = horizontal ? 0 : 1,
      dz = horizontal ? 1 : 0
    assert.ok(clear(p, nearby(p), width >= 5 ? 1.23 : 0.45))
    assert.ok(clearShot({}, { x: x - dx, z: z - dz }, { x: x + dx, z: z + dz }))
  }
  assert.ok(!clearShot({}, { x: -6, z: -16 }, { x: -6, z: -19 }))
})

test('Wiederanmeldung und Ladenausgang setzen die Figur auf eine freie Stelle im selben Ort', async () => {
  const { Game } = await import('../server/game.js')
  const { streetExit } = await import('../server/visits.js')
  const { clear, nearby, dist } = await import('../client/world.js')
  const g = new Game({ spawns: [] })
  const p = g.create('rejoin', 'Alva')
  const shop = objects[42]
  Object.assign(p, { x: shop.x, z: shop.z })
  g.login('rejoin', () => {})
  for (const q of [p, streetExit({ x: 0, z: 0 }, [], shop)]) {
    assert.ok(clear(q, nearby(q)))
    assert.ok(dist(q, shop) < 8)
  }
})

test('Nur Außenzeilen tragen Zinnen, die Wege hinter Innenzeilen bleiben frei', async () => {
  const { districts } = await import('../client/townPlans.js')
  const { clear, nearby } = await import('../client/world.js')
  const { clearShot } = await import('../client/cover.js')
  const counts = []
  for (const { plots, walls } of districts) {
    let count = 0
    for (const p of plots.filter(p => p.row)) {
      const out = p.south ? -1 : 1
      const x = p.x, z = p.z + out * 3.29
      const wall = walls.some(w => w.x < x && x < w.u && Math.abs(w.z - z) < 0.02)
      const over = { x: x - 0.45, z }, back = { x: x + 0.45, z }
      assert.equal(clear({ x, z }, nearby({ x, z }), 0.2), !wall, p.id)
      assert.equal(clearShot({}, over, back), !wall, p.id)
      if (!wall) continue
      count++
      assert.ok(!plots.some(q => (q.z - p.z) * out > 0 && Math.abs(q.x - x) < (q.width + p.width) / 2 - 0.01), p.id)
    }
    counts.push(count)
  }
  assert.deepEqual(counts, [3, 6, 3, 6, 3, 0, 0, 0, 0, 0])
  for (const [x, z] of [[23, -4], [23, 12], [35, -17.48]]) {
    assert.ok(clear({ x, z }, nearby({ x, z }), 0.2))
    assert.ok(clearShot({}, { x: x - 0.5, z }, { x: x + 0.5, z }))
  }
})
