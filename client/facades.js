import * as T from './vendor/three.module.min.js'

// Surveyed in metres before fitting the plot. Each row gives the original
// sill and lintel, then the centre and depth of the entrance on the +Z side.
// The two large gates retain their own carved doors and archways.
const entrances = {
  'house-small': [0.42, 2.25, 0, 2.53],
  'house-tall': [0.60, 1.90, 0.80, 2.22],
  tavern: [0.43, 1.86, 0.05, 2.78],
  bakery: [0.43, 2.02, 1.98, 2.06],
  smithy: [0.49, 2.51, -2.45, 3.25],
  post: [0.30, 2.02, 1.00, 2.52],
  woodshop: [0.52, 2.28, 0.56, 2.41],
  tailor: [0.45, 1.73, -1.55, 2.14],
  herbalist: [0.49, 2.34, -1.22, 2.94],
  palace: [0.72, 3.04],
  barn: [0.25, 2.68],
}
const sillHeight = 0.28
export const doorHeight = 2.86

// These sites retain their own hide flaps, arches and carved doors. The
// measurements are in world metres after fitting the landmark to its plot.
// Sill, top, extra headroom, centre X, half-width, extra width per side.
const outposts = {
  'orc-lodge': [0.35, 2.45, 1.20, 0, 0.72, 0.62],
  'drow-house': [0.14, 1.21, 1.91, 0, 0.33, 0.31],
  watchtower: [0.37, 1.96, 1.50, 0, 0.46, 0.27],
  windmill: [0.10, 1.23, 1.90, 0, 0.29, 0.31],
  'rafters-house': [0.07, 1.33, 1.60, -0.75, 0.37, 0.24],
  'sunken-chapel': [0.15, 1.15, 1.05],
  'south-beacon': [0.16, 2.10, 1.13, 0, 0.56, 0.15],
  'harbor-beacon': [0.37, 1.47, 1.90, 0, 0.28, 0.30],
  observatory: [0.03, 1.36, 1.66, 0, 0.34, 0.27],
  'eagle-gate': [0.01, 2.25, 0.73],
  'frost-gate': [0.01, 2.25, 0],
  'solar-arch': [0.01, 2.10, 0.71, 0, 0.55, 0.16],
}

export function upperFloorLift(key) {
  return outposts[key]?.[2] ?? 0
}

// Lift roofs and tower fittings together. Only widen the front portal,
// tapering the adjustment to zero before the corners and the next storey.
export function raiseGroundFloor(part, key, scale) {
  const local = Object.hasOwn(outposts, key) && outposts[key]
  if (!local && !Object.hasOwn(entrances, key)) return
  const [sill, lintel] = local || entrances[key]
  const [, , lift, centre, half, widen] = local || []
  const gate = key === 'eagle-gate' || key === 'frost-gate'
  const lodge = key === 'orc-lodge'
  const taper = lodge ? 1.85 : 0.74
  // The lodge's earth base extends onto walkable ground. Sink it to boot level.
  const step = lodge ? 0.065 : local || key === 'palace' ? sill : sillHeight
  const rise = local
    ? lintel - sill + lift
    : key === 'palace' ? 3.75 : key === 'barn' ? 3.25 : doorHeight + 0.07
  const upper = local ? (lodge ? 0.7 : 1)
    : key === 'palace' ? 1 : key === 'house-small' ? 0.81 : 0.89
  const sx = local ? scale?.x ?? 1 : 1
  const sy = local ? scale?.y ?? 1 : 1
  const g = part.geometry, original = g.attributes.position
  const position = new T.BufferAttribute(new Float32Array(original.count * 3), 3)
  for (let i = 0; i < original.count; i++) {
    const y = (original.getY(i) * part.scale.y + part.position.y) * sy
    const h = y <= sill ? y * step / sill : y <= lintel
      ? step + (y - sill) * rise / (lintel - sill)
      : step + rise + (y - lintel) * upper
    let x = original.getX(i)
    if (gate) {
      // Widen the opening while retaining the proportions of the masonry
      // and the eagle above the keystone. Work in metres after GLB scaling.
      const wx = (x * part.scale.x + part.position.x) * sx
      const opening = Math.min(1, Math.abs(wx) / 0.78)
      const crest = T.MathUtils.smoothstep(Math.abs(wx), 0.43, 1.44)
      const spread = T.MathUtils.lerp(opening, crest, T.MathUtils.smoothstep(h, 3.25, 4.16))
      x += (0.32 * wx + 1.44 * Math.sign(wx) * spread) / (part.scale.x * sx)
    }
    if (widen && y < lintel + 0.83) {
      const z = original.getZ(i) * part.scale.z + part.position.z
      const dx = (x * part.scale.x + part.position.x) * sx - centre
      const side = Math.abs(dx)
      const weight = Math.min(side / half, Math.max(0, 1 - (side - half) / taper))
      const front = key === 'solar-arch' ? 1 : T.MathUtils.smoothstep(z, 0.12, 0.76)
      const fade = 1 - T.MathUtils.smoothstep(y, lintel, lintel + 0.83)
      x += Math.sign(dx) * widen * weight * front * fade / (part.scale.x * sx)
    }
    position.setXYZ(i, x, (h / sy - part.position.y) / part.scale.y, original.getZ(i))
  }
  g.setAttribute('facade', original)
  g.setAttribute('position', position)
  g.computeBoundingBox()
  g.computeBoundingSphere()
  part.material.defines.EW_FACADE = 1
}

export function fitEntrance(group, model, key, o, makeDoor) {
  if (!Object.hasOwn(entrances, key) || o.type === 'hall') return
  const [, , x, z] = entrances[key]
  // A narrow plot should not shrink the entrance, stairs or interior height.
  const scale = o.type === 'house' ? model.parent.scale : model.scale
  scale.y = 1
  if (x === undefined) return
  const door = makeDoor(key === 'house-small' || key === 'house-tall')
  const centre = key === 'house-tall' ? Math.min(x * scale.x, 2.45 * scale.x - 0.87) : x * scale.x
  door.position.set(centre, sillHeight, z * scale.z)
  group.add(door)
  group.door = door
}
