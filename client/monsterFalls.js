import * as T from './vendor/three.module.min.js'
import { fallProfile } from './lastWords.js'
import { eliteScale } from './combat.js'
import { species, depthAt } from './depths.js'

const { sin, cos, PI } = Math
const unit = (x) => Math.max(0, Math.min(1, x))
const smooth = (x) => {
  const u = unit(x)
  return u * u * (3 - 2 * u)
}
const sizes = {
  fox: 1.35,
  wolf: 1.92,
  bat: 1.8,
  spider: 1.7,
  golem: 2.9,
  orcChief: 2.5,
  warden: 2.7,
  wyrm: 2.7,
}
const planesMatch = (e, p) =>
  !p.room &&
  !p.trip &&
  !p.jail &&
  !p.death &&
  e.viewer === p.id &&
  e.instance === p.instance &&
  e.floor === depthAt(p)

// Work from the actual pose at the final hit. The cloned skeleton belongs to
// this actor. Shared meshes, skin materials and animation templates stay intact.
function fold(body) {
  const joints = []
  body.traverse((part) => {
    if (part.isMesh) part.castShadow = false
    if (!part.isBone) return
    const name = part.name
    let x = 0,
      z = 0
    if (name === 'head') x = 0.39
    else if (name === 'neck' || name === 'spine_02') x = 0.2
    else if (name.startsWith('upperF')) x = 0.53
    else if (name.startsWith('lowerF')) x = -0.94
    else if (name.startsWith('upperB') || name.startsWith('thigh_') || /^leg\d/.test(name)) x = -0.45
    else if (name.startsWith('lowerB') || name.startsWith('calf_') || name.startsWith('knee')) x = 0.81
    else if (name.startsWith('wing') || name.startsWith('feather')) {
      const sign = name.endsWith('L') ? 1 : -1
      const rest = part.quaternion.clone()
      const folded = new T.Quaternion().setFromEuler(
        new T.Euler(0, sign * 0.77, sign * (name.startsWith('wing') ? 0.1 : -0.32)),
      )
      joints.push((u) => part.quaternion.slerpQuaternions(rest, folded, u))
      return
    } else if (name.startsWith('elbow')) x = -0.38
    else if (name === 'rootbone' && part.position.y > 0.1) {
      const y = part.position.y
      joints.push((u) => (part.position.y = y * (1 - u)))
      return
    } else return
    const rest = part.quaternion.clone()
    const bent = rest.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(x, 0, z)))
    joints.push((u) => part.quaternion.slerpQuaternions(rest, bent, u))
  })
  return (u) => {
    for (const pose of joints) pose(u)
  }
}

function settle(e, age) {
  const { body, profile: f, size: h, origin, scale, sign, yaw } = e
  const u = unit(age / f.impact),
    kneel = smooth(u * 2),
    decay = smooth((age - f.decay) / (f.end - f.decay))
  const bounce = age > f.impact ? sin(Math.min(1, (age - f.impact) / 0.19) * PI) : 0
  const roll = u * u * (1.55 - 0.55 * u) - 0.055 * bounce
  const side = sign * roll * (f.spirit ? 0.23 : f.flying ? 0.43 : f.low ? 1.12 : 1.49)
  const recoil = sin(u * PI)
  const angle = yaw + 0.09 * sign * recoil
  const sink = f.spirit ? 0.8 : f.flying ? 0.34 : 0.44
  const radius = f.low ? 0.11 : f.flying ? 0.095 : 0.14
  const x = -sign * h * (f.spirit ? 0.03 : 0.095) * roll
  body.rotation.set(e.pitch * (1 - roll) - 0.26 * recoil + 0.13 * kneel, angle, side, 'YXZ')
  body.position.set(
    origin.x + cos(yaw) * x,
    origin.y +
      h * (radius * sin(Math.abs(side)) - 0.085 * kneel * (1 - roll) + 0.016 * bounce - sink * decay),
    origin.z - sin(yaw) * x,
  )
  body.scale.copy(scale).multiplyScalar(1 - 0.36 * decay - 0.64 * smooth((decay - 0.75) * 4))
  if (body.shadow?.visible) {
    const shift = -sign * h * roll * (f.flying ? 0.07 : 0.45)
    body.shadow.position.set(origin.x + cos(yaw) * shift, origin.y + 0.04, origin.z - sin(yaw) * shift)
    body.shadow.rotation.set(-PI / 2, yaw, 0, 'YXZ')
    const s = (1 - decay) * h * 0.42
    body.shadow.scale.set(s * (1 + 0.35 * roll), s, 1)
  }
  if (e.fold) {
    e.fold(kneel)
    if (kneel === 1) e.fold = null
  }
  e.dust = decay
}

// One bounded point buffer, shared even for a whole pack defeated by an area spell.
const limit = 10,
  count = 24
function motes(scene, texture) {
  const geo = new T.BufferGeometry()
  const xyz = new T.BufferAttribute(new Float32Array(limit * count * 3), 3).setUsage(T.DynamicDrawUsage)
  const rgb = new T.BufferAttribute(new Float32Array(limit * count * 3), 3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position', xyz)
  geo.setAttribute('color', rgb)
  const points = new T.Points(
    geo,
    new T.PointsMaterial({
      map: texture,
      size: 0.33,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  points.frustumCulled = false
  scene.add(points)
  let n = 0
  function scatter(e, age, lite) {
    const { profile: f, origin: o, size: h } = e
    const impact = (age - f.impact) / 0.57,
      ash = (age - f.decay) / (f.end - f.decay)
    if (impact < 0 || (impact >= 1 && ash < 0)) return
    const rising = ash >= 0
    const total = lite ? 8 : e.elite ? count : 16
    for (let i = 0; i < total; i++) {
      const a = i * 2.4 + e.yaw,
        k = ((i * 17) % 23) / 23
      const u = rising ? unit((ash - 0.45 * k) / 0.55) : impact
      if (u <= 0 || u >= 1) continue
      const radius =
        Math.max(0.45, Math.min(h, 4)) *
        (rising ? 0.13 + 0.32 * k + 0.075 * sin(u * 6 + a) : 0.12 + u * (0.21 + k * 0.24))
      const y = rising ? 0.12 + u * (0.7 + 1.25 * k) : 0.06 + sin(PI * u) * (0.09 + 0.26 * k)
      const glow = sin(PI * u) * (e.elite ? 1.75 : 1.23)
      const shift =
        -e.sign * h * (f.flying ? 0.06 : f.spirit ? 0 : rising ? 0.16 + 0.54 * (((i * 7) % 19) / 19) : 0.44)
      xyz.setXYZ(
        n,
        o.x + cos(a) * radius + cos(e.yaw) * shift,
        o.y + y,
        o.z + sin(a) * radius - sin(e.yaw) * shift,
      )
      const cool = e.elite === 'boss' || f.spirit || e.type === 'drake'
      rgb.setXYZ(n++, glow * (cool ? 0.35 : 1), glow * (cool ? 0.85 : 0.64), glow * (cool ? 1 : 0.22))
    }
  }
  return {
    scatter,
    flush() {
      points.visible = n > 0
      if (n) {
        geo.setDrawRange(0, n)
        xyz.needsUpdate = rgb.needsUpdate = true
      }
      n = 0
    },
  }
}

export function monsterFalls(scene, texture, dispose) {
  const pending = new Map(),
    bodies = new Map()
  let dust
  function release(id) {
    const body = bodies.get(id).body
    body.shadow?.removeFromParent()
    dispose(body)
    bodies.delete(id)
  }
  function mark(packet, p, t) {
    if (!species[packet.type] || packet.source == null || p.room || p.trip || p.death) return
    pending.set(packet.source, {
      viewer: p.id,
      instance: p.instance,
      floor: depthAt(p),
      type: packet.type,
      at: t,
    })
  }
  function retire(id, body, p, t, lite) {
    const e = pending.get(id)
    pending.delete(id)
    if (!e || !planesMatch(e, p) || t - e.at > 0.95 || !body.visible || body.pet) return false
    const cap = lite ? 5 : limit
    if (bodies.size >= cap) {
      const first = [...bodies].find(([, v]) => !v.elite)
      if (!first && !body.elite) return false
      release(first?.[0] ?? bodies.keys().next().value)
    }
    if (body.shadow?.visible) scene.add(body.shadow)
    if (body.telegraph) body.telegraph.visible = false
    if (body.eliteRing) body.eliteRing.visible = false
    const size = (species[e.type].height || sizes[e.type] || 2) * (eliteScale[body.elite] || 1)
    bodies.set(id, {
      ...e,
      body,
      elite: body.elite,
      size,
      origin: body.position.clone(),
      scale: body.scale.clone(),
      yaw: body.rotation.y,
      pitch: body.rotation.x,
      sign: body.id % 2 ? 1 : -1,
      fold: fold(body),
      profile: fallProfile(e.type, body.elite),
    })
    return true
  }
  function update(p, t, lite, actors) {
    for (const [id, e] of pending) if (t - e.at > 0.95 || !planesMatch(e, p)) pending.delete(id)
    for (const [id, e] of bodies) {
      const age = t - e.at
      if (
        age >= e.profile.end ||
        !planesMatch(e, p) ||
        actors.has(id) ||
        Math.hypot(p.x - e.origin.x, p.z - e.origin.z) > 50
      ) {
        release(id)
        continue
      }
      settle(e, age)
      if (age >= e.profile.impact) (dust ??= motes(scene, texture)).scatter(e, age, lite)
    }
    dust?.flush()
  }
  return { mark, retire, update, bodies }
}
