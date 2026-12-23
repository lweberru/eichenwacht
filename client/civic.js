// Local coordinates, facing +Z. The model builder batches each landmark
// into the same shared textured geometry as other world props.
const { sin, cos, PI } = Math
const tau = 2 * PI
const brass = 0xe6b559,
  slate = 0x30414d,
  oak = 0x674029,
  pale = 0xd6c6ab
export const civicColours = [0x166657, 0x296081, 0x15818b, 0x86283b, 0x504979, 0x626e30, 0x416683]

export function clockTower(city, { box, beam, cyl, lump, profile }) {
  const z = 1.86
  const cloth = civicColours[city]
  const stone = city === 1 || city === 6 ? 0xa9b3b7 : 0xbba998
  for (let i = 0; i < 3; i++) box(stone, 0, 0.12 + i * 0.14, 3.38 - i * 0.22, 2.85 - i * 0.24, 0.2, 0.53)
  box(stone, 0, 3.42, z, 2.35, 6.84, 2.2)
  for (const y of [0.41, 3.1, 3.38, 5.67, 6.65, 7.23]) {
    box(slate, 0, y, z, 2.62, 0.15, 2.43)
    box(pale, 0, y + 0.12, z, 2.54, 0.12, 2.38)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 18; i++)
      box(i % 2 ? pale : stone, s * 1.04, 0.62 + 0.35 * i, z + 1.02, i % 2 ? 0.34 : 0.44, 0.335, 0.31)
    box(oak, s * 0.4, 1.35, 2.98, 0.78, 1.97, 0.17)
    box(0x36271c, s * 0.4, 1.36, 3.08, 0.69, 1.73, 0.06)
    for (let j = 0; j < 5; j++) box(oak, s * (0.14 + 0.136 * j), 1.37, 3.12, 0.121, 1.7, 0.07)
    for (const y of [0.74, 2]) box(slate, 0.44 * s, y, 3.18, 0.65, 0.099, 0.08)
    lump(brass, s * 0.18, 1.28, 3.2, 0.069)
    // Gold-edged gonfalons hung from the flanks of the gallery.
    box(oak, s * 1.62, 5.21, 2.96, 1.38, 0.09, 0.1)
    lump(brass, s * 2.35, 5.21, 2.96, 0.085)
    for (let j = -4; j <= 4; j++) {
      const len = 2.14 - 0.085 * Math.abs(j)
      box(
        Math.abs(j) === 4 ? brass : cloth,
        s * 1.77 + j * 0.103,
        5.21 - len / 2,
        2.99 + 0.04 * sin(j * 1.7),
        0.108,
        len,
        0.06
      )
    }
    box(brass, s * 1.77, 4.27, 3.08, 0.43, 0.43, 0.06, 0, 0, PI / 4)
    box(cloth, s * 1.77, 4.27, 3.13, 0.29, 0.29, 0.05, 0, 0, PI / 4)
    for (const q of [-1, 1]) box(oak, s * 1.05, 7, z + q, 0.2, 1.38, 0.2)
  }
  cyl(oak, 0, 2.2, 3.02, 0.79, 0.13, 1, 24, PI / 2)
  for (let j = -5; j <= 5; j++) {
    const a = (PI * j) / 11
    box(j ? stone : pale, 0.92 * sin(a), 2.18 + 0.92 * cos(a), 3.14, 0.24, 0.25, 0.29, 0, 0, -a)
  }
  // Observatory-style dial. The hands get their own pivots at runtime.
  for (const [r, y, c] of [
    [1.13, 3.09, slate],
    [1.04, 3.15, brass],
    [0.975, 3.2, 0x162b39],
    [0.69, 3.23, cloth],
  ]) {
    cyl(c, 0, 4.57, y, r, 0.08, 1, 48, PI / 2)
  }
  for (let j = 0; j < 60; j++) {
    const a = (tau * j) / 60
    box(
      j % 5 ? brass : 0xffdf78,
      0.855 * sin(a),
      4.57 + 0.855 * cos(a),
      3.25,
      j % 5 ? 0.018 : 0.072,
      j % 5 ? 0.08 : 0.19,
      0.04,
      0,
      0,
      -a
    )
  }
  for (let j = -1; j <= 1; j++) {
    box(slate, 0.52 * j, 6.28, 2.99, 0.36, 0.7, 0.13)
    for (let k = 0; k < 4; k++) box(oak, 0.52 * j, 6.02 + k * 0.17, 3.09, 0.38, 0.08, 0.16, 0.3)
  }
  profile('bell', brass, 0, 6.98, z, [
    [0, 0.43],
    [0.1, 0.42],
    [0.19, 0.31],
    [0.48, 0.23],
    [0.55, 0.1],
    [0.62, 0.07],
  ])
  lump(slate, 0, 6.97, z, 0.11)
  for (let j = 0; j < 12; j++) {
    const r = 1.73 * (1 - j / 12) ** 1.4
    cyl(j % 3 ? slate : 0x435969, 0, 7.54 + j * 0.22, z, r, 0.32, 0.73, 8, 0, PI / 8)
  }
  for (const s of [-1, 1]) beam(brass, 0, 9.98, z, s * 1.49, 7.52, z, 0.047)
  cyl(brass, 0, 10.36, z, 0.04, 1.32)
  lump(brass, 0, 10.99, z, 0.096)
  for (let j = 0; j < 12; j++)
    box(
      j === 0 ? brass : cloth,
      0.1 + j * 0.115,
      10.63 + 0.048 * sin(j * 0.65),
      z + 0.091 * sin(j * 0.6),
      0.125,
      0.53 - j * 0.038,
      0.071
    )
}

export function gardenSeat({ box, cyl }) {
  for (const s of [-1, 1]) {
    for (const q of [-1, 1]) cyl(slate, 0.74 * s, 0.3, 0.22 * q, 0.059, 0.59)
    box(slate, 0.74 * s, 0.81, -0.26, 0.082, 0.77, 0.085, -0.17)
    box(slate, 0.82 * s, 0.72, 0, 0.1, 0.08, 0.69)
  }
  for (let j = -1; j <= 1; j++) {
    box(0xa95e31, 0, 0.53, j * 0.21, 2, 0.114, 0.19)
    box(oak, 0, 0.92 + j * 0.177, -0.32 - j * 0.03, 1.99, 0.147, 0.079, -0.17)
  }
}

export function roses(style, { cyl, lump, profile }, rnd) {
  cyl(0x533627, 0, 0.13, 0, 1.72, 0.24, 1, 24)
  for (let j = 0; j < 32; j++) {
    const a = (tau * j) / 32
    lump(0x758266, 1.75 * sin(a), 0.14, 1.75 * cos(a), 0.22, 0.16, 0.22, a)
    const r = 1.53 + 0.06 * rnd()
    lump(j % 2 ? 0x36592a : 0x43682d, r * sin(a), 0.43, r * cos(a), 0.33, 0.31 + 0.08 * rnd(), 0.29, a, 1)
  }
  for (let j = 0; j < 92; j++) {
    const a = j * 2.4,
      r = 0.47 + 0.79 * rnd(),
      x = r * sin(a),
      z = r * cos(a),
      y = 0.65 + 0.43 * rnd()
    lump(j % 3 === 0 ? 0x769740 : 0x577630, x, y - 0.22, z, 0.22, 0.28, 0.2, a)
    const dye = style ? (j % 3 ? 0xc52551 : 0xf27276) : j % 3 ? 0xffdfa1 : 0xef8d3c
    lump(dye, x, y, z, 0.115, 0.11, 0.12, a, 1)
    lump(j % 4 ? 0xffb955 : 0xffefbf, x + 0.02, y + 0.075, z, 0.05)
  }
  profile('yew-pot', pale, 0, 0.72, 0, [
    [0, 0.35],
    [0.08, 0.46],
    [0.56, 0.38],
    [0.61, 0.43],
    [0.68, 0.44],
  ])
  cyl(oak, 0, 1.58, 0, 0.093, 0.64)
  for (let j = 0; j < 55; j++) {
    const y = j / 55,
      a = j * 2.4,
      r = style ? 0.67 * Math.sqrt(1 - (2 * y - 1) ** 2) : (1 - y) * 0.43
    lump(
      [0x244932, 0x35623c, 0x497839][j % 3],
      r * sin(a),
      1.85 + y * (style ? 1.38 : 2.86),
      r * cos(a),
      0.28,
      0.36,
      0.265,
      a,
      1
    )
  }
}

export function royalFountain({ profile, lump, cyl, beam }) {
  profile('basin', pale, 0, 0, 0, [
    [0, 1.51],
    [0.18, 1.64],
    [0.25, 1.59],
    [0.29, 1.43],
    [0.54, 1.49],
    [0.61, 1.57],
    [0.71, 1.57],
    [0.71, 1.34],
    [0.41, 1.29],
  ])
  cyl(0x369ca4, 0, 0.55, 0, 1.34, 0.08, 1, 36)
  profile('spring', 0x938071, 0, 0, 0, [
    [0.46, 0.53],
    [0.69, 0.51],
    [0.86, 0.33],
    [1.35, 0.21],
    [1.53, 0.53],
    [1.58, 0.71],
    [1.72, 0.78],
    [1.76, 0.73],
    [1.7, 0.56],
  ])
  cyl(0x64bec2, 0, 1.72, 0, 0.68, 0.042, 1, 32)
  for (let j = 0; j < 8; j++) {
    const a = (tau * j) / 8
    for (let i = 0; i < 12; i++) {
      const u = i / 12,
        v = (i + 1) / 12,
        r = 0.61 + u * 0.6,
        s = 0.61 + v * 0.6
      const y = (t) => 1.73 + 0.59 * t - 1.74 * t * t
      beam(i % 3 ? 0x8cdee4 : 0xd9fffd, r * sin(a), y(u), r * cos(a), s * sin(a), y(v), s * cos(a), 0.039)
    }
    lump(0xd0ffff, 1.22 * sin(a), 0.59, 1.22 * cos(a), 0.18, 0.052, 0.18)
    cyl(brass, 0.26 * sin(a), 2.15, 0.26 * cos(a), 0.097, 0.49, 0.15, 6)
    lump(brass, 0.26 * sin(a), 2.43, 0.26 * cos(a), 0.055)
  }
  cyl(brass, 0, 1.94, 0, 0.23, 0.41, 1.35, 12)
  lump(0x64cbd5, 0, 2.23, 0, 0.16, 0.23, 0.16, 0, 2)
}
