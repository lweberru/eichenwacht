import { throne } from './crown.js'
import { bank, road } from './land.js'
// Append in a fixed order after the old resource IDs have been assigned.
export function districts(towns, objects, add, dist) {
  const palace = Object.assign(add('palace', throne.x, throne.z, throne.r), {
    title: 'Schloss Abendrot',
  })
  const plans = [
    [21, 'Marktflecken', 0],
    [25, 'Bergdorf', 4],
    [31, 'Hafenstadt', 9],
    [40, 'Königsstadt', 21],
    [18, 'Dorf', 0],
  ]
  for (const [index, t] of towns.entries()) {
    const [r, role, limit] = plans[index],
      old = t.r
    Object.assign(t, { role, r })
    if (index > 0) add('piazza', t.x, t.z).style = index
    let lots = 0
    for (let i = 0; i < 1900 && lots < limit; i++) {
      const a = i * 2.39996323,
        rad = old - 0.4 + (((i * 71) % 113) / 113) * (r - old - 3)
      const p = { x: t.x + Math.sin(a) * rad, z: t.z + Math.cos(a) * rad }
      const style = lots % 5
      const size = [3.45, 2.1, 2.3, 1.8, 3.15][style]
      // Leave a clear approach to the palace gates and through the royal square.
      if (
        index === 3 &&
        p.z >= throne.z &&
        p.z < throne.z + 18 + size &&
        Math.abs(p.x - throne.x) < size + 4.4
      )
        continue
      if (
        bank(p.x, p.z) < size + 1 ||
        road(p.x, p.z) < size - 0.7 ||
        objects.some((o) => dist(o, p) < size + (o.r || 0) + 1.2)
      )
        continue
      const o = add('district', p.x, p.z, size, Math.atan2(t.x - p.x, t.z - p.z))
      o.style = index * 5 + style
      lots++
    }
  }
  return palace
}
