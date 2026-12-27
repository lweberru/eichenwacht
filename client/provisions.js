import { craftingQuantity } from './equipment.js'
import { rank } from './progression.js'
import { availableSupply } from './martial.js'
import { catalog } from './martialEconomy.js'

export const batchMs = 600
export const supplyLimits = { target: 5000, batches: 1200 }
export const stockItems = {
  magic: ['emberSalt','stormSalt','frostSalt','lifeEssence','mana','potion'],
  melee: ['weaponOil','leatherWrap','powerBalm','bloodEssence','battlePowder','runeSteel','potion'],
  ranged: ['arrow','fireTip','poisonTip','masterTip','shadowDust','huntingCord','potion'],
}
// Small first orders before any consumption history exists.
const initial = {
  magic: [35, 24, 18, 14, 6, 6],
  melee: [30, 8, 8, 8, 6, 4, 6],
  ranged: [60, 12, 8, 4, 4, 8, 6],
}
export function supplyTargets(group, minutes, history) {
  return Object.fromEntries(stockItems[group].map((id, i) => {
    const standard = initial[group][i]
    // Blend in a prior during the first minute, so a single large cast
    // doesn't turn into an order for hundreds of doses.
    const ms = history?.ms || 0
    const weight = Math.min(1, ms / 60000)
    const ten = standard * (1 - weight) + (history?.used[id] || 0) * 600000 / Math.max(60000, ms)
    return [id, Math.min(supplyLimits.target, Math.ceil(ten * minutes / 10))]
  }))
}

export function ingredientCost(recipe, alternative) {
  if (!recipe.cost.nettle || !['lily', 'sunleaf'].includes(alternative)) return recipe.cost
  const { nettle, ...rest } = recipe.cost
  return { ...rest, [alternative]: (rest[alternative] || 0) + nettle }
}

// Allocate the same ingredients only once, in visible recipe order.
// Targets mean desired stock, including bound supplies, not additional units.
export function supplyPlan(p, group, targets, alternative) {
  const { recipes } = catalog(true)
  const stock = { ...p.bag }, rows = [], missing = {}
  let total = 0
  for (const id of stockItems[group]) {
    const recipe = recipes[id], qty = craftingQuantity(p, recipe)
    const have = availableSupply(p, id), goal = targets[id] ?? 0
    const required = Math.max(0, Math.ceil((goal - have) / qty))
    const cost = ingredientCost(recipe, alternative)
    const locked = rank(p, recipe.skill) < (recipe.level || 0)
    let batches = locked ? 0 : required
    for (const [k, n] of Object.entries(cost))
      batches = Math.min(batches, Math.floor((stock[k] || 0) / n))
    for (const [k, n] of Object.entries(cost)) {
      stock[k] = (stock[k] || 0) - batches * n
      if (!locked && required) missing[k] = (missing[k] || 0) + required * n
    }
    total += batches
    rows.push({ id, have, goal, qty, cost, required, batches, locked, skill: recipe.skill, level: recipe.level })
  }
  for (const k in missing) {
    missing[k] -= p.bag[k] || 0
    if (missing[k] <= 0) delete missing[k]
  }
  return { rows, missing, total }
}
