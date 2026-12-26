// A small swipe should rotate even when the finger is lifted between frames.
const tapSlop = 6

export const interactionRange = (target) => target.runeSmith ? 2.45 : (target.r || 0) + 2.35

// Use the event source, since a tablet can also have a mouse or trackpad.
// Only clicks can create a destination. Taps resolve immediately or select a target.
export function worldAction(pointerType, target, distance, attackRange) {
  if (pointerType !== 'touch') return target ? 'approach' : 'walk'
  if (!target) return 'ignore'
  if (attackRange) return distance <= attackRange ? 'attack' : 'select'
  return distance < interactionRange(target) ? 'use' : 'select'
}

// Ignore slight lateral drift on straight strokes, but reconsider both axes
// on every segment so turns, corners and diagonal drags need no second touch.
export function lookDelta(from, to) {
  const dx = from.clientX - to.clientX,
    dy = to.clientY - from.clientY
  return [
    Math.abs(dx) > Math.abs(dy) * 0.2 ? dx * 0.27 : 0,
    Math.abs(dy) > Math.abs(dx) * 0.2 ? dy * 0.18 : 0,
  ]
}

// A thumb can drift inside one rune while the other hand holds the stick.
// The same threshold starts a drag, so a press cannot become both actions.
export const runeTapSlop = 15

// A second finger can produce pointer events without a browser click.
// Use the existing button handlers for both inputs. A native follow-up click
// must never fire a second attack or close a map that just opened.
export function movingButtons(root, controlling) {
  const presses = new Map(),
    handled = new WeakSet()
  const buttonAt = (e) => e.target.closest('#hud button, #panel button, #slot-picker button')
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
      if (e.pointerType !== 'touch' || button.disabled) return
      // A scrolling rack still needs a second-finger tap. Native scrolling
      // cancels the pointer, and release must still be over the same rune.
      const rune = button.dataset?.rune && !button.closest('#rack-list.editing')
      if (!rune && !controlling()) return
      if (rune) handled.add(button)
      // Combat controls react on press. Lists remain scrollable and activate on release.
      if (button.closest('#strikepad')) {
        e.preventDefault()
        activate(button)
      } else presses.set(e.pointerId, { button, rune, x: e.clientX, y: e.clientY })
    },
    true,
  )
  const moved = (e, press) => Math.hypot(e.clientX - press.x, e.clientY - press.y) >= (press.rune ? runeTapSlop : tapSlop)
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
      if (moved(e, press) || buttonAt(e) !== press.button) return
      // Touch capture can report the original rune even over its neighbour.
      if (press.rune && !press.button.contains(root.elementFromPoint(e.clientX, e.clientY))) return
      activate(press.button)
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
export function touchControls(canvas, { tap, target, zoom, rotate, stop }) {
  const pad = document.querySelector('#stick'),
    knob = pad.querySelector('i')
  const axis = { x: 0, z: 0, run: false }
  const fingers = new Map()
  let owner,
    fallback = false,
    hold,
    origin,
    pinching = false,
    span = 0
  const distance = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
  const show = () => {
    if (document.body.classList.contains('touch')) return
    document.body.classList.add('touch')
    document.querySelector('#scene').setAttribute('aria-label', 'Spielwelt, zum Auswählen antippen')
  }
  if (navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches) show()
  const resetStick = () => {
    owner = null
    fallback = false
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
    fingers.clear()
  }
  function steer(e) {
    if (owner !== e.pointerId) return
    const rect = pad.getBoundingClientRect(),
      r = rect.width * 0.345
    if (!r) return resetStick()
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
  function beginStick(e) {
    if (owner != null && !e.isPrimary && pad.hasPointerCapture?.(owner) !== false) return
    resetStick()
    e.preventDefault()
    try {
      pad.setPointerCapture(e.pointerId)
    } catch {
      // If WebKit refuses capture, still track this finger until up/cancel.
      fallback = true
    }
    owner = e.pointerId
    stop()
    steer(e)
  }
  pad.onpointerdown = beginStick
  pad.onpointermove = steer
  document.addEventListener('pointermove', e => {
    if (fallback && e.target !== pad) steer(e)
  }, true)
  for (const type of ['pointerup', 'pointercancel'])
    document.addEventListener(type, e => {
      if (fallback && owner === e.pointerId) resetStick()
    }, true)
  pad.onlostpointercapture =
    pad.onpointerup =
    pad.onpointercancel =
      (e) => {
        if (owner === e.pointerId) resetStick()
      }
  function start(e) {
    show()
    // Only scene starts can enter this margin. Buttons keep their own hit
    // targets. Never reclassify a swipe after the initial contact.
    const rect = pad.getBoundingClientRect()
    if (rect.width && rect.height) {
      const dx = Math.abs(e.clientX - rect.left - rect.width / 2)
      const dy = Math.abs(e.clientY - rect.top - rect.height / 2)
      if ((dx <= rect.width / 2 && dy <= rect.height / 2) ||
          Math.hypot(dx, dy) <= rect.width / 2 + 14) return beginStick(e)
    }
    e.preventDefault()
    try {
      canvas.setPointerCapture(e.pointerId)
    } catch {
      return
    }
    fingers.set(e.pointerId, e)
    clearTimeout(hold)
    if (fingers.size > 1 || pinching) {
      pinching = true
      origin = null
      if (fingers.size === 2) span = distance(fingers.values())
      return
    }
    origin = e
    hold = setTimeout(() => {
      origin = null
      target(e)
    }, 420)
  }
  function move(e) {
    const before = fingers.get(e.pointerId)
    if (!before) return
    fingers.set(e.pointerId, e)
    if (fingers.size === 2) {
      const d = distance(fingers.values())
      if (d > 10 && span > 10) zoom(d / span)
      span = d
    } else if (fingers.size === 1 && !pinching) {
      if (origin && distance([origin, e]) <= tapSlop) return
      clearTimeout(hold)
      const last = origin || before
      origin = null
      rotate(...lookDelta(last, e))
    }
  }
  function end(e) {
    const last = fingers.get(e.pointerId)
    if (last && e.type === 'pointerup' && !pinching && distance([origin || last, e]) > 0) move(e)
    if (!fingers.delete(e.pointerId)) return
    if (fingers.size === 2) span = distance(fingers.values())
    clearTimeout(hold)
    if (origin && !pinching && e.type === 'pointerup') tap(e)
    origin = null
    if (!fingers.size) pinching = false
  }
  return { start, move, end, reset, axis }
}
