import * as T from './vendor/three.module.min.js'
import { animal } from './models.js'
import { beastReady } from './beasts.js'
import { foeReady } from './foes.js'

// Share a single context and a single readback across a page of portraits.
// Only models on screen have a live skeleton, even when browsing all species.
const columns = 3, pixels = 168, extent = columns * pixels
let studio, stop
function createStudio() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(extent, extent)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.17
  const scene = new T.Scene(), camera = new T.OrthographicCamera(0, columns, columns, 0, 0.1, 25)
  camera.position.z = 10
  const sun = new T.DirectionalLight(0xffe6c6, 2.45), edge = new T.DirectionalLight(0xffce88, 2)
  sun.position.set(-3, 5, 4)
  edge.position.set(1, 2, -3)
  scene.add(sun, edge, new T.HemisphereLight(0xe6f0ff, 0xd2ab98, 1.75))
  const sheet = document.createElement('canvas').getContext('2d')
  sheet.canvas.width = sheet.canvas.height = extent
  return { renderer, scene, camera, sheet }
}

function release(card) {
  if (!card?.actor) return
  card.cell.removeFromParent()
  card.actor.disposeFoe?.()
  card.actor.traverse(part => {
    part.skeleton?.dispose()
    part.disposeTack?.()
  })
}

function setup(card, modern) {
  release(card)
  const { type, offset, canvas } = card
  const actor = animal(type), cell = new T.Group(), pivot = new T.Group()
  cell.add(pivot)
  pivot.add(actor)
  actor.animate(offset, 0, 0)
  pivot.rotation.order = 'YXZ'
  pivot.rotation.set(0.13, actor.isRealisticFoe ? -0.4 : -0.79, 0)
  pivot.updateMatrixWorld(true)
  const bounds = new T.Box3().setFromObject(pivot, true)
  const size = bounds.getSize(new T.Vector3())
  pivot.position.sub(bounds.getCenter(new T.Vector3()))
  // Grazing extends the muzzle well beyond a standing animal. Wings can
  // also be folded when the initial bounds are measured.
  const padding = ['cow', 'pinto', 'dun', 'frostmare', 'moonhorn', 'embermane', 'bat'].includes(type) ? 0.65
    : actor.isMonsterRig ? 0.74 : 0.82
  cell.scale.setScalar(padding / Math.max(size.x, size.y, 0.01))
  Object.assign(card, { actor, cell, pivot, modern })
  canvas.dataset.model = actor.isRealisticBeast || actor.isRealisticFoe ? 'glb' : 'mesh'
}

export function displayGuide(grid, fps = 18) {
  stop?.()
  if (!grid) return
  studio ||= createStudio()
  const { renderer, scene, camera, sheet } = studio
  const visible = new Map(), reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame, last = -Infinity
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        release(visible.get(target))
        visible.delete(target)
      } else if (!visible.has(target)) {
        const type = target.dataset.species
        visible.set(target, { type, canvas: target, ctx: target.getContext('2d'), offset: type.charCodeAt(1) * 0.77 })
      }
    }
  })
  for (const canvas of grid.querySelectorAll('canvas[data-species]')) {
    canvas.width = canvas.height = pixels
    observer.observe(canvas)
  }
  stop = () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    visible.forEach(release)
    visible.clear()
    // Drop references in Three's last render list without disposing shared game assets.
    renderer.renderLists.dispose()
    stop = null
  }
  function draw(now) {
    if (!grid.isConnected || grid.closest('[hidden]')) return stop()
    frame = requestAnimationFrame(draw)
    if (now - last < 1000 / fps || !visible.size) return
    last = now
    const queue = []
    for (const card of visible.values()) {
      const modern = beastReady(card.type) || foeReady(card.type)
      if (!card.actor || modern !== card.modern) setup(card, modern)
      else if (reduced.matches && card.still) continue
      card.still = reduced.matches
      const t = card.offset + (card.still ? 0 : now * 0.001)
      card.actor.animate(t, 0, 0)
      card.cell.rotation.y = Math.sin(t * 0.82) * 0.095
      queue.push(card)
    }
    for (let first = 0; first < queue.length; first += columns ** 2) {
      const page = queue.slice(first, first + columns ** 2)
      renderer.setScissorTest(true)
      page.forEach(({ cell }, i) => {
        const x = i % columns, y = columns - 1 - Math.floor(i / columns)
        cell.position.set(x + 0.5, y + 0.5, 0)
        renderer.setScissor(x * pixels, y * pixels, pixels, pixels)
        scene.add(cell)
        renderer.render(scene, camera)
        cell.removeFromParent()
      })
      renderer.setScissorTest(false)
      sheet.clearRect(0, 0, extent, extent)
      sheet.drawImage(renderer.domElement, 0, 0)
      page.forEach(({ ctx }, i) => {
        ctx.clearRect(0, 0, pixels, pixels)
        ctx.drawImage(sheet.canvas, i % columns * pixels, Math.floor(i / columns) * pixels,
          pixels, pixels, 0, 0, pixels, pixels)
      })
    }
  }
  frame = requestAnimationFrame(draw)
}
