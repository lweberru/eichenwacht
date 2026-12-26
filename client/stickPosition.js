// Work in screen pixels. Only the final translation uses the HUD's CSS scale.
export function fitStick(dx, dy, box, width, height, obstacles = [], inset = 6, bottom = 6) {
  const limit = (v, min, max) => Math.max(Math.min(0, min), Math.min(Math.max(0, max), v))
  let floor = height - bottom
  for (const other of obstacles) {
    if (other.width && other.left < box.right && other.top >= box.bottom)
      floor = Math.min(floor, other.top - 8)
  }
  const y = limit(dy, Math.max(168 - box.top, -height * 0.23), floor - box.bottom)
  let right = width * 0.49
  for (const other of obstacles) {
    if (other.width && box.top + y < other.bottom + 8 && box.bottom + y > other.top - 8)
      right = Math.min(right, other.left - 8)
  }
  return { x: limit(dx, inset - box.left, right - box.right), y }
}

export function stickPosition(pad, release) {
  const modal = document.querySelector('#stick-position')
  const body = document.body
  let drag, box, obstacles, scale, inset, bottom, offset
  const key = () => 'eichenwacht.stick.' + (innerWidth > innerHeight ? 'landscape' : 'portrait')
  function place(x, y) {
    offset = fitStick(x, y, box, innerWidth, innerHeight, obstacles, inset, bottom)
    body.style.setProperty('--stick-x', offset.x / scale + 'px')
    body.style.setProperty('--stick-lift', -offset.y / scale + 'px')
    pad.dispatchEvent(new Event('stickmove', { bubbles: true }))
  }
  function restore() {
    drag = null
    if (!body.classList.contains('touch')) return
    body.style.removeProperty('--stick-x')
    body.style.removeProperty('--stick-lift')
    box = pad.getBoundingClientRect()
    if (!box.width) return
    scale = box.width / pad.offsetWidth
    const style = getComputedStyle(modal)
    inset = parseFloat(style.paddingLeft) || 6
    bottom = parseFloat(style.paddingBottom) || 6
    obstacles = ['#bar', '#chat-toggle'].map((id) => document.querySelector(id).getBoundingClientRect())
    let saved
    try {
      saved = JSON.parse(localStorage.getItem(key()))
    } catch {}
    place(Number.isFinite(saved?.x) ? saved.x : 0, Number.isFinite(saved?.y) ? saved.y : 0)
  }
  function save() {
    try {
      localStorage.setItem(key(), JSON.stringify(offset))
    } catch {}
  }
  modal.onpointerdown = (e) => {
    if (drag || e.button !== 0 || e.target !== modal) return
    e.preventDefault()
    const area = pad.getBoundingClientRect()
    const onPad =
      Math.hypot(e.clientX - area.left - area.width / 2, e.clientY - area.top - area.height / 2) <=
      area.width / 2
    drag = {
      id: e.pointerId,
      x: onPad ? e.clientX - offset.x : box.left + box.width / 2,
      y: onPad ? e.clientY - offset.y : box.top + box.height / 2,
    }
    modal.setPointerCapture(e.pointerId)
    modal.onpointermove(e)
  }
  modal.onpointermove = (e) => {
    if (drag?.id === e.pointerId) place(e.clientX - drag.x, e.clientY - drag.y)
  }
  modal.onpointerup =
    modal.onlostpointercapture =
    modal.onpointercancel =
      (e) => {
        if (drag?.id === e.pointerId) drag = null
      }
  modal.querySelector('[data-default]').onclick = () => place(0, 0)
  modal.querySelector('[data-save]').onclick = () => {
    save()
    modal.close()
  }
  modal.onkeydown = (e) => {
    e.stopPropagation()
    const delta = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]
    if (delta) {
      e.preventDefault()
      place(offset.x + delta[0], offset.y + delta[1])
    }
  }
  modal.onclose = restore
  window.addEventListener('resize', restore)
  new ResizeObserver(() => {
    if (!modal.open) restore()
  }).observe(pad)
  return {
    open() {
      release()
      modal.showModal()
      restore()
    },
    close: () => modal.close(),
  }
}
