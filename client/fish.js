import * as T from './vendor/three.module.min.js'
import { bank, onPier } from './land.js'
import { depthAt } from './depths.js'

// Ambient swimming fish in rivers, lakes and coastal waters (purely visual).
export function createFishSchool(scene, lite = false) {
  const count = lite ? 12 : 26
  const group = new T.Group()
  const bodyGeo = new T.SphereGeometry(0.11, 8, 6)
  bodyGeo.scale(0.55, 0.65, 2.15)
  const tailGeo = new T.ConeGeometry(0.085, 0.18, 4)
  tailGeo.rotateX(Math.PI / 2)
  const palette = [0x6e95a8, 0x5c8396, 0x86a89a, 0x7a9688]
  const mats = palette.map((c) => new T.MeshStandardMaterial({ color: c, roughness: 0.42, metalness: 0.15 }))
  const fish = []
  for (let i = 0; i < count; i++) {
    const holder = new T.Group()
    const mat = mats[i % mats.length]
    const body = new T.Mesh(bodyGeo, mat)
    const tail = new T.Mesh(tailGeo, mat)
    tail.position.z = -0.24
    holder.add(body, tail)
    holder.visible = false
    group.add(holder)
    fish.push({
      mesh: holder,
      tail,
      cx: 0,
      cz: 0,
      r: 0.9 + (i % 5) * 0.42,
      speed: 0.55 + (i % 7) * 0.12,
      phase: i * 1.37,
      scale: 0.72 + (i % 4) * 0.16,
      dir: i % 2 ? 1 : -1,
      active: false,
    })
  }
  scene.add(group)
  let anchorX = Infinity,
    anchorZ = Infinity
  function seed(p) {
    anchorX = p.x
    anchorZ = p.z
    let placed = 0
    for (let ring = 2; ring <= 30 && placed < count; ring += 2.6) {
      const steps = Math.max(8, Math.round(ring * 1.8))
      for (let j = 0; j < steps && placed < count; j++) {
        const a = (j / steps) * Math.PI * 2 + ring * 0.7
        const x = Math.round((p.x + Math.sin(a) * ring) * 0.5) * 2
        const z = Math.round((p.z + Math.cos(a) * ring) * 0.5) * 2
        if (bank(x, z) < -1.05 && !onPier({ x, z })) {
          const f = fish[placed++]
          f.cx = x
          f.cz = z
          f.r = Math.min(1.8, Math.max(0.45, Math.abs(bank(x, z)) * 0.35))
          f.active = true
          f.mesh.scale.setScalar(f.scale)
          f.mesh.visible = true
        }
      }
    }
    for (let i = placed; i < count; i++) {
      fish[i].active = false
      fish[i].mesh.visible = false
    }
  }
  function update(p, t, hidden) {
    group.visible = !hidden && !p.room && !depthAt(p)
    if (!group.visible) return
    if (Math.hypot(p.x - anchorX, p.z - anchorZ) > 12) seed(p)
    for (const f of fish) {
      if (!f.active) continue
      const angle = f.phase + t * f.speed * f.dir
      const x = f.cx + Math.sin(angle) * f.r
      const z = f.cz + Math.cos(angle) * f.r * 0.78
      if (bank(x, z) >= -0.45) {
        f.mesh.visible = false
        continue
      }
      f.mesh.visible = true
      const vx = Math.cos(angle) * f.r * f.dir
      const vz = -Math.sin(angle) * f.r * 0.78 * f.dir
      f.mesh.position.set(x, -0.14 + 0.03 * Math.sin(t * 2.5 + f.phase), z)
      f.mesh.rotation.y = Math.atan2(vx, vz)
      f.tail.rotation.y = Math.sin(t * 11 + f.phase) * 0.45
    }
  }
  return { update }
}
