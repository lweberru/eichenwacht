import { weaponFX } from './weaponFX.js'
import { ground } from './relief.js'
import { fieldEffects } from './fieldFX.js'
import { pathEffects } from './pathEffects.js'
import { sustainedMagic } from './auras.js'
import { techniqueFX } from './arts.js'
import { elements } from './elementFX.js'
import { spellFX } from './spellFX.js'
import { spells } from './world.js'
import { arrowRelease, arrowTravel } from './combat.js'
import * as T from './vendor/three.module.min.js'

function petImpact(fx, from, to, {animal, special}, age, low) {
  const colors = { hare:0x9fffaa, fox:0xff9b58, wolf:0xd9efff, boar:0xeead70, stag:0xffda88,
    owl:0x70caff, mistfox:0x71eaff, starstag:0xdbadff, wyrm:0xff7025 }
  const tint = colors[animal]
  const fire = animal === 'wyrm', frost = animal === 'mistfox', star = animal === 'starstag'
  const u = Math.min(1,age / 0.18), strength = Math.min(1,(0.57-age)*4)
  if (special && (fire || frost || star)) {
    const n = low ? 1 : star ? 3 : 2
    for (let i=0; i<n; i++) {
      fx.ribbon(i ? tint : fire ? 0xffd555 : 0xe9ffff, fire ? 0.155 : 0.055, strength, v => {
        const w = v*u, phase = w*8 - age*15 + i*2.1
        const q = from.clone().lerp(to,w)
        const r = Math.sin(w*Math.PI)*(star ? 0.32 : 0.11)
        q.y += r * (Math.cos(phase) + 0.7)
        q.x += r * Math.sin(phase)
        q.z += r * Math.cos(phase)
        return q
      }, low ? 6 : 12)
    }
  } else if (age < 0.31) {
    const double = animal === 'wolf' && special
    for (const sign of double ? [-1,1] : [1]) {
      fx.ribbon(tint,0.055,1-age/0.32,v=>{
        const q = from.clone().lerp(to,u*(0.5+0.5*v))
        q.y += sign * Math.sin(v*Math.PI) * 0.22
        return q
      },5)
    }
  }
  if (age < 0.15) return
  const progress = (age-0.15)/0.42
  fx.scatter(to,tint,progress,special ? 0.61 : 0.29,low ? 4 : special ? 10 : 5)
  if (special && (animal === 'boar' || animal === 'stag' || star))
    fx.shock(to,0.2+progress*0.94,tint,1-progress)
}

// One bounded set of instanced meshes for all simultaneous spells, including patrol fights.
export const palettes = {
  arcspark:[0xa0efff,0x697cff],ray:[0xffcd48,0xfffcd3],splinter:[0xd2fcff,0x45baff],
  sting:[0xe42743,0x7d1840],bloodreap:[0xff152e,0x770021],gust:[0x57f9bd,0x99deff],
  veil:[0xbd1330,0xfd6776],bloodmark:[0xab0a2e,0xff3030],
  firewall: [0xff531e, 0xffd970],
  frostfield: [0x47caff, 0xf5ffff],
  vortex: [0x4fe9b6, 0xb7ecff],
  trap: [0xff6515, 0xffda73],
  hail: [0x719aff, 0xdaffff],
  meteors: [0xff420d, 0xffc225],
  chorus: [0x36f8a6, 0xffea72],
  aegis: [0x42c7ff, 0xd1ffff],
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
export function sorcery(scene, glowTex, position = () => undefined, actors) {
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
    const draw = (p, c, intensity, w, h = w, d = w, yaw = 0, tilt = 0, dir) => {
      if (mesh.count >= limit || intensity <= 0 || w <= 0 || h <= 0) return
      dummy.position.copy(p)
      dummy.scale.set(w, h, d)
      if (dir) dummy.quaternion.setFromUnitVectors(up, dir)
      else dummy.rotation.set(tilt, yaw, 0, 'YXZ')
      dummy.updateMatrix()
      mesh.setMatrixAt(mesh.count, dummy.matrix)
      mesh.setColorAt(mesh.count++, pigment.setHex(c).multiplyScalar(intensity))
    }
    draw.mesh = mesh
    return draw
  }
  const loop = batch(new T.TorusGeometry(1, 0.018, 5, 64), 100)
  const halos = Array.from({ length: 12 }, () => {
    const m = new T.Sprite(
      new T.SpriteMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    )
    m.visible = false
    scene.add(m)
    return m
  })
  function cast(m, actor, time, origin) {
    const technique = m.motion && m.motion.slot >= 0
    if (!technique && !Object.hasOwn(palettes, m.fx) && !['arrow', 'swing', 'spark', 'companion'].includes(m.fx)) return
    if (m.fx === 'companion') {
      if (alive.length >= 16) return
      const height = { hare:0.35, fox:0.52, wolf:0.78, boar:0.62, stag:1.35,
        owl:1.48, mistfox:0.55, starstag:1.48, wyrm:1.38 }[m.motion.animal]
      origin = actor.position.clone().add(vec(0,height,0))
    }
    if (alive.length >= 20) alive.shift()
    alive.push({
      owner: m.id,
      emitter: m.fx === 'companion' && m.motion.special ? actor.petEmitter : undefined,
      facing: actor.rotation.y,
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
      from:
        origin?.clone() ||
        (actor.visible && Object.hasOwn(spells, m.fx) && actor.weaponTip?.()?.clone()) ||
        actor.position.clone().add(vec(0, 1.51 + (actor.riding ? 1 : 0), 0)),
      staffBolt:
        origin && m.fx === 'bolt' && m.flight
          ? { travel: m.flight / 1000, colors: actor.role === 'cultist' ? palettes.fire : palettes.ward }
          : null,
      to: vec(m.x, ground(m.x, m.z) + 1.03, m.z),
      key: m.fx,
    })
  }
  const fx = { ...elements(scene, batch), batch, loop }
  const basic = weaponFX(scene, fx)
  const art = techniqueFX(fx, basic)
  const spell = spellFX(fx)
  const paintFields = fieldEffects(scene, fx)
  const paintAuras = sustainedMagic(fx, position, actors)
  const paintPaths = pathEffects(fx, actors)
  function follow(to, id) {
    const p = id && position(id)
    if (p && Math.hypot(to.x - p.x, to.z - p.z) < 16) to.set(p.x, p.y + 1.03, p.z)
  }
  // The travelling spell flashes briefly. The shared gate stays at its cast point.
  function teamGate(anchor, t, low) {
    const { x, z, facing } = anchor
    const center = vec(x, ground(x, z) + 1.43, z)
    const [violet, blue] = palettes.portal
    const pulse = 0.8 + 0.12 * Math.sin(t * 2.8)
    fx.gate(center, violet, pulse, 1.02, 1.5, 0.26, facing)
    loop(center, blue, pulse, 1.04, 1.52, 1, facing)
    const count = low ? 6 : 12
    for (let i = 0; i < count; i++) {
      const a = i * 2 * Math.PI / count + t * 0.68
      const dx = Math.cos(a) * 1.05
      const point = vec(x + dx * Math.cos(facing), center.y + Math.sin(a) * 1.52, z - dx * Math.sin(facing))
      fx.star(point, i % 2 ? blue : violet, pulse, 0.06, 0.2, 0.06, facing, a)
    }
  }
  function paint(t, low, fields = [], clock, p, entities = [], eyes, portal) {
    fx.begin(t, low, p)
    for (const mesh of batches) mesh.count = 0
    for (const halo of halos) halo.visible = false
    if (portal?.anchor && portal.until > clock) teamGate(portal.anchor, t, low)
    for (let j = alive.length - 1; j >= 0; j--) {
      const { start, from, to, key, motion } = alive[j]
      if (t < start) continue
      const age = Math.max(0, t - start)
      if (age > (key === 'companion' ? 0.57 : alive[j].technique ? 2 : Math.max(1.55, alive[j].travel))) {
        alive.splice(j, 1)
        continue
      }
      const shot = alive[j]
      if (key === 'companion') {
        follow(to, shot.target)
        if (shot.emitter) {
          const antlers = motion.animal === 'starstag'
          shot.emitter.localToWorld(from.set(0, antlers ? 0.39 : -0.035, antlers ? 0 : 0.34))
        }
        petImpact(fx, from, to, motion, age, low)
        continue
      }
      if (t <= shot.until || ['ward', 'aegis', 'spring', 'chorus', 'lifeflow', 'heal', 'light'].includes(key)) {
        follow(to, shot.target)
        if (shot.targets && motion?.hits) motion.hits.forEach((hit, i) => follow(shot.targets[i + 1], hit.to))
      }
      if (alive[j].technique) {
        art(alive[j], age, low, halos[j])
        continue
      }
      if (key === 'arrow' || key === 'swing' || key === 'spark') {
        basic.paint(shot, age, low, halos[j])
        continue
      }
      spell(shot, age, low, halos[j], palettes[key])
    }
    basic.flush()
    paintFields(fields, clock, low, p)
    paintAuras(entities, clock, t, low, eyes)
    paintPaths(entities, p, eyes, t, low)
    fx.flush()
    for (const mesh of batches) {
      mesh.visible = mesh.count > 0
      if (mesh.visible)
        for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
          attr.clearUpdateRanges()
          attr.addUpdateRange(0, mesh.count * attr.itemSize)
          attr.needsUpdate = true
        }
    }
  }
  return {
    cast,
    paint,
    clear() {
      alive.length = 0
      paint(0, false, [], 0)
    },
  }
}
