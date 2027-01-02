import { newMagic, mastery } from './masteries.js'
import { pvpFrostMs, offensiveBonus } from './pvpMagic.js'
import { language as uiLanguage } from './i18n.js'
import { growth, weapons } from './progression.js'
import { healingPower, meditation } from './vitals.js'
import { equipped, runePower } from './equipment.js'
// Milliseconds before release. Quick spells (including Ward and Ice Lance)
// are instant. Recovery and the per-spell cooldown are separate clocks.
export const spellWindup = Object.freeze({
  ray:350, bloodreap:650,
  heal: 1500, spring: 1850, chorus: 1750,
  drain: 450, chain: 500, blizzard: 650, hail: 550, meteors: 750, meteor: 950,
})

// Stuns and silence stop any preparation. A disruption only breaks focus
// before payment, without disabling the next ability or an ongoing volley.
const focusActions = new Set(['heal', 'spring', 'chorus', 'N04', 'N12', 'N24', 'F10', 'F12', 'F18'])
export const needsFocus = id => focusActions.has(id)
export const disruptsFocus = id => id === 'N03' || id === 'N07' || id === 'F01' || id === 'F13' || id === 'bolt'
export const stopsAnyCast = id => id === 'N10' || id === 'N22' || id === 'F14'

// The end of a multi-hit action includes its follow-up blows. Only the
// preparation deadline belongs to the cast bar.
export const castEnd = a => a.spell ? a.until : a.release
export const preparing = (a, now) => !a.active && castEnd(a) > now && castEnd(a) > a.at

// Use a stable reference patient (the caster), so moving allies and missing
// health cannot change the cost in time once the cast has started.
export function castTime(p, key, times = spellWindup) {
  if (key !== 'spring' && key !== 'chorus') return Math.max(0,(times[key] ?? spellWindup[key] ?? 0) -
    (key==='heal' && mastery(p,'light')>=75 ? 80 : key==='meteor' && mastery(p,'flame')>=75 ? 100 : 0))
  const strength = healingPower(p, key) * (key === 'spring' ? 4 : 1)
  return times[key] + 50 * Math.min(15, Math.max(0, Math.round((strength - 20) / 5)))
}

// Special skills in the same slot share a timer even after swapping a weapon.
export const recoverySeconds = {
  ...Object.fromEntries(Object.entries(newMagic).map(([k,row])=>[k,row[6]])),
  firewall: 16,
  frostfield: 18,
  vortex: 14,
  trap: 13,
  hail: 21,
  meteors: 28,
  fire: 1.6,
  heal: 4,
  lifeflow: 3,
  light: 20,
  portal: 90,
  ice: 6,
  ward: 35,
  invisible: 75,
  disguise: 180,
  bolt: 4.5,
  spring: 120,
  recall: 60,
  burst: 7,
  drain: 10,
  chain: 12,
  blizzard: 16,
  meteor: 22,
  chorus: 18,
  aegis: 32,
}
// Isolated practice and league fights only. Allies keep the full stream.
export const duelSelfStream = 0.75
// Only self-casting the direct heal after a player hit extends its cooldown.
export const duelHealSeconds = 9
// A single early spell may wait for the shared action lock, never bypass it.
export const castBufferMs = 250
export const travelCooldownSeconds = 1500
export const taunt = {
  key: 'skill.tactics', radius: 8, limit: 6, cost: 15, cooldown: 24,
  seconds: 6, eliteSeconds: 4, immunity: 12,
}
export function cooldownDial(button, p, key, now, seconds, left = remaining(p, key, now)) {
  const duration = seconds || (key === taunt.key && taunt.cooldown) || (key === meditation.key && meditation.cooldown) || (key === 'heal' && p.healDelay) || recoverySeconds[key] || 10
  button.classList.toggle('on-cooldown', left > 0)
  if (left > 0) button.style?.setProperty('--ready', Math.max(0, 1 - left / duration) + 'turn')
}
const move = (name, effect, factor, sp, seconds, ms, range = 0, area) => ({
  name,
  effect,
  factor,
  sp,
  seconds,
  ms,
  range,
  area,
})
// Areas are evaluated from the wielder, except for bursts centred on the first hit.
const circle = (limit, radius) => ({ shape: 'circle', limit, radius })
const cone = (degrees, limit) => ({ shape: 'cone', degrees, limit })
const line = (width, limit) => ({ shape: 'line', width, limit })
const burst = (radius, limit) => ({ shape: 'burst', radius, limit })
export const techniques = {
  blade: [
    move('Wuchthieb', 'lunge', 2.85, 10, 5, 1140, 1.8),
    move('Klingenwall', 'guard', 2.1, 14, 12, 1080, 0.8, cone(120, 3)),
    move('Wirbel', 'sweep', 2.95, 18, 10, 1460, 1.5, circle(7)),
  ],
  axe: [
    move('Spalter', 'cleave', 2.2, 12, 6, 1360, 1, cone(115, 5)),
    move('Bluternte', 'leech', 2.4, 14, 12, 1370),
    move('Richtbeil', 'execute', 2.8, 18, 11, 1660),
  ],
  mace: [
    move('Brecher', 'break', 2.6, 13, 7, 1430),
    move('Knieschlag', 'snare', 2.3, 12, 8, 1210, 1),
    move('Erdbeben', 'quake', 2.05, 19, 14, 1600, 2.7, circle(8)),
  ],
  fencing: [
    move('Ausfall', 'reach', 2.95, 9, 4, 1030, 2.2, line(0.85, 3)),
    move('Riposte', 'riposte', 2.9, 12, 10, 1050),
    move('Herzstich', 'execute', 3.65, 16, 10, 1290, 0.5),
  ],
  archery: [
    move('Adlerauge', 'snipe', 3.95, 13, 8, 1650, 11),
    move('Fesselpfeil', 'snare', 2.15, 11, 7, 1140, 2),
    move('Salve', 'volley', 2.05, 16, 10, 1320, 1, cone(72, 5)),
  ],
  crossbow: [
    move('Durchschuss', 'pierce', 2.2, 11, 6, 1320, 4, line(1, 4)),
    move('Widerhaken', 'break', 2.45, 14, 10, 1420, 2),
    move('Splitterhagel', 'shatter', 2.25, 17, 13, 1520, 1, burst(4.5, 6)),
  ],
  magic: [
    { ...move('Sternlanze', 'beam', 3.55, 16, 6, 1320, 6), lockFactor: 3.55 },
    {
      ...move('Eisblüte', 'freeze', 2.2, 14, 10, 1440, 1, burst(4.8, 6)),
      lockFactor: 2.35,
      splash: 0.5,
    },
    {
      ...move('Supernova', 'nova', 2.85, 20, 14, 1650, 0, circle(8, 6.5)),
      lockFactor: 2.7,
      splash: 0.75,
    },
  ],
  wrestle: [
    move('Haken', 'heavy', 3, 8, 4, 1020),
    move('Griff', 'snare', 2.45, 10, 8, 1040),
    move('Donnerfaust', 'wave', 3, 15, 10, 1240, 1.7, cone(135, 4)),
  ],
}
export const effectText = {
  heavy: 'Wuchtiger Einzeltreffer',
  lunge: 'Ausfallschritt bis 4,6 m auf das Ziel zu mit wuchtigem Einzeltreffer',
  guard: '4 s lang 30 % Schutz gegen Monster, 18 % im PvP, löst Verlangsamung & halbiert neue Bremsen',
  sweep: 'Rundumschlag',
  cleave: 'Breiter Hieb',
  leech: 'Heilt um 20 % des Schadens, maximal 18 LP',
  execute: 'Unter 35 % Leben bis zu 50 % mehr Schaden, im PvP bis zu 25 %',
  break: 'Monster erleidet 6 s lang +6 Schaden je Treffer',
  snare: 'Bremst 4 s, im PvP 1,3 s',
  quake: 'Bodenwelle bremst 3 s',
  reach: 'Stich durch die Reihe',
  riposte: '4 s lang 30 % Schutz gegen Monster, 18 % im PvP und 9 Ausdauer zurück bei Treffer',
  snipe: 'Präzisionsschuss, +12 Punkte Trefferchance',
  volley: 'Fünf Pfeile im Fächer',
  pierce: 'Durchschlägt eine Reihe',
  shatter: 'Explodiert am Ziel',
  beam: 'Fokussierter Lichtstrahl, +8 Punkte Trefferchance',
  freeze: 'Bremst 3 s, gefriert Wasser und löscht Feuer · 50 % an weiteren Monstern',
  nova: 'Lichtwelle im ganzen Umkreis · 75 % an weiteren Monstern',
  wave: 'Druckwelle nach vorn',
}
export const techniqueRange = (mode, t) =>
  t?.area?.shape === 'circle' && t.area.radius ? t.area.radius : weapons[mode].range + (t?.range || 0)
// Selection must include long shots even when the basic attack falls short.
export const weaponReach = Object.fromEntries(
  Object.entries(techniques).map(([mode, moves]) => [
    mode,
    Math.max(weapons[mode].range, ...moves.map((t) => techniqueRange(mode, t))),
  ]),
)
export const longestShot = Math.max(...Object.values(weaponReach))

export function shapeText(t) {
  const a = t.area
  if (!a) return 'Einzelziel'
  const kind =
    a.shape === 'circle'
      ? 'Rundum'
      : a.shape === 'burst'
        ? 'Radius ' + a.radius + ' m'
        : a.shape === 'line'
          ? 'Linie'
          : a.degrees + '°'
  return kind + ' · bis ' + a.limit + ' Ziele'
}
export const thresholdWear = 60
export const repairCost = (wear) => Math.ceil(wear / 6)
export const wears = (mode) => weapons[mode].group === 'melee' && mode !== 'wrestle'
export function weaponKey(p) {
  return equipped(p, p.weapon)?.id || 'starter'
}
export function attackCost(p, mode, t) {
  // A fast weapon makes more basic attacks per second. Techniques keep their full cost.
  const base = t?.sp ?? (mode === 'fencing' || mode === 'wrestle' ? 3 : mode === 'blade' ? 4.5 : 5)
  return mode === 'magic' ? Math.round(base * (1 - runePower(p, 'focus')) * 100) / 100 : base
}
export function maneuverSeconds(p, t) {
  return Math.round(t.seconds * (1 - runePower(p, 'skill')) * 1000) / 1000
}
export function costText(mode, t, freeCombat = false, p) {
  const magic = mode === 'magic'
  return (
    attackCost(p, mode, t) +
    (magic ? ' Mana' : ' Ausdauer') +
    (!t || freeCombat
      ? ''
      : magic
        ? ' + 1 Sternkraut'
        : weapons[mode].group === 'ranged'
          ? ' + 1 Pfeil'
          : wears(mode)
            ? ' + 1 Verschleiß'
            : '')
  )
}
export const timing = (mode, slot, delay = weapons[mode].delay) =>
  techniques[mode][slot]?.ms || Math.min(delay, 540)
export const thresholds = [0, 10, 25]
// Only hostile direct actions roll. A sweep, chain or salvo rolls once for its main hit.
export function accuracy(p, school = p.weapon) {
  const dexterity = (p.stats.dex - 25) * 0.2 + 2 * growth(p.stats.dex)
  return Math.min(98, Math.max(75, Math.round(80 + dexterity + (p.skills[school] || 0) * 0.05)))
}
export const DAMAGE_SPREAD = 0.14
export function damageRange(base, spread = DAMAGE_SPREAD) {
  const b = Math.max(1, Number(base) || 1)
  return {
    min: Math.max(1, Math.round(b * (1 - spread))),
    max: Math.max(1, Math.round(b * (1 + spread))),
  }
}
export function critChance(p, mode = p?.weapon || 'blade', pvp = false) {
  const magic = mode === 'magic'
  const stat = magic ? (p?.stats?.int ?? 25) : (p?.stats?.dex ?? 25)
  const skill = magic ? (p?.skills?.evaluate || 0) : (p?.skills?.anatomy || 0)
  const styleBonus =
    mode === 'fencing' || mode === 'archery' ? 0.04 : mode === 'crossbow' || mode === 'blade' ? 0.02 : 0
  const tier = p ? equipped(p, mode)?.tier || 0 : 0
  const chance = 0.05 + Math.max(0, stat - 25) * 0.001 + skill * 0.001 + styleBonus + tier * 0.01
  return Math.min(0.35, Math.max(0.05, Math.round(chance * 1000) / 1000)) + runePower(p, 'precision') * (pvp ? 0.5 : 1)
}
export const critMultiplier = (pvp = false) => (pvp ? 1.35 : 1.6)
export function rollDamage(base, p, mode, { spread = DAMAGE_SPREAD, pvp = false, varianceRoll = 0.5, critRoll = 1, critBonus = 0 } = {}) {
  const factor = 1 + (Math.max(0, Math.min(1, varianceRoll)) * 2 - 1) * spread
  const crit = critRoll < Math.min(pvp ? 0.40 : 0.60, critChance(p, mode, pvp) + critBonus)
  const mult = crit ? critMultiplier(pvp) : 1
  return { damage: Math.max(1, Math.round(base * factor * mult)), crit }
}
export const keys = ['1', '2', '3']
export const eliteScale = { champion: 1.32, boss: 1.65 }
export const bossAimScale = o => o.elite === 'boss' ? eliteScale.boss : 1
export const remaining = (p, key, now) => Math.max(0, ((p.cooldowns?.[key] || 0) - now) / 1000)
export function techniqueInfo(mode, i, freeCombat = false, p) {
  const t = techniques[mode][i]
  return [
    t.name,
    'Rang ' + thresholds[i],
    p?.leagueFighter && mode === 'magic'
      ? 'PvP +' + ((offensiveBonus(t) - 1) * 100).toLocaleString(uiLanguage()) + ' %'
      : Math.round(t.factor * 100) + ' %',
    shapeText(t),
    techniqueRange(mode, t).toLocaleString(uiLanguage()) + ' m',
    p?.leagueFighter && mode === 'magic' && t.area
      ? t.effect === 'freeze' ? '−55 % · ' + (pvpFrostMs.freeze / 1000).toLocaleString(uiLanguage()) + ' s' : '360°'
      : effectText[t.effect],
    costText(mode, t, freeCombat, p),
    'Pause ' + maneuverSeconds(p, t) + ' s',
  ].join(' · ')
}

// Shared cue for impact sparks, audio and numbers, relative to the start of the pose.
export function contact(motion) {
  if (!motion || motion.slot < 0) return motion?.weapon === 'magic' ? 390 : 0
  return Math.round(
    motion.ms *
      ({ archery: 0.76, crossbow: 0.76, mace: 0.66, magic: 0.63, axe: 0.61 }[motion.weapon] || 0.55),
  )
}

// Milliseconds from the start of the pose to the first frame of the impact.
export const arrowRelease = (ms) => Math.round(ms * 0.58)
export const arrowTravel = 290
export function impactTime(fx, motion) {
  if (fx === 'arrow')
    return motion?.slot >= 0 ? contact(motion) : arrowRelease(motion?.ms || 0) + arrowTravel
  if (fx === 'spark') return contact(motion)
  if (['arcspark','bolt', 'chain', 'jump'].includes(fx)) return 160
  if (['ray','splinter','sting','bloodreap','fire', 'ice', 'blizzard', 'drain', 'meteor', 'burst'].includes(fx)) return 410
  return 0
}
