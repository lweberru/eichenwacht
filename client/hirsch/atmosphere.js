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

export function atmosphere(scene, tools, preview) {
  const {
    plan: { station, tables },
    theme,
  } = tools
  const { box, orb, cyl, part, rnd } = tools
  const root = new T.Group()
  scene.add(root)
  const sky = new T.HemisphereLight(theme.sky, 0xffc399, 1.02)
  const sun = new T.DirectionalLight(0xfff3e5, 1.12)
  sun.position.set(4, 12, 4)
  sun.castShadow = preview
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.1, far: 32 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00015
  sun.shadow.normalBias = 0.016
  sun.shadow.radius = 2.8
  scene.add(sky, sun, sun.target)
  const lamps = []
  for (const [x, y, z, c, p, r] of [
    [-3.85, 3.58, -0.96, 0xffc078, 17, 8],
    [3.41, 3.97, -1.78, 0xffd095, 15, 8],
    [7.28, 3.74, -2.91, 0xffc68a, 11, 6],
    [-10.92, 1.12, 0.6, 0xff8539, 10, 6],
    [-1.2, 6.58, -0.64, theme.sky, 34, 11],
    [-8.49, 1.82, 7.6, 0xffc288, 4.3, 4.6],
    [tables[1][0], 2.52, tables[1][1], 0xffaf55, 6, 5],
    [tables[2][0], 2.46, tables[2][1], 0xffab5d, 6, 5],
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
  ironwork.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 casing;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncasing=uv;')
    shader.fragmentShader =
      'varying vec2 casing;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      if(diffuseColor.r>.93){
        vec2 st=(fract(casing*vec2(8.,1.))-.5)*2.;
        float rim=smoothstep(.87,.99,abs(st.x));
        float grille=1.-smoothstep(.0,.085,abs(abs(st.x)+abs(st.y)-1.));
        diffuseColor.rgb=mix(vec3(1.,.36,.06),vec3(1.,.96,.72),1.-smoothstep(.12,1.,abs(st.y)));
        diffuseColor.rgb*=1.-max(rim,.52*grille);
      }else diffuseColor.rgb*=.5+.5*abs(cos(casing.x*6.28));
    `
      )
  }
  const brass = 0xda9748
  tools.lantern = (x, y, z, top) => {
    const group = new T.Group()
    group.userData.zone = 5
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
    if (y > 0.9 && y < 1.15) tools.contact(x, z, 0.205)
    cyl('metal', 0x94582f, x, y + 0.027, z, 0.127, 0.054)
    cyl('wax', 0xfedcaf, x, y + h * 0.5, z, 0.062, h)
    orb('light', 0xfff1b3, x, y + h + 0.073, z, 0.028, 0.074, 0.026)
    cyl('oak', 0x271411, x, y + h + 0.021, z, 0.006, 0.052)
    shine(x, y + h + 0.071, z, 0.53)
    shine(x, y + h + 0.08, z, 1.24)
  }
  const steam = [],
    ashes = []
  shine(-11.74, 0.94, 0.62, 3.48)
  const smoke = new T.SpriteMaterial({ map: halo, transparent: true, opacity: 0.119, depthWrite: false })
  const brewing = station === 0 || station === 1
  if (brewing) for (let j = 0; j < 12; j++) steam.push(shine(0, 0, 0, 1, smoke))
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
    ]
      .filter(([name]) => (name === 'hirsch' ? !station : brewing))
      .map(async ([name, x, y, z, angle]) => {
        const glb = await loader.loadAsync('./hirsch/' + name + '.glb')
        const o = glb.scene
        o.position.set(x, y, z)
        o.rotation.y = angle
        o.traverse((child) => {
          if (!child.material) return
          child.castShadow = name === 'sudkessel'
          child.receiveShadow = true
          const mat = child.material
          mat.envMap = env
          if (mat.name === 'Schnitzerei' || mat.name === 'Mooreiche') {
            mat.map = mat.bumpMap = tools.finishes.oak.map
            mat.bumpScale = 0.0015
            mat.roughness = 0.68
          }
          if (mat.name === 'Kupfer' || mat.name === 'Messing') {
            mat.map = mat.bumpMap = tools.finishes.metal.map
            mat.bumpScale = 0.003
            mat.roughness = 0.32
            mat.color.setHex(mat.name === 'Kupfer' ? 0xffb790 : 0xffefb8)
          }
        })
        if (name === 'hirsch') o.userData.zone = 5
        root.add(o)
      })
  )
  if (station) {
    if ([4, 6].includes(station)) box('banner', 0xffffff, -5.51, 4.11, -1.92, 1.72, 1.87, 0.06)
  } else {
    part('round', 'oak', 0x56301f, -5.51, 4.17, -2.17, 1.04, 0.26, 1.04, 0, PI / 2)
    part('loop', 'metal', 0xc7883e, -5.51, 4.17, -2.01, 1.04, 1.04, 0.63)
    box('oak', 0x4d291b, -5.51, 5.16, -2.16, 0.22, 1.23, 0.21)
  }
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
    beam.userData.zone = 5
    root.add(beam)
  }
  function tick(t, day, low) {
    daylight.opacity = 0.254 * day
    sky.intensity = (preview ? 0.45 : 0.21) + 0.39 * day
    sun.intensity = (preview ? 0.23 : 0.05) + day * 0.89
    tools.finishes.glass.color.setScalar(0.09 + 1.04 * day)
    if (station) tools.finishes.vista.color.setScalar(0.125 + 0.96 * day)
    glow.opacity = 0.52 + 0.054 * sin(t * 8)
    for (const [i, [l, p]] of lamps.entries()) {
      l.visible = !low || i < 4
      l.intensity = p * (i === 4 ? day : 1 + (i === 3 ? 0.14 : 0.036) * sin(t * 7.7 + i))
    }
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
