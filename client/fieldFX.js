import * as T from './vendor/three.module.min.js'
import { ground } from './relief.js'
import { zonesOfMagic } from './elements.js'
import { grain } from './surfaces.js'

const { PI, sin, cos } = Math,
  tau = 2 * PI
const at = (x, z, h) => new T.Vector3(x, ground(x, z) + h, z)
const colors = {
  firewall: 0xff4915,
  meteors: 0xff6611,
  frostfield: 0x58ddff,
  hail: 0x649aff,
  vortex: 0x8df8cb,
  trap: 0xff9348,
}

// Conforming ground cloth for the sigils. Positions are changed only when
// the pool slot is reused. The spell clock follows server time on late joins.
function sigil(scene) {
  const geometry = new T.PlaneGeometry(2, 2, 24, 24)
  const uniforms = {
    clock: { value: 0 },
    tint: { value: new T.Color() },
    shade: { value: 0 },
    fade: { value: 1 },
    noiseMap: { value: grain() },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
    varying vec2 q;
    void main(){
      q=2.*uv-1.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    uniform sampler2D noiseMap;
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
    uniform float clock,shade,fade;
    varying vec2 q;
    float band(float r,float s){return 1.-smoothstep(.006,.021,abs(r-s));}
    void main(){
      float r=length(q);
      float a=atan(q.y,q.x+.00001);
      float n=texture2D(noiseMap,q*.48+vec2(.01*clock,.0)).a;
      float stone=texture2D(noiseMap,q*.23).a;
      float edge=band(r,.963);
      float body=.24+.21*n;
      float shine=0.;
      if(shade<.5){
        r=max(abs(q.x),abs(q.y));
        edge=0.;
        body=.34+.32*n;
        shine=(1.-abs(q.y))*(.19+.23*sin(6.*clock+q.x*18.+n*9.));
      }else if(shade<1.5){
        float cracks=fracture(q*3.3+n*.055);
        body=.29+.55*stone;
        shine=cracks*.65+pow(max(0.,cos(6.*a+sin(11.*r)*.08)),24.)*.25;
      }else if(shade<2.5){
        shine=pow(max(0.,sin(4.*a+16.*r-clock*5.)),9.)*.65;
        body=.11;
      }else if(shade<3.5){
        shine=band(r,.77)+band(r,.53+.23*cos(5.*a-clock))+.48*band(r,.27);
        body=.12+.08*sin(clock*5.);
      }else{
        shine=band(r,fract(clock))*.52;
      }
      float power=edge+shine;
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
function place(m, o, r, width, shade) {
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
  m.material.uniforms.tint.value.set(colors[o.key])
  m.material.uniforms.shade.value = shade
  m.userData.stamp = Symbol()
  m.userData.start = o.start
  m.userData.a = o.a
  m.userData.x = o.x
  m.userData.z = o.z
  m.userData.key = o.key
  m.userData.blast = o.blast
}
function fireSheet(scene) {
  const mat = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 }, fade: { value: 1 }, noiseMap: { value: grain() } },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
    varying vec2 v;
    void main(){
      v=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec2 v;
    uniform sampler2D noiseMap;
    uniform float clock,fade;
    void main(){
      vec2 p=vec2(v.x*1.7,v.y*.36-clock*.56);
      float warp=texture2D(noiseMap,p*.51).a;
      p.x+=.12*warp*v.y;
      float n=texture2D(noiseMap,p).a*.66+texture2D(noiseMap,2.1*p+vec2(.0,clock*.44)).a*.34;
      float heat=smoothstep(.05,.87,n+.42-1.09*v.y);
      float strength=smoothstep(.0,.3,heat)*smoothstep(0.,.04,min(v.x,1.-v.x));
      vec3 color=mix(vec3(.73,.033,.005),vec3(1.,.98,.32),pow(heat,3.8));
      gl_FragColor=vec4(color,strength*fade*.91);
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1, 36, 1), mat)
  mesh.frustumCulled = false
  scene.add(mesh)
  return mesh
}
export function fieldEffects(scene, { gem, beam, loop, batch }) {
  const pool = []
  const light = new T.PointLight(0xff8d42, 0, 9)
  scene.add(light)
  const walls = []
  const cinder = batch(new T.IcosahedronGeometry(1, 1), 120)
  return (fields, clock, low, p) => {
    let used = 0
    light.intensity = 0
    let burning = 0
    for (const o of fields) {
      const def = zonesOfMagic[o.key]
      if (!def || clock >= o.until || Math.hypot(p.x - o.x, p.z - o.z) > 38) continue
      const t = (clock - o.start) * 0.001,
        fade = Math.min(1, (o.until - clock) / 370)
      const r = def.trigger && !o.blast ? def.trigger : def.r
      const m = (pool[used] ??= sigil(scene))
      used++
      const old = m.userData
      if (
        old.start !== o.start ||
        old.a !== o.a ||
        old.x !== o.x ||
        old.z !== o.z ||
        old.key !== o.key ||
        old.blast !== o.blast
      )
        place(
          m,
          o,
          r,
          def.width || r,
          def.width ? 0 : def.seconds ? 1 : def.wind ? 2 : def.trigger && !o.blast ? 3 : 4,
        )
      m.visible = true
      m.material.uniforms.clock.value = t
      m.material.uniforms.fade.value = fade
      const x = o.x,
        z = o.z
      if (!light.intensity && def.heat && (!def.trigger || o.blast)) {
        light.position.copy(at(x, z, 1.48))
        light.intensity = fade * (o.blast ? 69 : 24 + 6 * sin(17 * t))
      }
      if (o.blast) {
        const f = (clock - o.blast) / 690
        loop(at(x, z, 0.24), 0xffb13a, fade, r * Math.sqrt(f), r * Math.sqrt(f), 1, 0, PI / 2)
        for (let i = 0; i < 60; i++) {
          const a = i * 2.4,
            d = r * (1 - (1 - f) ** 3) * (0.5 + (0.5 * (i % 8)) / 7)
          const b = at(x + d * cos(a), z + d * sin(a), 0.12 + (1 + (i % 4)) * sin(f * PI) * 0.67)
          cinder(b, i % 3 ? 0xff5510 : 0xffcb45, fade, 0.38 * (1 - f))
          beam(b, b.clone().lerp(at(x, z, 0.3), 0.31), 0xff9f22, fade, 0.024)
        }
      } else if (def.trigger) {
        const s = Math.min(1, t / 0.55)
        for (let i = 0; i < 5; i++) {
          const a = (i * tau) / 5 + t * 0.2
          gem(
            at(x + cos(a) * r * 0.77, z + sin(a) * r * 0.77, 0.23 + 0.08 * sin(4 * t)),
            0xffaa33,
            fade * s,
            0.072,
            0.16,
            0.072,
            a,
          )
        }
      } else if (def.width) {
        const flame = (walls[burning] ??= fireSheet(scene))
        burning++
        flame.visible = true
        flame.material.uniforms.clock.value = t
        flame.material.uniforms.fade.value = fade
        const c = cos(o.a),
          s = sin(o.a)
        if (flame.userData.stamp !== m.userData.stamp) {
          const { position, uv } = flame.geometry.attributes
          for (let i = 0; i < position.count; i++) {
            const along = (uv.getX(i) * 2 - 1) * r
            const x1 = x + c * along,
              z1 = z - s * along
            position.setXYZ(i, x1, ground(x1, z1) + uv.getY(i) * 3.2 - 0.08, z1)
          }
          position.needsUpdate = true
          flame.userData.stamp = m.userData.stamp
        }
        const n = low ? 56 : 92
        for (let i = 0; i < n; i++) {
          const u = (((i * 0.618 + t * 0.004) % 1) - 0.5) * r * 2,
            v = 0.62 * sin(i * 31)
          const f = (t * 1.29 + i * 0.754) % 1
          const b = at(x + c * u + s * v, z - s * u + c * v, 0.14)
          const h = (0.44 + sin(PI * f) * 1.8) * (0.85 + 0.23 * cos(u * 3 + t * 4))
          b.y += h * 0.47
          gem(b, 0xff7108, 0.36 * fade, 0.081, 0.29, 0.066, i, 0.23)
          b.y += f * 2.7
          b.x += 0.38 * sin(i + 6 * f)
          gem(b, 0xffba39, fade * (1 - f), 0.029, 0.11, 0.029, i, 0.6)
        }
      } else if (def.wind) {
        for (let i = 0; i < 7; i++) {
          let last
          for (let j = 0; j <= 31; j++) {
            const k = j / 31,
              a = t * 4.1 + i * 2.4 + k * 3.1
            const h = 0.2 + (i + k) * 0.5,
              d = 0.43 + h * 0.82
            const b = at(x + d * cos(a), z + d * sin(a), h)
            if (last) beam(last, b, i % 2 ? 0xa9ffdb : 0x85e2ff, k * fade, 0.008 + k * 0.034)
            if (j % 7 === 0) gem(b, 0xb5e671, fade, 0.09, 0.04, 0.22, -a, 0.39)
            last = b
          }
        }
      } else {
        const frost = o.key === 'frostfield',
          rain = o.key === 'hail'
        const n = frost ? 40 : rain ? (low ? 52 : 92) : 9
        for (let i = 0; i < n; i++) {
          const f = (t * (rain ? 1.82 : 0.92) + i * 0.618) % 1
          const a = i * 2.4 + Math.floor(t * (rain ? 1.82 : 0.92) + i * 0.618) * 1.62
          const d = r * (frost ? 0.94 : Math.sqrt((i * 0.413 + 0.19) % 1) * 0.92)
          const b = at(x + d * cos(a), z + d * sin(a), 0.1)
          if (frost) {
            const h = 0.16 + 0.5 * (1 + sin(t * 3 + i * 8)) * 0.5
            gem(b, 0x71dfff, 0.86 * fade, 0.125, h, 0.125, -a, 0.28)
            b.y += f * 1.38
            gem(b, 0xc0ffff, (1 - f) * fade, 0.027, 0.059, 0.027, a)
            continue
          }
          if (f < 0.77) {
            const h = (1 - (f / 0.77) ** 1.5) * 9
            b.y += h
            b.x -= h * 0.35
            b.z -= h * 0.2
            const end = b.clone().add(new T.Vector3(-0.84, 2.4, -0.48))
            if (rain) {
              gem(b, 0x91ceff, fade, 0.063, 0.21, 0.067, 1, -0.38)
              beam(b, end, 0xb7eaff, 0.48 * fade, 0.017)
            } else {
              cinder(b, 0xff810d, fade, 0.32)
              beam(b, end, 0xff4005, 0.67 * fade, 0.147)
              beam(b, end, 0xffce36, fade, 0.088)
              for (let j = 0; j < 6; j++)
                gem(b.clone().lerp(end, j / 6), 0xff8114, fade, 0.2 - j * 0.022, 0.39, 0.23, i + j, 0.33)
            }
          } else {
            const k = (f - 0.77) / 0.23,
              s = k * (rain ? 0.44 : 1.55)
            loop(b, rain ? 0x9fe5ff : 0xff9421, fade * (1 - k), s, s, 1, 0, PI / 2)
            b.y += 0.54 * k
            gem(b, rain ? 0x9feeff : 0xff7b0d, fade * (1 - k), s, 1.57 * s, s, a)
          }
        }
      }
    }
    for (let i = burning; i < walls.length; i++) walls[i].visible = false
    for (let i = used; i < pool.length; i++) pool[i].visible = false
  }
}
