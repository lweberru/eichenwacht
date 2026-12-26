import { Vector3, BufferAttribute } from './vendor/three.module.min.js'
import { measurements } from './avatarMeasurements.js'

// Coordinates are metres relative to the soles in the neutral pose. Neither
// actor scale nor the current pose belongs in these shared measurements.
const patterns = new Map()
export function avatarFit(key, alternate = false) {
  const name = alternate ? key + '-alt' : key
  if (patterns.has(name)) return patterns.get(name)
  // Row order in tools/avatar-fit.mjs: ten scalar measures, right/left
  // pairs (palm, cuff, shin), ring, rune height/depth, 13 necklace points.
  const data = measurements[name].map((mm) => mm * 0.001)
  const [brow, width, center, depth, shoulder, across, back, elbow, wrist, knee] = data
  const point = (i) => new Vector3().fromArray(data, i)
  const chain = Array.from({ length: 13 }, (_, i) => point(33 + 3 * i))
  const left = chain[0],
    right = chain.at(-1)
  chain.unshift(
    new Vector3(left.x, left.y - 0.046, -0.055),
    new Vector3(left.x, left.y + 0.021, left.z * 0.6),
  )
  chain.push(
    new Vector3(right.x, right.y + 0.021, right.z * 0.6),
    new Vector3(right.x, right.y - 0.046, -0.055),
  )
  const height = key.endsWith('-f') ? 2.3 : 2.4
  const fit = {
    height,
    brow,
    width,
    center,
    depth,
    shoulder,
    across,
    back,
    elbow,
    wrist,
    knee,
    palm: [point(10), point(13)],
    cuff: [point(16), point(19)],
    shin: [point(22), point(25)],
    ring: point(28),
    rune: new Vector3(0, data[31], data[32]),
    chain,
    chains: new Map(),
  }
  patterns.set(name, fit)
  return fit
}

// One signed byte per axis plus a slot number. Joint membership separates
// a lowered arm from the belt even on a short rig. Use positions instead of
// split normals for the relief so both sides of UV seams move together.
export function platePattern(mesh, fit, belt) {
  const { geometry, skeleton } = mesh
  if (geometry.hasAttribute('plateFit')) return
  const { position, skinIndex, dyeMask } = geometry.attributes
  const data = new Int8Array(position.count * 4)
  const { height, wrist, elbow, knee, shoulder, across } = fit
  const names = skeleton?.bones.map((b) => b.name) || []
  const arms = names.map((name) => /arm|hand|index|middle|pinky|ring|thumb/.test(name))
  const legs = names.map((name) => /thigh|calf|foot|ball/.test(name))
  const bare = names.map((name) => /hand|index|middle|pinky|ring|thumb|head/.test(name))
  const clamp = (x) => Math.max(-1, Math.min(1, x))
  for (let i = 0; i < position.count; i++) {
    const k = i * 4
    data[k + 3] = -1
    const bone = skinIndex?.getX(i)
    if (bare[bone] || dyeMask.getX(i) + dyeMask.getY(i) > 0.35) continue
    const x = (position.getX(i) * height) / 2
    const y = ((position.getY(i) + 1) * height) / 2
    const z = (position.getZ(i) * height) / 2
    const side = x > 0 ? 1 : 0
    const sign = side ? 1 : -1
    let slot,
      dx = 0,
      dy = 0,
      dz = 0
    if (arms[bone]) {
      if (y >= wrist - 0.018 && y < elbow - 0.02) {
        slot = 3
        const flare = (y - wrist) / (elbow - wrist)
        const cuff = fit.cuff[side]
        dx = clamp((x - cuff.x + 0.11 * sign * (flare - 0.4)) / 0.08) * 0.48
        dz = clamp((z - 0.045) / 0.09) * 0.48
      } else if (y > shoulder - (shoulder - elbow) * 0.55) {
        slot = 2
        dx = sign * clamp((Math.abs(x) / across - 0.6) * 2.5)
        dy = clamp((y - shoulder + 0.08) / 0.17) * 0.72
        dz = clamp(z / 0.14) * 0.68
      } else continue
    } else if (y < height * (belt - 0.05)) {
      slot = legs[bone] && y < knee * 0.82 ? 0 : 1
      if (slot === 0) {
        dx = clamp((x - fit.shin[side].x) / 0.08) * 0.35
        dz = clamp((z + 0.067) / 0.13) * 0.38
      } else dz = clamp(z / 0.15) * 0.22
    } else if (y > shoulder - 0.119 && y < shoulder + 0.104) {
      slot = Math.abs(x) > across * 0.54 ? 2 : 4
      dx = slot === 2 ? sign * 0.54 : 0
      dz = clamp(z / 0.12) * 0.48
    } else if (y > height * (belt + 0.022) && y <= shoulder - 0.119) {
      slot = 5
      dx = clamp(x / 0.2) * 0.24
      dz = clamp(z / 0.19) * 0.57
    } else continue
    data[k] = Math.round(127 * dx)
    data[k + 1] = Math.round(127 * dy)
    data[k + 2] = Math.round(127 * dz)
    data[k + 3] = slot
  }
  geometry.setAttribute('plateFit', new BufferAttribute(data, 4))
}
