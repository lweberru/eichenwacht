import { solid } from './world.js'
import { sight } from './depths.js'
import { altitude } from './relief.js'

// Combat uses the same obstacles on the client and the server. Keep this
// separate from sight for talking, gathering, pathfinding and quest markers.
const buildings = new Set([
  'venue','tailor', 'inn', 'mill', 'farm', 'barn', 'palace', 'district', 'hall',
  'keep', 'tower', 'drowHouse', 'lodge', 'beacon', 'watch', 'ruin',
])
const stone = new Set(['abutment', 'monolith', 'obelisk'])
const size = 12
const cell = x => Math.floor(x / size)
const index = new Map()
for (const o of solid) {
  if (o.x > 400) continue
  const tree = o.type === 'tree', rock = o.type === 'rock', wall = o.type === 'wall'
  if (!(tree || rock || wall || (o.type === 'relic' && o.cover) || buildings.has(o.type) || stone.has(o.type))) continue
  const r = o.hx ? Math.hypot(o.hx,o.hz) : tree ? 0.32 * o.s : rock ? 0.63 * o.s : wall ? 2.2 * o.s : o.r
  const height = o.hx ? o.cover : tree ? 6 * o.s : rock ? 1.16 * o.s : wall ? 3 * o.s : stone.has(o.type) ? 3.2 : 5
  if(!height) continue
  const block = { o, r, top: altitude(o) + height, resource: tree || rock,
    wall:wall||o.hx, sin: wall ? Math.sin(o.a) : 0, cos: wall ? Math.cos(o.a):1 }
  for (let x = cell(o.x - r); x <= cell(o.x + r); x++)
    for (let z = cell(o.z - r); z <= cell(o.z + r); z++) {
      const key = x * 256 + z
      if (!index.has(key)) index.set(key, [])
      index.get(key).push(block)
    }
}

function gone(scene, o) {
  const spent = scene.spent
  if (Array.isArray(spent)) return spent.includes(o.id) && !scene.blazes?.some(b => b.id === o.id)
  return spent?.[o.id] > scene.now && !scene.elements?.blazes?.[o.id]
}

// Intersect the actual rotated 4.2 × 0.9 m wall, leaving its ends open.
function crossesWall(block, x, z, dx, dz) {
  const { sin, cos, o } = block
  let enter = 0, leave = 1
  for (const [pos, speed, half] of [
    [x*cos - z*sin, dx*cos - dz*sin, o.hx || 2.1 * o.s],
    [x*sin + z*cos, dx*sin + dz*cos, o.hz || 0.45 * o.s],
  ]) {
    if (Math.abs(speed) < 1e-9) {
      if (Math.abs(pos) > half) return false
    } else {
      const start = (pos-half) / speed, end = (pos+half) / speed
      enter = Math.max(enter, Math.min(start, end))
      leave = Math.min(leave, Math.max(start, end))
    }
  }
  return enter <= leave
}

// scene is the game or its local snapshot. Only an explicit environmental
// action (e.g. igniting a tree) may terminate on the obstacle itself.
import { roomAt, crosses, abovePit, courtHalf, endWall } from './arenaRooms.js'
export function clearShot(scene, a, b, impact = false) {
  const room=roomAt(a)
  if(room) return roomAt(b)===room && Math.abs(room.x-b.x)<=endWall && Math.abs(room.z-b.z)<=courtHalf &&
    (room.id!==2 || abovePit(room,a,b)) && !room.blocks.some(o=>!o.water && !o.rim && crosses(o,a,b))
  if (!sight(a, b)) return false
  if (a.x > 400) return true
  if (Math.max(Math.abs(a.x), Math.abs(a.z), Math.abs(b.x), Math.abs(b.z)) > 2000) return false
  const dx = b.x - a.x, dz = b.z - a.z, len2 = dx*dx + dz*dz
  if (!len2) return true
  if (!Number.isFinite(len2)) return false
  const lowX = cell(Math.min(a.x, b.x)), highX = cell(Math.max(a.x, b.x))
  const lowZ = cell(Math.min(a.z, b.z)), highZ = cell(Math.max(a.z, b.z))
  for (let i = lowX; i <= highX; i++) for (let j = lowZ; j <= highZ; j++) {
    const group = index.get(i * 256 + j)
    if (!group) continue
    for (const block of group) {
      const { o, r } = block
      const x = o.x - a.x, z = o.z - a.z
      const t = Math.max(0, Math.min(1, (x*dx + z*dz) / len2))
      if ((x-t*dx)**2 + (z-t*dz)**2 > r*r) continue
      if (block.wall && !crossesWall(block, x, z, dx, dz)) continue
      if (block.resource && (gone(scene, o) || (impact && o.type === 'tree' && (dx-x)**2 + (dz-z)**2 < 0.01))) continue
      if (altitude(a)*(1-t) + altitude(b)*t + 1.4 <= block.top) return false
    }
  }
  // Houses can be erected, moved or demolished between launch and impact.
  const homes = scene.db?.homes || scene.homes
  if (homes) for (const h of homes) {
    const x = h.x - a.x, z = h.z - a.z
    const t = Math.max(0, Math.min(1, (x*dx + z*dz) / len2))
    if ((x-t*dx)**2 + (z-t*dz)**2 <= h.r*h.r &&
        altitude(a)*(1-t) + altitude(b)*t + 1.4 <= altitude(h)+5) return false
  }
  return true
}
