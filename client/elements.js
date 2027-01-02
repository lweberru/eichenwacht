export const fieldMagic = {
  fire: { heat: true, r: 1.9 },
  burst: { heat: true, r: 3.5 },
  meteor: { heat: true, r: 5 },
  ice: { r: 4.7, seconds: 60 },
  blizzard: { r: 6.5, seconds: 90 },
}

// A wall spans the tangent to the casting direction. All other fields are discs.
export const zonesOfMagic = {
  firewall: { r: 6, width: 1.6, grow: 400, heat: true, duration: 10, damage: 9 },
  frostfield: { r: 5.4, grow: 420, seconds: 35, duration: 10, damage: 4, slow: 1250 },
  vortex: { r: 4.2, grow: 350, wind: true, duration: 6, damage: 3 },
  meteors: { burstPvp: true, r: 4.6, grow: 400, heat: true, duration: 6, damage: 19 },
  hail: { r: 6, grow: 450, seconds: 50, duration: 8, damage: 8, slow: 850 },
  trap: { r: 3.4, trigger: 1.15, heat: true, duration: 60, limit: 3, damage: 55 },
}
Object.assign(fieldMagic, zonesOfMagic)
// Chain Lightning jumps between targets. It has no ground impact.
export const groundArea = key => Object.hasOwn(zonesOfMagic, key) ||
  key === 'burst' || key === 'blizzard' || key === 'meteor'
// A team has at most five members. A single frost field lasts less
// than one Groundbreaker cooldown. Share this bound with the shader.
export const maxIceCuts = 8
export const shattered = (o, point) => o.cuts?.some(c =>
  (point.x - c.x) ** 2 + (point.z - c.z) ** 2 <= c.r ** 2)
// Old snapshots, runes and armed traps keep their original, instantaneous geometry.
export function spread(o, now) {
  if (!o.grow) return 1
  const t = Math.max(0, Math.min(1, (now - o.start) / o.grow))
  return 0.2 + 0.8 * t * (2 - t)
}
export function footprint(o, now) {
  const size = spread(o, now)
  return size === 1 ? o : { ...o, r: o.r * size, width: o.width && o.width * size }
}
export function insideField(o, point, def = o.r ? o : zonesOfMagic[o.key], padding = 0) {
  if (shattered(o, point)) return false
  const x = point.x - o.x,
    z = point.z - o.z
  if (!def.width) return x * x + z * z <= (def.r + padding) ** 2
  const c = Math.cos(o.a),
    s = Math.sin(o.a)
  const along = Math.max(0, Math.abs(x * c - z * s) - def.r)
  const across = Math.max(0, Math.abs(x * s + z * c) - def.width)
  return along * along + across * across <= padding * padding
}
