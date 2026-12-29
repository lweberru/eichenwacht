import { clearShot } from '../client/cover.js'
// The trial uses the existing telegraphs and attack clock. A counter replaces
// a turn. It never follows the target after the warning appears.
import { clear, dist, nearby, safe } from '../client/world.js'
import { depthAt, species } from '../client/depths.js'
import { rememberStep } from './chase.js'
import { setWindup, triggerBossPhase } from './techniques.js'

const patterns = {
  dragon: ['flame'], golem: ['rock'], troll: ['charge'], wyrm: ['burrow'],
  orcChief: ['leap', 'volley'], drake: ['frost'], bear: ['pounce'], treant: ['roots'],
}
const impact = { flame: 'fire', frost: 'ice', rock: 'quake', roots: 'shock', pounce: 'roar' }
const moving = new Set(['charge', 'leap', 'burrow', 'pounce'])

function offset(p, a, length) {
  return { x: p.x + Math.sin(a) * length, z: p.z + Math.cos(a) * length }
}
const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z)

// Trace the entire lane, including landing. Recheck on impact in case
// terrain or construction changed. Reuse the normal homeward route.
function trace(g, m, a, length, move = false) {
  const obstacles = nearby(m, g.db.homes, length + 1)
  const start = { x: m.x, z: m.z }
  let end = start
  const steps = Math.ceil(length / 0.3)
  for (let i = 1; i <= steps; i++) {
    const pt = offset(start, a, length * i / steps)
    if (safe(pt) || depthAt(m) !== depthAt(pt) || !clear(pt, obstacles) ||
      (m.elite && dist(pt, m.base) >= 42)) break
    if (move) {
      rememberStep(m)
      Object.assign(m, pt)
    }
    end = pt
  }
  return end
}

export function landCounter(g, m, z) {
  if (!moving.has(z.counter)) return true
  if (!m.chase || m.rootUntil > g.now) return false
  const end = z.shape === 'line' ? offset(z, z.a, z.length) : z
  const a = heading(m, end)
  if (!clearShot(g, m, end)) return false
  m.a = a
  return dist(trace(g, m, a, dist(m, end), true), end) < 0.01
}

// Estimate a turn from the last two short stretches. This only uses visible
// positions, never the player's destination. Sudden reversals invalidate it.
function predict(c, q, delay) {
  const speed = Math.hypot(c.vx, c.vz)
  let t = Math.min(delay / 1000, (c.tier >= 3 ? 11 : 6) / (speed || 1))
  let a = Math.atan2(c.vx, c.vz)
  const from = c.previous
  if (speed > 2 && from && c.seen.at - from.at <= 650 && dist(from, q) > 0.6) {
    const turn = a - heading(from, q)
    const rate = 2000 * Math.atan2(Math.sin(turn), Math.cos(turn)) / (c.seen.at - from.at)
    if (Math.abs(rate) <= 1.1) {
      const half = rate * t / 2
      a += half
      if (half) t *= Math.sin(half) / half
    }
  }
  return offset(q, a, speed * t)
}

export function counter(g, m, q, d) {
  const c = m.chase
  const { now } = g
  if (!(c.tier >= 2) || now >= c.pressureUntil || m.attackAt > now ||
      m.techAt > now || m.silencedUntil > now || m.rootUntil > now || d > 28) return false
  const boss = c.tier === 4
  const kind = species[m.type]
  const strike = m.strike || kind.dmg
  if (boss && triggerBossPhase(g, m, q, strike)) {
    g.cry(m, 'special')
    return true
  }
  // From phase two, mix the signature attack into the ordinary rotation
  // even when a tank holds the boss close. Honour the same recovery clock.
  const close = d <= (kind.range || 1.52)
  const rotate = boss && m.phase >= 2 && close && m.pattern % 2 === 1
  if (!rotate && (c.shots < 2 || d < Math.max(5, kind.range || 0))) return false
  const cycle = patterns[m.type] || (m.elite && ['rock', 'charge'])
  if (!cycle) return false
  const turn = m.counterTurns || 0
  const phase = boss ? m.phase || 1 : 1
  const type = cycle[turn % cycle.length]
  const delay = boss ? 1550 - (phase - 1) * 125 : 1450
  // Lead short, observed movement, including a runner crossing the front.
  // Abrupt turns, sidesteps and stopping after the cue all beat the lead.
  let point = predict(c, q, delay)
  const visible = pt => depthAt(m) === depthAt(pt) && !safe(pt) && clearShot(g, m, pt) && (!m.elite || dist(m.base, pt) <= 42)
  if (!visible(point)) point = { x: q.x, z: q.z }
  const a = heading(m, point)
  const length = Math.min(25, Math.max(rotate ? 4 : 0, dist(m, point)))
  const radius = boss ? 3.35 : m.elite ? 2.85 : 2.35
  const zones = []
  function zone(at, r, shape, extra = {}, after = 0) {
    zones.push({
      x: at.x, z: at.z, r, shape, ...extra, counter: type, linger: after ? true : undefined,
      source: m.id, instance: m.instance || null, delay: delay + after, until: now + delay + after,
      tech: impact[type] || 'quake', ice: type === 'frost',
      damage: Math.max(1, Math.round(strike * (after ? 0.38 : 1))),
    })
  }
  if (moving.has(type)) {
    const end = trace(g, m, a, length)
    const gap = dist(m, end)
    if (gap < 2 || !clearShot(g, m, end)) return false
    if (type === 'charge') zone(m, gap, 'line', { a, length: gap, width: radius + 1 })
    else zone(end, radius, 'circle')
  } else if (type === 'volley') {
    // Two brief summons, a single synchronized volley, no extra loot or aggro.
    for (const sign of [-1, 1]) {
      const archer = trace(g, m, a + sign * Math.PI / 2, 2.6)
      const aim = offset(point, a + sign * Math.PI / 2, sign * 0.85)
      const reach = dist(archer, aim) + 2
      zone(archer, reach, 'line', { a: heading(archer, aim), length: reach, width: 2.4 })
    }
  } else {
    if (type === 'flame' || type === 'frost') {
      const reach = length + 2
      zone(m, reach, 'cone', { a, arc: Math.min(1.45, 12 / reach) })
    } else zone(point, radius, 'circle')
    if (boss) {
      // The ground breaks, burns, freezes or sprouts roots in a second wave.
      const spread = type === 'roots' || phase >= 2
      // Keep the advertised number, reach and warning time of the second wave.
      const axis = spread && g.monsterAI?.enabled ? g.monsterAI.waveAxis(m,q,point,a) : a + Math.PI / 2
      for (const sign of spread ? [-1, 1] : [0]) {
        const spot = offset(point, axis, sign * 2.35)
        if (visible(spot)) zone(spot, 2.65, 'circle', {}, 1250)
      }
    }
  }
  if (type === 'volley') zones[0].paired = true
  g.hazards.zones.push(...zones)
  if (rotate) m.pattern++
  m.counterTurns = turn + 1
  m.a = a
  // A wind-up may replace a queued rush. Keep its tell and full recovery
  // if it already started. Otherwise allow a fresh tell after landing.
  if (c.rushAt > now) m.rushReady = now + delay + 500
  c.rushAt = c.rushEnd = 0
  c.aim = null
  setWindup(g, m, now, delay, moving.has(type) ? 'charge' : 'cast', impact[type] || 'quake', type)
  m.attackAt = now + delay + 800
  m.techAt = now + (boss ? [0, 6200, 5200, 4100][phase] : m.elite ? 7000 : 8800)
  g.cry(m, 'special')
  return true
}
