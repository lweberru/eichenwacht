import { shotColors } from './martialFX.js'
import { trails } from './trails.js'
import { attackPhase } from './motion.js'
import { contact } from './combat.js'
import { cap, glow, around } from './elementFX.js'

// The nose and both ends of a streak sample the same path. Screenshot
// stepping, slow frames and a change of target height keep the arc intact.
export function flightPoint(a, b, f, height) {
  const pt = a.clone().lerp(b, f)
  pt.y += 4 * height * f * (1 - f)
  return pt
}
export function weaponFX(scene, fx) {
  const edge = trails(scene)
  const { ribbon, light, braid, scatter, star } = fx
  function missile(from, to, f, bolt, color, kind, boost = 0) {
    const arc = Math.min(bolt ? 0.18 : 0.77, 0.048 * from.distanceTo(to))
    const path = (k) => flightPoint(from, to, k, arc)
    const p = path(f)
    const axis = to.clone().sub(from)
    axis.y += 4 * arc * (1 - 2 * f)
    axis.normalize()
    const size = bolt ? 0.64 : 0.99
    const draw = bolt ? fx.quarrel : fx.arrow
    draw(p, 0xffffff, 1, 1, size, 1, 0, 0, axis)
    const long = kind === 'snipe' || kind === 'pierce'
    const span = Math.min(f, long ? 0.91 : 0.31)
    ribbon(color, kind ? 0.108 : 0.068 + 0.028 * boost, 0.89, (u) => path(f - span * (1 - u)), 14, true)
    if (kind) {
      const tail = path(f - span)
      braid(tail, p, color, 0xfff9de, 0.058, 0.89, 17 * f, long ? 0.18 : 0.087, true)
    }
    return p
  }
  function burst(v, age, color, energy, halo, heavy = false, at = v.to) {
    const k = age / 0.45
    if (k < 0 || k >= 1) return
    const s = (1 - k) ** 2
    glow(halo, at, color, s * 0.89, energy * (1.9 + 1.6 * k))
    light(at, color, energy * s * 8)
    scatter(at, color, k, energy, heavy ? 22 : 14, heavy)
    if (v.motion?.crit || heavy) star(at, 0xfff1cc, s, 0.51, 0.98, 0.46, v.facing, k)
  }
  function blade(v, age, color) {
    const phase = attackPhase(v.motion, age)
    if (!phase || !v.weaponTip) return
    const tip = v.weaponTip()
    edge.blade(v.trace, v.motion.weapon, phase, age, tip, v.grip?.() || v.from, 1, color)
    if (phase.through > 0) {
      const fade = phase.through
      star(tip, color, fade, 0.109, 0.33, 0.109, age * 9, age * 3)
      light(tip, color, 2.4 * fade)
    }
  }
  function paint(v, age, low, halo) {
    const { motion, from, to } = v
    const mode = motion?.weapon
    if (v.key === 'arrow') {
      const bolt = mode === 'crossbow'
      const art = motion?.art
      const boost = art === 'F23' ? motion.bonus || 0 : 0
      const c = shotColors[art] || (boost === 2 ? 0xfff5ac : boost === 1 ? 0xff971c : bolt ? 0x83ccff : 0xffb956)
      // Pinning shots arrive at the feet. Ground volleys use the same
      // arrow/bolt mesh but hit the surface rather than an invisible torso.
      const groundShot = art === 'F08' || art === 'F18' || art === 'F21'
      const end = groundShot ? to.clone() : to
      if (groundShot) end.y -= 0.93
      if (age >= v.travel) {
        if (v.target) burst(v, age - v.travel, c, art === 'F12' ? 1.36 : 0.81 + boost * 0.16, halo, art === 'F16', end)
        return
      }
      v.origin ??= v.weaponTip?.()?.clone() || from
      const fire = art === 'F03' || art === 'F16'
      const kind = fire ? 'fire' : art === 'F12' ? 'snipe' : undefined
      const p = missile(v.origin, end, age / v.travel, bolt, c, kind, boost)
      glow(halo, p, c, fire ? 0.94 : 0.43 + boost * 0.21, 0.83)
    } else if (v.key === 'spark') {
      const hit = contact(motion) / 1000,
        release = hit * 0.54
      if (age >= hit) return burst(v, age - hit, 0x68bbff, 1.19, halo)
      const hand = v.weaponTip?.() || from
      if (age >= release) v.origin ??= hand.clone()
      const origin = v.origin || hand,
        f = cap((age - release) / (hit - release)),
        s = cap(age / release)
      const p = flightPoint(origin, to, f, 0.21)
      glow(halo, p, 0x637aff, s, 2.25)
      light(p, 0x637aff, s * 9)
      star(p, 0xd2fcff, s, 0.18 * s, 0.68 * s, 0.19 * s, age * 8, age * 6)
      braid(
        flightPoint(origin, to, Math.max(0, f - 0.42), 0.21),
        p,
        0x818bff,
        0x42c8ff,
        0.083,
        1,
        age * 24,
        0.21,
        true
      )
      for (let i = 0; i < 5; i++) {
        const a = i * 1.257 + age * 12
        fx.shard(around(p, a, 0.15 * s, 0.06 * Math.sin(a)), 0xaeecff, s, 0.04, 0.22 * s, 0.04, a, 1.04)
      }
    } else if (motion) {
      const heavy = mode === 'axe' || mode === 'mace',
        fist = mode === 'wrestle'
      const c = heavy ? 0xffac54 : fist ? 0xffdaa4 : mode === 'fencing' ? 0x74f4ff : 0x9dcfff
      blade(v, age, c)
      const hit = motion.ms * (mode === 'mace' ? 0.00061 : 0.00051)
      if (!v.weaponTip && age < hit * 1.3) {
        const f = cap(age / hit)
        const yaw = Math.atan2(to.x - from.x, to.z - from.z)
        ribbon(
          c,
          0.144,
          Math.sin(f * Math.PI),
          (k) => around(from, yaw + (f + k * 0.6 - 0.97) * 1.8, 1.41, -0.42 + 0.41 * k),
          18,
          true
        )
      }
      if (v.connected) burst(v, age - hit, c, heavy ? 1.18 : fist ? 0.56 : 0.87, halo, heavy)
    }
  }
  return { paint, blade, missile, flush: edge.flush }
}
