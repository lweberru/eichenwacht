import { clearShot } from '../client/cover.js'
import { impactTime, arrowRelease, techniques } from '../client/combat.js'
import { dist, safe } from '../client/world.js'
import { concealed, detects } from './karma.js'
import { samePlane } from './instances.js'

// Never persist shots or trust client clocks. Keep the actual objects, not just
// IDs: a new wave, replacement spawn or new session must not inherit a hit.
export class Projectiles {
  pending = []
  constructor(game) {
    this.g = game
  }
  launch(source, fx, target, motion, resolve, others = [], from = source) {
    const g = this.g
    const launched = this.clock ? Math.max(this.clock(), g.now) : g.now
    const ms = impactTime(fx, motion)
    const origin = { x: from.x, z: from.z, instance: from.instance || null }
    const shooter = { x: source.x, z: source.z }
    const session = source.name && g.online.get(source.id)
    const profile = g.db.testProfiles?.[source.id]
    if (source.name) source.lastAttack = g.now
    const targets = [target, ...others]
    const pierce = motion && techniques[motion.weapon]?.[motion.slot]?.effect === 'pierce'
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
          if ((g.martial && !samePlane(origin, source)) || source.hp <= 0 || source.death || dist(source, shooter) > 18) return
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
            } else if (!g.mobs.includes(m) || !g.hunts.canHit(source, m) || (safe(m) && !safe(aim)))
              return
          }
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
