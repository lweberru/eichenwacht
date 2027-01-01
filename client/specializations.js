import { paths, limits, validPlan, steps, bonuses, mastery, finishers } from './masteries.js'

// A combo can benefit an action from another path. The book shows its own training path.
const trainingPaths = new Map(
  Object.entries(paths).flatMap(([path, [, , keys]]) => keys.split(' ').map(key => [key, path])),
)
export const pathForAction = key => trainingPaths.get(key)

export const themes = {
  flame: ['#ff9b61', 'Schnelle Schadensspitzen', 'fire'],
  frost: ['#78dfff', 'Flächen und Kontrolle', 'blizzard'],
  storm: ['#c9acff', 'Blitze und Bewegung', 'chain'],
  blood: ['#ff8197', 'Lebenskraft und Entzug', 'drain'],
  light: ['#fff1a1', 'Heilung und Schutz', 'heal'],
  assault: ['#ffb27b', 'Kombos und Durchbruch', 'N01'],
  guard: ['#8cbcff', 'Schutz und Konter', 'N02'],
  sniper: ['#b8e889', 'Präzision auf Distanz', 'F12'],
  trapper: ['#64e4ca', 'Fallen und Hinterhalte', 'F04'],
}

// Each template stays within one school. A second path starts at ten points.
export const builds = {
  flame: ['Feuermeister', 'Feuermeisterin', { flame: 100 }],
  frost: ['Frostmeister', 'Frostmeisterin', { frost: 100 }],
  light: ['Erzheiler', 'Erzheilerin', { light: 100 }],
  healer: ['Eisheiler', 'Eisheilerin', { light: 75, frost: 25 }],
  warden: ['Frostwächter', 'Frostwächterin', { frost: 75, light: 25 }],
  dual: ['Kampfmagier', 'Kampfmagierin', { flame: 50, frost: 50 }],
  blood: ['Blutmagier', 'Blutmagierin', { blood: 100 }],
  storm: ['Sturmrufer', 'Sturmruferin', { storm: 100 }],
  assault: ['Berserker', 'Berserkerin', { assault: 100 }],
  guard: ['Bollwerk', 'Bollwerk', { guard: 100 }],
  vanguard: ['Vorhut', 'Vorhut', { assault: 75, guard: 25 }],
  sentinel: ['Schildwache', 'Schildwache', { guard: 75, assault: 25 }],
  sniper: ['Scharfschütze', 'Scharfschützin', { sniper: 100 }],
  trapper: ['Fallensteller', 'Fallenstellerin', { trapper: 100 }],
  scout: ['Späher', 'Späherin', { sniper: 75, trapper: 25 }],
  ambush: ['Waldläufer', 'Waldläuferin', { trapper: 75, sniper: 25 }],
}
export const schoolOfBuild = (id) => paths[Object.keys(builds[id][2])[0]][1]
export function template(p, id) {
  if (typeof id !== 'string' || !Object.hasOwn(builds, id)) return
  const max = limits(p)[schoolOfBuild(id)]
  const [first, second] = Object.keys(builds[id][2])
  const minor = second && max >= 20 ? Math.max(10, Math.round((max * builds[id][2][second]) / 500) * 5) : 0
  const plan = { [first]: max - minor, ...(minor ? { [second]: minor } : {}) }
  if (validPlan(p, plan)) return plan
}
export const buildName = (p, id) => builds[id][p.look?.gender === 1 ? 1 : 0]
export const rankedPaths = (plan) =>
  Object.keys(plan || {})
    .filter((id) => Object.hasOwn(paths, id))
    .sort((a, b) => plan[b] - plan[a])
export function specialty(p) {
  const plan = p.mastery?.plan
  const ids = rankedPaths(plan)
  if (!ids.length) return ''
  const id = Object.keys(builds).find((id) => {
    const want = builds[id][2]
    return (
      ids.length === Object.keys(want).length &&
      (ids.every((k) => plan[k] === want[k]) ||
        (ids.length === 2 && ids.every((k) => plan[k] === template(p, id)?.[k])))
    )
  })
  return buildName(p, id || ids[0])
}
// Order follows the milestones, which differ from the spellbook order.
export const effects = {
  flame: ['fire', 'firewall', 'burst', 'meteor'],
  frost: ['ice', 'frostfield', 'splinter', 'hail'],
  storm: ['arcspark', 'vortex', 'gust', 'chain'],
  blood: ['sting', 'bloodmark', 'veil', 'drain'],
  light: ['ray', 'lifeflow', 'ward', 'heal'],
  assault: ['N01', 'N05', 'N06', 'N11'],
  guard: ['N02', 'N07', 'N18', 'N24'],
  sniper: ['F01', 'F05', 'F12', 'F20'],
  trapper: ['F04', 'F13', 'F17', 'F21'],
}
export function applies(id, i, key) {
  if (id === 'guard' && (key === 'N10' || key === 'N22')) return i === 1 || i === 3
  if (id === 'trapper' && key === 'F04' && (i === 1 || i === 3)) return true
  if (id === 'trapper' && key === 'F22' && (i === 0 || i === 2)) return true
  return i === 4
    ? (finishers[id] || { blood: ['bloodreap'], sniper: ['F12', 'F20'] }[id]).includes(key)
    : effects[id][i] === key
}
export function activeBonuses(p, key) {
  return rankedPaths(p.mastery?.plan).flatMap((id) =>
    bonuses[id].filter((_, i) => mastery(p, id) >= steps[i] && applies(id, i, key)),
  )
}
export const sigils = {
  flame: '♨',
  frost: '❄',
  storm: 'ϟ',
  light: '☀',
  blood: '♦',
  assault: '⚔',
  guard: '♜',
  sniper: '◎',
  trapper: '⌘',
}
