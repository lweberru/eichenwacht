import { teamRole } from './teamRoles.js'
import { arts, availableSupply } from '../client/martial.js'
import { weapons, rank } from '../client/progression.js'
import { gear, usable, worn, matching, setCount } from '../client/gear.js'
import { attackCost, techniqueRange, thresholdWear, repairCost, weaponKey, wears, thresholds, techniques } from '../client/combat.js'
import { recipes, spells } from '../client/world.js'
import { combatTime } from '../client/survival.js'

// Only recommend items owned and usable by this character. All actual changes
// still go through equip/weapon, including the three separate weapon slots.
function score(p, a, v) {
  if (v.damage) return v.damage + (v.stone ? 1 : 0) + a.weights[v.slot] * 2 + rank(p, v.slot) * 0.16
  const set = v.set ? setCount(p,v.set) : 0
  return v.tier * 4 + v.value + set * 0.6 + (v.stone ? 1 : 0)
}
export function outfit(g, s, a, practice) {
  const { p } = s,
    best = {}
  for (const id of Object.keys(p.bag)) {
    const v = gear[id]
    if (!v || !p.bag[id] || !usable(p, v)) continue
    // During a solo lesson, compare upgrades within the requested weapon type.
    if (v.damage && p.weapon === practice && weapons[practice]?.group === v.place && v.slot !== practice) continue
    if (!best[v.place] || score(p, a, v) > score(p, a, best[v.place])) best[v.place] = v
  }
  for (const v of Object.values(best))
    if (worn(p, v.place)?.id !== v.id && !(v.damage && combatTime(p, g.now)))
      g.handle(s, { op: 'equip', item: v.id })
}
export function chooseWeapon(g, s, a, intent, distance, practice = false) {
  const { p } = s
  const role = teamRole(g,p)
  if ((role === 'tank' && weapons[p.weapon].group === 'melee') ||
      (role === 'heal' && p.weapon === 'magic')) return true
  // An unengaged hunter may draw a usable weapon from the bag even if a
  // stronger one occupies the same slot. Never refresh combat with the wrong
  // weapon while waiting for the normal swap lock to expire.
  if (practice && weapons[intent] && !p.team) {
    if (p.weapon !== intent && combatTime(p, g.now)) return false
    if ((intent === 'magic' ? p.mp : p.sp) < attackCost(p, intent)) return false
    if (p.weapon !== intent) g.handle(s, { op: 'weapon', item: intent })
    return p.weapon === intent
  }
  let choice = p.weapon,
    high = -Infinity
  for (const [mode, w] of Object.entries(weapons)) {
    if (mode !== p.weapon && combatTime(p, g.now)) continue
    const v = worn(p, w.group)
    if (v ? v.slot !== mode : w.item) continue
    if (mode === 'magic' ? p.mp < attackCost(p,mode) : p.sp < 5) continue
    const charge = g.martial && w.group === 'melee' && distance >= arts.N03.min && distance <= arts.N03.range &&
      p.arts?.includes('N03') && rank(p, mode) >= arts.N03.rank && !(p.cooldowns?.N03 > g.now) &&
      p.sp >= arts.N03.sp && availableSupply(p, 'powerBalm') > 0
    const suitable = distance <= 3 ? w.group === 'melee' : distance <= w.range || charge
    const value =
      (suitable ? 45 : 0) +
      (mode === intent ? 10 : 0) +
      a.weights[mode] * 3 +
      rank(p, mode) * 0.22 +
      (v?.damage || w.d) * 0.5 +
      (p.weapon === mode ? 2 : 0) +
      (distance > 3 && w.group === 'ranged' ? 4 : 0)
    if (value > high) {
      choice = mode
      high = value
    }
  }
  if (high === -Infinity) return false
  if (choice !== p.weapon) g.handle(s, { op: 'weapon', item: choice })
  return true
}
export function maneuver(p, now, distance = 0) {
  const mode = p.weapon
  if (
    (weapons[mode].group === 'ranged' && !p.bag.arrow) ||
    (mode === 'magic' && !p.bag.herb) ||
    (wears(mode) && p.wear?.[weaponKey(p)] >= thresholdWear)
  )
    return
  return [2, 1, 0].find(
    (i) =>
      distance <= techniqueRange(mode, techniques[mode][i]) &&
      rank(p, mode) >= thresholds[i] &&
      !(p.cooldowns?.['maneuver' + i] > now) &&
      (mode === 'magic' ? p.mp : p.sp) >= attackCost(p,mode,techniques[mode][i]),
  )
}
export function missing(p, item, amount = 1) {
  const cost = recipes[item]?.cost || {}
  const batches = Math.ceil(amount / (recipes[item]?.qty || 1))
  return Object.fromEntries(
    Object.entries(cost)
      .filter(([k, n]) => n * batches > (p.bag[k] || 0))
      .map(([k, n]) => [k, n * batches - (p.bag[k] || 0)]),
  )
}
export function nextProject(p, a) {
  const wornOut = Object.keys(p.wear || {}).find(
    (k) =>
      p.wear[k] >= thresholdWear * 0.8 &&
      (k === 'starter' || p.bag[k]) &&
      p.bag.gold >= repairCost(p.wear[k]),
  )
  if (wornOut) return { repair: wornOut }
  const plan = ['archery', 'crossbow', 'magic', 'axe', 'fencing', 'mace', 'blade'].sort(
    (x, y) => a.weights[y] - a.weights[x] || rank(p, y) - rank(p, x),
  )
  const preferred = plan.find((k) => a.weights[k] >= 4) || 'blade'
  const primary = weapons[preferred].group
  const item = weapons[preferred].item || (preferred === 'magic' ? 'wand' : 'sword')
  if (!worn(p, primary) && !matching(p, preferred)) return { item }
  if (a.huntGoal && p.weapon === 'magic' && p.book.includes('heal') && !(p.bag.herb >= 3))
    return { resource: 'herb' }
  if (worn(p, 'ranged') && !(p.bag.arrow >= (a.huntGoal ? 10 : 3))) return { item: 'arrow' }
  if (worn(p, 'magic') && availableSupply(p, 'emberSalt') < 2) return { item: 'emberSalt' }
  if (!p.bag.potion) return { item: 'potion' }
  if (!(p.bag.herb >= 2)) return { resource: 'herb' }
  const order = [
    'armor',
    'shield',
    'helm',
    'legs',
    'boots',
    'bracers',
    'shoulders',
    'cloak',
    'gorget',
    'ring',
    'amulet',
  ]
  const upgrade = order.find((k) => !worn(p, gear[k].place) && !p.bag[k])
  if (upgrade) return { item: upgrade }
  const reserve = ['melee', 'ranged', 'magic'].find((place) => !worn(p, place))
  if (reserve) return { item: { melee: 'sword', ranged: 'bow', magic: 'wand' }[reserve] }
}
export function shortages(p, project) {
  const need = project?.resource
    ? { [project.resource]: Math.max(0, 2 - (p.bag[project.resource] || 0)) }
    : missing(p, project?.item)
  for (const q of p.quests || []) {
    if (!q.count) continue
    const n = Math.max(q.count - q.done, q.count - (p.bag[q.item] || 0))
    if (n <= 0) continue
    if (!recipes[q.item]) need[q.item] = Math.max(need[q.item] || 0, n)
    else
      for (const [key, count] of Object.entries(missing(p, q.item, n)))
        need[key] = Math.max(need[key] || 0, count)
  }
  for (const id of ['fire', 'heal'])
    if (p.book.includes(id) && (id !== 'fire' || worn(p, 'magic')))
      for (const [key, count] of Object.entries(spells[id].cost))
        if (availableSupply(p, key) < count) need[key] = Math.max(need[key] || 0, count)
  if (worn(p, 'ranged') && !p.bag.arrow) need.arrow = 1
  return need
}
