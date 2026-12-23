import { meadowDetail } from './undergrowth.js'

const side = 12

// Use the nearest edge, not the centre. A tuft on the near side of a cell
// must retain all its blades, including when a player crosses a corner.
function distanceToCell(p, cell) {
  const dx = Math.max(0, Math.abs(p.x - (cell.x + 0.5) * side) - side / 2)
  const dz = Math.max(0, Math.abs(p.z - (cell.z + 0.5) * side) - side / 2)
  return Math.hypot(dx, dz)
}

export function meadowLod(scene, chunks, meadow, showStreets) {
  let cx, cz, lastX, lastZ, quality
  let cells = [], pending = false

  function remove(key, root) {
    scene.remove(root)
    root.disposeMeadow()
    chunks.delete(key)
  }
  function clear() {
    for (const [key, root] of chunks) remove(key, root)
    cells = []
    cx = cz = undefined
  }
  function build(cell, lite, distance) {
    const root = meadow(cell.x * side, cell.z * side, lite)
    meadowDetail(root, lite, distance)
    scene.add(root)
    chunks.set(cell.key, root)
  }
  function update(p, lite) {
    if (lite !== quality) {
      clear()
      quality = lite
    }
    const x = Math.floor(p.x / side), z = Math.floor(p.z / side)
    if (cx !== x || cz !== z) {
      cx = x
      cz = z
      showStreets(p)
      for (const cell of cells) {
        const root = chunks.get(cell.key)
        if (root && (Math.abs(cell.x - x) > 2 || Math.abs(cell.z - z) > 2))
          remove(cell.key, root)
      }
      cells = []
      for (let i = x - 2; i <= x + 2; i++)
        for (let j = z - 2; j <= z + 2; j++)
          cells.push({ x: i, z: j, key: i + ',' + j })
    } else if (!pending && Math.hypot(p.x - lastX, p.z - lastZ) < 0.4) return

    lastX = p.x
    lastZ = p.z
    let next, nearest = Infinity, built = false
    for (const cell of cells) {
      const d = distanceToCell(p, cell)
      const root = chunks.get(cell.key)
      if (root) meadowDetail(root, lite, d)
      else if (d <= 11.5) {
        // On arrival and after fast travel, fill the foreground immediately.
        build(cell, lite, d)
        built = true
      } else if (d < nearest) {
        next = cell
        nearest = d
      }
    }
    // Normal movement exposes five new cells at once. Spend at most one
    // build per frame on the periphery, always relative to the latest player.
    if (!built && next) build(next, lite, nearest)
    pending = chunks.size < cells.length
    return built || !!next
  }
  return { update, clear }
}
