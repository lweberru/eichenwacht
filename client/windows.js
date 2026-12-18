// Positions use the free space, so a saved edge stays on screen after resizing.
export const fraction = (value, space) => (space > 0 ? Math.max(0, Math.min(1, value / space)) : 0)
export function fitWindow(x, y, width, height, screenWidth, screenHeight) {
  const w = Math.max(0, screenWidth - width - 12),
    h = Math.max(0, screenHeight - height - 12)
  return { x: 6 + fraction(x - 6, w) * w, y: 6 + fraction(y - 6, h) * h }
}
export function gameWindows(panel, radar, tools) {
  const key = 'eichenwacht.windows.v1'
  let positions = {},
    page = '',
    drag
  try {
    for (const [id, v] of Object.entries(JSON.parse(localStorage.getItem(key) || '{}')))
      if (Array.isArray(v) && v.length === 2 && v.every((n) => Number.isFinite(n) && n >= 0 && n <= 1))
        positions[id] = v
  } catch {}
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(positions))
    } catch {}
  }
  const head = panel.querySelector('header')
  head.title = 'Am Titel ziehen · Doppelklick setzt die Position zurück'
  radar.title = 'Klicken für Weltkarte · Ziehen zum Verschieben'
  function radarRect() {
    const a = radar.getBoundingClientRect(),
      b = tools.getBoundingClientRect()
    const x = Math.min(a.left, b.left),
      y = Math.min(a.top, b.top)
    return { x, y, width: Math.max(a.right, b.right) - x, height: Math.max(a.bottom, b.bottom) - y }
  }
  function setXY(id, x, y, keep = false) {
    const box = id === 'mini' ? radarRect() : panel.getBoundingClientRect()
    const pt = fitWindow(x, y, box.width, box.height, innerWidth, innerHeight)
    if (keep)
      positions[id] = [
        fraction(pt.x - 6, innerWidth - box.width - 12),
        fraction(pt.y - 6, innerHeight - box.height - 12),
      ]
    if (id === 'mini') {
      const scale = tools.getBoundingClientRect().width / tools.offsetWidth || 1
      const dx = (pt.x - box.x) / scale,
        dy = (pt.y - box.y) / scale
      const [oldX, oldY] = (radar.style.translate || '0px 0px').split(' ').map(parseFloat)
      radar.style.translate = tools.style.translate = oldX + dx + 'px ' + ((oldY || 0) + dy) + 'px'
    } else
      Object.assign(panel.style, {
        left: pt.x + 'px',
        right: 'auto',
        top: pt.y + 'px',
        transform: 'none',
      })
  }
  function restore(id, box) {
    const [x, y] = positions[id]
    setXY(id, 6 + x * (innerWidth - box.width - 12), 6 + y * (innerHeight - box.height - 12))
  }
  function layout() {
    if (!page || panel.hidden || drag) return
    if (positions[page]) return restore(page, panel.getBoundingClientRect())
    if (page !== 'quests' && page !== 'chronicle') return
    const mini = radarRect(),
      box = panel.getBoundingClientRect()
    const combat = document.querySelector('#strikepad').getBoundingClientRect()
    // Keep the entire quarter circle clear when the journal opens next to the radar.
    const edgeX = combat.width && combat.x > innerWidth / 2 ? Math.min(mini.x, combat.x - 6) : mini.x
    const left = edgeX - box.width - 16,
      right = mini.x + mini.width + 16
    if (left > 5 || right + box.width < innerWidth - 5) {
      setXY(page, left > 5 ? left : right, (innerHeight - box.height) / 2)
    } else {
      const edge = mini.y + mini.height + 12
      const above = mini.y - 12
      const room = Math.max(above, innerHeight - edge) - 8
      if (room < 180) return
      panel.style.setProperty('--reading-height', room + 'px')
      setXY(page, (innerWidth - box.width) / 2, above > innerHeight - edge ? 8 : edge)
    }
  }
  function show(id) {
    page = id
    drag = null
    Object.assign(panel.style, { left: '', right: '', top: '', transform: '' })
    panel.style.removeProperty('--reading-height')
    layout()
  }
  function resize() {
    radar.style.translate = tools.style.translate = ''
    if (positions.mini) restore('mini', radarRect())
    show(page)
  }
  function bind(el, isMap) {
    let moved = false
    el.addEventListener('pointerdown', (e) => {
      if (drag || e.button !== 0 || (!isMap && e.target.closest('button,input,select,a'))) return
      moved = false
      const rect = isMap ? radarRect() : panel.getBoundingClientRect()
      drag = {
        id: e.pointerId,
        name: isMap ? 'mini' : page,
        x: e.clientX,
        y: e.clientY,
        left: rect.x,
        top: rect.y,
      }
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== drag?.id) return
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y
      if (!moved && Math.hypot(x, y) < 6) return
      moved = true
      setXY(drag.name, drag.left + x, drag.top + y, true)
    })
    function end(e) {
      if (e.pointerId !== drag?.id) return
      drag = null
      if (moved) {
        save()
        if (isMap) show(page)
      }
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      el.addEventListener(event, end)
    el.addEventListener(
      'click',
      (e) => {
        if (!moved || !e.detail || (!isMap && e.target.closest('button'))) return
        moved = false
        e.stopImmediatePropagation()
        e.preventDefault()
      },
      true,
    )
  }
  bind(head, false)
  bind(radar, true)
  head.ondblclick = (e) => {
    if (e.target.closest('button')) return
    delete positions[page]
    save()
    show(page)
  }
  window.addEventListener('resize', resize)
  new ResizeObserver(layout).observe(panel)
  resize()
  return {
    show,
    reset() {
      positions = {}
      save()
      resize()
    },
  }
}
