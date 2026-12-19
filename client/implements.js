import * as T from './vendor/three.module.min.js'
import { piece } from './gauntlets.js'

// All tools share the same scale in the two cameras. Bake their inlay and trim
// into the mesh once, even when several characters use the same tool.
const oak = 0x6a3721,
  dark = 0x302021,
  ash = 0xbb7840,
  brass = 0xcb8b38,
  gold = 0xffdb88,
  steel = 0x667882,
  silver = 0xc6d8dd,
  paper = 0xffe0a6,
  ink = 0x472618,
  ember = 0xff6926,
  jade = 0x489c81
const { PI, sin, cos } = Math
function parchment({ box, rod, curve }, writing) {
  box(paper, 0, 0, 0, 0.485, 0.012, 0.34)
  for (const x of [-0.244, 0.244]) {
    rod(ash, [x, 0, -0.196], [x, 0, 0.196], 0.018)
    rod(0xeebf80, [x, 0.005, -0.17], [x, 0.005, 0.17], 0.031)
    for (const z of [-0.193, 0.17]) rod(brass, [x, 0, z], [x, 0, z + 0.023], 0.025)
  }
  for (const s of [-1, 1]) {
    box(ink, 0, 0.007, s * 0.149, 0.418, 0.002, 0.005)
    box(ink, s * 0.208, 0.007, 0, 0.005, 0.002, 0.299)
  }
  if (writing) {
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 3; i++)
        box(ink, (i - 1) * 0.123, 0.008, 0.105 - j * 0.04, 0.082 + 0.023 * sin(j + 2 * i), 0.003, 0.006)
    rod(0xa32d1d, [0.14, 0.005, -0.096], [0.14, 0.016, -0.096], 0.037)
  } else {
    curve(
      0x397289,
      [
        [-0.2, 0.01, -0.07],
        [-0.08, 0.01, 0.03],
        [0.042, 0.01, -0.048],
        [0.096, 0.01, 0.06],
        [0.188, 0.01, 0.126],
      ],
      0.007,
    )
    for (let i = 0; i < 6; i++) {
      const x = -0.17 + i * 0.033,
        z = 0.084 + 0.016 * cos(i)
      curve(
        ink,
        [
          [x - 0.016, 0.01, z],
          [x, 0.01, z + 0.026],
          [x + 0.016, 0.01, z],
        ],
        0.004,
      )
    }
    curve(
      0xb13627,
      [
        [-0.158, 0.01, 0.119],
        [-0.125, 0.01, -0.057],
        [0.068, 0.01, -0.092],
        [0.133, 0.01, 0.08],
      ],
      0.004,
    )
  }
}
const shapes = {
  lute({ rod, oval, box, curve }) {
    // Carved pear-shaped bowl, soundboard facing out, six courses and bent pegbox.
    oval(oak, -0.038, 0, 0, 0.31, 0.241, 0.15)
    oval(ash, 0.032, 0, 0.023, 0.34, 0.204, 0.113)
    for (const s of [-1, 1]) {
      oval(brass, -0.017, 0, s * 0.105, 0.305, 0.214, 0.04)
      oval(0xe5a553, -0.022, 0, s * 0.111, 0.287, 0.199, 0.039)
      rod(dark, [0, 0, s * 0.141], [0, 0, s * 0.154], 0.079)
      for (let i = -1; i <= 1; i++)
        for (const d of [-1, 1])
          rod(
            brass,
            [i * 0.026 - 0.032, -0.052 * d, s * 0.157],
            [i * 0.026 + 0.032, 0.052 * d, s * 0.157],
            0.003,
          )
    }
    box(oak, 0.494, 0, 0.077, 0.738, 0.095, 0.105)
    box(dark, 0.504, 0, 0.139, 0.723, 0.102, 0.016)
    for (let j = 0; j < 11; j++) box(brass, 0.269 + j * 0.051, 0, 0.149, 0.007, 0.096, 0.008)
    box(oak, -0.198, 0, 0.144, 0.029, 0.234, 0.035)
    rod(oak, [0.827, 0, 0.107], [0.947, 0, 0.008], 0.068, 0.049, 8)
    for (let j = 0; j < 6; j++) {
      const y = (j - 2.5) * 0.014
      rod(silver, [-0.193, y * 1.82, 0.169], [0.852, y, 0.16], 0.0025)
      rod(0x926735, [-0.193, y * 1.82, -0.166], [0.225, y, -0.149], 0.0018)
      const x = 0.86 + 0.031 * (j % 3),
        s = j < 3 ? -1 : 1
      rod(brass, [x, 0, 0.96 - x], [x, s * 0.075, 0.96 - x], 0.009)
      oval(gold, x, 0.084 * s, 0.96 - x, 0.014, 0.025, 0.023)
    }
  },
  flute({ rod, oval }) {
    rod(oak, [0.12, 0, 0], [-0.925, 0, 0], 0.033, 0.026, 20)
    for (const x of [0.109, 0.079, -0.083, -0.52, -0.82, -0.878, -0.92])
      rod(brass, [x, 0, 0], [x - 0.014, 0, 0], 0.035)
    for (const x of [0, -0.236, -0.302, -0.365, -0.59, -0.666, -0.73]) {
      oval(gold, x, 0.018, 0.019, 0.022, 0.021, 0.022)
      oval(dark, x, 0.021, 0.022, 0.016, 0.02, 0.021)
    }
  },
  map(a) {
    parchment(a, false)
  },
  letter(a) {
    parchment(a, true)
  },
  compass({ ring, rod, oval }) {
    ring(oak, -0.047, 0.113, 0.048, 0.12)
    ring(brass, 0, 0.125, 0.02)
    ring(paper, 0.02, 0.105, 0.004)
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 8
      rod(ink, [0.094 * cos(a), 0.024, 0.094 * sin(a)], [0.076 * cos(a), 0.024, 0.076 * sin(a)], 0.003)
    }
    for (const s of [-1, 1])
      rod(s === 1 ? 0xc03f21 : steel, [0, 0.034, 0], [0.045 * s, 0.034, 0.064 * s], 0.021, 0.001, 4)
    oval(gold, 0, 0.04, 0, 0.015, 0.013, 0.015)
  },
  quill({ rod, oval }) {
    rod(dark, [0, -0.154, 0.072], [0, 0.204, -0.063], 0.005, 0.014)
    for (let i = 0; i < 10; i++) {
      const t = i * 0.018
      rod(
        i % 2 ? paper : 0xfff6df,
        [0, 0.098 + t, -0.023 - t * 0.36],
        [0.036 * sin(i * 0.33), 0.17 + t, -0.05 - t * 0.43],
        0.022 * sin(0.12 + i * 0.31),
        0.009,
      )
    }
    rod(brass, [0, -0.154, 0.072], [0, -0.092, 0.05], 0.001, 0.012)
  },
  board({ box, rod }) {
    box(oak, 0, 0, 0, 0.564, 0.049, 0.368)
    for (let i = -2; i <= 2; i++) box(i % 2 ? ash : 0x9c5e33, i * 0.111, 0.028, 0, 0.109, 0.016, 0.37)
    for (const x of [-0.246, 0.246])
      for (const z of [-0.15, 0.15]) rod(brass, [x, 0.036, z], [x, 0.04, z], 0.011)
  },
  loaf({ oval, curve }) {
    oval(0xc66724, 0, 0, 0, 0.208, 0.097, 0.122)
    oval(0xe19133, 0, 0.026, 0, 0.196, 0.083, 0.117)
    for (const x of [-0.108, 0, 0.108])
      curve(
        0xffda87,
        [
          [x - 0.037, 0.063, -0.067],
          [x, 0.108 - Math.abs(x) * 0.122, 0],
          [x + 0.037, 0.057, 0.076],
        ],
        0.013,
      )
  },
  dough({ oval }) {
    oval(paper, 0, 0, 0, 0.186, 0.089, 0.129)
  },
  trout({ oval, rod }) {
    oval(0x598489, 0, 0, 0, 0.21, 0.076, 0.056)
    oval(0xc0dbcb, 0, -0.023, 0, 0.198, 0.054, 0.054)
    for (const s of [-1, 1]) {
      rod(0x983f22, [-0.15, 0, 0], [-0.259, s * 0.074, 0], 0.012, 0.041, 5)
      oval(ink, 0.142, 0.019, s * 0.036, 0.015, 0.016, 0.012)
      for (let i = 0; i < 5; i++) oval(0xb35228, 0.08 - i * 0.043, 0.017, s * 0.052, 0.008, 0.008, 0.008)
    }
  },
  bottle({ ring, oval }) {
    oval(0x258488, 0, -0.033, 0, 0.109, 0.136, 0.109)
    ring(0x80cec7, 0.048, 0.078, 0.073, 0.046)
    ring(brass, 0.12, 0.056, 0.03)
    ring(ash, 0.15, 0.037, 0.036, 0.044)
    ring(brass, -0.087, 0.109, 0.039)
    oval(gold, 0, -0.048, 0.112, 0.033, 0.036, 0.009)
  },
  bowl({ lathe, ring }) {
    lathe(oak, [
      [0, 0.067],
      [0.023, 0.102],
      [0.107, 0.145],
      [0.121, 0.146],
      [0.121, 0.129],
      [0.024, 0.057],
    ])
    ring(brass, 0.101, 0.148, 0.018)
    ring(jade, 0.092, 0.13, 0.01)
  },
  pestle({ rod, oval }) {
    rod(ash, [0, -0.162, 0], [0, 0.174, 0], 0.032, 0.023)
    oval(steel, 0, -0.153, 0, 0.047, 0.051, 0.047)
  },
  hammer({ box, rod }) {
    rod(oak, [0, -0.156, 0], [0, 0.26, 0], 0.029, 0.024)
    for (const y of [-0.143, 0.114, 0.215]) rod(brass, [0, y, 0], [0, y + 0.021, 0], 0.035)
    box(steel, 0, 0.247, 0, 0.122, 0.129, 0.256)
    box(silver, 0, 0.247, 0.131, 0.115, 0.118, 0.043)
  },
  ingot({ box, rod }) {
    box(steel, 0, 0, 0, 0.425, 0.106, 0.161)
    rod(ember, [-0.153, 0.063, 0], [0.177, 0.063, 0], 0.046, 0.026, 6)
  },
  pick({ rod }) {
    rod(ash, [0, 0.125, 0], [0, -0.06, 0.029], 0.026)
    rod(silver, [0, -0.06, 0.029], [0.03, -0.163, 0.098], 0.009)
    rod(brass, [0.03, -0.163, 0.098], [0.055, -0.155, 0.088], 0.01)
  },
  lock({ box, curve, oval }) {
    curve(
      brass,
      [
        [-0.067, 0.07, 0],
        [-0.066, 0.167, 0],
        [0, 0.215, 0],
        [0.065, 0.164, 0],
        [0.066, 0.068, 0],
      ],
      0.02,
    )
    box(oak, 0, 0, 0, 0.234, 0.17, 0.106)
    for (const s of [-1, 1]) {
      box(brass, 0, 0.075 * s, 0, 0.25, 0.034, 0.118)
      oval(gold, 0, 0, s * 0.051, 0.051, 0.051, 0.009)
      oval(ink, 0, 0.012, s * 0.059, 0.022, 0.021, 0.008)
      box(ink, 0, -0.014, s * 0.059, 0.02, 0.04, 0.008)
    }
  },
  fabric({ box, rod }) {
    box(0x397d81, 0, 0, 0, 0.346, 0.042, 0.212)
    for (const z of [-0.08, 0.08]) rod(gold, [-0.17, 0.022, z], [0.17, 0.022, z], 0.007)
  },
  roll({ ring }) {
    ring(paper, -0.08, 0.059, 0.16)
    for (let i = 0; i < 4; i++) ring(0xe1ccad, -0.073 + 0.04 * i, 0.061, 0.009)
  },
  arrow({ rod }) {
    rod(ash, [-0.46, 0, 0], [0.44, 0, 0], 0.014)
    rod(steel, [0.417, 0, 0], [0.538, 0, 0], 0.041, 0.001, 4)
    for (const s of [-1, 1]) rod(paper, [-0.433, s * 0.036, 0], [-0.273, 0, 0], 0.025, 0.002, 4)
  },
  pouch({ oval, ring, curve }) {
    oval(oak, 0, -0.015, 0, 0.122, 0.138, 0.103)
    ring(ash, 0.06, 0.073, 0.085, 0.092)
    ring(brass, 0.085, 0.084, 0.021)
    curve(
      gold,
      [
        [0.076, 0.09, 0],
        [0.099, 0.054, -0.08],
        [0.086, 0, -0.106],
      ],
      0.008,
    )
  },
  coin({ ring }) {
    ring(brass, 0, 0.072, 0.036)
    ring(gold, 0.036, 0.066, 0.007)
    ring(ash, 0.043, 0.039, 0.004)
  },
  herb({ rod, oval }) {
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.049
      rod(0x356736, [0, -0.09, 0], [x, 0.104, 0.02], 0.009)
      oval(0x82b13d, x, 0.055, 0.02, 0.031, 0.067, 0.017)
      oval(paper, x, 0.108, 0.015, 0.028, 0.023, 0.023)
    }
  },
  ruby({ rod }) {
    for (const s of [-1, 1])
      rod(s === 1 ? 0xeb3046 : 0x9b192a, [0, 0, 0], [0, s * 0.14, 0], 0.108, 0.008, 6)
  },
  bucket({ ring, curve }) {
    ring(oak, -0.134, 0.118, 0.25, 0.156)
    ring(brass, -0.103, 0.131, 0.024)
    ring(steel, 0.094, 0.164, 0.029)
    ring(0x63acbe, 0.123, 0.142, 0.006)
    curve(
      steel,
      [
        [-0.148, 0.09, 0],
        [-0.13, 0.202, 0],
        [0, 0.297, 0],
        [0.13, 0.202, 0],
        [0.148, 0.09, 0],
      ],
      0.01,
    )
  },
  tinder({ rod }) {
    for (const s of [-1, 1]) rod(oak, [-0.18, 0, 0.113 * s], [0.18, 0, -0.113 * s], 0.027)
    rod(ash, [-0.18, 0.042, 0], [0.18, 0.042, 0], 0.023)
  },
  spark({ oval }) {
    oval(0xffda73, 0, 0, 0, 0.011, 0.029, 0.011)
  },
  mist({ oval }) {
    oval(0xe3f6ff, 0, 0, 0, 0.051, 0.056, 0.051)
  },
  note({ rod, oval }) {
    oval(gold, -0.034, 0, 0, 0.052, 0.032, 0.019)
    rod(gold, [0, 0, 0], [0, 0.158, 0], 0.011)
    rod(gold, [0, 0.15, 0], [-0.064, 0.108, 0], 0.021, 0.009)
  },
}
const library = new Map()
const mat = new T.MeshStandardMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  roughness: 0.65,
  metalness: 0.16,
})
const spark = new T.MeshBasicMaterial({ vertexColors: true })
const mist = new T.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.27,
  depthWrite: false,
})
export function tools(parent) {
  const root = new T.Group()
  parent.add(root)
  return {
    root,
    show(frame) {
      root.visible = !!frame
      if (!frame) return
      const { items, weight } = frame
      let i = 0
      for (const [key, pos, rotation, scale = 1] of items) {
        if (!library.has(key))
          library.set(
            key,
            piece(key === 'mist' ? mist : key === 'spark' || key === 'note' ? spark : mat, shapes[key]),
          )
        const source = library.get(key)
        let mesh = root.children[i++]
        if (!mesh) {
          mesh = source.clone()
          root.add(mesh)
        }
        mesh.geometry = source.geometry
        mesh.material = source.material
        mesh.visible = scale > 0
        mesh.position.set(...pos)
        mesh.rotation.set(...(rotation || [0, 0, 0]))
        mesh.scale.setScalar(Math.min(1, weight * 1.6) * scale)
      }
      for (; i < root.children.length; i++) root.children[i].visible = false
    },
  }
}
