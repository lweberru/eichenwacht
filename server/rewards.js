import { rollScroll } from './magic.js'
import { gear, slots } from '../client/equipment.js'

// Each row is a cumulative table, from legendary to uncommon. Only a boss can roll tier 4.
export const chances = {
  warden: [0.05, 0.3, 0.75, 1],
  elite: [0, 0.06, 0.24, 0.55],
  dungeon: [0, 0.01, 0.09, 0.28],
  chest: [0, 0, 0.06, 0.24],
  wild: [0, 0, 0.02, 0.12],
}
export function treasure(bag, source, random = Math.random) {
  const roll = random()
  const index = chances[source].findIndex((x) => roll < x)
  if (index < 0) return
  const pool = Object.values(slots)
  const id = pool[Math.floor(random() * pool.length)][4 - index]
  bag[id] = (bag[id] || 0) + 1
  return gear[id]
}
export function spoils(bag, m, underground, random = Math.random) {
  if (m.level === 1) return treasure(bag, 'wild', random)
  if (m.type === 'warden') bag.core = 1
  const elite = ['dragon', 'golem', 'drake', 'wyrm', 'orcChief'].includes(m.type)
  if (elite || m.type === 'warden') rollScroll(bag, elite ? 'elite' : 'crown', random)
  if (elite && random() < 0.2) bag.core = 1
  return treasure(
    bag,
    m.type === 'warden' ? 'warden' : elite ? 'elite' : underground ? 'dungeon' : 'wild',
    random,
  )
}
