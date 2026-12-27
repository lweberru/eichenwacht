import * as T from './vendor/three.module.min.js'
import { grain } from './surfaces.js'
import { random } from './world.js'

// One unit block per fracture pattern, instanced across all curtain walls and piers.
// A large missing corner changes the silhouette on both visible faces.
function ashlar(rand, broken) {
  const shape = new T.Shape()
  const cut = () => 0.028 + rand() * 0.041
  shape.moveTo(cut(), 0)
  shape.lineTo(1 - cut(), 0.002)
  shape.lineTo(1, cut() * 1.8)
  shape.lineTo(1, 1 - cut() * 1.85)
  shape.lineTo(1 - cut(), 1)
  if (broken) {
    shape.lineTo(0.38, 1)
    shape.lineTo(0.31, 0.91)
    shape.lineTo(0.18, 0.88)
    shape.lineTo(0.14, 0.68)
    shape.lineTo(0, 0.57)
  } else {
    shape.lineTo(cut(), 1)
    shape.lineTo(0, 1 - cut() * 2)
  }
  shape.lineTo(0, cut() * 1.8)
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 1,
    bevelSegments: 1,
    bevelThickness: 0.045,
    bevelSize: 0.034,
  })
  geo.center()
  geo.scale(1 / 1.068, 1 / 1.068, 1 / 1.09)
  return geo
}

// Sample in world metres. Wet patches extend over adjacent stones and across
// joints. North faces, the river and the foot of the wall retain more moisture.
function masonryMaterial() {
  const mat = new T.MeshLambertMaterial()
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.patina = { value: grain() }
    shader.vertexShader =
      'varying vec3 vMasonry; varying float vShade;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vMasonry=(instanceMatrix*vec4(transformed,1.)).xyz; vShade=clamp(-normalize(mat3(instanceMatrix)*normal).z,0.,1.);',
      )
    shader.fragmentShader =
      'uniform sampler2D patina; varying vec3 vMasonry; varying float vShade;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        [
          '#include <color_fragment>',
          'vec2 wall=vec2(vMasonry.x+vMasonry.z,vMasonry.y+.16*vMasonry.x);',
          'vec4 noiseA=texture2D(patina,wall*.157);',
          'vec4 noiseB=texture2D(patina,wall*.652);',
          'float grit=texture2D(patina,wall*2.7).r;',
          'float base=1.-smoothstep(.0,1.52,vMasonry.y);',
          'float wet=.17*base+.052*vShade+.04*(1.-smoothstep(4.,13.,abs(vMasonry.x-17.)));',
          'float density=.76*noiseA.a+.32*noiseB.a+.28*(grit-.58)+wet;',
          'float moss=smoothstep(.625,.73,density);',
          'vec3 lichen=mix(vec3(.045,.069,.023),vec3(.265,.33,.083),smoothstep(.3,.78,grit*noiseB.r*1.72));',
          'diffuseColor.rgb*=max(.25,.97+.83*(noiseB.r-.58)+.59*(grit-.58)-.23*base);',
          'diffuseColor.rgb=mix(diffuseColor.rgb,lichen,moss*.94);',
        ].join('\n'),
      )
  }
  return mat
}

export function masonry(piece) {
  const rand = random(11380)
  const shapes = [ashlar(rand, false), ashlar(rand, false), ashlar(rand, true)]
  const stone = () => [0x9c9081, 0x897f73, 0xafa193, 0x8c827b, 0xb6ac9c][Math.floor(rand() * 5)]
  function block(c, x, y, z, w, h, d, yaw, angle = 0, broken = false) {
    const shape = shapes[broken ? 2 : Math.floor(rand() * 2)]
    piece(c, x, y, z, w, h, d, yaw + (rand() < 0.5 ? Math.PI : 0), angle, shape)
  }
  function curtain({ x, z, u, v }) {
    const length = Math.hypot(u - x, v - z)
    const a = Math.atan2(z - v, u - x)
    const place = (c, s, y, w, h, t, chipped = false, angle = 0) =>
      block(c, x + s * Math.cos(a), y, z - s * Math.sin(a), w, h, t, a, angle, chipped)
    // Keep an unbroken dark rubble core. Missing face blocks are shallow recesses.
    piece(0x483e35, (x + u) / 2, 1.79, (z + v) / 2, length, 3.58, 0.51, a)
    const count = Math.ceil(length / 1.21)
    const step = length / count
    for (let row = 0; row < 8; row++) {
      let left = 0
      for (let n = row % 2 ? 0.5 : 1; left < length; n++) {
        const right = n >= count ? length : step * (n + (rand() - 0.5) * 0.24)
        const w = right - left - 0.014,
          s = (right + left) / 2
        const y = 0.226 + 0.45 * row
        if (rand() < 0.048 && w > 0.85 && row > 0) {
          for (let k = 0; k < 2; k++)
            place(
              0x79695c,
              s + w * (k - 0.5) * 0.48,
              y - 0.06,
              w * 0.46,
              0.26 + rand() * 0.09,
              0.59 + rand() * 0.08,
              true,
              (rand() - 0.5) * 0.12,
            )
        } else place(stone(), s, y, w, 0.438, 0.84 + rand() * 0.1, rand() < 0.16, (rand() - 0.5) * 0.017)
        left = right
      }
    }
    for (let i = 0; i < count; i++) {
      const s = (i + 0.5) * step
      place(0xbead95, s, 3.68, step - 0.012, 0.193, 1.04, rand() < 0.2)
      if (i % 2 === 1 || step < 0.6 || rand() < 0.14) continue
      const broken = rand() < 0.33
      const h = broken ? 0.23 + rand() * 0.21 : 0.66 + rand() * 0.08
      place(
        stone(),
        s,
        3.77 + h / 2,
        Math.min(0.83, step - 0.04),
        h,
        0.84,
        broken,
        (rand() - 0.5) * (broken ? 0.13 : 0.028),
      )
    }
  }
  return { curtain, block, shapes, material: masonryMaterial() }
}
