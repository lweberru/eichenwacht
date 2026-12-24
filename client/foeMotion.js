import * as T from './vendor/three.module.min.js'
import { smoothStep } from './mounts.js'
import { equipFoe } from './foeGear.js'
export { foeWeapons } from './foeGear.js'

const { sin, cos, PI, atan2, hypot } = Math
const vector = () => new T.Vector3()
const rotation = () => new T.Quaternion()
const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n))
const mix = (a, b, weight) => a + weight * (b - a)

// Convert a pose in character axes to the joint's rolled local axes.
function bindJoint(bone, inverse) {
  const local = bone.quaternion.clone()
  const matrix = new T.Matrix4().multiplyMatrices(inverse, bone.matrixWorld)
  const position = vector(), bind = rotation(), scale = vector()
  matrix.decompose(position, bind, scale)
  const back = bind.clone().invert()
  const start = local.multiply(back)
  const q = rotation(), turn = new T.Euler()
  const apply = (delta) => bone.quaternion.copy(start).multiply(delta).multiply(bind)
  return {
    bone, position,
    pose(pitch, yaw = 0, roll = 0) {
      apply(q.setFromEuler(turn.set(pitch, yaw, roll, 'YXZ')))
    },
    absolute(parent, desired) {
      apply(q.copy(parent).invert().multiply(desired))
    },
    attach(offset) {
      const mount = new T.Group()
      mount.quaternion.copy(back)
      mount.scale.setScalar(1 / scale.y)
      bone.add(mount)
      const grip = new T.Group()
      grip.position.copy(offset).sub(position)
      grip.name = 'grip_' + bone.name.slice(-1)
      mount.add(grip)
      return grip
    },
  }
}

function leg(joints, suffix) {
  const thigh = joints['thigh_' + suffix], calf = joints['calf_' + suffix], foot = joints['foot_' + suffix]
  const top = thigh.position, knee = calf.position, ankle = foot.position
  const a = hypot(top.y - knee.y, top.z - knee.z), b = hypot(knee.y - ankle.y, knee.z - ankle.z)
  const alpha = atan2(top.z - knee.z, top.y - knee.y), beta = atan2(knee.z - ankle.z, knee.y - ankle.y)
  const standing = top.y - ankle.y
  let forward, roll, lift
  return {
    step(phase, travel, walk, run, stride, lunge, stepLift) {
      const s = sin(phase)
      // Exactly one planted foot during a walk. Only the running gait
      // has a push-off early enough for both boots to clear the ground.
      const swing = smoothStep(-cos(phase), -0.31 * run, 1)
      const push = smoothStep(s, 0.42, 1) * run
      roll = walk * (0.32 * push + 0.34 * swing) * (1 + run * 0.57)
      lift = walk * (0.16 * swing + 0.082 * push) * (1 + run * 0.82) + stepLift
      forward = ankle.z - top.z - travel * walk * s * (1 + 0.08 * s * s) + stride - lunge
      return Math.sqrt(Math.max(0, (a + b - 0.003) ** 2 - forward ** 2)) - standing + lift
    },
    plant(drop) {
      const down = standing + drop - lift
      const angle = Math.acos(clamp((down * down + forward * forward - a * a - b * b) / (2 * a * b), -1, 1))
      const hip = atan2(-forward, down) - atan2(b * sin(angle), a + b * cos(angle))
      thigh.pose(hip - alpha)
      calf.pose(angle - beta + alpha)
      foot.pose(roll - hip - angle + beta)
    },
  }
}

// Two-link arm solve, measured to the centre of the palm. Rotate the prop
// independently of forearm roll, always about that same contact point.
function arm(joints, side, palm) {
  const upper = joints['upperarm_' + side], lower = joints['lowerarm_' + side]
  const sign = side === 'l' ? 1 : -1
  const end = new T.Vector3(palm[0] * sign, palm[1], palm[2])
  const grip = joints['hand_' + side].attach(end)
  const u = lower.position.clone().sub(upper.position), v = end.sub(lower.position)
  const a = u.length(), b = v.length()
  u.normalize()
  v.normalize()
  const direction = vector(), elbow = vector(), forearm = vector()
  const start = upper.position.clone().sub(joints.spine_03.position)
  const q = rotation(), r = rotation(), angles = new T.Euler()
  const shoulder = vector(), hand = vector()
  return {
    grip, shoulder, hand, length: a + b, aim: rotation(),
    move(chestOrigin, chestTurn) {
      shoulder.copy(start).applyQuaternion(chestTurn).add(chestOrigin)
    },
    target(x, y, z) {
      hand.set(x, y, z)
    },
    point(pitch, yaw, roll = 0) {
      this.aim.setFromEuler(angles.set(pitch, yaw, roll, 'YXZ'))
    },
    solve(chestTurn, high = 0) {
      direction.subVectors(hand, shoulder)
      const d = clamp(direction.length(), Math.abs(a - b) + 0.003, a + b - 0.004)
      direction.normalize()
      const along = (a * a + d * d - b * b) / (2 * d)
      // The drawing elbow moves out to the side and back, never into the chest.
      elbow.set(sign * (0.86 + high), -0.75 + 0.87 * high, -0.75 - 0.36 * high)
      elbow.addScaledVector(direction, -elbow.dot(direction)).normalize()
        .multiplyScalar(Math.sqrt(Math.max(0, a * a - along * along))).addScaledVector(direction, along)
      forearm.copy(direction).multiplyScalar(d).sub(elbow)
      q.setFromUnitVectors(u, elbow.normalize())
      r.setFromUnitVectors(v, forearm.normalize())
      upper.absolute(chestTurn, q)
      lower.absolute(q, r)
      grip.quaternion.copy(r).invert().multiply(this.aim)
      hand.copy(shoulder).addScaledVector(direction, d)
    },
  }
}

// A long telegraph supplies the windup. A server projectile has already
// started its short travel timer, so the release must use the early beat.
function sequence(root, bow) {
  let loaded = false, previous = 0, winding = false, early = false
  return (hit, dt) => {
    const swing = clamp(root.swing || 0), wind = clamp(root.windup || 0)
    let u = 0
    if (wind) {
      loaded = wind > 0.3
      winding = true
      early = bow && root.earlyVolley && root.windupKind === 'cleave'
      // The server's cone resolves at the end of the telegraph. Leave
      // twelve percent of it for the visible flight of the three arrows.
      if (early) {
        u = 0.41 * clamp(wind / 0.76) + 0.19 * smoothStep(wind, 0.76, 0.88) +
          0.055 * smoothStep(wind, 0.88, 1)
      } else {
        // Start the downward arc before the warning fades. This leaves
        // enough frames to read a heavy weapon's path into the target.
        u = 0.5 * wind
      }
    } else if (swing || root.foeShot) {
      const f = 1 - swing
      if (root.foeShot) loaded = true
      if (early) u = 0.655 + 0.345 * f
      else if (loaded) u = f <= 0.15 ? mix(winding ? 0.5 : 0.41, 0.6, f / 0.15) : 0.6 + 0.4 * (f - 0.15) / 0.85
      else u = f
      if (u >= 0.6) winding = false
    } else if (root.exposed && winding && previous > 0.003) {
      // Interrupting the telegraph lowers the weapon without firing it.
      u = previous < 0.6 ? previous * Math.exp(-dt * 11) : 0
    } else {
      u = hit * 0.6
      loaded = false
      winding = false
      early = false
    }
    root.foeRelease = previous < 0.6 && u >= 0.6
    previous = u
    return u
  }
}

const palms = {
  orc: [0.531, 0.992, 0.081],
  orcChief: [0.627, 1.108, 0.133],
  dreadKnight: [0.512, 1.058, 0.077],
  drowScout: [0.41, 1.019, 0.105],
  drowBlade: [0.42, 1.031, 0.056],
  drowMage: [0.368, 1.033, 0.064],
  cultist: [0.501, 1.042, 0.059],
}

export function bindFoe(root, rig, type, weapons) {
  const joints = {}
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  rig.traverse((part) => {
    if (part.isBone) joints[part.name] = bindJoint(part, inverse)
  })
  const left = arm(joints, 'l', palms[type]), right = arm(joints, 'r', palms[type])
  const main = leg(joints, 'r'), off = leg(joints, 'l')
  // A summoned bowman uses the orc's actual arm lengths with the scout's bow.
  const bow = !!weapons['bow-ranger']
  const gear = equipFoe(root, bow ? 'drowScout' : type, weapons, right.grip, left.grip)
  const chief = type === 'orcChief', orc = chief || type === 'orc'
  const knight = type === 'dreadKnight', dual = type === 'drowBlade'
  const mage = type === 'drowMage', caster = mage || type === 'cultist'
  const base = rig.position.clone()
  const { spine_01: waist, spine_02: back, spine_03: chest } = joints
  const backOffset = back.position.clone().sub(waist.position)
  const chestOffset = chest.position.clone().sub(back.position)
  const origin = vector(), segment = vector(), twist = rotation(), turn = rotation(), euler = new T.Euler()
  const point = vector(), action = sequence(root, bow)
  const stride = orc ? 0.335 : knight ? 0.31 : caster ? 0.255 : 0.414
  const torso = [[waist, 0.33, backOffset], [back, 0.35, chestOffset], [chest, 0.32, null]]
  let time, guard = 0, stagger = 0, special

  root.animate = (t, k = 0, hit = 0, water = 0, stroke = 0, effort = Math.abs(k),
    phase = t * 6, seat = 1, jump = 0, climb = false, run = 0) => {
    const dt = time === undefined ? 1 : clamp(t - time)
    time = t
    guard = mix(guard, root.inBattle ? 1 : 0, 1 - Math.exp(-dt * 9))
    stagger = mix(stagger, root.exposed ? 1 : 0, 1 - Math.exp(-dt * 14))
    const flinch = sin(PI * clamp(root.hurt || 0))
    const u = action(hit, dt)
    if (root.windup) special = root.windupKind
    else if (!u) special = undefined
    const wind = smoothStep(u, 0, 0.41), drive = smoothStep(u, 0.41, 0.6)
    const pass = smoothStep(u, 0.6, 0.754), recover = smoothStep(u, 0.754, 1)
    const prep = wind * (1 - drive), strike = drive * (1 - pass), follow = pass * (1 - recover)
    const active = prep + strike + follow
    const charge = special === 'charge' ? active : 0
    const slam = special === 'slam' ? active : 0
    const sweep = special === 'cleave' ? active : 0
    const ready = bow ? guard * 0.63 : 0
    const aim = bow ? mix(ready, 1, smoothStep(u, 0, 0.31) * (1 - smoothStep(u, 0.68, 0.99))) : 0
    const draw = bow ? smoothStep(u, 0.19, 0.47) * (1 - smoothStep(u, 0.54, 0.6)) : 0
    const walk = clamp(effort) * (1 - active * 0.59)
    const breath = sin(t * (orc ? 2.45 : 1.96))
    const swing = sin(phase - 0.15) * walk
    const lean = strike + follow * 0.74
    const lunge = ((dual ? 0.299 : chief ? 0.18 : orc ? 0.15 : knight ? 0.125 : 0.047) + 0.105 * charge) * lean
    const advance = smoothStep(u, 0.34, 0.59) * (1 - smoothStep(u, 0.76, 1))
    const span = (dual ? 0.55 : chief ? 0.32 : orc ? 0.25 : knight ? 0.22 : 0.045) + 0.131 * charge
    const travel = Math.min(stride + 0.09 * run, root.travel ?? stride)
    let drop = -(bow ? 0.13 : dual ? 0.079 : orc ? 0.071 : 0.019) - 0.037 * walk +
      (knight ? 0.036 : 0.029) * walk * cos(phase * 2) - 0.06 * stagger -
      (dual ? 0.137 : 0.065) * lean - 0.034 * prep - 0.077 * charge * prep - 0.102 * slam * lean
    drop = Math.min(drop, main.step(phase, travel, walk, run, span * advance, lunge, 0.19 * span * sin(PI * advance)),
      off.step(phase + PI, travel, walk, run, -0.08 * prep, lunge, 0.021 * sin(PI * prep)))
    main.plant(drop)
    off.plant(drop)
    rig.position.set(base.x, base.y + drop, base.z + lunge)
    const pitch = (bow ? 0.204 : orc ? 0.197 : dual ? 0.117 : 0.041) + 0.025 * breath +
      0.07 * walk + 0.16 * stagger - 0.12 * prep + (chief ? 0.34 : 0.19) * lean - 0.18 * aim -
      0.153 * flinch + 0.31 * charge * prep + 0.13 * slam * (lean - prep)
    const yaw = -0.096 * swing - 0.94 * aim + (bow ? 0 : -0.39 * prep +
      (dual ? 0.61 : 0.35) * strike + (dual ? -0.38 : 0.55) * follow)
    const side = (orc ? 0.083 : 0.042) * swing + (dual ? -0.09 * lean : 0) + 0.085 * flinch
    origin.copy(waist.position)
    twist.identity()
    for (const [part, weight, delta] of torso) {
      part.pose(pitch * weight, yaw * weight, side * weight)
      twist.multiply(turn.setFromEuler(euler.set(pitch * weight, yaw * weight, side * weight, 'YXZ')))
      if (delta) origin.add(segment.copy(delta).applyQuaternion(twist))
    }
    joints.head.pose(-pitch * 0.7 + 0.023 * sin(t * 1.43) + 0.14 * stagger - 0.18 * flinch,
      -yaw * 0.89 + 0.21 * flinch, -side * 0.6)
    left.move(origin, twist)
    right.move(origin, twist)
    const ry = right.shoulder.y, ly = left.shoulder.y
    const drift = swing * (1 - active)
    if (bow) {
      left.target(mix(0.51, -0.054, aim), ly - 0.58 + 0.628 * aim, 0.311 + 0.574 * aim - 0.165 * drift)
      left.point(0.15 * (1 - aim), -0.42 * (1 - aim), -0.61 * (1 - aim))
      left.solve(twist)
      root.volley = !orc && special === 'cleave'
      const nock = gear(draw, u < 0.6 && (u > 0.087 || ready > 0.52), root.volley)
      const grasp = mix(guard, 1, smoothStep(u, 0.025, 0.23)) * (1 - smoothStep(u, 0.54, 0.65)) +
        guard * smoothStep(u, 0.81, 1)
      const recoil = smoothStep(u, 0.27, 0.51) * (1 - smoothStep(u, 0.68, 1))
      right.target(-0.43 + 0.21 * recoil, ry - 0.67 + 0.714 * recoil, 0.17 + 0.152 * drift)
      point.copy(nock)
      // Only the string follows the arrow after the fingers let go.
      if (u > 0.54 && u < 0.65) point.z = -0.81
      right.hand.lerp(point.applyQuaternion(left.aim).add(left.hand), grasp)
      right.solve(twist, 1 - (1 - recoil) * (1 - grasp))
      return
    }
    if (caster) {
      right.target(-0.493 - 0.13 * prep + 0.266 * lean, ry - 0.49 + 0.535 * prep + 0.276 * lean + 0.1 * guard * (1 - active),
        0.379 + 0.098 * drift + 0.455 * lean)
      right.point(0.105 - 0.521 * prep + 1.21 * strike + 1.49 * follow, -0.206 * prep + 0.32 * lean, 0.093)
      left.target(0.47 - 0.232 * prep + 0.2 * lean, ly - 0.661 + 0.537 * prep + 0.174 * lean,
        0.189 - 0.11 * drift + 0.399 * prep)
      gear(t, prep + strike + 0.34 * follow)
    } else if (dual) {
      right.target(-0.47 - 0.173 * prep + 0.47 * strike + 0.143 * follow,
        ry - 0.429 + 0.093 * prep + 0.277 * strike, 0.327 + 0.226 * drift - 0.319 * prep + 0.693 * strike)
      right.point(1.08 + 0.53 * strike + 0.927 * follow, -0.55 - 0.73 * prep + 0.58 * strike + 1.32 * follow)
      left.target(0.433 + 0.41 * strike - 0.47 * follow, ly - 0.41 + 0.214 * follow,
        0.324 - 0.211 * drift + 0.326 * prep - 0.449 * strike + 0.627 * follow)
      left.point(1.004 + 0.623 * follow, 0.45 - 0.97 * prep + 0.57 * strike - 0.5 * follow)
    } else {
      right.target(-0.588 - 0.138 * prep + 0.466 * strike + 0.705 * follow,
        ry - 0.546 + (chief ? 0.96 : 0.762) * prep + 0.278 * strike - 0.081 * follow,
        0.29 + 0.201 * drift - 0.155 * prep + 0.655 * strike + 0.41 * follow)
      const start = chief ? -0.88 + 1.42 * sweep : 0.19 + 0.91 * charge
      const finish = chief ? 2.138 - 0.39 * sweep : 1.985
      right.point((chief ? 0.64 : 0.92) * (1 - active) + start * prep +
        1.425 * strike + finish * follow + 0.26 * slam * lean, -0.367 * (1 - active) - (0.968 + 0.52 * sweep) * prep +
        0.089 * strike + (chief ? 0.33 + 0.83 * sweep : 0.935) * follow, orc && !chief ? 0.4 * prep : 0)
      left.target((knight ? 0.348 : 0.545) + 0.22 * lean - 0.219 * charge * prep, ly - (knight ? 0.387 : 0.71) + 0.19 * prep,
        (knight ? 0.626 : 0.19) - 0.203 * drift + 0.265 * prep - 0.25 * lean + 0.18 * charge)
      left.point(0, 0.38 + 0.37 * lean)
    }
    right.solve(twist, (chief ? 0.8 : 0.42) * prep)
    left.solve(twist)
  }
  return root
}
