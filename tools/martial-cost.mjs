import { craftingQuantity } from '../client/equipment.js'
import { strokes, yieldAmount, herbChance } from '../client/progression.js'
import { herbs } from '../client/arcana.js'
import { catalog } from '../client/martialEconomy.js'

const { price, recipes } = catalog(true)
export function materialCost(used, rank) {
  const materials = {}
  let gold = 0, replacement = 0
  for (const [id, count] of Object.entries(used)) {
    const recipe = recipes[id]
    const qty = recipe ? craftingQuantity({ skills: { [recipe.skill]: rank } }, recipe) : 1
    if (recipe?.level > rank) throw Error('Zu niedriger Handwerksrang für ' + id)
    if (price[id]) gold += count * price[id]
    else if (herbs[id]) replacement += count * price.herb
    else if (id === 'mana') replacement += count * (price.herb + price.dew) / qty
    else throw Error('Unbekannter Wert ' + id)
    for (const [k, n] of Object.entries(recipe?.cost || { [id]: 1 }))
      materials[k] = (materials[k] || 0) + count * n / qty
  }
  const bonus = 0.1 + 0.003 * rank
  let seconds = 0
  for (const [k, n] of Object.entries(materials)) {
    if (herbs[k]) seconds += n * 1.6 / (herbChance(rank) / 100 * (7 + Math.floor(rank / 40) + 2 * bonus))
    else if (k === 'dew') seconds += n / (4 + Math.floor(rank / 40) + 2 * bonus) * (3.5 - 0.02 * rank + 0.7495 + 0.85)
    else if (!['wood', 'ore', 'resin', 'shard', 'leather'].includes(k)) throw Error('Unbekannter Rohstoff ' + k)
  }
  // Joint products must not be gathered twice. Model fractional batches in
  // a series of identical runs, with no transfer of leftovers to other runs.
  for (const [primary, extra] of [['wood', 'resin'], ['ore', 'shard']]) {
    const chance = rank / 125
    const yieldMean = chance * yieldAmount(primary, rank, 0) + (1 - chance) * yieldAmount(primary, rank, 1)
    const nodes = Math.max((materials[primary] || 0) / yieldMean, (materials[extra] || 0) / (2 + Math.floor(rank / 50) + bonus))
    seconds += nodes * (0.8 * (strokes(rank) - 1) + 0.85)
  }
  return { gold, estimated: gold + replacement, seconds, leather: materials.leather || 0 }
}
