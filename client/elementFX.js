import * as T from './vendor/three.module.min.js'
import { ground } from './relief.js'
import { effectModels } from './effectModels.js'
import { streams } from './streams.js'

export const vec = (...a) => new T.Vector3(...a)
export const cap = (x) => Math.max(0, Math.min(1, x))
const { sin, cos, PI } = Math,
  tau = PI * 2
export function around(p, a, r, h = 0) {
  return vec(p.x + r * sin(a), (p.y ?? 0) + h, p.z + r * cos(a))
}
export function floor(p, h = 0) {
  return vec(p.x, ground(p.x, p.z) + h, p.z)
}
export function glow(sprite, p, color, power, size) {
  if (!sprite || power <= 0) return
  sprite.visible = true
  sprite.position.copy(p)
  sprite.material.color.setHex(color)
  sprite.material.opacity = power
  sprite.scale.setScalar(size)
}
export function elements(scene, batch) {
  const phase = { value: 0 }
  const models = effectModels(batch, phase)
  const { ribbon, flush } = streams(scene)
  // Reuse a single light. Keep the shader light count stable even on idle frames.
  const source = new T.PointLight(0xffab42, 0, 9)
  scene.add(source)
  let viewer, best, low
  function begin(t, sparse, p) {
    phase.value = t
    low = sparse
    viewer = p
    source.intensity = best = 0
  }
  function light(p, c, power) {
    const score = power / (1 + (viewer ? Math.hypot(viewer.x - p.x, viewer.z - p.z) * 0.22 : 0))
    if (score > best) {
      best = score
      source.position.copy(p)
      source.color.setHex(c)
      source.intensity = power
    }
  }
  function shock(p, r, color, power, h = 0.11) {
    if (power <= 0 || r <= 0) return
    for (let i = 0; i < 2; i++)
      ribbon(color, 0.09 + 0.025 * r, power, (u) => floor(around(p, (u + i) * PI, r), h), low ? 12 : 28)
  }
  function scatter(p, c, u, r = 1, count = 19, heavy = false) {
    if (u < 0 || u >= 1) return
    const n = low ? Math.ceil(count * 0.52) : count
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996,
        speed = r * (0.45 + 0.56 * cos(i * 3.71) ** 2)
      const point = (k) =>
        around(p, a, speed * (1 - (1 - k) ** 2), speed * (0.32 + sin(i * 13.9)) * k + 1.6 * k - 2.46 * k * k)
      const q = point(u),
        fade = (1 - u) ** 1.4
      if (q.y < ground(q.x, q.z)) continue
      const size = (0.023 + 0.024 * (i % 3)) * fade
      if (heavy && i % 3 === 0) models.rock(q, c, fade, size * 1.6, size * 1.1, size * 1.4, a + u * 5, u * 4)
      else models.star(q, i % 4 ? c : 0xfffad6, fade, size, size * 3, size, a, u * 8)
      if (!low || i % 2 === 0)
        ribbon(
          i % 4 ? c : 0xffdf8f,
          0.027 + 0.026 * fade,
          fade * 1.35,
          (t) => point(Math.max(0, u - (1 - t) * 0.14)),
          4,
          true
        )
    }
  }
  function comet(p, back, size, s, spin, stone) {
    const tail = back.clone().sub(p)
    const length = tail.length()
    if (length > 0.001) {
      models.flame(p, 0xffffff, s, size * 1.22, length, size * 1.22, 0, 0, tail.normalize())
      if (!stone) ribbon(0xff6013, size * 1.6, 0.38 * s, (u) => back.clone().lerp(p, u), 8, true)
    }
    if (stone) models.rock(p, 0xff5d0c, s, size, size, size, spin * 2, spin * 3)
    else models.orb(p, 0xffffff, s, size, size, size, spin * 2, spin * 3)
    light(p, 0xff7926, 28 * size * s)
  }
  function erupt(p, r, u, power = 1) {
    if (u < 0 || u >= 1) return
    const s = (1 - u) * power,
      wave = Math.sqrt(u)
    light(p, 0xff7722, 44 * s * s)
    const n = low ? 6 : 13
    for (let i = 0; i < n; i++) {
      const a = i * 2.4
      const q = floor(around(p, a, (r * wave * (i % 4)) / 4), 0.03)
      const h = (0.8 + r * 0.51) * (0.7 + 0.4 * cos(a * 7)) * s * (0.6 + sin(wave * PI))
      models.flame(q, 0xffffff, s, 0.29 * h, h, 0.28 * h, a, 0.6 * wave)
    }
    shock(p, r * wave, 0xff6419, s * 1.6)
    scatter(p, 0xff7712, u, r, low ? 16 : 31, true)
  }
  function glacier(p, r, progress, power = 1) {
    const n = low ? 12 : 23
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        d = r * (0.19 + 0.78 * ((i * 0.618) % 1))
      const q = floor(around(p, a, d)),
        s = power * cap((progress - (d / r) * 0.56) * 5)
      const h = (0.64 + 1.26 * (0.5 + 0.5 * sin(i * 7.82))) * s
      q.y += h * 0.38
      models.shard(q, 0xb7faff, s, h * 0.16, h, h * 0.18, a, 0.22 + 0.38 * cos(i) ** 2)
      q.y += h * 0.62
      models.star(q, 0xdfffff, s, 0.074, 0.3, 0.074, a, progress * PI)
    }
    if (progress < 1) shock(p, r * Math.sqrt(progress), 0x6ceaff, power)
  }
  // Wind two tapered strands around the line joining the actors. No assumptions
  // about the terrain or the angle of the incoming shot.
  function braid(from, to, c, d, width, power, angle, radius, trail = false) {
    const axis = to.clone().sub(from)
    if (axis.lengthSq() < 0.0001) return
    axis.normalize()
    const side = axis
      .clone()
      .cross(Math.abs(axis.y) > 0.94 ? vec(1, 0, 0) : vec(0, 1, 0))
      .normalize()
    const up = side.clone().cross(axis)
    for (const sign of [-1, 1])
      ribbon(
        sign === 1 ? c : d,
        width,
        power,
        (u) => {
          const a = angle + u * 9,
            r = radius * sign * sin(PI * u)
          return from
            .clone()
            .lerp(to, u)
            .addScaledVector(side, r * cos(a))
            .addScaledVector(up, r * sin(a))
        },
        low ? 12 : 26,
        trail
      )
  }
  return { ...models, begin, flush, light, scatter, shock, comet, erupt, glacier, ribbon, braid }
}
