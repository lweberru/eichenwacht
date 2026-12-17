import { accuracy, techniques, remaining, thresholds } from '../client/combat.js'
import { weapons, rank, train, maxima } from '../client/progression.js'
import { reconcile, armament } from '../client/equipment.js'
import { dist, safe } from '../client/world.js'
import { sight, species } from '../client/depths.js'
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
export function lands(g, p, target, fx, school, motion) {
  p.a = Math.atan2(target.x - p.x, target.z - p.z)
  if (g.attackRoll() * 100 < accuracy(p, school)) return true
  p.lastAttack = g.now
  g.event(p, fx, { x: target.x, z: target.z }, 0, motion)
  g.note(p, 'Verfehlt.')
  return false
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
  const range = w.range + (t?.range || 0)
  const target = g.enemy(p, msg.id, range, msg.heading)
  if (!target && msg.id) return fail('Kein gültiges Ziel in Reichweite · ' + range + ' m')
  if (target && !g.hunts.canHit(p, target, true)) return
  const cost = t?.sp || 5
  if (p.sp < cost) return fail('Du brauchst ' + cost + ' Ausdauer.')
  const bow = mode === 'archery',
    arrows = t?.effect === 'sweep' ? 3 : 1
  if (bow && !pay(p, { arrow: arrows }))
    return fail(arrows === 1 ? 'Keine Pfeile im Rucksack.' : 'Für die Salve brauchst du 3 Pfeile.')
  p.sp -= cost
  const { damage, delay } = armament(p, now)
  s.next = now + delay
  const motion = { weapon: mode, slot: i ?? -1, ms: Math.min(delay, t ? 880 : 540) }
  const fx = bow ? 'arrow' : 'swing'
  if (t) {
    recharge(p, key, now, t.seconds)
    if (t.effect === 'guard') p.brace = now + 4000
    g.note(p, t.name)
  }
  if (!target) {
    const point = freePoint(p, msg.heading, range)
    if (bow && arrows === 3) {
      const a = p.a
      for (const offset of [-0.12, 0.12]) g.event(p, fx, freePoint(p, a + offset, range))
      p.a = a
    }
    return g.event(p, fx, point, undefined, motion)
  }
  if (!lands(g, p, target, fx, mode, motion)) return
  train(p, mode)
  train(p, 'tactics')
  if (!bow) train(p, 'anatomy')
  let bonus = t?.factor || 1
  if (t) {
    if (t.effect === 'execute' && target.hp < 0.35 * (target.name ? maxima(target).hp : target.max))
      bonus = 2
    if (t.effect === 'snare')
      target.slow = Math.max(target.slow || 0, now + (target.name ? 1300 : target.elite ? 1500 : 3000))
  }
  const power = Math.round(damage * bonus)
  // Apply special bonuses after compression so high ranks still benefit from timing.
  const d = target.name ? Math.round(versusPlayer(damage, delay) * Math.min(1.55, bonus)) : power
  g.event(p, fx, target, target.name ? g.damage(target, d, false, 0.35) : d, motion)
  g.hit(p, target, d)
  if (t?.effect === 'sweep') {
    const extra = g.mobs
      .filter(
        (m) =>
          m !== target &&
          m.hp > 0 &&
          species[m.type].dmg &&
          !safe(m) &&
          dist(target, m) <= 3.5 &&
          dist(p, m) <= range + 0.6 &&
          sight(p, m) &&
          sight(target, m) &&
          g.hunts.canHit(p, m),
      )
      .sort((a, b) => dist(p, a) - dist(p, b))
      .slice(0, bow ? 2 : 3)
    for (const m of extra) {
      const splash = Math.ceil(power / 2)
      g.event(p, bow ? 'arrow' : 'splash', m, splash)
      g.hit(p, m, splash)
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
  train(p, 'spirit')
  if (key === 'chorus') train(p, 'heal')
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
