// A small swipe should rotate even when the finger is lifted between frames.
const tapSlop = 6

export const interactionRange = (target) => (target.r || 0) + 2.35

// Use the event source, since a tablet can also have a mouse or trackpad.
// Only clicks can create a destination. Taps resolve immediately or select a target.
export function worldAction(pointerType, target, distance, attackRange) {
  if (pointerType !== 'touch') return target ? 'approach' : 'walk'
  if (!target) return 'ignore'
  if (attackRange) return distance <= attackRange ? 'attack' : 'select'
  return distance < interactionRange(target) ? 'use' : 'select'
}

// Orbit follows the signed angle on the glass. Near the player, reduce the
// leverage instead of flipping the world when a finger crosses the centre.
export function orbitDegrees(from, to, pivot) {
  const x = from.clientX - pivot.x,
    y = from.clientY - pivot.y
  const u = to.clientX - pivot.x,
    v = to.clientY - pivot.y
  const cross = x * v - y * u,
    dot = x * u + y * v
  const floor = pivot.radius ** 2
  return (Math.atan2(cross, Math.max(dot, floor)) * 180) / Math.PI
}

// A second finger can produce pointer events without a browser click.
// Use the existing button handlers for both inputs. A native follow-up click
// must never fire a second attack or close a map that just opened.
export function movingButtons(root, controlling) {
  const presses = new Map(),
    handled = new WeakSet()
  const buttonAt = (e) => e.target.closest('#hud button, #panel button')
  function activate(button) {
    if (!button.isConnected || button.disabled) return
    handled.add(button)
    button.click()
  }
  root.addEventListener(
    'pointerdown',
    (e) => {
      const button = buttonAt(e)
      if (!button) return
      handled.delete(button)
      if (e.pointerType !== 'touch' || !controlling() || button.disabled) return
      // Combat controls react on press. Lists remain scrollable and activate on release.
      if (button.closest('#strikepad,#bar')) {
        e.preventDefault()
        activate(button)
      } else presses.set(e.pointerId, { button, x: e.clientX, y: e.clientY })
    },
    true,
  )
  const moved = (e, press) => Math.hypot(e.clientX - press.x, e.clientY - press.y) > 14
  root.addEventListener(
    'pointermove',
    (e) => {
      const press = presses.get(e.pointerId)
      if (press && moved(e, press)) presses.delete(e.pointerId)
    },
    true,
  )
  root.addEventListener('pointercancel', (e) => presses.delete(e.pointerId), true)
  root.addEventListener(
    'pointerup',
    (e) => {
      const press = presses.get(e.pointerId)
      if (!press) return
      presses.delete(e.pointerId)
      if (!moved(e, press) && buttonAt(e) === press.button) activate(press.button)
    },
    true,
  )
  root.addEventListener(
    'click',
    (e) => {
      if (!e.isTrusted || !e.detail || !handled.has(buttonAt(e))) return
      e.preventDefault()
      e.stopImmediatePropagation()
    },
    true,
  )
  return () => presses.clear()
}

// Treat two fingers on the scene as one camera gesture. The movement stick
// uses independent capture, so the other hand can still cast or attack.
export function touchControls(
  canvas,
  { tap, target, zoom, rotate, eyes, pivot, stop, cycle, clear, steal },
) {
  const pad = document.querySelector('#stick'),
    knob = pad.querySelector('i')
  const axis = { x: 0, z: 0, run: false }
  // Keep drags on the world and stick in the game. Forms, chat and panels retain native scrolling.
  for (const surface of [canvas, pad]) {
    surface.addEventListener(
      'touchmove',
      (e) => {
        if (e.cancelable) e.preventDefault()
      },
      { passive: false },
    )
  }
  const fingers = new Map()
  let owner,
    hold,
    origin,
    centre,
    dragging = false,
    pinching = false,
    span = 0
  const distance = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
  const show = () => {
    if (document.body.classList.contains('touch')) return
    document.body.classList.add('touch')
    document.querySelector('#chat').classList.add('folded')
  }
  if (navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches) show()
  const resetStick = () => {
    owner = null
    axis.x = axis.z = 0
    axis.run = false
    knob.style.transform = ''
    pad.classList.remove('run')
  }
  const resetButtons = movingButtons(document, () => owner != null || fingers.size > 0)
  function reset() {
    resetButtons()
    resetStick()
    clearTimeout(hold)
    origin = null
    pinching = false
    dragging = false
    fingers.clear()
  }
  function steer(e) {
    if (owner !== e.pointerId) return
    const rect = pad.getBoundingClientRect(),
      r = rect.width * 0.345
    const x = (e.clientX - rect.left - rect.width / 2) / r,
      z = (e.clientY - rect.top - rect.height / 2) / r
    const d = Math.hypot(x, z),
      norm = Math.max(1, d)
    axis.x = d < 0.15 ? 0 : x / d
    axis.z = d < 0.15 ? 0 : z / d
    axis.run = d > 0.94
    pad.classList.toggle('run', axis.run)
    knob.style.transform =
      'translate(' +
      (x / norm) * pad.offsetWidth * 0.32 +
      'px,' +
      (z / norm) * pad.offsetWidth * 0.32 +
      'px)'
  }
  pad.onpointerdown = (e) => {
    if (owner != null) return
    e.preventDefault()
    owner = e.pointerId
    pad.setPointerCapture(owner)
    stop()
    steer(e)
  }
  pad.onpointermove = steer
  pad.onlostpointercapture =
    pad.onpointerup =
    pad.onpointercancel =
      (e) => {
        if (owner === e.pointerId) resetStick()
      }
  document.querySelector('#cycle').onclick = cycle
  document.querySelector('#untarget').onclick = clear
  document.querySelector('#steal').onclick = steal
  function start(e) {
    show()
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, e)
    clearTimeout(hold)
    if (fingers.size > 1 || pinching) {
      pinching = true
      origin = null
      if (fingers.size === 2) span = distance(fingers.values())
      return
    }
    centre = pivot()
    dragging = false
    origin = e
    hold = setTimeout(() => {
      origin = null
      target(e)
    }, 420)
  }
  function move(e) {
    if (!fingers.has(e.pointerId)) return
    const before = [...fingers.values()]
    fingers.set(e.pointerId, e)
    if (fingers.size === 2) {
      const after = [...fingers.values()]
      const angle = ([a, b]) => Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX)
      const delta = angle(after) - angle(before)
      const rise = (e.clientY - before.find((v) => v.pointerId === e.pointerId).clientY) * 0.08
      if (span > 30) rotate((Math.atan2(Math.sin(delta), Math.cos(delta)) * 180) / Math.PI, rise)
      const d = distance(fingers.values())
      if (d > 10 && span > 10) zoom(d / span)
      span = d
    } else if (fingers.size === 1 && !pinching) {
      let last = before[0]
      if (!dragging) {
        if (origin && distance([origin, e]) <= tapSlop) return
        clearTimeout(hold)
        last = origin || last
        origin = null
        dragging = true
      }
      if (eyes()) rotate((last.clientX - e.clientX) * 0.27, (e.clientY - last.clientY) * 0.18)
      else {
        const yaw = orbitDegrees(last, e, centre)
        if (yaw) rotate(yaw, 0)
      }
    }
  }
  function end(e) {
    if (e.type === 'pointerup' && origin && distance([origin, e]) > tapSlop) move(e)
    if (!fingers.delete(e.pointerId)) return
    clearTimeout(hold)
    if (origin && !pinching && e.type === 'pointerup') tap(e)
    origin = null
    if (!fingers.size) pinching = false
  }
  return { start, move, end, reset, axis }
}
