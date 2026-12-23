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

// Change only the ground floor, once per loaded model. Keep the original
// normalized coordinates for window lighting and the tint of private roofs.
export function raiseGroundFloor(part, key) {
  if (!Object.hasOwn(entrances, key)) return
  const [sill, lintel] = entrances[key]
  const rise = key === 'palace' ? 3.75 : key === 'barn' ? 3.25 : doorHeight + 0.07
  const step = key === 'palace' ? sill : sillHeight
  const upper = key === 'house-small' ? 0.81 : key === 'palace' ? 1 : 0.89
  const g = part.geometry, original = g.attributes.position
  const position = new T.BufferAttribute(new Float32Array(original.count * 3), 3)
  for (let i = 0; i < original.count; i++) {
    const y = original.getY(i) * part.scale.y + part.position.y
    const h = y <= sill ? y * step / sill : y <= lintel
      ? step + (y - sill) * rise / (lintel - sill)
      : step + rise + (y - lintel) * upper
    position.setXYZ(i, original.getX(i), (h - part.position.y) / part.scale.y, original.getZ(i))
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
