import { cap, around, floor, vec } from './elementFX.js'
import * as T from './vendor/three.module.min.js'
import { ground } from './relief.js'
import { zonesOfMagic, maxIceCuts, shattered, spread } from './elements.js'
import { grain } from './surfaces.js'

const { PI, sin, cos } = Math,
  tau = 2 * PI
const at = (x, z, h) => new T.Vector3(x, ground(x, z) + h, z)
const colors = {
  firewall: 0xff4915,
  meteors: 0xff6611,
  frostfield: 0x58ddff,
  hail: 0x8ac8ff,
  vortex: 0x8df8cb,
  trap: 0xff9348,
}

// Conforming ground cloth for the sigils. Positions are changed only when
// the pool slot is reused. The spell clock follows server time on late joins.
function sigil(scene) {
  const geometry = new T.PlaneGeometry(2, 2, 24, 24)
  const uniforms = {
    clock: { value: 0 },
    spread: { value: 1 },
    tint: { value: new T.Color() },
    shade: { value: 0 },
    fade: { value: 1 },
    noiseMap: { value: grain() },
    cutCount: { value: 0 },
    cuts: { value: Array.from({ length: maxIceCuts }, () => new T.Vector3()) },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
    varying vec2 q, worldXZ;
    void main(){
      q=2.*uv-1.;
      worldXZ=position.xz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    uniform sampler2D noiseMap;
    uniform int cutCount;
    uniform vec3 cuts[${maxIceCuts}];
    vec2 nucleus(vec2 cell){
      return .17+.66*fract(sin(vec2(dot(cell,vec2(23.42,57.3)),dot(cell,vec2(11.9,37.1))))*15439.);
    }
    float fracture(vec2 uv){
      vec2 cell=floor(uv), f=fract(uv);
      float a=3., b=3.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 shift=vec2(float(i),float(j));
        vec2 v=shift+nucleus(cell+shift)-f;
        float d=dot(v,v);
        b=min(b,max(a,d));
        a=min(a,d);
      }
      return 1.-smoothstep(.0,.047,b-a);
    }
    uniform vec3 tint;
    uniform float clock,shade,fade,spread;
    varying vec2 q, worldXZ;
    float band(float r,float s){return 1.-smoothstep(.006,.021,abs(r-s));}
    void main(){
      float r=length(q);
      float n=texture2D(noiseMap,q*.48+vec2(.01*clock,.0)).a;
      float stone=texture2D(noiseMap,q*.23).a;
      // Outside a disc alpha is exactly zero. Keep texture derivatives
      // uniform, but skip the expensive ice fracture in the corners.
      float front=shade<.5 ? max(abs(q.x),abs(q.y)) : r;
      if(front>=spread) discard;
      float a=atan(q.y,q.x+.00001);
      float edge=band(r,.963);
      float body=.24+.21*n;
      float shine=0.;
      if(shade<.5){
        r=max(abs(q.x),abs(q.y));
        edge=0.;
        body=.34+.32*n;
        shine=(1.-abs(q.y))*(.19+.23*sin(6.*clock+q.x*18.+n*9.));
      }else if(shade<1.5){
        for(int i=0;i<${maxIceCuts};i++){
          if(i>=cutCount) break;
          vec2 offset=worldXZ-cuts[i].xy;
          if(dot(offset,offset)<=cuts[i].z) discard;
        }
        float cracks=fracture(q*3.3+n*.055);
        body=.29+.55*stone;
        shine=cracks*.65+pow(max(0.,cos(6.*a+sin(11.*r)*.08)),24.)*.25;
      }else if(shade<2.5){
        shine=pow(max(0.,sin(4.*a+16.*r-clock*5.)),9.)*.65;
        body=.11;
      }else if(shade<3.5){
        shine=band(r,.77)+band(r,.53+.23*cos(5.*a-clock))+.48*band(r,.27);
        body=.12+.08*sin(clock*5.);
      }else if(shade>4.5){
        // Hail sweeps out in cold fronts. Only the solid ice field has cracks.
        float drift = texture2D(noiseMap, q*.67 + vec2(-clock*.15,clock*.04)).a;
        float mist = smoothstep(.27,.79,drift*.68+n*.43);
        float frontWave = .5+.5*cos(r*16. - clock*6.28 + drift*3. + .55*sin(5.*a));
        body = .13 + .34*mist;
        shine = .42*pow(frontWave,3.)*(mist+.35)+.12*mist;
        edge = .32*band(r,.965);
      }else{
        shine=band(r,fract(clock))*.52;
      }
      float power=edge+shine+(1.-smoothstep(.0,.06,spread-front))*min(1.,(1.-spread)*10.);
      float alpha=min(.92,body+power)*(1.-smoothstep(.94,1.,r));
      gl_FragColor=vec4(tint*(.42+.47*n+power)+vec3(.69*power),alpha*fade);
      #include <colorspace_fragment>
    }`,
  })
  const m = new T.Mesh(geometry, material)
  m.frustumCulled = false
  m.renderOrder = -1
  scene.add(m)
  return m
}
function matches(old, o) {
  return old.start === o.start && old.a === o.a && old.x === o.x && old.z === o.z &&
    old.r === o.r && old.width === o.width && old.key === o.key && old.blast === o.blast
}
function place(m, o, r, width) {
  const { position, uv } = m.geometry.attributes
  const c = cos(o.a),
    s = sin(o.a)
  for (let i = 0; i < position.count; i++) {
    const u = (2 * uv.getX(i) - 1) * r,
      v = (2 * uv.getY(i) - 1) * width
    const x = o.x + c * u + s * v,
      z = o.z - s * u + c * v
    position.setXYZ(i, x, ground(x, z) + 0.085, z)
  }
  position.needsUpdate = true
  const { start, a, x, z, key, blast } = o
  m.userData = { start, a, x, z, key, blast, r:o.r, width:o.width, points: [] }
}
export function fieldEffects(scene, fx) {
  const pool = []
  const { ribbon, light, shard, star, leaf, flame } = fx
  // Streams consume a whole ribbon synchronously. Keep its samples distinct
  // until the strip is written, then reuse them for the next strip.
  const path = Array.from({ length: 33 }, () => vec())
  const point = vec(), end = vec()
  function prepare(index, o, r, def) {
    const m = (pool[index] ??= sigil(scene))
    if (matches(m.userData, o)) return m
    // When a preceding field expires, move only the cached terrain data.
    // Mesh order, materials and transparent sorting stay tied to their slots.
    let j = index + 1
    while (j < pool.length && !matches(pool[j].userData, o)) j++
    if (j === pool.length) {
      place(m, o, r, o.width || def.width || r)
      m.material.uniforms.tint.value.set(colors[o.key])
      m.material.uniforms.shade.value =
        o.key === 'hail' ? 5 : def.width ? 0 : def.seconds ? 1 : def.wind ? 2 : def.trigger && !o.blast ? 3 : 4
    } else {
      const other = pool[j]
      const pos = m.geometry.attributes.position
      const old = m.userData
      m.geometry.setAttribute('position', other.geometry.attributes.position)
      other.geometry.setAttribute('position', pos)
      m.userData = other.userData
      other.userData = old
      for (const key of ['tint', 'shade']) {
        const value = m.material.uniforms[key].value
        m.material.uniforms[key].value = other.material.uniforms[key].value
        other.material.uniforms[key].value = value
      }
    }
    return m
  }
  function wall(o, t, r, fade, low) {
    const c = cos(o.a),
      s = sin(o.a)
    const n = low ? 18 : 32
    light(at(o.x, o.z, 1.3), 0xff8a36, fade * (28 + 4 * sin(17 * t)))
    // Stagger the two banks so there is fire even when looking down the wall.
    for (let i = 0; i < n; i++) {
      const d = ((2 * (i + 0.5)) / n - 1) * r
      const w = ((i % 2 ? 0.37 : -0.37) + 0.18 * sin(i * 1.7 + t)) * (o.width || 1) * r / (o.r || r)
      const p = at(o.x + d * c + w * s, o.z - d * s + w * c, -0.15)
      const h = 2.21 + 0.65 * sin(t * 4 + i * 8) + 0.53 * cos(t * 5.7 + i * 2.35)
      const b = low ? 0.63 : 0.45
      flame(p, 0xffffff, fade, b, h, b, t + 2.4 * i, 0.13 * sin(i + t))
      if (!low)
        flame(
          at(o.x + d * c - w * s, o.z - d * s - w * c, -0.08),
          0xffffff,
          0.82 * fade,
          b * 0.81,
          h * 0.68,
          b,
          t + i,
          0.16
        )
      for (let j = 0; j < (low ? 1 : 3); j++) {
        const f = (t * (0.64 + 0.16 * j) + i * 0.618 + j * 0.3) % 1
        const q = around(p, i + t * 0.9, f * 0.68, h * 0.5 + f * 2.17)
        star(q, j ? 0xff8c1f : 0xffe270, fade * (1 - f), 0.029, 0.13, 0.024, i, 0.57 * sin(t + i))
      }
    }
  }
  function vortex(o, t, r, fade, low) {
    const p = floor(o, 0.07)
    const steps = low ? 14 : 32
    fx.funnel(p, 0xa1ffe3, fade, r * 0.89, 4.35, r * 0.89, t * 1.6)
    for (let i = 0; i < (low ? 4 : 8); i++) {
      ribbon(
        i % 2 ? 0xa9ffdb : 0x85e2ff,
        0.07 + 0.031 * (i % 3),
        fade * 0.84,
        (k) => {
          const f = (i + k) / (low ? 4 : 8)
          const a = t * 5.7 + i * 2.4 + k * 5, d = r * (0.14 + 0.72 * f ** 1.35)
          return path[Math.round(k * steps)].set(p.x + d * sin(a), p.y + f * 3.93, p.z + d * cos(a))
        },
        steps,
        true
      )
    }
    for (let i = 0; i < (low ? 17 : 44); i++) {
      const f = (i * 0.618 + t * 0.44) % 1,
        a = t * 4.8 + i * 2.4
      const q = around(p, a, r * (0.12 + f * 0.79), 3.97 * f)
      leaf(q, i % 2 ? 0xb5e671 : 0xffcf84, fade * sin(f * PI), 0.063, 0.23, 0.09, a, t * 7 + i)
    }
  }
  function storm(o, t, r, fade, low, points) {
    const hail = o.key === 'hail'
    const count = hail ? (low ? 23 : 48) : low ? 5 : 9
    for (let i = 0; i < count; i++) {
      const time = t * (hail ? 1.86 : 1) + i * 0.618
      const f = time % 1, cycle = Math.floor(time)
      if (points[i]?.cycle !== cycle || points[i].r !== r) {
        const a = i * 2.4 + cycle * 1.62
        const d = r * Math.sqrt((i * 0.413 + 0.19) % 1) * 0.92
        points[i] = { cycle, r, a, base: at(o.x + d * cos(a), o.z + d * sin(a), 0.12) }
      }
      const b = point.copy(points[i].base)
      if (f < 0.77) {
        const h = (1 - (f / 0.77) ** 1.5) * 9
        b.add(end.set(-0.35 * h, h, -0.2 * h))
        end.set(b.x - 0.84, b.y + 2.4, b.z - 0.48)
        if (hail) {
          shard(b, 0xb9edff, fade, 0.13, 0.36, 0.13, 1, -0.38)
          ribbon(0xb7eaff, 0.068, 0.88 * fade, (u) => path[Math.round(u * 3)].copy(end).lerp(b, u), 3, true)
        } else fx.comet(b, end, 0.34, fade, t + i, true)
      } else {
        const k = (f - 0.77) / 0.23
        if (hail) {
          star(b, 0xd2ffff, fade * (1 - k), 0.21, 0.69, 0.21, points[i].a, k)
          const width = 0.18 + k * 0.67
          fx.loop(b, 0x9ce5ff, fade * (1 - k), width, width, 1, 0, PI/2)
        } else fx.erupt(b, 1.23, k, fade)
      }
    }
  }
  return (fields, clock, low, p) => {
    let used = 0
    for (const o of fields) {
      const def = zonesOfMagic[o.key]
      if (!def || clock < o.start || clock >= o.until || (p && Math.hypot(p.x - o.x, p.z - o.z) > 38)) continue
      const t = (clock - o.start) * 0.001,
        fade = Math.min(1, (o.until - clock) / 370)
      const outer = def.trigger && !o.blast ? def.trigger : (o.r || def.r)
      const size = spread(o, clock)
      const r = outer * size
      const m = prepare(used++, o, outer, def)
      m.material.uniforms.spread.value = size
      const { points } = m.userData
      m.visible = true
      m.material.uniforms.clock.value = t
      m.material.uniforms.fade.value = fade
      const { cutCount, cuts } = m.material.uniforms
      cutCount.value = o.cuts?.length || 0
      o.cuts?.forEach(({ x, z, r }, i) => cuts.value[i].set(x, z, r * r))

      if (o.blast) {
        fx.erupt(floor(o, 0.37), r, cap((clock - o.blast) / 690))
      } else if (def.trigger) {
        const s = cap(t / 0.55) * fade
        for (let i = 0; i < 10; i++) {
          const a = (i * tau) / 10
          const q = point.copy((points[i] ??= floor(around(o, a, r * 0.73))))
          q.y += 0.16 * s
          fx.shard(q, 0xff9632, s, 0.106, 0.47 * s, 0.1, a, -0.74)
          star(
            floor(around(o, a + t * 0.74, r * 0.43), 0.16 + 0.056 * sin(t * 6)),
            0xffaa33,
            s,
            0.055,
            0.17,
            0.055,
            a
          )
        }
      } else if (def.width) wall(o, t, r, fade, low)
      else if (def.wind) vortex(o, t, r, fade, low)
      else if (o.key === 'frostfield') {
        const count = low ? 21 : 43
        for (let i = 0; i < count; i++) {
          const f = (t * 0.44 + i * 0.618) % 1,
            a = i * 2.4
          if (points[i]?.r !== r) points[i] = {
            r,
            base: floor(around(o, a, r * (0.87 + 0.09 * sin(i)))),
            height: 0.32 + 0.5 * cos(i * 7.32) ** 2,
          }
          const ice = points[i]
          const q = point.copy(ice.base)
          if (shattered(o, ice.base)) {
            const cut = o.cuts.find(c => (q.x - c.x) ** 2 + (q.z - c.z) ** 2 <= c.r ** 2)
            const u = cap((clock - cut.at) / 490)
            if (u < 1) {
              q.x += sin(a) * u * 0.9
              q.z += cos(a) * u * 0.9
              q.y += 5 * u * (1 - u)
              shard(q, 0xcaffff, 1 - u, 0.14, ice.height * 0.7, 0.1, a + u * tau, u * 3)
            }
            continue
          }
          const h = ice.height * fade * cap(t * 3 + 0.4)
          q.y += h * 0.38
          shard(q, 0x9eefff, fade, 0.16, h, 0.13, a, 0.41)
          q.y += f * 1.38
          star(q, 0xc0ffff, (1 - f) * fade, 0.051, 0.14, 0.05, a, t)
        }
      } else storm(o, t, r, fade, low, points)
    }
    for (let i = used; i < pool.length; i++) pool[i].visible = false
  }
}
