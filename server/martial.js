import { arts, martialItems, schoolRank } from '../client/martial.js'
import { clear, nearby, safe, dist, names, town } from '../client/world.js'
import { swimming } from '../client/land.js'
import { leap } from '../client/relief.js'
import { sight, species } from '../client/depths.js'
import { weapons, rank, speedBonus, train, maxima } from '../client/progression.js'
import { weaponKey, thresholdWear, wears, remaining, rollDamage } from '../client/combat.js'
import { armament, reconcile } from '../client/equipment.js'
import { hasShield, teamTarget, ordinary } from './warrior.js'
import { samePlane } from './instances.js'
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
  const offensive = art.target === 'area' || art.target === 'enemy'
  if (offensive && p.fortressUntil > g.now) return 'In der Schildfestung sind keine Angriffe möglich.'
  if (id === 'N12' && p.hp <= maxima(p).hp / 4) return 'Du brauchst mehr als 25 % Leben.'
  if (id === 'N04' && p.sp >= maxima(p).sp) return 'Du hast bereits volle Ausdauer.'
  if (id === 'N25' && remaining(p, 'master', g.now)) return 'Meisterpause läuft.'
  if (art.travel && p.rootUntil > g.now) return 'Du bist gefesselt.'
  if (offensive && wears(p.weapon) && p.wear?.[weaponKey(p)] >= thresholdWear) return 'Die Waffe ist stumpf.'
  if (art.stationary && g.now - s.movingAt < 1600 && (s.dx || s.dz || s.goal)) return 'Zum Zielen stehen bleiben.'
  if (remaining(p, id, g.now)) return 'Noch nicht bereit.'
  if (p.sp < art.sp) return 'Du brauchst ' + art.sp + ' Ausdauer.'
  return missing(p, art.cost)
}

function valid(g, p, target, art) {
  if (!target) return false
  if (art.target === 'self' || art.target === 'area') return target === p
  if (art.target === 'ally') return teamTarget(g, p, target, art.range)
  const range = (target.name && art.pvpRange) || art.range || weapons[p.weapon].range
  const distance = dist(p, target)
  return target.hp > 0 && !target.death && !invisible(target, g.now) &&
    distance <= range && distance < g.viewRange(p) && g.hunts.canHit(p, target) &&
    (target.type !== 'guard' || sight(p, target)) &&
    g.enemy(p, target.id, range, undefined, target) === target
}

export function changedWeapon(g, s) {
  const { p, art, pendingCast } = s
  if (weapons[p.weapon].group !== 'melee') g.war.clear(p, true)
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
  const target = art.target === 'ally' ? g.online.get(m.id)?.p
    : art.target === 'enemy' ? g.enemy(p, m.id, art.range ?? weapons[p.weapon].range) : p
  if (art.target === 'area' && !areaTargets(g, p, id, m.id).length) return fail('Keine Gegner im Wirkungsbereich.')
  if (!target || !valid(g, p, target, art) || dist(p, target) < (art.min || 0))
    return fail('Kein gültiges Ziel in Reichweite.')
  const start = { x: p.x, z: p.z, instance: p.instance }
  let end
  if (art.travel) {
    const distance = dist(p, target)
    const t = distance > 1.65 ? 1 - 1.65 / distance : 0
    end = { x: p.x + (target.x - p.x) * t, z: p.z + (target.z - p.z) * t }
    if (!openPath(g, p, end, !!target.name)) return fail('Der Weg ist versperrt.')
  }
  if (s.next > g.now) {
    const locked = art.target === 'area' ? m.id : target.id
    s.pendingCast = { at: s.next, weapon: p.weapon, key: weaponKey(p), message: { ...m, id: locked } }
    return
  }
  delete s.pendingCast
  delete s.bench
  delete s.innSeat
  delete p.invisibleUntil
  p.hidden = 0
  if (target !== p) p.a = Math.atan2(target.x - p.x, target.z - p.z)
  const release = g.now + art.windup
  const finish = release + (art.travel || 0) + (art.hits ? (art.hits - 1) * art.interval : 0)
  const recovery = Math.round(art.recovery * (1 - Math.min(0.2, speedBonus(p.stats.dex))))
  s.art = { id, art, target, mode: p.weapon, key: weaponKey(p), start, end, at: g.now, release, finish,
    focus: m.id, count: 0, victims: new Set(), pvpDamage: new Map() }
  lock(s, finish + recovery)
  if (!art.windup) advanceArt(g, s, pay)
}

export function interruptArt(g, s, reason) {
  const a = s.art
  if (!a) return
  delete s.art
  if (!a.paid) lock(s, g.now + (a.art.interrupt || a.art.recovery))
  if (reason) g.note(s.p, a.art.name + ' abgebrochen. ' + reason, 'bad')
}

function areaTargets(g, p, id, focus, victims = new Set()) {
  const { radius, limit } = arts[id]
  // Outside duels only an explicitly selected player can enter the area attack.
  const opponent = focus && g.online.get(focus)?.p
  const pool = g.arena ? g.players : opponent ? [...g.mobs, opponent] : g.mobs
  const list = pool.filter(m =>
    m.hp > 0 && dist(p, m) <= radius && !safe(m) && samePlane(p, m) &&
    (m.name ? g.canPvP(p, m) : species[m.type]?.dmg && (id !== 'N19' || ordinary(m))) &&
    !invisible(m, g.now) && sight(p, m) && g.hunts.canHit(p, m))
  const selected = []
  for (const m of list.sort((a, b) => dist(a, p) - dist(b, p))) {
    if (!victims.has(m) && victims.size >= limit) continue
    victims.add(m)
    selected.push(m)
  }
  return selected
}

function practice(a, p) {
  if (a.trained) return
  a.trained = true
  const { mode, art, id } = a
  if (id === 'N04' || id === 'N15') train(p, 'focus')
  else if (art.section === 'Kampfkunst' || id === 'N03') train(p, mode, 'tactics', 'anatomy')
  else if (art.target === 'enemy' || art.target === 'area') train(p, mode, 'tactics')
  else train(p, 'tactics')
}

function strike(g, s, a, target) {
  const { p } = s
  const { id, art, mode } = a
  const ranged = art.group === 'ranged'
  const fx = ranged ? 'arrow' : 'swing'
  const motion = { weapon: mode, slot: -1, ms: ranged ? 0 : art.recovery }
  if (id !== 'N19' && !lands(g, p, target, fx, mode, motion)) return
  if (!art.factor) {
    if (g.war.onHit(a, p, target, 0)) practice(a, p)
    return
  }
  const { damage, delay, extra } = armament(p, g.now)
  const pvp = !!target.name
  const max = pvp ? maxima(target).hp : target.max
  const execute = !!art.execute && target.hp < max / 4
  const factor = execute ? art.execute : art.factor
  const hits = art.hits || 1
  let normal = damage * (ranged ? 950 : 750) / weapons[mode].delay
  if (pvp) {
    normal = versusPlayer(damage, delay, false, s.next - a.at, art, execute) / art.factor
    normal *= 0.82 + 0.36 * g.attackRoll()
    if (ranged) normal *= (1.11 + 0.07 * (rank(p, mode) / 100) ** 4) * (1 + extra.attack / 50)
  } else normal *= g.darkState(p).attackMult
  normal *= g.war.power(p, pvp)
  const shield = id === 'N07' && hasShield(p) ? 1.25 : 1
  const rolled = rollDamage(normal * factor / hits * shield, p, mode, {
    pvp, varianceRoll: pvp ? 0.5 : g.damageRoll?.() ?? 0.5,
    critRoll: art.noCrit || execute ? 1 : g.critRoll?.() ?? 1,
  })
  let d = rolled.damage
  if (pvp) {
    const spent = a.pvpDamage.get(target) || 0
    d = Math.min(d, Math.floor(max * (art.pvpCap || 0.35)) - spent)
    if (d <= 0) return
    a.pvpDamage.set(target, spent + d)
  }
  if (rolled.crit) motion.crit = true
  const apply = m => {
    const before = m.hp
    const value = pvp ? g.duelDamage(m, d, false, ranged) : g.mobDamage(m, d)
    g.event(p, ranged ? 'impact' : fx, m, value, ranged ? undefined : motion)
    g.hit(p, m, d, false, ranged)
    const dealt = Math.max(0, Math.min(before, before - m.hp))
    if (dealt > 0) practice(a, p)
    g.war.onHit(a, p, m, dealt, normal)
  }
  if (ranged) g.projectiles.launch(p, fx, target, motion, apply)
  else apply(target)
}

// Only the book and absolute deadlines belong to the save. Targets, queued
// input and the path are session-local and can never be replayed after login.
export function advanceArt(g, s, pay) {
  const { p, art: a } = s
  const { id, art, target, start, end } = a
  const stop = reason => interruptArt(g, s, reason)
  if (s.match || s.away || p.death || p.hp <= 0 || p.trip || p.jail || p.room || p.instance !== start.instance)
    return stop()
  if (p.stunnedUntil > g.now) return stop('Betäubt.')
  reconcile(p)
  if (p.weapon !== a.mode || weaponKey(p) !== a.key) return stop('Waffe gewechselt.')
  if (!valid(g, p, target, art)) return stop('Ziel verloren.')
  if (!a.paid) {
    if ((end || art.stationary) && dist(p, start) > 0.01) return stop('Position verändert.')
    const error = unavailable(g, s, id, art)
    if (error) return stop(error)
    if (target !== p) p.a = Math.atan2(target.x - p.x, target.z - p.z)
    if (g.now < a.release) return
    if (end && (dist(p, target) < (art.min || 0) || !openPath(g, p, end, !!target.name))) return stop('Weg versperrt.')
    if (art.target === 'area' && !areaTargets(g, p, id, a.focus).length) return stop('Ziel verloren.')
    if (!pay(p, art.cost)) return stop('Material fehlt.')
    p.sp -= art.sp
    if (id === 'N12') p.hp = Math.max(1, p.hp - Math.round(maxima(p).hp * 0.12))
    if (art.target === 'enemy' || art.target === 'area') p.lastAttack = g.now
    else g.engage(p)
    recharge(p, id, g.now, art.cooldown)
    if (id === 'N25') recharge(p, 'master', g.now, art.cooldown)
    a.paid = true
  }
  if (end) {
    const t = Math.min(1, (g.now - a.release) / art.travel)
    const next = { x: start.x + (end.x - start.x) * t, z: start.z + (end.z - start.z) * t }
    if (!openPath(g, p, next, !!target.name)) return stop('Weg versperrt.')
    Object.assign(p, next)
    s.movedAt = g.now
    if (t < 1) return
    if (id === 'N03') train(p, 'focus')
    if (dist(p, target) > (id === 'N15' ? 3 : weapons[p.weapon].range)) return stop('Ziel ausgewichen.')
  }
  if (art.target === 'self' || art.target === 'ally') {
    delete s.art
    g.war.support(id, p, target)
    practice(a, p)
    return
  }
  const count = art.hits || 1
  while (a.count < count && g.now >= a.release + a.count * (art.interval || 0)) {
    if (art.target === 'enemy' && !valid(g, p, target, art)) return stop()
    const targets = art.target === 'area' ? areaTargets(g, p, id, a.focus, a.victims) : [target]
    a.count++
    for (const m of targets) strike(g, s, a, m)
  }
  if (a.count === count) delete s.art
}

export function artView(g, p, near) {
  const actions = []
  for (const { p: actor, art: a } of g.online.values()) {
    if (!a || (actor !== p && !near(actor) && a.target !== p)) continue
    actions.push({ id: a.id, from: actor.id, to: a.target.id, at: a.at, until: a.finish, radius: a.art.radius })
  }
  g.war.view(p, near, actions)
  return actions
}
