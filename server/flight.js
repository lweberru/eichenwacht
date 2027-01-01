import { hasSteed } from '../client/mounts.js'
import { flightClearance } from './roofFlight.js'
import { combatTime } from '../client/survival.js'
import { leap } from '../client/relief.js'
import { launchMs, flightSpeed, maxFlight, climbRate, pitchLift, landingHeight, landingSite, flightStep, flying } from '../client/flight.js'

function ready(g,s) {
  const p = s.p, now = g.now
  return p.mount === 'skywing' && hasSteed(p, p.mount) && !g.arena && !s.match && !s.ticket &&
    !s.away && !s.saddle && !(s.work?.until > now) && !s.supplyJob && !s.art && !s.taming && !s.pendingCast &&
    !p.instance && !p.room && !p.boat && !p.trip && !p.death && !p.jail && p.hp > 0 &&
    !leap(p,now) && !(p.stunnedUntil > now || p.rootUntil > now || p.artLock > now) &&
    !combatTime(p,now) && !(p.lastHit + 12000 > now || p.lastAttack + 12000 > now || p.engagedUntil > now)
}

export function steerFlight(g,s,direction) {
  const p = s.p
  if (![1,0,-1].includes(direction)) return
  if (!p.flight) {
    if (direction !== 1 || p.mount !== 'skywing') return
    if (!ready(g,s) || g.now < s.next || !landingSite(p,g.db.homes))
      return g.note(p,'Zum Start brauchst du Ruhe und freien, trockenen Boden.','bad')
    p.flight = {x:p.x,z:p.z,ready:g.now+launchMs,height:0}
    p.hidden = 0
    s.flightPitch = s.tapLift = s.autoUntil = 0
    s.goal = null
    s.dx = s.dz = 0
  } else if (direction < 0 && !flying(p)) {
    delete p.flight
    return
  }
  // A short tap can send both events between two world ticks.
  if (direction && flying(p)) s.tapLift = direction
  s.lift = direction
  s.liftUntil = g.now + 550
}

// A disconnect or restart must never strand a rider over water or inside a house.
export function recallFlight(p) {
  if (!p.flight) return
  const {x,z} = p.flight
  if (Number.isFinite(x) && Number.isFinite(z)) Object.assign(p,{x,z})
  delete p.flight
}

export function fly(g,s,dt) {
  const {p} = s, f = p.flight
  if (!f) return false
  if (!ready(g,s)) {
    recallFlight(p)
    g.note(p,'Flug abgebrochen.','bad')
    return false
  }
  s.sprinting = false
  if (g.now < f.ready) return true
  const step = climbRate * dt
  const moving = g.now-s.movingAt < 1600 && (s.dx || s.dz)
  const manual = g.now < s.liftUntil ? s.lift || s.tapLift : 0
  const dir = manual || (moving && f.launched ? pitchLift(s.flightPitch) : 0)
  f.vertical = Math.sign(dir)
  s.tapLift = 0
  // The chosen height survives automatic climbs. A held descent can land
  // only on a dry, unobstructed site, never just because a roof ended.
  if (dir < 0) f.launched = true
  const next = (dir > 0 ? f.height : f.cruise ?? f.height) + step * (f.launched ? dir : 1)
  if (dir < 0 && next <= landingHeight && f.height <= landingHeight + step &&
      landingSite(p,g.db.homes) && !flightClearance(p,g.db.homes).below) {
    delete p.flight
    s.next = g.now + 350
    s.lift = 0
    return true
  }
  f.cruise = Math.min(maxFlight, Math.max(.01, next))
  if (!f.launched && f.cruise >= 4) {
    f.launched = true
    if (!dir) f.cruise = 4
  }
  if (f.launched && !dir) f.cruise = Math.max(1, f.cruise)
  let advancing = false
  f.blocked = undefined
  if (moving) {
    const dist = dt*flightSpeed
    advancing = flightStep(p,s.dx*dist,s.dz*dist)
    if (advancing) s.movedAt = g.now
    else f.blocked = 'edge'
  }
  const {floor,obstacle,below,under} = flightClearance(p,g.db.homes,advancing ? s.dx : 0,advancing ? s.dz : 0)
  f.obstacle = floor > f.cruise ? obstacle : undefined
  f.height = Math.max(floor, f.cruise, f.height - step)
  const limit = Math.max(below,.01)
  if (!below && landingSite(p,g.db.homes)) { f.x = p.x; f.z = p.z }
  else if (!f.blocked && dir < 0 && f.height <= limit && next < limit) {
    f.blocked = 'land'
    f.obstacle = under || 'object'
  }
  return true
}
