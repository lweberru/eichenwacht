import * as T from './vendor/three.module.min.js'

// One reusable float and a sagging line for the local angler.
export function fishingFloat(scene) {
  const marker = new T.Group()
  const bob = new T.Mesh(
    new T.SphereGeometry(0.11, 12, 8),
    new T.MeshStandardMaterial({ color: 0xff5523, emissive: 0x9f2904 }),
  )
  bob.scale.y = 1.5
  const stem = new T.Mesh(
    new T.CylinderGeometry(0.026, 0.034, 0.32, 8),
    new T.MeshBasicMaterial({ color: 0xffeda0 }),
  )
  stem.position.y = 0.2
  bob.add(stem)
  const ripple = new T.Mesh(
    new T.RingGeometry(0.91, 1, 40),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide }),
  )
  ripple.rotation.x = -Math.PI / 2
  marker.add(bob, ripple)
  const cord = new T.Line(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({ color: 0xffefbf, transparent: true, opacity: 0.73 }),
  )
  const path = new T.BufferAttribute(new Float32Array(13 * 3), 3)
  cord.geometry.setAttribute('position', path)
  cord.frustumCulled = false
  scene.add(marker, cord)
  return (work, now, actor, eyes) => {
    cord.visible = marker.visible = false
    if (work?.kind !== 'fish' || actor?.weapon !== 'rod' || !actor.weaponTip) return
    const age = (now - work.castAt) / 1000
    if (age < 0.32) return
    const bite = now >= work.biteAt
    const tip = actor.weaponTip()
    const fling = Math.min(1, (age - 0.32) / 0.5)
    marker.visible = true
    marker.position.set(work.x + 4.1 * Math.sin(work.a), 0.065, work.z + 4.1 * Math.cos(work.a))
    marker.position.lerp(tip, 1 - fling)
    marker.position.y += Math.sin(Math.PI * fling) * 0.68
    bob.position.y = bite ? -0.09 + 0.1 * Math.sin(age * 19) : 0.025 * Math.cos(age * 4)
    ripple.visible = fling >= 1
    const phase = (age * (bite ? 2.45 : 0.73)) % 1
    ripple.scale.setScalar(0.14 + (bite ? 0.83 : 0.44) * phase)
    ripple.material.opacity = (bite ? 0.94 : 0.52) * (1 - phase)
    ripple.material.color.setHex(bite ? 0xffdb73 : 0xd9ffff)
    if (eyes) return
    cord.visible = true
    const end = marker.position
    for (let i = 0; i < path.count; i++) {
      const u = i / (path.count - 1)
      path.setXYZ(
        i,
        tip.x + (end.x - tip.x) * u,
        tip.y + (end.y - tip.y) * u - 0.18 * Math.sin(Math.PI * u),
        tip.z + (end.z - tip.z) * u,
      )
    }
    path.needsUpdate = true
  }
}
