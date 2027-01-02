import { phrase, spellPurpose } from './spellPurpose.js'
import { mastery, actionPower } from './masteries.js'
import { language, t } from './i18n.js'
import { fieldPvp, pvpFrostMs } from './pvpMagic.js'
import { leagueLock } from './arenaRooms.js'
import { duelHealSeconds, duelSelfStream } from './combat.js'
import { equipped } from './equipment.js'
import { speedBonus, maxima, rank } from './progression.js'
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
  return [spellPurpose(p, key, spell), spellValues(p, key, spell, now)].filter(Boolean).join('\n')
}

export function spellValues(p, key, spell, now, duel = p.leagueFighter) {
  const lock = leagueLock(p, key)
  if (lock) return t(lock)
  const n = value => value.toLocaleString(language(), { maximumFractionDigits: 2 })
  if (key === 'ward')
    return phrase('Abwehr', 'Defense', 'Défense', 'Defensa') + ' +8 · ' + n(((spell.duration ?? 20) + rank(p, 'spirit') * 0.18) * actionPower(p, key)) + ' s'
  if (['lifeflow', 'heal', 'spring', 'chorus'].includes(key)) {
    const self = duel ? (spell.selfHeal ?? 100) / 100 : 1
    const stream = key === 'lifeflow' ? (mastery(p,'light') >= 25 ? 1.04 : 1) * (duel ? duelSelfStream : 1) : 1
    const power = healingPower(p, key) * self * stream
    const hp = phrase('Leben', 'HP', 'PV', 'PS')
    const unit = key === 'lifeflow' ? '/s' : key === 'spring' ? phrase(' je Welle', ' per wave', ' par vague', ' por onda') : ''
    const values = [phrase('Bei dir bis zu ', 'On you, up to ', 'Sur toi, jusqu’à ', 'En ti, hasta ') + n(power) + ' ' + hp + unit]
    if (key === 'spring') values.push((spell.duration + 1) + ' × ' + n(power) + ' = ' + n(power * (spell.duration + 1)) + ' ' + hp)
    values.push(phrase('Abhängig vom maximalen Leben des Ziels.', 'Scales with target max HP.', 'Dépend des PV max de la cible.', 'Depende de la salud máxima del objetivo.'))
    if (key === 'heal') values.push(phrase('Selbstheilung 8 s nach PvP-Treffer', 'Self-heal for 8 s after PvP hit', 'Soin personnel pendant 8 s après un coup JcJ', 'Autocura durante 8 s tras un golpe JcJ') +
      ' ≤ ' + n(Math.min(power, duelHealLimit(p))) + ' ' + hp + ' · ' + Math.max(duelHealSeconds, spell.cooldown || 0) + ' s ' + phrase('Pause', 'cooldown', 'de recharge', 'de recarga'))
    return values.join(' · ')
  }
  const field = zone(p,key)
  const extraSlow = key === 'ice' && mastery(p, 'frost') >= 10 ? 100 : 0
  if (p.leagueFighter && (field || spell.power)) {
    const lang = language()
    const [damage, hit, push, trap, drain, extra] = {
      de: ['Schaden vor Abwehr', 'Treffer', 'Rückstoß', 'scharf nach', 'Lebensentzug', 'weitere Ziele'],
      en: ['damage before defense', 'hit', 'knockback', 'arms after', 'life steal', 'additional targets'],
      fr: ['dégâts avant défense', 'touche', 'recul', 'armée après', 'vol de vie', 'cibles supplémentaires'],
      es: ['daño antes de defensa', 'impacto', 'empuje', 'se activa en', 'robo de vida', 'objetivos adicionales'],
    }[lang]
    const slow = pvpFrostMs[key] ? ' · −55 % / ' + n((field?.pvpSlow??spell.pvpSlow??pvpFrostMs[key]) / 1000 + extraSlow / 1000) + ' s' : ''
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
  if (!spell.power && !field) return ''
  const tier = equipped(p, 'magic')?.tier || 0
  const amount = field ? fieldDamage(p, field, now) : spellDamage(p, spell, now, tier)
  const damage = phrase('Schaden', 'damage', 'dégâts', 'daño')
  const values = ['PvE · ' + n(amount) + ' ' + damage + (field && !field.trigger ? '/s' : '')]
  if (field) {
    values.push((field.width ? n(2*field.r)+' × '+n(2*field.width) : 'r = '+n(field.r))+' m', field.duration+' s')
    if (field.trigger) values.push(phrase('Scharf nach ', 'Arms after ', 'Armée après ', 'Se activa en ')+n(0.55)+' s · '+n(field.trigger)+' m')
    if (field.grow) values.push('↗ '+field.grow+' ms')
    if (field.slow) values.push('−55 % / '+n(field.slow/1000)+' s')
  } else {
    if (spell.radius) values.push('75 % / ' + n(spell.radius) + ' m')
    if (key === 'drain') values.push('≤ +' + drainLimit(p) + ' ' + phrase('Leben','HP','PV','PS'))
    if (key === 'ice' || key === 'blizzard') values.push('−55 % / ' + n(key === 'ice' ? 4.5 + extraSlow / 1000 : 6) + ' s')
    values.push('PvP ≤ ' + spellDamage(p, spell, now, tier, true) + ' ' +
      phrase('vor Abwehr, bei Treffer', 'before defense, on hit', 'avant défense, si touché', 'antes de defensa, al impactar') + ' +' + duelRefund(spell) + ' Mana')
  }
  return values.join(' · ')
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
