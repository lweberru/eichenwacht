import * as T from './vendor/three.module.min.js'
import {
  rooms,
  pit,
  pitHeight,
  brook,
  fountain,
  courtHalf as edge,
  chamber,
  gateHalf as opening,
  endWall,
} from './arenaRooms.js'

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
  function part(x, y, z, w, h, d, tint, angle = 0, geo = cube, light = 1, incline = 0) {
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    mesh.rotation.set(geo === ring ? Math.PI / 2 : 0, angle, incline)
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
  // A static vertex-coloured woodland floor. Two forked paths lead
  // from the gates to the crossings. Stay level for foot placement.
  function woodland() {
    const brown = new T.Color(0x865637),
      dust = new T.Color(0xc89359),
      moss = new T.Color(0x66733d)
    const random = (i) => {
      const n = Math.sin(75.16 * i + 19.2) * 24837
      return n - Math.floor(n)
    }
    function soil(u, v, s) {
      const x = Math.abs(u),
        z = Math.abs(v)
      const trail = brook.bridge * Math.min(1, Math.max(0, (edge - x) / 12))
      const weight = Math.max(0, 1 - Math.abs(z - trail) / 2.6)
      const grain = random(u * 247 + v)
      const grass = 0.44 + 0.26 * Math.cos(u * 1.35 + v * 0.54) + 0.21 * Math.sin(v * 0.9) + grain * 0.19
      const shade = Math.min(1, 0.46 + 0.23 * Math.hypot(x - 16, z - 8))
      color
        .copy(brown)
        .lerp(moss, grass * (1 - weight))
        .lerp(dust, weight * 0.87)
        .multiplyScalar(shade * (0.8 + grain * 0.36))
      positions.push(s * u, 0, s * v)
      colors.push(color.r, color.g, color.b)
    }
    const gravel = new T.SphereGeometry(1, 5, 3),
      leaf = new T.SphereGeometry(1, 7, 5)
    const bole = new T.CylinderGeometry(0.82, 1.1, 1, 13)
    for (const side of [-1, 1]) {
      const w = edge - brook.half
      part(side * (edge - w / 2), -0.28, 0, w, 0.54, edge * 2, 0x684934)
      for (let x = brook.half; x < edge; x += 1)
        for (let z = -edge; z < edge; z += 1) {
          soil(x, z, side)
          soil(x, z + 1, side)
          soil(x + 1, z, side)
          soil(x + 1, z, side)
          soil(x, z + 1, side)
          soil(x + 1, z + 1, side)
        }
      for (let i = 0; i < 160; i++) {
        const bank = i < 56
        const x = side * (brook.half + (bank ? random(i) * 0.27 : 0.35 + random(i) * (w - 0.6))),
          z = (2 * edge - 0.6) * (random(i + 178) - 0.5)
        if (bank && Math.abs(Math.abs(z) - brook.bridge) < brook.span + 0.12) continue
        const size = (bank ? 0.1 : 0.035) + random(i + 712) * (bank ? 0.29 : 0.12)
        part(
          x,
          bank ? -0.065 : 0,
          z,
          size,
          size * (bank ? 0.58 : 0.32),
          size * 0.75,
          i % 3 ? 0x756453 : 0x95836d,
          i,
          gravel,
        )
        if (bank && i % 3 === 0)
          for (let j = 0; j < 4; j++)
            part(
              x + side * 0.31,
              0.11,
              z + 0.06 * j,
              0.041,
              0.32 + random(i + j) * 0.31,
              0.04,
              0x718138,
              j,
              gravel,
              1,
              0.43 - j * 0.22,
            )
      }
    }
    for (const o of room.blocks)
      if (o.tree) {
        const x = o.x - room.x,
          z = o.z - room.z,
          r = o.r
        part(x, 1.64, z, r, 3.32, r, 0x603b2a, 0, bole)
        for (let j = 0; j < 11; j++) {
          const angle = (j * 2 * Math.PI) / 11 + x,
            c = Math.cos(angle),
            s = -Math.sin(angle)
          const limb = (dist, y, w, h, tint, geo, tilt = 0) =>
            part(x + c * dist, y, z + s * dist, w, h, w, tint, angle, geo, 1, tilt)
          limb(r, 0.18, 0.23, 1.32, 0x57331f, gravel, 1.21)
          limb(r * 0.88, 1.37, 0.165, 2.77, j % 2 ? 0x44291d : 0x774832, bole, 0.105)
          if (j % 2 === 0) continue
          limb(1.09, 2.94, 0.37, 2.1, 0x543222, bole, -0.71)
          limb(1.36, 3.93 + random(j + x) * 0.43, 1.22, 1.01, j % 3 ? 0x2a5547 : 0x3e6952, leaf)
          limb(1.26, 4.52 + random(j + x) * 0.5, 1.11, 0.76, j % 3 ? 0x54835e : 0x67906d, leaf)
        }
        part(x, 5.05, z, 1.63, 1.24, 1.71, 0x467456, x, leaf)
        part(x - 0.27, 5.79, z + 0.33, 1.11, 0.69, 1.14, 0x739369, x, leaf)
      }
    for (const geo of [gravel, leaf, bole]) geo.dispose()
  }
  function floor(cx, side, tint) {
    const pitFloor = !cx && id === 2,
      river = !cx && id === 1
    part(cx, -0.17 - (pitFloor ? pit.depth : river ? 0.5 : 0), 0, side, 0.24, side, wall)
    if (river) return woodland()
    for (let i = 0; i < side / 4; i++)
      for (let j = 0; j < side / 4; j++) {
        const u = i * 4 + 2 - side / 2,
          v = j * 4 + 2 - side / 2
        const h = pitFloor ? pitHeight(u, v) : 0
        if (h < 0 && h > -pit.depth) continue
        if (pitFloor && !h) part(u, -pit.depth / 2 - 0.06, v, 4, pit.depth, 4, wall)
        part(
          cx + u,
          h - 0.06,
          v,
          3.98,
          0.12,
          3.98,
          h < 0 ? 0xd48850 : tint,
          0,
          cube,
          0.81 + ((i * 71 + j * 53) % 9) * 0.026,
        )
      }
  }
  floor(0, edge * 2, stone)
  if (id === 1) {
    const { half, bridge, span } = brook
    // Recessed bed, ripples and two flush oak crossings.
    part(0, -0.34, 0, 2 * half, 0.12, edge * 2, 0x337c98)
    for (let i = 0; i < edge * 4; i++) {
      const u = (half - 0.5) * Math.sin(i * 29),
        v = (i + 0.5) * 0.5 - edge
      part(
        u,
        -0.274 + (i % 4) * 0.003,
        v,
        0.04 + (i % 4) * 0.023,
        0.009,
        0.32 + (i % 6) * 0.19,
        i % 3 ? 0x54aebf : 0x9fe5eb,
        0.12 * Math.sin(i),
      )
      if (i % 4 === 0) part((half - 0.13) * Math.sign(u || 1), -0.26, v, 0.19, 0.25, 0.24, wall, 0, circle)
    }
    for (const s of [-1, 1]) {
      const z = bridge * s
      part(0, -0.145, z, half * 2, 0.22, span * 2, 0x533f37)
      for (let i = 0; i < 12; i++)
        part(
          -half + ((i + 0.5) * half) / 6,
          -0.035,
          z,
          half / 6 - 0.018,
          0.07,
          span * 2,
          0xbe8957,
          0,
          cube,
          0.78 + 0.07 * (i % 4),
        )
      for (const d of [-1, 1]) {
        part(0, 0.09, z + d * span, half * 2, 0.2, 0.17, 0x69402d)
        part(0, 0.2, z + d * span, half * 2, 0.04, 0.18, gilt)
        for (const x of [-half, half]) {
          part(x, 0.23, z + d * span, 0.28, 0.66, 0.28, wall)
          part(x, 0.6, z + d * span, 0.34, 0.12, 0.34, gilt)
        }
      }
    }
  } else if (id === 2) {
    const { half, run, depth, width } = pit
    const incline = Math.atan2(depth, run),
      length = Math.hypot(run, depth)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        c = Math.cos(a),
        s = Math.sin(a)
      // Boxes tilted in local coordinates; their top faces meet both landings.
      for (let j = 0; j < 6; j++) {
        const d = (j + 0.5) / 6,
          r = half + d * run
        const strip = (offset, w, tint, h) =>
          part(
            c * r + s * offset,
            -depth * (1 - d) + h,
            -s * r + c * offset,
            length / 6 + 0.001,
            0.08,
            w,
            tint,
            a,
            cube,
            1,
            incline,
          )
        strip(0, width, j % 2 ? 0xf9cf86 : 0xedba76, -0.044)
        for (const sign of [-1, 1]) strip(sign * (width / 2 - 0.24), 0.14, trim, -0.035)
      }
      for (const sign of [-1, 1]) {
        const corner = ((half + width / 2) / 2) * sign
        for (let j = 0; j < 5; j++)
          part(
            c * half + s * corner,
            -depth + ((j + 0.5) * depth) / 5,
            -s * half + c * corner,
            0.15,
            depth / 5 - 0.012,
            half - width / 2,
            wall,
            a,
            cube,
            0.78 + j * 0.05,
          )
      }
    }
    for (const o of room.blocks)
      if (o.rim) {
        const x = o.x - room.x,
          z = o.z - room.z
        part(x, 0.065, z, o.hx * 2, 0.13, o.hz * 2, trim)
        part(x, 0.14, z, o.hx * 2, 0.03, o.hz * 2, gilt)
      }
  } else if (id === 0) {
    const drum = new T.CylinderGeometry(1, 1, 1, 32)
    const disk = (r, y, h, tint) => part(0, y, 0, r, h, r, tint, 0, drum)
    disk(fountain, 0.28, 0.56, wall)
    disk(fountain + 0.018, 0.12, 0.11, stone)
    disk(fountain - 0.1, 0.59, 0.08, 0x278eaa)
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12
      part(1.43 * Math.sin(a), 0.64, 1.43 * Math.cos(a), 0.367, 0.21, 0.25, stone, a, cube, i % 2 ? 0.94 : 1)
      if (i % 3 === 0) {
        part(0.68 * Math.sin(a), 0.9, 0.68 * Math.cos(a), 0.08, 0.54, 0.08, 0x76dce8, a, circle)
        part(0.69 * Math.sin(a), 0.64, 0.69 * Math.cos(a), 0.14, 0.025, 0.14, 0xa0e8ed, a, circle)
      }
    }
    disk(0.44, 0.9, 0.57, trim)
    disk(0.75, 1.19, 0.13, gilt)
    disk(0.69, 1.265, 0.04, 0x51bad2)
    disk(0.23, 1.44, 0.38, stone)
    disk(0.32, 1.68, 0.14, gilt)
    drum.dispose()
  }
  const base = id === 2 ? -pit.depth : 0
  if (id !== 1) for (const r of [2.4, 3.1]) part(0, base + 0.026, 0, r, r, 0.6, trim, 0, ring)
  if (id !== 1)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      part(2.73 * Math.sin(a), base + 0.024, 2.73 * Math.cos(a), 0.18, 0.025, 0.32, gilt, a + Math.PI / 4)
      if (i % 3 === 0) part(0, base + 0.02, 0, 0.12, 0.02, 4, trim, a + 0.38)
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
    if (id !== 1) part(0, 0.012, (edge - 0.7) * s, edge * 2, 0.018, 0.12, trim)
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
    if (o.boundary || o.r || o.water || o.rim) continue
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
    for (let j = 1 - opening * 2; j < opening * 2; j++) part(s * edge, 1.55, j * 0.5, 0.1, 3.1, 0.08, 0x34313a)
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
