import * as T from './vendor/three.module.min.js'
import { bank, onPier } from './land.js'
import { depthAt } from './depths.js'

// Ambient swimming fish breaking the opaque water surface in rivers, lakes and the sea.
export function createFishSchool(scene, lite = false) {
  const count = lite ? 8 : 18
  const group = new T.Group()
  const bodyGeo = new T.SphereGeometry(0.145, 9, 7)
  bodyGeo.scale(0.54, 0.72, 2.25)
  const finGeo = new T.ConeGeometry(0.065, 0.16, 4)
  finGeo.rotateX(-0.35)
  const tailGeo = new T.ConeGeometry(0.105, 0.24, 4)
  tailGeo.rotateX(Math.PI / 2)
  const ringGeo = new T.RingGeometry(0.14, 0.24, 14)
  ringGeo.rotateX(-Math.PI / 2)
  const palette = [0x82b4c9, 0x6ea0b5, 0x9bc4b0, 0xd8b97c]
  const mats = palette.map(
    (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0.22 }),
  )
  const ringMat = new T.MeshBasicMaterial({
    color: 0xdff6ff,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  })
  const fish = []
  for (let i = 0; i < count; i++) {
    const holder = new T.Group()
    const mat = mats[i % mats.length]
    const body = new T.Mesh(bodyGeo, mat)
    const fin = new T.Mesh(finGeo, mat)
    fin.position.set(0, 0.12, -0.02)
    const tail = new T.Mesh(tailGeo, mat)
    tail.position.z = -0.34
    const ring = new T.Mesh(ringGeo, ringMat)
    ring.position.y = -0.02
    holder.add(body, fin, tail, ring)
    holder.visible = false
    group.add(holder)
    fish.push({
      mesh: holder,
      body,
      fin,
      tail,
      ring,
      cx: 0,
      cz: 0,
      r: 0.75 + (i % 5) * 0.35,
      speed: 0.62 + (i % 7) * 0.12,
      phase: i * 1.43,
      scale: 0.4 + (i % 4) * 0.08,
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
    for (let ring = 3; ring <= 36 && placed < count; ring += 3.2) {
      const steps = Math.max(8, Math.round(ring * 1.4))
      for (let j = 0; j < steps && placed < count; j++) {
        const a = (j / steps) * Math.PI * 2 + ring * 0.65
        const x = Math.round((p.x + Math.sin(a) * ring) * 0.5) * 2
        const z = Math.round((p.z + Math.cos(a) * ring) * 0.5) * 2
        if (bank(x, z) < -0.55 && !onPier({ x, z })) {
          const f = fish[placed++]
          f.cx = x
          f.cz = z
          f.r = Math.min(2.0, Math.max(0.35, Math.abs(bank(x, z)) * 0.34))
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
    if (Math.hypot(p.x - anchorX, p.z - anchorZ) > 10) seed(p)
    for (const f of fish) {
      if (!f.active) continue
      const angle = f.phase + t * f.speed * f.dir
      const x = f.cx + Math.sin(angle) * f.r
      const z = f.cz + Math.cos(angle) * f.r * 0.8
      if (bank(x, z) >= -0.3) {
        f.mesh.visible = false
        continue
      }
      f.mesh.visible = true
      const vx = Math.cos(angle) * f.r * f.dir
      const vz = -Math.sin(angle) * f.r * 0.8 * f.dir
      const hop = Math.pow(Math.max(0, Math.sin(t * 0.55 + f.phase * 2.1)), 14) * 0.18
      const surfaceY = 0.048 + 0.012 * Math.sin(t * 2.8 + f.phase)
      f.mesh.position.set(x, surfaceY + hop, z)
      f.mesh.rotation.y = Math.atan2(vx, vz)
      f.body.rotation.x = hop > 0.015 ? -Math.cos(t * 0.55 + f.phase * 2.1) * 0.4 : 0
      f.tail.rotation.y = Math.sin(t * 11.5 + f.phase) * 0.48
      f.ring.position.y = (0.038 - (surfaceY + hop)) / f.scale
      const pulse = 0.85 + 0.4 * ((t * 0.9 + f.phase) % 1)
      f.ring.scale.setScalar(pulse)
    }
  }
  return { update }
}
