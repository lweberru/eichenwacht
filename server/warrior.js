import { arts, martialItems } from '../client/martial.js'
import { equipped } from '../client/equipment.js'
import { maxima, rank, weapons } from '../client/progression.js'
import { dist, clear, nearby, safe } from '../client/world.js'
import { sight, species } from '../client/depths.js'
import { samePlane } from './instances.js'
import { allied, friends } from './teams.js'
import { interruptWindUp, isPhasedBoss } from './techniques.js'
import { pursue } from './pursuit.js'

export function trialEquipment(p) {
  Object.assign(p.bag, { gold: 648, bow: 1, crossbow: 1, shield: 1, arrow: 40 })
  for (const key of Object.keys(martialItems)) p.bag[key] = /manual/i.test(key) ? 1 : 10
  Object.assign(p.skills, { blade: 65, archery: 20, crossbow: 20 })
}

export function startBook(p) {
  p.arts ??= []
  for (const id of ['N01', 'N02']) if (!p.arts.includes(id)) p.arts.push(id)
}

export const hasShield = p => !!equipped(p, 'shield') && weapons[p.weapon]?.group === 'melee'
export const boss = m => isPhasedBoss(m) || !!species[m.type]?.dungeonBoss
export const ordinary = m => !m.elite && !boss(m)
const living = p => p.hp > 0 && !p.death && !p.jail && !p.trip && !p.room
const joined = (g, p, q) => p === q || (g.arena ? allied(p, q) : friends(p, q))
const within = (p, q, r) => samePlane(p, q) && dist(p, q) <= r && sight(p, q)
const stances = new Set(['N02', 'N08', 'N14', 'N18', 'N21', 'N25'])
const fields = { N19: 'fearUntil', N18: 'fortressUntil', N25: 'avatarUntil', N10: 'stunnedUntil', N22: 'stunnedUntil' }

export function teamTarget(g, p, q, range) {
  const other = q && g.online.get(q.id)
  return !!other && q !== p && other.p === q && !other.away && !other.match && living(q) &&
    allied(p, q) && within(p, q, range)
}

// Forced motion stops at the last clear sample. Never move a combatant through
// a door, a protected boundary, a steep obstruction or deep water.
function displace(g, p, m, pull) {
  const d = dist(p, m)
  if (d < 0.01 || boss(m) || m.boat || m.mount || m.holding || m.type === 'guard') return 0
  let length = pull ? Math.max(0, d - 1.65) : 4
  if (m.elite) length *= 0.5
  if (m.name) length = Math.min(length, pull ? 6 : 2.5) * g.war.forceScale(m)
  const obstacles = nearby(m, g.db.homes, length + 1)
  const k = (pull ? 1 : -1) / d
  const dx = (p.x - m.x) * k, dz = (p.z - m.z) * k
  let moved = 0
  for (let i = 1, steps = Math.ceil(length / 0.15); i <= steps; i++) {
    const at = length * i / steps
    const point = { x: m.x + dx * at, z: m.z + dz * at }
    if (safe(point) || !clear(point, obstacles) || !sight(m, point)) break
    moved = at
  }
  if (moved) {
    m.x += dx * moved
    m.z += dz * moved
    if (m.name) g.war.recordForce(m)
  }
  return moved
}

// Effects refer to actual combatants, never to serialised player or spawn IDs.
// Only short control deadlines and movement flags are needed by the client.
export class WarriorEffects {
  list = []
  bleedBudget = new WeakMap()

  constructor(game) {
    this.g = game
  }
  get(id, target) {
    return this.list.find(e => e.id === id && e.target === target && e.until > this.g.now && !e.flash)
  }
  remove(test) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i]
      if (!test(e)) continue
      this.list.splice(i, 1)
      const key = fields[e.id]
      if (key && e.target[key] === e.until) delete e.target[key]
    }
  }
  clear(p, onlyStances = false) {
    this.remove(e => onlyStances ? e.source === p && stances.has(e.id) : e.target === p || e.source === p)
  }
  add(id, source, target, duration = arts[id].duration, data = {}) {
    const at = this.g.now
    const until = at + duration
    const old = this.get(id, target)
    if (!data.flash && old && id !== 'N01') {
      if (old.until >= until && (old.strength || 0) >= (data.strength || 0)) return false
      this.remove(e => e === old)
    }
    const effect = { id, source, target, at, until, instance: source.instance, ...data }
    this.list.push(effect)
    if (fields[id] && !data.flash) target[fields[id]] = until
    return true
  }
  flash(id, p, m, tick = false) {
    this.add(id, p, m, 380, { flash: true, tick })
  }
  view(p, near, actions) {
    for (const e of this.list) {
      const { id, source, target, at, until, point, tick } = e
      if (until <= this.g.now || (!near(point || target) && target !== p && source !== p)) continue
      if ((source !== p && source.invisibleUntil > this.g.now) ||
          (target !== p && target.invisibleUntil > this.g.now)) continue
      actions.push({ id, from: source.id, to: target.id, active: true, at, until,
        tick: tick || undefined, radius: arts[id].radius, x: point?.x, z: point?.z })
    }
  }
  banner(p) {
    return this.list.some(e => e.id === 'N24' && e.until > this.g.now && joined(this.g, p, e.source) &&
      within(e.point, p, arts.N24.radius))
  }
  power(p, pvp) {
    const shout = this.get('N13', p)
    const boost = (shout && joined(this.g, p, shout.source) ? 0.12 : 0) + (this.get('N25', p) ? 0.30 : 0)
    return 1 + Math.min(pvp ? 0.30 : 0.60, boost)
  }
  defense(p) {
    return 1 - (this.get('N05', p)?.strength || 0)
  }
  protection(e) {
    // Removing a shield during a stance must also remove its bonus.
    return e.shield && !hasShield(e.source) ? e.strength - 0.05 : e.strength
  }
  mitigation(p, protection, pvp) {
    let factor = protection
    for (const id of ['N02', 'N15', 'N18', 'N25']) {
      const e = this.get(id, p)
      if (e && (id !== 'N15' || allied(e.source, p))) factor *= 1 - this.protection(e)
    }
    if (this.banner(p)) factor *= 0.80
    return Math.max(pvp ? 0.55 : 0.30, factor)
  }
  healing(p, amount) {
    return this.get('N11', p) ? amount * 0.60 : amount
  }
  dodge(p, ranged, pvp) {
    if (!this.get('N14', p)) return false
    const chance = ranged ? (pvp ? 0.45 : 0.70) : 0.35
    if (this.g.attackRoll() >= chance) return false
    this.g.event(p, 'dodge', p)
    return true
  }
  // Split a resolved hit once. The protector does not forward it again.
  share(p, killer, damage) {
    const guard = this.get('N08', p)
    if (!guard || !teamTarget(this.g, guard.source, p, arts.N08.range) ||
        (killer?.name && !this.g.canPvP(killer, guard.source)) || safe(guard.source)) return damage
    const part = Math.min(guard.source.hp, Math.floor(damage * this.protection(guard)))
    if (part > 0) {
      this.g.support(guard.source, p, part)
      this.g.receive(guard.source, part, killer)
    }
    return damage - part
  }
  survive(p) {
    const e = this.get('N21', p)
    if (!e) return false
    this.remove(v => v === e)
    p.hp = Math.ceil(maxima(p).hp * 0.15)
    this.flash('N21', p, p, true)
    this.g.note(p, 'Letzter Widerstand hat dich gerettet.')
    return true
  }
  forceScale(p) {
    if (p.forceImmune > this.g.now) return 0
    return p.forceAgain > this.g.now ? 0.5 : 1
  }
  recordForce(p) {
    if (p.forceAgain > this.g.now) {
      p.forceImmune = this.g.now + 8000
      delete p.forceAgain
    } else p.forceAgain = this.g.now + 10000
  }
  release(p, will) {
    delete p.slow
    delete p.rootUntil
    this.remove(e => e.id === 'N19' && e.target === p)
    if (will) {
      this.remove(e => e.target === p && (e.id === 'N10' || e.id === 'N22'))
      delete p.stunnedUntil
      p.willUntil = this.g.now + 2000
    } else p.rootImmune = this.g.now + 3000
  }
  stun(id, p, m, ms) {
    const g = this.g
    if (boss(m) || m.stunnedUntil > g.now || m.willUntil > g.now || m.stunImmune > g.now) return false
    if (m.elite) ms /= 2
    if (m.name) {
      ms = Math.min(ms, id === 'N10' ? 1200 : 800)
      m.stunImmune = g.now + ms + 8000
      const session = g.online.get(m.id)
      if (session) {
        g.cancelArt(session, 'Betäubt.')
        delete session.pendingCast
        session.dx = session.dz = 0
        session.goal = null
      }
    } else interruptWindUp(g, m, p)
    return this.add(id, p, m, ms)
  }
  // Defensive, team and self-targeted actions never roll weapon accuracy.
  support(id, p, q) {
    const g = this.g
    const art = arts[id]
    const shield = hasShield(p)
    switch (id) {
      case 'N04':
        p.sp = Math.min(maxima(p).sp, p.sp + Math.round(maxima(p).sp * 0.30))
        this.flash(id, p, p)
        break
      case 'N09':
        this.release(p, false)
        this.add(id, p, p)
        break
      case 'N13':
        for (const ally of g.players) {
          if (!living(ally) || !joined(g, p, ally) || !within(p, ally, art.radius)) continue
          if (this.add(id, p, ally)) g.support(p, ally, 1)
        }
        break
      case 'N24':
        this.add(id, p, p, art.duration, { point: { x: p.x, z: p.z, instance: p.instance } })
        break
      default: {
        const base = { N02: 0.30, N08: 0.35, N15: 0.35, N18: 0.65, N25: 0.25 }[id] || 0
        const bonus = shield && ['N02', 'N08', 'N15', 'N18'].includes(id) ? 0.05 : 0
        this.add(id, p, q, art.duration, { strength: Math.round((base + bonus) * 100) / 100, shield: bonus > 0 })
        if (p !== q) g.support(p, q, 1)
      }
    }
  }
  onHit(a, p, m, dealt, normal) {
    const { id, art, mode } = a
    const g = this.g
    if (id === 'N20' && dealt > 0) {
      const hp = maxima(p).hp
      const heal = Math.min(hp - p.hp, this.healing(p, Math.min(dealt * 0.4, hp * (m.name ? 0.10 : 0.18))))
      p.hp += heal
      if (heal > 0) g.event(p, 'heal', p, Math.ceil(heal))
    }
    if (!living(m)) {
      if (id !== 'F12') this.flash(id, p, m)
      return true
    }
    switch (id) {
      case 'N01': {
        this.remove(e => e.id === id && e.source === p && e.target === m)
        const total = m.name ? Math.min(maxima(m).hp * 0.12, normal * art.bleed)
          : Math.round(normal * art.bleed * (boss(m) ? 0.8 : 1))
        this.add(id, p, m, 6000, { total, pulses: 0 })
        break
      }
      case 'N03':
        if (!(m.willUntil > g.now)) m.slow = Math.max(m.slow || 0, g.now + art.slow * (m.brace > g.now ? 0.5 : 1))
        break
      case 'N05':
        this.add(id, p, m, art.duration, { strength: 0.25 * (boss(m) ? 0.5 : m.elite ? 0.75 : 1) })
        break
      case 'N07':
      case 'N17': {
        const moved = displace(g, p, m, id === 'N17')
        this.flash(id, p, m)
        return moved > 0 || dealt > 0
      }
      case 'N10':
      case 'N22':
        this.stun(id, p, m, id === 'N22' ? 2000 : 1000 + rank(p, mode) * 20)
        break
      case 'N11':
        this.add(id, p, m)
        break
      case 'N19':
        if (m.name) {
          if (m.willUntil > g.now) return false
          m.slow = Math.max(m.slow || 0, g.now + 2000)
          this.add(id, p, m, 2000)
        } else {
          interruptWindUp(g, m, p)
          this.add(id, p, m)
        }
        break
      default:
        if (id !== 'F12' && id !== 'N16') this.flash(id, p, m)
    }
    return true
  }
  flee(m, dt) {
    if (!(m.fearUntil > this.g.now)) return false
    const e = this.get('N19', m)
    if (!e) return false
    pursue(this.g, m, e.source, null, dt * 4, true)
    return true
  }
  pulse(e) {
    const { source: p, target: m, total } = e
    const g = this.g
    if (m.name ? !g.canPvP(p, m) : !g.mobs.includes(m) || !g.hunts.canHit(p, m)) {
      this.remove(v => v === e)
      return
    }
    while (e.pulses < 6 && g.now >= e.at + (e.pulses + 1) * 1000 && living(m)) {
      const n = ++e.pulses
      let damage = Math.round(n * total / 6) - Math.round((n - 1) * total / 6)
      if (m.name) {
        const hp = maxima(m).hp
        let budget = this.bleedBudget.get(m)
        if (!budget || budget.until <= g.now) {
          budget = { left: Math.floor(hp * 0.05), until: g.now + 1000 }
          this.bleedBudget.set(m, budget)
        }
        damage = Math.min(damage, budget.left, Math.floor(hp * 0.12) - (e.spent || 0))
        budget.left -= damage
        e.spent = (e.spent || 0) + damage
      }
      if (damage <= 0) continue
      g.event(m, 'bleed', m, damage)
      g.hit(p, m, damage, false, false, true)
      this.flash('N01', p, m, true)
    }
  }
  tick() {
    const g = this.g
    if (!this.list.length) return
    this.remove(e => !living(e.source) || (!e.flash && !living(e.target)) ||
      g.online.get(e.source.id)?.match || e.source.instance !== e.instance || !samePlane(e.source, e.target) ||
      (stances.has(e.id) && weapons[e.source.weapon]?.group !== 'melee'))
    for (const e of this.list.filter(e => e.total && g.now >= e.at + (e.pulses + 1) * 1000)) this.pulse(e)
    this.remove(e => e.until <= g.now)
  }
}
