import { SIZE } from './land.js'
import { ground } from './relief.js'

export const pitchMin = 12,
  pitchMax = 62
export const clampPitch = (value) => Math.max(pitchMin, Math.min(pitchMax, value))
export const span = SIZE * 2 + 30
const prefs = 'ew-chart-v1'
export function preferences(storage = () => localStorage) {
  let saved
  try {
    saved = JSON.parse(storage().getItem(prefs))
  } catch {}
  return {
    mode: ['flat', 'relief', '3d'].includes(saved?.mode) ? saved.mode : 'relief',
    pitch:
      typeof saved?.pitch === 'number' && saved.pitch >= pitchMin && saved.pitch <= pitchMax
        ? +saved.pitch
        : 45,
    lines: saved?.lines === true,
    exaggerated: saved?.exaggerated !== false,
    yaw: 0,
  }
}
export function remember({ mode, pitch, lines, exaggerated }) {
  try {
    localStorage.setItem(prefs, JSON.stringify({ mode, pitch, lines, exaggerated }))
  } catch {}
}

// Orthographic projection. Keep the centre under the fingers, and leave
// enough room for the corners when rotating a whole-world overview.
export function camera(view, width, survey, size = span) {
  const { cx, cz, zoom, yaw } = view
  const raised = view.mode === '3d' ? (view.blend ?? 1) : 0
  const angle = raised * yaw,
    pitch = (raised * view.pitch * Math.PI) / 180
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    depth = Math.cos(pitch)
  const fit = 1 + (Math.abs(cos) + Math.abs(sin) - 1) * Math.max(0, 2 - zoom)
  const scale = (width * zoom) / (size * fit)
  const lift = Math.sin(pitch) * (view.exaggerated === false ? 1 : 1 + 0.7 / Math.sqrt(zoom))
  const mid = width / 2
  const height = (x, z) => (survey?.known(x, z) ? ground(x, z) : 0)
  const base = lift * 10
  const X = (x, z) => mid + scale * ((x - cx) * cos - (z - cz) * sin)
  const Z = (z, x, y) =>
    mid + scale * (base + ((x - cx) * sin + (z - cz) * cos) * depth - (lift ? lift * (y ?? height(x, z)) : 0))
  function world(u, v, y = 0) {
    const right = (u - mid) / scale,
      down = ((v - mid) / scale - base + lift * y) / depth
    return [cx + right * cos + down * sin, cz - right * sin + down * cos]
  }
  function anchor(point, u, v, y) {
    const [x, z] = world(u, v, y)
    view.cx += point[0] - x
    view.cz += point[1] - z
  }
  return { X, Z, world, anchor, scale, depth, lift, base, cos, sin, mid, height }
}

export function mapGestures(chart, view, limits, draw, tap, access) {
  const fingers = new Map(),
    width = chart.width
  const project = () =>
    camera(limits().size === span ? view : { ...view, mode: 'flat' }, width, access(), limits().size)
  const pixel = (e) => {
    const r = chart.getBoundingClientRect()
    return [((e.clientX - r.left) * width) / r.width, ((e.clientY - r.top) * width) / r.height]
  }
  function pick([u, v]) {
    const cam = project(),
      y = cam.lift ? chart.land?.pick?.(u, v) || 0 : 0
    return [...cam.world(u, v, y), y]
  }
  function zoom(e, factor) {
    const [u, v] = pixel(e),
      point = pick([u, v])
    view.zoom = Math.max(1, Math.min(limits().max, view.zoom * factor))
    project().anchor(point, u, v, point[2])
    draw()
  }
  chart.onwheel = (e) => {
    e.preventDefault()
    zoom(e, e.deltaY < 0 ? 1.18 : 1 / 1.18)
  }
  chart.ondblclick = (e) => zoom(e, 1.8)
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0])
  const distance = (a, b) => Math.max(10, Math.hypot(b[0] - a[0], b[1] - a[1]))
  let start,
    dragged = false,
    frame = 0
  const tilted = () => limits().size === span && view.mode === '3d'
  function begin(e) {
    const [a, b] = fingers.values()
    const pos = b ? mid(a, b) : a
    start = {
      pos,
      point: pick(pos),
      yaw: view.yaw,
      pitch: view.pitch,
      zoom: view.zoom,
      rotate: tilted() && (e.shiftKey || e.button === 2),
      dist: b && distance(a, b),
      angle: b && angle(a, b),
    }
  }
  chart.oncontextmenu = (e) => e.preventDefault()
  chart.onpointerdown = (e) => {
    if (fingers.size >= 2 || (e.button && !(tilted() && e.button === 2))) return
    chart.finishTransition?.()
    chart.setPointerCapture?.(e.pointerId)
    chart.dragging = true
    fingers.set(e.pointerId, pixel(e))
    dragged = fingers.size === 2 || e.button === 2
    begin(e)
  }
  chart.onpointermove = (e) => {
    const pos = pixel(e)
    if (!fingers.has(e.pointerId)) {
      if (e.pointerType === 'mouse') chart.cursor = pick(pos).slice(0, 2).map(Math.round)
      return
    }
    fingers.set(e.pointerId, pos)
    const [a, b] = fingers.values()
    const [u, v] = b ? mid(a, b) : a
    const dx = u - start.pos[0],
      dy = v - start.pos[1]
    if (!dragged && (Math.hypot(dx, dy) * chart.clientWidth) / width < 5) return
    dragged = true
    if (b) view.zoom = Math.min(limits().max, Math.max(1, (start.zoom * distance(a, b)) / start.dist))
    const turn = tilted() && (b || start.rotate)
    if (turn) {
      view.yaw = start.yaw + (b ? angle(a, b) - start.angle : (dx / width) * 5)
      view.pitch = clampPitch(start.pitch - (dy / width) * 85)
    }
    project().anchor(start.point, start.rotate ? start.pos[0] : u, turn ? start.pos[1] : v, start.point[2])
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        if (chart.isConnected) draw(true)
      })
  }
  function end(e) {
    if (!fingers.delete(e.pointerId)) return
    chart.dragging = fingers.size > 0
    if (fingers.size) {
      begin(e)
      return
    }
    cancelAnimationFrame(frame)
    frame = 0
    if (dragged) {
      draw()
      if (tilted()) remember(view)
    } else if (e.type === 'pointerup') {
      chart.cursor = pick(pixel(e)).slice(0, 2).map(Math.round)
      tap(e)
    }
  }
  chart.onpointerup = chart.onpointercancel = chart.onlostpointercapture = end
  chart.onpointerleave = (e) => {
    if (e.pointerType === 'mouse') chart.cursor = null
  }
}
