import * as T from './vendor/three.module.min.js'
import { gear, slots, qualities } from './gear.js'
import { runeItems, stoneId, gradeEN } from './runeLore.js'
import { catalog } from './martialEconomy.js'
import { language, t } from './i18n.js'
import { regaliaItem } from './regaliaItem.js'
import { runeStone } from './runeStone.js'
import { drawItemScene } from './wardrobe.js'

export function inspectItem(id) {
  if (document.getElementById('gear-viewer')) return
  const en = language() === 'en'
  const dialog = document.createElement('dialog')
  dialog.id = 'gear-viewer'
  dialog.setAttribute('aria-labelledby', 'view-title')
  dialog.innerHTML = `
 <button class="view-close" aria-label="${en ? 'Close' : 'Schließen'}">×</button>
 <small></small><h2 id="view-title"></h2>
 <canvas width="640" height="640" tabindex="0" aria-label="${en ? 'Drag to turn or use arrow keys' : 'Zum Drehen ziehen oder Pfeiltasten nutzen'}"></canvas>
 <div role="status"></div>
 <div class="view-tiers"></div>
 <div class="view-actions"><button aria-label="${en ? 'Zoom out' : 'Verkleinern'}">−</button><button>${en ? 'Reset view' : 'Ansicht zurücksetzen'}</button><button aria-label="${en ? 'Zoom in' : 'Vergrößern'}">+</button></div>`
  const get = (s) => dialog.querySelector(s)
  const canvas = get('canvas'),
    status = get('[role=status]'),
    tiers = get('.view-tiers')
  document.body.append(dialog)
  dialog.showModal()
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 20),
    pivot = new T.Group()
  camera.position.z = 5
  scene.add(pivot, new T.HemisphereLight(0xfff8ea, 0x7688ad, 1.48))
  function light(color, power, x, y, z) {
    const sun = new T.DirectionalLight(color, power)
    sun.position.set(x, y, z)
    scene.add(sun)
  }
  light(0xffe6c6, 2.4, -3, 4, 3)
  light(0xa6e6ff, 3.8, 2, 2, -3)
  light(0xffc686, 1.1, 3, -2, 2)
  let sequence = 0,
    frame = 0,
    drag,
    zoom,
    object,
    unique
  function release(model) {
    const assets = new Set()
    model?.traverse((o) => {
      if (o.geometry) assets.add(o.geometry)
      if (o.material) for (const m of [o.material].flat()) assets.add(m)
    })
    for (const a of assets) a.dispose()
  }
  function fail() {
    status.textContent = en ? '3D view unavailable' : '3D-Ansicht nicht verfügbar'
  }
  function redraw() {
    if (frame || !dialog.open || !object) return
    frame = requestAnimationFrame(() => {
      frame = 0
      camera.zoom = zoom
      camera.updateProjectionMatrix()
      try {
        drawItemScene(canvas, scene, camera)
      } catch {
        fail()
      }
    })
  }
  function reset() {
    zoom = 1
    pivot.rotation.set(gear[id]?.slot === 'ring' ? 0.69 : 0.17, -0.38, 0, 'YXZ')
    redraw()
  }
  const variants =
    gear[id] && !gear[id].boss
      ? slots[gear[id].slot]
      : runeItems[id]
        ? qualities.slice(0, 5).map((_, i) => stoneId(runeItems[id].kind, i))
        : []
  async function show(key) {
    const request = ++sequence
    const v = gear[key],
      r = runeItems[key],
      level = (v || r)?.tier
    const color = qualities[level]?.color || '#f9dda2'
    get('h2').textContent = t(v?.name || r?.name || catalog(true).names[key])
    get('small').textContent = [
      level != null ? (en ? gradeEN[level] : qualities[level].name) : '3D',
      key === id ? (en ? 'Inventory' : 'Im Besitz') : en ? 'Comparison' : 'Vergleich',
    ].join(' · ')
    dialog.style.setProperty('--tone', color)
    for (const b of tiers.children) b.setAttribute('aria-pressed', String(b.value === key))
    status.textContent = '…'
    canvas.style.visibility = 'hidden'
    try {
      const next = v
        ? await regaliaItem(v)
        : r
          ? runeStone(r)
          : (await import('./inventoryProps.js')).treasure(key)
      if (request !== sequence || !dialog.open) {
        if (!v) release(next)
        return
      }
      if (unique) release(object)
      pivot.clear()
      object = next
      unique = !v
      const box = new T.Box3().setFromObject(next, true)
      const size = box.getSize(new T.Vector3()).length()
      if (!size || !Number.isFinite(size)) throw Error('bounds')
      next.position.sub(box.getCenter(new T.Vector3()))
      pivot.scale.setScalar(1.97 / size)
      pivot.add(next)
      canvas.style.visibility = ''
      status.textContent = en ? 'Drag to rotate' : 'Zum Drehen ziehen'
      redraw()
    } catch {
      if (request === sequence) fail()
    }
  }
  for (const [i, key] of variants.entries()) {
    const b = document.createElement('button')
    b.value = key
    b.textContent = ['I', 'II', 'III', 'IV', 'V'][i]
    b.style.color = qualities[i].color
    b.title = en ? gradeEN[i] : qualities[i].name
    b.onclick = () => show(key)
    tiers.append(b)
  }
  const [minus, home, plus] = dialog.querySelectorAll('.view-actions button')
  function magnify(step) {
    zoom = T.MathUtils.clamp(zoom + step, 0.6, 3)
    redraw()
  }
  minus.onclick = () => magnify(-0.25)
  plus.onclick = () => magnify(0.25)
  home.onclick = reset
  function turn(dx, dy) {
    pivot.rotation.y += dx
    pivot.rotation.x = T.MathUtils.clamp(pivot.rotation.x + dy, -1.55, 1.55)
    redraw()
  }
  canvas.onpointerdown = (e) => {
    if (drag) return
    drag = e
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onlostpointercapture = () => {
    drag = null
  }
  canvas.onpointermove = (e) => {
    if (e.pointerId !== drag?.pointerId) return
    turn((e.clientX - drag.clientX) * 0.013, (e.clientY - drag.clientY) * 0.013)
    drag = e
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    magnify(-Math.sign(e.deltaY) * 0.15)
  }
  dialog.onkeydown = (e) => {
    const delta = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[
      e.key
    ]
    if (delta) {
      e.preventDefault()
      turn(...delta)
    }
    e.stopPropagation()
  }
  get('.view-close').onclick = () => dialog.close()
  dialog.onclose = () => {
    sequence++
    cancelAnimationFrame(frame)
    if (unique) release(object)
    pivot.clear()
    dialog.remove()
  }
  reset()
  show(id)
}
