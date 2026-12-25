import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { places, troupe, tables, views, pillars, bar, move, clear } from '../client/hirsch/plan.js'
import { seats, company, availableSeats } from '../client/tavern.js'
import { finishes } from '../client/hirsch/finishes.js'
import { landmarks, expression } from '../client/hirsch/expressions.js'
import { avatarProfile } from '../client/avatarColors.js'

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

test('Inn textures and copper coordinates are present on the exported model', () => {
  for (const [material, [w, h]] of Object.entries(finishes)) {
    assert.equal(w === 0, h === 0)
    const file = material === 'wax' ? 'cloth' : material
    const data = readFileSync(new URL('../client/hirsch/' + file + '.webp', import.meta.url))
    assert.equal(data.toString('ascii', 8, 12), 'WEBP')
    assert.equal(data.readUInt32LE(4) + 8, data.length)
  }
  const bytes = readFileSync(new URL('../client/hirsch/sudkessel.glb', import.meta.url))
  const model = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)))
  const copper = model.meshes.flatMap((m) => m.primitives).find((p) => model.materials[p.material].name === 'Kupfer')
  const uv = model.accessors[copper.attributes.TEXCOORD_0]
  assert.equal(uv.type, 'VEC2')
  const data = model.bufferViews[uv.bufferView]
  const start = 28 + bytes.readUInt32LE(12) + (data.byteOffset || 0) + (uv.byteOffset || 0)
  assert.ok(
    Array.from({ length: uv.count }, (_, i) => bytes.readFloatLE(start + i * (data.byteStride || 8))).some(
      (u) => u >= 4
    )
  )
})

test('Independent eyelids preserve the singer’s mouth animation and the patrons’ face landmarks', () => {
  assert.deepEqual(landmarks(avatarProfile('elf-mage-f')).toArray(), [21, 86, 18, 125])
  assert.deepEqual(landmarks(avatarProfile('ranger')).toArray(), [21, 101, 18, 147])
  assert.deepEqual(landmarks(avatarProfile('orc-mage-f')).toArray(), [21, 90, 26, 131])
  function face(i) {
    const material = {
      name: 'Mat_Face',
      customProgramCacheKey: () => 'voice',
      onBeforeCompile: (s) => (s.uniforms.vowel = { value: 0.5 }),
    }
    const tick = expression({ traverse: (visit) => visit({ material }) }, { look: { race: 1, gender: 1 } }, i)
    const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' }
    material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.vowel.value, 0.5)
    return { tick, pose: shader.uniforms.expression.value }
  }
  const a = face(0),
    b = face(1)
  a.tick(2.686)
  b.tick(2.686)
  assert.equal(a.pose.x, 1)
  assert.equal(b.pose.x, 0)
  a.tick(2.9)
  assert.equal(a.pose.x, 0)
})

test('All seven rooms connect their five viewpoints, counter, exits, guests and free seats', async () => {
  const { inns, innLayout } = await import('../client/tavern.js')
  assert.equal(new Set(inns.map((p) => JSON.stringify(p.tables))).size, 7)
  for (const plan of inns) {
    const queue = [[0, 6]],
      seen = new Set(),
      h = 0.25
    assert.ok(plan.clear(0, 5.85))
    for (const [x, z] of queue)
      for (const [a, b] of [
        [x + h, z],
        [x - h, z],
        [x, z + h],
        [x, z - h],
      ])
        if (!seen.has(a + ',' + b) && plan.clear(a, b)) {
          queue.push([a, b])
          seen.add(a + ',' + b)
        }
    const reachable = (x, z, r) => queue.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < r * r)
    for (const [name, [x, z]] of Object.entries(plan.views))
      assert.ok(plan.clear(x, z) && reachable(x, z, 0.3), plan.station + ' ' + name)
    const items = innLayout(0, plan.station)
    assert.equal(items.filter((o) => o.type === 'stool').length, 15)
    for (const o of items) {
      if (o.r) assert.ok(reachable(o.x, o.z, 2.35 + o.r), plan.station + ' ' + o.title)
      if (o.type !== 'stool') continue
      const origin = 20000
      assert.ok(
        Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some((angle) => {
          const p = { x: origin + o.x, z: o.z }
          plan.move(p, Math.sin(angle), Math.cos(angle), origin)
          return plan.clear(p.x - origin, p.z) && reachable(p.x - origin, p.z, 0.3)
        }),
        plan.station + ' ' + o.id
      )
    }
  }
})
