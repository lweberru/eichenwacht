import { arts, availableSupply, martialItems } from './martial.js'
import { rank, weapons } from './progression.js'
import { remaining } from './combat.js'
import { names, spells } from './world.js'

// The client only presents windows that the server confirmed. Changing
// focus must never suggest a bonus against a different enemy.
export function currentArt(state, id, focus) {
  const base = arts[id]
  if (id !== 'N03' && id !== 'F12') return base
  const match = state.artCombos?.find(c => c.id === id && c.until > state.now &&
    (!c.to || c.to === focus) && (c.sp != null || c.windup != null))
  return match ? { ...base, min: match.min ?? base.min, sp: match.sp ?? base.sp, windup: match.windup ?? base.windup } : base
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

// Only the local player's effects, wind-ups and incoming control warnings
// belong beside the health bars. Effects can arrive both on the player and
// in the action list, so each icon keeps its latest expiry.
export function combatEffects({ me: p, now, artActions = [] }) {
  const effects = new Map()
  function add(id, until, name, warning = false) {
    if (until > now && !(effects.get(id)?.until >= until)) effects.set(id, { id, until, name, warning })
  }
  add('stun', p.stunnedUntil, 'Betäubt', true)
  add('root', p.rootUntil, 'Gefesselt', true)
  add('silence', p.silencedUntil, 'Verstummt', true)
  add('slow', p.slow, 'Verlangsamt', true)
  for (const a of artActions) {
    if (a.to === p.id && a.id === 'F12' && !a.active)
      add('aim', a.until, 'Im Visier! Deckung', true)
  }
  add('ward', p.ward, spells.ward.name)
  add('aegis', p.aegis, spells.aegis.name)
  add('lifeflow', p.lifeflow?.until, spells.lifeflow.name)
  add('will', p.willUntil, 'Willenskraft')
  add('F19', p.cloakUntil, arts.F19.name)
  add('F15', p.scoutUntil, arts.F15.name)
  add('F25', p.falconUntil, arts.F25.name)
  add('N18', p.fortressUntil, arts.N18.name)
  for (const a of artActions) {
    if (arts[a.id] && (a.active ? a.to === p.id : a.from === p.id)) add(a.id, a.until, arts[a.id].name)
  }
  return [...effects.values()]
}

export const favoriteLimit = 16
export const schools = { melee: 'Kriegerbuch', ranged: 'Jägerbuch', magic: 'Zauberbuch' }
export function activeSchool(p) {
  const group = p?.arts && weapons[p.weapon]?.group
  return group === 'melee' || group === 'ranged' ? group : null
}
export const artCategories = {}
for (const group of ['melee', 'ranged']) {
  const sections = Object.values(arts).filter(a => a.group === group).map(a => a.section)
  artCategories[group] = [...new Set(sections)].map((title, i) => [group + i, title])
}

// Until the first edit, include newly learned techniques. A deliberately empty
// rack is a valid saved layout. Only learned arts of this school can occupy it.
export function artLayout(p, group) {
  const layout = Object.fromEntries(artCategories[group].map(([cat]) => [cat, []]))
  const saved = p.artRacks?.[group]
  if (!saved) {
    // Take one learned ability per chapter per round. Short chapters
    // leave their spare slots to the others. Never rebalance a manual rack.
    const learned = [...new Set(p.arts)].filter(id => arts[id]?.group === group)
    const chapters = artCategories[group].map(([, title]) => learned.filter(id => arts[id].section === title))
    const slots = Object.values(layout)
    let free = favoriteLimit
    for (let row = 0; row < learned.length && free; row++) {
      for (let i = 0; i < chapters.length && free; i++) {
        if (row >= chapters[i].length) continue
        slots[i].push(chapters[i][row])
        free--
      }
    }
    return layout
  }
  const seen = new Set()
  for (const [cat] of artCategories[group]) {
    const list = saved[cat]
    if (!Array.isArray(list)) continue
    for (const id of list) {
      if (seen.size >= favoriteLimit) break
      if (seen.has(id) || arts[id]?.group !== group || !p.arts.includes(id)) continue
      seen.add(id)
      layout[cat].push(id)
    }
  }
  return layout
}

export function editFavorites(p, { group, action, art, to }) {
  if (!p.arts || (group !== 'melee' && group !== 'ranged')) return false
  if (action === 'reset') {
    if (p.artRacks) delete p.artRacks[group]
    return true
  }
  if (typeof art !== 'string' || arts[art]?.group !== group || !p.arts.includes(art)) return false
  const layout = artLayout(p, group)
  const lists = Object.values(layout)
  const source = lists.find(list => list.includes(art))
  if (action === 'remove') {
    if (!source) return false
    source.splice(source.indexOf(art), 1)
  } else if (action === 'replace') {
    // A book swap pins the new art in its own chapter, even if the
    // sacrificed slot was in a different one. Reject stale selections.
    const old = lists.find(list => list.includes(to))
    if (source || !old || lists.flat().length !== favoriteLimit) return false
    const [cat] = artCategories[group].find(([, title]) => title === arts[art].section)
    const index = old.indexOf(to)
    old.splice(index, 1)
    if (layout[cat] === old) old.splice(index, 0, art)
    else layout[cat].push(art)
  } else if (action === 'add') {
    const before = lists.find(list => list.includes(to))
    const cat = artCategories[group].find(([key, title]) =>
      to === undefined ? title === arts[art].section : to === 'cat:' + key)
    const dest = before || (cat && layout[cat[0]])
    if (!dest) return false
    const index = dest.indexOf(to)
    if (source) source.splice(source.indexOf(art), 1)
    if (index >= 0) dest.splice(index, Number(!source && lists.flat().length >= favoriteLimit), art)
    else if (lists.flat().length >= favoriteLimit) return 'Höchstens 16 Favoriten pro Buch.'
    else dest.push(art)
  } else return false
  p.artRacks ??= {}
  p.artRacks[group] = layout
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
  if (activeSchool(p) !== a.group) reason = a.group === 'melee' ? 'Nahkampfwaffe wählen' : 'Fernwaffe wählen'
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
