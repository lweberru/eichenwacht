import * as T from './vendor/three.module.min.js'
import { objects } from './world.js'
import { preloadBuilding, realisticProp } from './realisticWorld.js'
import { lamps, plots } from './lichtfurtPlan.js'

export async function homes(scene) {
  const sources = new Map(objects.map((o) => [o.id, o]))
  const keyOf = (lot) => (lot.key === 'hall' ? 'house-tall' : lot.key)
  await Promise.all([...new Set([...plots.filter(lot => ['well','stall','windmill'].includes(lot.key)).map(keyOf), 'streetlamp'])].map(preloadBuilding))
  const templates = new Map()
  for (const lot of plots) {
    const o = sources.get(lot.id)
    if (!o) throw new Error(lot.id)
    const shape = lot.row ? 'row' + lot.joinLeft + lot.joinRight : lot.key
    const id =
      lot.variant !== undefined
        ? shape + '/' + lot.variant
        : lot.key === 'hall'
          ? 'hall'
          : o.kind || (o.type === 'inn' ? lot.id : shape)
    let house = templates.get(id)
    if (!house) {
      house = realisticProp(keyOf(lot), { ...o, x: 0, z: 0, a: 0, r: 12, parcel: lot })
      if (!house) throw new Error(lot.key)
      templates.set(id, house)
    } else house = house.clone(true)
    house.rotation.y = lot.south ? 0 : Math.PI
    house.position.set(lot.x, 0, lot.z)
    house.name = lot.id
    scene.add(house)
  }
  const lanterns = lamps.map(([x, z]) => {
    const lantern = realisticProp('streetlamp', { type: 'lamp', x, z })
    lantern.rotation.y = z < 0 ? -Math.PI / 2 : Math.PI / 2
    scene.add(lantern)
    return lantern
  })
  return { templates, lanterns }
}
