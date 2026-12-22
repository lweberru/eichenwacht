// Each articulated part uses the shared mesh cache in models.js.
const ink = 0x291f2a,
  pearl = 0xffefcd,
  ember = 0xff9a27,
  brass = 0xeaa041,
  ice = 0x7be6ff
const sides = [-1, 1]
export function creature(type, root, { part, box, beam, lump, cyl, sweep, form }) {
  const { sin, cos, PI } = Math
  const piece = (parent, x, y, z, role, draw) => part(parent, x, y, z, 'creature-' + type + role, draw)
  const eyes = (w, y, z, r, color = ink) => {
    for (const s of sides) {
      lump(color, w * s, y, z, r * 0.82, r * 0.61, r * 0.74, 0, 1)
      lump(0xffffff, s * w, y + r * 0.14, z + r * 0.71, r * 0.133)
    }
  }
  const spike = (c, x, y, z, r, h, lean = 0) => cyl(c, x, y, z, r, h, 0, 6, 0, 0, lean)
  if (type === 'spider') {
    const shell = 0x34282b
    const body = piece(root, 0, 0.54, 0, 'body', () => {
      lump(shell, 0, 0.042, -0.325, 0.364, 0.396, 0.543, 0, 2)
      lump(0x261d22, 0, -0.013, 0.191, 0.297, 0.243, 0.326, 0, 2)
      for (const s of sides) {
        for (let i = 0; i < 4; i++) {
          const a = i * 0.483
          lump(0xb13722, s * 0.211 * sin(a + 0.32), 0.072 + 0.035 * cos(a), 0.466 - 0.067 * i, 0.036)
          lump(0x873424, s * 0.152, 0.397 - 0.022 * i, -0.236 - 0.116 * i, 0.063, 0.029, 0.108)
        }
        sweep(
          'pincer' + s,
          pearl,
          [
            [s * 0.116, -0.081, 0.397],
            [s * 0.167, -0.181, 0.536],
            [s * 0.084, -0.293, 0.583],
          ],
          0.056,
          0.002,
        )
      }
    })
    const legs = []
    for (const s of sides)
      for (let i = 0; i < 4; i++) {
        legs.push(
          piece(body, s * 0.161, 0, (i - 1.5) * 0.177, 'leg' + s + i, () => {
            const z = (i - 1.5) * 0.39
            sweep(
              'spider' + s + i,
              shell,
              [
                [0, 0, 0],
                [s * 0.321, 0.202, z * 0.61],
                [s * 0.592, 0.374, z * 0.91],
                [s * 0.794, 0.134, z],
                [s * 0.929, -0.558, z * 1.36],
              ],
              0.065,
              0.009,
            )
            lump(0x672c22, s * 0.575, 0.357, z * 0.917, 0.077, 0.081, 0.079, 0, 1)
          }),
        )
      }
    root.animate = (t, k, hit) => {
      body.position.y = 0.54 + 0.028 * sin(3 * t) + hit * 0.151
      body.rotation.x = hit * 0.413
      legs.forEach((v, i) => {
        v.rotation.x = k * (i % 2 ? 0.54 : -0.54)
        v.rotation.y = k * (i % 2 ? -0.18 : 0.18)
      })
    }
  } else if (['crab', 'scorpion', 'beetle'].includes(type)) {
    const scorpion = type === 'scorpion',
      beetle = type === 'beetle'
    const shell = beetle ? 0x363449 : scorpion ? 0x562b23 : 0x9d462d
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
      body.position.y = 0.445 + 0.049 * k * k
    }
  } else if (type === 'treant' || type === 'troll') {
    const tree = type === 'treant',
      hide = tree ? 0x583f25 : 0x576a63,
      light = tree ? 0x62823b : 0x939d95
    const body = piece(root, 0, 1.21, 0, 'body', () => {
      form(
        'titan',
        hide,
        [
          [-0.446, 0.399, 0.336],
          [-0.057, 0.51, 0.417],
          [0.364, 0.652, 0.51],
          [0.556, 0.713, 0.394],
          [0.72, 0.451, 0.347],
          [0.884, 0.147, 0.122],
        ],
        0.119,
        32,
      )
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
      body.position.y = 1.214 + sin(t * 2) * 0.036 + k * k * 0.085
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
      base.position.y = 0.494 + 0.214 * k * k
      base.rotation.z = k * 0.117
    }
  } else if (type === 'cobra') {
    const hide = 0x663724
    piece(root, 0, 0, 0, 'coil', () => {
      for (let j = 0; j < 3; j++) {
        const points = Array.from({ length: 14 }, (_, k) => {
          const a = k * 0.51 + j * 1.3
          return [
            (0.612 - 0.102 * j) * cos(a),
            0.126 + j * 0.144 + 0.039 * sin(a * 2),
            (0.521 - 0.081 * j) * sin(a),
          ]
        })
        sweep('coils' + j, hide, points, 0.132, 0.107)
      }
    })
    const head = piece(root, 0, 0.312, 0.264, 'head', () => {
      form(
        'hoodedSnake',
        hide,
        [
          [0, 0.127, 0.144],
          [0.208, 0.113, 0.126, -0.08],
          [0.438, 0.183, 0.095, -0.133],
          [0.611, 0.321, 0.093, -0.126],
          [0.795, 0.334, 0.105, -0.095],
          [0.962, 0.214, 0.127],
          [1.028, 0.116, 0.113, 0.106],
        ],
        0.036,
      )
      sweep(
        'throat',
        0x9c7658,
        [
          [0, 0, 0.039],
          [0, 0.358, -0.021],
          [0, 0.711, -0.014],
          [0, 0.936, 0.14],
        ],
        0.111,
        0.097,
      )
      lump(hide, 0, 1.003, 0.198, 0.201, 0.135, 0.255, 0, 2)
      lump(ink, 0, 0.932, 0.316, 0.14, 0.037, 0.14)
      for (const s of sides) {
        lump(ink, 0.132 * s, 1.042, 0.337, 0.044)
        lump(ember, 0.146 * s, 1.044, 0.362, 0.024)
        sweep(
          'venom' + s,
          pearl,
          [
            [s * 0.093, 0.963, 0.38],
            [s * 0.1, 0.873, 0.402],
            [s * 0.097, 0.811, 0.352],
          ],
          0.026,
          0.001,
        )
      }
    })
    root.animate = (t, k, hit) => {
      head.rotation.z = sin(t * 3) * 0.153 + k * 0.111
      head.rotation.x = hit * 0.968
    }
  } else if (type === 'toad' || type === 'slime') {
    const frog = type === 'toad'
    const body = piece(root, 0, 0.413, 0, 'body', () => {
      const hide = frog ? 0x55623c : 0x81321c
      form(
        'amphibian' + frog,
        hide,
        [
          [-0.374, 0.274, 0.261],
          [-0.278, 0.511, 0.458],
          [-0.133, 0.613, 0.55],
          [0.028, 0.661, 0.556],
          [0.161, 0.53, 0.539],
          [0.249, 0.493, 0.425],
          [0.31, 0.284, 0.278],
          [0.386, 0.119, 0.099],
        ],
        frog ? 0.046 : 0.139,
        32,
      )
      if (frog) {
        lump(0x938562, 0, -0.164, 0.331, 0.436, 0.158, 0.268)
        lump(ink, 0, -0.064, 0.381, 0.446, 0.036, 0.236)
        lump(hide, 0, 0.066, 0.342, 0.504, 0.183, 0.309)
      }
      for (let j = 0; j < 26; j++) {
        const a = j * 2.39,
          r = 0.14 + 0.265 * sin(j)
        lump(
          frog ? 0x74834c : 0x9f4d14,
          r * sin(a),
          0.304 - 0.126 * r,
          0.235 * cos(a),
          0.063,
          0.031,
          0.048,
        )
      }
      for (const s of sides) {
        if (frog) {
          lump(hide, s * 0.54, -0.174, -0.16, 0.237, 0.221, 0.447)
          sweep(
            'legFrog' + s,
            hide,
            [
              [0.33 * s, 0, 0.156],
              [0.572 * s, -0.171, 0.119],
              [0.477 * s, -0.322, 0.451],
            ],
            0.127,
            0.059,
          )
          for (let j = -1; j < 2; j++)
            sweep(
              'toe' + j,
              hide,
              [
                [0, 0, 0],
                [j * 0.073, -0.044, 0.116],
                [j * 0.135, -0.058, 0.237],
              ],
              0.031,
              0.006,
              s * 0.477,
              -0.322,
              0.445,
            )
          lump(hide, s * 0.257, 0.218, 0.32, 0.151, 0.139, 0.161)
          lump(brass, s * 0.264, 0.238, 0.436, 0.083, 0.063, 0.071)
          lump(ink, s * 0.267, 0.241, 0.494, 0.063, 0.018, 0.021)
        } else
          for (let i = 0; i < 3; i++)
            sweep(
              'sting' + s,
              ink,
              [
                [0, 0, 0],
                [s * 0.113, 0.212, 0.019],
                [s * 0.236, 0.386, -0.086],
              ],
              0.074,
              0.006,
              0.136 * s,
              0.16,
              0.261 - i * 0.184,
            )
      }
    })
    root.animate = (t, k, hit) => {
      const bounce = 0.063 * sin(t * 4) + 0.217 * k * k
      body.position.y = 0.435 + bounce + hit * 0.112
      body.scale.y = 1 + bounce
      body.scale.x = 1 - bounce * 0.53
      body.rotation.x = hit * 0.421
    }
    return root
  }
  if (type === 'shark') {
    const back = 0x4b6276,
      belly = 0xdbe4ea,
      fin = 0x3a4d5e
    const body = piece(root, 0, 0.22, 0, 'body', () => {
      form(
        'shark-hull',
        back,
        [
          [-0.95, 0.08, 0.09, 0.02],
          [-0.55, 0.22, 0.24, 0.03],
          [-0.1, 0.34, 0.36, 0.04],
          [0.38, 0.33, 0.34, 0.03],
          [0.82, 0.24, 0.22, 0.02],
          [1.22, 0.07, 0.08, 0.04],
        ],
        0.02,
        18,
        PI / 2,
      )
      lump(belly, 0, -0.12, 0.12, 0.25, 0.16, 0.88, 0, 1)
      // Iconic dorsal fin breaking the water surface
      sweep(
        'shark-dorsal',
        fin,
        [
          [0, 0.24, 0.12],
          [0, 0.62, -0.02],
          [0, 0.94, -0.22],
        ],
        0.13,
        0.025,
      )
      for (const s of sides) {
        sweep(
          'shark-pectoral' + s,
          fin,
          [
            [s * 0.24, -0.06, 0.22],
            [s * 0.62, -0.16, 0.04],
            [s * 0.92, -0.22, -0.16],
          ],
          0.12,
          0.02,
        )
        for (let g = 0; g < 3; g++) box(ink, s * 0.27, 0.02, 0.42 - g * 0.09, 0.03, 0.12, 0.025)
      }
      eyes(0.19, 0.09, 0.84, 0.055, ink)
      for (let t = -2; t <= 2; t++)
        spike(pearl, t * 0.06, -0.11, 0.95 - Math.abs(t) * 0.05, 0.024, 0.09, PI)
    })
    const tail = piece(body, 0, 0.03, -0.88, 'tail', () => {
      sweep(
        'shark-tail-up',
        fin,
        [
          [0, 0, 0],
          [0, 0.16, -0.34],
          [0, 0.56, -0.68],
        ],
        0.12,
        0.022,
      )
      sweep(
        'shark-tail-dn',
        fin,
        [
          [0, 0, 0],
          [0, -0.12, -0.28],
          [0, -0.36, -0.48],
        ],
        0.09,
        0.02,
      )
    })
    root.scale.setScalar(1.25)
    root.animate = (t, k, hit) => {
      const sway = sin(t * (5.2 + k * 4.5))
      body.position.y = 0.26 + 0.06 * sin(t * 2.4) + hit * 0.12
      body.rotation.y = sway * (0.09 + 0.08 * k)
      body.rotation.x = -hit * 0.22
      tail.rotation.y = -sway * (0.34 + 0.28 * k)
    }
    return root
  }
  if (type === 'serpent') {
    const scale = 0x286764,
      belly = 0x8ab89c,
      crest = 0xd8a848
    const mid = piece(root, 0, 0.34, 0, 'mid', () => {
      lump(scale, 0, 0.04, 0, 0.32, 0.3, 0.62, 0, 1)
      lump(belly, 0, -0.1, 0, 0.22, 0.16, 0.52, 0, 1)
      for (let i = -1; i <= 1; i++) spike(crest, 0, 0.32, i * 0.22, 0.045, 0.22)
    })
    const neck = piece(mid, 0, 0.12, 0.42, 'neck', () => {
      sweep(
        'serpent-neck',
        scale,
        [
          [0, -0.06, 0],
          [0, 0.42, 0.26],
          [0, 0.98, 0.36],
          [0, 1.32, 0.62],
        ],
        0.24,
        0.15,
      )
      for (let i = 0; i < 4; i++) spike(crest, 0, 0.28 + i * 0.28, 0.08 + i * 0.1, 0.04, 0.22, -0.45)
    })
    const head = piece(neck, 0, 1.32, 0.64, 'head', () => {
      lump(scale, 0, 0.02, 0.12, 0.23, 0.19, 0.36, 0, 1)
      lump(belly, 0, -0.09, 0.16, 0.17, 0.08, 0.28, 0, 1)
      eyes(0.14, 0.08, 0.22, 0.06, brass)
      for (const s of sides) {
        spike(crest, s * 0.14, 0.18, -0.04, 0.036, 0.26, -0.5 * s)
        spike(pearl, s * 0.09, -0.1, 0.34, 0.026, 0.13, PI)
      }
    })
    const tail = piece(mid, 0, -0.02, -0.48, 'tail', () => {
      sweep(
        'serpent-tail',
        scale,
        [
          [0, 0, 0],
          [0, -0.06, -0.58],
          [0, 0.04, -1.16],
          [0, 0.2, -1.68],
        ],
        0.22,
        0.04,
      )
      for (let i = 0; i < 3; i++) spike(crest, 0, 0.16, -0.32 - i * 0.38, 0.038, 0.2)
    })
    root.animate = (t, k, hit) => {
      const wave = sin(t * (4.4 + k * 3.8))
      mid.position.y = 0.34 + 0.08 * sin(t * 2.8)
      mid.rotation.y = wave * 0.16
      neck.rotation.y = -wave * 0.18
      neck.rotation.x = 0.12 * sin(t * 2.6) + hit * 0.42
      head.rotation.x = -0.1 * sin(t * 2.6) - hit * 0.25
      tail.rotation.y = sin(t * (4.4 + k * 3.8) - 1.2) * (0.35 + 0.25 * k)
    }
    return root
  }
  if (type === 'croc') {
    const hide = 0x3d5531,
      ridge = 0x283a22,
      belly = 0x8f9968
    const body = piece(root, 0, 0.31, 0, 'body', () => {
      lump(hide, 0, 0.04, 0, 0.42, 0.24, 0.88, 0, 1)
      lump(belly, 0, -0.09, 0, 0.34, 0.12, 0.78, 0, 1)
      for (let i = -3; i <= 3; i++)
        for (const s of sides) box(ridge, s * 0.12, 0.2, i * 0.2, 0.09, 0.08, 0.13)
    })
    const head = piece(body, 0, 0.06, 0.76, 'head', () => {
      box(hide, 0, 0.04, 0.36, 0.34, 0.18, 0.78)
      box(belly, 0, -0.07, 0.36, 0.28, 0.09, 0.72)
      eyes(0.14, 0.16, 0.08, 0.058, brass)
      for (const s of sides)
        for (let i = 0; i < 4; i++) spike(pearl, s * 0.14, -0.04, 0.22 + i * 0.14, 0.022, 0.08, PI)
    })
    const tail = piece(body, 0, 0.02, -0.78, 'tail', () => {
      sweep(
        'croc-tail',
        hide,
        [
          [0, 0, 0],
          [0, -0.02, -0.58],
          [0, -0.04, -1.18],
        ],
        0.22,
        0.045,
      )
      for (let i = 0; i < 4; i++) box(ridge, 0, 0.14 - i * 0.02, -0.18 - i * 0.24, 0.07, 0.12, 0.14)
    })
    const legs = []
    for (const s of sides)
      for (const f of [-1, 1])
        legs.push(
          piece(body, s * 0.34, -0.06, f * 0.44, 'leg' + s + f, () => {
            sweep(
              'croc-leg' + s + f,
              hide,
              [
                [0, 0, 0],
                [s * 0.22, -0.08, f * 0.06],
                [s * 0.28, -0.25, f * 0.18],
              ],
              0.095,
              0.055,
            )
          }),
        )
    root.scale.setScalar(1.18)
    root.animate = (t, k, hit) => {
      const sway = sin(t * (4.6 + k * 4.2))
      body.position.y = 0.32 + 0.03 * sin(t * 3.5)
      body.rotation.y = sway * (0.06 + 0.08 * k)
      head.rotation.x = -hit * 0.34
      tail.rotation.y = -sway * (0.28 + 0.28 * k)
      legs.forEach((leg, i) => {
        const phase = i === 0 || i === 3 ? 0 : PI
        leg.rotation.x = sin(t * 7.2 + phase) * 0.48 * k
      })
    }
    return root
  }
  if (type === 'colossus') {
    const rock = 0x3b4547,
      gem = 0x38e59a,
      darkRock = 0x262f32
    const torso = piece(root, 0, 1.85, 0, 'torso', () => {
      lump(rock, 0, 0.25, 0, 0.92, 0.96, 0.72, 0, 1)
      lump(darkRock, 0, -0.45, 0, 0.68, 0.42, 0.56, 0, 1)
      lump(gem, 0, 0.28, 0.54, 0.28, 0.34, 0.22, 0, 1)
      lump(rock, 0, 1.18, 0.08, 0.42, 0.4, 0.42, 0, 1)
      eyes(0.16, 1.24, 0.42, 0.075, gem)
      for (const s of sides) {
        lump(rock, s * 0.96, 0.72, 0, 0.48, 0.46, 0.48, 0, 1)
        spike(gem, s * 1.02, 1.28, -0.05, 0.16, 0.85, -s * 0.32)
        spike(gem, s * 0.56, 1.22, -0.35, 0.14, 0.78, -s * 0.18)
      }
      spike(gem, 0, 1.52, -0.38, 0.17, 0.95, 0)
    })
    const arms = sides.map((s) =>
      piece(torso, s * 1.14, 0.54, 0, 'arm' + s, () => {
        box(darkRock, 0, -0.52, 0.06, 0.44, 0.95, 0.44)
        lump(rock, 0, -1.16, 0.14, 0.36, 0.42, 0.42, 0, 1)
        spike(gem, s * 0.16, -0.95, 0.28, 0.1, 0.48, s * 0.35)
      }),
    )
    const legs = sides.map((s) =>
      piece(root, s * 0.5, 1.12, 0, 'leg' + s, () => {
        box(darkRock, 0, -0.45, 0, 0.46, 0.88, 0.48)
        box(rock, 0, -0.96, 0.08, 0.52, 0.28, 0.62)
      }),
    )
    root.scale.setScalar(1.24)
    root.animate = (t, k, hit) => {
      torso.position.y = 1.85 + 0.05 * sin(t * 2.5) + 0.08 * Math.abs(k)
      torso.rotation.y = 0.08 * k + hit * 0.24
      arms[0].rotation.x = -0.35 * k - hit * 1.15
      arms[1].rotation.x = 0.35 * k - hit * 1.05
      legs[0].rotation.x = 0.42 * k
      legs[1].rotation.x = -0.42 * k
    }
    return root
  }
  if (type === 'astralLord') {
    const robe = 0x20183a,
      star = 0xc88cff,
      gold = 0xf0c965
    const body = piece(root, 0, 1.7, 0, 'body', () => {
      cyl(robe, 0, -0.45, 0, 0.55, 1.45, 0.22, 8)
      cyl(0x312358, 0, 0.45, 0, 0.46, 0.78, 0.72, 8)
      lump(star, 0, 0.45, 0.34, 0.2, 0.26, 0.16, 0, 1)
      lump(0x161028, 0, 1.16, 0, 0.32, 0.36, 0.32, 0, 1)
      eyes(0.11, 1.18, 0.28, 0.055, gold)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * PI * 2
        spike(gold, sin(a) * 0.26, 1.54, cos(a) * 0.26, 0.055, 0.38, 0)
      }
    })
    const halo = piece(body, 0, 0.55, 0, 'halo', () => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2
        box(i % 2 ? gold : star, sin(a) * 1.05, cos(a) * 0.35, cos(a) * 1.05, 0.14, 0.08, 0.14, 0, a)
      }
    })
    const arms = sides.map((s) =>
      piece(body, s * 0.56, 0.62, 0, 'arm' + s, () => {
        cyl(robe, s * 0.12, -0.32, 0.12, 0.13, 0.72, 0.65, 7, 0.35)
        if (s > 0) {
          cyl(gold, 0.16, -0.1, 0.52, 0.045, 1.95, 1, 6)
          lump(star, 0.16, 0.92, 0.52, 0.2, 0.26, 0.2, 0, 1)
        }
      }),
    )
    root.scale.setScalar(1.22)
    root.animate = (t, k, hit) => {
      body.position.y = 1.7 + 0.16 * sin(t * 2.4)
      halo.rotation.y = t * 1.35
      halo.rotation.z = 0.28 * sin(t * 1.8)
      arms[0].rotation.x = -0.25 - hit * 0.85
      arms[1].rotation.x = -0.35 - hit * 1.15
    }
    return root
  }
  if (type === 'dreadKnight') {
    const steel = 0x262934,
      trim = 0x5c677d,
      glowCol = 0x6cecff
    const body = piece(root, 0, 1.35, 0, 'body', () => {
      box(steel, 0, 0.22, 0, 0.68, 0.82, 0.44)
      box(0x1b2430, 0, -0.18, -0.26, 0.74, 1.25, 0.08, 0.12)
      lump(steel, 0, 0.92, 0, 0.28, 0.32, 0.3, 0, 1)
      box(glowCol, 0, 0.92, 0.25, 0.32, 0.07, 0.08)
      for (const s of sides) {
        lump(trim, s * 0.48, 0.58, 0, 0.24, 0.22, 0.26, 0, 1)
        spike(trim, s * 0.22, 1.24, 0.02, 0.06, 0.42, -s * 0.45)
      }
    })
    const arms = sides.map((s) =>
      piece(body, s * 0.48, 0.48, 0, 'arm' + s, () => {
        box(steel, 0, -0.34, 0.06, 0.2, 0.66, 0.22)
        if (s > 0) {
          box(trim, 0, -0.62, 0.62, 0.1, 0.08, 1.48)
          box(glowCol, 0, -0.62, 0.76, 0.04, 0.11, 1.15)
        } else {
          box(steel, -0.14, -0.52, 0.18, 0.12, 0.72, 0.52)
          box(glowCol, -0.21, -0.52, 0.18, 0.04, 0.32, 0.14)
        }
      }),
    )
    const legs = sides.map((s) =>
      piece(root, s * 0.2, 0.94, 0, 'leg' + s, () => {
        box(steel, 0, -0.45, 0, 0.22, 0.88, 0.24)
      }),
    )
    root.scale.setScalar(1.16)
    root.animate = (t, k, hit) => {
      body.position.y = 1.35 + 0.04 * Math.abs(k)
      body.rotation.y = hit * 0.28
      arms[0].rotation.x = -0.25 + 0.35 * k
      arms[1].rotation.x = -0.35 - 0.35 * k - hit * 1.35
      legs[0].rotation.x = 0.52 * k
      legs[1].rotation.x = -0.52 * k
    }
    return root
  }
  if (type === 'drowScout' || type === 'drowBlade' || type === 'drowMage' || type === 'cultist') {
    const isCult = type === 'cultist'
    const skin = isCult ? 0xd8c3a5 : 0x4b425e
    const hair = isCult ? 0x261d1e : 0xe9e6f6
    const cloth = isCult ? 0x5c1f25 : type === 'drowMage' ? 0x3b1e59 : 0x231d33
    const accent = isCult ? 0xff7a33 : type === 'drowMage' ? 0xbe73ff : 0x8055c9
    const body = piece(root, 0, 1.24, 0, 'body', () => {
      box(cloth, 0, 0.22, 0, 0.48, 0.72, 0.3)
      if (isCult || type === 'drowMage') cyl(cloth, 0, -0.26, 0, 0.36, 0.76, 0.65, 8)
      box(accent, 0, 0.14, -0.2, 0.52, 0.98, 0.06, 0.1)
      lump(skin, 0, 0.8, 0, 0.2, 0.23, 0.21, 0, 1)
      lump(hair, 0, 0.86, -0.05, 0.22, 0.22, 0.22, 0, 1)
      eyes(0.08, 0.82, 0.18, 0.036, isCult ? ember : accent)
      if (!isCult)
        for (const s of sides) spike(skin, s * 0.22, 0.82, -0.02, 0.035, 0.18, -s * 1.15)
      if (isCult) box(0xd8b154, 0, 0.8, 0.18, 0.2, 0.24, 0.06)
    })
    const arms = sides.map((s) =>
      piece(body, s * 0.34, 0.45, 0, 'arm' + s, () => {
        box(cloth, 0, -0.28, 0.04, 0.14, 0.56, 0.15)
        if (s > 0 && (type === 'drowMage' || isCult)) {
          cyl(0x3a2a24, 0.02, -0.1, 0.36, 0.032, 1.55, 1, 6)
          lump(accent, 0.02, 0.68, 0.36, 0.12, 0.16, 0.12, 0, 1)
        } else if (type === 'drowBlade') {
          box(0xbac6d6, 0, -0.52, 0.38, 0.05, 0.08, 0.88)
        } else if (s < 0 && type === 'drowScout') {
          sweep(
            'drow-bow',
            0x2a1f36,
            [
              [0, -0.55, 0.22],
              [0, -0.1, 0.46],
              [0, 0.35, 0.22],
            ],
            0.038,
            0.028,
          )
        }
      }),
    )
    const legs = sides.map((s) =>
      piece(root, s * 0.14, 0.86, 0, 'leg' + s, () => {
        box(0x1b1724, 0, -0.42, 0, 0.16, 0.82, 0.18)
      }),
    )
    root.animate = (t, k, hit) => {
      body.position.y = 1.24 + 0.03 * Math.abs(k)
      body.rotation.y = hit * 0.24
      arms[0].rotation.x = type === 'drowScout' ? -0.68 - hit * 0.55 : -0.15 + 0.4 * k - hit * 0.8
      arms[1].rotation.x = -0.25 - 0.4 * k - hit * 1.25
      legs[0].rotation.x = 0.55 * k
      legs[1].rotation.x = -0.55 * k
    }
    return root
  }
  if (type === 'mammoth') {
    const fur = 0x5c4637,
      frostFur = 0xb9cedd,
      ivory = 0xf2ead6
    const body = piece(root, 0, 1.48, 0, 'body', () => {
      lump(fur, 0, 0.24, -0.1, 1.18, 1.02, 1.56, 0, 1)
      lump(fur, 0, 0.62, 0.42, 0.92, 0.72, 0.84, 0, 1)
      lump(frostFur, 0, 0.86, 0.36, 0.78, 0.26, 0.88, 0, 1)
      lump(frostFur, 0, 0.64, -0.45, 0.96, 0.24, 0.98, 0, 1)
    })
    const head = piece(body, 0, 0.5, 0.95, 'head', () => {
      lump(fur, 0, 0.14, 0.16, 0.66, 0.66, 0.62, 0, 1)
      lump(frostFur, 0, 0.42, 0.1, 0.52, 0.22, 0.48, 0, 1)
      for (const s of sides) {
        box(fur, s * 0.48, 0.12, -0.02, 0.14, 0.52, 0.36, 0.15 * s)
        sweep(
          'tusk' + s,
          ivory,
          [
            [s * 0.26, -0.08, 0.36],
            [s * 0.54, -0.34, 0.92],
            [s * 0.42, 0.16, 1.48],
          ],
          0.11,
          0.032,
        )
      }
      eyes(0.26, 0.18, 0.38, 0.055, ice)
    })
    const trunk = piece(head, 0, -0.12, 0.45, 'trunk', () => {
      sweep(
        'trunk',
        fur,
        [
          [0, 0, 0],
          [0, -0.48, 0.28],
          [0, -0.92, 0.18],
          [0, -1.04, 0.42],
        ],
        0.16,
        0.075,
      )
    })
    const legs = []
    for (const s of sides)
      for (const f of sides)
        legs.push(
          piece(root, s * 0.52, 1.05, f * 0.62, 'leg' + s + f, () => {
            cyl(fur, 0, -0.48, 0, 0.24, 1.08, 0.9, 8)
            cyl(0x3a322d, 0, -0.98, 0, 0.25, 0.16, 1.05, 8)
          }),
        )
    root.animate = (t, k, hit) => {
      body.position.y = 1.48 + 0.05 * Math.abs(k)
      head.rotation.x = -0.12 + 0.06 * sin(t * 2.1) - hit * 0.42
      trunk.rotation.x = 0.18 * sin(t * 2.6) - hit * 0.65
      legs.forEach((leg, i) => {
        leg.rotation.x = (i % 2 ? -1 : 1) * (i < 2 ? 1 : -1) * 0.36 * k
      })
    }
    return root
  }
  if (type === 'hydra') {
    const scaleA = 0x244a38,
      scaleB = 0x3b7254,
      belly = 0x7c9c6b,
      venom = 0x7dff58
    const body = piece(root, 0, 0.78, 0, 'body', () => {
      lump(scaleA, 0, 0.16, -0.1, 1.06, 0.72, 1.42, 0, 1)
      lump(belly, 0, -0.06, 0.05, 0.84, 0.36, 1.18, 0, 1)
      for (let i = 0; i < 4; i++) spike(scaleB, 0, 0.56, 0.45 - i * 0.34, 0.11, 0.34, -0.25)
    })
    const tail = piece(body, 0, 0.08, -0.82, 'tail', () => {
      sweep(
        'hydra-tail',
        scaleA,
        [
          [0, 0, 0],
          [0.14, -0.06, -0.75],
          [-0.12, 0.08, -1.55],
        ],
        0.28,
        0.06,
      )
    })
    const heads = [-1, 0, 1].map((lane) =>
      piece(body, lane * 0.42, 0.38, 0.62, 'neck' + lane, () => {
        sweep(
          'neck-' + lane,
          scaleA,
          [
            [0, 0, 0],
            [lane * 0.24, 0.62, 0.36],
            [lane * 0.34, 1.28 + (lane === 0 ? 0.28 : 0), 0.74],
          ],
          0.18,
          0.11,
        )
        const hy = 1.28 + (lane === 0 ? 0.28 : 0),
          hx = lane * 0.34
        lump(scaleB, hx, hy, 0.9, 0.26, 0.22, 0.42, 0, 1)
        spike(venom, hx, hy + 0.18, 0.8, 0.06, 0.24, -0.35)
        for (const s of sides) lump(venom, hx + s * 0.11, hy + 0.06, 1.04, 0.045, 0.045, 0.045)
      }),
    )
    const legs = []
    for (const s of sides)
      for (const f of sides)
        legs.push(
          piece(root, s * 0.56, 0.58, f * 0.54, 'hleg' + s + f, () => {
            cyl(scaleA, 0, -0.28, 0, 0.18, 0.62, 0.85, 7)
          }),
        )
    root.animate = (t, k, hit) => {
      body.position.y = 0.78 + 0.04 * sin(t * 2.2)
      tail.rotation.y = 0.28 * sin(t * 3.1)
      heads.forEach((h, i) => {
        h.rotation.y = (i - 1) * 0.18 + 0.22 * sin(t * (2.6 + i * 0.5) + i * 1.9)
        h.rotation.x = 0.12 * sin(t * 3 + i) + hit * (i === 1 ? 0.65 : 0.45)
      })
      legs.forEach((leg, i) => {
        leg.rotation.x = (i % 2 ? -1 : 1) * 0.38 * k
      })
    }
    return root
  }
  if (type === 'manticore') {
    const pelt = 0xb96c2d,
      mane = 0x452216,
      wingTone = 0x5c2c24,
      stinger = 0x9bff4d
    const body = piece(root, 0, 1.06, 0, 'body', () => {
      lump(pelt, 0, 0.1, -0.05, 0.76, 0.62, 1.38, 0, 1)
      lump(mane, 0, 0.24, 0.56, 0.68, 0.66, 0.58, 0, 1)
      lump(pelt, 0, 0.28, 0.94, 0.44, 0.42, 0.46, 0, 1)
      for (const s of sides) spike(0xded4be, s * 0.18, 0.54, 0.82, 0.06, 0.32, -0.2)
      eyes(0.16, 0.34, 1.12, 0.052, ember)
    })
    const wings = sides.map((s) =>
      piece(body, s * 0.38, 0.38, 0.22, 'wing' + s, () => {
        box(wingTone, s * 0.68, 0.34, -0.14, 1.36, 0.06, 0.82, s * 0.35)
        box(mane, s * 0.66, 0.36, 0.24, 1.32, 0.08, 0.1, s * 0.35)
      }),
    )
    const tail = piece(body, 0, 0.24, -0.72, 'stinger', () => {
      sweep(
        'mant-tail',
        mane,
        [
          [0, 0, 0],
          [0, 0.58, -0.58],
          [0, 1.24, -0.18],
          [0, 1.34, 0.32],
        ],
        0.13,
        0.055,
      )
      spike(stinger, 0, 1.28, 0.48, 0.085, 0.34, Math.PI / 2)
    })
    const legs = []
    for (const s of sides)
      for (const f of sides)
        legs.push(
          piece(root, s * 0.36, 0.84, f * 0.54, 'mleg' + s + f, () => {
            cyl(pelt, 0, -0.4, 0, 0.13, 0.84, 0.82, 7)
            lump(mane, 0, -0.78, 0.06, 0.16, 0.1, 0.2, 0, 1)
          }),
        )
    root.animate = (t, k, hit) => {
      body.position.y = 1.06 + 0.06 * Math.abs(k)
      wings.forEach((w, i) => {
        w.rotation.z = (i ? 1 : -1) * (0.28 + 0.34 * sin(t * 4.8) + hit * 0.42)
      })
      tail.rotation.x = 0.14 * sin(t * 3.4) + hit * 0.72
      legs.forEach((leg, i) => {
        leg.rotation.x = (i % 2 ? -1 : 1) * 0.52 * k
      })
    }
    return root
  }
  if (type === 'obsidianGolem') {
    const obsidian = 0x1b1a24,
      basalt = 0x333040,
      magma = 0xff5a1f,
      lavaCore = 0xffc13b
    const torso = piece(root, 0, 1.72, 0, 'torso', () => {
      box(obsidian, 0, 0.24, 0, 1.36, 1.34, 0.86)
      box(magma, 0, 0.26, 0.42, 0.44, 0.56, 0.08)
      lump(lavaCore, 0, 0.28, 0.46, 0.22, 0.28, 0.08)
      for (const s of sides) {
        box(basalt, s * 0.82, 0.76, 0, 0.54, 0.46, 0.62, s * 0.25)
        spike(magma, s * 0.72, 1.06, -0.06, 0.12, 0.42, s * 0.3)
      }
      box(obsidian, 0, 1.12, 0.06, 0.6, 0.52, 0.56)
      eyes(0.16, 1.16, 0.34, 0.075, lavaCore)
    })
    const arms = sides.map((s) =>
      piece(torso, s * 1.02, 0.48, 0, 'oarm' + s, () => {
        box(obsidian, 0, -0.58, 0.06, 0.44, 1.24, 0.48)
        box(magma, 0, -1.06, 0.12, 0.5, 0.44, 0.54)
      }),
    )
    const legs = sides.map((s) =>
      piece(root, s * 0.46, 1.06, 0, 'oleg' + s, () => {
        box(obsidian, 0, -0.52, 0, 0.46, 1.06, 0.54)
        box(basalt, 0, -0.96, 0.08, 0.52, 0.2, 0.64)
      }),
    )
    root.animate = (t, k, hit) => {
      torso.position.y = 1.72 + 0.06 * Math.abs(k)
      torso.rotation.x = 0.06 * sin(t * 1.7) + hit * 0.28
      arms[0].rotation.x = 0.36 * k - hit * 1.35
      arms[1].rotation.x = -0.36 * k - hit * 1.35
      legs[0].rotation.x = -0.34 * k
      legs[1].rotation.x = 0.34 * k
    }
    return root
  }
  if (type === 'lich') {
    const robe = 0x24183a,
      trim = 0x7e48cc,
      bone = 0xded9c8,
      soul = 0x5ff7ff,
      gold = 0xe3b84c
    const body = piece(root, 0, 1.48, 0, 'body', () => {
      cyl(robe, 0, -0.34, 0, 0.48, 1.36, 0.68, 8)
      box(robe, 0, 0.34, 0, 0.62, 0.84, 0.38)
      box(trim, 0, 0.26, -0.22, 0.68, 1.18, 0.08, 0.12)
      lump(bone, 0, 0.96, 0.02, 0.25, 0.3, 0.26, 0, 1)
      cyl(gold, 0, 1.18, 0.02, 0.22, 0.16, 1.15, 6)
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2
        spike(gold, Math.sin(a) * 0.19, 1.32, Math.cos(a) * 0.19, 0.045, 0.22)
      }
      eyes(0.09, 0.98, 0.21, 0.048, soul)
      for (const s of sides) box(bone, s * 0.44, 0.64, 0, 0.26, 0.18, 0.32, s * 0.28)
    })
    const halo = piece(body, 0, 0.72, -0.28, 'lich-halo', () => {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        lump(soul, Math.sin(a) * 0.62, Math.cos(a) * 0.62, 0, 0.08, 0.08, 0.08)
      }
    })
    const arms = sides.map((s) =>
      piece(body, s * 0.42, 0.56, 0.02, 'larm' + s, () => {
        box(robe, 0, -0.32, 0.08, 0.18, 0.68, 0.2)
        if (s > 0) {
          cyl(0x2d2438, 0.04, -0.04, 0.42, 0.036, 2.05, 1, 6)
          lump(soul, 0.04, 0.98, 0.42, 0.18, 0.22, 0.18, 0, 1)
        }
      }),
    )
    root.animate = (t, k, hit) => {
      body.position.y = 1.48 + 0.16 * sin(t * 2.4)
      halo.rotation.z = t * 1.15
      arms[0].rotation.x = -0.3 + 0.22 * sin(t * 2.6) - hit * 0.85
      arms[1].rotation.x = -0.45 - 0.18 * sin(t * 2.6) - hit * 1.15
    }
    return root
  }
  return root
}
