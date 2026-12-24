import { gear } from './gear.js'
import { manuals } from './martialEconomy.js'

// East side of the path from the Crown Fountain to Castle Abendrot.
// Like the instructors, Taron does not consume any persistent world IDs.
export const markTrader = {
  id: 'taron', type: 'npc', name: 'Taron', job: 'Markenhändler', city: 'Goldhain',
  x: -137.6, z: 206, a: -0.85, color: 3, markTrader: true,
}
export const tradeRange = 2.45
const tier = n => Object.keys(gear).filter(id => gear[id].tier === n)
export const markShelves = [
  { title: 'Episch', cost: 10, items: tier(3) },
  { title: 'Lehrbuch II', cost: 15, items: Object.keys(manuals).filter(id => /^[NF]2[0-4]$/.test(manuals[id])) },
  { title: 'Legendär', cost: 40, items: tier(4) },
  { title: 'Mythisch', cost: 100, items: tier(5) },
]
export const markPrices = new Map(markShelves.flatMap(({ cost, items }) => items.map(id => [id, cost])))
