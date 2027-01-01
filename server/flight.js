import { combatTime } from '../client/survival.js'
import { leap } from '../client/relief.js'
import { wet } from '../client/land.js'
import { clear, nearby } from '../client/world.js'
import { launchMs, flightSpeed, maxFlight, climbRate, landingSite, flightStep, flying } from '../client/flight.js'

function ready(g,s) {
  const p = s.p, now = g.now
  return p.mount === 'skywing' && p.steeds.includes(p.mount) && !g.arena && !s.match && !s.ticket &&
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
    s.tapLift = s.autoUntil = 0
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
  const dir = g.now < s.liftUntil ? s.lift || s.tapLift : 0
  s.tapLift = 0
  // One tap takes off and settles into a low hover. Down always overrides automatic ascent.
  if (dir < 0) f.launched = true
  const floor = !clear(p,nearby(p,g.db.homes),.8,true) ? 14 : wet(p) ? 2 : 0
  const next = f.height + step * (f.launched ? dir : 1)
  if (next <= 0 && landingSite(p,g.db.homes)) {
    delete p.flight
    s.next = g.now + 350
    s.lift = 0
    return true
  }
  f.height = Math.min(maxFlight, Math.max(floor, .01, next))
  if (!f.launched && f.height >= 4) {
    f.launched = true
    if (!dir) f.height = 4
  }
  f.blocked = dir < 0 && next < floor ? 'land' : undefined
  if (f.height >= 1 && g.now-s.movingAt < 1600 && (s.dx || s.dz)) {
    const dist = dt*flightSpeed
    if (flightStep(p,s.dx*dist,s.dz*dist,f.height,g.db.homes)) s.movedAt = g.now
    else f.blocked = 'climb'
  }
  if (landingSite(p,g.db.homes)) { f.x = p.x; f.z = p.z }
  return true
}
