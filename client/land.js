import { openDeck } from './drawbridges.js'
import { inBrook } from './arenaRooms.js'
// Geometry in world metres. The baker, the browser and the server import these same functions.
export const SIZE = 540,
  ORIGIN = -144
export const outside = (p, pad = 0) =>
  Math.max(Math.abs(p.x - ORIGIN), Math.abs(p.z - ORIGIN)) > SIZE - pad || mountainWall(p, pad)
export const towns = [
  { name: 'Lichtfurt', x: 0, z: 0, r: 21 },
  { name: 'Frostwacht', x: -64, z: -263, r: 19 },
  { name: 'Dornhafen', x: 229, z: 86, r: 19 },
  { name: 'Goldhain', x: -122, z: 212, r: 20 },
  { name: 'Falkenfels', x: -253, z: -70, r: 18 },
]
export const ruins = [
  [-169, -138, 'Nebelkloster'],
  [167, -222, 'Eisaltar'],
  [115, 269, 'Sonnengrab'],
  [-276, 150, 'Moorturm'],
]
export const lakes = [
  [-525, -194, 63, 38, 7, 'Nachtspiegel'],
  [-568, -171, 40, 44, 4, 'Nachtspiegel'],
  [-495, 123, 46, 74, 7, 'Schilfmeer'],
  [-433, 161, 39, 29, 5, 'Schilfmeer'],
  [-185, -475, 65, 56, 7, 'Glasfjord'],
  [-204, -531, 34, 32, 4, 'Glasfjord'],
  [-479, -517, 37, 48, 4, 'Wolfsträne'],
  [110, -500, 49, 32, 5, 'Silberauge'],
  [-605, 232, 18, 25, 3, 'Torftopf'],
  [-347, -422, 18, 22, 3, 'Bärenpfuhl'],
  // x,z, east and south radii, irregularity, name
  [-41, -19, 14, 9, 1.3, 'Seerosenteich'],
  [-120, 59, 46, 24, 4, 'Spiegelsee'],
  [-97, 42, 19, 21, 2.4, 'Spiegelsee'],
  [-169, 72, 17, 14, 2, 'Spiegelsee'],
  [-286, 69, 18, 33, 3, 'Irrlichtermoor'],
  [-247, 108, 19, 14, 2, 'Irrlichtermoor'],
  [-317, 128, 21, 10, 1.6, 'Irrlichtermoor'],
  [-258, 48, 10, 16, 1.7, 'Irrlichtermoor'],
  [123, -103, 31, 53, 4.2, 'Drachensee'],
  [153, -83, 25, 24, 3.8, 'Drachensee'],
  [-145, -223, 29, 22, 3, 'Blausee'],
  [171, 161, 23, 14, 2, 'Korallenweiher'],
  [43, 80, 18, 13, 1.6, 'Biberteich'],
]
export const ridges = [
  [
    'Zinnen der Nacht',
    [-351, -247],
    [-297, -226],
    [-275, -177],
    [-232, -162],
    [-202, -118],
    [-177, -104],
  ],
  [
    'Weißgrat',
    [-222, -332],
    [-168, -311],
    [-104, -321],
    [-73, -299],
    [-14, -328],
    [49, -302],
    [103, -258],
  ],
  ['Eiskrone', [41, -184], [57, -207], [92, -211], [111, -180]],
  ['Rabenklamm', [-302, -112], [-276, -97], [-288, -47], [-238, -36], [-222, -17]],
  ['Kupferkamm', [204, -141], [191, -101], [226, -65], [212, -26], [165, -17], [145, 3]],
  ['Hirschrücken', [-86, -84], [-64, -59], [-34, -52], [-24, -36]],
  ['Sichelberge', [-179, 247], [-148, 268], [-94, 257], [-51, 279], [-3, 248]],
  ['Roter Wall', [138, 239], [188, 211], [238, 218], [284, 178]],
]
// Named natural forests (dense timber stands; scattered solo trees still exist outside).
export const woods = [
  { name: 'Königsforst', x: -86, z: 4, r: 40, biome: 'wood' },
  { name: 'Bernsteinwald', x: 82, z: 42, r: 48, biome: 'wood' },
  { name: 'Nebeltannen', x: -485, z: -245, r: 58, biome: 'wood' },
  { name: 'Farnhain', x: -185, z: -35, r: 44, biome: 'wood' },
  { name: 'Frostforst', x: -195, z: -265, r: 54, biome: 'frost' },
  { name: 'Eisbirkenhain', x: 55, z: -395, r: 56, biome: 'frost' },
  { name: 'Nordforst', x: -365, z: -495, r: 58, biome: 'frost' },
  { name: 'Mooswald', x: -385, z: 88, r: 52, biome: 'bog' },
  { name: 'Abendwald', x: -18, z: 265, r: 42, biome: 'orchard' },
  { name: 'Dornenholz', x: 142, z: 108, r: 42, biome: 'steppe' },
]
// Named flower meadows nestled between forests and mountain chains.
export const meadows = [
  { name: 'Sonnenwiese', x: 42, z: -32, r: 34, biome: 'wood' },
  { name: 'Sternenanger', x: -35, z: 92, r: 36, biome: 'wood' },
  { name: 'Honigmatte', x: -22, z: 198, r: 42, biome: 'orchard' },
  { name: 'Lindenanger', x: 95, z: 195, r: 40, biome: 'orchard' },
  { name: 'Kleeaue', x: 175, z: -18, r: 42, biome: 'steppe' },
  { name: 'Glutwiese', x: 178, z: -172, r: 38, biome: 'steppe' },
  { name: 'Schleierwiese', x: -295, z: 195, r: 42, biome: 'bog' },
  { name: 'Tauwiese', x: -525, z: 22, r: 44, biome: 'bog' },
  { name: 'Eisblütenmatte', x: -88, z: -365, r: 42, biome: 'frost' },
  { name: 'Silberwiese', x: -295, z: -370, r: 40, biome: 'frost' },
  { name: 'Dünenwiese', x: 292, z: 240, r: 26, biome: 'beach' },
  { name: 'Rosenstrand', x: -195, z: 326, r: 28, biome: 'beach' },
]
export const BRIDGES = [-292, -229, -161, -102, -39, 3, 44, 121, 188, 244, 298]
const bends = [
  [-810, 12],
  [-628, 38],
  [-549, -40],
  [-463, 12],
  [-400, -58],
  [-328, -15],
  [-296, 18],
  [-268, 4],
  [-227, 28],
  [-193, -4],
  [-159, -22],
  [-111, 35],
  [-78, 20],
  [-60, 16],
  [60, 16],
  [95, -4],
  [121, -39],
  [165, -2],
  [191, 55],
  [232, 27],
  [263, 34],
  [295, 66],
  [333, 54],
  [400, 75],
]
const { sin, cos, abs, min, max, sqrt, floor } = Math
const clip = (t) => Math.max(0, Math.min(1, t))
function course(z) {
  let i = 1
  while (i < bends.length - 1 && bends[i][0] < z) i++
  const [a, u] = bends[i - 1],
    [b, v] = bends[i]
  const t = clip((z - a) / (b - a))
  return u + (v - u) * t * t * (3 - 2 * t) + sin(z * 0.09) * 3.3 + sin(z * 0.22) * 1.3
}
// Sampled curves avoid evaluating the full river and coastline at every grass blade.
function curve(fn) {
  const table = Float64Array.from({ length: 6402 }, (_, i) => fn(i * 0.25 - 800))
  return (z) => {
    const u = min(6400, max(0, (z + 800) * 4)),
      i = floor(u)
    return table[i] + (table[i + 1] - table[i]) * (u - i)
  }
}
export const river = curve(course)
export const east = curve(
  (z) =>
    305 +
    23 * sin(z * 0.039) +
    15 * sin(z * 0.076) +
    6 * cos(z * 0.19) -
    48 * Math.exp(-((z - 87) ** 2) / 2200) -
    34 * Math.exp(-((z + 207) ** 2) / 2800),
)
export const south = curve(
  (x) =>
    329 +
    17 * sin(0.032 * x) +
    9 * sin(0.082 * x) +
    4 * sin(0.146 * x) -
    21 * Math.exp(-((x - 209) ** 2) / 2800),
)
export const coast = (x, z) => min(east(z) - x, south(x) - z)
// Natural impassable mountain barrier along the dry western and northern borders.
// Near the southern and eastern seas the range tapers into coastal sea cliffs.
export const westWall = curve((z) => -648 + 11 * sin(z * 0.023) + 6 * cos(z * 0.058))
export const northWall = curve((x) => -648 + 11 * sin(x * 0.021 + 1.2) + 6 * cos(x * 0.054))
export function mountainWall(p, pad = 0) {
  const { x, z } = p
  if (x < westWall(z) + pad && z < south(x) - 8) return true
  if (z < northWall(x) + pad && x < east(z) - 8) return true
  return false
}
export const riverWidth = (z) =>
  2.32 +
  clip((abs(z) - 60) / 25) * (0.81 + 0.46 * sin(z * 0.163) + 0.55 * cos(z * 0.074)) +
  clip((z - 285) / 62) ** 2 * 9.5
const lakeCells = new Map()
const streamCells = new Map()
const cell = (x, z) => floor(x / 16) * 100 + floor(z / 16)
function index(map, x1, z1, x2, z2, item) {
  for (let x = floor(x1 / 16); x <= floor(x2 / 16); x++)
    for (let z = floor(z1 / 16); z <= floor(z2 / 16); z++) {
      const k = x * 100 + z
      if (!map.has(k)) map.set(k, [])
      map.get(k).push(item)
    }
}
for (const lake of lakes) {
  const [x, z, w, h] = lake
  index(lakeCells, x - w - 27, z - h - 27, x + w + 27, z + h + 27, lake)
}
// Connected tributaries link inland lakes to the main river and the southern/eastern sea.
const streamSpecs = [
  // Northern glacial chain: Wolfsträne -> Bärenpfuhl -> Glasfjord -> main river
  {
    w: 2.35,
    pts: [
      [-452, -492],
      [-408, -460],
      [-368, -432],
      [-347, -422],
      [-312, -432],
      [-270, -455],
      [-228, -468],
    ],
  },
  {
    w: 2.45,
    pts: [
      [-132, -468],
      [-82, -452],
      [-35, -436],
      [14, -426],
    ],
  },
  // Silberauge -> eastern sea (estuary widens near the coast)
  {
    w: 2.4,
    mouth: true,
    pts: [
      [148, -498],
      [198, -482],
      [250, -466],
      [322, -456],
    ],
  },
  // Western bog & lake chain: Nachtspiegel -> Schilfmeer -> southern sea
  {
    w: 2.4,
    pts: [
      [-548, -140],
      [-568, -80],
      [-565, -10],
      [-540, 45],
      [-508, 72],
    ],
  },
  {
    w: 2.65,
    mouth: true,
    pts: [
      [-475, 180],
      [-456, 232],
      [-434, 286],
      [-414, 354],
    ],
  },
  // Torftopf -> southern sea
  {
    w: 2.25,
    mouth: true,
    pts: [
      [-598, 250],
      [-585, 294],
      [-566, 354],
    ],
  },
  // Central western lakes: Irrlichtermoor -> Spiegelsee -> main river (+ Seerosenteich)
  {
    w: 2.25,
    pts: [
      [-236, 102],
      [-206, 87],
      [-176, 75],
    ],
  },
  {
    w: 2.35,
    pts: [
      [-80, 56],
      [-46, 56],
      [-12, 52],
      [18, 48],
    ],
  },
  {
    w: 2.1,
    pts: [
      [-48, -12],
      [-64, 8],
      [-86, 30],
    ],
  },
  // Biberteich -> main river
  {
    w: 2.15,
    pts: [
      [30, 80],
      [18, 77],
      [4, 74],
    ],
  },
  // Blausee -> main river
  {
    w: 2.3,
    pts: [
      [-120, -222],
      [-76, -218],
      [-28, -214],
      [26, -216],
    ],
  },
  // Drachensee <-> main river (north shore) AND Drachensee -> eastern sea
  {
    w: 2.35,
    pts: [
      [104, -130],
      [72, -132],
      [36, -128],
      [18, -124],
    ],
  },
  {
    w: 2.6,
    mouth: true,
    pts: [
      [172, -82],
      [218, -76],
      [266, -78],
      [332, -80],
    ],
  },
  // Korallenweiher -> eastern sea
  {
    w: 2.4,
    mouth: true,
    pts: [
      [190, 161],
      [234, 164],
      [276, 166],
      [334, 168],
    ],
  },
]
export function lakeBank(x, z, lake) {
  const [cx, cz, w, h, r] = lake
  const a =
    (x - cx + r * (0.65 * sin(z * 0.2) + 0.32 * sin(x * 0.37 + z * 0.13) + sin(z * 0.49) * 0.16)) / w
  const b =
    (z - cz + r * (0.66 * sin(x * 0.17) + 0.36 * cos(z * 0.35 - x * 0.07) + cos(x * 0.61) * 0.12)) / h
  return (sqrt(a * a + b * b) - 1) * min(w, h)
}
function streamBank(x, z) {
  const list = streamCells.get(cell(x, z))
  if (!list) return Infinity
  let d = Infinity
  for (const s of list) {
    const u = x - s[0],
      v = z - s[1],
      t = clip((u * s[2] + v * s[3]) * s[4])
    const distSq = (u - t * s[2]) ** 2 + (v - t * s[3]) ** 2
    const w = s[5] + (s[6] - s[5]) * t + 0.22 * sin(x * 0.23 + z * 0.19)
    const edge = sqrt(distSq) - w
    if (edge < d) d = edge
  }
  return d
}
export function lakeEdge(x, z) {
  let d = Infinity
  const group = lakeCells.get(cell(x, z))
  if (group) for (const l of group) d = min(d, lakeBank(x, z, l))
  return d
}
export function landBank(x, z) {
  if (x > 400) return Infinity
  return min(coast(x, z), abs(x - river(z)) - riverWidth(z), lakeEdge(x, z))
}
export function bank(x, z) {
  if (x > 400) return Infinity
  return min(landBank(x, z), streamBank(x, z))
}
export const wet = (p) => bank(p.x, p.z) < 0
export const streamBridges = []
export function streamBridgeAt(p) {
  for (const b of streamBridges) {
    const dx = p.x - b.x,
      dz = p.z - b.z
    const bound = b.halfLen + 3
    if (abs(dx) > bound || abs(dz) > bound) continue
    const along = dx * b.s + dz * b.c,
      across = dx * b.c - dz * b.s
    if (abs(along) <= b.halfLen && abs(across) <= b.halfWid) return b
  }
}
export const bridge = (p) =>
  onPier(p) ||
  (abs(p.x - river(p.z)) <= 5.4 && BRIDGES.some((z) => abs(z - p.z) < 1.56)) ||
  !!streamBridgeAt(p)
export function iceAt(p, ice) {
  let last
  if (ice)
    for (const o of ice) {
      if ((!last || o.until > last.until) && (o.x - p.x) ** 2 + (o.z - p.z) ** 2 <= o.r ** 2) last = o
    }
  return last
}
// A stone quay carries the western lane over the original lake outlet.
export const quays=[{x:-42.1,z:-10.3,hx:15.4,hz:8.1},{x:-27.6,z:-21.1,hx:1.85,hz:2.7}]
export const onQuay=p=>quays.some(q=>Math.abs(p.x-q.x)<=q.hx&&Math.abs(p.z-q.z)<=q.hz)
export const swimming = (p, ice) => p.x >= 2500 ? inBrook(p) : wet(p) && !onQuay(p) && (!bridge(p) || openDeck(p,ice)) && !iceAt(p, ice)
export const fishing = (p) => !onQuay(p) && !swimming(p) && bank(p.x, p.z) <= 2.58
export function faceWater(p) {
  // Cast from the side of a jetty or a bridge, away from the planks.
  if (onPier(p)) {
    const q = piers.find((q) => abs(q.z - p.z) <= q.halfWidth)
    return p.x > q.x + q.halfLength - 2 ? Math.PI / 2 : p.z < q.z ? Math.PI : 0
  }
  const sb = streamBridgeAt(p)
  if (sb) {
    const across = (p.x - sb.x) * sb.c - (p.z - sb.z) * sb.s
    return sb.a + (across < 0 ? -Math.PI / 2 : Math.PI / 2)
  }
  if (bridge(p)) return p.z < BRIDGES.find((z) => abs(z - p.z) < 1.56) ? Math.PI : 0
  const { x, z } = p
  return Math.atan2(bank(x - 0.2, z) - bank(x + 0.2, z), bank(x, z - 0.2) - bank(x, z + 0.2))
}
export function biome(x, z) {
  const snow = -172 + 22 * sin(0.018 * x) + 11 * sin(x * 0.045 + z * 0.017) - 0.17 * x
  if (x < -369 && z < -68 && z > -386 && x < -369 - 12 * Math.sin(z / 31)) return 'wood'
  if (z < snow) return 'frost'
  if (coast(x, z) < 13) return 'beach'
  if (x < -163 + 27 * cos(z * 0.036) && z > -26 + sin(x * 0.06) * 31) return 'bog'
  if (x > 101 + 25 * sin(0.041 * z) + 0.27 * z && z < 211) return 'steppe'
  if (z > 108 + 25 * sin(x * 0.024) - 0.19 * x) return 'orchard'
  return 'wood'
}
export function forest(x, z) {
  return (
    0.48 +
    0.17 * sin(x * 0.041 + sin(z * 0.05) * 2) +
    0.17 * cos(z * 0.065 + 0.025 * x) +
    0.12 * sin(0.22 * x + 0.12 * z) +
    0.09 * sin(z * 0.29 - 0.21 * x)
  )
}
export function woodAt(p, pad = 0) {
  for (const w of woods) {
    if (Math.hypot(p.x - w.x, p.z - w.z) <= w.r + pad) return w
  }
  return null
}
export function meadowAt(p, pad = 0) {
  for (const m of meadows) {
    if (Math.hypot(p.x - m.x, p.z - m.z) <= m.r + pad) return m
  }
  return null
}
export function ridgeAt(p, range = 22) {
  const { x, z } = p
  const nearWest = x < westWall(z) + 28 && z < south(x) - 10
  const nearNorth = z < northWall(x) + 28 && x < east(z) - 10
  if (nearWest && nearNorth) return 'Weltengrat'
  if (nearWest) return 'Westkamm'
  if (nearNorth) return 'Nordmauer'
  let best = range,
    hit = null
  for (const [name, ...knots] of ridges) {
    for (let i = 1; i < knots.length; i++) {
      const [ax, az] = knots[i - 1],
        [bx, bz] = knots[i]
      const vx = bx - ax,
        vz = bz - az
      const len2 = vx * vx + vz * vz || 1
      const t = clip(((x - ax) * vx + (z - az) * vz) / len2)
      const d = Math.hypot(x - (ax + vx * t), z - (az + vz * t))
      if (d < best) {
        best = d
        hit = name
      }
    }
  }
  return hit
}
export function landscapeName(p) {
  const { x, z } = p
  const m = meadowAt(p)
  if (m) return m.name
  if (coast(x, z) < 14) return 'Saphirküste'
  for (const lake of lakeCells.get(cell(x, z)) || []) if (lakeBank(x, z, lake) < 9) return lake[5]
  if (Math.hypot(x + 2, z + 48) < 17) return 'Kronenruine'
  const r = ridgeAt(p, 20)
  if (r) return r
  const w = woodAt(p)
  if (w) return w.name
  if (x < -370)
    return z < -386 ? 'Schneewüste' : z < -68 ? 'Nachtforst' : z > 0 ? 'Versunkene Mark' : 'Weidenland'
  if (z < -370) return x > river(z) ? 'Firnküste' : 'Glasland'
  return {
    bog: 'Irrlichtermoor',
    frost: 'Nordfrost',
    steppe: 'Kupfersteppe',
    orchard: 'Honigauen',
    wood: x > river(z) ? 'Bernsteinhain' : z > 34 ? 'Südweiden' : 'Wolfswald',
  }[biome(x, z)]
}

// Smooth the hand-authored waypoints once. A spatial index keeps road queries local.
export function spline(points) {
  const out = [points[0]]
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 2] || points[i - 1],
      b = points[i - 1],
      c = points[i],
      d = points[i + 1] || c
    const steps = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3)
    for (let n = 1; n <= steps; n++) {
      const t = n / steps
      out.push(
        [0, 1].map(
          (k) =>
            b[k] +
            0.5 *
              t *
              (c[k] -
                a[k] +
                t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))),
        ),
      )
    }
  }
  return out
}
const crossing = (z) => [-7, 0, 7].map((dx) => [river(z) + dx, z])
const paths = [
  [
    [0, 0],
    [-1.42, -14],
    [0, -19],
    [1, -35],
    [5, -49],
    [-3, -68],
    [-17, -78],
    [-28, -114],
    [-51, -131],
    [-61, -176],
    [-78, -206],
    [-65, -226],
    [-61, -235],
    [-64, -244],
    [-64, -263],
    [-71, -261],
    [-83, -267],
    [-92, -275],
    [-133, -261],
    [-193, -249],
    [-249, -274],
    [-315, -304],
  ],
  [
    [0, 0],
    [-10, 0.1],
    [-16, -0.6],
    [-29, 3],
    [-59, -2],
    [-76, -21],
    [-111, -33],
    [-163, -60],
    [-201, -57],
    [-227, -74],
    [-241, -70],
    [-253, -70],
    [-269, -62],
    [-308, -64],
    [-336, -38],
  ],
  [
    [-111, -33],
    [-97, -79],
    [-124, -108],
    [-165, -140],
    [-191, -180],
    [-208, -212],
    [-193, -249],
  ],
  [
    [-51, -131],
    [-90, -148],
    [-124, -108],
  ],
  [
    [-163, -60],
    [-183, -20],
    [-171, 12],
    [-192, 60],
    [-203, 103],
    [-186, 146],
    [-146, 170],
    [-123, 202],
    [-122, 212],
    [-105, 211],
    [-71, 217],
    [-35, 195],
    ...crossing(188),
    [87, 198],
    [114, 184],
    [150, 196],
    [198, 165],
    [218, 130],
    [226.8, 98],
    [229, 86],
  ],
  [
    [-253, -70],
    [-252, -57],
    [-228, -25],
    [-238, 6],
    [-217, 61],
    [-203, 103],
  ],
  [
    [-203, 103],
    [-216, 137],
    [-272, 151],
    [-263, 191],
    [-220, 211],
    [-192, 194],
    [-146, 170],
  ],
  [
    [0, 0],
    [0, 20],
    [-3, 28],
    [-9, 48],
    [-35, 73],
    [-68, 87],
    [-82, 120],
    [-118, 139],
    [-146, 170],
  ],
  [
    [-68, 87],
    [-60, 111],
    ...crossing(121),
    [16, 134],
    [42, 133],
    [74, 118],
    [115, 116],
    [145, 90],
    [202, 105],
    [211, 87],
    [229, 86],
  ],
  [
    [0, 0],
    [7, 3],
    ...crossing(3),
    [42, 3],
    [69, 18],
    [91, 12],
    [135, 32],
    [174, 65],
    [211, 62],
    [209, 80],
    [229, 86],
  ],
  [
    [42, 3],
    [67, -30],
    [69, -56],
    [91, -94],
    [76, -123],
    [96, -164],
    [147, -168],
    [163, -226],
    [209, -243],
    [237, -284],
  ],
  [[-64, -263], [-53, -262], [-12, -227], ...crossing(-229), [78, -239], [141, -261], [163, -226]],
  [[-61, -176], ...crossing(-161), [23, -145], [76, -123]],
  [[-28, -114], ...crossing(-102), [91, -94]],
  [[1, -35], ...crossing(-39), [41, -31], [67, -30]],
  [[-9, 48], ...crossing(44), [70, 41], [91, 12]],
  [
    [42, 133],
    [94, 149],
    [114, 184],
    [97, 219],
    [113, 273],
    [155, 287],
    [207, 273],
    [253, 243],
  ],
  [[-122, 212], [-105, 211], [-83, 231], [-42, 228], ...crossing(244), [58, 242], [97, 219]],
  [[-64, -263], [-56, -275], [-29, -286], ...crossing(-292), [43, -303]],
  [[-42, 228], [-29, 276], [11, 306], ...crossing(298), [113, 273]],
]
export const trails = paths.map(spline)
const sections = new Map()
function bridgeTrail(path) {
  let run = null
  const flush = () => {
    if (!run) return
    const first = run[0],
      last = run.at(-1)
    const x = (first.x + last.x) / 2,
      z = (first.z + last.z) / 2
    const dx = last.x - first.x || last.tx,
      dz = last.z - first.z || last.tz
    const a = Math.atan2(dx, dz)
    const span = Math.hypot(last.x - first.x, last.z - first.z)
    if (!streamBridges.some((q) => Math.hypot(q.x - x, q.z - z) < 5))
      streamBridges.push({
        x,
        z,
        a,
        s: Math.sin(a),
        c: Math.cos(a),
        halfLen: max(5.4, span / 2 + 2.8),
        halfWid: 2.25,
      })
    run = null
  }
  for (let i = 1; i < path.length; i++) {
    const [x1, z1] = path[i - 1],
      [x2, z2] = path[i]
    for (let k = 0; k < 6; k++) {
      const f = k / 6
      const x = x1 + (x2 - x1) * f,
        z = z1 + (z2 - z1) * f
      if (streamBank(x, z) < 0.45) {
        run ??= []
        run.push({ x, z, tx: x2 - x1, tz: z2 - z1 })
      } else flush()
    }
  }
  flush()
}
// Build indexed tributary segments before registering bridges for all initial and added roads.
for (const spec of streamSpecs) {
  const line = spline(spec.pts)
  const total = line.length - 1
  for (let i = 1; i < line.length; i++) {
    const [x, z] = line[i - 1],
      [u, v] = line[i],
      a = u - x,
      b = v - z,
      lenSq = a * a + b * b
    if (lenSq < 1e-6) continue
    const t0 = (i - 1) / total,
      t1 = i / total
    const w0 = spec.w + (spec.mouth ? clip((t0 - 0.72) / 0.28) ** 2 * 4.2 : 0)
    const w1 = spec.w + (spec.mouth ? clip((t1 - 0.72) / 0.28) ** 2 * 4.2 : 0)
    index(streamCells, min(x, u) - 18, min(z, v) - 18, max(x, u) + 18, max(z, v) + 18, [
      x,
      z,
      a,
      b,
      1 / lenSq,
      w0,
      w1,
    ])
  }
}
export function addRoad(points) {
  const line = spline(points)
  trails.push(line)
  indexRoad(line)
  bridgeTrail(line)
  return line
}
for (const path of trails) {
  indexRoad(path)
  bridgeTrail(path)
}
function indexRoad(path) {
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i],
      a = u - x,
      b = v - z
    index(sections, min(x, u) - 6, min(z, v) - 6, max(x, u) + 6, max(z, v) + 6, [
      x,
      z,
      a,
      b,
      1 / (a * a + b * b),
    ])
  }
}
// Keep the original scattering seed and all existing resource IDs. Only
// divert the two roads after placement, then rebuild the shared road index.
export function skirtDungeonGates() {
  for (const path of trails) for (const p of path) {
    const [x,z] = p
    if (Math.abs(x + 64) < 6 && Math.abs(z + 236) < 10) {
      // East of the ice arch, outside the lamp on the northern approach.
      const offset = z + 236
      p[0] = -64 + Math.max(x + 64, 6.4 - Math.max(0, offset - 1) * .81 - Math.max(0, -offset - 4.9) * 1.65)
    }
    if (Math.abs(x) < 6 && Math.abs(z - 30) < 6) {
      p[0] = Math.min(x, -6.4 + Math.max(0, Math.abs(z-30) - 1) * (z < 30 ? 1.14 : .55))
    }
  }
  sections.clear()
  for (const path of trails) indexRoad(path)
}
export function road(x, z) {
  let d = 40
  const local = sections.get(cell(x, z))
  if (local)
    for (const s of local) {
      const u = x - s[0],
        v = z - s[1],
        t = clip((u * s[2] + v * s[3]) * s[4])
      d = min(d, (u - t * s[2]) ** 2 + (v - t * s[3]) ** 2)
    }
  let edge = sqrt(d) - 1.51 - 0.25 * sin(x * 0.41 + z * 0.24)
  if (abs(x) < 17 && abs(z) < 17)
    edge = min(
      edge,
      Math.hypot((x + 0.45) * 0.82, z + 2) - 5.25,
      Math.hypot(x - 6, z + 3) - 3.4,
      Math.hypot(x + 8, z + 4) - 3,
    )
  return edge
}

// A small wooden pier crosses the tide line at Dornhafen.
export const pier = { x: 253, z: 86, halfLength: 6.5, halfWidth: 1.55 }
export const piers = [pier, ...[-195, 248, -496].map((z) => ({ ...pier, x: east(z) + 2, z }))]
export const onPier = (p) =>
  piers.some((q) => Math.abs(p.x - q.x) <= q.halfLength && Math.abs(p.z - q.z) <= q.halfWidth)
