import { galleryLanguage, label } from './galleryLanguage.js'
import * as T from './vendor/three.module.min.js'
import { preloadAvatar, realisticHero } from './realisticHero.js'
import { stride } from './locomotion.js'
import { leap, leapPhase } from './relief.js'
import { options, outfits } from './appearance.js'
import { slots, gear } from './gear.js'
import { art } from './itemArt.js'
import { techniques, timing } from './combat.js'
import { auraTexture, sorcery } from './sorcery.js'

const byId = (id) => document.getElementById(id)
const stage = byId('stage')
const status = byId('status')
const races = options.race
const tiles = races.map((name) => {
  const tile = document.createElement('div')
  tile.textContent = label(name)
  byId('labels').append(tile)
  return tile
})
const counters = tiles.map((tile) => {
  const count = document.createElement('output')
  count.hidden = true
  tile.append(count)
  return count
})
const format = new Intl.NumberFormat(galleryLanguage)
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
// The role sets the body and its initial loadout. Trying another item keeps
// that same body. The two axes share a motion key but have distinct models.
const equipment = [
  { icon: 'sword', name: 'Schwert', weapon: 'blade' },
  { icon: 'axe', name: 'Streitaxt', weapon: 'axe' },
  { icon: 'mace', name: 'Kolben', weapon: 'mace' },
  { icon: 'rapier', name: 'Rapier', weapon: 'fencing' },
  { icon: 'wand', name: 'Zauberstab', weapon: 'magic', fx: 'spark' },
  { icon: 'bow', name: 'Bogen', weapon: 'archery', fx: 'arrow' },
  { icon: 'crossbow', name: 'Armbrust', weapon: 'crossbow', fx: 'arrow' },
  { icon: 'chop', name: 'Holzaxt', weapon: 'axe', work: [['Holz fällen', 2, 760]] },
  { icon: 'mine', name: 'Spitzhacke', weapon: 'pick', work: [['Erz abbauen', 2, 760]] },
  { icon: 'fish', name: 'Angel', weapon: 'rod', work: [['Auswerfen', 0, 800], ['Einholen', 1, 820]] },
]
const baseWeapon = () => ({ ranger: 'archery', knight: 'blade', mage: 'magic' })[byId('role').value]
const technique = byId('technique'), play = byId('perform'), repeat = byId('repeat')
const shield = byId('shield')
let selection, explicit = false
for (const item of equipment) {
  const b = document.createElement('button')
  b.innerHTML = art(item.icon)
  b.append(label(item.name))
  b.dataset.item = item.icon
  b.onclick = () => {
    explicit = true
    if (selection === item) return perform()
    choose(item)
    show(true)
  }
  byId('armory').append(b)
}
function choose(item) {
  selection = item
  for (const b of byId('armory').children) b.setAttribute('aria-pressed', String(b.dataset.item === item.icon))
  const steps = item.work || [
    ['Standardangriff', -1],
    ...techniques[item.weapon].map((t, i) => [t.name, i]),
  ]
  technique.replaceChildren(...steps.map(([name, slot]) => new Option(label(name), String(slot))))
  technique.disabled = steps.length === 1
  shield.disabled = !!item.work || item.fx === 'arrow'
  byId('shield-option').hidden = shield.disabled
}
function outfit() {
  shield.checked = byId('role').value === 'knight'
  if (!explicit) choose(equipment.find((item) => item.weapon === baseWeapon()))
  show()
}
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
  names.forEach((name, i) => field.add(new Option(label(name), String(i))))
  field.onchange = recolor
}
options.cut.forEach((name, i) => byId('cut').add(new Option(label(name), String(i))))
for (const id of slots.helm) byId('helm').add(new Option(label(gear[id].name), id))
byId('customize').onclick = () => {
  const panel = byId('fittings')
  panel.hidden = !panel.hidden
  byId('customize').setAttribute('aria-expanded', String(!panel.hidden))
}
byId('restore').onclick = () => {
  for (const id of Object.keys(dyes)) byId(id).value = ''
  byId('helm').value = ''
  byId('suit').value = ''
  byId('jewelry').checked = false
  byId('runes').checked = false
  byId('cloak').checked = false
  explicit = false
  repeat.checked = false
  outfit()
}
function suit() {
  const grade = pick('suit')
  byId('helm').value = slots.helm[grade] || ''
  byId('cloak').checked = byId('jewelry').checked = grade !== undefined
}
byId('suit').onchange = () => {
  suit()
  show()
}
async function show(demo = false) {
  const current = ++revision
  play.disabled = true
  stopAction()
  status.hidden = false
  status.textContent = label('Die Figuren werden geladen …')
  const role = byId('role').value, gender = Number(byId('gender').value)
  const { weapon, work } = selection
  const enchanted = byId('runes').checked
  byId('rune-option').hidden = !!work && role !== 'knight'
  const grade = pick('suit')
  const worn = ['legs','boots','bracers','gorget','shoulders']
  const kits = races.map((_, race) => ({
    look: { gender, race, cut: pick('cut') },
    poseWeapon: baseWeapon(),
    workTool: work ? weapon : undefined,
    weaponRune: enchanted && !work ? (weapon === 'magic' ? 'focus' : 'ember') : undefined,
    shieldRune: enchanted ? 'ward' : undefined,
    armorRune: enchanted ? 'ward' : undefined,
    armorTier: role === 'knight' ? grade ?? 0 : undefined,
    weaponTier: work ? undefined : grade,
    shieldTier: !shield.disabled && shield.checked ? grade ?? 0 : undefined,
    accessories: [
      ...worn.map(slot => slots[slot][grade]),
      byId('cloak').checked && slots.cloak[grade ?? 0],
      byId('helm').value,
      byId('jewelry').checked && slots.ring[grade ?? 4],
      byId('jewelry').checked && slots.amulet[grade ?? 4],
    ].filter(Boolean).join(','),
  }))
  await Promise.all(kits.map((kit) => preloadAvatar(gender === 1 ? 'female' : 'male', kit, weapon)))
  if (current !== revision) return
  const loaded = kits.map((kit) => realisticHero('hero', 0, weapon, '', kit))
  if (!loaded.every(Boolean)) {
    status.textContent = label('Eine Figur fehlt. Bitte lade die Seite erneut.')
    return
  }
  for (const model of models) {
    model.disposeAvatar()
    model.traverse((part) => part.skeleton?.dispose())
    scene.remove(model)
  }
  models = loaded
  recolor()
  scene.add(...models)
  status.hidden = true
  play.disabled = false
  if (demo || repeat.checked) perform()
}
byId('role').onchange = outfit
for (const id of ['gender', 'cut', 'cloak', 'helm', 'jewelry', 'shield', 'runes']) byId(id).addEventListener('change', () => show())

// Each viewport reuses its own trail history. Keep effects separate from the
// avatar so the triangle counter still measures the model and its equipment.
const glow = auraTexture()
const effects = races.map(() => {
  const stage = new T.Scene()
  return { stage, magic: sorcery(stage, glow) }
})
let motion, clock = 0
function stopAction() {
  motion = undefined
  for (const model of models) model.motion = null
  for (const { magic } of effects) magic.clear()
}
function perform() {
  if (play.disabled) return
  stopAction()
  byId('close').checked = false
  const { weapon, work, fx = 'swing' } = selection
  const slot = Number(technique.value)
  const ms = work ? work[technique.selectedIndex][2] : timing(weapon, slot)
  motion = { weapon, slot, ms, began: clock, work: !!work }
  for (const [i, model] of models.entries()) {
    model.motion = motion
    if (work) continue
    model.visible = true
    effects[i].magic.cast({ fx, motion, x: 0, z: fx === 'arrow' ? 4.8 : 2, value: 1 }, model, clock)
    model.visible = false
  }
}
play.onclick = technique.onchange = perform
repeat.onchange = () => { if (repeat.checked) perform() }
byId('close').onchange = () => {
  repeat.checked = false
  stopAction()
}
const initialSet = new URLSearchParams(location.search).get('set')
if (/^[1-5]$/.test(initialSet)) {
  byId('suit').value = String(Number(initialSet)-1)
  suit()
}
outfit()

const gait = { step: 0, run: 0, pace: 0, walk: 0, scale: { y: 1 } }
const player = { cooldowns: { leap: 0 } }
let pace = 0, angle = -0.56, previous = 0, drag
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

// Keep all four cameras at the same scale while a tool swings. Framing the
// full stroke avoids zooming in and out each time a hand passes the face.
function framing(item, walk, height) {
  const rod = item.weapon === 'rod', pick = item.weapon === 'pick'
  const sin = Math.sin(angle), cos = Math.cos(angle)
  const lift = rod ? 0.94 : pick ? 0.47 : item.fx === 'spark' ? 0.14 : item.fx ? 0 : 0.34
  const reach = rod ? 2.85 : item.weapon === 'archery' ? 2.08 : pick ? 1.94 : 1.78
  const hand = item.weapon === 'archery' ? 0.53 : -0.52
  const pan = 0.34 * sin + 0.28 * hand * cos
  const width = Math.max(
    0.97 + Math.abs(sin) * (0.27 + 0.43 * walk + 0.35 * height),
    0.16 + Math.abs(hand * cos + reach * sin - pan),
    rod ? 0.15 + Math.abs(hand * cos - 1.56 * sin - pan) : 0,
  )
  return { width, pan, lift, sin, cos }
}

// Share a single WebGL context, camera scale and stride clock across all four bodies.
renderer.setAnimationLoop((now) => {
  const dt = Math.max(0.001, Math.min(0.08, (now - previous) / 1000))
  previous = now
  if (!models.length || !frames.length) return
  clock += dt
  if (motion && clock - motion.began > motion.ms / 1000 + (motion.work ? 0.44 : 0.86)) {
    if (repeat.checked) perform()
    else stopAction()
  }
  const swing = motion ? Math.sin(Math.PI * Math.min(1, (clock - motion.began) * 2.14)) : 0
  stride(gait, dt * (pace === 2 ? 5.6 * 1.56 : 5.6 * pace), dt, pace === 2)
  const { step, walk, run, travel } = gait
  const height = leap(player, now)
  const phase = leapPhase(player, now)
  const frame = framing(selection, walk, height)
  renderer.setScissorTest(false)
  renderer.clear()
  renderer.setScissorTest(true)
  for (const model of models) model.visible = false
  for (const [i, model] of models.entries()) {
    model.visible = true
    model.travel = travel
    model.position.y = height
    model.animate(clock, Math.sin(step) * walk, swing, 0, 0, walk, step, 1, height, false, run, phase)
    const [x, y, w, h] = frames[i], aspect = w / h
    let center = 1.31 + frame.lift + height * 0.58
    let size = Math.max(1.47 + frame.lift + height * 0.62, frame.width / aspect)
    let pan = frame.pan, tilt = 0.78
    if (byId('close').checked) {
      const helmet = byId('helm').value
      center = model.getObjectByName('head').getWorldPosition(point).y + (helmet ? 0.053 : 0.012)
      size = Math.max(helmet ? 0.51 : 0.44, 0.35 / aspect)
      pan = 0
      tilt = 0
    }
    camera.position.set(-6 * frame.sin, center + tilt, 6 * frame.cos)
    camera.lookAt(0, center, 0)
    Object.assign(camera, { top: size, bottom: -size, left: pan - size * aspect, right: pan + size * aspect })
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
    if (motion && !motion.work) {
      effects[i].magic.paint(clock, false)
      renderer.render(effects[i].stage, camera)
    }
    model.visible = false
  }
})
