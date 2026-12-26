import * as T from './vendor/three.module.min.js'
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
