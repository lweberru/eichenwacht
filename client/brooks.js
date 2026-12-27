import * as T from './vendor/three.module.min.js'
import { springs } from './springs.js'
import { ground } from './relief.js'

// Stream UVs run in metres from the source. Share the river's noise, sunlight
// and clock. No per-frame vertex updates or additional texture downloads.
export function brookGeometry(s) {
  const pos = [],
    uv = [],
    indices = []
  const steps = Math.ceil(s.length * 6)
  for (let i = 0; i <= steps; i++) {
    const d = (s.length * i) / steps,
      w = s.width(d)
    const plunge = Math.max(0, 1 - Math.abs(d - s.fall) / 1.6)
    for (let j = 0; j <= 6; j++) {
      const side = j / 3 - 1,
        { x, z } = s.point(d, side * w)
      const bulge = plunge * (1 - 0.65 * side * side) * 0.32
      pos.push(x, ground(x, z) + 0.039 + bulge, z)
      uv.push(side, d - s.fall)
      const k = i * 7 + j
      if (i && j) indices.push(k - 8, k - 1, k, k - 8, k, k - 7)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  return geo
}

export function hillsideWater(scene, shared) {
  const material = new T.ShaderMaterial({
    uniforms: {
      ...T.UniformsUtils.clone(T.UniformsLib.fog),
      grain: shared.grain,
      time: shared.time,
      daylight: shared.daylight,
    },
    side: T.DoubleSide,
    fog: true,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 stream;
      #include <fog_pars_vertex>
      void main(){
        stream=uv;
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying vec2 stream;
      uniform sampler2D grain;
      uniform float time,daylight;
      #include <fog_pars_fragment>
      void main() {
        float d=stream.y, x=stream.x;
        float fall=1.-smoothstep(.65,1.9,abs(d));
        float splash=1.-smoothstep(.15,1.65,length(vec2(x*1.5,d-1.6)));
        float shore=smoothstep(.57,.98,abs(x));
        float phase=d-.86*clamp(d,-1.2,1.2)-time*.88;
        vec2 p=vec2(x*.55,phase);
        float rip=texture2D(grain,p*vec2(.55,.53)).a;
        float line=texture2D(grain,p*vec2(1.7,.93)+.13*rip).a;
        float foam=smoothstep(.37,.86,line+.32*splash+.17*fall+.1*shore);
        vec3 bed=mix(vec3(.018,.138,.168),vec3(.11,.35,.32),rip+shore*.19);
        vec3 tint=mix(bed,vec3(.71,.95,1.),foam*(.44+.5*fall+.36*splash));
        tint+=.15*smoothstep(.83,1.,sin(phase*12.+rip*6.))*rip;
        gl_FragColor=vec4(tint*daylight,(.83+.14*foam)*(1.-smoothstep(.8,1.,abs(x))));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
  material.forceSinglePass = true
  const stones = new T.DodecahedronGeometry(1)
  const stone = new T.MeshLambertMaterial()
  const nearby = new Map()
  function create(s) {
    const water = new T.Mesh(brookGeometry(s), material)
    const rocks = new T.InstancedMesh(stones, stone, 78)
    const dummy = new T.Object3D(),
      color = new T.Color()
    for (let i = 0; i < rocks.count; i++) {
      const d = i < 8 ? i * 0.16 : i < 24 ? s.fall - 1.5 + (i - 8) * 0.21 : (i * 3.79) % s.length
      const sign = i % 2 ? 1 : -1
      const r = (0.095 + 0.18 * (0.5 + 0.5 * Math.sin(i * 31.7))) * (i < 24 ? 2.15 : 1)
      const { x, z } = s.point(d, sign * (s.width(d) + r * 0.67))
      dummy.position.set(x, ground(x, z), z)
      dummy.rotation.set(i * 0.3, i * 2.7, i * 0.83)
      dummy.scale.set(r * 1.4, r * 0.86, r)
      dummy.updateMatrix()
      rocks.setMatrixAt(i, dummy.matrix)
      rocks.setColorAt(i, color.setHex([0x786f61, 0x55595a, 0x626959, 0x908679][i % 4]))
    }
    rocks.receiveShadow = true
    water.add(rocks)
    scene.add(water)
    nearby.set(s, water)
  }
  return (p, hidden) => {
    for (const s of springs) {
      const distance = hidden
        ? Infinity
        : Math.hypot(p.x - s.x - s.dx * s.length * 0.5, p.z - s.z - s.dz * s.length * 0.5)
      const mesh = nearby.get(s)
      if (!mesh && distance < 93) create(s)
      else if (mesh && distance > 105) {
        mesh.removeFromParent()
        mesh.geometry.dispose()
        mesh.children[0].dispose()
        nearby.delete(s)
      }
    }
  }
}
