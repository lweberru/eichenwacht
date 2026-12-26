import { label as text } from './galleryLanguage.js'
import * as T from './vendor/three.module.min.js'

export const byId = (id) => document.getElementById(id)
export const clamp = (x, min, max) => Math.min(max, Math.max(min, x))
const { sin, cos, PI } = Math

export function measure(model) {
  model.updateMatrixWorld(true)
  return new T.Box3().setFromObject(model)
}
export function release(model) {
  model.removeFromParent()
  model.disposeFoe?.()
  model.disposeAvatar?.()
  model.traverse((part) => part.skeleton?.dispose())
}

export function facts(rows) {
  byId('facts').replaceChildren(...rows.flatMap(([label, value]) => {
    const dt = document.createElement('dt'), dd = document.createElement('dd')
    dt.textContent = text(label)
    dd.textContent = text(value)
    return [dt, dd]
  }))
}

// Both collections use a single WebGL context. Portraits use a small viewport
// before the main render, comparison views share the same camera and light.
export function galleryViewport({ ids, query, name, modelForIcon, preload, angle: initialAngle, portraitPose, lazy }) {
  const stage = byId('stage'), canvas = byId('viewer'), pause = byId('pause')
  const detail = byId('detail'), collection = byId('collection')
  const focus = new T.Vector3(), scene = new T.Scene()
  const requested = new URLSearchParams(location.search).get(query)
  let type = ids.includes(requested) ? requested : ids[0]
  let playing = true, elapsed = 0, previous
  const view = { scene, type, run, start, render, get close() { return detail.getAttribute('aria-pressed') === 'true' } }
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setClearColor(0, 0)
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.autoClear = false
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 42)
  new ResizeObserver(() => renderer.setSize(stage.clientWidth, stage.clientHeight, false)).observe(stage)
  view.renderer = renderer

  const strip = new T.Scene()
  const key = new T.DirectionalLight(0xffebcc, 2.25)
  key.position.set(-3, 4, 5)
  strip.add(new T.HemisphereLight(0xfaf8ef, 0xa79c8c, 1.85), key)
  const iconCamera = camera.clone()
  const buttons = new Map()
  function portrait(id) {
    const model = modelForIcon(id)
    model.animate(0, 0, 0, 0, 0, 0, 0)
    model.rotation.y = initialAngle
    const box = measure(model), center = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3())
    const half = portraitPose?.(model, center, size) ?? Math.max(size.y / 1.84, size.x / 2.95)
    Object.assign(iconCamera, { top: half, bottom: -half, left: -half * 1.55, right: half * 1.55 })
    iconCamera.position.copy(center).add(new T.Vector3(0, 1.3, 9))
    iconCamera.lookAt(center)
    iconCamera.updateProjectionMatrix()
    strip.add(model)
    const target = buttons.get(id).querySelector('canvas')
    const dpr = renderer.getPixelRatio()
    renderer.setViewport(0, 0, target.width / dpr, target.height / dpr)
    renderer.render(strip, iconCamera)
    target.getContext('2d').drawImage(canvas, 0, canvas.height - target.height, target.width, target.height, 0, 0, target.width, target.height)
    buttons.get(id).removeAttribute('aria-busy')
    release(model)
  }
  function revealSelection() {
    const b = buttons.get(type)
    collection.scrollLeft = b.offsetLeft - collection.offsetLeft - (collection.clientWidth - b.offsetWidth) / 2
  }
  new ResizeObserver(revealSelection).observe(collection)
  let thumbnail
  async function thumbnails() {
    if (lazy) {
      // Prioritise the current strip, even after jumping to a distant
      // entry. At most one extra GLB is in flight for the thumbnails.
      let queue = Promise.resolve()
      const visible = new Set()
      const observer = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) {
            visible.delete(target)
            continue
          }
          visible.add(target)
          queue = queue.then(async () => {
            if (!visible.has(target) || !target.hasAttribute('aria-busy')) return
            const id = target.dataset.type
            await preload(id)
            await new Promise(done => { thumbnail = { id, done } })
            observer.unobserve(target)
          })
        }
      }, { root: collection, rootMargin: '0px 115px' })
      buttons.forEach(b => observer.observe(b))
      return
    }
    // Load one additional portrait per frame, after the selected portrait.
    for (const id of [type, ...ids.filter((id) => id !== type)]) {
      await preload(id)
      await new Promise((done) => { thumbnail = { id, done } })
    }
  }

  function start(select, animate) {
    function choose(id) {
      type = view.type = id
      for (const [key, b] of buttons) b.setAttribute('aria-pressed', String(key === type))
      revealSelection()
      const url = new URL(location.href)
      url.searchParams.set(query, type)
      history.replaceState(null, '', url)
      return select(type)
    }
    view.choose = choose
    for (const id of ids) {
      const b = document.createElement('button')
      b.dataset.type = id
      b.setAttribute('aria-busy', 'true')
      const icon = document.createElement('canvas')
      icon.width = 217
      icon.height = 140
      icon.setAttribute('aria-hidden', 'true')
      b.append(icon, text(name(id)))
      b.onclick = () => choose(id)
      collection.append(b)
      buttons.set(id, b)
    }
    byId('next').onclick = () => choose(ids[(ids.indexOf(type) + 1) % ids.length])
    byId('prev').onclick = () => choose(ids[(ids.indexOf(type) + ids.length - 1) % ids.length])
    renderer.setAnimationLoop((now) => {
      const dt = playing ? Math.min(0.075, (now - (previous ?? now)) / 1000) : 0
      elapsed += dt
      previous = now
      renderer.setScissorTest(false)
      renderer.clear()
      if (thumbnail) {
        portrait(thumbnail.id)
        thumbnail.done()
        thumbnail = undefined
        renderer.clear()
      }
      animate(dt, elapsed)
    })
    choose(type).then(thumbnails)
  }

  function render(models, { y, halfHeight, halfWidth, detailHeight = 1.11, detailWidth = 1.21, after }) {
    const width = stage.clientWidth / models.length, height = stage.clientHeight
    const { close, tilt, zoom } = view
    const size = (close ? Math.max(detailHeight, detailWidth * height / width)
      : Math.max(halfHeight, halfWidth * height / width)) / zoom
    const span = size * width / height
    Object.assign(camera, { left: -span, right: span, top: size, bottom: -size })
    camera.updateProjectionMatrix()
    renderer.setScissorTest(true)
    for (const model of models) model.visible = false
    for (const [i, model] of models.entries()) {
      model.visible = true
      focus.set(0, y, 0)
      if (close && model.headTarget) model.headTarget.getWorldPosition(focus)
      camera.position.set(0, 10 * sin(tilt), 10 * cos(tilt)).add(focus)
      camera.lookAt(focus)
      renderer.setScissor(i * width, 0, width, height)
      renderer.setViewport(i * width, 0, width, height)
      renderer.render(scene, camera)
      after?.(i, camera)
      model.visible = false
    }
  }

  function run(enabled) {
    playing = enabled
    pause.textContent = playing ? 'Ⅱ' : '▶'
    pause.title = text(playing ? 'Pause' : 'Abspielen')
    pause.setAttribute('aria-label', pause.title)
  }
  run(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  pause.onclick = () => run(!playing)

  function reset() {
    detail.setAttribute('aria-pressed', 'false')
    view.angle = initialAngle
    view.tilt = 0.18
    view.zoom = 1
  }
  reset()
  byId('reset').onclick = reset
  detail.onclick = () => {
    detail.setAttribute('aria-pressed', String(detail.getAttribute('aria-pressed') !== 'true'))
    view.zoom = 1
  }
  for (const b of document.querySelectorAll('[data-angle]')) b.onclick = () => {
    view.angle = -Number(b.dataset.angle) * PI / 180
    view.tilt = 0.1
  }
  function magnify(factor) {
    view.zoom = clamp(view.zoom * factor, 0.78, 2.55)
  }
  byId('zoomIn').onclick = () => magnify(1.2)
  byId('zoomOut').onclick = () => magnify(1 / 1.2)
  canvas.onwheel = (event) => {
    event.preventDefault()
    magnify(Math.exp(-event.deltaY * 0.0014))
  }
  canvas.onkeydown = (event) => {
    const keys = {
      ArrowLeft: () => (view.angle -= 0.16), ArrowRight: () => (view.angle += 0.16),
      ArrowUp: () => (view.tilt = Math.min(1.2, view.tilt + 0.1)), ArrowDown: () => (view.tilt = Math.max(0.06, view.tilt - 0.1)),
      '+': () => magnify(1.2), '-': () => magnify(1 / 1.2), ' ': () => run(!playing), Home: reset,
    }
    if (Object.hasOwn(keys, event.key)) {
      event.preventDefault()
      keys[event.key]()
    }
  }
  const pointers = new Map()
  function spacing() {
    const [a, b] = pointers.values()
    return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
  }
  canvas.onpointermove = (e) => {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const before = pointers.size === 2 ? spacing() : 0
    pointers.set(e.pointerId, e)
    if (before) magnify(spacing() / before)
    else if (pointers.size === 1) {
      view.angle += (e.clientX - prev.clientX) * 0.014
      view.tilt = clamp(view.tilt + (e.clientY - prev.clientY) * 0.007, 0.06, 1.2)
    }
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId)
  return view
}
