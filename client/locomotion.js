// Display remote actors between authoritative ticks. The local character
// stays on the input prediction path, and game logic uses the latest packet.
const delay = 90
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
// Spread a late server correction over a few frames. Input motion, obstacle
// tests and authoritative teleports remain independent of this visual offset.
export function correctionFactor(dt, moving, distance) {
  const follow = 1 - Math.exp(-dt * (moving ? 5 : 20))
  return distance > 0 ? Math.min(follow, Math.min(0.18, 6 * dt) / distance) : 0
}

export function playback() {
  const frames = []
  let clock, previous
  function clear() {
    frames.length = 0
  }
  function push({ now, entities, me, boats = [] }, arrival) {
    let last = frames.at(-1)
    if (last && (now < last.now || now - last.now > 250 || last.id !== me.id)) {
      clear()
      last = undefined
    }
    if (!last) {
      clock = now - delay
      previous = arrival
    }
    const tracks = track(entities,last?.tracks,now)
    const hulls = track(boats,last?.hulls,now)
    if (last?.now === now) frames.pop()
    frames.push({ now, arrival, id: me.id, entities, tracks, boats, hulls })
    if (frames.length > 7) frames.shift()
  }
  function sample(local) {
    const last = frames.at(-1)
    const dt = Math.max(0, local - previous)
    previous += dt
    // Follow server time slowly so a late packet cannot reverse or jerk the gait.
    const target = last.now - delay + Math.max(0, local - last.arrival)
    const shift = (target - clock - dt) * (1 - Math.exp(-dt / 400))
    clock = clamp(dt > 250 ? target : clock + dt + clamp(shift, -dt * 0.06, dt * 0.06), clock, last.now)
    const i = frames.findIndex((f) => f.now >= clock)
    const a = frames[Math.max(0,i-1)], b = frames[Math.max(0,i)]
    const t = i<=0 ? 0 : (clock - a.now) / (b.now - a.now)
    return {
      clock,
      entities: poses(a,b,last,t,last.entities,'tracks'),
      boats: poses(a,b,last,t,last.boats,'hulls'),
    }
  }
  return { push, sample, clear }
}

function track(list,previous,now) {
  const tracks = new Map()
  for (const o of list) {
    const old = previous?.get(o.id)
    // Do not connect a respawn, teleport or reappearance to the old path.
    const continuous = old && old.o.type === o.type && Math.hypot(o.x - old.o.x, o.z - old.o.z) < 3
    tracks.set(o.id, { o, since: continuous ? old.since : now })
  }
  return tracks
}

function poses(left, right, latest, t, list, key) {
  if (!list.length || left===latest) return list
  // Iterate the live list, so invisibility, deaths and health are immediate.
  return list.map((o) => {
    if (o.id === latest.id || latest[key].get(o.id).since > left.now) return o
    const a = left[key].get(o.id).o,
      b = right[key].get(o.id).o
    if (a.x === o.x && a.z === o.z && a.a === o.a && a.x === b.x && a.z === b.z && a.a === b.a) return o
    const delta = b.a - a.a
    return {
      ...o,
      x: a.x + (b.x - a.x) * t,
      z: a.z + (b.z - a.z) * t,
      a: Number.isFinite(delta) ? a.a + Math.atan2(Math.sin(delta), Math.cos(delta)) * t : o.a,
    }
  })
}

// A continuous stride clock shared by the feet, pelvis, hands and first-person
// view. Filter speed independently from the position to soften corrections.
export const cadence = (speed, scale) =>
  clamp(4.3 + 1.12 * speed, 4.3, 15) / Math.max(0.83, Math.sqrt(scale))
export function stride(actor, distance, dt, sprinting, residentType) {
  actor.strolling = false
  if (distance >= 3) {
    actor.pace = actor.walk = actor.run = 0
    return
  }
  // Only actual displacement counts, never interpolation after a stop or a teleport.
  actor.odometer = (actor.odometer || 0) + distance
  const speed = clamp(distance / dt, 0, 18)
  actor.pace += (speed - actor.pace) * (1 - Math.exp(-dt * 14))
  // Market walkers only reach 0.6 m/s. Scaling both foot travel and pose
  // by speed makes them slide. Advance one full cycle per pair of steps,
  // using the displacement already interpolated between server snapshots.
  if (residentType && actor.pace < 1.8) {
    actor.strolling = true
    const cycle = residentType === 'guard' ? 1.16 : 0.82
    actor.travel = cycle / (2 * Math.PI)
    actor.step += distance / actor.travel
    actor.run = 0
    const weight = Math.min(1, actor.pace / 0.15)
    actor.walk += (weight - actor.walk) * (1 - Math.exp(-dt * 24))
    if (actor.walk < 0.001 && !distance) actor.walk = actor.pace = 0
    return
  }
  const amplitude = Math.min(1, actor.pace / 3.6)
  actor.walk += (amplitude - actor.walk) * (1 - Math.exp(-dt * 19))
  const speedRun = clamp((actor.pace - (actor.riding ? 10.6 : 6.9)) / 1.7, 0, 1)
  const runGoal =
    sprinting === undefined ? speedRun * actor.walk : sprinting ? Math.max(0.75 * actor.walk, actor.walk) : 0
  actor.run = (actor.run || 0) + (runGoal - (actor.run || 0)) * (1 - Math.exp(-dt * 12))
  if (actor.walk < 0.001 && speed === 0) {
    actor.walk = actor.pace = actor.run = 0
    return
  }
  // Longer equine strides. A trot has two diagonal beats per cycle, a
  // gallop has one suspension. Never restart the clock on a gait change.
  const rate = actor.riding
    ? 4.1 + Math.min(4.4, actor.pace * 0.53) + 2.4 * actor.run
    : cadence(actor.pace, actor.scale.y)
  actor.travel = actor.pace / rate
  actor.step += dt * rate
}

// Absorb part of the saddle's rise through the legs, in phase with the horse.
export function seatFlex(phase, effort, gallop, jump) {
  const trot = Math.cos(phase * 2 - 0.2)
  const bound = Math.sin(phase + 0.18)
  return Math.max(0, 1 - jump / 0.35) *
    (0.012 * effort * (1 - gallop) * (1 - trot) + 0.026 * gallop * (1 - bound))
}

// A planted foot moves exactly against the body for half the cycle. The
// returning foot follows a cubic with matching velocity at lift and landing.
function walkingFoot(angle, travel) {
  const phase = Math.atan2(Math.sin(angle), Math.cos(angle))
  if (Math.abs(phase) <= Math.PI / 2) return { z: -phase * travel, lift: 0, pitch: 0 }
  const u = phase / Math.PI + (phase < 0 ? 1.5 : -0.5)
  const rise = Math.sin(Math.PI * u) ** 2
  return {
    z: Math.PI * travel * (2 * u * u * (3 - 2 * u) - u - 0.5),
    lift: 0.125 * rise,
    pitch: (0.53 - 0.67 * u) * rise,
  }
}

// Two-bone leg. The knee pivot is 32 mm forward of the hip and the ankle
// is 48 cm below the knee. Keep the sole level in stance; roll off the toes
// and swing the heel up for the return. The target moves backwards at
// ground speed during stance, even when the character changes pace.
const thighLength = Math.hypot(0.551, 0.032)
const kneeOffset = Math.atan2(0.032, 0.551)
const shinLength = 0.48
export function plantFoot(thigh, knee, boot, angle, travel, blend, strolling, along = 1, across = 0) {
  const foot = strolling && walkingFoot(angle, travel)
  const s = Math.sin(angle),
    swing = 1 - Math.cos(angle)
  const step = foot ? foot.z : -travel * s * (1 + 0.17 * s * s)
  const forward = step * along
  const side = step * across * 0.43
  const pitch = foot ? foot.pitch : 0.115 * swing * swing + 0.22 * s * s * s
  const lift = foot ? foot.lift : 0.034 * swing ** 3 + 0.058 * s ** 6 + 0.065 * Math.max(0, s) ** 2 * swing
  // Round the reach limit to avoid snapping through a straight knee.
  const vertical = 1.16 - 0.134 + hipDrop(s) - lift
  const roll = Math.atan2(side, vertical) * blend
  thigh.rotation.z += roll
  boot.rotation.z = -roll
  const down = Math.hypot(vertical, side)
  const limit = Math.sqrt((thighLength + shinLength - 0.005) ** 2 - forward ** 2)
  const gap = down - limit
  const height = down - (gap + Math.sqrt(gap * gap + 0.0002)) * 0.5
  const bend = Math.acos(
    clamp(
      (height ** 2 + forward ** 2 - thighLength ** 2 - shinLength ** 2) / (2 * thighLength * shinLength),
      -1,
      1,
    ),
  )
  const hip =
    Math.atan2(-forward, height) -
    Math.atan2(shinLength * Math.sin(bend), thighLength + shinLength * Math.cos(bend)) +
    kneeOffset
  thigh.rotation.x += (hip - thigh.rotation.x) * blend
  knee.rotation.x += (bend - kneeOffset - knee.rotation.x) * blend
  boot.rotation.x = (pitch * along - hip - bend + kneeOffset) * blend
}
export const hipDrop = (s) => -0.032 - 0.065 * s * s

const ease = (u) => {
  const x = clamp(u, 0, 1)
  return x * x * (3 - 2 * x)
}

// Relative time comes from the same authoritative arc that moves the body.
// Both ends blend into the running pose, including when a packet arrives late.
export function jumpGesture(u) {
  const sweep = ease((u - 0.13) / 0.36)
  const wind = ease(u / 0.13) * (1 - sweep)
  const lift = sweep * (1 - ease((u - 0.54) / 0.44))
  const blend = ease(u / 0.16) * (1 - ease((u - 0.66) / 0.34))
  return { wind, lift, blend, pitch: 0.68 * wind - 2.19 * lift }
}

// The imported skeleton has a different rest bend and longer legs than the
// classic puppet. Solve in its sagittal plane, then undo the bind angles.
export function rigLeg(hip, knee, ankle) {
  const a = Math.hypot(hip.y - knee.y, hip.z - knee.z)
  const b = Math.hypot(knee.y - ankle.y, knee.z - ankle.z)
  const upper = Math.atan2(hip.z - knee.z, hip.y - knee.y)
  const lower = Math.atan2(knee.z - ankle.z, knee.y - ankle.y)
  const standing = hip.y - ankle.y
  const forward = ankle.z - hip.z
  return (angle, distance, run, pelvis, strolling, along = 1, across = 0) => {
    const foot = strolling && walkingFoot(angle, distance)
    const s = Math.sin(angle), c = Math.cos(angle)
    const swing = ease((0.31 - c) / 1.31)
    const push = ease((s - 0.42) / 0.58)
    const roll = foot ? foot.pitch : (0.32 + 0.23 * run) * push + (0.34 + 0.22 * run) * swing
    const lift = foot ? foot.lift : (0.19 + 0.2 * run) * swing + (0.1 + 0.06 * run) * push
    const step = foot ? foot.z : -distance * s * (1 + 0.08 * s * s)
    const dz = forward + step * along
    const side = step * across * 0.43
    const vertical = standing + pelvis - lift
    const down = Math.hypot(vertical, side)
    const limit = Math.sqrt((a + b - 0.006) ** 2 - dz * dz)
    const gap = down - limit
    const dy = down - 0.5 * (gap + Math.sqrt(gap * gap + 0.0003))
    const bend = Math.acos(clamp((dy * dy + dz * dz - a * a - b * b) / (2 * a * b), -1, 1))
    const thigh = Math.atan2(-dz, dy) - Math.atan2(b * Math.sin(bend), a + b * Math.cos(bend)) - upper
    const calf = bend - lower + upper
    return { thigh, calf, foot: roll * along - thigh - calf, lateral: Math.atan2(side, vertical) }
  }
}
