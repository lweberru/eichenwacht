import { registerSockets } from './gear.js'
import { runeNames } from './runeLore.js'
import { names, price, recipes, sellPrice } from './world.js'
import { arts, martialItems } from './martial.js'

// Keep the normal catalog intact. A process can host a trial and an
// ordinary game concurrently, and both must validate their own item keys.
const regular = { names, price, recipes, sellPrice }
const trial = {
  names: { ...names, ...martialItems, ...runeNames },
  price: { ...price, leather: 6 },
  recipes: { ...recipes },
  sellPrice: (p, key) => sellPrice(p, key, resale),
}
registerSockets(trial.names)
const resale = { ...trial.price }
function supply(key, skill, level, qty, gold, first, second, units = 1) {
  trial.recipes[key] = { skill, level, qty, cost: { [first]: 1, [second]: units }, martial: true }
  trial.price[key] = gold
  // At trade 100 a merchant pays up to 40%. Even a master crafter
  // buying both inputs must not earn gold by selling back the full batch.
  const inputs = trial.price[first] + units * trial.price[second]
  resale[key] = Number.isFinite(inputs) ? Math.min(gold, Math.floor(inputs / ((qty + 3) * 0.4))) : gold
}

supply('weaponOil', 'alchemy', 0, 4, 5, 'resin', 'ore')
supply('leatherWrap', 'tailoring', 0, 4, 5, 'leather', 'herb')
supply('bloodEssence', 'alchemy', 20, 2, 8, 'root', 'herb')
supply('powerBalm', 'alchemy', 0, 4, 6, 'nettle', 'herb')
supply('battlePowder', 'alchemy', 15, 3, 6, 'nettle', 'ore')
supply('runeSteel', 'smith', 40, 2, 12, 'shard', 'ore')
supply('fireTip', 'fletcher', 0, 4, 6, 'resin', 'ore', 2)
supply('poisonTip', 'alchemy', 10, 3, 7, 'root', 'nettle')
supply('shadowDust', 'alchemy', 25, 2, 14, 'lotus', 'rose')
supply('huntingCord', 'tailoring', 0, 4, 5, 'leather', 'nettle')
supply('masterTip', 'fletcher', 20, 2, 10, 'shard', 'ore')

export function catalog(martial) {
  return martial ? trial : regular
}

export const manuals = Object.create(null)
for (const [id, art] of Object.entries(arts))
  for (const key of Object.keys(art.learn))
    if (key !== 'gold') manuals[key] = id
