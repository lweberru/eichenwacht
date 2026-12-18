// Named phases allow a late packet to skip frames without stretching the attack.
// All offsets live below the actor root. The server position never moves with a lunge.
const ease = (x) => {
  const u = Math.min(1, Math.max(0, x))
  return u * u * (3 - 2 * u)
}
export function attackPhase(motion, t) {
  if (!motion) return
  const u = ((t - motion.began) * 1000) / motion.ms
  if (u < 0 || u >= 1) return
  const { weapon, slot } = motion
  const bow = weapon === 'archery' || weapon === 'crossbow'
  const spin = weapon === 'blade' && slot === 2
  const hammer = weapon === 'mace' || weapon === 'pick'
  const heavy = hammer || (weapon === 'axe' && slot === 2) || (weapon === 'blade' && slot === 0)
  const guard = slot === 1 && (weapon === 'blade' || weapon === 'fencing')
  const thrust = weapon === 'fencing'
  const release = spin ? 0.27 : bow ? 0.58 : heavy ? 0.46 : 0.34
  const strike = spin ? 0.81 : bow ? 0.69 : heavy ? 0.67 : 0.56
  const wind = ease(u / release)
  const drive = ease((u - release) / (strike - release))
  const end = ease((u - strike) / (1 - strike))
  const load = wind - drive,
    hit = drive - end,
    active = wind - end
  const through = Math.sin(Math.PI * drive)
  return {
    u,
    weapon,
    slot,
    spin,
    hammer,
    heavy,
    guard,
    thrust,
    wind,
    drive,
    end,
    load,
    hit,
    active,
    through,
  }
}
export function attackRig(body, torso, head, cloak, parts, knees, hand, bow, riding) {
  const [leg, arm, back, off] = parts
  const elbow = arm.children[0],
    free = off.children[0]
  return (motion, t, water) => {
    torso.rotation.set(0, 0, 0)
    torso.position.y = 1.16
    if (!motion || water > 0.32) return
    const phase = attackPhase(motion, t)
    if (!phase) return
    const {
      u,
      weapon,
      slot,
      spin,
      hammer,
      heavy,
      guard,
      thrust,
      wind,
      drive,
      end,
      load,
      hit,
      active,
      through,
    } = phase
    let twist = 0,
      step = 0,
      lift = 0,
      spread = 0,
      elbowBend = 0,
      wrist = 0,
      roll = 0
    // Torso twists about the hips. The opposite arm leads the wind-up.
    off.rotation.x -= 0.48 * active
    free.rotation.x -= 0.54 * active
    if (weapon === 'rod') {
      const reel = slot === 1
      lift = (reel ? 0.58 : 0.93) * load - 0.26 * hit
      wrist = 0.39 * load + 0.06 * hit
      twist = -0.29 * load + 0.17 * hit
      step = 0.21 * hit
      free.rotation.x -= 0.69 * active
    } else if (weapon === 'gather') {
      step = 0.69 * active
      torso.rotation.x += 0.62 * active
      elbowBend = 0.62 * load
      lift = 0.13 * active
      twist = -0.32 * active
      off.rotation.z += 0.33 * active
      if (slot === 1) elbowBend += 0.43 * hit
    } else if (weapon === 'crossbow') {
      twist = -0.32 * active
      lift = 1.28 * active + 0.25 * hit
      wrist = 1.36 * active + 0.2 * hit
      elbowBend = 0.16 * load + 0.34 * hit
      off.rotation.x -= 0.92 * active
      off.rotation.z += 0.54 * active
      step = (slot === 0 ? 0.52 : 0.32) * load - 0.23 * hit
      roll = slot === 2 ? -0.23 * active : slot === 1 ? 0.18 * load : 0
    } else if (weapon === 'magic' || weapon === 'spell') {
      const protect = slot === 1
      twist = (protect ? 0.13 : -0.33) * load + 0.27 * hit
      lift = (protect ? 1.86 : 2.13) * load + 1.39 * hit
      spread = (protect ? 0.75 : 0.44) * load
      elbowBend = 0.57 * load
      off.rotation.x -= (protect ? 1.35 : 0.68) * load + 0.87 * hit
      off.rotation.z += (protect ? 0.61 : 0.24) * active
      step = 0.21 * hit
      wrist = 1.14 * hit + 0.74 * load
      if (weapon === 'magic') {
        lift += (slot === 2 ? 0.62 : slot === 0 ? 0.25 : 0) * load
        spread += (slot === 2 ? 0.9 : slot === 0 ? -0.3 : 0) * active
        twist += (slot === 2 ? 0.64 : slot === 0 ? -0.41 : 0) * load
        if (slot === 2) off.rotation.z += 0.93 * active
      }
    } else if (bow) {
      // Rotate side-on, raise the bow, pull to the cheek, then let the drawing hand recoil.
      twist = (slot === 2 ? 0.49 : 0.29) * active
      lift = 1.04 * active - 0.11 * hit
      spread = -0.52 * active
      arm.rotation.y -= 0.32 * active
      off.rotation.x -= 0.6 * active - 0.64 * load
      off.rotation.z += 0.62 * load + 0.22 * hit
      free.rotation.x -= 1.52 * load + 0.21 * hit
      free.rotation.z -= 0.62 * load
      roll = slot === 1 ? 0.24 * active : slot === 2 ? -0.21 * active : 0
      step = slot === 0 ? 0.37 * active : 0.18 * active
    } else if (spin) {
      const turn = ease((u - 0.17) / 0.73)
      twist = -0.53 * load + 0.39 * hit
      if (!riding) body.rotation.y += 2 * Math.PI * turn
      else twist += 1.02 * (2 * turn - 1) * active
      spread = 1.3 * active
      lift = 0.73 * active
      arm.rotation.y -= 0.76 * active
      off.rotation.z += 0.71 * active
      elbowBend = 0.52 * load
      wrist = 1.12 * active
      roll = 0.17 * load - 0.09 * hit
      step = 0.39 * active
      cloak.rotation.x += 0.76 * active
    } else if (guard) {
      // A shield meets the blow first. The rapier counters on the return.
      twist = 0.39 * load - (thrust ? 0.41 : 0.1) * hit
      off.rotation.x -= 0.73 * active
      off.rotation.y -= 0.65 * active
      free.rotation.x -= 0.48 * load
      lift = 0.69 * load + (thrust ? 1.43 : 0.61) * hit
      elbowBend = 0.89 * load + 0.23 * hit
      wrist = (thrust ? 1.55 : 0.4) * hit
      spread = 0.42 * load
      step = 0.32 * load + (thrust ? 0.54 : 0.17) * hit
    } else if (thrust) {
      const deep = slot === 0,
        finish = slot === 2
      twist = -0.53 * load + 0.41 * hit
      step = (deep ? 0.88 : finish ? 0.61 : 0.43) * hit - 0.17 * load
      lift = 0.32 * load + (finish ? 1.23 : 1.41) * hit
      elbowBend = 1.15 * load
      wrist = 1.36 * load + (finish ? 1.17 : 1.56) * hit
      spread = 0.28 * load
      off.rotation.x += 1.39 * hit
      off.rotation.z += 0.67 * hit
    } else if (weapon === 'wrestle') {
      const hook = slot === 0,
        grab = slot === 1,
        finish = slot === 2
      twist = grab ? 0.1 * active : (hook ? -0.89 : -0.39) * load + (hook ? 0.85 : 0.34) * hit
      lift = 0.36 * load + (finish ? 1.87 : 1.36) * hit
      elbowBend = 1.72 * load + (hook ? 0.84 : finish ? 0.59 : 0.1) * hit
      spread = hook ? 0.96 * load : grab ? 0.53 * load : 0
      arm.rotation.y += hook ? 1.02 * hit : 0.13 * hit
      off.rotation.x -= (grab ? 0.93 : 0.2) * hit
      free.rotation.x -= grab ? 0.35 * load : 1.13 * active
      roll = finish ? -0.31 * load : 0
      step = (grab ? 0.72 : 0.42) * hit
    } else if (weapon === 'axe' && slot !== 2) {
      const wide = slot === 0,
        draw = slot === 1
      twist = -(wide ? 1.32 : 0.67) * load + (wide ? 1.26 : 0.72) * hit
      spread = (wide ? 1.42 : 0.62) * load + 0.25 * hit
      lift = (draw ? 0.42 : wide ? 1.21 : 1.75) * load + (draw ? 1.9 : 0.93) * hit
      wrist = 0.6 * load + 1.29 * hit
      roll = (draw ? -0.31 : 0.18) * load + 0.22 * hit
      step = (wide ? 0.62 : 0.39) * hit
    } else if (heavy) {
      const quake = hammer && slot === 2,
        knee = hammer && slot === 1
      const power = slot === 0 || quake || weapon === 'axe'
      twist = -(knee ? 0.91 : power ? 0.71 : 0.55) * load + (knee ? 0.9 : 0.49) * hit
      lift = (knee ? 0.63 : power ? 2.45 : 1.64) * load + (quake ? 0.38 : knee ? 0.53 : 1.15) * hit
      elbowBend = 0.58 * load
      spread = (knee ? 1.16 : 0.42) * load + 0.23 * hit
      wrist = 0.39 * load + 1.48 * hit
      step = (quake ? 0.85 : 0.54) * hit
      roll = (knee ? -0.19 : 0.1) * load + 0.12 * hit
      off.rotation.x -= (power ? 1.11 : 0.55) * load
      torso.rotation.x += (quake ? 0.69 : knee ? 0.33 : 0.21) * hit - 0.19 * load
      if (quake && !riding) body.position.y += 0.21 * Math.sin(Math.PI * wind)
    } else {
      twist = -0.72 * load + 0.82 * hit
      spread = 0.93 * load
      lift = 1.08 * active
      wrist = 0.77 * load + 1.36 * hit
      elbowBend = 0.33 * load
      step = 0.38 * hit
      roll = 0.13 * hit
    }
    if (slot === -1) {
      // Follow the weapon through contact, then settle the shoulders and wrist
      // back into guard. Offsets vanish before the next locomotion frame.
      const recoil = Math.sin(Math.PI * end) * (1 - end)
      const push = through * 0.8 + recoil * 0.35
      if (bow || weapon === 'crossbow') {
        twist -= recoil * (bow ? 0.18 : 0.09)
        elbowBend += recoil * (bow ? 0.24 : 0.36)
        roll += (bow ? 0.09 : -0.07) * push
        lift += 0.12 * push
      } else if (weapon === 'magic') {
        lift += 0.23 * through - 0.19 * recoil
        wrist += 0.21 * recoil
        off.rotation.y -= 0.53 * load
        free.rotation.x -= 0.33 * through
        step += 0.11 * through
      } else if (weapon === 'blade' || weapon === 'axe' || weapon === 'mace') {
        const weight = weapon === 'mace' ? 1.3 : weapon === 'axe' ? 1.12 : 0.9
        twist += weight * (0.22 * through + 0.32 * recoil)
        lift += weight * (0.14 * load - 0.21 * hit - 0.19 * recoil)
        arm.rotation.y += 0.36 * load - 0.41 * hit
        roll += weight * (0.16 * load - 0.18 * hit)
        elbowBend += 0.28 * load + 0.22 * recoil
        off.rotation.z += 0.37 * load + 0.18 * through
        step += weight * (0.16 * through - 0.1 * load)
      } else if (thrust || weapon === 'wrestle') {
        twist += 0.26 * through - 0.14 * recoil
        step += 0.19 * through
        elbowBend += 0.34 * recoil
        off.rotation.z += 0.27 * through
      }
      cloak.rotation.x += 0.22 * recoil
    }
    torso.rotation.y = twist
    torso.rotation.z = roll
    torso.rotation.x += 0.21 * step
    head.rotation.y -= twist * 0.6
    head.rotation.x -= torso.rotation.x * 0.54
    cloak.rotation.x += 0.23 * through
    arm.rotation.x -= lift
    arm.rotation.z -= spread
    elbow.rotation.x -= elbowBend
    if (!riding) {
      const stride = step * (1 - water)
      leg.rotation.x -= stride
      back.rotation.x += stride * 0.64
      knees[0].rotation.x += 0.64 * Math.abs(stride)
      knees[1].rotation.x += 0.22 * Math.abs(stride)
      body.position.z += stride * 0.32
      body.position.y -= 0.27 * stride * stride
      if (spin) {
        leg.rotation.z -= 0.27 * active
        back.rotation.z += 0.27 * active
        body.position.y -= 0.053 * active
      }
    }
    if (hand) {
      if (bow)
        hand.rotation.set(
          -arm.rotation.x - elbow.rotation.x,
          -0.05 * (1 - active),
          1.36 * (1 - active) + roll,
        )
      else hand.rotation.x = wrist
      // The weapon origin is offset from the grip. Compensate to keep it in the palm.
      hand.position.set(0, 0.68, -0.083).applyEuler(hand.rotation)
      hand.position.y -= 0.39
      hand.position.z += 0.071
    }
  }
}
