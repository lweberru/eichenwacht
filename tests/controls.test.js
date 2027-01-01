import { fitStick } from '../client/stickPosition.js'
import { shiftControl, numberKey, classicAttack, useClassic, specialKey, slotKey } from '../client/keyboard.js'
import { animalDock, fitWindow, clearRadar, menuHome, feedLane, questColumn } from '../client/windows.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { firstPerson } from '../client/firstPerson.js'
import { orientation, course, keyboardLook } from '../client/camera.js'
import { lookDelta, movingButtons, touchControls, worldAction } from '../client/touch.js'
import { atlas } from '../client/fog.js'
import { chartFor, indexAt, seen } from '../client/exploration.js'
import { Game } from '../server/game.js'
import { weapons } from '../client/progression.js'

test('Taps never request travel, while a mouse can still walk and approach on the same display', () => {
  const tree = { r: 0.5 }
  assert.equal(worldAction('touch', undefined), 'ignore')
  assert.equal(worldAction('touch', tree, 9), 'select')
  assert.equal(worldAction('touch', tree, 2.6), 'use')
  assert.equal(worldAction('mouse', undefined), 'walk')
  assert.equal(worldAction('mouse', tree, 9), 'approach')
})

test('Tapping a monster respects the current weapon range and does not chase it', () => {
  const monster = { hp: 30 }
  assert.equal(worldAction('touch', monster, 8, weapons.blade.range), 'select')
  assert.equal(worldAction('touch', monster, 8, weapons.archery.range), 'attack')
  assert.equal(worldAction('touch', monster, 1, weapons.blade.range), 'attack')
  assert.equal(worldAction('mouse', monster, 8, weapons.blade.range), 'approach')
})

test('Free swipes use the same yaw and pitch on both sides. Radar and walk share the camera axes.', () => {
  for (const clientX of [30, 500, 950]) {
    const from = { clientX, clientY: 100 }
    assert.deepEqual(lookDelta(from, { clientX: clientX + 100, clientY: 100 }), [-27, 0])
    assert.deepEqual(lookDelta(from, { clientX, clientY: 200 }), [0, 18])
  }
  for (const yaw of [-180, -137, -90, 0, 66, 90, 179]) {
    for (const [x, z] of [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]) {
      const { dx, dz } = orientation(yaw, 3).ground(x, z)
      const r = (course(yaw, dx, dz) * Math.PI) / 180
      assert.ok(Math.abs(Math.sin(r) - x) < 1e-8)
      assert.ok(Math.abs(Math.cos(r) + z) < 1e-8)
    }
  }
})

test('Arrow keys follow the swipe directions at the same speed across frame rates', () => {
  for (const fps of [30, 60, 120]) {
    let yaw = 0,
      pitch = 0
    const arrows = keyboardLook((x, y) => {
      yaw += x
      pitch += y
    })
    for (const k of ['w', 'a', 's', 'd', 'Shift']) assert.equal(arrows.key(k, true, 0), false)
    arrows.key('ArrowRight', true, 0)
    arrows.key('ArrowUp', true, 0)
    for (let i = 1; i <= fps; i++) {
      arrows.key('ArrowRight', true, (i * 1000) / fps)
      arrows.update((i * 1000) / fps)
    }
    assert.ok(Math.abs(yaw + 120) < 1e-8)
    assert.ok(Math.abs(pitch + 60) < 1e-8)
    const { dx, dz } = orientation(yaw, 45).ground(0, -1)
    assert.ok(dx > 0 && dz > 0)
    arrows.key('ArrowRight', false, 1000)
    arrows.key('ArrowUp', false, 1000)
    arrows.key('ArrowLeft', true, 1000)
    arrows.key('ArrowDown', true, 1000)
    for (let i = 1; i <= fps; i++) arrows.update(1000 + (i * 1000) / fps)
    assert.ok(Math.abs(yaw) < 1e-8 && Math.abs(pitch) < 1e-8)
  }
})
test('Short camera taps register between frames, opposite arrows cancel and releasing focus stops rotation', () => {
  const turns = []
  const arrows = keyboardLook((x, y) => turns.push([x, y]))
  arrows.key('ArrowRight', true, 10)
  arrows.key('ArrowRight', false, 20)
  arrows.update(100)
  assert.deepEqual(turns, [[-1.2, 0]])
  arrows.key('ArrowUp', true, 100)
  arrows.key('ArrowDown', true, 100)
  arrows.update(150)
  assert.equal(turns.length, 1)
  arrows.key('ArrowUp', false, 150)
  arrows.update(200)
  assert.deepEqual(turns.at(-1), [0, 3])
  arrows.clear()
  arrows.update(400)
  arrows.key('ArrowDown', false, 410)
  assert.equal(turns.length, 2)
})

test('All first-person attacks have distinct movement, a neutral recovery and no camera displacement', () => {
  const view = firstPerson()
  for (const weapon of Object.keys(weapons)) {
    const kit = { weapon, look: { skin: 1 }, outfit: 2, armorTier: 2 }
    const position = (t, motion) => {
      view.pose(kit, t, 1.44, motion)
      view.scene.updateMatrixWorld(true)
      assert.deepEqual(view.camera.position.toArray(), [0, 0, 0])
      const data = []
      view.kit.root.traverse((o) => data.push(...o.matrixWorld.elements))
      assert.ok(data.every(Number.isFinite))
      return data.map((n) => n.toFixed(5)).join(',')
    }
    const rest = position(1)
    const hands = view.kit.hands
    const poses = new Set()
    for (const slot of [-1, 0, 1, 2]) {
      const motion = { weapon, slot, ms: 1000, began: 0 }
      const sequence = [0.2, 0.41, 0.53, 0.73, 0.92].map((t) => position(t, motion))
      assert.ok(sequence.every((v) => v !== rest))
      poses.add(sequence.join('|'))
      assert.equal(position(1, motion) === rest, true, weapon + ' ' + slot)
      assert.equal(view.kit.hands[0], hands[0])
    }
    assert.equal(poses.size, 4, weapon)
    assert.equal(!!view.kit.weapon, weapon !== 'wrestle')
    if (view.kit.weapon) assert.equal(view.kit.weapon.parent, hands[weapon === 'archery' ? 0 : 1].palm)
  }
})

test('Magic opens the fingers, clears the off hand, lights the scene and restores equipment', () => {
  const view = firstPerson()
  const kit = { weapon: 'blade', shieldTier: 0, look: { skin: 2 } }
  const light = view.scene.getObjectByProperty('isPointLight', true)
  view.pose(kit, 0, 0.62)
  const palm = view.kit.hands[0].palm
  const finger = palm.children[1]
  const closed = finger.rotation.y
  assert.ok(view.kit.shield.visible)
  const colors = new Set()
  for (const [spell, slot] of [
    ['fire', 0],
    ['ice', 0],
    ['heal', 1],
    ['ward', 1],
  ]) {
    const action = { weapon: 'spell', spell, slot, began: 0, ms: 690 }
    view.pose(kit, 0.3, 0.62, action)
    assert.ok(finger.rotation.y < closed - 0.7)
    assert.ok(light.intensity > 0 && !view.kit.shield.visible)
    colors.add(light.color.getHex())
    view.pose(kit, 0.8, 0.62, action)
    assert.equal(light.intensity, 0)
    assert.equal(finger.rotation.y, closed)
    assert.ok(view.kit.shield.visible)
  }
  assert.equal(colors.size, 4)
  view.pose(kit, 1, 1.7, undefined, 1, 2, 1)
  assert.ok(!view.kit.weapon.visible && !view.kit.shield.visible)
})

test('A skipped survey is included in the next writable frame at login and after movement', () => {
  const game = new Game()
  const p = game.create('one', 'Marlis')
  let blocked = true,
    received
  const s = game.login('one', (m) => {
    if (!m.state) return
    if (blocked) return false
    received = m
    return true
  })
  for (const x of [0, 112]) {
    p.x = x
    blocked = true
    game.sendSnapshot(s)
    blocked = false
    game.sendSnapshot(s)
    const data = Buffer.from(received.survey.mask, 'base64')
    for (const spot of [0, x]) assert.ok(seen(data, indexAt(chartFor(p), spot, p.z)))
    game.sendSnapshot(s)
    assert.equal(received.survey, undefined)
  }
})

test('Map cache survives reloads, missing packets and older masks, isolated by character and dungeon', () => {
  const files = new Map()
  const storage = () => ({ getItem: (k) => files.get(k), setItem: (k, v) => files.set(k, v) })
  const p = { id: 'a', x: 0, z: 0 }
  const other = { ...p, id: 'b' },
    room = { ...p, room: { royal: true } },
    depth = { ...p, x: 500, z: 24 }
  const packet = (p, x) => {
    const chart = chartFor(p)
    const bits = Buffer.alloc(Math.ceil(chart.size ** 2 / 8))
    const i = indexAt(chart, x, p.z)
    bits[i >> 3] |= 1 << (i & 7)
    return { zone: chart.zone, mask: bits.toString('base64') }
  }
  const first = packet(p, 0)
  const read = atlas(storage)
  assert.equal(read(p), undefined)
  read(p, first)
  const joined = read(p, packet(p, 140))
  assert.ok(seen(joined, indexAt(chartFor(p), 0, 0)))
  assert.ok(seen(joined, indexAt(chartFor(p), 140, 0)))
  assert.equal(read(p, first), joined)
  assert.equal(read(p, { zone: '0', mask: '!' }), joined)
  assert.equal(read(other), undefined)
  assert.equal(read(depth, first), undefined)
  const cave = read(depth, packet(depth, 500))
  assert.ok(seen(cave, indexAt(chartFor(depth), 500, 24)))
  assert.equal(read(room), undefined)
  assert.deepEqual(read(p), joined)
  assert.deepEqual(atlas(storage)(p), joined)
  assert.deepEqual(atlas(storage)(depth), cave)
  assert.equal(files.size, 2)
  const denied = atlas(() => {
    throw new Error('Storage disabled')
  })
  assert.deepEqual(denied(p, first), Uint8Array.from(Buffer.from(first.mask, 'base64')))
})

test('Secondary touch activates combat on press and map on release exactly once, without stealing a scroll', () => {
  const handlers = {}
  let moving = true,
    actions = 0,
    blocked = 0
  const reset = movingButtons({ addEventListener: (name, fn) => (handlers[name] = fn) }, () => moving)
  const button = (immediate) => ({
    isConnected: true,
    disabled: false,
    click: () => actions++,
    closest(selector) {
      return selector.includes('#hud') || immediate ? this : null
    },
  })
  const hit = button(true),
    map = button(false)
  const emit = (type, target, overrides = {}) =>
    handlers[type]({
      pointerType: 'touch',
      pointerId: 2,
      target,
      isTrusted: true,
      detail: 1,
      clientX: 240,
      clientY: 120,
      preventDefault() {},
      stopImmediatePropagation() {
        blocked++
      },
      ...overrides,
    })
  emit('pointerdown', hit)
  assert.equal(actions, 1)
  emit('pointerup', hit)
  emit('click', hit)
  assert.equal(blocked, 1)
  emit('pointerdown', map)
  assert.equal(actions, 1)
  emit('pointerup', map)
  assert.equal(actions, 2)
  emit('click', map)
  assert.equal(blocked, 2)
  emit('pointerdown', map)
  emit('pointermove', map, { clientY: 157 })
  emit('pointerup', map)
  emit('pointerdown', map)
  emit('pointercancel', map)
  emit('pointerup', map)
  emit('pointerdown', map)
  reset()
  emit('pointerup', map)
  hit.disabled = true
  emit('pointerdown', hit)
  emit('pointerup', hit)
  assert.equal(actions, 2)
  moving = false
  emit('pointerdown', map)
  emit('pointerup', map)
  emit('click', map)
  assert.equal(actions, 2)
  assert.equal(blocked, 2)
})

test('Movement and sprint persist on the server while attacking and casting', () => {
  const g = new Game()
  const p = g.create('one', 'Marlis'),
    fx = []
  const s = g.login('one', (m) => {
    if (m.fx && m.id === p.id) fx.push(m.fx)
  })
  g.handle(s, { op: 'move', dx: 1, dz: 0, run: true })
  const x = p.x
  g.handle(s, { op: 'act', key: 1 })
  g.tick(0.05, g.now + 50)
  assert.ok(p.x > x)
  const next = p.x
  g.now = s.next + 1
  p.bag.emberSalt = 1
  g.handle(s, { op: 'weapon', item: 'magic' })
  g.handle(s, { op: 'cast', spell: 'fire' })
  g.tick(0.05, g.now + 50)
  assert.ok(p.x > next)
  assert.deepEqual(fx, ['swing', 'fire'])
  assert.ok(s.run && s.dx === 1)
})

test('Camera suppresses small sideways drift but follows diagonals on both axes', () => {
  const start = { clientX: 100, clientY: 100 }
  assert.deepEqual(lookDelta(start, { clientX: 0, clientY: 112 }), [27, 0])
  assert.deepEqual(lookDelta(start, { clientX: 85, clientY: 0 }), [0, -18])
  assert.deepEqual(lookDelta(start, { clientX: 150, clientY: 50 }), [-13.5, -9])
})

test('One finger can switch axes while running and two scene fingers only zoom', (t) => {
  const pad = {
    classList: { toggle() {}, remove() {} },
    addEventListener() {},
    setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    offsetWidth: 100,
    querySelector: () => ({ style: {} }),
  }
  const doc = {
    body: { classList: { contains: () => true } },
    addEventListener() {},
    querySelector: (id) => (id === '#stick' ? pad : {}),
  }
  const prior = { document: globalThis.document, matchMedia: globalThis.matchMedia }
  Object.assign(globalThis, { document: doc, matchMedia: () => ({ matches: true }) })
  t.after(() => {
    for (const [k, v] of Object.entries(prior))
      if (v === undefined) delete globalThis[k]
      else globalThis[k] = v
  })
  const turns = [],
    zooms = []
  let taps = 0
  const touch = touchControls(pad, {
    tap: () => taps++,
    target: () => taps++,
    stop() {},
    rotate: (...a) => turns.push(a),
    zoom: (n) => zooms.push(n),
  })
  t.after(touch.reset)
  const finger = (pointerId, clientX, clientY) => ({
    pointerId,
    clientX,
    clientY,
    type: 'pointerup',
    preventDefault() {},
  })
  pad.onpointerdown(finger(1, 50, 5))
  touch.start(finger(2, 400, 240))
  touch.move(finger(2, 404, 241))
  touch.move(finger(2, 407, 290))
  touch.move(finger(2, 507, 292))
  touch.move(finger(2, 507, 242))
  touch.move(finger(2, 457, 292))
  touch.end(finger(2, 407, 292))
  touch.start(finger(2, 600, 300))
  touch.end(finger(2, 500, 305))
  touch.start(finger(2, 500, 300))
  touch.start(finger(3, 600, 300))
  touch.move(finger(3, 620, 390))
  touch.end(finger(3, 620, 390))
  touch.move(finger(2, 480, 100))
  touch.end(finger(2, 480, 100))
  assert.deepEqual(turns, [
    [0, 9],
    [-27, 0],
    [0, -9],
    [13.5, 9],
    [13.5, 0],
    [27, 0],
  ])
  assert.deepEqual(zooms, [1.5])
  assert.equal(taps, 0)
  assert.deepEqual(touch.axis, { x: 0, z: -1, run: true })
  // A browser pinch can discard the primary pointer without a pointerup.
  pad.onpointerdown({ ...finger(8, 95, 50), isPrimary: true })
  pad.onpointerup(finger(1, 50, 5))
  assert.equal(touch.axis.x, 1)
  pad.hasPointerCapture = () => false
  pad.onpointerdown(finger(9, 5, 50))
  assert.equal(touch.axis.x, -1)
  pad.onpointercancel(finger(9, 5, 50))
  assert.equal(touch.axis.run, false)
  touch.start(finger(10, 50, -5))
  assert.deepEqual(touch.axis, { x: 0, z: -1, run: true })
  pad.onpointermove(finger(10, 240, 50))
  touch.move(finger(10, 240, 50))
  assert.equal(touch.axis.x, 1)
  assert.equal(turns.length, 6)
  pad.onpointerup(finger(10, 240, 50))
  assert.equal(touch.axis.run, false)
})

test('Shift tap jumps once, holding sprints, command chords and blur do not jump', () => {
  const shift = shiftControl()
  shift.down('ShiftLeft', 100)
  assert.ok(!shift.sprint(180))
  assert.ok(shift.up('ShiftLeft', 210))
  assert.ok(!shift.up('ShiftLeft', 211))
  shift.down('ShiftRight', 300)
  assert.ok(shift.sprint(550))
  assert.ok(!shift.up('ShiftRight', 600))
  assert.ok(!shift.sprint(650))
  shift.down('ShiftLeft', 700)
  shift.chord()
  assert.ok(!shift.up('ShiftLeft', 705))
  shift.down('ShiftLeft', 800)
  shift.clear()
  assert.ok(!shift.up('ShiftLeft', 825))
})

test('PC strike shortcuts leave every saved action reachable and the picker selects slots', () => {
  for (let i = 1; i <= 8; i++) {
    const key = { code: 'Digit' + i, key: String(i) }
    assert.deepEqual(numberKey(key), i <= 3 ? { special: i - 1 } : { slot: i })
    assert.deepEqual(numberKey(key, true), { slot: i })
    assert.equal(numberKey({ ...key, ctrlKey: true }), undefined)
    assert.equal(numberKey({ ...key, metaKey: true }), undefined)
    if (i <= 3) {
      assert.deepEqual(numberKey({ ...key, key: '!', shiftKey: true }), { special: i - 1 })
      assert.deepEqual(numberKey({ ...key, key: '¡', altKey: true }), { slot: i })
      assert.equal(slotKey(i), 'Alt+' + i)
      assert.equal(specialKey(i - 1), String(i))
    }
  }
  try {
    useClassic(true)
    const shift = shiftControl()
    shift.down('ShiftLeft', 0)
    assert.ok(shift.sprint(1))
    assert.ok(!shift.up('ShiftLeft', 10))
    assert.deepEqual(numberKey({ code: 'Digit2' }), { slot: 2 })
    assert.equal(slotKey(2), '2')
    assert.equal(specialKey(2), '-')
  } finally {
    useClassic(false)
  }
})

test('Nur die klassische Belegung nutzt die aufgedruckten Satzzeichen für Spezialangriffe', () => {
  const events = [{ key: ',', code: 'Comma' }, { key: '.', code: 'Period' }, { key: '-', code: 'Slash' }]
  try {
    useClassic(false)
    for (const e of events) assert.equal(classicAttack(e), undefined)
    useClassic(true)
    for (const [i,e] of events.entries()) {
      assert.equal(classicAttack(e), i)
      assert.equal(specialKey(i), e.key)
      assert.equal(classicAttack({ ...e, ctrlKey: true }), undefined)
    }
    assert.equal(classicAttack({ code: 'Minus', key: '-' }), 2)
    assert.equal(classicAttack({ code: 'Minus', key: 'ß' }), undefined)
    assert.equal(classicAttack({ code: 'Slash', key: '/' }), undefined)
  } finally { useClassic(false) }
})

test('Dragged panels stay within the visible window after screen size changes', () => {
  for (const [w, h] of [
    [3440, 1352],
    [1200, 1268],
    [915, 680],
    [390, 844],
  ]) {
    const width = Math.min(w * 0.94, 408)
    const height = h * 0.9
    for (const [x, y] of [
      [-100, -100],
      [10000, 3000],
      [24, 40],
    ]) {
      const b = fitWindow(x, y, width, height, w, h)
      assert.ok(b.x >= 6 && b.x + width <= w - 5)
      assert.ok(b.y >= 6 && b.y + height <= h - 5)
    }
  }
})

test('Stick adjustments respect the left hand, screen edges and nearby buttons without altering default steering', () => {
  const box = { left: 28, right: 254, top: 568, bottom: 794 }
  const obstacles = [
    { left: 366, top: 725, bottom: 794, width: 448 },
    { left: 476, top: 600, bottom: 710, width: 228 },
  ]
  const fit = (x, y) => fitStick(x, y, box, 1180, 820, obstacles)
  assert.deepEqual(fit(64, -53), { x: 64, y: -53 })
  assert.deepEqual(fit(0, 0), { x: 0, y: 0 })
  assert.deepEqual(fit(-500, 500), { x: -22, y: 20 })
  assert.equal(fit(500, 0).x, 104)
  assert.ok(fit(500, -500).y >= -190)
  assert.ok(fit(500, -120).x > 104)
  const compact = fitStick(500, 80, { left: 6, right: 148, top: 590, bottom: 734 }, 390, 844, [
    { left: 168, top: 535, bottom: 755, width: 55 },
    { left: 18, top: 759, bottom: 821, width: 350 },
  ])
  assert.ok(compact.x <= 12)
  assert.ok(compact.y <= 17)
})

test('The floating menu docks left of the radar on desktop and clears it on a narrow phone', () => {
  const radar = { left: 1210, right: 1385, top: 25, height: 175, bottom: 200 }
  const box = { width: 170, height: 130 }
  const wide = menuHome(radar, { bottom: 268 }, box, 1440, 900)
  assert.ok(wide.x + box.width < radar.left)
  assert.equal(wide.y + box.height / 2, radar.top + radar.height / 2)
  const phone = menuHome(
    { ...radar, left: 231, right: 367 },
    { bottom: 215 },
    { width: 298, height: 44 },
    390,
    844,
  )
  assert.ok(phone.y > 215 && phone.x >= 6 && phone.x + 298 < 390)
  const left = menuHome({ ...radar, left: 6, right: 181 }, { bottom: 215 }, box, 1440, 900)
  assert.ok(left.x > 181)
})

test('Quest and status text stay in one clear lane as the menu and map move', () => {
  const profile = { left: 26, right: 296, top: 24, bottom: 119 }
  const menu = { left: 695, right: 820, top: 59, bottom: 159 }
  const mini = { left: 834, right: 993, top: 29, bottom: 188 }
  const { x, width, y } = feedLane(1024, 17, 300, [mini, menu, profile])
  assert.ok(x > profile.right && x + width < menu.left && width > 350)
  assert.equal(y, 17)
  const dragged = { ...menu, left: 520, right: 645 }
  const next = feedLane(1024, 17, 300, [profile, dragged, mini])
  assert.ok(next.x + next.width < dragged.left || next.x > dragged.right || next.y > dragged.bottom)
  const clear = feedLane(1440, 17, 300, [{ ...menu, top: 510, bottom: 610 }])
  assert.equal(clear.x + clear.width / 2, 720)
})

test('A phone can wrap quest text below controls while avoiding a scaled spell drawer', () => {
  const menu = { left: 80, right: 380, top: 180, bottom: 270 }
  const rack = { left: 182, right: 382, top: 301, bottom: 555 }
  const { x, y, width } = feedLane(390, 130, 288, [menu, rack], 0.83)
  assert.ok(y > menu.bottom && x > 0 && width > 140 && x + width < rack.left)
})

test('Moving the map to the left frees the full height of the right-hand spell drawer', async () => {
  const { rackGap } = await import('../client/rackPosition.js')
  const map = { top: 24, bottom: 256, right: 1004 }
  const attacks = { top: 513, bottom: 741, right: 1000 }
  assert.deepEqual(rackGap(768, 1024, [attacks, map]), { top: 266, height: 237 })
  assert.deepEqual(rackGap(768, 1024, [attacks, { ...map, right: 680 }]), { top: 10, height: 493 })
  assert.deepEqual(rackGap(768, 1024, []), { top: 10, height: 748 })
})

test('Team and quests share the left edge below events and stay above chat and joystick at every UI scale', () => {
  for (const scale of [0.72, 0.8, 0.88, 1, 1.2]) {
    const hud = { left: 0, top: 0, bottom: 900 * scale }
    const journal = { left: 36 * scale, bottom: 181 * scale }
    const controls = [
      { left: 0, right: 238 * scale, top: 535 * scale, bottom: 606 * scale },
      { left: 0, right: 205 * scale, top: 623 * scale, bottom: 890 * scale },
    ]
    for (const bottom of [0, 275]) {
      const col = questColumn(hud, journal, { bottom: bottom * scale }, controls, 232 * scale, scale)
      assert.ok(Math.abs(col.left - 36) < 0.01)
      assert.ok(Math.abs(col.top - Math.max(181, bottom) - 9) < 0.01)
      assert.ok(Math.abs(col.top + col.maxHeight - 526) < 0.01)
    }
  }
})

test('Leichtes Verrutschen auf der Rune zählt als ein Tipp, Ziehen und Abbrechen wirken keinen Zauber', () => {
  const handlers = {}
  let clicks = 0, suppressed = 0, over = true, stick = true
  const rune = {
    dataset: { rune: 'lifeflow' }, isConnected: true, click: () => clicks++,
    closest: selector => selector.includes('#hud') ? rune : null,
    contains: target => target === rune,
  }
  movingButtons({
    addEventListener: (name, fn) => { handlers[name] = fn },
    elementFromPoint: () => over ? rune : null,
  }, () => stick)
  const emit = (type, x = 0) => handlers[type]({
    pointerId: 2, pointerType: 'touch', target: rune, clientX: x, clientY: 0,
    detail: 1, isTrusted: true, preventDefault() {}, stopImmediatePropagation() { suppressed++ },
  })
  for (const dx of [7, 10, 13, 22]) {
    emit('pointerdown')
    emit('pointermove', dx)
    emit('pointerup', dx)
    emit('click', dx)
  }
  assert.equal(clicks, 3)
  assert.equal(suppressed, 4)
  stick = false
  emit('pointerdown')
  emit('pointercancel')
  emit('pointerup')
  over = false
  emit('pointerdown')
  emit('pointerup', 6)
  assert.equal(clicks, 3)
  over = true
  emit('pointerdown')
  emit('pointerup')
  assert.equal(clicks, 4)
})

test('Im Sprint wartet ein einzelner Zauber auf das Ende der gemeinsamen Aktionspause', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('cast', 'Silva'), events = []
  const s = g.login('cast', e => events.push(e))
  p.weapon = 'magic'
  p.skills.magic = 80
  p.book = ['fire', 'heal', 'lifeflow']
  p.bag.herb = p.bag.lifeEssence = p.bag.emberSalt = 5
  g.handle(s, { op: 'move', dx: 1, dz: 0, run: true })
  const cast = spell => g.handle(s, { op: 'cast', spell })
  cast('fire')
  const end = s.next
  assert.ok(end > g.now + 250)
  cast('lifeflow')
  assert.equal(events.at(-1).log, 'Noch nicht bereit.')
  assert.ok(!s.pendingCast)
  g.now = end - 150
  cast('heal')
  cast('lifeflow')
  cast('lifeflow')
  g.tick(0.05, end - 1)
  assert.equal(p.bag.herb, 5)
  assert.ok(!p.lifeflow)
  g.tick(0.05, end)
  assert.equal(p.lifeflow.until, end + 20000)
  assert.ok(s.sprinting)
  assert.equal(p.bag.herb, 5)
  assert.equal(p.bag.lifeEssence, 4)
  assert.ok(!s.pendingCast)
  assert.equal(events.filter(e => e.fx === 'lifeflow').length, 1)
  g.now = s.next - 100
  cast('lifeflow')
  assert.ok(!s.pendingCast)
  assert.equal(events.at(-1).log, 'Noch nicht bereit.')
})

test('Vorgemerkte Zauber achten auf Reichweite, Pausen und die tatsächlich ausgerüstete Waffe', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('cast', 'Silva'), q = g.create('ally', 'Nora')
  const s = g.login('cast', () => {})
  g.login('ally', () => {})
  p.team = q.team = 'duo'
  p.skills.magic = 80
  p.book = ['lifeflow']
  p.bag.herb = p.bag.lifeEssence = 5
  for (const changed of ['range', 'weapon', 'late']) {
    p.weapon = 'magic'
    q.x = p.x
    q.z = p.z
    s.next = g.now + 120
    g.handle(s, { op: 'cast', spell: 'lifeflow', id: q.id })
    assert.ok(s.pendingCast)
    if (changed === 'range') q.x += 33
    if (changed === 'weapon') p.weapon = 'blade'
    g.tick(0.05, s.next + (changed === 'late' ? 1000 : 0))
    assert.ok(!s.pendingCast && !p.lifeflow && !q.lifeflow, changed)
    assert.equal(p.bag.herb, 5)
  }
})

test('Saved rack positions stay clear of all attacks, even on a short screen', async () => {
  const { clearAttacks } = await import('../client/rackPosition.js')
  const pad = { width: 210, left: 1050, top: 650 }
  const rack = { width: 200, left: 1074, top: 86, height: 610 }
  assert.equal(clearAttacks(rack, pad).top, 32)
  const tall = clearAttacks({ ...rack, height: 740 }, pad)
  assert.equal(tall.top + tall.height, pad.top - 8)
  assert.equal(tall.top, 6)
  assert.equal(clearAttacks({ ...rack, left: 700 }, pad).top, 86)
  assert.deepEqual(clearAttacks(rack, { width: 0 }), rack)
  assert.equal(clearAttacks(rack, { ...pad, top: 112 }).left, pad.left - 208)
})

test('Minimap und Kameratasten bleiben neben gespeicherten Favoriten erreichbar', () => {
  const box = { x: 1068, y: 29, width: 181, height: 230 }
  const rack = { left: 1033, top: 6, right: 1273, bottom: 516 }
  const next = clearRadar(box, rack, 1280, 809)
  assert.ok(next.x + box.width < rack.left)
  assert.equal(next.y, box.y)
  assert.equal(clearRadar({ ...box, ...next }, rack, 1280, 809), undefined)
  assert.equal(clearRadar(box, { ...rack, top: 270 }, 1280, 809), undefined)
  const left = clearRadar({ ...box, x: 12 }, { ...rack, left: 6, right: 200 }, 1024, 768)
  assert.ok(left.x > 200 && left.x + box.width < 1024)
  const narrow = clearRadar({ ...box, x: 190 }, { ...rack, left: 135, right: 380 }, 390, 844)
  assert.ok(narrow.y > rack.bottom && narrow.y + box.height < 844)
})

test('mount and companion stay within reach without covering the stick or hotbar', () => {
  const pad = (left, top, size) => ({ left, top, width: size, height: size, right: left + size })
  const pair = { width: 133, height: 56 }
  const bar = { left: 389, top: 708, height: 76 }
  const hud = { width: 1280 }
  const standard = animalDock(hud, pad(28, 557, 226), bar, pair, 1)
  assert.equal(standard.left, 264)
  assert.ok(standard.top + pair.height < bar.top)
  const moved = animalDock(hud, pad(320, 420, 226), bar, pair, 1)
  assert.ok(moved.left > 0 && moved.left + pair.width < 320)
  const phone = animalDock({ width: 390 }, pad(7, 595, 145), { left: 23, top: 768 }, { width: 109, height: 53 }, 0.83)
  assert.ok(phone.top + 53 < 595 && phone.left >= 7 && phone.left + 109 <= 152)
  const mouse = animalDock(hud, { width: 0 }, bar, pair, 1)
  assert.ok(mouse.left + pair.width < bar.left && mouse.top >= bar.top)
})

import { flightPitch, pitchLift } from '../client/flight.js'
test('The flight camera controls ascent only on forward input in any compass direction',()=>{
  for (const yaw of [0,45,90,-90,180]){
    const camera={forward:yaw*Math.PI/180+Math.PI,pitch:-18}
    for(const [x,z,expected] of [[0,0,0],[1,0,0],[0,1,0],[0,-1,-18],[.7,-.7,-18]]){
      const {dx,dz}=orientation(yaw,6).ground(x,z)
      assert.equal(flightPitch(camera,dx,dz),expected)
    }
  }
  assert.deepEqual([-45,-12,-3,0,6,12,22,80,Infinity,NaN,'20'].map(pitchLift),[1,.5,0,0,0,0,-.5,-1,0,0,0])
})
