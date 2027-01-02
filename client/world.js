import { openGrounds } from './huntingGrounds.js'
import { rideables } from './mounts.js'
import { roomAt, fits } from './arenaRooms.js'
import {arcadeParts} from './regionalPlans.js'
import { fitSites } from './siteScale.js'
import {installTownPlans, districtAt, overlaps,inYard} from './townPlans.js'
import { registerSockets, runePower } from './gear.js'
import { seedFarms, farms, onFarm } from './farms.js'
import { shapeLand, finishRelief, levelPlot, leap, ground } from './relief.js'
import { provinces, zones } from './provinces.js'
import { buildStreets } from './streets.js'
import { districts } from './city.js'
import { boutiques } from './appearance.js'
import { walkInside } from './estate.js'
import { campAt, bastionAt, outposts, buildBastions } from './frontier.js'
import { buildCells, unlocked } from './cells.js'
import { buildDepths, buildDungeonFeatures } from './labyrinth.js'
import { floors, depths, depthAt, floorAt, species } from './depths.js'
import { registerMagic, flowerAt, herbs } from './arcana.js'
import { addEquipment } from './equipment.js'
import { catalog, rank, speedBonus, strokeCost } from './progression.js'
import { potionPower } from './vitals.js'
import {
  SIZE,
  outside,
  skirtDungeonGates,
  mountainWall,
  BRIDGES,
  river,
  wet,
  swimming,
  bridge,
  onPier,
  towns,
  ruins,
  landscapeName,
  bank,
  landBank,
  road,
  biome,
  ridges,
  woods,
  meadows,
  woodAt,
  meadowAt,
  ridgeAt,
  spline,
  forest,
} from './land.js'
export { SIZE, BRIDGES, river, wet, bridge, towns, ruins }
export const SAFE = 21,
  SPEED = 5.6
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
let expanded = false
export const town = (p) =>
  (expanded ? zones : towns).find((t) => Math.abs(t.x - p.x) < t.r && dist(t, p) < t.r) || (expanded ? districtAt(p) : undefined)
export const safe = (p) => !!p.trip || !!p.room || !!town(p) || (!!depthAt(p) && p.z > 19)
// Dungeon coordinates are local to each floor. Its protected entrance is
// reachable without crossing a portal. Outside, compare the actual spawn sites.
export function revivalPoint(death) {
  const floor = depthAt(death)
  if (floor) return { x: floor.x, z: 24, name: floor.name + ' · Vorraum' }
  const nearest = zones.reduce((a, b) => (dist(death, b) < dist(death, a) ? b : a))
  const { x, z, role, quarter, name } = nearest
  const place = quarter ? name + ' · ' + quarter : role === 'Hafen' ? 'Hafen ' + name : name
  return { x, z, name: place }
}
export const zone = (p) =>
  p.room?.name ||
  depthAt(p)?.name ||
  town(p)?.quarter ||
  town(p)?.name ||
  farms.find((f) => onFarm(p, f, 2))?.title ||
  campAt(p)?.name ||
  bastionAt(p)?.name ||
  ruins.find(([x, z]) => Math.hypot(x - p.x, z - p.z) < 28)?.[2] ||
  landmarks.find((o) => dist(o, p) < 9)?.title ||
  localObjects(p, 11).find((o) => o.type === 'peak' && dist(o, p) < o.r + 6)?.title ||
  landscapeName(p)
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const names = {
  wood: 'Holz',
  ore: 'Eisenerz',
  herb: 'Sternkraut',
  fish: 'Forelle',
  potion: 'Heiltrank',
  grain: 'Getreide',
  meat: 'Rohfleisch',
  loaf: 'Landbrot',
  roast: 'Braten',
  bread: 'Brot',
  sword: 'Stahlklinge',
  armor: 'Kettenhemd',
  chest: 'Bausatz',
  gold: 'Gold',
  ruby: 'Feuerherz',
  resin: 'Glutharz',
  shard: 'Mondsplitter',
  dew: 'Flusstau',
}
export const skills = Object.fromEntries(Object.entries(catalog).map(([k, v]) => [k, v[0]]))
export const recipes = {
  potion: { cost: { herb: 2 }, skill: 'heal' },
  sword: { cost: { ore: 4, wood: 2 }, skill: 'smith' },
  armor: { cost: { ore: 6 }, skill: 'smith' },
  chest: { cost: { wood: 8, ore: 2 }, skill: 'craft' },
  loaf: { cost: { grain: 2 }, skill: 'cooking' },
  roast: { cost: { meat: 1, herb: 1 }, skill: 'cooking' },
  bread: { cost: { fish: 1, herb: 1 }, skill: 'craft' },
}
export const price = {
  wood: 6,
  ore: 9,
  herb: 8,
  fish: 8,
  potion: 16,
  bread: 9,
  sword: 42,
  armor: 48,
  ruby: 80,
  resin: 8,
  shard: 9,
  dew: 7,
}
// Merchants buy at 25% of retail (up to 40% at Trade 100) so traders always earn a realistic margin.
export const sellPrice = (p, item, prices = price) =>
  item === 'arrow' ? 0.75 : Math.max(1, Math.floor((prices[item] || 0) * (0.25 + rank(p, 'trade') / 667)))
export const actions = [
  'Interagieren',
  'Klingenhieb',
  'Feuerkugel',
  'Heilung',
  'Holz fällen',
  'Erz abbauen',
  'Angeln',
  'Tier zähmen',
  'Heiltrank',
]
export const hints = [
  'Nächstes Ziel benutzen',
  'Nahkampf im Umkreis von 2,8 m',
  'Feuerkugel · 12 Mana · 1 Glutharz',
  'Heilt bis zu 88 Leben · 12 Mana · 1 Sternkraut',
  'Am Baum · ' + strokeCost.wood + ' Ausdauer je Hieb',
  'Am Felsen · ' + strokeCost.ore + ' Ausdauer je Hieb',
  'Am Ufer auswerfen · 5 Ausdauer · Beim Biss erneut drücken',
  'Tiere mit ihrem Lieblingsfutter zähmen · Bestiarium unter Heim & Tiere',
  'Stellt 45–120 Leben wieder her',
]
export const objects = [],
  creatures = []
export const label = {
  skywing: rideables.skywing.name,
  sign: 'Wegweiser',
  venue: 'Gebäude',
  relic: 'Fundort',
  counter: 'Tresen',
  guard: 'Stadtwache',
  tree: 'Baum',
  rock: 'Eisenader',
  herb: 'Sternkraut',
  stall: 'Markt',
  well: 'Mondbrunnen',
  ...Object.fromEntries(Object.entries(species).map(([k, v]) => [k, v.name])),
  portal: 'Dungeon',
  seal: 'Siegel',
  fireTrap: 'Glutfalle',
  frostTrap: 'Frostfalle',
  loot: 'Beute',
  house: 'Heim',
  farm: 'Sonnenhof',
  wheat: 'Getreide · Ernte kostet 12 Karma',
  ruin: 'Runenstein',
}
function add(type, x, z, r = 0, a = 0, s = 1) {
  const o = { id: 'o' + objects.length, type, x, z, r, a, s }
  if (type === 'herb') {
    o.plant = flowerAt(o, biome(x, z), bank(x, z))
    o.title = names[o.plant] || herbs[o.plant][0]
  }
  objects.push(o)
  return o
}
add('well', -4.4, -3.3, 1.96)
add('stall', 6.6, -4.9, 1.75, -0.38)
add('inn', -10.9, -8.5, 3.8, 0.57)
add('inn', 3.3, -14, 3.75, -0.44)
add('inn', -15, 4, 3.75, 1.12)
add('inn', 7, 15.8, 3.8, 2.77)
add('inn', -7.5, 17, 3.8, 3.7)
add('ruin', -2, -48, 1.6)
for (const [x, z, a] of [
  [-8, 1, 0.6],
  [10, 2, -0.4],
  [2.65, -7, -0.5],
  [-4.7, 9, 0.4],
  [-14, -2, 1.43],
  [8.6, 10, 2.9],
  [-3, -13, 0],
])
  add('lamp', x, z, 0.24, a)
for (const [x, z, a] of [
  [-6.7, 3.2, 0.35],
  [4.9, 6.6, -0.6],
  [5, -8, 0.5],
  [-5.7, -10, 1.4],
  [10, -1.2, -1],
])
  add('fence', x, z, 0.48, a)
const roll = random(491)
for (const [x, z, s] of [
  [-10, -1, 1.2],
  [9.7, -7.3, 1.1],
  [-8.5, 7.8, 1.27],
  [9.2, 8.4, 1.18],
  [-3.4, -14, 1.15],
  [-7, -13, 1.3],
  [1.2, 11.9, 1],
  [9.5, -12, 1],
  [-13, 11, 1],
  [13, 13, 1],
  [11.3, -3, 0.74],
])
  add('tree', x, z, 0.48, roll() * 6, s)
for (const [x, z] of [
  [6.5, 5.1],
  [-8.4, 4.2],
  [9, -8.7],
  [-13, 8],
])
  add('rock', x, z, 0.8, roll() * 6)
for (const [x, z] of [
  [-4.9, 3.2],
  [-7, -0.2],
  [5.3, 4.3],
  [10, -2.5],
  [1, -10],
  [3, 8.4],
  [-8, -4.5],
])
  add('herb', x, z)
label.cache = 'Verschlossene Truhe'
// Each settlement has its own layout, with open arrival and market squares.
const villages = [
  null,
  {
    inn: [
      [-11, -8, 0.57],
      [2, -13, 0],
      [12, -5, -0.4],
      [-9, 11, 2.1],
    ],
    well: [-5, -3],
    stall: [6, 5],
    trees: [
      [10, 11],
      [-12, 2],
      [-12, 6],
    ],
  },
  {
    inn: [
      [-11, -7, 0.6],
      [-4, -13, 0.15],
      [-7, 12, 2.5],
      [3, 12, 3],
    ],
    well: [-6, 4],
    stall: [7, -4],
    trees: [
      [-14, 6],
      [1, -7],
    ],
  },
  {
    inn: [
      [-11, 7, 2.11],
      [3, -12, -0.2],
      [11, 8, -2.14],
    ],
    well: [4, 3],
    stall: [-6, -4],
    trees: [
      [1, 11],
      [-10, -10],
      [11, -4],
      [7, 12],
    ],
  },
  {
    inn: [
      [-9, -10, 0.21],
      [5, 11, 2.96],
      [-7, 10, 2.95],
      [11, -9, -0.6],
    ],
    well: [5, -3],
    stall: [-7, 1],
    trees: [
      [-13, -1],
      [1, -10],
      [12, 3],
    ],
  },
]
for (const [i, t] of towns.entries()) {
  if (!i) continue
  const { x, z } = t,
    v = villages[i]
  for (const [u, w, a] of v.inn) add('inn', x + u, z + w, 3.8, a).style = (i + 1) % 3
  add('well', x + v.well[0], z + v.well[1], 1.96)
  add('stall', x + v.stall[0], z + v.stall[1], 1.75, -0.38)
  add('lamp', x + v.stall[0] - 2.5, z + v.stall[1] + 1.8, 0.24)
  for (const [u, w] of v.trees) add('tree', x + u, z + w, 0.49, roll() * 6)
  for (let j = 0; j < 20; j++) {
    const p = { x: x + roll() * 26 - 13, z: z + roll() * 26 - 13 }
    if (dist(p, t) > 6 && road(p.x, p.z) > 0 && objects.every((o) => dist(o, p) > o.r + 1.6) && j % 2)
      add(j % 3 ? 'herb' : 'rock', p.x, p.z, j % 3 ? 0 : 0.8)
  }
}
for (const [x, z] of ruins) {
  add('ruin', x, z, 1.6)
  add('cache', x - 4, z + 3)
  for (let j = 0; j < 9; j++) {
    const a = j * 0.69 + roll() * 0.24,
      r = 5 + roll() * 5
    const u = x + Math.sin(a) * r,
      v = z + Math.cos(a) * r
    if (road(u, v) > 0.9 && bank(u, v) > 1) add('rock', u, v, 0.8, a, 1 + roll() * 0.68)
  }
}
export const landmarks = [
  ['mill', -19, 19, 2.2, 'Westmühle'],
  ['mill', -105, 203, 2.2, 'Goldmühle'],
  ['beacon', 245, 81, 2.05, 'Feuer von Dornhafen'],
  ['beacon', 212, 288, 2.05, 'Südwacht'],
  ['arch', -244, -56, 2, 'Adlertor'],
  ['arch', -54, -249, 2, 'Frosttor'],
].map(([type, x, z, r, title]) => Object.assign(add(type, x, z, r), { title }))

// Block out the mountain chains, cutting passes wherever a trail crosses.
for (const [title, ...knots] of ridges) {
  let last
  for (const [x, z] of spline(knots)) {
    const r = 2.1 + roll() * 3.2
    if (
      (last && dist({ x, z }, last) < last.r * 0.9 + r * 0.5) ||
      landBank(x, z) < r + 1 ||
      road(x, z) < r + 0.4 ||
      towns.some((t) => dist(t, { x, z }) < t.r + r + 2) ||
      objects.some((o) => o.type !== 'peak' && dist({ x, z }, o) < o.r + r + 1)
    )
      continue
    const climate = biome(x, z)
    last = Object.assign(add('peak', x, z, r, roll() * 6, r), {
      title,
      style: climate === 'frost' ? 1 : climate === 'steppe' ? 2 : 0,
    })
  }
}
const reserved = new Map()
function reserve(o) {
  const key = Math.floor(o.x / 10) * 200 + Math.floor(o.z / 10)
  if (!reserved.has(key)) reserved.set(key, [])
  reserved.get(key).push(o)
}
for (const o of objects) reserve(o)
function empty(p, d) {
  const u = Math.floor(p.x / 10),
    v = Math.floor(p.z / 10)
  for (let i = u - 1; i <= u + 1; i++)
    for (let j = v - 1; j <= v + 1; j++) {
      const arr = reserved.get(i * 200 + j)
      if (arr?.some((o) => dist(o, p) < d + o.r)) return false
    }
  return true
}
function free(p, margin) {
  return (
    landBank(p.x, p.z) > margin &&
    road(p.x, p.z) > margin &&
    towns.every((t) => dist(t, p) > t.r - 1) &&
    depths.slice(0, 2).every((d) => dist(d.gate, p) > 4.8) &&
    dist(p, { x: -25, z: 2 }) > 5.3 &&
    landmarks.every((l) => dist(p, l) > 6) &&
    empty(p, margin + 0.52)
  )
}
// Random, separated sampling with broad contiguous patches of forest and open land.
function scatter(tries, outer = false) {
  for (let i = 0; i < tries; i++) {
    const x = outer ? roll() * 1074 - 681 : roll() * 716 - 358,
      z = outer ? roll() * 1074 - 681 : roll() * 716 - 358,
      p = { x, z }
    if (outer && ((x >= -358 && z >= -358) || safe(p))) continue
    const region = biome(x, z),
      f = forest(x, z),
      dense = region === 'bog' || region === 'wood'
    if (roll() > (dense ? 0.38 : 0.23) + f * 0.55 || !free(p, 1.1)) continue
    const j = roll()
    const type =
      j < 0.014 ? 'cache' : j < 0.194 ? 'herb' : j < 0.194 + (dense ? 0.16 : 0.33) ? 'rock' : 'tree'
    if (
      type === 'tree' &&
      (region === 'beach' || (region === 'steppe' && f < 0.68) || f < 0.29 || !empty(p, 2.65))
    )
      continue
    if (type === 'rock' && region === 'orchard' && f < 0.57) continue
    const size = type === 'tree' ? 0.72 + roll() * 0.65 : type === 'rock' ? 0.7 + roll() * 0.57 : 1
    reserve(
      add(
        type,
        x,
        z,
        type === 'tree' ? 0.49 * size : type === 'rock' ? 0.8 * size : 0,
        roll() * 6,
        size,
      ),
    )
  }
}
scatter(32200)
for (const p of [
  { x: -3, z: 5, type: 'fox' },
  { x: 10, z: 4.3, type: 'fox' },
  { x: 0, z: -25, type: 'wolf' },
  { x: 0, z: -45, type: 'wyrm' },
])
  creatures.push({ ...p, id: 'a' + creatures.length })
for (let i = 0; i < 1800 && creatures.length < 530; i++) {
  const p = { x: roll() * 710 - 355, z: roll() * 710 - 355 }
  if (!free(p, 0.84) || Math.hypot(p.x, p.z) < 30 || safe(p)) continue
  const type = biome(p.x, p.z) === 'frost' && roll() < 0.57 ? 'wyrm' : roll() < 0.27 ? 'fox' : 'wolf'
  creatures.push({ ...p, type, id: 'a' + creatures.length })
}
export const portals = []
for (const [i, d] of depths.slice(0, 2).entries()) {
  const entrance = add('portal', d.gate.x, d.gate.z, 1.3)
  const exit = add('portal', d.x, 27, 1.3)
  Object.assign(entrance, { style: i, title: d.name, dest: { x: d.x, z: 24 } })
  Object.assign(exit, { style: i, title: 'Ausgang', dest: { x: d.gate.x, z: d.gate.z - 2.6 } })
  portals.push(entrance, exit)
  for (const [x, z] of d.chests) add('cache', d.x + x, z)
  for (const [j, [type, x, z]] of d.packs.entries())
    creatures.push({ type, x: d.x + x, z, id: 'd' + i + '-' + j, seconds: type === 'warden' ? 180 : 55 })
}
outposts(add)
buildDepths(floors.slice(0, 5), add, portals, creatures)
// Append landmarks so the persistent IDs of trees and chests never move.
export const farm = Object.assign(add('farm', -78, 178, 3.8), { title: 'Sonnenhof' })
landmarks.push(farm)
export const tailors = boutiques.map(({ x, z, title, stock }, i) =>
  Object.assign(add('tailor', x, z, 1.53), { title, stock, style: i }),
)
export const castle = districts(towns, objects, add, dist)
for (const o of objects.slice(objects.indexOf(portals[0]))) reserve(o)
provinces(objects, add, dist, reserve, empty)
expanded = true
scatter(63500, true)
shapeLand(objects, zones, random(72489))
seedFarms(objects, add)
// Nudge any scattered resource nodes or peaks overlapping the newly connected tributaries
// onto the nearest dry bank so every object keeps its stable index and ID (`o` + index).
for (const o of objects) {
  if (
    o.x > 360 ||
    !['tree', 'rock', 'herb', 'cache', 'peak'].includes(o.type) ||
    (bank(o.x, o.z) >= o.r + 0.25 && !mountainWall(o, 2))
  )
    continue
  for (let i = 1; i <= 260; i++) {
    const a = 2.4 * i,
      r = mountainWall(o, 2) ? 14 + i * 0.35 : 3.2 + i * 0.08,
      u = o.x + Math.sin(a) * r,
      v = o.z + Math.cos(a) * r
    const pt = { x: u, z: v }
    if (
      outside(pt, 6) ||
      bank(u, v) < o.r + 1.2 ||
      road(u, v) < (o.type === 'peak' ? 2.5 : o.r + 1.2) ||
      towns.some((t) => dist(t, pt) < t.r + 2) ||
      farms.some((f) => onFarm(pt, f, 2 + o.r)) ||
      portals.some((q) => dist(q, pt) < 6) ||
      (o.type !== 'peak' && !empty(pt, o.r + 0.9))
    )
      continue
    Object.assign(o, pt)
    reserve(o)
    break
  }
}
// Append new dungeons, dungeon features, monster bastions and surface landmarks
// after all legacy objects so existing IDs stay 100% stable across saves.
buildDungeonFeatures(floors, add, portals, creatures)
buildBastions(add)
const extraLandmarks = [
  ['stoneCircle', -120, -132, 2.2, 'Steinkreis von Silberhang'],
  ['sundial', 132, 18, 1.85, 'Sonnenuhr der Steppe'],
  ['tower', 120, -340, 2.35, 'Alte Wetterwarte'],
  ['statue', -280, -312, 1.9, 'Eisstatue der Nordwacht'],
  ['wreck', 100, 330, 2.3, 'Schiffswrack am Südkap'],
  ['oakShrine', -132, -19, 2.1, 'Schrein der alten Eiche'],
  ['obelisk', 90, -172, 1.6, 'Klippenmonolith'],
  ['lanternPost', -360, 94, 1.5, 'Sumpflaterne von Schilfgrund'],
].map(([type, x, z, r, title]) => Object.assign(add(type, x, z, r), { title }))
landmarks.push(...extraLandmarks)
// Nudge any scattered resource nodes away from the newly added bastions, portals and landmarks.
const keepClear = [
  ...portals.filter((p) => p.x < 400).map((p) => ({ x: p.x, z: p.z, r: 5.5 })),
  ...extraLandmarks.map((l) => ({ x: l.x, z: l.z, r: l.r + 3.5 })),
  ...[-400, -430, -240].map((x, i) => ({ x, z: [-160, 220, 160][i], r: 13.5 })),
]
for (const o of objects) {
  if (o.x > 360 || !['tree', 'rock', 'herb', 'cache'].includes(o.type)) continue
  if (!keepClear.some((z) => dist(o, z) < z.r + o.r)) continue
  for (let i = 1; i <= 260; i++) {
    const a = 2.4 * i,
      r = 14.5 + i * 0.12,
      u = o.x + Math.sin(a) * r,
      v = o.z + Math.cos(a) * r
    const pt = { x: u, z: v }
    if (
      outside(pt, 6) ||
      bank(u, v) < o.r + 1.2 ||
      road(u, v) < o.r + 1.2 ||
      towns.some((t) => dist(t, pt) < t.r + 2) ||
      farms.some((f) => onFarm(pt, f, 2 + o.r)) ||
      keepClear.some((z) => dist(pt, z) < z.r + o.r + 1) ||
      !empty(pt, o.r + 0.9)
    )
      continue
    Object.assign(o, pt)
    reserve(o)
    break
  }
}
// Sculpt natural ecological clustering without changing any object IDs or breaking quests/towns/trails:
// - Trees concentrate inside the named forests (keeping ~25% scattered solo trees in open country)
// - Ore rocks concentrate along the named mountain ridges and hill slopes (keeping ~22% scattered boulders)
// - Flowers & herbs concentrate on the named meadows of their biome (keeping ~22% wild roadside blooms)
{
  const eco = random(94821)
  const ridgeAnchors = ridges.flatMap(([, ...knots]) => spline(knots).filter((_, i) => i % 2 === 0))
  const canPlace = (o, pt) =>
    !outside(pt, 6) &&
    bank(pt.x, pt.z) >= o.r + 1.2 &&
    road(pt.x, pt.z) >= o.r + 1.8 &&
    Math.hypot(pt.x + 70, pt.z + 52) > 16 &&
    Math.hypot(pt.x + 56, pt.z - 152) > 24 &&
    dist(farm, pt) > 36 &&
    !campAt(pt) &&
    !bastionAt(pt) &&
    !zones.some((t) => dist(t, pt) < t.r + 5) &&
    !farms.some((f) => onFarm(pt, f, 3 + o.r)) &&
    !portals.some((q) => dist(q, pt) < 7) &&
    !landmarks.some((l) => dist(l, pt) < 7) &&
    !keepClear.some((z) => dist(pt, z) < z.r + o.r + 1) &&
    !creatures.some((c) => c.x <= 400 && dist(c, pt) < 2.4) &&
    empty(pt, o.type === 'tree' ? 2.1 : o.type === 'rock' ? 1.5 : 0.85)

  const protectedSpot = (o) =>
    o.x > 360 ||
    Math.hypot(o.x, o.z) < 48 ||
    Math.hypot(o.x + 56, o.z - 152) < 24 ||
    dist(farm, o) < 36 ||
    towns.some((t) => dist(t, o) < t.r + 16) ||
    ruins.some(([rx, rz]) => Math.hypot(o.x - rx, o.z - rz) < 15)

  for (const o of objects) {
    if (!['tree', 'rock', 'herb'].includes(o.type) || protectedSpot(o)) continue

    if (o.type === 'tree' && !woodAt(o) && eco() < 0.74) {
      const region = biome(o.x, o.z)
      const candidates = woods.filter((w) => w.biome === region)
      const pool = candidates.length ? candidates : woods
      const w = pool.reduce((a, b) => (dist(o, a) < dist(o, b) ? a : b))
      for (let t = 0; t < 24; t++) {
        const a = eco() * Math.PI * 2
        const r = Math.sqrt(eco()) * (w.r - 3)
        const pt = { x: w.x + Math.sin(a) * r, z: w.z + Math.cos(a) * r }
        if (canPlace(o, pt)) {
          Object.assign(o, pt)
          reserve(o)
          break
        }
      }
    } else if (o.type === 'rock' && !ridgeAt(o, 28) && ground(o.x, o.z) < 1.35 && eco() < 0.78) {
      let best = ridgeAnchors[0],
        bestD = Infinity
      for (const knot of ridgeAnchors) {
        const d = Math.hypot(o.x - knot[0], o.z - knot[1])
        if (d < bestD) {
          bestD = d
          best = knot
        }
      }
      for (let t = 0; t < 28; t++) {
        const a = eco() * Math.PI * 2
        const r = 6 + eco() * 20
        const pt = { x: best[0] + Math.sin(a) * r, z: best[1] + Math.cos(a) * r }
        if (canPlace(o, pt)) {
          Object.assign(o, pt)
          reserve(o)
          break
        }
      }
    } else if (o.type === 'herb' && !meadowAt(o) && eco() < 0.76) {
      const region = biome(o.x, o.z)
      const same = meadows.filter((m) => m.biome === region)
      if (!same.length) continue
      const m = same.reduce((a, b) => (dist(o, a) < dist(o, b) ? a : b))
      for (let t = 0; t < 24; t++) {
        const a = eco() * Math.PI * 2
        const r = Math.sqrt(eco()) * (m.r - 2)
        const pt = { x: m.x + Math.sin(a) * r, z: m.z + Math.cos(a) * r }
        if (biome(pt.x, pt.z) === region && canPlace(o, pt)) {
          Object.assign(o, pt)
          reserve(o)
          break
        }
      }
    }
  }
}
// Finish only after seeded ecology placement, preserving every legacy resource ID.
finishRelief(objects)
const gatePiers = buildStreets(objects, add)
skirtDungeonGates()
// Append after all legacy scenery so spent chests and harvested trees keep their IDs.
for (const d of floors)
  for (const [x, z] of d.treasure) add('cache', d.x + x, z)
for (const d of floors)
  for (const [x, z, r] of d.obstacles) add('abutment', d.x + x, z, r)
for (const gate of portals.filter(o => o.x < 400))
  for (const sign of [-1, 1]) add('abutment', gate.x + sign * 2.75, gate.z, 1.65)
for (const d of floors) buildCells(d, add)
// Keep all existing cell, chest and resource IDs stable.
for (const { x, z, r } of gatePiers) add('abutment', x, z, r)
installTownPlans(objects,add)
fitSites(objects)
openGrounds(objects, creatures, random)
const arcade=objects.find(o=>o.parcel?.city===3&&o.kind==='jewels')
const arcadeBlocks=arcadeParts(arcade)
export const solid = objects.filter((o) => o.r && o.type !== 'peak' && o!==arcade).concat(arcadeBlocks)
export const markets = objects.filter((o) => o.type === 'stall')
const cells = new Map()
for (const o of objects) {
  const i = Math.floor(o.x / 24) * 100 + Math.floor(o.z / 24)
  if (!cells.has(i)) cells.set(i, [])
  cells.get(i).push(o)
}
export function localObjects(p, r = 48) {
  const a = []
  for (let x = Math.floor((p.x - r) / 24); x <= Math.floor((p.x + r) / 24); x++)
    for (let z = Math.floor((p.z - r) / 24); z <= Math.floor((p.z + r) / 24); z++) {
      const group = cells.get(x * 100 + z)
      if (group) for (const o of group) if (Math.abs(p.x - o.x) < r && Math.abs(p.z - o.z) < r) a.push(o)
    }
  return a
}
export function nearby(p, extra = [], r = 6) {
  const court=roomAt(p)
  if(court) return court.solids
  const hits=localObjects(p, r + 7)
    .filter(
      (o) => o.type !== 'peak' && o.r && (o.type !== 'cellGate' || !unlocked(p, o.id)) &&
        Math.abs(p.x - o.x) < r + (o.hx || o.r) && Math.abs(p.z - o.z) < r + (o.hz || o.r),
    )
  if(Math.abs(p.x-arcade.x)<r+arcade.hx&&Math.abs(p.z-arcade.z)<r+arcade.hz){
    const i=hits.indexOf(arcade)
    if(i>=0)hits.splice(i,1,...arcadeBlocks)
  }
  return hits.concat(extra)
}
export function travelSpeed(p, inWater, run, now, grade = 0, stride = 1) {
  const air = leap(p, now)
  if (air) inWater = false
  const speed = inWater
    ? p.sp > 0
      ? 2.35 + rank(p, 'swim') * 0.022
      : 1.35
    : SPEED *
      (p.swiftness > now ? 1 + potionPower(p, 'swiftness') / 100 : 1) *
      (1 + speedBonus(p.stats?.agi)) *
      (p.mount ? rideables[p.mount].pace + rank(p, 'ride') * 0.002 : 1) *
      (run && p.sp > 1 ? (p.mount ? 1.32 : 1.56) : 1)
  const climbing = grade > 0.48 && !inWater
  const factor = climbing ? (p.sp > 0 ? 0.38 + rank(p, 'climb') * 0.0035 : 0.25) / Math.max(1, grade) : 1
  const leapFloor = p.mount ? (run ? 16.5 : 13.5) : run ? 10.4 : 8.6
  const pace = air ? Math.max(speed, leapFloor) / Math.max(1, grade * 1.35) : speed * factor
  if (p.stunnedUntil > now || p.rootUntil > now) return 0
  const movement = p.fortressUntil > now ? 0.4 : p.slow > now ? 0.45 : p.aimUntil > now ? 0.62 : 1
  const duel = p.duelUntil > now || p.arenaSpeed
  const wind = !inWater && !p.mount && !duel && !(p.engagedUntil > now || p.watchUntil > now ||
    p.lastHit + 12000 > now || p.lastAttack + 12000 > now) ? runePower(p, 'wind') : 0
  const boost = wind + (p.gustUntil>now?0.2:0) + (p.avatarUntil > now ? 0.2 : 0) + (p.windUntil > now ? (duel ? 0.22 : 0.35) : 0)
    + (p.falconUntil > now ? 0.15 : 0)
  const slow = p.caltropsUntil > now || p.volleyUntil > now ? 0.5 : 1
  return pace * Math.min(movement, slow, stride) * (1 + Math.min(duel ? 0.25 : 0.5, boost))
}
// Construction, spawns and land creatures still require dry ground.
// canSwim accepts false (land only), true (land & water) or 'water' (aquatic creatures).
export function clear(p, obstacles, body = 0.32, canSwim = false) {
  const court=roomAt(p)
  if (court && (obstacles === court.blocks || obstacles === court.solids)) {
    const wet = swimming(p)
    return (canSwim === 'water' ? wet : canSwim || !wet) && fits(court, p, body)
  }
  const d = depthAt(p)
  if (d) {
    if (canSwim === 'water' || !floorAt(d, p.x, p.z, body)) return false
  } else if (outside(p)) {
    return false
  } else if (canSwim === 'water') {
    if (!wet(p) || onPier(p)) return false
  } else if (!canSwim && swimming(p)) {
    return false
  }
  for (const o of obstacles) if (overlaps(o,p.x,p.z,body)) return false
  return true
}
export function move(p, dx, dz, obstacles, ice) {
  if (p.room) return walkInside(p, dx, dz)
  const court=roomAt(p)
  const passable = court ? q=>fits(court,q) : (q) => clear(q, obstacles, 0.32, true)
  let swum = 0
  // Slide along obstacle tangents, substep to avoid tunnelling at low frame rates.
  const n = Math.ceil(Math.hypot(dx, dz) / 0.14)
  for (let i = 0; i < n; i++) {
    let x = p.x + dx / n,
      z = p.z + dz / n
    for (const o of obstacles) {
      if(o.hx){
        const ax=Math.min(o.x+o.hx,Math.max(o.x-o.hx,x))
        const az=Math.min(o.z+o.hz,Math.max(o.z-o.hz,z))
        const d=Math.hypot(x-ax,z-az)
        if(d>0&&d<.321){
          x=ax+(x-ax)*.321/d
          z=az+(z-az)*.321/d
        }
        continue
      }
      const d = Math.hypot(x - o.x, z - o.z),
        r = o.r + 0.321
      if (d < r && d) {
        x = o.x + ((x - o.x) * r) / d
        z = o.z + ((z - o.z) * r) / d
      }
    }
    const oldX = p.x,
      oldZ = p.z
    if (passable({ x, z })) {
      p.x = x
      p.z = z
    } else if (passable({ x, z: p.z })) p.x = x
    else if (passable({ x: p.x, z })) p.z = z
    if (swimming({ x: (p.x + oldX) / 2, z: (p.z + oldZ) / 2 }, ice))
      swum += Math.hypot(p.x - oldX, p.z - oldZ)
  }
  return swum
}

export function plot(p) {
  return { x: p.x, z: p.z - 4.3, r: 3.75 }
}
export function siteProblem(h, homes, people, loot) {
  if (inYard(h.x,h.z,4) || zones.some((t) => dist(h, t) < t.r + 4)) return 'Halte mindestens 4 m Abstand zur Stadtgrenze.'
  if (farms.some((f) => onFarm(h, f, 4))) return 'Halte Felder und Weiden frei.'
  if (road(h.x, h.z) < 3.7) return 'Halte die Poststraße frei.'
  if (campAt(h)) return 'Hier verteidigen Orks ihr Lager.'
  if (bastionAt(h)) return 'Dieses Gebiet gehört einer feindlichen Bastion.'
  if (portals.some((o) => dist(h, o) <= 7)) return 'Halte mehr als 7 m Abstand zum Portal.'
  if (outside(h, 6)) return 'Baue innerhalb der Wildnis, abseits des Kartenrands.'
  if (
    bank(h.x, h.z) < 6 ||
    [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => bank(h.x + 3.75 * a, h.z + 3.75 * b) <= 0))
  )
    return 'Zu nah am Wasser. Suche eine trockene Lichtung.'
  if (!levelPlot(h)) return 'Der Hang ist zu steil. Suche ebenes Bauland.'
  if (!clear(h, nearby(h, homes), 3.7)) return 'Ein Hindernis steht auf der Baufläche.'
  if (people.some((q) => dist(q, h) <= h.r + 0.4)) return 'Eine Figur steht auf der Baufläche.'
  if (loot.some((q) => dist(q, h) <= h.r)) return 'Auf der Baufläche liegt Beute.'
  return ''
}
export function buildable(h, homes, people, loot) {
  return !siteProblem(h, homes, people, loot)
}

export const colors = ['#079a9a', '#9759cc', '#c6482f', '#4b8ce6', '#75982b']
export const weatherNames = {
  auto: 'Wechselnd',
  sun: 'Sonnig',
  wind: 'Windig',
  rain: 'Regen',
  storm: 'Gewitter',
}
export const spells = {
  fire: {
    name: 'Feuerkugel',
    shortcut: '–',
    symbol: '☀',
    mana: 9,
    cost: { emberSalt: 1 },
    power: 26,
    scaling: 0.75,
    duel: [17, 27],
    range: 18,
    delay: 600,
    desc: '26 Schaden.',
  },
  heal: {
    name: 'Heilung',
    shortcut: '–',
    symbol: '✚',
    mana: 12,
    cost: { herb: 1 },
    delay: 900,
    desc: 'Heilt dich oder ein gewähltes Teammitglied in Sichtweite bis 32 m um 28–88 Leben, abhängig von Magie, Intelligenz und maximalem Leben des Ziels.',
  },
  ice: {
    name: 'Frostlanze',
    shortcut: 'F',
    symbol: '❄',
    mana: 15,
    cost: { frostSalt: 1 },
    power: 18,
    scaling: 0.6,
    duel: [12, 19],
    range: 20,
    delay: 950,
    desc: '18 Schaden und 4,5 s Verlangsamung. Ab 25 Frost friert ein Treffer mit Lebensverlust das Ziel ein (1,6 s, im PvP 1 s). Bosse sind immun.',
  },
  ward: {
    name: 'Mondschutz',
    shortcut: 'Q',
    symbol: '◈',
    mana: 20,
    cost: { shard: 1 },
    delay: 900,
    desc: 'Schützt dich oder ein gewähltes Teammitglied in Sichtweite bis 32 m je nach Geistkunde 20–38 s lang um 8 Schaden weniger pro Monstertreffer. Im PvP erhöht sich die Abwehr um 8.',
  },
  bolt: {
    name: 'Donnerkeil',
    shortcut: 'R',
    symbol: 'ϟ',
    mana: 18,
    cost: { stormSalt: 1 },
    power: 45,
    scaling: 2,
    duel: [34, 44],
    range: 16,
    delay: 1550,
    desc: '45 Schaden.',
  },
  spring: {
    name: 'Lichtgebet',
    duration: 10,
    shortcut: 'G',
    symbol: '✽',
    mana: 20,
    cost: { lifeEssence: 1 },
    delay: 1500,
    desc: 'Eine Lichtglocke folgt dir 10 s lang. Du, dein Team und deine Gilde erleiden darin 25 % weniger Schaden. Eine Welle heilt sofort und dann jede Sekunde alle im Umkreis von 14 m. Mehrere Glocken verstärken sich nicht.',
  },
  recall: {
    name: 'Heimkehr',
    shortcut: 'Z',
    symbol: '✧',
    mana: 32,
    cost: { stormSalt: 1 },
    delay: 2000,
    desc: 'Nach 10 s ohne Treffer zurück nach Lichtfurt.',
  },
}
Object.assign(names, {
  torch: 'Fackel',
  core: 'Wächterkern',
  axe: 'Streitaxt',
  crossbow: 'Armbrust',
  wand: 'Eschenstab',
  bow: 'Bogen',
  arrow: 'Pfeil',
  rapier: 'Rapier',
  mace: 'Streitkolben',
  shield: 'Rundschild',
  lockpick: 'Dietrich',
  bandage: 'Verband',
  parchment: 'Pergament',
  rune: 'Reiserune',
})
Object.assign(price, {
  torch: 8,
  axe: 48,
  crossbow: 50,
  wand: 36,
  bow: 34,
  arrow: 2,
  rapier: 42,
  mace: 48,
  shield: 28,
  lockpick: 8,
  bandage: 8,
  parchment: 5,
  rune: 45,
})
Object.assign(names, { flute: 'Hirtenflöte', lute: 'Reiselaute' })
Object.assign(price, { flute: 15, lute: 36 })
recipes.potion.skill = 'alchemy'
recipes.bread.skill = 'cooking'
Object.assign(recipes, {
  flute: { cost: { wood: 2, resin: 1 }, skill: 'craft', single: true },
  lute: { cost: { wood: 4, resin: 2, ore: 1 }, skill: 'craft', single: true },
  torch: { cost: { wood: 1, resin: 1 }, skill: 'tinker', qty: 2 },
  axe: { cost: { ore: 5, wood: 3 }, skill: 'smith' },
  crossbow: { single: true, cost: { ore: 3, wood: 4, resin: 1 }, skill: 'fletcher' },
  wand: { single: true, cost: { wood: 3, shard: 1, herb: 1 }, skill: 'inscription' },
  bow: { single: true, cost: { wood: 4, resin: 2 }, skill: 'fletcher' },
  arrow: { cost: { wood: 1, ore: 1 }, skill: 'fletcher', qty: 12, batches: [12, 15, 15, 20] },
  rapier: { cost: { ore: 5, wood: 1 }, skill: 'smith' },
  mace: { cost: { ore: 5, wood: 3 }, skill: 'smith' },
  shield: { cost: { wood: 3, ore: 2 }, skill: 'smith' },
  lockpick: { cost: { ore: 1 }, skill: 'tinker', qty: 2 },
  bandage: { cost: { herb: 2 }, skill: 'tailoring', qty: 2 },
  parchment: { cost: { wood: 1, herb: 1 }, skill: 'inscription' },
  rune: { single: true, level: 25, cost: { shard: 3, herb: 2, resin: 2 }, skill: 'inscription' },
})
addEquipment(names, recipes, price)
registerSockets(names)
registerMagic(spells, names, recipes, price)
