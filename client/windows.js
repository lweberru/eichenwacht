// Positions use the free space, so a saved edge stays on screen after resizing.
export const fraction = (value, space) => (space > 0 ? Math.max(0, Math.min(1, value / space)) : 0)
export function fitWindow(x, y, width, height, screenWidth, screenHeight) {
  const w = Math.max(0, screenWidth - width - 12),
    h = Math.max(0, screenHeight - height - 12)
  return { x: 6 + fraction(x - 6, w) * w, y: 6 + fraction(y - 6, h) * h }
}
// A saved favorites bar can cover the entire map after a character or orientation change.
// Move the map and its camera buttons together, without overwriting the player's preference.
function overlaps(a, b) {
  return a.x < b.right && a.x + a.width > b.left && a.y < b.bottom && a.y + a.height > b.top
}
export function clearRadar(box, obstacle, width, height) {
  if (!overlaps(box, obstacle)) return
  const gap = 8
  const candidates = [
    { x: obstacle.left - box.width - gap, y: box.y },
    { x: obstacle.right + gap, y: box.y },
    { x: box.x, y: obstacle.top - box.height - gap },
    { x: box.x, y: obstacle.bottom + gap },
  ]
  const distance = (pt) => Math.hypot(pt.x - box.x, pt.y - box.y)
  return candidates
    .map(({ x, y }) => fitWindow(x, y, box.width, box.height, width, height))
    .filter((pt) => !overlaps({ ...box, ...pt }, obstacle))
    .sort((a, b) => distance(a) - distance(b))[0]
}
export function menuHome(radar, tools, menu, width, height) {
  const x = radar.left - menu.width - 14
  const y = radar.top + (radar.height - menu.height) / 2
  // On phones the character portrait already occupies the space to the left.
  if (width < 621)
    return fitWindow(width - menu.width - 12, tools.bottom + 14, menu.width, menu.height, width, height)
  if (x < 6) return fitWindow(radar.right + 14, y, menu.width, menu.height, width, height)
  if (x < width * 0.55 && height <= 600)
    return fitWindow(
      radar.right - menu.width,
      Math.max(radar.bottom, tools.bottom) + 13,
      menu.width,
      menu.height,
      width,
      height,
    )
  return fitWindow(x, y, menu.width, menu.height, width, height)
}

// Keep the location, route and boss tracker together. A dragged control may
// split their row in two. Only move down when neither side has room to read.
export function feedLane(width, top, height, obstacles, scale = 1) {
  const gap = Math.min(14 * scale, width * 0.02)
  const minimum = Math.min(width * 0.32, 215 * scale)
  const sorted = obstacles.filter((b) => b.right > b.left).sort((a, b) => a.left - b.left)
  let y = top
  for (;;) {
    let left = gap,
      next = Infinity,
      best
    function consider(right) {
      const size = Math.min(510 * scale, right - left)
      const x = Math.max(left, Math.min((width - size) / 2, right - size))
      const offset = Math.abs(x + size / 2 - width / 2)
      if (!best || size > best.width || (size === best.width && offset < best.offset))
        best = { x, width: size, offset }
    }
    for (const box of sorted) {
      if (box.bottom + gap <= y || box.top >= y + height + gap) continue
      consider(box.left - gap)
      left = Math.max(left, box.right + gap)
      next = Math.min(next, box.bottom + gap)
    }
    consider(width - gap)
    if (best.width >= minimum) return { x: best.x, width: best.width, y }
    y = next
  }
}
// All coordinates here are screen pixels. Leave the play area clear even
// when party, event and chat change height or the touch controls move.
export function questColumn(hud, journal, team, event, controls, width, scale) {
  const gap = 9 * scale
  const top = Math.max(journal.bottom, team.bottom, event.bottom) + gap
  let bottom = hud.bottom
  for (const box of controls) {
    if (box.bottom > top && box.left < journal.left + width && box.right > journal.left)
      bottom = Math.min(bottom, box.top)
  }
  return {
    left: (journal.left - hud.left) / scale,
    top: (top - hud.top) / scale,
    maxHeight: Math.max(0, bottom - gap - top) / scale,
  }
}
// Position the animal controls in screen pixels like the movable stick. Keep the
// middle free for nearby actions and the bottom row for the eight quick slots.
export function animalDock(hud, stick, bar, pair, scale) {
  const gap = 10 * scale
  const side = bar.left - pair.width - 2 * gap
  const aboveBar = bar.top - gap - pair.height
  if (!stick.width) {
    return side >= gap
      ? { left: side, top: bar.top + (bar.height - pair.height) / 2 }
      : { left: gap, top: aboveBar }
  }
  const left = stick.right + gap
  const top = stick.top + (stick.height - pair.height) / 2
  if (left + pair.width <= hud.width / 2 - 112 * scale)
    return { left, top: Math.min(top, aboveBar) }
  // With the stick moved inwards, its former space is within thumb reach.
  if (stick.left >= pair.width + 2 * gap)
    return { left: Math.min(stick.left - pair.width - gap, Math.max(gap, side)), top: Math.min(top, aboveBar) }
  return { left: Math.max(gap, stick.left + (stick.width - pair.width) / 2), top: stick.top - pair.height - gap }
}

export function gameWindows(panel, radar, tools, menu) {
  const hud = menu.parentElement
  const menuKey = () => (innerWidth > innerHeight ? 'menu-wide' : 'menu-tall')
  const scale = () => hud.getBoundingClientRect().width / hud.offsetWidth || 1
  const rack = hud.querySelector('#spell-rack')
  const toggle = hud.querySelector('#rack-toggle')
  const feed = hud.querySelector('#hud-feed')
  const column = hud.querySelector('#quest-column')
  const anchors = ['#journal', '#team-toggle', '#quick-nav'].map((id) => hud.querySelector(id))
  const animals = hud.querySelector('#animals')
  const lower = [hud.querySelector('#bar'), hud.querySelector('#stick'), animals]
  const blockers = hud.querySelectorAll(
    '#profile, #quick-nav, #animals, #quest-column, .player-actions, #menu, #radar, #camera-tools, #spell-rack, #rack-toggle',
  )
  let pending
  function scheduleFeed() {
    if (pending) return
    pending = requestAnimationFrame(() => {
      pending = null
      const ratio = scale()
      if (!ratio || !hud.offsetWidth) return
      const bounds = hud.getBoundingClientRect()
      if (animals.offsetWidth) {
        const [bar, stick, pair] = lower.map(el => el.getBoundingClientRect())
        const dock = animalDock(bounds, stick, bar, pair, ratio)
        animals.style.left = (dock.left - bounds.left) / ratio + 'px'
        animals.style.top = (dock.top - bounds.top) / ratio + 'px'
      }
      const layout = questColumn(
        bounds,
        ...anchors.map((el) => el.getBoundingClientRect()),
        lower.map((el) => el.getBoundingClientRect()),
        column.getBoundingClientRect().width,
        ratio,
      )
      column.classList.toggle('compact', layout.maxHeight < 150)
      for (const [key, value] of Object.entries(layout)) column.style[key] = value + 'px'
      const top = parseFloat(getComputedStyle(feed).top) * ratio
      const topEdge = feed.getBoundingClientRect().top
      const height = Math.max(
        160 * ratio,
        ...Array.from(feed.children, (el) => el.getBoundingClientRect().bottom - topEdge),
      )
      const boxes = Array.from(blockers, (el) => el.getBoundingClientRect())
      const rect = feedLane(innerWidth, top, height, boxes, ratio)
      Object.assign(feed.style, {
        left: rect.x / ratio + 'px',
        width: rect.width / ratio + 'px',
        marginTop: (rect.y - top) / ratio + 'px',
        transform: 'none',
        right: 'auto',
      })
    })
  }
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
  function positionMenu() {
    scheduleFeed()
    if (drag?.name === menuKey() || drag?.name === 'mini') return
    const box = menu.getBoundingClientRect()
    if (!box.width) return
    if (!rack.hidden) {
      const bar = rack.getBoundingClientRect()
      const tab = toggle.getBoundingClientRect()
      const obstacle = { left: Math.min(bar.left, tab.left), top: bar.top, right: bar.right, bottom: bar.bottom }
      const free = clearRadar(radarRect(), obstacle, innerWidth, innerHeight)
      if (free) setXY('mini', free.x, free.y)
    }
    if (positions[menuKey()]) {
      restore(menuKey(), box)
      if (!overlaps(radarRect(), menu.getBoundingClientRect())) return
    }
    const at = menuHome(
      radar.getBoundingClientRect(),
      tools.getBoundingClientRect(),
      box,
      innerWidth,
      innerHeight,
    )
    setXY(menuKey(), at.x, at.y)
  }
  function setXY(id, x, y, keep = false) {
    const box =
      id === 'mini'
        ? radarRect()
        : id === menuKey()
          ? menu.getBoundingClientRect()
          : panel.getBoundingClientRect()
    const pt = fitWindow(x, y, box.width, box.height, innerWidth, innerHeight)
    if (keep)
      positions[id] = [
        fraction(pt.x - 6, innerWidth - box.width - 12),
        fraction(pt.y - 6, innerHeight - box.height - 12),
      ]
    if (id === menuKey()) {
      const ratio = scale()
      menu.style.left = pt.x / ratio + 'px'
      menu.style.top = pt.y / ratio + 'px'
      scheduleFeed()
    } else if (id === 'mini') {
      const ratio = scale()
      const dx = (pt.x - box.x) / ratio,
        dy = (pt.y - box.y) / ratio
      const [oldX, oldY] = (radar.style.translate || '0px 0px').split(' ').map(parseFloat)
      radar.style.translate = tools.style.translate = oldX + dx + 'px ' + ((oldY || 0) + dy) + 'px'
      scheduleFeed()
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
    if (page !== 'quests' && page !== 'chronicle' && page !== 'voyage') return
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
    positionMenu()
    show(page)
  }
  function bind(el) {
    const isMap = el === radar,
      isMenu = el === menu
    let moved = false
    el.addEventListener('pointerdown', (e) => {
      if (drag || e.button !== 0 || (el === head && e.target.closest('button,input,select,a'))) return
      moved = false
      const rect = isMap ? radarRect() : (isMenu ? menu : panel).getBoundingClientRect()
      drag = {
        id: e.pointerId,
        name: isMap ? 'mini' : isMenu ? menuKey() : page,
        x: e.clientX,
        y: e.clientY,
        left: rect.x,
        top: rect.y,
      }
      const handle = isMenu ? e.target.closest('button') || el : el
      handle.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== drag?.id) return
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y
      if (!moved && Math.hypot(x, y) < 6) return
      if (isMenu) {
        document.querySelector('#tip').style.display = 'none'
        menu.classList.add('moving')
      }
      moved = true
      setXY(drag.name, drag.left + x, drag.top + y, true)
    })
    function end(e) {
      if (e.pointerId !== drag?.id) return
      drag = null
      if (isMenu) menu.classList.remove('moving')
      if (moved) {
        save()
        if (isMap) positionMenu()
        if (isMap) show(page)
      }
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(event, end)
    el.addEventListener(
      'click',
      (e) => {
        if (!moved || !e.detail || (el === head && e.target.closest('button'))) return
        moved = false
        e.stopImmediatePropagation()
        e.preventDefault()
      },
      true,
    )
  }
  bind(head)
  bind(radar)
  bind(menu)
  menu.ondblclick = (e) => {
    if (e.target.closest('button')) return
    delete positions[menuKey()]
    save()
    positionMenu()
  }
  const menuObserver = new ResizeObserver(positionMenu)
  for (const el of [menu, radar, hud, rack]) menuObserver.observe(el)
  rack.addEventListener('rackmove', positionMenu)
  hud.addEventListener('stickmove', scheduleFeed)
  const feedObserver = new ResizeObserver(scheduleFeed)
  for (const el of [...blockers, ...lower, ...feed.children]) feedObserver.observe(el)
  new MutationObserver(positionMenu).observe(hud, {
    attributes: true,
    attributeFilter: ['class', 'style'],
  })
  head.ondblclick = (e) => {
    if (e.target.closest('button')) return
    delete positions[page]
    save()
    show(page)
  }
  // Safari can return from the app switcher without a window resize.
  let restoring
  function restoreVisible() {
    if (document.hidden || restoring) return
    restoring = requestAnimationFrame(() => {
      restoring = null
      if (!drag && hud.offsetWidth) resize()
    })
  }
  window.addEventListener('pageshow', restoreVisible)
  window.addEventListener('focus', restoreVisible)
  document.addEventListener('visibilitychange', restoreVisible)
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
