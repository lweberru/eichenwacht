import * as T from './vendor/three.module.min.js'
import { mergeGeometries } from './vendor/BufferGeometryUtils.js'
import { grain } from './surfaces.js'

// The four legacy styles repeat. Use the actual location, so reordering or
// adding a discovery never changes the model of an existing quest target.
export const sites = {
  observatory: 'Sternwarte',
  'ice-bell': 'Die Glocke im Eis',
  'bear-track': 'Bärenpfad',
  'glass-gate': 'Das gläserne Tor',
  'whale-bones': 'Walknochen',
  'rafters-house': 'Haus der Flößer',
  'pipe-tree': 'Die singende Esche',
  'sunken-chapel': 'Versunkene Kapelle',
  'ford-lamps': 'Furt der Laternen',
  'black-dam': 'Schwarzer Deich',
  'five-stones': 'Steinkreis',
  'toll-stone': 'Zöllnerstein',
  'crow-well': 'Krähenbrunnen',
  'solar-arch': 'Sonnenbogen',
  'harbor-beacon': 'Feuer von Dornhafen',
  'south-beacon': 'Südwacht',
  'eagle-gate': 'Adlertor',
  'frost-gate': 'Frosttor',
  'silver-circle': 'Steinkreis von Silberhang',
  sundial: 'Sonnenuhr der Steppe',
  'ice-guard': 'Eisstatue der Nordwacht',
  shipwreck: 'Schiffswrack am Südkap',
  'oak-shrine': 'Schrein der alten Eiche',
  obelisk: 'Klippenmonolith',
  'marsh-lamp': 'Sumpflaterne von Schilfgrund',
}
const lookup = new Map(Object.entries(sites).map(([id, name]) => [name, id]))
const built = new Set(['bear-track', 'five-stones', 'silver-circle', 'sundial', 'marsh-lamp'])
export const landmarkKey = (o) => o.title && lookup.get(o.title)
export const assembledSite = (key) => built.has(key)
const tau = 2 * Math.PI
const { sin, cos } = Math

// Project the same fine grain used on the game terrain in three directions.
// Eroded slabs and metal fittings have no UV seams or stretched top faces.
function weather(material, metal) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.patina = { value: grain() }
    shader.uniforms.wear = { value: metal ? 0.39 : 0.83 }
    const varyings = 'varying vec3 sitePoint; varying vec3 siteAxis;\n'
    shader.vertexShader =
      varyings +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n sitePoint=position; siteAxis=abs(normal);'
      )
    shader.fragmentShader =
      varyings +
      'uniform sampler2D patina;uniform float wear;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 axis=siteAxis*siteAxis;
        axis/=max(0.001,axis.x+axis.y+axis.z);
        vec3 coord=sitePoint*1.35;
        vec4 grit=texture2D(patina,coord.yz)*axis.x+texture2D(patina,coord.xz)*axis.y+texture2D(patina,coord.xy)*axis.z;
        float stain=smoothstep(.55,.78,grit.a);
        diffuseColor.rgb*=max(.22,1.+wear*(grit.r*2.35-1.34));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.44,.8,.55),stain*wear);
      `
      )
  }
}

// Merge many inlaid ticks, stones and individual paw marks once per site.
// A template is shared by the world and the inspection view.
export function makeSite(key) {
  const group = new T.Group(),
    parts = new Map()
  function part(geometry, color, x, y, z, kind = 'stone', rx = 0, ry = 0, rz = 0) {
    geometry.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.deleteAttribute('uv')
    const p = g.attributes.position
    const base = new T.Color(color)
    const paint = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i),
        py = p.getY(i),
        pz = p.getZ(i)
      const grain = sin(98 * px + 207 * py + 117 * pz) + cos(px * 15 - pz * 19 + 26 * py)
      const v = (0.94 + grain * (kind === 'stone' ? 0.095 : 0.033)) * Math.min(1, 0.67 + py * 1.8)
      paint.set([base.r * v, base.g * v, base.b * v], i * 3)
    }
    g.setAttribute('color', new T.BufferAttribute(paint, 3))
    if (!parts.has(kind)) parts.set(kind, [])
    parts.get(kind).push(g)
  }
  const brass = 0xc8924b,
    bronze = 0x7d522a,
    gold = 0xffd883
  function disk(r, h, x, y, z, color, kind = 'metal', top = r) {
    part(new T.CylinderGeometry(top, r, h, 48), color, x, y, z, kind)
  }
  function ring(r, t, y, c) {
    part(new T.TorusGeometry(r, t, 8, 64), c, 0, y, 0, 'metal', Math.PI / 2)
  }
  function stone(x, y, z, w, h, d, seed, c) {
    const g = new T.DodecahedronGeometry(1, 2),
      p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i),
        b = p.getY(i),
        f = p.getZ(i)
      const wear = 1 + 0.053 * sin(8 * a + 11 * b + seed) * cos(8 * f + 3 * seed) + 0.033 * cos(16 * b + seed)
      p.setXYZ(
        i,
        w * wear * (Math.tanh(a * 1.63) + 0.13 * b),
        h * wear * Math.tanh(b * 1.55),
        d * wear * Math.tanh(f * 1.55)
      )
    }
    g.computeVertexNormals()
    part(g, c, x, y, z, 'stone', 0, seed)
  }
  if (key === 'firepit') {
    for (let i = 0; i < 15; i++) {
      const a = (i * tau) / 15
      stone(
        0.52 * sin(a),
        0.076,
        0.52 * cos(a),
        0.137,
        0.125 + 0.028 * sin(3 * a),
        0.13,
        a,
        i % 2 ? 0x736359 : 0x514b49
      )
    }
    disk(0.47, 0.061, 0, 0.031, 0, 0x261815, 'stone')
    for (let i = 0; i < 9; i++) {
      const a = (i * tau) / 9
      part(
        new T.CylinderGeometry(0.046, 0.066, 0.56, 11),
        0x3e2418,
        0.22 * sin(a),
        0.21,
        0.22 * cos(a),
        'stone',
        -0.8,
        a
      )
      part(
        new T.CylinderGeometry(0.039, 0.044, 0.028, 9),
        0xd93607,
        0.04 * sin(a),
        0.41,
        0.04 * cos(a),
        'coal',
        -0.8,
        a
      )
    }
    for (let i = 0; i < 43; i++) {
      const r = 0.36 * Math.sqrt(i / 43),
        a = i * 2.39996
      part(new T.IcosahedronGeometry(0.047, 0), i % 2 ? 0xff4711 : 0xff9b22, r * sin(a), 0.099, r * cos(a), 'coal')
    }
  } else if (key === 'bear-track') {
    for (let i = 0; i < 5; i++) {
      stone(0, 0.038 * i, 0, 1.43 - i * 0.055, 0.12, 1.57 - i * 0.056, 0.02 * i, 0x596573 + i * 0x050506)
    }
    disk(1.13, 0.09, 0, 0.24, 0, 0x8995a0, 'stone')
    const pad = (x, z, r, s) => part(new T.SphereGeometry(1, 14, 9).scale(r, 0.009, s), 0x212c35, x, 0.285, z)
    for (const [x, r, start] of [
      [0, 0.135, -0.75],
      [-0.53, 0.076, -0.59],
      [0.52, 0.071, -0.47],
    ]) {
      for (let i = 0; i < 4; i++) {
        const a = x + (i % 2 ? 0.91 : -0.91) * r,
          b = start + i * 0.46
        pad(a, b, 1.09 * r, 0.79 * r)
        for (let j = -2; j <= 2; j++) {
          const toe = b + r * (1.12 - 0.09 * j * j)
          pad(a + j * r * 0.48, toe, r * 0.226, r * 0.31)
          pad(a + j * r * 0.48, toe + 0.48 * r, r * 0.081, r * 0.14)
        }
      }
    }
    for (let i = 0; i < 10; i++) stone(1.3 * sin(i), 0.19, 1.33 * cos(i), 0.33, 0.17, 0.3, i, 0xd4e6ec)
  } else if (key === 'sundial') {
    disk(1.45, 0.26, 0, 0.13, 0, 0x987052, 'stone', 1.38)
    disk(1.29, 0.62, 0, 0.5, 0, 0x886141, 'stone', 1.06)
    disk(1.16, 0.14, 0, 0.88, 0, bronze, 'metal', 1.28)
    disk(1.31, 0.075, 0, 0.98, 0, 0x31534e)
    for (const r of [0.26, 0.42, 0.86, 1.26]) ring(r, 0.018, 1.021, gold)
    for (let i = 0; i < 72; i++) {
      const a = (tau * i) / 72,
        hour = i % 3 === 0
      const r = hour ? 1.06 : 1.16
      part(
        new T.BoxGeometry(hour ? 0.035 : 0.014, 0.023, hour ? 0.33 : 0.125),
        gold,
        r * sin(a),
        1.022,
        r * cos(a),
        'metal',
        0,
        a
      )
      if (hour) disk(0.031, 0.024, 0.78 * sin(a), 1.027, 0.78 * cos(a), brass)
    }
    const vane = new T.Shape()
    vane.moveTo(-0.95, 0)
    vane.lineTo(0.26, 0)
    vane.quadraticCurveTo(-0.22, 0.17, -0.15, 1.31)
    vane.closePath()
    part(
      new T.ExtrudeGeometry(vane, { depth: 0.042, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 3 }),
      brass,
      -0.021,
      1.026,
      0,
      'metal',
      0,
      Math.PI / 2
    )
  } else if (key === 'marsh-lamp') {
    for (let i = 0; i < 5; i++) stone(0.33 * sin(i), 0.12, 0.32 * cos(i), 0.32, 0.21, 0.32, i, 0x526653)
    const path = new T.CatmullRomCurve3([
      new T.Vector3(-0.26, 0, 0),
      new T.Vector3(-0.48, 2.4, -0.04),
      new T.Vector3(-0.32, 3.8, 0),
      new T.Vector3(0.14, 4.14, 0),
      new T.Vector3(0.68, 4.01, 0),
      new T.Vector3(0.76, 3.79, 0),
    ])
    part(new T.TubeGeometry(path, 42, 0.091, 12, false), 0x43433b, 0, 0, 0, 'metal')
    for (let i = 0; i < 6; i++)
      part(
        new T.TorusGeometry(0.067, 0.014, 6, 16),
        brass,
        0.76,
        3.77 - 0.089 * i,
        0,
        'metal',
        0,
        ((i % 2) * Math.PI) / 2
      )
    disk(0.49, 0.31, 0.76, 3.18, 0, 0x36645c, 'metal', 0.052)
    disk(0.26, 0.72, 0.76, 2.69, 0, 0x84f6cb, 'glass', 0.34)
    for (let i = 0; i < 8; i++)
      disk(0.022, 0.74, 0.76 + 0.327 * sin((i * tau) / 8), 2.69, 0.327 * cos((i * tau) / 8), bronze)
    for (const y of [2.32, 2.4, 2.95, 3.04]) disk(0.369, 0.035, 0.76, y, 0, brass)
    disk(0.048, 0.26, 0.76, 2.19, 0, 0x36645c, 'metal', 0.37)
  } else if (key === 'observatory') {
    // An astrolabe with a missing arc, leaning on the stonework.
    for (const [r, w, arc] of [
      [0.59, 0.044, 0.82],
      [0.49, 0.021, 0.81],
      [0.137, 0.044, 1],
    ]) {
      const g = new T.TorusGeometry(r, w, 10, 64, arc * tau)
      part(g, brass, 0, 0, 0, 'metal', 0, 0, 2.09)
    }
    for (let i = 0; i < 41; i++) {
      const a = 2.09 + i * 0.127,
        arm = i % 8 === 0
      const r = arm ? 0.319 : 0.54
      part(
        new T.BoxGeometry(arm ? 0.49 : 0.09, arm ? 0.033 : 0.011, 0.036),
        gold,
        r * cos(a),
        r * sin(a),
        0,
        'metal',
        0,
        0,
        a
      )
    }
    part(new T.CylinderGeometry(0.078, 0.12, 0.24, 24), bronze, 0, 0, 0, 'metal', Math.PI / 2)
  } else {
    const n = key === 'five-stones' ? 5 : 7
    const r = n === 5 ? 1.27 : 1.85
    for (let i = 0; i < n; i++) {
      const a = (tau * (i + 0.5)) / n,
        x = r * sin(a),
        z = r * cos(a),
        h = 1.48 + 0.24 * cos(i * 2.7)
      stone(x, h - 0.29, z, 0.46, h, 0.32, a, n === 5 ? 0x847564 : 0x536673)
      for (let k = 0; k < 6; k++)
        stone(x + 0.36 * sin(k), 0.12, z + 0.31 * cos(k), 0.21, 0.19, 0.23, i + k, 0x5c6645)
      const crest = new T.TorusGeometry(0.158, 0.017, 6, 28)
      part(
        new T.CylinderGeometry(0.177, 0.195, 0.142, 28),
        0x37423e,
        x + 0.273 * sin(a),
        h,
        z + 0.273 * cos(a),
        'metal',
        Math.PI / 2,
        a
      )
      part(crest, brass, x + 0.348 * sin(a), h, z + 0.348 * cos(a), 'metal', 0, a)
      for (let k = 0; k <= i; k++) {
        const u = (tau * k) / (i + 1)
        const w = i ? 0.098 : 0
        part(
          new T.SphereGeometry(0.026, 9, 7),
          gold,
          x + 0.352 * sin(a) + w * sin(u) * cos(a),
          h + w * cos(u),
          z + 0.352 * cos(a) - w * sin(u) * sin(a),
          'metal'
        )
      }
    }
    disk(0.59, 0.68, 0, 0.34, 0, 0x5e5950, 'stone', 0.52)
    ring(0.49, 0.029, 0.68, brass)
    disk(0.36, 0.03, 0, 0.685, 0, 0x7dd5bb, 'glass')
  }
  for (const [kind, geometries] of parts) {
    const material = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: kind === 'metal' ? 0.49 : 0.89,
      metalness: kind === 'metal' ? 0.51 : 0,
      emissive: kind === 'glass' ? 0x21856c : kind === 'coal' ? 0xec3703 : 0,
    })
    if (kind === 'metal' || kind === 'stone') weather(material, kind === 'metal')
    const mesh = new T.Mesh(mergeGeometries(geometries), material)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
  return group
}
