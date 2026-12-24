import { ground } from './relief.js'

// Two approach paths, one from each side. The wings taper to the actual
// elevation of the meadow. Nothing is placed on either return position.
const styles = [
  [0x65594f, 0x94846b, 0x646c36, 0xff9439],
  [0x435673, 0x7193b0, 0xd4e3e7, 0x65e5ff],
  [0x3e574b, 0x657861, 0x65943e, 0x4effbe],
  [0x362b4c, 0x675479, 0x513457, 0xd989ff],
]
export function gatehouse(o, { box, cyl, lump, roll }) {
  const k = o.style
  const [stone, rim, cap, tint] = styles[k]
  const iron = 0x2a2330,
    bronze = k === 3 ? 0xefbc6a : 0xb28b56
  const y = (x, z) => ground(o.x + x, o.z + z) - ground(o.x, o.z)
  const { sin, cos, PI } = Math
  for (const s of [-1, 1]) {
    // The shoulders fall away into smaller broken rocks.
    for (let i = 0; i < 32; i++) {
      const u = i / 32,
        a = i * 2.4,
        x = s * (2.61 + u * (1.16 + cos(a) * 1.12)),
        z = sin(a) * 2.62 * u
      const h =
        (1 - u) ** 1.65 *
          (k === 1 ? 3.9 : k === 3 ? 2.45 : 3.3) *
          (s === 1 ? 1.13 : 0.79) *
          (0.73 + roll() * 0.47) +
        0.13 +
        roll() * 0.52
      const r = 1.48 - u * 1.14
      const base = y(x, z)
      lump(i % 3 ? stone : rim, x, base + h * 0.26 - 0.11, z, r, h * 0.8, r * 1.18, a, 0)
      if (k !== 3 && i % 3 !== 0)
        lump(cap, x, base + h * 0.88 - 0.04, z, r * 0.83, h * 0.13 + 0.09, r * 0.84, a, 0)
      if (i < 14 || i % 2) continue
      lump(
        i % 4 ? rim : stone,
        x + s * 0.68,
        base + 0.04,
        z * 1.4,
        r * 0.61,
        0.21 + roll() * 0.25,
        r * 0.65,
        a,
      )
      for (let j = 0; j < 5; j++) {
        const w = x + s * roll() * 0.6,
          v = z + roll() - 0.5
        cyl(
          k === 2 ? 0x7abd55 : cap,
          w,
          y(w, v) + 0.14,
          v,
          0.065,
          0.37 + roll() * 0.44,
          0,
          4,
          0.27,
          roll() * PI,
          roll() - 0.5,
        )
      }
    }
    if (k === 1 || k === 3) {
      for (let i = 0; i < 5; i++) {
        const h = (k === 3 ? 6.6 : 5.8) - i * 0.81
        cyl(
          i % 2 ? tint : rim,
          s * (2.32 + i * 0.41),
          h * 0.43,
          i % 2 ? 1.12 : -0.78,
          0.47,
          h,
          0.07,
          5,
          0,
          i,
          -s * 0.19,
        )
      }
    }
    for (const f of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const z = f * (1.26 + j * 0.88),
          x = s * (1.73 + 0.25 * j)
        lump(stone, x, y(x, z), z, 0.54, 0.48 - j * 0.077, 0.51, roll(), 1)
        if (k === 2) {
          cyl(0xab9270, x, 0.47, z, 0.087, 0.9)
          lump(tint, x, 0.9, z, 0.34, 0.23, 0.35, 0, 1)
        }
      }
      const x = s * 1.66,
        z = f * 1.24
      for (let j = 0; j < 6; j++) box(j % 2 ? stone : rim, x, 0.23 + j * 0.44, z, 0.62, 0.425, 0.65)
      for (const h of [0.22, 2.52]) box(bronze, x, h, z, 0.82, 0.22, 0.79)
      if (k === 0) {
        box(0x692332, x, 1.56, f * 1.61, 0.57, 1.43, 0.052)
        box(bronze, x, 1.71, f * 1.65, 0.29, 0.29, 0.05, 0, 0, PI / 4)
      } else if (k === 2) {
        for (let j = 0; j < 6; j++)
          lump(cap, x + 0.15 * sin(j), 2.6 - j * 0.25, z + f * 0.42, 0.23, 0.26, 0.18, j)
      }
      cyl(iron, s * 1.48, 0.65, f * 2.14, 0.18, 1.4, 1, 7)
      cyl(bronze, s * 1.48, 1.34, f * 2.14, 0.19, 0.41, 2, 8)
    }
  }
  // Carved archivolt, stone voussoirs and an inner, dark descending tunnel.
  for (let i = -9; i <= 9; i++) {
    const a = (PI * i) / 18
    box(i % 2 ? stone : rim, 1.65 * sin(a), 2.52 + 1.65 * cos(a), 0, 0.28, 0.66, 3.04, 0, 0, -a)
    for (const f of [-1, 1]) {
      box(i % 3 ? rim : bronze, 1.36 * sin(a), 2.52 + 1.36 * cos(a), f * 1.548, 0.236, 0.13, 0.14, 0, 0, -a)
      if (k === 1 && i % 2)
        cyl(0xa6ecff, 1.28 * sin(a), 2.22 + 1.28 * cos(a), f * 1.52, 0.092, 0.52 + roll() * 0.74, 0, 5, PI)
      if (k === 2)
        lump(
          cap,
          1.93 * sin(a),
          2.48 + 1.93 * cos(a),
          f * 1.32,
          0.56,
          0.14 + roll() * 0.36,
          0.51 + roll() * 0.45,
          a,
        )
    }
  }
  box(0x130f1b, 0, 1.24, 0, 2.85, 2.66, 1)
  cyl(0x130f1b, 0, 2.5, 0, 1.4, 1, 1, 20, PI / 2)
  for (const f of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const z = f * (0.94 + j * 0.48)
      for (let s = -1; s <= 1; s++) {
        const x = s * (0.87 + 0.04 * j)
        box(
          j < 4 ? rim : stone,
          x,
          y(x, z) + 0.166 - 0.028 * j,
          z,
          0.85 + 0.04 * j,
          0.16,
          0.46,
          0,
          j > 3 ? roll() * 0.1 : 0,
        )
      }
    }
    for (let j = -2; j <= 2; j++) box(iron, j * 0.5, 2.94, f * 0.74, 0.08, 1.46, 0.08)
    box(bronze, 0, 4.14, f * 1.58, 0.65, 0.65, 0.16, 0, 0, PI / 4)
    box(tint, 0, 4.14, f * 1.69, 0.39, 0.39, 0.16, 0, 0, PI / 4)
    if (k === 0) {
      box(stone, 0, 4.32, f * 0.82, 3.55, 0.31, 1.73)
      for (let j = -2; j <= 2; j++) box(rim, j * 0.71, 4.67, f * 1.34, 0.53, 0.53, 0.59)
    }
  }
}

export function gateLights(m, kind, { part, lump, cyl }) {
  const color = styles[kind][3]
  const flames = part(m, 0, 1.63, 0, 'gate-fire' + kind, () => {
    for (const x of [-1.48, 1.48])
      for (const z of [-2.14, 2.14]) {
        lump(color, x, 0.08, z, 0.21, 0.33, 0.21, 0, 1)
        cyl(color, x, 0.31, z, 0.17, 0.69, 0, 6, 0.17)
      }
  })
  const sigil = part(m, 0, 1.72, 0, 'gate-sign' + kind, () => {
    for (const z of [-0.68, 0.68]) {
      cyl(color, 0, 0.33, z, 0.21, 0.66, 0, 6)
      cyl(color, 0, -0.33, z, 0.21, 0.66, 0, 6, Math.PI)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        lump(color, 0.54 * Math.sin(a), 0.54 * Math.cos(a), z, 0.044, 0.08, 0.05, a)
      }
    }
  })
  m.structureHeight = 5
  m.updateGate = (t) => {
    flames.visible = sigil.visible = m.material === m.base
    flames.scale.y = 1 + 0.19 * Math.sin(t * 7) + 0.15 * Math.sin(t * 13)
    sigil.rotation.z = t * 0.42
    sigil.position.y = 1.58 + 0.17 * Math.sin(t * 1.85)
  }
}
