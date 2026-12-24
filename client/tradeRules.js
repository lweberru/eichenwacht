import { names } from './world.js'
import { gear } from './gear.js'

// Quest/crown/world-boss relic items and unknown keys stay soulbound.
export function isTradeable(item, items = names) {
  if (item === 'gold') return true
  if (typeof item !== 'string' || !Object.hasOwn(items, item)) return false
  const g = gear[item]
  if (g && (g.boss || g.tier >= 5)) return false
  return true
}

export function tradeableItems(bag) {
  if (!bag || typeof bag !== 'object') return []
  return Object.entries(bag)
    .filter(([k, n]) => k !== 'gold' && n > 0 && isTradeable(k))
    .sort(([a], [b]) => (names[a] || a).localeCompare(names[b] || b, 'de'))
}
