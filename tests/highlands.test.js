import { mapHints } from '../client/mapHints.js'
import { toolbar } from '../client/mapToolbar.js'
import {
  camera,
  mapGestures,
  preferences,
  span,
  clampPitch,
  pitchMin,
  pitchMax,
} from '../client/mapCamera.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { objects } from '../client/world.js'
import { furrow } from '../client/fieldSoil.js'
import { zones } from '../client/provinces.js'
import { shorePose, shoreHeight } from '../client/shorePose.js'
import { bank, road, swimming, river, riverWidth } from '../client/land.js'
import { altitude, ground } from '../client/relief.js'
import { springs, brookAt } from '../client/springs.js'
import { brookGeometry, brookStones, hillsideWater } from '../client/brooks.js'
import { Scene } from '../client/vendor/three.module.min.js'
import { affinityLabel } from '../client/affinityLabel.js'
import { elementMultiplier, monsterAffinities } from '../client/affinity.js'

test('High towns, their suburbs and the coastal districts retain level streets', () => {
  for (const t of zones) {
    const expected = { Goldhain: 10, Falkenfels: 20, Hochquell: 14, Weidenbrück: 12 }[t.name] || 0
    assert.equal(altitude(t), expected, t.name)
    for (let a = 0; a < 6.28; a += 0.05)
      assert.ok(Math.abs(ground(t.x + t.r * Math.cos(a), t.z + t.r * Math.sin(a)) - expected) < 0.24, t.name)
  }
  for (let x = -684; x < 396; x += 3)
    for (let z = -684; z < 396; z += 3) assert.ok(Number.isFinite(ground(x, z)))
})

test('All brooks descend into real water and remain walkable. Only nearby listeners hear them', () => {
  for (const s of springs) {
    const p = s.point(s.fall)
    assert(brookAt(p.x, p.z) > 0.25)
    assert.equal(brookAt(p.x - s.dz * 12, p.z + s.dx * 12), 0)
    assert(altitude(s.point(s.fall - 1.6)) - altitude(s.point(s.fall + 1.6)) > 1)
    let last = altitude(s)
    for (let d = 0.1; d < s.length; d += 0.1) {
      const q = s.point(d),
        y = altitude(q)
      assert(y <= last + 0.0001, [s.x, s.z, d, last, y].join(' '))
      assert(road(q.x, q.z) > 0)
      if (d < s.length - 4) assert(!swimming(q))
      last = y
    }
    const end = s.point(s.length)
    assert(bank(end.x, end.z) < 0)
    assert.equal(altitude(end), 0)
    const geo = brookGeometry(s)
    assert(geo.index.count < 16000)
    geo.dispose()
  }
  const scene = new Scene()
  const show = hillsideWater(scene, {})
  show(springs[0], false)
  assert.equal(scene.children.length, 1)
  show(springs[0], true)
  assert.equal(scene.children.length, 0)
})

test('Water speeds up in narrow drops and slows down in wider pools on every brook', () => {
  for (const s of springs) {
    const pool = s.fall + 3
    assert(s.speed(s.fall) > 1.8 * s.speed(pool))
    assert(s.width(pool) > 1.5 * s.width(s.fall))
    // Check changes away from the waterfall as well.
    const rates = []
    for (let d = 3; d < s.fall - 3; d += 0.25) rates.push(s.speed(d))
    assert(Math.max(...rates) > Math.min(...rates) * 1.35)
    assert(Math.abs(s.remaining(0) - 1) < 1e-8)
    assert(Math.abs(s.remaining(s.length)) < 1e-8)
  }
})

test('Flow splits at each submerged rock and rejoins with continuous downstream travel time', () => {
  for (const s of springs) {
    const rocks = brookStones(s)
    assert.deepEqual(rocks, brookStones(s))
    assert(rocks.length >= 2)
    const geo = brookGeometry(s, rocks)
    const { position, uv, flow } = geo.attributes
    let splits = 0, last = -1
    for (let i = 0; i < position.count; i += 10) {
      const time = uv.getY(i)
      assert(time > last && Number.isFinite(time))
      last = time
      const gap = Math.hypot(position.getX(i) - position.getX(i + 5), position.getZ(i) - position.getZ(i + 5))
      for (let j = 0; j < 10; j++) {
        assert.equal(uv.getY(i + j), time)
        assert(Number.isFinite(position.getY(i + j)))
        if (j % 5) assert((flow.getX(i + j) - flow.getX(i + j - 1)) * (j < 5 ? -1 : 1) > 0)
      }
      if (!gap) continue
      const rock = rocks[splits++]
      assert(Math.abs(flow.getY(i) + s.fall - rock.d) < 1e-4)
      assert(gap > 0.8 * rock.radius && gap < rock.radius)
      assert(flow.getZ(i) > s.speed(rock.d))
      assert(flow.getW(i + 1) > 0 || flow.getW(i + 6) > 0)
    }
    assert.equal(splits, rocks.length)
    geo.dispose()
  }
})

test('Monster labels use the same affinities as hits for each language and omit neutral species', () => {
  for (const [type, { weak, resist }] of Object.entries(monsterAffinities)) {
    for (const element of weak) assert(elementMultiplier(type, element) > 1)
    for (const element of resist) assert(elementMultiplier(type, element) < 1)
    for (const lang of ['de', 'en', 'fr', 'es']) assert.equal(affinityLabel(type, lang).length, 2)
  }
  assert.deepEqual(affinityLabel('drake', 'de'), ['Schwach · Feuer / Luft', 'Resistent · Eis / Erde'])
  assert.equal(affinityLabel('wolf', 'de'), undefined)
  assert.equal(affinityLabel('player', 'de'), undefined)
})

test('All 54 wheat patches follow the actual terrain including the slopes of Rotweide', () => {
  const fields = objects.filter((o) => o.type === 'wheat')
  assert.equal(fields.length, 54)
  for (const o of fields) {
    let area = 0
    for (let i = 0; i < 10; i++)
      furrow(o, i, (a, b, c) => {
        area += ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])) / 2
        const mid = a.map((v, k) => (v + b[k] + c[k]) / 3)
        for (const [x, y, z] of [a, b, c, mid])
          assert.ok(Math.abs(altitude(o) + y - ground(o.x + x, o.z + z) - 0.026) < 1e-6, o.id)
      })
    assert.ok(Math.abs(area - 10.24) < 1e-6)
  }
})

test('Map positions, action pins and zoom anchors agree at every tilt and rotation', () => {
  const survey = { known: () => true }
  for (const mode of ['flat', 'relief', '3d'])
    for (const yaw of [-2, -0.51, 0, 1.3, 3.8])
      for (const pitch of [12, 45, 62]) {
        const view = { mode, yaw, pitch, zoom: 1, cx: -144, cz: -144 }
        const cam = camera(view, 900, survey)
        for (const [x, z] of [
          [-255, 13],
          [-253, -70],
          [0, 0],
          [-315, -508],
        ]) {
          const u = cam.X(x, z),
            v = cam.Z(z, x)
          const [a, b] = cam.world(u, v, ground(x, z))
          assert(Math.abs(a - x) < 1e-6 && Math.abs(b - z) < 1e-6)
        }
        const p = [-255, 13],
          h = ground(...p),
          x = cam.X(...p),
          y = cam.Z(13, -255)
        view.zoom = 5
        camera(view, 900, survey).anchor(p, x, y, h)
        const after = camera(view, 900, survey)
        assert(Math.abs(after.X(...p) - x) < 1e-6)
        assert(Math.abs(after.Z(13, -255) - y) < 1e-6)
      }
})

test('Unexplored land reveals no height, invalid preferences fall back to relief', () => {
  const defaults = preferences(() => {
    throw Error('disabled')
  })
  assert.equal(defaults.mode, 'relief')
  assert.equal(preferences(() => ({ getItem: () => '{"mode":"3d","pitch":99}' })).pitch, 45)
  const cam = camera({ ...defaults, mode: '3d', zoom: 3, cx: -253, cz: -70 }, 900, { known: () => false })
  assert.equal(cam.height(-253, -70), 0)
  assert.equal(cam.Z(-70, -253), cam.Z(-70, -253, 0))
})

test('A live two-finger gesture keeps the map drawn and cannot trigger a travel tap', () => {
  const chart = {
    width: 900,
    clientWidth: 450,
    isConnected: true,
    getBoundingClientRect: () => ({ width: 450, height: 450, left: 0, top: 0 }),
  }
  const view = { mode: '3d', zoom: 2, pitch: 40, cx: -144, cz: -144, yaw: 0 }
  const frames = []
  let taps = 0,
    callback
  const request = globalThis.requestAnimationFrame,
    cancel = globalThis.cancelAnimationFrame
  try {
    globalThis.requestAnimationFrame = (fn) => {
      callback = fn
      return 1
    }
    globalThis.cancelAnimationFrame = () => {}
    mapGestures(
      chart,
      view,
      () => ({ size: span, max: 10 }),
      (moving) => frames.push(!!moving),
      () => taps++,
      () => ({ known: () => true }),
    )
    const pointer = (pointerId, clientX, clientY) => ({ pointerId, clientX, clientY, type: 'pointerup' })
    chart.onpointerdown(pointer(1, 100, 225))
    chart.onpointerdown(pointer(2, 350, 225))
    chart.onpointermove(pointer(1, 70, 170))
    chart.onpointermove(pointer(2, 380, 195))
    callback()
    assert.equal(chart.dragging, true)
    assert(view.zoom > 2 && view.pitch > 40 && view.yaw > 0)
    assert.deepEqual(frames, [true])
    chart.onpointerup(pointer(1, 70, 170))
    chart.onpointerup(pointer(2, 380, 195))
    assert.equal(taps, 0)
    assert.deepEqual(frames, [true, false])
    assert.equal(chart.dragging, false)
  } finally {
    globalThis.requestAnimationFrame = request
    globalThis.cancelAnimationFrame = cancel
  }
})

test('The visible tilt slider and gestures share the saved angular range', () => {
  assert.ok(toolbar().includes('min="' + pitchMin + '" max="' + pitchMax + '" step="1"'))
  assert.match(toolbar(), /Neigung/)
  for (const [input, expected] of [
    [-10, 12],
    [37, 37],
    [90, 62],
  ]) {
    const pitch = clampPitch(input)
    assert.equal(pitch, expected)
    const saved = preferences(() => ({
      getItem: () => JSON.stringify({ pitch, mode: '3d', exaggerated: false }),
    }))
    assert.equal(saved.pitch, expected)
    assert.equal(saved.exaggerated, false)
  }
})

test('Holding a zoom button explains it without activating zoom, the next tap still works', (ctx) => {
  const handlers = {}
  const rect = () => ({ top: 0, bottom: 40, left: 310, right: 350, width: 355 })
  const button = {
    dataset: { mapZoom: 'in' },
    isConnected: true,
    contains: (target) => target === button,
    getBoundingClientRect: rect,
    setAttribute() {},
    removeAttribute() {},
  }
  const tip = { style: {}, offsetWidth: 110, offsetHeight: 36, setAttribute() {} }
  const frame = {
    append() {},
    querySelectorAll: () => [button],
    getBoundingClientRect: rect,
    addEventListener(name, fn) {
      handlers[name] = fn
    },
  }
  let timeout
  ctx.mock.method(globalThis, 'setTimeout', (fn) => {
    timeout = fn
    return 1
  })
  ctx.mock.method(globalThis, 'clearTimeout', () => {
    timeout = null
  })
  mapHints(frame, () => tip)
  const event = {
    pointerType: 'touch',
    target: button,
    preventDefault() {
      this.cancelled = true
    },
    stopImmediatePropagation() {},
  }
  handlers.pointerdown()
  button.onpointerdown(event)
  timeout()
  assert.equal(tip.textContent, 'Hineinzoomen')
  assert.equal(tip.hidden, false)
  assert.ok(parseFloat(tip.style.left) + tip.offsetWidth <= 355)
  button.onpointerup(event)
  handlers.click(event)
  assert.ok(event.cancelled)
  event.cancelled = false
  handlers.pointerdown()
  button.onpointerdown(event)
  button.onpointerup(event)
  handlers.click(event)
  assert.equal(event.cancelled, false)
  assert.equal(tip.hidden, true)
})

test('Wading changes only the pose while swim rules apply at the first wet step', () => {
  const at = (d, z = 20) => ({ x: river(z) + riverWidth(z) - d, z })
  const actor = { swim: 0, wade: 0 }
  let y = 2.19
  for (let i = 0; i <= 230; i++) {
    actor.position = Object.freeze(at(i / 100))
    shorePose(actor, {}, [], 0, 2)
    if (i > 0) assert(swimming(actor.position))
    if (i <= 100) assert.equal(actor.swim, 0)
    if (i === 100) assert(actor.wade > 0.55)
    if (i === 160) assert(Math.abs(actor.swim - 0.5) < 0.001)
    const next = shoreHeight(actor, 2.19, 0.56)
    assert(next <= y + 0.0001 && y - next < 0.02)
    y = next
  }
  assert(Math.abs(y - 0.56) < 0.001)
  actor.position = at(0.5)
  shorePose(actor, {}, [], 0, 1 / 60)
  assert(actor.swim > 0 && actor.swim < 1)
  shorePose(actor, {}, [], 0, 2)
  assert(actor.wade > 0 && !actor.swim)
  actor.position = at(-0.2)
  shorePose(actor, {}, [], 0, 2)
  assert.equal(shoreHeight(actor, 2.19, 0.56), 2.19)
})

test('Bridge, ice, jump and transport keep feet out of the wading pose', () => {
  const position = { x: river(20), z: 20 }
  assert(swimming(position))
  for (const [pos, player, ice, jump] of [
    [{ x: river(3), z: 3 }, {}, [], 0],
    [position, {}, [{ ...position, r: 2, until: 1000 }], 0],
    [position, {}, [], 0.8],
    [position, { boat: 'boat' }, [], 0],
    [position, { vehicle: 'port' }, [], 0],
    [position, { mount: 'pinto' }, [], 0],
  ]) {
    const actor = { position: pos, swim: 0, wade: 0 }
    shorePose(actor, player, ice, jump, 1)
    assert.equal(actor.swim + actor.wade, 0)
  }
})
