import * as T from './vendor/three.module.min.js'
import { altitude, ground } from './relief.js'
import { arts } from './martial.js'

const { sin, cos, PI } = Math
const tau = PI * 2
const gold = 0xffc15c, red = 0xff4332, steel = 0xb9e8ff, jade = 0x6dfac7
const clamp = x => Math.max(0, Math.min(1, x))
const shield = [-3, 3, 0, 4, 3, 3, 3, 0, 0, -4, -3, 0, -3, 3]
const sword = [-3, -3, 3, 3, 3, 1, -2, -2]
const heart = [0, -3, -3, 0, -3, 2, -1.5, 3, 0, 1.6, 1.5, 3, 3, 2, 3, 0, 0, -3]
const bolt = [2, 4, -2, 0, 1, 0, -2, -4]
const drop = [0, 4, -2, 0, -2, -2, 0, -3, 2, -2, 2, 0, 0, 4]
const brokenShield = [-1, 4, -3, 3, -3, 0, -1, -3, -2, -1, 0, 1, -1, 4]
const secondHalf = [1, 4, 3, 3, 3, 0, 0, -4, 2, -1, 1, 0, 2, 2]
const fearful = [-3, 0, -3, 2, 0, 4, 3, 2, 3, 0, 2, -3, 0, -1, -2, -3, -3, 0]
const sight = [0, -4, 0, -2, -2, 0, -4, 0, -2, 0, 0, 2, 0, 4, 0, 2, 2, 0, 4, 0, 2, 0, 0, -2]
const eye = [-4, 0, 0, 2, 4, 0, 0, -2, -4, 0, 0, 0, 0, 1, 0, -1]
const falcon = [-7, 3, -3, 0, -1, -1, 0, -4, 1, -1, 3, 0, 7, 3, 2, 2, 1, 1, 0, 2, -1, 1, -2, 2, -7, 3]
const venom = 0x94ef38, smoke = 0x8394ae
export const shotColors = {
  F01: 0xfff8d1, F03: 0xff6214, F06: 0xffe399, F10: 0x71edc6, F18: 0xadcbff, F07: venom, F08: steel, F11: steel, F12: 0x36d5fc,
  F13: 0x77ddff, F14: 0xbd85ff, F16: 0xff8114, F20: 0xff385f, F21: venom, F24: 0xff5711,
}
const axis = new T.Vector3(0, 0, 1)
const blocked = [-4, -4, 4, 4]
const bar = [-4, 0, 4, 0]
const chop = [0, -4, 0, 5]
const slash = [-4, 3, 4, -3]
const crossguard = [-3, 0, 0, -3]

// Two shared batches for ground markers and light, a third on demand for
// physical shapes. No geometry, material or textures are owned by an action.
export function batch(scene, geometry, material, capacity) {
  const mesh = new T.InstancedMesh(geometry, material, capacity)
  mesh.frustumCulled = false
  mesh.count = 0
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  const pose = new T.Object3D()
  const color = new T.Color()
  const dir = new T.Vector3()
  function emit(tint, intensity) {
    if (mesh.count === capacity) return
    pose.updateMatrix()
    mesh.setMatrixAt(mesh.count, pose.matrix)
    mesh.setColorAt(mesh.count++, color.setHex(tint).multiplyScalar(intensity))
  }
  return {
    add(at, size, tint, intensity, camera, dx = 0, dy = 0.1, dz = 0) {
      pose.position.set(at.x + dx, at.y + dy, at.z + dz)
      if (camera) pose.quaternion.copy(camera.quaternion)
      else pose.rotation.x = -PI / 2
      pose.scale.setScalar(size)
      emit(tint, intensity)
    },
    segment(x, y, z, endX, endY, endZ, width, tint, height = width) {
      dir.set(endX - x, endY - y, endZ - z)
      const length = dir.length()
      if (length < 0.001) return
      pose.position.set(x, y, z).addScaledVector(dir, 0.5)
      pose.quaternion.setFromUnitVectors(axis, dir.normalize())
      pose.scale.set(width, height, length + width * 0.2)
      emit(tint, 1)
    },
    begin() { mesh.count = 0 },
    end() {
      mesh.visible = mesh.count > 0
      if (mesh.visible) {
        for (const data of [mesh.instanceMatrix, mesh.instanceColor]) {
          data.clearUpdateRanges()
          data.addUpdateRange(0, mesh.count * data.itemSize)
          data.needsUpdate = true
        }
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
  const point = new T.Vector3(), start = new T.Vector3(), end = new T.Vector3()
  let strokes, previousMark
  const badges = new Map()
  // Small marks follow the camera, with strokes wide enough to read against snow.
  function mark(at, height, path, tint, size = 0.08) {
    // Centre the first badge, then alternate left and right on a crowded target.
    if (previousMark !== at) badges.set(at, (badges.get(at) || 0) + 1)
    previousMark = at
    const index = badges.get(at) - 1
    const offset = Math.ceil(index / 2) * (index % 2 ? -0.75 : 0.75)
    for (let i = 0; i < path.length; i += 2) {
      end.set(offset + path[i] * size, path[i + 1] * size, 0).applyQuaternion(camera.quaternion).add(at)
      end.y += height
      if (i) strokes.segment(start.x, start.y, start.z, end.x, end.y, end.z, size * 0.62, tint)
      start.copy(end)
    }
  }
  function flash(at, y, tint, scale) {
    lights.add(at, scale, tint, 1, camera, 0, y)
  }
  function ribbon(at, yaw, radius, height, tint, sweep, tilt = 0) {
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, angle = yaw + sweep * (u - 0.5)
      end.set(at.x + radius * sin(angle), at.y + height + tilt * (u - 0.5), at.z + radius * cos(angle))
      if (i) strokes.segment(start.x, start.y, start.z, end.x, end.y, end.z, 0.025 + 0.06 * sin(PI * u), tint)
      start.copy(end)
    }
  }
  // Horizontal rings can disappear on a slope. Use the same physical
  // strokes as the props only where the terrain needs a curved boundary.
  function boundary(at, radius, tint, intensity) {
    const { x, y, z } = at
    let flat = true
    for (let i = 0; i < 12; i++) {
      const angle = tau * i / 12
      if (Math.abs(ground(x + sin(angle) * radius, z + cos(angle) * radius) - y) > 0.075) {
        flat = false
        break
      }
    }
    if (flat) return rings.add(at, radius, tint, intensity)
    for (let i = 0; i <= 32; i++) {
      const angle = tau * i / 32
      const px = x + sin(angle) * radius, pz = z + cos(angle) * radius
      end.set(px, ground(px, pz) + 0.09, pz)
      if (i) strokes.segment(start.x, start.y, start.z, end.x, end.y, end.z, 0.075, tint)
      start.copy(end)
    }
  }
  function dust(at, phase, tint) {
    if (phase >= 1) return
    const radius = 0.35 + phase * 1.15
    for (let i = 0; i < 8; i++) {
      const angle = i * tau / 8
      lights.add(at, 0.55 + phase, tint, 1 - phase, camera,
        radius * sin(angle), 0.12 + phase * 0.25, radius * cos(angle))
    }
  }
  function link(from, to, t, chain) {
    const d = from.distanceTo(to)
    if (d < 0.01) return
    const n = Math.min(36, Math.ceil(d * 3))
    const progress = chain ? clamp(1.3 * t) : 1
    for (let i = 0; i <= n; i++) {
      const u = i / n * progress
      end.lerpVectors(from, to, u)
      end.y -= sin(PI * u) * (chain ? 0.35 : 0.65)
      if (i) {
        const wide = chain && i % 2
        strokes.segment(start.x, start.y, start.z, end.x, end.y, end.z,
          wide ? 0.1 : 0.035, chain ? (wide ? steel : 0x506178) : gold, wide ? 0.04 : 0.08)
      }
      start.copy(end)
    }
    if (chain) {
      // Orient the barbs back along the chain instead of world axes.
      const hx = (from.x - to.x) * 0.28 / d, hz = (from.z - to.z) * 0.28 / d
      for (let side = -1; side <= 1; side += 2) {
        strokes.segment(end.x, end.y, end.z, end.x + hx, end.y + side * 0.21, end.z + hz, 0.075, gold)
        strokes.segment(end.x + hx, end.y + side * 0.21, end.z + hz,
          end.x + hx * 0.78, end.y + side * 0.34, end.z + hz * 0.78, 0.055, steel)
      }
      flash(end, 0, steel, 0.65)
    }
  }
  function banner(x, z, t, now) {
    const y = altitude(point.set(x, 0, z))
    point.y = y
    boundary(point, arts.N24.radius, gold, 0.85)
    rings.add(point, 0.6 + (arts.N24.radius - 0.6) * (1 - t), jade, 0.65)
    strokes.segment(x, y, z, x, y + 3.1, z, 0.09, 0x91612e)
    strokes.segment(x, y, z, x, y + 0.34, z, 0.33, 0x52443c)
    flash(point, 3.12, gold, 0.75)
    // Vertical pleats share one fixed edge with the pole. Offset both top
    // and bottom together so that the cloth does not stretch as it waves.
    for (let i = 0; i < 13; i++) {
      const u = i / 12, phase = 7 * u - 5 * now
      const top = y + 2.92 + 0.08 * u * cos(phase)
      const a = x + 0.094 * i, b = z + 0.19 * u * sin(phase)
      const edge = i === 0 || i === 12
      strokes.segment(a, top, b, a, top - 1 + 0.3 * u ** 4, b, 0.12,
        edge ? gold : cos(phase) > 0 ? 0xb52c22 : 0x891620)
      if (!edge) {
        const h = 0.26 * (1 - Math.abs(u - 0.5) * 2)
        strokes.segment(a, top - 0.44 + h, b, a, top - 0.44 - h, b, 0.13, gold)
      }
    }
  }
  // All fields share the same bounded buffers, including their falling arrows.
  function huntingGround(a, at, t, elapsed, tint) {
    const radius = a.radius || arts[a.id].radius
    const { x, y, z } = at
    const fade = a.active ? clamp((a.until - a.at) * (1 - t) / 400) : 1
    if (a.armed && a.id !== 'F22') {
      // Only the owner and observers permitted by the server get this.
      boundary(at, arts.F04.radius, tint, 0.8)
      if (a.id === 'F04') {
        ribbon(at, 0, 0.43, 0.13, tint, tau, 0.08)
        strokes.segment(x, y + 0.11, z + 0.43, x + 0.56, y + 0.08, z + 0.61, 0.04, gold)
        strokes.segment(x + 0.56, y, z + 0.61, x + 0.56, y + 0.26, z + 0.61, 0.09, 0x906543)
      } else {
        strokes.segment(x, y, z, x, y + 0.3, z, 0.25, 0x394659)
        strokes.segment(x, y + 0.3, z, x + 0.13, y + 0.43, z, 0.06, gold)
      }
      return
    }
    boundary(at, radius, tint, 0.6 + fade * 0.25)
    if (!a.active) {
      rings.add(at, radius * t, tint, 0.75)
      return
    }
    if (a.id === 'F16') {
      rings.add(at, radius * Math.sqrt(t), red, 1)
      flash(at, 0.6, tint, 5 * (1 - t))
      return
    }
    if (a.id === 'F18') {
      // The server refreshes this area on each actual arrow landing.
      rings.add(at, radius * t, steel, 1 - t * 0.6)
      return
    }
    const rain = a.id === 'F24'
    const spikes = a.id === 'F22'
    const n = spikes ? 16 : 10
    for (let i = 0; i < n; i++) {
      const angle = 2.4 * i
      const d = radius * Math.sqrt((i + 0.5) / n)
      const dx = sin(angle) * d, dz = cos(angle) * d
      const px = x + dx, pz = z + dz
      const bed = ground(px, pz)
      if (spikes) {
        const rise = (0.28 + 0.06 * sin(angle)) * fade
        strokes.segment(px - 0.14, bed, pz, px + 0.14, bed + rise, pz, 0.06, steel)
        strokes.segment(px + 0.14, bed, pz - 0.08, px - 0.14, bed + rise, pz + 0.08, 0.06, 0x526783)
        lights.add(at, 0.5, steel, Math.max(0, sin(elapsed * 4 + angle)), camera, dx, bed - y + rise, dz)
      } else if (rain) {
        const u = (elapsed * 1.5 + i / n) % 1
        const h = Math.max(0, 5 - 8 * u)
        if (h > 0) strokes.segment(px + 0.1 * h, bed + h, pz, px + 0.1 * h + 0.11, bed + h + 1.1, pz, 0.05, tint)
        lights.add(at, h ? 0.85 : 1.5, tint, fade * (h ? 1 : (1 - u) * 2.6), camera, dx + 0.1 * h, bed - y + h + 0.1, dz)
      } else {
        const u = (elapsed * 0.62 + i / n) % 1
        lights.add(at, 2 + u, tint, fade * 0.58 * sin(PI * u), camera, dx, bed - y + 0.2 + u * 0.45, dz)
      }
    }
    if (!rain && !spikes) {
      if (a.id === 'F17') dust(at, elapsed * 2.3, smoke)
      ribbon(at, elapsed, radius * 0.65, 0.38, tint, 3.2 * fade, 0.42)
      if (a.id === 'F21') {
        mark(at, 1.15, chop, jade)
        mark(at, 1.15, bar, jade)
        mark(at, 1.15, blocked, red)
      }
    }
  }
  function hunter(a, actor, target, t, elapsed) {
    const id = a.id
    const tint = shotColors[id] || (id === 'F17' || id === 'F19' ? smoke : id === 'F22' ? steel : gold)
    const source = actor?.visible && actor.position
    const dest = (target?.visible || target?.firstPerson) && target.position
    if ((arts[id]?.field || id === 'F21' || id === 'F16') && Number.isFinite(a.x) && Number.isFinite(a.z)
        && (id !== 'F04' || a.armed || !a.active)) {
      point.y = altitude(point.set(a.x, 0, a.z))
      huntingGround(a, point, t, elapsed, tint)
      if (a.armed || a.active) return
    }
    if (!a.active) {
      if (!source) return
      const art = arts[id]
      if (art.cost.arrow) {
        const age = elapsed * 1000
        const charge = art.interval && age > art.windup
          ? ((age - art.windup) % art.interval) / art.interval : clamp(age / art.windup)
        const tip = actor.weaponTip?.()
        flash(tip || source, tip ? 0 : 1.35, tint, 0.32 + charge * 0.7)
      }
      if (id === 'F20' && dest) mark(dest, target.markHeight || 2.22, heart, tint)
      if (id === 'F09') ribbon(source, actor.rotation.y, 0.65, 0.4, steel, PI, 0.4)
      if (id === 'F04') rings.add(source, 1.5 * t, gold, 0.7)
      return
    }
    const at = a.to ? dest : source
    if (!at) return
    const head = target?.markHeight || 2.22
    const { x, y, z } = at
    if (id === 'F09') dust(at, t, steel)
    if (id === 'F05') mark(at, head, sight, gold, 0.11)
    if (id === 'F03' || id === 'F07') {
      if (id === 'F07') mark(at, head, drop, venom)
      for (let i = 0; i < 6; i++) {
        const u = (elapsed * 1.6 + i / 6) % 1
        lights.add(at, id === 'F03' ? 1.2 - u : 0.46, tint, 1 - u, camera,
          0.46 * sin(i * 5), 0.28 + (id === 'F03' ? u : 1 - u), 0.46 * cos(i * 5))
      }
    }
    if (id === 'F04' || id === 'F08') {
      if (id === 'F08') {
        const yaw = actor?.rotation.y || 0
        strokes.segment(x, y, z, x - 0.67 * sin(yaw), y + 0.58, z - 0.67 * cos(yaw), 0.06, steel)
      }
      ribbon(at, 0, 0.42 + Math.max(0, 1 - elapsed * 6), 0.28, tint, 2 * tau, 0.32)
    }
    if (id === 'F11') {
      mark(at, head, brokenShield, steel)
      mark(at, head, secondHalf, steel)
    }
    if (id === 'F16') huntingGround(a, at, t, elapsed, tint)
    if (id === 'F13') rings.add(at, 0.32 + t * 2, tint, 1 - t)
    if (id === 'F14') {
      mark(at, head, sight, tint)
      mark(at, head, slash, red)
    }
    if (id === 'F15') {
      if (elapsed < 1.2) rings.add(at, elapsed * 12, jade, 1 - elapsed / 1.2)
      mark(at, head, eye, jade)
    }
    if (id === 'F19' && elapsed < 0.7) ribbon(at, elapsed * 5, 0.6, 0.8 + elapsed, smoke, tau, 1.3)
    if (id === 'F02' || id === 'F25') {
      const falconSpirit = id === 'F25'
      const fade = clamp((a.until - a.at) * (1 - t) / 550)
      if (falconSpirit && elapsed < 1.4) mark(at, head + elapsed, falcon, gold, 0.14)
      ribbon(at, elapsed * 5, 0.63, 0.37, falconSpirit ? gold : jade, PI * fade, 0.48 * fade)
      for (let i = 0; i < 5; i++) {
        const u = (elapsed * 1.45 + i / 5) % 1
        const dx = 0.65 * sin(i * 4), dz = 0.65 * cos(i * 4)
        const h = y + (falconSpirit ? 2 * (1 - u) : u * 0.75)
        strokes.segment(x + dx, h, z + dz, x + dx * 1.2, h + 0.16, z + dz * 1.2, 0.07 * fade, falconSpirit ? gold : 0x92be48)
      }
    }
  }
  const chest = new T.Vector3(), contact = new T.Vector3()
  return (actions, clock) => {
    badges.clear()
    rings.begin()
    lights.begin()
    strokes?.begin()
    const now = clock * 0.001
    for (const a of actions || []) {
      if (clock >= a.until || !arts[a.id]) continue
      const actor = actors.get(a.from), target = actors.get(a.to)
      const t = clamp((clock - a.at) / Math.max(1, a.until - a.at))
      if (a.empty) {
        if (actor?.visible || actor?.firstPerson) {
          const tint = a.id === 'F05' ? gold : jade
          const yaw = actor.rotation.y
          point.copy(actor.position)
          point.x += sin(yaw) * (1.2 + t)
          point.z += cos(yaw) * (1.2 + t)
          rings.add(point, 0.3 + t * 0.7, tint, 1 - t)
          flash(point, 0.55 + t, tint, 1 - t)
        }
        continue
      }
      if (a.id === 'F12') {
        // A training dummy may send a hit flash after release.
        if (a.active) continue
        if (target?.visible || target?.firstPerson) {
          rings.add(target.position, 0.68, 0xff5233, 0.95)
          rings.add(target.position, 1.65 - t * 0.97, gold, 1)
        }
        if (actor?.visible) {
          const tip = actor.weaponTip?.()
          flash(tip || actor.position, tip ? 0 : 1.35, 0x36d5fc, 0.35 + t * 1.3)
          flash(tip || actor.position, tip ? 0 : 1.35, 0xfff9cd, 0.18 + t * 0.45)
        }
        continue
      }
      if (a.id === 'N03' && !a.active) {
        if (!actor?.visible) continue
        const yaw = actor.rotation.y
        for (let i = 0; i < 7; i++) {
          const d = (i + 1) * 0.36 * t
          lights.add(actor.position, 0.45 + d * 0.48, 0xebbf8b, 0.76 - i * 0.09, camera,
            -sin(yaw) * d - 0.14 * cos(i * 4), 0.16 + d * 0.19,
            -cos(yaw) * d - 0.14 * sin(i * 4))
        }
        rings.add(actor.position, 0.35 + t * 0.6, 0xffd78e, 0.85)
        continue
      }
      strokes ??= batch(scene, new T.BoxGeometry(), new T.MeshBasicMaterial(), 1024)
      if (a.id.startsWith('F')) {
        previousMark = undefined
        hunter(a, actor, target, t, Math.max(0, (clock - a.at) * 0.001))
        continue
      }
      if (a.id === 'N24' && a.active && Number.isFinite(a.x) && Number.isFinite(a.z)) {
        banner(a.x, a.z, t, now)
        continue
      }
      const source = actor?.visible && actor.position
      const dest = target?.visible && target.position
      const at = a.active && a.to ? dest : source
      if (!at) continue
      const yaw = actor?.rotation.y || 0
      const pulse = 0.5 + 0.5 * sin(now * 7)
      const head = (a.active ? target : actor)?.markHeight || 2.22
      const radius = arts[a.id].radius
      const elapsed = Math.max(0, (clock - a.at) * 0.001)
      const fade = clamp((a.until - clock) / 500)
      previousMark = undefined
      switch (a.id) {
        case 'N01':
        case 'N05':
        case 'N06':
        case 'N11':
        case 'N12':
        case 'N23': {
          const heavy = a.id === 'N12' || a.id === 'N23'
          const tint = a.id === 'N06' ? steel : a.id === 'N05' ? gold : red
          if (!a.active) {
            const tip = actor.weaponTip?.() || actor.fist?.()
            const second = a.id === 'N06' && elapsed * 1000 >= arts.N06.windup
            const swing = a.id !== 'N06' ? t : second
              ? (elapsed * 1000 - arts.N06.windup) / arts.N06.interval : elapsed * 1000 / arts.N06.windup
            const sweep = (second ? -1 : 1) * 1.8 * swing
            const tilt = (heavy ? 1.6 : 0.8) * swing
            if (tip) {
              flash(tip, 0, tint, 0.3 + swing * (heavy ? 1.1 : 0.55))
              // The leading end follows the actual posed weapon or palm.
              const angle = Math.atan2(tip.x - at.x, tip.z - at.z)
              const reach = Math.hypot(tip.x - at.x, tip.z - at.z)
              ribbon(at, angle - sweep / 2, reach, tip.y - at.y - tilt / 2, tint, sweep, tilt)
            } else ribbon(at, yaw, 1.25, 1.15, tint, sweep, tilt)
            if (a.id === 'N12') flash(at, 1.17, red, 0.8 + pulse)
          } else if (a.id === 'N01') {
            mark(at, head, drop, red)
            if (a.tick) flash(at, 0.9, red, 1.55 * (1 - t))
          } else if (a.id === 'N05') {
            mark(at, head, brokenShield, gold)
            mark(at, head, secondHalf, red)
          } else if (a.id === 'N11') {
            mark(at, head, heart, jade)
            mark(at, head, blocked, red)
          } else {
            if (a.id === 'N06') {
              const offset = a.step === 2 ? 0.24 : -0.24
              contact.copy(at)
              contact.x += offset * cos(yaw)
              contact.z -= offset * sin(yaw)
              flash(contact, 1 + offset, tint, 1.35 * (1 - t))
              mark(contact, 1 + offset, a.step === 2 ? blocked : slash, steel, 0.14 * (1 - t))
            } else {
              flash(at, 0.9, tint, 2 * (1 - t))
              if (a.id === 'N23') {
                mark(at, 1, chop, gold, 0.2 * (1 - t))
                if (a.execute) dust(at, t, gold)
              }
            }
          }
          break
        }
        case 'N02':
        case 'N15':
        case 'N18':
          if (a.id === 'N15' && !a.active) {
            if (dest) rings.add(dest, 1.15 - t * 0.5, jade, 1)
            break
          }
          if (a.id === 'N15' && source) dust(source, elapsed * 2.5, 0xebbf8b)
          if (a.id === 'N18') {
            const tilt = actor?.hasShield ? 0 : actor?.weapon === 'wrestle' ? 0.37 : 0.78
            for (let i = 0; i < 3; i++)
              ribbon(at, yaw, 0.93, 0.44 + i * 0.38, gold, 2.55 * fade, (i - 1) * tilt)
          }
          if (a.id === 'N02') ribbon(at, yaw, 0.54, 0.32 + pulse * 1.14, steel, tau * fade)
          mark(at, head, shield, a.id === 'N15' ? jade : steel)
          flash(at, 0.38 + pulse, steel, 1.15 * fade)
          break
        case 'N03':
        case 'N07':
          if (a.id === 'N03' && source) dust(source, t, 0xebbf8b)
          flash(at, 1, gold, a.active ? 2 * (1 - t) : t)
          ribbon(at, yaw, 0.65 + t * 0.83, 0.9, steel, 2.15)
          break
        case 'N04':
          rings.add(at, a.active ? 0.8 + t : 1.3 - t, jade, 0.95)
          flash(at, 1 + 0.4 * t, jade, 0.55 + t)
          break
        case 'N08':
          if (source && dest) {
            chest.copy(source).y++
            contact.copy(dest).y++
            link(chest, contact, t, false)
            point.lerpVectors(contact, chest, (now * 0.65) % 1)
            point.y -= 0.65 * sin(PI * ((now * 0.65) % 1))
            flash(point, 0, gold, 0.8)
            mark(source, actor.markHeight || 2.22, shield, gold)
          }
          mark(at, head, shield, steel)
          break
        case 'N09':
          for (let i = 0; i < 3; i++) ribbon(at, i * tau / 3, 0.42 + Math.min(t * 3, 0.5), 0.3, jade, 1.4)
          rings.add(at, 0.79, jade, 1 - t * 0.65)
          break
        case 'N10':
          flash(at, 1, steel, a.active ? 2 * clamp(1 - t * 4) : t)
          mark(at, head, bolt, gold)
          break
        case 'N13':
        case 'N19': {
          const shout = a.id === 'N13'
          if (a.active) {
            mark(at, head, shout ? sword : fearful, shout ? gold : red)
            if (shout) mark(at, head, crossguard, gold)
          } else {
            rings.add(at, radius * t, shout ? gold : red, 1)
            if (!shout) ribbon(at, yaw, 1.1 + t, 1.2, red, tau, 0.45)
          }
          break
        }
        case 'N14': {
          const step = sin(now * 5)
          for (let i = 0; i < 3; i++)
            lights.add(at, 0.75, steel, 0.4, camera, cos(yaw) * step * 0.54, 0.7 + i * 0.44, -sin(yaw) * step * 0.54)
          break
        }
        case 'N16':
          boundary(at, radius, steel, 0.65)
          ribbon(at, tau * t * 3, 2.15, 0.91, steel, 2.75, 0.45)
          ribbon(at, tau * t * 3 + PI, 2.65, 1.15, gold, 2.3, -0.5)
          break
        case 'N17':
          if (source && dest) {
            const grip = actor.weaponGrip?.() || actor.fist?.()
            if (grip) chest.copy(grip)
            else chest.copy(source).y++
            contact.copy(dest).y++
            link(chest, contact, a.active ? 1 - t : t, true)
          }
          break
        case 'N20':
          if (a.active && source && dest) {
            for (let i = 0; i < 5; i++) {
              const u = clamp(t * 1.5 - i * 0.1)
              point.lerpVectors(dest, source, u)
              flash(point, 1.13 + 0.47 * sin(PI * u), red, (1.1 - i * 0.16) * clamp((1 - t) * 4))
            }
            if (a.healed && t > 0.6) flash(source, 1.13, jade, 1.8 * sin(PI * (t - 0.6) / 0.4))
          } else flash(at, 1, red, 0.45 + t)
          break
        case 'N21':
          if (a.tick) {
            rings.add(at, 0.6 + t * 1.35, red, 1)
            mark(at, head, brokenShield, gold, 0.13 + t * 0.12)
            mark(at, head, secondHalf, red, 0.13 + t * 0.12)
            flash(at, 1.15, jade, 2.8 * (1 - t))
          } else {
            mark(at, head, heart, red)
            mark(at, head, shield, gold, 0.13)
            flash(at, 1.15, red, 0.72 + pulse)
          }
          break
        case 'N22':
          if (!a.active) {
            boundary(at, radius, gold, 0.92)
            rings.add(at, t * radius, red, 0.95)
            for (let i = 0; i < 7; i++) {
              const dir = tau * i / 7
              const d = (radius - 0.3) * t
              strokes.segment(at.x, at.y + 0.1, at.z, at.x + d * sin(dir), at.y + 0.1, at.z + d * cos(dir), 0.06, gold)
            }
          } else {
            dust(at, elapsed * 2.5, 0xdfa669)
            rings.add(at, 0.9 + t, 0xdfa669, 0.8)
            mark(at, head, bolt, gold)
          }
          break
        case 'N24':
          rings.add(at, radius * t, gold, 0.85)
          flash(at, 1.3, gold, t)
          break
        case 'N25':
          rings.add(at, 1.2 * fade, gold, 1)
          flash(at, 1.14, 0xf55c23, (1.6 + 0.52 * pulse) * fade)
          for (let i = 0; i < 12; i++) {
            const angle = i * 2.4 + now
            const u = (i * 0.42 + now * 0.67) % 1
            lights.add(at, 0.3 * fade * (1 - u), gold, 1, camera, sin(angle) * 0.67, u * 2.5, cos(angle) * 0.67)
          }
          break
      }
    }
    rings.end()
    lights.end()
    strokes?.end()
  }
}
