import { altitude, ground } from './relief.js'
import { carveCells, crossesGate } from './cells.js'
import { dungeonSize } from './deepWings.js'
import { expand } from './labyrinth.js'
import { mounts, wildCompanions } from './mounts.js'
import { fauna } from './bestiary.js'
// The underground maps occupy isolated coordinate ranges. All rectangles are
// [centre x, centre z, half width, half depth] relative to the map origin.
export const depths = [
  {
    name: 'Aschengruft',
    x: 500,
    z: 0,
    gate: { x: 0, z: 30 },
    tint: 0xff9c39,
    theme: 'crypt',
    hint: 'Südlich von Lichtfurt · Für Einsteiger',
    rooms: [
      [0, 24, 7, 6],
      [0, 14, 2, 6],
      [0, 5, 8, 7],
      [-13, 5, 7, 2],
      [-21, 5, 6, 6],
      [0, -7, 2, 7],
      [0, -17, 9, 7],
      [15, -17, 8, 2],
      [22, -17, 6, 7],
      [22, -4, 2, 9],
      [22, 6, 6, 6],
    ],
    chests: [
      [-24, 4],
      [25, -21],
      [24, 9],
    ],
    packs: [
      ['spider', 1, 5],
      ['skeleton', -21, 4],
      ['spider', -16, 6],
      ['wraith', 0, -16],
      ['skeleton', 20, 7],
      ['warden', 22, -17],
      ['slime', -5, 6],
      ['mimic', 24, 10],
    ],
  },
  {
    name: 'Eisenschlund',
    x: 700,
    z: 0,
    gate: { x: -64, z: -236 },
    tint: 0x68f7ff,
    theme: 'mine',
    hint: 'Südlich von Frostwacht · Für Fortgeschrittene',
    rooms: [
      [0, 24, 7, 6],
      [0, 14, 2, 6],
      [0, 5, 7, 6],
      [-14, 5, 9, 2],
      [-22, 5, 6, 7],
      [-22, -7, 2, 8],
      [-22, -19, 7, 7],
      [-9, -19, 9, 2],
      [0, -19, 8, 8],
      [12, -19, 7, 2],
      [22, -19, 7, 6],
      [22, -7, 2, 8],
      [22, 5, 6, 7],
      [13, 5, 8, 2],
    ],
    chests: [
      [-25, -22],
      [0, -24],
      [25, 7],
    ],
    packs: [
      ['bat', 0, 7],
      ['bat', 4, 4],
      ['wraith', -19, 4],
      ['golem', -22, -18],
      ['spider', 19, 6],
      ['bat', 22, 1],
      ['golem', 21, -20],
      ['warden', 0, -18],
      ['wraith', -6, -20],
      ['beetle', -13, 5],
      ['drake', 22, -10],
    ],
  },
  {
    name: 'Smaragdkaverne',
    x: 1500,
    z: 0,
    gate: { x: 236, z: -30 },
    tint: 0x38e59a,
    theme: 'cavern',
    hint: 'Östlich der Kupfersteppe · Höhlenlandschaft · 2 Ebenen',
    rooms: [
      [0, 24, 7, 6],
      [0, 14, 3, 6],
      [0, 6, 7, 5],
      [-11, 7, 6, 3],
      [-19, 10, 6, 6],
      [-22, 0, 3, 7],
      [-19, -10, 7, 6],
      [-9, -11, 5, 3],
      [-2, -18, 8, 6],
      [10, 6, 6, 3],
      [18, 10, 6, 6],
      [22, 0, 3, 7],
      [20, -10, 6, 6],
      [11, -11, 5, 3],
      [18, -21, 7, 6],
      [8, -21, 5, 3],
    ],
    chests: [
      [-22, 13],
      [22, 13],
      [-22, -13],
    ],
    packs: [
      ['spider', -10, 7],
      ['slime', -19, 10],
      ['beetle', -19, -9],
      ['toad', -2, -17],
      ['spider', 18, 9],
      ['beetle', 20, -9],
      ['golem', 18, -20],
      ['mimic', -21, -12],
    ],
  },
  {
    name: 'Sternenriss',
    x: 1900,
    z: 0,
    gate: { x: -480, z: -308 },
    tint: 0xc88cff,
    theme: 'astral',
    hint: 'Tief im Nachtforst · Parallelwelt · 2 Ebenen',
    rooms: [
      [0, 24, 7, 6],
      [0, 14, 2, 6],
      [0, 6, 6, 5],
      [-10, 6, 6, 2],
      [-18, 10, 6, 6],
      [-23, 0, 2, 7],
      [-20, -11, 6, 6],
      [-11, -14, 5, 2],
      [0, -16, 7, 6],
      [10, 6, 6, 2],
      [19, 10, 6, 6],
      [23, 0, 2, 7],
      [19, -11, 6, 6],
      [11, -14, 5, 2],
      [-16, -22, 6, 5],
      [-8, -22, 4, 2],
      [16, -22, 6, 5],
      [8, -22, 4, 2],
    ],
    chests: [
      [-21, 13],
      [22, 13],
      [-19, -24],
    ],
    packs: [
      ['wraith', -17, 10],
      ['bat', -19, -10],
      ['cultist', -15, -21],
      ['wraith', 18, 10],
      ['drake', 19, -10],
      ['cultist', 16, -21],
      ['warden', 0, -16],
      ['dreadKnight', 0, 6],
    ],
  },
]
export const floors = expand(depths)
// The centres are spaced 200 m apart. This runs for every actor pair.
const centres = new Map(floors.map(d => [d.x, d]))
export function depthAt(p) {
  if (p.x < 460 || Math.abs(p.z) >= dungeonSize / 2) return
  const centre = 500 + Math.round((p.x - 500) / 200) * 200
  if (Math.abs(p.x - centre) < dungeonSize / 2) return centres.get(centre)
}
// Use the same one-metre tiles as the visible floor in vault.js. Combine
// rooms before testing body clearance so a shared edge never acts as a wall.
const grids = new WeakMap()
const half = dungeonSize / 2
for (const d of floors) carveCells(d)
function buildFloorGrid(d) {
  const grid = Array.from({ length: dungeonSize }, () => new Uint8Array(dungeonSize))
  for (const [x, z, w, h] of d.rooms) {
    for (let row = half + z - h; row < half + z + h; row++)
      grid[row].fill(1, half + x - w, half + x + w)
  }
  grids.set(d, grid)
  return grid
}
export function floorAt(d, x, z, margin = 0) {
  const grid = grids.get(d) ?? buildFloorGrid(d)
  const u = x - d.x + half, v = z + half
  if (!margin) {
    // Sight and map samples include the boundary of any adjacent floor tile.
    const left = Math.ceil(u) - 1, right = Math.floor(u)
    const top = grid[Math.ceil(v) - 1], bottom = grid[Math.floor(v)]
    return !!(bottom?.[right] || bottom?.[left] || top?.[right] || top?.[left])
  }
  // Every tile under the footprint must be floor, including at inside corners.
  const left = Math.floor(u - margin), right = Math.ceil(u + margin)
  const top = Math.floor(v - margin), bottom = Math.ceil(v + margin)
  if (!(left >= 0 && top >= 0 && right <= dungeonSize && bottom <= dungeonSize)) return false
  for (let row = top; row < bottom; row++)
    for (let col = left; col < right; col++)
      if (!grid[row][col]) return false
  return true
}
export function sight(a, b) {
  const d = depthAt(a)
  if (!d) {
    if (depthAt(b)) return false
    const length = Math.hypot(b.x - a.x, b.z - a.z)
    if (length < 1.6 || a.x > 400) return true
    if (!Number.isFinite(length) || length > 1600) return false
    const start = altitude(a) + 1.4,
      end = altitude(b) + 1.4
    for (let i = 0.55; i < length; i += 0.55) {
      const f = i / length
      if (ground(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f) > start + (end - start) * f) return false
    }
    return true
  }
  if (depthAt(b) !== d || crossesGate(d, a, b)) return false
  const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) * 5)
  for (let i = 1; i < n; i++)
    if (!floorAt(d, a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false
  return true
}
export const species = {
  ...mounts,
  ...wildCompanions,
  ...fauna,
  dragon: {
    name: 'Glutdrache',
    hp: 360,
    dmg: 24,
    range: 7.5,
    speed: 2.9,
    delay: 2100,
    magic: true,
    height: 5.7,
    voice: [45, 179, 3, 'sawtooth'],
    drop: { ruby: 3, core: 1 },
  },
  orc: { name: 'Orkkrieger', hp: 48, dmg: 7, speed: 2.85, delay: 1500 },
  orcChief: { name: 'Orkhäuptling', hp: 108, dmg: 13, speed: 2.55, delay: 1700 },
  fox: { name: 'Rotfuchs', hp: 20, dmg: 0, tame: true, food: 'fish', companion: 4 },
  wolf: { name: 'Waldwolf', hp: 56, dmg: 10, tame: true, food: 'fish', companion: 9 },
  wyrm: { name: 'Lindwurm', hp: 145, dmg: 19, magic: true, tame: true, food: 'ruby', companion: 16 },
  spider: { name: 'Glutspinne', hp: 34, dmg: 6, speed: 4.2, slow: 850 },
  skeleton: { name: 'Knochenknecht', hp: 64, dmg: 9, speed: 2.9 },
  wraith: { name: 'Nebelgeist', hp: 53, dmg: 11, speed: 2.5, magic: true, range: 6 },
  bat: { name: 'Frostflatterer', hp: 32, dmg: 6, speed: 5.1, magic: true },
  golem: { name: 'Eisengolem', hp: 126, dmg: 17, speed: 1.9, delay: 1800 },
  warden: { name: 'Kronenwächter', hp: 212, dmg: 19, speed: 2.8, magic: true, delay: 1600 },
}
