import { cape, north } from './harbourFacades.js'
import { winter } from './climate.js'
import * as T from './vendor/three.module.min.js'
import { facadeDetails } from './models.js'
import { lightWindows } from './windowLights.js'
import { workshop, hangName } from './workshops.js'

const timber = 0x663925,
  oak = 0x92502a,
  edge = 0x38211b,
  brass = 0xe7b463
const finishes = [
  [0x964524, 0x2a6662],
  [0x3e5365, 0x883b32],
  [0x526653, 0x345347],
  [0x763529, 0x354f70],
  [0x564856, 0x743c4b],
  [0x93542b, 0x46603f],
]
// Local slate, fired tile and weathered copper. Adjacent houses still
// differ within a settlement. Entries follow the order of the town plans.
const districts = [
  [0, 1, 2, 3, 4, 5],
  [1, 4, 1, 3, 1, 4],
  [2, 0, 1, 2, 5, 1],
  [5, 3, 2, 0, 5, 3],
  [4, 1, 0, 4, 3, 1],
  [2, 5, 0, 2, 0, 5],
  [1, 2, 4, 1, 2, 4],
  [1, 4, 1, 2, 1, 4],
  [0, 2, 5, 3, 2, 5],
  [4, 1, 2, 1, 4, 1],
]
const plaster = [0xffe6c6, 0xc3d6e5, 0xd1deb8, 0xffd2b7, 0xdecade, 0xffe79d]
const materials = new WeakMap()

// Tint only sloped roof surfaces. Keep the painted tiles, shadowing,
// existing window masks and the single shared day/night clock.
function finish(mesh, key, tone, frozen, coast) {
  const id = coast * 2 * finishes.length + tone + (frozen ? finishes.length : 0)
  const source = mesh.material
  const cache = materials.get(source) || new Map()
  materials.set(source, cache)
  if (!cache.has(id)) {
    const mat = source.clone()
    mat.defines = { ...source.defines }
    lightWindows(mat, key)
    const lights = mat.onBeforeCompile
    const { min, max } = mesh.geometry.boundingBox
    const start = T.MathUtils.lerp(
      min.y,
      max.y,
      key === 'house-small' ? 0.48 : key === 'house-tall' ? 0.72 : 0.54,
    )
    mat.onBeforeCompile = (shader) => {
      lights(shader)
      shader.uniforms.coastal = { value: coast }
      shader.uniforms.frozen = { value: Number(frozen) }
      shader.uniforms.tile = { value: new T.Color(finishes[tone][0]) }
      shader.uniforms.lime = { value: new T.Color(plaster[tone]) }
      shader.uniforms.eaves = { value: start }
      shader.vertexShader =
        'varying vec2 tileMask;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n tileMask=vec2(position.y,abs(normal.y));',
        )
      shader.fragmentShader =
        'varying vec2 tileMask; uniform float eaves, frozen, coastal; uniform vec3 tile, lime;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          '#include <map_fragment>\n' +
            'float roof = smoothstep(eaves,eaves+.02,tileMask.x)*smoothstep(.2,.52,tileMask.y);' +
            'float lightness=dot(diffuseColor.rgb,vec3(.299,.587,.114));' +
            'diffuseColor.rgb*=mix(vec3(1.),lime, smoothstep(.18,.5,lightness)*.76*(1.-roof));' +
            'diffuseColor.rgb=mix(diffuseColor.rgb,(lightness+.014*coastal)*(tile*4.6+.15),roof*.88);' +
            'float wall = (1.-roof)*smoothstep(.025,.25,lightness);' +
            'if(coastal==1.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.88,.68)*(.49+.58*lightness),.88*wall);' +
            'if(coastal==2.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.20,.11)*(.22+lightness),.88*wall);' +
            'float frost = frozen * roof * smoothstep(.44,.8,tileMask.y) * smoothstep(.004,.064,lightness);' +
            'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.85,.96)*(.81+.3*lightness),frost*.91);',
        )
    }
    cache.set(id, mat)
  }
  mesh.material = cache.get(id)
}

function flowers({ box, lump }, x, y, z, w, colour) {
  box(timber, x, y, z, w, 0.24, 0.31)
  box(oak, x, y + 0.1, z, w + 0.07, 0.08, 0.36)
  for (const s of [-1, 1]) box(edge, x + s * w * 0.33, y - 0.04, z, 0.064, 0.33, 0.36)
  for (let i = 0; i < 6; i++) {
    const u = x + (w * (i - 2.5)) / 6
    lump(i % 2 ? 0x4c732c : 0x68843b, u, y + 0.21, z, 0.17, 0.14, 0.18)
    lump(i % 3 ? colour : 0xffe6be, u, y + 0.29 + 0.05 * Math.sin(i * 4), z + 0.11, 0.083, 0.086, 0.084)
  }
}

function dormer({ box, beam }, x, roof, paint) {
  // Gabled attic window, set back into the existing pitched roof.
  box(timber, x, 4.59, 1.49, 1.26, 1.23, 1.38)
  box(0xe4cc9b, x, 5.15, 1.5, 0.84, 0.83, 1.28, 0, 0, Math.PI / 4)
  box(0xffbf6a, x, 4.62, 2.19, 0.82, 0.87, 0.07)
  box(edge, x, 4.62, 2.25, 0.07, 1, 0.08)
  box(edge, x, 4.68, 2.25, 0.89, 0.06, 0.08)
  for (const s of [-1, 1]) {
    box(paint, x + s * 0.52, 4.59, 2.2, 0.19, 0.98, 0.12)
    box(roof, x + s * 0.39, 5.4, 1.35, 1.12, 0.14, 2.07, 0, 0, -s * 0.73)
    beam(edge, x, 5.78, 2.38, x + s * 0.85, 5.02, 2.38, 0.13)
  }
  box(oak, x, 4.09, 2.19, 1.48, 0.13, 0.42)
}

function porch({ box, beam }, x, y, z, width, roof) {
  box(roof, x, y, z, width, 0.15, 1.03, 0.28)
  box(timber, x, y - 0.16, z + 0.49, width + 0.08, 0.14, 0.12)
  for (const s of [-1, 1]) {
    const u = x + s * (width / 2 - 0.16)
    beam(timber, u, y - 0.69, z - 0.48, u, y - 0.15, z + 0.35, 0.115)
    box(oak, u, y - 0.1, z, 0.12, 0.12, 1.12, 0.28)
  }
}

function cottage(draw, v, roof, paint) {
  const { box, beam } = draw
  if (v === 0 || v === 4) dormer(draw, 0, roof, paint)
  if (v === 2) for (const s of [-1, 1]) dormer(draw, s * 1.52, roof, paint)
  if (v === 1 || v === 4) porch(draw, 0, 3.54, 2.52, 2.42, roof)
  if (v === 3 || v === 5) {
    // Covered entrance with two carved verge boards.
    for (const s of [-1, 1]) {
      box(roof, s * 0.63, 3.68, 2.42, 1.51, 0.15, 1.44, 0, 0, -s * 0.46)
      beam(timber, 0, 4.03, 3.14, s * 1.36, 3.36, 3.14, 0.13)
      beam(oak, s * 1.04, 2.67, 2.04, s * 1.04, 3.38, 3, 0.12)
    }
    box(brass, 0, 3.63, 3.12, 0.29, 0.29, 0.12, 0, 0, 0.785)
  }
  for (const s of [-1, 1]) {
    const x = s * 1.48
    if ([0, 2, 5].includes(v)) flowers(draw, x, 1.7, 2.205, 1.22, v === 2 ? 0xf49b33 : 0xd43b57)
    else {
      for (const side of [-1, 1]) {
        box(paint, x + side * 0.49, 2.51, 2.23, 0.26, 1.19, 0.12)
        for (const y of [2.12, 2.9]) box(edge, x + side * 0.49, y, 2.31, 0.27, 0.055, 0.05)
      }
    }
  }
  if (v === 1 || v === 5) {
    for (const x of v === 5 ? [-1.42, 1.42] : [-1.4]) {
      box(0x87644b, x, 5.98, -0.53, 0.52, 1.8, 0.53)
      for (const y of [6.65, 6.94]) box(edge, x, y, -0.53, 0.69, 0.14, 0.7)
    }
  }
}

function townHouse(draw, v, roof, paint) {
  const { box, beam, cyl } = draw
  // Rear elevations face the fields or the next lane. Keep everything
  // above the battlements on the few plots along the town perimeter.
  for (const s of [-1, 1]) {
    if (v % 2 === 0) flowers(draw, s * 1.07, 4.52, -3.04, 1.34, v === 0 ? 0xebbc50 : 0xb93655)
    if (v === 2 || v === 5) {
      for (const side of [-1, 1]) box(paint, s * 1.07 + side * 0.58, 8.35, -3.31, 0.27, 1.54, 0.14)
    }
    if (v === 1 || v === 3) {
      beam(paint, 0, 12.67, -3.48, s * 2.96, 10.16, -3.48, 0.18)
      box(paint, s * 1.07, 7.36, -3.38, 1.32, 0.22, 0.33)
      beam(timber, s * 1.07, 6.94, -3.01, s * 1.07, 7.3, -3.41, 0.115)
    }
  }
  if (v === 4) {
    box(timber, 0, 7.06, -3.38, 4.38, 0.2, 0.99)
    for (const y of [7.28, 8.12]) box(paint, 0, y, -3.83, 4.38, 0.1, 0.11)
    for (let i = -5; i <= 5; i++) box(timber, i * 0.42, 7.68, -3.83, 0.083, 1.02, 0.08)
    for (const s of [-1, 1]) {
      box(timber, s * 2.1, 8.12, -3.43, 0.1, 0.1, 0.87)
      beam(timber, s * 1.8, 6.42, -2.8, s * 1.8, 7.06, -3.8, 0.14)
    }
  }
  if (v === 0 || v === 3 || v === 5) {
    const y = v === 3 ? 7.13 : 4.03,
      w = v === 5 ? 2.54 : 4.66,
      z = v === 3 ? 3.62 : 3.34
    box(timber, 0, y, z, w, 0.2, 1.18)
    for (const h of [0.24, 1.09]) box(oak, 0, y + h, z + 0.53, w, 0.105, 0.12)
    for (const s of [-1, 1]) {
      box(timber, s * (w / 2 - 0.06), y + 1.09, z, 0.13, 0.13, 1.14)
      beam(timber, s * w * 0.42, y - 0.72, z - 0.83, s * w * 0.42, y - 0.1, z + 0.41, 0.16)
    }
    for (let i = -4; i <= 4; i++) {
      const x = w * 0.12 * i
      box(paint, x, y + 0.56, z + 0.53, 0.1, 1.19, 0.105)
      if (i < 4)
        beam(oak, x, y + (i % 2 ? 0.28 : 1), z + 0.53, x + w * 0.12, y + (i % 2 ? 1 : 0.28), z + 0.53, 0.075)
    }
    if (v === 0) for (const x of [-1.18, 1.18]) flowers(draw, x, y + 0.86, z + 0.69, 1.42, 0xe44955)
  }
  if (v === 1 || v === 4) {
    for (const s of [-1, 1]) {
      for (const x of [-1.07, 1.07]) box(paint, x + s * 0.57, 5.32, 2.99, 0.29, 1.54, 0.12)
      flowers(draw, s * 1.07, 4.4, 3.06, 1.35, 0xf4b654)
    }
  }
  if (v === 2 || v === 4) porch(draw, 1, 3.51, 3.02, 2.38, roof)
  if (v === 2 || v === 3 || v === 5) {
    // Tall finial with a copper weathervane, or a projecting attic hoist.
    if (v === 2) {
      cyl(timber, 0, 12.12, 3.25, 0.09, 2.64, 1, 8, Math.PI / 2)
      box(edge, 0, 11.44, 4.45, 0.045, 1.41, 0.045)
      box(brass, 0, 10.71, 4.45, 0.24, 0.22, 0.22, 0, 0, 0.78)
      beam(timber, 0, 11.26, 3.2, 0, 12.12, 4.06, 0.12)
    } else {
      cyl(edge, 0, 13, 0, 0.065, 1.56)
      cyl(brass, 0, 13.85, 0, 0.14, 0.5, 0)
      box(paint, 0.44, 13.34, 0, 0.86, 0.43, 0.06)
      box(brass, 0.84, 13.34, 0, 0.075, 0.45, 0.08)
    }
  }
  if (v === 1 || v === 4 || v === 0)
    for (const s of [-1, 1]) {
      beam(paint, 0, 12.67, 3.5, s * 2.96, 10.16, 3.5, 0.18)
      if (v === 4)
        for (let i = 0; i < 5; i++) box(roof, s * (0.42 + 0.54 * i), 12.24 - i * 0.45, 3.47, 0.56, 0.64, 0.26)
    }
}

// Anchors in metres on the fitted GLB meshes. Attach after computing the
// structural height so the pennants never change the camera clearance.
export function squareDetails(key) {
  return facadeDetails('square/' + key, ({box, beam, cyl, lump, moving}) => {
    if (key === 'palace') {
      for (const x of [-4.02, 4.06]) {
        cyl(edge, x, 16.66, 4.36, .053, 2.26)
        lump(brass, x, 17.82, 4.36, .115)
        moving(0, x, 'flag', () => {
          for (let j = 0; j < 8; j++) {
            const u = x + (j + .5) * .28
            box(0x932638, u, 17.03, 4.36, .28, 1.17 - j * .135, .055)
            box(brass, u, 17.03, 4.36, .28, .112, .062)
          }
        })
      }
    } else if (key === 'well') {
      box(timber, -.46, 2.84, .85, .62, .14, .12)
      for (let i = 0; i < 3; i++) {
        const x = -.66 + i * .2
        moving(2.8, i * .8, 'hanging', () => {
          beam(edge, x, 2.8, .85, x, 2.63, .85, .019)
          cyl(brass, x, 2.45 + i * .036, .85, .045, .36 - i * .072, 1, 6)
        })
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const x = -1.12 + i * .32, y = 2.75 - i * .085
        moving(3.28, i * .56, 'hanging', () => {
          beam(timber, x, 3.32, 1.05, x, y - .35, 1.05, .025)
          for (let n = 0; n < 5; n++) {
            const side = n % 2 ? 1 : -1
            lump(i === 1 ? 0xb34c25 : 0xead6ac, x + side * .06, y - n * .092, 1.05, .092, .111, .09)
          }
        })
      }
    }
  })
}

export function dressFront(group, model, key, o) {
  const { variant: v, city = 0 } = o.parcel
  const trade = o.type === 'tailor' ? 'tailor' : o.type === 'inn' ? 'lodging' : o.kind
  if (v === undefined && !trade) return
  const palette = districts[city]
  const coast = city === 8 ? 1 : city === 9 ? 2 : 0
  const tone = coast === 1 ? 0 :
    palette[
      trade === 'lodging'
        ? 1 + (Number(o.id.slice(1)) % 2)
        : (v ?? { fish: 1, port: 2, wood: 5, jewels: 4, post: 0 }[trade] ?? 3)
    ]
  const [roof, paint] = finishes[tone]
  const frozen = winter(o.parcel.x, o.parcel.z)
  model.traverse((part) => {
    if (part.isMesh) finish(part, key, tone, frozen, coast)
  })
  const id = v === undefined ? trade : key + '/' + v
  const painted = v !== undefined || ['tailor', 'inn', 'council'].includes(trade)
  const cacheKey = painted ? id + '/' + tone : id
  const trim = facadeDetails(cacheKey + '/' + coast, (draw) => {
    if (coast) {
      if (trade) workshop(draw, trade, paint)
      const harbour = coast === 1 ? cape : north
      harbour(draw, key, v)
    } else if (v !== undefined) (key === 'house-small' ? cottage : townHouse)(draw, v, roof, paint)
    else if (trade === 'lodging') {
      // The old lodging houses have no innkeeper. Reserve the tankard for playable taverns.
      for (const x of [-3.34, 3.34]) flowers(draw, x, 4.35, 3.52, 1.67, 0xd95148)
    } else workshop(draw, trade, paint)
  })
  hangName(trim,trade,city)
  trim.name = id
  trim.castShadow = false
  group.add(trim)
  group.fittings = trim
}
