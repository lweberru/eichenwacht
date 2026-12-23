import { biome, road, woods } from './land.js'
import { dist, localObjects, town } from './world.js'

// Keep the original nine species and the map's individual size variation.
// Heights are the tips of the original unit crowns, measured from the root.
const tips = [6.91, 7.02, 6.81, 6.29, 7.64, 7.07, 7.47, 7.24, 6.87]
const growth = [1.9, 1.9, 1.4, 1.4, 2, 1.9, 2.2, 2.2, 1.7]

// Pick established trees well apart, away from roads and settlements. Use the
// permanent map, never the order in which the camera first sees a tree.
const elders = new Set()
for (const wood of woods) {
  const chosen = []
  const candidates = localObjects(wood, wood.r)
    .filter(o => o.type === 'tree' && dist(wood, o) < wood.r - 5 && o.s >= 1.15 && !town(o))
    .sort((a, b) => b.s - a.s)
  for (const o of candidates) {
    if (road(o.x, o.z) < 4.25 || chosen.some(p => dist(p, o) < wood.r * 0.9)) continue
    chosen.push(o)
    elders.add(o.id)
    if (chosen.length === 2) break
  }
}

export function isElder(o) {
  return elders.has(o.id)
}

export function treeForm(o) {
  const id = Number(o.id.slice(1)) || 0
  const kind = { bog: 8, orchard: 2 + (id % 2), steppe: 3, frost: 7 }[biome(o.x, o.z)] ??
    (o.z < -22 || o.x < -24 ? 6 : id % 6)
  const elder = isElder(o)
  const fir = kind === 6 || kind === 7
  const factor = growth[kind] * (elder ? 1.32 : 1)
  const width = elder ? 1.2 : fir ? 1.16 : kind === 2 || kind === 3 ? 1.1 : 1.14
  const height = tips[kind] * factor
  // The new trunk carries the bulk of the extra height. Keep broadleaf fans
  // compact, and give conifers more room between successive branch whorls.
  const stretch = 1 + (factor - 1) * (fir ? 0.86 : 0.55)
  const lift = height - tips[kind] * stretch
  return { kind, elder, fir, width, height, stretch, lift, key: kind + (elder ? '-old' : '') }
}

// The server keeps a fallen tree for 3.2 s. Let the crown meet the ground
// before the trunk, then settle and disappear within that same interval.
export function fellTree(m, angle, elapsed, ground) {
  const { treeHeight: height, crownRadius: radius } = m
  const duration = Math.min(1.95, 1.26 * Math.sqrt(height / 8))
  const f = Math.min(1, elapsed / duration)
  const impact = Math.max(0, elapsed - duration)
  const pitch = Math.atan2(height * 0.64, radius * 0.68) * (0.14 * f + 0.86 * f * f)
    - 0.1 * Math.max(0, Math.sin(impact * 10)) * Math.exp(-impact * 4)
  m.rotation.set(pitch, angle, 0, 'YXZ')
  const sinking = Math.max(0, (elapsed - 2.35) / 0.85)
  m.position.y = ground - (radius + height * Math.cos(pitch) + 0.5) * sinking ** 2
}

// Test the trunk separately so a low camera can still see under a high crown.
// The sightline runs from the player's feet and head to the camera.
export function obscuresPlayer(m, lateral, depth, base, cameraDepth, cameraY) {
  const x = Math.abs(lateral)
  const radius = m.crownRadius + 0.45
  if (x >= radius || depth < -radius || depth > cameraDepth + radius) return false
  const reach = Math.sqrt(radius * radius - x * x)
  const near = Math.max(0, depth - reach)
  const far = Math.min(cameraDepth, depth + reach)
  if (near > far) return false
  const slope = (cameraY - base) / cameraDepth
  if (base + near * slope > m.position.y + m.treeHeight) return false
  if (x < 1.05 && depth > -0.5 && depth < cameraDepth + 0.5) return true
  const head = base + 2.85
  return head + (cameraY >= head ? far : near) * (cameraY - head) / cameraDepth >=
    m.position.y + m.crownBase
}
