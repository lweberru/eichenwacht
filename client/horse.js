import { mounts } from './mounts.js'

// Leg pairs swing on opposite diagonals. The knee flexes on the return stroke.
export function horse(type, root, { part, box, beam, lump, cyl }, saddled) {
  const { hide, mane } = mounts[type],
    hoof = 0x30222b,
    leather = 0x6a371c,
    brass = 0xffc258,
    cream = 0xffedcd
  const { sin, cos, PI } = Math
  const piece = (parent, x, y, z, id, draw) => part(parent, x, y, z, 'horse-' + type + id, draw)
  const body = piece(root, 0, 1.22, 0, 'body', () => {
    lump(hide, 0, 0.03, 0, 0.513, 0.525, 1.08, 0, 1)
    for (const z of [-0.655, 0.6]) lump(hide, 0, 0, z, 0.495, 0.553, 0.546, 0, 1)
    if (type === 'pinto') {
      lump(cream, 0.066, 0.015, -0.56, 0.471, 0.56, 0.446, 0, 1)
      lump(cream, -0.071, 0.024, 0.604, 0.478, 0.57, 0.423, 0, 1)
    }
    for (const s of [-1, 1]) lump(hide, s * 0.25, -0.155, 0.59, 0.229, 0.464, 0.297)
  })
  const neck = piece(body, 0, 0.12, 0.65, 'neck', () => {
    beam(hide, 0, 0, 0, 0, 0.846, 0.45, 0.57)
    lump(hide, 0, 0.45, 0.247, 0.322, 0.52, 0.345, 0, 1)
    for (let j = 0; j < 7; j++)
      lump(mane, 0.045 * sin(j), j * 0.143, -0.235 + j * 0.079, 0.164, 0.242, 0.19)
  })
  const head = piece(neck, 0, 0.839, 0.49, 'head', () => {
    lump(hide, 0, 0.075, 0.05, 0.349, 0.421, 0.38, 0, 1)
    beam(hide, 0, 0.1, 0.152, 0, -0.209, 0.613, 0.417)
    lump(type === 'dun' ? mane : 0x986955, 0, -0.192, 0.565, 0.267, 0.233, 0.251, 0, 1)
    beam(cream, 0, 0.398, 0.214, 0, 0.018, 0.642, 0.109)
    for (const s of [-1, 1]) {
      cyl(hide, 0.202 * s, 0.51, -0.034, 0.105, 0.384, 0.2, 6, -0.19, 0, -s * 0.228)
      lump(hoof, s * 0.284, 0.126, 0.206, 0.079, 0.086, 0.093)
      lump(cream, s * 0.304, 0.156, 0.272, 0.024)
      lump(hoof, s * 0.134, -0.167, 0.769, 0.049, 0.036, 0.035)
    }
    lump(mane, 0, 0.387, 0.093, 0.198, 0.155, 0.31)
  })
  const tail = piece(body, 0, 0.18, -1.045, 'tail', () => {
    for (let j = 0; j < 5; j++)
      lump(mane, 0.035 * sin(j), -0.22 * j, -0.146 - 0.118 * j, 0.178, 0.336, 0.202)
  })
  const legs = []
  for (const s of [-1, 1])
    for (const end of [-1, 1]) {
      const upper = piece(body, 0.296 * s, -0.165, end * 0.678, 'leg' + end, () => {
        beam(hide, 0, 0.12, 0, 0, -0.48, end * -0.102, 0.235)
        lump(hide, 0, -0.139, 0, 0.184, 0.302, 0.211)
        lump(mane, 0, -0.485, end * -0.102, 0.129)
      })
      const lower = piece(upper, 0, -0.48, -end * 0.102, 'shin' + end, () => {
        beam(hide, 0, 0, 0, 0, -0.373, end * 0.118, 0.151)
        cyl(cream, 0, -0.356, end * 0.1, 0.102, 0.14, 1.08, 8)
        cyl(hoof, 0, -0.474, end * 0.118 + 0.024, 0.154, 0.205, 0.74, 8)
      })
      legs.push({ upper, lower, s, end })
    }
  if (saddled) {
    piece(body, 0, 0, 0, 'tack', () => {
      box(0x235c64, 0, 0.37, -0.074, 1.02, 0.216, 0.96)
      for (const s of [-1, 1]) {
        box(0x215564, 0.499 * s, 0.169, -0.074, 0.095, 0.48, 0.999)
        box(brass, 0.51 * s, -0.054, -0.074, 0.111, 0.063, 1)
        beam(leather, 0.473 * s, 0.47, 0, 0.637 * s, -0.32, 0.204, 0.062)
        box(brass, 0.643 * s, -0.314, 0.213, 0.169, 0.065, 0.336)
      }
      lump(leather, 0, 0.535, -0.046, 0.521, 0.169, 0.508)
      box(leather, 0, 0.629, -0.47, 0.815, 0.18, 0.163)
    })
    piece(head, 0, 0, 0, 'bridle', () => {
      box(leather, 0, -0.053, 0.409, 0.574, 0.43, 0.089, 0.415)
      for (const s of [-1, 1]) {
        beam(leather, 0.274 * s, 0.366, -0.072, 0.26 * s, -0.137, 0.465, 0.067)
        lump(brass, 0.278 * s, -0.085, 0.408, 0.066)
        beam(leather, 0.264 * s, -0.101, 0.416, 0.349 * s, -0.456, -0.793, 0.037)
      }
    })
  }
  root.animate = (t, k, hit, water = 0, stroke = 0, effort = Math.abs(k), phase = t * 6) => {
    const trot = effort * sin(phase * 2 - 0.45)
    body.position.y = 1.22 + 0.013 * sin(t * 2.7) + trot * 0.062
    neck.rotation.x = 0.037 * sin(t * 2.1) + trot * 0.083
    head.rotation.x = 0.052 * sin(t * 2) + trot * 0.094
    tail.rotation.z = 0.203 * sin(t * 2.2) + k * 0.3
    tail.rotation.x = effort * 0.43
    for (const { upper, lower, s, end } of legs) {
      const beat = phase + (s * end < 0 ? PI : 0) + (end < 0 ? 0.29 : 0)
      upper.rotation.x = effort * (0.6 * cos(beat) - 0.147)
      lower.rotation.x = effort * Math.max(0, sin(beat)) ** 2 * 0.83
    }
    return body.position.y
  }
  return root
}
