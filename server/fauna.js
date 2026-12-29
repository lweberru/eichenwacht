import { fauna } from '../client/bestiary.js'
import { biome, bank, coast, lakes, piers } from '../client/land.js'
import { danger } from '../client/frontier.js'
import { zones } from '../client/provinces.js'
import { offRoad } from './habitats.js'
import { clear, nearby, dist, towns, portals, random, creatures, safe } from '../client/world.js'

// Append only new IDs once. Administrator edits and deleted groups stay intact.
export function addFauna(db) {
  if (db.faunaVersion >= 1) return
  db.faunaVersion = 1
  const points = db.spawns
  // Hand-authored worlds without any stock points keep their own roster.
  if (!points.some((p) => /^(a\d+|d[01]-\d+)$/.test(p.id))) return
  let room = 1200 - points.reduce((n, p) => n + p.count, 0)
  const ids = new Set(points.map((p) => p.id))
  const place = (point, gap) => {
    if (
      !room ||
      ids.has(point.id) ||
      !clear(point, nearby(point, db.homes), 0.55) ||
      points.some((q) => dist(q, point) < gap)
    )
      return false
    points.push({ count: 1, seconds: 45, ...point })
    ids.add(point.id)
    room--
    return true
  }
  // These are already present when creating a brand new world.
  for (const p of creatures) if (p.type in fauna) place(p, 3.8)
  const roll = random(39071)
  for (const [type, kind] of Object.entries(fauna)) {
    if (
      ['crypt', 'mine', 'sea', 'lake'].includes(kind.habitat) ||
      kind.aquatic ||
      kind.amphibious ||
      kind.giant ||
      kind.bastion ||
      kind.dungeonBoss
    )
      continue
    let count = 0
    for (let i = 0; i < 8500 && count < 18 && room; i++) {
      const x = roll() * 696 - 348,
        z = roll() * 696 - 348,
        p = { x, z }
      if (
        biome(x, z) !== kind.habitat ||
        bank(x, z) < 1.6 ||
        portals.some((q) => dist(q, p) < 9) ||
        towns.some((t) => dist(t, p) < t.r + (kind.dmg ? 14 : 3))
      )
        continue
      if (place({ x, z, id: 'wild-' + type + '-' + i, type }, 12)) count++
    }
  }
}

// A small, fixed herd per world. An edited or deleted spawn stays edited or deleted.
export function addHerds(db, mounts) {
  const previous = db.herdVersion || 0
  if (previous >= 2) return
  db.herdVersion = 2
  if (previous && !db.spawns.some(p => p.id.startsWith('herd-'))) return
  if (!db.spawns.some((p) => /^a\d+$/.test(p.id))) return
  let room = 1200 - db.spawns.reduce((n, p) => n + p.count, 0)
  const roll = random(192377)
  for (const [type, v] of Object.entries(mounts)) {
    if (previous && ['pinto','dun','frostmare'].includes(type)) continue
    let count = db.spawns.filter((p) => p.type === type).length
    for (let i = 0; i < 10000 && count < v.spots && room > 0; i++) {
      const x = roll() * 660 - 330,
        z = roll() * 660 - 330,
        p = { x, z }
      if (
        biome(x, z) !== v.habitat ||
        bank(x, z) < 4 ||
        !clear(p, nearby(p, db.homes), 1.2) ||
        towns.some((t) => dist(t, p) < t.r + 18) ||
        portals.some((q) => dist(q, p) < 8) ||
        db.spawns.some((q) => dist(q, p) < (mounts[q.type] ? 47 : 7))
      )
        continue
      db.spawns.push({ ...p, type, count: 1, seconds: v.seconds, id: 'herd-' + type + '-' + i })
      count++
      room--
    }
  }
}

// Aquatic and amphibious dangers populate lakes, coastal waters and marshes according to danger level.
export function addWaterFauna(db) {
  if (db.waterFaunaVersion >= 2) return
  db.waterFaunaVersion = 2
  const points = db.spawns
  if (!points.some((p) => /^(a\d+|d[01]-\d+|wild-.*)$/.test(p.id))) return
  let room = 1200 - points.reduce((n, p) => n + p.count, 0)
  const ids = new Set(points.map((p) => p.id))
  const roll = random(714523)
  const place = (type, x, z, mode, gap, id) => {
    const p = { x, z }
    if (
      room <= 0 ||
      ids.has(id) ||
      safe(p) ||
      !offRoad(p, 9) ||
      !clear(p, nearby(p, db.homes), 0.65, mode) ||
      zones.some((t) => dist(t, p) < t.r + 20) ||
      piers.some((q) => dist(q, p) < 20) ||
      portals.some((q) => dist(q, p) < 10) ||
      points.some((q) => dist(q, p) < gap)
    )
      return false
    points.push({
      id,
      type,
      x,
      z,
      count: 1,
      seconds: 195 + Math.floor(roll() * 145),
      rangeId: 'water-' + type,
    })
    ids.add(id)
    room--
    return true
  }

  // Reef sharks patrol coastal waters and open sea at danger level 2-4 (well outside ports).
  let sharks = points.filter((p) => p.type === 'shark').length
  for (let i = 0; i < 16000 && sharks < 18 && room > 0; i++) {
    const x = roll() * 1040 - 660,
      z = roll() * 1040 - 660
    if (coast(x, z) > -3.5 || danger({ x, z }) < 2) continue
    if (place('shark', x, z, 'water', 24, 'water-shark-' + i)) sharks++
  }

  // Sea serpents inhabit all mid-to-high danger lakes (leaving tiny ponds near Lichtfurt peaceful).
  const dangerLakes = new Set([
    'Spiegelsee',
    'Drachensee',
    'Blausee',
    'Korallenweiher',
    'Glasfjord',
    'Nachtspiegel',
    'Wolfsträne',
    'Silberauge',
    'Schilfmeer',
  ])
  let serpents = points.filter((p) => p.type === 'serpent').length
  for (const lake of lakes) {
    if (!dangerLakes.has(lake[5])) continue
    const [cx, cz, w, h] = lake
    let local = points.filter((q) => q.type === 'serpent' && Math.hypot(q.x - cx, q.z - cz) < Math.max(w, h) + 8).length
    for (let i = 0; i < 700 && local < 2 && serpents < 22 && room > 0; i++) {
      const x = cx + (roll() * 2 - 1) * w * 0.72,
        z = cz + (roll() * 2 - 1) * h * 0.72
      if (bank(x, z) > -2.5 || danger({ x, z }) < 2) continue
      if (place('serpent', x, z, 'water', 15, 'water-serpent-' + Math.round(cx) + '-' + Math.round(cz) + '-' + i)) {
        local++
        serpents++
      }
    }
  }

  // Marsh crocodiles patrol bog waters and shorelines at danger level 2+.
  let crocs = points.filter((p) => p.type === 'croc').length
  for (let i = 0; i < 16000 && crocs < 14 && room > 0; i++) {
    const x = roll() * 680 - 650,
      z = roll() * 440 - 60
    const b = bank(x, z)
    if (biome(x, z) !== 'bog' || danger({ x, z }) < 2 || b > 5 || b < -5) continue
    if (place('croc', x, z, true, 20, 'water-croc-' + i)) crocs++
  }
}
