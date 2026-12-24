import * as T from './vendor/three.module.min.js'

// One draw for all ground markers, one for dust and light together.
function batch(scene, geometry, material, capacity) {
  const mesh = new T.InstancedMesh(geometry, material, capacity)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  const pose = new T.Object3D()
  const color = new T.Color()
  return {
    add(at, size, tint, intensity, camera, dx = 0, dy = 0.1, dz = 0) {
      if (mesh.count === capacity) return
      pose.position.set(at.x + dx, at.y + dy, at.z + dz)
      if (camera) pose.quaternion.copy(camera.quaternion)
      else pose.rotation.x = -Math.PI / 2
      pose.scale.setScalar(size)
      pose.updateMatrix()
      mesh.setMatrixAt(mesh.count, pose.matrix)
      mesh.setColorAt(mesh.count++, color.setHex(tint).multiplyScalar(intensity))
    },
    begin() { mesh.count = 0 },
    end() {
      mesh.visible = mesh.count > 0
      if (mesh.visible) {
        mesh.instanceMatrix.needsUpdate = true
        mesh.instanceColor.needsUpdate = true
      }
    },
  }
}

export function martialFX(scene, actors, glow, camera) {
  const material = { transparent: true, depthWrite: false }
  const rings = batch(scene, new T.RingGeometry(0.94, 1, 48), new T.MeshBasicMaterial(material), 128)
  const lights = batch(scene, new T.PlaneGeometry(), new T.MeshBasicMaterial({
    ...material, map: glow, blending: T.AdditiveBlending,
  }), 448)
  return (actions, clock) => {
    rings.begin()
    lights.begin()
    for (const a of actions || []) {
      const actor = actors.get(a.from), target = actors.get(a.to)
      const t = Math.max(0, Math.min(1, (clock - a.at) / (a.until - a.at)))
      if (a.id === 'F12') {
        if (target?.visible) {
          rings.add(target.position, 0.68, 0xff5233, 0.95)
          rings.add(target.position, 1.65 - t * 0.97, 0xffc15c, 1)
        }
        if (actor?.visible && actor.weaponTip) {
          const tip = actor.weaponTip()
          lights.add(tip, 0.35 + t * 1.3, 0x36d5fc, 0.75, camera, 0, 0)
          lights.add(tip, 0.18 + t * 0.45, 0xfff9cd, 1, camera, 0, 0)
        }
      } else if (a.id === 'N03' && actor?.visible) {
        const yaw = actor.rotation.y
        for (let i = 0; i < 7; i++) {
          const d = (i + 1) * 0.36 * t
          lights.add(actor.position, 0.45 + d * 0.48, 0xebbf8b, 0.76 - i * 0.09, camera,
            -Math.sin(yaw) * d - 0.14 * Math.cos(i * 4), 0.16 + d * 0.19,
            -Math.cos(yaw) * d - 0.14 * Math.sin(i * 4))
        }
        rings.add(actor.position, 0.35 + t * 0.6, 0xffd78e, 0.85)
      }
    }
    rings.end()
    lights.end()
  }
}
