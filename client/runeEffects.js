import * as T from './vendor/three.module.min.js'
import { runeItems } from './runeLore.js'

export const runeDuration = 2.6
const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
const colors = { ember: 0xff6122, frost: 0x59dfff, storm: 0x9b79ff }
// Metres in the artist's prop space, before mounting in either hand. A bow
// lights from the grip outwards. Lightning takes a shortcut between nocks.
const paths = {
  blade: [
    [0, 0.14],
    [0, 0.95],
  ],
  fencing: [
    [0.054, 0.15],
    [0.054, 1.08],
  ],
  axe: [
    [0, 0.08],
    [0, 0.53],
    [0.05, 0.68],
    [0.215, 0.74],
  ],
  mace: [
    [0, 0.09],
    [0, 0.55],
    [0, 0.77],
  ],
  magic: [
    [0.06, 0.02],
    [0.036, 0.19],
    [-0.038, 0.33],
    [-0.04, 0.55],
    [-0.01, 0.81],
  ],
  archery: [
    [-0.097, -0.61],
    [-0.045, -0.46],
    [0.07, -0.32],
    [0.093, -0.17],
    [0.084, 0],
    [0.093, 0.17],
    [0.07, 0.32],
    [-0.045, 0.46],
    [-0.097, 0.61],
  ],
  crossbow: [
    [-0.35, 0.46],
    [-0.19, 0.535],
    [-0.03, 0.583],
    [0.13, 0.535],
    [0.292, 0.46],
  ],
}
const profiles = {
  hands: {
    blade: [
      [0, 0.12],
      [0, 0.82],
    ],
    fencing: [
      [0, 0.12],
      [0, 0.91],
    ],
    axe: [
      [0, 0.12],
      [0, 0.48],
      [-0.18, 0.5],
    ],
    mace: [
      [0, 0.12],
      [0, 0.54],
    ],
    magic: [
      [0, 0.12],
      [0, 0.55],
    ],
    archery: [
      [-0.076, -0.65],
      [-0.12, -0.54],
      [0.015, -0.28],
      [0, 0],
      [0.015, 0.28],
      [-0.12, 0.54],
      [-0.076, 0.65],
    ],
    crossbow: [
      [-0.36, 0.22],
      [-0.26, 0.36],
      [0, 0.44],
      [0.26, 0.36],
      [0.36, 0.22],
    ],
  },
  simple: {
    archery: [
      [-0.19, -0.56],
      [0.16, -0.4],
      [0.33, 0],
      [0.16, 0.4],
      [-0.19, 0.56],
    ],
    crossbow: [
      [-0.37, 0.48],
      [0.37, 0.48],
    ],
    magic: [
      [0, 0.06],
      [0, 1.1],
    ],
  },
  block: {
    archery: [
      [-0.3, -1.03],
      [-0.09, -0.65],
      [0.08, 0],
      [-0.09, 0.65],
      [-0.3, 1.03],
    ],
    crossbow: [
      [-0.6, 0.8],
      [0.6, 0.8],
    ],
  },
}
const cache = new Map()
const { PI, sin, cos } = Math
function create(path, kind, full, horizontal) {
  const pos = [],
    offsets = [],
    uv = [],
    data = [],
    indices = []
  const curve = new T.CatmullRomCurve3(path.map(([x, y]) => new T.Vector3(x, y, 0)))
  const along = (x, y, z) => (horizontal ? [y, x, z] : [x, y, z])
  function vertex(p, d, x, y, t, type, seed) {
    pos.push(...p)
    offsets.push(...d)
    uv.push(x, y)
    data.push(t, type, seed)
    return pos.length / 3 - 1
  }
  function quad(i) {
    indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3)
  }
  function sprite(t, type, seed, d = [0, 0, 0]) {
    const p = curve.getPoint(t)
    quad(pos.length / 3)
    for (const y of [-1, 1]) for (const x of [-1, 1]) vertex(p, d, x, y, t, type, seed)
  }
  // A row of soft lights hugs the model. This is the entire distant mesh.
  for (let i = 0; i <= 12; i++) sprite(i / 12, 0, i)
  if (full) {
    for (let i = 0; i < 32; i++) {
      const a = i * 2.4
      sprite((i + 0.5) / 32, 1, i, along(cos(a) * 0.11, 0.1 + sin(i) * 0.07, sin(a) * 0.11))
    }
    if (kind === 'frost') {
      // Six-sided spears with distinct lit faces. Grow around the base,
      // leaving both the socket and the engraved surface visible.
      for (let i = 0; i < 22; i++) {
        const t = (i + 0.5) / 22,
          p = curve.getPoint(t),
          a = i * 2.4
        const h = 0.112 + 0.114 * (0.5 + 0.5 * sin(93 * i))
        const dir = new T.Vector3(...along(cos(a), 0.58, sin(a))).normalize()
        const u = new T.Vector3(...along(-sin(a), 0, cos(a)))
        const v = new T.Vector3().crossVectors(dir, u)
        function facet(j, l, r, shade) {
          const q = dir
            .clone()
            .multiplyScalar(l * h)
            .addScaledVector(u, r * h * cos((j * PI) / 3))
            .addScaledVector(v, r * h * sin((j * PI) / 3))
          return vertex(p, q, l, shade, t, 2, i)
        }
        for (let j = 0; j < 6; j++) {
          const b = 0.53 + 0.42 * sin(j * 3.8 + i)
          const base = facet(j, 0, 0, b),
            left = facet(j, 0.61, 0.144, b),
            right = facet(j + 1, 0.61, 0.144, b),
            top = facet(j, 1, 0, b)
          indices.push(base, left, right, left, right, top)
        }
      }
    } else if (kind === 'ember') {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i <= 48; i++) {
          const t = i / 48
          if (i < 48) quad(pos.length / 3)
          for (const x of [-1, 1]) vertex(curve.getPoint(t), along(1, 0, 0), x, 0, t, 3, j)
        }
    } else if (kind === 'storm') {
      const arc = (t) => curve.getPoint(0).lerp(curve.getPoint(1), t)
      for (let j = 0; j < 7; j++) {
        const count = j ? 7 : 36,
          origin = (j * 5) / 36
        const reach = along((j % 2 ? 1 : -1) * 0.14, 0.095, 0.073)
        for (let i = 0; i <= count; i++) {
          const f = i / count,
            t = j ? origin : f
          const p = arc(t)
          if (j) p.addScaledVector(new T.Vector3(...reach), f)
          if (i < count) quad(pos.length / 3)
          for (const x of [-1, 1]) vertex(p, along(1, 0, 0), x, f, t, 4, j)
        }
      }
    }
  }
  const g = new T.BufferGeometry()
  for (const [key, arr, n] of [
    ['position', pos, 3],
    ['offset', offsets, 3],
    ['uv', uv, 2],
    ['info', data, 3],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(arr, n))
  g.setIndex(indices)
  g.computeBoundingSphere()
  g.boundingSphere.radius += 0.35
  return g
}

// One material for every weapon. All motion is computed from a single phase,
// including the moving ribbon, crystal growth and forked discharge.
const uniforms = {
  tint: { value: new T.Color() },
  phase: { value: 0 },
  grade: { value: 0 },
  fork: { value: 0 },
  ice: { value: 0 },
}
const material = new T.ShaderMaterial({
  uniforms,
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  vertexShader: `
 attribute vec3 offset,info;
 uniform float phase, grade, fork, ice;
 varying vec2 coord;
 varying float feature, power;
 void main(){
   float t=info.x, seed=info.z;
   feature=info.y;
   coord=uv;
   float u=mix(t,abs(2.*t-1.),fork);
   u=mix(u,1.-u,ice);
   float sweep=phase*1.46-.23;
   float diff=sweep-u;
   float wave=exp(-19.*diff*diff);
   float pulse=sin(phase*3.14159);
   float k=grade<2.? .29 : grade<3.? pulse*.68 : wave;
   vec3 p=position;
   vec2 screen=vec2(0.);
   if(feature==0.){
     power=.54*k;
     screen=uv*(.055+.065*k);
   }else if(feature==1.){
     float age=clamp((diff+.1)*2.65,0.,1.);
     p+=offset*(.13+age*1.24);
     power=sin(age*3.14159)*(.73+.26*cos(seed*23.+phase*31.));
     screen=uv*(.007+.015*power);
   }else if(feature==2.){
     float growth=smoothstep(-.1,.08,diff)*(1.-smoothstep(.22,.62,diff));
     p+=offset*growth;
     power=growth;
   }else if(feature==3.){
     float a=seed*2.0944+u*10.-phase*11.+sin(u*18.+phase*9.);
     vec3 radial=offset*cos(a)+vec3(0.,0.,sin(a));
     p+=radial*(.023+.045*k+.014*sin(25.*t+phase*19.+seed));
     screen=uv.x*vec2(offset.xy)*(.005+.035*k);
     power=k;
   }else{
     float branch=step(.5,seed);
     float shape=sin(t*3.14159);
     float clock=phase*16.;
     float j=sin(93.*t+clock)*.022+cos(t*42.-clock*1.7)*.022
              +sin(437.*t*t+clock*.8)*.026;
     float f=sin(uv.y*3.14159)*branch;
     p+=offset*(shape*(j+.061*sin(t*5.+clock*.34))+f*.034*sin(uv.y*27.+seed+clock));
     p.z+=shape*(.047+.03*sin(t*79.+clock))+.02*f;
     screen=uv.x*offset.xy*mix(.036,.024,branch);
     power=(.26+.73*pulse)*(.92+.08*sin(clock*3.))*(1.-branch*uv.y);
   }
   if(grade>=2.)power*=smoothstep(0.,.09,phase)*(1.-smoothstep(.88,1.,phase));
   vec4 mv=modelViewMatrix*vec4(p,1.);
   // Project width in view space even when a blade turns edge-on.
   vec2 width=screen;
   if(feature>=3.){
     vec2 axis=(modelViewMatrix*vec4(offset.y,offset.x,0.,0.)).xy;
     width=vec2(axis.y,-axis.x)*length(screen)*sign(uv.x)/max(.0001,length(axis));
   }
   mv.xy+=width*length(modelViewMatrix[0].xyz);
   gl_Position=projectionMatrix*mv;
 }`,
  fragmentShader: `
 varying vec2 coord;
 varying float feature,power;
 uniform vec3 tint;
 void main(){
   float d=length(coord);
   vec3 c=tint;
   float alpha=power;
   if(feature<1.5){
     float core=max(0.,1.-d);
     alpha*=core*core;
     if(feature>.5){
       c=mix(tint,vec3(1.,.95,.75),core);
       alpha=power*core;
     }
   }else if(feature<2.5){
     c=mix(vec3(.018,.11,.44),tint,coord.y);
     c=mix(c,vec3(.87,1.,1.),pow(coord.x,3.));
     alpha*=.92;
   }else{
     float x=abs(coord.x);
     float core=1.-smoothstep(.015,.23,x);
     alpha*=max(core,pow(max(0.,1.-x),2.));
     c=mix(tint,feature<3.5?vec3(1.,.72,.14):vec3(.91,.97,1.),core);
   }
   gl_FragColor=vec4(c,alpha);
   #include <colorspace_fragment>
 }`,
})
material.forceSinglePass = true

export function weaponEffect(host, mode, id, profile = 'prop') {
  const rune = runeItems[id]
  if (!host || !Object.hasOwn(paths, mode) || !rune || !Object.hasOwn(colors, rune.kind) || !rune.tier) return
  const { kind, tier } = rune
  const bow = mode === 'archery' || mode === 'crossbow'
  const path = profiles[profile]?.[mode] || paths[mode]
  function meshData(level) {
    const key = mode + '/' + profile + '/' + level
    if (!cache.has(key)) cache.set(key, create(path, level, level !== 'glow', mode === 'crossbow'))
    return cache.get(key)
  }
  const glow = meshData('glow')
  const near = tier < 3 ? glow : meshData(tier === 3 ? 'sparks' : kind)
  const mesh = new T.Mesh(near, material)
  mesh.name = 'runeEffect'
  mesh.visible = false
  mesh.raycast = () => {}
  if (profile === 'hands') {
    if (mode === 'archery') mesh.rotation.y = Math.PI / 2
    if (mode === 'crossbow') {
      mesh.rotation.x = -Math.PI / 2
      mesh.position.y = 0.08
    }
  } else if (profile === 'block') {
    mesh.position.y = -0.68
    if (mode === 'archery') mesh.rotation.y = -Math.PI / 2
    else {
      mesh.rotation.x = Math.PI / 2
      mesh.scale.setScalar(1.6)
    }
  } else if (profile === 'simple' && mode === 'crossbow') {
    mesh.rotation.x = Math.PI / 2
    mesh.position.y = 0.1
  }
  host.add(mesh)
  let phase = 0
  mesh.onBeforeRender = () => {
    uniforms.tint.value.set(colors[kind])
    uniforms.phase.value = phase
    uniforms.grade.value = tier
    uniforms.fork.value = Number(bow)
    uniforms.ice.value = Number(kind === 'frost')
    material.uniformsNeedUpdate = true
  }
  function show(value, distance = 0, low = false) {
    phase = value
    mesh.visible = distance < 25 && (tier === 1 || (value > 0 && value < 1))
    mesh.geometry = low || distance >= 12 ? glow : near
  }
  const offset = ((host.id * 0.61803398875) % 1) * 12
  function update(seconds, distance = 0, low = false) {
    show(reduced?.matches ? 0 : ((seconds + offset) % 12) / runeDuration, distance, low)
  }
  show(0)
  return { show, update, mesh, tier }
}
