import { chapters, court, throne } from './crown.js'
import { landmarks, dist } from './world.js'
import { venues, sights, signs } from './provinces.js'
import { patrons, direction } from './quests.js'
import { depths, floors, depthAt } from './depths.js'
import { complete, activated } from './labyrinth.js'

export const chapterFor = (p, i = p.crown?.stage || 0) => {
  const c = chapters[i]
  return c?.paths ? c.paths[p.crown?.trail || 0] : c
}
const shop = (c) => venues.find((o) => o.kind + o.station === c.venue)
export const speakerFor = (c) => c.who || c.person || (c.venue && shop(c)?.id) || 'chronist'
// A spoken direction belongs to the scene that sent the player on their way.
export function goalSpeaker(p) {
  const stage = p.crown?.stage
  return stage ? speakerFor(chapterFor(p, stage - 1)) : 'chronist'
}
export const wins = (c) => (c.crypt ? 3 : c.hunt?.count || c.count || 0)
export const floorFor = (c) =>
  c.crypt ? depths[0] : c.floor ? floors.find((f) => f.x === c.floor) : undefined
export const inHunt = (o, c) => !o.room && !depthAt(o) && dist(o, c.hunt) <= c.hunt.r
export const firstPost = () => venues.find((o) => o.kind === 'post' && o.station === 0)
export function objective(p, people = [], c = chapterFor(p)) {
  if (!c || p.trip) return { ready: false }
  const d = depthAt(p),
    floor = floorFor(c)
  const count = p.crown?.kills || 0,
    required = wins(c)
  let place,
    label,
    ready = false,
    point,
    tip = ''
  if (floor) {
    const gate = depths.find((f) => f.theme === floor.theme).gate
    label = floor.name.split(' · ').at(-1)
    if (!p.room && !d) point = gate
    else if (d) {
      ready = d === floor && complete(p, d) && count >= required
      const missing = d.seals.findIndex((_, i) => !activated(p, d.x, i))
      if (d.theme !== floor.theme || d.floor > floor.floor) {
        point = { x: d.x, z: 27 }
        label = 'Zum Ausgang'
      } else if (missing >= 0) {
        const [x, z, title] = d.seals[missing]
        point = { x: d.x + x, z }
        label = 'Siegel ' + title
      } else if (d !== floor && d.stair) {
        point = { x: d.x + d.stair[0], z: d.stair[1] }
        label = 'Abstieg'
      }
    }
    tip = d === floor && complete(p, d) ? 'Alle Siegel aktiv' : 'Alle Siegel auf Zielebene aktivieren'
  } else if (c.hunt) {
    point = c.hunt
    label = c.title
    ready = inHunt(p, c) && count >= required
    tip = 'Jagdgebiet · ' + c.hunt.r + ' m Umkreis · ' + (inHunt(p, c) ? 'Im Gebiet' : 'Außerhalb')
  } else if (c.who) {
    place = court.find((n) => n.id === c.who)
    if (p.room?.royal) {
      point = place
      label = place.name
      ready = dist(p, place) < 2.9
    } else {
      const intro = !p.crown?.stage && !p.royalRide && dist(p, firstPost()) < 60
      point = intro ? firstPost() : throne
      label = intro ? 'Freifahrt · Post Lichtfurt' : 'Schloss Abendrot'
    }
  } else if (c.venue) {
    place = shop(c)
    point = place
    label = place.title
    ready = p.room?.venue === place.id
  } else {
    place = c.person
      ? people.find((o) => o.id === c.person) || patrons.find((o) => o.id === c.person)
      : c.relic
        ? sights.find((o) => o.title === c.relic)
        : c.sign !== undefined
          ? signs[c.sign]
          : landmarks.find((o) => o.title === c.site)
    point = place
    label = place.name || place.title
    ready = !p.room && !d && dist(p, place) <= 2.6 + (c.person ? 0 : place.r || 0)
  }
  if ((p.room && !(p.room.royal && c.who)) || (d && !floor)) {
    point = undefined
    if (!ready)
      label = d
        ? 'Zur Oberfläche'
        : p.room?.venue === firstPost().id && !p.crown?.stage && !p.royalRide
          ? 'Freifahrt nach Goldhain'
          : 'Ins Freie'
  }
  const progress = required ? count + ' / ' + required : ''
  return { point, place, label, ready, progress, tip, coords: point ? direction(p, point, !p.room) : '' }
}
