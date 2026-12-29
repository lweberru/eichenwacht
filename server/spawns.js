import {districtAt,inYard,overlaps} from '../client/townPlans.js'
import {offRoad, organize } from './habitats.js'
import { strength, addOrcs, addBastions } from './frontier.js'
import { placeHerd } from './herds.js'
import { trackable } from '../client/mounts.js'
import { addHerds, addFauna, addWaterFauna } from './fauna.js'
import { fillWilderness } from './wilderness.js'
import { addEncounters } from './encounters.js'
import { randomUUID } from 'node:crypto'
import { creatures, clear, nearby, safe, dist, portals } from '../client/world.js'
import { dungeonSize } from '../client/deepWings.js'
import { floors, species } from '../client/depths.js'
import { fauna } from '../client/bestiary.js'
import { biome } from '../client/land.js'

function spawn(point, index, homes = []) {
  let x = point.x,
    z = point.z
  if (point.count > 1) {
    const a = (index / point.count) * Math.PI * 2 + 0.4
    const r = point.count >= 4 ? 1.9 + (index % 2) * 0.65 : 1.45
    const cand = { x: point.x + Math.sin(a) * r, z: point.z + Math.cos(a) * r }
    const kind = fauna[point.type]
    const mode = species[point.type]?.aquatic ? 'water' : species[point.type]?.amphibious ? true : false
    const sameBiome =
      !kind?.habitat ||
      ['crypt', 'mine', 'sea', 'lake'].includes(kind.habitat) ||
      kind.bastion ||
      biome(cand.x, cand.z) === kind.habitat
    if (sameBiome && clear(cand, nearby(cand, homes), 0.45, mode) && (!species[point.type]?.dmg || !safe(cand))) {
      x = cand.x
      z = cand.z
    }
  }
  const base = { ...point, x, z, id: point.id + '~' + index }
  const stats = strength(point)
  return { ...base, base, hp: stats.max, ...stats, a: Math.random() * 6, point: point.id }
}
// A public hunting ground, independent of living enemies and night visibility.
// Recompute only when spawn points change. Never send live positions beyond sight.
function markWolfGround(game) {
  const spot = game.db.spawns.filter(o => o.type === 'wolf' && Math.hypot(o.x, o.z) < 70 && !safe(o))
    .sort((a, b) => a.count - b.count || Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]
  game.wolfGround = spot && { x: spot.x, z: spot.z }
}
export function populate(game) {
  game.db.spawns ??= creatures
    .filter((c) => clear(c, nearby(c, game.db.homes)) && (!species[c.type].dmg || !safe(c)))
    .map((c) => ({ ...c, count: 1, seconds: c.seconds || 35 }))
  addFauna(game.db)
  addHerds(game.db, trackable)
  addOrcs(game.db)
  addBastions(game.db)
  addWaterFauna(game.db)
  if ((game.db.labyrinthVersion || 0) < 2) {
    const prev = game.db.labyrinthVersion || 0
    game.db.labyrinthVersion = 2
    const points = game.db.spawns
    if (points.some((p) => /^(a\d+|d[01]-\d+)$/.test(p.id))) {
      let free = 1200 - points.reduce((n, p) => n + p.count, 0)
      const pattern = prev < 1 ? /^d[2345678]-/ : /^d[5678]-/
      for (const c of creatures) {
        if (!pattern.test(c.id) || points.some((p) => p.id === c.id) || free <= 0) continue
        points.push({ ...c, count: 1 })
        free--
      }
    }
  }
  if (game.db.labyrinthVersion < 3) {
    const points = game.db.spawns
    // Add only the new wing positions. Do not recreate edited or removed stock points.
    if (points.some(p => /^d[0-8]-\d+$/.test(p.id))) {
      const known = new Set(points.map(p => p.id))
      for (const c of creatures) {
        const m = /^d([0-8])-(\d+)$/.exec(c.id)
        if (m && +m[2] >= floors[+m[1]].originalPacks && !known.has(c.id)) points.push({ ...c, count: 1 })
      }
    }
    game.db.labyrinthVersion = 3
  }
  organize(game.db)
  addEncounters(game.db)
  // Only move displaced surface packs. Preserve identifiers, counts and respawn rules.
  for(const p of game.db.spawns){
    if(p.x>396 || species[p.type]?.aquatic)continue
    const hostile=species[p.type]?.dmg
    if(!inYard(p.x,p.z)&&!(hostile&&districtAt(p))&&
      !nearby(p).some(o=>(o.parcel||o.barrier)&&overlaps(o,p.x,p.z,.6)))continue
    for(let i=1;i<=1800;i++){
      const d=Math.sqrt(i)*1.24
      const q={x:p.x+d*Math.cos(2.4*i),z:p.z+d*Math.sin(2.4*i)}
      if(safe(q)||inYard(q.x,q.z,4)||!clear(q,nearby(q,game.db.homes),.72)||
         (hostile&&!offRoad(q))||biome(p.x,p.z)!==biome(q.x,q.z))continue
      Object.assign(p,q)
      break
    }
  }
  fillWilderness(game.db)
  markWolfGround(game)
  game.mobs = game.db.spawns.flatMap((p) => Array.from({ length: p.count }, (_, i) => spawn(p, i, game.db.homes)))
  for (const m of game.mobs) if (m.point?.startsWith('herd-') && !m.version && trackable[m.type]) {
    m.herd = true
    placeHerd(game, m)
  }
}
export function editSpawn(game, m) {
  const points = game.db.spawns
  const old = points.find((p) => p.id === m.id)
  if (m.id !== '' && !old) return 'Spawnpunkt nicht gefunden.'
  if (!old && m.action === 'removeSpawn') return 'Wähle einen Spawnpunkt.'
  if (old && m.version !== (old.version || 0))
    return 'Ein anderer Admin hat diesen Punkt bereits geändert. Bitte neu laden.'
  if (m.action === 'removeSpawn') {
    if (game.db.herdRest) delete game.db.herdRest[m.id]
    points.splice(points.indexOf(old), 1)
    markWolfGround(game)
    game.mobs = game.mobs.filter((o) => o.point !== m.id)
    return
  }
  const { type, x, z, count, seconds } = m
  if (
    typeof type !== 'string' ||
    !Object.hasOwn(species, type) ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 8 ||
    !Number.isInteger(seconds) ||
    seconds < 5 ||
    seconds > 3600
  )
    return 'Art, Anzahl (1–8) und Wartezeit (5–3600 s) prüfen.'
  const mode = species[type]?.aquatic ? 'water' : species[type]?.amphibious ? true : false
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(z) ||
    Math.abs(x) > floors.at(-1).x + dungeonSize / 2 ||
    Math.abs(z) > 684 ||
    !clear({ x, z }, nearby({ x, z }, game.db.homes), 0.32, mode) ||
    (species[type].dmg && safe({ x, z })) ||
    portals.some((o) => dist(o, { x, z }) < 3.6)
  )
    return 'Wähle eine freie Fläche passend zum Lebensraum außerhalb von Mauern, Portalen und Schutzgebieten.'
  if (game.mobs.length - (old?.count || 0) + count > 1200) return 'Maximal 1200 Kreaturen pro Welt.'
  const p = { id: old?.id || randomUUID(), type, x, z, count, seconds, version: (old?.version || 0) + 1 }
  if (old && game.db.herdRest) delete game.db.herdRest[m.id]
  if (old) points[points.indexOf(old)] = p
  else points.unshift(p)
  game.mobs = game.mobs.filter((o) => o.point !== p.id)
  for (let i = 0; i < count; i++) game.mobs.push(spawn(p, i))
  markWolfGround(game)
  m.id = p.id
}
