import { singleReach, groupReach } from './arcana.js'
import { language } from './i18n.js'
import { fieldPvp, pvpFrostMs } from './pvpMagic.js'
import { leagueLock } from './arenaRooms.js'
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

import {zone} from './spellBalance.js'
export function spellText(p, key, spell, now) {
  if(leagueLock(p,key)) return leagueLock(p,key)
  if(p.leagueFighter && key==='aegis') return spell.desc.replace(' und nahe Gildenmitglieder','')
  const single = 'Einzelheilung · Selbst oder Team bis ' + singleReach + ' m · freie Sicht'
  if (key === 'lifeflow')
    return (
      single + ' · ' +
      spell.duration +
      ' s lang bei dir +' +
      healingPower(p, key) +
      ' Leben/s. Auch bei vollem Leben einsetzbar. Bei anderen zählt deren maximales Leben. Erneutes Wirken startet die Dauer neu, ohne die Heilung zu stapeln.'
    )
  if (['heal', 'spring', 'chorus'].includes(key)) {
    const text = {
      heal: single,
      spring: 'Gruppenheilung (Team & Gilde) bis ' + groupReach + ' m · auch hinter Deckung · volle Ausdauer',
      chorus: 'Gruppenheilung (Team & Gilde) bis ' + groupReach + ' m · auch hinter Deckung',
    }[key]
    return (
      (p.leagueFighter ? text.replace('Team & Gilde','Team') : text) +
      ' · Bei dir bis zu ' +
      healingPower(p, key) +
      ' Leben. Bei anderen zählt deren maximales Leben.' +
      (key === 'heal'
        ? ' Nach einem PvP-Treffer gilt 8 s lang bei Selbstheilung ein Limit von ' +
          Math.min(healingPower(p, key), duelHealLimit(p)) +
          ' Leben und eine Pause von ' +
          Math.max(duelHealSeconds,spell.cooldown||0) +
          ' s.'
        : '')
    )
  }
  const field = zone(p,key)
  if(p.leagueFighter && key==='invisible') return (spell.duration??12)+' s vor Gegnern verborgen. Angriffe beenden die Tarnung. Flächen können dich treffen.'
  if (p.leagueFighter && (field || spell.power)) {
    const lang = language()
    const n = (value) => value.toLocaleString(lang)
    const [damage, hit, push, trap, drain, extra] = {
      de: ['Schaden vor Abwehr', 'Treffer', 'Rückstoß', 'scharf nach', 'Lebensentzug', 'weitere Ziele'],
      en: ['damage before defense', 'hit', 'knockback', 'arms after', 'life steal', 'additional targets'],
      fr: ['dégâts avant défense', 'touche', 'recul', 'armée après', 'vol de vie', 'cibles supplémentaires'],
      es: ['daño antes de defensa', 'impacto', 'empuje', 'se activa en', 'robo de vida', 'objetivos adicionales'],
    }[lang]
    const slow = pvpFrostMs[key] ? ' · −55 % / ' + n((field?.pvpSlow??spell.pvpSlow??pvpFrostMs[key]) / 1000) + ' s' : ''
    if (field) {
      const raw = fieldDamage(p, field, now, true)
      const first = fieldPvp(Math.round(raw*field.openingBonus), field, 0)
      const next = fieldPvp(raw, field, 1000)
      const total = field.trigger ? first : first === next ? field.duration + ' × ' + first
        : first + ' + ' + (field.duration - 1) + ' × ' + next
      const area = field.width ? n(2 * field.r) + ' × ' + n(2 * field.width) : 'r = ' + n(field.r)
      const effect = field.wind ? ' · ' + push : field.trigger ? ' · ' + trap + ' ' + n(0.55) + ' s · ' + n(field.trigger) + ' m' : slow
      return 'PvP · ' + total + ' ' + damage + ' · ' + field.duration + ' s · ' + area + ' m' + (field.grow?' · ↗ '+field.grow+' ms':'') + effect
    }
    const value = spellDamage(p, spell, now, equipped(p, 'magic')?.tier || 0, true)
    const area = spell.radius ? ' · ' + (key === 'chain' ? '≤3 ' : '≤8 ') + extra + ' · 75 % / ' + n(spell.radius) + ' m' : ''
    const life = key === 'drain' ? ' · ' + drain + ' 50 % (≤' + drainLimit(p) + ')' : ''
    return 'PvP · ≈' + value + ' ' + damage + ' · ' + hit + ' +' + duelRefund(spell) + ' Mana' + area + life + slow
  }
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
      : field && !field.trigger ? (field.width ? number(2*field.r)+' × '+number(2*field.width) : 'r = '+number(field.r))+' m · '+field.duration+' s · ↗ '+field.grow+' ms'+(field.slow?' · −55 % / '+field.slow+' ms':'')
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
