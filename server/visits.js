import { perform } from './performance.js'
import { clear, nearby } from '../client/world.js'
import { combatTime } from '../client/survival.js'
import { venues } from '../client/provinces.js'
import { journey, lines, departures, schedule, priceForTrip } from '../client/routes.js'
import { maxima } from '../client/progression.js'

export const currentVenue = (p) => p.room?.venue && venues.find((o) => o.id === p.room.venue)
function reset(s, text) {
  Object.assign(s, { dx: 0, dz: 0, run: false, work: null, goal: null, pet: null, pendingTalk: null })
  s.send({ reset: true, log: text, tone: 'gold' })
}
export function visit(g, s, o) {
  const p = s.p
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
  const x = 200000 + venues.indexOf(o) * 80
  const items = { rug: 1, planter: 1 }
  if (['baker', 'forge', 'inn'].includes(kind)) items.stove = 1
  if (['post', 'port', 'herbs', 'jewels'].includes(kind)) items.shelf = 1
  if (['inn', 'baker', 'wood'].includes(kind)) items.table = 1
  if (kind === 'inn') items.bed = 2
  p.room = { venue, kind, x, name, items, size: kind === 'inn' ? 2 : 1, door: { x: p.x, z: p.z } }
  Object.assign(p, { x, z: 0.45, mount: null, a: Math.PI, hidden: 0 })
  delete p.exposed
  perform(g, p, 'door')
  reset(s, name + ' · Willkommen!')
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
  const fail = (text) => g.note(p, text, 'bad')
  if (m.op === 'exit' || (m.op === 'act' && m.key === 0 && (m.id === 'exit' || (!m.id && p.z >= 3)))) {
    const q = p.room.door
    delete p.room
    Object.assign(p, clear(q, nearby(q, g.db.homes)) ? q : { x: 0, z: 0 })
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
