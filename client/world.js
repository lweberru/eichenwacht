import { depths, depthAt, floorAt, species } from './depths.js'
import { catalog } from './progression.js'
// Shared deterministic geography. Distances are in metres, z points south.
export const SIZE = 360,
  SAFE = 21,
  BRIDGES = [-320, -244, -182, -116, -39, 3, 44, 106, 172, 244, 318],
  SPEED = 5.6
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const towns = [
  { name: 'Lichtfurt', x: 0, z: 0, r: 21 },
  { name: 'Frostwacht', x: -10, z: -244, r: 19 },
  { name: 'Dornhafen', x: 244, z: 2, r: 19 },
  { name: 'Goldhain', x: 0, z: 244, r: 19 },
  { name: 'Falkenfels', x: -244, z: 2, r: 19 },
]
export const ruins = [
  [-215, -190, 'Nebelkloster'],
  [214, -210, 'Eisaltar'],
  [220, 206, 'Sonnengrab'],
  [-208, 221, 'Moorturm'],
]
export const town = (p) => towns.find((t) => dist(t, p) < t.r)
export const safe = (p) => !!town(p) || (!!depthAt(p) && p.z > 19)
export const zone = (p) =>
  depthAt(p)?.name ||
  town(p)?.name ||
  ruins.find(([x, z]) => Math.hypot(x - p.x, z - p.z) < 28)?.[2] ||
  (p.z < -125
    ? 'Nordfrost'
    : p.x < -120
      ? 'Nebelmoor'
      : p.x > 120
        ? 'Kupfersteppe'
        : p.z > 125
          ? 'Honigauen'
          : p.z < -30
            ? 'Die Kronenruine'
            : p.x > river(p.z)
              ? 'Bernsteinhain'
              : p.z > 35
                ? 'Südweiden'
                : 'Wolfswald')
export const river = (z) => 16 + Math.sin(z * 0.09) * 3.3 + Math.sin(z * 0.22) * 1.3
export const wet = (p) => Math.abs(p.x - river(p.z)) < 2.32
export const bridge = (p) => BRIDGES.some((z) => Math.abs(z - p.z) < 1.56)
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const names = {
  wood: 'Holz',
  ore: 'Eisenerz',
  herb: 'Sternkraut',
  fish: 'Forelle',
  potion: 'Heiltrank',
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
export const icons = {
  wood: 9,
  ore: 10,
  herb: 11,
  fish: 6,
  potion: 8,
  bread: 12,
  sword: 1,
  armor: 14,
  chest: 13,
  gold: 15,
  ruby: 2,
  resin: 9,
  shard: 10,
  dew: 6,
}
export const skills = Object.fromEntries(Object.entries(catalog).map(([k, v]) => [k, v[0]]))
export const recipes = {
  potion: { cost: { herb: 2 }, skill: 'heal' },
  sword: { cost: { ore: 4, wood: 2 }, skill: 'smith' },
  armor: { cost: { ore: 6 }, skill: 'smith' },
  chest: { cost: { wood: 8, ore: 2 }, skill: 'craft' },
  bread: { cost: { fish: 1, herb: 1 }, skill: 'craft' },
}
export const price = {
  wood: 3,
  ore: 5,
  herb: 4,
  fish: 6,
  potion: 14,
  bread: 5,
  sword: 42,
  armor: 48,
  chest: 52,
  ruby: 80,
  resin: 3,
  shard: 4,
  dew: 2,
}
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
  'Fernkampf bis 10 m · 12 Mana · 1 Glutharz',
  'Heilt 28 Leben · 16 Mana · 1 Sternkraut',
  'Am Baum · 5 Ausdauer',
  'Am Felsen · 5 Ausdauer',
  'Am Fluss oder auf der Brücke',
  'Fuchs oder Wolf mit Fisch, Lindwurm mit Feuerherz',
  'Stellt 45 Leben wieder her',
]
export const objects = [],
  creatures = []
export const label = {
  tree: 'Baum',
  rock: 'Eisenader',
  herb: 'Sternkraut',
  stall: 'Markt',
  well: 'Mondbrunnen',
  ...Object.fromEntries(Object.entries(species).map(([k, v]) => [k, v.name])),
  portal: 'Dungeon',
  loot: 'Beute',
  house: 'Heim',
  ruin: 'Runenstein',
}
function add(type, x, z, r = 0, a = 0, s = 1) {
  const o = { id: 'o' + objects.length, type, x, z, r, a, s }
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
  [11, -8, 1.26],
  [-8.5, 7.8, 1.27],
  [9.2, 8.4, 1.18],
  [-3.4, -14, 1.15],
  [-7, -13, 1.3],
  [1.2, 11.9, 1],
  [9.5, -12, 1],
  [-13, 11, 1],
  [13, 13, 1],
  [12.5, -3, 0.74],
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
const noneNear = (p, d) => objects.every((o) => dist(o, p) > o.r + d)
for (let i = 0; i < 910; i++) {
  const p = { x: roll() * 134 - 67, z: roll() * 134 - 67 }
  if (
    Math.hypot(p.x, p.z) < 17 ||
    Math.abs(p.x - river(p.z)) < 3 ||
    !noneNear(p, 1.5) ||
    Math.abs(p.z - 3) < 2 ||
    Math.abs(p.x) < 2.4
  )
    continue
  let t = roll(),
    type = t < 0.61 ? 'tree' : t < 0.82 ? 'rock' : 'herb'
  add(
    type,
    p.x,
    p.z,
    type === 'tree' ? 0.46 : type === 'rock' ? 0.78 : 0,
    roll() * 6,
    0.72 + roll() * 0.64,
  )
}
for (let i = 0; i < 66; i++) {
  const p =
    i === 0
      ? { x: -3, z: 5 }
      : i === 1
        ? { x: 10, z: 4.3 }
        : i === 2
          ? { x: 0, z: -25 }
          : i === 3
            ? { x: 0, z: -45 }
            : { x: roll() * 124 - 62, z: roll() * 124 - 62 }
  if (wet(p) || !noneNear(p, 0.55)) continue
  const type = safe(p) || i % 4 === 0 ? 'fox' : p.z < -34 && i % 2 ? 'wyrm' : 'wolf'
  creatures.push({ ...p, type, id: 'a' + i })
}

label.cache = 'Verschlossene Truhe'
for (const [i, t] of towns.entries()) {
  if (!i) continue
  const { x, z } = t
  for (const [dx, dz, angle] of [
    [-11, -9, 0.45],
    [3, -14, -0.38],
    [-7, 12, 2.4],
    [9, 10, -2.61],
  ]) {
    if (Math.abs(x + dx - river(z + dz)) > 7) add('inn', x + dx, z + dz, 3.8, angle).style = i % 3
  }
  add('well', x - 4, z - 3, 1.96)
  add('stall', x + 6, z - 5, 1.75, -0.38)
  add('lamp', x - 6, z + 3, 0.24)
  add('lamp', x + 3, z - 7, 0.24)
  for (const j of [-1, 1]) {
    add('tree', x + 11 * j, z + 4, 0.48)
    add('herb', x + 5 * j, z + 4)
    add('rock', x + 9 * j, z - 2, 0.78)
  }
}
for (const [x, z] of ruins) {
  add('ruin', x, z, 1.6)
  add('cache', x - 4, z + 3)
  for (let i = 0; i < 8; i++) {
    const a = i * 0.785
    add('rock', x + Math.sin(a) * 8, z + Math.cos(a) * 8, 0.8, a, 1.65)
  }
}
for (let x = -356; x < 360; x += 6)
  for (let z = -356; z < 360; z += 6) {
    const p = { x: x + roll() * 3, z: z + roll() * 3 }
    if (
      Math.max(Math.abs(p.x), Math.abs(p.z)) < 70 ||
      Math.abs(p.x - river(p.z)) < 3.6 ||
      Math.abs(p.x - 1.6 * Math.sin(0.28 * p.z) - 0.04 * p.z) < 2.7 ||
      Math.abs(p.z - 1.6 - Math.sin(p.x * 0.29) * 1.7) < 2.8 ||
      towns.some((t) => dist(t, p) < 18) ||
      ruins.some(([u, v]) => Math.hypot(p.x - u, p.z - v) < 12)
    )
      continue
    const r = roll()
    if (r < 0.036) {
      const type = p.z < -100 && r < 0.018 ? 'wyrm' : r > 0.027 ? 'fox' : 'wolf'
      creatures.push({ ...p, type, id: 'a' + (100 + creatures.length) })
    } else if (r < 0.8) {
      const t = roll(),
        type = t < 0.014 ? 'cache' : t < 0.22 ? 'herb' : t < (p.x > 120 ? 0.63 : 0.42) ? 'rock' : 'tree'
      add(
        type,
        p.x,
        p.z,
        type === 'tree' ? 0.46 : type === 'rock' ? 0.78 : 0,
        roll() * 6,
        0.74 + roll() * 0.65,
      )
    }
  }
export const portals = []
for (const [i, d] of depths.entries()) {
  const entrance = add('portal', d.gate.x, d.gate.z, 1.3)
  const exit = add('portal', d.x, 27, 1.3)
  Object.assign(entrance, { style: i, title: d.name, dest: { x: d.x, z: 24 } })
  Object.assign(exit, { style: i, title: 'Ausgang', dest: { x: d.gate.x, z: d.gate.z - 2.6 } })
  portals.push(entrance, exit)
  for (const [x, z] of d.chests) add('cache', d.x + x, z)
  for (const [j, [type, x, z]] of d.packs.entries())
    creatures.push({ type, x: d.x + x, z, id: 'd' + i + '-' + j, seconds: type === 'warden' ? 180 : 55 })
}
export const solid = objects.filter((o) => o.r)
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
  return localObjects(p, r + 4)
    .filter((o) => o.r && Math.abs(p.x - o.x) < r + o.r && Math.abs(p.z - o.z) < r + o.r)
    .concat(extra)
}
export function clear(p, obstacles, body = 0.32) {
  const d = depthAt(p)
  if (
    d
      ? !floorAt(d, p.x, p.z, body)
      : Math.abs(p.x) > SIZE || Math.abs(p.z) > SIZE || (wet(p) && !bridge(p))
  )
    return false
  for (const o of obstacles) if ((o.x - p.x) ** 2 + (o.z - p.z) ** 2 < (o.r + body) ** 2) return false
  return true
}
export function move(p, dx, dz, obstacles) {
  // Slide along obstacle tangents, substep to avoid tunnelling at low frame rates.
  const n = Math.ceil(Math.hypot(dx, dz) / 0.14)
  for (let i = 0; i < n; i++) {
    let x = p.x + dx / n,
      z = p.z + dz / n
    for (const o of obstacles) {
      const d = Math.hypot(x - o.x, z - o.z),
        r = o.r + 0.321
      if (d < r && d) {
        x = o.x + ((x - o.x) * r) / d
        z = o.z + ((z - o.z) * r) / d
      }
    }
    if (clear({ x, z }, obstacles)) {
      p.x = x
      p.z = z
    } else if (clear({ x, z: p.z }, obstacles)) p.x = x
    else if (clear({ x: p.x, z }, obstacles)) p.z = z
  }
}

export function plot(p) {
  return { x: p.x, z: p.z - 4.3, r: 3.75 }
}
export function buildable(h, homes, people, loot) {
  return (
    towns.every((t) => dist(h, t) >= t.r + 4) &&
    portals.every((o) => dist(h, o) > 7) &&
    Math.max(Math.abs(h.x), Math.abs(h.z)) <= SIZE - 6 &&
    Math.abs(river(h.z) - h.x) >= 9 &&
    clear(h, nearby(h, homes), 3.7) &&
    !people.some((q) => dist(q, h) <= h.r + 0.4) &&
    !loot.some((q) => dist(q, h) <= h.r)
  )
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
    shortcut: '2',
    symbol: '☀',
    mana: 12,
    cost: { resin: 1 },
    power: 26,
    range: 10,
    delay: 1050,
    desc: '26 Schaden · 10 m',
  },
  heal: {
    name: 'Heilung',
    shortcut: '3',
    symbol: '✚',
    mana: 16,
    cost: { herb: 1 },
    delay: 900,
    desc: 'Heilt 28 Leben.',
  },
  ice: {
    name: 'Frostlanze',
    shortcut: 'F',
    symbol: '❄',
    mana: 15,
    cost: { dew: 1, shard: 1 },
    power: 18,
    range: 12,
    delay: 950,
    desc: '18 Schaden · 12 m · verlangsamt 4,5 s.',
  },
  ward: {
    name: 'Mondschutz',
    shortcut: 'Q',
    symbol: '◈',
    mana: 20,
    cost: { shard: 2 },
    delay: 900,
    desc: '20 Sekunden lang 8 Schaden weniger pro Treffer.',
  },
  bolt: {
    name: 'Donnerkeil',
    shortcut: 'R',
    symbol: 'ϟ',
    mana: 26,
    cost: { resin: 1, shard: 1 },
    power: 45,
    range: 8,
    delay: 1550,
    desc: '45 Schaden · 8 m',
  },
  spring: {
    name: 'Quellsegen',
    shortcut: 'G',
    symbol: '✽',
    mana: 25,
    cost: { dew: 2, herb: 1 },
    delay: 1500,
    desc: 'Alle in 7 m erhalten 20 Leben und volle Ausdauer.',
  },
  recall: {
    name: 'Heimkehr',
    shortcut: 'Z',
    symbol: '✧',
    mana: 32,
    cost: { resin: 1, herb: 1, dew: 1 },
    delay: 2000,
    desc: 'Nach 10 s ohne Treffer zurück nach Lichtfurt.',
  },
}
Object.assign(names, {
  bow: 'Bogen',
  arrow: 'Pfeil',
  rapier: 'Rapier',
  mace: 'Streitkolben',
  shield: 'Rundschild',
  lockpick: 'Dietrich',
  bandage: 'Verband',
  rune: 'Reiserune',
})
Object.assign(icons, {
  bow: 4,
  arrow: 1,
  rapier: 1,
  mace: 5,
  shield: 14,
  lockpick: 5,
  bandage: 3,
  rune: 11,
})
Object.assign(price, {
  bow: 34,
  arrow: 2,
  rapier: 42,
  mace: 48,
  shield: 28,
  lockpick: 6,
  bandage: 6,
  rune: 18,
})
recipes.potion.skill = 'alchemy'
recipes.bread.skill = 'cooking'
Object.assign(recipes, {
  bow: { cost: { wood: 4, resin: 2 }, skill: 'fletcher' },
  arrow: { cost: { wood: 1, ore: 1 }, skill: 'fletcher', qty: 10 },
  rapier: { cost: { ore: 5, wood: 1 }, skill: 'smith' },
  mace: { cost: { ore: 5, wood: 3 }, skill: 'smith' },
  shield: { cost: { wood: 3, ore: 2 }, skill: 'smith' },
  lockpick: { cost: { ore: 1 }, skill: 'tinker', qty: 2 },
  bandage: { cost: { herb: 2 }, skill: 'tailoring', qty: 2 },
  rune: { cost: { shard: 1, herb: 1 }, skill: 'inscription' },
})
