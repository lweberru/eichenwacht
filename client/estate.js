import { hall, innRoom, innLayout, innFor } from './tavern.js'

export const maxHomes = 2
export const blueprints = [
  {
    name: 'Waldhütte',
    w: 5.2,
    d: 4.2,
    beds: 1,
    skills: { craft: 70, wood: 50, smith: 45 },
    cost: { chest: 12, wood: 220, ore: 95, gold: 900, core: 2 },
  },
  {
    name: 'Landhaus',
    w: 7.3,
    d: 5.5,
    beds: 3,
    skills: { craft: 82, wood: 62, smith: 55 },
    cost: { chest: 24, wood: 420, ore: 180, gold: 2100, core: 5 },
  },
  {
    name: 'Gutshaus',
    w: 9.5,
    d: 7,
    beds: 5,
    skills: { craft: 95, wood: 75, smith: 70 },
    cost: { chest: 42, wood: 800, ore: 340, gold: 4500, core: 10 },
  },
]
export const furniture = {
  stove: { name: 'Steinofen', cost: { wood: 18, ore: 36, shard: 8 } },
  bed: { name: 'Bett', cost: { wood: 26, herb: 10, nettle: 6 } },
  table: { name: 'Esstisch mit Stühlen', cost: { wood: 20, ore: 4 } },
  rug: { name: 'Gewebter Teppich', cost: { nettle: 12, rose: 4 } },
  shelf: { name: 'Bücherregal', cost: { wood: 15, gold: 70 } },
  planter: { name: 'Blumenkübel', cost: { wood: 6, sunleaf: 3, rose: 2 } },
}
export const condition = ['Gepflegt', 'Verwittert', 'Beschädigt', 'Baufällig', 'Unbewohnbar']
export const houseCondition = (h) => Math.max(0, Math.min(100, Math.round(100 - (h?.wear || 0) * 25)))
export const week = 7 * 86400000
export const repairCost = { wood: 32, ore: 12 }
export function extension(size, old) {
  const plan = blueprints[size]
  return Object.fromEntries(
    Object.entries(plan.cost).map(([k, n]) => [k, n - (blueprints[old]?.cost[k] || 0)]),
  )
}
export const floorPlan = room => innRoom(room) ? hall : blueprints[room.size]
export function layout(room) {
  if (innRoom(room)) return innLayout(room.x,room.station)
  const { w, d } = blueprints[room.size],
    item = room.items
  const list = [{ type: 'exit', x: room.x, z: d - 0.45, r: 0.55, title: 'Ins Freie' }]
  if (room.royal) return [...list, { type: 'throne', x: room.x, z: -5.68, w: 1.55, d: 0.88 }]
  if (room.venue)
    list.push({ type: 'counter', x: room.x, z: -1.6, w: 2.05, d: 0.53, r: 1.55, title: room.name })
  if (room.stone)
    list.push({
      type: 'guildstone',
      x: room.x + w - 1.05,
      z: 0,
      w: 0.73,
      d: 0.62,
      r: 0.75,
      title: 'Gildenstein · ' + room.stone.name,
    })
  const place = (type, x, z, w, d, key = type) => {
    if (!item[type]) return
    const saved = room.positions?.[key]
    const turn = saved?.turn || 0
    if (turn % 2) [w, d] = [d, w]
    list.push({
      type,
      key,
      x: room.x + (saved?.x ?? x),
      z: saved?.z ?? z,
      w,
      d,
      turn,
      title: furniture[type].name,
      r: 0.7,
    })
  }
  place('rug', 0, 0, 1.825, 2.3)
  place('stove', w - 1.42, 1.3 - d, 1.14, 1.09)
  for (let i = 0; i < item.bed; i++) place('bed', 1.45 - w + i * 2.15, 1.94 - d, 0.94, 1.54, 'bed' + i)
  place('table', Math.min(-2.16, -w * 0.39), d * 0.34, 1.78, 1.05)
  if (room.kind === 'council') {
    for (const side of [-1, 1]) place('shelf', side * (w - 2), -d + 0.7, 1, 0.48, 'archive' + side)
  } else place('shelf', 0.26 * w, -d + 0.7, 1, 0.48)
  place('planter', w - 1, d - 1, 0.55, 0.55)
  return list
}
export function movedPiece(room, piece, { x, z, turn }) {
  const swap = (turn + piece.turn) % 2
  return { ...piece, x: room.x + x, z, turn, w: swap ? piece.d : piece.w, d: swap ? piece.w : piece.d }
}

// Coordinates in the save file are relative to the house. The server may
// allocate a new interior centre when loading a different set of houses.
export function placementError(room, piece, position, occupants = []) {
  const { x, z, turn } = position
  if (
    !piece?.key ||
    !Number.isFinite(x) ||
    !Number.isFinite(z) ||
    !Number.isInteger(turn) ||
    turn < 0 ||
    turn > 3
  )
    return 'Ungültige Möbelposition.'
  const { w, d } = blueprints[room.size]
  const o = movedPiece(room, piece, position)
  if (Math.abs(x) + o.w > w - 0.18 || Math.abs(z) + o.d > d - 0.18) return 'Halte Abstand zu den Wänden.'
  if (piece.type === 'rug') return ''
  if (Math.abs(x) < o.w + 0.35 && z + o.d >= -0.35) return 'Lass den Weg zur Tür frei.'
  // Keep the passage to the guild stone usable, even if it is installed later.
  if ((x + o.w > 0 && Math.abs(z) < o.d + 0.35) || (x + o.w > w - 1.94 && Math.abs(z) < o.d + 0.85))
    return 'Halte den Platz und den Weg zum Gildenstein frei.'
  if (
    layout(room).some(
      (q) =>
        q.key &&
        q.key !== piece.key &&
        q.type !== 'rug' &&
        Math.abs(q.x - o.x) < q.w + o.w + 0.03 &&
        Math.abs(q.z - o.z) < q.d + o.d + 0.03,
    )
  )
    return 'Hier steht schon ein Möbelstück.'
  if (occupants.some((p) => Math.abs(p.x - o.x) < o.w + 0.32 && Math.abs(p.z - o.z) < o.d + 0.32))
    return 'Hier steht eine Figur.'
  return ''
}

export function walkInside(p, dx, dz) {
  const r = p.room,
    { w, d } = floorPlan(r)
  if(innRoom(r)){ innFor(r).move(p,dx,dz,r.x); return 0 }
  const parts = layout(r)
  const allowed = (x, z) =>
    Math.abs(x - r.x) < w - 0.46 &&
    Math.abs(z) < d - 0.46 &&
    !parts.some(
      (o) => o.type === 'roundtable'
        ? Math.hypot(x - o.x, z - o.z) < o.w + 0.24
        : o.type !== 'rug' && o.w && Math.abs(x - o.x) < o.w + 0.24 && Math.abs(z - o.z) < o.d + 0.24,
    )
  const n = Math.ceil(Math.hypot(dx, dz) / 0.15)
  for (let i = 0; i < n; i++) {
    if (allowed(p.x + dx / n, p.z)) p.x += dx / n
    if (allowed(p.x, p.z + dz / n)) p.z += dz / n
  }
  return 0
}
