import { byBoss, ritual } from '../client/mythic.js'

// Personal counters are not tradeable items. Partial credit can win a
// fragment, but can't advance the guaranteed full-contribution reward.
export function fragmentDrop(p, type, weight, random = Math.random) {
  if (!byBoss.has(type) || !(weight > 0)) return false
  const misses = (p.fragmentMisses ??= {})
  const full = weight >= 1
  if (!(full && misses[type] >= 8) && random() >= 0.25 * Math.min(weight, 1)) {
    if (full) misses[type] = (misses[type] || 0) + 1
    return false
  }
  misses[type] = 0
  addFragment(p, type)
  return true
}
function addFragment(p, type) {
  const owned = (p.fragments ??= {})
  owned[type] = (owned[type] || 0) + 1
}
export function buyFragment(p, type, balance) {
  if (
    !byBoss.has(type) ||
    !Number.isSafeInteger(balance) ||
    balance !== p.bossMarks ||
    balance < ritual.marks
  )
    return false
  p.bossMarks -= ritual.marks
  addFragment(p, type)
  return true
}
