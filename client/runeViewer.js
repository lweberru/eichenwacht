import { inspectionEffect } from './runeMount.js'
import { runeTints } from './runeMotifs.js'
import { runeDuration, weaponEffect } from './runeEffects.js'
import { stoneId } from './runeLore.js'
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
    effect,
    request = 0,
    grade
  const files = ['sword-knight', 'bow-ranger', 'staff-mage']
  async function load(i) {
    let model
    if (i < 3) model = (await loader.loadAsync('/art/weapons/' + files[i] + '.glb')).scene
    else {
      const [{ regaliaItem }, { gear }] = await Promise.all([import('./regaliaItem.js'), import('./gear.js')])
      model = await regaliaItem(gear[['armor4', 'bracers4', 'boots4', 'amulet4'][i - 3]])
    }
    const bounds = new T.Box3().setFromObject(model)
    const center = bounds.getCenter(new T.Vector3())
    const size = bounds.getSize(new T.Vector3())
    const pivot = new T.Group()
    model.position.sub(center)
    pivot.add(model)
    pivot.scale.setScalar(i < 3 ? 2 / size.y : 1.44 / Math.max(size.x, size.y))
    if (i >= 3) return pivot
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
          float sweep=(runeMode==1. || runeMode==3.)?1.-phase:phase;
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
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = w / h,
      half = Math.max(0.94, 0.94 / ratio)
    Object.assign(camera, { top: half, bottom: -half, left: -half * ratio, right: half * ratio })
    camera.updateProjectionMatrix()
    stand.rotation.z = shown?.userData.wearable ? 0 : ratio > 1.16 ? -0.92 : -0.61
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
    const elapsed = Math.max(0, (now - start) * 0.001)
    const phase =
      grade < 2 || (reduced.matches && elapsed > runeDuration)
        ? 0
        : Math.min(1, (elapsed % 12) / runeDuration)
    params.phase.value = phase
    turn.rotation.y = angle + (reduced.matches ? 0 : 0.19 * Math.sin(now * 0.00078))
    effect?.show?.(phase)
    renderer.render(scene, camera)
    if (!reduced.matches || (grade >= 2 && elapsed < runeDuration)) draw()
  }
  function trigger() {
    start = performance.now() - 1
    last = -100
    draw()
  }
  async function show(i, key, tier) {
    const seq = ++request
    try {
      const next = await (cache[i] ??= load(i))
      if (seq !== request) return
      grade = tier
      const mode = ['ember', 'frost', 'storm', 'blood', 'split'].indexOf(key)
      params.runeColor.value.set(tier===5?0xff244a:runeTints[key])
      params.runeMode.value = mode
      params.runeGrade.value = tier
      if (effect?.detach) effect.detach()
      else effect?.mesh.removeFromParent()
      if (shown) turn.remove(shown)
      next.userData.wearable = i >= 3
      effect =
        i < 3
          ? weaponEffect(next.children[0], ['blade', 'archery', 'magic'][i], stoneId(key, tier))
          : inspectionEffect(next.children[0], stoneId(key, tier))
      turn.add(next)
      shown = next
      stand.rotation.z = i >= 3 ? 0 : camera.right / camera.top > 1.16 ? -0.92 : -0.61
      if (reduced.matches) {
        start = performance.now() - 3000
        last = -100
        draw()
      } else trigger()
    } catch {
      if (seq === request) fail()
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
