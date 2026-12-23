import * as T from './vendor/three.module.min.js'
import { detailMaterial } from './surfaces.js'

const { sin, cos, PI } = Math
const tau = PI * 2
const gold = 0xe9ad4b, bronze = 0x916032, limestone = 0xd4c4a9, ivory = 0xe6d9bf, slate = 0x485261
const enamel = 0x1f6664, gem = 0x20beb4
const gravity = 9.81
const spouts = [
  // Outlet radius, height, landing radius, water level and flight time in seconds.
  { from: 0.74, y: 1.64, to: 1.1, level: 0.56, time: 0.69, width: 0.043, offset: 0 },
  { from: 0.05, y: 2.2, to: 0.49, level: 1.59, time: 0.56, width: 0.023, offset: PI / 8 },
]

// Cross sections are turned about Y. Each bevel keeps its own normal, while
// the normals along a carved edge are shared across adjacent segments.
function stonework() {
  const positions = [], colors = [], surfaces = [], indices = []
  const tint = new T.Color()
  function vertex(x, y, z, color, tone) {
    positions.push(x, y, z)
    tint.setHex(color).multiplyScalar(tone)
    colors.push(tint.r, tint.g, tint.b)
    const finish = color === gem ? 3 : color === limestone || color === ivory ? 2 : 0
    surfaces.push((x + 0.41 * z) * 0.31, (y + 0.74 * z) * 0.31, finish)
  }
  function turn(profile, n = 64) {
    for (let k = 1; k < profile.length; k++) {
      const start = positions.length / 3
      const color = profile[k][2]
      for (let i = 0; i < n; i++) {
        const a = i * tau / n
        for (const [r, h, , flute = 0, crest = 0] of [profile[k - 1], profile[k]]) {
          const radius = r + flute * cos(a * 16)
          const peak = Math.pow(0.5 + 0.5 * cos(a * 8), 3)
          vertex(radius * sin(a), h + crest * peak, radius * cos(a), color, 0.89 + 0.08 * sin(a * 19))
        }
        const u = start + i * 2, v = start + ((i + 1) % n) * 2
        indices.push(u, v, u + 1, v, v + 1, u + 1)
      }
    }
  }
  // Stepped plinth, dark recessed frieze, gilded coping and inner basin.
  turn([
    [1.58, -0.07], [1.63, 0.09, slate], [1.61, 0.13, ivory], [1.51, 0.18, limestone],
    [1.51, 0.21, bronze], [1.53, 0.24, gold], [1.46, 0.29, slate],
    [1.48, 0.51, enamel], [1.51, 0.54, gold], [1.54, 0.59, limestone],
    [1.58, 0.61, ivory], [1.58, 0.67, limestone], [1.55, 0.695, ivory],
    [1.415, 0.695, limestone], [1.39, 0.694, gold], [1.35, 0.68, ivory],
    [1.32, 0.41, slate], [0.35, 0.41, enamel],
  ])
  // Fluted central support, scalloped upper bowl and crown with eight finials.
  turn([
    [0.56, 0.38], [0.54, 0.63, slate], [0.5, 0.68, gold], [0.42, 0.72, ivory],
    [0.39, 0.79, limestone], [0.31, 0.83, bronze], [0.29, 0.86, gold],
    [0.26, 0.91, ivory, 0.019], [0.21, 1.22, limestone, 0.019], [0.28, 1.26, ivory],
    [0.29, 1.3, gold], [0.36, 1.34, slate], [0.54, 1.39, limestone, 0.024],
    [0.7, 1.5, ivory], [0.74, 1.52, gold], [0.74, 1.59, enamel],
    [0.77, 1.61, gold], [0.75, 1.63, ivory], [0.66, 1.63, limestone],
    [0.61, 1.53, slate], [0.19, 1.53, enamel], [0.19, 1.75, limestone],
    [0.25, 1.78, bronze], [0.26, 1.82, gold], [0.26, 1.94, enamel],
    [0.29, 1.96, gold], [0.32, 1.99, bronze, 0, 0.21],
    [0.33, 2.035, gold, 0, 0.21], [0.285, 2.035, gold, 0, 0.21],
    [0.23, 1.935, bronze], [0.09, 1.93, bronze], [0.081, 2.22, gold], [0.001, 2.22, enamel],
  ])
  // Faceted settings sit on the circumference, with the point facing out.
  const stone = new T.OctahedronGeometry()
  const p = stone.attributes.position
  function jewel(a, r, h, w, height, depth, color) {
    for (let i = 0; i < p.count; i++) {
      const x = w * p.getX(i), z = r + depth * p.getZ(i)
      indices.push(positions.length / 3)
      vertex(x * cos(a) + z * sin(a), h + height * p.getY(i), z * cos(a) - x * sin(a), color, 1)
    }
  }
  for (let i = 0; i < 16; i++) {
    const a = i * tau / 16
    jewel(a, 1.48, 0.4, 0.195, 0.128, 0.049, gold)
    jewel(a, 1.506, 0.4, 0.097, 0.084, 0.046, i % 2 ? ivory : gem)
    if (i % 2) continue
    jewel(a, 0.74, 1.591, 0.105, 0.11, 0.08, gold)
    jewel(a, 0.26, 1.884, 0.079, 0.09, 0.039, gem)
    jewel(a, 0.31, 2.25, 0.058, 0.083, 0.055, gold)
  }
  const geo = new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('surface', new T.Float32BufferAttribute(surfaces, 3))
  geo.computeVertexNormals()
  return geo
}

// One buffer for the two pools, sixteen parabolic streams and impact spray.
// flow.w distinguishes the pool (-1), jets (0) and droplets (flight duration).
function waterGeometry() {
  const positions = [], normals = [], flow = [], indices = []
  function strip(rows, sides, point) {
    let row = positions.length / 3
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j < sides; j++) {
        point(i / rows, tau * j / sides)
        if (!i) continue
        const u = row + j, v = row + (j + 1) % sides
        indices.push(u - sides, v - sides, u, v - sides, v, u)
      }
      row += sides
    }
  }
  for (const [tier, { from, y, to, level, time, width, offset }] of spouts.entries()) {
    strip(tier ? 8 : 16, 96, (u, a) => {
      const r = tier ? 0.68 - u * 0.5 : 1.37 - u * 0.9
      const x = r * sin(a), z = r * cos(a)
      const nearest = offset + Math.round((a - offset) / (PI / 4)) * PI / 4
      positions.push(x, level, z)
      normals.push(0, 1, 0)
      flow.push(x - to * sin(nearest), z - to * cos(nearest), r, -1)
    })
    const vx = (to - from) / time, vy = (level - y) / time + gravity * time / 2
    for (let j = 0; j < 8; j++) {
      const a = offset + j * tau / 8
      strip(22, 7, (u, angle) => {
        const t = u * time, r = from + vx * t, h = y + vy * t - gravity * t * t / 2
        const vertical = vy - gravity * t, speed = Math.hypot(vx, vertical)
        // Constant flow narrows the stream as it accelerates into the pool.
        const radius = width * Math.sqrt(1.5 / Math.max(1.05, speed))
        const radial = cos(angle) * vertical / speed
        const nx = sin(a) * radial + cos(a) * sin(angle), ny = -cos(angle) * vx / speed
        const nz = cos(a) * radial - sin(a) * sin(angle)
        positions.push(r * sin(a) + radius * nx, h + radius * ny, r * cos(a) + radius * nz)
        normals.push(nx, ny, nz)
        flow.push(t, a * 7, sin(angle), 0)
      })
    }
  }
  const mainCount = indices.length
  const p = new T.OctahedronGeometry().attributes.position
  for (let j = 0; j < 96; j++) {
    const { level, to, offset } = spouts[j % 2]
    const a = offset + Math.floor(j / 2) * tau / 8, d = j * 2.4
    const size = (j % 2 ? 0.01 : 0.016) * (1 + 0.28 * cos(d))
    const time = 0.29 + 0.088 * sin(j * 7)
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k)
      indices.push(positions.length / 3)
      positions.push(to * sin(a) + size * x, level + size * y * 1.34, to * cos(a) + size * z)
      normals.push(x, y, z)
      flow.push(j * 0.618, 0.42 * sin(d), 0.42 * cos(d), time)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setAttribute('flow', new T.Float32BufferAttribute(flow, 4))
  return { geo, mainCount }
}

// Lighting, fog and shadows follow the scene. The GPU advances the flow from
// flight time, so no geometry or particle attributes are uploaded every frame.
function waterMaterial(clock) {
  const mat = new T.MeshPhongMaterial({
    specular: 0xc6f8ff, shininess: 53, emissive: 0x07333e, transparent: true, opacity: 0.9,
  })
  mat.onBeforeCompile = shader => {
    shader.uniforms.seconds = clock
    shader.vertexShader = `
      uniform float seconds;
      attribute vec4 flow;
      varying vec3 waterTint;
      varying float crest;
    ` + shader.vertexShader
      .replace('#include <beginnormal_vertex>', `
        #include <beginnormal_vertex>
        vec3 displacement = vec3(0.);
        crest = -1.;
        if (flow.w < 0.) {
          float d = length(flow.xy);
          float phase = 32.*d - 9.*seconds;
          float swell = sin(17.*position.z + seconds*3.) + cos(14.*position.x - seconds*4.);
          float foam = 1.-smoothstep(.03,.16,d);
          float weight = 1.-smoothstep(.07,.55,d);
          displacement.y = .005*swell + .014*weight*sin(phase) + foam*.015;
          objectNormal.xz -= .33*flow.xy/max(.01,d)*weight*cos(phase) + vec2(.07,-.09)*swell;
          crest = d;
          waterTint = vec3(.022,.32,.38) * (.93 + .14*swell)
            + vec3(.55,.63,.61) * foam;
        } else if (flow.w == 0.) {
          float phase = (flow.x - seconds)*38. + flow.y;
          float bubble = sin(phase + flow.z*2.) + .42*cos(phase*1.7);
          displacement = normal * bubble * .004;
          waterTint = vec3(.22,.62,.78) + vec3(.48,.37,.31)*smoothstep(-.7,1.,bubble);
        } else {
          float t = fract(seconds / flow.w + flow.x) * flow.w;
          displacement = vec3(flow.y*t, 4.905*t*(flow.w-t), flow.z*t);
          waterTint = vec3(.77,.98,1.);
        }
      `)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += displacement;')
    shader.fragmentShader = 'uniform float seconds; varying vec3 waterTint; varying float crest;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        float ring = 0.;
        if (crest >= 0.) {
          ring = smoothstep(.84, .99, sin(32.*crest - 9.*seconds)) * (1.-smoothstep(.06,.45,crest));
        }
        diffuseColor.rgb *= waterTint + vec3(.22,.37,.38)*ring;
      `)
  }
  return mat
}

let template
export function royalFountain() {
  // The park has a single spring. Reuse its resources when re-entering town.
  if (!template) {
    const body = new T.Mesh(stonework(), detailMaterial())
    const { geo, mainCount } = waterGeometry()
    const clock = { value: 0 }
    const water = new T.Mesh(geo, waterMaterial(clock))
    body.name = 'Kronenbrunnen'
    body.castShadow = body.receiveShadow = water.receiveShadow = true
    water.name = 'Kronenbrunnen/Wasser'
    body.add(water)
    template = { body, clock, geo, mainCount }
  }
  const { body, clock, geo, mainCount } = template
  const fountain = body.clone()
  fountain.updateWater = (t, low) => {
    clock.value = t
    geo.setDrawRange(0, low ? mainCount : geo.index.count)
  }
  return fountain
}
