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
export const week = 7 * 86400000
export const repairCost = { wood: 32, ore: 12 }
export function extension(size, old) {
  const plan = blueprints[size]
  return Object.fromEntries(
    Object.entries(plan.cost).map(([k, n]) => [k, n - (blueprints[old]?.cost[k] || 0)]),
  )
}
export function layout(room) {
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
  const place = (type, x, z, w, d) => {
    if (item[type]) list.push({ type, x: x + room.x, z, w, d, title: furniture[type].name, r: 0.7 })
  }
  place('stove', w - 1.42, 1.05 - d, 1.04, 0.8)
  for (let i = 0; i < item.bed; i++) place('bed', 1.45 - w + i * 2.15, 1.94 - d, 0.81, 1.49)
  place('table', -w * 0.39, d * 0.34, 1.68, 1.05)
  place('shelf', 0.26 * w, -d + 0.54, 1, 0.48)
  place('planter', w - 1, d - 1, 0.55, 0.55)
  return list
}
export function walkInside(p, dx, dz) {
  const r = p.room,
    { w, d } = blueprints[r.size]
  const parts = layout(r)
  const allowed = (x, z) =>
    Math.abs(x - r.x) < w - 0.46 &&
    Math.abs(z) < d - 0.46 &&
    !parts.some((o) => o.w && Math.abs(x - o.x) < o.w + 0.24 && Math.abs(z - o.z) < o.d + 0.24)
  const n = Math.ceil(Math.hypot(dx, dz) / 0.15)
  for (let i = 0; i < n; i++) {
    if (allowed(p.x + dx / n, p.z)) p.x += dx / n
    if (allowed(p.x, p.z + dz / n)) p.z += dz / n
  }
  return 0
}
