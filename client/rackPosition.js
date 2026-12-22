import { fitWindow, fraction } from './windows.js'

// Use the actual gap between HUD elements in unscaled HUD coordinates.
export function rackGap(height, width, blockers) {
  let top = 10, gap = { top, height: 0 }
  for (const b of [...blockers, { top: height, right: width, bottom: height }].sort((a, b) => a.top - b.top)) {
    if (b.right <= width - 190 || b.bottom <= top) continue
    if (b.top - top - 10 > gap.height) gap = { top, height: b.top - top - 10 }
    top = Math.max(top, b.bottom + 10)
  }
  return gap
}

export function rackPosition(panel, scaleContent) {
  const hud = panel.parentElement, grip = panel.querySelector('#rack-grip')
  const blockers = [...hud.querySelectorAll('#radar,#camera-tools,#menu,#strikepad')]
  const key = () => 'eichenwacht.rack.' + (innerWidth > innerHeight ? 'wide' : 'tall')
  const ratio = () => hud.getBoundingClientRect().width / hud.offsetWidth || 1
  let drag, pending
  function read() {
    try {
      const pair = JSON.parse(localStorage.getItem(key()))
      if (Array.isArray(pair) && pair.length === 2 && pair.every(v => Number.isFinite(v) && v >= 0 && v <= 1))
        return pair
    } catch {}
  }
  function place(x, y, save = false) {
    const { width, height } = panel.getBoundingClientRect()
    const pos = fitWindow(x - 43 * ratio(), y, width + 43 * ratio(), height, innerWidth, innerHeight)
    panel.style.left = pos.x / ratio() + 43 + 'px'
    panel.style.top = pos.y / ratio() + 'px'
    if (save) {
      const relative = [fraction(pos.x - 6, innerWidth - width - 43 * ratio() - 12),
        fraction(pos.y - 6, innerHeight - height - 12)]
      try { localStorage.setItem(key(), JSON.stringify(relative)) } catch {}
      panel.dispatchEvent(new Event('rackmove'))
    }
  }
  function layout() {
    if (panel.hidden || drag) return
    const saved = read(), scale = ratio()
    const width = hud.clientWidth, height = hud.clientHeight
    const boxes = blockers.map(b => b.getBoundingClientRect()).filter(b => b.width && b.height)
      .map(b => ({ top: b.top / scale, bottom: b.bottom / scale, right: b.right / scale }))
    let gap = saved ? { top: 6 / scale, height: height - 12 / scale } : rackGap(height, width, boxes)
    if (gap.height < 172) gap = { top: 8, height: height - 16 }
    scaleContent(gap.height)
    const w = panel.offsetWidth, h = panel.offsetHeight
    if (saved) {
      place(6 + saved[0] * (innerWidth - (w + 43) * scale - 12) + 43 * scale,
        6 + saved[1] * (innerHeight - h * scale - 12))
    } else {
      place((width - w - 10) * scale, (gap.top + Math.max(0, gap.height - h) / 2) * scale)
    }
  }
  const schedule = () => {
    if (!pending) pending = requestAnimationFrame(() => { pending = null; layout() })
  }
  const resize = new ResizeObserver(schedule)
  for (const node of [hud, ...blockers]) resize.observe(node)
  const observer = new MutationObserver(schedule)
  for (const el of blockers) observer.observe(el, { attributes: true, attributeFilter: ['style', 'hidden'] })
  window.addEventListener('resize', schedule)
  function reset(all = false) {
    try {
      for (const id of all ? ['eichenwacht.rack.wide', 'eichenwacht.rack.tall'] : [key()]) localStorage.removeItem(id)
    } catch {}
    layout()
  }
  grip.ondblclick = () => reset()
  grip.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return reset() }
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!dir) return
    e.preventDefault()
    e.stopPropagation()
    const box = panel.getBoundingClientRect()
    place(box.left + dir[0] * 16, box.top + dir[1] * 16, true)
  }
  grip.onpointerdown = e => {
    if (drag || e.button !== 0) return
    const box = panel.getBoundingClientRect()
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: box.left - e.clientX, dy: box.top - e.clientY }
    grip.setPointerCapture(e.pointerId)
  }
  grip.onpointermove = e => {
    if (e.pointerId !== drag?.id) return
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return
    if (!drag.moved) scaleContent(hud.clientHeight - 12 / ratio())
    drag.moved = true
    place(e.clientX + drag.dx, e.clientY + drag.dy)
  }
  grip.onpointerup = e => {
    if (e.pointerId !== drag?.id) return
    if (drag.moved) place(e.clientX + drag.dx, e.clientY + drag.dy, true)
    drag = null
    schedule()
  }
  grip.onpointercancel = grip.onlostpointercapture = e => {
    if (drag?.id === e.pointerId) { drag = null; schedule() }
  }
  return { layout, reset }
}
