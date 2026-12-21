import { altitude } from './relief.js'
import { techniques, contact, techniqueRange, arrowRelease } from './combat.js'
import { weapons } from './progression.js'
import { Vector3 } from './vendor/three.module.min.js'

const { sin, cos, PI } = Math,
  tau = 2 * PI
const palettes = {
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
const cap = (n) => Math.max(0, Math.min(1, n))
const polar = (p, a, r, h, absolute = false) => {
  const v = new Vector3(p.x + sin(a) * r, h, p.z + cos(a) * r)
  if (!absolute) v.y += altitude(v)
  return v
}
export function techniqueFX({ gem, loop, beam, dome }) {
  // Projectiles fan out even with no target. Real victims replace the closest free trajectories.
  function paths(origin, targets, yaw, distance, kind) {
    if (kind === 'pierce')
      return [
        targets.reduce((a, b) => (a.distanceToSquared(origin) > b.distanceToSquared(origin) ? a : b)),
      ]
    if (kind !== 'volley') return [targets[0]]
    const angles = [-0.61, -0.3, 0, 0.3, 0.61]
    const aims = [...targets]
    for (const p of targets) {
      const score = (a) => polar(origin, yaw + a, distance, p.y, true).distanceToSquared(p)
      const closest = angles.reduce((a, b) => (score(a) < score(b) ? a : b))
      angles.splice(angles.indexOf(closest), 1)
    }
    for (const a of angles) aims.push(polar(origin, yaw + a, distance, 1))
    return aims
  }
  return function paint(v, age, low, halo) {
    const { motion, from, to, trace, weaponTip } = v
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
    const targets = (v.targets ??= [
      to,
      ...(motion.hits || []).map((o) => new Vector3(o.x, 1 + altitude(o), o.z)),
    ])
    const grip = weaponTip?.() || polar(from, yaw, 0.77, from.y + 0.16, true)
    const high = magic || ranged
    if (high) v.origin ??= age >= release ? grip.clone() : undefined
    const origin = v.origin || grip
    const center = t?.area?.shape === 'circle' ? from : to
    const ground = (p, r, c, n, h = 0.08) =>
      loop(p.clone().setY(altitude(p) + h), c, n, r, r, 1, 0, PI / 2)
    if (halo) {
      halo.visible = true
      halo.material.color.setHex(a)
      halo.material.opacity = Math.min(0.91, 0.67 * wind + 0.89 * flash + 0.53 * sin(u * PI))
      halo.position.copy(age < hit ? grip : center)
      halo.scale.setScalar(age < hit ? 2.36 : 3 + 2 * flash)
    }
    if (slot >= 0 && wind > 0) {
      ground(from, 0.7 + 0.58 * f, a, wind * 0.67)
      for (let i = 0; i < 12; i++) {
        const angle = yaw + (i * tau) / 12 + f
        const p = polar(from, angle, 1.14 - 0.42 * f, 0.12 + 0.38 * ((i + f) % 1))
        gem(p, i % 2 ? a : b, 0.86 * wind, 0.021, 0.063, 0.021, angle, 0.51)
        if (magic) beam(p, polar(from, angle + 0.27, 0.77, 0.1), a, wind * 0.44, 0.012)
      }
      if (kind === 'guard' || kind === 'riposte')
        dome(polar(from, yaw, 0.46, 1.08), a, wind * 0.38, 1.25, 1.31, 1.25)
      if (kind === 'snipe' || kind === 'beam')
        for (const x of [1, 1.38])
          loop(grip, b, wind * 0.88, (0.42 - f * 0.31) * x, (0.42 - f * 0.31) * x, 1, yaw, 0)
    }
    if (high && age >= release && age < hit + 0.32 && kind !== 'nova') {
      v.paths ??= paths(from, targets, yaw, dist, kind)
      for (const end of v.paths) {
        const dir = end.clone().sub(origin).normalize()
        const point = origin.clone().lerp(end, u)
        const alpha = cap(1 - (age - hit) / 0.32)
        const tail = point.clone().lerp(origin, kind === 'beam' || kind === 'snipe' ? 1 : 0.58)
        beam(tail, point, a, alpha * 0.65, magic ? 0.062 : 0.026)
        beam(tail, point, b, alpha * 1.72, magic ? 0.018 : 0.009)
        gem(point, b, 1.9 * alpha, 0.093, 0.26, 0.093, 0, 0, dir)
        if (kind === 'beam' || kind === 'snipe' || kind === 'pierce')
          for (let j = 0; j < 4; j++) {
            const p = origin.clone().lerp(point, (j + 1) * 0.19)
            loop(p, a, alpha, 0.18 + j * 0.044, 0.18 + j * 0.044, 1, yaw, 0)
          }
      }
    }
    if (!high) {
      if (age < hit + 0.25) trace.push({ p: grip, t: age })
      while (trace.length > 16 || trace[0]?.t < age - 0.21) trace.shift()
      for (let i = 1; i < trace.length; i++) {
        const n = 1 - (age - trace[i - 1].t) / 0.21
        beam(trace[i - 1].p, trace[i].p, a, n * 0.76, 0.086 * n)
        beam(trace[i - 1].p, trace[i].p, b, n * 1.6, 0.027 * n)
      }
      const spin = kind === 'sweep'
      if (spin || t?.area?.shape === 'cone') {
        const span = spin ? tau : (t.area.degrees * PI) / 180
        const drive = cap((age - release * 0.72) / (hit * 0.9))
        const power = sin(PI * drive)
        const steps = low ? 14 : 32
        for (let j = 0; j < steps && power > 0; j++) {
          const a0 = yaw + span * (drive - (spin ? 0.1 : 0.5) - (j / steps) * 0.72)
          const n = 1 - j / steps
          for (let k = 0; k < 2; k++) {
            const r = radius * (0.54 + 0.34 * drive) - k * 0.29,
              y = 0.92 + 0.46 * sin(a0 + 0.35) + k * 0.14
            beam(
              polar(from, a0, r, y),
              polar(from, a0 - (span * 0.74) / steps, r, y),
              k ? a : b,
              n * power * (k ? 0.81 : 1.28),
              (0.018 + 0.072 * n) * power,
            )
          }
        }
      }
      if (kind === 'sweep' && flash > 0) ground(from, radius * (0.73 + 0.27 * w), a, flash * 0.81)
      if (['heavy', 'lunge', 'execute', 'break', 'leech', 'reach'].includes(kind)) {
        const start = polar(from, yaw, 0.7, kind === 'reach' ? 1.1 : 2.6)
        beam(start, to, a, sin(u * PI), 0.105)
        beam(start, to, b, sin(u * PI), 0.036)
      }
    }
    if (age < hit || w >= 1) return
    if (kind !== 'sweep' && t?.area && ['circle', 'burst'].includes(t.area.shape)) {
      const r = t.area.radius || radius
      const edge = r * Math.sqrt(w)
      ground(center, edge, a, 1.6 * fade)
      ground(center, edge * 0.87, b, 0.95 * fade, 0.16)
      for (let j = 0; j < (low ? 18 : 40); j++) {
        const angle = j * 2.4
        const p = polar(center, angle, edge * (0.66 + 0.33 * sin(j * 4) ** 2), 0.08)
        const length = (0.24 + sin(j * 3.1) ** 2) * (magic ? 1.88 : 0.84) * flash
        gem(
          p.clone().setY(altitude(p) + length * 0.56),
          j % 3 ? a : b,
          1.3 * fade,
          0.087,
          length,
          0.087,
          angle,
          0.47,
        )
        if (kind === 'quake' || kind === 'nova')
          beam(p, polar(center, angle + 0.06, edge * 0.4, 0.04), a, 0.67 * fade, 0.022)
      }
    }
    for (const p of targets) {
      if (kind === 'snare')
        for (let k = 0; k < 4; k++) ground(p, 0.68 - 0.33 * w, k % 2 ? a : b, fade, 0.22 + 0.29 * k)
      if (kind === 'leech') beam(p, from, b, flash, 0.047)
      const count = low ? 7 : targets.length > 2 ? 12 : 26
      for (let i = 0; i < count; i++) {
        const angle = i * 2.399,
          speed = 0.62 + sin(i * 4.4) ** 2 * 1.14
        const end = polar(
          p,
          angle,
          speed * Math.sqrt(w),
          p.y + speed * (1.9 * w + cos(i) * w) - 2.36 * w * w,
          true,
        )
        beam(end, end.clone().lerp(p, 0.21 * fade), i % 3 ? a : b, fade * 1.45, 0.027 * fade)
        gem(end, b, fade, 0.026, 0.067, 0.026, angle, 1)
      }
    }
  }
}
