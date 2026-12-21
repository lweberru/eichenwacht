import { ground } from './relief.js'
import * as T from './vendor/three.module.min.js'
import { depthAt } from './depths.js'

function sectorGeometry(arc, inner = 0, outer = 1, segments = 28) {
  const positions = []
  const start = -arc / 2
  for (let i = 0; i < segments; i++) {
    const a0 = start + (arc * i) / segments
    const a1 = start + (arc * (i + 1)) / segments
    const s0 = Math.sin(a0),
      c0 = Math.cos(a0),
      s1 = Math.sin(a1),
      c1 = Math.cos(a1)
    if (inner <= 0.001) {
      positions.push(0, 0, 0, s0 * outer, 0, c0 * outer, s1 * outer, 0, c1 * outer)
    } else {
      positions.push(
        s0 * inner,
        0,
        c0 * inner,
        s0 * outer,
        0,
        c0 * outer,
        s1 * outer,
        0,
        c1 * outer,
        s0 * inner,
        0,
        c0 * inner,
        s1 * outer,
        0,
        c1 * outer,
        s1 * inner,
        0,
        c1 * inner,
      )
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  return geo
}

// Reuse circle, cone and line telegraph meshes, each with a translucent danger zone and filling countdown.
export function warnings(scene) {
  const circles = []
  const cones = []
  const lines = []

  function makeCircle() {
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

  function makeCone(arc) {
    const group = new T.Group()
    const mat = (opacity) =>
      new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, side: T.DoubleSide })
    const fill = new T.Mesh(sectorGeometry(arc, 0, 1), mat(0.24))
    fill.position.y = 0.042
    const rim = new T.Mesh(sectorGeometry(arc, 0.93, 1), mat(0.96))
    rim.position.y = 0.064
    const pulse = new T.Mesh(sectorGeometry(arc, 0, 1), mat(0.42))
    pulse.position.y = 0.076
    group.add(fill, rim, pulse)
    group.parts = [fill, rim, pulse]
    group.arc = arc
    scene.add(group)
    return group
  }

  function makeLine() {
    const group = new T.Group()
    const plane = (opacity, y) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(1, 1),
        new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, side: T.DoubleSide }),
      )
      m.rotation.x = -Math.PI / 2
      m.position.y = y
      group.add(m)
      return m
    }
    const base = plane(0.22, 0.042)
    const fill = plane(0.44, 0.064)
    const left = plane(0.96, 0.076)
    const right = plane(0.96, 0.076)
    const front = plane(0.98, 0.078)
    group.parts = [base, fill, left, right, front]
    scene.add(group)
    return group
  }

  return (state) => {
    let cCount = 0,
      kCount = 0,
      lCount = 0

    function markCircle(x, z, r, color, t) {
      const i = cCount++,
        group = (circles[i] ??= makeCircle())
      group.visible = true
      group.position.set(x, ground(x, z), z)
      group.scale.set(r, 1, r)
      const [disc, rim, inner] = group.rings
      rim.material.color.set(color)
      disc.material.color.set(color)
      inner.material.color.set(color)
      disc.material.opacity = t === null ? 0.09 : 0.21 + 0.21 * t
      rim.material.opacity = t === null ? 0.46 : 1
      inner.visible = t !== null
      if (inner.visible) inner.scale.setScalar(t)
    }

    function markCone(x, z, a, r, arc, color, t) {
      const i = kCount++
      let group = cones[i]
      if (!group || Math.abs(group.arc - arc) > 0.05) {
        if (group) scene.remove(group)
        group = cones[i] = makeCone(arc)
      }
      group.visible = true
      group.position.set(x, ground(x, z), z)
      group.rotation.y = a || 0
      group.scale.set(r, 1, r)
      const [fill, rim, pulse] = group.parts
      fill.material.color.set(color)
      rim.material.color.set(color)
      pulse.material.color.set(color)
      fill.material.opacity = 0.16 + 0.18 * t
      pulse.material.opacity = 0.26 + 0.34 * t
      pulse.scale.set(t, 1, t)
    }

    function markLine(x, z, a, length, width, color, t) {
      const i = lCount++,
        group = (lines[i] ??= makeLine())
      group.visible = true
      group.position.set(x, ground(x, z), z)
      group.rotation.y = a || 0
      const [base, fill, left, right, front] = group.parts
      for (const m of group.parts) m.material.color.set(color)
      base.scale.set(width, length, 1)
      base.position.set(0, 0.042, length / 2)
      base.material.opacity = 0.16 + 0.16 * t
      const done = Math.max(0.06, length * t)
      fill.scale.set(width * 0.92, done, 1)
      fill.position.set(0, 0.064, done / 2)
      fill.material.opacity = 0.26 + 0.36 * t
      const edge = 0.11
      left.scale.set(edge, length, 1)
      left.position.set(-width / 2, 0.076, length / 2)
      right.scale.set(edge, length, 1)
      right.position.set(width / 2, 0.076, length / 2)
      front.scale.set(width, 0.14, 1)
      front.position.set(0, 0.078, length)
    }

    const d = depthAt(state.me)
    if (d) {
      const trapColor =
        d.theme === 'cavern' ? 0x38e59a : d.theme === 'astral' ? 0xc88cff : d.ice ? 0x53cdff : 0xff9a34
      for (const [x, z] of d.traps) markCircle(x + d.x, z, 1.52, trapColor, null)
    }
    for (const o of state.warnings || []) {
      const color = o.ice
        ? 0x00bfff
        : o.shape === 'line'
          ? 0xffa629
          : o.tech === 'roar'
            ? 0xffc42c
            : 0xff391e
      const prog = Math.min(1, Math.max(0.05, 1 - (o.until - state.now) / o.delay))
      if (o.shape === 'line') markLine(o.x, o.z, o.a, o.length || o.r || 6, o.width || 2.1, color, prog)
      else if (o.shape === 'cone') markCone(o.x, o.z, o.a, o.r || 5, o.arc || 1.65, color, prog)
      else markCircle(o.x, o.z, o.r, color, prog)
    }
    for (let i = cCount; i < circles.length; i++) circles[i].visible = false
    for (let i = kCount; i < cones.length; i++) cones[i].visible = false
    for (let i = lCount; i < lines.length; i++) lines[i].visible = false
  }
}
