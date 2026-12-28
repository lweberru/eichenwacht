import * as T from './vendor/three.module.min.js'
import { mergeGeometries } from './vendor/BufferGeometryUtils.js'

// Standalone inspection pieces. No game state, texture fetches or persistent
// caches. Every resource belongs to the returned model.
const brass = 0xe9b35f,
  gold = 0xffce62,
  steel = 0xa2c3d6,
  dark = 0x352329
const leather = 0x914728,
  oak = 0x995831,
  leaf = 0x478352,
  paper = 0xeaceaa
const { PI, sin, cos } = Math
const liquids = {
  emberSalt: 0xff7629, stormSalt: 0xac87ff, frostSalt: 0x7ae2ff, lifeEssence: 0x56e5a1,
  potion: 0xef2b48,
  mana: 0x428dfa,
  energy: 0x64bf48,
  swiftness: 0x25c9ca,
  ironhide: 0x7991a8,
  might: 0xf39028,
  renewal: 0x6cf8aa,
  insight: 0x9b69f2,
  bloodEssence: 0x990c2c,
  poisonTip: 0x88ca16,
  weaponOil: 0xffbe38,
  dew: 0x8de8ff,
}
const petals = {
  herb: 0xfef5bc,
  nettle: 0xb7d8c3,
  sunleaf: 0xffb728,
  bell: 0x96a6ff,
  ember: 0xf45530,
  lotus: 0xb280ff,
  lily: 0xc3eeff,
  rose: 0xf67496,
  grain: 0xf3c366,
}
const seals = {
  spring: 0x68d25f,
  bolt: 0xf8cf45,
  burst: 0xee582b,
  drain: 0xb22753,
  chain: 0x785be0,
  blizzard: 0x74ccfe,
  meteor: 0xeb7435,
  trap: 0x876951,
  hail: 0x217bc4,
  meteors: 0xf03832,
}
const volumes = [10, 12, 16, 17, 20, 21, 22, 23, 24, 25]

// Bake the little parts into one indexed mesh per finish. A book with gilt
// tooling, a leather binding, pages and bookmark still costs only two draws.
function bake(group) {
  const finishes = new Map()
  for (const mesh of group.children) {
    const { geometry, material } = mesh
    mesh.updateMatrix()
    geometry.applyMatrix4(mesh.matrix)
    const { position, color } = geometry.attributes
    if (!geometry.index) geometry.setIndex(Array.from({ length: position.count }, (_, i) => i))
    geometry.deleteAttribute('uv')
    if (!color) {
      const tint = new T.BufferAttribute(new Float32Array(position.count * 3), 3)
      const { r, g, b } = material.color
      for (let i = 0; i < position.count; i++) {
        const level = 0.8 + position.getY(i) * 0.37
        tint.setXYZ(i, r * level, g * level, b * level)
      }
      geometry.setAttribute('color', tint)
    }
    const key = material.roughness
    if (!finishes.has(key)) finishes.set(key, { material, pieces: [] })
    finishes.get(key).pieces.push(geometry)
  }
  group.clear()
  for (const { material, pieces } of finishes.values()) {
    material.vertexColors = true
    material.color.setScalar(1)
    group.add(new T.Mesh(mergeGeometries(pieces), material))
  }
  return group
}

function crust(round) {
  const dough = new T.SphereGeometry(1, 88, 48)
  const pos = dough.attributes.position
  const colors = new T.BufferAttribute(new Float32Array(pos.count * 3), 3)
  const toasted = new T.Color(0xab521b),
    crumb = new T.Color(0xfdd48d),
    tint = new T.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const score = Math.abs(Math.sin((x + 0.22 * z) * 6.9))
    const cut = (1 - T.MathUtils.smoothstep(score, 0, 0.66)) * T.MathUtils.smoothstep(y, 0.54, 0.82)
    const grain = sin(127 * x + 52 * y + 95 * z)
    pos.setXYZ(
      i,
      x * 0.54,
      Math.max(-0.15, y * 0.296 - cut * 0.044 + 0.004 * grain),
      z * (round ? 0.445 : 0.283),
    )
    tint
      .copy(toasted)
      .lerp(crumb, cut)
      .multiplyScalar(0.9 + 0.13 * grain)
    colors.setXYZ(i, tint.r, tint.g, tint.b)
  }
  dough.setAttribute('color', colors)
  dough.computeVertexNormals()
  return dough
}

export function propBuilder(id) {
  const group = new T.Group()
  group.name = id
  const materials = new Map()
  function part(geometry, color, x, y, z) {
    if (!materials.has(color)) {
      const metallic = [brass, gold, steel].includes(color)
      materials.set(
        color,
        new T.MeshStandardMaterial({
          color,
          metalness: metallic ? 0.48 : 0.06,
          roughness: metallic ? 0.31 : 0.57,
        }),
      )
    }
    const mesh = new T.Mesh(geometry, materials.get(color))
    mesh.position.set(x, y, z)
    group.add(mesh)
    return mesh
  }
  function box(color, x, y, z, w, h, d, angle = 0) {
    const mesh = part(new T.BoxGeometry(w, h, d), color, x, y, z)
    mesh.rotation.z = angle
    return mesh
  }
  function oval(color, x, y, z, w, h, d, angle = 0) {
    const mesh = part(new T.SphereGeometry(1, 16, 10), color, x, y, z)
    mesh.scale.set(w, h, d)
    mesh.rotation.z = angle
    return mesh
  }
  function rod(color, x, y, z, r, h, angle = 0, top = r) {
    const mesh = part(new T.CylinderGeometry(top, r, h, 20), color, x, y, z)
    mesh.rotation.z = angle
    return mesh
  }
  function ring(color, x, y, z, r, t, horizontal = false) {
    const loop = part(new T.TorusGeometry(r, t, 8, 36), color, x, y, z)
    if (horizontal) loop.rotation.x = PI / 2
    return loop
  }
  function gem(color, x, y, z, w, h, d, angle = 0) {
    const jewel = part(new T.OctahedronGeometry(1), color, x, y, z)
    jewel.scale.set(w, h, d)
    jewel.rotation.z = angle
    return jewel
  }
  return { group, part, box, oval, rod, ring, gem, finish: () => bake(group) }
}

export function treasure(id) {
  if (typeof id !== 'string') return
  const { group, part, box, oval, rod, ring, gem, finish } = propBuilder(id)
  function badge(color, z, n) {
    ring(brass, 0, 0, z, 0.22, 0.016)
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n
      gem(gold, -0.127 * sin(a), 0.127 * cos(a), z, 0.036, 0.092, 0.031, a)
    }
    gem(color, 0, 0, z, 0.083, 0.096, 0.055)
  }
  const manual = id === 'masterManual' ? ['', 'F', '12'] : /^manual([NF])(\d+)$/.exec(id)
  if (manual && volumes.includes(+manual[2])) {
    const hunter = manual[1] === 'F'
    const index = volumes.indexOf(+manual[2])
    const level = index === 9 ? 3 : index >= 4 ? 2 : 1
    const hide = (hunter ? [0x32745b, 0x195954, 0x163754] : [0x983f2e, 0x77233e, 0x382344])[level - 1]
    box(paper, 0, 0, 0, 0.8, 1.08, 0.22)
    for (const side of [-1, 1]) {
      box(hide, 0, 0, side * 0.134, 0.89, 1.16, 0.055)
      box(brass, 0.033, side * 0.515, 0.165, 0.72, 0.014, 0.012)
      box(brass, 0.033 + side * 0.35, 0, 0.165, 0.014, 1.02, 0.012)
      for (const x of [-0.31, 0.38]) box(gold, x, side * 0.5, 0.173, 0.072, 0.072, 0.016, PI / 4)
      for (const y of [0.29, 0.48]) rod(brass, -0.395, y * side, 0, 0.174, 0.031)
    }
    rod(hide, -0.395, 0, 0, 0.166, 1.16)
    box(hunter ? 0xc6de94 : 0xe79860, 0.24, -0.55, 0, 0.079, 0.29, 0.021)
    badge(hunter ? 0x4eedbe : 0xff604a, 0.18, index + 3)
    for (let i = 0; i < level; i++) box(gold, (i - (level - 1) / 2) * 0.064, -0.38, 0.17, 0.031, 0.11, 0.023)
    box(gold, 0, 0.37, 0.17, 0.22, 0.026, 0.022)
    gem(gold, 0, 0.37, 0.17, 0.057, 0.07, 0.035)
  } else if (id === 'parchment' || (id.startsWith('scroll_') && Object.hasOwn(seals, id.slice(7)))) {
    const wax = seals[id.slice(7)] || leather
    rod(paper, 0, 0, 0, 0.214, 1.2)
    for (const side of [-1, 1]) {
      rod(brass, 0, side * 0.56, 0, 0.222, 0.027)
      rod(dark, 0, side * 0.602, 0, 0.146, 0.01)
      box(wax, side * 0.07, -0.18, 0.224, 0.077, 0.33, 0.016, side * 0.3)
    }
    rod(wax, 0, 0, 0, 0.222, 0.115)
    oval(wax, 0, 0, 0.239, 0.156, 0.152, 0.046)
    ring(brass, 0, 0, 0.276, 0.116, 0.012)
    gem(gold, 0, 0, 0.287, 0.054, 0.09, 0.022)
  } else if (Object.hasOwn(liquids, id)) {
    const tone = liquids[id]
    const slim = ['weaponOil', 'bloodEssence', 'dew', 'poisonTip'].includes(id)
    const r = slim ? 0.274 : 0.403
    const glass = oval(tone, 0, -0.132, 0, r, 0.414, r)
    glass.material.roughness = 0.16
    rod(steel, 0, 0.28, 0, 0.166, 0.27, 0, 0.127)
    rod(brass, 0, 0.404, 0, 0.186, 0.088)
    rod(oak, 0, 0.49, 0, 0.117, 0.128, 0, 0.136)
    ring(brass, 0, -0.478, 0, r * 0.55, 0.037, true)
    ring(gold, 0, 0.168, 0, r * 0.688, 0.024, true)
    ring(brass, 0, -0.13, r, 0.122, 0.02)
    gem(paper, 0, -0.13, r, 0.073, 0.125, 0.035)
    oval(0xfffaff, -0.34 * r, 0.041, 0.837 * r, 0.026, 0.076, 0.016, -0.35)
  } else if (Object.hasOwn(petals, id)) {
    const color = petals[id]
    for (const s of [-1, 0, 1]) {
      const angle = -s * 0.26
      rod(leaf, 0, -0.12, 0, 0.021, 1.08, angle)
      const x = -0.52 * sin(angle),
        y = 0.39 - Math.abs(s) * 0.116
      for (const side of [-1, 1])
        oval(s === 0 ? 0x69ac58 : leaf, x + 0.07 * side, y - 0.25, 0.018, 0.048, 0.157, 0.021, -side * 0.63)
      if (id === 'grain' || id === 'nettle') {
        for (let i = 0; i < 6; i++)
          oval(color, x + (-1) ** i * 0.037, y + (i - 3) * 0.044, 0, 0.039, 0.088, 0.039, (-1) ** i * -0.53)
      } else {
        const n = id === 'lotus' ? 8 : id === 'lily' ? 6 : 5
        for (let i = 0; i < n; i++) {
          const a = (i * 2 * PI) / n
          oval(color, x - 0.084 * sin(a), y + 0.084 * cos(a), 0.01, 0.054, 0.094, 0.039, a)
        }
        oval(gold, x, y, 0.052, 0.054, 0.054, 0.036)
      }
    }
    rod(leather, 0, -0.12, 0, 0.065, 0.106)
  } else {
    switch (id) {
      case 'wood':
      case 'leather':
      case 'bandage':
      case 'leatherWrap':
      case 'huntingCord': {
        const wood = id === 'wood',
          wrap = id === 'bandage',
          cord = id === 'huntingCord'
        for (const [x, y] of wood
          ? [
              [-0.2, -0.14],
              [0.2, -0.14],
              [0, 0.21],
            ]
          : [[0, 0]]) {
          const radius = wood ? 0.204 : 0.326
          const height = wood || id === 'leather' ? 1.25 : 0.67
          rod(wood ? oak : wrap ? paper : leather, x, y, 0, radius, height).rotation.x = PI / 2
          for (const s of [-1, 1]) {
            const z = (s * height) / 2
            rod(wood ? 0xe8a95f : dark, x, y, z, radius * 0.8, 0.009).rotation.x = PI / 2
            ring(wood ? oak : wrap ? paper : leather, x, y, z + s * 0.007, radius * 0.51, 0.026)
            ring(wood ? dark : brass, x, y, z * 0.65, radius, 0.021)
          }
          if (cord) for (let i = -5; i <= 5; i++) ring(0xcd9863, x, y, i * 0.06, radius, 0.032)
        }
        group.rotation.y = 1
        break
      }
      case 'fish':
        oval(0x539293, 0, 0, 0, 0.52, 0.211, 0.139)
        oval(0xb7d2c2, 0, -0.056, 0, 0.463, 0.17, 0.137)
        for (const s of [-1, 1]) {
          gem(0xc18049, 0.5, s * 0.089, 0, 0.215, 0.096, 0.046, s * 0.58)
          oval(dark, -0.35, 0.045, s * 0.107, 0.04, 0.04, 0.018)
          gem(steel, 0, -0.083, s * 0.14, 0.135, 0.053, 0.029, -0.45)
        }
        gem(leaf, 0.11, 0.2, 0, 0.156, 0.113, 0.035)
        break
      case 'loaf':
      case 'bread':
        part(crust(id === 'loaf'), oak, 0, 0, 0)
        group.rotation.x = 0.57
        break
      case 'roast':
      case 'meat':
        rod(paper, 0.27, 0, 0, 0.077, 0.55, PI / 2)
        if (id === 'roast')
          for (const x of [-0.286, -0.129, 0.028])
            ring(0x69280e, x, 0, 0, 0.296 - (x + 0.135) ** 2 * 0.81, 0.012).rotation.y = PI / 2
        for (const s of [-1, 1]) oval(paper, 0.56, s * 0.068, 0, 0.082, 0.084, 0.087)
        oval(id === 'roast' ? 0xb6561b : 0xc83642, -0.14, 0, 0, 0.45, 0.295, 0.297)
        break
      case 'gold':
        for (let i = 0; i < 7; i++) {
          const x = 0.04 * sin(i * 3),
            y = i * 0.076 - 0.24
          rod(gold, x, y, 0, 0.34, 0.069)
          ring(brass, x, y + 0.034, 0, 0.273, 0.016, true)
        }
        gem(brass, 0, 0.256, 0, 0.14, 0.024, 0.22)
        group.rotation.x = 0.45
        break
      case 'chest':
        box(dark, 0, 0, 0, 0.97, 0.56, 0.62)
        for (let i = 0; i < 3; i++) box(i % 2 ? oak : 0xab652d, 0, i * 0.145 - 0.217, 0, 1, 0.138, 0.64)
        for (const x of [-0.38, 0.38])
          for (const y of [-0.21, 0.21])
            for (const z of [-0.351, 0.351]) oval(dark, x, y, z, 0.029, 0.029, 0.017)
        box(leather, 0, 0.23, 0, 1.04, 0.2, 0.66)
        for (const x of [-0.38, 0.38]) box(brass, x, 0.012, 0, 0.092, 0.657, 0.694)
        box(brass, 0, 0.072, 0.349, 0.17, 0.218, 0.033)
        box(dark, 0, 0.06, 0.366, 0.039, 0.081, 0.014)
        break
      case 'arrow':
      case 'fireTip':
      case 'masterTip':
      case 'torch':
      case 'flute':
      case 'lockpick': {
        const full = ['arrow', 'torch', 'flute', 'lockpick'].includes(id)
        const r = id === 'flute' ? 0.087 : id === 'torch' ? 0.067 : 0.025
        rod(id === 'lockpick' ? steel : oak, 0, full ? -0.12 : -0.17, 0, r, full ? 1.12 : 0.3)
        if (id === 'lockpick') {
          ring(brass, 0, -0.617, 0, 0.128, 0.031)
          rod(steel, 0.061, 0.488, 0, r, 0.183, -0.75)
        } else if (id === 'torch') {
          rod(dark, 0, 0.356, 0, 0.118, 0.23, 0, 0.153)
          for (let i = 0; i < 6; i++)
            gem(
              i % 2 ? 0xff8222 : gold,
              0.06 * cos(i),
              0.57,
              0.06 * sin(i),
              0.095,
              i % 2 ? 0.26 : 0.17,
              0.113,
              0.16 * sin(i),
            )
        } else if (id === 'flute') {
          for (let i = 0; i < 7; i++) oval(dark, 0, 0.14 - i * 0.102, r, 0.027, 0.027, 0.008)
          for (const y of [-0.631, 0.32, 0.22]) rod(brass, 0, y, 0, 0.096, 0.033)
        } else {
          gem(
            id === 'fireTip' ? 0xfd6123 : steel,
            0,
            full ? 0.512 : 0.106,
            0,
            full ? 0.08 : 0.18,
            full ? 0.173 : 0.32,
            0.05,
          )
          if (full) for (const s of [-1, 1]) gem(paper, s * 0.047, -0.537, 0, 0.043, 0.145, 0.021, -s * 0.37)
          rod(brass, 0, full ? 0.36 : -0.192, 0, 0.044, 0.083)
        }
        group.rotation.z = -0.6
        break
      }
      case 'lute':
        oval(oak, 0, -0.23, 0, 0.334, 0.412, 0.215)
        oval(0xecac5c, 0, -0.23, 0.109, 0.301, 0.361, 0.115)
        box(dark, 0, 0.31, 0.124, 0.119, 0.681, 0.152)
        oval(dark, 0, -0.155, 0.222, 0.082, 0.082, 0.012)
        for (let i = -2; i <= 2; i++) {
          box(paper, i * 0.019, 0.081, 0.233, 0.005, 1.008, 0.005)
          box(brass, 0, 0.48 + i * 0.035, 0.143, 0.219, 0.017, 0.024)
        }
        box(leather, 0, -0.423, 0.211, 0.206, 0.051, 0.062)
        break
      case 'rune':
      case 'runeSteel':
        if (id === 'rune') oval(0x44567c, 0, 0, 0, 0.405, 0.524, 0.151)
        else box(steel, 0, 0, 0, 0.664, 1, 0.296)
        badge(0x65efef, 0.153, 8)
        break
      case 'powerBalm':
      case 'shadowDust':
      case 'battlePowder':
        rod(0x704132, 0, -0.061, 0, 0.33, 0.431, 0, 0.391)
        ring(brass, 0, 0.16, 0, 0.385, 0.036, true)
        ring(brass, 0, -0.256, 0, 0.332, 0.026, true)
        oval(
          id === 'powerBalm' ? 0x9db948 : id === 'shadowDust' ? 0x664b9f : 0xcb5a29,
          0,
          0.155,
          0,
          0.36,
          0.112,
          0.36,
        )
        group.rotation.x = 0.47
        break
      case 'root':
        for (const s of [-1, 0, 1]) {
          rod(0xa73438, s * 0.125, -0.063, 0, 0.018, 0.813, s * 0.25, 0.108)
          oval(leaf, s * 0.125, 0.388, 0.018, 0.072, 0.185, 0.031, -s * 0.94)
          for (const y of [-0.03, 0.06, 0.15])
            rod(0x632431, s * (0.105 - y * 0.24), y, 0, 0.083 + y * 0.106, 0.015, s * 0.25)
        }
        rod(oak, 0, 0.27, 0, 0.198, 0.071)
        break
      case 'moss':
        for (let i = 0; i < 18; i++) {
          const a = i * 2.39
          const x = 0.091 * Math.sqrt(i) * cos(a),
            z = 0.076 * Math.sqrt(i) * sin(a)
          oval([0x719f4c, 0x457647, 0x8db446][i % 3], x, 0.106 - 0.007 * i, z, 0.147, 0.132, 0.143)
          gem(leaf, x, 0.19 - 0.007 * i, z, 0.027, 0.121, 0.031, 0.48 * sin(a))
        }
        oval(dark, 0, -0.067, 0, 0.416, 0.119, 0.362)
        group.rotation.x = 0.43
        break
      case 'ore':
      case 'resin':
        for (let i = 0; i < 8; i++) {
          const tone = (id === 'ore' ? [0x544d4f, 0x363744, 0x707684] : [0xfca333, 0xd66e17, 0xe68818])[i % 3]
          const lump = part(
            new T.DodecahedronGeometry(0.223),
            tone,
            0.27 * cos(i * 2),
            0.138 * sin(i * 3),
            0.205 * sin(i * 2),
          )
          lump.rotation.z = i * 0.15
          if (id === 'ore') {
            lump.scale.y = 0.83
            for (const z of [-0.105, 0.12])
              gem(
                i % 2 ? steel : 0xb8693e,
                lump.position.x,
                lump.position.y + 0.104,
                lump.position.z + z,
                0.156,
                0.081,
                0.092,
                0.58,
              )
          } else {
            lump.material.roughness = 0.17
            lump.scale.y = 1.2
          }
        }
        break
      case 'ruby':
      case 'shard':
      case 'core':
        if (id === 'core') ring(brass, 0, 0, 0, 0.377, 0.046)
        {
          const tone = id === 'ruby' ? 0xef2858 : id === 'shard' ? 0x7dc7ff : 0x79f0de
          const radius = id === 'shard' ? 0.181 : 0.355
          const profile =
            id === 'shard'
              ? [
                  [0, -0.58],
                  [radius, -0.285],
                  [radius, 0.292],
                  [0, 0.558],
                ]
              : [
                  [0, -0.368],
                  [radius, 0.067],
                  [radius, 0.125],
                  [radius * 0.56, 0.303],
                  [0, 0.303],
                ]
          const cut = new T.LatheGeometry(
            profile.map(([r, y]) => new T.Vector2(r, y)),
            8,
          ).toNonIndexed()
          cut.computeVertexNormals()
          const stone = part(cut, tone, 0, 0, 0)
          stone.material.roughness = 0.13
          stone.rotation.z = -0.28
          group.rotation.x = 0.32
        }

        break
      default:
        return
    }
  }
  return finish()
}
