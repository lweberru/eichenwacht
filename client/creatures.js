// Each articulated part uses the shared mesh cache in models.js.
const ink = 0x291f2a,
  pearl = 0xffefcd,
  ember = 0xff9a27,
  brass = 0xeaa041,
  ice = 0x7be6ff
const sides = [-1, 1]
export function creature(type, root, { part, box, beam, lump, cyl }) {
  const { sin, cos, PI } = Math
  const piece = (parent, x, y, z, role, draw) => part(parent, x, y, z, 'creature-' + type + role, draw)
  const eyes = (w, y, z, r, color = ink) => {
    for (const s of sides) {
      lump(color, w * s, y, z, r)
      lump(0xffffff, s * w, y + r * 0.25, z + r * 0.82, r * 0.26)
    }
  }
  const spike = (c, x, y, z, r, h, lean = 0) => cyl(c, x, y, z, r, h, 0, 6, 0, 0, lean)
  if (['hare', 'stag', 'boar', 'bear'].includes(type)) {
    const stag = type === 'stag',
      hare = type === 'hare',
      bear = type === 'bear',
      boar = type === 'boar'
    const hide = { stag: 0xba6830, hare: 0xdac29d, bear: 0x684034, boar: 0x654035 }[type]
    const height = stag ? 0.91 : hare ? 0.34 : bear ? 0.92 : 0.67
    const body = piece(root, 0, height, 0, 'body', () => {
      lump(hide, 0, 0, 0, stag ? 0.36 : 0.52, stag ? 0.41 : 0.52, 0.78, 0, 1)
      lump(hare ? pearl : hide, 0, 0.08, -0.739, hare ? 0.23 : 0.124)
      if (boar) for (let i = 0; i < 6; i++) spike(ink, 0, 0.45, -0.5 + i * 0.15, 0.146, 0.31)
      if (stag) beam(hide, 0, 0.05, 0.38, 0, 0.74, 0.71, 0.37)
      if (bear) lump(0x875338, 0, 0.14, 0.29, 0.585, 0.524, 0.464)
    })
    const head = piece(body, 0, stag ? 0.74 : 0.25, 0.638, 'head', () => {
      lump(hide, 0, 0, 0, 0.411, 0.391, 0.399, 0, 1)
      lump(boar ? 0xbd7864 : pearl, 0, -0.133, 0.347, 0.267, 0.18, 0.229)
      eyes(0.183, 0.049, 0.339, 0.067)
      if (boar) eyes(0.088, -0.13, 0.554, 0.044)
      else lump(ink, 0, -0.064, 0.523, 0.104, 0.081, 0.066)
      for (const s of sides) {
        lump(hide, s * 0.23, hare ? 0.548 : 0.317, 0, 0.143, hare ? 0.54 : 0.15, 0.121)
        lump(
          hare ? 0xec998d : ink,
          s * 0.23,
          hare ? 0.565 : 0.32,
          0.063,
          0.078,
          hare ? 0.4 : 0.078,
          0.072,
        )
        if (stag) {
          beam(pearl, s * 0.25, 0.171, 0, s * 0.49, 0.675, -0.12, 0.081)
          for (let i = 0; i < 3; i++)
            beam(
              pearl,
              s * (0.29 + i * 0.09),
              0.27 + i * 0.173,
              -0.02,
              s * (0.6 + i * 0.052),
              0.408 + 0.209 * i,
              0.066,
              0.056,
            )
        }
        if (boar) spike(pearl, s * 0.231, -0.022, 0.405, 0.074, 0.376, -s * 0.268)
      }
    })
    const paws = []
    for (const x of sides)
      for (const z of sides)
        paws.push(
          piece(body, x * (stag ? 0.19 : 0.282), -0.11, z * 0.426, 'paw' + z, () => {
            const w = stag ? 0.145 : bear ? 0.329 : 0.24
            cyl(hide, 0, -height * 0.42, 0, w * 0.56, height * 0.79, 1.31, 7)
            lump(hare ? pearl : ink, 0, -height + 0.198, 0.067, w * 0.64, 0.147, w * 0.911)
            if (hare && z < 0) lump(hide, 0, 0.044, -0.1, 0.223, 0.324, 0.255)
          }),
        )
    root.scale.setScalar(hare ? 0.63 : bear ? 1.32 : boar ? 1.08 : 1.04)
    root.animate = (t, k, hit) => {
      body.position.y = height + Math.abs(k) * (hare ? 0.424 : 0.071) + 0.018 * sin(t * 3)
      head.rotation.x = (stag ? 0.22 : 0.077) * sin(t * 1.72) + hit * 0.46
      head.rotation.y = 0.154 * sin(t * 1.4)
      paws.forEach((g, i) => (g.rotation.x = k * 0.634 * (i === 0 || i === 3 ? 1 : -1)))
      body.rotation.x = hit * 0.32
    }
  } else if (['owl', 'harpy', 'drake', 'dragon'].includes(type)) {
    const owl = type === 'owl',
      fire = type === 'dragon',
      drake = fire || type === 'drake'
    const feather = owl ? 0xe1e7f1 : fire ? 0xca331e : drake ? 0x328fc2 : 0xb7423c,
      tips = owl ? 0x8094ac : fire ? 0xffb819 : drake ? ice : 0x462745
    const body = piece(root, 0, 1.39, 0, 'body', () => {
      lump(feather, 0, 0, 0, 0.366, 0.458, drake ? 0.708 : 0.372, 0, 1)
      lump(owl ? pearl : tips, 0, -0.043, 0.18, 0.289, 0.378, 0.235)
      lump(feather, 0, 0.368, 0.249, 0.373, 0.338, 0.372)
      if (fire) {
        // Armoured jaw, swept horns and hooked talons on the larger fire dragon.
        lump(0x7d2223, 0, 0.24, 0.68, 0.283, 0.134, 0.32)
        lump(feather, 0, 0.39, 0.72, 0.28, 0.14, 0.29)
        for (const s of sides) {
          beam(brass, s * 0.18, 0.59, 0.22, s * 0.42, 1.08, -0.37, 0.083)
          beam(pearl, s * 0.42, 1.08, -0.37, s * 0.48, 1.27, -0.55, 0.047)
          lump(ink, s * 0.12, 0.442, 0.945, 0.047)
          cyl(pearl, s * 0.183, 0.23, 0.897, 0.05, 0.22, 0, 6, PI)
          for (let j = 0; j < 3; j++) {
            spike(brass, s * 0.3, 0.29 - j * 0.13, 0.21 - j * 0.12, 0.103, 0.51, -s * 0.92)
            cyl(ink, s * (0.092 + 0.069 * j), -0.517, 0.251, 0.051, 0.23, 0, 6, PI - 0.62)
          }
        }
      }
      if (drake) {
        lump(tips, 0, 0.277, 0.576, 0.294, 0.197, 0.289)
        for (let j = 0; j < 4; j++) spike(tips, 0, 0.371, -0.149 * j, 0.12, 0.362)
        beam(feather, 0, 0.012, -0.376, 0, -0.064, -1.082, 0.182)
        spike(tips, 0, 0.037, -1.083, 0.174, 0.322)
      }
      for (const s of sides) {
        if (!owl) spike(tips, s * 0.217, 0.673, 0.163, 0.125, 0.391, -s * 0.29)
        lump(owl ? pearl : ink, s * 0.171, 0.404, 0.506, 0.19, 0.185, 0.127)
        lump(brass, s * 0.14, -0.386, 0.187, 0.079, 0.13, 0.159)
      }
      eyes(0.161, 0.407, 0.607, 0.09, owl ? ink : ember)
      if (!drake) cyl(brass, 0, 0.288, 0.627, 0.114, 0.238, 0, 5, PI * 0.71)
    })
    const wings = sides.map((s) =>
      piece(body, s * 0.28, 0.14, 0, 'wing' + s, () => {
        beam(feather, 0, 0, 0.06, s * 0.87, 0.201, -0.16, 0.207)
        if (fire) {
          beam(brass, s * 0.87, 0.201, -0.16, s * 1.52, 0.46, 0.022, 0.091)
          for (let j = 0; j < 4; j++)
            box(
              j % 2 ? 0xa82a1d : 0x831e22,
              s * (0.33 + j * 0.23),
              0.03 + j * 0.056,
              -0.3,
              0.51,
              0.08,
              0.8 - j * 0.056,
              0.164,
              -s * 0.28,
              s * 0.19,
            )
        }
        for (let i = 0; i < 6; i++) {
          const n = i / 6
          beam(
            i % 2 ? feather : tips,
            s * (0.099 + 0.739 * n),
            n * 0.219,
            0.029 - n * 0.143,
            s * (0.34 + 1.013 * n),
            0.22 * n - 0.081,
            -0.623 + 0.16 * n,
            0.165,
          )
        }
      }),
    )
    const tail =
      fire &&
      piece(body, 0, -0.041, -0.96, 'flameTail', () => {
        beam(feather, 0, 0, 0, 0, 0.1, -0.72, 0.121)
        beam(tips, 0, 0.1, -0.72, 0, 0.42, -1.12, 0.084)
        lump(ember, 0, 0.43, -1.12, 0.145, 0.154, 0.264)
      })
    root.scale.setScalar(owl ? 0.82 : fire ? 2.03 : drake ? 1.23 : 1.035)
    root.animate = (t, k, hit) => {
      if (tail) tail.rotation.y = 0.77 * sin(t * 3)
      body.position.y = 1.44 + sin(t * 3) * 0.131 + hit * 0.17
      body.rotation.x = 0.12 + hit * 0.59
      wings.forEach((wing, i) => (wing.rotation.z = sides[i] * (0.23 + sin(t * (owl ? 6 : 8)) * 0.547)))
    }
  } else if (['crab', 'scorpion', 'beetle'].includes(type)) {
    const scorpion = type === 'scorpion',
      beetle = type === 'beetle'
    const shell = beetle ? 0x42349a : scorpion ? 0x633048 : 0xcf4025
    const body = piece(root, 0, 0.438, 0, 'shell', () => {
      lump(shell, 0, 0, 0, beetle ? 0.52 : 0.658, beetle ? 0.442 : 0.281, 0.529, 0, 1)
      if (beetle) {
        for (let j = -1; j < 2; j++)
          spike(ice, j * 0.247, 0.446, -0.1, 0.195, j ? 0.505 : 0.909, -j * 0.41)
        beam(brass, 0, 0.042, 0.302, 0, 0.429, 0.825, 0.088)
      }
      if (scorpion) {
        beam(shell, 0, 0, -0.403, 0, 0.447, -0.978, 0.183)
        beam(shell, 0, 0.447, -0.978, 0, 0.923, -0.728, 0.166)
        lump(brass, 0, 0.93, -0.703, 0.177)
        cyl(ember, 0, 0.845, -0.515, 0.099, 0.352, 0, 6, 2.1)
      }
      for (const s of sides) beam(ink, 0.224 * s, 0.053, 0.31, s * 0.224, 0.309, 0.422, 0.073)
      eyes(0.223, 0.337, 0.433, 0.095, beetle ? ice : ember)
    })
    const legs = [],
      claws = []
    for (const s of sides) {
      for (let i = -1; i <= 1; i++)
        legs.push(
          piece(body, s * 0.351, 0, i * 0.311, 'leg' + s, () => {
            beam(shell, 0, 0, 0, s * 0.373, 0.036, 0, 0.093)
            beam(shell, s * 0.373, 0.036, 0, s * 0.487, -0.411, 0.05, 0.085)
          }),
        )
      claws.push(
        piece(body, s * 0.42, 0.044, 0.367, 'pincer' + s, () => {
          beam(shell, 0, 0, 0, s * 0.219, 0.097, 0.285, 0.145)
          lump(shell, s * 0.236, 0.119, 0.356, 0.237, 0.213, 0.294)
          for (const q of sides)
            cyl(beetle ? ice : brass, s * (0.234 + q * 0.124), 0.152, 0.649, 0.109, 0.345, 0, 6, 1.456)
        }),
      )
    }
    root.animate = (t, k, hit) => {
      legs.forEach((g, i) => (g.rotation.x = k * (i % 2 ? 0.547 : -0.547)))
      claws.forEach((g, i) => (g.rotation.y = sides[i] * (sin(3 * t) * 0.15 - hit * 0.77)))
      body.rotation.x = hit * 0.276
      body.position.y = 0.445 + 0.049 * Math.abs(k)
    }
  } else if (type === 'treant' || type === 'troll') {
    const tree = type === 'treant',
      hide = tree ? 0x704126 : 0x5ca7be,
      light = tree ? 0x8db234 : 0xe5faff
    const body = piece(root, 0, 1.21, 0, 'body', () => {
      cyl(hide, 0, 0.056, 0, 0.521, 0.981, 1.242, 8)
      lump(hide, 0, 0.692, 0.169, 0.504, 0.525, 0.469)
      for (const s of sides) {
        if (tree) {
          beam(hide, s * 0.249, 0.641, 0, s * 0.723, 1.282, 0, 0.212)
          lump(light, s * 0.59, 1.265, 0.04, 0.647, 0.407, 0.508)
          lump(0x39744c, s * 0.298, 1.444, -0.191, 0.611, 0.347, 0.558)
          lump(ember, s * 0.562, 1.142, 0.403, 0.094)
        } else {
          spike(pearl, s * 0.426, 0.899, 0.027, 0.169, 0.651, -s * 0.54)
          lump(light, s * 0.481, 0.441, 0.08, 0.431, 0.323, 0.551)
          spike(pearl, s * 0.175, 0.622, 0.621, 0.074, 0.246)
        }
      }
      eyes(0.203, 0.791, 0.563, 0.113, tree ? ember : ink)
      for (let j = -2; j <= 2; j++)
        cyl(light, j * 0.107, 0.316 + Math.abs(j) * 0.074, 0.588, 0.01, 0.552, 10, 5)
    })
    const legs = [],
      arms = []
    for (const s of sides) {
      legs.push(
        piece(body, s * 0.286, -0.31, 0, 'boot', () => {
          cyl(hide, 0, -0.339, 0, 0.218, 0.76, 1, 7)
          lump(tree ? 0x3c6633 : ink, 0, -0.743, 0.094, 0.343, 0.193, 0.431)
        }),
      )
      arms.push(
        piece(body, s * 0.697, 0.385, 0, 'arm' + s, () => {
          beam(hide, 0, 0, 0, s * 0.193, -0.749, 0.197, 0.318)
          lump(hide, s * 0.192, -0.764, 0.206, 0.296, 0.351, 0.302)
          for (let j = -1; j < 2; j++) spike(light, j * 0.103, 0.165, 0.027, 0.095, 0.363, -s * 0.318)
          if (!tree && s > 0) {
            beam(ink, 0.173, -0.852, -0.038, 0.171, -0.563, 1.008, 0.109)
            lump(ice, 0.172, -0.562, 0.867, 0.245, 0.43, 0.327)
          }
        }),
      )
    }
    root.animate = (t, k, hit) => {
      body.position.y = 1.214 + sin(t * 2) * 0.036 + Math.abs(k) * 0.085
      body.rotation.x = 0.1 + hit * 0.376
      for (let i = 0; i < 2; i++) {
        arms[i].rotation.x = -sides[i] * k * 0.453 - hit * 1.35
        legs[i].rotation.x = sides[i] * k * 0.554
      }
    }
  } else if (type === 'mimic') {
    const base = piece(root, 0, 0.485, 0, 'box', () => {
      box(0x904125, 0, -0.038, 0, 1.38, 0.514, 0.894)
      box(ink, 0, 0.222, 0, 1.32, 0.081, 0.822)
      for (const s of sides) {
        box(brass, s * 0.506, -0.043, 0, 0.096, 0.528, 0.921)
        lump(ink, s * 0.432, -0.342, 0.073, 0.211, 0.174, 0.304)
      }
      for (let j = -3; j <= 3; j++) spike(pearl, j * 0.17, 0.348, 0.365, 0.084, 0.269)
      box(0xda3965, 0, 0.26, 0.559, 0.211, 0.07, 0.558, 0.26)
    })
    const lid = piece(base, 0, 0.253, -0.44, 'lid', () => {
      box(0x9a4720, 0, 0.183, 0.447, 1.382, 0.366, 0.912)
      for (const s of sides) box(brass, s * 0.506, 0.182, 0.449, 0.099, 0.411, 0.934)
      for (let j = -3; j <= 3; j++) cyl(pearl, j * 0.17, -0.076, 0.814, 0.001, 0.256, 76, 6)
      eyes(0.227, 0.187, 0.901, 0.109, ember)
    })
    root.animate = (t, k, hit) => {
      lid.rotation.x = -0.48 - 0.184 * sin(4 * t) + 0.34 * hit
      base.position.y = 0.494 + 0.214 * Math.abs(k)
      base.rotation.z = k * 0.117
    }
  } else if (type === 'cobra') {
    const coils = []
    for (let j = 0; j < 12; j++) {
      const a = j * 0.654
      coils.push(
        piece(
          root,
          j < 8 ? 0.5 * cos(a) : 0.186,
          j < 8 ? 0.18 + j * 0.02 : 0.365 + (j - 8) * 0.238,
          j < 8 ? 0.51 * sin(a) : 0.34,
          'coil' + (j % 3),
          () => {
            lump([0xdc4433, ink, pearl][j % 3], 0, 0, 0, 0.23, 0.204, 0.25)
          },
        ),
      )
    }
    const head = piece(root, 0.163, 1.259, 0.411, 'head', () => {
      lump(0x9b2b29, 0, -0.091, -0.147, 0.517, 0.532, 0.154)
      lump(0xe8562c, 0, 0.1, 0.036, 0.331, 0.236, 0.387)
      eyes(0.157, 0.165, 0.334, 0.073, ember)
      for (const s of sides) cyl(pearl, s * 0.108, -0.065, 0.303, 0.01, 0.224, 6, 6)
    })
    root.animate = (t, k, hit) => {
      const offset = sin(t * 3) * 0.153 + k * 0.111
      for (let j = 8; j < 12; j++) coils[j].position.x = 0.18 + offset * (j - 7) * 0.25
      head.position.x = 0.18 + offset
      head.position.z = 0.41 + hit * 0.574
      head.rotation.x = hit * 0.45
    }
  } else {
    const frog = type === 'toad'
    const body = piece(root, 0, 0.413, 0, 'body', () => {
      lump(frog ? 0x619537 : 0xc9422c, 0, 0, 0, 0.652, 0.456, 0.571, 0, 1)
      lump(frog ? 0xe1df89 : ember, 0, -0.077, 0.335, 0.484, 0.284, 0.297)
      for (const s of sides) {
        lump(frog ? 0x487842 : 0xb72d1e, s * 0.543, -0.172, -0.162, 0.289, 0.263, 0.421)
        lump(frog ? brass : ink, s * 0.243, 0.28, 0.234, 0.195)
        if (!frog) spike(ember, s * 0.18, 0.449, -0.132, 0.126, 0.448, -s * 0.31)
      }
      eyes(0.246, 0.309, 0.391, 0.099, frog ? ink : ember)
    })
    root.animate = (t, k, hit) => {
      const bounce = 0.063 * sin(t * 4) + 0.217 * Math.abs(k)
      body.position.y = 0.435 + bounce + hit * 0.112
      body.scale.y = 1 + bounce
      body.scale.x = 1 - bounce * 0.53
      body.rotation.x = hit * 0.421
    }
  }
  return root
}
