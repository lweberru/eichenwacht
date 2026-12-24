import { comboBadge, currentArt, activeSchool, artCategories, artLayout, artStatus, artCooldown } from './martialRack.js'
import { hasSource } from './i18n.js'
import { arts } from './martial.js'
import { spells, names } from './world.js'
import { spellText } from './vitalText.js'
import { fieldMagic } from './elements.js'
import { activeEnchants, spellMana } from './enchanting.js'
import { castBufferMs, remaining, recoverySeconds, cooldownDial } from './combat.js'
import {
  spellRackLayout,
  rackCategories,
  spellCategory,
  maxRackPerCategory,
  maxRackTotal,
  shortcut,
} from './bindings.js'
import { rackPosition } from './rackPosition.js'
import { art } from './itemArt.js'

export function spellStatus(p, key, now, enchants = activeEnchants(p)) {
  const s = spells[key],
    mana = spellMana(s, enchants),
    wait = Math.ceil(remaining(p, key, now))
  const missing = p.freeCombat ? [] : Object.entries(s.cost).filter(([id, n]) => (p.bag[id] || 0) < n)
  const lock = shortcut(p, key).reason
  const reason =
    lock ||
    (wait
      ? 'In Erholung (' + wait + ' s)'
      : p.mp < mana
        ? 'Zu wenig Mana (' + Math.floor(p.mp) + '/' + mana + ')'
        : missing.length
          ? 'Fehlt: ' + missing.map(([id, n]) => (n > 1 ? n + ' × ' : '') + (names[id] || id)).join(', ')
          : '')
  const missingId = !lock && !wait && p.mp >= mana && missing.length ? missing[0][0] : ''
  const badge = !lock && !wait && p.mp < mana ? 'MP' : ''
  return { reason, wait, badge, missingId, mana }
}

export function spellRack(send, cast, notice, icon, openBook, getTarget) {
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
  const terrainTitle = ground.title, terrainName = ground.textContent
  let school, state,
    player,
    layout = '',
    open = true,
    selecting = false,
    selected,
    terrain = false,
    focus

  const collapsed = new Set()
  const shortTitle = { combat: 'Kampf', support: 'Heil & Schutz', utility: 'Rest' }

  const catalog = () => school ? arts : spells
  const status = (key, enchants) => school ? artStatus(state.me, key, state.now, currentArt(state, key, getTarget())) : spellStatus(state.me, key, state.now, enchants)
  const layoutFor = p => school ? artLayout(p, school) : spellRackLayout(p)
  const locked = () => notice(school ? 'Favoriten nur außerhalb des Kampfes ändern.' : 'Zauberleiste nur außerhalb des Kampfes ändern.', 'bad')

  function inCombat() {
    return !!(state?.combat > 0)
  }

  const position = rackPosition(panel, available => {
    if (!open) return
    // Measure after category or font changes. Keep large touch targets and
    // use an extra column before requiring vertical scrolling.
    const options = [[2, 48], [2, 44], [3, 48], [3, 44], [3, 40], [3, 36]]
    body.style.maxHeight = Math.floor(available) + 'px'
    for (const [columns, cell] of options) {
      panel.style.setProperty('--cols', columns)
      panel.style.setProperty('--cell', cell + 'px')
      if (list.scrollHeight <= list.clientHeight + 1) break
    }
    const scroll = list.scrollHeight > list.clientHeight + 1
    list.classList.toggle('scroll', scroll && !selecting)
    list.classList.toggle('editing', selecting)
  })
  document.fonts?.ready.then(position.layout)

  function move(from, to) {
    if (inCombat()) return locked()
    if (!Object.hasOwn(catalog(), from)) return
    if (school) send({ op: 'favorites', action: 'add', group: school, art: from, to })
    else if (to?.startsWith('cat:')) {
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
    if (inCombat()) return locked()
    if (school) send({ op: 'favorites', action: 'remove', group: school, art: key })
    else send({ op: 'removeRackSpell', spell: key })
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
    toggle.setAttribute('aria-label', school ? (open ? 'Favoriten einklappen' : 'Favoriten öffnen') : open ? 'Zauberleiste einklappen' : 'Zauberleiste öffnen')
    toggle.innerHTML = open ? '›' : icon(school ? 'bad' : 'magic') + '‹'
    sort.textContent = selecting ? 'Fertig' : 'Ordnen'
    sort.disabled = inCombat()
    sort.title = inCombat() ? 'Nur außerhalb des Kampfes' : school ? 'Favoriten ordnen' : 'Zauberleiste ordnen (max. 16 Sprüche)'
    sort.setAttribute('aria-pressed', selecting)
    reset.title = school ? 'Favoriten zurücksetzen' : 'Zauberreihenfolge zurücksetzen'
    reset.setAttribute('aria-label', reset.title)
    reset.hidden = !selecting
    reset.disabled = inCombat()
    ground.textContent = school ? 'Buch' : terrainName
    ground.title = school ? 'Buch' : terrainTitle
    ground.hidden = selecting
    ground.setAttribute('aria-pressed', terrain)
    paint()
    position.layout()
  }

  toggle.onclick = () => {
    open = !open
    if (!open) {
      terrain = selecting = false
      selected = null
    }
    controls()
  }
  sort.onclick = () => {
    if (inCombat()) return locked()
    selecting = !selecting
    selected = null
    terrain = false
    controls()
  }
  reset.onclick = () => {
    if (inCombat()) return locked()
    selected = null
    send(school ? { op: 'favorites', action: 'reset', group: school } : { op: 'resetSpells' })
  }
  ground.onclick = () => {
    if (school) return openBook(school)
    terrain = !terrain
    controls()
  }

  function label() {
    const key = selected || focus
    const total = state ? Object.values(layoutFor(state.me)).flat().length : 0
    const text = selecting
      ? selected
        ? catalog()[selected].name + ' · Ziel wählen'
        : 'Ordnen (' + total + '/' + maxRackTotal + ') · aus B ziehen'
      : key && catalog()[key]
        ? (() => {
            const st = status(key)
            info.classList.toggle('warn', !!st.reason)
            return st.reason
              ? catalog()[key].name + ' · ' + st.reason
              : catalog()[key].name + ' · ' + (school ? currentArt(state, key, getTarget()).sp + ' AU' : st.mana + ' MP')
          })()
        : (info.classList.remove('warn'),
          terrain ? 'Ziel am Boden wählen' : total + '/' + maxRackTotal + (school ? ' Favoriten' : ' Zauber'))
    if (info.textContent !== text && !hasSource(info, text)) info.textContent = text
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
    if (empty && school) {
      const cat = empty.dataset.rackDrop
      const [, title] = artCategories[school].find(([key]) => key === cat)
      const chapter = Object.keys(arts).filter(id => arts[id].group === school && arts[id].section === title)
      const pinned = Object.values(layoutFor(state.me)).flat()
      const first = chapter.find(id => state.me.arts.includes(id) && !pinned.includes(id)) || chapter[0]
      collapsed.delete(cat)
      selecting = false
      layout = ''
      controls()
      return openBook(school, first)
    }
    const key = e.target.closest('[data-rune]')?.dataset.rune
    if (!key) return
    focus = key
    if (selecting) {
      if (selected) return move(selected, key)
      selected = key
      return paint()
    }
    const reason = status(key).reason
    if (reason) return notice(catalog()[key].name + ' · ' + reason, 'bad')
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
    const enchants = activeEnchants(p)
    const lock = Math.max(0, (state.cool || 0) - castBufferMs)
    list.classList.toggle('cooling', lock > 0)
    if (lock) list.style.setProperty('--remaining', Math.min(1, lock / 800))
    const groups = layoutFor(p)
    const categories = school ? artCategories[school] : rackCategories
    const sigKey =
      categories.map(([c]) => c + ':' + groups[c].join(',') + (collapsed.has(c) ? '!' : '')).join('|') +
      '|' +
      Number(selecting)
    if (sigKey !== layout) {
      layout = sigKey
      list.innerHTML = categories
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
          if (selecting || (school && !items.length)) {
            for (let i = items.length; i < (school ? items.length + 1 : maxRackPerCategory); i++)
              cells.push(
                '<button class="rack-empty" data-rack-drop="' +
                  cat +
                  '" title="' + (school ? 'Gruppe im Buch öffnen' : 'Spruch aus dem Zauberbuch hierher ziehen') + '">+</button>',
              )
          }
          return (
            '<section class="rack-group' +
            (folded ? ' collapsed' : '') +
            '" data-rack-cat="' +
            cat +
            '"><button class="rack-caption" type="button" aria-expanded="' + !folded +
            '" ' + (selecting ? 'disabled ' : '') + 'data-rack-fold="' +
            cat +
            '" title="Kategorie auf- oder zuklappen"><span>' +
            (folded ? '▸ ' : '▾ ') +
            (shortTitle[cat] || title) +
            '</span><small>' +
            items.length +
            (school ? '' : '/' + maxRackPerCategory) +
            '</small></button><div class="rack-grid">' +
            cells.join('') +
            '</div></section>'
          )
        })
        .join('')
      position.layout()
    }
    for (const b of list.querySelectorAll('button[data-rune]')) {
      const k = b.dataset.rune,
        s = school ? currentArt(state, k, getTarget()) : spells[k],
        field = terrain && !!fieldMagic[k]
      const { reason, wait, badge, missingId, mana } = status(k, enchants)
      if (school) comboBadge(b, k, state, getTarget())
      const mode = selecting
        ? 'sort'
        : !school && !p.book.includes(k)
          ? 'learn'
          : terrain && !field
            ? 'direct'
            : wait
              ? 'wait'
              : reason
                ? 'spent'
                : 'ready'
      cooldownDial(b, p, k, state.now, s.cooldown, school ? artCooldown(p, k, state.now) : undefined)
      const desc = school ? s.description : spellText(p, k, s, state.now)
      const sig = [mode, selected === k, field, reason, badge, missingId, mana, s.sp, desc].join('/')
      if (b.dataset.sig === sig) continue
      b.dataset.sig = sig
      b.dataset.drag = field ? 'field.' + k : k
      b.dataset.state = mode
      b.classList.toggle('rack-selected', selected === k)
      const title = [s.name, school ? s.sp + ' AU' : mana + ' Mana', (school ? s.cooldown : recoverySeconds[k]) + ' s Pause', desc, reason]
        .filter(Boolean)
        .join(' · ')
      b.title = title
      b.setAttribute('aria-label', title)
      const tag = b.lastElementChild
      tag.classList.toggle('missing-item', mode === 'spent' && !!missingId)
      if (mode === 'spent' && missingId) tag.innerHTML = art(missingId)
      else
        tag.textContent =
          mode === 'learn' ? s.level : mode === 'wait' ? '' : mode === 'spent' ? badge || '!' : field ? '◎' : ''
    }
    label()
  }

  function update(data) {
    state = data
    const p = data.me
    const next = activeSchool(p)
    const hidden = (!next && p.weapon !== 'magic') || !!(p.death || p.trip || p.jail)
    if (school !== next || player !== p.id || panel.hidden !== hidden) {
      school = next
      layout = ''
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
  return { update, move, remove, resetPosition: () => position.reset(true), isEditing: () => selecting }
}
