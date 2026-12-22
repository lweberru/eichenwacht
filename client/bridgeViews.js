import { Box3, Vector3 } from './vendor/three.module.min.js'
import { realisticProp, realisticPropKey } from './realisticWorld.js'

const bridge = { type: 'bridge', x: 0, z: 0 }

// The model runs along X. Tributaries use a local Z axis along the road.
// Keep the walking surface at the same height as feet and camera in view.js.
export function fitBridge(model, classic, stream) {
  const size = new Box3().setFromObject(model).getSize(new Vector3())
  const span = stream ? 2 * stream.halfLen : 10.8
  const width = stream ? 4.5 : 3.65
  model.scale.set(span / size.x, 1, width / size.z)
  model.position.copy(classic.position)
  model.position.y += 0.204 - 0.905
  model.rotation.y = stream ? stream.a + Math.PI / 2 : 0
  return model
}

// Keep the existing crossing while the shared asset loads or if it fails.
// Switching the graphics setting reuses both sets without duplicating collision.
export function bridgeViews(scene, crossings) {
  let active
  return () => {
    const key = realisticPropKey(bridge)
    if (active === key) return
    active = key
    for (const crossing of crossings) {
      const { classic, stream } = crossing
      if (key && !crossing.oak) crossing.oak = fitBridge(realisticProp(key, bridge), classic, stream)
      const next = key ? crossing.oak : classic
      if (crossing.current) scene.remove(crossing.current)
      scene.add(next)
      crossing.current = next
    }
  }
}
