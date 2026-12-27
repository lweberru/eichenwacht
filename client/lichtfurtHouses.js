import * as T from './vendor/three.module.min.js'
import { objects } from './world.js'
import { preloadBuilding, realisticProp } from './realisticWorld.js'
import { lamps, plots } from './lichtfurtPlan.js'

// Adapt a private copy once per profile. Never change the live template,
// original window coordinates or the full-size door attached to the group.
function profile(model, lot) {
  model.updateMatrixWorld(true)
  const size = new T.Box3().setFromObject(model).getSize(new T.Vector3())
  const tall = lot.key === 'house-tall' || lot.key === 'hall'
  const scale = (lot.row ? 7.5 : lot.width) / size.x
  const p = new T.Vector3()
  model.traverse((part) => {
    if (!part.isMesh) return
    const geometry = (part.geometry = part.geometry.clone())
    const vertices = geometry.attributes.position
    const inverse = part.matrixWorld.clone().invert()
    for (let i = 0; i < vertices.count; i++) {
      p.fromBufferAttribute(vertices, i).applyMatrix4(part.matrixWorld)
      // Both 1.7 m upper storeys gain 1.35 m. Keep roof pitch and eaves together.
      if (tall) p.y += Math.max(0, Math.min(1, (p.y - 3.6) / 3.4)) * 2.7
      if (lot.row && (p.x < 0 ? lot.joinLeft : lot.joinRight)) {
        // Extend the plaster to the party wall. Stop the roof at this seam.
        const side = Math.abs(p.x)
        const edge = Math.min(
          lot.width / 2 - 0.03,
          side * scale + 0.79 * T.MathUtils.smoothstep(side, 1.58, 2.03),
        )
        p.x = Math.sign(p.x) * edge
      } else p.x *= scale
      p.z *= scale
      p.applyMatrix4(inverse)
      vertices.setXYZ(i, p.x, p.y, p.z)
    }
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    geometry.computeVertexNormals()
    part.castShadow = true
  })
  return scale
}

export async function homes(scene) {
  const sources = new Map(objects.map((o) => [o.id, o]))
  const keyOf = (lot) => (lot.key === 'hall' ? 'house-tall' : lot.key)
  await Promise.all([...new Set([...plots.map(keyOf), 'streetlamp'])].map(preloadBuilding))
  const templates = new Map()
  for (const lot of plots) {
    const id = lot.row ? 'row' + lot.joinLeft + lot.joinRight : lot.key
    let house = templates.get(id)
    if (!house) {
      const o = sources.get(lot.id)
      if (!o) throw new Error(lot.id)
      house = realisticProp(keyOf(lot), { ...o, x: 0, z: 0, a: 0, r: 12 })
      if (!house) throw new Error(lot.key)
      if (lot.key !== 'windmill' && lot.key !== 'stall' && lot.key !== 'well') {
        const shell = house.children[0]
        if (lot.key === 'hall') {
          shell.scale.setScalar(1)
          // The clock tower is a separate assembly. Keep it ahead of the new facade.
          const tower = house.children[1]
          tower.position.z += 1.54
          tower.scale.set(1.16, 1.32, 1.16)
        }
        const scale = profile(shell, lot)
        if (house.door) {
          house.door.position.x *= scale
          house.door.position.z *= scale
        }
      }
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
