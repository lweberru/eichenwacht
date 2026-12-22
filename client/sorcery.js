import { weaponFX } from './weaponFX.js'
import { ground } from './relief.js'
import { fieldEffects } from './fieldFX.js'
import { sustainedMagic } from './auras.js'
import { techniqueFX } from './arts.js'
import { arrowRelease, arrowTravel, impactTime, taunt } from './combat.js'
import * as T from './vendor/three.module.min.js'

// One bounded set of instanced meshes for all simultaneous spells, including patrol fights.
export const palettes = {
  taunt: [0xff622b, 0xffdf84],
  fire: [0xff531e, 0xffcf49],
  burst: [0xff461b, 0xffa305],
  meteor: [0xff3510, 0xffd24b],
  bolt: [0x7867ff, 0xdeddff],
  chain: [0x13c9ff, 0xd9fcff],
  jump: [0x22cdff, 0xc0feff],
  ice: [0x00baff, 0xb7faff],
  blizzard: [0x277aff, 0xc9ffff],
  drain: [0xd31454, 0xff6893],
  heal: [0x23ed91, 0xeeff94],
  lifeflow: [0x39ff96, 0xe9ffab],
  spring: [0x14eacb, 0xaffeec],
  ward: [0xa444ff, 0xe9b9ff],
  invisible: [0x599aff, 0x89ffe6],
  disguise: [0xee8844, 0xffedaa],
  recall: [0x188eff, 0x7affff],
  light: [0xffd86b, 0xfff8c9],
  portal: [0xb470ff, 0x7cf7ff],
  learn: [0xff9133, 0xffec94],
  elixir: [0x99de49, 0xadffcb],
}
const tau = 2 * Math.PI
const { cos, sin, PI } = Math
const up = new T.Vector3(0, 1, 0)
const vec = (x, y, z) => new T.Vector3(x, y, z)
export function auraTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [n, a] of [
    [0, 1],
    [0.12, 0.69],
    [0.45, 0.19],
    [1, 0],
  ])
    g.addColorStop(n, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
export function sorcery(scene, glowTex, position = () => undefined) {
  const batches = [],
    alive = [],
    dummy = new T.Object3D()
  function batch(geometry, limit, additive = true, custom) {
    const material =
      custom ||
      new T.MeshBasicMaterial({
        transparent: additive,
        blending: additive ? T.AdditiveBlending : T.NormalBlending,
        depthWrite: !additive,
        side: T.DoubleSide,
      })
    const mesh = new T.InstancedMesh(geometry, material, limit)
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    batches.push(mesh)
    const pigment = new T.Color()
    return (p, c, intensity, w, h = w, d = w, yaw = 0, tilt = 0, dir) => {
      if (mesh.count >= limit || intensity <= 0 || w <= 0 || h <= 0) return
      dummy.position.copy(p)
      dummy.scale.set(w, h, d)
      if (dir) dummy.quaternion.setFromUnitVectors(up, dir)
      else dummy.rotation.set(tilt, yaw, 0, 'YXZ')
      dummy.updateMatrix()
      mesh.setMatrixAt(mesh.count, dummy.matrix)
      mesh.setColorAt(mesh.count++, pigment.setHex(c).multiplyScalar(intensity))
    }
  }
  const gem = batch(new T.OctahedronGeometry(1), 1600)
  const loop = batch(new T.TorusGeometry(1, 0.018, 5, 64), 100)
  const ray = batch(new T.CylinderGeometry(1, 1, 1, 5), 720)
  const dome = batch(new T.IcosahedronGeometry(1, 1), 20)
  batches.at(-1).material.wireframe = true
  const halos = Array.from({ length: 12 }, () => {
    const m = new T.Sprite(
      new T.SpriteMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    m.visible = false
    scene.add(m)
    return m
  })
  function cast(m, actor, time, origin) {
    const technique = m.motion && m.motion.slot >= 0
    if (!technique && !Object.hasOwn(palettes, m.fx) && !['arrow', 'swing', 'spark'].includes(m.fx))
      return
    if (alive.length >= 20) alive.shift()
    alive.push({
      technique,
      start: time + (!technique && m.motion && m.fx === 'arrow' ? arrowRelease(m.motion.ms) / 1000 : 0),
      grip: m.motion && actor.visible ? actor.weaponGrip : null,
      connected: m.value > 0,
      until: time + (m.flight || 0) / 1000,
      target: m.to,
      travel: (m.fx === 'arrow' && !m.motion && m.flight ? m.flight : arrowTravel) / 1000,
      motion: m.motion && { ...m.motion, began: 0 },
      weaponTip: m.motion && actor.visible ? actor.weaponTip : null,
      trace: [],
      from: origin?.clone() || actor.position.clone().add(vec(0, 1.51 + (actor.riding ? 1 : 0), 0)),
      staffBolt: origin && m.fx === 'bolt' && m.flight
        ? { travel: m.flight / 1000, colors: actor.role === 'cultist' ? palettes.fire : palettes.ward }
        : null,
      to: vec(m.x, ground(m.x, m.z) + 1.03, m.z),
      key: m.fx,
    })
  }
  const beam = (a, b, c, power, r) => {
    const delta = b.clone().sub(a)
    const length = delta.length()
    if (length > 0.001) ray(a.clone().lerp(b, 0.5), c, power, r, length, r, 0, 0, delta.normalize())
  }
  const basic = weaponFX(scene, { gem, loop, beam, batch })
  const art = techniqueFX({ gem, loop, beam, dome })
  const paintFields = fieldEffects(scene, { gem, beam, loop, batch })
  const paintAuras = sustainedMagic({ gem, beam, loop, batch }, position)
  function follow(to, id) {
    const p = id && position(id)
    if (p && Math.hypot(to.x - p.x, to.z - p.z) < 16) to.set(p.x, p.y + 1.03, p.z)
  }
  function paint(t, low, fields = [], clock, p, entities = [], eyes) {
    for (const mesh of batches) mesh.count = 0
    for (const halo of halos) halo.visible = false
    for (let j = alive.length - 1; j >= 0; j--) {
      const { start, from, to, key, motion } = alive[j]
      if (t < start) continue
      const age = Math.max(0, t - start)
      if (age > (alive[j].technique ? 2 : Math.max(1.55, alive[j].travel))) {
        alive.splice(j, 1)
        continue
      }
      const shot = alive[j]
      if (t <= shot.until) {
        follow(to, shot.target)
        if (shot.targets && motion?.hits)
          motion.hits.forEach((hit, i) => follow(shot.targets[i + 1], hit.to))
      }
      if (alive[j].technique) {
        art(alive[j], age, low, halos[j])
        continue
      }
      if (key === 'arrow' || key === 'swing' || key === 'spark') {
        basic.paint(shot, age, low, halos[j])
        continue
      }
      const [a, b] = shot.staffBolt?.colors || palettes[key]
      if (key === 'taunt') {
        for (let k = 0; k < 2; k++) {
          const progress = (age - 0.23 * k) / 0.95
          if (progress < 0 || progress >= 1) continue
          const r = 0.3 + (taunt.radius - 0.3) * (1 - (1 - progress) ** 2)
          const fade = 1 - progress ** 2
          loop(to.clone().add(vec(0, -0.75 + k * 0.22, 0)), k ? b : a, fade, r, r, 1, 0, PI / 2)
          const n = low ? 12 : 32
          for (let i = 0; i < n; i++) {
            const theta = ((i + k * 0.5) * tau) / n
            const x = to.x + r * cos(theta), z = to.z + r * sin(theta)
            const point = vec(x, ground(x, z) + 0.18 + 0.6 * progress, z)
            gem(point, i % 2 ? a : b, fade, 0.08, 0.46 * fade, 0.08, theta, 0)
          }
        }
        continue
      }
      const cold = key === 'ice' || key === 'blizzard',
        spark = ['chain', 'jump', 'bolt'].includes(key)
      const fly = cold || key === 'fire' || key === 'drain' || key === 'meteor' || key === 'burst'
      const wide = ['blizzard', 'spring', 'burst', 'meteor'].includes(key)
      const radius = wide ? 4.6 : 2
      const impact = shot.staffBolt?.travel ?? impactTime(key) / 1000
      const u = Math.min(1, Math.max(0, (age - impact) / (1.46 - impact)))
      const fade = (1 - u) ** 1.4
      const path = (f) => {
        const p = from.clone().lerp(to, f)
        p.y += 1.36 * sin(f * PI)
        if (key === 'meteor') p.set(to.x - 4 * (1 - f), to.y + 10 * (1 - f), to.z - 3 * (1 - f))
        return p
      }
      if (fly && age < impact + 0.24) {
        const f = age / impact
        for (let i = 0; i < 21; i++) {
          const k = f - i * 0.03
          if (k < 0 || k > 1) continue
          const q = path(k),
            s = 1 - i / 22
          q.x += sin(i * 2) * 0.16 * (1 - s)
          q.y += cos(i * 4) * 0.26 * (1 - s)
          gem(q, i < 3 ? b : a, s, 0.36 * s, (key === 'meteor' ? 0.88 : 0.51) * s, 0.42 * s, i, k * 6)
        }
      }
      // Enemy staff bolts travel from the moving gem to their target.
      let boltHead
      if (shot.staffBolt && age < impact + 0.13) {
        const head = from.clone().lerp(to, Math.min(1, age / impact))
        const power = 1 - Math.max(0, age - impact) / 0.13
        beam(from, head, a, power, 0.055)
        beam(from, head, b, power, 0.018)
        gem(head, b, power, 0.13)
        if (age < impact) boltHead = head
      } else if (spark && !shot.staffBolt && age < 0.67) {
        for (let branch = 0; branch < (key === 'jump' ? 1 : 3); branch++) {
          let prev = branch === 1 ? to.clone().add(vec(0.5, 8, 0)) : from
          const top = prev.clone()
          for (let i = 1; i <= 13; i++) {
            const p = top.clone().lerp(to, i / 13),
              weight = sin((PI * i) / 13),
              seed = i * 137 + branch * 79 + Math.floor(age * 22) * 29
            p.add(
              vec(0.39 * sin(seed), 0.6 * cos(seed * 3), 0.45 * cos(seed * 11)).multiplyScalar(weight),
            )
            beam(prev, p, a, fade * 0.56, branch === 2 ? 0.045 : 0.115)
            beam(prev, p, b, fade, branch === 2 ? 0.017 : 0.038)
            prev = p
          }
        }
      }
      const halo = halos[j]
      if (halo) {
        halo.visible = true
        halo.position.copy(boltHead || (fly && age < impact ? path(age / impact) : to))
        halo.material.color.setHex(a)
        halo.material.opacity = Math.min(1, fade * 1.35)
        halo.scale.setScalar(boltHead ? 1.7 : (wide ? 9 : 5) * (0.6 + sin(u * PI) * 0.57))
      }
      if (age < impact) continue
      const extent = radius * (0.29 + 0.71 * (1 - (1 - u) ** 4)),
        floor = vec(to.x, to.y - 0.887, to.z)
      loop(floor, a, fade, extent, extent, 1, 0, PI / 2)
      loop(floor, b, fade, extent * 0.87, extent * 0.87, 1, 0, PI / 2)
      for (let i = 0; i < 12; i++) {
        const angle = (tau * i) / 12 + u
        gem(
          floor.clone().add(vec(cos(angle) * extent, 0.05, sin(angle) * extent)),
          b,
          fade,
          0.102,
          0.056,
          0.206,
          -angle,
        )
      }
      if (key === 'ward' || key === 'disguise' || key === 'learn') {
        dome(to, a, fade * 0.58, 1.64)
        for (let i = 0; i < 3; i++)
          loop(to, b, fade * 0.7, 1.66, 1.66, 1, t * 1.41 + (i * tau) / 3, 0.49)
      }
      if (key === 'recall' || key === 'invisible' || key === 'learn' || key === 'spring') {
        for (let i = 0; i < 4; i++) {
          const z = (u + i * 0.24) % 1
          loop(
            floor.clone().add(vec(0, z * 4, 0)),
            i % 2 ? a : b,
            fade,
            1.3 - z * 0.67,
            1.3 - z * 0.67,
            1,
            0,
            PI / 2,
          )
        }
      }
      for (let i = 0; i < (low ? 42 : 68); i++) {
        const angle = i * 2.39996,
          seed = ((i * 19 + 3) % 67) / 67,
          life = 1 - u
        const m = radius * (0.2 + 0.8 * seed)
        const spin = fly ? angle : angle + u * 4
        const r = m * (fly || spark ? Math.sqrt(u) : 0.53)
        const pt = to.clone().add(vec(cos(spin) * r, 0, sin(spin) * r))
        pt.y = fly || spark ? 0.22 + sin(u * PI) * (1 + seed * 3) : 0.16 + 4 * ((u + seed) % 1)
        if (key === 'drain') pt.lerp(from, u)
        const height = cold && i % 3 === 0 ? 1.32 : wide ? 0.32 : 0.183
        gem(
          pt,
          i % 3 ? b : a,
          fade * 1.4,
          (cold ? 0.17 : 0.09) * life,
          height * life,
          0.086 * life,
          -spin,
          cold ? 0.38 : sin(angle),
        )
      }
    }
    basic.flush()
    paintFields(fields, clock, low, p)
    paintAuras(entities, clock, t, low, eyes)
    for (const mesh of batches) {
      mesh.visible = mesh.count > 0
      if (mesh.visible) {
        mesh.instanceMatrix.needsUpdate = true
        mesh.instanceColor.needsUpdate = true
      }
    }
  }
  return {
    cast,
    paint,
    clear: () => {
      alive.length = 0
      // The motion preview stops painting attacks when switching to a gait.
      for (const mesh of batches) mesh.visible = false
      for (const halo of halos) halo.visible = false
      basic.flush()
    },
  }
}
