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
// Coordinates relative to the centre. Runs, terrain and colliders use the same dimensions.
export const brook = { half: 2, bridge: 8, span: 3 }
export const pit = { half: 12, run: 2, width: 4, depth: 1.6 }
export const fountain = 1.55
export function pitHeight(u, v) {
  const d = Math.max(Math.abs(u), Math.abs(v))
  if (d <= pit.half) return -pit.depth
  if (Math.min(Math.abs(u), Math.abs(v)) > pit.width / 2 || d >= pit.half + pit.run) return 0
  return -pit.depth * (1 - (d - pit.half) / pit.run)
}
// The lip can hide a fighter directly below it. A shot along a ramp
// stays clear. Check only the slope discontinuities, not a raymarch.
export function abovePit(room, a, b) {
  const x = a.x - room.x,
    z = a.z - room.z,
    dx = b.x - a.x,
    dz = b.z - a.z
  const y = pitHeight(x, z) + 1.2,
    dy = pitHeight(x + dx, z + dz) + 1.2 - y
  if (y > 0 && y + dy > 0) return true
  const blocked = (t) => {
    if (!(t > 0 && t < 1) || y + t * dy > 0) return false
    const u = Math.abs(x + dx * t),
      v = Math.abs(z + dz * t)
    return Math.max(u, v) >= pit.half - 1e-6 && Math.min(u, v) >= pit.width / 2 - 1e-6
  }
  for (const s of [-1, 1])
    for (const k of [pit.half, pit.width / 2]) {
      if ((dx && blocked((s * k - x) / dx)) || (dz && blocked((s * k - z) / dz))) return false
    }
  return true
}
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
  ['Frostfeste', 0x9eb7c7, 0x536879, 0x35485d, []],
  ['Sonnengrube', 0xefca8a, 0xb5774a, 0x197c82, []],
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
  if (id === 0) blocks.push({ x, z, r: fountain })
  // Water and retaining walls constrain feet, but are not tall stone cover.
  if (id === 1) {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) blocks.push({ x: x + 8 * i, z: z + 4 * j, r: 1.28, tree: true })
    const inner = brook.bridge - brook.span,
      outer = brook.bridge + brook.span
    blocks.push({ x, z, hx: brook.half, hz: inner, water: true })
    for (const s of [-1, 1])
      blocks.push({
        x,
        z: z + (s * (outer + courtHalf)) / 2,
        hx: brook.half,
        hz: (courtHalf - outer) / 2,
        water: true,
      })
  }
  if (id === 2) {
    const { half, run, width } = pit
    for (const s of [-1, 1])
      for (const j of [-1, 1]) {
        const pair = (u, v, hx, hz) => {
          blocks.push(
            { x: x + s * u, z: z + j * v, hx, hz, rim: true },
            { x: x + s * v, z: z + j * u, hx: hz, hz: hx, rim: true },
          )
        }
        pair(half, (half + width / 2) / 2, 0.12, (half - width / 2) / 2)
        pair(half + run / 2, width / 2, run / 2, 0.12)
      }
  }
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
    room.blocks.every((o) =>
      o.r
        ? Math.hypot(p.x - o.x, p.z - o.z) >= o.r + r
        : Math.abs(p.x - o.x) >= o.hx + r || Math.abs(p.z - o.z) >= o.hz + r,
    )
  )
}
export function crosses(o, a, b, r = 0) {
  if (o.r) {
    const dx = b.x - a.x,
      dz = b.z - a.z
    const t = Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / (dx * dx + dz * dz || 1)))
    return (a.x + t * dx - o.x) ** 2 + (a.z + t * dz - o.z) ** 2 <= (o.r + r) ** 2
  }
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
