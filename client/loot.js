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
    clearTimeout(next)
    clearTimeout(fade)
    queue.length = 0
    batch = {}
    ribbon.hidden = tray.hidden = true
    ribbon.replaceChildren()
    tray.replaceChildren()
    tray.removeAttribute('aria-label')
  }
  return { pickup, discovery, clear }
}
