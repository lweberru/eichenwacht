import * as T from './vendor/three.module.min.js'
import { residents3D, residentModel } from './residents3d.js'
import { company } from './tavern.js'

const { sin, cos, PI } = Math
const maple = 0xde9d56,
  spruce = 0x9d4624,
  brass = 0xe6b65f,
  leather = 0x572220,
  cream = 0xffe6ac,
  ebony = 0x281923

function equipment(kind, { cached, cyl, oval, box, beam, ring }) {
  return cached('gaststube/' + kind, () => {
    if (kind === 'drink') {
      cyl(spruce, 0, 0, 0, 0.091, 0.212, 1.08, 14)
      for (const y of [-0.082, 0.082]) cyl(brass, 0, y, 0, 0.105, 0.026, 1, 14)
      oval(cream, 0, 0.106, 0, 0.089, 0.023, 0.089)
      ring(brass, -0.096, 0, 0, 0.052)
    } else if (kind === 'eat') {
      beam(maple, -0.136, 0, 0, 0.068, 0, 0, 0.014)
      oval(brass, 0.102, 0, 0, 0.061, 0.012, 0.032)
      oval(0xda6526, 0.107, 0.014, 0, 0.035, 0.014, 0.021)
    } else if (kind === 'flute') {
      cyl(maple, 0, 0, 0, 0.026, 0.69, 0.68, 16, 0, 0, PI / 2)
      for (let i = 0; i < 6; i++) oval(ebony, -0.16 + i * 0.058, 0.019, 0.009, 0.009, 0.006, 0.006)
      for (const x of [-0.335, -0.308, 0.26, 0.334]) cyl(brass, x, 0, 0, 0.028, 0.011, 1, 16, 0, 0, PI / 2)
    } else if (kind === 'fiddle') {
      // Twin bouts, waist, fingerboard and bridge in instrument-local space.
      for (const [x, r] of [[-0.108, 0.118], [0.049, 0.099]]) {
        oval(leather, x, 0, 0, r, r, 0.046)
        oval(spruce, x, 0, 0.022, r * 0.98, r * 0.98, 0.034)
      }
      box(spruce, 0.223, 0, 0, 0.338, 0.038, 0.042)
      box(ebony, 0.206, 0, 0.046, 0.34, 0.04, 0.016)
      box(maple, -0.032, 0, 0.066, 0.012, 0.077, 0.042)
      oval(maple, 0.393, 0, 0.01, 0.028, 0.032, 0.03)
      for (const side of [-1, 1]) {
        beam(ebony, -0.084, side * 0.064, 0.051, 0.018, side * 0.052, 0.048, 0.006)
        for (const i of [1, 2]) {
          beam(cream, -0.167, side * i * 0.013, 0.076, 0.365, side * i * 0.006, 0.066, 0.0016)
          cyl(ebony, 0.275 + i * 0.036, side * 0.03, 0, 0.008, 0.05)
        }
      }
    } else if (kind === 'bow') {
      beam(leather, 0, -0.36, 0.03, 0, 0.36, 0.03, 0.008)
      beam(cream, 0, -0.35, 0, 0, 0.35, 0, 0.005)
      for (const y of [-0.35, 0.35]) box(ebony, 0, y, 0.015, 0.019, 0.023, 0.036)
    } else if (kind === 'tambourine') {
      cyl(cream, 0, 0, 0, 0.169, 0.032, 1, 24, PI/2)
      for (const z of [-0.028, 0.028]) ring(spruce, 0, 0, z, 0.17)
      for (let j = 0; j < 10; j++) {
        const a = PI * j / 5
        for (const z of [-0.01, 0.01]) oval(brass, 0.178*cos(a), 0.178*sin(a), z, 0.035, 0.035, 0.009)
      }
    } else if (kind === 'drum') {
      cyl(0x9d2b3b, 0, 0, 0, 0.311, 0.435, 1, 28, 0)
      for (const y of [-0.209, 0.209]) cyl(brass, 0, y, 0, 0.33, 0.045, 1, 28)
      cyl(cream, 0, 0.237, 0, 0.304, 0.017, 1, 28)
      for (let i = 0; i < 18; i++) {
        const a = (i * PI) / 9,
          b = a + PI / 9
        beam(
          maple,
          0.318 * sin(a),
          i % 2 ? 0.206 : -0.206,
          0.318 * cos(a),
          0.318 * sin(b),
          i % 2 ? -0.206 : 0.206,
          0.318 * cos(b),
          0.011
        )
      }
    } else {
      oval(spruce, -0.204, 0, -0.026, 0.315, 0.239, 0.154)
      oval(maple, -0.202, 0, 0.096, 0.297, 0.221, 0.047)
      oval(ebony, -0.119, 0, 0.14, 0.062, 0.062, 0.009)
      ring(brass, -0.119, 0, 0.15, 0.067)
      box(leather, 0.265, 0, 0.064, 0.59, 0.086, 0.119)
      box(ebony, -0.348, 0, 0.148, 0.023, 0.122, 0.026)
      for (let i = -2; i <= 2; i++) {
        beam(cream, -0.349, 0.013 * i, 0.165, 0.55, 0.006 * i, 0.129, 0.0026)
        cyl(brass, 0.43 + 0.026 * i, 0, 0.062, 0.012, 0.155)
      }
      for (let i = 0; i < 9; i++) box(brass, 0.074 + 0.035 * i, 0, 0.13, 0.006, 0.089, 0.012)
    }
  })
}

// Rotate each arm around the actual shoulder and elbow in the loaded rig.
// Targets are actor-local, so dwarfs, elves and orcs can share the songs.
const v = () => new T.Vector3()
export function arm(actor, side) {
  const upper = actor.getObjectByName('upperarm_' + side),
    fore = actor.getObjectByName('lowerarm_' + side),
    hand = actor.getObjectByName('hand_' + side)
  const shoulder = v(),
    joint = v(),
    palm = v(),
    axis = v(),
    pole = v(),
    to = v(),
    from = v(),
    goal = v()
  const turn = new T.Quaternion(),
    parent = new T.Quaternion()
  function swing(bone, at, end, point) {
    bone.parent.getWorldQuaternion(parent)
    turn.setFromUnitVectors(from.subVectors(end, at).normalize(), to.subVectors(point, at).normalize())
    turn.multiply(parent).premultiply(parent.invert())
    bone.quaternion.premultiply(turn)
  }
  return (x, y, z) => {
    upper.getWorldPosition(shoulder)
    fore.getWorldPosition(joint)
    hand.getWorldPosition(palm)
    const a = joint.distanceTo(shoulder),
      b = palm.distanceTo(joint)
    actor.localToWorld(goal.set(x, y, z))
    axis.subVectors(goal, shoulder)
    const reach = T.MathUtils.clamp(axis.length(), Math.abs(a - b) + 0.001, a + b - 0.002)
    axis.normalize()
    pole.set(side === 'r' ? -0.58 : 0.58, -1, -0.27).transformDirection(actor.matrixWorld)
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    const forward = (a * a + reach * reach - b * b) / (2 * reach)
    pole
      .multiplyScalar(Math.sqrt(Math.max(0, a * a - forward * forward)))
      .addScaledVector(axis, forward)
      .add(shoulder)
    swing(upper, shoulder, joint, pole)
    fore.getWorldPosition(joint)
    hand.getWorldPosition(palm)
    swing(fore, joint, palm, goal)
  }
}
export function performanceFor(actor, p, i, tools) {
  const prop = equipment(p.action, tools)
  actor.add(prop)
  const bow = p.action === 'fiddle' && equipment('bow', tools)
  if (bow) actor.add(bow)
  const right = arm(actor, 'r'),
    left = arm(actor, 'l')
  const head = actor.getObjectByName('head'),
    mouth = v()
  const seated = p.seat != null
  const rest = { weight: 1, r: [-0.21, 0.42, 0.36], l: [0.24, 0.48, 0.36] }
  actor.innActivity = rest
  return (t, barPosition) => {
    const phase = barPosition?.phase ?? barPosition
    const singing = p.action === 'tambourine' && !actor.speech ? barPosition?.syllable || 0 : 0
    const a = seated || phase == null ? t * PI * 2 * 0.7 : phase * PI * 2
    const beat = sin(a)
    const u = (t * 0.126 + i * 0.618) % 1,
      raise = actor.speech ? 0 : T.MathUtils.smoothstep(u, 0.23, 0.39) * (1 - T.MathUtils.smoothstep(u, 0.51, 0.69))
    rest.nod = seated ? 0.104 * cos(u * PI * 4) - 0.25 * raise : beat * 0.16 - singing * 0.105
    rest.gaze = 0.36 * sin(t * 0.65 + i) * (1 - raise)
    rest.yaw = seated ? 0.127 * sin(t * 0.85 + i) : 0.092 * cos(a)
    actor.animate(t, 0, 0)
    actor.worldToLocal(head.getWorldPosition(mouth))
    const y = mouth.y + 0.035
    if (seated) {
      const drink = p.action === 'drink'
      const x = -0.19 + raise * (drink ? 0.19 : 0.093)
      const h = 0.948 + (y - 0.948 - (drink ? 0.055 : 0.018)) * raise + 0.014 * sin(a / 4)
      const z = 0.528 - (drink ? 0.215 : 0.337) * raise
      prop.position.set(x, h, z)
      prop.rotation.set(drink ? -0.94 * raise : 0, 0.062 * beat, drink ? -0.13 * raise : 0.26 * raise)
      right(x - 0.138, h - 0.038, z - 0.079)
      left(0.26, 0.834 + 0.052 * cos(a / 3 + i), 0.361)
    } else if (p.action === 'lute') {
      prop.position.set(0, y - 0.571 + 0.033 * beat, 0.347)
      prop.rotation.z = 0.312 + 0.022 * beat
      right(-0.219, prop.position.y - 0.113 + 0.112 * sin(2 * a), 0.508)
      left(0.337 + 0.068 * sin(a), prop.position.y + 0.013, 0.435)
    } else if (bow) {
      // Keep the horsehair on the bridge throughout both strokes.
      const stroke = 0.154 * sin(2 * a)
      prop.position.set(0.084, y - 0.36 + 0.018 * beat, 0.302)
      prop.rotation.z = -0.27
      bow.rotation.z = -0.27
      bow.position.set(0.054 + 0.267*stroke, prop.position.y + 0.008 + 0.964*stroke, 0.393)
      left(0.34, prop.position.y - 0.075, 0.32)
      right(bow.position.x - 0.086, bow.position.y - 0.31, 0.414)
    } else if (p.action === 'tambourine') {
      const shake = sin(4*a) * (1 - 0.6 * singing)
      prop.position.set(0.196 + 0.038*shake, y - 0.482 + 0.055*beat, 0.403)
      prop.rotation.set(0.16, -0.48 + 0.18*shake, 0.24*beat)
      left(prop.position.x + 0.12, prop.position.y - 0.055, 0.45)
      right(-0.109 + 0.126*cos(2*a), prop.position.y - 0.05, 0.388)
    } else if (p.action === 'flute') {
      prop.position.set(-0.225, y - 0.085, 0.29)
      prop.rotation.set(0, 0.28, 0.12)
      right(-0.398, y - 0.178 + beat * 0.013, 0.335)
      left(-0.041, y - 0.128 - 0.012 * beat, 0.283)
    } else {
      prop.position.set(0, y - 0.717, 0.487)
      prop.rotation.x = 0.162
      right(-0.139, y - 0.44 + 0.088 * (1 - cos(a * 2)), 0.408)
      left(0.143, y - 0.44 + 0.074 * (1 + cos(a * 2)), 0.413)
    }
  }
}

export function patronStyle(p, i) {
  const style = residents3D[p.style]
  const kit = {
    ...style.kit,
    weapon: 'wrestle',
    innSeat: p.seat != null,
    shieldTier: undefined,
    armorTier: undefined,
    accessories: '',
  }
  kit.look = { ...kit.look, race: [3, 5, 9, 10, 13].includes(i) ? 3 : kit.look.race }
  return { ...style, kit, hat: p.seat == null ? '' : style.hat }
}

export function populateInn(root, tools, venue) {
  root.patrons = []
  const pending = new Map(),
    actions = []
  for (const [i, p] of company.entries()) {
    pending.set(i, patronStyle(p, i))
  }
  return (t, barPosition) => {
    for (const [i, style] of pending) {
      const p = company[i]
      const actor = residentModel(p.id, style)
      if (!actor) continue
      pending.delete(i)
      actor.position.set(p.x, p.seat == null ? 0.405 : 0.023, p.z)
      actor.rotation.y = p.a
      actor.voiceId = venue + '-' + p.id
      root.add(actor)
      root.patrons.push(actor)
      actions.push(performanceFor(actor, p, i, tools))
    }
    for (const play of actions) play(t, barPosition)
  }
}
