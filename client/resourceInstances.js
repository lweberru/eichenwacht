import * as T from './vendor/three.module.min.js'

// Keep the original geometry, shader and per-part frustum test. The camera and
// the sun can see very different parts of a forest, especially in first person.
function instancePass(scene, shadow) {
  const groups = new Map(), local = new T.Matrix4()
  function create(part, capacity) {
    const mesh = new T.InstancedMesh(part.geometry, part.material, capacity)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.castShadow = shadow
    mesh.receiveShadow = !shadow
    mesh.count = 0
    if (shadow) {
      // Three draws the shadow map before the colour pass. Keep this list
      // empty outside the depth draw, even when the map is reused.
      mesh.onBeforeShadow = () => { mesh.count = mesh.userData.casters }
      mesh.onAfterShadow = () => { mesh.count = 0 }
    }
    scene.add(mesh)
    return mesh
  }
  return (parts, frustum) => {
    for (const group of groups.values()) group.parts.length = 0
    if (frustum) for (const part of parts) {
      if (!frustum.intersectsObject(part)) continue
      // Each cached template has one opaque material. Faded trees never enter here.
      let group = groups.get(part.geometry)
      if (!group) {
        group = { mesh: null, parts: [] }
        groups.set(part.geometry, group)
      }
      group.parts.push(part)
    }
    for (const group of groups.values()) {
      const count = group.parts.length
      let mesh = group.mesh
      if (!mesh || count > mesh.instanceMatrix.count) {
        mesh?.removeFromParent()
        mesh?.dispose()
        mesh = group.mesh = create(group.parts[0], T.MathUtils.ceilPowerOfTwo(Math.max(8, count)))
      }
      mesh.visible = count > 0
      if (!count) continue
      // Keep Float32 translations local, even near the edge of the world.
      mesh.position.setFromMatrixPosition(group.parts[0].matrixWorld)
      for (let i = 0; i < count; i++) {
        local.copy(group.parts[i].matrixWorld)
        local.elements[12] -= mesh.position.x
        local.elements[13] -= mesh.position.y
        local.elements[14] -= mesh.position.z
        mesh.setMatrixAt(i, local)
      }
      if (shadow) mesh.userData.casters = count
      else mesh.count = count
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, count * 16)
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}

export function resourceInstances(scene) {
  const visible = instancePass(scene, false), shadows = instancePass(scene, true)
  const parts = []
  function add(m, cut) {
    const leaves = m.leaves
    if (cut || !m.visible || !m.isMesh || m.isRealistic3d || m.material !== m.base || m.material.transparent ||
        m.children.length !== (leaves ? 1 : 0) ||
        (leaves && (!leaves.visible || leaves.material !== m.canopy || leaves.material.transparent))) {
      if (!m.parent) scene.add(m)
      return
    }
    m.removeFromParent()
    m.updateMatrixWorld()
    parts.push(m)
    if (leaves) parts.push(leaves)
  }
  // Door frames are rigid children of the building. A hidden building
  // must also drop out of both instance lists when it obscures the player.
  function addDoor(building) {
    const door = building.door
    door.visible = false
    if (!building.visible) return
    door.updateWorldMatrix(true, false)
    parts.push(door)
  }
  function flush(frustum, sun) {
    visible(parts, frustum)
    if (sun) {
      sun.updateMatrixWorld()
      sun.target.updateMatrixWorld()
      sun.shadow.updateMatrices(sun)
    }
    const light = sun?.shadow.getFrustum()
    shadows(parts, light)
    parts.length = 0
    return light
  }
  return { add, addDoor, flush }
}
