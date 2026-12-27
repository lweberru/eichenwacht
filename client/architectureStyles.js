import { study } from './architectureKit.js'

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
const row = (count, step, fn) => {
  for (let i = 0; i < count; i++) fn((i - (count - 1) / 2) * step, i)
}

export function arch({ beam, box }, x, y, z, r, c, width = 0.2) {
  let last = [x + r, y, z]
  for (let i = 1; i <= 16; i++) {
    const a = (pi * i) / 16,
      end = [x + r * Math.cos(a), y + r * Math.sin(a), z]
    beam(last, end, width, 0.32, i === 8 || i === 9 ? cream : c, 0)
    last = end
  }
  box(x, y + r, z, width * 1.35, width * 1.6, 0.38, c)
}
function door({ box, drum, pitch, world }, z, base = 0, c = wood, trim = dark) {
  if (world) return // world doors are shared, full size and fitted after the footprint
  box(0, base + 1.34, z, 1.8, 2.7, 0.16, dark)
  row(10, 0.163, (x) => box(x, base + 1.31, z + 0.1, 0.153, 2.62, 0.08, c, 1))
  for (const s of sides) {
    box(s * 0.92, base + 1.36, z + 0.13, 0.17, 2.72, 0.24, trim, 1)
    drum(s * 0.16, base + 1.25, z + 0.22, 0.075, 0.09, gold, 0, pitch(pi / 2))
    box(0, base + 1.32 + s * 0.91, z + 0.16, 1.62, 0.094, 0.06, iron)
  }
  box(0, base + 2.76, z + 0.12, 2.12, 0.21, 0.29, trim, 1)
}
export function windowBay({ box, pane }, x, y, z, c = wood, w = 1, h = 1.38) {
  const f = z < 0 ? -1 : 1
  box(x, y, z, w + 0.2, h + 0.2, 0.19, c, 1)
  pane(x, y, z + f * 0.1, w, h, 0.045)
  box(x, y, z + f * 0.15, 0.065, h, 0.075, c)
  box(x, y + 0.13, z + f * 0.15, w, 0.07, 0.075, c)
  box(x, y - h / 2 - 0.12, z + f * 0.075, w + 0.41, 0.14, 0.41, c)
}
// Keep the sides and back legible when the visitor turns the model.
function shell(k, w, depth, bottom, h, c, kind, trim, levels) {
  const { box, pane } = k
  box(0, bottom + h / 2, 0, w, h, depth, c, kind)
  const edge = w / 2 + (kind === 1 ? 0.108 : 0)
  for (const s of sides) {
    for (const z of sides) box((s * w) / 2, bottom + h / 2, (z * depth) / 2, 0.2, h, 0.21, trim, kind)
    for (const y of levels) {
      for (const z of [-depth * 0.24, depth * 0.24]) {
        box(s * edge, y, z, 0.16, 1.44, 1.08, trim, 1)
        pane(s * (edge + 0.1), y, z, 0.07, 1.21, 0.84)
        box(s * (edge + 0.14), y, z, 0.06, 1.23, 0.06, trim)
        box(s * (edge + 0.14), y, z, 0.06, 0.085, 0.88, trim)
      }
      windowBay(k, s * w * 0.24, y, -depth / 2 - (kind === 1 ? 0.19 : 0.01), trim)
    }
  }
  box(0, bottom + 0.12, 0, w + 0.28, 0.24, depth + 0.26, trim, kind)
  box(0, bottom + h, 0, w + 0.34, 0.23, depth + 0.32, trim, kind)
}

export function gable(k, w, d, y, rise, c, cover, ice = false, over = 0.52) {
  const { box, beam, turn } = k
  const run = w / 2 + over,
    h = (rise * run) / (w / 2),
    peak = y + rise
  const pitch = Math.atan2(h, run),
    span = Math.hypot(run, h)
  const rows = Math.ceil(rise / 0.24)
  for (let i = 0; i < rows; i++) {
    box(0, y + ((i + 0.5) * rise) / rows, 0, w * (1 - i / rows), rise / rows, d, c, 1)
  }
  for (const s of sides) {
    const q = turn(-s * pitch)
    box((s * run) / 2, peak - h / 2, 0, span + 0.16, 0.28, d + over * 2, cover, 1, q)
    row(15, span / 15, (a, i) => {
      box(
        s * (run / 2 + a * Math.cos(pitch)),
        peak - h / 2 - a * Math.sin(pitch) + 0.17 / Math.cos(pitch),
        0,
        span / 15 - 0.004,
        0.112,
        d + over * 2 + 0.05,
        ice ? snow : i % 3 === 0 ? cover : cover + 0x080606,
        ice ? 0 : 1,
        q,
      )
    })
    for (const f of sides) {
      const z = f * (d / 2 + over + 0.05)
      beam([0, peak + 0.04, z], [s * run, y + rise - h, z], 0.26, 0.19, dark)
      if (ice)
        for (let i = 1; i <= 7; i++) {
          const drop = 0.14 + ((i * 17) % 7) * 0.069
          box((s * run * i) / 7, peak - (h * i) / 7 - drop / 2, z + 0.02, 0.07, drop, 0.08, 0xb7dcf3)
        }
    }
  }
  box(0, peak + 0.18, 0, 0.32, 0.28, d + over * 2 + 0.27, ice ? snow : dark)
}

function banner(k, x, y, z, c) {
  k.box(x, y, z, 1.06, 0.08, 0.08, gold)
  k.move(
    x,
    y,
    z,
    ({ box, turn }) => {
      box(0, -0.96, 0, 0.86, 1.9, 0.05, c)
      for (const s of sides) box(s * 0.37, -0.95, 0.01, 0.036, 1.85, 0.06, gold)
      box(0, -0.78, 0, 0.43, 0.43, 0.094, gold, 0, turn(pi / 4))
      box(0, -0.78, 0, 0.23, 0.23, 0.105, c, 0, turn(pi / 4))
      box(0, -1.84, 0, 0.6, 0.6, 0.046, c, 0, turn(pi / 4))
    },
    (m, t) => {
      m.rotation.x = -0.14 - 0.09 * Math.sin(t * 1.8 + x)
      m.rotation.z = 0.044 * Math.sin(t * 2.2 + x)
    },
  )
}
function goldhain(k) {
  const { box, drum, leaf, turn } = k
  for (let i = 0; i < 3; i++)
    box(0, 0.08 + i * 0.16, 0.54, 10.6 - i * 0.43, 0.16, (k.world ? 7.53 : 7.88) - i * 0.44, 0xe6d4ba, 2)
  shell(k, 9.3, 4.2, 0.48, 3.8, 0xc3a17a, 2, cream, [2.24])
  door(k, 2.1, 0.48, blue, cream)
  shell(k, 9.42, 6.35, 4.28, 3.44, 0xe4c398, 2, cream, [5.96])
  box(0, 4.32, 3.42, 9.76, 0.24, 0.62, cream)
  row(4, 3, (x) => {
    drum(x, 1.82, 3.45, 0.195, 2.64, cream)
    for (const y of [0.64, 2.95]) {
      box(x, y, 3.45, 0.67, 0.29, 0.68, cream)
      drum(x, y + (y < 1 ? 0.22 : -0.2), 3.45, 0.28, 0.16, gold)
    }
  })
  function beamCorner(x, s) {
    for (let i = 0; i < 8; i++) {
      const a = 1.41 - i * 0.16
      const bottom = 2.94 + Math.sqrt(1.47 ** 2 - (a - 0.06) ** 2)
      if (bottom < 4.27) box(x + s * a, (bottom + 4.27) / 2, 3.39, 0.166, 4.27 - bottom, 0.26, 0xd7b68d, 2)
    }
  }
  row(3, 3, (x) => {
    for (const s of sides) beamCorner(x, s)
    arch(k, x, 2.94, 3.45, 1.4, cream, 0.32)
    windowBay(k, x, 6.01, 3.18, cream, 1.52, 1.95)
    for (const s of sides) {
      box(x + s * 0.43, 6.02, 3.36, 0.055, 1.94, 0.054, gold)
      box(x + s * 0.43, 6.42, 3.39, 0.225, 0.225, 0.072, blue, 0, turn(pi / 4))
    }
    arch(k, x, 6.73, 3.34, 0.88, cream)
    box(x, 4.94, 3.65, 2.28, 0.19, 1.21, cream)
    row(11, 0.21, (a) => {
      box(x + a, 5.38, 4.16, 0.045, 0.8, 0.05, iron)
      drum(x + a, 5.8, 4.16, 0.063, 0.1, gold)
    })
    for (const s of sides) box(x + s * 1.05, 5.75, 3.69, 0.06, 0.07, 0.97, iron)
    box(x, 5.75, 4.16, 2.27, 0.07, 0.09, iron)
  })
  for (const s of sides) {
    banner(k, s * 1.5, 7.47, 3.59, 0x762447)
    if (k.world) continue // the arcade is open on both sides
    box(s * 3, 0.83, 4.02, 2.3, 0.52, 0.62, cream, 2)
    row(12, 0.18, (x, i) => {
      leaf(s * 3 + x, 1.18, 4.12, 0.24, green)
      leaf(s * 3 + x, 1.32, 4.24, 0.104, i % 3 ? 0xbc3247 : 0xf78387)
    })
  }
  for (let i = 0; i < 9; i++)
    box(0, 7.91 + i * 0.195, 0, 10.1 - i * 0.55, 0.21, 7.08 - i * 0.61, i === 0 ? gold : 0x40526a, 1)
  drum(0, 9.66, 0, 0.74, 0.98, cream)
  for (let i = 0; i < 6; i++) drum(0, 10.11 + i * 0.116, 0, 0.94 - i * i * 0.032, 0.13, 0x3e847e)
  drum(0, 11, 0, 0.055, 0.75, gold)
  leaf(0, 11.38, 0, 0.176, gold)
  box(0, 8.05, 3.65, 1.12, 1.12, 0.19, blue, 0, turn(pi / 4))
  row(3, 0.23, (x, i) => box(x, 8.08, 3.78, 0.185, i === 1 ? 0.59 : 0.39, 0.1, gold, 0, turn(-x)))
}
function dornhafen(k) {
  const { box, beam, drum, pitch } = k
  const brick = 0xa44932,
    copper = 0x488878
  shell(k, 6.6, 6.2, 0, 7.44, brick, 2, 0x793725, [1.72, 4.32, 6.45])
  door(k, 3.11, 0, oak, cream)
  gable(k, 6.6, 6.2, 7.44, 3.05, brick, 0x553735, false, 0.16)
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const width = 6.9 - i * 1.35,
        y = 7.68 + i * 0.75
      box(0, y, s * 3.4, width, 0.82, 0.52, brick, 2)
      box(0, y + 0.43, s * 3.4, width + 0.16, 0.135, 0.65, copper)
    }
    for (const y of [1.73, 4.28, 6.52, 8.52]) {
      if (y < 8) windowBay(k, 2.29 * s, y, 3.12, cream, 0.72, 1.26)
      if (y > 3) {
        box(s * 0.46, y, 3.16, 0.89, 1.68, 0.22, wood, 1)
        beam([s * 0.84, y - 0.66, 3.31], [s * 0.08, y + 0.66, 3.31], 0.13, 0.09, oak)
        if (s === 1) box(0, y - 0.9, 3.27, 2.24, 0.15, 0.57, dark)
      }
    }
  }
  for (const y of [3.04, 5.42, 7.57]) box(0, y, 0, 6.98, 0.14, 6.47, cream, 2)
  box(0, 10.06, 4.17, 0.23, 0.26, 3.12, dark, 1)
  beam([0, 9.43, 3.59], [0, 10, 5.12], 0.19, 0.17, wood)
  drum(0, 9.97, 5.49, 0.27, 0.25, iron, 0, pitch(pi / 2))
  k.move(
    0,
    9.96,
    5.5,
    ({ box }) => {
      box(0, -2.14, 0, 0.048, 4.28, 0.048, oak)
      box(0, -4.76, 0, 1.25, 1.02, 1.12, oak, 1)
      for (const s of sides) {
        box(s * 0.38, -4.76, 0, 0.08, 1.1, 1.2, dark)
        box(0, -4.76 + s * 0.38, 0, 1.33, 0.1, 1.16, wood)
      }
    },
    (m, t) => {
      m.rotation.z = 0.078 * Math.sin(t * 1.36)
      m.rotation.y = 0.18 * Math.sin(t * 0.92)
    },
  )
  row(3, 0.8, (x, i) => {
    const z = i === 1 ? 4.6 : 3.88
    drum(x + 2, 0.54, z, 0.399, 1.08, oak, 1)
    for (const y of [0.18, 0.87]) drum(x + 2, y, z, 0.42, 0.09, iron)
  })
}

function lichtfurt(k) {
  const { box, beam, drum, turn, leaf } = k
  shell(k, 7.2, 5.4, 0, 3.15, 0xe5ca9e, 0, wood, [1.64])
  shell(k, 7.8, 6, 3.15, 3.02, cream, 0, wood, [4.62])
  gable(k, 7.8, 6, 6.17, 3.07, cream, 0xa53322)
  door(k, 2.72, 0, oak)
  box(2.6, 7.28, -1.7, 0.74, 3.16, 0.7, 0xae7350, 2)
  box(2.6, 8.92, -1.7, 0.94, 0.24, 0.89, dark)
  for (const s of sides) {
    for (const f of sides) {
      beam([0, 9.27, 3.11 * f], [s * 3.89, 6.2, 3.11 * f], 0.23, 0.22, wood)
      for (let i = 1; i <= 3; i++) {
        const h = 3.08 - 0.77 * i
        box(i * s, 6.18 + h / 2, 3.08 * f, 0.16, h, 0.16, wood, 1)
      }
      beam([s * 2.7, 3.3, f * 3.07], [s * 3.8, 5.88, f * 3.07], 0.19, 0.16, wood)
      beam([s * 2.7, 5.88, f * 3.07], [s * 3.8, 3.3, f * 3.07], 0.19, 0.16, wood)
      box(s * 2.7, 4.6, 3.07 * f, 0.19, 2.93, 0.19, wood)
    }
    windowBay(k, s * 2.24, 1.73, 2.72, wood)
    windowBay(k, s * 1.73, 4.81, 3.04, wood, 1.16)
    box(1.73 * s, 3.93, 3.33, 1.66, 0.25, 0.42, oak, 1)
    row(10, 0.15, (x, i) => {
      leaf(1.73 * s + x, 4.12, 3.38, 0.165, green)
      leaf(1.73 * s + x, 4.18, 3.51, 0.094, i % 2 ? 0xe72d4b : 0xf9bc4f)
    })
  }
  box(0, 4.57, 3.26, 1.68, 2.7, 0.98, 0xe4b77a)
  box(0, 5.96, 3.31, 1.96, 0.21, 1.18, 0x95362a)
  windowBay(k, 0, 4.69, 3.77, wood)
  windowBay(k, 0, 7.3, 3.07, wood, 0.89, 1.1)
  if (k.world) for (const x of [3.77, 5.27]) box(x, 0.066, 0, 0.139, 0.21, 5.89, stone, 2)
  box(4.53, 0.047, 0, 1.82, 0.094, 5.88, 0x4c8794)
  drum(4.02, 1.87, 0, 0.19, 2.51, dark, 1, turn(pi / 2))
  k.move(
    4.55,
    1.87,
    0,
    ({ beam, box, pitch }) => {
      row(18, pi / 9, (a) => {
        const y = Math.cos(a),
          z = Math.sin(a)
        box(0, 1.61 * y, 1.61 * z, 1.26, 0.31, 0.4, oak, 1, pitch(a))
        for (const s of sides) {
          const x = s * 0.48
          beam([x, 1.52 * y, 1.52 * z], [x, 1.52 * Math.cos(a + pi / 9), 1.52 * Math.sin(a + pi / 9)], 0.18, 0.19, dark)
          if (Math.round((a * 9) / pi + 0.5) % 3 === 0) beam([x, 0, 0], [x, 1.52 * y, 1.52 * z], 0.14, 0.14, wood)
        }
      })
    },
    (m, t) => {
      m.rotation.x = -t * 0.39
    },
  )
}
function falkenfels(k) {
  const { box, drum, pitch, beam } = k
  shell(k, 7.4, 5.2, 0, 6.38, 0x88858a, 2, 0xb4ac9e, [1.84, 4.4])
  gable(k, 7.4, 5.2, 6.38, 2.72, stone, 0x344256)
  door(k, 2.61, 0, wood, iron)
  arch(k, 0, 2.52, 2.93, 1.28, stone, 0.42)
  row(4, 1.29, (x) => box(x, 6.26, 2.7, 0.54, 0.39, 0.45, stone, 2))
  for (const s of sides) {
    box(s * 3, 2.1, 2.86, 0.68, 4.2, 0.88, stone, 2)
    banner(k, s * 1.9, 5.99, 3.01, s > 0 ? 0x372b3b : red)
    for (let i = 0; i < 3; i++)
      beam([s * 0.26, 5.02 - i * 0.18, 2.84], [s * (1.16 - i * 0.25), 5.58 - i * 0.32, 2.84], 0.17, 0.18, gold)
  }
  drum(0, 4.91, 2.79, 0.44, 0.21, red, 0, pitch(pi / 2))
  drum(0, 4.91, 2.91, 0.2, 0.08, gold, 0, pitch(pi / 2))
  const x = 4.04
  drum(x, 4.34, 0.4, 1.72, 8.68, 0x74757b, 2)
  for (const y of [0.32, 4.18, 8.52, 8.85]) drum(x, y, 0.4, 1.96, 0.38, stone, 2)
  row(12, pi / 6, (a, i) => {
    const dx = Math.cos(a),
      dz = Math.sin(a)
    box(x + 1.68 * dx, 9.34, 0.4 + 1.68 * dz, 0.56, 0.77, 0.56, stone, 2)
    if (i % 2) for (const y of [2.26, 6.29]) box(x + 1.69 * dx, y, 0.4 + 1.69 * dz, 0.23, 1.37, 0.23, iron)
  })
  k.move(
    0,
    10.15,
    0,
    ({ beam, leaf }) => {
      leaf(3, 0, 0, 0.14, dark)
      for (const s of sides) {
        beam([3, 0, 0], [3 + s * 0.45, 0.21, 0], 0.15, 0.31, wood)
        beam([3 + s * 0.45, 0.21, 0], [3 + s * 0.92, 0.12, 0.14], 0.09, 0.24, dark)
      }
    },
    (m, t) => {
      m.rotation.y = t * 0.51
      m.position.y = 10.14 + 0.24 * Math.cos(t * 1.38)
    },
  )
}
function frostwacht(k) {
  const { box, beam, drum, pitch } = k
  shell(k, 8, 5.6, 0, 3.8, 0x645e61, 2, 0x8e8782, [2.07])
  shell(k, 7.66, 5.5, 3.8, 1.93, wood, 1, dark, [4.79])
  gable(k, 7.66, 5.5, 5.73, 4.14, 0x594238, iron, true)
  box(-2.41, 6, 0.34, 1.3, 9, 1.25, stone, 2)
  for (const y of [8.52, 9.97, 10.48]) box(-2.41, y, 0.34, 1.55, 0.25, 1.55, iron)
  for (const s of sides) {
    box(s * 3.48, 2.88, 2.98, 0.44, 5.76, 0.46, dark, 1)
    for (const y of [0.68, 2.87, 4.25, 5.58]) box(s * 3.48, y, 2.98, 0.52, 0.25, 0.51, iron)
    beam([0, 5.86, 2.92], [s * 1.83, 7.92, 2.92], 0.23, 0.21, dark)
    windowBay(k, s * 2.35, 4.86, 2.84, iron, 0.8, 1.01)
    windowBay(k, s * 2.63, 1.89, 2.89, iron, 0.62, 1.28)
  }
  door(k, 2.83, 0, wood, iron)
  windowBay(k, 0, 7.7, 2.93, iron, 1, 1.26)
  // The hearth sits to the right of the entrance.
  box(2.62, 0.49, 3.8, 2.56, 0.98, 1.65, 0x56545a, 2)
  box(2.62, 1.01, 3.8, 2.69, 0.2, 1.79, iron)
  box(2.62, 1.16, 3.8, 2.23, 0.17, 1.41, 0xff5418, 3)
  for (let i = 0; i < 3; i++)
    k.move(
      2.62,
      1.15,
      3.8,
      ({ leaf, box }) => {
        row(5, 0.39, (x, j) => {
          leaf(x, 0.15 + (j % 2) * 0.22, (i - 1) * 0.34, 0.234, j % 2 ? 0xffb835 : 0xff6214)
          box(x, 0.83 + j * 0.17, (i - 1) * 0.34, 0.045, 0.089, 0.057, 0xff8723, 3)
        })
      },
      (m, t) => {
        m.scale.y = 0.94 + 0.35 * Math.sin(5 * t + i * 2)
      },
    )
  for (const s of sides) drum(-2.45 + s * 0.56, 0.36, 4.39, 0.36, 0.15, iron, 0, pitch(pi / 2))
  box(-2.45, 0.78, 3.91, 1.9, 0.8, 1.04, oak, 1)
  for (const y of [0.48, 1.08]) box(-2.45, y, 3.91, 1.98, 0.12, 1.1, iron)
  row(5, 0.32, (x, i) => k.leaf(-2.45 + x, 1.17, 3.91, 0.29, i % 2 ? iron : stone))
}
function logs(k, x, z) {
  for (let i = 0; i < 3; i++)
    row(4 - i, 0.42, (a) => {
      k.drum(x + a, 0.23 + i * 0.37, z, 0.222, 1.46, wood, 1, k.pitch(pi / 2))
      k.drum(x + a, 0.23 + i * 0.37, z + 0.743, 0.187, 0.035, 0xd49757, 0, k.pitch(pi / 2))
    })
}
function weidenbrueck(k) {
  const { box, drum, beam, pitch } = k
  shell(k, 8, 5, 0, 3.66, wood, 1, dark, [1.86])
  gable(k, 8, 5, 3.66, 2.8, oak, 0x53603b, false, 0.83)
  for (let i = 0; i < 12; i++) {
    for (const s of sides) {
      drum(4 * s, 0.19 + i * 0.29, 0, 0.172, 5.71, i % 2 ? oak : wood, 1, pitch(pi / 2))
      drum(0, 0.27 + i * 0.29, 2.53 * s, 0.167, 8.65, i % 2 ? wood : 0x78442a, 1, k.turn(pi / 2))
    }
  }
  door(k, 2.73, 0, oak)
  for (const s of sides) {
    windowBay(k, s * 2.35, 1.87, 2.73, dark)
    box(3.64 * s, 1.46, 4.35, 0.24, 2.92, 0.24, wood, 1)
    beam([s * 3.64, 2, 4.35], [s * 2.72, 2.96, 4.35], 0.19, 0.19, oak)
  }
  windowBay(k, 0, 4.75, 2.57, dark, 1.12, 1.04)
  box(0, 3.26, 3.7, 8.9, 0.19, 2.64, 0x637041, 1, pitch(0.24))
  box(0, 2.98, 4.75, 8.9, 0.24, 0.21, wood, 1)
  logs(k, -2.36, 3.77)
  for (const s of sides)
    for (const d of sides)
      beam([2.35 + s * 0.89, 0, 4.26 + d * 0.41], [2.35 + s * 0.89, 1.26, 4.26 - d * 0.24], 0.13, 0.14, wood)
  drum(2.35, 1.07, 4.26, 0.235, 2.56, oak, 1, k.turn(pi / 2))
  row(3, 0.106, (x) => box(1.86 + x, 1.21, 4.46, 0.048, 0.15, 0.058, dark))
  k.move(
    2.64,
    1.29,
    4.26,
    ({ box }) => {
      box(0, 0.13, 0, 0.08, 0.28, 1.7, 0xa5adbc)
      for (const s of sides) box(0, 0.25, s * 0.84, 0.14, 0.62, 0.13, dark)
      box(0, 0.54, 0, 0.11, 0.13, 1.79, oak)
      row(14, 0.108, (z) => box(0, -0.025, z, 0.065, 0.09, 0.062, iron))
    },
    (m, t) => {
      m.position.z = 4.26 + 0.37 * Math.sin(t * 3)
    },
  )
}
function hochquell(k) {
  const { box, beam, turn } = k
  shell(k, 8, 5.8, 0, 3.22, 0xfff6df, 0, 0xb7af9f, [1.66])
  shell(k, 8.18, 5.96, 3.22, 2.83, 0x8f4e2f, 1, wood, [4.64])
  gable(k, 8.18, 5.96, 6.05, 2.28, oak, dark, true, 1.12)
  door(k, 2.94, 0, wood, 0x8a492b)
  windowBay(k, 0, 7.04, 3.04, wood, 0.73, 0.92)
  for (const s of sides) {
    windowBay(k, s * 2.58, 1.73, 2.93, 0x286269)
    box(s * 2.58, 2.72, 2.97, 0.31, 0.31, 0.12, red, 0, turn(pi / 4))
    beam([s * 3.5, 2.45, 3.03], [s * 3.5, 3.23, 4.03], 0.23, 0.19, wood)
    box(s * 3.49, 4.61, 4.05, 0.22, 2.91, 0.21, oak, 1)
  }
  row(3, 2.18, (x) => windowBay(k, x, 4.78, 3.04, cream))
  for (const s of sides) {
    box(s * 4.06, 3.89, 3.62, 0.12, 1.15, 1.2, wood, 1)
    box(s * 4.06, 4.49, 3.62, 0.16, 0.12, 1.24, snow)
  }
  box(0, 3.29, 3.58, 8.76, 0.21, 1.38, wood, 1)
  row(30, 0.28, (x, i) => {
    box(x, 3.93, 4.18, 0.124, 1.07, 0.13, wood, 1)
    box(x, 3.86, 4.18, 0.193, 0.193, 0.147, i % 2 ? oak : 0xc88149, 1, turn(pi / 4))
  })
  for (const y of [3.51, 4.44]) box(0, y, 4.18, 8.74, 0.116, 0.19, oak)
  box(0, 4.53, 4.18, 8.75, 0.09, 0.2, snow)
  logs(k, -2.53, 3.86)
  box(2.29, 0.35, 4, 2.55, 0.7, 1.08, 0x7d5035, 1)
  box(2.29, 0.71, 4, 2.31, 0.04, 0.86, 0x57adbd)
  box(3.47, 1.12, 4, 0.27, 2.24, 0.27, wood, 1)
  box(3.16, 1.91, 4, 0.83, 0.15, 0.16, oak)
  box(2.81, 1.3, 4, 0.085, 1.16, 0.093, 0x8bcbd9)
  k.move(
    2.81,
    1.78,
    4,
    ({ leaf }) => row(4, 0.25, (y) => leaf(0, y - 0.4, 0, 0.066, snow)),
    (m, t) => {
      m.position.y = 1.79 - ((t * 1.54) % 0.25)
    },
  )
}
function eisbucht(k) {
  const { box, beam, drum, turn } = k
  if (!k.world) box(0, 0.05, 0.16, 10.48, 0.1, 8.64, 0x366980)
  row(6, 1.82, (x) => {
    for (const z of [-3.34, 0, 3.98]) if (!k.world || z < 3 || Math.abs(x) > 1) drum(x, 0.84, z, 0.18, 1.6, wood, 1)
  })
  row(24, 0.342, (z) => {
    if (k.world && z > 2.45) {
      for (const s of sides) box(3.045 * s, 1.32, z, 3.76, 0.19, 0.32, oak, 1)
    } else box(0, 1.32, z, 9.85, 0.19, 0.32, oak, 1)
  })
  shell(k, 6.52, 4.52, 1.42, 3.33, 0xab3829, 1, snow, [3.19])
  gable(k, 6.52, 4.52, 4.75, 2.51, red, iron, true)
  door(k, 2.3, 1.42, blue, snow)
  windowBay(k, 0, 5.62, 2.31, snow, 0.73, 0.96)
  for (const s of sides) {
    windowBay(k, s * 2.15, 3.15, 2.31, snow)
    for (const z of [-3, 3]) beam([s * 2.81, 0.16, z], [s * 4.52, 1.25, z], 0.13, 0.14, dark)
    box(s * 3.89, 2.83, -2.5, 1.44, 0.14, 0.13, wood)
    for (const x of [3.27, 4.52]) box(s * x, 2.12, -2.5, 0.1, 1.43, 0.1, wood)
  }
  for (const x of [1.32, 4.25]) box(x, 2.39, 3.5, 0.12, 1.97, 0.13, wood)
  box(2.78, 3.37, 3.5, 3.34, 0.12, 0.15, oak)
  row(8, 0.33, (x, i) => {
    const y = 2.74 + (i % 3) * 0.08
    box(x + 2.78, 3.19, 3.5, 0.022, 0.38, 0.026, cream)
    box(x + 2.78, y, 3.5, 0.24, 0.43, 0.09, i % 2 ? 0xa9aea4 : cream, 0, turn(0.19))
    box(x + 2.84, y - 0.28, 3.5, 0.16, 0.16, 0.08, stone, 0, turn(pi / 4))
  })
  if (!k.world)
    row(7, 0.45, (x, i) => box(-3.77 + x, 0.2, -3.56 + (i % 2) * 0.29, 0.63, 0.18, 0.64, snow, 0, turn(0.026)))
  drum(-4.08, 2.9, 3.34, 0.19, 2.96, wood, 1)
  for (const y of [4.1, 4.89]) drum(-4.08, y, 3.34, 0.47, 0.14, iron)
  k.move(
    -4.08,
    4.52,
    3.34,
    ({ box }) => {
      box(0, 0, 0, 0.59, 0.65, 0.59, 0xffcf6a, 3)
      box(0, 0, -0.21, 0.69, 0.65, 0.33, iron)
    },
    (m, t) => {
      m.rotation.y = t * 1.14
    },
  )
}

function suedkap(k) {
  const { box, drum, turn, leaf } = k
  const turquoise = 0x187d83,
    sand = 0xe6b885,
    tile = 0x24528a
  shell(k, 8.54, 5.6, 0, 3.42, 0xffedc9, 0, sand, [1.72])
  shell(k, 6.72, 5.28, 3.42, 3.4, cream, 0, sand, [5.14])
  door(k, 2.82, 0, turquoise, sand)
  for (const y of [3.3, 6.68]) {
    const w = y < 4 ? 9 : 7.18
    box(0, y, 0, w, 0.34, y < 4 ? 6.08 : 5.82, tile)
    row(23, w / 23, (x, i) => box(x, y, y < 4 ? 3.06 : 2.93, 0.19, 0.19, 0.07, i % 2 ? cream : gold, 0, turn(pi / 4)))
  }
  for (const s of sides) {
    windowBay(k, s * 2.68, 1.61, 2.84, turquoise)
    for (let i = 0; i < 3; i++) {
      const x = s * (2.08 + i * 0.59)
      drum(x, 0.42, 3.54, 0.25, 0.67, 0xad5739)
      drum(x, 0.83, 3.54, 0.16, 0.21, oak)
      drum(x, 0.95, 3.54, 0.2, 0.08, 0xb95a36)
      leaf(x, 1, 3.54, 0.155, [gold, red, green][i])
    }
    for (let i = 0; i < 7; i++) box(s * 3.23, 7.19, i * 0.79 - 2.37, 0.22, 0.71, 0.45, sand)
  }
  row(3, 2.05, (x) => {
    windowBay(k, x, 4.98, 2.69, turquoise, 1.25, 1.96)
    arch(k, x, 5.36, 2.97, 0.87, 0xb1583b, 0.212)
    for (const s of sides) drum(x + s * 0.87, 4.48, 2.97, 0.111, 1.76, sand)
  })
  row(13, 0.5, (x, i) => box(x, 7.18, 2.58, 0.44, i % 2 ? 0.38 : 0.81, 0.28, cream))
  for (let i = 0; i < 14; i++) drum(0, 6.96 + i * 0.118, -0.4, 1.91 * Math.sqrt(1 - (i / 14) ** 2), 0.15, turquoise)
  drum(0, 8.73, -0.4, 0.046, 1.15, gold)
  leaf(0, 9.15, -0.4, 0.19, gold)
  for (const s of sides) {
    const x = s * 2.69
    k.move(
      x,
      3.06,
      2.83,
      ({ box }) => {
        row(7, 0.404, (offset, i) => {
          const c = i % 2 ? cream : 0xc7472a
          box(offset, 0, 0.86, 0.407, 0.085, 1.73, c)
          box(offset, -0.149, 1.7, 0.404, 0.37, 0.09, c)
        })
      },
      (m, t) => {
        m.rotation.x = 0.248 + 0.049 * Math.sin(t * 2.7 + x)
      },
    )
  }
}
function nordlicht(k) {
  const { box, beam, leaf, drum, pitch } = k
  shell(k, 8, 7.28, 0, 3.37, 0x764328, 1, dark, [1.65])
  gable(k, 8, 7.28, 3.37, 3.88, wood, 0x46472a, true, 0.72)
  door(k, 3.68, 0, oak, iron)
  for (const s of sides) {
    for (const f of sides) {
      const z = 4.53 * f
      beam([s * 4.62, 2.78, z], [-s * 1.23, 8.44, z], 0.38, 0.36, wood)
      beam([-s * 1.16, 8.3, z], [-s * 1.25, 8.98, z], 0.34, 0.34, oak)
      box(-s * 1.52, 8.94, z, 0.94, 0.33, 0.41, wood)
      leaf(-s * 1.29, 8.96, z + f * 0.21, 0.088, gold)
      beam([-s * 1.21, 9.02, z], [-s * 0.95, 9.42, z], 0.15, 0.22, oak)
      box(-s * 1.54, 8.66, z, 0.66, 0.097, 0.28, oak)
      for (let i = 0; i < 4; i++)
        box(-s * (1.04 - i * 0.18), 8.24 - i * 0.17, z + f * 0.19, 0.12, 0.12, 0.04, gold, 0, k.turn(pi / 4))
      box(-s * 1.86, 8.75, z, 0.12, 0.22, 0.27, cream)
    }
    beam([s * 1.32, 4.45, 3.69], [s * 1.32, 5.34, 4.41], 0.23, 0.22, dark)
    box(s * 1.32, 2.62, 4.41, 0.27, 5.24, 0.27, wood, 1)
    for (let i = 0; i < 5; i++) {
      const y = 0.67 + i * 0.83
      beam([s * 1.24, y, 4.57], [s * 1.41, y + 0.25, 4.57], 0.06, 0.04, gold)
      beam([s * 1.24, y + 0.28, 4.57], [s * 1.41, y + 0.15, 4.57], 0.06, 0.04, gold)
    }
    row(3, 0.96, (a, i) => {
      const x = s * (2.79 + a)
      drum(x, 2.51, 3.86, 0.47, 0.14, iron, 0, pitch(pi / 2))
      drum(x, 2.51, 3.95, 0.408, 0.08, i === 1 ? red : blue, 0, pitch(pi / 2))
      box(x, 2.51, 4, 0.083, 0.82, 0.055, cream)
      leaf(x, 2.51, 4.07, 0.15, gold)
    })
    drum(s * 2.41, 0.68, 4.66, 0.116, 1.36, iron)
    drum(s * 2.41, 1.36, 4.66, 0.386, 0.26, iron)
    k.move(
      s * 2.41,
      1.5,
      4.66,
      ({ box, turn }) => {
        row(3, 0.18, (x, i) =>
          box(x, 0.2, 0, 0.19, i === 1 ? 0.79 : 0.49, 0.2, i === 1 ? 0xffbe44 : 0xff6919, 3, turn(x * 2)),
        )
      },
      (m, t) => {
        m.scale.y = 0.94 + 0.2 * Math.sin(t * 6 + s) + 0.14 * Math.sin(t * 11)
      },
    )
  }
  row(5, 0.37, (x) => k.pane(x, 4.56, 3.77, 0.25, 1.47 - Math.abs(x), 0.15))
}

const styles = {
  goldhain,
  dornhafen,
  lichtfurt,
  falkenfels,
  frostwacht,
  weidenbrueck,
  hochquell,
  eisbucht,
  suedkap,
  nordlicht,
}
export function architecture(id, world = false) {
  if (!Object.hasOwn(styles, id)) throw new Error('Unknown settlement')
  return study(styles[id], world)
}
