import { accent, relatives } from './rareBeasts.js'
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
  if (relatives[type]) accent(type,head)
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
  root.animate = (
    t,
    k,
    hit,
    water = 0,
    stroke = 0,
    effort = Math.abs(k),
    phase = t * 6,
    run = 0,
    jump = 0,
    jumpPhase = 0,
  ) => {
    const gallop = Math.max(0, Math.min(1, run)) * effort
    const airBlend = Math.min(1, jump / 0.35)
    const trot = effort * (saddled ? cos(phase * 2 - 0.2) : sin(phase * 2 - 0.45))
    const bound = sin(phase + (saddled ? 0.18 : -0.35))
    const rock = cos(phase + 0.25)

    // Smoothly blend diagonal trot into asymmetrical bounding gallop, then into equestrian jump arc.
    const groundY = 1.22 + 0.013 * sin(t * 2.7) +
      trot * (saddled ? 0.025 : 0.062) * (1 - 0.65 * gallop) + gallop * (0.045 + (saddled ? 0.05 : 0.105) * bound)
    const groundPitch = (saddled ? -0.075 : -0.135) * gallop * rock
    const jumpPitch =
      jumpPhase > 0
        ? jumpPhase < 0.48
          ? -0.36 * sin((jumpPhase / 0.48) * PI * 0.5)
          : 0.28 * sin(((jumpPhase - 0.48) / 0.52) * PI)
        : -0.22 * airBlend
    body.position.y = groundY * (1 - airBlend) + (1.26 + 0.06 * airBlend) * airBlend
    body.rotation.x = groundPitch * (1 - airBlend) + jumpPitch * airBlend

    const groundNeck =
      0.037 * sin(t * 2.1) + trot * 0.083 * (1 - 0.5 * gallop) + gallop * (0.24 + 0.19 * cos(phase - 0.2))
    const groundHead =
      0.052 * sin(t * 2) + trot * 0.094 * (1 - 0.5 * gallop) + gallop * (-0.11 + 0.14 * cos(phase - 0.5))
    neck.rotation.x = groundNeck * (1 - airBlend) + (0.34 - 0.14 * jumpPhase) * airBlend
    head.rotation.x = groundHead * (1 - airBlend) + (-0.16 + 0.12 * jumpPhase) * airBlend

    tail.rotation.z = 0.203 * sin(t * 2.2) + k * 0.3
    tail.rotation.x = effort * 0.43 + gallop * (0.56 + 0.14 * sin(phase)) + airBlend * 0.72

    for (const { upper, lower, s, end } of legs) {
      // Trot: opposite diagonals. Gallop: front pair bounds together, hind pair drives together with lead offset.
      const trotBeat = phase + (s * end < 0 ? PI : 0) + (end < 0 ? 0.29 : 0)
      const trotUpper = effort * (0.6 * cos(trotBeat) - 0.147)
      const trotLower = effort * Math.max(0, sin(trotBeat)) ** 2 * 0.83

      const galBeat = phase + (end > 0 ? (s < 0 ? 0 : 0.42) : PI + (s < 0 ? 0.12 : 0.52))
      const galUpper = effort * ((end > 0 ? 0.96 : 0.92) * cos(galBeat) + (end > 0 ? -0.18 : 0.12))
      const galLower = effort * Math.max(0, sin(galBeat + (end > 0 ? 0.25 : -0.15))) ** 1.7 * (end > 0 ? 1.32 : 1.12)

      const runUpper = trotUpper * (1 - gallop) + galUpper * gallop
      const runLower = trotLower * (1 - gallop) + galLower * gallop

      // Jump: forelegs tuck tight under chest on takeoff then reach down on descent; hindlegs drive back then tuck.
      const descend = Math.max(0, Math.min(1, (jumpPhase - 0.46) / 0.54))
      const jumpUpper = end > 0 ? -1.18 * (1 - descend) + -0.52 * descend : 0.82 * (1 - descend) + 0.42 * descend
      const jumpLower = end > 0 ? 1.62 * (1 - descend) + 0.24 * descend : 0.26 * (1 - descend) + 1.28 * descend

      upper.rotation.x = runUpper * (1 - airBlend) + jumpUpper * airBlend
      lower.rotation.x = runLower * (1 - airBlend) + jumpLower * airBlend
    }
    return body.position.y
  }
  return root
}
