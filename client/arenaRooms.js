// Fixed metre coordinates outside land, interiors and dungeon floors. Matches
// can share coordinates because each has a private combat simulation.
// The outline and collision rectangles share the same 64 m square and
// two exterior 8 m squares. Each mouth is a single 8 m wide gate.
export const courtHalf = 32,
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
export const brook = { half: 4, bridge: 16, span: 6 }
export const pit = { half: 24, run: 4, width: 8, depth: 1.6 }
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
    0xe9d6ac,
    0xa57e60,
    0x234f74,
    [
      [-14, -10, 1.15, 1.15],
      [-14, 10, 1.15, 1.15],
    ],
  ],
  ['Frostfeste', 0xb9a17c, 0x655946, 0x236756, []],
  ['Sonnengrube', 0xb59c6a, 0x886547, 0x28786b, []],
  [
    'Gebrochenes Siegel',
    0x665f71,
    0x383344,
    0xac643b,
    [-1, 1].flatMap((d) => [
      [-16, 14 * d, 5.2, 1.3],
      [-20, 9.4 * d, 1.2, 3.3],
    ]),
  ],
].map(([name, stone, wall, trim, plan], id) => {
  const x = 4000 + id * 100,
    z = 300
  const blocks = plan.flatMap(([u, v, hx, hz]) =>
    (u || v ? [1, -1] : [1]).map((d) => ({ x: x + u * d, z: z + v * d, hx, hz })),
  )
  if (id === 0) blocks.push({ x, z, r: fountain })
  // Water guides dry routes. Only the retaining walls block movement.
  if (id === 1) {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) blocks.push({ x: x + 16 * i, z: z + 8 * j, r: 1.28, tree: true })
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
        const corner = half + (courtHalf - half) / 2
        blocks.push({ x: x + s * corner, z: z + j * corner, hx: 1.25, hz: 1.25, pillar: true })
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
  return { id, name, stone, wall, trim, x, z, r: endWall + 1, blocks, solids: blocks.filter(o => !o.water) }
})
// Training is never part of ranked map rotation.
export const yardRoom={id:4,x:4400,z:300,r:16,blocks:[],solids:[],name:'Kampfakademie',stone:0xc19661,wall:0x71472e,trim:0x14505a}
export const combatRooms=[...rooms,yardRoom]
export function roomAt(p) {
  if(Math.abs(p.x-yardRoom.x)<20 && Math.abs(p.z-yardRoom.z)<20)return yardRoom
  if (p.x < rooms[0].x - endWall || p.x > rooms.at(-1).x + endWall || Math.abs(p.z - 300) > courtHalf) return
  const room = rooms[Math.round((p.x - 4000) / 100)]
  if (room && Math.abs(room.x - p.x) <= endWall) return room
}
export function brookDepth(x, z) {
  const offset = Math.abs(z - rooms[1].z)
  if (offset > courtHalf) return 0
  return Math.max(0, Math.min(brook.half - Math.abs(x - rooms[1].x), Math.abs(offset - brook.bridge) - brook.span))
}
export function inBrook(p) {
  return brookDepth(p.x, p.z) > 0
}
export function fits(room, p, r = 0.32) {
  if(room===yardRoom)return Math.hypot(p.x-room.x,p.z-room.z)<=room.r-r-.15
  return (
    Math.abs(p.x - room.x) <= endWall - r &&
    Math.abs(p.z - room.z) <= courtHalf - r &&
    room.solids.every((o) =>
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
