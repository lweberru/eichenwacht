import { costText, remaining } from './combat.js'
import { actions, hints, spells, skills } from './world.js'
import { gear, required, usable, equipped, qualities } from './equipment.js'
import { weapons, rank } from './progression.js'

export const defaults = ['act1', 'fire', 'heal', 'act4', 'act5', 'act6', 'act7', 'act8']
export const binding = (p, i) => p.quick?.[i] || defaults[i - 1]
export function shortcut(p, k) {
  if (/^act[145678]$/.test(k)) {
    const n = +k.slice(-1)
    if (n !== 1)
      return {
        group: 'Aktionen',
        title: actions[n],
        hint: hints[n],
        picture: n,
        count: n === 8 ? p.bag.potion || 0 : null,
        action: n,
      }
    const weapon = equipped(p, p.weapon)
    return {
      group: 'Aktionen',
      title: 'Angriff · ' + (weapon?.name || weapons[p.weapon].name),
      hint: weapons[p.weapon].range + ' m · ' + costText(p.weapon),
      action: 1,
      mode: p.weapon,
    }
  }
  if (k === 'blade' || k === 'wrestle' || k === 'magic')
    return {
      group: 'Waffen',
      mode: k,
      title: k === 'blade' ? 'Klinge wechseln' : weapons[k].name,
      hint: 'Zur Waffenart wechseln',
      switchTo: k,
      active: p.weapon === k,
    }
  if (Object.hasOwn(spells, k)) {
    const s = spells[k]
    return {
      group: 'Zauber',
      title: s.name,
      hint: s.mana + ' MP · ' + s.desc,
      symbol: s.symbol,
      spell: k,
      picture: k === 'fire' ? 2 : k === 'heal' ? 3 : null,
      locked: !p.book.includes(k) || rank(p, 'magic') < s.level,
    }
  }
  if (Object.hasOwn(gear, k)) {
    const v = gear[k]
    if (!v.damage) return
    return {
      group: 'Waffen',
      mode: v.slot,
      title: v.name,
      hint: qualities[v.tier].name + ' · ' + skills[v.slot] + ' ' + required(v),
      item: k,
      locked: !p.bag[k] || !usable(p, v),
      active: p.weapon === v.slot && equipped(p, v.slot)?.id === k,
    }
  }
}
export function assign(p, i, k) {
  if (!Number.isInteger(i) || i < 1 || i > 8 || typeof k !== 'string') return false
  const option = shortcut(p, k)
  if (!option || option.locked) return false
  p.quick ??= {}
  if (k === defaults[i - 1]) delete p.quick[i]
  else p.quick[i] = k
  return true
}
export function spellKeys(p, k) {
  const keys = []
  if (/^[A-Z]$/.test(spells[k].shortcut)) keys.push(spells[k].shortcut)
  for (let i = 1; i <= 8; i++) if (binding(p, i) === k) keys.push(i)
  return keys.length ? ' · ' + keys.join(' / ') : ''
}
export function editor(p) {
  const entries = [
    ...new Set([
      ...defaults,
      'blade',
      'wrestle',
      'magic',
      ...p.book,
      ...Object.keys(p.bag),
      ...Object.values(p.quick || {}),
    ]),
  ]
  const groups = {}
  for (const k of entries) {
    const v = shortcut(p, k)
    if (v) (groups[v.group] ??= []).push([k, v])
  }
  let html =
    '<div class="options"><button data-go="bag">Rucksack</button><button data-go="magic">Zauberbuch</button></div><p>Wähle die Belegung für diese Figur. Waffen legst du mit einem Tastendruck an. Mit Angriff oder der Leertaste schlägst du zu. Auf dem Touchscreen tippst du auf das jeweilige Feld.</p>'
  for (let i = 1; i <= 8; i++) {
    const k = binding(p, i)
    html +=
      '<label class="bind"><b>' + i + '</b><select aria-label="Taste ' + i + '" data-bind="' + i + '">'
    for (const [group, items] of Object.entries(groups)) {
      html += '<optgroup label="' + group + '">'
      for (const [id, v] of items) {
        if (v.locked && k !== id) continue
        html +=
          '<option value="' +
          id +
          '" ' +
          (k === id ? 'selected ' : '') +
          (v.locked ? 'disabled' : '') +
          '>' +
          v.title +
          (v.locked ? ' · gesperrt' : '') +
          '</option>'
      }
      html += '</optgroup>'
    }
    html += '</select></label>'
  }
  return html + '<button data-op="resetKeys">Standard wiederherstellen</button>'
}
export function refreshBar(bar, p, picture, icon, now) {
  for (let i = 1; i <= 8; i++) {
    const b = bar.children[i - 1],
      k = binding(p, i),
      v = shortcut(p, k)
    const image =
      v.picture ||
      { blade: 1, axe: 4, crossbow: 4, magic: 2, archery: 4, mace: 5, wrestle: 14, fencing: 1 }[v.mode]
    const bow = weapons[v.mode]?.group === 'ranged'
    const count = bow ? p.bag.arrow || 0 : v.count
    const signature = [k, v.title, v.locked, v.active, count].join('/')
    const wait = remaining(p, k === 'act8' ? 'potion' : k, now)
    b.dataset.timer = wait ? Math.ceil(wait) + 's' : ''
    if (signature === b.dataset.signature) continue
    b.dataset.signature = signature
    b.dataset.hint = v.hint
    b.setAttribute('aria-label', v.title)
    b.disabled = !!v.locked
    b.classList.toggle('chosen', !!v.active)
    b.style.cssText = image ? picture(image) : 'background:radial-gradient(#294256,#101520)'
    let content = '<kbd>' + i + '</kbd>'
    if (bow || ['magic', 'axe'].includes(v.mode))
      content +=
        '<span class="bow-art">' +
        icon(v.mode === 'magic' ? 'wand' : v.mode === 'archery' ? 'bow' : v.mode) +
        '</span>'
    if (!image) content += '<span class="sigil ' + v.spell + '">' + v.symbol + '</span>'
    if (v.item)
      content +=
        '<b class="rarity" style="color:' +
        qualities[gear[k].tier].color +
        '">' +
        ['I', 'II', 'III', 'IV', 'V'][gear[k].tier] +
        '</b>'
    if (count != null) content += '<span class="count">' + count + '</span>'
    b.innerHTML = content
  }
}
