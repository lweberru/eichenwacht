import { ground } from './relief.js'
import * as T from './vendor/three.module.min.js'
import { depthAt } from './depths.js'

// Reuse the ring geometry, including the translucent warning and expanding countdown.
export function warnings(scene) {
  const groups = []
  function make() {
    const group = new T.Group()
    const ring = (inner, outer, opacity, y) => {
      const m = new T.Mesh(
        new T.RingGeometry(inner, outer, 64),
        new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, side: T.DoubleSide }),
      )
      m.rotation.x = -Math.PI / 2
      m.position.y = y
      group.add(m)
      return m
    }
    group.rings = [ring(0.03, 1, 0.28, 0.036), ring(0.94, 1, 0.97, 0.061), ring(0.955, 1, 0.95, 0.077)]
    scene.add(group)
    return group
  }
  return (state) => {
    let count = 0
    function mark(x, z, r, color, t) {
      const i = count++,
        group = (groups[i] ??= make())
      group.visible = true
      group.position.set(x, ground(x, z), z)
      group.scale.set(r, 1, r)
      const [disc, rim, inner] = group.rings
      rim.material.color.set(color)
      disc.material.color.set(color)
      disc.material.opacity = t === null ? 0.09 : 0.21 + 0.21 * t
      rim.material.opacity = t === null ? 0.46 : 1
      inner.visible = t !== null
      if (inner.visible) inner.scale.setScalar(t)
    }
    const d = depthAt(state.me)
    if (d) {
      const trapColor =
        d.theme === 'cavern' ? 0x38e59a : d.theme === 'astral' ? 0xc88cff : d.ice ? 0x53cdff : 0xff9a34
      for (const [x, z] of d.traps) mark(x + d.x, z, 1.52, trapColor, null)
    }
    for (const o of state.warnings || [])
      mark(
        o.x,
        o.z,
        o.r,
        o.ice ? 0x00bfff : o.tech === 'roar' ? 0xffc42c : 0xff391e,
        Math.max(0.05, 1 - (o.until - state.now) / o.delay),
      )
    for (let i = count; i < groups.length; i++) groups[i].visible = false
  }
}
