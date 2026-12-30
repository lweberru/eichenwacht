import { clearShot } from '../client/cover.js'
import { recordUse } from './provisions.js'
import { courses } from '../client/academy.js'
import { practiceTargets } from '../client/martialGrounds.js'
import { weapons, train } from '../client/progression.js'
import { dist } from '../client/world.js'

// Only combat costs can draw on the bound grant. Charge the ordinary remainder
// atomically before consuming any part of the grant. Keep even an empty pouch.
export function paySupplies(p, cost, pay, now) {
  if (p.leagueFighter && !cost.potion) return true
  const regular = {}, bound = {}
  for (const [key, count] of Object.entries(cost)) {
    const used = Math.min(count, p.artSupplies?.[key] || 0)
    if (used) bound[key] = used
    if (used < count) regular[key] = count - used
  }
  if (!pay(p, regular)) return false
  recordUse(p, cost, now)
  for (const [key, n] of Object.entries(bound)) {
    p.artSupplies[key] -= n
    if (!p.artSupplies[key]) delete p.artSupplies[key]
  }
  return true
}

// Targets are fixed scenery. They cannot acquire threat, drop items, move,
// count as kills, or become spell and area targets through a general enemy list.
export function practiceTarget(g, p, id, range, art) {
  if (!g.martial || g.arena || !id || p.instance || p.room || p.trip || p.mount || p.boat) return
  const group = weapons[p.weapon].group
  const o = practiceTargets.find(t => t.id === id && t.group === group)
  if (!o || dist(p, o) > range || !clearShot(g, p, o)) return
  if (art && !courses[group].steps.some(([key]) => key === art)) return
  return { id: o.id, x: o.x, z: o.z, group, type: 'dummy' }
}

export function recordPractice(g, p, target, mode, damage, crit, id) {
  const book = p.artPractice ??= {}
  const record = book[target.id] ??= { hits: 0, tries: 0, total: 0, crits: 0 }
  record.tries++
  record.damage = damage
  if (!damage) return
  record.hits++
  record.total += damage
  if (crit) record.crits++
  record.lastHit = g.now
  if (id) record[id] = true
  if (record.hits <= 5) train(p, mode, 'tactics')
}

export function practiceStance(g, p, id) {
  const target = practiceTargets.find(t => t.group === weapons[p.weapon].group)
  if (!target || g.arena || p.instance || p.room || dist(p, target) > 15 || !clearShot(g, p, target)) return false
  const book = p.artPractice ??= {}
  const record = book[target.id] ??= { hits: 0, tries: 0, total: 0, crits: 0 }
  record[id] = true
  return true
}
