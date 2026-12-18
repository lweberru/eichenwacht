import * as T from './vendor/three.module.min.js'
import { trails } from './trails.js'
import { attackPhase } from './motion.js'
import { contact } from './combat.js'

const V = (...a) => new T.Vector3(...a)
const { PI, sin, cos } = Math
const tau = 2 * PI
const sat = (x) => Math.max(0, Math.min(x, 1))
const up = V(0, 1, 0)

// The nose and both ends of a streak sample the same path. Screenshot
// stepping, slow frames and a change of target height keep the arc intact.
export function flightPoint(a, b, f, height) {
  const pt = a.clone().lerp(b, f)
  pt.y += 4 * height * f * (1 - f)
  return pt
}
export function weaponFX(scene, { gem, beam, loop, batch }) {
  const edge = trails(scene)
  const core = batch(new T.SphereGeometry(1, 12, 8), 48)
  const shaft = batch(new T.CylinderGeometry(0.012, 0.017, 1, 8), 20, false)
  const point = batch(new T.ConeGeometry(0.053, 0.151, 8), 20, false)
  const fin = batch(new T.SphereGeometry(1, 8, 6), 80, false)
  function haloAt(sprite, at, color, alpha, size) {
    if (!sprite || alpha <= 0) return
    sprite.visible = true
    sprite.material.color.setHex(color)
    sprite.material.opacity = alpha
    sprite.position.copy(at)
    sprite.scale.setScalar(size)
  }
  function burst(to, time, low, color, energy, halo) {
    const t = time / 0.39
    if (t < 0 || t >= 1) return
    const alpha = (1 - t) ** 2
    haloAt(halo, to, color, alpha * 0.89, energy * (1.9 + 1.6 * t))
    for (let i = 0; i < (low ? 6 : 15); i++) {
      const a = i * 2.39996,
        power = energy * (0.42 + 0.59 * cos(i * 3.71) ** 2)
      const dir = V(cos(a), 0.56 + sin(i * 13.9), sin(a)).multiplyScalar(power)
      const p = to.clone().addScaledVector(dir, 1.35 * t)
      p.y -= 0.91 * t * t
      const end = p.clone().addScaledVector(dir, -Math.min(t, 0.13) * (1 - t))
      end.y += 0.11 * t * (1 - t)
      beam(p, end, i % 3 ? color : 0xfffbe0, alpha * 1.25, 0.011 * energy * alpha)
    }
  }
  function shot(v, age, low, halo) {
    const { from, to, travel, motion } = v
    const f = sat(age / travel)
    if (!v.released) {
      if (v.weaponTip) from.copy(v.weaponTip())
      v.released = true
    }
    const bolt = motion?.weapon === 'crossbow'
    const arc = Math.min(bolt ? 0.18 : 0.77, 0.048 * from.distanceTo(to))
    const path = (u) => flightPoint(from, to, sat(u), arc)
    if (f < 1) {
      const size = bolt ? 0.54 : 0.91
      const p = path(f)
      const axis = to.clone().sub(from)
      axis.y += 4 * arc * (1 - 2 * f)
      axis.normalize()
      const back = (d) => p.clone().addScaledVector(axis, -d * size)
      const side = axis.clone().cross(up).normalize()
      shaft(back(0.52), 0xcd975a, 1, 1, size * 0.9, 1, 0, 0, axis)
      point(back(0.06), 0xe7f5ff, 1, 1, 1, 1, 0, 0, axis)
      for (let i = 0; i < 3; i++) {
        const aft = back(0.85).addScaledVector(side.clone().applyAxisAngle(axis, (i * tau) / 3), 0.028)
        fin(aft, i ? 0xf8dcac : 0xc4532c, 1, 0.022, 0.105 * size, 0.022, 0, 0, axis)
      }
      const n = low ? 5 : 12
      for (let i = 0; i < n; i++) {
        const light = 1 - i / n
        const part = (j) => path(f - (j * Math.min(f, 0.23)) / n)
        const a = part(i),
          b = part(i + 1)
        beam(a, b, bolt ? 0xb7dcff : 0xffd69a, light * 0.58, 0.017 * light)
        if (!low) beam(a, b, bolt ? 0x487cbe : 0xc47a35, 0.16 * light, 0.058 * light)
      }
      haloAt(halo, p, bolt ? 0xa9d9ff : 0xffd788, 0.42, 0.78)
    } else if (v.target) burst(to, age - travel, low, bolt ? 0x8ac5ff : 0xffb954, 0.7, halo)
  }
  function spark(v, age, low, halo) {
    const hit = contact(v.motion) / 1000,
      release = hit * 0.54
    const f = sat((age - release) / (hit - release))
    if (age >= hit) {
      burst(v.to, age - hit, low, 0x68bbff, 1.1, halo)
      return
    }
    const hand = v.weaponTip?.() || v.from
    if (age >= release) v.origin ??= hand.clone()
    const a = v.origin || hand
    const b = v.to
    const axis = b.clone().sub(a).normalize()
    const side = axis.clone().cross(up).normalize()
    const rise = side.clone().cross(axis)
    const power = sat(age / release)
    const center = flightPoint(a, b, f, 0.21)
    haloAt(halo, center, 0x637aff, power, 2.25)
    core(center, 0x9588ff, power * 0.46, 0.18 * power)
    core(center, 0xeaffff, power * 2.3, 0.092 * power)
    const length = Math.min(f, 3.8 / Math.max(1, a.distanceTo(b)))
    const n = low ? 10 : 21
    for (let j = 0; j < 2; j++) {
      let prev
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          fade = (1 - u) * power
        const pos = flightPoint(a, b, f - u * length, 0.21)
        const angle = age * 21 + j * PI - u * 6.6
        const r = (0.105 + 0.14 * u) * power
        const p = pos.addScaledVector(side, r * cos(angle)).addScaledVector(rise, r * sin(angle))
        if (prev) beam(prev, p, j ? 0x9994ff : 0x69edff, fade, fade * 0.024)
        if (i % 3 === 0) gem(p, 0xbef2ff, fade, 0.032, 0.042, 0.032)
        prev = p
      }
    }
    if (f > 0) beam(center, flightPoint(a, b, f - length * 0.7, 0.21), 0x92d8ff, 0.84, 0.026)
  }
  function swing(v, age, low, halo) {
    if (!v.motion) return
    const mode = v.motion.weapon
    const phase = attackPhase(v.motion, age)
    const hit = v.motion.ms * (mode === 'mace' ? 0.00061 : 0.00051)
    if (phase && v.weaponTip) {
      const tip = v.weaponTip()
      edge.blade(v.trace, mode, phase, age, tip, v.grip?.() || v.from)
      if (age < hit && phase.through > 0)
        haloAt(halo, tip, mode === 'axe' ? 0xffc682 : 0xb1deff, 0.45 * phase.through, 0.83)
    }
    if (!v.connected || age < hit) return
    const heavy = mode === 'mace' || mode === 'axe'
    const power = heavy ? 1.18 : mode === 'wrestle' ? 0.44 : 0.8
    burst(v.to, age - hit, low, mode === 'fencing' ? 0xadf1ff : 0xffbd63, power, halo)
    if (heavy) {
      const u = (age - hit) / 0.33
      if (u < 1)
        loop(
          v.to,
          0xffb46a,
          0.46 * (1 - u),
          0.15 + 0.62 * u,
          0.15 + 0.62 * u,
          1,
          Math.atan2(v.to.x - v.from.x, v.to.z - v.from.z),
          0.14,
        )
    }
  }
  return {
    paint(v, age, low, halo) {
      if (v.key === 'arrow') shot(v, age, low, halo)
      else if (v.key === 'spark') spark(v, age, low, halo)
      else swing(v, age, low, halo)
    },
    flush: edge.flush,
  }
}
