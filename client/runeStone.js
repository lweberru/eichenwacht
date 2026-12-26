import * as T from './vendor/three.module.min.js'
import { qualities } from './gear.js'

// A bevelled setting and a separate raised inscription on both faces.
// Paths in runeLore use only absolute, straight segments.
export function runeStone({ tier, path }) {
  const group = new T.Group()
  const color = new T.Color(qualities[tier].color)
  const rim = new T.MeshStandardMaterial({ color, metalness: 0.63, roughness: 0.27 })
  const ink = new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.42 + tier * 0.12 })
  const stone = new T.MeshStandardMaterial({
    color: color.clone().multiplyScalar(0.16),
    metalness: 0.24,
    roughness: 0.37,
  })
  function add(g, m) {
    group.add(new T.Mesh(g, m))
  }
  const n = 6 + tier * 2
  const facet = (r, d, z = 0) =>
    new T.CylinderGeometry(r, r, d, n)
      .rotateX(Math.PI / 2)
      .scale(0.82, 1, 1)
      .translate(0, 0, z)
  add(facet(1.4, 0.29), rim)
  add(facet(1.32, 0.37), stone)
  add(facet(1.24, 0.39), rim)
  add(facet(1.19, 0.43), stone)
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n
    add(
      new T.OctahedronGeometry(0.073 + tier * 0.013).translate(Math.sin(a) * 1.088, Math.cos(a) * 1.324, 0),
      ink,
    )
  }
  const segments = path.match(/[MLHVZ]|\d+/g)
  let mode, x, y, start
  for (let i = 0; i < segments.length;) {
    if (/[MLHVZ]/.test(segments[i])) mode = segments[i++]
    const [u, v] =
      mode === 'Z'
        ? start
        : [mode === 'V' ? x : Number(segments[i++]), mode === 'H' ? y : Number(segments[i++])]
    if (mode === 'M') {
      start = [u, v]
      mode = 'L'
    } else
      for (const side of [-1, 1]) {
        const from = new T.Vector3((x - 6) * side * 0.086, (10 - y) * 0.086, 0.226 * side)
        const to = new T.Vector3((u - 6) * side * 0.086, (10 - v) * 0.086, 0.226 * side)
        const line = new T.LineCurve3(from, to)
        add(new T.TubeGeometry(line, 1, 0.066, 8), ink)
        for (const p of [from, to]) add(new T.IcosahedronGeometry(0.067, 1).translate(...p.toArray()), ink)
      }
    x = u
    y = v
  }
  return group
}
