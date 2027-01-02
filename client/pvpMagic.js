// Shared by the server, arena descriptions and the generated reference.
// Scale the raw attack before rounding and per-target caps, never healing or PvE.
export const pvpAttack = 1.04
export const pvpShot = 1.06
export const pvpSpellFactor = spell => spell.burstPvp ? 1.08 : pvpAttack
export const frostLance = Object.freeze({ points: 25, playerMs: 1000, monsterMs: 1600 })
export const pvpFrostMs = Object.freeze({ ice: 1900, blizzard: 2400, freeze: 1600, frostfield: 950, hail: 700 })
export const offensiveBonus = (t) => 1 + 0.065 * t.factor
export const pvpTick = (raw) => Math.min(34, Math.round(raw * 0.72))

// Move damage into the opening pulse, once per cast, never per entry.
export function fieldPvp(raw, def, elapsed) {
  const pulse = Math.floor(elapsed / 1000)
  const base = pvpTick(raw)
  if (def.slow) return Math.max(1, Math.round(base * 0.75))
  if (!def.heat || def.trigger) return base
  const front = Math.min(34 - base, def.duration - 1)
  return pulse === 0 ? base + front : pulse <= front ? base - 1 : base
}
