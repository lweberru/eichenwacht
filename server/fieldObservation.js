// Only observations and transient commands. Training stays in the isolated arena.
import { meditation } from '../client/vitals.js'
import { inputs, outputs } from './battleObservation.js'
import { maxima, rank } from '../client/progression.js'
import { clear, nearby } from '../client/world.js'
import { clearShot } from '../client/cover.js'

export const meditate = outputs
export const fieldInputs = inputs + 8
export const fieldOutputs = outputs + 1
export function canMeditate(g, s) {
  const { p } = s
  const mage = p.weapon === 'magic'
  return (
    mage &&
    !(p.cooldowns?.[meditation.key] > g.now) &&
    p.mp < maxima(p).mp &&
    p.hp > 0 &&
    !p.death &&
    !s.art &&
    !s.saddle &&
    !s.away &&
    !p.jail &&
    !p.trip &&
    !p.room &&
    !(p.stunnedUntil > g.now || p.silencedUntil > g.now || s.next > g.now)
  )
}

export function withMeditation(row, g, s) {
  const { p } = s
  const mage = p.weapon === 'magic'
  const allowed = canMeditate(g, s)
  const split = inputs - outputs + 1
  const x = [
    ...row.x.slice(0, split),
    mage ? rank(p, 'meditation') / 100 : 0,
    ...row.x.slice(split),
    Number(allowed),
  ]
  return {
    x,
    mask: [...row.mask, allowed],
    commands: [...row.commands, allowed ? { op: 'skill', skill: 'meditation' } : null],
  }
}

// Indices 91..96. Keep only team membership and local binary geometry.
// The two directions correspond to movement classes 2 and 3 relative to the foe.
export function withField(row, g, s, foe) {
  const full = withMeditation(row, g, s)
  const { p } = s
  const dx = foe.x - p.x,
    dz = foe.z - p.z,
    length = Math.hypot(dx, dz)
  const obstacles = nearby(p, g.db.homes)
  const side = (sign) => {
    if (!length) return [0, 0]
    const q = { x: p.x, z: p.z }
    for (let i = 1; i <= 5; i++) {
      q.x += (sign * 0.2 * dz) / length
      q.z -= (sign * 0.2 * dx) / length
      if (!clear(q, obstacles, 0.32, true)) return [0, 0]
    }
    return [1, Number(clearShot(g, q, foe))]
  }
  const [right, shotRight] = side(1),
    [left, shotLeft] = side(-1)
  full.x.splice(91, 0, Number(!!p.team), Number(clearShot(g, p, foe)), right, left, shotRight, shotLeft)
  return full
}
