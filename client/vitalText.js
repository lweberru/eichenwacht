import { duelHealSeconds } from './combat.js'
import { equipped } from './equipment.js'
import { speedBonus, maxima } from './progression.js'
import { zonesOfMagic } from './elements.js'
import {
  drainLimit,
  duelRefund,
  duelHealLimit,
  fieldDamage,
  healingPower,
  potionPower,
  potionSeconds,
  regeneration,
  spellDamage,
} from './vitals.js'

const number = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format
export function potionText(p, key) {
  const amount = number(potionPower(p, key))
  if (key === 'potion') return 'Heilt bis zu ' + amount + ' Leben · 10 s Abklingzeit'
  if (key === 'mana' || key === 'energy')
    return 'Stellt bis zu ' + amount + (key === 'mana' ? ' Mana' : ' Ausdauer') + ' wieder her'
  const unit = {
    renewal: ' Leben/s auch im Kampf',
    ironhide: ' Schutz',
    might: ' Waffenschaden',
    insight: ' Zauberschaden, bei Feldern verteilt',
    swiftness: ' % Tempo an Land',
  }[key]
  return '+' + amount + unit + ' · ' + number(potionSeconds(p)) + ' s'
}

export function spellText(p, key, spell, now) {
  if (key === 'lifeflow')
    return (
      'Einzelheilung · Selbst oder Team bis 10 m · ' +
      spell.duration +
      ' s lang bei dir +' +
      healingPower(p, key) +
      ' Leben/s. Auch bei vollem Leben einsetzbar. Bei anderen zählt deren maximales Leben. Erneutes Wirken startet die Dauer neu, ohne die Heilung zu stapeln.'
    )
  if (['heal', 'spring', 'chorus'].includes(key)) {
    const text = {
      heal: 'Einzelheilung · Selbst oder Team bis 10 m',
      spring: 'Gruppenheilung (Team & Gilde) bis 7 m · volle Ausdauer',
      chorus: 'Gruppenheilung (Team & Gilde) in Sichtweite bis 18 m',
    }[key]
    return (
      text +
      ' · Bei dir bis zu ' +
      healingPower(p, key) +
      ' Leben. Bei anderen zählt deren maximales Leben.' +
      (key === 'heal'
        ? ' Nach einem PvP-Treffer gilt 8 s lang bei Selbstheilung ein Limit von ' +
          Math.min(healingPower(p, key), duelHealLimit(p)) +
          ' Leben und eine Pause von ' +
          duelHealSeconds +
          ' s.'
        : '')
    )
  }
  const field = zonesOfMagic[key]
  if (!spell.power && !field) return spell.desc
  const tier = equipped(p, 'magic')?.tier || 0
  const amount = field ? fieldDamage(p, field, now) : spellDamage(p, spell, now, tier)
  const duel = field
    ? ''
    : ' PvP · bis zu ' +
      spellDamage(p, spell, now, tier, true) +
      ' vor Abwehr, bei Treffer +' +
      duelRefund(spell) +
      ' Mana.'
  const suffix = field && !field.trigger ? ' Schaden/s' : ' Schaden'
  const description =
    key === 'drain'
      ? 'Entzieht die Hälfte des Schadens, bis zu ' + drainLimit(p) + ' Leben.'
      : 'Grundwirkung · ' + spell.desc
  return 'Gegen Monster · ' + amount + suffix + '.' + duel + ' ' + description
}

export function attributeText(p) {
  const max = maxima(p),
    regen = regeneration(p, max)
  return {
    str: max.hp + ' Leben',
    dex: max.sp + ' Ausdauer',
    int: max.mp + ' Mana',
    agi: '+' + number(100 * speedBonus(p.stats.agi)) + ' % an Land',
    rates:
      'Erholung pro Sekunde · ' +
      number(regen.hp) +
      ' Leben ab 8 s ohne Treffer, ' +
      number(regen.sp) +
      ' Ausdauer an Land in Ruhe, ' +
      number(regen.mp) +
      ' Mana.',
  }
}
