import * as T from './vendor/three.module.min.js'
import { random, localObjects } from './world.js'
import { ground } from './relief.js'
import { woodAt } from './land.js'
import { farms, onFarm } from './farms.js'

const { sin, cos, PI } = Math
const up = new T.Vector3(0, 1, 0)
const point = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const polar = (a, r, y) => point(sin(a) * r, y, cos(a) * r)
const templates = new Map()
const castsShadow = new Set(['bramble', 'juniper', 'pear'])
const clock = { value: 0 },
  wind = { value: 0 }
const leaves = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
// The wind samples the world position so it crosses cell borders. The
// spring weight lives on each vertex, keeping stems rooted and cacti stiff.
leaves.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, { meadowTime: clock, meadowWind: wind })
  shader.vertexShader =
    'uniform float meadowTime, meadowWind;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    vec2 root = instanceMatrix[3].xz;
    float phase = dot(root,vec2(.71,.34)) - meadowTime*2.35;
    float gust = sin(phase) + .43*sin(phase*1.83 + position.z*4.0 + meadowTime);
    vec2 drift = meadowWind*uv.y*vec2(gust,.33*gust + .19*cos(phase));
    transformed += vec3(dot(drift,instanceMatrix[0].xz),0.,dot(drift,instanceMatrix[2].xz));`,
    )
}
export function meadowWind(t, weather) {
  clock.value = t
  wind.value = weather === 'storm' ? 0.115 : weather === 'wind' ? 0.082 : weather === 'rain' ? 0.05 : 0.031
}

// Build folded, tapered leaves and curved stems just once per species.
export { plant as plantGeometry, leaves as plantMaterial }
function plant(kind, lite) {
  const key = kind + '-' + lite
  if (templates.has(key)) return templates.get(key)
  const r = random(61835 + kind.charCodeAt(0) * 35 + kind.length)
  const xyz = [],
    rgb = [],
    uv = [],
    indices = []
  function vertex(v, c, weight) {
    xyz.push(v.x, v.y, v.z)
    rgb.push(c.r, c.g, c.b)
    const pliable = kind === 'grass' || kind === 'straw'
    const bend = kind === 'palm' ? Math.max(0,v.y-4.8)*0.46 :
      kind === 'pear' || kind === 'column' ? 0 : Math.max(0,v.y)
    uv.push(0, pliable ? weight : bend)
  }
  function leaf(base, a, length, height, width, arch, shade, tip, steps = lite ? 2 : 3) {
    const first = xyz.length / 3,
      color = new T.Color(shade),
      end = new T.Color(tip)
    for (let i = 0; i < steps; i++) {
      const t = i / steps
      const center = base
        .clone()
        .add(polar(a, length * t * (0.26 + 0.74 * t), height * t + arch * sin(PI * t)))
      const w = width * (0.55 + 0.45 * sin(PI * t)) * (1 - 0.46 * t)
      const tone = color.clone().lerp(end, t)
      for (const side of [-1, 0, 1]) {
        const v = center.clone().add(polar(a + PI / 2 + t * 0.38, w * side, side === 0 ? w * 0.38 : 0))
        vertex(
          v,
          tone.clone().multiplyScalar(side === 0 ? 1.18 : side > 0 ? 0.88 : 1),
          Math.max(0, center.y) * (t + 0.35),
        )
      }
      const n = first + i * 3
      if (i) indices.push(n - 3, n, n - 2, n, n + 1, n - 2, n - 2, n + 1, n - 1, n + 1, n + 2, n - 1)
    }
    const n = xyz.length / 3
    vertex(base.clone().add(polar(a, length, height)), end, Math.max(0, height + base.y) * 1.5)
    indices.push(n - 3, n, n - 2, n - 2, n, n - 1)
  }
  // Ellipsoids for petals, berries and cactus pads, cylinders for stems.
  function solid(center, scale, tint, axis, stem = false, angle = 0) {
    const shape = stem
      ? new T.CylinderGeometry(0.56, 1, 1, 5, 1, true)
      : scale[0] < 0.05
        ? new T.IcosahedronGeometry(1, scale[0] < 0.012 ? 0 : 1)
        : new T.SphereGeometry(1, 10, 7)
    shape.scale(...scale)
    shape.rotateY(angle)
    if (axis) shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, axis))
    shape.translate(center.x, center.y, center.z)
    const offset = xyz.length / 3,
      col = new T.Color(tint)
    for (let i = 0; i < shape.attributes.position.count; i++) {
      const v = point().fromBufferAttribute(shape.attributes.position, i)
      vertex(
        v,
        col.clone().multiplyScalar(0.66 + 0.47 * shape.attributes.uv.getY(i)),
        kind === 'pear' ? 0 : Math.max(0, v.y),
      )
    }
    if (shape.index) for (const i of shape.index.array) indices.push(offset + i)
    else for (let i = 0; i < shape.attributes.position.count; i++) indices.push(offset + i)
    shape.dispose()
  }
  const stem = (from, to, w, c) => {
    const delta = to.clone().sub(from)
    solid(from.clone().lerp(to, 0.5), [w, delta.length(), w], c, delta.normalize(), true)
  }
  if (kind === 'grass' || kind === 'straw' || kind === 'sedge') {
    const dry = kind === 'straw',
      reed = kind === 'sedge'
    for (let i = 0; i < (lite ? 6 : 11); i++) {
      const a = i * 2.4 + r() * 0.7,
        h = 0.15 + 0.235 * r()
      leaf(
        polar(a, 0.14 * r(), -0.038),
        a,
        0.06 + r() * 0.21,
        h * (reed ? 1.85 : 1),
        0.01 + r() * (reed ? 0.03 : 0.011),
        0.018 + r() * 0.076,
        dry ? 0x865521 : reed ? 0x224d35 : 0x344c16,
        dry ? 0xffdb77 : reed ? 0x98b544 : i % 3 ? 0xa4c849 : 0xc2ce63,
      )
      if (reed && i < 2) {
        const top = polar(a, 0.13, 0.69 + r() * 0.28)
        stem(point(), top, 0.009, 0x76813c)
        solid(top, [0.027, 0.1, 0.027], 0x773914, top.clone().normalize())
      }
    }
  } else if (kind === 'fern') {
    for (let i = 0; i < (lite ? 5 : 8); i++) {
      const a = i * 2.4,
        radius = 0.32 + r() * 0.36
      const at = (t) => polar(a, radius * t, 0.48 * Math.sin(2.84 * t) + 0.06 * t)
      for (let j = 1; j <= 8; j++) {
        const t = j / 8
        stem(at(t - 0.125), at(t), 0.007, 0x839d3e)
        for (const side of [-1, 1])
          leaf(
            at(t - 0.075),
            a + side * (1.29 - 0.62 * t),
            0.17 * (1.14 - t),
            0.047,
            0.031 * (1.2 - t),
            0.018,
            0x286443,
            0x92be48,
            2,
          )
      }
    }
  } else if (kind === 'palm') {
    // Stacked collars follow the curved trunk. The fronds bend beyond the crown.
    const trunk = t => point(0.94*t*t,5.6*t-0.18,0.18*sin(t*PI))
    const rings = lite ? 9 : 19
    for (let j=0;j<rings;j++) {
      const t=j/rings, next=(j+1)/rings
      const from=trunk(t), to=trunk(next+0.026)
      const w=0.32-0.12*sin(t*2.7)
      stem(to,from,w,j%3?0x94613c:0x75442d)
      stem(from,to,w*0.79,0x684129)
    }
    const crown=trunk(1)
    for (let i=0;i<(lite?10:15);i++) {
      const a=i*2.4, rise=1.2-0.56*(i%5), reach=2.1+r()*0.76
      const mid=t=>crown.clone().add(polar(a,reach*t,rise*t+0.9*sin(PI*t)))
      const steps=lite?5:9
      for (let j=1;j<=steps;j++) {
        const t=j/steps
        stem(mid((j-1)/steps),mid(t),0.065-0.046*t,0x81933c)
        leaf(mid(t-1/steps),a,reach/steps+0.08,mid(t).y-mid(t-1/steps).y,0.11,0.02,0x497331,0x90a339,2)
        for(const sign of [-1,1]) {
          const w=sin(PI*t*0.87)
          leaf(mid(t-0.5/steps),a+sign*(1.17-0.55*t),0.39+0.55*w,
            -0.22-0.46*t, lite?0.26:0.155,0.07,i%2?0x295a36:0x44622b,i%3?0xa9bb41:0x7db346,2)
        }
      }
    }
    for(let i=0;i<5;i++) solid(crown.clone().add(polar(i*2.4,0.25,-0.16-r()*0.28)),
      [0.145,0.2,0.145],i%2?0xae7030:0x894327)
  } else if (kind === 'column') {
    // Ribbed desert columns with independent elbows and blossom tips.
    function arm(path,width) {
      const n=lite?12:24
      for(let j=0;j<path.length;j++) {
        const [x,y,w,turn]=path[j]
        const base=xyz.length/3
        for(let i=0;i<n;i++) {
          const a=i*2*PI/n, d=width*w*(i%2?0.84:1)
          vertex(point(x+cos(a)*d*cos(turn),y-sin(turn)*cos(a)*d,sin(a)*d),
            new T.Color(i%2?0x296044:0x80ae58).multiplyScalar(0.75+y*0.1),0)
          if (j) {
            const b=base+i, c=base+(i+1)%n
            indices.push(b-n,b,c,c,c-n,b-n)
          }
        }
      }
      const [x,y]=path.at(-1)
      solid(point(x,y,0),[0.07,0.11,0.073],0xf07836)
    }
    arm([[0,-0.18,0.84,0],[0,2.92,1,0],[0,3.09,0.77,0],[0,3.16,0.14,0]],0.235)
    for (const sign of [-1,1]) {
      const h=sign===1?1.43:0.93
      arm([[0,h,0.82,sign*1.57],[sign*0.41,h,1,sign*1.43],
        [sign*0.62,h+0.13,1,sign*0.7],[sign*0.69,h+0.34,1,0],
        [sign*0.69,h+1.12,1,0],[sign*0.69,h+1.24,0.7,0],[sign*0.69,h+1.28,0.16,0]],0.174)
    }
  } else if (kind === 'hazel') {
    for(let j=0;j<(lite?6:9);j++) {
      const a=j*2.4, top=polar(a,0.34+r()*0.52,0.8+r()*0.72)
      const fork=top.clone().multiplyScalar(0.48)
      stem(point(0,-0.14,0),fork,0.05,0x56372a)
      stem(fork,top,0.031,0x765136)
      for(let k=0;k<4;k++) {
        const b=a+k*2.4
        const base=fork.clone().lerp(top,k/4)
        const tip=base.clone().add(polar(b,0.31,0.22))
        stem(base,tip,0.016,0x836238)
        for(let l=0;l<(lite?4:8);l++) {
          leaf(base.clone().lerp(tip,r()),b+l*2.4,0.16+0.19*r(),0.17*r()-0.05,
            0.095,0.09,0x1d4528,k<2?0x65923f:l%2?0xb1bd4d:0x84a93c,2)
        }
      }
    }
  } else if (kind === 'pear') {
    // Flat oval pads alternate their growth direction. Buds sit on the rim.
    function pad(base, a, tilt, h, depth) {
      const axis = polar(a, sin(tilt), cos(tilt))
      const at = (t) => base.clone().addScaledVector(axis, h * t)
      solid(at(0.46), [h * 0.315, h * 0.56, h * 0.136], depth ? 0x4b8669 : 0x78a855, axis, false, a)
      const lateral = polar(a + PI / 2, 1, 0)
      for (let j = 0; j < (lite ? 4 : 10); j++) {
        const f = 0.17 + (j % 5) * 0.148
        const v = at(f).addScaledVector(
          lateral,
          (j < 5 ? 1 : -1) * h * 0.125 * (1 - 0.18 * Math.abs(f - 0.5)),
        )
        v.addScaledVector(polar(a, cos(tilt), -sin(tilt)), (j % 2 ? 1 : -1) * h * 0.129)
        solid(v, [0.009, 0.013, 0.008], 0xe9cf78, axis)
      }
      if (depth) {
        for (const side of [-1, 1])
          pad(
            at(0.84),
            a + side * (0.4 + r() * 0.6),
            tilt * 0.52 + side * (0.29 + r() * 0.6),
            h * 0.79,
            depth - 1,
          )
      } else {
        const c = r() > 0.5 ? 0xd72e54 : 0xff9f28
        solid(at(1.05), [0.041, 0.067, 0.041], c, axis)
        solid(at(1.2), [0.028, 0.018, 0.028], 0xffda49, axis)
      }
    }
    pad(point(0, -0.08, 0), 0.9, 0.26, 0.48, 2)
    pad(point(0.08, -0.06, 0.07), -1.6, 0.68, 0.43, 1)
  } else if (kind === 'flowers') {
    for (let i = 0; i < (lite ? 2 : 4); i++) {
      const a = i * 2.4,
        base = polar(a, r() * 0.27, 0),
        bloom = base.clone().add(polar(a, 0.08, 0.23 + r() * 0.24))
      stem(base, bloom, 0.008, 0x56862c)
      leaf(base.clone().lerp(bloom, 0.35), a, 0.12, 0.08, 0.023, 0.04, 0x376628, 0x8db44c)
      for (let j = 0; j < 8; j++)
        leaf(
          bloom,
          (j * PI) / 4,
          0.081,
          0.017 + r() * 0.035,
          0.026,
          0.008,
          0xffbb33,
          i % 2 ? 0xffefcf : 0xfffcfb,
          2,
        )
      solid(bloom, [0.034, 0.036, 0.034], 0xe49715)
    }
  } else {
    const winter = kind === 'juniper'
    for (let i = 0; i < (lite ? 6 : 10); i++) {
      const a = i * 2.4,
        h = 0.3 + r() * 0.56,
        top = polar(a, 0.18 + r() * 0.36, h)
      stem(point(0, -0.06, 0), top, 0.022, 0x63442b)
      for (let j = 0; j < 3; j++) {
        const b = a + j * 2.4
        const base = top.clone().multiplyScalar(0.4 + j * 0.21),
          tip = base.clone().add(polar(b, 0.22, 0.11 + r() * 0.09))
        stem(base, tip, 0.01, 0x67512a)
        for (let l = 0; l < (lite ? 6 : 11); l++) {
          const tint = winter ? 0x85aba0 : l % 3 ? 0x82aa43 : 0xadc74c
          leaf(
            base.clone().lerp(tip, r()),
            b + l * 2.4,
            0.07 + r() * 0.106,
            0.025 + r() * 0.126,
            winter ? 0.019 : 0.049,
            0.038,
            winter ? 0x184545 : 0x244921,
            tint,
            2,
          )
        }
        if (j === 2 && i % 2 === 0)
          for (let k = 0; k < 4; k++)
            solid(
              tip.clone().add(polar(k * 2.4, 0.039, 0.025 * k)),
              [0.032, 0.04, 0.031],
              winter ? 0xae2635 : 0xba293b,
            )
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  // UV seams can leave unused pole vertices in the rounded pads.
  const normals = geo.attributes.normal
  for (let i = 0; i < normals.count; i++) {
    const n = point().fromBufferAttribute(normals, i)
    if (!n.lengthSq()) normals.setXYZ(i, 0, 1, 0)
    if (kind === 'grass' || kind === 'straw' || kind === 'sedge') {
      n.y = Math.abs(n.y) + 1.4
      n.normalize()
      normals.setXYZ(i, n.x, n.y, n.z)
    }
  }
  templates.set(key, geo)
  return geo
}

// One draw per local plant type. No terrain objects, hit boxes or save data.
export function plantBed(X, Z, lite) {
  const groups = new Map()
  const rnd = random(71475 + X * 1573 + Z * 773)
  const bushes = []
  function add(kind, x, z, scale, tint = 1) {
    if (!groups.has(kind)) groups.set(kind, [])
    groups.get(kind).push({ x, z, y: ground(x, z), angle: rnd() * PI * 2, scale, tint })
  }
  function plantAt(x, z, region, d, b, i) {
    if (d < 0.35 || b < -0.28 || farms.some((f) => onFarm({ x, z }, f))) return
    const chance = rnd(),
      grove = i < 185 && woodAt({ x, z }),
      frozen = region === 'frost'
    const wet = b < 0.72 || (region === 'bog' && b < 2.1)
    if (wet) {
      if (!frozen && region !== 'beach' && chance < 0.27) add('sedge', x, z, 0.65 + rnd() * 0.49)
      return
    }
    const dunes = region === 'beach',
      dry = region === 'steppe'
    const patch = 0.77 + 0.14 * sin(x * 1.7 + z * 0.63) + 0.21 * cos(z * 1.29 - x * 0.39)
    const size = patch * (0.68 + rnd() * 0.65)
    if (!frozen && (!dunes || chance < 0.12) && (!dry || chance < 0.51))
      add(dry || dunes ? 'straw' : 'grass', x, z, size * (dunes ? 1.24 : 1), 0.76 + rnd() * 0.46)
    if (i >= 185 || dunes || d < 1.12 || b < 1.2) return
    if (!dry && !frozen && region !== 'bog' && chance < 0.056) add('flowers', x, z, 0.63 + rnd() * 0.65)
    if (chance > 0.05 && chance < 0.15 && !frozen && !dry && (grove || region === 'bog'))
      add('fern', x, z, 0.55 + rnd() * 0.59)
    if (chance > (grove ? 0.034 : 0.017) || bushes.some((q) => Math.hypot(x - q.x, z - q.z) < 2.6)) return
    if (localObjects({ x, z }, 6).some((q) => Math.hypot(q.x - x, q.z - z) < (q.r || 0.16) + 1)) return
    const kind = frozen ? 'juniper' : dry ? 'pear' : 'bramble'
    bushes.push({ x, z })
    add(kind, x, z, (0.65 + rnd() * 0.56) * (frozen ? 0.75 : 1))
  }
  function finish(root) {
    const m = new T.Matrix4(),
      tint = new T.Color()
    for (const [kind, list] of groups) {
      const mesh = new T.InstancedMesh(plant(kind, lite), leaves, list.length)
      mesh.name = kind
      mesh.receiveShadow = true
      mesh.castShadow = !lite && castsShadow.has(kind)
      list.forEach(({ x, y, z, angle, scale, tint: v }, i) => {
        m.makeRotationY(angle)
          .scale(point(scale, scale, scale))
          .setPosition(x, y, z)
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, tint.setRGB(v, v, v))
      })
      root.add(mesh)
    }
    root.disposeMeadow = () => {
      root.geometry.dispose()
      for (const child of root.children) child.dispose()
    }
    return root
  }
  return { plantAt, finish }
}

// Keep instance transforms, colours and wind phase intact. The original seed
// scatters plants uniformly, so a shorter prefix thins a cell without a rebuild.
export function meadowDetail(root, lite, distance) {
  const far = distance > (root.farMeadow ? 11.5 : 13.5)
  const change = far !== !!root.farMeadow
  root.farMeadow = far
  const density = Math.max(0.35, 1 - Math.max(0, distance - 11.5) * 0.065)
  for (const mesh of root.children) {
    if (change && !lite) {
      mesh.geometry = plant(mesh.name, far)
      mesh.castShadow = !far && castsShadow.has(mesh.name)
      mesh.boundingSphere = null
    }
    if (mesh.name === 'grass' || mesh.name === 'straw') {
      // Bound the entire cell once for this geometry. The renderer otherwise
      // caches only the first sparse subset, hiding new blades on approach.
      if (mesh.boundingSphere === null && (density < 1 || change)) {
        mesh.count = mesh.instanceMatrix.count
        mesh.computeBoundingSphere()
      }
      mesh.count = Math.ceil(mesh.instanceMatrix.count * density)
    }
  }
}
