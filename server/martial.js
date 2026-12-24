import { arts, martialItems, schoolRank } from '../client/martial.js'
import { clear, nearby, safe, dist, names, town } from '../client/world.js'
import { swimming } from '../client/land.js'
import { leap } from '../client/relief.js'
import { sight } from '../client/depths.js'
import { weapons, rank, speedBonus, train, maxima } from '../client/progression.js'
import { weaponKey, thresholdWear, wears, remaining, rollDamage } from '../client/combat.js'
import { armament, reconcile } from '../client/equipment.js'
import { invisible } from './karma.js'
import { lands, recharge, versusPlayer } from './combat.js'

function missing(p, cost) {
  for (const [k, n] of Object.entries(cost))
    if (!(p.bag[k] >= n)) return (names[k] || martialItems[k]) + ' fehlt (' + (p.bag[k] || 0) + '/' + n + ').'
}

function learn(g, p, id, art, pay) {
  if (p.arts?.includes(id)) return
  const fail = text => g.note(p, text, 'bad')
  if (schoolRank(p, art) < art.rank) return fail('Zum Lernen brauchst du Rang ' + art.rank + '.')
  if (art.learn.gold && (town(p)?.name !== 'Lichtfurt' || p.room))
    return fail('Unterricht auf dem Übungsplatz in Lichtfurt.')
  if (!pay(p, art.learn)) return fail(missing(p, art.learn))
  ;(p.arts ??= []).push(id)
  g.note(p, art.name + ' erlernt.')
}

// Reject the entire route before committing, then test each actual segment again.
// A moving opponent cannot pull the attacker around a corner.
function openPath(g, from, to, pvp) {
  const d = dist(from, to)
  const obstacles = nearby(from, g.db.homes, d + 1)
  const steps = Math.ceil(d / 0.18)
  for (let i = 1; i <= steps; i++) {
    const pt = { x: from.x + (to.x - from.x) * i / steps, z: from.z + (to.z - from.z) * i / steps }
    if ((pvp && safe(pt)) || !clear(pt, obstacles)) return false
  }
  return true
}

function unavailable(g, s, id, art) {
  const { p } = s
  if (!p.arts?.includes(id)) return 'Noch nicht erlernt.'
  if (weapons[p.weapon].group !== art.group || rank(p, p.weapon) < art.rank)
    return 'Aktive Waffe benötigt Rang ' + art.rank + '.'
  if (s.saddle || s.taming || p.mount || p.boat || p.room || leap(p, g.now) || swimming(p, g.elements.ice))
    return 'Nur zu Fuß auf festem Boden möglich.'
  if (wears(p.weapon) && p.wear?.[weaponKey(p)] >= thresholdWear) return 'Die Waffe ist stumpf.'
  if (art.stationary && g.now - s.movingAt < 1600 && (s.dx || s.dz || s.goal)) return 'Zum Zielen stehen bleiben.'
  if (remaining(p, id, g.now)) return 'Noch nicht bereit.'
  if (p.sp < art.sp) return 'Du brauchst ' + art.sp + ' Ausdauer.'
  return missing(p, art.cost)
}

function valid(g, p, target, art) {
  const range = target.name ? art.pvpRange ?? art.range : art.range
  const distance = dist(p, target)
  return target.hp > 0 && !target.death && !invisible(target, g.now) &&
    distance <= range && distance < g.viewRange(p) && g.hunts.canHit(p, target) &&
    (target.type !== 'guard' || sight(p, target)) &&
    g.enemy(p, target.id, range, undefined, target) === target
}

export function changedWeapon(g, s) {
  const { p, art, pendingCast } = s
  if (art && (art.mode !== p.weapon || art.key !== weaponKey(p))) interruptArt(g, s, 'Waffe gewechselt.')
  if (pendingCast && ((pendingCast.weapon || 'magic') !== p.weapon ||
    (pendingCast.key && pendingCast.key !== weaponKey(p)))) delete s.pendingCast
}

function lock(s, until) {
  s.next = until
  s.p.artLock = until
}

export function requestArt(g, s, m, pay, buffer) {
  const { p } = s
  const id = m.art
  if (typeof id !== 'string' || !Object.hasOwn(arts, id) || s.art || p.hp <= 0) return
  const art = arts[id]
  if (m.op === 'learnArt') return learn(g, p, id, art, pay)
  if (m.id !== undefined && (typeof m.id !== 'string' || !m.id)) return
  reconcile(p)
  const fail = text => g.note(p, text, 'bad')
  const error = unavailable(g, s, id, art)
  if (error) return fail(error)
  if (s.next - g.now > buffer) return fail('Noch nicht bereit.')
  const target = g.enemy(p, m.id, art.range)
  if (!target || !valid(g, p, target, art) || dist(p, target) < (art.min || 0))
    return fail('Kein gültiges Ziel in Reichweite.')
  const start = { x: p.x, z: p.z, instance: p.instance }
  let end
  if (art.travel) {
    const t = 1 - 1.65 / dist(p, target)
    end = { x: p.x + (target.x - p.x) * t, z: p.z + (target.z - p.z) * t }
    if (!openPath(g, p, end, !!target.name)) return fail('Der Weg ist versperrt.')
  }
  if (s.next > g.now) {
    s.pendingCast = { at: s.next, weapon: p.weapon, key: weaponKey(p), message: { ...m, id: target.id } }
    return
  }
  delete s.pendingCast
  delete s.bench
  delete s.innSeat
  delete p.invisibleUntil
  p.hidden = 0
  p.a = Math.atan2(target.x - p.x, target.z - p.z)
  const release = g.now + art.windup
  const finish = release + (art.travel || 0)
  const recovery = Math.round(art.recovery * (1 - Math.min(0.2, speedBonus(p.stats.dex))))
  s.art = { id, art, target, mode: p.weapon, key: weaponKey(p), start, end, at: g.now, release, finish }
  lock(s, finish + recovery)
}

export function interruptArt(g, s, reason) {
  const a = s.art
  if (!a) return
  delete s.art
  if (!a.paid) lock(s, g.now + (a.art.interrupt || a.art.recovery))
  if (reason) g.note(s.p, a.art.name + ' abgebrochen. ' + reason, 'bad')
}

function strike(g, s, a) {
  const { p } = s
  const { art, mode, target } = a
  const ranged = art.group === 'ranged'
  const fx = ranged ? 'arrow' : 'swing'
  // The bow was drawn during preparation. Its flight starts immediately.
  const motion = { weapon: mode, slot: -1, ms: ranged ? 0 : art.recovery }
  if (!lands(g, p, target, fx, mode, motion)) return
  const { damage, delay, extra } = armament(p, g.now)
  const pvp = !!target.name
  let base = damage * (ranged ? 950 : 750) / weapons[mode].delay * art.factor
  if (pvp) {
    base = versusPlayer(damage, delay, false, s.next - a.at, art) * (0.82 + 0.36 * g.attackRoll())
    if (ranged) base *= (1.11 + 0.07 * (rank(p, mode) / 100) ** 4) * (1 + extra.attack / 50)
  }
  if (!pvp) base *= g.darkState(p).attackMult
  const rolled = rollDamage(base, p, mode, {
    pvp, varianceRoll: pvp ? 0.5 : g.damageRoll?.() ?? 0.5,
    critRoll: art.noCrit ? 1 : g.critRoll?.() ?? 1,
  })
  const d = pvp ? Math.min(maxima(target).hp * 0.35, rolled.damage) : rolled.damage
  if (rolled.crit) motion.crit = true
  const apply = m => {
    const value = pvp ? g.duelDamage(m, d, false, ranged) : d + (m.weak > g.now ? m.extra : 0)
    if (ranged) train(p, mode, 'tactics')
    else train(p, mode, 'tactics', 'anatomy')
    if (art.slow) {
      const ms = m.elite || (pvp && m.brace > g.now) ? art.slow / 2 : art.slow
      m.slow = Math.max(m.slow || 0, g.now + ms)
    }
    g.event(p, ranged ? 'impact' : fx, m, value, ranged ? undefined : motion)
    g.hit(p, m, d, false, ranged)
  }
  if (ranged) g.projectiles.launch(p, fx, target, motion, apply)
  else apply(target)
}

// Only the book and absolute deadlines belong to the save. Targets, queued
// input and the path are session-local and can never be replayed after login.
export function advanceArt(g, s, pay) {
  const { p, art: a } = s
  const { art, target, start, end } = a
  const stop = reason => interruptArt(g, s, reason)
  if (s.match || s.away || p.death || p.hp <= 0 || p.trip || p.jail || p.room || p.instance !== start.instance)
    return stop()
  reconcile(p)
  if (p.weapon !== a.mode || weaponKey(p) !== a.key) return stop('Waffe gewechselt.')
  if (!valid(g, p, target, art)) return stop('Ziel verloren.')
  if (!a.paid) {
    if (dist(p, start) > 0.01) return stop('Position verändert.')
    const error = unavailable(g, s, a.id, art)
    if (error) return stop(error)
    p.a = Math.atan2(target.x - p.x, target.z - p.z)
    if (g.now < a.release) return
    if (end && (dist(p, target) < art.min || !openPath(g, p, end, !!target.name))) return stop('Weg versperrt.')
    if (!pay(p, art.cost)) return stop('Material fehlt.')
    p.sp -= art.sp
    p.lastAttack = g.now
    recharge(p, a.id, g.now, art.cooldown)
    a.paid = true
  }
  if (end) {
    const t = Math.min(1, (g.now - a.release) / art.travel)
    const next = { x: start.x + (end.x - start.x) * t, z: start.z + (end.z - start.z) * t }
    if (!openPath(g, p, next, !!target.name)) return stop('Weg versperrt.')
    Object.assign(p, next)
    s.movedAt = g.now
    if (t < 1) return
    train(p, 'focus')
    if (dist(p, target) > weapons[p.weapon].range) return stop('Ziel ausgewichen.')
  }
  delete s.art
  strike(g, s, a)
}

export function artView(g, p, near) {
  const actions = []
  for (const { p: actor, art: a } of g.online.values()) {
    if (!a || (actor !== p && !near(actor) && a.target !== p)) continue
    actions.push({ id: a.id, from: actor.id, to: a.target.id, at: a.at, until: a.finish })
  }
  return actions
}
