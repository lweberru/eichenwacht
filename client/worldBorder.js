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
  const baseColor = new T.Color()
  const rockColor = new T.Color()
  const snowColor = new T.Color()
  const tmpColor = new T.Color()

  const hash = (a, b) => {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123
    return s - Math.floor(s)
  }

  function addPeak(cx, cz, radiusX, radiusZ, height, snowy) {
    const sides = 7
    const baseY = -3
    const ringR = 0.56
    const ringY = height * (0.46 + 0.1 * hash(cx, cz))
    const apexX = cx + (hash(cx + 3, cz) - 0.5) * radiusX * 0.24
    const apexZ = cz + (hash(cx, cz + 7) - 0.5) * radiusZ * 0.24
    const rot = hash(cx * 0.3, cz * 0.7) * Math.PI * 2

    const rim = []
    const mid = []
    for (let i = 0; i < sides; i++) {
      const a = rot + (i * Math.PI * 2) / sides
      const jag = 0.78 + 0.44 * hash(cx + i * 11, cz - i * 7)
      const rx = Math.sin(a) * radiusX * jag
      const rz = Math.cos(a) * radiusZ * jag
      rim.push([cx + rx, baseY, cz + rz])
      const mJag = 0.85 + 0.3 * hash(cx - i * 5, cz + i * 13)
      mid.push([
        cx + rx * ringR * mJag,
        ringY * (0.88 + 0.22 * hash(cx + i * 17, cz + i * 3)),
        cz + rz * ringR * mJag,
      ])
    }

    if (snowy) {
      baseColor.setHex(0x3a4350)
      rockColor.setHex(0x636e7d)
      snowColor.setHex(0xe8f1f8)
    } else {
      baseColor.setHex(0x363d35)
      rockColor.setHex(0x5e5c54)
      snowColor.setHex(0xd9e1e6)
    }

    const pushTri = (a, b, c, colA, colB, colC) => {
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
      colors.push(colA.r, colA.g, colA.b, colB.r, colB.g, colB.b, colC.r, colC.g, colC.b)
    }

    const snowLine = snowy ? 0.42 : 0.72
    const apexCol = height > 44 || snowy ? snowColor : rockColor

    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides
      const shade = 0.86 + 0.26 * ((i % 3) / 2)
      const cBase = tmpColor.copy(baseColor).multiplyScalar(shade).clone()
      const cMid = tmpColor
        .copy(mid[i][1] / height > snowLine ? snowColor : rockColor)
        .multiplyScalar(0.9 + 0.18 * (i % 2))
        .clone()
      const cMidJ = tmpColor
        .copy(mid[j][1] / height > snowLine ? snowColor : rockColor)
        .multiplyScalar(0.9 + 0.18 * (j % 2))
        .clone()
      const cTop = tmpColor.copy(apexCol).multiplyScalar(0.94 + 0.1 * (i % 2)).clone()

      // Lower steep cliff skirt (anchored below y=0 so zero gap ever appears)
      pushTri(rim[i], rim[j], mid[j], cBase, cBase, cMidJ)
      pushTri(rim[i], mid[j], mid[i], cBase, cMidJ, cMid)
      // Upper jagged alpine peak
      pushTri(mid[i], mid[j], [apexX, height, apexZ], cMid, cMidJ, cTop)
    }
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
