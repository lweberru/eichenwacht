const { sin, cos, PI } = Math
const oak = 0x87502b,
  wood = 0x68351f,
  dark = 0x3e2015,
  gold = 0xc99343,
  pewter = 0xbcb2a2,
  cream = 0xffdca1,
  defaultTeal = 0x225251

export function furniture({ plan, theme, box, cyl, part, beam, orb, shadow, pool, rnd, candle, contact }) {
  const { bar, places, tables } = plan
  const teal = theme.accent || defaultTeal
  function mug(x, y, z) {
    contact(x, z, 0.17)
    cyl('oak', oak, x, y + 0.118, z, 0.09, 0.226)
    for (const h of [0.035, 0.203]) cyl('metal', pewter, x, y + h, z, 0.096, 0.029)
    orb('cloth', cream, x, y + 0.23, z, 0.09, 0.019, 0.09)
    part('loop', 'metal', pewter, x + 0.095, y + 0.125, z, 0.065, 0.078, 0.072)
  }
  function bottle(x, y, z) {
    if (y < 1.15) contact(x, z, 0.16)
    const c = [0x47604c, 0x54211d, 0x987032, 0x344c47][Math.floor(rnd() * 4)]
    cyl('metal', c, x, y + 0.15, z, 0.084, 0.3)
    orb('metal', c, x, y + 0.29, z, 0.084, 0.084, 0.084)
    cyl('metal', c, x, y + 0.39, z, 0.037, 0.164)
    cyl('metal', gold, x, y + 0.463, z, 0.043, 0.028)
    cyl('oak', oak, x, y + 0.491, z, 0.026, 0.03)
  }
  function plate(x, z, empty = false) {
    contact(x, z, 0.32)
    cyl('stone', 0xdbc39a, x, 0.939, z, 0.207, 0.036)
    part('loop', 'metal', gold, x, 0.96, z, 0.182, 0.182, 0.18, 0, PI / 2)
    if (!empty) {
      orb('cloth', 0xc78145, x, 0.99, z, 0.164, 0.079, 0.105)
      for (let j = -1; j <= 1; j++)
        orb('cloth', 0xffcd86, x + j * 0.069, 1.055 - 0.014 * Math.abs(j), z, 0.018, 0.021, 0.067, 0.32)
    }
    box('metal', pewter, x + 0.239, 0.931, z, 0.023, 0.014, 0.235)
    orb('metal', pewter, x + 0.24, 0.94, z - 0.115, 0.039, 0.013, 0.059)
  }
  function keg(x, z, y = 0) {
    cyl('oak', oak, x, y + 0.49, z, 0.435, 0.96)
    for (let i = 0; i < 14; i++) {
      const a = (i / 7) * PI
      box('oak', i % 3 ? wood : oak, x + 0.432 * sin(a), y + 0.49, z + 0.432 * cos(a), 0.19, 0.97, 0.046, a)
    }
    for (const h of [0.08, 0.32, 0.72, 0.92]) cyl('metal', dark, x, y + h, z, 0.47, 0.057)
    shadow(x, z, 0.92)
  }
  for (const [x, z] of [
    [11.7, -6.8],
    [11.68, -7.8],
    [11.8, -8.8],
    [11.58, 7.23],
    [11.52, 8.35],
    [11.7, 6.82],
  ]) {
    keg(x, z)
    if (z < 0 || z > 7) keg(x, z, 0.98)
  }
  // Facing and foot rail follow the curve, including the end returns.
  const at = (a, r) => [bar.x + r * sin(a), bar.z + r * cos(a)]
  for (let i = 0; i < 46; i++) {
    const a = PI * ((i + 0.5) / 46 - 0.5)
    const [x, z] = at(a, 3.2)
    box('oak', i % 3 ? wood : oak, x, 0.534, z, 0.225, 1.04, 0.47, a)
    box('oak', i % 2 ? oak : 0x985e37, x, 1.049, z, 0.249, 0.133, 0.756, a)
    if (i % 4 === 0) box('oak', dark, x, 0.55, z, 0.134, 0.93, 0.608, a)
    for (const [r, h, w, c] of [
      [3.5, 0.18, 0.092, dark],
      [3.5, 0.88, 0.062, dark],
      [3.57, 1.02, 0.04, gold],
      [3.67, 0.218, 0.048, gold],
    ]) {
      const [u, v] = at(a, r)
      box(c === gold ? 'metal' : 'oak', c, u, h, v, 0.258, w, w, a)
    }
    if (i % 6 === 1) box('metal', gold, x, 0.218, z, 0.046, 0.054, 0.966, a)
    if (i % 4 === 2) shadow(x, z, 1.5)
  }
  for (const side of [-1, 1]) {
    box('oak', wood, bar.x + side * 3.2, 0.51, -7.13, 0.53, 1.02, 5.08)
    box('oak', oak, bar.x + side * 3.2, 1.04, -7.13, 0.74, 0.15, 5.08)
  }
  for (let i = -5; i <= 5; i++) {
    const [x, z] = at(0.28 * i, 3.29)
    if (i === -2 || i === 2) candle(x, 1.12, z, 0.36)
    else if (i % 3 === 0) mug(x, 1.12, z)
    else bottle(x, 1.12, z)
  }
  // Tap row and back shelves.
  for (let j = 0; j < 4; j++) {
    const x = -7.19 + 0.35 * j
    cyl('metal', gold, x, 1.38, -2.61, 0.045, 0.58)
    cyl('metal', gold, x, 1.56, -2.51, 0.055, 0.23, PI / 2)
    orb('oak', dark, x, 1.71, -2.61, 0.063, 0.078, 0.063)
  }
  box('oak', dark, -5.95, 2, -9.6, 9, 4, 0.34)
  for (let j = 0; j < 4; j++) {
    box('oak', oak, -5.95, 0.932 + 0.69 * j, -9.32, 8.92, 0.1, 0.56)
    for (let i = 0; i < 28; i++) if (rnd() < 0.7) bottle(-10.14 + i * 0.3, 0.982 + 0.69 * j, -9.15)
  }
  for (let i = -2; i <= 2; i++) box('oak', wood, -5.95 + 2.17 * i, 2, -9.21, 0.185, 4, 0.49)
  // Two risers, oak stage, brocade runner, pleated linen backdrop and side drapes.
  box('oak', dark, 5.62, 0.175, -6.05, 8.36, 0.355, 7.29)
  for (let j = 0; j < 22; j++) box('oak', j % 3 ? oak : wood, 1.66 + j * 0.376, 0.375, -6.05, 0.369, 0.073, 7.33)
  for (let i = 0; i < 2; i++) {
    box('oak', wood, 5.57, 0.097 + i * 0.09, -1.85 - 0.396 * i, 7.16, 0.19 + i * 0.18, 0.403)
    box('metal', gold, 5.57, 0.177 + i * 0.18, -2.05 - 0.396 * i, 7.21, 0.03, 0.044)
  }
  box('rug', 0xffffff, 4.52, 0.42, -4.47, 2.38, 0.026, 4.1)
  for (let side of [-1, 1]) {
    for (let j = 0; j < 11; j++)
      box('cloth', 0xc59b63, 4.52 + side * (0.05 + j * 0.105), 0.404, -2.405, 0.06, 0.06, 0.078)
    for (let j = 0; j < 3; j++) candle(5.5 + side * (3.25 + j * 0.26), 0.414, -2.77, 0.27 + rnd() * 0.4)
  }
  for (let i = 0; i < 60; i++) {
    const x = 1.5 + i * 0.14,
      end = i < 10 || i >= 49
    box(
      'cloth',
      end ? teal : i % 3 ? 0xffdaa4 : 0xf1cf9d,
      x,
      2.46,
      -6.8 + 0.046 * cos(i * PI),
      0.214,
      4.23,
      0.035,
      i % 2 ? 0.54 : -0.54
    )
  }
  box('oak', wood, 5.6, 4.58, -6.8, 8.48, 0.21, 0.32)
  for (const x of [2.4, 5.56, 8.72]) {
    box('banner', 0xffffff, x, 3.842, -6.57, 1.04, 1.335, 0.023)
    for (let k = -4; k <= 4; k++) cyl('cloth', gold, x + k * 0.113, 3.142, -6.57, 0.013, 0.102)
  }
  // Tables and places, including one conspicuously empty setting at table five.
  for (const [j, [x, z]] of tables.entries()) {
    pool(x, z, 3.7, 3.7, '#ffb35a')
    shadow(x, z, 1.82)
    cyl('oak', dark, x, 0.09, z, 0.597, 0.152)
    cyl('oak', oak, x, 0.43, z, 0.223, 0.8)
    for (const h of [0.22, 0.68]) cyl('metal', gold, x, h, z, 0.239, 0.05)
    part('round', 'oak', wood, x, 0.827, z, 1.022, 0.135, 1.022)
    part('round', 'metal', dark, x, 0.846, z, 1.029, 0.042, 1.029)
    part('round', 'oak', 0x94613c, x, 0.889, z, 1.023, 0.058, 1.023, j * 0.71)
    part('loop', 'metal', 0x906138, x, 0.853, z, 0.975, 0.975, 0.48, 0, PI / 2)
    candle(x - 0.18, 0.92, z - 0.2, 0.28 + rnd() * 0.24)
    bottle(x + 0.115, 0.92, z - 0.23)
    plate(x - 0.27, z + 0.57)
    plate(x + 0.31, z - 0.593)
    if (j === 4) plate(x + 0.72, z - 0.067, true)
    mug(x + 0.58, 0.923, z + 0.38)
    for (let k = 0; k < (j === 4 ? 0 : 3); k++) {
      const u = x - 0.28 + k * 0.18,
        v = z + 0.21 + 0.09 * sin(k * 7)
      box('cloth', cream, u, 0.966, v, 0.086, 0.086, 0.086, k * 0.19)
      for (let q = 0; q < k + 1; q++) cyl('oak', dark, u + (q - k * 0.5) * 0.021, 1.012, v, 0.008, 0.008)
    }
  }
  for (const [i, { x, z, a }] of places.entries()) {
    shadow(x, z, 0.77)
    for (const s of [-1, 1])
      for (const v of [-1, 1])
        beam('oak', wood, x + s * 0.232, 0, z + v * 0.232, x + s * 0.151, 0.419, z + v * 0.151, 0.064)
    cyl('oak', dark, x, 0.415, z, 0.343, 0.11)
    orb('cloth', i < 7 ? oak : i % 2 ? 0x873628 : teal, x, 0.465, z, 0.345, 0.068, 0.345)
    if (i >= 7) {
      const u = x - 0.302 * sin(a),
        v = z - 0.302 * cos(a)
      for (const s of [-1, 1])
        box('oak', wood, u + s * 0.251 * cos(a), 0.684, v - s * 0.251 * sin(a), 0.068, 0.692, 0.084, a)
      box('oak', oak, u, 0.935, v, 0.591, 0.201, 0.068, a)
      box('metal', gold, u, 0.942, v, 0.122, 0.122, 0.084, a, 0, 0.785)
    }
  }
  // The recessed bench and fireplace.
  for (let i = 0; i < 9; i++) {
    const x = -11.63 + i * 0.68
    box('cloth', 0x72332b, x, 0.425, 9.52, 0.675, 0.23, 0.849)
    box('oak', wood, x, 0.202, 9.52, 0.675, 0.4, 0.809)
    box('cloth', teal, x, 0.829, 9.87, 0.675, 1.01, 0.176)
  }
  box('stone', 0x230f0b, -12.7, 1.18, 0.6, 0.4, 2.52, 3.07)
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) box('stone', 0xa18166, -12.35, 0.17 + i * 0.34, 0.6 + 1.23 * s, 1.4, 0.33, 0.41)
  box('stone', 0xcdad83, -12.3, 2.17, 0.6, 1.76, 0.34, 3.43)
  box('stone', 0xa58262, -12.51, 3.76, 0.6, 1.08, 2.87, 2.51)
  for (let i = 0; i < 6; i++) cyl('oak', dark, -12.17 + rnd() * 0.39, 0.13 + 0.073 * i, 0.6, 0.146, 1.68, PI / 2)
  pool(-11.81, 0.6, 4.3, 3.7, '#ff9739')
}
