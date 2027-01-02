import { welcomeSigns } from './woodSigns.js'
import { streetBatch } from './streetBatches.js'
import { masonry } from './lichtfurtMauer.js'
import * as T from './vendor/three.module.min.js'
import { grain } from './surfaces.js'
import { random } from './world.js'
import { pavilion } from './drillGround.js'
import { ranges } from './martialGrounds.js'
import { quays, river, riverWidth } from './land.js'
import { districts } from './townPlans.js'
import { settlements, ports } from './provinces.js'
import { ground } from './relief.js'
import { paths, plots, walls, gateways, fences, gardens } from './lichtfurtPlan.js'

// Paint a single road atlas for the walkable sample. Stone sizes stay in
// metres even along bends, with one continuous surface at intersections.
function paving(rand) {
  function surface(width, height) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    return canvas.getContext('2d')
  }
  const floor = surface(4096, 2048)
  const tile = surface(256, 256)
  tile.fillStyle = '#788142'
  tile.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 38000; i++) {
    tile.fillStyle = rand() > 0.5 ? '#344a2340' : '#cbb75a46'
    tile.fillRect(rand() * 256, rand() * 256, rand() * 4, rand() * 6)
  }
  floor.fillStyle = floor.createPattern(tile.canvas, 'repeat')
  floor.fillRect(0, 0, 4096, 2048)
  tile.fillStyle = '#746859'
  tile.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 8)
    for (let x = y % 16 ? -8 : 0; x < 256; x += 16) {
      const h = 47 + Math.floor(rand() * 18)
      tile.fillStyle = 'hsl(32 16% ' + h + '%)'
      tile.beginPath()
      tile.roundRect(x, y, 15.4, 7.5, 1 + rand())
      tile.fill()
      tile.fillStyle = '#fff3d924'
      tile.fillRect(x + 1, y + 0.5, 14, 1)
    }
  const paving = floor.createPattern(tile.canvas, 'repeat')
  for (const edge of [true, false]) {
    floor.strokeStyle = floor.fillStyle = edge ? '#958269' : paving
    floor.lineCap = 'round'
    for (const { x, z, u, v, width } of paths) {
      floor.lineWidth = width * 24 + (edge ? 11 : 0)
      floor.beginPath()
      floor.moveTo(2048 + x * 24, 1024 + z * 24)
      floor.lineTo(2048 + u * 24, 1024 + v * 24)
      floor.stroke()
    }
    floor.beginPath()
    floor.ellipse(2048, 1024, 245, 230, 0, 0, Math.PI * 2)
    floor.fill()
  }
  for (const p of plots) {
    const size = p.row ? 0.8 : 0.4
    floor.fillStyle = '#8f795c'
    floor.fillRect(
      2048 - 12 * (p.width + size) + 24 * p.x,
      1024 - 12 * p.depth + 24 * p.z,
      24 * (p.width + size),
      24 * p.depth,
    )
  }
  const texture = new T.CanvasTexture(floor.canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const mesh = new T.Mesh(
    new T.PlaneGeometry(4096 / 24, 2048 / 24),
    new T.MeshLambertMaterial({ map: texture }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.receiveShadow = true
  return mesh
}

export function streets(scene, plan, city = 0, focus = null) {
  const preview = !plan
  const {
    plots: lots,
    walls: curtains,
    gateways: gates,
    fences: rails,
    gardens: beds,
  } = plan || { plots, walls, gateways, fences, gardens }
  const rand = random(7853)
  if (preview) scene.add(paving(rand))
  const cube = new T.BoxGeometry()
  const plant = new T.DodecahedronGeometry(1, 0)
  const cone = new T.ConeGeometry(1, 1, 9)
  const batches = new Map()
  const dummy = new T.Object3D()
  const wood = 0x71412a,
    dark = 0x422a22,
    gold = 0xf6c66b
  function piece(color, x, y, z, w, h, d, yaw = 0, tilt = 0, geometry = cube) {
    dummy.position.set(x, preview ? y : ground(x, z) + y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.set(0, yaw, tilt, 'YXZ')
    dummy.updateMatrix()
    if (!batches.has(geometry)) batches.set(geometry, [])
    batches.get(geometry).push([dummy.matrix.clone(), new T.Color(color)])
  }
  const stone = () => [0x9c9081, 0x897f73, 0xafa193, 0x8c827b, 0xb6ac9c][Math.floor(rand() * 5)]
  const rampart = masonry(piece)
  function fence({ x, z, u, v }) {
    const length = Math.hypot(u - x, v - z)
    const a = Math.atan2(z - v, u - x)
    const place = (c, s, y, w, h, t) => piece(c, x + s * Math.cos(a), y, z - s * Math.sin(a), w, h, t, a)
    for (const y of [0.34, 0.87]) place(wood, length / 2, y, length, 0.13, 0.11)
    const n = Math.ceil(length / 1.75)
    for (let j = 0; j <= n; j++) {
      place(dark, (length * j) / n, 0.56, 0.14, 1.12, 0.14)
      place(0xb07d48, (length * j) / n, 1.13, 0.19, 0.09, 0.19)
    }
  }
  curtains.forEach(rampart.curtain)
  rails.forEach(fence)
  for (const { horizontal, x, z, width, pier } of gates) {
    const a = horizontal ? 0 : Math.PI / 2
    const gate = width >= 5
    const top = gate ? 4.8 : 3.18
    const half = width / 2
    const block = (c, u, y, w, h, d, angle = 0) =>
      piece(c, x + u * Math.cos(a), y, z - u * Math.sin(a), w, h, d, a, angle)
    for (const sign of [-1, 1]) {
      const centre = sign * (half + pier / 2)
      const height = gate ? 7.5 : 4.7
      block(0x52483c, centre, height / 2, pier - 0.06, height, pier + 0.52)
      for (let j = 0; j < 12; j++)
        rampart.block(
          stone(),
          x + centre * Math.cos(a),
          ((j + 0.5) * height) / 12,
          z - centre * Math.sin(a),
          pier + 0.04,
          height / 12 - 0.014,
          pier + 0.76,
          a,
          0,
          j === 2 || j === 7,
        )
      for (const y of [0.32, top - 0.24, height]) block(0x756653, centre, y, pier + 0.26, 0.25, pier + 1.04)
      if (gate) {
        for (const y of [height - 1.6, height - 0.5]) {
          block(0x443329, centre, y, 0.25, 0.68, pier + 0.81)
          block(0xbdaa8e, centre, y - 0.39, 0.5, 0.12, pier + 0.92)
        }
        piece(
          0x813e32,
          x + centre * Math.cos(a),
          height + 1.25,
          z - centre * Math.sin(a),
          1.85,
          2.7,
          1.85,
          a,
          0,
          cone,
        )
        block(gold, centre, height + 2.7, 0.15, 0.57, 0.15)
      }
    }
    block(dark, 0, top + 0.32, width + 0.25, 0.66, 1.08)
    for (let i = 0; i < 15; i++) {
      const angle = (Math.PI * (i + 0.5)) / 15
      block(
        i === 7 ? 0xe1c38f : stone(),
        half * Math.cos(angle),
        top - 0.84 + 1.1 * Math.sin(angle),
        0.26 + width * 0.055,
        0.65,
        1.29,
        Math.atan2(-1.1 * Math.cos(angle), half * Math.sin(angle)),
      )
    }

    block(0x8c4430, 0, top + 0.73, width + 0.36, 0.24, 1.53)
    if (gate) {
      block(0x145057, 0, top + 0.36, 1.23, 1.22, 1.37)
      block(gold, 0, top + 0.36, 0.53, 0.53, 1.42, 0.785)
    }
  }

  // Open the two leaves inward along the path. There is no bar across the entrance.
  for (const g of beds) {
    const { x, z, sign, front, gate, half } = g
    for (const s of [-1, 1]) {
      const ax = gate + s * 1.24
      piece(wood, ax, 0.68, front, 0.21, 1.36, 0.21)
      piece(gold, ax, 1.41, front, 0.21, 0.15, 0.21)
      for (let k = 0; k < 6; k++)
        piece(0x99572d, ax, 0.53, front - sign * (0.13 + 0.19 * k), 0.085, 1.02, 0.155)
      for (const y of [0.25, 0.84]) piece(dark, ax, y, front - sign * 0.62, 0.13, 0.1, 1.16)
      const bx = x + s * (half - 1.08)
      piece(0x594029, bx, 0.08, front - sign * 2, 1.27, 0.18, 2.8)
      for (let i = 0; i < 36; i++) {
        const px = bx + (rand() - 0.5) * 1.02,
          pz = front - sign * (0.8 + rand() * 2.38)
        piece(0x567138, px, 0.32, pz, 0.23, 0.22, 0.21, rand(), 0, plant)
        piece(
          [0xffce65, 0xe66a5e, 0xc389ec, 0xffefd7][i % 4],
          px,
          0.48 + rand() * 0.17,
          pz,
          0.094,
          0.084,
          0.093,
          0,
          0,
          plant,
        )
      }
    }
  }

  // Projecting cornices and tied beams close the seams between row houses.
  for (const lot of lots.filter((p) => p.row)) {
    const sign = lot.south ? 1 : -1
    for (const side of [-1, 1]) {
      if (!(side * sign < 0 ? lot.joinLeft : lot.joinRight)) continue
      piece(0xa58c6d, lot.x + side * 3.06, 4.65, lot.z, 0.28, 9.3, 5.08)
      piece(dark, lot.x + side * 3.06, 4.8, lot.z + sign * 2.6, 0.23, 9.6, 0.23)
    }
    const bx = lot.x - 1.52 * sign
    piece(wood, bx, 3.38, lot.z + sign * 3.26, 0.14, 0.12, 1.44)
    const palette = [
      0x883a42, 0x446ba1, 0x23727b, 0x98472a, 0x604378, 0x657136, 0x2d6782, 0x65819a, 0xb05d32, 0x40487a,
    ]
    const dye = city ? palette[city] : [0x883a42, 0x22676a, 0x385588][lot.index % 3]
    piece(dye, bx, 2.56, lot.z + sign * 3.78, 0.075, 1.43, 0.88)
    piece(gold, bx, 2.6, lot.z + sign * 3.78, 0.46, 0.46, 0.09, Math.PI / 2, Math.PI / 4)
    piece(dye, bx, 2.6, lot.z + sign * 3.78, 0.29, 0.29, 0.1, Math.PI / 2, Math.PI / 4)
    piece(gold, bx, 2.6, lot.z + sign * 3.78, 0.13, 0.13, 0.11, Math.PI / 2, Math.PI / 4)
    piece(gold, bx, 1.96, lot.z + sign * 3.78, 0.09, 0.065, 0.88)
  }

  if (!preview && city === 0) {
    // Retaining platform over the lake outlet, below the raised paving.
    for (const quay of quays) piece(0x95836f, quay.x, -0.169, quay.z, quay.hx * 2, 0.4, quay.hz * 2)
    // The instructor stands beside each lane. Flush brass lines mark five-metre intervals.
    pavilion((x,y,z,w,h,d,color)=>piece(color,-12+x,y,-30.8+z,w,h,d))
    for (const { x, z, length: len, half, alongZ } of ranges) {
      function mark(color, u, y, v, w, h, d) {
        if (alongZ) piece(color, x + v - z, y, z + u - x, d, h, w)
        else piece(color, u, y, v, w, h, d)
      }
      for(const side of [-1,1]){
        const v=z+side*(half+.3)
        mark(dark,x,1.68,v,.16,3.36,.16)
        mark(gold,x,3.39,v,.22,.11,.22)
        mark(0x14505a,x+.46,2.57,v,.89,1.38,.06)
        mark(gold,x+.46,2.02,v,.91,.08,.08)
        mark(gold,x+.46,2.76,v,.1,.59,.08)
        mark(gold,x+.46,2.85,v,.43,.09,.08)
      }
      for (const side of [-1, 1]) {
        mark(0x97633b, x + len / 2, 0.045, z + side * half, len + 0.8, 0.055, 0.12)
        for (let i = 0; i <= len; i += 5) mark(gold, x + i, 0.056, z + side * (half - 0.36), 0.12, 0.06, 0.75)
      }
      for (const d of len === 30 ? [5, 10, 15, 20, 22, 24, 30] : [4, 8, 12])
        mark(d === len ? gold : 0xb99163, x + d, 0.046, z, 0.105, 0.034, half * 1.6)
      // Layered straw bales behind the target catch stray shots.
      for (let j = 0; j < 3; j++)
        for (let i = -1; i <= 1; i++) {
          mark(j % 2 ? 0xa57439 : 0xb78342, x - 1.6, 0.34 + j * 0.65, z + i * 1.53, 0.81, 0.64, 1.5)
          for (const offset of [-0.47, 0.47])
            mark(0x614426, x - 1.6, 0.34 + j * 0.65, z + i * 1.53 + offset, 0.84, 0.665, 0.055)
        }
    }
  }
  if (preview) {
    for (let i = 0; i < 135; i++) {
      const x = rand() * 154 - 77,
        z = rand() * 78 - 39
      if (Math.abs(x) < 67 && z > -28 && z < 31) continue
      if (Math.abs(z) < 6 || Math.abs(x) < 5 || Math.abs(x - river(z)) < 4) continue
      const h = 7 + rand() * 9
      piece(wood, x, h * 0.3, z, 0.43, h * 0.6, 0.43)
      for (let k = 0; k < 4; k++)
        piece(
          [0x264838, 0x3c5636, 0x4e663f, 0x586f47][k],
          x,
          h * (0.45 + k * 0.13),
          z,
          h * (0.23 - 0.035 * k),
          h * 0.39,
          h * (0.23 - 0.035 * k),
          rand(),
          0,
          cone,
        )
    }

    // Low stone embankments follow the river. Keep the deck and landings clear.
    for (let i = 0; i < 165; i++) {
      const z = rand() * 65 - 32
      if (Math.abs(z - 3) < 3.3) continue
      for (const s of [-1, 1]) {
        const r = 0.1 + rand() * 0.32
        piece(
          stone(),
          river(z) + s * (riverWidth(z) - 0.17),
          -0.05,
          z,
          r,
          0.07 + r * 0.62,
          r * 1.12,
          rand(),
          0,
          plant,
        )
      }
    }
    const water = [],
      faces = []
    for (let i = 0; i <= 168; i++) {
      const z = i / 2 - 42
      for (const s of [-1, 1]) water.push(river(z) + s * riverWidth(z), 0.038, z)
      if (i) faces.push(2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 2, 2 * i + 1, 2 * i - 1)
    }
    const channel = new T.BufferGeometry()
    channel.setAttribute('position', new T.Float32BufferAttribute(water, 3))
    channel.setIndex(faces)
    channel.computeVertexNormals()
    scene.add(new T.Mesh(channel, new T.MeshPhongMaterial({ color: 0x328c92, shininess: 65 })))
    const bridge = river(3)
    for (let i = -15; i <= 15; i++)
      piece(i % 2 ? wood : 0x96603b, bridge + i * 0.337, 0.09, 3, 0.32, 0.16, 5.86)
    for (const z of [0.12, 5.88]) {
      for (let i = -5; i <= 5; i += 2) piece(dark, bridge + i, 0.64, z, 0.19, 1.18, 0.19)
      for (const y of [0.5, 1.13]) piece(wood, bridge, y, z, 10.2, 0.12, 0.17)
    }
  }
  const mat = new T.MeshLambertMaterial()
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain() }
    shader.fragmentShader =
      'uniform sampler2D grain;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n diffuseColor.rgb*=.54+.81*texture2D(grain,vUv).r;',
      )
  }
  mat.defines = { USE_UV: 1 }
  if (!preview) {
    // Clip only the section between a third-person camera and its player.
    // Use the same world-space aperture for stone, timber and foliage.
    for (const m of [mat, rampart.material]) {
      const prepare = m.onBeforeCompile
      m.onBeforeCompile = (shader) => {
        prepare(shader)
        shader.uniforms.streetFocus = { value: focus }
        shader.vertexShader =
          'varying vec3 streetPoint;\n' +
          shader.vertexShader.replace(
            '#include <project_vertex>',
            '#include <project_vertex>\n streetPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;',
          )
        shader.fragmentShader =
          'varying vec3 streetPoint; uniform vec4 streetFocus;\n' +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            [
              '#include <color_fragment>',
              'vec3 ray=cameraPosition-streetFocus.xyz;',
              'vec3 delta=streetPoint-streetFocus.xyz;',
              'float u=dot(ray,delta)/max(.01,dot(ray,ray));',
              'if(streetFocus.w>0. && u>0. && u<1. && delta.y>-.84 && length(delta-ray*u)<1.9+u*.85) discard;',
            ].join('\n'),
          )
      }
      m.customProgramCacheKey = () => 'town' + (m === mat ? 'Wood' : 'Stone')
    }
  }
  if (!preview) welcomeSigns(scene,city,[...settlements,...ports.slice(1)][city].name,piece,ground)
  const passes = []
  for (const [shape, rows] of batches) {
    const material = rampart.shapes.includes(shape) ? rampart.material : mat
    if (!preview) {
      passes.push(streetBatch(scene, shape, material, rows))
      continue
    }
    const mesh = new T.InstancedMesh(shape, material, rows.length)
    rows.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color)
    })
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
  return (camera, light) => {
    for (const update of passes) update(camera, light)
  }
}

// Only construct street furniture when the town first comes into range.
// The game provides its own roads, terrain, water and working bridges.
export function townScenery(scene) {
  const focus = new T.Vector4()
  const regions = [...settlements, ...ports.slice(1)].map((t, city) => ({ t, city }))
  return (p, outside, eyes, camera, light) => {
    focus.set(p.x, ground(p.x, p.z) + 1, p.z, eyes ? 0 : 1)
    for (const region of regions) {
      const { city, t } = region
      const near = outside && Math.abs(p.x - t.x) < 148 && Math.abs(p.z - t.z) < 148
      if (near && !region.root) {
        region.root = new T.Group()
        region.update = streets(region.root, districts[city], city, focus)
        scene.add(region.root)
      }
      if (region.root) region.root.visible = near
      if (near) region.update(camera, light)
    }
  }
}
