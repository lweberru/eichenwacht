import { weaponEffect, socketEffect, combineEffects } from './runeEffects.js'
import * as T from './vendor/three.module.min.js'
import { contours } from './sculpt.js'
import { grain } from './surfaces.js'

// Metres in camera space. Bake the trim of each moving part into one draw.
const V = (...a) => new T.Vector3(...a)
const up = V(0, 1, 0)
const tau = 2 * Math.PI
const leather = 0x613a28,
  crease = 0x271917,
  oak = 0x643a20,
  brass = 0xca8b42,
  gold = 0xffdb8b
const iron = 0x455362,
  silver = 0xd4e1e9,
  linen = 0xcab78b
function material() {
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.48,
    metalness: 0.27,
    side: T.DoubleSide,
  })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.fibres = { value: grain() }
    shader.vertexShader =
      'varying vec3 surfacePoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n surfacePoint=position;',
      )
    shader.fragmentShader =
      'varying vec3 surfacePoint; uniform sampler2D fibres;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
      vec2 st=surfacePoint.xy+surfacePoint.z*vec2(.73,.39);
      vec4 grain=texture2D(fibres,st*3.1);
      float scuff=texture2D(fibres,st*13.).r;
      diffuseColor.rgb*=.41+.61*grain.r+.44*scuff;
    `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor=clamp(.24+.54*grain.r+.35*(scuff-.52),.2,.92);',
        )
  }
  return mat
}
export function piece(mat, draw) {
  const pts = [],
    ns = [],
    col = [],
    indices = []
  const v = V(),
    normal = V(),
    rgb = new T.Color(),
    mx = new T.Matrix4(),
    nm = new T.Matrix3()
  function add(g, color, at = V(), q = new T.Quaternion(), scale = V(1, 1, 1)) {
    const { position, normal: source, tone } = g.attributes
    mx.compose(at, q, scale)
    nm.getNormalMatrix(mx)
    rgb.set(color)
    const first = pts.length / 3
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mx)
      normal.fromBufferAttribute(source, i).applyNormalMatrix(nm)
      pts.push(v.x, v.y, v.z)
      ns.push(normal.x, normal.y, normal.z)
      const shade = tone?.getX(i) ?? 1
      col.push(rgb.r * shade, rgb.g * shade, rgb.b * shade)
    }
    for (const k of g.index.array) indices.push(k + first)
  }
  const oval = (c, x, y, z, w, h, d) =>
    add(new T.SphereGeometry(1, 14, 9), c, V(x, y, z), undefined, V(w, h, d))
  const rod = (c, a, b, r, end = r, n = 12) => {
    const direction = V(...b).sub(V(...a))
    add(
      new T.CylinderGeometry(end, r, direction.length(), n),
      c,
      V(...a).lerp(V(...b), 0.5),
      new T.Quaternion().setFromUnitVectors(up, direction.normalize()),
    )
  }
  const ring = (c, y, r, h, top = r) => rod(c, [0, y, 0], [0, y + h, 0], r, top, 28)
  const curve = (c, points, r, n = 6) =>
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => V(...p))),
        Math.max(10, points.length * 2),
        r,
        n,
        false,
      ),
      c,
    )
  const lathe = (c, rows, folds = 0, n = 24) => add(contours(rows, folds, n), c)
  const box = (c, x, y, z, w, h, d) => add(new T.BoxGeometry(w, h, d), c, V(x, y, z))
  draw({ oval, rod, ring, curve, lathe, box })
  const g = new T.BufferGeometry()
  for (const [name, data] of Object.entries({ position: pts, normal: ns, color: col }))
    g.setAttribute(name, new T.Float32BufferAttribute(data, 3))
  g.setIndex(indices)
  return new T.Mesh(g, mat)
}

function hand(mat, skin, cloth, armor) {
  const palm = piece(mat, ({ oval, curve, lathe, rod }) => {
    // Leather palm with an inset stitched panel, gathered at the wrist.
    lathe(
      leather,
      [
        [-0.055, 0.006, 0.02, 0.018, 0.03],
        [-0.046, 0.019, 0.042, 0.014, 0.032],
        [-0.023, 0.024, 0.056, 0.013, 0.036],
        [0.022, 0.025, 0.057, 0.009, 0.038],
        [0.043, 0.021, 0.051, 0.009, 0.035],
        [0.053, 0.009, 0.023, 0.021, 0.03],
      ],
      0.026,
    )
    oval(crease, 0.054, 0.001, 0.012, 0.013, 0.041, 0.04)
    oval(0x875032, 0.057, 0, 0.012, 0.012, 0.037, 0.036)
    for (let j = 0; j < 12; j++) {
      const a = (tau * j) / 12
      rod(
        linen,
        [0.064, 0.032 * Math.sin(a), 0.012 + 0.033 * Math.cos(a)],
        [0.064, 0.032 * Math.sin(a + 0.22), 0.012 + 0.033 * Math.cos(a + 0.22)],
        0.00083,
        0.00083,
        5,
      )
    }
    for (const j of [-1, 1])
      curve(
        brass,
        [
          [0.068, 0.022 * j, 0.012],
          [0.07, 0, 0.026],
          [0.068, -0.022 * j, 0.012],
          [0.07, 0, -0.002],
          [0.068, 0.022 * j, 0.012],
        ],
        0.0015,
      )
    oval(gold, 0.071, 0, 0.012, 0.002, 0.006, 0.005)
    oval(leather, 0.019, 0.024, 0.038, 0.03, 0.027, 0.028)
  })
  const thumb = piece(mat, ({ rod, oval }) => {
    rod(leather, [0, 0, 0], [-0.035, 0.004, -0.009], 0.018, 0.014)
    oval(leather, -0.035, 0.004, -0.009, 0.014, 0.014, 0.014)
    rod(skin, [-0.035, 0.004, -0.009], [-0.049, 0.002, -0.029], 0.013, 0.011)
    oval(skin, -0.049, 0.002, -0.029, 0.011, 0.011, 0.011)
    oval(0xd69773, -0.055, 0.003, -0.03, 0.005, 0.006, 0.008)
  })
  thumb.position.set(0.018, 0.026, 0.041)
  palm.add(thumb)
  const joints = []
  for (let i = 0; i < 4; i++) {
    const k = [1, 0.99, 0.92, 0.79][i]
    const base = piece(mat, ({ rod, oval }) => {
      oval(0x71442d, 0, 0, 0, 0.0145, 0.013, 0.014)
      rod(leather, [0, 0, 0], [0, 0, -0.041], 0.0135, 0.0116)
      rod(crease, [0, 0, -0.029], [0, 0, -0.037], 0.013, 0.0127)
      rod(brass, [0, 0, -0.029], [0, 0, -0.031], 0.0132)
    })
    const tip = piece(mat, ({ rod, oval }) => {
      oval(skin, 0, 0, 0, 0.0117, 0.0117, 0.0117)
      rod(skin, [0, 0, 0], [0, 0, -0.024], 0.0116, 0.01)
      oval(skin, 0, 0, -0.024, 0.0105, 0.0105, 0.01)
      rod(skin, [0, 0, -0.024], [-0.006, 0, -0.041], 0.0104, 0.009)
      oval(skin, -0.006, 0, -0.041, 0.009, 0.009, 0.01)
    })
    base.scale.setScalar(k)
    base.position.set(0.043 - i * 0.001, 0.034 - i * 0.023, -0.026 + i * 0.001)
    tip.position.z = -0.041
    base.add(tip)
    palm.add(base)
    joints.push([base, tip])
  }
  const arm = piece(mat, ({ lathe, ring, oval, curve }) => {
    lathe(
      cloth,
      [
        [-0.024, 0.034],
        [0.019, 0.044],
        [0.1, 0.047],
        [0.19, 0.055],
        [0.226, 0.06],
        [0.236, 0.071],
        [0.243, 0.077],
        [0.253, 0.074],
        [0.27, 0.079],
        [0.316, 0.081],
        [0.43, 0.101],
        [0.56, 0.092],
      ],
      0.05,
    )
    lathe(
      armor ?? 0x543529,
      [
        [0.013, 0.045],
        [0.021, 0.049],
        [0.07, 0.051],
        [0.153, 0.063],
        [0.202, 0.069],
        [0.219, 0.068],
      ],
      0.015,
    )
    for (const [y, r] of [
      [0.017, 0.05],
      [0.059, 0.054],
      [0.18, 0.07],
      [0.215, 0.072],
    ]) {
      ring(crease, y, r, 0.015)
      ring(armor === undefined ? 0x835336 : iron, y + 0.002, r + 0.001, 0.011)
      ring(brass, y, r + 0.001, 0.002)
      ring(brass, y + 0.014, r + 0.001, 0.002)
      for (let j = 0; j < 9; j++)
        oval(
          gold,
          r * Math.sin((j * tau) / 9),
          y + 0.008,
          r * Math.cos((j * tau) / 9),
          0.003,
          0.003,
          0.003,
        )
    }
    for (let i = 0; i < 6; i++)
      for (const side of [-1, 1]) {
        const a = (i * tau) / 6
        curve(
          armor === undefined ? 0x93603c : brass,
          [0.076, 0.13, 0.18].map((y, j) => {
            const r = [0.054, 0.061, 0.068][j],
              u = a + side * [0, 0.36, 0][j]
            return [r * Math.sin(u), y, r * Math.cos(u)]
          }),
          0.00165,
        )
      }
  })
  const reach = V()
  return {
    palm,
    arm,
    pose(open, width) {
      joints.forEach(([base, tip], i) => {
        base.rotation.y = 0.94 - open * (1.12 - 0.07 * i)
        base.rotation.x = open * (0.27 - 0.18 * i)
        tip.rotation.y = 1.36 - open * 1.12
      })
      thumb.rotation.set(-0.4 * open, -0.46 * open, -0.86 * open)
      arm.position
        .copy(reach.set(0.033, -0.006, 0.045).applyQuaternion(palm.quaternion))
        .add(palm.position)
      reach.set(0.44 * width, -0.475, -0.055).sub(arm.position)
      arm.quaternion.setFromUnitVectors(up, reach.normalize())
    },
  }
}
function weaponModel(mat, weapon, edge, tier = 0) {
  const trim = tier >= 4 ? gold : tier >= 2 ? silver : brass
  return piece(mat, ({ lathe, rod, oval, curve, ring }) => {
    ring(leather, -0.125, 0.016, 0.25)
    for (let i = -9; i <= 9; i++) ring(crease, i * 0.01, 0.0169, 0.0028)
    for (const side of [-1, 1]) {
      ring(trim, side * 0.098, 0.021, 0.013)
      if (tier >= 1) ring(gold, side * 0.098, 0.022, 0.003)
    }
    if (weapon === 'crossbow') {
      // Walnut stock, twin steel laths, string, sight and a short quarrel.
      rod(tier >= 3 ? 0x3b2645 : oak, [0, 0.06, 0.118], [0, 0.09, -0.54], 0.046, 0.026)
      rod(tier >= 2 ? edge : iron, [0, 0.105, 0.11], [0, 0.124, -0.56], 0.023, 0.017, 6)
      for (const s of [-1, 1]) {
        curve(
          edge,
          [
            [0, 0.079, -0.44],
            [s * 0.14, 0.08, -0.43],
            [s * 0.26, 0.08, -0.36],
            [s * (0.35 + tier * 0.014), 0.08, -0.22],
          ],
          0.014 + tier * 0.001,
        )
        if (tier >= 3)
          curve(
            trim,
            [
              [0, 0.105, -0.42],
              [s * 0.16, 0.106, -0.39],
              [s * 0.27, 0.104, -0.3],
            ],
            0.008,
          )
        rod(tier >= 4 ? gold : linen, [s * (0.35 + tier * 0.014), 0.08, -0.22], [0, 0.14, 0.08], 0.0025)
        rod(trim, [s * 0.022, 0.095, -0.43], [s * 0.015, 0.158, -0.43], 0.004)
      }
      for (const z of [-0.42, -0.22, 0.12]) rod(trim, [0, 0.087, z], [0, 0.087, z - 0.018], 0.048)
      return
    }
    if (weapon === 'archery') {
      for (const j of [-1, 1]) {
        const points = [
          [0.08, 0],
          [0.17, -0.014],
          [0.28, -0.015],
          [0.4, 0.021],
          [0.54, 0.12],
          [0.618, 0.115],
          [0.656, 0.076],
        ].map(([y, z]) => [0, y * j, z])
        curve(tier >= 3 ? edge : oak, points, 0.016, 10)
        if (tier >= 1)
          curve(
            tier >= 4 ? gold : edge,
            points.map(([x, y, z]) => [x, y, z + 0.014]),
            0.0035 + tier * 0.0008,
          )
        for (const i of tier >= 2 ? [1, 3, 4, 5] : [1, 5]) oval(trim, ...points[i], 0.018, 0.017, 0.018)
        if (tier >= 3) oval(edge, ...points[4], 0.022, 0.024, 0.022)
        oval(gold, ...points[6], 0.011 + tier * 0.002, 0.016 + tier * 0.002, 0.011)
      }
      return
    }
    oval(trim, 0, -0.124, 0, 0.027, 0.035, 0.027)
    if (tier >= 1) oval(edge, 0, -0.13, 0.018, 0.014 + tier * 0.002, 0.017 + tier * 0.002, 0.011)
    if (weapon === 'magic') {
      const shaft = tier >= 4 ? 0x5c3e1e : tier >= 3 ? 0x35254d : tier >= 2 ? 0x2c4257 : tier >= 1 ? 0x473322 : oak
      ring(shaft, 0.1, 0.018, 0.39 + tier * 0.02, 0.027)
      for (const y of tier >= 2 ? [0.14, 0.18, 0.39, 0.44, 0.49] : [0.16, 0.42]) ring(trim, y, 0.032, 0.009)
      const prongs = tier >= 3 ? 4 : tier >= 1 ? 2 : 2
      for (let idx = 0; idx < prongs; idx++) {
        const a = (idx * tau) / prongs
        const sx = Math.cos(a),
          sz = Math.sin(a)
        const spread = tier === 0 ? 0.055 : 0.075 + tier * 0.01
        curve(
          tier === 0 ? oak : trim,
          [
            [0, 0.34, 0],
            [0.03 * sx, 0.47, 0.03 * sz],
            [spread * sx, 0.562, spread * sz],
            [(spread - 0.018) * sx, 0.627, (spread - 0.018) * sz],
            [(spread - 0.036) * sx, 0.665, (spread - 0.036) * sz],
          ],
          tier === 0 ? 0.008 : 0.01,
        )
        if (tier >= 2) oval(edge, (spread - 0.034) * sx, 0.665, (spread - 0.034) * sz, 0.014, 0.023, 0.014)
      }
      const crystal = edge === 0xc0d3de ? 0x75edff : edge
      const cScale = 0.78 + tier * 0.11
      rod(crystal, [0, 0.486, 0], [0, 0.56, 0], 0.004, 0.052 * cScale, 6)
      rod(crystal, [0, 0.56, 0], [0, 0.672, 0], 0.052 * cScale, 0.001, 6)
      if (tier >= 4) ring(gold, 0.565, 0.088, 0.012, 0.088)
      if (tier >= 1)
        for (let j = 0; j < Math.min(3, tier + 1); j++)
          curve(
            trim,
            Array.from({ length: 18 }, (_, i) => [
              0.023 * Math.cos(i * 0.42 + (j * tau) / Math.min(3, tier + 1)),
              0.16 + i * 0.014,
              0.023 * Math.sin(i * 0.42 + (j * tau) / Math.min(3, tier + 1)),
            ]),
            0.0025,
          )
      return
    }
    if (weapon === 'rod') {
      ring(oak, 0.09, 0.015, 1.4, 0.004)
      for (const y of [0.135, 0.18, 0.54, 1.16]) ring(brass, y, 0.017, 0.01)
      oval(iron, -0.013, 0.11, 0.041, 0.046, 0.048, 0.045)
      oval(brass, -0.053, 0.11, 0.041, 0.012, 0.029, 0.03)
      rod(silver, [0, 0.15, 0.035], [0, 1.48, 0.01], 0.001)
      return
    }
    if (weapon === 'pick') {
      ring(oak, 0.09, 0.019, 0.48, 0.026)
      ring(brass, 0.465, 0.031, 0.023)
      for (const s of [-1, 1]) {
        rod(iron, [0, 0.51, 0], [s * 0.14, 0.48, 0], 0.039, 0.023)
        rod(silver, [s * 0.14, 0.48, 0], [s * 0.245, 0.416, 0], 0.023, 0.001)
      }
      return
    }
    if (weapon === 'axe') {
      ring(oak, 0.09, 0.019, 0.48, 0.026)
      for (const y of [0.135, 0.17, 0.41, 0.54]) ring(trim, y, 0.03, 0.014)
      rod(iron, [0.072, 0.49, 0], [-0.086, 0.49, 0], 0.032, 0.073)
      const sides = tier >= 2 ? [-1, 1] : [-1]
      for (const s of sides) {
        oval(edge, s * 0.123, 0.482, 0, 0.084 + tier * 0.008, 0.114 + tier * 0.01, 0.021)
        oval(iron, s * 0.101, 0.491, 0, 0.077, 0.102, 0.023)
        curve(
          tier >= 4 ? gold : silver,
          [
            [s * 0.141, 0.592, 0],
            [s * 0.197, 0.534, 0],
            [s * 0.204, 0.46, 0],
            [s * 0.18, 0.398, 0],
            [s * 0.128, 0.353, 0],
          ],
          0.009,
        )
      }
      if (tier >= 1) rod(trim, [0, 0.54, 0], [0, 0.65, 0], 0.022, 0.002, 6)
      oval(tier >= 3 ? edge : gold, 0, 0.49, 0.038, 0.022, 0.022, 0.016)
      return
    }
    if (weapon === 'mace') {
      ring(iron, 0.1, 0.017, 0.393, 0.021)
      for (const y of [0.123, 0.16, 0.352, 0.397, 0.51]) ring(trim, y, 0.027, 0.016)
      ring(edge, 0.39, 0.039, 0.127)
      const flanges = tier >= 3 ? 8 : tier >= 2 ? 6 : 4
      for (let i = 0; i < flanges; i++) {
        const x = Math.cos((i * tau) / flanges),
          z = Math.sin((i * tau) / flanges)
        rod(iron, [x * 0.035, 0.4, z * 0.035], [x * (0.072 + tier * 0.006), 0.428, z * (0.072 + tier * 0.006)], 0.014, 0.022, 6)
        rod(edge, [x * (0.072 + tier * 0.006), 0.428, z * (0.072 + tier * 0.006)], [x * (0.072 + tier * 0.006), 0.491, z * (0.072 + tier * 0.006)], 0.022, 0.016, 6)
        rod(iron, [x * (0.072 + tier * 0.006), 0.491, z * (0.072 + tier * 0.006)], [x * 0.021, 0.524, z * 0.021], 0.016, 0.009, 6)
      }
      ring(trim, 0.516, 0.031, 0.023, 0.018)
      ring(tier >= 4 ? gold : edge, 0.539, 0.018, 0.055 + tier * 0.014, 0.001)
      return
    }
    const thin = weapon === 'fencing'
    for (const s of [-1, 1]) {
      curve(
        trim,
        [
          [0, 0.106, 0],
          [s * 0.06, 0.102, 0],
          [s * (0.102 + tier * 0.01), 0.119 + tier * 0.008, 0.001],
          [s * (0.135 + tier * 0.014), 0.138 + tier * 0.014, 0.007],
        ],
        thin ? 0.006 : 0.012,
        10,
      )
      oval(gold, (0.135 + tier * 0.014) * s, 0.138 + tier * 0.014, 0.007, 0.013, 0.016, 0.013)
      if (thin && tier >= 1)
        curve(
          trim,
          [
            [s * 0.122, 0.128, 0],
            [s * 0.076, 0.125, 0.061],
            [s * 0.063, 0.047, 0.079],
            [s * 0.037, -0.059, 0.066],
            [0, -0.11, 0],
          ],
          0.006,
        )
    }
    if (thin) oval(tier >= 2 ? trim : iron, 0, 0.108, 0, 0.078, 0.043, 0.066)
    const w = (thin ? 0.013 : 0.034) * (1 + tier * 0.04),
      length = (thin ? 0.91 : 0.816) + tier * 0.025
    // Diamond cross-section with a dark fuller and polished cutting edges.
    lathe(
      edge,
      [
        [0.114, w, 0.012],
        [0.205, w * 0.92, 0.012],
        [length - 0.115, w * 0.61, 0.008],
        [length, 0.0005, 0.0005],
      ],
      0,
      4,
    )
    for (const j of [-1, 1]) {
      if (!thin) rod(tier >= 4 ? gold : iron, [0, 0.137, j * 0.011], [0, 0.633, j * 0.0088], 0.005, 0.002, 6)
      rod(tier >= 4 ? gold : silver, [w * j, 0.134, 0], [w * 0.61 * j, length - 0.115, 0], 0.0018, 0.001)
      oval(trim, 0, 0.114, j * 0.012, 0.035, 0.041, 0.019)
      oval(tier >= 3 ? edge : 0x16465b, 0, 0.112, j * 0.027, 0.019, 0.025, 0.009)
      if (tier >= 1) oval(edge, 0, 0.113, j * 0.033, 0.013, 0.016, 0.006)
    }
  })
}
export function equipment() {
  const mat = material()
  const root = new T.Group()
  const left = new T.Group(),
    right = new T.Group()
  left.scale.x = -1
  root.add(left, right)
  let key, handle, other, weapon, shield, bow
  function change(kit) {
    const { look, weapon: mode, armorTier, weaponTier, shieldTier, outfit } = kit
    const next = [mode, look?.skin, armorTier, weaponTier, shieldTier, outfit, kit.bracerTier, kit.weaponRune, kit.bracersRune].join('/')
    if (next === key) return
    key = next
    // Detach the shared rune buffers before disposing the previous hands.
    if (root.runeEffect?.detach) root.runeEffect.detach()
    else root.runeEffect?.mesh.removeFromParent()
    root.traverse((o) => o.geometry?.dispose())
    left.clear()
    right.clear()
    const { skin, cloth, armor, edge, rim } = kit
    handle = hand(mat, skin, cloth, armor)
    other = hand(mat, skin, cloth, armor)
    right.add(handle.arm, handle.palm)
    left.add(other.arm, other.palm)
    bow = mode === 'archery'
    weapon = mode === 'wrestle' || mode === 'gather' ? null : weaponModel(mat, mode, edge, weaponTier || 0)
    root.runeEffect = weaponEffect(weapon, mode, kit.weaponRune, 'hands')
    if (kit.bracersRune)
      combineEffects(root, [handle, other].map(h => socketEffect(h.arm, kit.bracersRune, 2, .19, [0,.16,.066])))
    if (weapon) (bow ? other : handle).palm.add(weapon)
    shield = null
    if (!bow && mode !== 'crossbow' && shieldTier !== undefined) {
      shield = piece(mat, ({ rod, oval }) => {
        const disk = (r, z, c, w) => rod(c, [0, 0, z], [0, 0, z + w], r, r, 48)
        disk(0.261, -0.097, rim, 0.033)
        disk(0.247, -0.063, oak, 0.008)
        for (const j of [-1, 1]) rod(iron, [0, 0.092 * j, 0], [0, 0.092 * j, -0.071], 0.019)
        rod(leather, [0, -0.098, 0], [0, 0.098, 0], 0.015)
        for (let i = 0; i < 18; i++)
          oval(
            gold,
            0.254 * Math.sin((i * tau) / 18),
            0.254 * Math.cos((i * tau) / 18),
            -0.061,
            0.006,
            0.006,
            0.006,
          )
      })
      other.palm.add(shield)
    }
  }
  return {
    root,
    change,
    get hands() {
      return [other, handle]
    },
    get weapon() {
      return weapon
    },
    get shield() {
      return shield
    },
  }
}
