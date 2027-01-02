import { flying } from '../client/flight.js'
import { singleReach, groupReach, prayerRadius } from '../client/arcana.js'
import { offensiveBonus, pvpTick, pvpAttack, pvpShot } from '../client/pvpMagic.js'
import { rememberEnemy, startAutoRecovery } from './autoAttack.js'
import { clearShot } from '../client/cover.js'
import { inFront, shotHeading } from '../client/facing.js'
import { activeStone } from '../client/gear.js'
import { attackFactor, boostDuration, frostSlow, hinder } from './runeCombat.js'
import {
  accuracy, attackCost, maneuverSeconds,
  impactTime,
  techniqueRange,
  timing,
  wears,
  weaponKey,
  thresholdWear,
  techniques,
  remaining,
  thresholds,
  rollDamage,
} from '../client/combat.js'
import { groupPractice } from './practice.js'
import { weapons, rank, train, maxima } from '../client/progression.js'
import { reconcile, armament } from '../client/equipment.js'
import { dist, safe, clear, nearby } from '../client/world.js'
import { swimming } from '../client/land.js'
import { species } from '../client/depths.js'
import { highGround } from '../client/relief.js'
import { allied, friends } from './teams.js'
import { freeCombat } from './testProfile.js'
import {lightHeal} from './masteryEffects.js'
import { healingPower } from '../client/vitals.js'
import { sameArea, samePlane } from './instances.js'
import { activeEnchants } from '../client/enchanting.js'
import { weaponAttackElement, elementMultiplier, applyElementStatus } from '../client/affinity.js'
import { darknessCombat } from '../client/exploration.js'
import { paySupplies, practiceTarget, recordPractice } from './academy.js'
import { reveal, concealed } from './karma.js'
import { interruptWindUp } from './techniques.js'

export function recharge(p, key, now, seconds) {
  if (key === 'heal') p.healDelay = seconds
  p.cooldowns ??= {}
  p.cooldowns[key] = now + seconds * 1000
}
export function ready(g, p, key) {
  const left = remaining(p, key, g.now)
  if (!left) return true
  g.note(p, 'Noch nicht bereit.', 'bad')
  return false
}
export function weaponLock(t, ms, delay) {
  if (!t) return Math.round(delay)
  return Math.max(Math.round(ms * 0.76), Math.min(ms, Math.round(delay * (t.lockFactor ?? t.factor) * 0.88)))
}

export const staffPower = (p) => 0.96 + 0.09 * (rank(p, 'magic') / 100) ** 4

// Budget damage by the time the action actually locks, including the wind-up.
// Heavy hits get a premium. A block already buys four seconds of protection.
export function versusPlayer(damage, delay, spell = false, lock = delay, technique, execute = false) {
  if (spell) return pvpTick(damage)
  const rate = Math.min(35, 20 + (damage * 62.5) / delay)
  let multiplier = 1
  if (technique) {
    const defensive = ['guard', 'riposte'].includes(technique.effect)
    multiplier = defensive ? 1 : offensiveBonus(technique)
    if (execute) multiplier *= 1.25
  }
  return Math.min(58, (rate * lock * multiplier) / 1000)
}
// Direct magic keeps full potency up close. Taper gently between 5 and 11 m.
export const duelRange = (p, target) => 1 - 0.09 * Math.min(1, Math.max(0, (dist(p, target) - 5) / 6))

// Free shots only carry a direction. The server owns reach, the impact and damage.
export function freePoint(g, p, heading, range) {
  const a = Number.isFinite(heading) ? Math.atan2(Math.sin(heading), Math.cos(heading)) : p.a || 0
  for (let d = range; d > 0; d -= 0.25) {
    const point = { x: p.x + d * Math.sin(a), z: p.z + d * Math.cos(a) }
    if (clearShot(g, p, point)) return point
  }
  return { x: p.x, z: p.z }
}
export function lands(g, p, target, fx, school, motion, bonus = 0) {
  if (target.name) g.incoming(p, target)
  else if (target.id) rememberEnemy(g.online.get(p.id), target, g.now)
  if (target.name && g.war?.dodge(target, fx !== 'swing', true)) return false
  if (fx !== 'swing' && p.smokeUntil > g.now) bonus -= 40
  const windedBonus = !target.name && target.windedUntil > g.now ? 8 : 0
  const darkPenalty = !target.name ? (g.darkState ? g.darkState(p).accuracyPenalty : 0) : 0
  if (
    g.attackRoll() * 100 <
    Math.min(98, Math.max(15, accuracy(p, school) + bonus + windedBonus + darkPenalty + highGround(p, target)))
  )
    return true
  p.lastAttack = g.now
  const point = { x: target.x, z: target.z }
  if (impactTime(fx, motion)) {
    g.projectiles.launch(p, fx, point, motion, () => {
      g.event(p, 'impact', point, 0)
      g.note(p, 'Verfehlt.')
    })
  } else {
    g.event(p, fx, point, 0, motion)
    g.note(p, 'Verfehlt.')
  }
  return false
}
function areaTargets(g, p, t, range, main, heading) {
  const a = t?.area
  if (!a || (!main && a.shape === 'burst')) return []
  const yaw = main
    ? Math.atan2(main.x - p.x, main.z - p.z)
    : Number.isFinite(heading)
      ? heading
      : p.a || 0
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return (g.arena ? g.players : g.mobs)
    .filter((m) => {
      if (
        m === main ||
        m.hp <= 0 ||
        !samePlane(p, m) ||
        (g.arena ? !g.canPvP(p, m) : !species[m.type].dmg) ||
        safe(m) ||
        dist(p, m) > range ||
        !clearShot(g, p, m) ||
        !g.hunts.canHit(p, m)
      )
        return false
      if (a.shape === 'circle') return true
      if (a.shape === 'burst') return dist(main, m) <= a.radius && clearShot(g, main, m)
      if (!inFront(p, m)) return false
      const x = m.x - p.x,
        z = m.z - p.z,
        along = x * s + z * c
      if (a.shape === 'line') return along >= 0 && Math.abs(x * c - z * s) <= a.width
      return along >= dist(p, m) * Math.cos((a.degrees * Math.PI) / 360)
    })
    .sort((m, n) => dist(p, m) - dist(p, n))
    .slice(0, a.limit - (main ? 1 : 0))
}
export function weaponAttack(g, s, msg, pay, hidden = concealed(g,s.p)) {
  const { p } = s,
    now = g.now,
    fail = (text) => g.note(p, text, 'bad')
  reconcile(p)
  const mode = p.weapon,
    w = weapons[mode],
    i = msg.special
  if (!p.boat && swimming(p, g.elements.ice))
    return fail('Beim Schwimmen kannst du nicht kämpfen. Nur Heilung ist möglich.')
  if (p.boat && w.group === 'melee') return fail('Vom Boot aus sind nur Fernkampf und Magie möglich.')
  if (i !== undefined && (!Number.isInteger(i) || i < 0 || i > 2)) return
  const t = techniques[mode][i],
    key = 'maneuver' + i
  if (t && p.silencedUntil > now) return fail('Durch Störschuss gesperrt.')
  if (t && rank(p, mode) < thresholds[i]) return fail('Waffentalent ' + thresholds[i] + ' benötigt.')
  if (t && !ready(g, p, key)) return
  const range = techniqueRange(mode, t)
  const radial = t?.area?.shape === 'circle'
  if (!radial) msg = { ...msg, id: g.attackId(p, msg.id, range), heading: shotHeading(p, msg.heading) }
  let target = (!t && practiceTarget(g, p, msg.id, range)) ||
    g.enemy(p, msg.id, range, radial ? undefined : msg.heading, undefined, radial)
  if (!target && msg.id) return fail('Kein gültiges Ziel in Reichweite · ' + range + ' m')
  if (target && !g.hunts.canHit(p, target, true)) return
  const others = areaTargets(g, p, t, range, target, msg.heading)
  if (!target) target = others.shift()
  const magic = mode === 'magic',
    bow = w.group === 'ranged',
    cost = attackCost(p, mode, t)
  if ((magic ? p.mp : p.sp) < cost)
    return fail('Du brauchst ' + cost + (magic ? ' Mana.' : ' Ausdauer.'))
  const record = msg.op === 'act' && s.demonstrate?.(s, t ? i+2 : 1, target)
  if (t && !freeCombat(g, p)) {
    if (bow && !paySupplies(p, { arrow: 1 }, pay, now)) return fail('Für diesen Schuss brauchst du einen Pfeil.')
    if (magic && !paySupplies(p, { herb: 1 }, pay, now)) return fail('Du brauchst ein Sternkraut.')
    if (wears(mode)) {
      const id = weaponKey(p)
      p.wear ??= {}
      const wear = p.wear[id] || 0
      if (wear >= thresholdWear) return fail('Stumpfe Waffe. Besuche den Schmied am Marktstand.')
      p.wear[id] = wear + 1
      if (wear === thresholdWear - 1 || wear === thresholdWear - 6)
        g.note(p, 'Waffe abgenutzt. Der Schmied am Marktstand hilft dir.')
    }
  }
  if (record) record()
  if(g.drillHit)g.recordTrial(p,t?'special'+i:'basic')
  if (t) {
    recharge(p, key, now, maneuverSeconds(p, t))
    if (['guard', 'riposte'].includes(t.effect)) {
      p.brace = now + 4000
      if (t.effect === 'guard' && p.slow > now) p.slow = 0
    }
    g.note(p, t.name)
  }
  const opening = reveal(g, p) && bow
  if (magic) p.mp -= cost
  else p.sp -= cost
  const { damage, delay, extra } = armament(p, now)
  const falcon = bow && p.falconUntil > now
  const speed = falcon ? 1.3 : 1
  const ms = Math.round(timing(mode, i, delay) / speed)
  // A fast weapon may cancel the follow-through after contact. Never truncate the wind-up.
  s.next = now + weaponLock(t, ms, delay / speed)
  if (p.coldUntil>now) s.next+=240
  if (!t) startAutoRecovery(s, target, now)
  if (target && species[target.type]?.dmg > 0 && !target.pet) g.completeOnboarding(p, t ? 'special' : 'basic')
  const motion = { weapon: mode, slot: i ?? -1, ms }
  const fx = bow ? 'arrow' : magic ? 'spark' : 'swing'
  if (bow && target?.name) p.aimUntil = now + (s.next - now) * 0.8
  if (!target) {
    const point = freePoint(g, p, msg.heading, range)
    if (t?.effect === 'freeze')
      return g.projectiles.launch(p, fx, point, motion, () => g.elements.plan('ice', point)?.(p))
    return g.event(p, fx, point, undefined, motion)
  }
  if (t?.effect === 'lunge' && !(p.rootUntil > now) && target && !p.boat && !swimming(p, g.elements.ice)) {
    const gap = dist(p, target)
    if (gap > 1.85) {
      const a = Math.atan2(target.x - p.x, target.z - p.z)
      const want = Math.min(gap - 1.65, 2.5)
      const obstacles = nearby(p, g.db.homes)
      let moved = 0
      for (let d = 0.35; d <= want + 0.01; d += 0.35) {
        const pt = { x: p.x + Math.sin(a) * Math.min(d, want), z: p.z + Math.cos(a) * Math.min(d, want) }
        if ((target.name && safe(pt)) || !clear(pt, obstacles, 0.34)) break
        moved = Math.min(d, want)
      }
      if (moved > 0) {
        p.x += Math.sin(a) * moved
        p.z += Math.cos(a) * moved
      }
    }
  }
  if (!lands(g, p, target, fx, mode, motion, t?.effect === 'snipe' ? 12 : t?.effect === 'beam' ? 8 : 0)) {
    if (target.type === 'dummy') recordPractice(g, p, target, mode, 0)
    return
  }
  const kind = t?.effect
  if (kind === 'riposte') p.sp += 9
  const ench = activeEnchants(p)
  const stone = activeStone(p,0)
  const weaponRune = stone?.kind || p.enchants?.[p.equipment?.[mode]]
  const elem = weaponAttackElement(mode, kind, weaponRune)
  const darkAtk = g.darkState ? g.darkState(p).attackMult : 1
  const hits = [target, ...others].map((m) => {
    const exec = kind === 'execute' && m.hp < 0.35 * (m.name ? maxima(m).hp : m.max)
    const boost = magic ? 1 : g.war?.power(p, !!m.name, bow ? m : null, opening && m === target) ?? 1
    const factor = (t?.factor || 1) * (exec ? 1.5 : 1) * (magic ? ench.spellMult : ench.damageMult)
    if (!m.name) {
      const exposed = m.exposedUntil > g.now ? (t ? 1.35 : 1.25) : 1
      const affMult = elementMultiplier(m.aspect || m.type, elem.element, elem.weaponBonus)
      const burn = !magic && ench.burnChance > 0 && g.attackRoll() < ench.burnChance ? ench.burnDamage : 0
      const baseDmg = damage * factor * exposed * affMult * darkAtk * boost * attackFactor(p,m)
      const rolled = rollDamage(baseDmg, p, mode, {
        pvp: false,
        varianceRoll: g.damageRoll ? g.damageRoll() : 0.5,
        critBonus: falcon ? 0.15 : 0, critRoll: g.critRoll ? g.critRoll() : 1,
      })
      const first = rolled.damage + burn
      return { m, d: m !== target && t?.splash ? Math.floor(first * t.splash) : first, crit: rolled.crit }
    }
    const base = versusPlayer(damage, delay, false, s.next - now, t, exec)
    // A quarter second of steady footing earns the full shot. Keep moving
    // and shooting possible, but make an endless running duel less effective.
    const steady = s.movedAt === undefined || now - s.movedAt >= 250
    const aim = !bow
      ? 1
      : steady
        ? 1.11 + 0.07 * (rank(p, mode) / 100) ** 4
        : 0.89 + 0.0007 * rank(p, mode)
    const spread = 0.82 + 0.36 * g.attackRoll()
    const power = magic ? staffPower(p) * duelRange(p, m) : aim
    // Projectile attacks lose most of their equipment bonus at the PvP rate cap.
    const focus = bow ? extra.attack * (steady ? 2 : 0.5) : 0
    const rolled = rollDamage((bow ? pvpShot : pvpAttack) * base * power * spread * (1 + focus / 100) * boost * attackFactor(p,m), p, mode, {
      spread: 0,
      pvp: true,
      varianceRoll: 0.5,
      critBonus: falcon ? 0.15 : 0, critRoll: g.critRoll ? g.critRoll() : 1,
    })
    const d = Math.min(maxima(m).hp * 0.35, rolled.damage)
    return { m, d, crit: rolled.crit }
  })
  if (target.type === 'dummy') {
    const { d, crit } = hits[0]
    if (crit) motion.crit = true
    const impact = m => {
      g.event(p, bow ? 'impact' : fx, m, d, bow ? undefined : motion)
      recordPractice(g, p, m, mode, d, crit)
    }
    return bow ? g.projectiles.launch(p, fx, target, motion, impact) : impact(target)
  }
  const rangedHit = bow || magic
  const value = (m, d) => (m.name ? g.duelDamage(m, d, magic, rangedHit,p) : g.mobDamage(m, d))
  function apply(m, d) {
    if (kind === 'freeze') frostSlow(m, kind, g.now, m.elite ? 1500 : 3000)
    if (['snare', 'quake'].includes(kind) && !(m.willUntil > g.now)) {
      const baseSlow = m.name ? 1300 : m.elite ? 1500 : kind === 'snare' ? 4000 : 3000
      const dur = m.name && m.brace > g.now ? Math.round(baseSlow * 0.5) : baseSlow
      m.slow = Math.max(m.slow || 0, g.now + hinder(m,dur))
    }
    if (!m.name && !magic && ench.slowMs > 0) m.slow = Math.max(m.slow || 0, g.now + ench.slowMs)
    if (!m.name && ['lunge', 'heavy', 'quake', 'break', 'snare', 'freeze', 'wave', 'cleave'].includes(kind))
      interruptWindUp(g, m, p)
    if (!m.name && m.exposedUntil > g.now) g.event(p, 'counter', m)
    g.hit(p, m, d, magic, rangedHit, false, mode, m === target ? stone?.id : undefined,
      m === target ? {crit:hits[0].crit,hidden,technique:!!t} : undefined)
    if (!m.name && m.hp > 0 && elem.element && !['ember','frost'].includes(stone?.kind)) {
      const status = applyElementStatus(g, p, m, elem.element, d, g.statusRoll ? g.statusRoll() : Math.random())
      if (status && status !== 'ice') g.event(m, status, m)
    }
    if (kind === 'break' && !m.name && m.hp > 0 &&
        (!(m.weak > g.now) || m.extra < 6 || (m.extra === 6 && !m.weakBy))) {
      m.weak = g.now + 6000
      m.extra = 6
      delete m.weakBy
    }
  }
  if (others.length)
    motion.hits = hits.slice(1).map(({ m, d, crit }) => ({
      x: m.x,
      z: m.z,
      to: m.id,
      value: bow || magic ? undefined : value(m, d),
      crit: crit || undefined,
    }))
  if (bow || magic) {
    let trained = false
    return g.projectiles.launch(
      p,
      fx,
      target,
      motion,
      (m) => {
        if (!trained) train(p, mode, 'tactics')
        trained = true
        const hitInfo = hits.find((hit) => hit.m === m)
        const { d, crit } = hitInfo
        if (kind === 'freeze' && m === target) g.elements.plan('ice', m)?.(p)
        const meta =
          motion.slot >= 0 || crit
            ? { ...(motion.slot >= 0 ? { slot: motion.slot } : {}), ...(crit ? { crit: true } : {}) }
            : undefined
        g.event(p, 'impact', m, value(m, d), meta)
        apply(m, d)
      },
      others,
    )
  }
  train(p, mode, 'tactics', 'anatomy')
  const primary = value(target, hits[0].d)
  if (hits[0].crit) motion.crit = true
  g.event(p, fx, target, primary, motion)
  if (kind === 'leech')
    p.hp = Math.min(maxima(p).hp, p.hp + g.healing(p, Math.min(18, Math.ceil(Math.min(target.hp, primary) * 0.2))))
  for (const { m, d } of hits) apply(m, d)
}

function availableAlly(g, p, q) {
  const other = q && g.online.get(q.id)
  return other && other.p === q && !other.away && !other.match && q.hp > 0 &&
    !q.death && !q.jail && !q.trip && sameArea(p, q)
}

// Manual and AI casts share the same validation, including at the end of a windup.
export function supportProblem(g, p, q) {
  if (q === p) return ''
  if (!q || !allied(p, q) || !availableAlly(g, p, q))
    return 'Kein lebendes Teammitglied im selben Bereich.'
  if (concealed(g, q)) return 'Teammitglied ist verborgen.'
  const d = dist(p, q)
  if (d > singleReach) return 'Zu weit entfernt · ' + Math.ceil(d) + ' m / ' + singleReach + ' m'
  if (d >= g.viewRange(p) || !g.inWeather(p, q)) return 'Außerhalb deiner Sichtweite.'
  if (!clearShot(g, p, q)) return 'Sichtlinie blockiert.'
  return ''
}

export function inGroupReach(g, p, q) {
  return q === p || ((g.arena ? allied(p, q) : friends(p, q)) &&
    availableAlly(g, p, q) && dist(p, q) <= groupReach)
}

// The dome lives in one running world, never in the saved character or a duel copy.
function praying(g, p, effect) {
  return availableAlly(g, p, p) && !flying(p) && sameArea(p, effect.origin)
}
function underDome(g, p, q) {
  return dist(p, q) <= prayerRadius && !flying(q) && inGroupReach(g, p, q)
}
export function prayerUntil(g, q) {
  let until = 0
  for (const [p, effect] of g.prayers) {
    if (effect.until > g.now && praying(g, p, effect) && underDome(g, p, q))
      until = Math.max(until, effect.until)
  }
  return until || undefined
}
export function beginPrayer(g, p, duration, selfHeal) {
  const { x, z, room, instance } = p
  const effect = { origin: { x, z, room, instance }, start: g.now, next: g.now, until: g.now + duration * 1000, selfHeal }
  g.prayers.set(p, effect)
  prayerWave(g, p, effect)
}
export function tickPrayers(g) {
  for (const [p, effect] of g.prayers) {
    if (!praying(g, p, effect)) {
      g.prayers.delete(p)
      continue
    }
    // Never replay missed waves on somebody who just entered.
    if (g.now >= effect.next && g.now < effect.until + 1000) prayerWave(g, p, effect)
    if (g.now >= effect.until) g.prayers.delete(p)
  }
}
function prayerWave(g, p, effect) {
  const at = effect.next + 1000 * Math.floor((g.now - effect.next) / 1000)
  effect.next = at + 1000
  const group = g.players.filter(q => underDome(g, p, q) && (g.lastPrayerWave.get(q) ?? -Infinity) <= at - 1000)
  if (p.lightSparkUntil > g.now) group.sort((a,b) => a.hp/maxima(a).hp - b.hp/maxima(b).hp)
  let healed = false, helped = false
  for (const q of group) {
    g.lastPrayerWave.set(q, at)
    const power = healingPower(p, 'spring', q) * (p === q ? effect.selfHeal : 1)
    const n = Math.min(maxima(q).hp - q.hp, lightHeal(g, p, q, g.healing(q, power)))
    if (n > 0) {
      healed = true
      if (p !== q) helped = true
      g.support(p, q, n, true)
      q.hp += n
    }
    if (at === effect.start) g.event(p, 'spring', q, Math.ceil(n) || undefined)
    else if (n > 0) g.event(q, 'lifetick', q, Math.ceil(n))
  }
  if (!effect.practiced && healed) {
    groupPractice(p, true, helped, false)
    effect.practiced = true
  }
}

export function groupTargets(g, p, key) {
  if (!p.team && !p.guild) return []
  return g.players.filter((q) => inGroupReach(g, p, q) && (key !== 'aegis' || !(q.aegis > g.now)))
}
export function groupSpell(g, p, key, group, duration=12) {
  if(p.lightSparkUntil>g.now && key==='chorus')group.sort((a,b)=>a.hp/maxima(a).hp-b.hp/maxima(b).hp)
  let healed = false, helped = false
  for (const q of group) {
    if (key === 'chorus') {
      const amount = Math.min(maxima(q).hp - q.hp, lightHeal(g,p,q,g.healing(q, healingPower(p, key, q))))
      if (amount > 0) {
        healed = true
        if (q !== p) helped = true
      }
      g.support(p, q, amount, true)
      q.hp += amount
      g.event(p, key, q, Math.ceil(amount) || undefined)
    } else {
      g.support(p, q, 1)
      q.aegis = g.now + boostDuration(p,q,duration*1000)
      g.event(p, key, q)
    }
    g.note(q, key === 'chorus' ? 'Chor des Lebens · Gruppenheilung' : 'Sternenwall · ' + (q.aegis - g.now) / 1000 + ' s')
  }
  groupPractice(p, healed, helped, key === 'aegis' && group.length > 0)
}
