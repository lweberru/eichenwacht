import * as T from './vendor/three.module.min.js'
import { floorAt } from './depths.js'
import { ground } from './relief.js'

const themes = {
  crypt: [0x948578, 0x7d695b, 0x402c30, 0xd7b785, 0xff962d, 0x281f2b],
  fire: [0x6a5560, 0x534450, 0x2d2330, 0xca9457, 0xff6617, 0x411821],
  mine: [0x93afc7, 0x587898, 0x253d58, 0xc3ebff, 0x76ecff, 0x203f60],
  cavern: [0x647469, 0x405e56, 0x163439, 0x92be86, 0x39ffbf, 0x103538],
  astral: [0x574e81, 0x433769, 0x211c42, 0xf0bd6c, 0xc29aff, 0x1e1543],
}
const vertexShader = `
attribute vec3 ink;
attribute float effect;
attribute vec3 anchor;
attribute vec3 bounce;
uniform vec3 hero;
uniform vec2 facing;
uniform float eyes;
varying vec3 pool;
uniform float time;
varying vec3 pigment, pos, norm;
varying float materialId;
void main(){
  vec3 p=position;
  if(effect==1.) p.y+=.055*sin(time*6.+p.x*4.+p.z*2.);
  if(effect==4.) p.y+=.24*sin(time*1.35+p.x*.18);
  vec2 rel=anchor.xz-hero.xz;
  float side=abs(dot(rel,vec2(facing.y,-facing.x)));
  float cut=smoothstep(.35,2.1,dot(rel,facing))*(1.-smoothstep(4.,11.,side));
  if(eyes<.5 && p.y>anchor.y) p.y=mix(p.y,anchor.y+(p.y-anchor.y)*.105,cut);
  pool=bounce;
  pigment=ink; materialId=effect; norm=normal;
  pos=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fragmentShader = `
uniform float time, ember, lit, biome;
varying vec3 pool;
uniform vec3 hero, haze, glow;
uniform vec2 facing;
uniform sampler2D grain;
varying vec3 pigment, pos, norm;
varying float materialId;
float noise(vec2 p){return texture2D(grain,p/128.).r;}
void main(){
  // Perspective interpolation may put a triangle's constant ID just below an integer.
  float mode=floor(materialId+.5);
  vec2 rel=pos.xz-hero.xz;
  float dist=length(rel);
  vec3 N=normalize(norm);
  vec2 uv=abs(N.y)>.67 ? pos.xz : vec2(abs(N.x)>.67?pos.z:pos.x,pos.y);
  float veins=noise(uv*1.5)*.51+noise(uv*6.)*.3+noise(uv*30.)*.19;
  float torch=exp(-dist*.30);
  float light=.48+.31*dot(N,normalize(vec3(.4,.8,.25)))+.18*max(0.,N.y);
  vec3 col=pigment*(.38+veins*1.12)*light*(vec3(.26,.32,.49)+pool+torch*(lit>.5?vec3(2.14,1.24,.55):glow*.83));
  if(mode==6. && N.y>.9) {
    // Mineral veins, moss, refrozen cracks or flecks of starlight.
    float field=noise(uv*.78)+.24*veins;
    if(biome==1.) col+=glow*.52*(1.-smoothstep(.0,.034,abs(field-.66)));
    if(biome==2.) col=mix(col,col*vec3(.32,1.36,.63),smoothstep(.36,.79,field));
    if(biome==3.) col+=glow*smoothstep(.86,.99,noise(uv*8.))*(.7+.3*sin(time+field*9.));
    if(ember>.5) col+=glow*(1.-smoothstep(.0,.028,abs(field-.7)))*.56;
  }
  if(mode==6. && N.y>.9 && biome!=2.) {
    vec2 grout=abs(fract(pos.xz)-.5);
    float edge=max(grout.x,grout.y);
    col*=.84+.24*smoothstep(.41,.48,edge)-.48*smoothstep(.48,.50,edge);
  }
  if(mode==1. || mode==4.) col=pigment*(1.55+.33*sin(time*6.+pos.z+pos.x))+.04;
  if(mode==2. || mode==3.){
    vec2 flow=mode==2.?vec2(pos.x+pos.z,pos.y*0.27+time*1.9):pos.xz*.52;
    float v=noise(flow*1.4+vec2(time*.23,0.))+.38*noise(flow*4.1-time*.34)+.18*noise(flow*13.+time*.42);
    col=mix(haze*.48,glow*(.146+ember*1.25),smoothstep(.48,1.23,v));
    if(ember>.5) col+=vec3(1.,.51,.05)*smoothstep(.86,1.19,v);
    if(mode==2.) col+=glow*v*.8;
  }
  if(mode==5.) col+=glow*(.92+.19*sin(time*5.+pos.x))*(veins+.4);
  col=mix(col,haze,smoothstep(8.,30.,dist)*.96);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
const { cos, sin, PI } = Math
const tau = PI * 2
const cube = new T.BoxGeometry(),
  stone = new T.DodecahedronGeometry(1),
  sphere = new T.SphereGeometry(1, 8, 6)
const column = new T.CylinderGeometry(1, 1, 1, 8),
  spike = new T.CylinderGeometry(0.03, 1, 1, 5)
const black = 0x12121b,
  brass = 0xcc9145
const noiseMap = (() => {
  const a = new Uint8Array(128 * 128)
  let seed = 798
  for (let i = 0; i < a.length; i++) a[i] = (seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 24
  const t = new T.DataTexture(a, 128, 128, T.RedFormat)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.minFilter = t.magFilter = T.LinearFilter
  t.needsUpdate = true
  return t
})()

// Geometry is batched per neighbourhood. All props share a material, including
// the moving lava, cascades and crystal cores. No per-torch shadow maps.
function district(d, ox, oz, mat, palette) {
  const [tile, wall, dark, trim, gem] = palette
  const ice = d.ice,
    forest = d.theme === 'cavern',
    sky = d.theme === 'astral',
    fire = d.x === 900
  const points = [],
    normals = [],
    colors = [],
    modes = [],
    indices = [],
    flames = [],
    anchors = []
  let seed = (d.x + ox * 131 + oz * 757) | 0
  const roll = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
  const c = new T.Color(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    p = new T.Vector3(),
    n = new T.Vector3()
  const Y = (x, z) => ground(d.x + x, z)
  const open = (x, z) => floorAt(d, d.x + x, z)
  function shape(geo, color, x, y, z, w, h, b, yaw = 0, tilt = 0, mode = 0, slope = false, pitch = 0) {
    const start = modes.length,
      { position, normal } = geo.attributes
    q.setFromEuler(e.set(pitch, yaw, tilt, 'YXZ'))
    c.setHex(color).multiplyScalar(0.77 + roll() * 0.35)
    const y0 = Y(x, z)
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i)
        .set(p.x * w, p.y * h, p.z * b)
        .applyQuaternion(q)
      n.fromBufferAttribute(normal, i)
        .set(n.x / w, n.y / h, n.z / b)
        .normalize()
        .applyQuaternion(q)
      const height = slope ? Y(x + p.x, z + p.z) : y0
      points.push(p.x + x, p.y + y + height, p.z + z)
      normals.push(n.x, n.y, n.z)
      const ao = mode ? 1 : 0.64 + 0.36 * Math.min(1, Math.max(0, position.getY(i) + 0.5))
      colors.push(c.r * ao, c.g * ao, c.b * ao)
      anchors.push(x, y0, z)
      modes.push(mode)
    }
    if (geo.index) for (const j of geo.index.array) indices.push(start + j)
    else for (let j = 0; j < position.count; j++) indices.push(start + j)
  }
  const box = (...args) => shape(cube, ...args)
  function jewel(x, z, y, h, tint = gem, lean = 0) {
    shape(spike, tint, x, y + h * 0.45, z, h * 0.16, h, h * 0.18, roll() * 3, lean, 5)
    shape(spike, trim, x + 0.07, y + h * 0.45, z + 0.02, h * 0.07, h * 0.98, h * 0.09, 0, lean)
  }
  function light(x, z, y, color) {
    flames.push([x, y + Y(x, z), z, color])
    shape(stone, color, x, y, z, 0.15, 0.28, 0.15, 0, 0, 1)
  }
  function edge(x, z, a, b) {
    const px = x + a * 0.5,
      pz = z + b * 0.5,
      yaw = Math.atan2(-a, -b)
    const hash = Math.round(a ? z - 0.5 : x - 0.5),
      k = ((hash % 4) + 4) % 4
    function block(tint, u, y, v, w, h, l, angle = 0, mode = 0) {
      box(tint, px - b * u - a * v, y, pz + a * u - b * v, w, h, l, yaw, angle, mode, true)
    }
    // Deep foundations remain visible below bridges and cliff edges.
    block(dark, 0, -4.58, -0.34, 1.01, 8.94, 0.76)
    const span = !open(x - a * 6, z - b * 6)
    const prison = d.cells.some((c) =>
      Math.abs(x + d.x - c.x - c.dx * 4) <= 4 && Math.abs(z - c.z - c.dz * 4) <= 4)
    const cliff = !prison && (span || sky || (Math.floor((px * 3 + pz * 7) / 18) % 4 === 0 && !forest))
    if (cliff) {
      block(wall, 0, 0.07, -0.04, 1.01, 0.22, 0.33)
      if (k === 0 || k === 2) {
        block(trim, 0, 0.43, -0.04, 0.34, 0.92, 0.35)
        block(dark, 0, 0.84, -0.04, 0.45, 0.12, 0.43)
        if (k === 0) light(px, pz, 1.08, gem)
      }
      block(sky ? brass : trim, 0, 0.63, -0.04, 1.02, 0.08, 0.11)
      if (k === 1 && !sky && !span) block(gem, 0, -3.9, 0.09, 1, 8, 0.08, 0, 2)
      if (sky && k === 1) {
        shape(stone, wall, px + a * 2, -2 + roll() * 3, pz + b * 2, 0.7, 0.94, 0.64, roll(), 0.4)
        jewel(px + a * 2, pz + b * 2, 0, 1.8)
      }
      return
    }
    if (forest || fire) {
      const high = 2 + roll() * 2
      shape(stone, wall, px + a * 0.94, high * 0.35, pz + b * 0.94, 1.19, high * 0.79, 1.22, roll() * 4, 0.13)
      shape(stone, dark, px + a * 0.36, 0.48, pz + b * 0.36, 0.66, 0.82, 0.68, roll(), 0.3)
      if (k === 0) {
        jewel(px, pz, 0.38, 1.5 + roll(), gem, 0.17)
        jewel(px - b * 0.42, pz + a * 0.42, 0.23, 1.4, gem, -0.36)
        light(px - a * 0.26, pz - b * 0.26, 1.03, gem)
      }
      if (forest && k === 2)
        for (let j = 0; j < 5; j++) {
          const mx = px - b * (roll() - 0.5) - a * 0.27,
            mz = pz + a * (roll() - 0.5) - b * 0.27,
            h = 0.2 + roll() * 0.72
          shape(column, trim, mx, h / 2, mz, 0.05, h, 0.05)
          shape(sphere, j % 2 ? 0x43cec4 : 0x9ae755, mx, h, mz, 0.29 * h, 0.17 * h, 0.29 * h, 0, 0, 5)
        }
      return
    }
    // Recessed windows and grilles framed by segmented stone arches.
    for (let j = 0; j < 7; j++) block(j % 3 === 0 ? dark : wall, 0, 0.31 + j * 0.63, -0.44, 0.992, 0.61, 0.8)
    block(trim, 0, 0.17, -0.03, 1, 0.34, 0.32)
    block(trim, 0, 4.46, -0.1, 1, 0.19, 0.61)
    if (k === 0) {
      block(wall, 0, 1.98, 0.07, 0.63, 4, 0.65)
      for (const y of [0.23, 0.56, 2.51, 2.76, 4.1]) block(trim, 0, y, 0.09, 0.78, 0.16, 0.8)
      block(black, 0, 1.63, 0.43, 0.14, 1.1, 0.14, 0.12)
      block(brass, 0, 1.98, 0.51, 0.44, 0.24, 0.39)
      light(px - a * 0.54, pz - b * 0.54, 2.34, ice ? 0xffba57 : gem)
    }
    if (
      k === 2 &&
      [-1.45, 1.45].every((u) => open(x - b * u, z + a * u) && !open(x - b * u + a, z + a * u + b))
    ) {
      block(ice ? 0x4777ac : 0x372334, 0, 1.36, 0.06, 2.65, 2.45, 0.09, 0, ice ? 5 : 0)
      // Recessed heraldry, visually distinct from usable portcullises.
      block(brass, 0, 1.79, 0.16, 1.18, 1.18, 0.13, PI / 4)
      block(wall, 0, 1.79, 0.25, 0.96, 0.96, 0.09, PI / 4)
      block(gem, 0, 1.79, 0.32, 0.42, 0.42, 0.09, PI / 4)
      for (const s of [-1, 1]) block(trim, s * 1.44, 1.25, 0.13, 0.25, 2.5, 0.4)
      for (let j = -6; j <= 6; j++) {
        const t = (j * PI) / 13
        block(
          j === 0 ? brass : trim,
          sin(t) * 1.44,
          2.5 + cos(t) * 1.44,
          0.14,
          0.345,
          j === 0 ? 0.51 : 0.32,
          0.43,
          -t,
        )
      }
      if (ice)
        for (let j = -3; j <= 3; j++) {
          const h = 0.55 + roll()
          shape(
            spike,
            gem,
            px - b * j * 0.36 - a * 0.26,
            4.43 - h / 2,
            pz + a * j * 0.36 - b * 0.26,
            0.12,
            h,
            0.12,
            0,
            PI,
          )
        }
    }
  }
  for (let i = ox; i < ox + 12; i++)
    for (let j = oz; j < oz + 12; j++) {
      const x = i + 0.5,
        z = j + 0.5
      if (!open(x, z)) continue
      box(tile, x, -0.091, z, 1, 0.18, 1, 0, 0, 6, true)
      if (
        (ice || (!sky && !forest && !fire)) &&
        Y(x, z - 0.5) !== Y(x, z + 0.5) &&
        !open(x - 5, z) &&
        !open(x + 5, z)
      ) {
        // Shallow treads on the ramp. The walk surface runs through their midpoints.
        for (const offset of [-0.25, 0.25]) box(wall, x, 0.012, z + offset, 0.985, 0.084, 0.49)
      }
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        if (!open(x + a, z + b)) edge(x, z, a, b)
      if (forest && roll() < 0.13)
        for (let k = 0; k < 5; k++) {
          const t = k * 2.4
          shape(spike, 0x699248, x + 0.13 * sin(t), 0.1, z + 0.13 * cos(t), 0.08, 0.35, 0.08, t, 0.68)
        }
      else if (roll() < 0.046 && !sky)
        for (let k = 0; k < 3; k++)
          shape(stone, dark, x + roll() - 0.5, 0.015, z + roll() - 0.5, 0.12, 0.055, 0.08, roll())
    }
  // Room centres stay clear. Tall silhouettes live on the far lip of each hall.
  const inside = (x, z) => x >= ox && x < ox + 12 && z >= oz && z < oz + 12
  for (const c of d.cells) {
    const x = c.x - d.x + 5 * c.dx, z = c.z + 5 * c.dz
    if (!inside(x, z)) continue
    const u = x + 2.18 * c.dz, v = z - 2.18 * c.dx
    box(0x513824, u, 0.12, v, 1.06, 0.21, 2.52, c.dx * PI / 2)
    box(0xab8952, u, 0.26, v, 0.98, 0.12, 2.4, c.dx * PI / 2)
    box(0xd3be91, u + c.dx, 0.39, v + c.dz, 0.88, 0.19, 0.45, c.dx * PI / 2)
    light(x + 2 * c.dx, z + 2 * c.dz, 1.78, ice ? 0x7affff : gem)
  }
  for (const [x, z, w, h] of d.rooms) {
    if (w < 5 || h < 5 || !inside(x, z)) continue
    const hall = d.wings.find((r) => r.x === x && r.z === z)
    const mark = hall?.landmark || (fire ? 'nest' : sky ? 'orbit' : ice ? 'frost' : forest ? 'grove' : 'urns')
    const r = Math.min(w, h) * 0.54
    if (ice || sky)
      for (let j = 0; j < (ice ? 6 : 8); j++) {
        const a = (j * tau) / (ice ? 6 : 8)
        const ray = (t, off, len, width, color) => {
          box(color, x + sin(a) * t, 0.016, z + cos(a) * t, width, 0.015, len, a + off, 0, 0, true)
        }
        ray(0.42 * r, 0, 0.68 * r, 0.07, trim)
        for (const s of [-1, 1]) {
          const b = a + s * 0.35
          box(
            trim,
            x + sin(b) * r * 0.58,
            0.017,
            z + cos(b) * r * 0.58,
            0.055,
            0.017,
            r * 0.48,
            a + s * (ice ? 0.9 : -0.85),
            0,
            0,
            true,
          )
        }
      }
    if (!forest && !fire)
      for (let i = 0; i < 32; i++) {
        const a = (i * tau) / 32
        for (const radius of [r, r - 0.2])
          box(
            trim,
            x + sin(a) * radius,
            0.009,
            z + cos(a) * radius,
            radius * 0.198,
            0.018,
            0.055,
            a,
            0,
            0,
            true,
          )
        if (i % 4 === 0)
          box(
            gem,
            x + sin(a) * (r - 0.58),
            0.014,
            z + cos(a) * (r - 0.58),
            0.31,
            0.023,
            0.31,
            a + 0.785,
            0,
            5,
            true,
          )
      }
    if (forest || fire)
      for (let j = 0; j < 12; j++) {
        const a = (j * tau) / 12
        const u = x + sin(a) * (r + 1),
          v = z + cos(a) * (r + 1)
        if (j % 3 === 0) jewel(u, v, 0, 0.35 + roll() * 0.31, gem, 0.36)
        else shape(stone, wall, u, 0.04, v, 0.31, 0.14, 0.21, a)
      }
    const back = z - h + 1.5
    if (mark === 'hoard') {
      // Coins and broken plates lie flush beneath the live dragon.
      for (let j = 0; j < 390; j++) {
        const a = j * 2.4,
          radius = Math.sqrt(roll()) * 4.3
        const u = x + cos(a) * radius,
          v = z + 1 + 0.65 * sin(a) * radius
        shape(
          stone,
          j % 4 ? brass : 0xffdd66,
          u,
          0.02,
          v,
          0.21 + roll() * 0.24,
          0.025 + roll() * 0.075,
          0.21 + roll() * 0.22,
          a,
        )
      }
    }
    for (const s of [-1, 1]) {
      const u = x + s * (w - 1.42)
      if (mark === 'grove' || mark === 'geode' || mark === 'frost' || mark === 'spire') {
        for (let i = 0; i < 7; i++)
          jewel(
            u + roll() - 0.5,
            back + roll(),
            0,
            (i ? 1.1 : 3.3) + roll() * 1.7,
            i % 2 ? trim : gem,
            (roll() - 0.5) * 0.8,
          )
        light(u, back, 1.56, gem)
      } else if (mark === 'nest' || mark === 'hoard') {
        for (let j = 0; j < 52; j++) {
          const a = j * 2.4,
            radius = Math.sqrt(j / 52) * 1.62
          shape(
            stone,
            mark === 'hoard' ? (j % 2 ? 0xf9bd40 : brass) : 0x9b5934,
            u + cos(a) * radius,
            mark === 'hoard' ? 0.62 * (1 - radius / 1.7) : 0.25,
            back + sin(a) * radius,
            0.34,
            0.22,
            0.35,
            a,
          )
        }
        for (let i = 0; i < 4; i++)
          shape(
            sphere,
            i % 2 ? 0xf7deaf : 0xffae6d,
            u + cos(i * 1.6) * 0.52,
            0.62,
            back + sin(i * 1.6) * 0.52,
            0.4,
            0.7,
            0.42,
            0,
            0.24,
          )
        light(u, back, 1.36, gem)
      } else {
        for (let j = 0; j < 3; j++) {
          const v = back + j * 1.15
          shape(column, dark, u, 0.12, v, 0.55, 0.24, 0.55)
          shape(sphere, wall, u, 0.72, v, 0.44, 0.61, 0.44)
          shape(column, brass, u, 1.21, v, 0.3, 0.14, 0.3)
          light(u, v, 1.46, gem)
        }
      }
    }
    if (mark === 'throne') {
      for (let j = 0; j < 4; j++) box(trim, x, 0.1 + j * 0.2, back, 6 - j * 0.68, 0.2, 4 - j * 0.57)
      box(wall, x, 1.27, back, 2.6, 0.94, 1.74)
      for (let j = -4; j <= 4; j++)
        jewel(x + j * 0.33, back - 0.74, 1.58, 5 - Math.abs(j) * 0.68, gem, j * -0.08)
      for (const s of [-1, 1]) box(trim, x + s * 1.22, 1.92, back, 0.4, 0.75, 1.94)
    }
    if (mark === 'orbit' || mark === 'gears') {
      const v = back + 0.28
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 32; i++) {
          const a = (i * tau) / 32,
            r = 2.1 - 0.55 * k
          box(k ? gem : brass, x + sin(a) * r, 3 + cos(a) * r, v, r * 0.21, 0.122, 0.16, 0, -a, k ? 4 : 0)
          if (!k && i % 4 === 0)
            shape(stone, gem, x + sin(a) * r, 3 + cos(a) * r, v, 0.23, 0.23, 0.23, 0, 0, 4)
        }
      shape(sphere, gem, x, 3, v, 0.79, 0.79, 0.79, 0, 0, 4)
      light(x, v, 3, gem)
    }
  }
  if (!points.length) return
  const g = new T.BufferGeometry()
  // Pool the light in the stone at build time instead of one dynamic light per sconce.
  const bounce = new Float32Array(points.length)
  for (const [x, y, z, tint] of flames) {
    c.setHex(tint)
    for (let i = 0; i < points.length; i += 3) {
      const dx = x - points[i],
        dz = z - points[i + 2]
      const r = dx * dx + dz * dz
      if (r > 26) continue
      const k = ((26 - r) * 0.32) / (3 + r + (y - points[i + 1]) ** 2)
      bounce[i] += k * c.r
      bounce[i + 1] += k * c.g
      bounce[i + 2] += k * c.b
    }
  }
  g.setAttribute('bounce', new T.BufferAttribute(bounce, 3))
  g.setAttribute('anchor', new T.Float32BufferAttribute(anchors, 3))
  for (const [key, data, size] of [
    ['position', points, 3],
    ['normal', normals, 3],
    ['ink', colors, 3],
    ['effect', modes, 1],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(data, size))
  g.setIndex(indices)
  const mesh = new T.Mesh(g, mat)
  mesh.userData.flames = flames
  return mesh
}

export function vault(d, aura) {
  const palette = themes[d.x === 900 ? 'fire' : d.theme]
  const uniforms = {
    biome: { value: ['crypt', 'mine', 'cavern', 'astral'].indexOf(d.theme) },
    time: { value: 0 },
    eyes: { value: 0 },
    lit: { value: 0 },
    ember: { value: d.x === 900 ? 1 : 0 },
    facing: { value: new T.Vector2() },
    hero: { value: new T.Vector3() },
    haze: { value: new T.Color(palette[5]) },
    glow: { value: new T.Color(palette[4]) },
    grain: { value: noiseMap },
  }
  const mat = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: T.DoubleSide })
  const abyss = new T.PlaneGeometry(216, 216).rotateX(-PI / 2).translate(0, -9, 0)
  for (const key of ['anchor', 'bounce'])
    abyss.setAttribute(key, new T.Float32BufferAttribute(new Float32Array(12), 3))
  abyss.setAttribute('ink', new T.Float32BufferAttribute(new Float32Array(12), 3))
  abyss.setAttribute('effect', new T.Float32BufferAttribute([3, 3, 3, 3], 1))
  const root = new T.Mesh(abyss, mat)
  root.position.x = d.x
  const chunks = new Map()
  // One particle draw per floor. Updraft over lava, falling snow in the mine.
  const drift = new Float32Array(180 * 3)
  const dust = new T.BufferGeometry()
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({
      color: palette[4],
      map: aura ?? null,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: T.AdditiveBlending,
      size: 0.14,
    }),
  )
  dust.setAttribute('position', new T.BufferAttribute(drift, 3))
  motes.frustumCulled = false
  root.add(motes)
  const halos = Array.from({ length: 14 }, () => {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: aura ?? null,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    root.add(s)
    return s
  })
  let last = ''
  root.update = (p, axes, t, lit, low) => {
    const x = p.x - d.x,
      z = p.z
    uniforms.time.value = t
    uniforms.lit.value = +!!lit
    uniforms.eyes.value = +axes.eyes
    uniforms.hero.value.set(x, ground(p.x, z), z)
    uniforms.facing.value.set(axes.s, axes.c)
    dust.setDrawRange(0, low ? 70 : 180)
    motes.material.size = axes.tilt >= 30 ? 4 : 0.15
    for (let i = 0; i < dust.drawRange.count; i++) {
      const u = x + ((((i * 71.64 + 54 - x) % 27) + 27) % 27) - 13.5 + sin(t + i) * 0.3
      const v = z + ((((i * 17.73 + 54 - z) % 26) + 26) % 26) - 13
      const rise = (i * 0.775 + t * (d.ice ? -0.56 : 0.42)) % 6
      drift[i * 3] = u
      drift[i * 3 + 1] = ground(d.x + u, v) + ((rise + 6) % 6)
      drift[i * 3 + 2] = v
    }
    dust.attributes.position.needsUpdate = true
    const cx = Math.floor(x / 12),
      cz = Math.floor(z / 12)
    const key = cx + ',' + cz
    if (key !== last) {
      last = key
      const keep = new Set()
      for (let i = cx - 2; i <= cx + 2; i++)
        for (let j = cz - 2; j <= cz + 2; j++) {
          const id = i * 100 + j
          keep.add(id)
          if (chunks.has(id)) continue
          const part = district(d, i * 12, j * 12, mat, palette)
          chunks.set(id, part)
          if (part) root.add(part)
        }
      for (const [id, m] of chunks)
        if (!keep.has(id)) {
          if (m) {
            root.remove(m)
            m.geometry.dispose()
          }
          chunks.delete(id)
        }
    }
    const close = []
    for (const m of chunks.values())
      if (m) {
        for (const f of m.userData.flames) {
          const dx = f[0] - x,
            dz = f[2] - z,
            dist = dx * dx + dz * dz
          if (
            dist > 256 ||
            (!axes.eyes && dx * axes.s + dz * axes.c > 0.45 && Math.abs(dx * axes.c - dz * axes.s) < 8)
          )
            continue
          close.push({ f, dist })
        }
      }
    close.sort((a, b) => a.dist - b.dist)
    halos.forEach((s, i) => {
      s.visible = i < close.length && (!low || i < 7)
      if (!s.visible) return
      const [x, y, z, color] = close[i].f
      s.position.set(x, y, z)
      s.material.color.setHex(color)
      s.material.opacity = 0.52 + 0.09 * sin(t * 6 + x)
      s.scale.setScalar(3.75 + 0.32 * sin(t * 8 + z))
    })
  }
  root.release = () => {
    for (const m of chunks.values()) m?.geometry.dispose()
    for (const s of halos) s.material.dispose()
    dust.dispose()
    motes.material.dispose()
    abyss.dispose()
    mat.dispose()
  }
  return root
}
