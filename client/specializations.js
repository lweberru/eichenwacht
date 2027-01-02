import { pathForAction, potency, shotBonus, guardLife, guardProtection, trapRadius, paths, limits, validPlan, steps, bonuses, mastery, finishers } from './masteries.js'

export { pathForAction }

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
const gains = {
  sniper: ['Direkte Schüsse ab 12 m, aus Tarnung oder auf markierte Ziele', 'Direct shots from 12 m, from stealth or on marked targets', 'Tirs directs dès 12 m, en furtivité ou sur cible marquée', 'Disparos directos desde 12 m, con sigilo o contra objetivos marcados'],
  trapper: ['Direkte Schüsse bei aktivem eigenem Giftpfeil, Verlangsamung, Fesselung oder Betäubung sowie in Rauch, Seuchenwolke oder Krähenfüßen', 'Direct shots on targets affected by your Poison Arrow, slowed, rooted, stunned or caught in smoke, plague or caltrops', 'Tirs directs sur cible empoisonnée par votre flèche, ralentie, immobilisée, étourdie ou dans la fumée, la peste ou les chausse-trapes', 'Disparos directos a objetivos envenenados por tu flecha, ralentizados, inmovilizados, aturdidos o entre humo, peste o abrojos'],
  damage: ['Schaden', 'damage', 'dégâts', 'daño'],
  healing: ['Heilung', 'healing', 'soins', 'curación'],
  duration: ['Dauer', 'duration', 'durée', 'duración'],
  shield: ['Schildstärke', 'shield strength', 'absorption', 'absorción'],
  radius: ['Radius', 'radius', 'rayon', 'radio'],
  hp: ['Leben', 'health', 'vie', 'vida'],
  taken: ['erlittener Schaden', 'damage taken', 'dégâts subis', 'daño recibido'],
}
export function scalingText(id, n, lang = 'de', action) {
  if (!n) return ''
  const index = { de: 0, en: 1, fr: 2, es: 3 }[lang] ?? 0
  const label = (name, factor = potency(n)) =>
    gains[name][index] + (factor < 1 ? ' −' : ' +') +
    (Math.abs(factor - 1) * 100).toLocaleString(lang, { maximumFractionDigits: 2 }) + ' %'
  if (!action && (id === 'sniper' || id === 'trapper')) {
    const radius = id === 'trapper' ? ' · ' + label('radius', trapRadius(n)) : ''
    return label('damage') + radius + ' · ' + label(id, 1 + shotBonus(n))
  }
  if (id === 'guard') return label('hp', guardLife(n)) + ' · ' + label('taken', 1 - guardProtection(n))
  if (['ward', 'gust', 'bloodmark', 'F05', 'F19'].includes(action)) return label('duration')
  if (action === 'veil') return label('shield')
  if (['heal', 'spring', 'lifeflow'].includes(action)) return label('healing')
  if (id === 'trapper' && action !== 'F13') {
    const radius = label('radius', trapRadius(n))
    return action === 'F04' || action === 'F17' ? radius : label('damage') + ' · ' + radius
  }
  return !action && id === 'light' ? label('damage') + ' · ' + label('healing') : label('damage')
}
export function activeBonuses(p, key, lang) {
  const path = pathForAction(key)
  const gain = path && scalingText(path, mastery(p, path), lang, key)
  const unlocked = rankedPaths(p.mastery?.plan).flatMap((id) =>
    bonuses[id].filter((_, i) => mastery(p, id) >= steps[i] && applies(id, i, key)),
  )
  return gain ? [gain, ...unlocked] : unlocked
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
