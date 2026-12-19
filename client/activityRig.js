import * as T from './vendor/three.module.min.js'
import { tools } from './implements.js'

const down = new T.Vector3(0, -1, 0)
const wrist = new T.Vector3(0, -0.394, 0.071).normalize()
const ray = new T.Vector3(),
  joint = new T.Vector3(),
  palm = new T.Vector3(),
  pole = new T.Vector3()
const q = new T.Quaternion(),
  lower = new T.Quaternion()
const { sin, cos, PI } = Math

// Two links, fixed lengths. Choose a pole below and outside the arm so
// crossing a hand over the chest never flips the elbow through the body.
function reach(arm, target, side, weight) {
  const forearm = arm.children[0]
  const a = 0.401,
    b = 0.4
  ray.set(...target).sub(arm.position)
  const d = Math.min(a + b - 0.0001, Math.max(0.055, ray.length()))
  ray.normalize()
  const along = (a * a - b * b + d * d) / (2 * d)
  pole.set(0.83 * side, -1, -0.38)
  pole.addScaledVector(ray, -ray.dot(pole)).normalize()
  joint
    .copy(ray)
    .multiplyScalar(along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, a * a - along * along)))
  palm.copy(ray).multiplyScalar(d).sub(joint).normalize()
  q.setFromUnitVectors(down, joint.normalize())
  lower.copy(q).invert()
  palm.applyQuaternion(lower)
  lower.setFromUnitVectors(wrist, palm)
  arm.quaternion.slerp(q, weight)
  forearm.quaternion.slerp(lower, weight)
}

export function activityRig(body, torso, head, parts, knees, boots, cloak, seated) {
  let kit
  return (frame, effort, heading, sneak) => {
    if (frame && !kit) kit = tools(torso)
    kit?.show(frame)
    const w = frame?.weight || 0
    if (frame) {
      reach(parts[1], frame.r, -1, w)
      reach(parts[3], frame.l, 1, w)
      head.rotation.x += frame.nod * w
      head.rotation.y += frame.gaze * w
      torso.rotation.set(
        torso.rotation.x + frame.pitch * w * (seated ? 0.45 : 1),
        torso.rotation.y + frame.yaw * w,
        torso.rotation.z + frame.roll * w,
      )
      if (frame.angle !== undefined && !seated) {
        const a = frame.angle - heading
        body.rotation.y += Math.atan2(sin(a), cos(a)) * w * (1 - effort)
      }
    }
    if (seated) return
    const quiet = sneak * (1 - w)
    torso.rotation.x += 0.34 * quiet
    head.rotation.x -= 0.19 * quiet
    const bend = (frame?.squat || 0) * w * (1 - effort * 0.95) + quiet * 0.17
    if (!bend) return
    // Bend knees instead of shortening the character; keep the soles level.
    const angle = Math.acos(1 - bend)
    body.position.y -= bend
    for (let i = 0; i < 2; i++) {
      parts[i * 2].rotation.x -= angle
      knees[i].rotation.x += angle * 2
      boots[i].rotation.x -= angle
    }
    cloak.rotation.x -= 0.62 * torso.rotation.x - 0.057 * angle
  }
}

export function heldTools(scene) {
  const kit = tools(scene),
    root = kit.root
  root.rotation.y = PI
  const goal = new T.Vector3(),
    rotation = new T.Euler()
  return (frame, l, r, breath, sway) => {
    kit.show(frame)
    if (!frame) return
    const { weight: w, kind } = frame
    const scale = 0.62
    const high = ['flute', 'call', 'greet', 'release'].includes(kind)
    const y = high
      ? 0.88
      : kind === 'drink' || kind === 'eat'
        ? 0.666
        : ['cooking', 'loot', 'firemaking', 'locks', 'vet', 'tame', 'track'].includes(kind)
          ? 0.34
          : 0.441
    root.scale.setScalar(scale)
    root.position.set(sway, -0.104 - scale * y + breath - 0.185 * (1 - w), -0.385)
    function hand(h, target, side, tilt) {
      // The left hand's parent already mirrors X.
      goal.set(
        (sway - scale * target[0]) * side,
        root.position.y + scale * target[1],
        root.position.z - scale * target[2],
      )
      h.position.lerp(goal, w)
      rotation.set(-0.348 + tilt, 0.32 + side * target[0] * 0.37, -0.31 + tilt * 0.38, 'YXZ')
      h.quaternion.slerp(q.setFromEuler(rotation), w)
    }
    hand(l, frame.l, -1, frame.tiltL)
    hand(r, frame.r, 1, frame.tiltR)
  }
}
