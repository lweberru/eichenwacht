import { guardLife, mastery as attuned } from './masteries.js'
import { mounts } from './mounts.js'
import { catalog, rank } from './skillCatalog.js'
import { learningFactor } from './recovery.js'
import { runePower } from './gear.js'
export * from './skillCatalog.js'

// Only completed ranks count. Add a quadratic
// bonus. Mana starts at 125 and follows the same progression curve.
export const growth = (level) => ((level - 25) / 75) ** 2
export const manaScale = 1.25
export function manaPool(p, scale = manaScale) {
  const int = p.stats.int
  return Math.round((75 + int + Math.round(75 * growth(int))) * scale * (1 + runePower(p, 'mind')))
}
export function maxima(p) {
  const { str, dex } = p.stats
  return {
    hp: Math.round((75 + str + Math.round(Math.max(0, str - 25) * 0.4) + Math.round(175 * growth(str))) * (1 + runePower(p, 'life')) * guardLife(attuned(p, 'guard'))),
    sp: Math.round((75 + dex + Math.round(50 * growth(dex))) * (1 + runePower(p, 'stamina'))),
    mp: manaPool(p),
  }
}
// A larger defender bar must not heal wounds when changing weapons or plans.
// Record the old max before a change and apply the ratio once, without rounding.
export function guardTransition(p) {
  const prior = attuned(p, 'guard')
  const hp = p.stats && maxima(p).hp
  const fraction = hp && Math.min(1, Math.max(0, p.hp / hp))
  return () => {
    if (hp && prior !== attuned(p, 'guard') && Number.isFinite(fraction))
      p.hp = fraction * maxima(p).hp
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
// Keep integer thresholds and fractional practice. Only completed ranks unlock equipment and spells.
// Round cumulative costs instead of individual steps so the full climb is
// exactly 100,000 points. Both curves leave 5,500 for the final rank.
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

// Points per completed action. The weapon curve changes only at rank 50.
// Skill points never multiply attribute gains, boss rewards or beta grants.
export const weaponPractice = {
  blade: 1.4, axe: 1.35, mace: 1.35, fencing: 1.35,
  wrestle: 1.2, magic: 1.2, archery: 1.15, crossbow: 1.15,
}
export const practicePoints = {
  ...weaponPractice,
  tactics: 1.15, anatomy: 1.3, parry: 1, armoring: 1, focus: 3,
  heal: 6, resist: 8, evaluate: 1.5, meditation: 6, spirit: 12, inscription: 7,
  firemaking: 120, ride: 6, climb: 5, swim: 3, wood: 6, ore: 6, fish: 3, herb: 5,
  tame: 20, lore: 2, vet: 3, track: 15, map: 12,
  craft: 7, smith: 8, alchemy: 2, cooking: 5, tailoring: 6, fletcher: 3, tinker: 6,
  trade: 4, steal: 2, locks: 6, hide: 8, stealth: 2, music: 3, peace: 10, discord: 10,
}
export function pointsFor(k, level) {
  return level < 50 && Object.hasOwn(weaponPractice,k) ? 1 : practicePoints[k]
}
const rounded = value => Math.round(value * 10000) / 10000
function advance(values, counts, key, cost, points = 1) {
  const n = values[key] || 0
  if (n >= 100) return
  const required = cost(n)
  const count = rounded((counts[key] || 0) + points)
  if (count >= required) {
    values[key] = n + 1
    counts[key] = n === 99 ? 0 : rounded(count - required)
  } else counts[key] = count
}

// A delayed effect (e.g. hiding) finishes the original exercise without
// a second attribute gain or consuming another warm-up use.
export function finishPractice(p, key, points) {
  advance(p.skills, p.practice ??= {}, key, exercises, points)
}

// The world can observe earned practice without persisting callbacks on a character.
export const practiceObservers = new WeakMap()
export function train(p, ...keys) {
  const stats = new Set()
  for (const entry of keys) {
    const k = typeof entry === 'string' ? entry : entry.key
    const n = rank(p, k)
    const points = entry.points ?? pointsFor(k, n)
    const factor = learningFactor(p, k)
    const earned = Math.min(points, exercises(n)) * factor
    finishPractice(p, k, earned)
    if (earned > 0) practiceObservers.get(p)?.(k,earned)
    if (entry.deferred) entry.deferred.factor = factor
    stats.add(catalog[k][1])
    if (agilitySkills.includes(k)) stats.add('agi')
  }
  for (const stat of stats) advance(p.stats, p.training, stat, statExercises)
}
export const herbChance = (level) => Math.min(100, 60 + Math.floor(level / 2))
export const strokeCost = { wood: 6, ore: 7 }
export const sprintCost = (p) =>
  (p.mount ? (6 - rank(p, 'ride') * 0.03) * (mounts[p.mount]?.sprint ?? 1) : 7) * (1 - runePower(p, 'travel'))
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
