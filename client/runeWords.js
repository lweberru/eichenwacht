import { activeStone } from './gear.js'
import { wordMatches } from './runeLore.js'

// Resolve only the five worn slots. Reuse the result until a stone or the
// preferred word changes. The cache is never a persisted source of bonuses.
const cache = new WeakMap()
export function runeWords(p) {
  const choice = p.runeTrial ? p.trialWord : p.preferredWord
  const old = cache.get(p)
  let changed = !old || choice !== old.choice
  const ids = old?.ids || Array(5)
  for (let i = 0; i < 5; i++) {
    const id = activeStone(p, i)?.id
    if (ids[i] !== id) changed = true
    ids[i] = id
  }
  if (!changed) return old
  const matches = wordMatches(ids)
  const ready = matches.filter((w) => w.tier >= 2).sort((a, b) => b.tier - a.tier)
  const active = ready.find((w) => w.id === choice) || ready[0]
  const state = { ids, matches, ready, active, choice, power: active?.values[active.tier - 2] }
  cache.set(p, state)
  return state
}
