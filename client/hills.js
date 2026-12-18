import * as T from './vendor/three.module.min.js'
import { ORIGIN } from './land.js'
import { ground } from './relief.js'
import { terrainDetail } from './surfaces.js'

// A small moving window over the full resolution height grid. Sample normals
// across tile boundaries and preserve the original hand-painted map UVs.
const side = 48
export function landTile(x, z, span) {
  const mesh = new T.PlaneGeometry(side, side, side, side).rotateX(-Math.PI / 2)
  const { position, normal, uv } = mesh.attributes
  const center = span === 192 ? 0 : ORIGIN
  for (let i = 0; i < position.count; i++) {
    const u = x + position.getX(i),
      v = z + position.getZ(i)
    const dx = ground(u - 1, v) - ground(u + 1, v),
      dz = ground(u, v - 1) - ground(u, v + 1)
    const r = Math.hypot(dx, 2, dz)
    position.setY(i, ground(u, v))
    normal.setXYZ(i, dx / r, 2 / r, dz / r)
    uv.setXY(i, 0.5 + (u - center) / span, 0.5 - (v - center) / span)
  }
  return mesh
}
export function landscape(scene) {
  const material = (name, span) => {
    const map = new T.TextureLoader().load('./art/' + name + '.webp')
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const mat = new T.MeshLambertMaterial({ map, transparent: span === 192 })
    terrainDetail(mat, span, span === 192)
    return mat
  }
  const outer = material('outlands', 1152),
    inner = material('land', 192)
  const visible = new Map()
  let tile
  return (p, range) => {
    const i = Math.floor(p.x / side),
      j = Math.floor(p.z / side),
      r = Math.max(2, Math.ceil(range / side))
    const next = i + ',' + j + ',' + r
    if (next === tile) return
    tile = next
    const keep = new Set()
    for (let a = i - r; a <= i + r; a++)
      for (let b = j - r; b <= j + r; b++) {
        const x = (a + 0.5) * side,
          z = (b + 0.5) * side
        if (Math.max(Math.abs(x - ORIGIN), Math.abs(z - ORIGIN)) > 576) continue
        for (const span of [1152, 192]) {
          if (span === 192 && Math.max(Math.abs(x), Math.abs(z)) > 96) continue
          const id = [x, z, span].join(',')
          keep.add(id)
          if (visible.has(id)) continue
          const m = new T.Mesh(landTile(x, z, span), span === 192 ? inner : outer)
          m.position.set(x, span === 192 ? 0 : -0.018, z)
          m.receiveShadow = true
          if (span === 192) m.renderOrder = -2
          scene.add(m)
          visible.set(id, m)
        }
      }
    for (const [id, m] of visible)
      if (!keep.has(id)) {
        scene.remove(m)
        m.geometry.dispose()
        visible.delete(id)
      }
  }
}
