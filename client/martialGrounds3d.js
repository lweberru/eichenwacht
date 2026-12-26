import * as T from './vendor/three.module.min.js'
import { ornament } from './avatarRegalia.js'

// The trial uses existing clothed character rigs, including the resident
// greeting and speech poses. No trial character enters the regular NPC pool.
export const instructorStyles = {
  tharion: {
    color: 3, hat: 'band', cloth: 0x653324,
    kit: { look: { gender: 0, race: 2, hair: 1, skin: 1 }, outfit: 2, accessories: 'amulet3,cloak',
      weapon: 'magic', weaponTier: 3, weaponRune: 'focus', armorTier: 2 },
  },
  sivra: {
    color: 1, hat: 'feather', cloth: 0x296062,
    kit: { look: { gender: 1, race: 0, hair: 2, skin: 1 }, outfit: 2, accessories: 'amulet1,cloak',
      weapon: 'magic', weaponTier: 1, weaponRune: 'frost' },
  },
  taron: {
    color: 3, hat: 'feather', cloth: 0x383975,
    kit: { look: { gender: 0, race: 0, hair: 1, skin: 2 }, outfit: 2, accessories: 'amulet1,cloak',
      weapon: 'wrestle', armorTier: 3 },
  },
  garrik: {
    color: 2, hat: 'band', cloth: 0x9c3626,
    kit: { look: { gender: 0, race: 0, hair: 3, skin: 1 }, outfit: 2, accessories: 'cloak',
      weapon: 'blade', weaponTier: 2, shieldTier: 2, armorTier: 2 },
  },
  elara: {
    color: 4, hat: 'feather', cloth: 0x217456,
    kit: { look: { gender: 1, race: 1, hair: 1, skin: 0 }, outfit: 2, accessories: 'amulet1,cloak',
      weapon: 'archery', weaponTier: 2 },
  },
}

const wood = 0x93542b, dark = 0x542c20, straw = 0xd89540, linen = 0xffe6ad
const iron = 0x3c4658, steel = 0xb7d7e6, brass = 0xdba751, red = 0xb0221e, teal = 0x186354
const { sin, cos, PI } = Math
const surface = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.79, side: T.DoubleSide })

// Two cached meshes per station. The equipment stays on the ground while
// only the padded post or the target board moves in response to a hit.
function build(key, draw) {
  const mesh = ornament('practice-' + key, () => {
    const parts = []
    const add = (c, g, x, y, z) => parts.push([g.translate(x, y, z), c])
    const box = (c, x, y, z, w, h, d, tilt = 0) =>
      add(c, new T.BoxGeometry(w, h, d).rotateZ(tilt), x, y, z)
    const barrel = (c, x, y, z, top, bottom, height, sides = 12) =>
      add(c, new T.CylinderGeometry(top, bottom, height, sides), x, y, z)
    const disc = (c, x, y, z, r, depth) =>
      add(c, new T.CylinderGeometry(r, r, depth, 32).rotateX(PI / 2), x, y, z)
    const orb = (c, x, y, z, w, h, d) =>
      add(c, new T.SphereGeometry(1, 12, 8).scale(w, h, d), x, y, z)
    draw({ add, box, barrel, disc, orb })
    return parts
  })
  mesh.material = surface
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

function armory({ add, box, barrel, disc, orb }) {
  for (const turn of [-1, 1]) {
    add(wood, new T.BoxGeometry(1.15, 0.15, 0.16).rotateY(turn * PI / 4), 0, 0.085, 0)
    const x = 1.75 + turn * 0.66
    box(dark, x, 0.1, 0, 0.19, 0.18, 0.73)
    box(wood, x, 0.72, 0, 0.12, 1.35, 0.12)
    box(brass, x, 1.31, 0, 0.14, 0.055, 0.14)
  }
  barrel(iron, 0, 0.24, 0, 0.155, 0.18, 0.26)
  for (const y of [0.24, 0.94]) box(wood, 1.75, y, -0.02, 1.53, 0.16, 0.12)
  for (const x of [1.32, 1.59, 1.86]) {
    const y = x === 1.59 ? 1.23 : 1.07
    box(steel, x, y / 2 + 0.1, 0.085, 0.083, y - 0.2, 0.035)
    box(iron, x, y / 2 + 0.1, 0.105, 0.014, y - 0.2, 0.006)
    box(brass, x, y, 0.085, 0.24, 0.05, 0.062)
    barrel(dark, x, y + 0.14, 0.085, 0.031, 0.036, 0.24)
    orb(brass, x, y + 0.27, 0.085, 0.052, 0.055, 0.052)
  }
  disc(iron, 2.2, 0.63, 0.16, 0.42, 0.12)
  disc(brass, 2.2, 0.63, 0.23, 0.39, 0.03)
  disc(red, 2.2, 0.63, 0.25, 0.35, 0.03)
  orb(steel, 2.2, 0.63, 0.27, 0.145, 0.145, 0.09)
}

function pedestal({add,barrel}) {
  barrel(iron, 0, .08, 0, .55, .63, .16, 16)
  barrel(brass, 0, .17, 0, .53, .56, .04, 16)
  barrel(teal, 0, .21, 0, .42, .51, .06, 16)
  for (let i=0; i<8; i++) {
    const a = i*PI/4
    add(0x70ffde, new T.OctahedronGeometry(.065).scale(1,1.8,1), .47*cos(a), .25, .47*sin(a))
  }
}

function dummy({ add, box, barrel, disc, orb }, magic = false) {
  const paint = magic ? teal : red
  if (magic) {
    for (const sign of [-1,1]) {
      box(brass, sign*.19, 2.08, 0, .048, .32, .06, -sign*.54)
      add(0x7affef, new T.OctahedronGeometry(.085).scale(1,2,1), sign*.82, 1.24, 0)
    }
    add(brass, new T.TorusGeometry(.23,.023,6,24),0,1.225,.345)
  }
  barrel(wood, 0, 0.72, 0, 0.095, 0.12, 1.42)
  box(wood, 0, 1.43, 0, 1.7, 0.12, 0.14)
  for (const sign of [-1, 1]) {
    orb(straw, sign * 0.58, 1.43, 0, 0.24, 0.116, 0.12)
    for (const dx of [0, 0.14]) box(dark, sign * (0.54 + dx), 1.43, 0, 0.04, 0.226, 0.225)
    box(iron, sign * 0.825, 1.43, 0, 0.065, 0.147, 0.167)
  }
  barrel(straw, 0, 1.185, 0, 0.345, 0.246, 0.78)
  for (const y of [0.86, 0.93, 1.48]) {
    add(dark, new T.TorusGeometry(0.255 + (y - 0.86) * 0.126, 0.025, 6, 18).rotateX(PI / 2), 0, y, 0)
  }
  disc(paint, 0, 1.225, 0.297, 0.212, 0.08)
  disc(linen, 0, 1.225, 0.342, 0.143, 0.02)
  disc(magic ? 0x37ffe4 : paint, 0, 1.225, 0.358, 0.067, 0.02)
  barrel(paint, 0, 1.593, 0, 0.245, 0.262, 0.118)
  orb(linen, 0, 1.815, 0, 0.218, 0.244, 0.207)
  box(dark, 0, 1.817, 0.196, 0.23, 0.039, 0.029)
  orb(iron, 0, 1.924, 0, 0.25, 0.19, 0.23)
  barrel(brass, 0, 1.887, 0, 0.25, 0.271, 0.048)
  box(iron, 0, 1.797, 0.227, 0.037, 0.158, 0.032)
}

function bowStand({ add, box, barrel, disc }) {
  for (const sign of [-1, 1]) {
    box(wood, sign * 0.395, 0.83, -0.11, 0.115, 1.76, 0.13, sign * 0.275)
    box(dark, sign * 0.597, 0.06, -0.11, 0.23, 0.12, 0.64)
  }
  box(dark, 0, 0.44, -0.12, 1.17, 0.095, 0.1)
  disc(iron, 0, 1.34, -0.115, 0.116, 0.22)
  for (const sign of [-1, 1]) {
    const x = sign * 1.04
    barrel(dark, x, 0.32, 0, 0.165, 0.116, 0.64)
    for (const y of [0.04, 0.565, 0.635]) barrel(brass, x, y, 0, 0.13 + y * 0.08, 0.13 + y * 0.08, 0.036)
    for (let i = 0; i < 6; i++) {
      const tilt = (i - 2.5) * 0.075, y = 0.96 + 0.07 * cos(i * 5), z = 0.085 * sin(i * 3.8)
      box(straw, x - sin(tilt) * 0.7, 0.7, z, 0.019, 0.79, 0.019, tilt)
      const vane = new T.OctahedronGeometry(1).scale(0.041, 0.127, 0.035).rotateZ(tilt)
      add(i % 2 ? red : linen, vane, x - sin(tilt) * y, y, z)
    }
  }
}

function bullseye({ add, disc }) {
  disc(wood, 0, 1.34, 0, 0.711, 0.145)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      add(i === 1 ? wood : straw, new T.TorusGeometry(0.695 - i * 0.037, 0.021, 5, 36), 0, 1.34, side * 0.076)
    const rings = [teal, linen, red, linen, red, brass]
    rings.forEach((color, i) => disc(color, 0, 1.34, side * (0.082 + i * 0.006), 0.607 - 0.106 * i, 0.012))
  }
}

const crystal = new T.OctahedronGeometry(.13).scale(.82,1.55,.82)
const glow = new T.MeshBasicMaterial({color:0x74ffec})
export function practiceModel(o) {
  const ranged = o.group === 'ranged'
  const root = new T.Group()
  const key = o.runeDummy ? 'rune' : o.id
  const target = build(key, ranged ? bullseye : parts => dummy(parts, o.runeDummy))
  const pivot = ranged ? 1.34 : 0.3
  const joint = new T.Group()
  joint.position.y = pivot
  target.position.y = -pivot
  joint.add(target)
  root.add(build(key + '-stand', o.runeDummy ? pedestal : ranged ? bowStand : armory), joint)
  const gem = o.runeDummy && new T.Mesh(crystal,glow)
  if (gem) joint.add(gem)
  root.rotation.y = o.a
  root.markHeight = 2.4
  root.kick = (age, clock = 0) => {
    const decay = age > 0 && age < 0.72 ? sin(age * 19) * Math.exp(-5 * age) : 0
    if (gem) {
      gem.position.y = 2.4 - pivot + sin(clock * .003)*.052
      gem.rotation.y = clock*.002
      gem.scale.setScalar(1+Math.abs(decay)*.85)
    }
    joint.rotation.x = decay * (ranged ? -0.25 : -0.13)
  }
  return root
}
