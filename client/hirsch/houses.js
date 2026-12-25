import * as T from '../vendor/three.module.min.js'

// The station order matches the guest list and the four local songs.
export const houses = [
  ['lichtfurt', 0x225251, 0xabcaff, 0xcfa77a],
  ['frostwacht', 0x254375, 0x91c5ff, 0x929cab],
  ['dornhafen', 0x107583, 0x89e2fa, 0xb7beac],
  ['goldhain', 0x842947, 0xffdea6, 0xffe6bd],
  ['falkenfels', 0x791923, 0xadc2db, 0x929095],
  ['weidenbrueck', 0x466333, 0xd1f4ad, 0xe1b67c],
  ['hochquell', 0x513475, 0xe8aaf5, 0xb5a6ac],
].map(([slug, accent, sky, plaster]) => ({ slug, accent, sky, plaster }))

const { sin, cos, PI } = Math
const brass = 0xe0ac55,
  walnut = 0x663620,
  rope = 0xbd905b,
  iron = 0x3e3741

export function character(root, tools) {
  const {
    plan: { station },
    theme: { accent },
    box,
    orb,
    beam,
    cyl,
    part,
    lantern,
    section,
    rnd,
  } = tools
  const motions = []
  // A freely suspended object rotates as a unit about its fastening.
  function pendant(x, y, z, draw, period, angle) {
    const hanger = new T.Group()
    hanger.userData.zone = 5
    hanger.position.set(x, y, z)
    root.add(hanger)
    section(hanger)
    draw()
    section(0)
    motions.push((t) => {
      hanger.rotation.z = angle * sin(t * period + x)
    })
  }
  function wheel(x, y, z, r) {
    part('loop', 'oak', walnut, x, y, z, r, r, r)
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5
      beam('oak', rope, x, y, z, x + r * 1.17 * cos(a), y + r * 1.17 * sin(a), z, 0.039)
      orb('metal', brass, x + r * 1.17 * cos(a), y + r * 1.17 * sin(a), z, 0.044, 0.044, 0.044)
    }
    cyl('metal', brass, x, y, z, 0.114, 0.19, PI / 2)
  }
  function pennant(x, y, z, c) {
    box('cloth', c, x, y, z, 0.65, 1.52, 0.045)
    box('cloth', c, x, y - 0.75, z, 0.46, 0.46, 0.044, 0, 0, PI / 4)
    for (const s of [-1, 1]) box('metal', brass, x + s * 0.292, y, z + 0.03, 0.02, 1.48, 0.018)
    part('leaf', 'metal', brass, x, y, z + 0.05, 0.2, 0.39, 0.066)
  }
  if (station === 2 || station === 5) {
    // Curved rack of oak kegs with brass taps behind the service aisle.
    for (let i = 0; i < 5; i++) {
      const x = -8.28 + i * 1.35,
        z = -5.4 + 0.12 * (i - 2) ** 2
      for (let j = -4; j <= 4; j++)
        cyl('oak', j % 2 ? walnut : 0x815232, x, 1.96, z + 0.19 * j, 0.65 - 0.008 * j * j, 0.205, PI / 2)
      for (const s of [-1, 1]) cyl('metal', iron, x, 1.96, z + s * 0.59, 0.627, 0.11, PI / 2)
      cyl('metal', brass, x, 1.74, z + 0.92, 0.071, 0.32, PI / 2)
      cyl('metal', brass, x, 1.69, z + 1.04, 0.037, 0.19)
    }
    for (const y of [1.32, 2.68]) box('oak', walnut, -5.58, y, -5.33, 7.22, 0.19, 1.64)
  }
  if (station === 1) {
    const snow = new T.BufferGeometry()
    const flakes = new Float32Array(84 * 3)
    const randoms = Array.from({ length: 84 }, () => [rnd(), rnd(), rnd()])
    const particles = new T.BufferAttribute(flakes, 3)
    snow.setAttribute('position', particles)
    const veil = new T.Points(
      snow,
      new T.PointsMaterial({ color: 0xffffff, size: 0.048, transparent: true, opacity: 0.84, depthWrite: false })
    )
    veil.userData.zone = 1
    root.add(veil)
    motions.push((t) => {
      randoms.forEach(([u, v, f], i) =>
        particles.setXYZ(
          i,
          (u - 0.5) * 2.21 + 0.085 * sin(t + f * 10),
          4.69 - 3.23 * ((v + t * (0.16 + 0.1 * f)) % 1),
          -9.64
        )
      )
      particles.needsUpdate = true
    })
    // Frostwacht. Carved snowy owl, rough logs and pelts around the hearth.
    for (let i = 0; i < 8; i++) cyl('oak', walnut, -5.34, 1.32 + i * 0.41, -8.62, 0.206, 7.44, PI / 2)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const x = -5.51 + s * (0.22 + j * 0.21)
        orb('stone', 0xdedbc8, x, 3.98 + j * 0.08, -1.7, 0.135, 0.44 - j * 0.028, 0.127, 0, 0, -s * 0.46)
      }
      for (let i = 0; i < 9; i++)
        cyl(
          'oak',
          i % 2 ? walnut : rope,
          -11.28,
          0.13 + 0.155 * Math.floor(i / 3),
          0.6 + 1.86 * s + (i % 3) * 0.19 * s,
          0.102,
          0.68,
          PI / 2
        )
    }
    orb('stone', 0xe8e5d6, -5.51, 4.14, -1.54, 0.35, 0.55, 0.3)
    orb('stone', 0xf3eddd, -5.51, 4.57, -1.52, 0.423, 0.361, 0.32)
    for (const s of [-1, 1]) {
      orb('oak', iron, -5.51 + 0.157 * s, 4.59, -1.235, 0.133, 0.137, 0.063)
      orb('light', 0xffbd3d, -5.51 + 0.157 * s, 4.59, -1.18, 0.065, 0.067, 0.028)
      part('leaf', 'metal', iron, -5.51 + 0.157 * s, 4.59, -1.15, 0.025, 0.05, 0.01)
    }
    part('leaf', 'metal', brass, -5.51, 4.42, -1.146, 0.074, 0.15, 0.097)
    for (let i = 0; i < 7; i++)
      orb('cloth', i % 2 ? 0xa9a399 : 0xc9c3aa, -10.65 + i * 0.23, 0.017, 0.66, 0.42, 0.019, 0.68 + rnd() * 0.23)
  }
  if (station === 2 || station === 5) {
    // Wakes and dock piles seen between the rails of the river and harbour rooms.
    for (let i = -4; i <= 4; i++) cyl('oak', walnut, 12.48, 1.12, i * 0.95, 0.114, 2.24)
    for (const y of [1.73, 2.14]) box('oak', rope, 12.46, y, 0, 0.16, 0.14, 8.2)
    const water = new T.Mesh(
      new T.PlaneGeometry(8.35, 1.49),
      new T.ShaderMaterial({
        uniforms: { time: { value: 0 }, tide: { value: new T.Color(station === 2 ? 0x175c79 : 0x287067) } },
        vertexShader: `varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform float time;uniform vec3 tide; varying vec2 p;
      void main(){float v=sin(p.y*86.+sin(49.*p.x+time)+sin(33.*p.x-time)*2.+time);
      gl_FragColor=vec4(tide*(.84+.24*v)+.19*pow(max(0.,v),12.),1.);
      #include <colorspace_fragment>
      }`,
      })
    )
    water.position.set(12.78, 1.55, 0)
    water.rotation.y = -PI / 2
    water.userData.zone = 4
    root.add(water)
    motions.push((t) => (water.material.uniforms.time.value = t))
    if (station === 2) {
      wheel(-5.38, 2.67, -2.61, 0.71)
      for (let i = 0; i < 5; i++) {
        const h = 7.1 + i * 0.7
        for (let j = 0; j < 14; j++) {
          const pt = (k) => [h + 0.13 * k, 4.67 - 1.11 * sin((k * PI) / 14) - 0.11 * i, -2.41 - 0.28 * i]
          beam('cloth', rope, ...pt(j), ...pt(j + 1), 0.027)
          if (i) beam('cloth', rope, ...pt(j), ...pt(j).map((v, n) => v + [-0.7, 0.11, 0.28][n]), 0.024)
        }
      }
      for (let i = 0; i < 4; i++)
        for (let j = -12; j <= 12; j++) {
          const a = j * 0.115
          box(
            'oak',
            i % 2 ? walnut : rope,
            -5.25 + 3.53 * sin(a),
            0.21 + i * 0.208,
            -4.6 + 3.53 * cos(a),
            0.42,
            0.177,
            0.084,
            a
          )
        }
      pendant(
        -5.51,
        5.59,
        -1.42,
        () => {
          beam('metal', brass, 0, 0, 0, 0, -1.93, 0, 0.126)
          beam('metal', brass, -0.59, -0.76, 0, 0.59, -0.76, 0, 0.12)
          for (const s of [-1, 1]) {
            beam('metal', brass, 0, -1.92, 0, s * 0.71, -1.5, 0, 0.133)
            part('leaf', 'metal', brass, s * 0.7, -1.44, 0, 0.136, 0.254, 0.09, 0, 0, -0.55 * s)
          }
          part('loop', 'metal', brass, 0, -0.29, 0, 0.202, 0.202, 0.2)
        },
        0.86,
        0.074
      )
    } else {
      // Woven reed boats slung between exposed timbers.
      for (const x of [-5.47, 5.62]) {
        pendant(
          x,
          5.6,
          -1.49,
          () => {
            for (let j = -9; j <= 9; j++) {
              const y = -1.52 + j * j * 0.007
              box('oak', j % 3 ? walnut : rope, j * 0.233, y, 0, 0.249, 0.36, 0.91 - j * j * 0.009, 0, 0, j * 0.06)
              box('oak', rope, j * 0.233, y + 0.214, 0, 0.254, 0.08, 0.966 - j * j * 0.009, 0, 0, j * 0.06)
            }
            for (const s of [-1, 1]) beam('cloth', rope, s * 1.08, 0, 0, s * 1.43, -1.45, 0, 0.051)
          },
          0.69,
          0.035
        )
      }
      for (const x of [-10.12, -1.06, 9.85])
        for (let i = 0; i < 17; i++) {
          const d = rnd() - 0.5
          beam('cloth', 0x658032, x, 2.88, -1.49, x + d * 2.7, 3.67 + rnd(), -1.29, 0.032)
          part('leaf', 'cloth', 0x719649, x + d * 1.8, 3.56, -1.34, 0.116, 0.484, 0.079, 0, 0, -d)
        }
    }
  }
  if (station === 3) {
    // Backlit panels cast a shifting pool of coloured light on the stone.
    const stained = [0x9d183b, 0xf5b84b, 0x195295]
    for (let i = -6; i <= 6; i++) {
      const x = -5.51 + i * 0.493,
        h = 3.89 - i * i * 0.046
      box('glass', stained[Math.abs(i) % 3], x, h / 2 + 1.16, -7.53, 0.444, h, 0.082)
      for (let j = 0; j < 4; j++) box('metal', brass, x, 1.54 + j * h * 0.23, -7.42, 0.253, 0.253, 0.053, 0, 0, PI / 4)
    }
    for (let i = 0; i < 3; i++) {
      const glow = new T.PointLight(stained[i], 6, 5)
      root.add(glow)
      motions.push((t) => glow.position.set(-5.4 + i * 2 + sin(t * 0.43), 2, -1.23 + cos(t * 0.32 + i)))
    }
    // Goldhain's gilt music gallery, carved parapet and crown.
    box('oak', walnut, 5.66, 4.68, -5.94, 8.6, 0.24, 2.37)
    for (let j = 0; j < 28; j++) {
      const x = 1.56 + j * 0.303
      cyl('metal', brass, x, 5.19, -4.82, 0.044, 0.89)
      orb('oak', rope, x, 5.12, -4.82, 0.11, 0.151, 0.11)
      cyl('metal', brass, x, 5.73, -5.57, 0.14, 0.67 + sin(j * 0.58) * 0.6)
    }
    box('metal', brass, 5.62, 5.68, -4.83, 8.62, 0.129, 0.19)
    for (const x of [1.75, 3.66, 7.54, 9.56]) pennant(x, 4.21, -4.59, accent)
    for (let i = 0; i < 20; i++) {
      const a = (i * PI) / 10,
        x = -5.55 + 1.31 * sin(a),
        z = -2.13 + 1.31 * cos(a)
      box('metal', brass, x, 3.88, z, 0.435, 0.22, 0.07, a)
      part('leaf', 'metal', brass, x, 4.19, z, 0.269, i % 2 ? 0.42 : 0.69, 0.097, a)
      orb('light', 0xffe58b, x, 4.3, z, 0.064, 0.082, 0.064)
    }
    for (const x of [-8, -3.22, 3.22, 8]) lantern(x, 4.48, 2.33, 6.42)
  }
  if (station === 4) {
    // Falcon sentry hall with granite parapets and crossed pikes.
    for (const x of [-5.5, 5.62]) {
      for (let j = -5; j <= 5; j++) box('stone', 0x887f73, x + j * 0.73, 5.55, -2.32, 0.419, 0.53, 0.44)
      box('stone', 0x82766c, x, 5.16, -2.32, 8.06, 0.53, 0.54)
      for (const s of [-1, 1]) {
        const u = x + 2.53 * s
        pendant(u, 5.33, -1.86, () => pennant(0, -1.04, 0, accent), 1.04, 0.086)
        beam('oak', rope, x - s * 0.88, 3.23, -2.04, x + s * 0.88, 5.22, -2.04, 0.091)
        part('leaf', 'metal', 0xc2c3bd, x + s * 0.91, 5.31, -2.04, 0.139, 0.374, 0.113, 0, 0, -s * 0.62)
      }
    }
    for (const x of [-7.3, -5.37, -3.44]) {
      cyl('oak', walnut, x, 1.43, -7.64, 0.112, 2.83)
      orb('oak', 0x973b20, x, 2.6, -7.64, 0.55, 0.31, 0.89)
      for (const s of [-1, 1]) {
        orb('oak', walnut, x + s * 0.47, 2.25, -7.64, 0.141, 0.49, 0.5)
        part('loop', 'metal', brass, x + s * 0.5, 1.61, -7.28, 0.174, 0.26, 0.159)
      }
    }
    box('oak', walnut, -5.33, 1.64, -5.62, 4.9, 0.26, 2.45)
    box('cloth', 0xcfb486, -5.33, 1.795, -5.62, 4.44, 0.037, 2.15)
    for (let j = 0; j < 34; j++) cyl('stone', 0xb69970, -7.2 + rnd() * 3.8, 1.87, -6.47 + rnd() * 1.7, 0.09, 0.19)
  }
  if (station === 6) {
    for (let i = -3; i <= 3; i++) {
      const h = 3.55 - Math.abs(i) * 0.56
      cyl('stone', 0x606673, -5.7 + i * 0.65, h / 2, -6.49, 0.53, h)
    }
    cyl('stone', 0x736866, -5.7, 0.78, -4.76, 1.58, 1.56)
    cyl('glass', 0x3e9abf, -5.7, 1.58, -4.76, 1.48, 0.05)
    cyl('metal', brass, -5.7, 3.14, -5.51, 0.112, 1.63, PI / 2)
    const stream = new T.Mesh(
      new T.CylinderGeometry(0.065, 0.14, 1.56, 12),
      new T.MeshPhongMaterial({ color: 0x85e2ef, transparent: true, opacity: 0.78 })
    )
    stream.position.set(-5.7, 2.36, -4.74)
    root.add(stream)
    for (let i = 0; i < 3; i++) {
      const wave = new T.Mesh(
        new T.RingGeometry(0.93, 1, 32),
        new T.MeshBasicMaterial({ color: 0xc9f9ff, transparent: true, depthWrite: false })
      )
      wave.position.set(-5.7, 1.61, -4.74)
      wave.rotation.x = -PI / 2
      root.add(wave)
      motions.push((t) => {
        const f = (t * 0.63 + i / 3) % 1
        wave.scale.setScalar(0.125 + 1.31 * f)
        wave.material.opacity = 0.82 * (1 - f)
      })
    }
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        r = 1.59 + 0.42 * sin(i)
      lantern(r * cos(a), 4.15 + 1.31 * sin(a) + i * 0.046, 1.25 + r * sin(a), 7.93)
    }
    for (const x of [-5.48, 5.64]) {
      for (const s of [-1, 1]) {
        const u = x + s * 2.9
        for (let j = 0; j < 5; j++) box('stone', 0x948a86, u, 3.36 + j * 0.5, -2.81, 0.59, 0.489, 0.72)
        lantern(u, 3.56, -2.24, 5.36)
      }
      for (const s of [-1, 1]) beam('oak', rope, x, 5.84, -2.01, x + s * 3.93, 3.48, -2.01, 0.26)
    }
  }
  return (t) => {
    for (const move of motions) move(t)
  }
}
