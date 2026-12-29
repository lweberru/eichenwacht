import * as T from './vendor/three.module.min.js'
import { study } from './architectureKit.js'
import { architecture, arch, windowBay, gable } from './architectureStyles.js'
import { regions, featureFit } from './regionalPlans.js'
import { doorway, facadeDetails, model } from './models.js'
import { workshop, guild, hangName } from './workshops.js'

const wood = 0x613823,
  oak = 0xa06534,
  dark = 0x392722,
  iron = 0x303443,
  gold = 0xe6a13c,
  cream = 0xf5dfb2
const stone = 0x958980,
  snow = 0xebf6ff,
  blue = 0x235577,
  red = 0x9d3023,
  green = 0x35623c
const sides = [-1, 1],
  pi = Math.PI
const themes = [
  // lower floor, upper floor, frame, roof, accent, roof rise, surface
  [0xdcbf95, cream, wood, 0xa43725, red, 2.77, 0],
  [0x807d81, wood, dark, iron, 0x346080, 3.54, 2],
  [0x97452d, 0xaf5036, 0xe9c690, 0x71352c, 0x377e75, 2.57, 2],
  [0xc5a17a, 0xe5ca9e, cream, 0x40526a, 0x86334b, 1.58, 2],
  [0x827d7e, 0x9c9794, 0xb7ab98, 0x374555, red, 2.8, 2],
  [wood, 0x88442b, dark, 0x56633c, green, 2.38, 1],
  [0xf8eed7, 0x965331, wood, 0x693b2a, 0x286269, 1.98, 0],
  [0xa43d2c, 0xaf3828, snow, 0x54382e, blue, 2.28, 1],
  [0xffedc9, 0xf2deb1, 0xd7b37a, 0xb76036, 0x187d83, 0, 0],
  [0x764328, wood, dark, 0x46472a, blue, 3.1, 1],
]
const templates = new Map()
const entry = { baker: 1.88, forge: -1.6, tailor: -1.64, herbs: -1.44, post: 1.06, fish: 1.47, jewels: 1.53 }
const counters = {
  baker: 3.39,
  forge: 2.7,
  tailor: 2.72,
  herbs: 3,
  post: 2.79,
  wood: 3.18,
  fish: 2.73,
  jewels: 2.99,
  port: 3.31,
}

const coldTown = city => [1, 6, 7, 9].includes(city)

export function isRegional(o) {
  return (
    !!regions[o.parcel?.city] && (o.parcel.variant !== undefined || ['venue', 'hall', 'inn', 'tailor'].includes(o.type))
  )
}
function dimensions(lot, trade) {
  const home = lot.variant !== undefined
  const w = lot.width * (lot.row ? 1 : 0.88),
    d = lot.depth * 0.84
  const small = lot.key === 'house-small'
  const variant = lot.variant ?? Object.keys(counters).indexOf(trade) + 1
  const hall = trade === 'council',
    shop = counters[trade] !== undefined
  const front = hall ? 2.16 : d / 2 - (shop ? 0.98 : 0.31)
  // The bakery lamps in Lichtfurt and Goldhain sit on opposite sides of the threshold.
  const doorX = home ? (small ? 0 : 1) : lot.city === 3 && trade === 'baker' ? 1.57 : (entry[trade] ?? 0)
  return { w, d, front, small, hall, shop, variant, home, doorX, trade }
}

function build(k, lot, dim) {
  const { w, d, front, small, hall, shop, variant: v, home, doorX } = dim
  const { box, beam, drum, pane, turn, pitch } = k
  const city = lot.city
  const [base, upper, frame, tile, accent, rise, kind] = themes[city]
  const timber = city === 1 || city === 5 || city === 6 || city === 7 || city === 9
  const icy = coldTown(city)
  const inset = 0.17,
    span = w - 2 * inset
  const z = hall ? 3.09 : d / 2 - 0.29,
    rear = -z
  const tall = lot.key === 'house-tall'
  const floors = small ? 1 : tall ? 3 : 2
  const eaves = 3.48 + (floors - 1) * 2.87 + (v % 3) * 0.116
  const variation = [0, 0x080404, -0x050302, 0x090703, -0x080505, 0x05090a][v % 6]
  const tint = (c) => new T.Color(c).multiplyScalar([1, 0.83, 0.94, 1.07, 0.75, 1.12][v % 6]).getHex()
  const paint = city === 7 ? [red, blue, 0xa7732e][v % 3] : tint(base)
  const infill = city === 7 ? paint : tint(upper)
  const cover = tile + variation
  const half = span / 2
  // The shop counter sits in a recess. The portal and steps stay on the
  // existing approach. Terraces meet flush with no side-facing openings.
  box(0, 1.69, (front + rear) / 2, span, 3.5, front - rear, paint, kind)
  box(0, 0.17, (front + rear) / 2, w - 0.02, 0.43, front - rear + 0.13, city === 7 ? wood : stone, 2)
  if (!hall) {
    box(doorX, 1.65, (front + z) / 2, 2.04, 3.31, z - front + 0.05, paint, kind)
    for (const s of sides) box(doorX + s * 0.97, 1.58, z + 0.03, 0.135, 3.16, 0.19, frame, 1)
    box(doorX, 3.13, z + 0.074, 2.24, 0.18, 0.21, frame, 1)
  }
  if (floors > 1) box(0, (3.4 + eaves) / 2, 0, span, eaves - 3.4, z * 2, infill, timber ? 1 : kind)
  for (let i = 0; i < floors; i++) {
    const y = 1.77 + i * 2.85
    box(0, i === floors - 1 ? eaves : 3.36 + i * 2.86, 0, w - 0.016, 0.21, 2 * z + 0.24, frame, 1)
    for (const s of sides) {
      const x = s * half * 0.57
      windowBay(k, x, y, rear, frame, city === 4 ? 0.42 : 0.93, 1.26)
      if (i || small || (!shop && Math.abs(x - doorX) > 1.65) || hall) {
        const fx = hall ? s * half * 0.72 : small ? s * 1.86 : x,
          fz = i ? z : front
        windowBay(k, fx, y, fz, frame, city === 4 ? 0.54 : 1, 1.33)
        if (city === 3 || city === 8) {
          arch(k, fx, y + 0.49, fz + 0.129, 0.609, city === 8 ? 0xb66039 : cream, 0.142)
          for (const j of sides) box(fx + j * 0.58, y - 0.15, fz + 0.16, 0.118, 1.42, 0.19, frame)
        }
        if (city === 6 || city === 7)
          for (const j of sides) box(fx + j * 0.761, y, fz + 0.095, 0.263, 1.39, 0.14, accent, 1)
      }
      if (lot.row && (s === 1 ? lot.joinRight : lot.joinLeft)) continue
      for (const az of [-1, 1]) {
        const a = az * z * 0.54
        box(s * half, y, a, 0.11, 1.54, 1.01, frame, 1)
        pane(s * (half + 0.07), y, a, 0.063, 1.33, 0.79)
        box(s * (half + 0.11), y, a, 0.061, 1.33, 0.06, frame)
        box(s * (half + 0.11), y, a, 0.061, 0.084, 0.82, frame)
      }
    }
  }
  if (shop) {
    if (dim.trade === 'forge') {
      const z = front + .49
      drum(1.43, .37, z, .38, .74, stone, 2)
      drum(1.43, .79, z, .45, .19, iron)
      drum(1.43, .90, z, .39, .055, 0xff7624, 3)
      dim.hearth = new T.Vector3(1.43, .93, z)
    }
    // Leaded shop window above the goods.
    const x = doorX > 0 ? -1.49 : 1.55
    windowBay(k, x, 2.11, front, frame, 1.94, 1.22)
    for (const s of sides) box(x + s * 0.52, 2.12, front + 0.16, 0.068, 1.22, 0.075, frame)
  }
  for (const s of sides) {
    if (lot.row && (s === 1 ? lot.joinRight : lot.joinLeft))
      box(s * (half + inset / 2), eaves / 2, 0, inset, eaves, z * 2, frame, 1)
    const x = s * (half - 0.094)
    for (const f of sides) {
      const a = f * z
      box(x, eaves / 2, a, 0.181, eaves, 0.163, frame, timber || city === 0 ? 1 : kind)
      if (shop && f > 0) beam([x, 2.42, a], [x - s * 0.55, 3.32, a], 0.14, 0.146, frame)
      if (city === 0)
        for (let i = 1; i < floors; i++) {
          const h = 3.44 + (i - 1) * 2.86
          box(s * 0.77, h + 1.35, a, 0.14, 2.81, 0.16, wood, 1)
          beam([x, h, a], [x - s * 0.62, h + 2.68, a], 0.125, 0.144, wood)
          beam([x - s * 0.62, h, a], [x, h + 2.68, a], 0.125, 0.144, wood)
        }
    }
    if (city === 4 || city === 1) {
      for (let i = 0; i < 5; i++) box(x, i * 0.68 + 0.41, z + 0.014, 0.32, 0.49, 0.28, city === 4 ? stone : iron, 2)
    }
  }
  const heated = ['baker','forge','inn'].includes(dim.trade)
  function chimney(x, peak) {
    box(x, peak - 0.73, -0.84, 0.66, 2.18, 0.74, stone, 2)
    box(x, peak + 0.34, -0.84, 0.8, 0.21, 0.9, icy ? snow : iron)
    box(x, peak + .45, -.84, .51, .019, .56, 0x251d1a)
    dim.vent = new T.Vector3(x, peak + .46, -.84)
  }
  if (city === 3) {
    if (heated) chimney(w * .27, eaves + 1.65)
    for (let i = 0; i < 8; i++)
      box(
        0,
        eaves + 0.244 + i * 0.193,
        0,
        w - 0.021 - i * 0.56,
        0.207,
        2 * z + 0.31 - i * 0.49,
        i === 0 ? gold : cover,
        1,
      )
    if (v % 2 || hall) {
      drum(0, eaves + 1.99, 0, 0.61, 0.85, cream)
      for (let i = 0; i < 5; i++) drum(0, eaves + 2.41 + i * 0.116, 0, 0.76 - i * i * 0.037, 0.134, 0x3e847e)
      drum(0, eaves + 3.06, 0, 0.07, 0.45, gold)
    }
    if (!hall && floors > 1) balcony(k, span - 1, 3.71, z, iron, gold)
    for (const s of sides) {
      const x = doorX + s * 1.04
      drum(x, 1.58, z + 0.069, 0.101, 3.05, cream)
      for (const y of [0.23, 2.97]) drum(x, y, z + 0.069, 0.146, 0.16, gold)
    }
    return
  }
  if (city === 8) {
    box(0, eaves + 0.08, 0, w - 0.02, 0.35, d, blue)
    for (const s of sides) {
      box(s * (half - 0.1), eaves + 0.48, 0, 0.29, 0.67, z * 2, cream)
      for (let i = -5; i <= 5; i++) {
        box((i * w) / 12, eaves + 0.53, s * z, w / 15, i % 2 ? 0.54 : 0.83, 0.26, cream)
        box((i * w) / 12, eaves + 0.09, (s * d) / 2, 0.176, 0.176, 0.06, i % 2 ? gold : cream, 0, turn(pi / 4))
      }
    }
    const r = small ? 0.93 : 1.42
    for (let i = 0; i < 9; i++) drum(0, eaves + 0.28 + i * 0.156, -0.24, r * Math.sqrt(1 - (i / 9) ** 2), 0.177, accent)
    drum(0, eaves + 1.82, -0.24, 0.064, 0.43, gold)
    return
  }
  // Narrow roof overhangs along party walls. The attic closes the gap to the ridge.
  const roofW = w - (lot.row ? 0.54 : city === 6 || city === 5 ? 0.99 : 0.74)
  const riseY = rise + 0.12 * (v % 2)
  gable(k, roofW, z * 2, eaves, riseY, infill, cover, icy, (w - roofW) / 2 - 0.21)
  const peak = eaves + riseY
  const face = z + 0.09
  if (city === 2) {
    for (const s of sides)
      for (let i = 0; i < 5; i++) {
        const width = (w - 0.19) * (1 - i * 0.207)
        box(0, eaves + 0.35 + i * 0.64, s * face, width, 0.73, 0.265, paint, 2)
        box(0, eaves + 0.74 + i * 0.64, s * face, width + 0.084, 0.114, 0.348, accent)
      }
    for (const s of sides) box(s * 0.41, eaves + 1.02, face + 0.19, 0.78, 1.38, 0.13, wood, 1)
    box(0, eaves + 2.44, face + 0.37, 0.19, 0.19, 1.37, dark, 1)
    box(0, eaves + 2.04, face + 0.98, 0.043, 0.73, 0.044, oak)
    drum(0, eaves + 1.69, face + 0.98, 0.123, 0.16, iron, 0, pitch(pi / 2))
  } else {
    windowBay(k, 0, eaves + 0.83, face, frame, city === 4 ? 0.4 : 0.84, 0.92)
    if (city === 0)
      for (const s of sides) {
        box(s * 0.71, eaves + 0.92, face, 0.135, 1.86, 0.132, wood, 1)
        beam([0, peak, face], [s * (roofW / 2), eaves, face], 0.19, 0.17, wood)
      }
  }
  if (city === 4) {
    for (const s of sides)
      for (let i = 0; i < 3; i++) box(s * (half - 0.29 - i * 0.59), eaves + 0.27, z, 0.41, 0.42, 0.33, stone, 2)
  }
  if (city === 5) {
    for (const s of sides)
      for (let i = 0; i < 11; i++)
        drum(s * (half - 0.13), 0.24 + i * 0.297, 0, 0.148, d - 0.11, i % 2 ? wood : oak, 1, pitch(pi / 2))
    if (!shop && !hall) box(0, 3.27, z + 0.29, w - 0.16, 0.16, 1.18, cover, 1, pitch(0.22))
  }
  if (!hall && city === 6 && floors > 1) balcony(k, span - 0.54, 3.41, z, wood, oak)
  if (city === 7) {
    for (const s of sides)
      for (let i = -1; i <= 1; i++) drum(s * (half - 0.19), 0.38, i * (z - 0.1), 0.124, 0.98, dark, 1)
  }
  if (city === 9) {
    for (const s of sides) {
      beam([s * roofW * 0.48, eaves + 0.15, face], [-s * 0.85, peak + 0.8, face], 0.24, 0.21, wood)
      box(-s * 0.95, peak + 0.81, face, 0.71, 0.22, 0.21, oak)
      k.leaf(-s * 0.86, peak + 0.83, face + 0.094, 0.07, gold)
      drum(s * (half - 0.59), 2.88, z + 0.09, 0.38, 0.121, accent, 0, pitch(pi / 2))
      k.leaf(s * (half - 0.59), 2.88, z + 0.17, 0.115, gold)
    }
  }
  if (icy || city === 5 || v % 3 === 0 || heated) chimney(roofW * .29, peak)
}
function balcony({ box, turn }, width, y, z, c, cap) {
  box(0, y, z + 0.35, width, 0.17, 0.89, c, 1)
  const n = Math.floor(width / 0.26)
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * (width - 0.12)
    box(x, y + 0.51, z + 0.74, 0.076, 1.01, 0.082, c)
    box(x, y + 0.53, z + 0.74, 0.134, 0.134, 0.098, cap, 0, turn(pi / 4))
  }
  box(0, y + 1, z + 0.74, width, 0.098, 0.12, cap)
  for (const s of sides) box(s * (width / 2 - 0.05), y + 1, z + 0.36, 0.082, 0.09, 0.75, cap)
}
// Small ornaments and goods are one independently culled mesh per shop.
// Reuse the same profiles on matching houses, with a different finish by coast.
function details(lot, trade, dim, feature) {
  const { home, doorX, d, variant: v } = dim
  const name = home ? lot.key + '/' + v : trade
  const coast = lot.city === 8 || lot.city === 9 ? lot.city : 0
  const planter = home && [0, 3, 6].includes(lot.city)
  const key = [name, coast, feature?.id, planter].join('/')
  const signFront = feature ? 3.35 : (counters[trade] ?? 3.2) + .89
  const trim = facadeDetails('district/' + key, (draw) => {
    const { box, beam, lump } = draw
    if (home || trade === 'lodging') {
      if (planter) {
        const fx = dim.small ? -1.86 : -1.76
        const fy = dim.small ? 0.88 : 3.72
        const fz = d / 2 - 0.185
        box(wood, fx, fy, fz, 1.31, 0.24, 0.31)
        for (let i = 0; i < 6; i++) {
          const a = fx + i * 0.2 - 0.5
          lump(green, a, fy + 0.14, fz, 0.129, 0.135, 0.14)
          lump(i % 2 ? 0xe04852 : 0xffb543, a, fy + 0.216, fz + 0.047, 0.085)
        }
      }
      const x = home ? doorX : 0
      const color = coast === 8 ? 0x1a8483 : coast === 9 ? oak : [green, red, blue, 0x823853, oak, dark][v % 6]
      const len = 2.06 + (v % 3) * 0.07
      const z = d / 2 - 0.07
      box(color, x, 3.18, z, len, 0.129, 0.45)
      for (const s of sides) {
        box(gold, x + s * 0.84, 3.17, z + 0.21, 0.097, 0.126, 0.086)
        if (coast === 9) beam(wood, x, 3.51, z, x + s * 1.03, 3.18, z, 0.12)
        if (coast === 8) box(gold, x + s * 0.74, 3.31, z, 0.141, 0.141, 0.11, 0, 0, 0.785)
      }
      if (trade === 'lodging') {
        // A brass room key hangs from the outer end of the lintel.
        draw.moving(3.15, .7, 'hanging', () => {
          beam(iron, .78, 3.15, z + .22, .78, 2.9, z + .22, .033)
          draw.cyl(gold, .78, 2.82, z + .22, .12, .072, 1, 10, pi / 2)
          box(gold, .78, 2.6, z + .22, .065, .32, .072)
          box(gold, .86, 2.49, z + .22, .18, .091, .072)
        })
      } else if (v % 2) {
        for (let i = -3; i <= 3; i++) box(i % 2 ? color : cream, x + i * 0.282, 3.052, z + 0.18, 0.282, 0.19, 0.09)
      } else {
        box(iron, x, 3.082, z + 0.18, 0.12, 0.19, 0.08)
        lump(gold, x, 3.007, z + 0.18, 0.121)
      }
      return
    }
    if (coast) {
      // A tile fringe at the spice quay, an iron-bound cross spar in the north.
      const z = signFront
      if (coast === 8)
        for (let i = -2; i <= 2; i++) box(i % 2 ? gold : blue, -1.14 + i * 0.23, 4.76, z, 0.15, 0.15, 0.12, 0, 0, 0.785)
      else for (const s of sides) beam(oak, -1.14, 4.85, z, -1.14 + s * 0.9, 4.44, z, 0.12)
    }
    if (feature) {
      // The landmark already has its own shopfront. Only hang its guild sign.
      guild(draw, trade, signFront, 2.85)
      return
    }
    workshop(draw, trade, coast === 8 ? blue : wood, signFront)
  })
  hangName(trim,trade,lot.city,signFront)
  trim.name = name
  trim.castShadow = false
  if (feature) {
    const x =
      {
        eisbucht: 1.14,
        goldhain: 2.8,
        hochquell: 2.25,
        falkenfels: -2.42,
        lichtfurt: 2.75,
        dornhafen: -1.74,
        nordlicht: 1.05,
        suedkap: -1.13,
      }[feature.id] || 0
    trim.position.set(x, feature.id === 'eisbucht' ? 1.35 : feature.id === 'goldhain' ? .26 : 0, d / 2 + 0.363 - signFront)
    if (feature.id === 'goldhain') trim.position.z += .14
    // Keep clear of the moving wheels and balconies. Mount the forge and
    // raised fishery directly on the gable, which is set back from the quay.
    if (feature.id === 'eisbucht' || feature.id === 'frostwacht') {
      const fit = featureFit(lot)
      trim.position.z = fit.z + fit.sz * feature.door + .72 - signFront
    }
  } else if (counters[trade] !== undefined) {
    trim.position.z = d / 2 - 0.49 - counters[trade]
  } else if (trade === 'council') trim.position.z = 3.29 - 3.85
  else if (trade === 'inn') trim.position.z = d / 2 - 3.57 - 0.12
  return trim
}

export function regionalBuilding(o) {
  const lot = o.parcel
  const trade =
    lot.variant !== undefined
      ? ''
      : o.type === 'tailor'
        ? 'tailor'
        : o.type === 'inn'
          ? 'lodging'
          : o.type === 'hall'
            ? 'council'
            : o.kind
  const region = regions[lot.city]
  const feature = trade === region.trade ? region : null
  const dim = dimensions(lot, trade)
  const key = [region.id, lot.key, trade, lot.variant, !!lot.joinLeft, !!lot.joinRight].join('/')
  let template = templates.get(key)
  if (!template) {
    template = feature ? architecture(feature.id, true) : study((k) => build(k, lot, dim), true)
    template.vent = dim.vent
    template.hearth = dim.hearth
    templates.set(key, template)
  }
  const group = new T.Group()
  const body = template.instance()
  body.name = region.id
  group.add(body)
  group.hearth = template.hearth
  group.vent = template.vent
  let x = dim.doorX,
    z = dim.d / 2 - 0.24
  if (feature) {
    const fit = featureFit(lot)
    body.scale.set(fit.sx, 1, fit.sz)
    body.position.set(fit.x, fit.y, fit.z)
    group.updateTown = body.updateTown
    if (feature.id === 'frostwacht') {
      body.updateMatrix()
      group.vent = new T.Vector3(-2.41, 10.61, .34).applyMatrix4(body.matrix)
      group.hearth = new T.Vector3(2.62, 1.49, 3.8).applyMatrix4(body.matrix)
    }
    x = fit.x
    z = fit.z + fit.sz * feature.door + 0.093
  }
  const main = body.children.at(-1)
  main.castShadow = !dim.home
  if (dim.hall) {
    const tower = model({ type: 'hall', style: o.style, x: 0, z: 0 })
    tower.position.z = 0.135
    tower.scale.set(1.16, 1.32, 1.16)
    group.add(tower)
    group.setHour = tower.setHour
  } else {
    const pier = feature?.id === 'eisbucht'
    const portal = doorway(dim.home, pier)
    portal.position.set(x, pier ? 1.49 : 0.137, z)
    portal.castShadow = false
    group.add(portal)
    group.door = portal
  }
  group.fittings = details(lot, trade, dim, feature)
  group.cold = coldTown(lot.city)
  if (trade === 'baker') group.bread = new T.Vector3(-.84, 1.62, 3.48 + group.fittings.position.z)
  group.add(group.fittings)
  group.structureHeight = new T.Box3().setFromObject(group).max.y
  group.isRealistic3d = true
  group.region = region.id
  group.position.set(o.x, 0, o.z)
  group.rotation.y = o.a || 0
  return group
}
