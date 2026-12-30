import { spells } from './world.js'
import { zonesOfMagic } from './elements.js'
import { taunt, impactTime } from './combat.js'
import { around, cap, floor, glow, vec } from './elementFX.js'

const { sin, cos, PI } = Math,
  tau = PI * 2
const up = vec(0, 1, 0)
const spellShapes = {arcspark:'bolt',ray:'fire',splinter:'ice',sting:'drain',bloodreap:'drain',gust:'heal',veil:'ward',bloodmark:'ward'}
const electric = new Set(['bolt', 'chain', 'jump'])
const projectiles = new Set(['fire', 'ice', 'burst', 'blizzard', 'meteor', 'drain'])
const healing = new Set(['heal', 'lifeflow', 'spring', 'chorus', 'elixir'])
export function spellFX(fx) {
  const { ribbon, scatter, star, shard, braid, light, loop, shock, plate, leaf } = fx
  function lightning(from, to, a, b, power, age, low) {
    const tick = Math.floor(age * 22)
    const length = from.distanceTo(to)
    const steps = Math.max(9, Math.ceil(Math.min(length, 24) * (low ? 1.4 : 2.6)))
    const width = Math.min(0.56, length * 0.065)
    const bolt = (u) => {
      const rough = width * sin(PI * u) ** 0.52
      const n = tick + Math.round(u * steps)
      return from
        .clone()
        .lerp(to, u)
        .add(vec(sin(n * 37.17), cos(n * 67.32), sin(n * 82.74)).multiplyScalar(rough))
    }
    ribbon(a, 0.28, power * 0.93, bolt, steps)
    ribbon(b, 0.071, power * 1.35, bolt, steps)
    for (let i = 1; i <= (low ? 2 : 5); i++) {
      const root = bolt(Math.round((steps * i) / 7) / steps)
      const branch = bolt((i + 1) / 7).add(vec(sin(i + tick), cos(3 * i), sin(i * 8)).multiplyScalar(width * 2.35))
      ribbon(
        a,
        0.069,
        power,
        (u) =>
          branch
            .clone()
            .lerp(root, u)
            .addScaledVector(up, sin(u * 23) * 0.14 * sin(u * PI)),
        8,
        true
      )
    }
  }
  function flourish(p, a, b, u, low, key) {
    const s = sin(PI * Math.sqrt(u)),
      group = key === 'chorus',
      well = key === 'spring'
    const n = low ? 9 : 18
    for (let i = 0; i < n; i++) {
      const k = (i * 0.618 + u * 1.5) % 1,
        angle = i * 2.4 + u * 4
      const q = around(p, angle, (0.43 + sin(k * PI) * 0.37) * (well ? 1.48 : 1), -1 + 2.55 * k)
      const size = 0.092 * s * sin(k * PI)
      if (i % 3) leaf(q, a, 1, size, size * 3.1, size, angle, 1.3 * k + 0.5)
      else star(q, b, s, size, size * 4, size, angle)
    }
    const turns = group ? 5 : well ? 4 : 2
    for (let i = 0; i < turns; i++) {
      const angle = (i * tau) / turns
      ribbon(
        i % 2 ? a : b,
        0.098,
        s,
        (k) => {
          const f = (k - 1) * 0.52 + u * 1.3
          if (well) return around(p, angle + f, 0.22 + 1.35 * k, -0.92 + 1.93 * sin(PI * k))
          if (group) return around(p, angle + u, 0.66 + 0.24 * sin(k * PI), -0.93 + 2.8 * k)
          return around(p, angle + f * 6.8, 0.66 + 0.22 * sin(k * PI), -0.92 + 2.44 * cap(f))
        },
        22,
        !group
      )
    }
    light(p, a, s * 7)
  }
  return (v, age, low, halo, colors) => {
    const { to, from } = v
    const key = spellShapes[v.key] || v.key
    const [a, b] = v.staffBolt?.colors || colors
    const impact = v.staffBolt?.travel ?? impactTime(key) / 1000
    const u = cap((age - impact) / (1.46 - impact))
    const s = (1 - u) ** 1.35,
      pulse = sin(PI * Math.sqrt(u))
    const f = impact ? cap(age / impact) : 1
    const yaw = Math.atan2(to.x - from.x, to.z - from.z)
    if (key === 'taunt') {
      for (let k = 0; k < 2; k++) {
        const w = (age - 0.23 * k) / 0.95
        if (w < 0 || w >= 1) continue
        const r = 0.3 + (taunt.radius - 0.3) * (1 - (1 - w) ** 2)
        loop(floor(to, 0.24 + k * 0.22), k ? b : a, 1 - w * w, r, r, 1, 0, PI / 2)
        shock(to, r, a, 1 - w * w, 0.26 + k * 0.22)
        for (let i = 0; i < 12; i++) {
          const ang = ((i + k * 0.5) * tau) / 12
          plate(floor(around(to, ang, r), 0.48 + 0.38 * w), a, 1 - w, 0.16, 0.53, 0.18, ang)
        }
      }
      return
    }
    if (Object.hasOwn(zonesOfMagic, key)) {
      // The server snapshot owns the field itself, including on a late join.
      const k = cap(age / 0.56)
      if (k < 1) braid(from, floor(to, 0.17), a, b, 0.118, 1 - k, k * 9, 0.29)
      return
    }
    if (electric.has(key)) {
      const head = from.clone().lerp(to, f)
      if (age < impact + 0.33) {
        const power = cap(1 - (age - impact) / 0.33)
        if (v.staffBolt) braid(from, head, a, b, 0.126, power, age * 28, 0.18, true)
        else lightning(from, head, a, b, power, age, low)
        star(head, b, 1, 0.28, 0.96, 0.28, age * 8, age * 5)
        glow(halo, head, a, power, 2.4)
        light(head, a, 14 * power)
      }
    } else if (projectiles.has(key)) {
      const meteor = key === 'meteor',
        cold = key === 'ice' || key === 'blizzard'
      const path = (k) => {
        if (meteor) return to.clone().addScaledVector(vec(-4, 10, -3), 1 - k * k)
        const p = from.clone().lerp(to, k)
        p.y += Math.min(1.34, 0.11 * from.distanceTo(to)) * sin(PI * k)
        return p
      }
      if (age < impact) {
        const p = path(f),
          tail = path(Math.max(0, f - 0.32))
        glow(halo, p, a, 0.78, meteor ? 4.7 : 2.5)
        if (cold) {
          const axis = p
            .clone()
            .sub(path(f - 0.001))
            .normalize()
          shard(p, a, 1, 0.18, 1.56, 0.18, 0, 0, axis)
          braid(tail, p, a, b, 0.106, 1, age * 20, 0.23, true)
          for (let i = 1; i < 8; i++) {
            const q = around(path(Math.max(0, f - i * 0.038)), i * 2.4, 0.22, cos(i) * 0.27)
            shard(q, b, 1 - i / 9, 0.06, 0.36, 0.078, 0, 0, axis)
          }
        } else if (key === 'drain') {
          braid(from, p, a, b, 0.15, 1, -age * 18, 0.3, true)
          star(p, a, 1, 0.32, 0.94, 0.33, age * 6, age * 9)
        } else {
          const r = meteor ? 0.65 : key === 'burst' ? 0.4 : 0.27
          fx.comet(p, tail, r, 1, age * 4, meteor)
          ribbon(a, r * 1.44, 0.23, (k) => path(Math.max(0, f - (1 - k) * 0.46)), 18, true)
          for (let i = 0; i < (low ? 4 : 10); i++) {
            const k = (age * 3.3 + i * 0.618) % 1
            const q = around(path(Math.max(0, f - 0.35 * k)), i * 2.4, k * r, k * r * cos(i * 7))
            fx.flame(q, 0xffffff, 1 - k, 0.11, 0.44, 0.12, i, 0.8)
          }
        }
      }
    }
    if (age < impact || u >= 1) return
    if (projectiles.has(key) || electric.has(key)) {
      const radius = v.motion?.radius || spells[key]?.radius || 1.55
      const ring = Math.min(radius, 1.74) * (0.14 + Math.sqrt(u))
      if (electric.has(key))
        for (let i = 0; i < 2; i++)
          loop(to, i ? a : b, 0.24 * s * s, ring, ring, 1, yaw + i * PI * 0.5, PI * 0.28 + u)
      glow(halo, to, a, s * 0.88, 3.8)
      if (electric.has(key)) {
        scatter(to, a, u * 1.8, 1.44)
        light(to, a, s * s * 13)
      } else if (key === 'drain') {
        braid(to, from, a, b, 0.12, s, -age * 19, 0.51)
        for (let i = 0; i < 9; i++) {
          const k = cap(1.78 * u - i * 0.072)
          const q = around(to.clone().lerp(from, k), k * 8 + i * 2.4, sin(k * PI) * 0.42)
          star(q, i % 3 ? a : b, sin(k * PI), 0.122, 0.38, 0.12, age * 7, i)
        }
        light(from, a, 8 * pulse)
      } else if (key === 'ice' || key === 'blizzard') {
        fx.glacier(to, radius, u * 2, s)
        scatter(to, b, u, 1.36)
        if (key === 'blizzard')
          for (let i = 0; i < 3; i++)
            ribbon(
              i % 2 ? a : b,
              0.163,
              s,
              (k) => around(to, (i * tau) / 3 + u * 9 + k * 3, radius * (0.49 + k * 0.36), -1 + 1.9 * k),
              24,
              true
            )
      } else fx.erupt(to, radius, u)
      return
    }
    glow(halo, to, a, pulse * 0.59, 2.87)
    if (healing.has(key)) {
      if (v.target !== v.owner && from.distanceTo(to) > 1.45) braid(from, to, a, b, 0.075, s, u * 12, 0.21)
      flourish(to, a, b, u, low, key)
    } else if (key === 'ward' || key === 'aegis') {
      const team = key === 'aegis'
      if (team) braid(from, to, a, b, 0.084, s, u * 12, 0.18)
      for (let i = 0; i < (team ? 8 : 5); i++) {
        const angle = (i * tau) / (team ? 8 : 5) + u * (team ? -1 : 1)
        const q = around(to, angle, 0.66 + 0.59 * pulse, -0.64 + u * 1.83)
        plate(q, a, pulse, 0.24, 0.81, 0.26, angle)
      }
      shock(to, 1.3 * Math.sqrt(u), b, s)
    } else if (key === 'portal' || key === 'recall') {
      const gate = key === 'portal',
        r = gate ? 1.08 : 1.28 - u
      const center = to.clone().addScaledVector(up, 0.32)
      if (gate) fx.gate(center, a, pulse, r * pulse, 1.53, 0.29, v.facing)
      for (let j = 0; j < (low ? 9 : 18); j++) {
        const angle = j * 2.39996 + u * 5
        const rise = (u * 1.35 + j * 0.618) % 1
        const p = gate
          ? center
              .clone()
              .add(
                vec(
                  cos(angle) * r * pulse * cos(v.facing),
                  sin(angle) * 1.53,
                  -cos(angle) * r * pulse * sin(v.facing)
                )
              )
          : around(to, angle, r, -0.91 + rise * 3.48)
        if (gate) star(p, b, pulse, 0.077, 0.29, 0.066, v.facing, angle)
        else shard(p, b, pulse * sin(PI * rise), 0.068, 0.43, 0.075, angle, 0.35)
      }
      for (let i = 0; i < 3; i++)
        ribbon(
          i ? b : a,
          0.144,
          pulse,
          (k) => {
            const ang = ((i + k) * tau) / 3 + u * 4
            if (!gate) return around(to, ang + 3 * k, r, -0.91 + k * 3.6)
            const x = cos(ang) * r * pulse
            return center.clone().add(vec(x * cos(v.facing), sin(ang) * 1.53, -x * sin(v.facing)))
          },
          24
        )
      light(to, a, 12 * pulse)
    } else {
      const veil = key === 'invisible',
        mask = key === 'disguise'
      const focus = around(to, 0, 0, veil ? 0 : mask ? 0.56 : 1.29)
      const n = low ? 11 : 22
      for (let j = 0; j < n; j++) {
        const k = j / n,
          ang = k * tau + u * 3
        const r = veil ? 0.98 * (1 - u) : mask ? 0.57 : 0.44 + 0.21 * sin(k * PI)
        const q = around(focus, ang, r, veil ? 2.36 * k - 1 : mask ? sin(ang * 3) * 0.18 : cos(ang) * 0.11)
        if (mask) leaf(q, a, pulse, 0.112, 0.44, 0.15, ang, u * 3)
        else star(q, j % 3 ? a : b, pulse, 0.054, 0.24, 0.06, ang, u * 4)
      }
      if (veil || mask)
        for (let i = 0; i < 3; i++)
          ribbon(
            a,
            0.16,
            pulse,
            (k) => around(to, u * 5 + (i * tau) / 3 + k * 4, veil ? 1 - u : 0.73, -1 + k * 2.63),
            21,
            true
          )
      else {
        star(focus, b, pulse, 0.32, 0.97, 0.32, u * 3)
        light(focus, a, pulse * 12)
        glow(halo, focus, a, pulse, 2.43)
      }
    }
  }
}
