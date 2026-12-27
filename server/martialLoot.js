import { arts } from '../client/martial.js'

// Keep the actual manual IDs from the learning costs, including F12 on old saves.
const [tierI, tierII, master] = [[10, 12, 16, 17], [20, 21, 22, 23, 24], [25]].map(numbers =>
  ['N', 'F'].map(school => numbers.map(n => Object.keys(arts[school + n].learn)[0])),
)

// Equipment sources already exclude beginner spawns from the strong-species tables.
const books = {
  chest: [0.20, tierI],
  elite: [0.15, tierI],
  elite3: [0.15, tierI],
  elite4: [0.15, tierI],
  champion: [0.35, tierII],
  depthChest: [0.50, tierII],
  vault: [0.50, tierII],
  boss: [0.60, tierII],
  vaultGuard: [0.60, tierII],
  warden: [1, tierII],
}
const hides = {
  fox: [0.35, 1, 1],
  wolf: [0.55, 1, 2],
  boar: [0.65, 1, 2],
  stag: [0.80, 2, 3],
  bear: [1, 3, 5],
}

// One shared reward per kill before contribution-based distribution. The
// extra draws are separate from both equipment and magic-scroll rolls.
export function martialLoot(g, bag, source, m) {
  if (!g.martial || m?.pet || m?.owner || m?.holding || m?.tamed) return
  const roll = g.martialRoll ?? Math.random
  const hide = hides[m?.type]
  if (hide && roll() < hide[0]) {
    const [, min, max] = hide
    bag.leather = (bag.leather || 0) + min + Math.floor(roll() * (max - min + 1))
  }

  if (m?.type === 'bear' && roll() < 0.12) bag.root = (bag.root || 0) + 1

  // The vault shares its gear table with other dungeon bosses. Only the
  // actual Kronenwächter can drop a master manual.
  if (source === 'vaultGuard' && m?.type === 'warden') source = 'warden'
  if (!books[source]) return
  const [chance, tier] = books[source]
  if (roll() >= chance) return
  const schools = source === 'warden' && roll() < 0.25 ? master : tier
  const pool = schools[roll() < 0.5 ? 0 : 1]
  const id = pool[Math.floor(roll() * pool.length)]
  bag[id] = (bag[id] || 0) + 1
}
