import { growth, maxima, rank } from './progression.js'

// Recovery has a flat part plus a share of the capacity above the initial 100.
// Rates stay fractional. Only one-off effects are rounded to whole points.
export function regeneration(p, max = maxima(p)) {
  return {
    hp: 1.6 + (max.hp - 100) * 0.012,
    mp: 2.7 + rank(p, 'meditation') * 0.018 + (max.mp - 100) * 0.008,
    sp: 6 + rank(p, 'focus') / 18 + (max.sp - 100) * 0.02,
    floating: 3 + (max.sp - 100) * 0.01,
  }
}

export function potionPower(p, key, max) {
  switch (key) {
    case 'potion':
      return 45 + Math.floor(rank(p, 'alchemy') / 4) + Math.round(((max ?? maxima(p)).hp - 100) * 0.2)
    case 'mana':
      return 38 + Math.floor(rank(p, 'alchemy') / 2) + Math.round(((max ?? maxima(p)).mp - 100) * 0.3)
    case 'energy':
      return 45 + Math.floor(rank(p, 'alchemy') / 2) + Math.round(((max ?? maxima(p)).sp - 100) * 0.3)
    case 'renewal':
      return 2 + ((max ?? maxima(p)).hp - 100) * 0.01
    case 'ironhide':
      return 5 + Math.round(3 * growth(p.stats.str))
    case 'might':
      return 8 + Math.round(4 * growth(p.stats.str))
    case 'insight':
      return 12 + Math.round(6 * growth(p.stats.int))
    case 'swiftness':
      return 20 + Math.round(5 * growth(p.stats?.agi ?? 25))
  }
}
export const potionSeconds = (p) => 45 + rank(p, 'alchemy') * 0.45

// Life capacity always belongs to the patient. A group can contain targets
// of very different levels even when they receive the very same spell.
export function healingPower(caster, key, patient = caster) {
  const extra = maxima(patient).hp - 100
  const magic = rank(caster, 'magic')
  const bonus = Math.round(10 * growth(caster.stats.int))
  switch (key) {
    case 'heal':
      return 28 + Math.floor(magic / 5) + bonus + Math.round(extra * 0.12)
    case 'lifeflow':
      return 3 + Math.floor((magic + rank(caster, 'heal')) / 50) + Math.round(bonus / 10 + extra / 125)
    case 'spring':
      return (
        20 +
        Math.floor(magic / 5) +
        Math.floor(rank(caster, 'spirit') / 5) +
        bonus +
        Math.round(extra * 0.08)
      )
    case 'chorus':
      return 32 + Math.floor((rank(caster, 'heal') + magic) / 10) + bonus + Math.round(extra * 0.1)
  }
}
export const drainLimit = (p) => 17 + Math.round((maxima(p).hp - 100) * 0.068)
export const spellBonus = (p) => Math.floor((p.stats.int - 25) / 6 + 8 * growth(p.stats.int))
const magicPower = (p, now) => spellBonus(p) + (p.insight > now ? potionPower(p, 'insight') : 0)
export const spellDamage = (p, spell, now) =>
  spell.power +
  magicPower(p, now) +
  Math.floor(rank(p, 'magic') / 5) +
  Math.floor(rank(p, 'evaluate') / 10)

export function fieldDamage(p, field, now) {
  // Spread the extra damage over the field's lifetime. A trap fires once.
  const pulses = field.trigger ? 1 : field.duration
  const skill = rank(p, 'magic') + rank(p, 'evaluate') * 0.5
  return (
    field.damage + Math.floor(skill / (field.trigger ? 6 : 42)) + Math.round(magicPower(p, now) / pulses)
  )
}
