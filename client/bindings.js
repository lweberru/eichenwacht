import { language as uiLanguage } from './i18n.js'
import { actions, hints, spells, skills, names, recipes } from './world.js'
import { gear, requirements, statText, worn, usable, equipped, qualities } from './equipment.js'
import { activeEnchants, spellMana } from './enchanting.js'
import { elixirs } from './arcana.js'
import { potionText } from './vitalText.js'
import { fieldMagic } from './elements.js'
import { weapons, rank, catalog } from './progression.js'
import { costText, techniques, thresholds, techniqueRange, taunt } from './combat.js'
import { combatTime } from './survival.js'
import { activeSchool, artStatus, favoriteLimit } from './martialRack.js'
import { arts } from './martial.js'
import { burning } from './exploration.js'

export const defaults = ['blade', 'ranged', 'magic', 'act8', 'mana', 'bandage', 'bread', 'torch']

// Only keys in this catalogue can be saved. Actual use always goes through
// the ordinary server checks for the corresponding spell, item or action.
const choices = new Map()
const add = (key, group, title, image, data) => choices.set(key, { key, group, title, image, ...data })
const modes = { blade: 'sword', wrestle: 'wrestle', magic: 'wand' }
const weaponArt = (mode) => weapons[mode].item || modes[mode]
const spellOrder = Object.keys(spells).sort((a, b) => spells[a].level - spells[b].level)
const supportSpells = new Set(['heal', 'ward', 'lifeflow', 'spring', 'chorus', 'aegis'])
const utilitySpells = new Set(['light', 'recall', 'disguise', 'invisible', 'portal'])
export const rackCategories = [
  ['combat', 'Kampf'],
  ['support', 'Heilung & Schutz'],
  ['utility', 'Rest'],
]
export const maxRackPerCategory = 6
export const maxRackTotal = favoriteLimit
export const spellCategory = (key) =>
  supportSpells.has(key) ? 'support' : utilitySpells.has(key) ? 'utility' : 'combat'

export function defaultSpellRack(p = { book: [] }) {
  const book = p?.book || []
  const byKnown = (list) => [
    ...list.filter((k) => book.includes(k)),
    ...list.filter((k) => !book.includes(k)),
  ]
  const combatPool = byKnown([
    'fire',
    'ice',
    'firewall',
    'frostfield',
    'bolt',
    'burst',
    ...spellOrder.filter((k) => spellCategory(k) === 'combat'),
  ])
  const supportPool = byKnown(['heal', 'ward', 'lifeflow', 'spring', 'chorus', 'aegis'])
  const utilityPool = byKnown(['light', 'recall', 'disguise', 'portal', 'invisible'])
  const uniq = (arr, limit) => [...new Set(arr.filter((k) => spellOrder.includes(k)))].slice(0, limit)
  return {
    combat: uniq(combatPool, maxRackPerCategory),
    support: uniq(supportPool, maxRackPerCategory),
    utility: uniq(utilityPool, 4),
  }
}

export function spellRackLayout(p) {
  if (!Array.isArray(p?.spellRack)) return defaultSpellRack(p)
  const out = { combat: [], support: [], utility: [] }
  const seen = new Set()
  let total = 0
  for (const k of p.spellRack) {
    if (!spellOrder.includes(k) || seen.has(k) || total >= maxRackTotal) continue
    const cat = spellCategory(k)
    if (out[cat].length >= maxRackPerCategory) continue
    seen.add(k)
    out[cat].push(k)
    total++
  }
  return out
}

const flattenRack = (layout) => [...layout.combat, ...layout.support, ...layout.utility]

export function orderedSpells(p) {
  return flattenRack(spellRackLayout(p))
}

export function addRackSpell(p, key, beforeKey) {
  if (!spellOrder.includes(key)) return { ok: false, reason: 'Unbekannter Zauber.' }
  const layout = spellRackLayout(p)
  const cat = spellCategory(key)
  const list = layout[cat]
  const total = flattenRack(layout).length
  const existing = list.indexOf(key)
  if (existing >= 0) {
    if (!beforeKey || beforeKey === key) return { ok: true }
    const target = list.indexOf(beforeKey)
    if (target < 0) return { ok: false, reason: 'Falsche Kategorie.' }
    list.splice(existing, 1)
    list.splice(target, 0, key)
    p.spellRack = flattenRack(layout)
    return { ok: true }
  }
  if (beforeKey && list.includes(beforeKey)) {
    const target = list.indexOf(beforeKey)
    if (list.length >= maxRackPerCategory || total >= maxRackTotal) {
      // Replacing a slot directly keeps category <= 6 and total <= 16
      list.splice(target, 1, key)
    } else {
      list.splice(target, 0, key)
    }
    p.spellRack = flattenRack(layout)
    return { ok: true }
  }
  if (list.length >= maxRackPerCategory)
    return { ok: false, reason: 'Dieser Bereich fasst höchstens 6 Sprüche.' }
  if (total >= maxRackTotal)
    return { ok: false, reason: 'Maximal 16 Sprüche gleichzeitig in der Zauberleiste.' }
  list.push(key)
  p.spellRack = flattenRack(layout)
  return { ok: true }
}

export function removeRackSpell(p, key) {
  if (!spellOrder.includes(key)) return false
  const layout = spellRackLayout(p)
  const list = layout[spellCategory(key)]
  const idx = list.indexOf(key)
  if (idx < 0) return false
  list.splice(idx, 1)
  p.spellRack = flattenRack(layout)
  return true
}

export function moveSpell(p, from, to) {
  if (!spellOrder.includes(from) || !spellOrder.includes(to) || from === to) return false
  if (spellCategory(from) !== spellCategory(to)) return false
  return addRackSpell(p, from, to).ok
}
export function swapBindings(p, from, to) {
  if (![from, to].every((i) => Number.isInteger(i) && i >= 1 && i <= 8) || from === to) return false
  const item = binding(p, from)
  assign(p, from, binding(p, to))
  return assign(p, to, item)
}
const spellHint = (s, mana) => 'Magie ' + s.level + ' · ' + mana + ' Mana' + (s.range ? ' · ' + s.range + ' m' : '')
for (const spell of spellOrder) {
  const s = spells[spell]
  const hint = spellHint(s, s.mana)
  add(spell, 'Zauber', s.name, spell, { spell, hint })
  if (Object.hasOwn(fieldMagic, spell))
    add('field.' + spell, 'Zauber', s.name + ' · Gelände', spell, { spell, field: true, hint })
}
for (const [n, image] of Object.entries([
  'target',
  'sword',
  null,
  null,
  'chop',
  'mine',
  'fish',
  'tame',
  'potion',
])) {
  if (!image) continue
  add(+n === 0 ? 'interact' : 'act' + n, +n === 8 ? 'Gepäck' : 'Aktionen', actions[n], image, {
    action: +n,
    hint: hints[n],
  })
}
for (const k of Object.keys(modes))
  add(k, 'Kampf', weapons[k].name, modes[k], { switchTo: k, hint: 'Waffenart wechseln' })
add('blade', 'Kampf', 'Nahkampf', 'sword', {
  switchTo: 'blade',
  hint: 'Vorbereitete Nahkampfwaffe ziehen',
})
add('ranged', 'Kampf', 'Fernwaffe', 'bow', {
  switchTo: 'archery',
  hint: 'Vorbereitete Fernwaffe ziehen',
})
for (const [mode, moves] of Object.entries(techniques)) {
  for (const [special, t] of moves.entries())
    add('tech.' + mode + '.' + special, 'Kampf', t.name, weaponArt(mode), {
      mode,
      special,
      details:
        weapons[mode].name +
        ' ' +
        thresholds[special] +
        ' · ' +
        techniqueRange(mode, t).toLocaleString(uiLanguage() === 'en' ? 'en-US' : 'de-DE') +
        ' m · ',
    })
}
for (const [k, v] of Object.entries(gear))
  add(k, 'Ausrüstung', v.name, k, {
    item: k,
    hint: qualities[v.tier].name + ' · ' + statText(v) + ' · ' + requirements(v),
  })
const uses = { roast: 'eat', loaf: 'eat', bread: 'eat', bandage: 'bandage', torch: 'torch' }
for (const key of Object.keys(names)) {
  if (key === 'potion' || Object.hasOwn(gear, key)) continue
  const op = Object.hasOwn(elixirs, key) ? 'drink' : uses[key]
  const page =
    key === 'rune' ? 'map' : key === 'chest' ? 'home' : key.startsWith('scroll_') ? 'magic' : 'material'
  const hint = {
    map: 'Reiseziel wählen',
    home: 'Hausbau öffnen',
    magic: 'Im Zauberbuch anzeigen',
    material: 'Vorrat und Verwendung',
  }[page]
  add(
    key,
    op || page !== 'material' ? 'Gepäck' : 'Material',
    names[key],
    key,
    op
      ? {
          op,
          hint:
            elixirs[key]?.desc ||
            { eat: 'Essen', bandage: 'Verbinden', torch: 'Anzünden oder löschen' }[op],
        }
      : { page, hint },
  )
}
for (const key of Object.keys(recipes))
  add('craft.' + key, 'Handwerk', names[key], key, {
    craft: key,
    hint: 'Herstellen · ' + skills[recipes[key].skill] + ' ' + (recipes[key].level || 0),
  })
add('ride', 'Aktionen', 'Auf- und absteigen', 'ride', { op: 'ride', hint: 'Reittier wechseln' })
add('leap', 'Aktionen', 'Springen', 'leap', { op: 'leap', hint: 'In Laufrichtung springen' })
const skillArt = {
  tactics: 'shield',
  meditation: 'mana',
  vet: 'fish',
  track: 'tame',
  map: 'rune',
  hide: 'invisible',
  music: 'chorus',
  peace: 'spring',
  discord: 'chain',
  firemaking: 'torch',
  steal: 'gold',
}
for (const [skill, [name, , , action]] of Object.entries(catalog)) {
  if (action)
    add('skill.' + skill, skill === 'tactics' ? 'Kampf' : 'Aktionen', skill === 'tactics' ? action : name, skillArt[skill], {
      hint: skill === 'tactics' ? catalog.tactics[2] : action,
      ...(skill === 'firemaking' ? { page: 'settings' } : { skill }),
    })
}
export const pages = {
  armory: 'Charakter',
  bag: 'Rucksack',
  magic: 'Zauberbuch',
  skills: 'Fertigkeiten',
  craft: 'Handwerk',
  map: 'Weltkarte',
  home: 'Heim & Tiere',
  team: 'Team',
  guilds: 'Gilden',
  ranking: 'Rangliste',
  quests: 'Auftragsbuch',
  chronicle: 'Die achte Glocke',
  settings: 'Einstellungen',
  shortcuts: 'Schnelltasten',
  actions: 'Aktionen',
}
for (const [page, name] of Object.entries(pages))
  add('page.' + page, 'Fenster', name, null, { page, hint: 'Öffnen' })

export const categories = [
  'Zauber',
  'Gepäck',
  'Kampf',
  'Ausrüstung',
  'Aktionen',
  'Material',
  'Handwerk',
  'Fenster',
]
export const entries = (group) => [...choices.values()].filter((v) => v.group === group)
// First edit snapshots the legacy bar for both weapon groups. Staff and
// non-trial characters keep using the original keys.
function editableBar(p) {
  if (p.arts) p.artQuick ??= { melee: { ...p.quick }, ranged: { ...p.quick } }
  const group = activeSchool(p)
  if (group) return p.artQuick[group] ??= { ...p.quick }
  return p.quick ??= {}
}
export function resetBar(p) {
  const group = activeSchool(p)
  if (p.arts) editableBar(p)
  if (group) p.artQuick[group] = {}
  else delete p.quick
}
const canBind = (p, k) => choices.has(k) ||
  (typeof k === 'string' && p.arts?.includes(k) && arts[k]?.group === activeSchool(p))
export function binding(p, i) {
  const saved = (p.artQuick?.[activeSchool(p)] || p.quick)?.[i]
  return canBind(p, saved) ? saved : defaults[i - 1]
}
export function assign(p, i, k) {
  if (!Number.isInteger(i) || i < 1 || i > 8 || !canBind(p, k)) return false
  const bar = editableBar(p)
  if (k === defaults[i - 1]) delete bar[i]
  else bar[i] = k
  return true
}

export function shortcut(p, k, now = 0, technique) {
  if (Object.hasOwn(arts, k) && canBind(p, k)) {
    const a = arts[k]
    const reason = now ? artStatus(p, k, now, technique).reason : ''
    return { key: k, art: k, title: a.name, image: k, hint: a.description, reason, locked: !!reason }
  }
  const v = choices.get(k)
  if (!v) return
  const lockedWeapon = now && combatTime(p, now) ? 'Waffenwechsel erst nach Kampfende' : ''
  let reason = '',
    active = false,
    count
  if (k === taunt.key) {
    if (weapons[p.weapon]?.group !== 'melee') reason = 'Nahkampf erforderlich'
    else if (p.sp < taunt.cost) reason = taunt.cost + ' Ausdauer benötigt'
  } else if (v.spell) {
    const s = spells[v.spell]
    if (!p.book.includes(v.spell)) reason = 'Bei Alrik lernen'
    else if (rank(p, 'magic') < s.level) reason = 'Magie ' + s.level + ' benötigt'
  } else if (v.item) {
    const g = gear[v.item]
    if (!p.bag[k]) reason = 'Fehlt im Rucksack'
    else if (g.damage && lockedWeapon) reason = lockedWeapon
    else if (!usable(p, g)) reason = requirements(g) + ' benötigt'
    active = equipped(p, g.slot)?.id === k && (!g.damage || p.weapon === g.slot)
  } else if (v.action === 1) {
    const weapon = equipped(p, p.weapon)
    return {
      ...v,
      title: 'Angriff · ' + (weapon?.name || weapons[p.weapon].name),
      image: weapon?.id || weaponArt(p.weapon),
      mode: p.weapon,
      hint: weapons[p.weapon].range + ' m · ' + costText(p.weapon),
    }
  } else if (v.special !== undefined) {
    if (p.weapon !== v.mode) reason = weapons[v.mode].name + ' anlegen'
    else if (rank(p, v.mode) < thresholds[v.special])
      reason = skills[v.mode] + ' ' + thresholds[v.special] + ' benötigt'
  } else if (v.switchTo) {
    const family = { blade: 'melee', ranged: 'ranged', magic: 'magic' }[k]
    const mode = (family && worn(p, family)?.slot) || v.switchTo
    const piece = equipped(p, mode)
    const reason = k === 'ranged' && !piece ? 'Ein nutzbarer Bogen oder eine Armbrust fehlt' : p.weapon !== mode ? lockedWeapon : ''
    return {
      ...v,
      switchTo: mode,
      family,
      title: piece?.name || (k === 'blade' ? 'Übungsklinge' : k === 'magic' ? 'Übungsstab' : v.title),
      image: piece?.id || v.image,
      active: p.weapon === mode,
      reason,
      locked: !!reason,
    }
  } else if (k === 'ride') active = !!p.mount
  else if (v.action === 8 || Object.hasOwn(names, k)) {
    count = p.bag[v.action === 8 ? 'potion' : k] || 0
    active = k === 'torch' ? burning(p, now) : v.op === 'drink' && p[k] > now
    if (!count && !v.page && !(k === 'torch' && (active || p.torchLeft))) reason = 'Vorrat aufgebraucht'
  }
  const hint =
    v.spell && p.enchants
      ? spellHint(spells[v.spell], spellMana(spells[v.spell], activeEnchants(p)))
      : v.special !== undefined
      ? v.details + costText(v.mode, techniques[v.mode][v.special], p.freeCombat)
      : v.action === 8 || v.op === 'drink'
        ? potionText(p, v.action === 8 ? 'potion' : k)
        : v.hint
  return { ...v, hint, active, count, locked: !!reason, reason }
}
