import { invisible } from './karma.js'
import { dist } from '../client/world.js'
const frost = ['bat', 'drake', 'wraith']
const flame = ['dragon', 'wyrm', 'spider']
const beasts = ['wolf', 'bear', 'boar', 'harpy', 'skeleton', 'orc', 'orcChief', 'troll']
export function windUp(g, m, q, strike) {
  const boss = m.elite === 'boss'
  const enraged = m.elite && m.hp < m.max * (boss ? 0.6 : 0.33)
  const attacks = (m.attacks = (m.attacks || 0) + 1)
  if (attacks === 1 || m.techAt > g.now || m.type === 'warden') return false
  // With a visible wind-up, players can dodge by leaving the marked area.
  const alternate = m.elite && (m.pattern = (m.pattern || 0) + 1) % 2 === 0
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
