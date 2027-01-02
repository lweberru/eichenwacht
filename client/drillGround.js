// Feed both static mesh builders. The awning, benches and rack stay outside the lanes.
export function pavilion(box) {
  const post = 0x533024,
    gold = 0xefbc66,
    cloth = 0x17616a
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) {
      box(2.6 * s, 1.52, z, 0.17, 3.04, 0.17, post)
      box(2.6 * s, 2.52, z, 0.24, 0.14, 0.24, gold)
    }
    for (const h of [0.46, 0.91]) box(0, h, s * 0.54, 4.7, 0.16, 0.5, 0xa35f33)
    for (const j of [-2, 0, 2]) box(j, 0.23, s * 0.54, 0.2, 0.46, 0.2, post)
    box(2.6 * s, 2.85, 0, 0.2, 0.22, 2.6, post)
  }
  for (let i = -5; i <= 5; i++) {
    box(i * 0.54, 3, 0, 0.54, 0.15, 3, i % 2 ? cloth : 0xe9ba77)
    box(i * 0.54, 2.78, 1.45, 0.54, 0.37, 0.09, i % 2 ? cloth : 0xe9ba77)
  }
  for (let j = 0; j < 4; j++) {
    box(j * 0.48 - 1, 1.24, -1, 0.12, 1.73, 0.08, 0xb7bdbe)
    box(j * 0.48 - 1, 1.76, -1, 0.42, 0.09, 0.12, gold)
    box(j * 0.48 - 1, 2, -1, 0.13, 0.38, 0.14, post)
  }
  box(0, 0.84, -1, 3.9, 0.18, 0.18, post)
}

export function courtYard(part, cylinder) {
  part(0, -0.17, 0, 125, 0.3, 125, 0x768552)
  part(0, -0.105, 0, 17, 0.21, 17, 0xcaa471, 0, cylinder)
  for (let i = 0; i < 32; i++) {
    const a = (2 * Math.PI * i) / 32
    function radial(r, y, w, h, d, color, angle = a, geo) {
      part(r * Math.sin(angle), y, r * Math.cos(angle), w, h, d, color, angle, geo)
    }
    const tall = i % 4 === 0
    const h = tall ? 4.7 : 1.35
    radial(16, h / 2, 0.22, h, 0.22, 0x603422)
    radial(16, h, 0.28, 0.14, 0.28, 0xf6c66b)
    for (const y of [0.46, 1]) radial(16, y, 3.19, 0.15, 0.13, 0x79462a, a + Math.PI / 32)
    if (tall) {
      radial(16, 4.45, 1.95, 0.1, 0.18, 0xefbc66)
      radial(15.85, 3.31, 1.52, 2.22, 0.07, 0x135867)
      for (const y of [2.28, 4.32]) radial(15.8, y, 1.52, 0.1, 0.06, 0xf8c767)
      radial(15.76, 3.3, 0.14, 1.31, 0.08, 0xf8c767)
      radial(15.76, 3.44, 0.72, 0.13, 0.08, 0xf8c767)
    }
    if (i % 4 === 2) {
      radial(15.28, 0.6, 0.75, 1.2, 0.75, 0x807570, a, cylinder)
      radial(15.28, 1.23, 0.86, 0.12, 0.86, 0xb79b65, a, cylinder)
      radial(15.28, 1.61, 0.27, 0.68, 0.27, 0x55dddb, a, cylinder)
    }
    for (const r of [5, 10, 14]) radial(r, 0.008, 0.45, 0.012, 0.09, 0x926545)
    if (i % 4 !== 0) {
      const size = 2 + Math.cos(i * 3)
      radial(25, 2, 1, 4, 1, 0x603422)
      radial(25, 4 + size * 0.6, 3, size, 3, 0x386341, a, cylinder)
      radial(25, 5.5 + size * 0.8, 1.8, size * 0.7, 1.8, 0x567c42, a, cylinder)
    }
    radial(42, 1, 11, 9 + 4 * Math.cos(i), 9, 0x6a7561, a, cylinder)
  }
  pavilion((x, y, z, ...args) => part(x, y, z - 19, ...args))
}
