import { ground } from './relief.js'

// A field is axis aligned and 3.2 m wide. Cut each furrow along the very
// same metre grid and NE–SW diagonals as landTile, including partial cells.
export function furrow(o, row, triangle) {
  const x0 = o.x - 1.6 + row * 0.32,
    x1 = x0 + 0.32
  const z0 = o.z - 1.6,
    z1 = o.z + 1.6
  const base = ground(o.x, o.z)
  const point = (x, z) => [x - o.x, ground(x, z) - base + 0.026, z - o.z]
  for (let x = x0; x < x1;) {
    const next = Math.min(x1, Math.floor(x) + 1)
    for (let z = z0; z < z1;) {
      const end = Math.min(z1, Math.floor(z) + 1)
      const diag = Math.floor(x) + Math.floor(z) + 1
      const corners = [
        [x, z],
        [x, end],
        [next, end],
        [next, z],
      ]
      for (const sign of [-1, 1]) {
        const poly = []
        for (let i = 0; i < 4; i++) {
          const [u, v] = corners[i],
            [a, b] = corners[(i + 1) % 4]
          const d = u + v - diag,
            f = a + b - diag
          if (sign * d >= 0) poly.push(point(u, v))
          if (d * f < 0) poly.push(point(u === a ? u : diag - v, v === b ? v : diag - u))
        }
        for (let i = 2; i < poly.length; i++) triangle(poly[0], poly[i - 1], poly[i])
      }
      z = end
    }
    x = next
  }
}

// Reuse the same grain geometry on all level plots.
export function fieldKey(o) {
  const h = ground(o.x, o.z)
  for (let x = Math.floor(o.x - 1.6); x <= Math.ceil(o.x + 1.6); x++)
    for (let z = Math.floor(o.z - 1.6); z <= Math.ceil(o.z + 1.6); z++)
      if (ground(x, z) !== h) return o.x + '/' + o.z
  return 'level'
}
