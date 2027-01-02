import { clearShot } from '../client/cover.js'
import { impactTime, arrowRelease, techniques } from '../client/combat.js'
import { dist, safe } from '../client/world.js'
import { concealed, detects } from './karma.js'
import { samePlane } from './instances.js'

// Only actual lateral displacement between release and impact matters.
// Ignore small corrections and point-blank shots. No client movement flags.
// Nominal m/s for estimating lead. Animation time includes the draw, so
// dividing range by that time would make a distant shot artificially fast.
const speedByShot = {
  arrow: 45,
  crossbow: 60,
  arcspark: 100, sting:40, splinter:40, ray:40, bloodreap:40,
  spark: 40,
  fire: 34,
  ice: 40,
  bolt: 100,
  chain: 100,
  drain: 40,
}

export function sidestepChance(origin, aim, target, ms, shot = 'arrow') {
  const x = aim.x - origin.x,
    z = aim.z - origin.z
  const range = Math.hypot(x, z)
  if (range <= 2 || ms <= 0) return 0
  const across = Math.abs(x * (target.z - aim.z) - z * (target.x - aim.x)) / range
  if (across <= 0.18) return 0
  const lateralSpeed = Math.min(9, (across * 1000) / ms)
  const flight = range / speedByShot[shot]
  // About a body radius is still a hit. Beyond that allow for tracking
  // and leading the shot. Preserve a chance to hit even at full sprint.
  const miss = Math.max(0, lateralSpeed * flight - 0.3)
  return Math.min(0.2, miss * 0.1)
}

// Never persist shots or trust client clocks. Keep the actual objects, not just
// IDs: a new wave, replacement spawn or new session must not inherit a hit.
export class Projectiles {
  pending = []
  sidestep = sidestepChance
  constructor(game) {
    this.g = game
  }
  launch(source, fx, target, motion, resolve, others = [], from = source) {
    const { g, sidestep } = this
    const drillSource=g.drillHit && g.drillAction?.(source)
    const launched = this.clock ? Math.max(this.clock(), g.now) : g.now
    const ms = impactTime(fx, motion)
    const origin = { x: from.x, z: from.z, instance: from.instance || null }
    const shooter = { x: source.x, z: source.z }
    const session = source.name && g.online.get(source.id)
    const profile = g.db.testProfiles?.[source.id]
    if (source.name) source.lastAttack = g.now
    const targets = [target, ...others]
    const pierce = motion && techniques[motion.weapon]?.[motion.slot]?.effect === 'pierce'
    const shot = fx === 'arrow' && motion?.weapon === 'crossbow' ? 'crossbow' : fx
    const direct =
      Object.hasOwn(speedByShot, shot) &&
      !techniques[motion?.weapon]?.[motion?.slot]?.area &&
      motion?.art !== 'F16'
    const far = pierce && Math.max(0.01, ...targets.map((m) => dist(origin, m)))
    g.event(from, fx, target, undefined, motion, ms)
    for (const m of targets) {
      const aim = { x: m.x, z: m.z }
      const victim = m.name && g.online.get(m.id)
      const delay = pierce
        ? Math.round(ms - (ms - arrowRelease(motion.ms)) * (1 - dist(origin, m) / far))
        : ms
      this.pending.push({
        at: launched + delay,
        apply() {
          if (
            (g.martial && !samePlane(origin, source)) ||
            source.hp <= 0 ||
            source.death ||
            dist(source, shooter) > 18
          )
            return
          if (source.name) {
            if (
              !session ||
              session.away ||
              session.match ||
              g.online.get(source.id) !== session ||
              g.db.testProfiles?.[source.id] !== profile ||
              source.room ||
              source.trip ||
              source.jail
            )
              return
          } else if (!g.mobs.includes(source)) return
          if (!m.id && !clearShot(g, origin, m, true)) return
          if (m.id) {
            if (
              m.hp <= 0 ||
              m.death ||
              dist(aim, m) > 16 ||
              (concealed(g, m) && !(source.name && detects(g, source, m))) ||
              !samePlane(origin, m) ||
              !clearShot(g, origin, m)
            )
              return
            if (m.type === 'dummy' && g.martial && !g.arena) return resolve(m)
            if (m.name) {
              if (!victim || victim.match || victim !== g.online.get(m.id) || m.jail || safe(m)) return
              if (source.name && !g.canPvP(source, m)) return
            } else if (m.holding) {
              if (!g.farms.target(source, m)) return
            } else if (m.type === 'guard') {
              if (!g.watch.target(source, m)) return
            } else if (!g.mobs.includes(m) || !g.hunts.canHit(source, m) || (safe(m) && !safe(aim))) return
            if (direct && m.type !== 'dummy') {
              const chance = sidestep(origin, aim, m, delay, shot)
              if (chance && g.attackRoll() < chance) {
                g.event(source, 'impact', aim, 0)
                if (source.name) g.note(source, 'Verfehlt.')
                return
              }
            }
          }
          if(drillSource)return g.drillImpact(source,drillSource,()=>resolve(m))
          resolve(m)
        },
      })
    }
  }
  tick() {
    if (!this.pending.length) return
    // Impacts may start a second flight (chain lightning).
    const queue = this.pending
    this.pending = []
    for (const shot of queue) {
      if (shot.at > this.g.now) this.pending.push(shot)
      else shot.apply()
    }
  }
}
