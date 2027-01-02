import { pvpSpellFactor } from './pvpMagic.js'
import { actionPower } from './masteries.js'
import { runePower, bonuses, worn, relicOf } from './gear.js'
import { growth, maxima, manaScale, rank } from './progression.js'

// Shared by the skill menu, server and AI. The action lock is independent.
export const meditation = { key: 'skill.meditation', cooldown: 40 }
export const musicRecovery = 15
export function meditationGain(p, max = maxima(p)) {
  return Math.round(max.mp * (0.30 + rank(p, 'meditation') * 0.001))
}

// Recovery has a flat part plus a share of capacity above the starting pool.
// Rates stay fractional. Only one-off effects are rounded to whole points.
export function regeneration(p, max = maxima(p)) {
  const ring = relicOf(p)
  const rates = {
    hp: 1.6 + (ring === 'bear' ? 0.25 : 0) + (max.hp - 100) * 0.012,
    mp:
      (5.85 + rank(p, 'meditation') * 0.018 + (max.mp - 100 * manaScale) * 0.008) *
        (1 + (worn(p, 'cloak')?.value || 0) / 100) +
      (ring === 'wyrm' ? 0.25 : 0),
    sp: 6 + (ring === 'golem' ? 0.4 : 0) + rank(p, 'focus') / 18 + (max.sp - 100) * 0.02,
    floating: 3 + (max.sp - 100) * 0.01,
  }
  const rate = runePower(p, 'renewal')
  if (rate) for (const key in rates) rates[key] *= 1 + rate
  return rates
}

export function potionPower(p, key, max) {
  switch (key) {
    case 'potion':
      return (
        (relicOf(p) === 'orcChief' ? 5 : 0) +
        45 +
        Math.floor(rank(p, 'alchemy') / 4) +
        Math.round(((max ?? maxima(p)).hp - 100) * 0.2)
      )
    case 'mana':
      return (
        (relicOf(p) === 'dragon' ? 4 : 0) +
        38 +
        Math.floor(rank(p, 'alchemy') / 2) +
        Math.round(((max ?? maxima(p)).mp / manaScale - 100) * 0.3)
      )
    case 'energy':
      return (
        (relicOf(p) === 'troll' ? 6 : 0) +
        45 +
        Math.floor(rank(p, 'alchemy') / 2) +
        Math.round(((max ?? maxima(p)).sp - 100) * 0.3)
      )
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
  const base = baseHealing(caster, key, patient) * actionPower(caster, key)
  const power = runePower(caster, 'healing')
  return power ? Math.round(base * (1 + power) * 100) / 100 : base
}
function baseHealing(caster, key, patient) {
  const extra = maxima(patient).hp - 100
  const magic = rank(caster, 'magic')
  const bonus = Math.round(10 * growth(caster.stats.int))
  switch (key) {
    case 'heal':
      return (
        (relicOf(caster) === 'treant' ? 3 : 0) +
        28 +
        Math.floor(magic / 5) +
        bonus +
        Math.round(extra * 0.12)
      )
    case 'lifeflow':
      return 3 + Math.floor((magic + rank(caster, 'heal')) / 50) + Math.round(bonus / 10 + extra / 125)
    case 'spring':
      // One wave on release, then once a second. Spirit improves every wave.
      return 2 * baseHealing(caster, 'lifeflow', patient) + 1 + Math.floor(rank(caster, 'spirit') / 50)
    case 'chorus':
      return (
        (relicOf(caster) === 'drake' ? 2 : 0) +
        32 +
        Math.floor((rank(caster, 'heal') + magic) / 10) +
        bonus +
        Math.round(extra * 0.1)
      )
  }
}
export const drainLimit = (p) => 17 + Math.round((maxima(p).hp - 100) * 0.068)
export const spellBonus = (p) => Math.floor((p.stats.int - 25) / 6 + 8 * growth(p.stats.int))
const magicPower = (p, now) => spellBonus(p) + (p.insight > now ? potionPower(p, 'insight') : 0)
// A landed direct spell returns half its mana premium over a basic staff hit.
// Charge the full cast first so misses and lost targets never grant a refund.
export const duelRefund = (spell) => Math.max(0, Math.round((spell.mana - 5) / 2))
export const duelHealLimit = (p) => Math.round((21 + 0.12 * maxima(p).hp) * actionPower(p, 'heal'))

export function spellDamage(p, spell, now, tier = 0, duel = false) {
  const magic = rank(p, 'magic')
  const knowledge = rank(p, 'evaluate')
  const bonus = magicPower(p, now) + Math.floor(magic / 5) + Math.floor(knowledge / 10)
  const multiplier = (1 + bonuses(p).spell / (duel ? 200 : 100)) * (spell.schoolPower ?? 1)
  if (duel) {
    // At full aptitude the unbuffed bonus reaches 50 and a legendary staff adds 12.
    const [low, high] = spell.duel
    return Math.round((low + (high - low) * Math.min(1, (bonus + 3 * tier) / 62) ** 1.5) * multiplier * pvpSpellFactor(spell))
  }
  return Math.round(
    (spell.power * 1.18 +
      bonus * 1.15 +
      Math.round((0.68 * magic + 0.14 * knowledge + 11 * tier) * spell.scaling)) *
      multiplier,
  )
}

export function fieldDamage(p, field, now, duel = false) {
  return Math.round(baseFieldDamage(p, field, now, duel) * (field.schoolPower ?? 1) * (duel ? pvpSpellFactor(field) : 1))
}

function baseFieldDamage(p, field, now, duel) {
  // Spread the extra damage over the field's lifetime. A trap fires once.
  const pulses = field.trigger ? 1 : field.duration
  const skill = rank(p, 'magic') + rank(p, 'evaluate') * 0.5
  if (duel) {
    return (
      field.damage + Math.floor(skill / (field.trigger ? 6 : 42)) + Math.round(magicPower(p, now) / pulses)
    )
  }
  const tier = worn(p, 'magic')?.tier || 0
  return (
    field.damage +
    Math.floor(skill / (field.trigger ? 4.5 : 22)) +
    Math.round((magicPower(p, now) * 1.35 + tier * 6) / pulses)
  )
}
