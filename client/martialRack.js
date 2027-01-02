import { leagueLock } from './arenaRooms.js'
import { recoveryLeft } from './recovery.js'
import {trainedArt} from './masteries.js'
import { artCost } from './gear.js'
import { arts, availableSupply, martialItems } from './martial.js'
import { rank, weapons } from './progression.js'
import { remaining } from './combat.js'
import { names, spells } from './world.js'

// The client only presents windows that the server confirmed. Changing
// focus must never suggest a bonus against a different enemy.
export function currentArt(state, id, focus) {
  const base = arts[id]
  if (id !== 'N03' && id !== 'F12') return trainedArt(state.me,id,artCost(state.me,base),
    id==='F20' && !!state.marks?.includes(focus))
  const match = state.artCombos?.find(c => c.id === id && c.until > state.now &&
    (!c.to || c.to === focus) && (c.sp != null || c.windup != null))
  return trainedArt(state.me,id,artCost(state.me,match ? { ...base, min: match.min ?? base.min, sp: match.sp ?? base.sp, windup: match.windup ?? base.windup } : base))
}

export function comboBadge(button, id, state, focus) {
  let left = 0
  for (const c of state.artCombos || []) {
    if (c.id === id && (!c.to || c.to === focus))
      left = Math.max(left, c.until - state.now)
  }
  const time = left ? Math.ceil(left / 1000) + 's' : ''
  if (button.dataset.combo !== time) button.dataset.combo = time
  return time
}

// The server sends only effect keys and deadlines to teammates, never the source,
// inventory, position or combat target. Every label is resolved on the client.
const labels = {
  stun: 'Betäubt', root: 'Gefesselt', silence: 'Verstummt', slow: 'Verlangsamt',
  aim: 'Im Visier! Deckung', brace: 'Klingenwall', will: 'Willenskraft',
  hidden: 'Getarnt', stunImmune: 'Schutz vor Betäubung', rootImmune: 'Schutz vor Fesselung',
  hope: 'Licht der Hoffnung', oak: 'Segen der Eiche', path: 'Dornenpfad', bastion: 'Letzte Bastion', rock: 'Felsenbruch',
  vines:'Herz der Eiche', oath:'Eid des Unbeugsamen', veil:'Seele der Nacht', granite:'Herz aus Stein',
  aiming: 'Zielen', guardian: 'Wächterrune', recovery: 'Erholung · −25 % Übungspunkte',
}
const harmful = new Set(['stun', 'root', 'silence', 'slow', 'aim', 'aiming', 'F17', 'F18', 'F21', 'F22', 'N19'])
const timers = {
  vines:'vineUntil', oath:'oathUntil', veil:'veilUntil', granite:'stoneUntil',
  hope:'hopeUntil', oak:'oakUntil', path:'pathUntil', bastion:'bastionUntil', rock:'rockUntil',
  guardian: 'guardianUntil', ward: 'ward', aegis: 'aegis', will: 'willUntil', brace: 'brace',
  F19: 'cloakUntil', F15: 'scoutUntil', F25: 'falconUntil', N18: 'fortressUntil',
  F02: 'windUntil', N25: 'avatarUntil', N19: 'fearUntil', F10: 'volleyUntil',
  F17: 'smokeUntil', F18: 'suppressedUntil', F21: 'cloudUntil', F22: 'caltropsUntil',
  invisible: 'invisibleUntil', disguise: 'disguiseUntil', light: 'lightSpellUntil', hidden: 'hidden',
  rootImmune: 'rootImmune', stunImmune: 'stunImmune', aiming: 'aimUntil',
  swiftness: 'swiftness', renewal: 'renewal', might: 'might', ironhide: 'ironhide', insight: 'insight',
}
export function effectName(id) {
  return labels[id] || spells[id]?.name || arts[id]?.name || names[id] || id
}
export function combatEffects({ me: p, now, artActions = [], prayerUntil }) {
  const effects = new Map()
  function add(id, until, warning = harmful.has(id)) {
    if (until > now && !(effects.get(id)?.until >= until)) effects.set(id, { id, until, name: effectName(id), warning })
  }
  add('stun', p.stunnedUntil)
  add('root', p.rootUntil)
  add('silence', p.silencedUntil)
  add('slow', p.slow)
  for (const a of artActions) {
    if (a.to === p.id && a.id === 'F12' && !a.active) add('aim', a.until)
  }
  add('lifeflow', p.lifeflow?.until)
  add('spring', prayerUntil)
  for (const id in timers) {
    if (id === 'stunImmune' && p.stunnedUntil > now) continue
    add(id, p[timers[id]])
  }
  for (const a of artActions) {
    if (!arts[a.id] || a.flash || a.tick) continue
    if (!a.active && a.from === p.id) add(a.id, a.until, false)
    if (!a.active || a.to !== p.id) continue
    if ((['F04', 'F08'].includes(a.id) && effects.has('root')) ||
        (['N10', 'N22', 'F04'].includes(a.id) && effects.has('stun')) ||
        (a.id === 'F14' && effects.has('silence'))) continue
    add(a.id, a.until, harmful.has(a.id) || arts[a.id].target === 'enemy')
  }
  add('recovery', now + recoveryLeft(p), true)
  return [...effects.values()]
}

export const favoriteLimit = 16
export const schools = { melee: 'Kriegerbuch', ranged: 'Jägerbuch', magic: 'Zauberbuch' }
export function activeSchool(p) {
  const group = p?.arts && weapons[p.weapon]?.group
  return group === 'melee' || group === 'ranged' ? group : null
}
export const spellOrder = Object.keys(spells).sort((a, b) => spells[a].level - spells[b].level)
const supportSpells = new Set(['veil','gust','heal', 'ward', 'lifeflow', 'spring', 'chorus', 'aegis'])
const utilitySpells = new Set(['light', 'recall', 'disguise', 'invisible', 'portal'])
export const spellCategory = key =>
  supportSpells.has(key) ? 'support' : utilitySpells.has(key) ? 'utility' : 'combat'
export const rackCategories = [['combat', 'Kampf'], ['support', 'Heilung & Schutz'], ['utility', 'Rest']]
export const artCategories = { magic: rackCategories }
for (const group of ['melee', 'ranged']) {
  const sections = Object.values(arts).filter(a => a.group === group).map(a => a.section)
  artCategories[group] = [...new Set(sections)].map((title, i) => [group + i, title])
}

export const schoolOf = id => Object.hasOwn(spells, id) ? 'magic' : arts[id]?.group
export const chapterOf = id => schoolOf(id) === 'magic' ? spellCategory(id) :
  artCategories[arts[id].group].find(([, title]) => title === arts[id].section)[0]
export const schoolIds = { magic: spellOrder }
for (const group of ['melee', 'ranged'])
  schoolIds[group] = Object.keys(arts).filter(id => arts[id].group === group).sort()
export const learnedIn = (p, group) => group === 'magic' ? p.book : p.arts
export const spellRackLayout = p => artLayout(p, 'magic')

// Keep historical mage priorities within each chapter. Never fill gaps with
// locked spells. All schools share the same round-robin allocation.
const spellPriority = [...new Set(['fire', 'ice', 'firewall', 'frostfield', 'bolt', 'burst',
  ...supportSpells, 'light', 'recall', 'disguise', 'portal', 'invisible', ...spellOrder])]

export function artLayout(p, group) {
  const categories = artCategories[group]
  const layout = Object.fromEntries(categories.map(([cat]) => [cat, []]))
  const known = new Set(learnedIn(p, group))
  const saved = group === 'magic' ? (Array.isArray(p.spellRack) ? p.spellRack : null) : p.artRacks?.[group]
  if (!saved) {
    const pool = group === 'magic' ? spellPriority : known
    const chapters = Object.fromEntries(categories.map(([cat]) => [cat, []]))
    for (const id of pool) {
      if (known.has(id) && schoolOf(id) === group) chapters[chapterOf(id)].push(id)
    }
    let free = favoriteLimit
    for (let row = 0; free; row++) {
      const start = free
      for (const [cat] of categories) {
        if (row >= chapters[cat].length) continue
        layout[cat].push(chapters[cat][row])
        if (!--free) break
      }
      if (free === start) break
    }
    return layout
  }
  const seen = new Set()
  function take(id, cat) {
    if (seen.size >= favoriteLimit || seen.has(id) || !known.has(id) || schoolOf(id) !== group) return
    seen.add(id)
    layout[cat].push(id)
  }
  if (group === 'magic') {
    // Existing saves are flat. Only explicitly moved spells need a group override.
    for (const id of saved) {
      const cat = p.spellGroups?.[id]
      take(id, Object.hasOwn(layout, cat) ? cat : spellCategory(id))
    }
  } else {
    for (const [cat] of categories) {
      if (Array.isArray(saved[cat])) for (const id of saved[cat]) take(id, cat)
    }
  }
  return layout
}

export function editFavorites(p, { group, action, art, to }) {
  if (typeof group !== 'string' || !Object.hasOwn(artCategories, group) || !learnedIn(p, group)) return false
  if (action === 'reset') {
    if (group === 'magic') {
      delete p.spellOrder
      delete p.spellRack
      delete p.spellGroups
    } else if (p.artRacks) delete p.artRacks[group]
    return true
  }
  if (typeof art !== 'string' || schoolOf(art) !== group || !learnedIn(p, group).includes(art)) return false
  const layout = artLayout(p, group)
  const lists = Object.values(layout)
  const source = lists.find(list => list.includes(art))
  const natural = layout[chapterOf(art)]
  if (action === 'remove') {
    if (!source) return false
    source.splice(source.indexOf(art), 1)
  } else if (action === 'replace') {
    const old = lists.find(list => list.includes(to))
    if (source || !old || lists.flat().length !== favoriteLimit) return false
    const index = old.indexOf(to)
    old.splice(index, 1)
    if (natural === old) old.splice(index, 0, art)
    else natural.push(art)
  } else if (action === 'add') {
    const before = lists.find(list => list.includes(to))
    const cat = artCategories[group].find(([key]) => to === 'cat:' + key)
    const dest = to === undefined ? natural : before || (cat && layout[cat[0]])
    if (!dest) return false
    if (source && (to === undefined || to === art)) return true
    const index = dest.indexOf(to)
    if (source) source.splice(source.indexOf(art), 1)
    if (index >= 0) dest.splice(index, Number(!source && lists.flat().length >= favoriteLimit), art)
    else if (lists.flat().length >= favoriteLimit) return 'Höchstens 16 Favoriten pro Buch.'
    else dest.push(art)
  } else return false
  if (group === 'magic') {
    p.spellRack = lists.flat()
    delete p.spellGroups
    for (const [cat, ids] of Object.entries(layout))
      for (const id of ids) if (cat !== spellCategory(id)) (p.spellGroups ??= {})[id] = cat
  } else {
    p.artRacks ??= {}
    p.artRacks[group] = layout
  }
  return true
}

export const artCooldown = (p, id, now) => Math.max(remaining(p, id, now),
  id === 'N25' || id === 'F25' ? remaining(p, 'master', now) :
    id === 'F19' ? remaining(p, 'invisible', now) : 0)

export function artStatus(p, id, now, a = arts[id]) {
  const wait = Math.ceil(artCooldown(p, id, now))
  const missingId = Object.keys(a.cost).find(k => availableSupply(p, k) < a.cost[k])
  const level = rank(p, p.weapon)
  let reason = ''
  if (leagueLock(p,id)) reason=leagueLock(p,id)
  else if (activeSchool(p) !== a.group) reason = a.group === 'melee' ? 'Nahkampfwaffe wählen' : 'Fernwaffe wählen'
  else if (p.stunnedUntil > now) reason = 'Betäubt'
  else if (p.silencedUntil > now) reason = 'Verstummt'
  else if (a.travel && p.rootUntil > now) reason = 'Gefesselt'
  else if (p.fortressUntil > now && ['enemy','area','ground'].includes(a.target)) reason = 'Angriff gesperrt'
  else if (level < a.rank) reason = 'Rang ' + level + '/' + a.rank
  else if (wait) reason = 'In Erholung (' + wait + ' s)'
  else if (missingId) reason = (martialItems[missingId] || names[missingId]) + ' fehlt'
  else if (p.sp < a.sp) reason = 'Ausdauer ' + Math.floor(p.sp) + '/' + a.sp
  return { reason, wait, missingId, badge: p.sp < a.sp ? 'AU' : '' }
}
