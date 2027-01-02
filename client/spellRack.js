import {activeBonuses} from './specializations.js'
import { finishers } from './masteries.js'
import {tuned} from './spellBalance.js'
import { abilityKey } from './abilityKeys.js'
import { comboBadge, currentArt, activeSchool, artCategories, artLayout, artStatus, artCooldown,
  chapterOf, learnedIn, schoolIds, schoolOf, favoriteLimit } from './martialRack.js'
import { t, hasSource, language } from './i18n.js'
import { arts, availableSupply, usesLeft } from './martial.js'
import { spells, names } from './world.js'
import { spellText } from './vitalText.js'
import { activeEnchants, spellMana } from './enchanting.js'
import { castBufferMs, remaining, recoverySeconds, cooldownDial } from './combat.js'
import { shortcut } from './bindings.js'
import { rackPosition } from './rackPosition.js'
import { art } from './itemArt.js'

export function spellStatus(p, key, now, enchants = activeEnchants(p)) {
  const s = tuned(p,key),
    mana = spellMana(s, enchants),
    wait = Math.ceil(remaining(p, key, now))
  const missing = p.freeCombat ? [] : Object.entries(s.cost).filter(([id, n]) => availableSupply(p,id) < n)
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

export function spellRack(send, cast, notice, icon, openBook, getTarget, restock) {
  const panel = document.querySelector('#spell-rack'),
    hud = panel.parentNode
  const get = (id) => panel.querySelector('#rack-' + id)
  const list = get('list'),
    body = get('body'),
    toggle = get('toggle'),
    sort = get('sort'),
    reset = get('reset'),
    info = get('info')
  const group = () => school || 'magic'
  let school, state,
    player,
    layout = '',
    open = true,
    selecting = false,
    selected,
    focus,
    total = 0

  const collapsed = new Set()
  const shortTitle = { combat: 'Kampf', support: 'Heil & Schutz', utility: 'Rest' }

  const catalog = () => school ? arts : spells
  const status = (key, enchants) => school ? artStatus(state.me, key, state.now, currentArt(state, key, getTarget())) : spellStatus(state.me, key, state.now, enchants)
  const layoutFor = p => artLayout(p, group())
  const locked = () => notice('Favoriten nur außerhalb des Kampfes ändern.', 'bad')

  function inCombat() {
    return !!(state?.combat > 0)
  }

  const position = rackPosition(panel, available => {
    if (!open) return
    // Measure after category or font changes. Keep large touch targets and
    // use an extra column before requiring vertical scrolling.
    const options = [[2, 48], [2, 44], [3, 48], [3, 44], [3, 40]]
    // Four favorites per chapter fit a single row on a short tablet.
    if (!selecting && innerWidth >= 621 && document.body.classList.contains('touch'))
      options.push([4, 40], [4, 36])
    else options.push([3, 36])
    body.style.maxHeight = Math.floor(available) + 'px'
    for (const [columns, cell] of options) {
      panel.classList.toggle('four-columns', columns === 4)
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
    if (schoolOf(from) !== group()) return
    send({ op: 'favorites', action: 'add', group: group(), art: from, to })
    selected = null
    focus = from
    paint()
  }

  function remove(key) {
    if (inCombat()) return locked()
    send({ op: 'favorites', action: 'remove', group: group(), art: key })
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
    toggle.setAttribute('aria-label', open ? 'Favoriten einklappen' : 'Favoriten öffnen')
    toggle.innerHTML = open ? '›' : icon(school ? 'bad' : 'magic') + '‹'
    sort.textContent = selecting ? 'Fertig' : 'Ordnen'
    sort.disabled = inCombat()
    sort.title = inCombat() ? 'Nur außerhalb des Kampfes' : 'Favoriten ordnen'
    sort.setAttribute('aria-pressed', selecting)
    reset.hidden = !selecting
    reset.disabled = inCombat()
    paint()
    position.layout()
  }

  toggle.onclick = () => {
    open = !open
    if (!open) {
      selecting = false
      selected = null
    }
    controls()
  }
  sort.onclick = () => {
    if (inCombat()) return locked()
    selecting = !selecting
    selected = null
    controls()
  }
  reset.onclick = () => {
    if (inCombat()) return locked()
    selected = null
    send({ op: 'favorites', action: 'reset', group: group() })
  }

  function label() {
    const key = selected || focus
    const text = selecting
      ? selected
        ? catalog()[selected].name + ' · Ziel wählen'
        : 'Ordnen (' + total + '/' + favoriteLimit + ') · aus dem Buch ziehen'
      : key && catalog()[key]
        ? (() => {
            const st = status(key)
            info.classList.toggle('warn', !!st.reason)
            return st.reason
              ? catalog()[key].name + ' · ' + st.reason
              : catalog()[key].name + ' · ' + (school ? currentArt(state, key, getTarget()).sp + ' AU' : st.mana + ' MP')
          })()
        : (info.classList.remove('warn'),
          total + '/' + favoriteLimit + ' Favoriten')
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
    if (empty) {
      const cat = empty.dataset.rackDrop
      const chapter = schoolIds[group()].filter(id => chapterOf(id) === cat)
      const pinned = Object.values(layoutFor(state.me)).flat()
      const first = chapter.find(id => learnedIn(state.me, group()).includes(id) && !pinned.includes(id)) || chapter[0]
      collapsed.delete(cat)
      selecting = false
      layout = ''
      controls()
      return openBook(group(), first)
    }
    const key = e.target.closest('[data-rune]')?.dataset.rune
    if (!key) return
    focus = key
    if (selecting) {
      if (selected) return move(selected, key)
      selected = key
      return paint()
    }
    const { reason, missingId } = status(key)
    if (restock && missingId && !inCombat()) {
      return restock(missingId)
    }
    if (reason) return notice(catalog()[key].name + ' · ' + reason, 'bad')
    cast(key)
  }

  function paint() {
    if (!state || panel.hidden || !open) return
    const p = state.me
    const enchants = activeEnchants(p)
    const lock = state.autoRecovery ? 0 : Math.max(0, (state.cool || 0) - castBufferMs)
    list.classList.toggle('cooling', lock > 0)
    if (lock) list.style.setProperty('--remaining', Math.min(1, lock / 800))
    const groups = layoutFor(p)
    const categories = artCategories[group()]
    const sigKey =
      categories.map(([c]) => c + ':' + groups[c].join(',') + (collapsed.has(c) ? '!' : '')).join('|') +
      '|' +
      Number(selecting)
    if (sigKey !== layout) {
      layout = sigKey
      total = Object.values(groups).flat().length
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
              '<kbd></kbd><small class="stock-count"></small><span></span></button>',
          )
          if (selecting || !items.length)
            cells.push('<button class="rack-empty" data-rack-drop="' + cat +
              '" title="Gruppe im Buch öffnen" aria-label="Gruppe im Buch öffnen">+</button>')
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
        s = school ? currentArt(state, k, getTarget()) : tuned(p,k)
      const { reason, wait, badge, missingId, mana } = status(k, enchants)
      if (school) comboBadge(b, k, state, getTarget())
      const next=p.finish
      b.classList.toggle('mastery-ready',!!(next?.until>state.now && next.weapon===p.weapon &&
        (!next.target || !getTarget() || next.target===getTarget()) && finishers[next.id]?.includes(k)))
      const mode = selecting ? 'sort' : wait ? 'wait' : reason ? 'spent' : 'ready'
      cooldownDial(b, p, k, state.now, s.cooldown, school ? artCooldown(p, k, state.now) : undefined)
      const desc = [school ? s.description : spellText(p, k, s, state.now),...activeBonuses(p,k,language()).map(v=>'✦ '+t(v))].join(' · ')
      const key = abilityKey(p,k)
      const count = usesLeft(p, s.cost, !school && p.freeCombat)
      const sig = [mode, key, count, selected === k, reason, badge, missingId, mana, s.sp, desc].join('/')
      if (b.dataset.sig === sig) continue
      b.dataset.sig = sig
      b.dataset.drag = k
      b.dataset.state = mode
      b.classList.toggle('rack-selected', selected === k)
      const badgeKey = b.querySelector('kbd')
      badgeKey.textContent = key
      badgeKey.hidden = !key
      const stock = b.querySelector('.stock-count')
      stock.textContent = selecting ? '' : count
      stock.classList.toggle('empty', count === 0)
      const title = [s.name, key, t('Vorrat') + ' × ' + count, school ? s.sp + ' AU' : mana + ' Mana', (school ? s.cooldown : s.cooldown ?? recoverySeconds[k]) + ' s Pause', desc, reason]
        .filter(Boolean)
        .join(' · ')
      b.title = title
      b.setAttribute('aria-label', title)
      const tag = b.lastElementChild
      tag.classList.toggle('missing-item', mode === 'spent' && !!missingId)
      if (mode === 'spent' && missingId) tag.innerHTML = art(missingId)
      else
        tag.textContent =
          mode === 'wait' ? '' : mode === 'spent' ? badge || '!' : ''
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
      selecting = false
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
