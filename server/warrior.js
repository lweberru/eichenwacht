import { disruptsFocus } from '../client/combat.js'
import { inWeather } from './regionalWeather.js'
import { record as battleNote } from './battleNotes.js'
import { clearShot } from '../client/cover.js'
import { boostDuration, hinder } from './runeCombat.js'
import { ArtCombos } from './combos.js'
import { arts, martialItems, starterSupplies, starterSalts } from '../client/martial.js'
import { equipped } from '../client/equipment.js'
import { maxima, rank, weapons } from '../client/progression.js'
import { dist, clear, nearby, safe } from '../client/world.js'
import { sight, species } from '../client/depths.js'
import { samePlane } from './instances.js'
import { allied, friends } from './teams.js'
import { interruptWindUp, isPhasedBoss } from './techniques.js'
import { concealed, detects } from './karma.js'
import { pursue } from './pursuit.js'

import { mastery, actionPower, guardProtection, shotBonus } from '../client/masteries.js'
export function trialEquipment(p) {
  Object.assign(p.bag, { gold: 1286, bow: 1, crossbow: 1, shield: 1, arrow: 40 })
  for (const key of Object.keys(martialItems)) p.bag[key] = /manual/i.test(key) ? 1 : 10
  Object.assign(p.skills, { blade: 65, archery: 65, crossbow: 65 })
}

export function startBook(p) {
  p.bossMarks ??= 0
  if (!p.artSupplies) p.artSupplies = { ...starterSupplies }
  else if (!p.saltsGranted) Object.assign(p.artSupplies, starterSalts)
  p.saltsGranted = true
  p.arts ??= []
  for (const id of ['N01', 'N02', 'F01', 'F02']) if (!p.arts.includes(id)) p.arts.push(id)
}

export const hasShield = p => !!equipped(p, 'shield') && weapons[p.weapon]?.group === 'melee'
export const boss = m => isPhasedBoss(m) || !!species[m.type]?.dungeonBoss
export const ordinary = m => !m.elite && !boss(m)
const living = p => p.hp > 0 && !p.death && !p.jail && !p.trip && !p.room
const joined = (g, p, q) => p === q || (g.arena ? allied(p, q) : friends(p, q))
const within = (p, q, r) => samePlane(p, q) && dist(p, q) <= r && sight(p, q)
const stances = new Set(['N02', 'N08', 'N14', 'N18', 'N21', 'N25'])
const hunterStances = new Set(['F02', 'F15', 'F25'])
const fields = { F02: 'windUntil', F15: 'scoutUntil', F25: 'falconUntil', F14: 'silencedUntil',
  F04: 'rootUntil', F08: 'rootUntil', N19: 'fearUntil', N18: 'fortressUntil', N25: 'avatarUntil', N10: 'stunnedUntil', N22: 'stunnedUntil' }

export function teamTarget(g, p, q, range) {
  const other = q && g.online.get(q.id)
  return !!other && q !== p && other.p === q && !other.away && !other.match && living(q) &&
    allied(p, q) && within(p, q, range)
}

// Forced motion stops at the last clear sample. Never move a combatant through
// a door, a protected boundary, a steep obstruction or deep water.
function displace(g, p, m, id) {
  const pull = id === 'N17'
  const distance = id === 'F13' ? 5 : 4
  const d = dist(p, m)
  if (d < 0.01 || m.willUntil > g.now || boss(m) || m.boat || m.mount || m.holding || m.type === 'guard') return 0
  let length = pull ? Math.max(0, d - 1.65) : distance
  if (m.elite) length *= 0.5
  if (m.name) length = Math.min(length, pull ? 6 : id === 'F13' ? 5 : 2.5) * g.war.forceScale(m)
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
  dotBudget = new WeakMap()

  constructor(game) {
    this.g = game
    this.combos = new ArtCombos(game)
  }
  comboView(p) {
    return this.combos.view(p)
  }
  get(id, target) {
    return this.list.find(e => e.id === id && e.target === target && e.until > this.g.now && !e.flash)
  }
  remove(test) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i]
      if (!test(e)) continue
      this.list.splice(i, 1)
      const key = e.stun ? 'stunnedUntil' : fields[e.id]
      if (key && e.target[key] === e.until) delete e.target[key]
    }
  }
  clear(p, onlyStances = false) {
    if (!onlyStances) this.combos.clear(p)
    this.remove(e => onlyStances ? e.source === p && stances.has(e.id) : e.target === p || e.source === p)
  }
  add(id, source, target, duration = arts[id].duration, data = {}) {
    const at = this.g.now
    const until = at + duration
    const old = id === 'F04'
      ? this.list.find(e => e.id === id && e.target === target && !!e.stun === !!data.stun && e.until > at)
      : this.get(id, target)
    if (!data.flash && old && !data.total && id !== 'F05') {
      if (old.until >= until && (old.strength || 0) >= (data.strength || 0)) return false
      this.remove(e => e === old)
    }
    const effect = { id, source, target, at, until, instance: source.instance, ...data }
    this.list.push(effect)
    const key = data.stun ? 'stunnedUntil' : fields[id]
    if (key && !data.flash) target[key] = until
    return true
  }
  flash(id, p, m, tick = false, contact) {
    this.add(id, p, m, 380, { flash: true, tick, contact })
  }
  view(p, near, actions) {
    for (const e of this.list) {
      // Ice is rendered via visibleFrost, not as a martial art.
      if (e.id === 'ice') continue
      const { id, source, target, at, until, point, tick } = e
      if (until <= this.g.now || (!near(point || target) && target !== p && source !== p)) continue
      if ((source !== p && concealed(this.g, source) && !detects(this.g, p, source)) ||
          (target !== p && concealed(this.g, target) && !detects(this.g, p, target))) continue
      actions.push({ id, from: source.id, to: target.id, active: true, at, until,
        ...e.contact, tick: tick || undefined, radius: e.radius??arts[id].radius, x: point?.x, z: point?.z })
    }
  }
  covers(e, p) {
    return e.id === 'N24' && e.until > this.g.now && joined(this.g, p, e.source) &&
      within(e.point, p, e.radius??arts.N24.radius)
  }
  banner(p) {
    return this.list.some(e => this.covers(e, p))
  }
  marked(p, m) {
    return this.list.some(e => e.id === 'F05' && e.source === p && e.target === m && e.until > this.g.now)
  }
  power(p, pvp, target, opening = false, bonus = 0) {
    const shout = this.get('N13', p)
    const boost = (shout && joined(this.g, p, shout.source) ? 0.12 : 0) + (this.get('N25', p) ? 0.30 : 0)
    const marked = target && this.marked(p, target)
    let training = 0
    if (target) {
      // Only direct shots pass a target. Multiple triggers never count twice.
      if (opening || marked || dist(p, target) >= 12) training += mastery(p, 'sniper')
      const now = this.g.now
      const trapper = mastery(p, 'trapper')
      if (trapper && (target.cloudUntil > now || target.smokeUntil > now || target.caltropsUntil > now ||
          target.slow > now || target.rootUntil > now || target.stunnedUntil > now ||
          this.list.some(e => e.id === 'F07' && e.total > 0 && e.source === p && e.target === target && e.until > now)))
        training += trapper
    }
    return 1 + shotBonus(training) + Math.min(pvp ? 0.30 : 0.60, boost + bonus +
      (marked ? 0.15 : 0) + (opening ? (pvp ? 0.12 : 0.25) : 0))
  }
  defense(p) {
    return 1 - Math.max(this.get('N05', p)?.strength || 0, this.get('F11', p)?.strength || 0)
  }
  protection(e) {
    // Removing a shield during a stance must also remove its bonus.
    return e.shield && !hasShield(e.source) ? e.strength - 0.05 : e.strength
  }
  mitigation(p, protection, pvp) {
    // A defensive training plan only protects while wielding a melee weapon.
    let factor = protection * (1 - guardProtection(mastery(p, 'guard')))
    for (const id of ['N02', 'N15', 'N18', 'N25']) {
      const e = this.get(id, p)
      if (e && (id !== 'N15' || allied(e.source, p))) factor *= 1 - this.protection(e)
    }
    if (this.banner(p)) factor *= 0.80
    return Math.max(pvp ? 0.55 : 0.30, factor)
  }
  healing(p, amount) {
    const wound = this.get('N11', p)
    if (wound && !p.name) return amount * (1 - wound.strength)
    return wound || p.cloudUntil > this.g.now ? amount * 0.65 : amount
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
      const factor = guard.braced ? (killer?.name ? 0.92 : 0.85) : 1
      this.g.receive(guard.source, Math.round(part * factor), killer, ['tactics'])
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
    delete p.frostUntil
    delete p.rootUntil
    delete p.caltropsUntil
    this.remove(e => ['N19', 'F04', 'F08'].includes(e.id) && !e.stun && e.target === p)
    if (will) {
      this.remove(e => e.target === p && e.stun)
      delete p.stunnedUntil
      p.willUntil = this.g.now + 2000
    } else p.rootImmune = this.g.now + 3000
  }
  root(p, m, id, ms) {
    const now = this.g.now
    if (boss(m) || m.willUntil > now || m.rootImmune > now || m.rootUntil > now) return false
    if (m.elite) ms /= 2
    if (m.name) {
      ms = Math.min(ms, id === 'F04' ? 1800 : 1500) * this.forceScale(m)
      if (!ms) return false
      this.recordForce(m)
      const s = this.g.online.get(m.id)
      if (s) {
        if (s.art?.end) this.g.cancelArt(s, 'Gefesselt.')
        s.dx = s.dz = 0
        s.goal = null
      }
    }
    return this.add(id, p, m, hinder(m,ms))
  }
  stun(id, p, m, ms) {
    const g = this.g
    if (boss(m) || m.stunnedUntil > g.now || m.willUntil > g.now || m.stunImmune > g.now) return false
    const guard = id === 'F04' || id === 'ice' ? 0 : mastery(p, 'guard')
    const bonus = guard >= 75 ? 600 : guard >= 25 ? 400 : 0
    if (m.name && id !== 'F04') ms = Math.min(ms, id === 'N10' ? 1600 : 1200)
    ms += bonus
    if (m.elite) ms /= 2
    if (m.name) {
      m.stunImmune = g.now + ms + 8000
      const session = g.online.get(m.id)
      if (session) {
        g.cancelArt(session, 'Betäubt.')
        delete session.pendingCast
        session.dx = session.dz = 0
        session.goal = null
      }
    } else interruptWindUp(g, m, p)
    return this.add(id, p, m, ms, { stun: true })
  }
  // Defensive, team and self-targeted actions never roll weapon accuracy.
  support(id, p, q, combo = {}) {
    const g = this.g
    const art = arts[id]
    const shield = hasShield(p)
    switch (id) {
      case 'F09':
        delete p.slow
        delete p.frostUntil
        delete p.caltropsUntil
        this.flash(id, p, p)
        break
      case 'F19': {
        const stealth = rank(p, 'stealth')
        p.cloakUntil = g.now + Math.round((g.arena || p.duelUntil > g.now ? 8000 + 40 * stealth : 15000 + 100 * stealth) * actionPower(p, id))
        this.combos.open(p, id)
        const owner = g.online.get(p.id)
        this.flash(id, p, p)
        owner.pet = null
        owner.run = false
        break
      }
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
          if (this.add(id, p, ally, boostDuration(p,ally,art.duration))) g.support(p, ally, 1)
        }
        break
      case 'N24':
        this.add(id, p, p, art.duration, { radius:art.radius+(mastery(p,'guard')>=75?0.5:0), point: { x: p.x, z: p.z, instance: p.instance } })
        break
      default: {
        const base = { N02: 0.30, N08: 0.35, N15: 0.35, N18: 0.65, N25: 0.25 }[id] || 0
        const bonus = shield && ['N02', 'N08', 'N15', 'N18'].includes(id) ? 0.05 : 0
        const applied = this.add(id, p, q, boostDuration(p,q,art.duration+(id==='N02'&&mastery(p,'guard')>=10?300:0)), {
          strength: Math.round((base + bonus) * 100) / 100, shield: bonus > 0, braced: combo.N02,
        })
        if (applied && id === 'N02') this.combos.open(p, id)
        if (applied && id === 'F02' && combo.F17) {
          delete p.slow
          delete p.frostUntil
          delete p.caltropsUntil
          this.remove(e => e.id === 'N19' && e.target === p)
        }
        if (p !== q) g.support(p, q, 1)
      }
    }
  }
  onHit(a, p, m, dealt, normal, contact) {
    const { id, art, mode, combo = {} } = a
    const g = this.g
    if (id === 'N20' && dealt > 0) {
      const hp = maxima(p).hp
      const bonus = combo.N01 ? (m.name ? 1.12 : 1.25) : 1
      const heal = Math.min(hp - p.hp, this.healing(p, Math.min(dealt * 0.4 * bonus, hp * (m.name ? 0.10 : 0.18))))
      battleNote(this.g,p,'healed',heal)
      p.hp += heal
      if (heal > 0) {
        contact = { healed: true }
        g.event(p, 'heal', p, Math.ceil(heal))
      }
    }
    if (!living(m)) {
      if (id !== 'F12') this.flash(id, p, m, false, contact)
      return true
    }
    if (m.name && dealt > 0 && disruptsFocus(id)) g.disruptFocus(m, id)
    switch (id) {
      case 'F08':
        if (this.root(p, m, id, 3000)) this.combos.open(p, id, m, a.book)
        break
      case 'F14': {
        if (boss(m)) break
        const session = g.online.get(m.id)
        if (session) {
          g.cancelArt(session, 'Störschuss.')
          delete session.pendingCast
        } else interruptWindUp(g, m, p)
        this.add(id, p, m)
        break
      }
      case 'F03':
      case 'F07':
      case 'N01': {
        const chance = combo.F08 ? (m.name ? 0.9 : 1) : 0.75
        if (id === 'F03' && chance < 1 && (g.statusRoll?.() ?? Math.random()) >= chance) break
        const base = normal * (art.bleed || art.dot)
        this.remove(e => e.id === id && e.source === p && e.target === m)
        const total = m.name ? Math.min(maxima(m).hp * 0.12, base)
          : Math.round(base * (boss(m) ? 0.8 : 1))
        this.add(id, p, m, art.duration || 6000, { total, pulses: 0 })
        if (id !== 'F03' && total > 0) this.combos.open(p, id, m, a.book)
        break
      }
      case 'F10': {
        const poison = combo.F07 && dealt > 0 && this.list.find(e => e.id === 'F07' && e.total &&
          e.source === p && e.target === m && e.until > g.now)
        if (poison) {
          const extra = m.name ? 1500 : 3000
          poison.until = Math.min(poison.at + arts.F07.duration + extra, poison.until + extra / art.hits)
        }
        this.flash(id, p, m)
        break
      }
      case 'N03':
        if (dealt > 0 && !m.name && ordinary(m)) this.combos.open(p, id, m, a.book)
        this.flash(id, p, m)
        if (!(m.willUntil > g.now)) m.slow = Math.max(m.slow || 0, g.now + hinder(m, art.slow * (m.brace > g.now ? 0.5 : 1)))
        break
      case 'F11':
      case 'N05':
        if (this.add(id, p, m, art.duration, { strength: 0.25 * (boss(m) ? 0.5 : m.elite ? 0.75 : 1) }) &&
            id === 'N05') this.combos.open(p, id, m, a.book)
        break
      case 'F13':
      case 'N07':
      case 'N17': {
        const moved = displace(g, p, m, id)
        if (id === 'N07' && moved > 0) this.combos.open(p, id, m, a.book, moved)
        this.flash(id, p, m)
        return moved > 0 || dealt > 0
      }
      case 'N10':
      case 'N22':
        this.stun(id, p, m, id === 'N22' ? 2000 : 1000 + rank(p, mode) * 20 +
          (combo.N03 && !m.name && ordinary(m) ? 500 : 0))
        break
      case 'N11':
        this.add(id, p, m, art.duration, { strength: m.name ? 0.35 : g.woundStrength?.(p, m) ?? 0.40 })
        break
      case 'N19':
        if (m.name) {
          if (m.willUntil > g.now) return false
          m.slow = Math.max(m.slow || 0, g.now + hinder(m,2000))
          this.add(id, p, m, 2000)
        } else {
          interruptWindUp(g, m, p)
          this.add(id, p, m)
        }
        break
      default:
        if (id !== 'F12' && id !== 'N16') this.flash(id, p, m, false, contact)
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
  // Share one health budget across wounds, poison and fire. A cloud and
  // a poisoned arrow from the same archer cannot both tick in one second.
  dotDamage(p, m, id, damage) {
    let budget = this.dotBudget.get(m)
    if (!budget || budget.until <= this.g.now) {
      budget = { left: Math.floor(maxima(m).hp * 0.05), until: this.g.now + 1000, sources: {} }
      this.dotBudget.set(m, budget)
    }
    const kind = id === 'F21' ? 'F07' : id === 'F24' ? 'F03' : id
    const sources = budget.sources[kind] ??= new Set()
    if (sources.has(p) || sources.size >= 2) return 0
    sources.add(p)
    const allowed = Math.min(damage, budget.left)
    budget.left -= allowed
    return allowed
  }
  pulse(e) {
    const { source: p, target: m, total } = e
    const g = this.g
    if (m.name ? !g.canPvP(p, m, true) : !g.mobs.includes(m) || !g.hunts.canHit(p, m)) {
      this.remove(v => v === e)
      return
    }
    // Extra poison time keeps the original potency. Resolve fractional
    // seconds at expiration, without bypassing the PvP lifetime budget.
    const ticks = (e.until - e.at) / 1000
    const rate = total / ((arts[e.id].duration || 6000) / 1000)
    while (e.pulses < ticks && g.now >= Math.min(e.until, e.at + (e.pulses + 1) * 1000) && living(m)) {
      const previous = e.pulses
      e.pulses = Math.min(ticks, previous + 1)
      let damage = Math.round(e.pulses * rate) - Math.round(previous * rate)
      if (m.name) {
        const hp = maxima(m).hp
        damage = this.dotDamage(p, m, e.id, Math.min(damage, Math.floor(hp * 0.12) - (e.spent || 0)))
        e.spent = (e.spent || 0) + damage
      }
      if (damage <= 0) continue
      g.event(m, e.id === 'F03' ? 'burn' : e.id === 'F07' ? 'poison' : 'bleed', m, damage)
      g.hit(p, m, damage, false, false, true)
      this.flash(e.id, p, m, true)
    }
  }
  tick() {
    const g = this.g
    if (!this.list.length) return
    this.remove(e => !living(e.source) || (!e.flash && !living(e.target)) ||
      g.online.get(e.source.id)?.match || e.source.instance !== e.instance || !samePlane(e.source, e.target) ||
      (e.id === 'F05' && (!within(e.source, e.target, g.viewRange(e.source)) || !inWeather(g,e.source,e.target) || !clearShot(g, e.source, e.target) ||
        (concealed(g, e.target) && !detects(g, e.source, e.target)))) ||
      (hunterStances.has(e.id) && weapons[e.source.weapon]?.group !== 'ranged') ||
      (stances.has(e.id) && weapons[e.source.weapon]?.group !== 'melee'))
    for (const e of this.list.filter(e => e.total && g.now >= Math.min(e.until, e.at + (e.pulses + 1) * 1000))) this.pulse(e)
    this.remove(e => e.until <= g.now)
  }
}
