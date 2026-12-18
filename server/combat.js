import {
  accuracy,
  techniqueRange,
  timing,
  wears,
  weaponKey,
  thresholdWear,
  techniques,
  remaining,
  thresholds,
} from '../client/combat.js'
import { weapons, rank, train, maxima } from '../client/progression.js'
import { reconcile, armament } from '../client/equipment.js'
import { dist, safe } from '../client/world.js'
import { sight, species } from '../client/depths.js'
import { highGround } from '../client/relief.js'
import { allied } from './teams.js'

export function recharge(p, key, now, seconds) {
  p.cooldowns ??= {}
  p.cooldowns[key] = now + seconds * 1000
}
export function ready(g, p, key) {
  const left = remaining(p, key, g.now)
  if (!left) return true
  g.note(p, 'Noch ' + left.toFixed(1) + ' s Abklingzeit.', 'bad')
  return false
}
// Treat player combat separately. Rapid weapons have a lower burst ceiling.
export function versusPlayer(damage, delay, spell = false) {
  const cap = spell ? 34 : Math.max(12, Math.round((35 * delay) / 1000))
  return Math.min(cap, Math.round(damage * (spell ? 0.72 : 0.69)))
}
// Free shots only carry a direction. The server owns reach, the impact and damage.
export function freePoint(p, heading, range) {
  const a = Number.isFinite(heading) ? Math.atan2(Math.sin(heading), Math.cos(heading)) : p.a || 0
  p.a = a
  for (let d = range; d > 0; d -= 0.25) {
    const point = { x: p.x + d * Math.sin(a), z: p.z + d * Math.cos(a) }
    if (sight(p, point)) return point
  }
  return { x: p.x, z: p.z }
}
export function lands(g, p, target, fx, school, motion, bonus = 0) {
  p.a = Math.atan2(target.x - p.x, target.z - p.z)
  if (g.attackRoll() * 100 < Math.min(98, accuracy(p, school) + bonus + highGround(p, target)))
    return true
  p.lastAttack = g.now
  g.event(p, fx, { x: target.x, z: target.z }, 0, motion)
  g.note(p, 'Verfehlt.')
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
  return g.mobs
    .filter((m) => {
      if (
        m === main ||
        m.hp <= 0 ||
        !species[m.type].dmg ||
        safe(m) ||
        dist(p, m) > range ||
        !sight(p, m) ||
        !g.hunts.canHit(p, m)
      )
        return false
      if (a.shape === 'circle') return true
      if (a.shape === 'burst') return dist(main, m) <= a.radius && sight(main, m)
      const x = m.x - p.x,
        z = m.z - p.z,
        along = x * s + z * c
      if (a.shape === 'line') return along >= 0 && Math.abs(x * c - z * s) <= a.width
      return along >= dist(p, m) * Math.cos((a.degrees * Math.PI) / 360)
    })
    .sort((m, n) => dist(p, m) - dist(p, n))
    .slice(0, a.limit - (main ? 1 : 0))
}
export function weaponAttack(g, s, msg, pay) {
  const { p } = s,
    now = g.now,
    fail = (text) => g.note(p, text, 'bad')
  reconcile(p)
  const mode = p.weapon,
    w = weapons[mode],
    i = msg.special
  if (i !== undefined && (!Number.isInteger(i) || i < 0 || i > 2)) return
  const t = techniques[mode][i],
    key = 'maneuver' + i
  if (t && rank(p, mode) < thresholds[i]) return fail('Waffentalent ' + thresholds[i] + ' benötigt.')
  if (t && !ready(g, p, key)) return
  const range = techniqueRange(mode, t)
  const radial = t?.area?.shape === 'circle'
  let target = g.enemy(p, msg.id, range, radial ? undefined : msg.heading)
  if (!target && msg.id) return fail('Kein gültiges Ziel in Reichweite · ' + range + ' m')
  if (target && !g.hunts.canHit(p, target, true)) return
  const others = areaTargets(g, p, t, range, target, msg.heading)
  if (!target) target = others.shift()
  const magic = mode === 'magic',
    bow = w.group === 'ranged',
    cost = t?.sp || 5
  if ((magic ? p.mp : p.sp) < cost)
    return fail('Du brauchst ' + cost + (magic ? ' Mana.' : ' Ausdauer.'))
  if (t) {
    if (bow && !pay(p, { arrow: 1 })) return fail('Für diesen Schuss brauchst du einen Pfeil.')
    if (magic && !pay(p, { herb: 1 })) return fail('Du brauchst ein Sternkraut.')
    if (wears(mode)) {
      const id = weaponKey(p)
      p.wear ??= {}
      const wear = p.wear[id] || 0
      if (wear >= thresholdWear) return fail('Stumpfe Waffe. Besuche den Schmied am Marktstand.')
      p.wear[id] = wear + 1
      if (wear === thresholdWear - 1 || wear === thresholdWear - 6)
        g.note(p, 'Waffe abgenutzt. Der Schmied am Marktstand hilft dir.')
    }
    recharge(p, key, now, t.seconds)
    if (['guard', 'riposte'].includes(t.effect)) p.brace = now + 4000
    g.note(p, t.name)
  }
  delete p.invisibleUntil
  if (magic) p.mp -= cost
  else p.sp -= cost
  const { damage, delay } = armament(p, now)
  const ms = timing(mode, i, delay)
  // A fast weapon may cancel the follow-through after contact. Never truncate the wind-up.
  s.next =
    now +
    (t ? Math.max(Math.round(ms * 0.76), Math.min(ms, Math.round(delay * t.factor * 0.88))) : delay)
  const motion = { weapon: mode, slot: i ?? -1, ms }
  const fx = bow ? 'arrow' : magic ? 'spark' : 'swing'
  if (!target) {
    const point = freePoint(p, msg.heading, range)
    if (t?.effect === 'freeze') g.elements.plan('ice', point)?.(p)
    return g.event(p, fx, point, undefined, motion)
  }
  if (!lands(g, p, target, fx, mode, motion, t?.effect === 'snipe' ? 12 : t?.effect === 'beam' ? 8 : 0))
    return
  if (w.group === 'melee') train(p, mode, 'tactics', 'anatomy')
  else train(p, mode, 'tactics')
  const kind = t?.effect
  if (kind === 'freeze') g.elements.plan('ice', target)?.(p)
  if (kind === 'riposte') p.sp += 9
  const hits = [target, ...others].map((m) => {
    const crit = kind === 'execute' && m.hp < 0.35 * (m.name ? maxima(m).hp : m.max)
    const factor = (t?.factor || 1) * (crit ? 1.5 : 1)
    const d = m.name
      ? Math.round(versusPlayer(damage, delay) * Math.min(1.55, factor))
      : Math.round(damage * factor)
    const value = m.name ? g.damage(m, d, magic, 0.35) : d + (m.weak > now ? m.extra : 0)
    return { m, d, value }
  })
  // A single event owns the animation, projectiles and the damage labels of the whole swing.
  if (others.length)
    motion.hits = hits.slice(1).map(({ m, value }) => ({ x: m.x, z: m.z, to: m.id, value }))
  g.event(p, fx, target, hits[0].value, motion)
  if (kind === 'leech')
    p.hp = Math.min(
      maxima(p).hp,
      p.hp + Math.min(18, Math.ceil(Math.min(target.hp, hits[0].value) * 0.2)),
    )
  for (const { m, d } of hits) {
    if (['snare', 'quake', 'freeze'].includes(kind))
      m.slow = Math.max(
        m.slow || 0,
        now + (m.name ? 1300 : m.elite ? 1500 : kind === 'snare' ? 4000 : 3000),
      )
    g.hit(p, m, d, magic)
    if (kind === 'break' && !m.name && m.hp > 0 && (!(m.weak > now) || m.extra <= 6)) {
      m.weak = Math.max(m.weak || 0, now + 6000)
      m.extra = 6
    }
  }
}

export function groupTargets(g, p, key) {
  return g.players.filter(
    (q) =>
      allied(p, q) &&
      !g.online.get(q.id)?.away &&
      dist(q, p) <= 18 &&
      sight(q, p) &&
      (key === 'chorus' ? q.hp < maxima(q).hp : !(q.aegis > g.now)),
  )
}
export function groupSpell(g, p, key, group) {
  for (const q of group) {
    if (key === 'chorus') {
      const amount = Math.min(
        maxima(q).hp - q.hp,
        32 + Math.floor((rank(p, 'heal') + rank(p, 'magic')) / 10),
      )
      g.support(p, q, amount)
      q.hp += amount
      g.event(p, 'spring', q, Math.ceil(amount))
    } else {
      g.support(p, q, 1)
      q.aegis = g.now + 12000
      g.event(p, 'ward', q)
    }
    g.note(q, key === 'chorus' ? 'Chor des Lebens · Teamheilung' : 'Sternenwall · Teamschutz für 12 s')
  }
}
