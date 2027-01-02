import { clearShot } from '../client/cover.js'
import { attackFactor } from './runeCombat.js'
import { arts } from '../client/martial.js'
import { species, sight } from '../client/depths.js'
import { maxima } from '../client/progression.js'
import { clear, dist, nearby, safe } from '../client/world.js'
import { samePlane } from './instances.js'
import { invisible } from './karma.js'
import { angry } from './taming.js'
import { boss } from './warrior.js'
import { versusPlayer } from './combat.js'

import { mastery, actionPower, trapRadius } from '../client/masteries.js'
import {prime} from './masteryEffects.js'
const trap = id => id === 'F04' || id === 'F17' || id === 'F22'
const status = { F17: 'smokeUntil', F18: 'suppressedUntil', F21: 'cloudUntil', F22: 'caltropsUntil' }
const ready = (g, p) => {
  const s = g.online.get(p.id)
  return s?.p === p && !s.away && !s.match && p.hp > 0 && !p.room && !p.death && !p.trip && !p.jail
}

// Clip the actual walking segment to the circle, including the frame of entry/exit.
function walked(f, a, b) {
  const length = dist(a, b)
  if (!length || dist(f, b) > f.radius + length) return 0
  const dx = (b.x - a.x) / length, dz = (b.z - a.z) / length
  const projection = (f.x - a.x) * dx + (f.z - a.z) * dz
  const offset = (f.x - a.x) * dz - (f.z - a.z) * dx
  const half = Math.sqrt(Math.max(0, f.radius ** 2 - offset ** 2))
  return Math.max(0, Math.min(length, projection + half) - Math.max(0, projection - half))
}

export class HunterFields {
  active = []
  constructor(game) {
    this.g = game
  }
  check(p, id, point) {
    const o = id === 'F04' ? p : point
    if (!Number.isFinite(o?.x) || !Number.isFinite(o?.z) || dist(p, o) > (arts[id].range || 0) + 1e-6 ||
        p.room || safe(o) || !clearShot(this.g, p, o) || !clear(o, nearby(o, this.g.db.homes), 0.15))
      return 'Hier kannst du diese Kampfkunst nicht einsetzen.'
    if (!trap(id)) return
    const mine = this.active.filter(f => f.owner === p && trap(f.id) && this.live(f))
    if (mine.length >= 3) return 'Du hast schon drei aktive Fallen.'
    if (id === 'F04' && mine.filter(f => f.id === id).length >= 2)
      return 'Du hast schon zwei aktive Fangschlingen.'
  }
  live(f) {
    return f.until > this.g.now && ready(this.g, f.owner) &&
      (f.owner.instance || null) === f.instance && samePlane(f.owner, f)
  }
  place(p, id, point, normal, focus, step, credit, mode = p.weapon) {
    const g = this.g, art = arts[id], at = g.now
    const { x, z } = id === 'F04' ? p : point
    const training = trap(id) || id === 'F21' ? mastery(p, 'trapper') : 0
    const armed = id === 'F04' || id === 'F17' || (id === 'F22' && training >= 10)
    const duration = armed ? arts.F04.duration : id === 'F18' ? art.interval : art.duration
    const radius = art.radius * trapRadius(training) + (id === 'F17' && training >= 50 ? 0.3 : 0)
    const power = actionPower(p, id)
    const f = { id, owner: p, mode, instance: p.instance || null, x, z, radius, power,
      at, until: at + duration, normal: normal * power, armed, training, step, focus: g.online.get(focus)?.p,
      occupants: [], credit, distances: id === 'F22' ? new WeakMap() : null }
    if (!this.live(f)) return
    // Each landed arrow supplies one quarter of covering fire. Interruption
    // therefore cannot leave a full five seconds of free suppression.
    if (id === 'F18') this.remove(old => old.owner === p && old.id === id)
    this.active.push(f)
    if (!armed) this.update(f)
    else if (id === 'F22' && this.targets(f).length) {
      // Dropping spikes on an occupied spot creates an ordinary field, not an instant bomb.
      f.armed = false
      f.until = at + art.duration
      this.update(f)
    }
  }
  train(f) {
    f.credit?.()
    f.credit = null
  }
  remove(test) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const f = this.active[i]
      if (!test(f)) continue
      this.active.splice(i, 1)
      this.setOccupants(f, [])
    }
  }
  clear(p) {
    this.remove(f => f.owner === p)
    for (const f of this.active) {
      if (f.occupants.includes(p)) this.setOccupants(f, f.occupants.filter(m => m !== p))
      if (f.focus === p) f.focus = null
    }
  }
  setOccupants(f, targets) {
    const key = status[f.id]
    if (!key) return
    const old = f.occupants
    f.occupants = targets
    for (const m of old) {
      if (targets.includes(m) || m[key] !== f.until) continue
      delete m[key]
      for (const other of this.active)
        if (other.id === f.id && other.occupants.includes(m)) m[key] = Math.max(m[key] || 0, other.until)
    }
    if (targets.length) this.train(f)
    for (const m of targets) m[key] = Math.max(m[key] || 0, f.until)
  }
  hostile(f, m) {
    const g = this.g, p = f.owner
    if (m.hp <= 0 || !samePlane(f, m) || safe(m) || !clearShot(this.g, f, m)) return false
    if (m.name) return (g.arena || f.focus === m) && ready(g, m) && g.canPvP(p, m, true)
    return !g.arena && (species[m.type]?.dmg || angry(m, p, g.now)) && g.hunts.canHit(p, m)
  }
  targets(f, radius = f.radius) {
    const g = this.g
    const inside = m => Math.abs(f.x - m.x) <= radius && Math.abs(f.z - m.z) <= radius &&
      dist(f, m) <= radius && this.hostile(f, m)
    if (g.arena) return g.players.filter(inside)
    const foes = g.mobs.filter(inside)
    if (f.focus && inside(f.focus)) foes.push(f.focus)
    return foes
  }
  springSpikes(f, m) {
    const g = this.g
    f.armed = false
    f.at = g.now
    f.until = g.now + arts.F22.duration
    if (f.training < 50) return
    const raw = Math.round(f.normal * 1.8 * attackFactor(f.owner, m))
    const damage = m.name ? Math.min(raw, Math.floor(maxima(m).hp * 0.12)) : raw
    this.train(f)
    prime(f.owner, 'trapper', g.now, m)
    g.hit(f.owner, m, damage, false, false, true, f.mode)
  }
  tick() {
    if (!this.active.length) return
    this.remove(f => !this.live(f))
    for (const f of [...this.active]) {
      if (!this.live(f)) continue
      if (f.armed) {
        if (f.id === 'F22') {
          const [victim] = this.targets(f)
          if (victim) {
            this.springSpikes(f, victim)
            this.update(f)
          }
          continue
        }
        const [m] = this.targets(f, arts.F04.radius * trapRadius(f.training))
        if (!m) continue
        prime(f.owner,'trapper',this.g.now,m)
        if (f.id === 'F04') {
          const duration = m.name ? (f.training >= 75 ? 2300 : 2000) : 4000
          const stunned = f.training >= 25 && this.g.war.stun(f.id, f.owner, m, duration)
          if (stunned || this.g.war.root(f.owner, m, f.id, 4000)) {
            this.g.war.combos.open(f.owner, f.id, m, f.book)
            this.train(f)
          }
          this.remove(other => other === f)
          continue
        }
        this.g.war.combos.open(f.owner, f.id, undefined, f.book)
        f.armed = false
        f.at = this.g.now
        f.until = f.at + arts.F17.duration
      }
      this.update(f)
    }
  }
  update(f) {
    const g = this.g, id = f.id
    const pulse = id === 'F18' ? f.step : 1 + Math.floor((g.now - f.at) / 1000)
    if (id === 'F24' && f.last === pulse) return
    const targets = this.targets(f)
    this.setOccupants(f, id === 'F22' ? targets.filter(m => !(m.willUntil > g.now)) : targets)
    if (f.last === pulse || (id !== 'F18' && id !== 'F21' && id !== 'F24')) return
    f.last = pulse // Missed seconds never deal catch-up damage after a server stall.
    const art = arts[id], count = id === 'F18' ? art.hits : art.duration / 1000
    for (const m of targets) {
      let total = f.normal * attackFactor(f.owner,m) * (id === 'F18' ? 1.75 : id === 'F21' ? 2.4 : 4.2)
      if (m.name) {
        const cap = id === 'F18' ? 0.35 : 0.12
        const lock = (id === 'F18' ? art.duration : art.windup) + art.recovery
        total = Math.min(total, Math.floor(maxima(m).hp * cap), versusPlayer(f.normal, 950, false, lock))
      } else if (id !== 'F18' && boss(m)) total *= 0.8
      let damage = Math.round(pulse * total / count) - Math.round((pulse - 1) * total / count)
      if (pulse===1 && id==='F21' && f.training>=75)damage=Math.round(damage*1.05)
      if (m.name && id !== 'F18') damage = g.war.dotDamage(f.owner, m, id, damage)
      if (damage > 0) {
        this.train(f)
        g.hit(f.owner, m, damage, false, false, true, f.mode)
      }
    }
  }
  // Called exclusively for walking, never for a push, pull or teleport.
  moved(m, from) {
    for (const f of this.active) {
      if (f.id !== 'F22') continue
      const meters = walked(f, from, m)
      if (!meters || !this.live(f) || !this.hostile(f, m)) continue
      if (f.armed) {
        this.springSpikes(f, m)
        if (m.hp <= 0) continue
      }
      const before = f.distances.get(m) || 0
      if(!before)prime(f.owner,'trapper',this.g.now,m)
      const hp = m.name && maxima(m).hp
      const cost = d => hp ? Math.floor(hp * Math.min(0.10, 0.015 * d * f.power)) : Math.round(f.normal * Math.min(1.8, 0.18 * d))
      const damage = cost(before + meters) - cost(before)
      f.distances.set(m, before + meters)
      if (damage > 0) {
        this.train(f)
        this.g.hit(f.owner, m, damage, false, false, true, f.mode)
      }
    }
  }
  spotted(p, f) {
    return p.scoutUntil > this.g.now && dist(p, f) <= 18 && samePlane(p, f) && sight(p, f)
  }
  scout(p) {
    return this.active.filter(f => trap(f.id) && (f.armed || f.id === 'F22') && this.live(f) && this.spotted(p, f))
      .map(({ x, z }) => ({ x, z, trap: true }))
  }
  view(p, near, actions) {
    for (const f of this.active) {
      if (!this.live(f) || !near(f) || !samePlane(p, f) || !sight(p, f)) continue
      const { id, owner, at, until, x, z, radius, armed } = f
      if (armed && owner !== p && !this.spotted(p, f)) continue
      const from = owner === p || (!armed && !invisible(owner, this.g.now)) ? owner.id : undefined
      actions.push({ id, from, to: from, at, until, x, z, radius, active: true, armed: armed || undefined })
    }
  }
}
