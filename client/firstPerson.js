import { jumpGesture } from './locomotion.js'
import { heldTools } from './activityRig.js'
import { trails } from './trails.js'
import * as T from './vendor/three.module.min.js'
import { skins, outfits } from './appearance.js'
import { qualities } from './equipment.js'
import { attackPhase } from './motion.js'
import { equipment } from './gauntlets.js'
import { palettes } from './sorcery.js'
import { palettes as skillColors } from './arts.js'
import { techniques } from './combat.js'
import { attachModel, loadEffects } from './effectModels.js'

const V = (...a) => new T.Vector3(...a)
const { PI, sin, cos } = Math
const tone = (tier, fallback) => (tier ? qualities[tier].color : fallback)
function bowstring() {
  const group = new T.Group()
  const line = new T.Line(
    new T.BufferGeometry().setFromPoints([V(), V(), V()]),
    new T.LineBasicMaterial({ color: 0xffe6b2 })
  )
  const shaft = new T.Mesh(undefined, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }))
  attachModel(shaft, 'arrow')
  const nock = V(),
    grip = V(),
    axis = V(),
    up = V(0, 1, 0)
  group.add(line, shaft)
  line.frustumCulled = false
  function pose(bow, fingers, draw, nocked) {
    const points = line.geometry.attributes.position
    grip.set(-0.017, 0.044, 0)
    bow.localToWorld(grip)
    bow.localToWorld(nock.set(0, 0.044, 0.09))
    fingers.localToWorld(axis.set(0.009, 0.021, -0.021))
    nock.lerp(axis, draw)
    points.setXYZ(1, nock.x, nock.y, nock.z)
    for (const i of [0, 2]) {
      bow.localToWorld(axis.set(0, (i - 1) * 0.656, 0.076))
      points.setXYZ(i, axis.x, axis.y, axis.z)
    }
    points.needsUpdate = true
    shaft.visible = nocked && !!shaft.geometry.attributes.position
    axis.subVectors(grip, nock).normalize()
    shaft.position.copy(nock).addScaledVector(axis, 0.78)
    shaft.scale.set(0.21, 0.78, 0.21)
    shaft.quaternion.setFromUnitVectors(up, axis)
  }
  return { group, pose }
}
function sigil(texture) {
  const group = new T.Group()
  const bright = new T.MeshBasicMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const glow = bright.clone()
  const light = new T.PointLight(0xffaa44, 0, 0.62)
  function orbit(radius, amplitude, offset, material) {
    const points = Array.from({ length: 64 }, (_, i) => {
      const a = (i / 32) * PI,
        r = radius + amplitude * sin(5 * a + offset)
      return V(r * cos(a), r * sin(a), 0.012 * cos(5 * a + offset))
    })
    return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 96, 0.00164, 5, true), material)
  }
  const hoop = orbit(0.066, 0.008, 0, bright)
  const inner = orbit(0.058, 0.008, PI, glow)
  const facet = new T.MeshBasicMaterial({
    transparent: true,
    vertexColors: true,
    side: T.DoubleSide,
    depthWrite: false,
  })
  const sparks = new T.InstancedMesh(new T.BufferGeometry(), facet, 18)
  let shapes
  loadEffects()?.then((data) => (shapes = data))
  sparks.frustumCulled = false
  const dust = new T.Object3D()
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: texture ?? null,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  halo.visible = !!texture
  halo.scale.setScalar(0.32)
  group.add(hoop, inner, sparks, halo)
  function pose(hand, phase, key, t) {
    group.visible = phase?.weapon === 'spell' || phase?.weapon === 'magic'
    light.intensity = 0
    if (!group.visible) return
    const { active, hit, through, slot } = phase
    const [c, d] = palettes[key] || skillColors[key] || palettes.ward
    const model = ['heal', 'spring', 'lifeflow', 'chorus', 'vortex', 'disguise'].includes(key)
      ? 'leaf'
      : ['ward', 'guard', 'aegis'].includes(key)
        ? 'aegis'
        : ['ice', 'hail', 'freeze', 'blizzard', 'frostfield'].includes(key)
          ? 'crystal'
          : 'star'
    sparks.visible = !!shapes?.[model]
    if (sparks.visible) sparks.geometry = shapes[model]
    facet.color.setHex(model === 'star' ? d : c)
    facet.opacity = active
    bright.color.setHex(c)
    glow.color.setHex(d)
    light.color.copy(bright.color)
    light.intensity = 0.063 * active
    halo.material.color.copy(bright.color)
    halo.material.opacity = active * (0.7 + 0.25 * through)
    bright.opacity = active
    glow.opacity = active * 0.9
    hand.getWorldPosition(group.position)
    group.position.add(V(0.065, 0.108, -0.116))
    if (slot === 0) group.position.z -= hit * 0.14
    light.position.copy(group.position)
    group.rotation.z = 3 * t
    group.scale.setScalar(0.23 + 0.82 * active + through * 0.52)
    for (let j = 0; j < sparks.count; j++) {
      const a = j * 2.4 + t * 1.72,
        r = 0.041 + 0.059 * (((j * 13) % 36) / 36) + 0.022 * cos(j + t * 8)
      dust.position.set(r * cos(a), r * sin(a), 0.04 * sin(j + t * 5))
      const size = model === 'aegis' ? 0.009 : 0.005
      dust.scale.set(size, 0.011 + Math.abs(sin(j + t * 3)) * 0.014, 0.005)
      dust.rotation.set(0.38 * sin(j + t), 0.4 * cos(j + t), a - PI / 2)
      dust.updateMatrix()
      sparks.setMatrixAt(j, dust.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
  }
  return { group, light, pose }
}

// Separate depth buffer pass so walls, camera pitch and world zoom never cut into the hands.
export function firstPerson(texture) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(64, 16 / 9, 0.022, 5)
  const work = heldTools(scene)
  const kit = equipment(),
    bow = bowstring(),
    magic = sigil(texture)
  const quarrel = new T.Mesh(undefined, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }))
  attachModel(quarrel, 'quarrel')
  quarrel.scale.set(0.36, 0.76, 0.36)
  const downStock = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -PI / 2)
  scene.add(quarrel)
  const trail = trails(scene, 1),
    trailSamples = []
  const sky = new T.HemisphereLight(0xe4eeff, 0xd7b296, 1.63)
  const key = new T.DirectionalLight(0xffe8ce, 2.77),
    rim = new T.DirectionalLight(0xffd392, 2.24)
  key.position.set(-2, 3, 1)
  rim.position.set(1, 3, -3)
  // Keep the light attached when idle to avoid recompiling the material on the first cast.
  scene.add(kit.root, bow.group, magic.group, magic.light, sky, key, rim)
  function pose(look, t, aspect, motion, walk = 0, step = 0, water = 0, night = 0, task, sneak = 0, jump = 0, stroke = step) {
    const mode = look.weapon
    const bracerTier = look.accessories?.match(/(?:^|,)bracers([0-4]?)(?:,|$)/)?.[1]
    kit.change({
      ...look,
      skin: skins[look.look?.skin] ?? skins[0],
      cloth: outfits[look.outfit]?.cloth ?? outfits[0].cloth,
      bracerTier,
      armor: bracerTier === undefined ? undefined : tone(Number(bracerTier), 0x596573),
      edge: tone(look.weaponTier, 0xc0d3de),
      rim: tone(look.shieldTier, 0x697478),
    })
    if (aspect > 0 && camera.aspect !== aspect) {
      camera.aspect = aspect
      camera.fov = (2 * Math.atan(0.625 * Math.max(1, 1.09 / aspect)) * 180) / PI
      camera.updateProjectionMatrix()
    }
    sky.intensity = 1.69 - night * 0.89
    key.intensity = 2.68 - night * 1.88
    rim.intensity = look.lit ? 3.5 : 2.08 - night * 1.1
    rim.color.setHex(look.lit ? 0xff963a : night > 0.5 ? 0x8db0ff : 0xffdcaf)
    if (look.ward || look.aegis) {
      rim.color.setHex(look.aegis ? 0x59dfff : 0xc07bff)
      rim.intensity += 2.5 + 0.7 * sin(t * 2.3)
    }
    if (look.lifeflowUntil) {
      key.color.setHex(0x83ffad)
      key.intensity += 1.6 + sin(t * 2 * PI)
    } else key.color.setHex(0xffe8ce)
    const width = Math.max(0.74, Math.min(1.34, aspect / 1.49))
    const [left, right] = kit.hands
    const l = left.palm,
      r = right.palm
    const archery = mode === 'archery',
      fists = mode === 'wrestle'
    const phase = attackPhase(motion, t)
    const { active = 0, load = 0, hit = 0, through = 0, slot = -1 } = phase || {}
    const spell = phase?.weapon === 'spell' || phase?.weapon === 'magic'
    const swim = water * (1 - active)
    const breath = 0.0039 * sin(t * 2.41) + 0.009 * walk * (sin(2 * step) * (1 - swim) + sin(2 * stroke) * swim)
    const sway = 0.013 * walk * (cos(step) * (1 - swim) + cos(stroke) * swim)
    const low = Math.max(0, 1.09 / aspect - 1) * 0.172
    let openLeft = fists || kit.shield || archery ? 0 : 0.42,
      openRight = archery ? 0.55 : 0
    l.position.set(0.298 * width - sway, -0.204 + breath - low, -0.54)
    r.position.set(0.305 * width + sway, -0.187 + breath - low, -0.55)
    l.rotation.set(-0.13, -0.37, 0.1, 'YXZ')
    r.rotation.set(-0.51, -0.14, 0.2, 'YXZ')
    if (archery) {
      l.rotation.set(-0.03, 0.21, -0.19, 'YXZ')
      l.position.set(0.25 * width - sway, -0.16 + breath - low, -0.59)
      r.rotation.set(-0.11, 0.52, -0.14, 'YXZ')
    }
    if (mode === 'crossbow') {
      r.rotation.set(-0.07, 0.08, 0.04, 'YXZ')
      openLeft = 0.13
      r.position.set(0.13 * width, -0.235 + breath - low, -0.46)
      l.position.set(-0.043 * width, -0.215 + breath - low, -0.79)
      l.rotation.set(-0.62, 0.26, -1.15)
    }
    if (fists) {
      r.rotation.set(0.16, 0.29, -0.34)
      l.rotation.set(0.19, 0.31, -0.42)
      l.position.y += 0.04
      r.position.y += 0.03
    }
    if (kit.shield) l.rotation.set(-0.08, 0.38, 0.26)
    if (mode === 'rod') {
      r.position.x = 0.21 * width
      r.position.y += load * 0.115 - 0.03 * hit
      r.rotation.set(-1.11 + 0.69 * load - 0.21 * hit + 0.015 * sin(t * 3), 0.15, 0.06)
      l.rotation.z = -0.66
      l.position.y -= 0.04
    } else if (mode === 'gather') {
      openRight = 1 - hit
      r.position.x -= 0.17 * active
      r.position.y -= 0.043 * active
      r.position.z -= 0.18 * active
      r.rotation.x -= 0.51 * active
      l.position.y -= 0.11 * active
    } else if (spell) {
      const support = slot === 1
      l.position.x -= width * (support ? 0.106 : 0.152) * active
      l.position.y += 0.133 * active + 0.022 * load
      l.position.z += 0.076 * load - (support ? 0.042 : 0.216) * hit
      l.rotation.set(0.75 * load + 0.22 * hit, 0.39 * active, -0.9 * active)
      openLeft += active * (1 - openLeft)
      r.position.y -= 0.16 * active
      r.rotation.x -= 0.54 * active
      if (mode === 'magic') {
        r.position.x -= (slot === 0 ? 0.195 : slot === 2 ? 0.025 : 0.095) * width * active
        r.position.y += (slot === 2 ? 0.31 : 0.18) * load + 0.225 * hit
        r.rotation.z += (support ? 0.61 : slot === 2 ? -0.72 : 0.28) * load
        r.rotation.x -= (slot === 0 ? 0.55 : 0.31) * hit
        l.position.x += slot === 2 ? 0.135 * load : 0
      }
      if (support && !kit.weapon) {
        r.position.y += 0.3 * active
        r.position.x -= 0.083 * active
        r.rotation.z = -active
        openRight = active
      }
    } else if (phase) {
      l.position.y -= 0.042 * active
      if (archery) {
        const aim = slot === 0
        const tilt = slot === 1 ? 0.36 : slot === 2 ? -0.23 : aim ? 0.04 : 0.15
        l.position.x -= (aim ? 0.22 : 0.193) * width * active
        l.position.y += (aim ? 0.158 : 0.139) * active
        l.position.z -= 0.131 * active
        l.rotation.set(-0.06 * hit, 0.09 * active, tilt * active)
        r.position.x -= (aim ? 0.26 : 0.245) * width * load
        r.position.y += 0.114 * load + 0.051 * hit
        r.position.z += (aim ? 0.298 : 0.246) * load - 0.064 * hit
        r.rotation.y += 0.73 * load
        // Meet the string first. The fingers guide the nock until the release.
        if (phase.u < 0.58) {
          const take = Math.min(1, phase.u / 0.15)
          const contact = kit.weapon.localToWorld(V(-0.011, 0.023, 0.104))
          r.position.lerp(contact, take * (1 - load))
        }
        openRight = 0.47 * (1 - load) + 0.45 * hit
      } else if (mode === 'crossbow') {
        for (const h of [l, r]) {
          h.position.x -= (h === r ? 1 : -1) * (slot === 0 ? 0.124 : 0.082) * width * active
          h.position.y += (slot === 0 ? 0.103 : 0.071) * active + 0.031 * hit
          h.position.z += 0.091 * hit
          h.rotation.z += (slot === 1 ? 0.31 : slot === 2 ? -0.195 : 0) * load
          h.rotation.x += 0.22 * hit
        }
      } else if (mode === 'axe' && slot !== 2) {
        r.position.x += width * (0.073 * load - (slot === 0 ? 0.59 : 0.326) * hit)
        r.position.y += (slot === 1 ? -0.083 : 0.17) * load + (slot === 1 ? 0.22 : 0.07) * hit
        r.rotation.x -= 0.52 * active
        r.rotation.z += -0.77 * load + (slot === 0 ? 1.43 : 0.68) * hit
        l.position.y += 0.061 * load
      } else if (phase.guard) {
        l.position.x -= 0.205 * width * load
        l.position.y += 0.188 * load
        l.rotation.y -= 0.35 * load
        openLeft *= 1 - active
        r.position.x -= (phase.thrust ? 0.25 : 0.156) * width * hit
        r.position.y += 0.076 * active
        r.position.z -= 0.18 * hit
        r.rotation.x -= phase.thrust ? 0.99 * hit : 0.43 * active
        r.rotation.z += 0.56 * load
      } else if (phase.thrust || fists) {
        const hook = fists && slot === 0,
          grab = fists && slot === 1
        r.position.z += 0.082 * load - (slot === 0 && !fists ? 0.32 : 0.245) * hit
        r.position.x += width * (0.03 * load - (hook ? 0.38 : 0.212) * hit)
        r.position.y += (slot === 2 ? 0.171 : 0.116) * hit - (hook ? 0.02 : 0.047) * load
        r.rotation.x -= fists ? 0.35 * hit : 1.04 * active
        r.rotation.y += hook ? 1.32 * hit : 0.25 * hit
        if (grab) {
          l.position.x -= 0.221 * width * hit
          l.position.z -= 0.174 * hit
          l.position.y += 0.122 * hit
          openLeft = openRight = load
        }
      } else if (phase.heavy && slot !== 1) {
        const quake = (phase.hammer || mode === 'axe') && slot === 2
        r.position.y += (slot === 0 || quake ? 0.31 : 0.176) * load - (quake ? 0.17 : 0.018) * hit
        r.position.x -= width * (0.094 * load + 0.228 * hit)
        r.position.z += 0.072 * load - 0.173 * hit
        r.rotation.x += 0.66 * load - (quake ? 1.59 : 1.03) * hit
        r.rotation.z -= 0.38 * load
        l.position.y += 0.114 * load
      } else {
        const spin = phase.spin
        r.position.x += width * (0.106 * load - (spin ? 0.615 : 0.463) * hit)
        r.position.y += 0.08 * active + (spin ? 0.06 : 0.1) * through
        r.position.z -= 0.112 * through
        r.rotation.z += -0.95 * load + 1.07 * hit
        r.rotation.x -= spin ? 0.92 * active : 0.41 * active
        r.rotation.y += 0.59 * hit
        if (phase.hammer) r.position.y -= 0.12 * hit
      }
    }
    if (phase?.slot === -1 && phase.weapon === mode) {
      const kick = sin(PI * phase.end) * (1 - phase.end)
      if (mode === 'blade' || mode === 'axe' || mode === 'mace') {
        const weight = mode === 'blade' ? 1 : 1.32
        r.position.x -= 0.087 * width * kick
        r.position.y += weight * (0.045 * load - 0.073 * hit)
        r.rotation.z += 0.25 * kick
        r.rotation.x -= 0.13 * through
        l.position.z += 0.08 * through
      } else if (archery || mode === 'crossbow') {
        l.rotation.x -= 0.11 * kick
        r.position.z += 0.067 * kick
      } else if (fists || mode === 'fencing') {
        r.position.z -= 0.105 * through
        r.rotation.z -= 0.28 * through
      } else if (mode === 'magic') {
        r.position.z -= 0.15 * through
        l.rotation.z += 0.29 * load - 0.14 * kick
      }
    }
    if (swim > 0)
      for (const h of [l, r]) {
        h.position.y += swim * (0.053 * cos(stroke) + 0.032)
        h.position.x += swim * 0.124 * sin(stroke)
        h.rotation.x += swim * 0.86
      }
    if (look.seat !== undefined) {
      const grip = sin(PI * look.seat)
      l.position.y += 0.145 * grip
      l.position.z -= 0.15 * grip
      l.position.x += 0.13 * grip
      l.rotation.z -= 0.45 * grip
      r.position.y -= 0.27 * grip
      r.rotation.x += 0.44 * grip
    }
    if (jump && !active && !task && swim < 0.3) {
      const { lift, wind } = jumpGesture(jump)
      for (const hand of [l, r]) {
        hand.position.y += 0.13 * lift - 0.06 * wind
        hand.position.z += 0.06 * wind - 0.04 * lift
        hand.rotation.x += 0.32 * lift - 0.18 * wind
      }
    }
    work(task, l, r, breath, sway)
    if (task) {
      openLeft += (task.openL - openLeft) * task.weight
      openRight += (task.openR - openRight) * task.weight
    } else if (sneak) {
      for (const h of [l, r]) {
        h.position.y -= 0.069 * sneak
        h.rotation.x -= 0.21 * sneak
      }
    }
    const visible = swim < 0.35 && !(task && task.kind !== 'draw' && task.weight > 0.095)
    if (kit.weapon) kit.weapon.visible = visible && !(archery && spell && active > 0.16)
    if (kit.shield) kit.shield.visible = visible && !(spell && active > 0.16)
    left.pose(openLeft + (1 - openLeft) * swim, width)
    right.pose(openRight + (1 - openRight) * swim, width)
    quarrel.visible =
      mode === 'crossbow' &&
      visible &&
      !spell &&
      !!quarrel.geometry.attributes.position &&
      (!phase || phase.u < 0.58)
    if (quarrel.visible) {
      kit.weapon.localToWorld(quarrel.position.set(0, 0.15, -0.685))
      kit.weapon.getWorldQuaternion(quarrel.quaternion).multiply(downStock)
    }
    bow.group.visible = archery && kit.weapon.visible
    if (bow.group.visible)
      bow.pose(
        kit.weapon,
        r,
        phase && !spell ? Math.min(1, Math.max(0, (phase.u - 0.09) / 0.06), 1 - phase.drive) : 0,
        !!phase && !spell && phase.u >= 0.12 && phase.u < 0.58
      )
    if (visible && phase && !spell && ['axe', 'mace', 'fencing', 'blade'].includes(mode)) {
      const tip = kit.weapon.localToWorld(
        mode === 'axe' ? V(-0.19, 0.483, 0) : V(0, { blade: 0.816, fencing: 0.91, mace: 0.55 }[mode], 0)
      )
      trail.blade(
        trailSamples,
        mode,
        phase,
        t,
        tip,
        r.getWorldPosition(V()),
        0.55,
        skillColors[techniques[mode]?.[slot]?.effect]?.[0]
      )
    } else trailSamples.length = 0
    trail.flush()
    magic.pose(l, phase, motion?.spell || techniques.magic[slot]?.effect || 'spark', t)
  }
  function render(renderer) {
    const auto = renderer.autoClear
    renderer.autoClear = false
    try {
      renderer.clearDepth()
      renderer.render(scene, camera)
    } finally {
      renderer.autoClear = auto
    }
  }
  return { pose, render, scene, camera, kit }
}
