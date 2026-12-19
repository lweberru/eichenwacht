import * as T from './vendor/three.module.min.js'
import { ground } from './relief.js'

// Anchor the prints at the quarry so forward movement passes over them.
export function footprints(scene) {
  const node = new T.Object3D()
  const mat = new T.MeshBasicMaterial({
    color: 0x82ffdb,
    transparent: true,
    opacity: 0.93,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const set = new T.InstancedMesh(new T.CircleGeometry(1, 10), mat, 80)
  const edge = new T.InstancedMesh(
    set.geometry,
    new T.MeshBasicMaterial({
      color: 0x153d39,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    }),
    80,
  )
  edge.visible = false
  edge.frustumCulled = false
  scene.add(edge)
  set.renderOrder = 2
  set.frustumCulled = false
  set.visible = false
  scene.add(set)
  return (p, target, t) => {
    set.visible = edge.visible = !!target
    if (!target) return
    const x = target.x - p.x,
      z = target.z - p.z,
      range = Math.hypot(x, z),
      a = Math.atan2(x, z)
    const dx = Math.sin(a),
      dz = Math.cos(a)
    mat.color.set(target.cache ? 0xffce68 : 0x7affda)
    mat.opacity = 0.93 + 0.06 * Math.sin(t * 4)
    set.count = 0
    function print(x, z, w, h) {
      node.position.set(x, ground(x, z) + 0.105, z)
      node.rotation.set(-Math.PI / 2, a, 0, 'YXZ')
      node.scale.set(w * 1.35 + 0.02, h * 1.35 + 0.02, 1)
      node.updateMatrix()
      edge.setMatrixAt(set.count, node.matrix)
      node.scale.set(w * 1.35, h * 1.35, 1)
      node.updateMatrix()
      set.setMatrixAt(set.count++, node.matrix)
    }
    for (let i = Math.max(1, Math.floor((range - 21) / 1.15)); i * 1.15 < range - 0.48; i++) {
      const side = i % 2 ? 0.13 : -0.13
      const u = target.x - dx * i * 1.15 + dz * side,
        v = target.z - dz * i * 1.15 - dx * side
      print(u, v, 0.095, 0.113)
      for (const toe of [-1, 0, 1]) {
        const f = toe === 0 ? 0.19 : 0.14
        print(u + 0.097 * toe * dz + dx * f, v - 0.097 * toe * dx + dz * f, 0.041, 0.061)
      }
    }
    edge.count = set.count
    edge.instanceMatrix.needsUpdate = set.instanceMatrix.needsUpdate = true
  }
}
