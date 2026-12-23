import { around, floor, cap, glow } from './elementFX.js'
import { altitude } from './relief.js'
import { techniques, contact, techniqueRange, arrowRelease } from './combat.js'
import { weapons } from './progression.js'
import { Vector3 } from './vendor/three.module.min.js'

const { sin, cos, PI } = Math,
  tau = 2 * PI
export const palettes = {
  heavy: [0xf6a456, 0xfff0cf],
  wave: [0x60baff, 0xdfffff],
  lunge: [0xff9132, 0xffffc1],
  guard: [0x27baff, 0xc0fbff],
  riposte: [0x64d4ff, 0xd5fcff],
  snipe: [0xff9131, 0xffffc1],
  sweep: [0xff8935, 0xffefb8],
  snare: [0x46eda4, 0xd6ffef],
  volley: [0x56deae, 0xfff0a3],
  quake: [0xfc5a1c, 0xffbe55],
  shatter: [0xff7431, 0xffde9d],
  break: [0xff5729, 0xffc778],
  reach: [0x61cbff, 0xeaffff],
  pierce: [0x55bbff, 0xebffff],
  freeze: [0x27baff, 0xe1ffff],
  beam: [0x648aff, 0xfcfaff],
  nova: [0xa045ff, 0xffcafd],
  spark: [0x5c88ff, 0xddfaff],
  leech: [0xe93f5f, 0xffbd9d],
  execute: [0xf62544, 0xffbe73],
  cleave: [0xfd9929, 0xffec94],
}
const polar = (p, a, r, h, absolute = false) => (absolute ? around(p, a, r, h - p.y) : floor(around(p, a, r), h))
export function techniqueFX(fx, basic) {
  const { ribbon, scatter, plate, star, light, braid, shock } = fx
  // Projectiles fan out even with no target. Real victims replace the closest free trajectories.
  function paths(origin, targets, yaw, distance, kind) {
    if (kind === 'pierce')
      return [targets.reduce((a, b) => (a.distanceToSquared(origin) > b.distanceToSquared(origin) ? a : b))]
    if (kind !== 'volley') return [targets[0]]
    const angles = [-0.61, -0.3, 0, 0.3, 0.61]
    const aims = [...targets]
    for (const p of targets) {
      if (!angles.length) break
      const score = (a) => polar(origin, yaw + a, distance, p.y, true).distanceToSquared(p)
      const closest = angles.reduce((a, b) => (score(a) < score(b) ? a : b))
      angles.splice(angles.indexOf(closest), 1)
    }
    for (const a of angles) aims.push(polar(origin, yaw + a, distance, 1))
    return aims
  }
  return function paint(v, age, low, halo) {
    const { motion, from, to, weaponTip } = v
    const { weapon, slot, ms } = motion,
      t = techniques[weapon][slot],
      kind = t?.effect || 'spark'
    const [a, b] = palettes[kind] || [0xff702e, 0xffe6a5]
    const ranged = weapons[weapon].group === 'ranged',
      magic = weapon === 'magic'
    const hit = contact(motion) / 1000,
      release = ranged ? arrowRelease(ms) / 1000 : hit * 0.62
    const f = cap(age / release),
      u = cap((age - release) / (hit - release)),
      w = cap((age - hit) / 0.65)
    const flash = sin(PI * Math.sqrt(w)),
      fade = 1 - w,
      wind = sin(PI * 0.76 * f) * (1 - u)
    const yaw = Math.atan2(to.x - from.x, to.z - from.z)
    const dist = from.distanceTo(to)
    const radius = techniqueRange(weapon, t)
    const targets = (v.targets ??= [to, ...(motion.hits || []).map((o) => new Vector3(o.x, 1 + altitude(o), o.z))])
    const grip = weaponTip?.() || polar(from, yaw, 0.77, from.y + 0.16, true)
    const high = magic || ranged
    if (high) v.origin ??= age >= release ? grip.clone() : undefined
    const origin = v.origin || grip
    const center = t?.area?.shape === 'circle' ? from : to

    const radiusHit = t?.area?.radius || radius
    if (!high) basic.blade(v, age, a)
    if (wind > 0) {
      glow(halo, grip, a, 0.72 * wind, 2.1)
      light(grip, a, wind * 6)
      star(grip, b, wind, 0.23, 0.69, 0.23, age * 5, age * 3)
      if (kind === 'guard' || kind === 'riposte')
        for (let i = -1; i <= 1; i++) {
          const angle = yaw + i * 0.61
          plate(around(from, angle, 1, -0.44), a, wind, 0.31, 1, 0.29, angle)
        }
      if (high)
        for (let i = 0; i < 3; i++) {
          const angle = yaw + (tau * i) / 3
          ribbon(
            i ? a : b,
            0.065,
            wind,
            (k) => around(grip, angle + age * 7 + k * 2, (1 - k) * 0.64, -0.56 * (1 - k)),
            14,
            true
          )
        }
    }
    if (high && age >= release && age < hit + 0.22 && kind !== 'nova') {
      v.paths ??= paths(from, targets, yaw, dist, kind)
      for (const end of v.paths) {
        if (ranged) {
          if (age < hit) {
            const tip = basic.missile(origin, end, u, weapon === 'crossbow', a, kind)
            glow(halo, tip, a, 0.68, 1.4)
          }
          continue
        }
        const point = origin.clone().lerp(end, u)
        const alpha = cap(1 - (age - hit) / 0.22)
        const axis = end.clone().sub(origin).normalize()
        if (kind === 'freeze') fx.shard(point, b, alpha, 0.28, 1.61, 0.28, 0, 0, axis)
        else star(point, b, alpha, 0.33, 0.98, 0.33, age * 7, age * 9)
        ribbon(a, 0.36, alpha, (k) => origin.clone().lerp(point, k), 7, true)
        braid(origin, point, a, b, 0.093, alpha, age * 17, 0.24)
        light(point, a, 14 * alpha)
      }
    }
    if (!high && age < hit + 0.31) {
      const spin = kind === 'sweep'
      const sweep = spin || t?.area?.shape === 'cone'
      const drive = cap((age - release * 0.69) / (hit * 0.57 + 0.31))
      const power = sin(PI * drive)
      if (sweep) {
        const span = spin ? tau : (t.area.degrees * PI) / 180
        for (let i = 0; i < 3; i++) {
          const r = radius * (0.54 + 0.43 * drive) - i * 0.18
          ribbon(
            i === 1 ? b : a,
            i === 1 ? 0.067 : 0.195,
            power,
            (k) => {
              const angle = yaw + span * (drive - (spin ? 0.1 : 0.5) - (1 - k) * 0.74)
              return polar(from, angle, r, 0.96 + 0.39 * sin(angle + 0.35) + i * 0.12)
            },
            low ? 17 : 36,
            true
          )
        }
      } else if (['heavy', 'lunge', 'execute', 'break', 'leech', 'reach'].includes(kind)) {
        const stab = kind === 'reach' || weapon === 'fencing'
        const start = polar(from, yaw, 0.62, stab ? 1.13 : 2.41)
        ribbon(
          a,
          0.164,
          power,
          (k) => {
            const p = start.clone().lerp(to, k)
            if (!stab) p.y += 0.62 * sin(PI * k)
            return p
          },
          20,
          true
        )
      }
    }
    if (age >= hit && w < 1) {
      glow(halo, center, a, 0.86 * flash, 3.8)
      light(center, a, flash * 17)
      if (kind === 'freeze') fx.glacier(center, radiusHit, w * 2, fade)
      else if (['quake', 'nova', 'shatter', 'sweep'].includes(kind)) {
        const edge = radiusHit * Math.sqrt(w)
        shock(center, edge, a, fade * 1.52)
        if (kind !== 'sweep') {
          for (let i = 0; i < (low ? 13 : 27); i++) {
            const angle = i * 2.4
            const q = polar(center, angle, edge * (0.68 + 0.29 * sin(i * 7) ** 2), 0.14)
            const size = (0.07 + 0.21 * cos(i * 7.2) ** 2) * flash
            if (kind === 'quake') {
              q.y += size * 2
              fx.rock(q, a, fade, size, size * 1.56, size, angle, w * 6)
              ribbon(a, 0.067, fade, (k) => polar(center, angle + 0.052 * sin(k * 27), edge * k, 0.079), 12)
            } else {
              q.y += size * (kind === 'nova' ? 5 : 2)
              if (kind === 'nova') star(q, i % 2 ? a : b, fade, size, size * 4, size, angle, w * 6)
              else fx.shard(q, a, fade, size * 0.52, size * 2.76, size * 0.6, angle, 1.18)
              ribbon(a, 0.112, fade, (k) => center.clone().lerp(q, k), 6, true)
            }
          }
        }
      }
    }
    // A piercing bolt deals damage at each victim's distance, not just at its final stop.
    const far = kind === 'pierce' && Math.max(0.01, ...targets.map((p) => Math.hypot(p.x - from.x, p.z - from.z)))
    for (const p of targets) {
      const contactAt = far ? release + ((hit - release) * Math.hypot(p.x - from.x, p.z - from.z)) / far : hit
      const k = (age - contactAt) / 0.65
      if (k < 0 || k >= 1) continue
      if (kind === 'snare')
        for (let i = 0; i < 7; i++) {
          const angle = (i * tau) / 7,
            height = sin(PI * Math.sqrt(k))
          fx.thorn(polar(p, angle, 0.48, 0.56 * height), a, height, 0.109, 1.37 * height, 0.14, angle + PI, 0.16)
        }
      if (kind === 'leech') braid(p, from, a, b, 0.118, flash, k * 11, 0.38)
      if (kind === 'execute') {
        for (const sign of [-1, 1])
          ribbon(a, 0.156, fade, (x) => around(p, yaw + PI / 2, sign * 1.49 * (x - 0.5), (x - 0.5) * 2), 8)
      }
      scatter(
        p,
        a,
        k,
        kind === 'heavy' ? 1.85 : 1.41,
        targets.length > 2 ? 10 : 21,
        ['break', 'quake', 'heavy'].includes(kind)
      )
    }
  }
}
