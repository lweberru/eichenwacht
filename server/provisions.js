import { found } from './deeds.js'
import { earned } from './practice.js'
import { skillValue, rank, train, weapons } from '../client/progression.js'
import { craftingQuantity } from '../client/equipment.js'
import { catalog } from '../client/martialEconomy.js'
import { availableSupply } from '../client/martial.js'
import { batchMs, ingredientCost, stockItems, supplyPlan, supplyLimits } from '../client/provisions.js'
import { combatTime } from '../client/survival.js'

// Only actual charges count, including the individual arrows of a burst.
// Keep at most ten minute-sized buckets per school, outside the save file.
const histories = new WeakMap()
export function recordUse(p, cost, now) {
  const group = weapons[p.weapon]?.group
  if (!group || !now || p.automated || p.freeCombat) return
  const items = Object.keys(cost).filter(id => stockItems[group]?.includes(id))
  if (!items.length) return
  if (!histories.has(p)) histories.set(p, {})
  const school = histories.get(p)[group] ??= { buckets: [], summary: { ms: 0, used: {} } }
  const { buckets, summary } = school
  if (!buckets.length || buckets.at(-1).ms >= 60000) {
    if (buckets.length === 10) {
      const oldest = buckets.shift()
      summary.ms -= oldest.ms
      for (const id in oldest.used) summary.used[id] -= oldest.used[id]
    }
    buckets.push({ ms: 0, used: {} })
  }
  // Estimate active time between actions, excluding travel and idle gaps.
  const dt = school.at && now >= school.at ? Math.min(2500, now - school.at) : 1000
  school.at = now
  for (const target of [summary, buckets.at(-1)]) {
    target.ms += dt
    for (const id of items) target.used[id] = (target.used[id] || 0) + cost[id]
  }
}
export function supplyHistory(p) {
  const h = histories.get(p)
  if (h) return Object.fromEntries(Object.entries(h).map(([group, value]) => [group, value.summary]))
}

const supplies = new Set(Object.values(stockItems).flat())
const kit = {
  melee: { potion: 1, weaponOil: 2, bloodEssence: 1 },
  ranged: { potion: 1, arrow: 6, masterTip: 1, huntingCord: 2 },
  magic: { potion: 1, emberSalt: 3, stormSalt: 2, mana: 1, herb: 4 },
}
export function championSupplies(g, recipients) {
  const total = recipients.reduce((n, r) => n + r.weight, 0)
  if (!total) return
  for (const { p, weight } of recipients) {
    p.kitCredit = (p.kitCredit || 0) + weight / total
    if (p.kitCredit < 1 - 1e-10) {
      g.note(p, 'Champion · Versorgungspaket ' + Math.floor(p.kitCredit * 100) + ' %')
      continue
    }
    p.kitCredit = Math.max(0, p.kitCredit - 1)
    p.artSupplies ??= {}
    for (const [id, n] of Object.entries(kit[weapons[p.weapon]?.group] || kit.melee))
      p.artSupplies[id] = (p.artSupplies[id] || 0) + n
    g.note(p, 'Champion · Versorgungspaket erhalten', 'gold')
  }
}

function blocked(g, s) {
  const { p } = s
  return g.arena || s.away || s.match || s.art || s.saddle || s.dx || s.dz ||
    p.death || p.hp <= 0 || p.trip || p.jail || p.mount || p.boat || p.stunnedUntil > g.now ||
    combatTime(p, g.now) || s.work?.until > g.now || s.taming
}
export function orderSupplies(g, s, m) {
  if (m.stop === true) {
    delete s.supplyJob
    return
  }
  const { p } = s
  if (s.supplyJob) return
  if (blocked(g, s)) return g.note(p, 'Bleib zu Fuß außerhalb des Kampfes stehen.', 'bad')
  const { group, targets, alternative } = m
  if (typeof group !== 'string' || !Object.hasOwn(stockItems, group) ||
      (!g.martial && group !== 'magic') || !targets || typeof targets !== 'object' ||
      Array.isArray(targets) || Object.entries(targets).some(([k,n]) =>
        !stockItems[group].includes(k) || !Number.isSafeInteger(n) || n < 0 || n > supplyLimits.target) ||
      !['nettle','sunleaf','lily'].includes(alternative)) return
  const plan = supplyPlan(p, group, targets, alternative)
  if (!plan.total || plan.total > supplyLimits.batches)
    return g.note(p, 'Prüfe Vorrat und Zutaten.', 'bad')
  const skills = {}, rows = []
  for (const { id, have, goal, qty, batches, skill } of plan.rows) {
    if (!batches) continue
    skills[skill] = skillValue(p, skill)
    rows.push({ id, have, goal: Math.min(goal, have + batches * qty), batches })
  }
  s.supplyJob = { group, alternative, rows, skills, index: 0, done: 0, total: plan.total,
    next: g.now + batchMs, x: p.x, z: p.z, room: (p.room?.venue ?? p.room?.id), instance: p.instance }
}

// Shared by individual crafts and the timed queue. No training or deduction
// before completion. Re-read skill, recipe and stock at every step.
export function craftBatch(g, p, id, alternative, pay) {
  const { recipes } = catalog(g.martial)
  const r = recipes[id]
  if (!r || rank(p, r.skill) < (r.level || 0) || !pay(p, ingredientCost(r, supplies.has(id) ? alternative : undefined))) return 0
  const qty = craftingQuantity(p, r)
  p.bag[id] = (p.bag[id] || 0) + qty
  found(g,p,'recipes',id)
  earned(p,id,qty)
  g.quests.collect(p, id, qty)
  train(p, r.skill)
  g.event(p, 'craft', p, undefined, { activity: r.skill })
  return qty
}

export function advanceSupplies(g, s, pay) {
  const { p, supplyJob: job } = s
  if (blocked(g, s) || p.x !== job.x || p.z !== job.z || (p.room?.venue ?? p.room?.id) !== job.room || p.instance !== job.instance) {
    delete s.supplyJob
    return g.note(p, 'Vorratsherstellung unterbrochen.')
  }
  if (g.now < job.next) return
  const row = job.rows[job.index]
  if (availableSupply(p, row.id) < row.goal && !craftBatch(g, p, row.id, job.alternative, pay)) {
    delete s.supplyJob
    return g.note(p, 'Prüfe Vorrat und Zutaten.', 'bad')
  }
  job.next = g.now + batchMs
  job.done++
  if (!--row.batches || availableSupply(p, row.id) >= row.goal) {
    job.total -= row.batches
    job.index++
  }
  if (job.index === job.rows.length) {
    delete s.supplyJob
    g.note(p, 'Vorratsherstellung abgeschlossen.', 'gold')
  }
}
