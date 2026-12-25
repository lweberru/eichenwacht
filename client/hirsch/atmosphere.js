import * as T from '../vendor/three.module.min.js'
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js'
import { GLTFLoader } from '../vendor/GLTFLoader.js'

const { PI, sin, cos } = Math
function canvasTexture(size, paint) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  paint(c.getContext('2d'), size)
  return new T.CanvasTexture(c)
}
function reflections() {
  const env = canvasTexture(256, (g, w) => {
    g.fillStyle = '#63412e'
    g.fillRect(0, 0, w, w)
    g.fillStyle = '#291e1a'
    g.fillRect(0, 130, w, 88)
    for (let i = 0; i < 11; i++) {
      g.fillStyle = i % 3 ? '#ffe6b9' : '#d0e7f8'
      g.fillRect(i * 24, 55 + (i % 3) * 15, i % 3 ? 4 : 14, 65)
    }
  })
  env.mapping = T.EquirectangularReflectionMapping
  env.colorSpace = T.SRGBColorSpace
  return env
}

export function atmosphere(scene, tools) {
  const { box, orb, cyl, part, rnd } = tools
  const root = new T.Group()
  scene.add(root)
  scene.background = new T.Color(0x362322)
  scene.fog = new T.FogExp2(0x634942, 0.031)
  const sky = new T.HemisphereLight(0xffebd8, 0xd78d70, 1.02)
  const sun = new T.DirectionalLight(0xffe6c6, 1.12)
  sun.position.set(6, 9, 3)
  scene.add(sky, sun)
  const lamps = []
  for (const [x, y, z, c, p, r] of [
    [-4.1, 3.54, -1, 0xffbb71, 21, 8],
    [4.63, 3.52, -2.61, 0xffcf90, 21, 8],
    [-10.92, 1.12, 0.6, 0xff8539, 10, 6],
    [0, 6.6, 0.1, 0xaedaff, 17, 11],
    [-8.75, 2.02, 7.36, 0xffc278, 4.7, 4.6],
    [-3.68, 2.52, 4.27, 0xffaf55, 6, 5],
    [4.12, 2.46, 3.77, 0xffab5d, 6, 5],
  ]) {
    const l = new T.PointLight(c, p, r, 1.7)
    l.position.set(x, y, z)
    scene.add(l)
    lamps.push([l, p])
  }
  const halo = canvasTexture(96, (g, w) => {
    const gradient = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    for (const [k, v] of [
      [0, 1],
      [0.21, 0.48],
      [0.52, 0.11],
      [1, 0],
    ])
      gradient.addColorStop(k, 'rgba(255,255,255,' + v + ')')
    g.fillStyle = gradient
    g.fillRect(0, 0, w, w)
  })
  const glow = new T.SpriteMaterial({
    map: halo,
    color: 0xff9a32,
    transparent: true,
    opacity: 0.46,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  function shine(x, y, z, r, mat = glow) {
    const s = new T.Sprite(mat)
    s.position.set(x, y, z)
    s.scale.setScalar(r)
    root.add(s)
    return s
  }
  const lanterns = []
  const ironwork = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  const brass = 0xda9748
  tools.lantern = (x, y, z, top) => {
    const group = new T.Group()
    group.position.set(x, top, z)
    const elements = []
    function rod(x, h, z, r, d, tint = 0x472815) {
      const shape = new T.CylinderGeometry(r, r, d, 8).translate(x, h - top, z)
      const color = new T.Color(tint)
      const rgb = new Float32Array(shape.attributes.position.count * 3)
      for (let j = 0; j < rgb.length; j += 3) color.toArray(rgb, j)
      shape.setAttribute('color', new T.BufferAttribute(rgb, 3))
      elements.push(shape)
    }
    rod(0, (top + y) / 2, 0, 0.022, top - y)
    rod(0, y, 0, 0.161, 0.448, 0xffde81)
    for (const s of [-1, 1]) {
      rod(0, y + s * 0.24, 0, 0.228, 0.08)
      rod(0, y + s * 0.27, 0, 0.189, 0.022, brass)
      for (const q of [-1, 1]) rod(s * 0.119, y, q * 0.119, 0.022, 0.49)
    }
    rod(0, y + 0.34, 0, 0.122, 0.11)
    rod(0, y - 0.326, 0, 0.057, 0.105, brass)
    group.add(new T.Mesh(mergeGeometries(elements), ironwork))
    group.add(shine(0, y - top, 0, 1.94))
    root.add(group)
    lanterns.push(group)
  }
  tools.candle = (x, y, z, h) => {
    cyl('metal', 0x94582f, x, y + 0.027, z, 0.127, 0.054)
    cyl('cloth', 0xfedcaf, x, y + h * 0.5, z, 0.062, h)
    orb('light', 0xffec94, x, y + h + 0.083, z, 0.043, 0.115, 0.041)
    shine(x, y + h + 0.08, z, 0.95)
  }
  const steam = [],
    ashes = []
  shine(-11.74, 0.94, 0.62, 3.48)
  const smoke = new T.SpriteMaterial({ map: halo, transparent: true, opacity: 0.119, depthWrite: false })
  for (let j = 0; j < 12; j++) steam.push(shine(0, 0, 0, 1, smoke))
  const air = new T.BufferGeometry(),
    dots = new Float32Array(150 * 3)
  for (let i = 0; i < dots.length; i += 3) dots.set([rnd() * 9 - 4.5, rnd() * 6, rnd() * 11 - 5], i)
  air.setAttribute('position', new T.BufferAttribute(dots, 3))
  const dust = new T.Points(
    air,
    new T.PointsMaterial({ color: 0xffe2aa, size: 0.027, map: halo, transparent: true, depthWrite: false })
  )
  scene.add(dust)
  for (let i = 0; i < 16; i++) ashes.push(shine(0, 0, 0, 0.074))
  const env = reflections()
  tools.finishes.metal.envMap = env
  const loader = new GLTFLoader()
  const ready = Promise.all(
    [
      ['sudkessel', -6.02, 0, -4.59, 0.48],
      ['hirsch', -5.51, 4.18, -1.865, 0.09],
    ].map(async ([name, x, y, z, angle]) => {
      const glb = await loader.loadAsync('./hirsch/' + name + '.glb')
      const o = glb.scene
      o.position.set(x, y, z)
      o.rotation.y = angle
      o.traverse((child) => {
        if (child.material) child.material.envMap = env
      })
      root.add(o)
    })
  )
  part('round', 'oak', 0x56301f, -5.51, 4.17, -2.17, 1.04, 0.26, 1.04, 0, PI / 2)
  part('loop', 'metal', 0xc7883e, -5.51, 4.17, -2.01, 1.04, 1.04, 0.63)
  box('oak', 0x4d291b, -5.51, 5.16, -2.16, 0.22, 1.23, 0.21)
  // Soft shafts from the roof windows. Opacity fades to zero at either end.
  const shaftMask = canvasTexture(128, (g, w) => {
    const im = g.createImageData(w, w)
    for (let i = 0; i < w * w; i++) {
      const x = (i % w) / w,
        y = Math.floor(i / w) / w
      const stripe = 0.82 + 0.13 * cos(29 * x) + 0.05 * cos(77 * x)
      im.data.set([225, 235, 255, 255 * stripe * sin(PI * x) ** 1.4 * sin(PI * y) ** 2], i * 4)
    }
    g.putImageData(im, 0, 0)
  })
  const daylight = new T.MeshBasicMaterial({
    map: shaftMask,
    transparent: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  for (const [x, z, r] of [
    [-2.5, -0.4, 1.08],
    [-1.28, -0.48, 0.46],
    [1.84, -1.34, 1.48],
  ]) {
    const beam = new T.Mesh(new T.PlaneGeometry(r * 2, 8.48), daylight)
    beam.position.set(x, 4.1, z)
    beam.rotation.z = x < 0 ? 0.45 : -0.45
    root.add(beam)
  }
  function tick(t, day) {
    daylight.opacity = 0.16 * day
    sky.intensity = 0.35 + 0.43 * day
    sun.intensity = 0.16 + day * 0.65
    tools.finishes.glass.color.setScalar(0.16 + 0.93 * day)
    glow.opacity = 0.52 + 0.054 * sin(t * 8)
    for (const [i, [l, p]] of lamps.entries())
      l.intensity = p * (i === 3 ? day : 1 + (i === 2 ? 0.14 : 0.036) * sin(t * 7.7 + i))
    lanterns.forEach((g, i) => {
      g.rotation.z = 0.034 * sin(1.04 * t + i * 2)
    })
    dust.position.set(0.5 * sin(0.21 * t), 0.41 * cos(0.29 * t), 0)
    steam.forEach((v, i) => {
      const age = (t * 0.32 + i / 12) % 1
      v.position.set(-5.09 + 0.16 * cos(t + age * 7), 2.49 + age * 1.46, -4.12 + 0.14 * sin(i + t))
      v.scale.setScalar((0.35 + age * 1.57) * sin(PI * age))
    })
    ashes.forEach((v, i) => {
      const age = (t * 0.54 + i * 0.295) % 1
      v.position.set(-11.9 + 0.17 * cos(t + i), 0.71 + age * 1.28, 0.6 + 0.65 * sin(3 * age + i))
      v.scale.setScalar(0.094 * (1 - age))
    })
  }
  return { ready, tick }
}
