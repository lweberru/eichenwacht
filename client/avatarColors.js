import * as T from './vendor/three.module.min.js'
import { skins, hairs, outfits } from './appearance.js'
import { colors } from './world.js'

// The GLBs share a bind pose and front-portrait projection. Body masks follow
// the skinned vertices. A denser UV mask keeps eyes, lips and tusks intact.
// RGBA = skin, hair, cloth, accent. Masks are shared, dyes belong to one actor.
const smooth = (lo, hi, x) => {
  const u = Math.max(0, Math.min(1, (x - lo) / (hi - lo)))
  return u * u * (3 - 2 * u)
}
const band = (x, a, b, d) => smooth(a - d, a + d, x) * (1 - smooth(b - d, b + d, x))
const oval = (dx, dy, w, h) => 1 - smooth(0.52, 1.65, (dx / w) ** 2 + (dy / h) ** 2)

export function avatarProfile(key) {
  const female = key.endsWith('-f')
  const mage = key.includes('mage')
  const knight = key.includes('knight')
  const hood = key === 'ranger'
  const race = key.startsWith('elf-') ? 1 : key.startsWith('dwarf-') ? 2 : key.startsWith('orc-') ? 3 : 0
  return { race, female, mage, knight, hood }
}

// Coordinates measured on the square Mat_Face texture, in units of 1/200.
export function portraitMask({ race, female, hood }, u, v) {
  const x = Math.abs(u - 100)
  const orc = race === 3, dwarf = race === 2, elf = race === 1
  const brow = hood ? 101 : female ? [87, 86, 93, 90][race] : [94, 94, 96, 95][race]
  const eye = oval(x - (dwarf ? 23 : 21), v - brow, 11, 3.9)
  const mouthY = hood ? 147 : female ? [127, 125, 137, 131][race] : [140, 138, 148, 141][race]
  const lips = oval(x, v - mouthY, orc ? 29 : 21, orc ? 9 : 6)
  const teeth = orc ? oval(x - 23, v - mouthY + 8, 6, 12) : 0
  const cover = 1 - Math.max(eye, (orc ? 1 : 0.45) * lips, teeth)
  const width = [42, 43, 52, 49][race] - (female ? 3 : 0)
  const edge = width - smooth(130, 165, v) * (orc ? 1 : 8)
  const line = hood
    ? 56 + 0.02 * x * x
    : orc ? 48 - 0.006 * x * x : (female ? 42 : 46) + 0.034 * Math.max(0, x - 19) ** 2
  const front = smooth(line - 4, line + 4, v) * (1 - smooth(edge - 5, edge + 4, x))
  const ear = hood ? 0 : oval(x - width - 3, v - brow + 1, elf ? 16 : 11, 19)
  let skin = Math.max(front, ear)
  let hair = hood ? 0 : (1 - skin) * (orc ? 1 - smooth(46, 65, v) : 1)
  if (orc && v > 50) skin = Math.max(skin, smooth(50, 64, v))
  if (!female && !orc && !elf) {
    // Moustache, jaw and beard have a different outline from the scalp.
    const cheek = smooth(mouthY - 3, mouthY + 15, v + Math.max(0, x - 17) * 1.24)
    const moustache = oval(x, v - mouthY + 6 - 0.011 * x * x, 25, dwarf ? 14 : 8)
    const amount = Math.max(cheek, moustache) * skin * (dwarf ? 1 : 0.56)
    hair += amount
    skin -= amount
  }
  const fade = 1 - smooth(174, 202, v)
  const neck = female && !orc ? smooth(24, 40, x) : 1
  const strands = Math.max(neck, 1 - smooth(142, 167, v))
  return [skin * cover * (female ? 1 : fade), hair * (1 - lips) * strands * fade, hood ? (1 - front) * fade : 0, 0]
}

const masks = new Map()
function faceTexture(profile) {
  const key = [profile.race, profile.female, profile.hood].join('/')
  if (!masks.has(key)) {
    const data = new Uint8ClampedArray(200 * 200 * 4)
    for (let y = 0; y < 200; y++) for (let x = 0; x < 200; x++) {
      const weights = portraitMask(profile, x + 0.5, y + 0.5)
      const offset = (y * 200 + x) * 4
      for (let c = 0; c < 4; c++) data[offset + c] = weights[c] * 255
    }
    const map = new T.DataTexture(new Uint8Array(data.buffer), 200, 200)
    map.magFilter = T.LinearFilter
    map.minFilter = T.LinearMipmapLinearFilter
    map.generateMipmaps = true
    map.needsUpdate = true
    masks.set(key, map)
  }
  return masks.get(key)
}

// Distances in fractions of the unscaled body height; +z faces the camera.
export function bodyMask({ race, female, hood, mage, knight }, x, h, z) {
  x = Math.abs(x)
  const dwarf = race === 2, orc = race === 3, elf = race === 1
  const neck = [0.85, 0.85, 0.798, 0.826][race]
  const belt = [0.55, 0.54, 0.446, 0.503][race]
  const wrist = [0.521, 0.504, 0.409, 0.469][race]
  const span = [0.139, 0.129, 0.168, 0.156][race]
  const arm = smooth(span - 0.025, span + 0.01, x)
  const head = smooth(neck - 0.017, neck + 0.015, h)
  const hand = (knight && !(race === 0 && female)) ? 0 : 1 - smooth(wrist - 0.019, wrist + 0.009, h)
  const elbow = !mage && (orc || dwarf) ? band(h, wrist + 0.116, wrist + 0.176, 0.019) : 0
  const ears = smooth(0.038, 0.052, x) * band(h, dwarf ? 0.86 : 0.893, 0.942, 0.01) * smooth(-0.02, 0, z)
  let skin = arm * Math.max(hand, elbow)
  let hair = 0
  if (h > neck - 0.19 && x < span) {
    const center = 1 - smooth(0.03, 0.044, x)
    const face = smooth(-0.01, 0.018, z) * center
    const base = (female && race === 0 && !knight && !mage) ? 0.771 : neck - 0.053
    const throat = smooth(base - 0.024, base + 0.004, h) * center * smooth(-0.025, 0.015, z)
    if (hood) {
      skin = head * face * (1 - smooth(0.86, 0.94, h))
    } else if (orc) {
      const pony = (1 - smooth(-0.065, -0.035, z)) * (1 - smooth(0.024, 0.048, x))
      hair = Math.max(smooth(0.945, 0.978, h), pony * smooth(neck - 0.1, neck + 0.015, h))
      skin = (1 - hair) * Math.max(head, throat)
    } else {
      const scalp = smooth(0.939, 0.965, h)
      const length = elf || female || dwarf ? neck - 0.106 : neck - 0.024
      const braid = smooth(length, length + 0.071, h) * (1 - smooth(0.061, 0.083, x))
      const beard = dwarf && !female ? smooth(0.083, 0.11, z) * smooth(0.61, 0.69, h) *
        (1 - smooth(0.064, 0.077, x)) : 0
      hair = Math.max(beard, braid * Math.max(scalp, 1 - face)) * (1 - ears)
      skin = (1 - hair) * Math.max(head, throat)
    }
  }
  const vest = band(h, belt + 0.043, neck - 0.033, 0.024)
  const skirt = band(h, belt - (mage ? 0.205 : 0.111), belt - 0.048, 0.019)
  const sleeve = band(h, wrist + 0.101, neck - 0.074, 0.028)
  const hem = band(h, belt - (mage ? 0.19 : 0.103), belt - (mage ? 0.171 : 0.085), 0.012)
  const trim = band(x, 0.013, 0.027, 0.009) * smooth(0.023, 0.067, z)
  // Plate, gauntlets, belt, boots and pouches retain their own materials.
  const lining = band(h, belt - 0.139, belt - 0.069, 0.016)
  const textile = knight ? lining * (1 - arm) : Math.max(vest, skirt) * (1 - arm) + sleeve * arm
  const cowl = hood ? smooth(0.775, 0.843, h) : 0
  const coverage = Math.max(0, 1 - skin - hair)
  const accent = knight ? band(h, belt - 0.146, belt - 0.132, 0.008) * (1 - arm)
    : Math.max(hem * (1 - arm), trim * vest, band(h, wrist + 0.115, wrist + 0.127, 0.009) * arm)
  return [skin, hair, coverage * Math.max(cowl, textile), coverage * accent]
}

function bindMask(geometry, profile) {
  if (geometry.getAttribute('dyeMask')) return
  const positions = geometry.getAttribute('position')
  const array = new Uint8ClampedArray(positions.count * 4)
  for (let i = 0; i < positions.count; i++) {
    // gltf-transform quantizes the shared bind space to -1..1 on its longest axis.
    const weights = bodyMask(profile, positions.getX(i) / 2, (positions.getY(i) + 1) / 2, positions.getZ(i) / 2)
    for (let c = 0; c < 4; c++) array[4 * i + c] = weights[c] * 255
  }
  geometry.setAttribute('dyeMask', new T.BufferAttribute(new Uint8Array(array.buffer), 4, true))
}

// Grade the existing textures, keeping the value variation of folds,
// freckles, beard strands and highlights instead of painting a flat colour.
const paletteShader = `
uniform vec4 skinDye, hairDye, clothDye, accentDye;
uniform vec2 naturalLight;
varying vec4 vDye;
vec3 dyeFabric(vec3 source, float luma, vec4 dye, float mask, float base) {
  vec3 middle = dye.rgb * 0.83;
  vec3 tone = middle * min(1.0, luma / base) +
    (1.0 - middle) * max(0.0, (luma - base) / (1.0 - base));
  return mix(source, tone, mask * dye.w * (1.0 - smoothstep(0.79, 1.0, luma)));
}
vec3 applyDyes(vec3 albedo, vec4 masks) {
  vec3 rgb = sqrt(max(vec3(0.0), albedo));
  float luma = dot(rgb, vec3(0.26, 0.64, 0.10));
  rgb = dyeFabric(rgb, luma, skinDye, masks.r, naturalLight.x);
  rgb = dyeFabric(rgb, luma, hairDye, masks.g, naturalLight.y);
  rgb = dyeFabric(rgb, luma, clothDye, masks.b, 0.36);
  rgb = dyeFabric(rgb, luma, accentDye, masks.a, 0.46);
  return rgb * rgb;
}
`

// The face's second UV set points into the body atlas. Blend the mask by
// the same amount as the artwork so the temples have no sharp colour seam.
function shade(mesh, profile, uniforms, face, atlas) {
  const mat = mesh.material
  const portrait = !!(face && mesh.geometry.attributes.uv2 && mesh.geometry.attributes.uv1 && atlas)
  bindMask(mesh.geometry, profile)
  if (portrait) mat.defines = { ...mat.defines, USE_UV1: 1, USE_UV2: 1 }
  mat.customProgramCacheKey = () => (portrait ? 'dyes-portrait' : face ? 'dyes-face' : 'dyes-body') + (profile.race === 1)
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    if (!face) {
      const base = uniforms.naturalLight.value.clone()
      base.y = [0.16, 0.51, 0.28, 0.11][profile.race]
      shader.uniforms.naturalLight = { value: base }
    }
    let declarations = paletteShader
    let vertex = 'attribute vec4 dyeMask; varying vec4 vDye;\n'
    let assign = 'vDye = dyeMask;'
    const source = portrait ? 'bodyAtlas, portrait.xy' : 'map, vMapUv'
    let sample = `vec4 surface = texture2D(${source}); vec4 zones = vDye;`
    // A coarse triangle at the end of a braid may include bare skin.
    if ((!face || portrait) && profile.race !== 1) sample += `
      float bare = zones.g * smoothstep(0.08, 0.26, surface.g);
      zones.g -= bare;
      zones.r += bare;
    `
    if (face) {
      shader.uniforms.portraitMask = { value: faceTexture(profile) }
      declarations += 'uniform sampler2D portraitMask;\n'
      if (portrait) {
        shader.uniforms.bodyAtlas = { value: atlas }
        declarations += 'uniform sampler2D bodyAtlas; varying vec3 portrait;\n'
        vertex += 'varying vec3 portrait;\n'
        assign += 'portrait = vec3(uv1, uv2.x);'
        sample += 'surface = mix(surface, texture2D(map, vMapUv), portrait.z);'
        sample += 'zones = mix(zones, texture2D(portraitMask, vMapUv), portrait.z);'
      } else sample += 'zones = texture2D(portraitMask, vMapUv);'
    }
    shader.vertexShader = vertex + shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n' + assign)
    shader.fragmentShader = declarations + shader.fragmentShader.replace('#include <map_fragment>',
      sample + 'diffuseColor *= vec4(applyDyes(surface.rgb, zones), surface.a);')
  }
}

function dye(target, hex, strength) {
  if (hex === undefined) return target.set(0, 0, 0, 0)
  return target.set((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, strength)
}

export function avatarDyes(body, face, key) {
  const profile = avatarProfile(key)
  const { race, female } = profile
  const uniform = () => ({ value: new T.Vector4() })
  const uniforms = {
    skinDye: uniform(), hairDye: uniform(), clothDye: uniform(), accentDye: uniform(),
    naturalLight: { value: new T.Vector2(
      [0.62, 0.68, 0.57, 0.55][race], [female ? 0.28 : 0.36, 0.65, 0.34, 0.15][race],
    ) },
  }
  if (body?.material.map) shade(body, profile, uniforms, false)
  if (face?.material.map) shade(face, profile, uniforms, true, body?.material.map)
  return (skin, hair, cloth, accent) => {
    // Preserve the orc's olive undertone even on warm and pale skin settings.
    dye(uniforms.skinDye.value, skins[skin], skin === 0 ? 0.28 : race === 3 ? 0.48 : 0.69)
    dye(uniforms.hairDye.value, hairs[hair], 0.9)
    dye(uniforms.clothDye.value, outfits[cloth]?.cloth, 0.76)
    dye(uniforms.accentDye.value, colors[accent] && parseInt(colors[accent].slice(1), 16), 0.61)
  }
}
