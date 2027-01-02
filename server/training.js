import { catalog, attributes, growth, maxima, manaPool, exercises, statExercises } from '../client/progression.js'
import { runePower, reconcile } from '../client/equipment.js'
import { rideables as mounts, ridingLimit } from '../client/mounts.js'

// Run once, after restoring any interrupted admin test. Never refill a
// partially spent bar on login or during normal attribute progression.
export function migrateVitals(p) {
  if (p.vitalsVersion >= 3) return
  const max = maxima(p)
  for (const [key, stat] of [
    ['hp', 'str'],
    ['sp', 'dex'],
    ['mp', 'int'],
  ]) {
    if (p.vitalsVersion >= 2 && key !== 'mp') continue
    if (p.vitalsVersion === 1 && key === 'sp') continue
    const base = 75 + p.stats[stat]
    let old = base
    if (p.vitalsVersion >= 1 && key === 'mp') old = manaPool(p, 1)
    if (p.vitalsVersion === 1 && key === 'hp')
      old = Math.round((base + Math.round(175 * growth(p.stats.str))) * (1 + runePower(p, 'life')))
    const value = Math.max(0, Math.min(old, p[key]))
    p[key] = value === old ? max[key] : (value / old) * max[key]
  }
  if (p.death) p.hp = 0
  p.vitalsVersion = 3
}

// Version 0.17 stored completed ranks plus individual attempts, not lifetime totals.
// Count each recoverable attempt twice as a one-off credit for existing characters.
const legacyCost = (n) => 1 + Math.floor(n / 10) + Math.floor((n / 40) ** 2)
function convert(values, counts, key, start, oldCost, cost) {
  const prior = Math.min(100, values[key] || start)
  let earned = counts[key] || 0
  for (let n = start; n < prior; n++) earned += oldCost(n)
  let credit = 2 * earned
  let level = start
  while (level < 100 && credit >= cost(level)) {
    credit -= cost(level)
    level++
  }
  values[key] = level
  counts[key] = level < 100 ? credit : 0
}
export function migrateTraining(p) {
  if (p.trainingVersion >= 1) return
  p.practice ??= {}
  for (const key of Object.keys(catalog)) {
    if (p.skills[key] || p.practice[key]) convert(p.skills, p.practice, key, 0, legacyCost, exercises)
  }
  for (const stat of Object.keys(attributes))
    convert(p.stats, p.training, stat, 25, () => 10, statExercises)
  for (const [k, limit] of Object.entries(maxima(p))) p[k] = Math.min(p[k], limit)
  if (!p.death) reconcile(p)
  if (p.mount && (!mounts[p.mount] || ridingLimit(p, mounts[p.mount]))) p.mount = null
  p.trainingVersion = 1
}
