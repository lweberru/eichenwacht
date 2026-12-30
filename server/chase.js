import { clearShot } from '../client/cover.js'
import { dist, safe } from '../client/world.js'
import { species } from '../client/depths.js'
import { samePlane } from './instances.js'
import { pursue } from './pursuit.js'

function leashReached(m) {
  const limit = m.instance ? 40 : m.chase.tier >= 3 ? 42 : m.level === 1 ? 46 : 78
  return dist(m, m.base) >= limit
}

function turnHome(m, locked = false) {
  m.homeward = { trail: m.chase.trail, locked }
  m.target = m.retaliation = m.chase = m.goal = null
}

// Keep a short route back around obstacles. Drop loops instead of retracing
// every lap when a player circles a monster.
export function rememberStep(m) {
  const trail = m.chase.trail
  if (trail.length && dist(m, trail.at(-1)) < 1) return
  const near = trail.findIndex((point) => dist(m, point) < 1)
  if (near >= 0) trail.length = near
  if (trail.length >= 128) trail.shift()
  trail.push({ x: m.x, z: m.z })
}

function wayHome(m) {
  const { trail } = m.homeward
  while (trail.length && dist(m, trail.at(-1)) < 0.4) trail.pop()
  return trail.at(-1) || m.base
}

// Measure the leash from the spawn to the monster. Crossing it forces a full
// return, while a voluntary retreat can be interrupted by a new direct attack.
export function returning(g, m, dt) {
  if (m.chase && leashReached(m)) turnHome(m, true)
  if (!m.homeward) return false
  if (dist(m, m.base) <= 1.5) {
    m.homeward = null
    return false
  }
  pursue(g, m, wayHome(m), null, dt * 5 * (m.slow > g.now ? 0.45 : 1))
  return true
}

export function lostTarget(g, m, lost, dt) {
  const { seen, until } = m.chase
  m.target = m.retaliation = null
  m.chase.rushAt = m.chase.rushEnd = 0
  // Only terrain grants a short search. Do not follow a hidden player, use
  // their new position to steer or attack through the obstruction.
  if (!lost || !samePlane(lost, m) || safe(lost) || lost.hidden > g.now ||
      g.now - seen.at >= (g.inWeather(m,lost) ? 1800 : 3000) || g.now >= until || (g.inWeather(m,lost) && clearShot(g, m, lost))) {
    turnHome(m)
  } else if (dist(m, seen) > 0.4) {
    rememberStep(m)
    const speed = species[m.type].speed || 3.5
    pursue(g, m, seen, null, dt * speed * (m.slow > g.now ? 0.45 : 1))
  }
}

export function chaseMove(m, q, d, now) {
  const c = m.chase
  const kind = species[m.type]
  const speed = kind.speed || 3.5
  rememberStep(m)
  const elapsed = now - c.seen.at
  const dx = q.x - c.seen.x, dz = q.z - c.seen.z
  c.seen = { x: q.x, z: q.z, at: now }
  const closing = d > (kind.range || 1.52)
  const pressed = c.tier && c.shots >= 2 && now < c.pressureUntil
  // Short, bounded projection from actual movement. Never steer on a stale
  // sample (a lost target, a jump or a tick delayed by more than 200 ms).
  if (c.tier) {
    const valid = elapsed > 0 && elapsed <= 200 && Math.hypot(dx, dz) <= elapsed * 0.012
    if (valid && c.tier >= 3 && (!c.track || now - c.track.at >= 300)) {
      c.previous = c.track
      c.track = c.seen
    } else if (!valid) c.previous = c.track = null
    c.vx = valid ? dx * 1000 / elapsed : 0
    c.vz = valid ? dz * 1000 / elapsed : 0
  }
  if (!closing || (m.slow > now && !pressed) || now >= c.pressureUntil) {
    c.rushAt = c.rushEnd = 0
    return { speed, dest: q }
  }

  const fast = !kind.range && speed >= 3.5
  const heavy = speed < 2.5
  const easy = m.level === 1
  const pace = pressed ? [0, 6.1, 6.6, 7, 7.3][c.tier] : easy ? 5 : heavy ? 4.7 : fast ? 6.5 : 6
  if (d >= (kind.range || 1.52) + 3 && !(m.rushReady > now) && c.pressureUntil > now + 850) {
    c.rushAt = now + 550 + Math.random() * 300
    // Allow time to close a bow shot too, but only under sustained fire.
    const extra = Math.min(1400, Math.max(0, d - 20) * 160)
    c.rushEnd = c.rushAt + (easy || heavy ? 1650 : fast ? 3000 + extra : 2400 + extra)
    // Keep recovery on the creature, even if a different player takes over.
    const rest = pressed && c.tier === 4 && m.phase >= 2 ? (m.phase === 3 ? 2400 : 3600) : 5000
    m.rushReady = c.rushEnd + rest + Math.random() * (rest < 5000 ? 1500 : 4000)
  }
  if (!(now >= c.rushAt && now < c.rushEnd)) {
    if (pressed && c.tier >= 2 && d > 2.5) {
      const t = Math.min(d / 14, c.tier >= 3 ? 0.62 : 0.38)
      return { speed: pace, dest: { x: q.x + c.vx * t, z: q.z + c.vz * t } }
    }
    return { speed: pace, dest: q }
  }

  // Commit to the last few metres. A well-timed sidestep can beat the rush.
  if (!c.aim || c.aim.until <= now) {
    const lead = elapsed > 0 && elapsed <= 200 && Math.hypot(dx, dz) <= elapsed * 0.01
      ? Math.min(300, d * 35) / elapsed : 0
    c.aim = { x: q.x + dx * lead, z: q.z + dz * lead, until: now + 300 }
  }
  return { speed: pressed && c.tier >= 2 ? 10 + c.tier : easy ? 8.3 : heavy ? 8.6 : fast ? 12 : 10.8, dest: c.aim }
}
