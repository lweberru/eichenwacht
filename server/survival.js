import { available } from './practice.js'
import { perform } from './performance.js'
import { shownKarma } from './karma.js'
import { atFire, restProblem, campChance, combatTime } from '../client/survival.js'
import { equipped, places } from '../client/equipment.js'
import { town, spells, clear, nearby, dist } from '../client/world.js'
import { train, catalog, skillValue } from '../client/progression.js'
import { altitude } from '../client/relief.js'

// Keep the open side facing the fire. The shelter is scenery and never
// prevents a successful camp in cramped terrain or changes its cost.
function shelterSite(g, p, fire, obstacles) {
  const heading = Math.atan2(fire.x - p.x, fire.z - p.z)
  const fires = g.players.filter(q => q.fire?.until > g.now).flatMap(q => [
    { ...q.fire, r: 0.62 }, ...(q.fire.shelter ? [{ ...q.fire.shelter, r: 1.24 }] : []),
  ])
  for (const offset of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
    const a = heading + offset * Math.PI / 6, dx = Math.sin(a), dz = Math.cos(a)
    const center = { x: fire.x + 1.82 * dx, z: fire.z + 1.82 * dz }
    if (!clear(center, obstacles, 1.22) || !clear(center, fires, 1.22)) continue
    if (g.players.some(q => dist(q, center) < 1.45)) continue
    const corners = [-1,1].flatMap(u => [-1,1].map(v => ({
      x: center.x + dz * u + 0.65 * dx * v, z: center.z - dx * u + 0.65 * dz * v,
    })))
    if (corners.every(c => clear(c, obstacles, 0.21) && Math.abs(altitude(c) - altitude(center)) < 0.25))
      return center
  }
}

export function camp(g, s, pay, roll = Math.random) {
  const { p } = s
  delete s.campFailure
  const fail = (text) => {
    s.campFailure = { text, until: g.now + 10000 }
    g.note(p, text, 'bad')
  }
  if (town(p)) return fail('Hier im Dorf kannst du jederzeit schlafen.')
  const issue = restProblem(p, g.now)
  if (issue) return fail(issue)
  if (atFire(p, g.now)) return fail('Dein Feuer brennt bereits.')
  const obstacles = nearby(p, g.db.homes)
  const spot = Array.from({ length: 12 }, (_, i) => {
    const a = p.a + (i * Math.PI) / 6
    return { x: p.x + 1.85 * Math.sin(a), z: p.z + 1.85 * Math.cos(a) }
  }).find((o) => clear(o, obstacles, 0.7) && g.players.every((q) => dist(q, o) > 1))
  if (!spot) return fail('Hier ist kein Platz fürs Lager. Suche eine freie Fläche.')
  if (!pay(p, { wood: 2 })) return fail('Du brauchst 2 Holz für das Lagerfeuer.')
  const lit = roll() * 100 < campChance(p, g.weather)
  perform(g, p, 'firemaking', spot)
  train(p, available(p,'firemaking',g.now,180000) ? 'firemaking' : { key:'firemaking', points:1 })
  s.next = g.now + 1800
  if (!lit) return fail('Das Feuer geht aus. Du hast Feuermachen geübt.')
  g.completeOnboarding(p, 'camp')
  p.fire = { ...spot, until: g.now + 180000, shelter: shelterSite(g, p, spot, obstacles) }
  p.hidden = 0
  g.note(p, 'Das Feuer brennt drei Minuten. Du kannst jetzt im Lager schlafen.')
}
export function sleep(g, s) {
  const { p } = s
  if (p.death || p.jail) return false
  if (p.trip) return false
  if (p.room?.royal || p.room?.venue) return true
  if(combatTime(p,g.now)>0 || p.duelUntil>g.now){
    g.note(p,'Im Kampf sind Lager und Schlaf gesperrt. Warte zwölf Sekunden ohne Gefahr.','bad')
    return false
  }
  if (p.room) return g.housing.sleep(p)
  if (town(p)) return true
  const issue = restProblem(p, g.now)
  if (issue || !atFire(p, g.now)) {
    g.note(p, issue || 'Bleibe zum Schlafen höchstens 3 m von deinem Feuer entfernt.', 'bad')
    return false
  }
  delete p.fire
  return true
}
export function ranking(game) {
  const rows = Object.values(game.db.players)
    .map((hero) => {
      const original = game.db.testProfiles?.[hero.id]
      const p = original ? { ...hero, ...original } : hero
      const user = p.death ? { ...p, bag: p.death.bag } : p
      // Preserve the 225 point ceiling. Reserve 75 for the active weapon
      // and distribute the remaining 150 across the eleven defensive slots.
      const quality = (k) => Math.min(5, (equipped(user, k)?.tier ?? -1) + 1)
      const gear =
        15 * quality(p.weapon) +
        Object.keys(places)
          .filter((k) => !['melee', 'ranged', 'magic', 'outfit'].includes(k))
          .reduce((sum, k) => sum + (['armor', 'shield'].includes(k) ? 6 : 2) * quality(k), 0)
      const ability =
        Object.keys(catalog).reduce((sum, k) => sum + Math.round(10 * skillValue(p, k)), 0) / 10
      const magic = new Set(p.book.filter((k) => Object.hasOwn(spells, k))).size * 12
      return {
        name: p.name,
        ...(p.communityTitle ? { communityTitle: p.communityTitle } : {}),
        ...(p.automated ? { automated: true } : {}),
        karma: shownKarma(p, game.now),
        online: game.connected(p.id),
        ability,
        gear,
        magic,
        total: Math.round(10 * (ability + gear + magic)) / 10,
      }
    })
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'de'))
  let place = 0
  rows.forEach((v, i) => {
    if (!i || v.total !== rows[i - 1].total) place = i + 1
    v.place = place
  })
  return rows
}
// Only simulation time advances the clock. A disconnected figure can still
// be attacked but cannot recover or grow rusty in the player's absence.
export function ageSkills(game, p, seconds) {
  const session = game.online.get(p.id)
  if (!session || session.away || session.match || p.death || p.trip || p.jail || game.arena) return
  p.activeMs = (p.activeMs || 0) + Math.round(seconds * 1000)
}
