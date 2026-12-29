import * as T from './vendor/three.module.min.js'
import { ground } from './relief.js'

// Anchor the prints at the quarry so forward movement passes over them.
export function footprints(scene) {
  const node = new T.Object3D()
  const tracks = grazingTracks(scene)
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
    tracks(target)
    set.visible = edge.visible = !!target && !target.prints
    if (!set.visible) return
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

// Hooves open to the rear. A single instanced mesh follows the local slope.
function grazingTracks(scene) {
  const shape = new T.Shape()
  shape.absellipse(0,0,.135,.17,-.55,Math.PI+.55,false)
  shape.absellipse(0,0,.072,.10,Math.PI+.55,-.55,true)
  shape.closePath()
  const hoof = new T.ShapeGeometry(shape,7)
  const pad = new T.CircleGeometry(1,9)
  const mat = new T.MeshBasicMaterial({ transparent:true, depthWrite:false, side:T.DoubleSide })
  const mesh = new T.InstancedMesh(hoof,mat,44*4)
  mesh.frustumCulled = mesh.visible = false
  mesh.renderOrder = 2
  scene.add(mesh)
  const node = new T.Object3D(), normal = new T.Vector3(), forward = new T.Vector3()
  let previous
  return target => {
    mesh.visible = !!target?.prints?.length
    if (!mesh.visible) { previous = null; return }
    if (previous && previous.paw === target.paw && previous.skill === target.skill &&
        previous.prints.length === target.prints.length && target.prints.every(([x,z,a],i) => {
          const old = previous.prints[i]
          return old[0]===x && old[1]===z && old[2]===a
        })) return
    previous = target
    mesh.geometry = target.paw ? pad : hoof
    mat.opacity = .44 + .0054*target.skill
    mat.color.set(0xffcc79).lerp(new T.Color(0x67ffda),target.skill/100)
    mesh.count = 0
    function stamp(x,z,a,w,h) {
      normal.set(ground(x-.12,z)-ground(x+.12,z),.24,ground(x,z-.12)-ground(x,z+.12)).normalize()
      node.position.set(x,ground(x,z)+.043,z)
      node.up.set(Math.sin(a),0,Math.cos(a))
      node.lookAt(forward.copy(node.position).add(normal))
      node.scale.set(w,h,1)
      node.updateMatrix()
      mesh.setMatrixAt(mesh.count++,node.matrix)
    }
    for (const [u,v,yaw] of target.prints) {
      const a = yaw/100, dx = Math.sin(a), dz = Math.cos(a)
      for (const side of [-1,1]) {
        const x = u/10+side*(.14*dz+.24*dx), z = v/10+side*(.24*dz-.14*dx)
        if (!target.paw) stamp(x,z,a,1,1)
        else if (side===1) {
          stamp(x,z,a,.105,.087)
          for(const j of [-1,0,1]) {
            const f = j ? .106 : .15
            stamp(x+dx*f+dz*j*.09,z+dz*f-dx*j*.09,a,.038,.053)
          }
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}
