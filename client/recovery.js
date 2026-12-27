// All deadlines use the character's accumulated active game time, never wall time.
const minute = 60000
const protection = 5 * 60 * minute
const recovery = 20 * minute
const idleLimit = 40 * 60 * minute
const warmTime = 5 * minute
const warmUses = 5
const active = p => p.activeMs || 0

export const recoveryLeft = p => Math.max(0, (p.recoveryEnd || 0) - active(p))

// Keep the death-time bag separate from any income earned before revival.
// Neither elapsed real time nor client-supplied prices may change the offer.
export function recoveryOffer(p) {
  const grace = active(p) < protection
  const remaining = recoveryLeft(p)
  const gold = p.death?.bag?.gold || 0
  return {
    duration: grace ? 0 : recovery,
    fee: grace || remaining ? 0 : Math.min(150, Math.floor(Math.max(0, gold - 250) / 50)),
    remaining,
  }
}

export function warmup(p, key) {
  const n = p.skills[key] || 0
  if (n < 25 || n >= 100) return
  const now = active(p)
  if (now - (p.skillUses?.[key] || 0) >= idleLimit) return { left: warmUses, ms: warmTime, ready: true }
  const state = p.warmups?.[key]
  if (state && now < state.until) return { left: state.left, ms: state.until - now }
}

export function refreshSkill(p, key) {
  if (p.warmups) delete p.warmups[key]
  // Rank 24 can reach 25 with this exercise. Lower ranks need no timestamp.
  if ((p.skills[key] || 0) >= 24 && p.skills[key] < 100) {
    p.skillUses ??= {}
    p.skillUses[key] = active(p)
  } else if (p.skillUses) delete p.skillUses[key]
}

const factor = (p, warm) => warm ? 0.5 : recoveryLeft(p) ? 0.75 : 1
export const practicePreview = (p, key) => factor(p, warmup(p, key))

// Call exactly once per qualifying exercise. Bonuses and attributes skip this.
export function learningFactor(p, key) {
  const warm = warmup(p, key)
  refreshSkill(p, key)
  if (warm?.left > 1) {
    p.warmups ??= {}
    p.warmups[key] = { left: warm.left - 1, until: active(p) + warm.ms }
  }
  return factor(p, warm)
}
