// Small hillside streams have no swimming, boat, fishing or ice collision.
// Centreline and flow distance are shared by the height grid, sound and the GPU.
const clamp = (x) => Math.max(0, Math.min(1, x))
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

// Source, confluence, drop position and drop height in metres.
export const springs = [
  [-366, -494, -429, -477, 27, 2.1], // Hochquell
  [-489, -94, -486, -159, 36, 1.4], // Weidenbrück
  [-253, -18, -253, 34, 31, 2.3], // Falkenfels
  [-58, 191, 4, 171, 29, 1.15], // Goldhain
  [-473, -255, -534, -232, 24, 1.7],
  [125, -417, 148, -477, 39, 2.2],
  [-361, 178, -311, 137, 31, 1.6],
  [-74, -154, -87, -217, 25, 1.25],
  [210, -2, 273, -15, 34, 1.45],
  [-55, -587, 10, -597, 39, 1.9],
].map(([x, z, endX, endZ, fall, drop], i) => {
  const length = Math.hypot(endX - x, endZ - z)
  const dx = (endX - x) / length,
    dz = (endZ - z) / length
  const bend = (d) =>
    Math.sin(Math.PI * clamp(d / length)) * (1.85 * Math.sin(d * 0.19 + i) + 0.58 * Math.sin(d * 0.46 - i))
  // Alternate shallow reaches and riffles. Both endpoints stay fixed and the
  // derivative stays positive. The water below each drop runs into a pool.
  const run = length - 3
  const frequency = (2 * Math.PI * (3 + (i % 3))) / run
  const pool = fall + 3
  function remaining(d) {
    const t = clamp(d / run) * run
    const wave = (Math.sin(frequency * (t - pool)) + Math.sin(frequency * pool)) / frequency
    return 1 - (t - 0.66 * wave) / run
  }

  // Cache the measured grade of the finished metre grid, including bends.
  // This is a visual flow model for the same discharge along each reach.
  const rates = new Float32Array(Math.ceil(length * 4) + 1).fill(1)
  function measure(ground) {
    for (let j = 0; j < rates.length; j++) {
      const d = j / 4
      const a = point(Math.max(0, d - 0.8)), b = point(Math.min(length, d + 0.8))
      const grade = (ground(a.x, a.z) - ground(b.x, b.z)) / Math.hypot(b.x - a.x, b.z - a.z)
      rates[j] = 0.3 + 2.15 * Math.sqrt(Math.max(0, grade))
    }
  }
  function speed(d) {
    const t = Math.min(rates.length - 1, Math.max(0, d * 4))
    const j = Math.floor(t)
    return rates[j] + ((rates[j + 1] ?? rates[j]) - rates[j]) * (t - j)
  }
  function width(d) {
    const bank = 0.58 + 0.035 * Math.sin(d * 0.77 + i) + 0.022 * Math.cos(d * 1.21 - i)
    const basin = 0.25 * smooth(1 - Math.abs(d - pool) / 3)
    return (bank / Math.sqrt(speed(d)) + basin) * (0.44 + 0.56 * smooth(d / 2.4))
  }
  function point(d, offset = 0) {
    const w = bend(d) + offset
    return { x: x + dx * d - dz * w, z: z + dz * d + dx * w }
  }
  return { x, z, dx, dz, fall, drop, length, bend, width, point, remaining, measure, speed }
})

// No map searches or object allocation for distant streams.
export function brookAt(x, z, grass = false) {
  let gain = 0
  for (const s of springs) {
    const a = x - s.x,
      b = z - s.z
    if (Math.abs(a) > 78 || Math.abs(b) > 78) continue
    const d = a * s.dx + b * s.dz
    if (d < -9 || d > s.length + 9) continue
    const offset = Math.abs(b * s.dx - a * s.dz - s.bend(d))
    if (grass) {
      if (d > -1 && d < s.length && offset < s.width(d) + 0.25) return 1
      continue
    }
    const distance = Math.hypot(offset, Math.max(0, -d, d - s.length))
    const fall = Math.hypot(offset, d - s.fall)
    gain = Math.max(gain, smooth(1 - distance / 5) * 0.11 + smooth(1 - fall / 9) * 0.21)
  }
  return gain
}

// Tablelands, with a broad shoulder beyond the settlements. Height is capped
// separately at every shore, including narrow tributaries and lake inlets.
const heights = [
  [-253, -70, 67, 86, 20],
  [-228, -25, 25, 76, 20],
  [-315, -508, 39, 86, 14],
  [-492, -44, 43, 59, 12],
  [-122, 212, 73, 78, 10],
  [-431, -271, 44, 74, 14],
  [106, -368, 49, 69, 13],
  [-377, 190, 27, 42, 10],
  [-63, -115, 40, 58, 8],
  [160, 9, 47, 51, 7],
  [-104, -579, 51, 64, 15],
]
export function raiseHighlands(data, edge, stride, bank, stamp, ground, objects) {
  const rise = new Float32Array(data.length)
  for (const [x, z, r, shoulder, h] of heights)
    stamp(x, z, r + shoulder, (i, d) => {
      rise[i] = Math.max(rise[i], h * smooth(1 - (d - r) / shoulder))
    })
  // The starting valley and harbour districts extend beyond their markets.
  for (const [x, z, r] of [
    [211, 62, 28],
    [229, 86, 35],
    [42, 3, 28],
    [-39, 1, 24],
    [-70, -52, 10],
    [-25, -38, 12],
  ])
    stamp(x, z, r + 25, (i, d) => {
      rise[i] *= smooth((d - r) / 25)
    })
  // Chamfer distance avoids jumps at the edges of the shore spatial index.
  // Compute once per world, never in the movement or drawing loops.
  const coast = new Float32Array(data.length)
  for (let i = 0; i < data.length; i++) {
    if (!rise[i]) continue
    const x = edge + (i % stride),
      z = edge + Math.floor(i / stride)
    if (i < stride || i >= data.length - stride || bank(x, z) <= 2) continue
    coast[i] = Math.min(
      96,
      coast[i - 1] + 1,
      coast[i - stride] + 1,
      coast[i - stride - 1] + 1.414,
      coast[i - stride + 1] + 1.414,
    )
  }
  for (let i = data.length - 1; i >= 0; i--) {
    if (!rise[i]) continue
    const d = (coast[i] = Math.min(
      coast[i],
      coast[i + 1] + 1,
      coast[i + stride] + 1,
      coast[i + stride - 1] + 1.414,
      coast[i + stride + 1] + 1.414,
    ))
    rise[i] = Math.min(rise[i], d * 0.44)
  }
  for (const o of objects) {
    if (
      ![
        'venue',
        'inn',
        'lodge',
        'district',
        'barn',
        'hall',
        'keep',
        'watch',
        'portal',
        'ruin',
        'tower',
        'drowHouse',
        'palace',
      ].includes(o.type)
    )
      continue
    const h = rise[(Math.round(o.z) - edge) * stride + Math.round(o.x) - edge]
    if (!h) continue
    const r = (o.r || 2) + 1
    stamp(o.x, o.z, r + 8, (i, d) => {
      if (coast[i] > 1) rise[i] += (h - rise[i]) * smooth((r + 8 - d) / 8)
    })
  }
  for (let i = 0; i < rise.length; i++) data[i] += rise[i]
  for (const s of springs) {
    const start = ground(s.x, s.z)
    const mid = s.point(s.length / 2)
    stamp(mid.x, mid.z, s.length / 2 + 12, (i, _, x, z) => {
      const a = x - s.x,
        b = z - s.z,
        d = a * s.dx + b * s.dz
      if (d < -7 || d > s.length + 1) return
      const w = Math.abs(b * s.dx - a * s.dz - s.bend(d))
      if (w > 8 || bank(x, z) < 0.35) return
      const bed =
        (start - s.drop) * s.remaining(d) + s.drop * smooth((s.fall + 0.85 - d) / 1.7)
      const lip = 0.18 * smooth((w - 0.94) / 1.15) * smooth((s.length - 2 - d) / 4)
      data[i] += (bed + lip - data[i]) * smooth((8 - w) / 6.7) * smooth(1 + d / 7)
    })
    s.measure(ground)
  }
}
