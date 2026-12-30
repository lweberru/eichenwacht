import { accent, relatives } from './rareBeasts.js'
import * as T from './vendor/three.module.min.js'

const { sin, cos, PI } = Math
const sides = [-1, 1]
const horn = 0xd4c59f,
  ash = 0x291f1b,
  pupil = 0x170f0b

// Both halves of the stride have their own hinge. Forepaws fold back as
// the hind feet come forward. The hock is offset from the line of the knee.
export function quadruped(type, root, { form, sweep, oval, part, cyl, lump }) {
  const original = type
  type = relatives[type] || type
  const fox = type === 'fox',
    wolf = type === 'wolf',
    canine = fox || wolf
  const deer = type === 'stag',
    boar = type === 'boar',
    bear = type === 'bear',
    hare = type === 'hare'
  const hide = {
    fox: 0xa74c22,
    wolf: 0x5b5751,
    stag: 0x885738,
    bear: 0x422f23,
    boar: 0x4a392e,
    hare: 0x907860,
  }[type]
  const bib = canine ? (fox ? 0xe3c6a5 : 0xb8ae9a) : deer || hare ? 0xc1ac88 : hide
  const name = 'wild-' + type
  const piece = (parent, x, y, z, id, draw) => part(parent, x, y, z, name + id, draw)
  const h = deer ? 1.197 : hare ? 0.512 : bear ? 0.93 : boar ? 0.71 : 0.839
  const torso = piece(root, 0, h, 0, 'body', () => {
    form(
      'ribcage',
      hide,
      [
        [-0.832, 0.03, 0.063, -0.051],
        [-0.741, 0.223, 0.227, -0.04],
        [-0.497, 0.291, 0.316, -0.029],
        [-0.288, 0.246, 0.246, -0.076],
        [-0.071, 0.248, 0.251, -0.069],
        [0.154, 0.284, 0.319, -0.02],
        [0.412, 0.296, 0.36],
        [0.581, 0.257, 0.293, -0.048],
        [0.677, 0.147, 0.207, -0.047],
        [0.708, 0.05, 0.082],
      ],
      0.025,
      24,
      PI / 2,
    )
    if (bear || boar) oval(hide, 0, 0.068, 0.084, 0.359, 0.414, 0.657, -0.22)
    const raised = deer ? 0.69 : boar ? 0.089 : 0.33
    sweep(
      name + 'neck',
      hide,
      [
        [0, 0.013, 0.341],
        [0, 0.171, 0.524],
        [0, raised, 0.624],
        [0, raised + 0.071, 0.795],
      ],
      0.265,
      0.145,
    )
    oval(bib, 0, 0.034, 0.499, 0.201, 0.266, 0.165, 0.47)
    if (!deer && !hare)
      for (let j = 0; j < 20; j++) {
        const a = j * 2.4
        sweep(
          'ruff',
          hide,
          [
            [0, 0, 0],
            [0.008, -0.089, -0.052],
            [0.012, -0.194, -0.113],
          ],
          0.047,
          0.002,
          0.224 * sin(a),
          0.22 + 0.151 * cos(a),
          0.442 - 0.203 * cos(a),
          0.21,
          0.36 * sin(a),
        )
      }
    if (boar || wolf)
      for (let i = 0; i < 13; i++)
        sweep(
          'scruff',
          boar ? ash : hide,
          [
            [0, 0, 0],
            [0, 0.067, -0.084],
            [0, 0.068, -0.184],
          ],
          0.045,
          0.001,
          0.057 * sin(i * 2),
          0.269 + 0.05 * cos(i * 0.45),
          0.512 - i * 0.069,
        )
  })
  torso.scale.x = deer ? 0.84 : bear ? 1.46 : boar ? 1.28 : 1
  const head = piece(torso, 0, deer ? 0.716 : boar ? 0.098 : 0.405, 0.744, 'skull', () => {
    form(
      'muzzle' + type,
      hide,
      [
        [-0.271, 0.056, 0.055, -0.01],
        [-0.172, 0.163, 0.189, -0.011],
        [-0.029, 0.219, 0.226, 0],
        [0.069, 0.212, 0.211, 0.018],
        [0.17, 0.155, 0.166, 0.05],
        [0.241, 0.132, 0.111, 0.085],
        [0.392, 0.103, 0.086, 0.099],
        [0.444, 0.047, 0.061, 0.089],
      ],
      0.023,
      22,
      PI / 2,
    )
    oval(bib, 0, -0.165, 0.214, 0.118, 0.074, 0.212, 0.074)
    oval(ash, 0, -0.094, 0.434, 0.083, 0.061, 0.055)
    for (const s of sides) {
      const x = s * 0.127
      oval(pupil, x, 0.025, 0.173, 0.041, 0.023, 0.023, 0.083, s * 0.57, s * 0.27)
      oval(0xd38f3d, x, 0.025, 0.19, 0.018, 0.014, 0.01)
      oval(pupil, x, 0.025, 0.195, 0.007, 0.012, 0.009)
      oval(hide, x, 0.063, 0.151, 0.093, 0.027, 0.063, 0.23, s * 0.46, s * 0.43)
      const reach = hare ? 0.596 : bear ? 0.24 : 0.334
      if (bear) oval(hide, s * 0.147, 0.161, -0.121, 0.097, 0.083, 0.054)
      else {
        const tip = s * (deer ? 0.396 : 0.236)
        sweep(
          name + 'ear' + s,
          hide,
          [
            [s * 0.127, 0.081, -0.065],
            [s * 0.165, 0.201, -0.11],
            [tip, reach, -0.148],
          ],
          0.089,
          0.006,
        )
        sweep(
          name + 'inner' + s,
          ash,
          [
            [s * 0.153, 0.176, -0.04],
            [s * 0.177, 0.222, -0.068],
            [tip * 0.946, reach * 0.925, -0.12],
          ],
          0.037,
          0.001,
        )
      }
      if (boar)
        sweep(
          'tusk' + s,
          horn,
          [
            [0.096 * s, -0.171, 0.33],
            [0.168 * s, -0.123, 0.387],
            [0.201 * s, -0.011, 0.396],
          ],
          0.035,
          0.001,
        )
      if (deer) {
        sweep(
          'antler' + s,
          0xb0916b,
          [
            [0.095 * s, 0.156, 0],
            [0.202 * s, 0.342, -0.089],
            [0.351 * s, 0.504, -0.184],
            [0.512 * s, 0.826, -0.083],
          ],
          0.044,
          0.008,
        )
        for (let i = 0; i < 3; i++)
          sweep(
            'tine' + s + i,
            horn,
            [
              [0.001, 0, 0],
              [-0.023 * s, 0.133, 0.05],
              [s * (i * 0.024 - 0.054), 0.265, 0.147],
            ],
            0.025,
            0.001,
            s * (0.192 + i * 0.107),
            0.32 + i * 0.159,
            -0.094 - 0.031 * i,
          )
      }
    }
  })
  head.scale.setScalar(hare ? 1.32 : bear ? 1.23 : boar ? 1.11 : 1)
  const tail = piece(torso, 0, 0.12, -0.644, 'tail', () => {
    if (canine) {
      sweep(
        'brush',
        hide,
        [
          [0, 0, 0],
          [0, -0.136, -0.184],
          [0.026, -0.355, -0.469],
          [0.049, -0.369, -0.754],
        ],
        fox ? 0.166 : 0.127,
        0.055,
      )
      sweep(
        'tailtip',
        fox ? bib : ash,
        [
          [0.038, -0.364, -0.62],
          [0.06, -0.358, -0.773],
          [0.069, -0.261, -0.961],
        ],
        0.098,
        0.004,
      )
    } else oval(hare ? horn : hide, 0, -0.117, -0.114, 0.094, 0.172, 0.096, 0.313)
  })
  const paws = []
  for (const s of sides)
    for (const e of sides) {
      const upper = piece(torso, s * (deer ? 0.147 : 0.181), 0, e * 0.464, 'leg' + e, () => {
        const bend = e > 0 ? -0.081 : 0.137
        form(
          name + 'thigh' + e,
          hide,
          [
            [-h * 0.525, 0.071, 0.089, bend],
            [-h * 0.364, 0.097, 0.123, bend * 0.77],
            [-h * 0.184, 0.131, 0.178],
            [0.046, 0.137, 0.199],
            [0.211, 0.076, 0.114],
            [0.247, 0.01, 0.015],
          ],
          0.027,
          16,
        )
      })
      const shin = piece(upper, 0, -h * 0.484, e > 0 ? -0.081 : 0.137, 'hock' + e, () => {
        form(
          name + 'shin' + e,
          hide,
          [
            [-h * 0.463, 0.04, 0.055],
            [-h * 0.359, 0.047, 0.054, -0.032],
            [-h * 0.205, 0.053, 0.069, e < 0 ? -0.16 : 0.01],
            [-h * 0.079, 0.066, 0.079, -0.04],
            [0.043, 0.078, 0.091],
            [0.088, 0.016, 0.018],
          ],
          0.031,
          15,
        )
        oval(deer || boar ? ash : hide, 0, -h * 0.454, 0.038, 0.071, 0.076, 0.124)
        if (!deer)
          for (let k = -1; k <= 1; k++)
            lump(ash, k * 0.039, -h * 0.481, 0.129, 0.023, 0.032, 0.048, 0, 1)
      })
      paws.push({ s, e, upper, shin })
    }
  if (original !== type) accent(original,fox ? tail : head)
  root.scale.setScalar(fox ? 0.76 : deer ? 1.16 : bear ? 1.43 : boar ? 1.07 : hare ? 0.416 : 1.04)
  root.paddles = true
  if (original === 'starstag' || original === 'mistfox') root.petEmitter = head
  root.animate = (t, k, hit, water = 0, stroke = 0, effort = Math.abs(k), phase = t * 6) => {
    const land = 1 - water
    // Float at shoulder depth. The boar has a much lower snout than the deer.
    const pitch = boar ? -0.26 : deer ? -0.055 : -0.12
    const draft = boar ? 0.015 : deer ? -0.19 : -0.125
    const bob = (0.012 + 0.021 * effort) * sin(2 * stroke)
    head.rotation.x =
      land * ((deer ? 0.216 : 0.06) * sin(t * 1.83) + hit * 0.4) + water * (-0.075 - bob + hit * 0.12)
    head.rotation.x += (root.nibble || 0) * 0.39
    head.rotation.y = 0.148 * sin(1.43 * t)
    torso.position.y =
      land * (h + 0.011 * sin(3 * t) + k * k * (hare ? 0.271 : 0.053)) + water * (draft + bob)
    torso.rotation.x = land * hit * 0.238 + water * (pitch + 0.018 * cos(2 * stroke))
    torso.rotation.z = water * 0.049 * sin(stroke)
    tail.rotation.x = water * (canine ? 0.32 : 0.1)
    tail.rotation.y = land * 0.28 * sin(t * 3.1) + water * 0.16 * sin(stroke - 0.7)
    for (const { s, e, upper, shin } of paws) {
      const lift = Math.max(0, -cos(phase) * s * e) ** 2 * effort
      upper.rotation.x = land * (k * 0.53 * e * s - lift * e * 0.31)
      shin.rotation.x = land * lift * e * 0.79
      if (water > 0) {
        // Alternate forelegs, folding the wrist on recovery. Hind legs
        // trail and kick a little later, even while treading in place.
        const cycle = stroke + (e < 0 ? PI - 0.65 : 0)
        const pull = s * sin(cycle)
        const fold = 0.5 - 0.5 * s * cos(cycle)
        upper.rotation.x += water * ((e > 0 ? -0.28 : 0.62) + (0.34 + 0.31 * effort) * pull)
        shin.rotation.x += water * e * (0.16 + 0.94 * fold)
      }
    }
  }
  return root
}

// A stretched membrane bows between the wing fingers. Both leading edge
// and trailing scallops follow the shoulder when the animal banks.
function membrane(side) {
  const g = new T.PlaneGeometry(1, 1, 40, 9),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5,
      v = p.getY(i) + 0.5
    const ridge = Math.sin(4 * PI * u) ** 2
    p.setXYZ(
      i,
      side * (0.04 + 1.79 * u - 0.14 * v),
      0.07 + 0.489 * sin(2.72 * u) - 0.114 * ridge * v - 0.24 * v,
      0.18 + 0.21 * sin(5 * u) - v * (1.14 - 0.51 * u - 0.201 * ridge),
    )
  }
  g.computeVertexNormals()
  return g
}
export function flying(type, root, { part, form, sweep, shape, oval, lump }) {
  const flame = type === 'dragon',
    bat = type === 'bat',
    bird = type === 'harpy' || type === 'owl'
  const name = 'flight-' + type
  const piece = (parent, x, y, z, id, draw) => part(parent, x, y, z, name + id, draw)
  const hide = {
    dragon: 0x702c21,
    drake: 0x224658,
    wyrm: 0x465640,
    owl: 0xafa595,
    harpy: 0x56372e,
    bat: 0x30293b,
  }[type]
  const web = {
    dragon: 0x9b482a,
    drake: 0x30687d,
    wyrm: 0x736947,
    owl: 0x7d695b,
    harpy: 0x643a37,
    bat: 0x544058,
  }[type]
  const scaled = !bat && !bird
  const body = piece(root, 0, 1.3, 0, 'body', () => {
    form(
      'wyrmBody',
      hide,
      [
        [-0.839, 0.034, 0.064],
        [-0.674, 0.179, 0.223],
        [-0.34, 0.212, 0.243],
        [-0.06, 0.276, 0.327],
        [0.246, 0.31, 0.378],
        [0.481, 0.216, 0.259],
        [0.595, 0.072, 0.076],
      ],
      0.045,
      24,
      PI / 2,
    )
    if (scaled) {
      sweep(
        'serpent',
        hide,
        [
          [0, 0, 0.208],
          [0, 0.24, 0.566],
          [0, 0.544, 0.703],
          [0, 0.617, 0.93],
        ],
        0.234,
        0.137,
      )
      for (let i = 0; i < 13; i++) {
        const a = i / 12
        sweep(
          'dragonSpine',
          0x584135,
          [
            [0, 0, 0],
            [0, 0.131, -0.073],
            [0, 0.21, -0.162],
          ],
          0.06,
          0.001,
          0,
          0.207 + 0.556 * a * a,
          -0.717 + 1.41 * a,
        )
        oval(web, 0, -0.178 + 0.603 * a * a, -0.341 + a * 1.12, 0.164, 0.102, 0.107, -0.346)
      }
    }
    for (const s of sides) {
      oval(hide, 0.18 * s, -0.209, -0.347, 0.147, 0.239, 0.133, 0.41)
      for (let j = -1; j <= 1; j++)
        sweep(
          'talon',
          horn,
          [
            [0, 0, 0],
            [0, -0.076, 0.096],
            [0, -0.164, 0.104],
          ],
          0.033,
          0.001,
          0.18 * s + j * 0.044,
          -0.347,
          -0.404,
        )
    }
  })
  const head = piece(body, 0, scaled ? 0.621 : 0.253, scaled ? 0.947 : 0.379, 'head', () => {
    oval(hide, 0, 0, 0, 0.195, 0.19, 0.228)
    if (scaled) {
      form(
        'snout',
        hide,
        [
          [-0.04, 0.159, 0.119],
          [0.143, 0.164, 0.129],
          [0.263, 0.132, 0.094],
          [0.399, 0.121, 0.073],
          [0.461, 0.079, 0.049],
          [0.468, 0.012, 0.013],
        ],
        0.071,
        16,
        PI / 2,
      )
      oval(ash, 0, -0.108, 0.258, 0.139, 0.028, 0.193)
      oval(hide, 0, -0.142, 0.246, 0.123, 0.039, 0.187)
      for (const s of sides) {
        sweep(
          'crown' + s,
          horn,
          [
            [s * 0.088, 0.126, -0.066],
            [s * 0.163, 0.223, -0.214],
            [s * 0.219, 0.337, -0.415],
            [s * 0.216, 0.403, -0.558],
          ],
          0.058,
          0.002,
        )
        for (let i = 0; i < 4; i++) {
          sweep(
            'fang',
            horn,
            [
              [0, 0, 0],
              [0, -0.056, -0.01],
              [0, -0.089, -0.021],
            ],
            0.017,
            0.001,
            s * (0.134 - i * 0.006),
            -0.069,
            0.229 + i * 0.058,
          )
          sweep(
            'fin' + s,
            web,
            [
              [0, 0, 0],
              [s * 0.094, 0.071, -0.119],
              [s * 0.158, 0.105, -0.276],
            ],
            0.054,
            0.002,
            s * 0.119,
            0.107 - 0.068 * i,
            -0.028,
          )
        }
        oval(ash, s * 0.063, 0.064, 0.369, 0.021, 0.01, 0.039)
      }
    } else {
      sweep(
        'beak',
        0xab763d,
        [
          [0, -0.013, 0.152],
          [0, -0.051, 0.272],
          [0, -0.121, 0.259],
        ],
        0.061,
        0.002,
      )
      if (bat)
        for (const s of sides)
          sweep(
            'batEar' + s,
            hide,
            [
              [0.112 * s, 0.062, 0],
              [0.178 * s, 0.225, -0.033],
              [0.164 * s, 0.405, -0.112],
            ],
            0.083,
            0.005,
          )
    }
    for (const s of sides) {
      oval(pupil, s * 0.135, 0.074, 0.137, 0.059, 0.041, 0.035, 0, 0.49 * s, 0.32 * s)
      oval(
        flame ? 0xff8222 : 0xe6be59,
        s * 0.143,
        0.076,
        0.161,
        0.032,
        0.018,
        0.022,
        0,
        0.49 * s,
        0.34 * s,
      )
      oval(hide, s * 0.121, 0.121, 0.133, 0.09, 0.032, 0.051, 0, 0.42 * s, 0.42 * s)
    }
  })
  const tail = piece(body, 0, 0, -0.566, 'tail', () => {
    if (!scaled) {
      oval(web, 0, 0.023, -0.163, 0.23, 0.069, 0.368)
      return
    }
    sweep(
      'tailBone',
      hide,
      [
        [0, 0, 0],
        [0, -0.037, -0.431],
        [0.129, -0.186, -0.93],
        [0.224, -0.089, -1.23],
        [0.331, 0.192, -1.592],
      ],
      0.147,
      0.009,
    )
    for (let j = 0; j < 7; j++)
      sweep(
        'crest',
        web,
        [
          [0, 0, 0],
          [0, 0.075, -0.049],
          [0, 0.138, -0.114],
        ],
        0.054,
        0.001,
        0.033 * j,
        0.12 - j * 0.031,
        -j * 0.169,
      )
  })
  const wings = sides.map((s) =>
    piece(body, s * 0.185, 0.101, 0, 'wing' + s, () => {
      shape('membrane' + s, () => membrane(s), web, 0, 0, 0, 1, 1, 1)
      sweep(
        'leading' + s,
        hide,
        Array.from({ length: 7 }, (_, i) => [
          s * (0.04 + (1.79 * i) / 6),
          0.07 + 0.489 * sin((2.72 * i) / 6),
          0.18 + 0.21 * sin((5 * i) / 6),
        ]),
        0.081,
        0.018,
      )
      for (let i = 0; i <= 4; i++) {
        const u = i / 4
        sweep(
          'wingFinger' + s + i,
          hide,
          [
            [0, 0, 0],
            [-s * 0.075, -0.116, -0.566 + 0.255 * u],
            [-s * 0.14, -0.24, -1.14 + 0.51 * u],
          ],
          0.029,
          0.004,
          s * (0.04 + 1.79 * u),
          0.07 + 0.489 * sin(2.72 * u),
          0.18 + 0.21 * sin(5 * u),
        )
      }
      if (bird)
        for (let i = 0; i <= 15; i++) {
          const u = i / 15
          oval(
            i % 2 ? hide : web,
            1.676 * s * u,
            0.485 * sin(2.72 * u) - 0.162,
            -0.851 + 0.305 * u,
            0.104,
            0.057,
            0.572,
            -0.177,
            -s * 0.43,
          )
        }
    }),
  )
  const scale = flame ? 2.03 : bat ? 0.547 : bird ? 0.682 : 1.012
  root.scale.setScalar(scale)
  if (type === 'wyrm') root.petEmitter = head
  root.animate = (t, k, hit) => {
    const phase = t * (bat ? 13 : flame ? 3.7 : 5.7)
    body.position.y = (flame ? 1.38 : bat ? 2.16 : 1.57) + sin(phase - 0.9) * 0.148 + hit * 0.082
    body.rotation.x = 0.066 * sin(t * 2) + hit * 0.541
    wings.forEach((g, i) => (g.rotation.z = sides[i] * (0.135 + 0.54 * sin(phase))))
    head.rotation.y = 0.148 * sin(t * 1.9)
    head.rotation.x = 0.067 + hit * 0.22 + (root.nibble || 0) * 0.32
    tail.rotation.y = 0.297 * sin(t * 2.06)
  }
  return root
}
