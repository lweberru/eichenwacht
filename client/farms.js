import { bank, road } from './land.js'

export const farms = [
  [-84, 164, 'Sonnenhof', 'Jakob'],
  [79, -17, 'Lindenacker', 'Jost'],
  [168, 110, 'Möwenhof', 'Ole'],
  [-272, -9, 'Rotweide', 'Konrad'],
  [-55, -93, 'Distelgrund', 'Emil'],
  [76, 157, 'Goldhalm', 'Tamme'],
].map(([x, z, title, owner], i) => ({ id: 'hof' + i, x, z, title, owner }))
export const onFarm = (p, f, r = 0) => Math.abs(p.x - f.x) < 12 + r && Math.abs(p.z - f.z) < 8 + r

export function seedFarms(objects, add) {
  for (const f of farms) {
    const { x, z } = f
    // Keep old node IDs stable for persisted regrowth times and quests.
    const neighbors = objects.filter((o) => Math.hypot(o.x - x, o.z - z) < 35)
    for (const node of neighbors.filter(
      (o) => onFarm(o, f, 1 + o.r) && ['tree', 'herb', 'rock'].includes(o.type),
    )) {
      for (let i = 0; i < 220; i++) {
        const a = 2.4 * i,
          r = 16 + i * 0.035,
          u = x + Math.sin(a) * r,
          v = z + Math.cos(a) * r
        if (
          bank(u, v) < node.r + 1 ||
          road(u, v) < node.r + 1 ||
          neighbors.some((o) => Math.hypot(u - o.x, v - o.z) < node.r + o.r + 1)
        )
          continue
        Object.assign(node, { x: u, z: v })
        break
      }
    }
    Object.assign(add('barn', x - 6, z - 5, 3.55), { title: f.title })
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) add('wheat', x - 10 + 3.2 * i, z + 3.2 * j).farmId = f.id
    for (const side of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const shift = ((i - 2.5) * 5) / 3
        add('rail', x + 6 + shift, z + side * 5, 0.57)
        if (side > 0 || Math.abs(shift) > 1) add('rail', x + 6 + side * 5, z + shift, 0.57, Math.PI / 2)
      }
  }
}
