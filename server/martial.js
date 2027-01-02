import { pvpAttack } from '../client/pvpMagic.js'
import { leagueLock } from '../client/arenaRooms.js'
import { inWeather } from './regionalWeather.js'
import { clearShot } from '../client/cover.js'
import { attackFactor } from './runeCombat.js'
import { activeStone, artCost } from '../client/gear.js'
import { inClass, teacherFor, manualSource } from '../client/academy.js'
import { groundArea } from '../client/elements.js'
import { inFront, shotHeading } from '../client/facing.js'
import { practiceTarget, recordPractice, practiceStance, paySupplies } from './academy.js'
import { artPvpFactor, duelDamageFactors, arts, martialItems, schoolRank, availableSupply } from '../client/martial.js'
import { clear, nearby, safe, dist, names, localObjects } from '../client/world.js'
import { swimming } from '../client/land.js'
import { leap } from '../client/relief.js'
import { sight, species } from '../client/depths.js'
import { weapons, rank, speedBonus, train, maxima } from '../client/progression.js'
import { weaponKey, thresholdWear, wears, remaining, rollDamage } from '../client/combat.js'
import { armament, reconcile } from '../client/equipment.js'
import { hasShield, teamTarget, ordinary } from './warrior.js'
import { samePlane } from './instances.js'
import { concealed, detects, reveal } from './karma.js'
import { freePoint, lands, recharge, versusPlayer } from './combat.js'

import { trainedArt, mastery, actionPower } from '../client/masteries.js'
import {artBoost,artContact} from './masteryEffects.js'

function missing(p, cost) {
  for (const [k, n] of Object.entries(cost))
    if (availableSupply(p, k) < n) return (names[k] || martialItems[k]) + ' fehlt (' + availableSupply(p, k) + '/' + n + ').'
}

function learn(g, p, id, art, pay) {
  if (p.arts?.includes(id)) return
  const fail = text => g.note(p, text, 'bad')
  if (schoolRank(p, art) < art.rank) return fail('Zum Lernen brauchst du Rang ' + art.rank + '.')
  const teacher = teacherFor(art.group)
  if (art.learn.gold && !inClass(p, teacher))
    return fail('Besuche ' + teacher.name + ' in Lichtfurt.')
  if (!pay(p, art.learn)) return fail(art.learn.gold ? missing(p, art.learn) : manualSource(art))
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

function unavailable(g, s, id, art, checkStamina = true) {
  if(leagueLock(s.p,id)) return leagueLock(s.p,id)
  const { p } = s
  if (p.silencedUntil > g.now) return 'Durch Störschuss gesperrt.'
  if (id === 'F19' && remaining(p, 'invisible', g.now)) return 'Noch nicht bereit.'
  if (!p.arts?.includes(id)) return 'Noch nicht erlernt.'
  if (weapons[p.weapon].group !== art.group || rank(p, p.weapon) < art.rank)
    return 'Aktive Waffe benötigt Rang ' + art.rank + '.'
  if (s.saddle || s.taming || p.mount || p.boat || p.room || leap(p, g.now) || swimming(p, g.elements.ice))
    return 'Nur zu Fuß auf festem Boden möglich.'
  const offensive = art.field || art.target === 'area' || art.target === 'enemy'
  if (offensive && p.fortressUntil > g.now) return 'In der Schildfestung sind keine Angriffe möglich.'
  if (id === 'N12' && p.hp <= maxima(p).hp / 4) return 'Du brauchst mehr als 25 % Leben.'
  if (id === 'N04' && p.sp >= maxima(p).sp) return 'Du hast bereits volle Ausdauer.'
  if ((id === 'N25' || id === 'F25') && remaining(p, 'master', g.now)) return 'Meisterpause läuft.'
  if (art.travel && p.rootUntil > g.now) return 'Du bist gefesselt.'
  if (offensive && id !== 'N19' && wears(p.weapon) && p.wear?.[weaponKey(p)] >= thresholdWear) return 'Die Waffe ist stumpf.'
  if (art.stationary && g.now - s.movingAt < 1600 && (s.dx || s.dz || s.goal)) return 'Zum Zielen stehen bleiben.'
  if (remaining(p, id, g.now)) return 'Noch nicht bereit.'
  if (checkStamina && p.sp < art.sp) return 'Du brauchst ' + art.sp + ' Ausdauer.'
  return missing(p, art.cost)
}

function valid(g, p, target, art) {
  if (!target) return false
  if (art.field || art.target === 'self' || art.target === 'area') return target === p
  if (art.target === 'ally') return teamTarget(g, p, target, art.range)
  const range = (target.name && art.pvpRange) || art.range || weapons[p.weapon].range
  if (!inFront(p, target)) return false
  if (target.type === 'dummy') return !!practiceTarget(g, p, target.id, range)
  const distance = dist(p, target)
  return target.hp > 0 && !target.death &&
    distance <= range && distance < g.viewRange(p) && inWeather(g,p,target) && g.hunts.canHit(p, target) &&
    (target.type !== 'guard' || clearShot(g, p, target)) &&
    g.enemy(p, target.id, range, undefined, target) === target
}

export function changedWeapon(g, s) {
  const { p, art, pendingCast } = s
  g.war.combos.current(p)
  if (weapons[p.weapon].group !== 'melee') g.war.clear(p, true)
  if (weapons[p.weapon].group !== 'ranged')
    g.war.remove(e => e.source === p && ['F02', 'F15', 'F25'].includes(e.id))
  if (art && (art.mode !== p.weapon || art.key !== weaponKey(p))) interruptArt(g, s, 'Waffe gewechselt.')
  if (pendingCast && ((pendingCast.weapon || 'magic') !== p.weapon ||
    (pendingCast.key && pendingCast.key !== weaponKey(p)))) delete s.pendingCast
}

function lock(s, until) {
  s.next = until
  s.p.artLock = until
}

function treeShot(g, p, point) {
  return Number.isFinite(point?.x) && Number.isFinite(point.z) && dist(p, point) <= 18 &&
    !g.arena && !p.instance && clearShot(g, p, point, true) && localObjects(point, 0.1).some(o =>
      o.type === 'tree' && dist(o, point) < 0.1 && !(g.spent[o.id] > g.now) && !g.events.protects(o))
}

function retreat(g, p) {
  let end = { x: p.x, z: p.z }
  const obstacles = nearby(p, g.db.homes, 6)
  for (let i = 1; i <= 40; ++i) {
    const next = { x: p.x - Math.sin(p.a || 0) * i / 8, z: p.z - Math.cos(p.a || 0) * i / 8 }
    if (safe(next) || !clear(next, obstacles) || !sight(p, next)) break
    end = next
  }
  return end
}

// Use the same admission checks for observations. Never reserve or consume a combo.
export function possibleArt(g, s, id, target, point) {
  const {p} = s
  const combo = id === 'N03' ? g.war.combos.books.get(p)?.list.filter(c =>
    c.id === id && c.until > g.now && (!c.target || c.target === target)) : null
  const art = trainedArt(p,id,artCost(p, combo?.length ? g.war.combos.adjusted(arts[id], combo) : arts[id]),id==='F20'&&g.war.marked(p,target))
  if (unavailable(g,s,id,art) || !valid(g,p,target,art) || dist(p,target) < (art.min || 0)) return false
  if (point && !inFront(p,point)) return false
  if (art.field && g.hunterFields.check(p,id,point)) return false
  if (id === 'F09') return !!dist(p,retreat(g,p)) || p.slow > g.now || p.caltropsUntil > g.now
  return !art.travel || openPath(g,p,travelEnd(g,p,target,id),!!target.name)
}

function travelEnd(g,p,target,id) {
  const distance = dist(p, target)
  // Close the gap against a fleeing player without tracking their future
  // position. The path is fixed at the start and still subject to cover.
  const gap = g.arena && id === 'N03' && target.name ? 0.85 : 1.65
  const t = distance > gap ? 1 - gap / distance : 0
  return { x: p.x + (target.x - p.x) * t, z: p.z + (target.z - p.z) * t }
}

const observations = new WeakMap()

export function requestArt(g, s, m, pay, buffer) {
  const { p } = s
  const id = m.art
  if (typeof id !== 'string' || !Object.hasOwn(arts, id) || s.art || p.hp <= 0) return
  let art = arts[id]
  if (m.op === 'learnArt') return learn(g, p, id, art, pay)
  if (m.id !== undefined && (typeof m.id !== 'string' || !m.id)) return
  reconcile(p)
  const fail = text => g.note(p, text, 'bad')
  const error = unavailable(g, s, id, trainedArt(p,id,artCost(p,art),id==='F20'&&g.war.marked(p,g.online.get(m.id)?.p || g.mobs.find(o=>o.id===m.id))), id !== 'N03')
  if (error) return fail(error)
  if (s.next - g.now > buffer) return fail('Noch nicht bereit.')
  if (art.target === 'enemy') m = { ...m, id: g.attackId(p, m.id, art.range ?? weapons[p.weapon].range) }
  const tree = id === 'F03' && m.point !== undefined
  const point = m.point && (tree || art.target === 'ground') ? { x: m.point.x, z: m.point.z } : undefined
  if (point && !inFront(p, point)) return fail('Kein gültiges Ziel in Reichweite.')
  if (tree && !treeShot(g, p, point)) return fail('Wähle einen erreichbaren Baum.')
  if (art.field) {
    const reason = g.hunterFields.check(p, id, point)
    if (reason) return fail(reason)
  }
  const range = art.range ?? weapons[p.weapon].range
  if (m.id === undefined && (art.target === 'area' || art.field)) {
    const attacker = g.aggressor(p, art.range || art.radius || range, art.target === 'area')
    if (attacker) m = { ...m, id: attacker.id }
  }
  const heading = shotHeading(p, m.heading) ?? (p.a || 0)
  // Named targets still need full validation. Free casts carry a direction,
  // never a fabricated combatant or a client-supplied impact position.
  let target = p
  if (art.target === 'ally') target = g.online.get(m.id)?.p
  if (art.target === 'enemy' && !tree) {
    // A buffered miss must not acquire an enemy that just walked into view.
    target = m.empty && !m.id ? undefined :
      practiceTarget(g, p, m.id, range, id) || g.enemy(p, m.id, range, shotHeading(p, m.heading))
  }
  const empty = !target && m.id === undefined
  if (empty) target = freePoint(g, { x: p.x, z: p.z }, heading, range)
  const selected = g.war.combos.select(p, id, target)
  art = trainedArt(p,id,artCost(p,g.war.combos.adjusted(art, selected)),id==='F20'&&g.war.marked(p,target))
  if (id === 'F12' && g.duelTuning)
    art = { ...art, windup: art.windup + g.duelTuning.aim - arts.F12.windup }
  if (id === 'N03' && p.sp < art.sp) return fail('Du brauchst ' + art.sp + ' Ausdauer.')
  if (!empty && (!target || (!tree && !valid(g, p, target, art)) || dist(p, target) < (art.min || 0)))
    return fail('Kein gültiges Ziel in Reichweite.')
  const start = { x: p.x, z: p.z, instance: p.instance }
  let end
  if (id === 'F09') {
    end = retreat(g, p)
    if (!dist(p, end) && !(p.slow > g.now || p.caltropsUntil > g.now)) return fail('Der Weg ist versperrt.')
  } else if (art.travel && !empty) {
    end = travelEnd(g,p,target,id)
    if (!openPath(g, p, end, !!target.name)) return fail('Der Weg ist versperrt.')
  }
  if (s.next > g.now) {
    const locked = art.field || tree || art.target === 'area' ? m.id : target.id
    s.pendingCast = { at: s.next, instance: p.instance, weapon: p.weapon, key: weaponKey(p), message: { ...m, id: locked, empty, heading } }
    return
  }
  delete s.pendingCast
  delete s.bench
  delete s.innSeat
  const record = !tree && !empty && s.demonstrate?.(s,id,target,point)
  const book = g.war.combos.current(p, true)
  const combo = g.war.combos.consume(book, selected)
  const hidden = concealed(g,p)
  // Only a live Shadow Cloak combo can cover the stationary aim.
  // Never extend a deadline or restore concealment lost to damage.
  const aimedCloak = id === 'F12' && combo.F19 && p.cloakUntil
  const opening = aimedCloak ? false : reveal(g, p)
  const release = g.now + art.windup
  const finish = release + (art.travel || 0) + (art.hits ? (art.hits - 1) * art.interval : 0)
  if (id === 'F10') p.volleyUntil = finish
  const speed = p.falconUntil > g.now && art.group === 'ranged' ? 1.3 : 1
  const recovery = Math.round(art.recovery / speed * (1 - Math.min(0.2, speedBonus(p.stats.dex))))
  s.art = { id, art, target, mode: p.weapon, key: weaponKey(p), start, end, at: g.now, release, finish,
    aimedCloak, opening, hidden, book, combo, tree, point, empty, heading, streak: 0, focus: m.id, count: 0, victims: new Set(), pvpDamage: new Map() }
  if (record) observations.set(s.art,record)
  lock(s, finish + recovery)
  if (!art.windup) advanceArt(g, s, pay)
}

// Spell preparation shares the session lock, interruption and viewer filtering
// with martial arts. Nothing is paid or persisted until normal cast validation
// runs again on release.
export function prepareSpell(g, s, id, spell, duration, target, point, heading, hidden) {
  const { p } = s
  const release = g.now + duration
  // Capture the decision before locking input. Commit only after successful payment.
  const record = s.demonstrate?.(s, id, target, point)
  s.art = {
    id, spell: true, art: { name: spell.name, interrupt: g.duelTuning?.interrupt ?? 350 },
    mode: p.weapon, key: weaponKey(p), start: { instance: p.instance, facing: p.a },
    target: target || p, point, heading, hidden, at: g.now, release, finish: release,
  }
  if (record) observations.set(s.art, record)
  lock(s, release)
}

export function interruptArt(g, s, reason) {
  const a = s.art
  if (!a) return
  if(!a.paid&&a.release>g.now&&reason!=='Bewegung.'&&reason!=='Position verändert.') g.drillBreak?.(s.p,a.id)
  delete s.art
  if (a.id === 'F10') delete s.p.volleyUntil
  if (!a.paid) lock(s, g.now + (a.art.interrupt || a.art.recovery))
  if (a.spell && reason) s.spellInterruptedAt = g.now
  if (reason) g.note(s.p, a.art.name + ' abgebrochen. ' + reason, 'bad')
}

function areaTargets(g, p, id, focus, victims = new Set(), center = p) {
  const { radius, limit } = arts[id]
  // Outside duels only the selected player or the current AI attacker can enter the area attack.
  const opponent = focus && g.online.get(focus)?.p
  const pool = g.arena ? g.players : opponent ? [...g.mobs, opponent] : g.mobs
  const list = pool.filter(m =>
    m !== center && m.hp > 0 && dist(center, m) <= radius && !safe(m) && samePlane(p, m) &&
    (m.name ? g.canPvP(p, m, true) : species[m.type]?.dmg && (id !== 'N19' || ordinary(m))) &&
    clearShot(g, center, m) && g.hunts.canHit(p, m))
  const selected = []
  for (const m of list.sort((a, b) => dist(a, center) - dist(b, center))) {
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
  if (art.group === 'ranged') {
    if (id === 'F19') train(p, 'stealth')
    else if (art.field || art.target === 'enemy') train(p, mode, 'tactics')
    else train(p, 'focus')
  } else if (id === 'N04' || id === 'N15') train(p, 'focus')
  else if (art.section === 'Kampfkunst' || id === 'N03') train(p, mode, 'tactics', 'anatomy')
  else if (art.target === 'enemy' || art.target === 'area') train(p, mode, 'tactics')
  else train(p, 'tactics')
}

function placeField(g, p, a, position, step) {
  const { id, mode } = a
  const opponent = g.online.get(a.focus)?.p
  const focus = id === 'F21' ? (position.name ? position.id : undefined)
    : opponent && g.canPvP(p, opponent) && clearShot(g, p, opponent) && dist(p, opponent) < g.viewRange(p) && inWeather(g,p,opponent) ? opponent.id : undefined
  const normal = armament(p, g.now).damage * 950 / weapons[mode].delay * g.darkState(p).attackMult * g.war.power(p, false)
  const credit = () => practice(a, p)
  const place = point => g.hunterFields.place(p, id, point, normal, focus, step, credit, mode)
  if (id === 'F18' || id === 'F21') {
    const motion = { weapon: mode, slot: -1, ms: 0, art: id, step }
    if (id === 'F21' && !lands(g, p, position, 'arrow', mode, motion)) return
    g.projectiles.launch(p, 'arrow', position, motion, place)
  } else place(position)
}

function strike(g, s, a, target) {
  const { p } = s
  const { id, art, mode } = a
  const ranged = art.group === 'ranged'
  const fx = ranged ? 'arrow' : 'swing'
  const motion = { weapon: mode, slot: -1, ms: ranged ? 0 : art.recovery }
  if (ranged) Object.assign(motion, { art: id, step: a.count, bonus: a.streak })
  else if (id === 'N06') Object.assign(motion, { art: id, step: a.count })
  if (id === 'F05') {
    if (g.war.add(id, p, target,Math.round(art.duration * actionPower(p, id)) + (mastery(p,'sniper')>=25?1000:0))) {
      p.aimStarted=g.now
      g.war.combos.open(p, id, target, a.book)
    }
    practice(a, p)
    return
  }
  // Cloak guarantees only the PvE accuracy roll. Projectiles still
  // revalidate cover, target identity, death and instances on landing.
  const ambush = a.combo.F19
  if (id !== 'N19' && !(ambush && !target.name) &&
      !lands(g, p, target, fx, mode, motion, ambush ? 20 : 0)) {
    if (target.type === 'dummy') recordPractice(g, p, target, mode, 0)
    a.streak = 0
    return
  }
  if (!art.factor) {
    if (g.war.onHit(a, p, target, 0)) practice(a, p)
    return
  }
  const { damage, delay, extra } = armament(p, g.now)
  const pvp = !!target.name
  const max = pvp ? maxima(target).hp : target.max
  const threshold = a.combo.N01 ? (pvp ? 0.27 : 0.30) : 0.25
  const execute = !!art.execute && target.hp < max * threshold
  const factor = id === 'F23' ? 1.2 + 0.6 * a.streak : (execute ? art.execute : art.factor) / (art.hits || 1)
  let normal = damage * (ranged ? 950 : 750) / weapons[mode].delay
  if (pvp) {
    normal = versusPlayer(damage, delay, false, s.next - a.at, art, execute) / art.factor
    // PvP uses action time rather than raw weapon multipliers.
    if (id === 'N10' || id === 'N22') normal *= 1.07
    if (id === 'F01' || id === 'F20') normal *= 1.04
    normal *= 0.82 + 0.36 * g.attackRoll()
    const factors = g.arena ? (g.duelTuning?.damage ?? duelDamageFactors) : undefined
    normal *= pvpAttack * artPvpFactor(ranged, target.weapon, factors)
    if (ranged) {
      const steady = s.movedAt === undefined || g.now - s.movedAt >= 250
      normal *= steady ? (1.11 + 0.07 * (rank(p, mode) / 100) ** 4) * (1 + extra.attack / 50)
        : (0.89 + 0.0007 * rank(p, mode)) * (1 + extra.attack / 200)
    }
  } else normal *= g.darkState(p).attackMult
  const bonus = a.combo.N05 ? (pvp ? 0.07 : 0.15) : a.combo.F04 ? (pvp ? 0.10 : 0.20) : 0
  normal *= actionPower(p, id)
  const direct = normal * g.war.power(p, pvp, ranged ? target : null, a.opening && ranged && a.count === 1, bonus)
  normal *= g.war.power(p, pvp)
  const shield = id === 'N07' && hasShield(p) ? 1.25 : 1
  const stone = art.target === 'area' ? undefined : activeStone(p,0)
  const rolled = rollDamage(direct * factor * shield * attackFactor(p,target) * artBoost(g,s,a,target), p, mode, {
    critBonus: (art.critBonus || 0) + (ranged && p.falconUntil > g.now ? 0.15 : 0),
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
  // The result belongs to this particular contact, even if a later strike
  // has already been released by the time the client gets the snapshot.
  const contact = id === 'N06' ? { step: a.count } : execute ? { execute: true } : undefined
  const apply = m => {
    const before = m.hp
    const value = pvp ? g.duelDamage(m, d, false, ranged,p) : g.mobDamage(m, d)
    g.event(p, ranged ? 'impact' : fx, m, value, ranged ? undefined : motion)
    if (m.type === 'dummy') {
      recordPractice(g, p, m, mode, d, rolled.crit, id)
      g.war.flash(id, p, m, false, contact)
      return
    }
    g.hit(p, m, d, false, ranged, art.target === 'area' && !!m.name, mode, stone?.id, art.target==='area'?undefined:{crit:rolled.crit, hidden:a.hidden && a.count===1})
    const dealt = Math.max(0, Math.min(before, before - m.hp))
    if (dealt > 0) {
      artContact(g,p,a,m)
      practice(a, p)
      if (id === 'F23') a.streak++
      if (art.splash) for (const other of areaTargets(g, p, id, a.focus, a.victims, m)) {
        const splash = Math.min(Math.round(normal * art.splash * attackFactor(p,other)), other.name ? Math.floor(maxima(other).hp * 0.35) : Infinity)
        g.event(p, 'splash', other, other.name ? g.duelDamage(other, splash, false, true) : g.mobDamage(other, splash))
        g.hit(p, other, splash, false, true, !!other.name, mode)
      }
    }
    g.war.onHit(a, p, m, dealt, normal, contact)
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
  if (a.spell) {
    if (p.silencedUntil > g.now) return stop('Störschuss.')
    if (g.now < a.release) return
    delete s.art
    lock(s, g.now + 350)
    const turned = target === p && !a.point && groundArea(id) && p.a !== start.facing
    a.completed = g.cast(s, id, target === p ? undefined : target.id, a.point, turned ? p.a : a.heading, a.hidden, true, observations.get(a)) === true
    return
  }
  if (a.point && !inFront(p, a.point)) return stop('Ziel verloren.')
  if (!a.empty && (a.tree ? !treeShot(g, p, a.point) : !valid(g, p, target, art))) return stop('Ziel verloren.')
  if (art.field && (!a.paid || id === 'F18')) {
    const error = g.hunterFields.check(p, id, a.point)
    if (error) return stop(error)
  }
  if (!a.paid) {
    if ((end || art.stationary) && dist(p, start) > 0.01) return stop('Position verändert.')
    const error = unavailable(g, s, id, art)
    if (error) return stop(error)
    if (g.now < a.release) return
    if (end && (dist(p, target) < (art.min || 0) || !openPath(g, p, end, !!target.name))) return stop('Weg versperrt.')
    const cost = art.hits && art.cost.arrow ? { ...art.cost, arrow: 1 } : art.cost
    if (!paySupplies(p, cost, pay, g.now)) return stop('Material fehlt.')
    if (a.aimedCloak) {
      const covered = a.aimedCloak === p.cloakUntil && p.cloakUntil > g.now
      a.hidden = concealed(g, p)
      a.opening = reveal(g, p) && covered
      if (!a.opening) delete a.combo.F19
    }
    observations.get(a)?.()
    observations.delete(a)
    p.sp -= art.sp
    if (id === 'N12') p.hp = Math.max(1, p.hp - Math.round(maxima(p).hp * 0.12))
    if (art.field || art.target === 'enemy' || art.target === 'area') p.lastAttack = g.now
    else g.engage(p)
    g.recordTrial?.(p,id)
    recharge(p, id, g.now, art.cooldown)
    if (id === 'F19') recharge(p, 'invisible', g.now, 75)
    if (id === 'N25' || id === 'F25') recharge(p, 'master', g.now, art.cooldown)
    a.paid = true
  }
  if (end) {
    const t = Math.min(1, (g.now - a.release) / art.travel)
    const next = { x: start.x + (end.x - start.x) * t, z: start.z + (end.z - start.z) * t }
    if (!openPath(g, p, next, !!target.name)) return stop('Weg versperrt.')
    Object.assign(p, next)
    s.movedAt = g.now
    if (t < 1) return
    if (id === 'N03' && target.type !== 'dummy') train(p, 'focus')
    if (dist(p, target) > (id === 'N15' ? 3 : weapons[p.weapon].range)) return stop('Ziel ausgewichen.')
  }
  if (a.tree) {
    delete s.art
    g.projectiles.launch(p, 'arrow', a.point, { art: id, weapon: a.mode, slot: -1, ms: 0, step: 1 }, point => {
      if (treeShot(g, a.start, point)) g.elements.plan('fire', point)?.(p)
    })
    return
  }
  if (a.empty && art.travel && g.now < a.finish) return
  if (a.empty && (art.target === 'ally' || id === 'F05')) {
    // No partner to protect, jump to or mark. Only show the gesture.
    s.freeCue = { id, from: p.id, active: true, empty: true, at: g.now, until: g.now + 400 }
    delete s.art
    return
  }
  if (!art.field && (art.target === 'self' || art.target === 'ally')) {
    delete s.art
    g.war.support(id, p, target, a.combo)
    if (!['N02', 'F02'].includes(id) || !practiceStance(g, p, id)) practice(a, p)
    return
  }
  const count = art.hits || 1
  while (a.count < count && g.now >= a.release + a.count * (art.interval || 0)) {
    // A delayed server tick cannot release a whole quiver in one instant.
    const lag = g.now - (a.release + a.count * (art.interval || 0))
    if (art.hits && art.cost.arrow && lag > 100) {
      a.release += lag
      a.finish += lag
      if (id === 'F10') p.volleyUntil = a.finish
      lock(s, s.next + lag)
    }
    if (!a.empty && art.target === 'enemy' && !valid(g, p, target, art)) return stop()
    const targets = art.target === 'area' ? areaTargets(g, p, id, a.focus, a.victims) : [target]
    if (a.count && art.cost.arrow && !paySupplies(p, { arrow: 1 }, pay, g.now)) return stop('Pfeil fehlt.')
    a.count++
    if (a.empty) {
      // Preserve wind-up, arrow cadence and costs. No hit callbacks, training,
      // life drain, status, combos or poison clouds for a shot into empty air.
      const aim = freePoint(g, p, shotHeading(p, a.heading), art.range ?? weapons[a.mode].range)
      const bow = art.group === 'ranged'
      const motion = { weapon: a.mode, slot: -1, ms: bow ? 0 : art.recovery, art: id, step: a.count }
      if (bow) g.projectiles.launch(p, 'arrow', aim, motion, () => {})
      else g.event(p, 'swing', aim, undefined, motion)
    } else if (art.field || id === 'F21') placeField(g, p, a, a.point || target, a.count)
    else for (const m of targets) strike(g, s, a, m)
    if (id === 'N22' && g.canShatterIce?.(p)) {
      const normal = armament(p, g.now).damage * 750 / weapons[a.mode].delay *
        g.darkState(p).attackMult * g.war.power(p, false)
      g.shatterIce(p, targets, normal, a.pvpDamage)
    }
  }
  if (a.count === count) {
    if (id === 'F10') delete p.volleyUntil
    delete s.art
  }
}

export function artView(g, p, near) {
  const actions = []
  for (const { p: actor, art: a, freeCue } of g.online.values()) {
    if (freeCue?.until > g.now && (actor === p || (near(actor) && !concealed(g, actor))))
      actions.push(freeCue)
    if (!a || (actor !== p && !near(actor) && a.target !== p)) continue
    if (actor !== p && concealed(g, actor) && !detects(g, p, actor)) continue
    if (actor !== p && (a.id === 'F04' || a.id === 'F17' || a.id === 'F22')) {
      // Show the preparation, never send a hidden trap's destination.
      actions.push({ id: a.id, from: actor.id, at: a.at, until: a.finish, release: a.release })
      continue
    }
    if (a.spell) {
      // Signal the casting window, never the chosen target or ground position.
      actions.push({ id: a.id, spell: true, from: actor.id, at: a.at, until: a.release })
      continue
    }
    if (a.target !== p && concealed(g, a.target) && !detects(g, p, a.target)) continue
    actions.push({ x: a.point?.x, z: a.point?.z, id: a.id, from: actor.id, to: a.target.id, at: a.at, until: a.finish, release: !a.paid ? a.release : undefined, radius: a.art.radius })
  }
  g.war.view(p, near, actions)
  g.hunterFields.view(p, near, actions)
  return actions
}
