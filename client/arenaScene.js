import * as T from './vendor/three.module.min.js'
import { rooms, courtHalf as edge, chamber, gateHalf as opening, endWall } from './arenaRooms.js'

// Vertex colours, one static batch and one animated portcullis batch.
// No textures, light sources, particles or per-frame geometry allocations.
export function buildCourt(id) {
  const room = rooms[id],
    root = new T.Group()
  root.position.set(room.x, 0, room.z)
  const material = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  const cube = new T.BoxGeometry(),
    circle = new T.CylinderGeometry(1, 1, 1, 12)
  const ring = new T.TorusGeometry(1, 0.018, 5, 48)
  const mesh = new T.Object3D(),
    color = new T.Color(),
    vertex = new T.Vector3()
  const positions = [],
    colors = []
  function part(x, y, z, w, h, d, tint, angle = 0, geo = cube, light = 1) {
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    mesh.rotation.set(geo === ring ? Math.PI / 2 : 0, angle, 0)
    mesh.updateMatrix()
    color.set(tint).multiplyScalar(light)
    for (const i of geo.index.array) {
      vertex.fromBufferAttribute(geo.attributes.position, i).applyMatrix4(mesh.matrix)
      positions.push(vertex.x, vertex.y, vertex.z)
      colors.push(color.r, color.g, color.b)
    }
  }
  function batch() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    positions.length = colors.length = 0
    g.computeVertexNormals()
    const result = new T.Mesh(g, material)
    root.add(result)
    return result
  }
  const { stone, wall, trim } = room,
    gilt = id === 1 ? 0xd9edff : 0xf2c178
  function floor(cx, side, tint) {
    part(cx, -0.17, 0, side, 0.24, side, wall)
    for (let i = 0; i < side / 2; i++)
      for (let j = 0; j < side / 2; j++) {
        const u = i * 2 + 1 - side / 2,
          v = j * 2 + 1 - side / 2
        part(cx + u, -0.06, v, 1.98, 0.12, 1.98, tint, 0, cube, 0.81 + ((i * 71 + j * 53) % 9) * 0.026)
      }
  }
  floor(0, edge * 2, stone)
  for (const r of [2.4, 3.1]) part(0, 0.026, 0, r, r, 0.6, trim, 0, ring)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    part(2.73 * Math.sin(a), 0.024, 2.73 * Math.cos(a), 0.18, 0.025, 0.32, gilt, a + Math.PI / 4)
    if (i % 3 === 0) part(0, 0.02, 0, 0.12, 0.02, 4, trim, a + 0.38)
  }
  function parapet(x, z, w, a, banner, low = false) {
    const height = low ? 0.83 : 1.28
    part(x, height / 2, z, w, height, 0.7, wall, a)
    part(x, height, z, w, 0.16, 0.85, stone, a)
    part(x, height - 0.14, z, w, 0.065, 0.75, trim, a)
    const n = Math.round(w / 2)
    for (let j = 0; j < n; j++) {
      const offset = ((j + 0.5) * w) / n - w / 2
      const u = x + offset * Math.cos(a),
        v = z - offset * Math.sin(a)
      part(u, height + 0.25, v, 0.85, 0.39, 0.66, wall, a)
      if (!low && j % 4 === 1) {
        part(u, 1.03, v, 1.08, 2.1, 1.12, wall, a)
        part(u, 2.1, v, 1.22, 0.17, 1.23, gilt, a)
        part(u, 1.31, v, 0.62, 1.14, 1.15, banner, a)
      }
    }
  }
  for (const s of [-1, 1]) {
    const team = s < 0 ? 0x205d9a : 0xa33238,
      cx = (edge + opening) * s
    parapet(0, (edge + 0.35) * s, edge * 2 + 1.4, 0, trim)
    part(0, 0.012, (edge - 0.7) * s, edge * 2, 0.018, 0.12, trim)
    floor(cx, chamber, stone)
    parapet((endWall + 0.35) * s, 0, chamber + 1.4, Math.PI / 2, team, true)
    part(cx, 0.014, 0, chamber, 0.018, chamber - 0.75, team, 0, cube, 0.63)
    for (const d of [-1, 1]) {
      parapet((edge + 0.35) * s, ((opening + edge) * d) / 2, edge - opening, Math.PI / 2, trim)
      parapet(cx, (opening + 0.35) * d, chamber, 0, team, true)
      part(cx, 0.03, d * (opening - 0.38), chamber, 0.021, 0.09, gilt)
      const x = (edge + 0.44) * s,
        z = (opening + 0.45) * d
      part(x, 1.9, z, 0.92, 3.8, 0.9, wall)
      for (const y of [0.22, 2.96, 3.76]) part(x, y, z, 1.03, 0.22, 1.02, stone)
      part(x, 1.85, z, 0.95, 1.7, 0.52, team)
      part(x, 1.85, z, 0.98, 0.44, 0.44, gilt, 0, circle)
      part(x, 3.95, z, 0.53, 0.2, 0.53, gilt, 0, circle)
    }
    part(edge * s, 0.03, 0, 0.15, 0.025, chamber, gilt)
    for (const r of [1.32, 1.46]) part(cx, 0.05, 0, r, r, 0.6, gilt, 0, ring)
  }
  for (const o of room.blocks) {
    if (o.boundary) continue
    const x = o.x - room.x,
      z = o.z - room.z,
      w = 2 * o.hx,
      d = 2 * o.hz
    const pillar = w === d,
      h = pillar ? 3.15 : 2.38
    part(x, 0.012, z, w + 0.5, 0.02, d + 0.5, wall)
    part(x, 0.15, z, w, 0.3, d, stone)
    for (let i = 0; i < 5; i++)
      part(
        x,
        0.31 + ((i + 0.5) * (h - 0.5)) / 5,
        z,
        w - 0.1,
        (h - 0.5) / 5 - 0.014,
        d - 0.1,
        wall,
        0,
        cube,
        1 + i * 0.047,
      )
    part(x, h - 0.16, z, w, 0.14, d, trim)
    part(x, h, z, w + 0.07, 0.2, d + 0.07, stone)
    if (pillar) {
      part(x, h + 0.16, z, 0.77, 0.14, 0.77, gilt, 0, circle)
      for (const s of [-1, 1]) {
        part(x + (s * w) / 2, 1.85, z, 0.06, 1.55, 0.88, trim)
        part(x + s * (w / 2 + 0.04), 1.85, z, 0.065, 0.37, 0.37, gilt, Math.PI / 4)
      }
    }
  }
  batch()
  for (const s of [-1, 1]) {
    for (let j = -7; j <= 7; j++) part(s * edge, 1.55, j * 0.5, 0.1, 3.1, 0.08, 0x34313a)
    for (const h of [0.22, 2.8]) part(s * edge, h, 0, 0.19, 0.2, chamber, gilt)
  }
  const gates = batch()
  cube.dispose()
  circle.dispose()
  ring.dispose()
  root.update = (ms) => {
    gates.visible = ms < 700
    gates.position.y = 4 * Math.max(0, ms / 700)
  }
  root.release = () => {
    for (const child of root.children) child.geometry.dispose()
    material.dispose()
  }
  return root
}
