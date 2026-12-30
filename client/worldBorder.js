import * as T from './vendor/three.module.min.js'
import { ORIGIN, east, south, westWall, northWall } from './land.js'

// Seamless outer horizon beyond the 1152x1152 playable world tiles:
// - Endless animated ocean beyond the eastern & southern coastlines (zero cut-off edge)
// - Monumental snow-capped alpine mountain barrier behind the western & northern borders
export function createWorldBorder(scene, time, grainTex) {
  const group = new T.Group()

  // 1) Endless deep ocean strips surrounding the 1152x1152 water plane ([-720..432]).
  const oceanMat = new T.ShaderMaterial({
    fog: true,
    uniforms: {
      ...T.UniformsUtils.clone(T.UniformsLib.fog),
      time,
      grain: { value: grainTex },
      daylight: { value: 1 },
    },
    vertexShader: `varying vec2 worldPos;
      #include <fog_pars_vertex>
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.);
        worldPos = wp.xz;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying vec2 worldPos;
      #include <fog_pars_fragment>
      uniform float time, daylight;
      uniform sampler2D grain;
      void main(){
        vec2 p = worldPos - vec2(${ORIGIN}.);
        vec2 flow = vec2(.044, -.087) * time;
        vec2 bend = texture2D(grain, p * .14 + flow * .29).aa - .5;
        float w = texture2D(grain, p * vec2(.098, .32) + flow + bend * .085).a;
        float crossWave = texture2D(grain, p * vec2(.13, .41) - flow * .62).a;
        float crest = w * .62 + crossWave * .38;
        vec3 c = vec3(.014, .073, .131);
        c *= .53 + .9 * crest + .19 * bend.x;
        c += vec3(.44, .67, .67) * smoothstep(.55, .78, crest) * .45;
        c += vec3(1., .87, .6) * smoothstep(.681, .761, crest) * 1.25;
        gl_FragColor = vec4(c * daylight, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })

  const addOceanStrip = (x, z, w, h) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), oceanMat)
    m.rotation.x = -Math.PI / 2
    m.position.set(x, 0.024, z)
    group.add(m)
  }
  const minEdge = ORIGIN - 576 // -720
  const maxEdge = ORIGIN + 576 // +432
  const span = 1200
  // East sea (x: +432 .. +1632, z: -1200 .. +1632)
  addOceanStrip(maxEdge + span / 2, (minEdge - 480 + maxEdge + span) / 2, span, 1152 + 480 + span)
  // South sea (x: -1200 .. +432, z: +432 .. +1632)
  addOceanStrip((minEdge - 480 + maxEdge) / 2, maxEdge + span / 2, 1152 + 480, span)
  // Northeast outer sea north of the Firnküste coastline (x: east(-720)-15 .. +432, z: -1200 .. -720)
  const neStart = east(minEdge) - 18
  addOceanStrip((neStart + maxEdge) / 2, minEdge - 240, maxEdge - neStart, 480)
  // Southwest outer sea west of the southern sea (x: -1200 .. -720, z: south(-720)-18 .. +432)
  const swStart = south(minEdge) - 18
  addOceanStrip(minEdge - 240, (swStart + maxEdge) / 2, 480, maxEdge - swStart)

  // 2) Monumental faceted alpine mountain barrier along the western and northern borders.
  const positions = []
  const colors = []
  const hash = (a, b) => {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123
    return s - Math.floor(s)
  }

  function addPeak(cx, cz, radiusX, radiusZ, height, snowy) {
    // Persistent spurs tie the talus slopes to the shoulder and broken summit.
    // The lee gullies hold snow further down than the exposed rock ribs.
    const sides = 12
    const rot = hash(cx,cz)*Math.PI*2
    const lean = hash(cx+5,cz)-.5
    const ridge = hash(cx,cz+8)
    const stone = new T.Color(snowy?0x667182:0x746c60)
    const snow = new T.Color(0xe4eff7)
    const shade = new T.Color()
    const rings=[1,.72,.44,.28,.116]
    function point(i,k) {
      const a=rot+i*2*Math.PI/sides
      const notch=hash(cx+i*17,cz-i*11)
      const fracture=hash(cx+i*3,cz+k*19)
      const rad=rings[k]*(.72+.42*notch+.19*fracture)
      const elevation=[0,.29,.51,.73,.878][k]
      const h=k===0?-3:height*(elevation+.105*(fracture-.5)+.095*(notch-.5))
      const x=cx+radiusX*(Math.sin(a)*rad+lean*.67*elevation)
      const z=cz+radiusZ*(Math.cos(a)*rad+(ridge-.5)*.49*elevation)
      return [x,h,z,notch]
    }
    function face(a,b,c) {
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
      const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
      const up=z*u-x*w
      const slope=up/Math.max(.001,Math.hypot(y*w-z*v,up,x*v-y*u))
      for(const p of [a,b,c]) {
        const cover=(p[1]/height-(snowy ? .53 : .84)+.34*(slope-.52)-.28*(p[3]-.46))*6
        shade.copy(stone).multiplyScalar(.56+.37*p[3]+.36*slope)
          .lerp(snow,Math.min(1,Math.max(0,cover)))
        positions.push(p[0],p[1],p[2])
        colors.push(shade.r,shade.g,shade.b)
      }
    }
    let lower=Array.from({length:sides},(_,i)=>point(i,0))
    for(let k=1;k<rings.length;k++){
      const upper=lower.map((_,i)=>point(i,k))
      for(let i=0;i<sides;i++){
        const j=(i+1)%sides
        face(lower[i],lower[j],upper[j])
        face(lower[i],upper[j],upper[i])
      }
      lower=upper
    }
    const crest=[cx+radiusX*lean*.72,height,cz+radiusZ*(ridge-.5)*.51,.5]
    for(let i=0;i<sides;i++)face(lower[i],lower[(i+1)%sides],crest)
  }

  // Western mountain barrier: inner cliff wall + towering outer Alps, plunging into SW sea cliffs.
  const swCoast = south(-680)
  for (let z = -700; z <= swCoast + 16; z += 36) {
    const seaFade = Math.max(0.22, Math.min(1, (swCoast + 18 - z) / 64))
    const w = westWall(z)
    const snowy = z < -180
    // Inner cliff ridge sitting seamlessly over the terrain border
    const h1 = (46 + 26 * hash(1, z)) * seaFade
    addPeak(w - 42 - 14 * hash(2, z), z + (hash(3, z) - 0.5) * 18, 46, 44, h1, snowy)
    // Outer monumental alpine massif behind it
    if (z <= swCoast - 12) {
      const h2 = (86 + 54 * hash(4, z)) * seaFade
      addPeak(w - 118 - 32 * hash(5, z), z + (hash(6, z) - 0.5) * 26, 86, 82, h2, true)
    }
  }

  // Northern mountain barrier: inner frosty cliff wall + colossal outer Alps, plunging into NE sea cliffs.
  const neCoast = east(-680)
  for (let x = -700; x <= neCoast + 16; x += 36) {
    const seaFade = Math.max(0.22, Math.min(1, (neCoast + 18 - x) / 64))
    const n = northWall(x)
    const h1 = (50 + 28 * hash(x, 11)) * seaFade
    addPeak(x + (hash(x, 12) - 0.5) * 18, n - 42 - 14 * hash(x, 13), 44, 46, h1, true)
    if (x <= neCoast - 12) {
      const h2 = (92 + 58 * hash(x, 14)) * seaFade
      addPeak(x + (hash(x, 15) - 0.5) * 26, n - 118 - 32 * hash(x, 16), 82, 86, h2, true)
    }
  }

  // Northwest corner citadel of colossal snow peaks so the corner looks completely natural.
  for (const [cx, cz, r, h] of [
    [-718, -718, 76, 98],
    [-810, -790, 112, 148],
    [-780, -860, 108, 136],
    [-875, -750, 104, 132],
  ]) {
    addPeak(cx, cz, r, r, h, true)
  }

  const mGeo = new T.BufferGeometry()
  mGeo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  mGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mGeo.computeVertexNormals()
  const mMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  mMat.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:grainTex}
    shader.vertexShader='varying vec3 ridgePos;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nridgePos=position;')
    shader.fragmentShader='varying vec3 ridgePos; uniform sampler2D grain;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      vec2 fold=vec2(ridgePos.x+.81*ridgePos.z,ridgePos.y-.19*ridgePos.x+.21*ridgePos.z);
      float spur=texture2D(grain,fold*vec2(.036,.012)).a;
      float ice=texture2D(grain,fold*vec2(.012,.065)+spur*.14).a;
      float snow=smoothstep(.12,.58,diffuseColor.b+.82*(spur-.5)+.57*(ice-.5));
      diffuseColor.rgb=mix(vec3(.066,.077,.096)*(.38+ice*spur*2.7),vec3(.67,.75,.82),snow);`)
  }
  const mountains = new T.Mesh(mGeo, mMat)
  group.add(mountains)

  scene.add(group)
  return {
    group,
    update(visible, daylight) {
      group.visible = visible
      oceanMat.uniforms.daylight.value = daylight
    },
  }
}
