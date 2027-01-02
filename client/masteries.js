// Stable identifiers are shared by the save, the teacher and the battle simulator.
export const paths = {
  flame: ['Feuer', 'magic', 'fire firewall burst meteors meteor'],
  frost: ['Frost', 'magic', 'ice frostfield splinter hail blizzard'],
  storm: ['Sturm', 'magic', 'arcspark bolt vortex chain gust'],
  blood: ['Blut', 'magic', 'sting bloodmark veil drain bloodreap'],
  light: ['Licht', 'magic', 'heal ray ward lifeflow spring'],
  assault: ['Angriff', 'melee', 'N01 N05 N06 N11 N23'],
  guard: ['Verteidigung', 'melee', 'N02 N07 N18 N21 N24'],
  sniper: ['Scharfschütze', 'ranged', 'F01 F05 F12 F19 F20'],
  trapper: ['Fallensteller', 'ranged', 'F04 F13 F17 F21 F22'],
}
// The book, previews and server resolve actions from the same five entries per path.
const trainingPaths = new Map(
  Object.entries(paths).flatMap(([path, [, , keys]]) => keys.split(' ').map(key => [key, path])),
)
export const pathForAction = key => trainingPaths.get(key)
export const potency = points => 1 + points * 0.003
export const guardLife = points => 1 + points * 0.0025
export const guardProtection = points => points * 0.0016
export const shotBonus = points => points * 0.003
export const trapRadius = points => 1 + points * 0.002
export function actionPower(p, key) {
  const id = pathForAction(key)
  return id && id !== 'guard' ? potency(mastery(p, id)) : 1
}
export const steps = [10, 25, 50, 75, 100]
export const pathsBySkill = {
  magic: ['magic'],
  melee: ['blade', 'axe', 'mace', 'fencing', 'wrestle'],
  ranged: ['archery', 'crossbow'],
}
export const points = (plan) => Object.values(plan || {}).reduce((a, b) => a + b, 0)
// Both the earned pool and the equipped weapon use completed skill ranks.
export function rankPoints(rank) {
  return rank >= 10 ? Math.min(100, 5 * Math.ceil(Math.floor(rank) / 5)) : 0
}
export function nextUnlock(cap) {
  if (cap >= 100) return null
  const rank = cap ? cap + 1 : 10
  return { rank, gain: rankPoints(rank) - cap }
}
export function limits(p) {
  const high = {}
  for (const [group, keys] of Object.entries(pathsBySkill)) {
    const value = Math.max(p.mastery?.high?.[group] || 0, ...keys.map((k) => p.skills?.[k] || 0))
    high[group] = rankPoints(value)
  }
  return high
}
export const budget = (p) => Math.max(...Object.values(limits(p)))
export function validPlan(p, plan) {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)) return false
  const entries = Object.entries(plan),
    left = limits(p)
  if (!entries.length || entries.length > 3) return false
  for (const [id, n] of entries) {
    if (!Object.hasOwn(paths, id) || !Number.isInteger(n) || n < 10 || n % 5) return false
    if ((left[paths[id][1]] -= n) < 0) return false
  }
  return points(plan) <= budget(p)
}
export const needsReset = (prev, plan) => Object.entries(prev || {}).some(([k, n]) => (plan[k] || 0) < n)
export const resetCost = (p, now) =>
  (p.mastery?.order?.price ?? 20 * budget(p)) *
  (p.mastery?.changed != null && now - p.mastery.changed < 72 * 3600000 ? 2 : 1)
export function mastery(p, id) {
  const n = p.mastery?.plan?.[id]
  return n && pathsBySkill[paths[id][1]].includes(p.weapon) ? Math.min(n, rankPoints(p.skills?.[p.weapon])) : 0
}
export const bonuses = {
  flame: [
    'Feuerkugel +3 %',
    'Feuerwand · erster Impuls +5 %',
    'Feuerring −2 MP',
    'Sternenfall −100 ms',
    'Inferno · zwei Feuerzauber, dann +10 %',
  ],
  frost: [
    'Frostlanze +100 ms',
    'Eisfläche +0,3 m · Frostlanze friert ein',
    'Eissplitter −2 MP',
    'Eisregen +150 ms',
    'Eiszeit · nach Eissplitter Eissturm +0,75 m',
  ],
  storm: [
    'Funkenstoß +3 %',
    'Windwirbel −2 MP',
    'Sturmschritt +250 ms',
    'Kettenblitz +5 % Folgeschaden',
    'Gewitterlauf · 4 m laufen, Donnerkeil +8 %, +3 MP',
  ],
  blood: [
    'Aderstich +3 %',
    'Blutmal +1 s',
    'Blutschleier −1 % Lebenskosten',
    'Blutpakt +2 MP',
    'Blutbund · Bluternte nach Lebensopfer gibt Schild',
  ],
  light: [
    'Lichtlanze +3 %',
    'Lebensstrom +4 %',
    'Mondschutz −2 MP',
    'Heilung −80 ms',
    'Morgenlicht · nach Lichtfunken Lichtlanze +10 %, +3 MP',
  ],
  assault: [
    'Blutiger Schnitt +3 %',
    'Finte −2 AU',
    'Doppelschlag +5 % auf zweiten Treffer',
    'Verwunden +3 AU',
    'Durchbruch · nach Finte und Doppelschlag +10 %',
  ],
  guard: [
    'Eiserne Haut +300 ms',
    'Schildstoß −2 AU, Betäubung +0,4 s',
    'Schildfestung +4 AU bei Schutz',
    'Banner +0,5 m, Betäubung insgesamt +0,6 s',
    'Gegenstoß · nach Abwehr Schildstoß +60 % Waffenschaden',
  ],
  sniper: [
    'Schnellschuss +3 %',
    'Jägermal +1 s',
    'Meisterschuss −150 ms',
    'Herzsucher −3 AU bei Mal',
    'Ruhige Hand · markiertes Ziel nach 2 s Stand +8 %',
  ],
  trapper: [
    'Fangschlinge −2 AU, Krähenfüße bis zu 45 s verborgen',
    'Erschütterungsschuss +3 AU, Schlinge betäubt statt zu fesseln (PvP 2 s)',
    'Rauchfalle +0,3 m, verdeckte Krähenfüße treffen den ersten Gegner mit 180 % Schaden (PvP bis 12 % Leben)',
    'Seuchenschuss +5 % erster Impuls, Schlinge betäubt im PvP 2,3 s',
    'Hinterhalt · nach Fallentreffer +10 %',
  ],
}
export const newMagic = {
  arcspark: ['Funkenstoß', 4, 9, 16, 23, [15, 23], 3, 0, 'Ein schneller Blitz während der Bewegung.'],
  sting: [
    'Aderstich',
    4,
    8,
    16,
    24,
    [16, 24],
    4,
    0,
    'Opfere 2 % Leben. Bei einem eigenen Blutmal holst du den Einsatz bei Schaden zurück.',
  ],
  ray: [
    'Lichtlanze',
    4,
    12,
    18,
    28,
    [20, 29],
    4,
    350,
    'Ein Treffer verstärkt deine nächste wirksame Heilung binnen 6 s um 5 %.',
  ],
  bloodmark: [
    'Blutmal',
    12,
    12,
    18,
    0,
    null,
    12,
    0,
    'Markiere ein feindliches Ziel für 6 s für Aderstich oder Bluternte.',
  ],
  splinter: ['Eissplitter', 20, 12, 18, 22, [14, 21], 5, 0, '15 % mehr Schaden gegen verlangsamte Ziele.'],
  veil: ['Blutschleier', 22, 16, 0, 0, null, 20, 0, 'Tausche 4 % Leben gegen einen Schild von 10 % für 4 s.'],
  gust: ['Sturmschritt', 35, 18, 0, 0, null, 16, 0, 'Für 2 s um 20 % schneller laufen.'],
  bloodreap: [
    'Bluternte',
    50,
    26,
    17,
    38,
    [24, 34],
    14,
    650,
    'Verbraucht dein Blutmal und heilt 30 % des Schadens bis 6 % deines Lebens.',
  ],
}
export const sacrifice = (p, key) =>
  key === 'sting' ? 0.02 : key === 'veil' ? (mastery(p, 'blood') >= 50 ? 0.03 : 0.04) : 0
export function trainedArt(p, id, art, marked = false) {
  if (!p?.mastery?.plan) return art
  const cost =
    (id === 'N05' && mastery(p, 'assault') >= 25) ||
    (id === 'N07' && mastery(p, 'guard') >= 25) ||
    (id === 'F04' && mastery(p, 'trapper') >= 10)
      ? 2
      : id === 'F20' && marked && mastery(p, 'sniper') >= 75
        ? 3
        : 0
  if (cost) return { ...art, sp: Math.max(1, art.sp - cost) }
  if (id === 'F12' && mastery(p, 'sniper') >= 50) return { ...art, windup: Math.max(250, art.windup - 150) }
  return art
}
export const finishers = {
  flame: ['fire', 'burst', 'meteor'],
  frost: ['blizzard'],
  storm: ['bolt'],
  light: ['ray'],
  assault: ['N01', 'N23'],
  guard: ['N07'],
  trapper: ['F01', 'F12', 'F13', 'F20', 'F21'],
}
export const sharedTimers = [
  [1.6, 'arcspark', 'sting', 'ray', 'splinter', 'fire'],
  [8, 'ward', 'veil'],
  [6, 'drain', 'bloodreap'],
]
