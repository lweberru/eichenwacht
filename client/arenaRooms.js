// Fixed metre coordinates outside land, interiors and dungeon floors. Matches
// can share coordinates because each has a private combat simulation.
// The outline and collision rectangles share the same 32 m square and
// two exterior 8 m squares. Each mouth is a single 8 m wide gate.
export const courtHalf = 16,
  chamber = 8,
  gateHalf = chamber / 2,
  endWall = courtHalf + chamber
export const outline = [
  [-courtHalf, -courtHalf],
  [courtHalf, -courtHalf],
  [courtHalf, -gateHalf],
  [endWall, -gateHalf],
  [endWall, gateHalf],
  [courtHalf, gateHalf],
  [courtHalf, courtHalf],
  [-courtHalf, courtHalf],
  [-courtHalf, gateHalf],
  [-endWall, gateHalf],
  [-endWall, -gateHalf],
  [-courtHalf, -gateHalf],
]
export const rooms = [
  [
    'Königshof',
    0xd3b685,
    0x806454,
    0x24446a,
    [
      [-7, -5, 1.15, 1.15],
      [-7, 5, 1.15, 1.15],
    ],
  ],
  [
    'Frostfeste',
    0x9eb7c7,
    0x536879,
    0x35485d,
    [
      [-6, -4, 1, 4],
      [-3, 9, 1, 1],
    ],
  ],
  [
    'Sonnengrube',
    0xefca8a,
    0xb5774a,
    0x197c82,
    [
      [-9, 8, 1, 1],
      [-9, -8, 1, 1],
      [0, 0, 2.4, 3.8],
    ],
  ],
  [
    'Gebrochenes Siegel',
    0x766e82,
    0x494559,
    0x8660ac,
    [-1, 1].flatMap((d) => [
      [-8, 7 * d, 2.6, 0.65],
      [-10, 4.7 * d, 0.6, 1.65],
    ]),
  ],
].map(([name, stone, wall, trim, plan], id) => {
  const x = 4000 + id * 100,
    z = 300
  const blocks = plan.flatMap(([u, v, hx, hz]) =>
    (u || v ? [1, -1] : [1]).map((d) => ({ x: x + u * d, z: z + v * d, hx, hz })),
  )
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      blocks.push({
        x: x + i * (courtHalf + gateHalf),
        z: z + (j * (courtHalf + gateHalf)) / 2,
        hx: gateHalf,
        hz: (courtHalf - gateHalf) / 2,
        boundary: true,
      })
  return { id, name, stone, wall, trim, x, z, r: 25, blocks }
})
export function roomAt(p) {
  if (p.x < 3975 || p.x > 4325 || Math.abs(p.z - 300) > 20) return
  const room = rooms[Math.round((p.x - 4000) / 100)]
  if (room && Math.abs(room.x - p.x) < 25) return room
}
export function fits(room, p, r = 0.32) {
  return (
    Math.abs(p.x - room.x) <= endWall - r &&
    Math.abs(p.z - room.z) <= courtHalf - r &&
    room.blocks.every((o) => Math.abs(p.x - o.x) >= o.hx + r || Math.abs(p.z - o.z) >= o.hz + r)
  )
}
export function crosses(o, a, b, r = 0) {
  let lo = 0,
    hi = 1
  for (const key of ['x', 'z']) {
    const d = b[key] - a[key],
      delta = o[key] - a[key],
      w = o['h' + key] + r
    if (!d) {
      if (Math.abs(delta) > w) return false
    } else {
      const t = delta / d,
        span = w / Math.abs(d)
      lo = Math.max(lo, t - span)
      hi = Math.min(hi, t + span)
      if (lo > hi) return false
    }
  }
  return true
}
export const formats = [1, 2, 4]
export const prizes = [
  ['Schild der Krone', 40, 0xffcb70],
  ['Froststern', 75, 0x90eeff],
  ['Sonnenkranz', 120, 0xff9548],
  ['Siegelträger', 200, 0xda95ff],
]
export function division(score, games, position = Infinity) {
  if (games < 10) return 'Platzierung'
  const thresholds = [0, 800, 1100, 1400, 1700, 2000, 2300]
  const i = thresholds.findLastIndex((n) => score >= n)
  if (i === 6) return position <= 10 ? 'Großmeister' : 'Meister'
  const tier = Math.floor((3 * (score - thresholds[i])) / (thresholds[i + 1] - thresholds[i]))
  return ['Holz', 'Bronze', 'Silber', 'Gold', 'Platin', 'Diamant'][i] + ' ' + ['III', 'II', 'I'][tier]
}

// Used by the action bar, spellbook, server dispatcher and automated fighters.
export function leagueLock(p, key) {
  if (!p.leagueFighter) return ''
  if (['portal', 'recall', 'disguise', 'light', 'skill.tactics'].includes(key))
    return 'In der Arena nicht verfügbar'
  if (p.leagueSize === 1 && ['aegis', 'chorus', 'N08', 'N15'].includes(key))
    return 'Arena · Nur mit Teammitgliedern'
  return ''
}
