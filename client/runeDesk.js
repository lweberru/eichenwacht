import { gear, activeStone, activeMyth, socketSlots, worn } from './gear.js'
import { weapons } from './skillCatalog.js'
import { runeItems, sockets, socketEN, grades, words, wordDetail, stoneId } from './runeLore.js'
import { runeWords } from './runeWords.js'
import { runeTints } from './runeMotifs.js'
import { socketKey } from './runeSockets.js'
import { language, t } from './i18n.js'
import { art } from './itemArt.js'

export function gearSlot(id) {
  const piece = gear[id]
  return piece?.damage ? 0 : socketSlots.indexOf(piece?.place)
}
export function socketLink(p,id) {
  if (!p.runeVersion || !p.bag[id] || gearSlot(id)<0) return ''
  return '<button class="socket-link" data-go="runeForge" data-stone="'+id+'">✦ '+
    t(gear[id].stone ? 'Rune entnehmen' : 'Rune einsetzen')+' ›</button>'
}

const ranks = ['I', 'II', 'III', 'IV', 'V', 'VI']
const slotName = (i) => (language() === 'en' ? socketEN[i] : sockets[i])
const label = (r) => (language() === 'en' ? r.en : r.name)
const effect = (r) => (language() === 'en' ? r.effectEN : r.effect)
const tint = (r) => '#' + runeTints[r.kind].toString(16).padStart(6, '0')
function badge(r) {
  return `<span class="rd-badge" style="--ink:${tint(r)}">${art(r.id)}<i>${ranks[r.tier]}</i></span>`
}
export function displayStone(r, count) {
  return `<div class="rd-stone" style="--ink:${tint(r)}">
 <div class="rd-kicker"><span>${slotName(r.slot)}</span> · <span>${grades[r.tier]}</span>${count == null ? '' : `<b>× ${count}</b>`}</div>
 <div class="rd-model">${badge(r)}<canvas data-gem="${r.id}" width="224" height="224" aria-hidden="true"></canvas></div>
 <h3>${label(r)} ${ranks[r.tier]}</h3><span>${effect(r)}</span></div>`
}
export function deskHead(p, shop, slot, tab, button, fighting) {
  const slots = sockets
    .map((_, i) => {
      const r = activeStone(p, i)
      const piece = worn(p, i === 0 ? weapons[p.weapon]?.group : socketSlots[i])
      const empty = piece && (i || piece.slot === p.weapon) ? 'Freier Sockel' : 'Nicht angelegt'
      return button(
        'slot',
        i,
        `${r ? badge(r) : '<span class="rd-free">◇</span>'}<span><b>${slotName(i)}</b><small>${r ? label(r) : empty}</small></span>`,
        false,
        slot === i && tab === 'inventory',
      )
    })
    .join('')
  const tabs = [
    ['inventory', 'Meine Runen'],
    ['book', `<span>Runenwörter</span> · ${words.length}`],
    ['myths', 'Mythische Rituale'],
    ['dummy', 'Übungspuppe'],
  ]
  return `<div class="rune-shop rd">
 <div class="rd-head"><b>${shop ? shop.city + '　◆　' + shop.name : 'Runenwerkstatt'}${p.runeTrial ? ' · Test-Runen' : ''}</b><span>◉　${p.bag.gold || 0} Gold　 ✦　${p.runeDust || 0} <span>Runenstaub</span></span></div>
 <div class="rd-slots">${slots}</div>
 <div class="rd-tabs">${tabs.map(([op, text]) => button(op, '', text, op === 'dummy' && fighting, tab === op)).join('')}</div>`
}
export function inventory(p, keys, selected, button, slot) {
  const options = ['Passend', 'Alle Plätze'].map((s, i) => `<option value="${i}">${s}</option>`).join('')
  const rows = keys
    .slice()
    .sort(
      (a, b) =>
        runeItems[a].slot - runeItems[b].slot ||
        runeItems[a].kind.localeCompare(runeItems[b].kind) ||
        runeItems[a].tier - runeItems[b].tier,
    )
    .map((id) => {
      const r = runeItems[id]
      return button(
        'pick',
        id,
        `${badge(r)}<span><b>${label(r)} ${ranks[r.tier]}</b><small>${effect(r)}</small></span><b>${p.lockedRunes?.includes(id) ? '🔒 ' : ''}× ${p.bag[id]}</b>`,
        false,
        id === selected,
      )
    })
    .join('')
  return `<section class="rd-left"><div class="rd-search"><input type="search" aria-label="Rune oder Wirkung suchen" placeholder="Rune oder Wirkung suchen"><select aria-label="Runen filtern">${options}</select><select aria-label="Güte"><option value="">Güte</option>${grades.map((g, i) => `<option value="${i}">${ranks[i]} · ${t(g)}</option>`).join('')}</select></div>
 <div class="rd-list" data-slot="${slot}">${rows}<p hidden>Keine passenden Runen</p></div></section>`
}
// Search is local. Keep text out of the HTML, including on inventory changes.
export function bindInventory(root, state) {
  const list = root.querySelector('.rd-list')
  // Restore the selection inside long lists without moving the whole panel.
  function reveal(scroller) {
    const row = scroller?.querySelector('button.on:not([hidden])')
    if (!row) return
    const box = scroller.getBoundingClientRect()
    const pos = row.getBoundingClientRect()
    if (pos.top < box.top) scroller.scrollTop += pos.top - box.top
    else if (pos.bottom > box.bottom) scroller.scrollTop += pos.bottom - box.bottom
  }
  if (!root.querySelector('.rd-search')) return reveal(list || root.querySelector('.rune-book .rd-left'))
  const input = root.querySelector('.rd-search input'),
    [filter, quality] = root.querySelectorAll('.rd-search select')
  quality.value = state.quality
  quality.ariaLabel = t('Güte')
  input.value = state.query
  filter.value = String(state.filter)
  input.placeholder = input.ariaLabel = t('Rune oder Wirkung suchen')
  filter.ariaLabel = t('Runen filtern')
  const update = () => {
    state.query = input.value
    state.filter = +filter.value
    state.quality = quality.value
    const terms = state.query.trim().toLowerCase().split(/\s+/)
    let visible = 0
    for (const row of list.querySelectorAll('button')) {
      const r = runeItems[row.dataset.item]
      const allowed =
        (state.filter === 1 || r.slot === +list.dataset.slot) &&
        (state.quality === '' || r.tier === +state.quality)
      const text = [label(r), effect(r), grades[r.tier], slotName(r.slot)]
        .map((x) => t(x))
        .join(' ')
        .toLowerCase()
      row.hidden = !(allowed && terms.every((term) => text.includes(term)))
      if (!row.hidden) visible++
    }
    list.querySelector('p').hidden = !!visible
  }
  input.oninput = filter.onchange = quality.onchange = update
  update()
  list.scrollTop = state.scroll
  reveal(list)
  list.onscroll = () => {
    if (list.isConnected) state.scroll = list.scrollTop
  }
}
export function wordHint(p, r, button) {
  const { matches, active } = runeWords(p)
  const place = r.slot === 0 ? weapons[p.weapon]?.group : socketSlots[r.slot]
  const base = p.equipment?.[place]
  const key = socketKey(base, r.id)
  const next =
    key &&
    runeWords({ ...p, bag: { ...p.bag, [key]: 1 }, equipment: { ...p.equipment, [place]: key } }).active
  const w =
    matches.find((w) => w.id === next?.id && w.kinds.includes(r.kind)) ||
    matches.filter((w) => w.kinds.includes(r.kind)).sort((a, b) => a.missing.length - b.missing.length)[0]
  if (!w) return ''
  return button(
    'book',
    w.id,
    `<b>${label(w)} ›</b>　${active === w ? '✦ ' : ''}${3 - w.missing.length}/3 ${next?.id === w.id && active !== w ? '<span class="rd-ready">Aktiv nach Einsetzen</span>' : ''}<div class="rd-bars">${w.kinds.map((k) => `<i class="${w.missing.includes(k) ? '' : 'lit'}"></i>`).join('')}</div><small>${wordDetail(w, next?.id === w.id ? next.tier : Math.max(2, w.tier), language() === 'en')}</small>`,
  )
}

// Preview exactly the replacement in the worn slot. Stowed weapons do not confer bonuses.
export function changes(p, plan, stone, insert) {
  const place = gear[plan.from].place,
    r = runeItems[stone]
  if (p.equipment?.[place] !== plan.from || (!r.slot && gear[plan.from].slot !== p.weapon))
    return insert ? '<p>Wirkt erst beim Anlegen.</p>' : '<p>Getragene Boni bleiben gleich.</p>'
  if (p.runeTrial?.[r.slot]) return '<p>Beende zuerst das Testprofil.</p>'
  const after = { ...p, bag: plan.bag, equipment: { ...p.equipment, [place]: plan.to } }
  const beforeWord = runeWords(p).active,
    afterWord = runeWords(after).active
  const beforeBoss = activeMyth(p),
    afterBoss = activeMyth(after)
  const word = (w) => (w ? label(w) + ' · ' + grades[w.tier] : '—')
  const boss = (b) => (b ? label(b) : '—')
  return `<div class="rd-delta"><strong><span>${insert ? 'Gewinn' : 'Verlust'}</span> · ${r.boss ? effect(runeItems[stoneId(r.kind, 4)]) : effect(r)}</strong>
 ${word(beforeWord) !== word(afterWord) ? `<p><span>Runenwort</span> · ${word(beforeWord)} → ${word(afterWord)}</p>` : ''}
 ${boss(beforeBoss) !== boss(afterBoss) ? `<p><span>Bosskraft</span> · ${boss(beforeBoss)} → ${boss(afterBoss)}</p>` : ''}</div>`
}
