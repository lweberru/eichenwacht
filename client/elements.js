export const fieldMagic = {
  fire: { heat: true, r: 1.9 },
  burst: { heat: true, r: 3.5 },
  meteor: { heat: true, r: 5 },
  ice: { r: 4.7, seconds: 60 },
  blizzard: { r: 6.5, seconds: 90 },
}

// A wall spans the tangent to the casting direction. All other fields are discs.
export const zonesOfMagic = {
  firewall: { r: 4, width: 1, heat: true, duration: 10, damage: 9 },
  frostfield: { r: 3.6, seconds: 35, duration: 10, damage: 4, slow: 1250 },
  vortex: { r: 4.2, wind: true, duration: 6, damage: 3 },
  meteors: { r: 4.6, heat: true, duration: 6, damage: 19 },
  hail: { r: 4.4, seconds: 50, duration: 8, damage: 8, slow: 850 },
  trap: { r: 3.4, trigger: 1.15, heat: true, duration: 60, limit: 3, damage: 55 },
}
Object.assign(fieldMagic, zonesOfMagic)
// A team has at most five members. A single frost field lasts less
// than one Groundbreaker cooldown. Share this bound with the shader.
export const maxIceCuts = 8
export const shattered = (o, point) => o.cuts?.some(c =>
  (point.x - c.x) ** 2 + (point.z - c.z) ** 2 <= c.r ** 2)
export function insideField(o, point, def = zonesOfMagic[o.key], padding = 0) {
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
