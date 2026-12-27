import * as T from './vendor/three.module.min.js'

// Keep the detailed stones, rails and plants, but don't submit an entire town
// for one visible gate. The cell bounds include each complete transformed mesh,
// even for a long wall crossing several cells.
function partition(shape, rows) {
  if (!shape.boundingBox) shape.computeBoundingBox()
  const cells = new Map(), box = new T.Box3()
  for (const row of rows) {
    const matrix = row[0], e = matrix.elements
    const key = Math.floor(e[12] / 10) + '/' + Math.floor(e[14] / 10)
    if (!cells.has(key)) cells.set(key, { bounds: new T.Box3(), rows: [] })
    const cell = cells.get(key)
    cell.bounds.union(box.copy(shape.boundingBox).applyMatrix4(matrix))
    cell.rows.push(row)
  }
  return Array.from(cells.values(), ({ bounds, rows }) => {
    const matrices = new Float32Array(rows.length * 16)
    const colors = new Float32Array(rows.length * 3)
    for (const [i, [matrix, color]] of rows.entries()) {
      matrix.toArray(matrices, i * 16)
      color.toArray(colors, i * 3)
    }
    return { bounds: bounds.expandByScalar(.01), matrices, colors, count: rows.length }
  })
}

export function streetBatch(root, shape, material, rows) {
  const cells = partition(shape, rows)
  function pass(shadow) {
    const mesh = new T.InstancedMesh(shape, material, rows.length)
    const active = new Uint8Array(cells.length)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(rows.length * 3), 3)
      .setUsage(T.DynamicDrawUsage)
    mesh.castShadow = shadow
    mesh.receiveShadow = !shadow
    mesh.frustumCulled = false
    mesh.visible = false
    mesh.count = 0
    let count = 0
    if (shadow) {
      // The light also sees casters behind the camera. Draw this list only
      // during the depth pass, just like trees and ore in resourceInstances.
      mesh.onBeforeShadow = () => { mesh.count = count }
      mesh.onAfterShadow = () => { mesh.count = 0 }
    }
    root.add(mesh)
    return (frustum) => {
      mesh.visible = !!frustum && count > 0
      if (!frustum) return
      let changed = false
      for (let i = 0; i < cells.length; i++) {
        const use = Number(frustum.intersectsBox(cells[i].bounds))
        if (use !== active[i]) {
          active[i] = use
          changed = true
        }
      }
      if (!changed) return
      count = 0
      for (let i = 0; i < cells.length; i++) {
        if (!active[i]) continue
        const cell = cells[i]
        mesh.instanceMatrix.array.set(cell.matrices, count * 16)
        mesh.instanceColor.array.set(cell.colors, count * 3)
        count += cell.count
      }
      mesh.visible = count > 0
      if (!shadow) mesh.count = count
      if (count) {
        mesh.instanceMatrix.needsUpdate = true
        mesh.instanceColor.needsUpdate = true
      }
    }
  }
  const visible = pass(false)
  let casters
  return (camera, light) => {
    visible(camera)
    if (light && !casters) casters = pass(true)
    casters?.(light)
  }
}
