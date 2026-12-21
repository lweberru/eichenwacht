import { invisible } from './karma.js'
import { dist } from '../client/world.js'
import { species } from '../client/depths.js'
import { samePlane } from './instances.js'

const frost = ['bat', 'drake', 'wraith', 'astralWeaver']
const flame = ['dragon', 'wyrm', 'spider']
const beasts = ['wolf', 'bear', 'boar', 'harpy', 'skeleton', 'orc', 'orcChief', 'troll']
const phasedBossTypes = new Set(['crystalColossus', 'astralWeaver'])

export function isPhasedBoss(m) {
  return Boolean(m && (m.elite === 'boss' || phasedBossTypes.has(m.type)))
}

function phaseMessage(m, phase) {
  const label = m.title || species[m.type]?.name || 'Boss'
  if (m.type === 'crystalColossus')
    return phase === 2
      ? label + ' lässt den Boden erzittern – weicht den Kristallringen aus!'
      : label + ' bricht in tödliche Kristallsplitter aus – Bewegung halten!'
  if (m.type === 'astralWeaver')
    return phase === 2
      ? label + ' zerreißt den Raum – meidet die leuchtenden Rissfelder!'
      : label + ' entfesselt den Sternenwirbel – weicht den Einschlägen aus!'
  return phase === 2
    ? label + ' gerät in Raserei – weicht den markierten Flächen aus!'
    : label + ' sammelt seine letzte Kraft für einen vernichtenden Ansturm!'
}

// Check boss HP thresholds (65% -> Phase 2, 30% -> Phase 3) and fire a clearly telegraphed salvo.
export function triggerBossPhase(g, m, q, strike) {
  if (!isPhasedBoss(m) || !m.max) return false
  const frac = m.hp / m.max
  const current = m.phase || 1
  const next = frac <= 0.3 ? 3 : frac <= 0.65 ? 2 : 1
  if (next <= current) return false
  m.phase = next
  const notice = phaseMessage(m, next)
  for (const p of g.players) {
    if (samePlane(p, m) && dist(p, m) <= 30) g.note(p, notice, 'gold')
  }
  const type =
    m.type === 'crystalColossus'
      ? 'quake'
      : m.type === 'astralWeaver'
        ? 'shock'
        : flame.includes(m.type)
          ? 'fire'
          : frost.includes(m.type)
            ? 'ice'
            : beasts.includes(m.type)
              ? 'roar'
              : 'shock'
  m.pattern = (m.pattern || 0) + 1
  const delay = 2000
  const r = next === 3 ? 3.5 : 3.2
  const damage = Math.round(strike * (type === 'roar' ? 1.1 : next === 3 ? 1.5 : 1.38))
  // Wave 1 targets the primary aggressor (plus any well-separated nearby allies, never overlapping).
  const wave1 = [{ x: q.x, z: q.z }]
  for (const p of g.players)
    if (
      !invisible(p, g.now) &&
      wave1.length < (next === 3 ? 3 : 2) &&
      dist(m, p) < 13 &&
      wave1.every((v) => dist(v, p) > r * 1.65)
    )
      wave1.push({ x: p.x, z: p.z })
  for (const spot of wave1) {
    g.hazards.zones.push({
      ...spot,
      r,
      ice: type === 'ice',
      tech: type,
      phase: next,
      source: m.id,
      delay,
      until: g.now + delay,
      damage,
    })
  }
  // Wave 2 follows 1.4s later as staggered perimeter rings around the boss, rewarding movement without overlapping wave 1.
  const ringCount = next === 3 ? 4 : 3
  const wave2Delay = delay + 1400
  for (let i = 0; i < ringCount; i++) {
    const a = (i * Math.PI * 2) / ringCount + next * 0.4
    g.hazards.zones.push({
      x: m.x + Math.sin(a) * 3.8,
      z: m.z + Math.cos(a) * 3.8,
      r: 2.6,
      ice: false,
      tech: 'quake',
      phase: next,
      source: m.id,
      delay: wave2Delay,
      until: g.now + wave2Delay,
      damage,
    })
  }
  m.techAt = g.now + wave2Delay + 2800
  m.attackAt = g.now + delay + 900
  return true
}

export function windUp(g, m, q, strike) {
  const boss = m.elite === 'boss' || phasedBossTypes.has(m.type)
  const enraged = (m.elite || phasedBossTypes.has(m.type)) && m.hp < m.max * (boss ? 0.6 : 0.33)
  const attacks = (m.attacks = (m.attacks || 0) + 1)
  if (attacks === 1 || m.techAt > g.now || m.type === 'warden') return false
  if (triggerBossPhase(g, m, q, strike)) return true
  // With a visible wind-up, players can dodge by leaving the marked area.
  const alternate = (m.elite || phasedBossTypes.has(m.type)) && (m.pattern = (m.pattern || 0) + 1) % 2 === 0
  const type = alternate
    ? 'quake'
    : flame.includes(m.type)
      ? 'fire'
      : frost.includes(m.type)
        ? 'ice'
        : beasts.includes(m.type)
          ? 'roar'
          : 'shock'
  const point = type === 'quake' || (type === 'roar' && dist(m, q) < 2) ? m : q
  const delay = boss ? 1700 : 1450
  const r = boss ? 3.9 : m.elite ? 3.1 : 2.25
  const damage = Math.round(strike * (type === 'roar' ? 1.1 : 1.38))
  const points = [{ x: point.x, z: point.z }]
  if (enraged)
    for (const p of g.players)
      if (
        !invisible(p, g.now) &&
        points.length < (boss ? 3 : 2) &&
        dist(m, p) < 13 &&
        points.every((v) => dist(v, p) > r * 1.65)
      )
        points.push({ x: p.x, z: p.z })
  for (const spot of points)
    g.hazards.zones.push({
      ...spot,
      r,
      ice: type === 'ice',
      tech: type,
      source: m.id,
      delay,
      until: g.now + delay,
      damage,
    })
  m.techAt = g.now + (boss ? (enraged ? 3800 : 5800) : m.elite ? (enraged ? 5500 : 7400) : 10500)
  m.attackAt = g.now + delay + 800
  return true
}
