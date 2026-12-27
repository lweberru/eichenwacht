import * as T from './vendor/three.module.min.js'
import { springs } from './springs.js'
import { ground } from './relief.js'
import { random } from './world.js'

const smooth = (x) => {
  const u = Math.max(0, Math.min(1, x))
  return u * u * (3 - 2 * u)
}

// The same boulders define the openings in the water and the rock instances.
export function brookStones(s) {
  const rand = random(s.x * 719 + s.z)
  const rocks = []
  for (let d = 4 + rand() * 5; d < s.length - 4; d += 6 + rand() * 7) {
    if (Math.abs(d - s.fall) < 3.6) continue
    const width = s.width(d)
    const radius = Math.min(0.35, width * (0.36 + rand() * 0.19))
    const offset = (rand() - 0.5) * 0.58 * width
    rocks.push({ d, radius, offset })
  }
  return rocks
}

// Two half channels share a seam except under a stone. Advect texture detail
// by elapsed travel time, not local speed * clock (which stretches over time).
export function brookGeometry(s, rocks = brookStones(s)) {
  const pos = [], uv = [], flow = [], indices = []
  // Close the seam inside each boulder even when its radius is smaller
  // than the regular grid spacing. Spend extra vertices only near the split.
  const steps = Math.ceil(s.length * 4.5)
  const rows = []
  for (let i = 0; i <= steps; i++) {
    const d = s.length * i / steps
    if (!rocks.some(r => Math.abs(r.d - d) < r.radius * 0.62)) rows.push(d)
  }
  for (const { d, radius } of rocks) rows.push(d - radius * 0.48, d, d + radius * 0.48)
  rows.sort((a, b) => a - b)
  let travel = 0, previous
  for (const d of rows) {
    const width = s.width(d)
    const { x, z } = s.point(d)
    const y = ground(x, z)
    const rock = rocks.find(r => Math.abs(r.d - d) < r.radius * 6)
    const along = rock ? (d - rock.d) / rock.radius : 6
    const split = smooth(1 - Math.abs(along) / (along < 0 ? 3.2 : 5))
    const centre = rock ? rock.offset * split : 0
    const gap = rock && d === rock.d ? rock.radius * 0.43 : 0
    const speed = s.speed(d) * (1 + 0.42 * split)
    if (previous) {
      const ds = Math.hypot(x - previous.x, y - previous.y, z - previous.z)
      travel += 2 * ds / (speed + previous.speed)
    }
    previous = { x, y, z, speed }
    const fall = smooth(1 - Math.abs(d - s.fall) / 1.65)
    for (const sign of [-1, 1]) {
      const span = width - sign * centre
      for (let j = 0; j <= 4; j++) {
        const f = j / 4
        const deflect = 0.92 * (span - gap) * split * f * (1 - f)
        const bankRipple = 0.045 * Math.sin(d * 2.8 + sign) + 0.029 * Math.cos(d * 5.2 - sign)
        const lateral = centre + sign * (gap + (span - gap) * f + deflect + width * bankRipple * f)
        const p = s.point(d, lateral)
        const side = lateral / (width * (1 + bankRipple * f))
        const across = rock ? Math.abs(lateral - rock.offset) / rock.radius : 6
        const bow = smooth(1 - Math.abs(Math.hypot(along, across) - 1) / 1.05)
        const wake = smooth(along) * smooth(1 - along / 6) * smooth(1 - Math.abs(across - 0.78) / 1.15)
        const turbulence = Math.max(bow, wake)
        const lift = 0.08 * fall * (1 - side * side) + 0.022 * bow
        const surface = s.height ? s.height(p.z) : ground(p.x, p.z) + 0.047
        pos.push(p.x, surface + lift, p.z)
        uv.push(sign * f, travel)
        flow.push(side, d - s.fall, speed, turbulence)
        const k = pos.length / 3 - 1
        if (d > 0 && j) indices.push(k - 11, k - 1, k, k - 11, k, k - 10)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('flow', new T.Float32BufferAttribute(flow, 4))
  geo.setIndex(indices)
  return geo
}

export function brookMaterial(shared) {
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
      varying vec4 current;
      attribute vec4 flow;
      #include <fog_pars_vertex>
      void main(){
        stream=uv;
        current=flow;
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying vec2 stream;
      varying vec4 current;
      uniform sampler2D grain;
      uniform float time,daylight;
      #include <fog_pars_fragment>
      void main() {
        float x=current.x, d=current.y, speed=current.z, wake=current.w;
        float fall=1.-smoothstep(.48,1.66,abs(d));
        float splash=1.-smoothstep(.16,1.7,length(vec2(x*1.35,d-1.6)));
        float shore=smoothstep(.57,1.,abs(x));
        float rapid=smoothstep(.75,2.,speed);
        float phase=stream.y-time;
        // Stationary bed and long moving highlights follow separate streamlines.
        float bedrock=texture2D(grain,vec2(x*.28,d*.17)).r;
        vec2 p=vec2(stream.x*.46,phase*.44);
        float rip=texture2D(grain,p*vec2(.73,.68)).a;
        float line=texture2D(grain,p*vec2(1.7,.53)+.09*rip).a;
        float spray=texture2D(grain,p*vec2(1.3,1.43)+.16*line).a;
        float churn=clamp(.12*rapid+.49*fall+.61*splash+.72*wake,0.,1.);
        float foam=smoothstep(.61,.96,.72*spray+.28*line+.35*churn);
        vec3 deep=vec3(.009,.058,.082), shoal=vec3(.07,.21,.173);
        vec3 tint=mix(deep,shoal,.25+.54*shore+.19*rapid);
        tint*=.34+.67*bedrock+.73*rip;
        tint+=vec3(.2,.41,.42)*smoothstep(.54,.79,line)*(.34+.68*rapid);
        tint=mix(tint,vec3(.72,.93,.97),min(.96,foam*.91+.18*churn));
        float margin=abs(x)+.27*(bedrock-.57)+.06*(rip-.5);
        float gravel=smoothstep(.55,1.,margin)*(.92-.48*churn);
        tint=mix(tint,vec3(.122,.108,.073)*(.14+1.6*bedrock),gravel);
        float edge=max(smoothstep(.92,1.,abs(x)),smoothstep(.84,1.,margin));
        gl_FragColor=vec4(tint*daylight,(.83+.14*foam)*(1.-edge));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
  material.forceSinglePass = true
  return material
}

export function hillsideWater(scene, shared) {
  const material = brookMaterial(shared)
  // One shared mesh for wet boulders and uneven clusters of bank gravel.
  const stones = new T.DodecahedronGeometry(1, 1)
  const vertices = stones.attributes.position
  const colors = []
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i)
    const weathering = 0.96 + 0.084 * Math.sin(7 * x + 5 * z) * Math.cos(5 * y)
    vertices.setXYZ(i, x * weathering, y * weathering, z * weathering)
    const shade = 0.22 + 0.78 * smooth(y + 0.09)
    colors.push(shade, shade, shade)
  }
  stones.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  stones.computeVertexNormals()
  const stone = new T.MeshLambertMaterial({ vertexColors: true })
  const nearby = new Map()
  function create(s) {
    const obstacles = brookStones(s)
    const water = new T.Mesh(brookGeometry(s, obstacles), material)
    const rocks = new T.InstancedMesh(stones, stone, 104 + obstacles.length)
    const dummy = new T.Object3D(), color = new T.Color()
    const rand = random(s.z * 727 + s.x)
    let index = 0
    function add(d, offset, r, channel) {
      const { x, z } = s.point(d, offset)
      dummy.position.set(x, ground(x, z) + (channel ? r * 0.03 : -0.07 * r), z)
      dummy.rotation.set(0.35 * rand(), rand() * 6.28, 0.36 * rand())
      dummy.scale.set(r * (1.08 + rand() * 0.29), r * (0.72 + rand() * 0.29), r)
      dummy.updateMatrix()
      rocks.setMatrixAt(index, dummy.matrix)
      rocks.setColorAt(index++, color.setHex([0x776f64, 0x585956, 0x64695f, 0x888076][Math.floor(rand() * 4)]))
    }
    for (const r of obstacles) add(r.d, r.offset, r.radius, true)
    for (let i = 0; i < 26; i++) {
      const d = i < 2 ? 0.32 : i < 8 ? s.fall - 1.65 + (i - 2) * 0.65 : 1 + (s.length - 2) * rand()
      const sign = i < 8 ? (i % 2 ? 1 : -1) : rand() < 0.5 ? -1 : 1
      const r = (0.12 + 0.14 * rand()) * (i < 8 ? 2 : 1)
      for (let j = 0; j < 3; j++) {
        const at = d + (j === 0 ? 0 : (j === 1 ? -1 : 1) * r * (0.8 + rand()))
        add(at, sign * (s.width(at) + r * (0.78 * rand() + 0.12)), j ? r * (0.24 + 0.39 * rand()) : r, false)
      }
    }
    // Low gravel bars, half submerged and deliberately uneven on either bank.
    for (let i = 0; i < 26; i++) {
      const d = 2 + rand() * (s.length - 4)
      const sign = rand() < 0.5 ? -1 : 1
      add(d, sign * s.width(d) * (0.78 + 0.34 * rand()), 0.065 + rand() * 0.092, false)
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
