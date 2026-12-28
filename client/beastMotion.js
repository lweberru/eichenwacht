import * as T from './vendor/three.module.min.js'
import { mounts, smoothStep } from './mounts.js'
import { fitEyes, fitTack } from './tack.js'

const { sin, cos, atan2, hypot, PI } = Math
const tau = 2 * PI
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a, b, weight) => a + weight * (b - a)
// Chest, neck and head angles relative to the bind pose. Deer browse higher
// than livestock. The horse reaches the ground by spreading its front legs.
const feeding = {
  horse: [0.095, 1.42, -0.49],
  cow: [0.155, 1.15, -0.21],
  pig: [0.098, 0.82, 0.064],
  boar: [0, 0.32, 0.064],
  stag: [0, 1.11, -0.09],
}

// Each leg has its own lengths, joint angles and sole height in the bind pose.
// The front carpus folds backwards, the rear hock in the opposite direction.
function bindLeg(joints, suffix, rest, spine) {
  const upper = joints['upper' + suffix], lower = joints['lower' + suffix], paw = joints['paw' + suffix]
  const hip = rest(upper), knee = rest(lower), ankle = rest(paw)
  const thigh = hypot(hip.y - knee.y, hip.z - knee.z)
  const shin = hypot(knee.y - ankle.y, knee.z - ankle.z)
  const alpha = atan2(hip.z - knee.z, hip.y - knee.y)
  const beta = atan2(knee.z - ankle.z, knee.y - ankle.y)
  const front = suffix[0] === 'F', left = suffix[1] === 'L'
  return {
    upper, lower, paw, front, left, thigh, shin, alpha, beta, ankle,
    origin: hip.sub(spine), hip: new T.Vector3(), length: thigh + shin,
    direction: Math.abs(beta - alpha) > 0.02 ? Math.sign(beta - alpha) : front ? 1 : -1,
  }
}

// During stance the foot moves backwards at walking speed, then the
// unloaded limb folds and returns to the front of the stride.
function step(leg, phase, run, effort, travel, reach, height, hare, horse) {
  const { front, left, length } = leg
  const trot = front === left ? 0 : 0.5
  const walk = front ? trot : left ? 0.25 : -0.25
  const lead = (front ? 0 : left ? 0.5 : -0.5) + (left ? 0 : 0.074)
  const delay = hare ? (front ? 0 : 0.38) :
    mix(mix(walk, trot, smoothStep(effort, 0.48, 0.92)), lead, run)
  const cycle = phase / tau + delay
  const u = cycle - Math.floor(cycle)
  const stance = hare ? 0.27 : mix(0.58, horse ? 0.36 : 0.32, run)
  const contact = u < stance
  const f = contact ? u / stance : (u - stance) / (1 - stance)
  const stride = Math.min(length * reach, PI * stance * travel / 1.47) * effort
  leg.swing = contact ? 0 : sin(f * PI) ** 2 * effort
  leg.forward = stride * (contact ? 1 - 2 * (f - 0.47 * sin(tau * f) / tau) : -cos(f * PI))
  leg.lift = length * height * leg.swing
}

function plant(leg, elevation, pitch) {
  const { upper, lower, paw, thigh, shin, alpha, beta } = leg
  const down = leg.hip.y + elevation - leg.ankle.y - leg.lift
  const forward = leg.ankle.z + leg.forward - leg.hip.z
  const angle = clamp((down * down + forward * forward - thigh * thigh - shin * shin) / (2 * thigh * shin), -1, 1)
  const bend = leg.direction * Math.acos(angle)
  const hip = atan2(-forward, down) - atan2(shin * sin(bend), thigh + shin * cos(bend))
  upper.rotation.set(hip - alpha - pitch, 0, 0)
  lower.rotation.x = bend - beta + alpha
  paw.rotation.x = 0.39 * leg.swing - hip - bend + beta
}

function paddle(leg, stroke, water) {
  const beat = stroke + (leg.front === leg.left ? 0 : PI) + (leg.front ? 0 : 0.4)
  const fold = (1 - cos(beat)) * 0.5
  leg.upper.rotation.x = mix(leg.upper.rotation.x, 0.63 * sin(beat) - 0.32, water)
  leg.lower.rotation.x = mix(leg.lower.rotation.x, 0.86 * fold + 0.12, water)
  leg.paw.rotation.x = mix(leg.paw.rotation.x, -0.31 * sin(beat) + 0.23 * fold, water)
}

function tuck(leg, u, air) {
  const descend = smoothStep(u, 0.4, 0.94)
  const push = smoothStep(u, 0.12, 0.66)
  const upper = leg.front ? -1.02 + 0.91 * descend : 0.79 - 0.92 * push
  const lower = leg.front ? 1.52 - 1.38 * descend : -0.15 - 0.75 * push
  leg.upper.rotation.x = mix(leg.upper.rotation.x, upper, air)
  leg.lower.rotation.x = mix(leg.lower.rotation.x, lower, air)
  leg.paw.rotation.x = mix(leg.paw.rotation.x, (leg.front ? 0.66 : 0.82) * (1 - descend), air)
}

export function bindBeast(root, rig, type, saddled = false) {
  const joints = {}
  rig.traverse((part) => {
    if (part.isBone) joints[part.name] = part
  })
  const { spine, neck, head, jaw, earL, earR, mane, tail, tailTip } = joints
  const rest = (bone) => root.worldToLocal(bone.getWorldPosition(new T.Vector3()))
  const center = rest(spine)
  const base = spine.position.clone()
  const withers = neck.position.clone()
  const legs = ['FL', 'FR', 'BL', 'BR'].map((suffix) => bindLeg(joints, suffix, rest, center))
  const stature = (legs[0].length + legs[2].length) / 2
  const horse = !!mounts[type], wolf = type === 'wolf', fox = type === 'fox'
  const boar = type === 'boar', bear = type === 'bear', stag = type === 'stag', hare = type === 'hare'
  const cow = type === 'cow', pig = type === 'pig'
  const [chestBend, neckBend, headBend] = feeding[horse ? 'horse' : type] || [0, 0.49, 0.26]
  const reach = { pinto: 0.48, dun: 0.55, frostmare: 0.59, pig: 0.31, cow: 0.38, bear: 0.39 }[type] || 0.49
  const tack = horse && saddled ? fitTack(root, joints, type, saddled === 'coach', rest) : null
  const eyes = fitEyes(head, type)
  root.paddles = true
  let heading = root.rotation.y, previous, turn = 0

  function pose(t, k = 0, hit = 0, water = 0, stroke = 0, effort = Math.abs(k), phase = t * 6,
    run = 0, jump = 0, jumpPhase = 0) {
    const dt = t - previous
    const delta = root.rotation.y - heading
    turn = dt > 0 && dt < 0.25 ?
      mix(turn, clamp(atan2(sin(delta), cos(delta)) / (dt * 4), -1, 1), 1 - Math.exp(-dt * (cow ? 4 : 9))) : 0
    previous = t
    heading = root.rotation.y
    effort = clamp(effort)
    water = clamp(water)
    const air = clamp(jump / 0.35) * (1 - water)
    const bound = clamp(run) * effort
    const walk = effort * (1 - water) * (1 - air)
    const idle = (1 - effort) * (1 - water) * (1 - air)
    const attack = clamp(hit) * (1 - water)
    const chew = clamp(root.nibble || 0) * (1 - water)
    const forage = (cow || pig || stag || (horse && !saddled)) ?
      smoothStep(sin(t * (pig ? 1.54 : 0.82) - 0.8), 0.2, 0.91) * idle : 0
    const graze = Math.max(chew, forage) * (1 - attack)
    const stalk = wolf && !root.pet ? walk * (1 - bound) : 0
    const resting = fox && root.resting
    const breathing = sin(t * (hare ? 4.1 : bear ? 1.8 : 2.6))
    eyes.scale.y = 1 - 0.9 * smoothStep(sin(t * 1.51 + root.id), 0.986, 1)
    const pulse = walk * cos(phase * 2 - 0.2)
    const spring = (hare ? walk : stag ? bound : 0) * Math.max(0, sin(phase - 1.6))
    const beat = bound * sin(phase + 0.18) * (bear ? 0.48 : 1)
    const dip = (boar ? 0.059 : bear ? -0.19 : wolf || fox ? 0.11 : stag ? 0.12 : 0) * attack
    const mounted = horse && saddled === true
    const pitch = mix((hare ? -0.24 * walk * cos(phase) : (mounted ? -0.046 : -0.095) * beat) + dip + stalk * 0.052 +
      chestBend * graze - water * 0.09, -0.3 * cos(PI * jumpPhase), air)
    const side = walk * sin(phase) * (bear ? 0.078 : mounted ? 0.014 : 0.026) - 0.045 * turn
    spine.rotation.set(pitch, 0, side)
    const advance = stature * attack * (boar || wolf || fox ? 0.21 : 0.08)
    let height = stature * (0.008 * breathing - walk * 0.041 - 0.125 * stalk - graze * 0.051 +
      0.028 * pulse + spring * (hare ? 0.56 : 0.24) + 0.069 * beat)
    // Lower the injured fox by bending all four legs. The existing foot
    // solver keeps the pads on the ground while the ribcage breathes.
    if (resting) height = stature * (-0.53 + 0.014 * breathing)
    if (mounted) height = stature * (0.006 * breathing - 0.068 * walk - 0.02 * bound +
      0.018 * pulse * (1 - bound) + 0.038 * beat)
    const travel = root.travel ?? stature * (horse ? reach : 0.36)
    const clearance = bear || cow || pig ? 0.105 + 0.07 * bound :
      (hare ? 0.43 : stag ? 0.29 : 0.2) + 0.16 * bound
    for (const leg of legs) {
      step(leg, phase, bound, walk, travel, reach * (0.7 + 0.3 * bound), clearance, hare, horse)
      if (resting) leg.forward = leg.length * (leg.front ? 0.60 : -0.22)
      if (horse && leg.front) leg.forward += (leg.left ? 0.19 : -0.12) * graze
      if (cow && leg.front) leg.forward -= (leg.left ? 0.15 : 0.075) * graze
      leg.hip.copy(leg.origin).applyQuaternion(spine.quaternion).add(center)
      leg.hip.z += advance
      if (bear && leg.front && !leg.left && attack > 0) continue
      // Lower the torso enough for the longest reach. Prevent a snapping
      // knee as the leg approaches full extension.
      const z = leg.ankle.z + leg.forward - leg.hip.z
      if (mounted) {
        // Let the leg shorten its reach at full extension. Lowering the
        // entire saddle to satisfy each hoof caused four jolts per stride.
        const down = height + leg.hip.y - leg.ankle.y - leg.lift
        const reachZ = Math.sqrt(Math.max(0, (leg.length * 0.998) ** 2 - down * down))
        const soft = reachZ * 0.24
        const over = Math.abs(z) - (reachZ - soft)
        if (over > 0) leg.forward -= Math.sign(z) * (over - soft * Math.tanh(over / (soft || 1)))
        continue
      }
      const limit = Math.sqrt(Math.max(0, (leg.length * 0.998) ** 2 - z * z))
      const gap = height + leg.hip.y - leg.ankle.y - leg.lift - limit
      height -= (gap + Math.sqrt(gap * gap + leg.length ** 2 * 0.00004)) / 2
    }
    for (const leg of legs) {
      plant(leg, height, pitch)
      if (water) paddle(leg, stroke, water)
      if (air) tuck(leg, jumpPhase, air)
      if (bear && leg.front && !leg.left) {
        leg.upper.rotation.x -= 1.24 * attack
        leg.upper.rotation.z -= 0.52 * attack
        leg.lower.rotation.x += 0.32 * attack
        leg.paw.rotation.x += 0.46 * attack
      }
    }
    height = mix(height, 0.065 * stature, air)
    height = mix(height, -center.y * (0.84 + 0.028 * sin(stroke)), water)
    spine.position.set(base.x, base.y + height, base.z + advance)
    const look = idle * (0.11 * sin(t * 0.94) + 0.05 * sin(t * 1.77))
    const sniff = pig ? 0.115 * graze * sin(t * 8) : 0
    // Reach in front of the forelegs as the muzzle descends into the grass.
    neck.position.copy(withers)
    if (cow || pig) {
      neck.position.z += (cow ? 0.143 : 0.066) * graze
      neck.position.y -= (cow ? 0.115 : 0.031) * graze
    }
    const dipHead = boar ? 0.312 : stag ? 0.82 : bear ? -0.13 : 0.14
    neck.rotation.set(0.028 * breathing + 0.056 * pulse + 0.12 * beat + 0.09 * bound +
      0.15 * stalk + dipHead * attack + graze * neckBend -
      (stag || boar ? 0.42 : 0.28) * water + 0.18 * air, look + 0.18 * turn, -side * 0.6)
    head.rotation.set(0.028 * cos(t * 2) - 0.067 * beat - 0.14 * bound +
      graze * headBend + sniff - 0.21 * water -
      (wolf || fox ? 0.31 : boar ? 0.24 : 0) * attack, 0.71 * look + 0.1 * turn, sniff * 0.4)
    jaw.rotation.x = (wolf || fox || bear ? 0.49 * sin(attack * PI * 0.82) : 0.07 * attack) +
      (cow ? 0.056 + 0.048 * cos(t * 5) : 0) + graze * (0.084 + 0.075 * cos(t * 12))
    const flatten = hare ? -1.09 * walk : -0.27 * bound - 0.29 * attack
    earL.rotation.x = flatten + 0.14 * sin(t * 4.7) + 0.17 * turn
    earR.rotation.x = flatten + 0.14 * cos(t * 3.8) - 0.17 * turn
    const wag = (root.pet ? 0.22 : 0.07) * sin(t * (root.pet ? 6 : 2.7))
    tail.rotation.set(0.31 * walk + 0.32 * bound + 0.22 * water + 0.27 * air + 0.08 * pulse,
      wag - (fox ? 0.81 : 0.23) * turn + 0.17 * walk * sin(phase),
      cow ? 0.86 * sin(t * 2.77) ** 5 : 0.13 * sin(t * 2.1))
    tailTip.rotation.set(0.16 * sin(phase - 0.63) * walk,
      0.23 * sin(t * 3 - 0.9) - 0.38 * turn, cow ? 0.58 * sin(t * 2.77 - 0.6) : 0.08 * cos(t * 3.1))
    mane.rotation.x = (type === 'frostmare' ? 0.32 : 0.19) * (0.74 + 0.26 * cos(phase)) * walk -
      (boar ? 0.32 * attack : 0)
    mane.rotation.z = 0.07 * sin(t * 3.1) + 0.15 * walk * sin(phase + 0.61)
    if (resting) {
      neck.rotation.x += 0.48 + 0.035 * breathing
      head.rotation.x -= 0.19
      earL.rotation.x -= 0.55
      earR.rotation.x -= 0.67
      tail.rotation.x += 0.72
      tail.rotation.y += 0.83
      tailTip.rotation.y += 0.69
    }
    tack?.()
    return 1.22 + height
  }
  root.animate = horse ? pose : (t, k, hit, water, stroke, effort, phase, seat, jump, climb, run, progress) =>
    pose(t, k, hit, water, stroke, effort, phase, run, jump, progress)
  return root
}
