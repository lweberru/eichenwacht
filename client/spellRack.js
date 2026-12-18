import { spells, names } from './world.js'
import { spellText } from './vitalText.js'
import { fieldMagic } from './elements.js'
import { remaining, recoverySeconds } from './combat.js'
import { orderedSpells, shortcut } from './bindings.js'
import { art } from './itemArt.js'

export function spellStatus(p, key, now) {
  const s = spells[key],
    wait = Math.ceil(remaining(p, key, now))
  const missing = p.freeCombat ? [] : Object.entries(s.cost).filter(([id, n]) => (p.bag[id] || 0) < n)
  const reason =
    shortcut(p, key).reason ||
    (wait
      ? 'Noch ' + wait + ' s'
      : p.mp < s.mana
        ? 'Zu wenig Mana'
        : missing.length
          ? 'Fehlt · ' + missing.map(([id]) => names[id]).join(', ')
          : '')
  return { reason, wait }
}
export function spellRack(send, cast, notice, icon) {
  const panel = document.querySelector('#spell-rack'),
    hud = panel.parentNode
  const get = (id) => panel.querySelector('#rack-' + id)
  const list = get('list'),
    body = get('body'),
    toggle = get('toggle'),
    sort = get('sort'),
    reset = get('reset'),
    ground = get('field'),
    info = get('info')
  let state,
    player,
    layout = '',
    open = true,
    selecting = false,
    selected,
    terrain = false,
    focus
  // Fit the unscaled HUD between the camera buttons and the strike pad.
  // On low landscape displays the map sits beside the drawer instead.
  function size() {
    if (panel.hidden || !open) return
    const width = hud.clientWidth,
      height = hud.clientHeight
    const bottom = parseFloat(getComputedStyle(panel).bottom)
    const room = height - bottom
    const narrow = innerWidth <= 620
    const tight = !narrow && room < 466
    const low = !narrow && !tight && room < 577
    hud.classList.toggle('rack-low', low)
    const top = tight ? 12 : narrow ? 363 : low ? 230 : 284
    let cols = narrow ? 4 : 3
    function fit() {
      return Math.floor((room - top - 83) / Math.ceil(list.childElementCount / cols)) - 6
    }
    const maxCols = narrow ? (width < 452 ? 4 : 5) : 6
    while (cols < maxCols && fit() < 43) cols++
    const cell = Math.max(
      32,
      Math.min(51, Math.max(39, fit()), Math.floor((width - (narrow ? 239 : 70)) / cols) - 6),
    )
    const available = Math.max(cell + 4, room - top - 83)
    list.style.maxHeight = available + 'px'
    list.classList.toggle(
      'scroll',
      available < (cell + 6) * Math.ceil(list.childElementCount / cols) - 6,
    )
    panel.style.setProperty('--cols', cols)
    panel.style.setProperty('--cell', cell + 'px')
    hud.style.setProperty('--rack-w', (cell + 6) * cols + 16 + 'px')
    hud.classList.toggle('rack-tight', tight)
  }
  new ResizeObserver(size).observe(hud)
  function move(from, to) {
    if (from !== to) send({ op: 'moveSpell', from, to })
    selected = null
    focus = from
    paint()
  }
  function controls() {
    body.hidden = !open
    hud.classList.toggle('using-rack', open && !panel.hidden)
    toggle.setAttribute('aria-expanded', open)
    toggle.setAttribute('aria-label', open ? 'Zauberleiste einklappen' : 'Zauberleiste öffnen')
    toggle.innerHTML = open ? '›' : icon('magic') + '‹'
    sort.textContent = selecting ? 'Fertig' : 'Ordnen'
    sort.setAttribute('aria-pressed', selecting)
    reset.hidden = !selecting
    ground.hidden = selecting
    ground.setAttribute('aria-pressed', terrain)
    paint()
    size()
  }
  toggle.onclick = () => {
    open = !open
    controls()
  }
  sort.onclick = () => {
    selecting = !selecting
    selected = null
    terrain = false
    controls()
  }
  reset.onclick = () => {
    selected = null
    send({ op: 'resetSpells' })
  }
  ground.onclick = () => {
    terrain = !terrain
    controls()
  }
  function label() {
    const key = selected || focus
    const text = selecting
      ? selected
        ? spells[selected].name + ' · Ziel wählen'
        : 'Spruch und Ziel antippen'
      : key
        ? spells[key].name + ' · ' + spells[key].mana + ' MP'
        : terrain
          ? 'Ziel am Boden wählen'
          : 'Zauber · ' + state.me.book.length + ' / ' + list.children.length
    if (info.textContent !== text) info.textContent = text
  }
  for (const name of ['focusin', 'pointerover'])
    list.addEventListener(name, (e) => {
      focus = e.target.closest('[data-rune]')?.dataset.rune
      label()
    })
  list.onpointerleave = () => {
    focus = null
    label()
  }
  list.onclick = (e) => {
    const key = e.target.closest('[data-rune]')?.dataset.rune
    if (!key) return
    focus = key
    if (selecting) {
      if (selected) return move(selected, key)
      selected = key
      return paint()
    }
    const reason = spellStatus(state.me, key, state.now).reason
    if (reason) return notice(spells[key].name + ' · ' + reason, 'bad')
    if (terrain && !fieldMagic[key]) return notice('Dieser Spruch braucht kein Bodenziel.')
    cast(key, terrain)
    if (terrain) {
      terrain = false
      controls()
    }
  }
  function paint() {
    if (!state || panel.hidden || !open) return
    const p = state.me,
      order = orderedSpells(p)
    const key = order.join('/')
    if (key !== layout) {
      layout = key
      list.innerHTML = order
        .map((k) => '<button data-rune="' + k + '">' + art(k) + '<span></span></button>')
        .join('')
    }
    for (const b of list.children) {
      const k = b.dataset.rune,
        s = spells[k],
        field = terrain && !!fieldMagic[k]
      const { reason, wait } = spellStatus(p, k, state.now)
      const mode = selecting
        ? 'sort'
        : !p.book.includes(k)
          ? 'learn'
          : terrain && !field
            ? 'direct'
            : wait
              ? 'wait'
              : reason
                ? 'spent'
                : 'ready'
      const desc = spellText(p, k, s, state.now)
      const sig = [mode, selected === k, field, reason, desc].join('/')
      if (b.dataset.sig === sig) continue
      b.dataset.sig = sig
      b.dataset.drag = field ? 'field.' + k : k
      b.dataset.state = mode
      b.classList.toggle('rack-selected', selected === k)
      const title = [s.name, s.mana + ' Mana', recoverySeconds[k] + ' s Pause', desc, reason]
        .filter(Boolean)
        .join(' · ')
      b.title = title
      b.setAttribute('aria-label', title)
      b.lastElementChild.textContent =
        mode === 'learn'
          ? s.level
          : mode === 'wait'
            ? wait + 's'
            : mode === 'spent'
              ? '!'
              : field
                ? '◎'
                : ''
    }
    label()
  }
  function update(data) {
    state = data
    const p = data.me
    const hidden = p.weapon !== 'magic' || !!(p.death || p.trip || p.jail)
    if (player !== p.id || panel.hidden !== hidden) {
      player = p.id
      open = true
      selected = focus = null
      terrain = selecting = false
      panel.hidden = hidden
      controls()
    } else paint()
  }
  return { update, move }
}
