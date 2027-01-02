import { runeNames } from './runeLore.js'
import { qualities } from './gear.js'
import { catalog } from './martialEconomy.js'
import { isDiscovery, findItem } from './discovery.js'
import { t, language } from './i18n.js'

import { art } from './itemArt.js'

const { names } = catalog(true)

function tag(name, text, cls = '') {
  const e = document.createElement(name)
  e.className = cls
  e.textContent = text
  return e
}
// Icons only use the local catalogue. Server text and character names stay plain text.
function icon(id) {
  const box = tag('span', '', 'find-icon')
  box.innerHTML = art(id)
  return box
}
export function lootFeed(log) {
  const ribbon = document.getElementById('discovery')
  const tray = document.getElementById('pickup')
  const overlay = document.getElementById('find-overlay')
  const panel = document.getElementById('panel')
  const lane = document.getElementById('find-lane')
  const pocket = document.getElementById('find-pocket')
  // Keep rewards visible when a journal or inventory covers the normal HUD.
  function position() {
    const open = !panel.hidden
    ;(open ? overlay : lane).append(ribbon)
    ;(open ? overlay : pocket).append(tray)
  }
  new MutationObserver(position).observe(panel, { attributes: true, attributeFilter: ['hidden'] })
  position()
  const victories = []
  let current, dismiss
  function showNext() {
    current?.remove()
    const result = victories.shift()
    current = result && victoryCard(result)
    if (!current) return
    overlay.append(current)
    dismiss = setTimeout(showNext, 5000)
  }
  function victory(result) {
    victories.push(result)
    if (!current) showNext()
  }
  const queue = []
  let next,
    fade,
    batch = {}
  function show() {
    ribbon.replaceChildren()
    if (!queue.length) {
      ribbon.hidden = true
      return
    }
    const { player, item, from } = queue.shift()
    const v = findItem(item),
      q = qualities[v.tier]
    const banner = tag('div', '', 'find-ribbon')
    banner.style.setProperty('--tint', q.color)
    const copy = tag('div', '', 'find-copy')
    const author = tag('small', t(q.name) + ' · ' + player)
    author.translate = false
    copy.append(author, tag('strong', v.name), tag('span', from))
    banner.append(icon(item), copy)
    ribbon.append(banner)
    ribbon.hidden = false
    next = setTimeout(show, 4700)
  }
  function discovery(data) {
    const { player, item, from } = data
    if (!isDiscovery(item)) return
    const v = findItem(item)
    const verb = { de:'erhält', en:'receives', fr:'obtient', es:'recibe' }[language()]
    log('◆ ' + player + ' ' + verb + ' ' + t(v.name) + ' (' + t(qualities[v.tier].name) + ') · ' + t(from), 'gold', {})
    queue.push(data)
    if (ribbon.hidden) show()
  }
  function pickup({ items, from }, heading = from) {
    const entries = Object.entries(items)
    log(heading + ' · ' + entries.map(([id, n]) => n + ' × ' + names[id]).join(', '), 'gold')
    clearTimeout(fade)
    for (const [id, n] of entries) batch[id] = (batch[id] || 0) + n
    const sorted = Object.keys(batch).sort((a, b) => (findItem(b)?.tier ?? -1) - (findItem(a)?.tier ?? -1))
    const top = sorted[0]
    const main = findItem(top)
    tray.replaceChildren()
    const title = tag(
      'strong',
      main ? main.name + (batch[top] > 1 ? ' ×' + batch[top] : '') : 'Eingesammelt',
    )
    if (main) title.style.color = qualities[main.tier].color
    tray.append(title)
    const row = tag('div', '', 'find-items')
    for (const id of sorted.slice(0, 10)) {
      const chip = icon(id)
      chip.append(tag('b', '+' + batch[id]))
      chip.title = names[id]
      row.append(chip)
    }
    if (sorted.length > 10) row.append(tag('small', '+' + (sorted.length - 10)))
    tray.append(row)
    tray.hidden = false
    tray.setAttribute('aria-label', sorted.map((id) => batch[id] + ' × ' + names[id]).join(', '))
    fade = setTimeout(() => {
      tray.hidden = true
      batch = {}
    }, 2900)
  }
  function clear() {
    clearTimeout(dismiss)
    victories.length = 0
    current?.remove()
    current = undefined
    clearTimeout(next)
    clearTimeout(fade)
    queue.length = 0
    batch = {}
    ribbon.hidden = tray.hidden = true
    ribbon.replaceChildren()
    tray.replaceChildren()
    tray.removeAttribute('aria-label')
  }
  return { pickup, discovery, victory, clear }
}

const labels = {
  de: ['Weltboss besiegt', 'Weltereignis gewonnen', 'Beitrag', 'Schaden', 'Erlitten', 'Geheilt', 'Ziele', 'Deine Beute', 'Kein Fund', 'KI', 'weitere', 'Letzter Treffer', 'Bossmarken', 'Runenstaub', 'Fragment'],
  en: ['World boss defeated', 'World event won', 'Contribution', 'Damage', 'Taken', 'Healing', 'Goals', 'Your loot', 'No drops', 'AI', 'more', 'Final blow', 'Boss tokens', 'Rune dust', 'Fragment'],
  fr: ['Boss mondial vaincu', 'Événement réussi', 'Participation', 'Dégâts', 'Subis', 'Soins', 'Objectifs', 'Votre butin', 'Aucun butin', 'IA', 'autres', 'Coup fatal', 'Jetons de boss', 'Poussière runique', 'Fragment'],
  es: ['Jefe mundial vencido', 'Evento completado', 'Participación', 'Daño', 'Recibido', 'Curación', 'Objetivos', 'Tu botín', 'Sin botín', 'IA', 'más', 'Golpe final', 'Fichas de jefe', 'Polvo rúnico', 'Fragmento'],
}
const counters = { bossMarks: ['♛', 12], runeDust: ['✧', 13], fragment: ['◈', 14] }
export function victoryCard({ kind, title, party, items, more, lastHit }) {
  const words = labels[language()] || labels.de
  const card = tag('section', '', 'victory-card')
  card.translate = false
  card.setAttribute('role', 'status')
  const head = tag('header')
  head.append(tag('b', words[kind === 'boss' ? 0 : 1]), tag('strong', t(title)))
  card.append(head)
  const table = tag('div', '', 'victory-party')
  const goals = party.some(row => row.goals)
  if (goals) table.classList.add('goals')
  for (const label of words.slice(2, goals ? 7 : 6)) table.append(tag('small', label))
  for (const row of party) {
    const name = tag('strong', row.name)
    if (row.ai) name.append(tag('small', ' · ' + words[9]))
    table.append(name)
    for (const key of goals ? ['dealt','taken','healed','goals'] : ['dealt','taken','healed'])
      table.append(tag('span', row[key] ? row[key].toLocaleString(language()) : '–', key))
  }
  card.append(table)
  if (more) card.append(tag('small', '+ ' + more + ' ' + words[10]))
  const loot = tag('div', '', 'victory-drops')
  const chips = tag('div', '', 'find-items')
  const priority = id => findItem(id)?.tier ?? (id === 'fragment' ? 3 : id === 'bossMarks' ? 2 : id === 'gold' ? -1 : -2)
  const sorted = Object.keys(items).sort((a,b) => priority(b) - priority(a))
  const itemName = id => counters[id] ? words[counters[id][1]] : t(runeNames[id] || findItem(id)?.name || names[id] || id)
  const caption = tag('div', '', 'victory-caption')
  caption.append(tag('small', words[7] + (lastHit ? ' · ' + words[11] : '')))
  const best = sorted[0]
  const highlight = tag('strong', best ? itemName(best) : words[8])
  if (findItem(best)) highlight.style.color = qualities[findItem(best).tier].color
  caption.append(highlight)
  loot.append(caption)
  for (const id of sorted.slice(0, 9)) {
    const special = counters[id]
    const chip = special ? tag('span', special[0], 'find-icon medal') : icon(id)
    chip.setAttribute('aria-label', items[id] + ' × ' + itemName(id))
    chip.append(tag('b', '+' + items[id]))
    chips.append(chip)
  }
  if (sorted.length > 9) chips.append(tag('small', '+' + (sorted.length - 9)))
  loot.append(chips)
  card.append(loot)
  return card
}
