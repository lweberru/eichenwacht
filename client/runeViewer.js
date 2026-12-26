import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'

// Use the weapon's own local geometry. The texture and metal lighting survive
// under the emissive layer even when the object is viewed from behind.
export function runeViewer(canvas, fail) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
  camera.position.z = 4
  const sun = new T.DirectionalLight(0xffefd2, 2.4)
  sun.position.set(1, 3, 3)
  const rim = new T.DirectionalLight(0xa6ceff, 2)
  rim.position.set(-2, 1, -1)
  scene.add(sun, rim, new T.HemisphereLight(0xfff6de, 0xd3bcc5, 1.9))
  const stand = new T.Group(),
    turn = new T.Group()
  stand.add(turn)
  scene.add(stand)
  const params = {
    runeColor: { value: new T.Color() },
    runeMode: { value: 0 },
    phase: { value: 0 },
    runeGrade: { value: 4 },
  }
  const loader = new GLTFLoader(),
    cache = []
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let angle = -0.23,
    drag,
    last = -1,
    scheduled = false,
    visible = false,
    start = 0,
    shown,
    index,
    mode,
    grade
  const files = ['sword-knight', 'bow-ranger', 'staff-mage']
  async function load(i) {
    const { scene: model } = await loader.loadAsync('/art/weapons/' + files[i] + '.glb')
    const bounds = new T.Box3().setFromObject(model)
    const center = bounds.getCenter(new T.Vector3())
    const size = bounds.getSize(new T.Vector3())
    const pivot = new T.Group()
    model.position.sub(center)
    pivot.add(model)
    pivot.scale.setScalar(2 / size.y)
    model.traverse((o) => {
      if (!o.isMesh) return
      o.geometry.computeBoundingBox()
      const box = o.geometry.boundingBox
      o.material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, params, {
          stoneBase: { value: box.min },
          stoneSize: { value: box.getSize(new T.Vector3()) },
        })
        shader.vertexShader =
          'varying vec3 runep; uniform vec3 stoneBase,stoneSize;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n runep=(position-stoneBase)/max(stoneSize,vec3(.00001));',
          )
        shader.fragmentShader =
          'varying vec3 runep; uniform float phase,runeMode,runeGrade; uniform vec3 runeColor;\n' +
          shader.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
          vec2 uvR=runep.xy;
          float y=uvR.y;
          float sweep=runeMode==1.?1.-phase:phase;
          float flash=sin(phase*3.14159265);
          float wave=runeGrade>=3.?exp(-120.*pow(abs(y-sweep),2.))*flash:flash*.45;
          float grain=sin(y*65.+sin(uvR.x*12.))*sin(uvR.x*39.+y*49.);
          float edge=abs(sin(y*22.+uvR.x*9.+grain*.85));
          float lines=1.-smoothstep(.015,.13,edge);
          if(runeMode==1.) lines=max(lines,1.-smoothstep(.01,.08,abs(sin(uvR.x*11.-y*55.))));
          if(runeMode==2.) lines=1.-smoothstep(.04,.24,abs(sin(uvR.x*6.+y*28.+grain*3.)));
          float level=runeGrade==0.?0.:.09+runeGrade*.04;
          // Cut a line of small runes into the central fuller of the sword.
          vec2 letter=vec2((uvR.x-.5)*8.,fract(y*10.)-.5);
          float stroke=abs(letter.x);
          if(runeMode==0.) stroke=abs(letter.x+.22-abs(letter.y)*1.4);
          if(runeMode==2.) stroke=abs(letter.x-letter.y*1.25+sign(letter.y)*.18);
          float mark=(1.-smoothstep(.032,.068,stroke))*(1.-smoothstep(.28,.34,abs(letter.y)))*step(.4,y)*step(y,.90);
          totalEmissiveRadiance*=1.-mark;
          diffuseColor.rgb*=1.-mark*.7;
          totalEmissiveRadiance+=runeColor*(level*(.24+lines+mark*4.)+wave*(.52+3.1*lines+mark*2.));
          `,
          )
      }
    })
    return pivot
  }
  const count = 32
  const particles = new T.BufferGeometry(),
    xyz = new T.BufferAttribute(new Float32Array(count * 3), 3)
  particles.setAttribute('position', xyz)
  const sparks = new T.Points(
    particles,
    new T.PointsMaterial({ size: 0.024, transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
  )
  sparks.frustumCulled = false
  turn.add(sparks)
  const arcGeo = new T.BufferGeometry(),
    arcPositions = new T.BufferAttribute(new Float32Array(33 * 3), 3)
  arcGeo.setAttribute('position', arcPositions)
  const arc = new T.Line(
    arcGeo,
    new T.LineBasicMaterial({ color: 0xe5ddff, transparent: true, depthWrite: false }),
  )
  arc.frustumCulled = false
  turn.add(arc)
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = w / h,
      half = Math.max(0.94, 0.94 / ratio)
    Object.assign(camera, { top: half, bottom: -half, left: -half * ratio, right: half * ratio })
    camera.updateProjectionMatrix()
    stand.rotation.z = ratio > 1.16 ? -0.92 : -0.61
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    draw()
  }
  function draw() {
    if (!visible || scheduled || document.hidden) return
    scheduled = true
    requestAnimationFrame(frame)
  }
  function frame(now) {
    scheduled = false
    if (!visible || document.hidden || !shown) return
    if (now - last < 33) return draw()
    last = now
    const elapsed = (now - start) * 0.001
    const phase = grade < 2 || (reduced.matches && elapsed > 2.6) ? 0 : Math.min(1, (elapsed % 12) / 2.6)
    params.phase.value = phase
    turn.rotation.y = angle + (reduced.matches ? 0 : 0.19 * Math.sin(now * 0.00078))
    const energy = Math.sin(Math.PI * phase)
    sparks.visible = grade >= 3 && energy > 0.02
    arc.visible = mode === 2 && grade === 4 && energy > 0.22
    if (sparks.visible) {
      sparks.material.opacity = energy * 0.95
      const y = mode === 1 ? 1 - 2 * phase : 2 * phase - 1
      for (let j = 0; j < count; j++) {
        const a = j * 7.7 + phase * 6
        const r = 0.055 + (j % 8) * 0.026
        xyz.setXYZ(j, Math.cos(a) * r, y + Math.sin(j * 12.7 + phase * 5) * 0.24, Math.sin(a) * r)
      }
      xyz.needsUpdate = true
    }
    if (arc.visible) {
      arc.material.opacity = energy * 0.88
      for (let j = 0; j <= 32; j++) {
        const t = j / 32
        const jitter =
          Math.sin(Math.floor(now / 160) * 83 + j * j * 2.2) * 0.045 +
          Math.cos(j * 2.8 + Math.floor(now / 160)) * 0.025
        arcPositions.setXYZ(
          j,
          (index === 1 ? -0.115 : 0.05) + Math.sin(Math.PI * t) * (0.12 + jitter),
          t * 1.82 - 0.91,
          0.06,
        )
      }
      arcPositions.needsUpdate = true
    }
    renderer.render(scene, camera)
    if (!reduced.matches || (grade >= 2 && elapsed < 2.6)) draw()
  }
  function trigger() {
    start = performance.now() - 1
    last = -100
    draw()
  }
  async function show(i, key, tier) {
    index = i
    grade = tier
    mode = ['ember', 'frost', 'storm'].indexOf(key)
    params.runeColor.value.set([0xff6826, 0x52deff, 0xa38aff][mode])
    sparks.material.color.copy(params.runeColor.value)
    params.runeMode.value = mode
    params.runeGrade.value = tier
    try {
      const next = await (cache[i] ??= load(i))
      if (i !== index) return
      if (shown) turn.remove(shown)
      turn.add(next)
      shown = next
      if (reduced.matches) {
        start = performance.now() - 3000
        last = -100
        draw()
      } else trigger()
    } catch {
      fail()
    }
  }
  canvas.onpointerdown = (e) => {
    drag = { x: e.clientX, angle }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (drag) {
      angle = drag.angle + (e.clientX - drag.x) * 0.019
      last = -100
      draw()
    }
  }
  canvas.onlostpointercapture = () => {
    drag = undefined
  }
  document.addEventListener('visibilitychange', draw)
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    draw()
  }).observe(canvas)
  return { show, trigger }
}
