// Ordered like districts in townPlans. The ordinary shop still owns its ID,
// interaction radius, inventory and room. Only its above-ground form changes.
// Door plane and fit are in metres in the local +Z system of the studies.
export const regions = [
  { id: 'lichtfurt', trade: 'wood', door: 2.72, width: 10.1, depth: 6.25, offset: -0.48 },
  { id: 'frostwacht', trade: 'forge', door: 2.83, width: 8.66, depth: 8.0, forward: -0.72 },
  { id: 'dornhafen', trade: 'port', door: 3.11, width: 7.18, depth: 8.8, forward: -0.72 },
  { id: 'goldhain', trade: 'jewels', door: 2.1, width: 10.6, depth: 6.85, forward: -0.48, lift: -0.46 },
  { id: 'falkenfels', trade: 'inn', door: 2.61, width: 10.68, depth: 6.6, offset: -1.05 },
  { id: 'weidenbrueck', trade: 'wood', door: 2.73, width: 9.12, depth: 8.4, forward: -0.85 },
  { id: 'hochquell', trade: 'inn', door: 2.94, width: 10.7, depth: 8.3, forward: -0.58 },
  { id: 'eisbucht', trade: 'fish', door: 2.3, width: 10.24, depth: 8.4, lift: -0.07 },
  { id: 'suedkap', trade: 'port', door: 2.82, width: 9.24, depth: 8.13, forward: -0.37 },
  { id: 'nordlicht', trade: 'port', door: 3.68, width: 9.62, depth: 9.7, forward: -0.55 },
]
export function featureFit(lot) {
  const region = regions[lot.city]
  const sx = (lot.width * 0.91) / region.width,
    sz = (lot.depth * 0.83) / region.depth
  return { sx, sz, x: region.offset || 0, y: region.lift || 0, z: region.forward || 0 }
}

// Split the ground floor only. Keep the lot and atlas outline intact for the roof.
export function arcadeParts(shop) {
  const { sx, sz, z } = featureFit(shop.parcel)
  const front = 2.24 * sz + z,
    back = -shop.hz
  const parts = [{ ...shop, z: shop.z - (front + back) / 2, hz: (front - back) / 2 }]
  for (const x of [-4.5, -1.5, 1.5, 4.5]) {
    parts.push({
      type: 'abutment',
      id: shop.id + '/column/' + x,
      x: shop.x - x * sx,
      z: shop.z - (3.45 * sz + z),
      hx: 0.335 * sx,
      hz: 0.34 * sz,
      r: 0.41,
      cover: 3.8,
    })
  }
  return parts
}
