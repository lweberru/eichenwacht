import * as T from '../vendor/three.module.min.js'
import { grain } from '../surfaces.js'

const { PI, sin, cos } = Math
const walnut = 0x5d301b,
  iron = 0x382629,
  brass = 0xb17f38

export function details(
  scene,
  { plan: { troupe, tables, friends, station }, box, orb, beam, cyl, part, pool, shadow, rnd, candle }
) {
  // Ceiling ties, small central arch and festoons of hops.
  for (const [x, z] of [
    [-1.03, -1.92],
    [1.42, -2.35],
    [-6.36, 4.1],
    [6.55, 4.1],
  ]) {
    box('oak', walnut, x, 7.23, z, 0.41, 2.18, 0.41)
    box('oak', walnut, x, 5.55, 0, 0.32, 0.38, 20)
    for (const s of [-1, 1]) beam('oak', walnut, x, 3.54, z, x, 5.55, z + s * 2.15, 0.22)
  }
  for (const z of [-2.13, 4.1]) {
    box('oak', walnut, 0, 6.37, z, 24, 0.34, 0.44)
    box('oak', walnut, 0, 5.51, z, 21, 0.36, 0.41)
  }
  for (let i = 0; i < 16; i++) {
    const t = (i * PI) / 16,
      a = t + PI / 16
    beam(
      'oak',
      walnut,
      0.2 + 1.24 * cos(t),
      3.24 + 1.62 * sin(t),
      -2.14 + 0.213 * cos(t),
      0.2 + 1.24 * cos(a),
      3.24 + 1.62 * sin(a),
      -2.14 + 0.213 * cos(a),
      0.25,
      0.35
    )
  }
  if ([0, 3, 5].includes(station))
    for (const [x, y, z] of [
      [-9.83, 4.27, -1.52],
      [-2.15, 4.52, -1.5],
      [1.52, 4.79, -1.97],
      [8.98, 4.56, -1.95],
      [-10.45, 3.65, 8.94],
      [-6.44, 4.85, 4.36],
      [6.34, 4.92, 4.34],
      [-11.52, 3.91, 2.04],
    ]) {
      for (let i = -2; i <= 2; i++) {
        const n = 7 + Math.floor(10 * rnd())
        for (let j = 0; j < n; j++) {
          const u = x + i * 0.152 + sin(j * 0.8) * 0.081,
            v = y - j * 0.119 - 0.21 * Math.abs(i)
          part(
            'leaf',
            'cloth',
            j % 3 ? 0x49602b : 0x7d8038,
            u,
            v,
            z + rnd() * 0.119,
            0.112,
            0.187,
            0.055,
            rnd(),
            -0.25,
            i + j * 0.86
          )
          if (rnd() < 0.48) orb('cloth', 0xa2a13c, u + 0.044, v - 0.068, z + 0.123, 0.067, 0.086, 0.055)
        }
      }
    }
  // Ring over the centre aisle, drawn as a single instanced set with the other fixtures.
  for (let j = 0; j < 16; j++) {
    const a = (PI * j) / 8,
      x = 1.47 * sin(a),
      z = 1.28 + 1.47 * cos(a)
    for (const y of [5.06, 5.26]) box('metal', iron, x, y, z, 0.61, 0.087, 0.074, a)
    box('metal', brass, x, 5.16, z, 0.066, 0.247, 0.086, a)
    if (j % 4 === 0) beam('metal', iron, x, 5.28, z, 0, 7.81, 1.28, 0.032)
    if (j % 2 === 0) candle(x, 5.3, z, 0.245)
  }
  // Backlit window tracery, potted herbs and pitcher-shaped amphoras.
  for (const s of [-1, 1]) {
    const x = s * 1.36
    part('cone', 'stone', 0x945032, x, 0.424, -9.08, 0.273, 0.677, 0.273, 0, PI)
    cyl('oak', walnut, x, 0.77, -9.08, 0.29, 0.098)
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4,
        h = 0.35 + 0.33 * rnd()
      part(
        'leaf',
        'cloth',
        i % 2 ? 0x415a35 : 0x949341,
        x + 0.19 * sin(a),
        0.7 + h * 0.62,
        -9.08 + 0.22 * cos(a),
        0.087,
        h,
        0.135,
        a,
        0.42
      )
    }
  }
  box('oak', walnut, 0, 1.55, -9.44, 3.4, 0.15, 0.69)
  for (const i of [-1, 0, 1]) candle(i * 0.45, 1.65, -9.37, 0.32 + 0.14 * cos(4 * i))
  // Trim the hearth. A cooking pot hangs from the lintel.
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++)
      box('stone', (i + j) % 3 ? 0x987963 : 0xa5886b, -11.94, 2.62 + 0.452 * i, -0.229 + j * 0.836, 0.16, 0.44, 0.82)
  for (let s of [-1, 1]) {
    box('oak', walnut, -11.53, 2.34, 0.6 + 1.25 * s, 0.54, 0.24, 0.255)
    candle(-11.64, 2.47, 0.6 + 1.25 * s, 0.23)
  }
  box('oak', walnut, -11.63, 2.42, 0.6, 0.54, 0.18, 3.3)
  for (let i = -6; i <= 6; i++) box('metal', iron, -11.53, 0.22, 0.6 + i * 0.156, 0.047, 0.43, 0.041)
  for (const y of [0.09, 0.356]) box('metal', iron, -11.53, y, 0.6, 0.063, 0.046, 2.27)
  for (let j = 0; j < 9; j++)
    part('loop', 'metal', iron, -11.78, 1.98 - j * 0.066, 0.65, 0.032, 0.053, 0.041, ((j % 2) * PI) / 2)
  part('loop', 'metal', iron, -11.78, 1.127, 0.65, 0.279, 0.328, 0.315, PI / 2)
  orb('metal', iron, -11.78, 1.016, 0.65, 0.36, 0.252, 0.36)
  cyl('metal', iron, -11.78, 1.173, 0.65, 0.335, 0.06)
  // Contact patches, including the performers on the raised deck.
  for (const [x, z] of friends) shadow(x, z, 0.72)
  for (const p of troupe) {
    if (p.seat == null) {
      shadow(p.x, p.z, 0.87, 0.55)
      for (const s of [-1, 1]) shadow(p.x + s * 0.14, p.z + 0.05, 0.214, 0.32)
    } else shadow(p.x, p.z, 0.682)
  }
  for (let i = 0; i < 13; i++) shadow(1.71 + i * 0.671, -1.99, 1.04, 0.815)
  for (const [x, z] of tables) shadow(x, z, 2.08, 1.85)
  for (let i = -12; i <= 12; i++) for (const s of [-1, 1]) pool(i, 10 * s, 2.31, 1.4, '#29170fce')
  for (let j = -10; j <= 10; j++) for (const s of [-1, 1]) pool(13 * s, j, 1.5, 2.3, '#29170fce')
  // Distort a rising noise field so flame tongues taper, divide and fade at the tips.
  const fire = new T.Mesh(
    new T.PlaneGeometry(2.15, 1.62),
    new T.ShaderMaterial({
      uniforms: { u: { value: 0 }, noiseMap: { value: grain() } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      vertexShader: `varying vec2 v;
      void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;
      uniform float u; uniform sampler2D noiseMap;
      void main(){
        float y=v.y;
        vec2 st=vec2(v.x*1.29,y*.49-u*.29);
        float n=texture2D(noiseMap,st*.78).a;
        float f=texture2D(noiseMap,st+vec2(n*.1,-u*.13)).a;
        float r=.63*n+.37*f-y*.73-.17-1.9*pow(abs(v.x-.5),2.);
        vec3 col=mix(vec3(1.,.165,.019),vec3(1.,.93,.36),smoothstep(.0,.32,r));
        gl_FragColor=vec4(col,smoothstep(-.075,.09,r)*smoothstep(0.,.16,y));
      }`,
    })
  )
  fire.position.set(-11.62, 0.96, 0.6)
  fire.rotation.y = PI / 2
  scene.add(fire)
  return (t) => {
    fire.material.uniforms.u.value = t
  }
}
