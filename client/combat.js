// Special skills in the same slot share a timer even after swapping a weapon.
export const recoverySeconds = {
  fire: 1.6,
  heal: 4,
  ice: 6,
  ward: 35,
  bolt: 4.5,
  spring: 20,
  recall: 60,
  burst: 7,
  drain: 10,
  chain: 12,
  blizzard: 16,
  meteor: 22,
  chorus: 18,
  aegis: 32,
}
const move = (name, effect, factor, sp, seconds, range = 0) => ({
  name,
  effect,
  factor,
  sp,
  seconds,
  range,
})
export const techniques = {
  blade: [
    move('Wuchthieb', 'heavy', 1.65, 13, 5),
    move('Klingenwall', 'guard', 0.9, 17, 12),
    move('Wirbel', 'sweep', 1.3, 25, 10),
  ],
  mace: [
    move('Brecher', 'heavy', 1.7, 16, 6),
    move('Knieschlag', 'snare', 1.1, 14, 9),
    move('Erdbeben', 'sweep', 1.45, 26, 12),
  ],
  fencing: [
    move('Ausfall', 'reach', 1.45, 11, 4, 1.5),
    move('Riposte', 'guard', 1.15, 15, 12),
    move('Herzstich', 'execute', 1.4, 22, 10),
  ],
  archery: [
    move('Zielschuss', 'reach', 1.5, 13, 5, 3),
    move('Fesselpfeil', 'snare', 1, 14, 9),
    move('Salve', 'sweep', 1.2, 24, 11),
  ],
  wrestle: [
    move('Haken', 'heavy', 1.7, 11, 4),
    move('Griff', 'snare', 1.2, 14, 8),
    move('Finale', 'execute', 1.45, 20, 9),
  ],
}
export const effectText = {
  heavy: 'Verstärkter Treffer',
  guard: '4 s lang 30 % weniger Schaden',
  snare: 'Verlangsamt 3 s, im PvP 1,3 s',
  sweep: 'Zusätzliche Monster bei halbem Schaden',
  execute: 'Doppelter Grundschaden unter 35 % Leben',
  reach: 'Erhöhte Reichweite',
}
export const thresholds = [0, 10, 25]
// Only hostile direct actions roll. A sweep, chain or salvo rolls once for its main hit.
export function accuracy(p, school = p.weapon) {
  const dexterity = (p.stats.dex - 25) * 0.2
  return Math.min(98, Math.max(75, Math.round(80 + dexterity + (p.skills[school] || 0) * 0.05)))
}
export const keys = [',', '.', '-']
export const eliteScale = { champion: 1.32, boss: 1.65 }
export const remaining = (p, key, now) => Math.max(0, ((p.cooldowns?.[key] || 0) - now) / 1000)
export function techniqueInfo(mode, i) {
  const t = techniques[mode][i]
  return (
    t.name +
    ' · Rang ' +
    thresholds[i] +
    ' · ' +
    Math.round(t.factor * 100) +
    ' % · ' +
    t.sp +
    ' Ausdauer · ' +
    t.seconds +
    ' s · ' +
    effectText[t.effect] +
    (t.range ? ' +' + t.range + ' m' : '') +
    (mode === 'archery' && i === 2 ? ' · 3 Pfeile' : '')
  )
}
