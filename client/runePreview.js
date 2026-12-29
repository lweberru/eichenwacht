import * as T from './vendor/three.module.min.js'
import { runeStone } from './runeStone.js'
import { runeItems } from './runeLore.js'
import { runeTints } from './runeMotifs.js'
import { practiceModel } from './martialGrounds3d.js'
import { drawItemScene } from './wardrobe.js'

// Share the item renderer. Draw one idle frame or a short impact, never a second game loop.
export function previewDummy(canvas) {
  if (!canvas) return
  const scene = new T.Scene()
  const model = practiceModel({ runeDummy: true, a: -0.23 })
  const camera = new T.OrthographicCamera(-1.16, 1.16, 1.44, -1.44, 0.1, 15)
  camera.position.set(0, 2.4, 6)
  camera.lookAt(0, 1.3, 0)
  const light = new T.DirectionalLight(0xffe6bf, 2.6)
  light.position.set(-2, 4, 3)
  const flash = new T.PointLight(0x71fff2, 0, 3)
  flash.position.set(0, 1.25, 1.05)
  scene.add(model, light, flash, new T.HemisphereLight(0xbde3ff, 0xd4a379, 1.75))
  const start = performance.now()
  const strike = canvas.hasAttribute('data-struck') && !matchMedia('(prefers-reduced-motion: reduce)').matches
  function draw(now) {
    if (!canvas.isConnected) return
    const age = strike ? (now - start) / 1000 : 1
    flash.intensity = 5 * Math.exp(-age * 9)
    model.kick(age, now)
    drawItemScene(canvas, scene, camera)
    if (age < 0.72) requestAnimationFrame(draw)
  }
  draw(start)
}

// Reuse the wardrobe renderer for one small, visible stone. The icon remains
// in place until the first frame succeeds, including on devices without WebGL.
export function previewStone(canvas) {
  const r = runeItems[canvas?.dataset.gem]
  if (!r) return
  const scene = new T.Scene()
  const stone = runeStone(r)
  const camera = new T.OrthographicCamera(-1.54, 1.54, 1.54, -1.54, 0.1, 10)
  camera.position.z = 5
  const key = new T.DirectionalLight(0xffefd6, 3.8)
  key.position.set(-2, 4, 3)
  const glow = new T.PointLight(runeTints[r.kind], 4)
  glow.position.set(1, -0.6, 1.2)
  scene.add(stone, key, glow, new T.HemisphereLight(0xebf9ff, 0xd78e58, 1.8))
  const materials = new Set(stone.children.map((c) => c.material))
  for (const m of materials)
    if (m.emissive.getHex()) {
      m.emissive.setHex(runeTints[r.kind])
      m.color.copy(m.emissive)
    }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let angle = 0,
    pointer,
    start,
    stopped = false
  function dispose() {
    for (const mesh of stone.children) mesh.geometry.dispose()
    for (const m of materials) m.dispose()
    stopped = true
  }
  function frame() {
    if (stopped) return
    if (!canvas.isConnected || canvas.closest('[hidden]')) {
      dispose()
      return
    }
    const now = performance.now() / 1000
    const idle = motion.matches || pointer != null ? 0 : now
    stone.rotation.set(0.1, angle + 0.42 * Math.sin(idle * 1.1), -0.05)
    glow.intensity = 4 + 2 * Math.sin(idle * 1.8)
    try {
      drawItemScene(canvas, scene, camera)
      canvas.parentElement.classList.add('rendered')
    } catch {
      canvas.hidden = true
      canvas.parentElement.classList.remove('rendered')
      dispose()
    }
  }
  canvas.onpointerdown = (e) => {
    if (pointer != null) return
    canvas.setPointerCapture(e.pointerId)
    pointer = e.pointerId
    start = e.clientX
  }
  canvas.onpointermove = (e) => {
    if (pointer !== e.pointerId) return
    angle += (e.clientX - start) * 0.032
    start = e.clientX
    frame()
  }
  canvas.onlostpointercapture = () => {
    pointer = undefined
  }
  let visible = true
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  observer.observe(canvas)
  function tick() {
    if (!canvas.isConnected || canvas.closest('[hidden]')) frame()
    else if (visible && !document.hidden && !motion.matches && pointer == null) frame()
    if (stopped) observer.disconnect()
    else setTimeout(tick, visible && !motion.matches ? 66 : 400)
  }
  frame()
  if (stopped) observer.disconnect()
  else setTimeout(tick, 66)
}
