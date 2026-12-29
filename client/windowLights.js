import * as T from './vendor/three.module.min.js'

// Surveyed in the mesh's normalized bind space, before the GLB node scale.
// Four 400 × 400 orthographic elevations, viewed from +Z, +X, −Z and −X.
// Each opening is [centre X, centre Y from top, wall depth from centre,
// width, height, optional style]. All distances are in elevation pixels.
export const openings = {
  'bakery': [
    [[141, 133, 95, 26, 28], [294, 133, 94, 26, 28], [141, 219, 98, 26, 33], [179, 219, 98, 26, 33], [293, 219, 97, 30, 33], [291, 295, 90, 44, 10]],
    [[221, 132, 155, 28, 30], [245, 324, 155, 64, 26]],
    [[105, 133, 134, 25, 24], [114, 219, 132, 28, 32], [257, 219, 133, 26, 32], [116, 324, 126, 30, 26]],
    [[187, 336, 175, 38, 25, 'oven']],
  ],
  'tavern': [
    [[201, 139, 109, 25, 28], [100, 231, 110, 28, 27], [199, 229, 110, 24, 27], [301, 230, 109, 25, 28], [102, 337, 100, 28, 30], [300, 338, 100, 28, 30]],
    [[162, 232, 166, 26, 28], [245, 232, 175, 24, 28], [168, 337, 154, 32, 28], [260, 337, 154, 24, 27]],
    [[196, 138, 114, 26, 26], [99, 231, 116, 26, 28], [199, 230, 116, 25, 28], [299, 230, 116, 26, 27], [99, 331, 108, 28, 18], [297, 332, 108, 26, 19]],
    [[145, 232, 173, 22, 25], [239, 232, 167, 25, 26], [140, 337, 153, 24, 26], [233, 337, 153, 30, 28]],
  ],
  'smithy': [
    [[171, 262, 134, 29, 36], [263, 284, 63, 35, 27, 'forge']],
    [],
    [],
    [],
  ],
  'tailor': [
    [[135, 140, 101, 17, 21], [135, 223, 97, 19, 29], [232, 223, 97, 18, 28], [265, 223, 97, 18, 28]],
    [[202, 123, 123, 18, 16], [158, 223, 122, 20, 27], [243, 223, 123, 20, 27], [162, 318, 114, 23, 29], [245, 318, 114, 23, 29]],
    [[136, 222, 101, 21, 28], [263, 222, 101, 20, 28], [136, 315, 94, 24, 25]],
    [[199, 123, 124, 18, 16], [156, 222, 123, 20, 27], [244, 222, 123, 20, 27], [155, 318, 114, 21, 27], [241, 318, 114, 21, 27]],
  ],
  'herbalist': [
    [[202, 156, 138, 28, 35, 'diamond']],
    [],
    [[199, 157, 140, 24, 34, 'diamond']],
    [],
  ],
  'house-small': [
    [[109, 279, 125, 26, 32], [283, 279, 122, 29, 32]],
    [[200, 279, 163, 28, 32]],
    [[116, 279, 124, 30, 32]],
    [[200, 279, 162, 28, 32]],
  ],
  'house-tall': [
    [[199, 95, 104, 16, 27], [164, 172, 104, 18, 29], [233, 172, 102, 18, 29], [164, 253, 93, 17, 26], [233, 253, 92, 17, 26], [164, 335, 86, 18, 24]],
    [[152, 103, 88, 10, 16], [247, 102, 88, 11, 16], [157, 172, 89, 16, 27], [242, 173, 89, 16, 26], [160, 252, 83, 18, 29], [241, 252, 84, 18, 29], [160, 335, 80, 16, 25], [240, 335, 79, 15, 25]],
    [[199, 95, 104, 16, 27], [166, 173, 102, 17, 29], [234, 173, 102, 17, 29], [166, 253, 92, 17, 26], [234, 253, 92, 17, 26], [166, 335, 83, 17, 24], [233, 335, 84, 17, 24]],
    [[151, 102, 87, 10, 16], [247, 102, 87, 11, 16], [156, 173, 89, 17, 27], [242, 173, 89, 16, 27], [158, 252, 84, 17, 27], [239, 252, 83, 17, 27], [159, 335, 81, 17, 25], [239, 335, 80, 17, 25]],
  ],
  'post': [
    [[119, 136, 96, 23, 22], [290, 136, 95, 22, 22], [104, 220, 95, 26, 26], [136, 220, 95, 25, 26], [269, 220, 96, 24, 26], [298, 220, 95, 24, 26], [89, 329, 97, 26, 26], [162, 329, 99, 26, 26], [314, 329, 99, 26, 26]],
    [[200, 118, 172, 20, 18], [196, 220, 170, 21, 28], [233, 220, 174, 22, 27], [158, 330, 164, 21, 27], [231, 330, 165, 25, 26]],
    [[103, 220, 126, 24, 26], [133, 220, 127, 23, 26], [267, 220, 127, 24, 26], [297, 220, 126, 24, 26], [92, 325, 124, 23, 24], [231, 325, 122, 23, 24], [306, 325, 123, 24, 24]],
    [[200, 118, 169, 18, 18], [165, 220, 172, 20, 25], [206, 220, 168, 22, 25], [170, 329, 163, 24, 27], [251, 329, 163, 24, 27]],
  ],
  'woodshop': [
    [[137, 269, 87, 26, 20]],
    [[198, 165, 82, 27, 24], [197, 271, 83, 27, 25]],
    [[272, 275, 92, 28, 33]],
    [[204, 165, 119, 27, 23], [203, 270, 119, 27, 24]],
  ],
  'palace': [
    [[156, 251, 113, 20, 30, 'arch'], [245, 251, 117, 18, 30, 'arch'], [97, 134, 139, 7, 9], [302, 134, 128, 6, 9]],
    [[155, 250, 102, 20, 30, 'arch'], [245, 250, 103, 20, 31, 'arch'], [159, 330, 105, 21, 27, 'arch'], [243, 329, 105, 20, 26, 'arch'], [93, 134, 140, 7, 9], [313, 134, 140, 7, 9]],
    [[155, 250, 130, 21, 31, 'arch'], [245, 250, 130, 20, 31, 'arch'], [158, 330, 130, 21, 27, 'arch'], [242, 329, 130, 20, 26, 'arch'], [98, 134, 146, 7, 9], [301, 134, 147, 7, 9]],
    [[155, 250, 102, 20, 30, 'arch'], [245, 250, 102, 20, 31, 'arch'], [157, 330, 104, 21, 27, 'arch'], [241, 329, 103, 20, 26, 'arch'], [94, 134, 139, 7, 9], [307, 134, 134, 7, 9]],
  ],
  'barn': [
    [[111, 246, 142, 13, 22], [278, 246, 143, 12, 23]],
    [],
    [],
    [],
  ],
  'windmill': [
    [[157, 197, 34, 9, 23, 'diamond'], [244, 276, 39, 9, 24, 'diamond'], [151, 342, 37, 9, 22, 'diamond']],
    [[206, 110, 55, 10, 20, 'diamond']],
    [[200, 109, 63, 11, 20, 'diamond'], [157, 197, 53, 9, 23, 'diamond'], [200, 277, 71, 11, 24, 'diamond']],
    [[193, 110, 55, 10, 20, 'diamond']],
  ],
  'drow-house': [
    [[189, 209, 101, 18, 53, 'lancet'], [211, 209, 101, 18, 53, 'lancet']],
    [[205, 211, 127, 38, 51, 'lancet'], [166, 332, 123, 22, 44, 'lancet'], [264, 330, 123, 37, 48, 'lancet']],
    [[200, 208, 142, 42, 59, 'lancet'], [157, 332, 140, 23, 44, 'lancet'], [243, 332, 139, 23, 44, 'lancet']],
    [[195, 211, 128, 38, 51, 'lancet'], [136, 330, 123, 37, 48, 'lancet'], [233, 332, 124, 22, 44, 'lancet']],
  ],
  'rune-ruin': [
    [[222, 150, 54, 22, 32, 'rune'], [183, 184, 54, 22, 34, 'rune'], [256, 183, 55, 25, 32, 'rune']],
    [],
    [[179, 152, 53, 20, 34, 'rune'], [148, 185, 53, 24, 30, 'rune'], [216, 185, 53, 25, 34, 'rune']],
    [],
  ],
  'watchtower': [
    [[172, 159, 64, 6, 11], [228, 159, 64, 6, 11], [200, 229, 48, 5, 10]],
    [[173, 159, 65, 6, 12], [229, 159, 65, 6, 12], [200, 230, 51, 5, 10]],
    [[172, 159, 65, 6, 12], [228, 159, 66, 6, 12], [200, 230, 49, 5, 10]],
    [[172, 159, 63, 6, 12], [228, 159, 65, 6, 12], [200, 230, 51, 5, 10]],
  ],
}

const side = 400
const size = side * 2
const clamp = (x) => Math.min(1, Math.max(0, x))

// Four elevations in one texture, generated once per shared GLB template.
// Red is the glass, green the spill on the wall, blue the hearth and
// alpha the surface depth. The depth test keeps light off awnings and roofs.
function paint(bytes, face, [cx, cy, depth, width, height, style]) {
  const fire = style === 'oven' || style === 'forge'
  const rune = style === 'rune'
  const arch = fire || style === 'arch' || style === 'lancet'
  const reach = fire ? width : Math.min(width, height) * 0.64
  const padX = Math.ceil(width / 2 + reach)
  const padY = Math.ceil(height / 2 + reach)
  const brightness = rune ? 1 : 0.57 + 0.39 * Math.sin(cx * 0.77 + cy * 0.17)
  for (let y = -padY; y <= padY; y++) {
    for (let x = -padX; x <= padX; x++) {
      const px = cx + x, py = cy + y
      if (px < 0 || px >= side || py < 0 || py >= side) continue
      const u = (x + 0.5) / width, v = (y + 0.5) / height
      const rim = arch ? 0.42 * Math.min(1, (2 * u) ** 2) : 0
      const dx = (Math.abs(u) - 0.5) * width
      const dy = (Math.max(v, -v + rim) + (rune ? Math.abs(u) : 0) - 0.5) * height
      const edge = clamp(0.55 - Math.max(dx, dy))
      const distance = Math.hypot(Math.max(0, dx), Math.max(0, dy))
      const bounce = clamp(1 - distance / reach) ** 2
      if (!bounce) continue
      const i = 4 * (px + (face % 2) * side + (py + Math.floor(face / 2) * side) * size)
      let glass = 0, hearth = 0
      if (rune) {
        glass = clamp(0.9 - Math.abs(u) - Math.abs(v)) * edge
      } else if (fire) {
        const flame = Math.sin(0.77 * x + 1.4 * Math.sin(0.4 * y)) * Math.cos(x * 0.46 + y * 0.21)
        const blaze = clamp(0.42 + v * 1.7 + flame * 0.37 - u * u * 2)
        hearth = edge * (0.03 + 0.97 * blaze ** 1.6) * (style === 'forge' ? 1 : 0.64)
      } else {
        const bars = style === 'diamond' || style === 'lancet'
          ? Math.sin((u + v) * 12) * Math.sin((u - v) * 12)
          : Math.min(width < 14 ? 1 : Math.abs(x + 0.5) / 2.45, height < 22 ? 1 : Math.abs(y + height * 0.13) / 2.1)
        const panes = 0.07 + 0.93 * clamp((Math.abs(bars) - 0.2) * 1.3)
        const gradient = 0.78 + 0.36 * v - 0.53 * u * u + 0.08 * Math.sin(x + y * 0.7)
        glass = edge * panes * brightness * gradient
      }
      const spill = bounce * (fire ? 1 : brightness * 0.65)
      if (Math.max(glass, spill, hearth) * 255 <= Math.max(bytes[i], bytes[i+1], bytes[i+2])) continue
      bytes[i] = Math.round(glass * 255)
      bytes[i+1] = Math.round(spill * 255)
      bytes[i+2] = Math.round(hearth * 255)
      bytes[i+3] = depth
    }
  }
}

function atlas(walls) {
  const bytes = new Uint8Array(size * size * 4)
  walls.forEach((windows, face) => windows.forEach((w) => paint(bytes, face, w)))
  const texture = new T.DataTexture(bytes, size, size)
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export const twilight = { value: 0 }
export const seconds = { value: 0 }
const runeTime = { value: 0 }
export function updateWindowLights(night, t) {
  const x = clamp((night - 0.08) / 0.55)
  twilight.value = x * x * (3 - 2 * x)
  seconds.value = t
  runeTime.value = t * 0.23
}

const fragment = `
uniform sampler2D ewWindows;
uniform float ewTwilight, ewTime;
uniform vec3 ewGlass, ewSpill;
varying vec3 ewLocal;
varying float ewPhase;
vec3 windowMask(vec2 point, vec2 tile, float depth) {
  vec2 uv = (tile + clamp(point * 0.5 + 0.5, 0.001, 0.999)) * 0.5;
  vec4 light = texture2D(ewWindows, uv);
  float separation = abs(light.a * 255.0 - depth * 200.0);
  return light.rgb * (1.0 - smoothstep(7.0, 17.0, separation));
}
vec3 windowLight(vec3 albedo) {
  if (ewTwilight <= 0.0) return vec3(0.0);
  vec3 p = ewLocal;
  vec3 front = windowMask(vec2(p.z >= 0.0 ? p.x : -p.x, -p.y),
    vec2(0.0, p.z >= 0.0 ? 0.0 : 1.0), abs(p.z));
  vec3 side = windowMask(vec2(p.x >= 0.0 ? -p.z : p.z, -p.y),
    vec2(1.0, p.x >= 0.0 ? 0.0 : 1.0), abs(p.x));
  vec3 light = max(front, side);
  float pulse = 0.58 * sin(ewTime * 4.7 + ewPhase) + 0.42 * sin(ewTime * 8.3 + ewPhase * 3.0);
  vec3 glass = light.r * ewGlass;
  vec3 spill = light.g * (albedo + 0.022) * ewSpill;
  vec3 fire = light.b * vec3(4.2, 0.08 + 0.43 * light.b, 0.012);
  return ewTwilight * ((glass + spill) * (1.0 + 0.044 * pulse) + fire * (1.0 + 0.16 * pulse));
}
`

// Emission is part of the building material. Hidden or occluded buildings
// cannot leave a glow behind. Instances share one shader, map and clock.
export function lightWindows(material, key) {
  const walls = openings[key]
  if (!walls) return
  const map = atlas(walls)
  const violet = key === 'drow-house'
  material.onBeforeCompile = (shader) => {
    shader.uniforms.ewWindows = { value: map }
    shader.uniforms.ewGlass = { value: violet ? new T.Vector3(1.05, 0.4, 2.45) : new T.Vector3(2.3, 0.74, 0.155) }
    shader.uniforms.ewSpill = { value: violet ? new T.Vector3(0.94, 0.3, 2.2) : new T.Vector3(2.2, 0.65, 0.11) }
    shader.uniforms.ewTwilight = twilight
    shader.uniforms.ewTime = key === 'rune-ruin' ? runeTime : seconds
    shader.vertexShader = `#ifdef EW_FACADE
attribute vec3 facade;
#else
#define facade position
#endif
varying vec3 ewLocal; varying float ewPhase;
` + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\newLocal = facade; ewPhase = dot(modelMatrix[3].xz, vec2(1.73, 2.89));',
    )
    shader.fragmentShader = fragment + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance += windowLight(diffuseColor.rgb);',
    )
  }
}
