import { rooms } from '../client/arenaRooms.js'
import { clear, nearby, town } from '../client/world.js'
import { outside } from '../client/land.js'
import { depthAt } from '../client/depths.js'
import { palace, court } from '../client/crown.js'
import { traders } from '../client/quests.js'
import { normalized, places, teleportPoint } from '../client/gmData.js'
import { t } from '../client/i18n.js'
import { release } from './taming.js'

export const visits = rooms.map(room=>['Arena '+(room.id+1)+' · '+room.name,'Arena der Krone'])
export const destinations = (g) => [
  ...places,
  ...[...g.quests.people, ...traders].map((o) => [o.name, 'Personen', o]),
  ...court.map((o) => [o.name, 'Hofstaat', o]),
]

// Pick a free point on the correct floor. For a player in water the last resort
// is their own position, never a point outside the world or inside an obstacle.
function landing(g, o, nearPlayer) {
  const plane = depthAt(o)
  for (let ring = 0; ring <= 20; ring++) {
    const radius = (nearPlayer ? 1 : 0) + ring * 0.5
    for (let i = 0; i < (radius ? 24 : 1); i++) {
      const a = (i * Math.PI) / 12
      const pt = { x: o.x + Math.sin(a) * radius, z: o.z + Math.cos(a) * radius }
      if (depthAt(pt) === plane && clear(pt, nearby(pt, g.db.homes), 0.36)) return pt
    }
  }
  if (nearPlayer && clear(o, nearby(o, g.db.homes), 0.32, true)) return { x: o.x, z: o.z }
}

export function teleport(g, s, arg) {
  const p = s.p
  const coords = teleportPoint(arg)
  const target = normalized(arg)
  if (/^arena(?: |$)/.test(target)) {
    const key = target.slice(5).trim()
    if (['aus','exit','off','zuruck'].includes(key)) {
      if(!s.match?.preview) return 'Keine laufende Besichtigung.'
      return g.duels.visit(s)
    }
    const room=rooms.find(o=>[String(o.id+1),normalized(o.name),normalized((o.id+1)+' · '+o.name)].includes(key))
    if(!room) return '/tp arena 1–4 · /tp arena aus'
    return g.duels.visit(s,room)
  }
  if(s.match) return 'Beende zuerst das Duell.'
  const list = coords || arg.startsWith('@') ? [] : destinations(g)
  const place = list.find(([name]) => normalized(name) === target) ??
    list.find(([name]) => normalized(t(name, 'en')) === target)
  let pt, room, title
  if (coords) {
    const o = coords
    if (outside(o)) return 'Koordinaten außerhalb der Oberfläche.'
    pt = landing(g, o, false)
    title = arg
  } else if (place) {
    const o = place[2]
    title = place[0]
    if (o.court) {
      room = structuredClone(palace)
      pt = { x: o.x, z: o.z + 1.4 }
    } else pt = landing(g, o, o.type === 'npc')
  } else {
    const name = arg.replace(/^@/, '')
    const peer = [...g.online.values()].find(
      (c) => !c.away && c.p.name.toLowerCase() === name.toLowerCase(),
    )
    if (!peer) return 'Unbekanntes Ziel oder Figur offline. /admin zeigt die Ziele.'
    const q = peer.p
    if (q === p || q.trip || q.jail || q.death) return 'Diese Figur ist gerade kein Reiseziel.'
    title = q.name
    if (q.room) {
      if (!q.room.venue && !q.room.royal) {
        const h = g.housing.find(q.room.id)
        if (!g.housing.access(p, h) || h.wear >= 4)
          return 'Für dieses Haus fehlt ein gültiges Zutrittsrecht.'
      }
      room = structuredClone(q.room)
      pt = { x: q.x, z: q.z }
    } else pt = landing(g, q, true)
  }
  if (!pt) return 'Kein freier Platz am Ziel.'
  release(s)
  delete p.room
  if (room) p.room = room
  Object.assign(p, pt, { mount: null, hidden: 0 })
  if (room || town(p)) delete p.exposed
  else p.exposed = true
  Object.assign(s, {
    dx: 0,
    dz: 0,
    run: false,
    goal: null,
    pet: null,
    work: null,
    pendingTalk: null,
    saddle: null,
  })
  s.send({
    reset: true,
    log: 'Teleport · ' + title + ' · ' + Math.round(pt.x) + ' / ' + Math.round(pt.z),
    tone: 'gold',
  })
  g.event(p, 'recall')
}
