import { perform } from './performance.js'
import { councilAction } from './council.js'
import { innAction, bandAction } from './tavern.js'
import { clear, nearby, town, dist } from '../client/world.js'
import { combatTime } from '../client/survival.js'
import { venues, venueInterior, venueX } from '../client/provinces.js'
import { journey, lines, departures, schedule, priceForTrip } from '../client/routes.js'
import { maxima } from '../client/progression.js'

export const currentVenue = (p) => p.room?.venue && venues.find((o) => o.id === p.room.venue)
// A saved position can be inside a new facade. Keep the character in
// the same neighbourhood, preferring the front of a relocated shop.
export function streetExit(origin, homes, venue) {
  const valid = q => town(q) && clear(q, nearby(q, homes))
  if (venue && origin && dist(origin, venue) <= venue.r + 2.5 && valid(origin)) return origin
  if(venue?.parcel){
    const q={x:venue.x+Math.sin(venue.a)*(venue.r+1.15),z:venue.z+Math.cos(venue.a)*(venue.r+1.15)}
    if(valid(q))return q
  }
  const centre = venue || origin
  // The outer wall may lie beyond the old circular protection zone.
  const inside = town(centre)
  if (inside || nearby(centre).some(o=>o.barrier)) {
    const radius = venue ? venue.r + 1.15 : 0.5
    for (let d = radius; d <= 12; d += 0.5)
      for (let j = 0; j < 32; j++) {
        const a = (venue?.a || 0) + j * Math.PI / 16
        const q = { x: centre.x + d * Math.sin(a), z: centre.z + d * Math.cos(a) }
        if (inside ? valid(q) : clear(q,nearby(q,homes))) return q
      }
    if (inside) return { x: inside.x, z: inside.z }
  }
  return { x: 0, z: 0 }
}
function reset(s, text) {
  Object.assign(s, { dx: 0, dz: 0, run: false, work: null, goal: null, pet: null, pendingTalk: null })
  s.send({ reset: true, log: text, tone: 'gold' })
}
// The collision-safe standing point remains the saved position. Only seated
// snapshots use the bench pose, so reconnecting or walking never traps a hero.
export function benchPose(s) {
  const { bench, p } = s
  if (!bench) return
  if (p.room || p.death || p.mount || p.trip || p.jail || s.saddle || s.match || s.away || dist(bench, p) > bench.r + 2.45) {
    delete s.bench
    return
  }
  return bench
}
export function visit(g, s, o) {
  const p = s.p
  if (o.type === 'seat' && s.bench?.id === o.id) {
    delete s.bench
    return reset(s, 'Du stehst auf.')
  }
  delete s.bench
  if (o.type === 'seat') {
    if (p.mount || s.saddle || p.boat || p.trip || s.match || combatTime(p, g.now))
      return g.note(p, 'Du kannst dich nur zu Fuß und außerhalb eines Kampfes setzen.', 'bad')
    for (const other of g.online.values())
      if (other !== s && benchPose(other)?.id === o.id) return g.note(p, 'Dieser Platz ist schon besetzt.', 'bad')
    s.bench = o
    return reset(s, 'Parkbank · Zum Aufstehen erneut antippen oder losgehen.')
  }
  if (o.type === 'sign' || o.type === 'relic') perform(g, p, 'read')
  if (o.type === 'sign') return s.send({ panel: 'sign', shop: o.id })
  if (o.type === 'relic') {
    const discoveries = (p.discoveries ??= [])
    if (!discoveries.includes(o.title)) {
      discoveries.push(o.title)
      p.bag.gold = (p.bag.gold || 0) + 12
      g.note(p, o.title + ' entdeckt · +12 Gold', 'gold')
    }
    return s.send({ panel: 'relic', shop: o.id })
  }
  if (combatTime(p, g.now)) return g.note(p, 'Erst nach dem Kampf eintreten.', 'bad')
  const { kind, title: name, id: venue } = o
  const x = venueX(o)
  p.room = { venue, kind, x, name, ...venueInterior(kind), door: { x: p.x, z: p.z } }
  if (kind === 'council' || kind === 'inn') p.room.station = o.station
  Object.assign(p, { x, z: kind === 'inn' ? 5.85 : 0.45, mount: null, a: Math.PI, hidden: 0 })
  if (kind === 'post') g.completeOnboarding(p, 'post')
  if (kind === 'inn' && o.station === 0) {
    g.completeOnboarding(p, 'inn')
    g.completeOnboarding(p, 'welcome')
  }
  delete p.exposed
  perform(g, p, 'door')
  reset(s, name + (kind === 'inn' ? ' · Freie Plätze und Gäste antippen oder in der Nähe E drücken.' : ' · Willkommen!'))
}
export function advanceTrip(s, now) {
  const p = s.p,
    line = lines.find((l) => l.id === p.trip.id)
  const pos = line && journey(line, p.trip.departure, now)
  if (pos) {
    Object.assign(p, pos)
    return
  }
  delete p.trip
  const stop = line?.arrival ?? { x: 0, z: 0 }
  Object.assign(p, { x: stop.x, z: stop.z })
  reset(s, 'Ankunft in ' + (line?.name || 'Lichtfurt'))
}
export function service(g, s, m, o, pay) {
  const p = s.p
  if (m.op === 'band') return bandAction(g,s,m,o,pay)
  if (m.op === 'council') return councilAction(g, s, m, o, pay)
  const fail = (text) => g.note(p, text, 'bad')
  if (
    o.kind === 'inn' &&
    (m.op === 'innTale' ||
      (m.op === 'act' && m.key === 0 && typeof m.id === 'string' && /^(stool|patron)\d+$/.test(m.id)))
  )
    return innAction(g, s, m, o)
  if (m.op === 'exit' || (m.op === 'act' && m.key === 0 && (m.id === 'exit' || (!m.id && p.z >= 3)))) {
    const q = p.room.door
    if (p.voyage?.id === 'gast') delete p.voyage
    delete s.bandChat
    delete s.bandQuote
    delete s.innChat
    delete s.innSeat
    delete p.room
    Object.assign(p, streetExit(q, g.db.homes, o))
    perform(g, p, 'door')
    return reset(s, 'Zurück im Freien.')
  }
  if (m.op === 'act' && m.key === 0) return s.send({ panel: 'venue', shop: o.id })
  if (m.op === 'meal' && o.kind === 'inn') {
    if (!pay(p, { gold: 4 })) return fail('Der Eintopf kostet 4 Gold.')
    const max = maxima(p)
    p.hp = max.hp
    p.sp = max.sp
    perform(g, p, 'eat')
    return g.note(p, 'Der Eintopf hat Leben und Ausdauer aufgefüllt.')
  }
  if (m.op !== 'board') return
  const line = departures(o).find((l) => l.id === m.item)
  if (!line) return fail('Diese Linie fährt hier nicht.')
  const slot = schedule(line, g.now)
  if (!slot.open || slot.departure !== m.departure)
    return fail('Die Abfahrt hat sich geändert. Prüfe den Fahrplan.')
  const fare = priceForTrip(p, line)
  if (fare === 0) p.royalRide = true
  else if (!pay(p, { gold: fare })) return fail('Zu wenig Gold für die Fahrt.')
  delete p.room
  perform(g, p, 'trade')
  p.trip = {
    id: line.id,
    departure: slot.departure,
    arrival: slot.departure + line.duration,
    kind: line.kind,
    name: line.name,
  }
  reset(s, 'Eingestiegen · ' + line.name + (fare ? ' · −' + fare + ' Gold' : ' · Einladung des Königs'))
  advanceTrip(s, g.now)
}
