import { pillars } from './plan.js'
const { PI, sin, cos } = Math
const walnut = 0x5e341f,
  bronze = 0xca8439,
  dark = 0x39211b,
  limestone = 0xb19a81

export function hall({ box, orb, beam, cyl, part, pool, shadow, rnd, lantern }) {
  // Offset flagstones, warm flanking boards and an inlaid way to the band.
  box('stone', 0x584337, 0, -0.099, 0, 26.4, 0.15, 20.2)
  for (let i = 0; i < 32; i++) {
    const z = (i - 15.5) * 0.625
    for (let x = -13.6; x < 13.1;) {
      const w = 0.76 + rnd() * 0.65
      box(
        'stone',
        [0xab9686, 0xc0ad99, 0xb6a99b, 0x9d8c7c][Math.floor(rnd() * 4)],
        x + w / 2,
        -0.051 + rnd() * 0.005,
        z,
        w - 0.016,
        0.098,
        0.612,
        rnd() * 0.008
      )
      x += w
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 20; i++)
      for (const r of [1.32, 1.53])
        box('stone', r < 1.4 ? 0x756052 : 0xe6bf8c, s * r, 0.005, i - 9.5, r < 1.4 ? 0.235 : 0.1, 0.016, 0.987)
  }
  function column(x, z) {
    shadow(x, z, 1.54)
    for (let i = 0; i < 7; i++)
      part('post', 'stone', i % 2 ? limestone : 0xc2aa89, x, 0.235 + i * 0.454, z, 0.375, 0.448, 0.375)
    for (const [y, w, h] of [
      [0.14, 0.52, 0.28],
      [0.36, 0.453, 0.16],
      [0.52, 0.4, 0.14],
      [2.65, 0.395, 0.12],
      [2.86, 0.45, 0.28],
      [3.07, 0.54, 0.2],
    ]) {
      cyl('stone', limestone, x, y, z, w, h)
      cyl('stone', 0x806950, x, y - h / 2, z, w + 0.005, 0.035)
    }
    box('oak', dark, x, 3.21, z, 1.02, 0.16, 1.02)
    box('oak', walnut, x, 4.84, z, 0.48, 3.31, 0.48)
    cyl('metal', bronze, x, 2.77, z, 0.457, 0.047)
  }
  function arch(x0, x1, z, top) {
    const R = (x1 - x0) * 0.5,
      mid = x0 + R
    const steps = 26
    for (const [inset, width, depth, mat, c] of [
      [0, 0.5, 0.5, 'oak', walnut],
      [0.32, 0.145, 0.49, 'oak', dark],
      [0.42, 0.048, 0.5, 'metal', bronze],
    ]) {
      const pt = (a) => [mid + (R - inset) * cos(a), 3.12 + (top - 3.12 - inset) * sin(a), z]
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * PI,
          b = ((i + 1) / steps) * PI
        const [x, y] = pt(a),
          [X, Y] = pt(b)
        box(
          mat,
          c,
          (x + X) / 2,
          (y + Y) / 2,
          z,
          Math.hypot(X - x, Y - y) + width * 0.13,
          width,
          depth,
          0,
          0,
          Math.atan2(Y - y, X - x)
        )
      }
    }
    box('oak', dark, mid, top, z, 0.49, 0.93, 0.6)
    box('metal', bronze, mid, top - 0.12, z + 0.31, 0.28, 0.28, 0.05, 0, 0, 0.785)
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const t = 0.48 + i * 0.13
        part(
          'leaf',
          'oak',
          0xc58a44,
          mid + s * R * cos(t),
          3.12 + (top - 3.12) * sin(t),
          z + 0.25,
          0.098,
          0.21,
          0.057,
          0,
          0,
          s * (t - 0.55)
        )
      }
  }
  for (const pos of pillars) column(...pos)
  for (const i of [0, 2, 4, 5, 6]) {
    const [x, z] = pillars[i]
    arch(x, pillars[i + 1][0], z, i === 5 ? 6.24 : i < 4 ? 5.34 : 4.85)
  }
  // Clerestory with a timber lattice. Light enters behind the first span.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const x = s * (i * 0.46 + 4.4)
      box(
        'oak',
        i % 3 ? walnut : 0x754727,
        x,
        6.98 - (Math.abs(x) - 4.17) * 0.262,
        0,
        0.47,
        0.16,
        20,
        0,
        0,
        -s * 0.256
      )
    }
    for (let z = -9; z < 11; z += 3.25) beam('oak', dark, s * 4.06, 6.87, z, s * 13.12, 4.45, z, 0.34)
    box('oak', walnut, s * 4.12, 6.88, 0, 0.42, 0.4, 20)
    box('glass', 0xa3bfd0, s * 4.25, 7.56, 0, 0.1, 1.1, 20)
    for (let j = 0; j < 20; j++) {
      const z = j - 9.5
      box('oak', dark, s * 4.1, 7.56, z, 0.14, 1.34, 0.1)
      for (const k of [-1, 1]) beam('metal', dark, s * 4.16, 7, z, s * 4.16, 8.1, z + k, 0.027)
    }
  }
  for (let i = 0; i < 17; i++) box('oak', walnut, (i - 8) * 0.5, 8.13, 0, 0.49, 0.14, 20)
  for (let i = -9; i < 11; i += 3) box('oak', dark, 0, 8, i, 8.4, 0.21, 0.22)
  // Windows face into the hall. Walls are full height, including behind the camera.
  for (let side = 0; side < 4; side++) {
    const a = (side * PI) / 2,
      L = side % 2 ? 10 : 13.1,
      D = side % 2 ? 13.1 : 10
    function panel(m, c, u, y, v, w, h, d, angle = 0) {
      box(m, c, u * cos(a) + (v - D) * sin(a), y, (v - D) * cos(a) - u * sin(a), w, h, d, a, 0, angle)
    }
    panel('stone', 0xcfa77a, 0, 4, -0.14, L * 2, 8.3, 0.25)
    for (let j = 0; j < 5; j++)
      panel('oak', j % 2 ? walnut : 0x66371e, 0, 0.155 + j * 0.31, 0.04, L * 2, 0.295, 0.13)
    for (const y of [1.55, 4.45, 5.48, 6.88]) panel('oak', dark, 0, y, 0.1, L * 2, 0.19, 0.23)
    for (let j = -2; j <= 2; j++) {
      const u = L * j * 0.399
      for (const s of [-1, 1]) panel('oak', walnut, u + s * L * 0.193, 3.6, 0.15, 0.23, 7.3, 0.27)
      if (!side && (j === -1 || j === 1)) continue
      if (side === 2 && !j) {
        for (let l = -6; l <= 6; l++)
          panel('oak', l % 2 ? 0x814222 : walnut, l * 0.18, 1.57, 0.22, 0.174, 3.14, 0.25)
        for (const y of [0.36, 1.78, 2.89]) panel('metal', dark, 0, y, 0.366, 2.25, 0.13, 0.06)
        panel('metal', bronze, 0.91, 1.41, 0.4, 0.12, 0.19, 0.11)
        continue
      }
      if (side === 1 && !j) continue
      panel('oak', dark, u, 3.04, 0.08, 2.32, 2.95, 0.26)
      panel('glass', 0x94b8c5, u, 3.08, 0.23, 1.98, 2.45, 0.04)
      for (const s of [-1, 1]) {
        for (let i = -2; i <= 2; i++)
          panel('metal', 0x392b24, u + i * 0.4, 3.06, 0.27, 0.029, 2.55, 0.024, s * 0.284)
      }
      for (const i of [-1, 0, 1]) panel('oak', walnut, u + i, 3.04, 0.28, 0.135, 2.73, 0.14)
      for (const y of [1.75, 3.34, 4.31]) panel('oak', walnut, u, y, 0.28, 2.2, 0.12, 0.21)
      panel('stone', limestone, u, 1.6, 0.24, 2.55, 0.2, 0.53)
    }
  }
  // Flight of iron lanterns, alternating hanging height and size.
  for (const [x, z, h, top] of [
    [-4.1, 4, 3.82, 5.26],
    [4.1, 4, 3.82, 5.4],
    [-8.3, -1.92, 3.44, 4.9],
    [-3.1, -1.92, 3.37, 4.8],
    [3.1, -2.35, 3.37, 4.8],
    [8.2, -2.35, 3.46, 4.83],
    [0, -5, 4.58, 8],
    [-10, 7, 3.05, 5.2],
    [9.78, 6.75, 3.07, 5.36],
    [0, 9, 3.62, 8],
  ]) {
    lantern(x, h, z, top)
    pool(x, z, 3.7, 3.7, '#ffb151')
  }
}
