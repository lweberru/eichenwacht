import * as T from './vendor/three.module.min.js'
import { preloadAvatar, realisticHero } from './realisticHero.js'
import { stride } from './locomotion.js'
import { leap, leapPhase } from './relief.js'
import { options, outfits } from './appearance.js'
import { slots, gear } from './gear.js'

const byId = (id) => document.getElementById(id)
const stage = byId('stage')
const status = byId('status')
const races = options.race
const tiles = races.map((name) => {
  const tile = document.createElement('div')
  tile.textContent = name
  byId('labels').append(tile)
  return tile
})
const counters = tiles.map((tile) => {
  const count = document.createElement('output')
  count.hidden = true
  tile.append(count)
  return count
})
const format = new Intl.NumberFormat('de-DE')
const counts = byId('counts')
counts.onchange = () => {
  for (const counter of counters) counter.hidden = !counts.checked
}
counts.onchange()

const renderer = new T.WebGLRenderer({ canvas: stage.querySelector('canvas'), alpha: true, antialias: true })
renderer.autoClear = false
const scene = new T.Scene()
const sun = new T.DirectionalLight(0xffefd4, 2.15)
sun.position.set(-2, 3, 4)
const rim = new T.DirectionalLight(0xffdda6, 2.4)
rim.position.set(1, 2, -3)
scene.add(new T.HemisphereLight(0xfffaf0, 0x8997af, 2.1), sun, rim)
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30)
const point = new T.Vector3()
let frames = []
new ResizeObserver(() => {
  const w = stage.clientWidth, h = stage.clientHeight
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(w, h, false)
  frames = tiles.map((tile) => {
    const height = tile.offsetHeight
    const base = h - tile.offsetTop - height
    const margin = Math.min(42, Math.round(height * 0.13))
    return [tile.offsetLeft, base + margin, tile.offsetWidth, height - margin]
  })
}).observe(stage)

let models = [], revision = 0
const dyes = {
  skin: options.skin,
  hair: options.hair,
  fabric: outfits.map((outfit) => outfit.name),
  accent: ['Türkis', 'Violett', 'Zinnober', 'Blau', 'Grün'],
}
const pick = (id) => byId(id).value === '' ? undefined : Number(byId(id).value)
function recolor() {
  for (const model of models) model.setDyes(pick('skin'), pick('hair'), pick('fabric'), pick('accent'))
}
for (const [id, names] of Object.entries(dyes)) {
  const field = byId(id)
  field.add(new Option('Original', ''))
  names.forEach((name, i) => field.add(new Option(name, String(i))))
  field.onchange = recolor
}
for (const id of slots.helm) byId('helm').add(new Option(gear[id].name, id))
byId('customize').onclick = () => {
  const panel = byId('fittings')
  panel.hidden = !panel.hidden
  byId('customize').setAttribute('aria-expanded', String(!panel.hidden))
}
byId('restore').onclick = () => {
  for (const id of Object.keys(dyes)) byId(id).value = ''
  byId('helm').value = ''
  byId('jewelry').checked = false
  byId('cloak').checked = false
  show()
}
async function show() {
  const current = ++revision
  status.hidden = false
  status.textContent = 'Die Figuren werden geladen …'
  const role = byId('role').value, gender = Number(byId('gender').value)
  const weapon = { ranger: 'archery', knight: 'blade', mage: 'magic' }[role]
  const kits = races.map((_, race) => ({
    look: { gender, race },
    ...(role === 'knight' ? { armorTier: 0, shieldTier: 0 } : {}),
    accessories: [
      byId('cloak').checked && 'cloak',
      byId('helm').value,
      byId('jewelry').checked && 'ring4,amulet4',
    ].filter(Boolean).join(','),
  }))
  await Promise.all(kits.map((kit) => preloadAvatar(gender ? 'female' : 'male', kit, weapon)))
  if (current !== revision) return
  const loaded = kits.map((kit) => realisticHero('hero', 0, weapon, '', kit))
  if (!loaded.every(Boolean)) {
    status.textContent = 'Eine Figur fehlt. Bitte lade die Seite erneut.'
    return
  }
  for (const model of models) {
    model.traverse((part) => part.skeleton?.dispose())
    scene.remove(model)
  }
  models = loaded
  recolor()
  scene.add(...models)
  status.hidden = true
}
for (const id of ['role', 'gender', 'cloak', 'helm', 'jewelry']) byId(id).addEventListener('change', show)
show()

const gait = { step: 0, run: 0, pace: 0, walk: 0, scale: { y: 1 } }
const player = { cooldowns: { leap: 0 } }
let pace = 0, angle = 0, previous = 0, drag
for (const button of document.querySelectorAll('[data-pace]')) {
  button.onclick = () => {
    pace = Number(button.dataset.pace)
    for (const b of button.parentNode.children) b.setAttribute('aria-pressed', b === button)
  }
}
function jump() {
  const now = performance.now()
  if (player.cooldowns.leap <= now) player.cooldowns.leap = now + 1000
}
byId('jump').onclick = jump
window.addEventListener('keydown', (event) => {
  if (event.code !== 'Space' || event.target.matches('select, input, button:focus-visible')) return
  event.preventDefault()
  if (!event.repeat) jump()
})
byId('rotate').onclick = () => (angle += Math.PI / 2)
byId('front').onclick = () => (angle = 0)
stage.onpointerdown = (event) => {
  if (!event.isPrimary) return
  stage.setPointerCapture(event.pointerId)
  drag = { id: event.pointerId, x: event.clientX, angle }
}
stage.onpointermove = (event) => {
  if (drag?.id === event.pointerId) angle = drag.angle + (event.clientX - drag.x) * 0.017
}
stage.onlostpointercapture = () => (drag = undefined)

// Share a single WebGL context, camera scale and stride clock across all four bodies.
renderer.setAnimationLoop((now) => {
  const dt = Math.max(0.001, Math.min(0.08, (now - previous) / 1000))
  previous = now
  if (!models.length || !frames.length) return
  stride(gait, dt * (pace === 2 ? 5.6 * 1.56 : 5.6 * pace), dt, pace === 2)
  const { step, walk, run, travel } = gait
  const height = leap(player, now)
  const phase = leapPhase(player, now)
  renderer.setScissorTest(false)
  renderer.clear()
  renderer.setScissorTest(true)
  for (const model of models) model.visible = false
  for (const [i, model] of models.entries()) {
    model.visible = true
    model.travel = travel
    model.rotation.y = angle
    model.position.y = height
    model.animate(now / 1000, Math.sin(step) * walk, 0, 0, 0, walk, step, 1, height, false, run, phase)
    const [x, y, w, h] = frames[i], aspect = w / h
    const side = Math.abs(Math.sin(angle))
    let center = 1.31 + height * 0.58
    let size = Math.max(1.47 + height * 0.62, (0.97 + side * (0.27 + 0.43 * walk + 0.35 * height)) / aspect)
    if (byId('close').checked) {
      const helmet = byId('helm').value
      center = model.getObjectByName('head').getWorldPosition(point).y + (helmet ? 0.053 : 0.012)
      size = Math.max(helmet ? 0.51 : 0.44, 0.35 / aspect)
    }
    camera.position.set(0, center, 6)
    Object.assign(camera, { top: size, bottom: -size, left: -size * aspect, right: size * aspect })
    camera.updateProjectionMatrix()
    renderer.setScissor(x, y, w, h)
    renderer.setViewport(x, y, w, h)
    renderer.render(scene, camera)
    // Three resets this counter per render call, so each viewport includes
    // its own drawn equipment, even when the four bodies share a scene.
    if (counts.checked) {
      const counter = counters[i]
      const label = format.format(renderer.info.render.triangles) + ' △'
      if (counter.value !== label) counter.value = label
    }
    model.visible = false
  }
})
