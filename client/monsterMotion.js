import * as T from './vendor/three.module.min.js'

// The skin and its joint pivots come from tools/studio/monster_profiles.json.
// Rotations are relative to the upright bind pose (+Y up, +Z forward).
const flyers = { owl: 1.24, bat: 1.1, harpy: 0.79, wyrm: 0.83, drake: 1.06, dragon: 1.26 }
const giants = ['treant', 'troll', 'skeleton', 'golem', 'warden', 'colossus', 'obsidianGolem']
const floating = ['wraith', 'lich', 'astralLord']
const crawlers = ['spider', 'crab', 'scorpion', 'beetle']
export const monsterTypes = Object.freeze([
  ...Object.keys(flyers),
  ...giants,
  ...floating,
  ...crawlers,
  'manticore',
  'hydra',
  'mammoth',
  'cobra',
  'toad',
  'slime',
  'mimic',
  'shark',
  'serpent',
  'croc',
])
const { sin, cos, PI, max } = Math
const sides = ['L', 'R']
const speed = { owl: 6.1, bat: 13.7, harpy: 4.65, wyrm: 6.15, drake: 4.55, dragon: 3.2 }
const heft = { mammoth: 0.72, golem: 0.81, treant: 0.8, troll: 0.87, colossus: 0.76, obsidianGolem: 0.78 }
const eye = new T.SphereGeometry(1, 16, 10)
const star = new T.OctahedronGeometry(1)
const starlight = new T.MeshStandardMaterial({ color: 0xb3ecff, emissive: 0x435dde, emissiveIntensity: 1.65 })
const amber = new T.MeshStandardMaterial({ color: 0xd88727, emissive: 0x984612, roughness: 0.24 })
const pupil = new T.MeshStandardMaterial({ color: 0x170e0a, roughness: 0.15 })

function felineEyes(head) {
  for (const sign of [-1, 1]) {
    const iris = new T.Mesh(eye, amber)
    iris.position.set(sign * 0.161, 0.078, 0.79)
    iris.rotation.set(-0.15, sign * 0.46, sign * 0.18)
    iris.scale.set(0.043, 0.023, 0.026)
    const slit = new T.Mesh(eye, pupil)
    slit.position.z = 0.82
    slit.scale.set(0.24, 0.77, 0.27)
    iris.add(slit)
    head.add(iris)
  }
}

function limbs(j) {
  const list = []
  for (let i = 0; j['leg' + i + 'L']; i++) {
    for (const side of sides) {
      const key = i + side
      const leg = j['leg' + key],
        knee = j['knee' + key],
        paw = j['paw' + key]
      list.push({
        leg,
        knee,
        paw,
        i,
        sign: side === 'L' ? 1 : -1,
        y: leg.position.y,
        length: knee.position.length() + paw.position.length(),
      })
    }
  }
  return list
}

export function bindMonster(root, rig, type) {
  const j = {}
  rig.traverse((part) => {
    if (part.isBone) j[part.name] = part
    // A cached sphere in a skinned mesh describes only its first pose.
    // The world already culls entire actors outside the local area.
    if (part.isSkinnedMesh) part.frustumCulled = false
  })
  const { rootbone, spine, head, neck, jaw } = j
  const blade = rig.getObjectByName('graveSword')
  const origin = spine.position.clone(),
    headZ = head.position.z
  const air = flyers[type],
    ghost = floating.includes(type),
    giant = giants.includes(type)
  const insect = crawlers.includes(type)
  const arms = sides.map((side, i) => ({
    side,
    sign: i ? -1 : 1,
    arm: j['arm' + side],
    elbow: j['elbow' + side],
    hand: j['hand' + side],
  }))
  const legs = limbs(j),
    tail = []
  for (let i = 0; j['tail' + i]; i++) tail.push(j['tail' + i])
  const mouth = new T.Object3D()
  const stars = []
  if (type === 'astralLord') {
    for (const { hand } of arms) {
      for (let i = 0; i < 3; i++) {
        const shard = new T.Mesh(star, starlight)
        shard.scale.set(0.039, 0.108 - 0.016 * i, 0.045)
        hand.add(shard)
        stars.push(shard)
      }
    }
  }
  if (type === 'manticore') felineEyes(head)
  if (ghost) j.handR.add(mouth)
  else {
    head.add(mouth)
    mouth.position.z =
      { dragon: 1.33, drake: 0.67, wyrm: 0.43, harpy: 0.23, serpent: 0.72, toad: 0.47 }[type] ??
      (jaw?.position.z || 0) + 0.19
    mouth.position.y = jaw?.position.y || 0
  }
  root.weaponTip = () => mouth.getWorldPosition(new T.Vector3())
  root.isMonsterRig = true
  const offset = (root.id * 2.4) % (2 * PI)
  let charged = 0,
    lastTime
  root.animate = (time, stride = 0, strike = 0, swim = 0, stroke = 0, walk = Math.abs(stride), step = time * 6) => {
    const t = time + offset,
      breath = sin(t * 2.3),
      glance = sin(t * 1.21) * cos(t * 0.57)
    const dt = Math.max(0, time - (lastTime ?? time))
    lastTime = time
    // Let the preparation flow into contact even when the network snapshot
    // that ends a warning arrives before the impact effect.
    charged = Math.max(root.windup || 0, charged - 6.5 * dt)
    const wind = charged * (1 - strike),
      impact = strike * strike,
      hurt = root.hurt || 0
    const down = root.exposed ? 1 : 0,
      eat = root.nibble || 0
    const phase = step * (heft[type] || 1),
      sway = sin(phase) * walk
    const lift = max(0, sin(phase)) * walk
    const focus = (1 - strike) * (1 - wind) * (root.inBattle ? 0.2 : 1)
    root.foeRelease = !!root.foeShot && strike >= 0.38
    spine.position.copy(origin)
    rootbone.position.set(0, 0, 0.12 * impact - 0.07 * wind)
    spine.rotation.set(0.012 * breath - 0.08 * wind + 0.095 * impact - 0.08 * hurt + 0.17 * down, 0, 0)
    head.rotation.set(
      0.044 * breath + 0.25 * eat - 0.16 * wind + 0.09 * strike,
      0.22 * glance * focus,
      0.04 * breath
    )
    if (blade) blade.rotation.set(1.86 - 0.59 * wind + 0.33 * strike, -PI / 2, 0.17, 'ZXY')
    if (neck) neck.rotation.set(0.044 * sin(1.7 * t) + 0.23 * impact - 0.25 * wind, 0.12 * glance * focus, 0)
    if (jaw) jaw.rotation.x = 0.025 + 0.024 * breath + 0.22 * wind + 0.39 * strike + 0.15 * eat
    if (air) {
      const beat = t * speed[type],
        glide = type === 'bat' ? 0 : walk * (0.5 + 0.5 * sin(t * 1.28))
      const power = (1 - 0.75 * glide) * (type === 'dragon' ? 0.67 : 1)
      rootbone.position.y =
        air + 0.062 * cos(beat) * power + 0.049 * breath - impact * (type === 'bat' ? 0.53 : 0.14)
      spine.rotation.x += 0.17 * walk + 0.09 * strike + 0.045 * sin(beat - 0.46)
      spine.rotation.z = 0.12 * sin(t * 1.54) * walk * focus
      head.rotation.x -= 0.14 * walk
      if (type === 'owl') head.rotation.y *= 3.35
      for (const { side, sign } of arms) {
        const wing = j['wing' + side],
          tip = j['feather' + side]
        wing.rotation.z = sign * (-0.17 + 0.49 * sin(beat) * power + 0.28 * wind)
        wing.rotation.y = sign * (0.12 * glide + 0.23 * strike + 0.1 * cos(beat) * power)
        tip.rotation.z = sign * (-0.11 + 0.32 * sin(beat - 0.93) * power)
        tip.rotation.y = sign * (0.13 + 0.1 * cos(beat - 0.61) + 0.15 * strike)
      }
    } else if (ghost) {
      rootbone.position.y = 0.21 + 0.1 * sin(1.68 * t) + 0.18 * wind
      spine.rotation.x += 0.18 * walk
      spine.rotation.y = 0.095 * glance - 0.16 * strike
      j.hemL.rotation.x = 0.1 * sin(2 * t) + 0.32 * walk
      j.hemR.rotation.x = 0.14 * cos(2 * t) + 0.32 * walk
      for (let i = 0; i < stars.length; i++) {
        const a = (i * 2 * PI) / 3 + (i < 3 ? 1 : -1) * (t * 1.42 + wind * 1.9)
        const r = 0.235 - 0.088 * wind + 0.165 * strike
        stars[i].position.set(r * cos(a), 0.08 + 0.12 * sin(a * 2), 0.19 + r * sin(a) + 0.28 * strike)
        stars[i].rotation.set(0.37 * cos(a), a, 0.35 * sin(a))
      }
    } else if (giant) {
      spine.rotation.y = 0.085 * sway + 0.28 * wind - 0.39 * impact
      spine.rotation.z = 0.04 * sway - 0.06 * strike
      spine.rotation.x += 0.071 * walk + 0.11 * impact
      head.rotation.y -= spine.rotation.y * 0.7
    }
    for (const { side, sign, arm, elbow, hand } of arms) {
      if (arm) {
        const right = sign < 0,
          reach = right ? 1 : 0.43
        if (insect) {
          arm.rotation.y = -sign * (0.13 * breath + 0.48 * impact)
          elbow.rotation.x = -0.37 * wind + 0.29 * strike
          hand.rotation.y = sign * (0.27 * sin(t * 4) + 0.53 * strike)
        } else if (ghost) {
          arm.rotation.x = -0.22 - 0.13 * breath - 0.94 * wind - 0.99 * strike * reach - 0.15 * walk
          arm.rotation.z = sign * (0.14 + 0.07 * cos(t * 2) + 0.28 * wind - 0.17 * impact)
          elbow.rotation.x = -0.34 - 0.28 * wind - 0.12 * sin(t * 2.3 + sign)
          hand.rotation.z = sign * (0.2 * sin(t * 3.1) - 0.31 * strike)
        } else {
          const hammer = type === 'golem' || type === 'obsidianGolem' || type === 'colossus'
          arm.rotation.x =
            sign * 0.33 * sway + 0.034 * breath - reach * ((hammer ? 1.84 : 1.21) * wind + 1.18 * strike)
          arm.rotation.z = sign * (0.035 * breath + 0.18 * wind - 0.27 * impact * reach)
          elbow.rotation.x = -0.1 - 0.12 * walk - 0.28 * wind - 0.15 * strike
          hand.rotation.x = -0.075 * breath + 0.22 * impact
        }
      }
      if (type === 'hydra') {
        j['neck' + side].rotation.set(
          0.11 * sin(1.94 * t + sign) - 0.13 * strike,
          0.23 * sin(1.34 * t + sign),
          sign * (0.09 * cos(t * 1.28 + sign) + 0.12 * wind)
        )
        j['snout' + side].rotation.x = 0.13 * cos(t * 1.68 + sign) + 0.15 * impact
      }
      if (type === 'manticore') {
        j['wing' + side].rotation.z = sign * (0.06 * breath + 0.26 * strike - 0.09 * walk)
        j['feather' + side].rotation.z = sign * (0.07 * cos(t * 2.3) + 0.15 * strike)
      }
    }
    for (const { leg, knee, paw, i, sign, y, length } of legs) {
      const p = phase + (sign < 0 ? PI : 0) + i * (insect ? 2.47 : 2.91)
      const flex = max(0, cos(p)) * walk,
        travel = sin(p) * walk
      leg.position.y = y
      if (air) {
        leg.rotation.x = 0.38 * walk + 0.054 * breath - 0.65 * strike
        knee.rotation.x = -0.21 * walk - 0.16 * strike
        paw.rotation.x = 0.25 * strike + 0.1 * sin(t * 2.5)
      } else if (insect) {
        leg.rotation.y = sign * 0.25 * travel
        leg.rotation.z = sign * (0.18 * flex - 0.11 * wind)
        knee.rotation.z = -sign * (0.13 * flex + 0.06 * strike)
        paw.rotation.z = sign * 0.13 * flex
      } else {
        const depth = 1 - swim,
          wide = type === 'croc' || type === 'toad'
        const bend = (giant || i ? 1 : -1) * (wide ? 0.16 : 0.46) * flex
        const reach = 0.36 * travel + 0.5 * bend
        leg.rotation.x = -reach * depth
        knee.rotation.x = bend * depth
        paw.rotation.x = (reach - bend) * depth
        if (wide) leg.rotation.y = sign * (0.31 * travel * depth + 0.52 * swim)
        leg.position.y += length * (0.065 * flex - 0.051 * travel ** 2) * depth - (spine.position.y - origin.y)
      }
    }
    for (let i = 0; i < tail.length; i++) {
      const fin = type === 'shark' || type === 'serpent' || type === 'croc'
      const sting = type === 'manticore' || type === 'scorpion'
      const wave = sin(t * (fin ? 3.25 : 1.85) - 0.73 * i)
      tail[i].rotation.y = wave * (fin ? 0.135 + 0.19 * walk : 0.087 + 0.046 * walk) + 0.057 * sway
      tail[i].rotation.x = sting
        ? 0.12 * wave - 0.11 * wind + 0.3 * impact
        : (0.048 * cos(t * 2.1 - i) + 0.03 * walk) * (air ? 1.65 : 0.55)
    }
    if (type === 'mammoth') {
      j.trunk.rotation.set(0.09 * breath - 0.31 * wind - 0.37 * strike, 0, 0.075 * sway)
      j.trunkTip.rotation.x = 0.17 * sin(t * 2.3 - 0.77) - 0.38 * strike
      head.rotation.x -= 0.25 * impact
    } else if (type === 'hydra') {
      head.rotation.x += 0.45 * impact - 0.29 * wind
      head.position.z = headZ + 0.24 * strike
    } else if (type === 'manticore') {
      rootbone.position.y += 0.24 * impact + 0.055 * lift
      rootbone.position.z += 0.28 * strike
    } else if (type === 'toad') {
      const puff = 1 + 0.09 * breath + 0.35 * wind + 0.26 * (strike - impact)
      j.throat.scale.set(puff, puff, puff)
      rootbone.position.y = 0.26 * lift + 0.18 * strike
      spine.rotation.x += 0.29 * sway
    } else if (type === 'serpent') {
      rootbone.position.y = -0.55 * swim + 0.045 * breath + 0.22 * wind
      spine.rotation.y = 0.14 * sin(t * 2.2)
      neck.rotation.z = 0.14 * sin(t * 2.2 + 1.1)
      neck.rotation.x += 0.16 * strike - 0.11 * wind
    } else if (type === 'croc') {
      rootbone.position.y = -0.38 * swim + 0.045 * impact
      spine.rotation.y = 0.11 * sin(t * 3.25 + 0.75) * (swim + 0.25 * walk)
      head.rotation.x -= 0.23 * strike
    } else if (type === 'cobra') {
      spine.rotation.set(-0.15 * wind + 0.37 * impact, 0.28 * glance, 0.12 * breath + 0.16 * sway)
      neck.rotation.z = -spine.rotation.z * 1.33
      head.rotation.x -= spine.rotation.x * 0.63
    } else if (type === 'slime') {
      const stretch = 1 + 0.063 * breath + 0.135 * sway - 0.28 * wind - 0.16 * hurt + 0.19 * strike
      const width = 1 / Math.sqrt(stretch)
      spine.scale.set(width, stretch, width)
      rootbone.position.z = 0
      spine.rotation.x += 0.23 * strike + 0.1 * walk
      head.rotation.z = 0.13 * cos(t * 3.1)
    } else if (type === 'mimic') {
      // Rest half-open, lift through the warning, snap shut at contact.
      spine.rotation.x = 0
      head.rotation.set(0.13 + 0.067 * breath - 0.23 * wind + 0.39 * impact, 0, 0)
      j.tongue.rotation.x = 0.14 * breath - 0.2 * strike
      rootbone.position.y = 0.17 * lift
    } else if (type === 'shark') {
      rootbone.position.y = -0.55 * swim + 0.18 * impact + 0.035 * breath
      spine.rotation.y = 0.13 * sin(t * 3.25 + 1) - 0.25 * strike
      spine.rotation.z = 0.12 * glance + 0.26 * impact
      j.finL.rotation.z = 0.13 * breath - 0.16 * walk
      j.finR.rotation.z = -j.finL.rotation.z
    } else if (type === 'beetle') {
      j.shellL.rotation.z = 0.026 * breath + 0.11 * wind
      j.shellR.rotation.z = -j.shellL.rotation.z
      head.rotation.x -= 0.38 * impact
    }
  }
}
