import { treeForm } from './treeGrowth.js'
import { ground } from './relief.js'
import { objects } from './world.js'
import * as T from './vendor/three.module.min.js'

// The ice uses the same bank texture as the water, clipped to the server's circle.
// One plane per patch keeps the cost local, including on mobile GPUs.
export function weatherMagic(scene, shores, glowTex, pooledLight) {
  const patches = [],
    plane = new T.PlaneGeometry(2, 2)
  function iceSheet() {
    const material = new T.ShaderMaterial({
      uniforms: { shores: { value: shores }, melt: { value: 0 }, time: { value: 0 } },
      vertexShader: `
       varying vec2 world; varying vec2 local;
       void main(){
         vec4 v=modelMatrix*vec4(position,1.);
         world=v.xz; local=position.xy;
         gl_Position=projectionMatrix*viewMatrix*v;
       }`,
      fragmentShader: `
       varying vec2 world; varying vec2 local;
       uniform sampler2D shores;
       uniform float time;uniform float melt;
       vec2 randomPoint(vec2 p){
        return .25+.5*fract(sin(vec2(dot(p,vec2(51.34,13.21)),dot(p,vec2(34.85,79.18))))*3213.);
       }
       void main(){
        float r=length(local);
        if(r>1.||texture2D(shores,vec2(world.x+144.,-world.y-144.)/1152.+.5).r<.501)discard;
        vec2 v=world*1.04;
        float a=3., b=3.;
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
          vec2 n=vec2(float(i),float(j));
          vec2 d=n+randomPoint(floor(v)+n)-fract(v);
          float x=dot(d,d);
          b=min(b,max(x,a));a=min(x,a);
        }
        float wave=sin(v.x*4.+sin(v.y*2.)+time*.65)*.5+.5;
        float seam=1.-smoothstep(.005,.031+melt*.071,b-a);
        vec3 c=mix(vec3(.08,.38,.54),vec3(.41,.78,.88),.48+.38*wave+.15*cos(v.y*19.));
        float rim=smoothstep(.86,1.,r);
        c=mix(c,vec3(.87,.99,1.),rim+seam*(.48+.34*wave)*(1.-rim));
        c+=melt*(.5+.5*sin(time*6.))*vec3(.43,.11,.015);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
       }`,
    })
    const sheet = new T.Mesh(plane, material)
    sheet.rotation.x = -Math.PI / 2
    scene.add(sheet)
    return sheet
  }
  const dummy = new T.Object3D(),
    color = new T.Color()
  const batch = (geometry, opacity) => {
    const m = new T.InstancedMesh(
      geometry,
      new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false }),
      1024,
    )
    m.frustumCulled = false
    scene.add(m)
    return m
  }
  // A curved tip and a hot core keep the flames legible against golden foliage.
  const flame = new T.ConeGeometry(1, 2, 7, 5)
  const pos = flame.attributes.position
  const hues = []
  for (let i = 0; i < pos.count; i++) {
    const h = (pos.getY(i) + 1) / 2
    const width = 0.44 + 1.35 * Math.sin(h * Math.PI)
    pos.setX(i, pos.getX(i) * width + 0.29 * Math.sin(h * 7))
    pos.setZ(i, pos.getZ(i) * width)
    hues.push(1, Math.max(0.055, 1 - h * h * 1.22), Math.max(0.01, 1 - 1.6 * h))
  }
  flame.setAttribute('color', new T.Float32BufferAttribute(hues, 3))
  const tongues = batch(flame, 0.91)
  tongues.material.vertexColors = true
  const smoke = batch(new T.DodecahedronGeometry(1, 0), 0.28)
  const embers = batch(new T.OctahedronGeometry(1, 0), 0.97)
  const glows = []
  const light = pooledLight ?? new T.PointLight(0xff6d1e, 0, 9)
  if (!pooledLight) scene.add(light)
  function part(mesh, x, y, z, w, h, angle, tint) {
    dummy.position.set(x, y, z)
    dummy.rotation.set(0, angle, 0.17 * Math.cos(angle))
    dummy.scale.set(w, h, w)
    dummy.updateMatrix()
    mesh.setMatrixAt(mesh.count, dummy.matrix)
    mesh.setColorAt(mesh.count++, color.setHex(tint))
  }
  return (s, p, t) => {
    let visible = 0
    for (const ice of s.ice) {
      if (Math.hypot(p.x - ice.x, p.z - ice.z) > 50) continue
      const sheet = (patches[visible] ??= iceSheet())
      sheet.visible = true
      sheet.position.set(ice.x, 0.055 + visible++ * 0.0003, ice.z)
      sheet.scale.setScalar(ice.r)
      sheet.material.uniforms.melt.value = Math.max(0, 1 - (ice.until - s.now) / 10000)
      sheet.material.uniforms.time.value = t
    }
    for (let i = visible; i < patches.length; i++) patches[i].visible = false
    tongues.count = smoke.count = embers.count = 0
    let fires = 0,
      nearest = 10
    for (const b of s.blazes) {
      const d = Math.hypot(p.x - b.x, p.z - b.z)
      if (d > 36 || fires >= 32) continue
      if (d < nearest) {
        light.position.set(b.x, ground(b.x, b.z) + 2.1, b.z)
        nearest = d
      }
      const glow = (glows[fires++] ??= new T.Sprite(
        new T.SpriteMaterial({
          map: glowTex,
          color: 0xff6b0d,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      ))
      if (!glow.parent) scene.add(glow)
      glow.visible = true
      const tree = objects[Number(b.id.slice(1))]
      const form = treeForm(tree)
      const scale = tree.s * form.width
      const base = ground(b.x, b.z)
      const height = tree.s * form.height
      const struck = b.strike != null
      const fade = struck ? Math.min(1, Math.max(0, (b.until-s.now)/1800)) : 1
      glow.material.opacity = .85*fade
      glow.material.color.setHex(struck ? 0xff4400 : 0xff6b0d)
      glow.scale.setScalar((7 + 0.8 * Math.cos(14 * t)) * scale)
      glow.position.set(b.x, base + (struck ? .39 : .78) * height, b.z)
      for (let i = 0; i < 32; i++) {
        const a = i * 2.39 + b.x
        const f = (t * 1.35 + i * 0.619) % 1,
          ring = i % 3
        // A lightning scar climbs the trunk into the crown. The flames
        // hug the bark instead of floating in a ring around tall trees.
        const level = struck ? .12 + .72*i/32 : .46 + .22*ring
        const y = base + height * level + f * (struck ? .78 : 1.68) * scale
        const radius = struck ? .38 + Math.max(0, level-.46)*2.8 : [3.16,2.61,1.47][ring]
        const r = scale * radius * (1 - 0.18 * f)
        const x = b.x + r * Math.sin(a) + f * 0.34,
          z = b.z + r * Math.cos(a)
        const h = 0.86 + 0.8 * Math.sin(f * 3.14)
        part(
          tongues,
          x,
          y,
          z,
          (0.73 - 0.38 * f) * scale * fade * (struck ? .54 : 1),
          h * scale * fade * (struck ? .65 : 1),
          a + t * 5,
          struck ? (f < .34 ? 0xffbf41 : f < .71 ? 0xff6309 : 0xff2803)
            : f < 0.42 ? 0xfff793 : f < 0.82 ? 0xffc42c : 0xff7c0e,
        )
        const u = (i * 0.382 + 0.43 * t) % 1
        if (i < 11)
          part(
            smoke,
            b.x + Math.sin(a + u) + u * 1.55,
            base + height * (struck ? .66 : 1) + u * 5,
            b.z + Math.cos(a + u),
            (.29 + u * .58) * fade,
            (.64 + u * .4) * fade,
            a + t,
            0x483936,
          )
        part(embers, x + u, base + height * ((struck ? .09 : .42) + u * .83), z, .048 * fade, .118 * fade, a + t, 0xffdd44)
      }
    }
    for (let i = fires; i < glows.length; i++) glows[i].visible = false
    light.visible = nearest < 10
    light.intensity = 25 + Math.cos(t * 14) * 4
    for (const mesh of [tongues, smoke, embers]) {
      mesh.visible = mesh.count > 0
      if (mesh.visible) {
        mesh.instanceMatrix.needsUpdate = true
        mesh.instanceColor.needsUpdate = true
      }
    }
  }
}
