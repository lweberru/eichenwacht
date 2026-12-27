import { catalog, rank } from './skillCatalog.js'
import { runePower } from './gear.js'
export * from './skillCatalog.js'

// Only completed ranks count. Keep the starter values and add a quadratic
// bonus to the original point per rank. These rules also drive the admin UI.
export const growth = (level) => ((level - 25) / 75) ** 2
export function maxima(p) {
  const { str, dex, int } = p.stats
  return {
    hp: Math.round((75 + str + Math.round(175 * growth(str))) * (1 + runePower(p, 'life'))),
    sp: Math.round((75 + dex + Math.round(50 * growth(dex))) * (1 + runePower(p, 'stamina'))),
    mp: Math.round((75 + int + Math.round(75 * growth(int))) * (1 + runePower(p, 'mind'))),
  }
}
export const speedBonus = (level = 25) => (level - 25) * 0.002 + 0.05 * growth(level)
export const weaponBonus = (level) => Math.floor((level - 25) / 5 + 9 * growth(level))
export function initialize(p) {
  p.stats ??= { str: 25, dex: 25, int: 25 }
  p.training ??= { str: 0, dex: 0, int: 0 }
  p.stats.agi ??= 25
  p.training.agi ??= 0
  p.skills ??= {}
  p.explored ??= []
  p.steeds ??= []
  if (!p.lightKit) {
    p.bag.torch = (p.bag.torch || 0) + 2
    p.lightKit = true
  }
  p.weapon ??= 'blade'
}
// A geometric cost per rank gives logarithmic growth in total practice.
// Keep integer counters in the save. Only completed ranks unlock equipment and spells.
// Round cumulative costs instead of individual steps so the full climb is
// exactly 100,000 attempts. Both curves leave 5,500 for the final rank.
export const mastery = 100000
function curve(start, rate) {
  const thresholds = Array.from({ length: 101 }, (_, n) =>
    Math.round(
      (mastery * Math.expm1((rate * Math.max(0, n - start)) / (100 - start))) / Math.expm1(rate),
    ),
  )
  return (n) => (n >= 100 ? 0 : thresholds[n + 1] - thresholds[n])
}
export const exercises = curve(0, 5.6363)
export const statExercises = curve(25, 4.1758)
export const agilitySkills = ['focus', 'swim', 'track', 'stealth', 'fencing']
const partial = (n, count, cost) => (n >= 100 ? 100 : n + Math.floor((10 * (count || 0)) / cost(n)) / 10)
export const skillValue = (p, k) => partial(rank(p, k), p.practice?.[k], exercises)
export const statValue = (p, k) => partial(p.stats[k], p.training[k], statExercises)
export const decimal = (n) => n.toFixed(1).replace('.', ',')

// Losing a whole rank preserves the fraction already earned towards the next one.
export function loseRanks(p, k, loss) {
  const n = rank(p, k),
    next = Math.max(0, n - loss)
  if (p.practice?.[k])
    p.practice[k] = n >= 100 ? 0 : Math.floor((p.practice[k] * exercises(next)) / exercises(n))
  p.skills[k] = next
}

function advance(values, counts, key, cost) {
  const n = values[key] || 0
  if (n >= 100) return
  const count = (counts[key] || 0) + 1
  if (count >= cost(n)) {
    values[key] = n + 1
    counts[key] = 0
  } else counts[key] = count
}

export function train(p, ...keys) {
  p.practice ??= {}
  p.idle ??= {}
  const stats = new Set()
  for (const k of keys) {
    p.idle[k] = 0
    advance(p.skills, p.practice, k, exercises)
    stats.add(catalog[k][1])
    if (agilitySkills.includes(k)) stats.add('agi')
  }
  for (const stat of stats) advance(p.stats, p.training, stat, statExercises)
}
export const herbChance = (level) => Math.min(100, 60 + Math.floor(level / 2))
export const strokeCost = { wood: 6, ore: 7 }
export const sprintCost = (p) => (p.mount ? 6 - rank(p, 'ride') * 0.03 : 7) * (1 - runePower(p, 'travel'))
export const strokes = (level) => Math.max(2, 5 - Math.floor(level / 25))
export const harvestBonus = (level, roll) => roll < 0.1 + 0.003 * level
export function byproduct(item, level, roll) {
  const extra = Number(harvestBonus(level, roll))
  return item === 'fish' ? 4 + Math.floor(level / 40) + 2 * extra : 2 + Math.floor(level / 50) + extra
}
export function yieldAmount(item, level, roll) {
  const base = (item === 'wood' ? 4 : item === 'ore' ? 3 : 1) + Math.max(item === 'fish' ? 0 : 3, Math.floor(level / 20))
  if (item === 'fish' || roll >= level / 125) return base
  return base + 1 + Math.floor(level / 40)
}
export const styles = { melee: 'Nahkampf', ranged: 'Fernkampf', magic: 'Magie' }
