import { avatarFit, platePattern } from './avatarFit.js'
import { finishes } from './plates.js'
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

// waist, neck, wrist and arm positions in the four shared bind poses
const tailoring = [
  [0.55, 0.85, 0.521, 0.139],
  [0.54, 0.85, 0.504, 0.129],
  [0.446, 0.798, 0.409, 0.168],
  [0.503, 0.826, 0.469, 0.156],
]

// Distances in fractions of the unscaled body height; +z faces the camera.
export function bodyMask({ race, female, hood, mage, knight }, x, h, z) {
  x = Math.abs(x)
  const dwarf = race === 2, orc = race === 3, elf = race === 1
  const [belt, neck, wrist, span] = tailoring[race]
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
  // Keep the main cloth dye off plate, gauntlets, belts, boots and pouches.
  const lining = band(h, belt - 0.139, belt - 0.069, 0.016)
  const textile = knight ? lining * (1 - arm) : Math.max(vest, skirt) * (1 - arm) + sleeve * arm
  const cowl = hood ? smooth(0.775, 0.843, h) : 0
  const coverage = Math.max(0, 1 - skin - hair)
  const accent = knight ? band(h, belt - 0.18, belt - 0.055, 0.018) * (1 - arm)
    : Math.max(vest, skirt, band(h, wrist + 0.027, neck - 0.08, 0.015) * arm)
  return [skin, hair, coverage * Math.max(cowl, textile), coverage * accent]
}

function bindMask(geometry, profile) {
  if (geometry.getAttribute('dyeMask')) return
  const positions = geometry.getAttribute('position')
  const array = new Uint8ClampedArray(positions.count * 4)
  for (let i = 0; i < positions.count; i++) {
    // The exported geometry quantizes the shared bind space to -1..1 on its longest axis.
    const weights = bodyMask(profile, positions.getX(i) / 2, (positions.getY(i) + 1) / 2, positions.getZ(i) / 2)
    for (let c = 0; c < 4; c++) array[4 * i + c] = weights[c] * 255
  }
  geometry.setAttribute('dyeMask', new T.BufferAttribute(new Uint8Array(array.buffer), 4, true))
}

// Patterns are evaluated on the interpolated bind pose. Fine edges survive
// coarse triangles, follow skinned fabric, and soften at gameplay distances.
const braidShader = `
uniform vec4 accentDye;
varying vec3 vTailor;
float insideBraid(float edge, float aa) {
  return 1.0 - smoothstep(-aa, aa, edge);
}
vec3 braid(vec3 base, vec3 albedo, float edge, float piping, float weight) {
  float aa = max(fwidth(edge) * 0.55, 0.0007);
  float mask = insideBraid(edge, aa);
  float thread = mask - insideBraid(edge + piping, aa);
  float value = sqrt(max(dot(albedo, vec3(0.26, 0.64, 0.10)), 0.0));
  // Lift dark fabric without flattening folds or losing specular highlights.
  float light = 1.65 * value / (0.32 + value);
  float inset = insideBraid(edge + piping * 1.65, aa) - insideBraid(edge + piping * 2.45, aa);
  vec3 pigment = accentDye.rgb * light * (1.0 - 0.44 * inset);
  vec3 silk = vec3(0.94, 0.69, 0.38) * light;
  float strength = weight * accentDye.w;
  vec3 dyed = mix(base, pigment * pigment, mask * strength);
  return mix(dyed, silk * silk, thread * strength * 0.75);
}
`

// A shaped facing on tunics, matching cuffs and a chevron inlay on armour.
// Coordinates are relative to the waist; x is the distance from the centre.
const trimShader = `
uniform vec4 cut; // waist height, shoulder height, half-width, depth of skirt trim
vec3 trimGarment(vec3 base, vec3 albedo, vec4 zones) {
  float x = abs(vTailor.x);
  float y = vTailor.y - cut.x;
  float side = x / cut.z;
  float rise = y / (cut.y - cut.x);
  float hem = abs(y + cut.w - 0.014 * side) - 0.020;
  #ifdef EW_PLATE
    float front = smoothstep(0.022, 0.052, vTailor.z);
    float bare = clamp(zones.r + zones.g, 0.0, 1.0);
    float wing = abs(rise - 0.46 - 0.26 * side) * (cut.y - cut.x) - 0.018 + 0.018 * side;
    float band = max(wing, (side - 0.67) * cut.z);
    float diamond = abs(rise - 0.46) * 0.58 + side * 0.37;
    float scale = cut.z * 2.7;
    float inlay = min(max(band, (0.11 - diamond) * scale), (diamond - 0.094) * scale);
    base = braid(base, albedo, inlay, 0.0036, (1.0 - bare) * front);
    return braid(base, albedo, hem, 0.004, zones.a);
  #else
    float opening = 0.025 + 0.066 * smoothstep(0.36, 0.93, rise);
    float lapel = abs(x - opening) - 0.018;
    float cuff = abs(y - 0.048) - 0.019;
    float torso = max(lapel, max(0.046 - y, (rise - 0.74 - 0.18 * side) * 0.3));
    float sleeve = max(cuff, cut.z - x);
    float panel = max(hem, x - cut.z);
    float edge = min(min(panel, sleeve), max(torso, 0.034 - vTailor.z));
    return braid(base, albedo, edge, 0.0038, zones.a);
  #endif
}
`

// The cloak keeps its item-tier colour. The inner stripe follows the pleated
// outline in the cloak GLB's own normalized coordinates (-1..1).
export function cloakBraid(material, accentDye, saddle) {
  material.customProgramCacheKey = () => saddle ? 'cloak-saddle' : 'cloak-braid'
  material.onBeforeCompile = shader => {
    shader.uniforms.accentDye = accentDye
    shader.vertexShader = 'varying vec3 vTailor;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTailor = position;')
    if (saddle) {
      // Bend the lower pleats over the saddle. The shoulder mantle and the
      // embroidery coordinates stay fixed as the rider mounts or dismounts.
      shader.uniforms.saddle = saddle
      shader.vertexShader = 'uniform float saddle;\n' + shader.vertexShader.replace(
        '#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float drop = max(0., .34 - position.y);
        float bend = min(1., drop / .42);
        float tilt = bend * saddle;
        objectNormal.yz = mix(objectNormal.yz,
          mat2(.4, .92, -.92, .4) * objectNormal.yz, tilt);`,
      ).replace('vTailor = position;', `vTailor = position;
        float arc = (drop - .21 * bend) * tilt;
        transformed.y += .61 * arc - .48 * position.z * tilt;
        transformed.z -= 1.14 * arc + .64 * position.z * tilt;`)
    }
    shader.fragmentShader = braidShader + shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      float y = vTailor.y;
      float side = abs(vTailor.x - 0.018) + 0.055 * y;
      float border = min(0.53 - side, y + 0.93);
      float edge = abs(border - 0.056) - 0.051;
      // A compass rose set in a lozenge, below the shoulder mantle.
      vec2 p = abs(vec2(vTailor.x - 0.018, (y - 0.005) * 0.77));
      float frame = abs(p.x + p.y - 0.301) - 0.044;
      float star = max(p.x, p.y) + 2.6 * min(p.x, p.y) - 0.204;
      float band = min(edge, min(frame, star));
      float weight = 1.0 - smoothstep(0.56, 0.73, y);
      diffuseColor.rgb = braid(diffuseColor.rgb, sampledDiffuseColor.rgb * 0.45, band, 0.012, weight);
    `)
  }
}

// Grade the existing textures, keeping the value variation of folds,
// freckles, beard strands and highlights instead of painting a flat colour.
const paletteShader = `
uniform vec4 skinDye, hairDye, clothDye;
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
  #ifdef EW_TAILOR
    return trimGarment(rgb * rgb, albedo, masks);
  #else
    return rgb * rgb;
  #endif
}
`

// The face's second UV set points into the body atlas. Blend the mask by
// the same amount as the artwork so the temples have no sharp colour seam.
function shade(mesh, profile, uniforms, face, atlas, fit) {
  const mat = mesh.material
  const portrait = !!(face && mesh.geometry.attributes.uv2 && mesh.geometry.attributes.uv1 && atlas)
  bindMask(mesh.geometry, profile)
  if (portrait) mat.defines = { ...mat.defines, USE_UV1: 1, USE_UV2: 1 }
  const shaderKind = portrait ? 'dyes-portrait' : face ? 'dyes-face' : profile.knight ? 'dyes-plate' : 'dyes-body'
  const fitted = !face && !!uniforms.plateDyes
  if (fitted) platePattern(mesh, fit, tailoring[profile.race][0])
  mat.customProgramCacheKey = () => shaderKind + (profile.race === 1) + (fitted ? '-fitted' : '')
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
    if (!face) {
      const flags = '#define EW_TAILOR\n' + (profile.knight ? '#define EW_PLATE\n' : '')
      declarations = flags + braidShader + trimShader + declarations
      vertex += 'varying vec3 vTailor;\n'
      assign += 'vTailor = position * 0.5 + vec3(0.0, 0.5, 0.0);'
    }
    if (fitted) {
      vertex += 'uniform vec4 plateDyes[6]; attribute vec4 plateFit; varying vec4 vPlate;\n'
      declarations += 'varying vec4 vPlate;\n'
      assign += 'vPlate = plateFit.w < 0.0 ? vec4(0.0) : plateDyes[int(max(plateFit.w, 0.0))];'
    }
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
    sample += 'diffuseColor *= vec4(applyDyes(surface.rgb, zones), surface.a);'
    if (fitted) {
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        float relief = vPlate.a * (0.008 / 127.0);
        transformed.xy += plateFit.xy * relief;
        transformed.z += plateFit.z * relief;
      `)
      sample += `
        float edge = abs(fract((vTailor.y - abs(vTailor.x) * 0.36) * 16.0) - 0.5);
        float gilt = 1.0 - smoothstep(0.01, 0.055, edge);
        float weight = smoothstep(0.1, 0.96, vPlate.a);
        vec3 pigment = mix(vPlate.rgb, vec3(1.,.72,.35), gilt * 0.15 * vPlate.a);
        // Repeat the raised central lozenge of the inspection model.
        vec2 chest = vec2(abs(vTailor.x), vTailor.y - mix(cut.x, cut.y, 0.46));
        float stamp = chest.x * 1.3 + abs(chest.y);
        float front = smoothstep(0.025, 0.053, vTailor.z);
        vec3 inset = mix(vec3(1.,.76,.32), vec3(.73,.08,.019), 1.0 - smoothstep(.018,.021,stamp));
        pigment = mix(pigment, inset, front * smoothstep(2.5,4.5,vPlate.a) * (1.0 - smoothstep(.03,.034,stamp)));
        diffuseColor.rgb = mix(diffuseColor.rgb, pigment * (0.25 + 2.2 * dot(surface.rgb, vec3(.3,.6,.1))), weight * 0.72);
      `
    }
    shader.fragmentShader = declarations + shader.fragmentShader.replace('#include <map_fragment>', sample)
  }
}

function dye(target, hex, strength) {
  if (hex === undefined) return target.set(0, 0, 0, 0)
  return target.set((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, strength)
}

export function avatarDyes(body, face, key, accentDye = { value: new T.Vector4() }, tiers = {}, fit = avatarFit(key)) {
  const profile = avatarProfile(key)
  const { race, female } = profile
  const uniform = () => ({ value: new T.Vector4() })
  const [belt, neck, , span] = tailoring[race]
  const hem = profile.knight ? [0.128, 0.117, 0.11, 0.087][race]
    : profile.mage ? [0.17, 0.157, 0.155, 0.139][race] : 0.093
  const uniforms = {
    skinDye: uniform(), hairDye: uniform(), clothDye: uniform(), accentDye,
    cut: { value: new T.Vector4(belt, neck, span, hem) },
    naturalLight: { value: new T.Vector2(
      [0.62, 0.68, 0.57, 0.55][race], [female ? 0.28 : 0.36, 0.65, 0.34, 0.15][race],
    ) },
  }
  const panels = ['boots', 'legs', 'shoulders', 'bracers', 'gorget', 'armor']
  if (panels.some(slot => tiers[slot] != null)) {
    uniforms.plateDyes = { value: panels.map(slot => {
      const t = tiers[slot]
      if (t == null) return new T.Vector4(0, 0, 0, 0)
      const ink = new T.Color(finishes[t][0])
      return new T.Vector4(ink.r, ink.g, ink.b, t + 1)
    }) }
  }
  if (body?.material.map) shade(body, profile, uniforms, false, undefined, fit)
  if (face?.material.map) shade(face, profile, uniforms, true, body?.material.map)
  return (skin, hair, cloth, accent) => {
    // Preserve the orc's olive undertone even on warm and pale skin settings.
    dye(uniforms.skinDye.value, skins[skin], skin === 0 ? 0.28 : race === 3 ? 0.48 : 0.69)
    dye(uniforms.hairDye.value, hairs[hair], 0.9)
    dye(uniforms.clothDye.value, outfits[cloth]?.cloth, 0.76)
    dye(uniforms.accentDye.value, colors[accent] && parseInt(colors[accent].slice(1), 16), 0.91)
  }
}
