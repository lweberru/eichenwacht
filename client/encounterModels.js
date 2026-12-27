import * as T from './vendor/three.module.min.js'
import { hero, classicAnimal } from './models.js'

// One set of small reusable primitives. Only active, nearby objects have a scene node.
const cube = new T.BoxGeometry(),
  ring = new T.TorusGeometry(1, 0.125, 6, 18),
  gem = new T.OctahedronGeometry()
const materials = new Map()
const brass = 0xe6a43b,
  iron = 0x465269,
  oak = 0x86441f,
  jade = 0x2fd3ab
export function encounterModel(o) {
  const root = new T.Group()
  const add = (geo, c, x, y, z, w, h, d, rx = 0, rz = 0) => {
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: 0.65,
          metalness: c === brass || c === iron ? 0.45 : 0.06,
          emissive: c === jade ? 0x147e77 : 0,
        }),
      )
    const part = new T.Mesh(geo, materials.get(c))
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    part.rotation.set(rx, 0, rz)
    root.add(part)
    return part
  }
  const box = (...args) => add(cube, ...args)
  const wheel = (x, y, z, rx = 0) => {
    add(ring, oak, x, y, z, 0.45, 0.45, 0.45, rx)
    for (let i = 0; i < 3; i++) box(brass, x, y, z, 0.055, 0.87, 0.06, rx, (i * Math.PI) / 3)
    box(iron, x, y, z, 0.14, 0.14, 0.14)
  }
  let figure, fire
  switch (o.part) {
    case 'guide':
    case 'sender':
    case 'recipient':
    case 'captive':
      figure = hero(
        'npc',
        o.index + 1,
        'wrestle',
        { guide: 'senn', sender: 'kuno', recipient: 'jorik', captive: 'lene' }[o.part],
      )
      root.add(figure)
      if (o.part === 'captive') {
        box(oak, -0.63, 0.65, 0, 0.19, 1.35, 0.2)
        for (let i = 0; i < 7; i++)
          add(ring, iron, -0.62 + i * 0.08, 0.22 + 0.045 * Math.cos(i), 0.06, 0.08, 0.063, 0.08, i % 2)
        add(ring, brass, -0.15, 0.22, 0.06, 0.16, 0.16, 0.16, Math.PI / 2)
      }
      break
    case 'hurt':
    case 'fox':
      figure = classicAnimal('fox')
      root.add(figure)
      if (o.part === 'hurt') {
        figure.rotation.z = 0.92
        figure.position.y = 0.12
      }
      break
    case 'rim':
      wheel(0, 0.52, 0)
      break
    case 'cart':
      for (let i = -1; i <= 1; i++) box(oak, i * 0.38, 0.7, 0, 0.365, 0.13, 1.18)
      for (const s of [-1, 1]) {
        box(oak, s * 0.52, 0.91, 0, 0.1, 0.4, 1.2)
        box(oak, s * 0.38, 0.62, 0.9, 0.09, 0.09, 1.5)
      }
      wheel(0, 0.5, -0.65)
      break
    case 'axle':
      box(oak, 0, 0.22, 0, 1.56, 0.14, 0.14)
      for (const s of [-1, 1]) box(iron, s * 0.62, 0.22, 0, 0.15, 0.23, 0.23)
      break
    case 'leaf':
      for (let i = -2; i < 3; i++) add(gem, 0x52af59, i * 0.1, 0.29, 0, 0.11, 0.39, 0.09, 0, -i * 0.45)
      add(gem, 0xc086fe, 0, 0.69, 0, 0.18, 0.2, 0.17)
      break
    case 'print':
      for (const s of [-1, 1]) add(gem, oak, s * 0.14, 0.12, s * 0.22, 0.13, 0.06, 0.26)
      break
    case 'key':
      add(ring, brass, 0, 0.66, 0, 0.18, 0.18, 0.18)
      box(brass, 0, 0.3, 0, 0.08, 0.48, 0.08)
      box(brass, 0.09, 0.15, 0, 0.24, 0.1, 0.09)
      break
    case 'snare':
      add(ring, iron, 0, 0.16, 0, 0.48, 0.48, 0.48, Math.PI / 2)
      for (let i = 0; i < 10; i++)
        add(gem, iron, 0.43 * Math.cos(i * 0.628), 0.24, 0.43 * Math.sin(i * 0.628), 0.07, 0.2, 0.07)
      box(brass, 0, 0.18, 0, 0.22, 0.06, 0.22)
      break
    case 'stone':
      box(iron, 0, 0.5, 0, 0.72, 1, 0.46)
      box(brass, 0, 0.96, 0, 0.8, 0.09, 0.52)
      add(gem, [0xe9952c, 0x6ab8fa, jade][o.index], 0, 0.57, 0.24, 0.18, 0.27, 0.11)
      break
    case 'flame':
    case 'lantern':
      for (const s of [-1, 1]) box(oak, s * 0.16, 0.49, 0, 0.13, 1.12, 0.14, 0, s * 0.3)
      box(iron, 0, 0.95, 0, 0.69, 0.15, 0.63)
      fire = add(gem, 0xffbb39, 0, 1.19, 0, 0.23, 0.42, 0.23)
      break
    case 'chest':
      box(oak, 0, 0.38, 0, 1, 0.62, 0.65)
      for (const s of [-1, 1]) box(brass, s * 0.34, 0.38, 0, 0.09, 0.66, 0.68)
      box(iron, 0, 0.48, 0.34, 0.15, 0.2, 0.06)
      break
    case 'seal':
      box(0xe4cc94, 0, 0.19, 0, 0.65, 0.13, 0.45)
      add(gem, 0xb31637, 0, 0.28, 0, 0.15, 0.09, 0.15)
      break
  }
  const spark = add(gem, jade, 0, figure ? 2.45 : 1.04, 0, 0.066, 0.13, 0.066)
  let phase = 0
  root.update = (v, t, dt, altitude) => {
    const walk =
      root.position.y !== 0 && Math.hypot(v.x - root.position.x, v.z - root.position.z) > 0.002 && !v.down
    if (walk) phase += dt * 12
    root.position.set(v.x, altitude, v.z)
    root.rotation.y = v.a
    if (figure) {
      figure.animate(t, walk ? Math.sin(phase) : 0, 0, 0, 0, walk ? 1 : 0, phase, 0, 0, 0, 0, 0)
      if (v.part === 'guide') {
        figure.rotation.z = v.down ? 1.32 : 0
        figure.position.y = v.down ? 0.25 : 0
      }
    }
    if (fire) {
      fire.visible = v.lit || v.part === 'lantern'
      fire.scale.y = 0.39 + 0.1 * Math.sin(t * 7)
    }
    spark.visible = v.usable
    spark.rotation.y = t * 2
    spark.position.y = (figure ? 2.53 : 1.08) + 0.11 * Math.sin(t * 3)
  }
  return root
}
