import { fieldKeys } from './keyProfiles.js'
import { leagueLock } from './arenaRooms.js'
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
import { activeSchool, artStatus, spellOrder, spellRackLayout, editFavorites } from './martialRack.js'
import { arts, usesLeft, availableSupply } from './martial.js'
import { burning } from './exploration.js'

export const defaults = ['blade', 'ranged', 'magic', 'act8', 'mana', 'bandage', 'bread', 'torch']

// Only keys in this catalogue can be saved. Actual use always goes through
// the ordinary server checks for the corresponding spell, item or action.
const choices = new Map()
const add = (key, group, title, image, data) => choices.set(key, { key, group, title, image, ...data })
const modes = { blade: 'sword', wrestle: 'wrestle', magic: 'wand' }
const weaponArt = (mode) => weapons[mode].item || modes[mode]
// Older clients and saves use the flat spell rack. All edits still go
// through the same learned-only validation as the two martial schools.
export { rackCategories, spellCategory, spellRackLayout, favoriteLimit as maxRackTotal } from './martialRack.js'
export const orderedSpells = p => Object.values(spellRackLayout(p)).flat()
export function addRackSpell(p, art, to) {
  const result = editFavorites(p, { group: 'magic', action: 'add', art, to })
  return result === true ? { ok: true } : { ok: false, reason: result || 'Ungültiger Zauberplatz.' }
}
export const removeRackSpell = (p, art) => editFavorites(p, { group: 'magic', action: 'remove', art }) === true
export const moveSpell = (p, from, to) => from !== to && orderedSpells(p).includes(from) &&
  orderedSpells(p).includes(to) && addRackSpell(p, from, to).ok

export function swapBindings(p, from, to) {
  if (![from, to].every((i) => Number.isInteger(i) && i >= 1 && i <= 8) || from === to) return false
  const item = binding(p, from)
  writeSlot(p, from, binding(p, to))
  writeSlot(p, to, item)
  return true
}
const spellHint = (s, mana) => 'Magie ' + s.level + ' · ' + mana + ' Mana' + (s.range ? ' · ' + s.range + ' m' : '')
for (const spell of spellOrder) {
  const s = spells[spell]
  const hint = spellHint(s, s.mana)
  add(spell, 'Zauber', s.name, spell, { spell, hint })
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
        techniqueRange(mode, t).toLocaleString(uiLanguage()) +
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
add('steal', 'Aktionen', 'Diebstahl', 'gold', { hint:'Ziel bestehlen' })
add('will', 'Kampf', 'Willenskraft', 'will', { op:'will', hint:'Betäubung, Fesselung und Verlangsamung lösen. 2 s Schutz, 90 s Pause.' })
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
    add('skill.' + skill, skill === 'tactics' ? 'Kampf' : 'Aktionen', skill === 'tactics' || skill === 'steal' ? action : name, skillArt[skill], {
      hint: skill === 'tactics' || skill === 'meditation' ? catalog[skill][2] : action,
      ...(skill === 'firemaking' ? { field: 'N' } : { skill }),
    })
}
const fieldArt = { herbal:'herb',camp:'torch',hide:'invisible',map:'rune',music:'chorus',fish:'fish',meditation:'mana',bandage:'bandage',track:'tame' }
for (const [field,[op,title]] of Object.entries(fieldKeys))
  add('outdoor.'+field,'Aktionen',title,fieldArt[op],{field,hint:'Fertigkeiten'})
export const pages = {
  armory: 'Charakter',
  bag: 'Rucksack',
  magic: 'Zauberbuch',
  skills: 'Fertigkeiten',
  craft: 'Handwerk',
  map: 'Weltkarte',
  home: 'Heim & Tiere',
  team: 'Team',
  arena: 'Arena der Krone',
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
export function commandInfo(k) {
  if (choices.has(k)) return choices.get(k)
  if (Object.hasOwn(arts,k)) return {key:k,title:arts[k].name,group:'Kampf',image:k}
  if (socketed(k)) return {key:k,title:gear[k].name,group:'Ausrüstung',image:k}
}
export const entries = (group) => [...choices.values()].filter((v) => v.group === group)
// When loading a pre-1.3.108 character or preset, keep the last visible
// layout, including an explicit reset (an empty object). Never merge slots.
export function unifyBar(p) {
  if (!p?.artQuick) return
  const active = p.artQuick[weapons[p.weapon]?.group]
  if (active) p.quick = active
  delete p.artQuick
}
export function resetBar(p) {
  delete p.quick
}
const socketed = k => typeof k === 'string' && gear[k]?.stone
const known = (p, k) => choices.has(k) || socketed(k) ||
  (typeof k === 'string' && Object.hasOwn(arts,k) && p.arts?.includes(k))
export function binding(p, i) {
  const saved = p.quick?.[i]
  // Legacy terrain slots now cast the same spell directly.
  if (typeof saved === 'string' && saved.startsWith('field.') && Object.hasOwn(fieldMagic, saved.slice(6)))
    return saved.slice(6)
  return known(p, saved) ? saved : defaults[i - 1]
}
export function assign(p, i, k) {
  if (!Number.isInteger(i) || i < 1 || i > 8 || !known(p, k)) return false
  if (Object.hasOwn(arts,k) && arts[k].group !== activeSchool(p)) return false
  writeSlot(p, i, k)
  return true
}
// Swapping existing slots must also work for a temporarily inactive art.
function writeSlot(p, i, k) {
  const bar = p.quick ??= {}
  if (k === defaults[i - 1]) delete bar[i]
  else bar[i] = k
}

export function shortcut(p, k, now = 0, technique) {
  if (Object.hasOwn(arts, k) && known(p, k)) {
    const a = arts[k]
    const reason = now || activeSchool(p) !== a.group ? artStatus(p, k, now, technique).reason : ''
    return { key: k, art: k, count: usesLeft(p, a.cost), title: a.name, image: k, hint: a.description, reason, locked: !!reason }
  }
  // Derive only requested combinations. Keep thousands of unused variants out of the catalogue.
  const piece = socketed(k) && gear[k]
  const v = piece ? { ...choices.get(piece.plain), key: k, image: k, title: piece.name, item: k } : choices.get(k)
  if (!v) return
  const lockedWeapon = now && combatTime(p, now) ? 'Waffenwechsel erst nach Kampfende' : ''
  let reason = '',
    active = false,
    count
  if(leagueLock(p,k)) reason=leagueLock(p,k)
  else if (p.leagueFighter && (k==='steal' || (v.field && v.field!=='+'))) reason='In der Arena nicht verfügbar'
  else if(p.leagueFighter && ((v.item && !gear[v.item]?.damage) || (v.skill&&v.skill!=='meditation') || (v.action!=null && ![1,8].includes(v.action)) ||
    (v.op && v.op!=='will' && v.op!=='weapon' && k!=='skill.meditation' && !v.spell && v.special===undefined)))
    reason='In der Arena nicht verfügbar'
  else if (k === taunt.key) {
    if (weapons[p.weapon]?.group !== 'melee') reason = 'Nahkampf erforderlich'
    else if (p.sp < taunt.cost) reason = taunt.cost + ' Ausdauer benötigt'
  } else if (v.spell) {
    const s = spells[v.spell]
    count = usesLeft(p, s.cost, p.freeCombat)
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
      hint: weapons[p.weapon].range + ' m · ' + costText(p.weapon, undefined, p.freeCombat, p),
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
    count = p.leagueFighter && v.action!==8 ? p.bag[k] : availableSupply(p, v.action === 8 ? 'potion' : k)
    active = k === 'torch' ? burning(p, now) : v.op === 'drink' && p[k] > now
    if (!count && !v.page && !(k === 'torch' && (active || p.torchLeft))) reason = 'Vorrat aufgebraucht'
  }
  const hint =
    v.spell && (p.enchants || p.runeVersion)
      ? spellHint(spells[v.spell], spellMana(spells[v.spell], activeEnchants(p)))
      : v.special !== undefined
      ? v.details + costText(v.mode, techniques[v.mode][v.special], p.freeCombat, p)
      : v.action === 8 || v.op === 'drink'
        ? potionText(p, v.action === 8 ? 'potion' : k)
        : v.hint
  return { ...v, hint, active, count, locked: !!reason, reason }
}
