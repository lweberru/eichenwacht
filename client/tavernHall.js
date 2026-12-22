import * as T from './vendor/three.module.min.js'
import { seats, tables, bar, stage, hall, company, stores } from './tavern.js'
import { populateInn } from './tavernPlayers.js'

const { sin, cos, PI } = Math
const walnut = 0x36221d,
  oak = 0x674029,
  whisky = 0x92502a,
  gold = 0x916737,
  cream = 0xffdf96
const leather = 0x552c1d,
  rope = 0x90663d,
  dark = 0x211c23,
  green = 0x293d32
const glasses = [0x287562, 0x692341, 0x2a414b, 0xb05a22, 0x6a8736]

// All lamps share one small radial texture. The light stays depth-tested,
// so neither walls nor the bodies of guests shine through from behind.
let glow
function lanternGlow(parent, x, y, z, size) {
  if (!glow) {
    const data = new Uint8Array(64 * 64 * 4)
    for (let i = 0; i < 4096; i++) {
      const d = Math.hypot((i % 64) - 31.5, (i >> 6) - 31.5) / 32
      data.set([255, 132, 34, Math.round(132 * Math.max(0, 1 - d) ** 3)], i * 4)
    }
    const texture = new T.DataTexture(data, 64, 64)
    texture.magFilter = T.LinearFilter
    texture.needsUpdate = true
    glow = new T.SpriteMaterial({
      map: texture,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    })
  }
  const lamp = new T.Sprite(glow)
  lamp.scale.set(size, size, 1)
  lamp.position.set(x, y, z)
  parent.add(lamp)
}

export function taproom(root, tools, back, left, venue) {
  const { batch, box, cyl, beam, oval, bottle, candle, profile, lamp, barrel, ring, firebox } = tools
  // Keep the clutter in the same place across visits and graphics presets.
  let seed = 381
  const dice = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function cord(x, y, z, X, Y, Z, sag, r = 0.024) {
    const at = (i) => [x + (X - x) * i, y + (Y - y) * i - 4 * sag * i * (1 - i), z + (Z - z) * i]
    for (let i = 0; i < 10; i++) beam(rope, ...at(i / 10), ...at((i + 1) / 10), r)
    return at
  }
  function spill(x, y, z, w) {
    for (let i = 0; i < 13; i++) {
      const t = dice() * 6.28,
        r = w * dice(),
        size = w * (0.1 + 0.38 * dice())
      oval(0x23151a, x + r * cos(t), y, z + 0.74 * r * sin(t), size, 0.004, size * 0.68, 0, t)
    }
  }
  function crate(x, y, z, w) {
    box(walnut, x, y + w / 2, z, w, w, w)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++)
        box(i % 2 ? oak : 0x553320, x, y + ((i + 0.5) * w) / 6, z + s * 0.5 * w, w, w / 6 - 0.017, 0.039)
      box(whisky, x + s * 0.47 * w, y + w / 2, z, 0.086, w, w + 0.1)
      box(0x553320, x, y + w / 2, z + s * (0.5 * w + 0.04), w * 1.21, 0.11, 0.067, 0, 0, s * 0.767)
    }
  }
  function cards(x, y, z) {
    for (let i = 0; i < 5; i++) {
      const a = i * 0.729,
        X = x + cos(a) * 0.178,
        Z = z + sin(a) * 0.139
      box(0xe1c38f, X, y + i * 0.004, Z, 0.104, 0.003, 0.167, 0, -a)
      box(i % 2 ? 0x782822 : dark, X, y + 0.002 + i * 0.004, Z, 0.054, 0.002, 0.054, 0, PI / 4 - a)
    }
    for (let i = 0; i < 2; i++) {
      const X = x + 0.195 + i * 0.112
      box(cream, X, y + 0.043, z - 0.12, 0.084, 0.084, 0.084)
      for (let j = -i; j <= i; j++) cyl(dark, X + j * 0.023, y + 0.086, z - 0.12 + j * 0.023, 0.009, 0.002, 1, 7)
    }
  }
  function upended(x, y, z) {
    cyl(whisky, x, y + 0.105, z, 0.105, 0.265, 1, 13, 0, 0, PI / 2)
    for (const u of [-1, 1]) cyl(gold, x + u * 0.107, y + 0.105, z, 0.111, 0.028, 1, 14, 0, 0, PI / 2)
    cyl(dark, x - 0.133, y + 0.105, z, 0.085, 0.01, 1, 14, 0, 0, PI / 2)
    ring(gold, x, y + 0.221, z, 0.068)
    spill(x - 0.21, y + 0.004, z, 0.236)
  }
  function tankard(x, y, z) {
    cyl(whisky, x, y + 0.132, z, 0.102, 0.264, 1.08, 14)
    for (const h of [0.04, 0.23]) cyl(gold, x, y + h, z, 0.114, 0.025, 1, 14)
    oval(cream, x, y + 0.263, z, 0.106, 0.033, 0.106)
    ring(gold, x + 0.116, y + 0.128, z, 0.069)
  }
  function stew(x, y, z) {
    profile('inn-stew', 0xcb8d5a, x, y, z, [
      [0, 0.105],
      [0.06, 0.18],
      [0.11, 0.203],
      [0.134, 0.214],
    ])
    cyl(0xb64920, x, y + 0.113, z, 0.201, 0.018, 1, 20)
    for (let i = 0; i < 7; i++)
      oval(
        i % 3 ? cream : 0x69902e,
        x + 0.117 * cos(i * 2.7),
        y + 0.125,
        z + 0.112 * sin(i * 2.7),
        0.039,
        0.019,
        0.04
      )
  }
  // The till and the back wall share a position, but the shelves disappear
  // with the wall when the camera moves behind them.
  const rack = batch(
    'cellar',
    () => {
      for (const s of [-1, 0, 1]) {
        const x = s * 3.58
        box(dark, x, 2.1, 0, 3.54, 4.2, 0.23)
        box(walnut, x, 2.855, 0.38, 3.54, 0.213, 0.78)
        for (const sign of [-1, 1]) {
          cyl(walnut, x + sign * 1.67, 1.46, 0.27, 0.144, 2.92)
          for (const y of [0.44, 2.75, 2.89]) cyl(gold, x + sign * 1.67, y, 0.27, 0.176, 0.056)
        }
        for (let j = 0; j < 3; j++) {
          const y = 1.09 + j * 0.74
          box(oak, x, y, 0.34, 3.32, 0.13, 0.57)
          box(gold, x, y + 0.023, 0.635, 3.28, 0.035, 0.023)
          for (let i = -4; i <= 4; i++) {
            if (dice() < 0.29) continue
            if ((i + j + s) % 6 === 0) candle(x + i * 0.335, y + 0.06, 0.477, 0.32)
            else
              bottle(
                x + i * 0.335 + dice() * 0.052,
                y + 0.06,
                0.264 + dice() * 0.212,
                glasses[(i + 7 + j * 3 + s) % 5]
              )
          }
        }
        for (let i = -1; i <= 1; i++) {
          cyl(oak, x + i * 0.93, 3.33, 0.298, 0.43, 0.62, 1, 18, PI / 2)
          cyl(walnut, x + i * 0.93, 3.33, 0.631, 0.382, 0.039, 1, 18, PI / 2)
          ring(gold, x + i * 0.93, 3.33, 0.672, 0.349)
          cyl(gold, x + i * 0.93, 3.22, 0.78, 0.056, 0.245, 1, 10, PI / 2)
        }
      }
    },
    bar.x,
    -hall.d + 0.28
  )
  back.attach(rack)
  batch(
    'tap',
    () => {
      const len = 2 * bar.w
      box(walnut, 0, 0.508, 0, len, 1.01, 1.04)
      for (let i = -6; i <= 6; i++) {
        const x = 0.836 * i
        box(oak, x, 0.538, 0.52, 0.78, 0.797, 0.12)
        box(i % 2 ? 0x553320 : 0x663925, x, 0.54, 0.589, 0.697, 0.684, 0.052)
        if (i % 3) box(walnut, x, 0.54, 0.632, 0.948, 0.135, 0.043, 0, 0, i % 2 ? 0.69 : -0.74)
      }
      for (const y of [0.11, 0.94]) box(gold, 0, y, 0.55, len, 0.051, 0.144)
      box(whisky, 0, 1.016, 0, len + 0.14, 0.139, 1.31)
      for (let i = -1; i <= 1; i++) box(i ? oak : 0x553320, 0, 1.096, i * 0.419, len, 0.026, 0.408)
      cards(-2.31, 1.111, 0.18)
      upended(4.97, 1.11, 0.18)
      for (let i = 0; i < 5; i++) bottle(0.55 + i * 0.32, 1.11, -0.41 + dice() * 0.12, glasses[i])
      beam(gold, -bar.w, 0.198, 0.839, bar.w, 0.198, 0.839, 0.036)
      for (let i = -3; i <= 3; i++) {
        const x = 1.51 * i
        beam(gold, x, 0.198, 0.839, x, 0.198, 0.36, 0.033)
        if (i === 0) stew(x, 1.11, 0.39)
        else if (i % 2) tankard(x, 1.11, 0.32)
        else bottle(x, 1.11, -0.05, glasses[2 + i])
        if (i % 2) candle(x + 0.4, 1.11, 0, 0.13 + dice() * 0.25)
      }
      for (const side of [-1, 1]) {
        const x = side * 3.45
        cyl(gold, x, 1.514, -0.37, 0.085, 0.82)
        beam(gold, x - 0.44, 1.857, -0.37, x + 0.44, 1.857, -0.37, 0.063)
        for (let i = -1; i <= 1; i++) {
          cyl(gold, x + i * 0.33, 1.762, -0.37, 0.044, 0.28)
          oval(i ? leather : green, x + i * 0.33, 1.99, -0.37, 0.07, 0.121, 0.069)
        }
      }
    },
    bar.x,
    bar.z
  )
  // A salvaged ship's wheel, a torn net and crooked planking behind the players.
  const backdrop = batch(
    'dock',
    () => {
      for (let i = -15; i <= 15; i++) {
        const h = 3.62 + dice() * 0.89
        box(
          [0x553320, oak, walnut, 0x663925][(i + 15) % 4],
          i * 0.294,
          h / 2 + 0.32,
          -0.227,
          0.287,
          h,
          0.104,
          0,
          0,
          0.008 * sin(i * 7)
        )
      }
      for (const y of [0.83, 2.54, 4.14]) box(walnut, 0, y, -0.108, 9.32, 0.193, 0.194, 0, 0, 0.042 * sin(y * 5))
      for (const s of [-1, 1]) {
        const x = 4.18 * s
        cyl(walnut, x, 2.51, 0.14, 0.204, 4.87, 0.88, 12)
        for (const y of [0.51, 0.73, 3.99, 4.13]) cyl(dark, x, y, 0.14, 0.229, 0.098)
        const line = cord(x, 4.63, 0.35, s * 0.27, 4.14, 0.35, 0.63)
        for (const a of [0.16, 0.57]) {
          const [u, h, z] = line(a)
          beam(dark, u, h, z, u, h - 0.31, z, 0.022)
          lamp(u, h - 0.55, z)
        }
        for (let j = 0; j < 13; j++) {
          const [u, h, z] = line(j / 13)
          const length = 0.51 + dice() * 0.53
          beam(rope, u, h, z - 0.16, u - 0.58 * s, h - length, z - 0.16, 0.014)
          if (j < 11) beam(rope, u - 0.62 * s, h, z - 0.16, u, h - length, z - 0.16, 0.016)
        }
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4 - 0.18
        beam(whisky, 0, 2.92, 0.32, 1.26 * cos(a), 2.92 + 1.26 * sin(a), 0.32, 0.054)
        oval(gold, 1.25 * cos(a), 2.92 + 1.25 * sin(a), 0.32, 0.12, 0.072, 0.075, 0, 0, a)
      }
      for (const r of [0.89, 0.978]) ring(whisky, 0, 2.92, 0.36, r)
      ring(gold, 0, 2.92, 0.423, 0.92)
      cyl(gold, 0, 2.92, 0.36, 0.21, 0.27, 1, 16, PI / 2)
    },
    stage.x,
    -hall.d + 0.62
  )
  for (const s of [-1, 1])
    for (const a of [0.16, 0.57])
      lanternGlow(backdrop, s * (4.18 - 3.91 * a), 4.08 - 0.49 * a - 2.52 * a * (1 - a), 0.66, 2.4)
  back.attach(backdrop)
  batch(
    'bandstand',
    () => {
      box(walnut, 0, 0.16, 0, stage.w * 2, 0.32, stage.d * 2)
      for (let i = 0; i < 12; i++)
        box(
          i % 3 ? oak : whisky,
          0,
          0.343,
          -stage.d + ((i + 0.5) * stage.d) / 6,
          stage.w * 2 - dice() * 0.146,
          0.117,
          stage.d / 6 - 0.019
        )
      barrel(-3.78, -1.23, 0.401)
      barrel(-3.36, -0.28, 0.401)
      crate(3.21, 0.401, -1.32, 0.89)
      barrel(3.79, -0.23, 0.401)
      for (const x of [-3.91, -3.56, -1.37, 2.9, 3.25, 3.62])
        candle(x, 0.401, 1.86 + dice() * 0.3, 0.09 + dice() * 0.34)
      for (const x of [-4.18, -1.06, 3.91]) bottle(x, 0.401, 1.04 + dice() * 0.48, glasses[2])
      tankard(0.73, 0.401, 1.89)
      // An open collection bowl, coins scattered across the stage.
      cyl(gold, 0, 0.476, 2.01, 0.195, 0.15, 1.54, 16)
      cyl(dark, 0, 0.552, 2.01, 0.27, 0.01, 1, 16)
      for (let i = 0; i < 13; i++)
        cyl(0xd19a48, dice() * 0.92 - 0.82, 0.409, 1.76 + dice() * 0.44, 0.049, 0.016, 1, 10)
    },
    stage.x,
    stage.z
  )
  const candleHeight = [0.37, 0.19, 0, 0.25, 0.39]
  for (const [index, [x, z]] of tables.entries())
    batch(
      'tavern-table-' + index,
      () => {
        cyl(oak, 0, 0.406, 0, 0.246, 0.76, 0.77, 14)
        for (const h of [0.146, 0.69]) cyl(dark, 0, h, 0, 0.251, 0.085, 1, 16)
        cyl(walnut, 0, 0.083, 0, 0.599, 0.147, 0.79, 18)
        cyl(walnut, 0, 0.807, 0, 1.024, 0.128, 1, 32)
        cyl(dark, 0, 0.835, 0, 1.031, 0.032, 1, 32)
        for (let i = -4; i <= 4; i++) {
          const width = 2 * Math.sqrt(0.986 - i * i * 0.0484)
          box(i % 3 ? oak : 0x553320, 0, 0.889, i * 0.22, width, 0.052, 0.215)
          for (const s of [-1, 1]) cyl(dark, s * (width / 2 - 0.082), 0.917, i * 0.22, 0.021, 0.008, 1, 7)
        }
        if (index === 1 || index === 4) cards(0, 0.92, 0)
        if (index === 2) upended(0.024, 0.916, -0.14)
        if (index !== 2) candle(-0.31, 0.917, 0.115, candleHeight[index])
        if (index !== 1) bottle(0.112, 0.917, 0.278, glasses[index])
        if (!index || index === 3) {
          spill(0.069, 0.919, -0.05, 0.245)
          // A knife driven into the boards.
          beam(0x878583, 0.165, 0.911, -0.138, 0.228, 1.137, -0.146, 0.037)
          box(gold, 0.228, 1.137, -0.146, 0.18, 0.034, 0.052, 0, 0, -0.26)
          beam(leather, 0.228, 1.137, -0.146, 0.28, 1.338, -0.146, 0.04)
        }
        for (let i = 0; i < 18; i++) {
          const a = dice() * 6.28,
            r = 0.33 + dice() * 0.52
          box(
            i % 3 ? walnut : whisky,
            cos(a) * r,
            0.916,
            sin(a) * r,
            0.059 + 0.19 * dice(),
            0.003,
            0.009,
            0,
            dice() * PI
          )
        }
      },
      x,
      z,
      0.27 * index
    )
  for (const [i, [x, z]] of tables.entries()) {
    if (!candleHeight[i]) continue
    const a = 0.27 * i
    lanternGlow(
      root,
      x - 0.31 * cos(a) + 0.115 * sin(a),
      1.067 + candleHeight[i],
      z + 0.115 * cos(a) + 0.31 * sin(a),
      1.14
    )
  }
  for (const [i, s] of seats.entries()) {
    const style = i < 7 ? 0 : (i % 4) + 1
    batch(
      'stool-' + style,
      () => {
        for (const u of [-1, 1])
          for (const v of [-1, 1]) {
            beam(style % 2 ? oak : walnut, u * 0.232, 0, v * 0.232, u * 0.166, 0.413, v * 0.166, 0.041)
            cyl(dark, u * 0.221, 0.067, v * 0.221, 0.053, 0.074)
          }
        cyl(walnut, 0, 0.382, 0, 0.345, 0.103, 1, 20)
        cyl(dark, 0, 0.426, 0, 0.351, 0.043, 1, 20)
        oval([leather, oak, green, 0x552127, walnut][style], 0, 0.447, 0, 0.333, 0.068, 0.333)
        if (style > 1) {
          for (const u of [-1, 1]) beam(oak, 0.235 * u, 0.392, -0.22, 0.261 * u, 1.01, -0.317, 0.049)
          box(style === 2 ? oak : walnut, 0, 0.905, -0.323, 0.589, 0.195, 0.113, 0, 0, 0.12 * sin(style * 4))
          if (style === 3) box(oak, 0, 0.689, -0.313, 0.589, 0.1, 0.08)
        }
      },
      s.x,
      s.z,
      s.a
    )
    if (i < 7) continue
    const action = company.find((p) => p.seat === i)?.action
    if (!action && i % 4 !== 0) continue
    batch(
      'setting-' + (action || 'bread'),
      () => {
        if (action === 'eat') stew(0, 0.922, 0)
        else if (action === 'drink') tankard(-0.2, 0.918, 0.046)
        else {
          oval(whisky, 0.12, 1.013, 0.06, 0.195, 0.098, 0.129)
          for (let i = -1; i <= 1; i++) oval(cream, 0.117 + i * 0.072, 1.096, 0.06, 0.014, 0.012, 0.051, -0.1, 0.42)
        }
      },
      s.x + sin(s.a) * 0.768,
      s.z + cos(s.a) * 0.768,
      s.a
    )
  }
  const hearth = batch('inn-stove', firebox, -hall.w + 0.77, 2.86, PI / 2)
  left.attach(hearth)
  for (const [i, [x, z, w, d]] of stores.entries()) {
    batch(
      'stores-' + (i % 2),
      () => {
        barrel(-0.91, 0.016, 0.023)
        if (i % 2) barrel(0.07, -0.152, 0.023)
        else crate(0.07, 0.026, -0.08, 0.955)
        crate(0.997, 0.026, 0.084, 0.869)
        crate(-0.38, 1.0, 0, 0.702)
        if (i % 2) barrel(0.699, -0.096, 0.903)
        bottle(-1.06, 1.019, 0.127, glasses[i % 5])
      },
      x,
      z,
      w < d ? PI / 2 : PI
    )
  }
  batch('litter', () => {
    for (const [x, z] of [
      [-8.3, -4.47],
      [-3.97, -4.23],
      [4.3, 1.51],
      [-5.8, 1.26],
      [0.12, 8.52],
      [10.61, 4.22],
      [-10.48, 6.12],
      [-4.53, 7.39],
    ]) {
      spill(x, 0.029, z, 0.416)
      if (x < 0) upended(x + 0.31, 0.026, z)
      for (let i = 0; i < 49; i++) {
        const a = dice() * PI * 2,
          r = 1.36 * dice()
        box(
          i % 4 ? 0x835933 : 0xbb945e,
          x + cos(a) * r,
          0.033,
          z + sin(a) * r * 0.67,
          0.04 + 0.232 * dice(),
          0.009,
          0.014,
          0,
          dice() * PI
        )
      }
    }
    for (let i = 0; i < 48; i++) {
      const x = dice() * 4.52 - 1.6,
        z = 9 - 13 * dice()
      for (let j = 0; j < 4; j++) {
        const d = 0.052 * dice()
        oval(0x482519, x + dice() * 0.16, 0.028, z + 0.12 * dice(), 0.016 + d, 0.004, 0.011 + d, 0, 0.39 * sin(i))
      }
    }
  })
  // Keep the rafters out of the way in the overhead view.
  const roof = batch('roof', () => {
    box(0x302022, 0, 5.139, 0, 2 * hall.w + 0.27, 0.284, 2 * hall.d + 0.28)
    for (let i = -4; i <= 4; i++) box(0x553320, 0, 4.84, 2.26 * i, hall.w * 2, 0.39, 0.295)
    for (let i = -3; i <= 3; i++) box(walnut, 4.19 * i, 4.612, 0, 0.28, 0.22, hall.d * 2)
    for (const [x, z, h] of [
      [-5.22, -6.78, 3.44],
      [2.5, 0, 3.29],
      [-8.23, 0, 3.51],
      [-2.8, 2.26, 3.64],
      [8.93, 4.52, 3.21],
    ]) {
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * PI) / 3
        beam(dark, x, 4.82, z, x + cos(a) * 0.687, h, z + sin(a) * 0.687, 0.031)
      }
      ring(dark, x, h, z, 0.698, PI / 2)
      for (let i = 0; i < 7; i++) {
        const a = (i * 2 * PI) / 7
        candle(x + cos(a) * 0.69, h, z + sin(a) * 0.69, 0.09 + dice() * 0.22)
      }
    }
  })
  roof.castShadow = false
  roof.visible = false
  const candlelights = []
  for (const [x, y, z, power, color] of [
    [bar.x, 3.24, -6.89, 23, 0xffa055],
    [6.25, 3.52, -4.51, 29, 0xffb866],
    [-7.91, 2.59, -0.46, 10, 0xffad59],
    [7.92, 2.86, 4.46, 14, 0xff9f47],
    [-2.82, 2.69, 1.67, 10, 0xff9d42],
    [3.82, 2.64, 0.17, 10, 0xffa849],
  ]) {
    const light = new T.PointLight(color, power, 9, 1.64)
    light.position.set(x, y, z)
    root.add(light)
    candlelights.push([light, power])
  }
  const update = root.updateRoom
  const play = populateInn(root, tools, venue)
  root.updateRoom = (camera, t, low, barPosition) => {
    update(camera, t, low)
    roof.visible = camera.y < 4.42 && Math.abs(camera.x - root.position.x) < hall.w && Math.abs(camera.z) < hall.d
    for (const [i, [lamp, power]] of candlelights.entries()) {
      lamp.visible = !low || i < 2
      lamp.intensity = power * (1 + 0.072 * sin(t * 7.9 + 2 * i) + 0.019 * cos(t * 13.9 + i))
    }
    play(t, barPosition)
  }
}
