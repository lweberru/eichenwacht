import { spells, names } from './world.js'
import { spellText } from './vitalText.js'
import { fieldMagic } from './elements.js'
import { remaining, recoverySeconds, cooldownDial } from './combat.js'
import {
  orderedSpells,
  spellRackLayout,
  rackCategories,
  spellCategory,
  maxRackPerCategory,
  maxRackTotal,
  shortcut,
} from './bindings.js'
import { art } from './itemArt.js'

const shortReagent = {
  herb: 'Kraut',
  resin: 'Harz',
  shard: 'Spl.',
  dew: 'Tau',
  nettle: 'Nessel',
  sunleaf: 'Sonne',
  bell: 'Glocke',
  ember: 'Glut',
  moss: 'Moos',
  lotus: 'Lotus',
  lily: 'Lilie',
  rose: 'Rose',
  root: 'Wurzel',
}

export function spellStatus(p, key, now) {
  const s = spells[key],
    wait = Math.ceil(remaining(p, key, now))
  const missing = p.freeCombat ? [] : Object.entries(s.cost).filter(([id, n]) => (p.bag[id] || 0) < n)
  const lock = shortcut(p, key).reason
  const reason =
    lock ||
    (wait
      ? 'In Erholung (' + wait + ' s)'
      : p.mp < s.mana
        ? 'Zu wenig Mana (' + Math.floor(p.mp) + '/' + s.mana + ')'
        : missing.length
          ? 'Fehlt: ' + missing.map(([id, n]) => (n > 1 ? n + ' × ' : '') + (names[id] || id)).join(', ')
          : '')
  const badge =
    lock || wait
      ? ''
      : p.mp < s.mana
        ? 'MP'
        : missing.length
          ? shortReagent[missing[0][0]] || (names[missing[0][0]] || missing[0][0]).slice(0, 6)
          : ''
  return { reason, wait, badge }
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

  const collapsed = new Set()
  const shortTitle = { combat: 'Kampf', support: 'Heil & Schutz', utility: 'Rest' }

  function inCombat() {
    return !!(state?.combat > 0)
  }

  function size() {
    if (panel.hidden || !open) return
    const width = hud.clientWidth,
      height = hud.clientHeight
    const bottom = parseFloat(getComputedStyle(panel).bottom) || 0
    const room = Math.max(220, height - bottom)
    const narrow = innerWidth <= 620
    const tight = !narrow && room < 430
    const low = !narrow && !tight && room < 560
    hud.classList.toggle('rack-low', low)
    const top = tight ? 12 : narrow ? 150 : low ? 170 : 205
    const cols = 2
    const maxBodyH = Math.max(180, room - top)
    const chromeH = 78
    const available = Math.max(100, maxBodyH - chromeH)
    const fit = Math.floor((available - 84) / 8) - 4
    const cell = Math.max(34, Math.min(44, Math.max(36, fit), Math.floor((width - 60) / cols) - 10))
    list.style.maxHeight = available + 'px'
    list.classList.toggle('scroll', list.scrollHeight > available + 2)
    panel.style.setProperty('--cols', cols)
    panel.style.setProperty('--cell', cell + 'px')
    hud.style.setProperty('--rack-w', Math.max(150, (cell + 6) * cols + 32) + 'px')
    hud.classList.toggle('rack-tight', tight)
  }
  new ResizeObserver(size).observe(hud)

  function move(from, to) {
    if (inCombat()) return notice('Zauberleiste nur außerhalb des Kampfes ändern.', 'bad')
    if (to?.startsWith('cat:')) {
      const cat = to.slice(4)
      if (spellCategory(from) !== cat)
        return notice('Dieser Spruch gehört in eine andere Kategorie.', 'bad')
      send({ op: 'addRackSpell', spell: from })
    } else if (from && to && from !== to) {
      if (spellCategory(from) !== spellCategory(to))
        return notice('Sprüche lassen sich nur innerhalb ihrer Kategorie ordnen.', 'bad')
      send({ op: 'addRackSpell', spell: from, before: to })
    }
    selected = null
    focus = from
    paint()
  }

  function remove(key) {
    if (inCombat()) return notice('Zauberleiste nur außerhalb des Kampfes ändern.', 'bad')
    send({ op: 'removeRackSpell', spell: key })
    if (selected === key) selected = null
    if (focus === key) focus = null
    paint()
  }

  function controls() {
    if (inCombat() && selecting) {
      selecting = false
      selected = null
    }
    body.hidden = !open
    hud.classList.toggle('using-rack', open && !panel.hidden)
    toggle.setAttribute('aria-expanded', open)
    toggle.setAttribute('aria-label', open ? 'Zauberleiste einklappen' : 'Zauberleiste öffnen')
    toggle.innerHTML = open ? '›' : icon('magic') + '‹'
    sort.textContent = selecting ? 'Fertig' : 'Ordnen'
    sort.disabled = inCombat()
    sort.title = inCombat() ? 'Nur außerhalb des Kampfes' : 'Zauberleiste ordnen (max. 16 Sprüche)'
    sort.setAttribute('aria-pressed', selecting)
    reset.hidden = !selecting
    reset.disabled = inCombat()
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
    if (inCombat()) return notice('Zauberleiste nur außerhalb des Kampfes ändern.', 'bad')
    selecting = !selecting
    selected = null
    terrain = false
    controls()
  }
  reset.onclick = () => {
    if (inCombat()) return notice('Zauberleiste nur außerhalb des Kampfes ändern.', 'bad')
    selected = null
    send({ op: 'resetSpells' })
  }
  ground.onclick = () => {
    terrain = !terrain
    controls()
  }

  function label() {
    const key = selected || focus
    const total = state ? orderedSpells(state.me).length : 0
    const text = selecting
      ? selected
        ? spells[selected].name + ' · Ziel wählen'
        : 'Ordnen (' + total + '/' + maxRackTotal + ') · aus B ziehen'
      : key && spells[key]
        ? (() => {
            const st = state ? spellStatus(state.me, key, state.now) : null
            info.classList.toggle('warn', !!st?.reason)
            return st?.reason
              ? spells[key].name + ' · ' + st.reason
              : spells[key].name + ' · ' + spells[key].mana + ' MP'
          })()
        : (info.classList.remove('warn'),
          terrain ? 'Ziel am Boden wählen' : total + '/' + maxRackTotal + ' Zauber')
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
    const fold = e.target.closest('[data-rack-fold]')
    if (fold && !selecting) {
      const cat = fold.dataset.rackFold
      if (collapsed.has(cat)) collapsed.delete(cat)
      else collapsed.add(cat)
      layout = ''
      return paint()
    }
    const del = e.target.closest('[data-rack-remove]')
    if (del && selecting) {
      e.stopPropagation()
      return remove(del.dataset.rackRemove)
    }
    const empty = e.target.closest('[data-rack-drop]')
    if (empty && selecting && selected) {
      return move(selected, 'cat:' + empty.dataset.rackDrop)
    }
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
    const p = state.me
    const groups = spellRackLayout(p)
    const sigKey =
      rackCategories.map(([c]) => c + ':' + groups[c].join(',') + (collapsed.has(c) ? '!' : '')).join('|') +
      '|' +
      Number(selecting)
    if (sigKey !== layout) {
      layout = sigKey
      list.innerHTML = rackCategories
        .map(([cat, title]) => {
          const items = groups[cat]
          const folded = !selecting && collapsed.has(cat)
          const cells = items.map(
            (k) =>
              '<button data-rune="' +
              k +
              '" data-rack-cat="' +
              cat +
              '">' +
              art(k) +
              (selecting
                ? '<i class="rack-remove" data-rack-remove="' +
                  k +
                  '" title="Entfernen" aria-label="Entfernen">×</i>'
                : '') +
              '<span></span></button>',
          )
          if (selecting) {
            for (let i = items.length; i < maxRackPerCategory; i++)
              cells.push(
                '<button class="rack-empty" data-rack-drop="' +
                  cat +
                  '" title="Spruch aus dem Zauberbuch hierher ziehen">+</button>',
              )
          }
          return (
            '<section class="rack-group' +
            (folded ? ' collapsed' : '') +
            '" data-rack-cat="' +
            cat +
            '"><header data-rack-fold="' +
            cat +
            '" title="Kategorie auf- oder zuklappen"><span>' +
            (folded ? '▸ ' : '▾ ') +
            (shortTitle[cat] || title) +
            '</span><small>' +
            items.length +
            '/' +
            maxRackPerCategory +
            '</small></header><div class="rack-grid">' +
            cells.join('') +
            '</div></section>'
          )
        })
        .join('')
      size()
    }
    for (const b of list.querySelectorAll('button[data-rune]')) {
      const k = b.dataset.rune,
        s = spells[k],
        field = terrain && !!fieldMagic[k]
      const { reason, wait, badge } = spellStatus(p, k, state.now)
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
      cooldownDial(b, p, k, state.now)
      const desc = spellText(p, k, s, state.now)
      const sig = [mode, selected === k, field, reason, badge, desc].join('/')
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
        mode === 'learn' ? s.level : mode === 'wait' ? '' : mode === 'spent' ? badge || '!' : field ? '◎' : ''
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
    } else {
      if (inCombat() && selecting) controls()
      else {
        sort.disabled = inCombat()
        reset.disabled = inCombat()
        paint()
      }
    }
  }
  return { update, move, remove, isEditing: () => selecting }
}
