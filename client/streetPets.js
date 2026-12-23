import * as T from './vendor/three.module.min.js'

// One skin and one shadow draw per animal. Only the skeleton belongs to the
// individual. These meshes have no corresponding entity in the simulation.
const skins = new Map()
const fur = new T.MeshLambertMaterial({ vertexColors: true })
const { sin, cos, PI } = Math
const sides = [-1, 1]
const ivory = 0xffefd4, black = 0x221b1d, brass = 0xffbe47
const coats = {
  cat: [
    [0xd9762a, 0x8e3919, 0x337163],
    [0x36343c, 0x211c28, 0xb52d27],
    [0x9b9791, 0x47424b, 0x99394a],
    [0xf8ecd2, 0xad6a3b, 0x3c7886],
  ],
  dog: [
    [0xc7722d, 0x6a301a, 0x286b75],
    [0x4c4542, 0x2d2627, 0xbb4336],
    [0xe8c083, 0xb16b37, 0x8c3620],
    [0xe6a765, 0x47312a, 0x305576],
  ],
}

function rig(cat) {
  const bones = []
  function joint(name, parent, x, y, z) {
    const b = new T.Bone()
    b.name = name
    b.position.set(x, y, z)
    parent?.add(b)
    bones.push(b)
    return b
  }
  const spine = joint('spine', null, 0, 0.41, 0)
  const head = joint('head', spine, 0, 0.173, 0.369)
  const eyes = joint('eyes', head, 0, 0.075, 0.175)
  const ears = sides.map(s => joint(s < 0 ? 'earL' : 'earR', head, s * 0.09, 0.104, 0.055))
  const tail = joint('tail', spine, 0, 0.047, -0.309)
  const tip = joint('tailTip', tail, 0, cat ? 0.233 : 0.083, cat ? -0.147 : -0.224)
  const legs = []
  for (const front of [true, false]) for (const side of sides) {
    const name = (front ? 'F' : 'B') + (side < 0 ? 'L' : 'R')
    const bend = front ? -0.084 : 0.091
    const hip = joint('hip' + name, spine, side * (cat ? 0.068 : 0.081), 0, front ? 0.235 : -0.235)
    const knee = joint('knee' + name, hip, 0, -0.183, bend)
    const paw = joint('paw' + name, knee, 0, -0.18, -bend)
    const thigh = knee.position.length(), shin = paw.position.length()
    const upper = Math.atan2(-bend, 0.183), lower = Math.atan2(bend, 0.18)
    const delay = (side === 1 ? 0.5 : 0) + (front ? 0 : 0.25)
    legs.push({ front, hip, knee, paw, thigh, shin, upper, lower, delay })
  }
  return { bones, spine, head, eyes, ears, tail, tip, legs }
}

function skin(kind, variant, rig) {
  const cat = kind === 'cat'
  const { bones, spine, head, eyes, ears, tail, tip, legs } = rig
  const [coat, dark, collar] = coats[kind][variant]
  const positions = [], colors = [], indices = [], joints = [], weights = []
  const tint = new T.Color()
  // Each cross section runs around Y (limbs) or Z (torso). The last two
  // entries can blend a ring into an adjacent joint without separate meshes.
  function rings(vertical, n, rows, tilt = 0) {
    let first = true
    for (const [x, y, z, width, depth, color, bone, next = bone, blend = 0] of rows) {
      const start = positions.length / 3
      for (let j = 0; j < n; j++) {
        const a = 2 * PI * j / n, c = cos(a), s = sin(a)
        positions.push(x + width * c, y + depth * s * (vertical ? tilt : 1), z - (vertical ? depth * s : 0))
        tint.set(typeof color === 'function' ? color(c, s) : color)
        colors.push(tint.r, tint.g, tint.b)
        joints.push(bones.indexOf(bone), bones.indexOf(next), 0, 0)
        weights.push(1 - blend, blend, 0, 0)
        if (!first) {
          const i = start + j, k = start + (j + 1) % n
          indices.push(i - n, k - n, i, i, k - n, k)
        }
      }
      first = false
    }
  }
  function oval(bone, color, x, y, z, rx, ry, rz, n = 8) {
    const rows = []
    for (let i = 0; i <= 6; i++) {
      const a = PI * (i / 6 - 0.5)
      rows.push([x, y + ry * sin(a), z, rx * cos(a), rz * cos(a), color, bone])
    }
    rings(true, n, rows)
  }

  // Irregular saddle, tabby stripes and a light underside.
  const body = [
    [-0.38, 0.413, 0, 0], [-0.345, 0.41, 0.087, 0.097], [-0.287, 0.413, 0.125, 0.14],
    [-0.228, 0.41, 0.136, 0.151], [-0.185, 0.416, 0.13, 0.142], [-0.138, 0.417, 0.118, 0.132],
    [-0.086, 0.412, 0.109, 0.128], [-0.033, 0.405, 0.114, 0.134], [0.015, 0.4, 0.123, 0.148],
    [0.076, 0.397, 0.132, 0.16], [0.123, 0.4, 0.14, 0.167], [0.207, 0.41, 0.147, 0.172],
    [0.265, 0.423, 0.132, 0.166], [0.339, 0.438, 0.095, 0.137], [0.38, 0.457, 0, 0],
  ]
  rings(false, 16, body.map(([z, y, width, height], i) => {
    const marking = (c, s) => {
      if (s < -0.7 || (z > 0.25 && s < 0.18)) return ivory
      if (cat && variant % 2 === 0) return s > 0.86 || (i % 2 === 0 && s > -0.28) ? dark : coat
      if (variant === 3 && z > -0.32 && z < 0.11 && s > c * 0.4 - 0.14) return dark
      if (!cat && variant === 0 && s > 0.07 + 13 * (z + 0.16) ** 2 - c * 0.19) return black
      return coat
    }
    return [0, y, z, width * (cat ? 0.81 : 1), height * (cat ? 0.86 : 1), marking, spine]
  }))
  const bib = (c, s) => s < -0.35 ? ivory : coat
  rings(true, 14, [
    [0, 0.328, 0.254, 0.082, 0.09, bib, spine],
    [0, 0.439, 0.276, 0.131, 0.134, bib, spine],
    [0, 0.509, 0.295, 0.119, 0.134, bib, spine, head, 0.18],
    [0, 0.578, 0.34, 0.105, 0.115, bib, spine, head, 0.52],
    [0, 0.653, 0.395, 0.101, 0.11, coat, head],
  ])
  rings(true, 16, [
    [0, 0.509, 0.306, 0.114, 0.133, dark, spine],
    [0, 0.516, 0.31, 0.133, 0.152, collar, spine],
    [0, 0.552, 0.326, 0.127, 0.144, collar, spine],
    [0, 0.557, 0.329, 0.112, 0.123, dark, spine],
  ], 0.49)
  oval(spine, brass, 0, 0.425, 0.461, 0.027, 0.03, 0.01)

  // A short, round feline face contrasts with a longer canine muzzle.
  const mask = (c, s) => s < -0.53 || (s > 0 && Math.abs(c) < 0.29) ? ivory : coat
  const nose = cat ? 0.606 : 0.695
  rings(false, 16, [
    [0, 0.638, 0.297, 0, 0, coat, head],
    [0, 0.641, 0.344, 0.108, 0.111, coat, head],
    [0, 0.641, 0.412, 0.14, 0.14, mask, head],
    [0, 0.636, 0.482, 0.146, 0.138, mask, head],
    [0, 0.626, 0.533, 0.119, 0.112, mask, head],
    [0, 0.607, 0.567, 0.084, 0.076, mask, head],
    [0, 0.594, nose - 0.015, 0.067, 0.056, ivory, head],
    [0, 0.594, nose + 0.004, 0, 0, ivory, head],
  ])
  oval(head, cat ? 0x6d3432 : black, 0, 0.617, nose, 0.037, 0.025, 0.023)
  if (!cat) {
    oval(head, dark, 0, 0.54, 0.602, 0.064, 0.024, 0.077)
    oval(head, 0xda7775, 0, 0.528, 0.657, 0.036, 0.031, 0.03)
  }
  for (const [i, side] of sides.entries()) {
    const ear = ears[i]
    if (cat) {
      const lining = (c, s) => s < -0.4 ? 0xd28373 : dark
      rings(true, 10, [
        [0.086 * side, 0.684, 0.424, 0.064, 0.046, coat, ear],
        [0.091 * side, 0.734, 0.425, 0.063, 0.045, lining, ear],
        [0.119 * side, 0.817, 0.413, 0.028, 0.022, lining, ear],
        [0.137 * side, 0.86, 0.411, 0, 0, dark, ear],
      ])
      oval(head, ivory, 0.039 * side, 0.583, 0.578, 0.046, 0.036, 0.041)
    } else {
      rings(true, 10, [
        [0.16 * side, 0.497, 0.406, 0, 0, dark, ear],
        [0.162 * side, 0.551, 0.415, 0.037, 0.051, dark, ear],
        [0.154 * side, 0.656, 0.425, 0.048, 0.079, dark, ear],
        [0.123 * side, 0.725, 0.426, 0.044, 0.062, dark, ear],
        [0.097 * side, 0.743, 0.417, 0, 0, dark, ear],
      ])
      oval(head, ivory, side * 0.078, 0.695, 0.525, 0.031, 0.013, 0.016)
    }
    oval(eyes, cat ? 0x9bc644 : dark, side * 0.074, 0.658, 0.544, 0.038, 0.034, 0.026)
    oval(eyes, black, side * 0.075, 0.658, 0.557, cat ? 0.013 : 0.023, 0.025, 0.016)
    oval(eyes, 0xffffff, side * 0.069, 0.668, 0.572, 0.007, 0.008, 0.005, 6)
  }

  // The tapered tail is one continuous surface, even where the tip curls.
  const tufts = cat ? [
    [0.435, -0.305, 0.052], [0.492, -0.396, 0.046], [0.562, -0.434, 0.044],
    [0.626, -0.45, 0.04], [0.69, -0.457, 0.037], [0.753, -0.455, 0.035],
    [0.82, -0.438, 0.034], [0.889, -0.401, 0.033], [0.93, -0.358, 0.029], [0.956, -0.335, 0.019], [0.971, -0.332, 0],
  ] : [
    [0.656, -0.764, 0], [0.631, -0.738, 0.027], [0.578, -0.651, 0.05],
    [0.54, -0.542, 0.057], [0.505, -0.464, 0.054], [0.46, -0.375, 0.049], [0.444, -0.287, 0.044],
  ]
  rings(cat, 10, tufts.map(([y, z, r], i) => [
    0, y, z, r, r, (cat ? i > 7 : i < 2) ? ivory : cat && i % 2 === 0 ? dark : coat, tail, tip,
    Math.min(1, Math.max(0, cat ? (i - 3) / 2 : (4 - i) / 2)),
  ]))
  for (const { front, hip, knee, paw } of legs) {
    const { x, z } = hip.position
    const k = z + knee.position.z
    const hock = front ? 0 : -0.038
    const w = cat ? 0.82 : 1
    rings(true, 10, [
      [x, 0.035, z, 0.03, 0.03, ivory, paw],
      [x, 0.072, z, 0.037 * w, 0.038, ivory, knee, paw, 0.5],
      [x, 0.12, (z * 2 + k) / 3 + hock, 0.038 * w, 0.04, ivory, knee],
      [x, 0.163, (z + k * 2) / 3 + hock * 0.55, 0.043 * w, 0.051, coat, knee],
      [x, 0.227, k, 0.051 * w, 0.062, coat, hip, knee, 0.5],
      [x, 0.306, (z + k) / 2, 0.069 * w, front ? 0.08 : 0.099, coat, hip],
      [x, 0.407, z, 0.081 * w, 0.107, coat, hip, spine, 0.5],
      [x, 0.487, z, 0.061 * w, 0.072, coat, spine],
      [x, 0.52, z, 0, 0, coat, spine],
    ])
    oval(paw, ivory, x, 0.032, z + 0.024, 0.049 * w, 0.032, 0.066)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// A planted paw travels backwards by the exact distance covered by the body.
// The return arc matches this velocity at lift-off and touchdown. Solve each
// elbow or knee from the target paw position and the two fixed bone lengths.
function plant(leg, cycle, stride, walk, height) {
  const { front, hip, knee, paw, thigh, shin, upper, lower, delay } = leg
  const u = cycle + delay - Math.floor(cycle + delay)
  const swing = Math.max(0, (u - 0.58) / 0.42)
  const forward = stride * walk * (0.29 - u + swing * swing * (3 - 2 * swing))
  const lift = 0.071 * walk * sin(PI * swing) ** 2
  const down = height - 0.047 - lift
  const angle = (down * down + forward * forward - thigh * thigh - shin * shin) / (2 * thigh * shin)
  const bend = (front ? -1 : 1) * Math.acos(Math.min(1, Math.max(-1, angle)))
  const joint = Math.atan2(-forward, down) - Math.atan2(shin * sin(bend), thigh + shin * cos(bend))
  hip.rotation.x = joint - upper
  knee.rotation.x = bend + upper - lower
  paw.rotation.x = -hip.rotation.x - knee.rotation.x
}

export function streetPet(kind, variant = 0) {
  const cat = kind === 'cat'
  const joints = rig(cat)
  const { bones, spine, head, eyes, ears, tail, tip, legs } = joints
  const key = kind + variant
  if (!skins.has(key)) skins.set(key, skin(kind, variant, joints))
  const pet = new T.SkinnedMesh(skins.get(key), fur)
  pet.name = 'street-' + kind
  pet.add(spine)
  pet.bind(new T.Skeleton(bones))
  pet.castShadow = pet.receiveShadow = true
  pet.boundingSphere = new T.Sphere(new T.Vector3(0, 0.45, 0), 0.95)
  const size = cat ? 0.68 : 1
  pet.scale.setScalar(size)
  const stride = cat ? 0.57 : 0.59
  pet.animate = (t, distance, walk) => {
    const cycle = distance / (stride * size), phase = cycle * 2 * PI
    const clock = t + 1.71 * variant
    const breath = sin(2.8 * clock)
    const bob = cos(phase * 2) * walk
    spine.position.y = 0.417 + 0.003 * breath + 0.008 * bob - 0.03 * walk
    for (const leg of legs) plant(leg, cycle, stride, walk, spine.position.y)
    eyes.scale.y = 1 - 0.91 * Math.max(0, sin(clock * 1.57)) ** 129
    const glance = sin(1.47 * clock) * (0.34 - 0.27 * walk)
    head.rotation.set(0.054 * breath + 0.043 * bob, glance, 0.083 * cos(1.11 * clock))
    for (let i = 0; i < ears.length; i++) {
      const twitch = Math.max(0, sin(3.43 * clock + 1.9 * i)) ** 16
      ears[i].rotation.x = cat ? -0.23 * twitch : 0.21 * bob + 0.08 * twitch
      ears[i].rotation.z = sides[i] * (cat ? -0.14 * twitch : 0.05 + 0.12 * walk * sin(phase * 2))
    }
    tail.rotation.set(0.091 * sin(2.61 * clock), cat ? 0 : 0.54 * sin(7.7 * clock), cat ? 0.28 * sin(2.1 * clock) : 0)
    tip.rotation.set(0.18 * cos(3.16 * clock), cat ? 0 : 0.21 * sin(7.7 * clock - 0.83), cat ? 0.27 * sin(2.1 * clock - 0.91) : 0)
  }
  pet.animate(0, 0, 0)
  return pet
}
