import * as T from './vendor/three.module.min.js'
import { firstPerson } from './firstPerson.js'
import { hero, animal } from './models.js'
import { cadence } from './locomotion.js'
import { species } from './depths.js'
import { costText, timing, techniques, techniqueInfo } from './combat.js'
import { weapons } from './progression.js'
import { spells, SPEED } from './world.js'
import { auraTexture, sorcery } from './sorcery.js'

const $ = (s) => document.querySelector(s)
const canvas = $('canvas'),
  select = $('#weapon'),
  play = $('#play'),
  seek = $('#seek'),
  speed = $('#speed')
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.setPixelRatio(Math.min(2, devicePixelRatio))
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-3, 3, 2, -2, 0.05, 30)
const perspective = new T.PerspectiveCamera(65, 1, 0.04, 40)
perspective.position.set(0, 1.97, -0.08)
perspective.lookAt(0, 1.41, 3)
const key = new T.DirectionalLight(0xffebce, 3),
  rim = new T.DirectionalLight(0xffac56, 2.4)
key.position.set(-2.4, 4, 5)
rim.position.set(4, 4, -4)
scene.add(key, rim, new T.HemisphereLight(0xe4efff, 0xcdaca1, 1.81))
const stage = new T.Mesh(
  new T.CylinderGeometry(2.6, 2.65, 0.14, 96),
  new T.MeshStandardMaterial({ color: 0x344446 }),
)
stage.position.y = -0.09
scene.add(stage)
for (const radius of [1.32, 2.42, 2.49]) {
  const band = new T.Mesh(
    new T.RingGeometry(radius - 0.014, radius, 96),
    new T.MeshBasicMaterial({ color: 0xc9a366, side: T.DoubleSide }),
  )
  band.rotation.x = -Math.PI * 0.5
  band.position.y = -0.014
  scene.add(band)
}
const glowTex = auraTexture()
const magic = sorcery(scene, glowTex)
let eyes = false,
  hands,
  kit
const demos = ['fire', 'ice', 'heal', 'ward']
const pov = $('#pov')
pov.onclick = () => {
  eyes = !eyes
  canvas.style.cursor = eyes ? 'default' : 'grab'
  pov.textContent = eyes ? 'Außenansicht' : 'Ich-Perspektive'
  pov.setAttribute('aria-pressed', String(eyes))
  $('figcaption').textContent = eyes ? 'Ich-Perspektive' : 'Seitlich ziehen zum Drehen'
}
let figure,
  weapon,
  slot,
  ms,
  gait,
  elapsed = 0,
  time = 0,
  yaw = -0.73,
  last = 0,
  playing = !matchMedia('(prefers-reduced-motion)').matches
for (const [id, w] of Object.entries(weapons)) select.add(new Option(w.name, id))
select.add(new Option('Zauber', 'spell'))
select.add(new Option('Bewegung', 'gang'))
const walks = [
  { title: 'Gehen', speed: SPEED },
  { title: 'Sprinten', speed: SPEED * 1.56 },
  { title: 'Ork', speed: species.orc.speed, type: 'orc' },
  { title: 'Wolf', speed: 4, type: 'wolf' },
]
function choose(index) {
  slot = index
  time = 0
  gait = weapon === 'gang' ? walks[index + 1] : null
  magic.clear()
  if (figure) scene.remove(figure)
  figure = gait?.type ? animal(gait.type) : hero('armor', 2, kit.weapon, '', kit)
  scene.add(figure)
  if (gait?.type && eyes) pov.click()
  pov.disabled = !!gait?.type
  pov.hidden = pov.disabled
  if (gait) {
    const rate = cadence(gait.speed, figure.scale.y)
    ms = (2000 * Math.PI) / rate
    figure.travel = gait.speed / rate
  } else ms = weapon === 'spell' ? 690 : timing(weapon, index)
  $('nav')
    .querySelectorAll('button')
    .forEach((el, i) => el.setAttribute('aria-pressed', String(i === index + 1)))
  $('#info').textContent = gait
    ? gait.title +
      ' · Ein vollständiger Schrittzyklus. Mit dem Schieberegler kannst du die Bewegung Bild für Bild ansehen.'
    : weapon === 'spell'
      ? spells[demos[index + 1]].desc
      : index < 0
        ? weapons[weapon].name + ' · Standardangriff · ' + costText(weapon)
        : techniqueInfo(weapon, index)
}
function change() {
  weapon = select.value
  $('h1').textContent = weapon === 'gang' ? 'Bewegung' : 'Waffenübungen'
  kit = {
    weapon: weapon === 'gang' ? 'blade' : weapon === 'spell' ? 'magic' : weapon,
    outfit: 2,
    armorTier: 2,
    weaponTier: 2,
    look: { race: 0, gender: 0, cut: 3, hair: 0, skin: 1 },
  }
  for (const el of $('nav').querySelectorAll('button')) el.remove()
  const names =
    weapon === 'gang'
      ? walks.map((w) => w.title)
      : weapon === 'spell'
        ? demos.map((k) => spells[k].name)
        : ['Standard', ...techniques[weapon].map((v) => v.name)]
  for (const [i, name] of names.entries()) {
    const b = document.createElement('button')
    b.textContent = name
    b.onclick = () => choose(i - 1)
    $('nav').append(b)
  }
  choose(weapon === 'blade' ? 2 : weapon === 'spell' || weapon === 'gang' ? -1 : 0)
}
select.onchange = change
const params = new URLSearchParams(location.search)
if (params.has('bewegung')) {
  select.value = 'gang'
  yaw = -1.24
  speed.value = '1'
} else if (Object.hasOwn(weapons, params.get('waffe'))) select.value = params.get('waffe')
else select.value = 'blade'
change()
if (['0', '1', '2', '3'].includes(params.get('angriff'))) choose(Number(params.get('angriff')) - 1)
if (new URLSearchParams(location.search).get('blick') === 'ich') pov.click()
function run(value) {
  playing = value
  play.textContent = value ? 'Pause' : 'Abspielen'
}
run(playing)
play.onclick = () => run(!playing)
seek.oninput = () => {
  run(false)
  time = (ms * seek.value) / 1000
}
let drag
canvas.onpointerdown = (e) => {
  if (eyes) return
  drag = e.clientX
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (drag !== undefined) {
    yaw -= (e.clientX - drag) * 0.014
    drag = e.clientX
  }
}
canvas.onlostpointercapture = () => {
  drag = undefined
}
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    span = Math.max(2.05, (2.92 * h) / w)
  renderer.setSize(w, h, false)
  perspective.aspect = w / h
  perspective.updateProjectionMatrix()
  Object.assign(camera, { top: span, bottom: -span, left: (-span * w) / h, right: (span * w) / h })
  camera.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(canvas)
resize()
function frame(now) {
  if (playing) {
    const dt = Math.min(80, now - last) * Number(speed.value)
    time = (time + dt) % (ms + (gait ? 0 : 340))
    elapsed += dt
  }
  last = now
  seek.value = Math.min(1000, (time * 1000) / ms)
  if (gait) {
    const phase = (2 * Math.PI * time) / ms
    const walk = Math.min(1, gait.speed / 3.6)
    figure.animate(elapsed / 1000, Math.sin(phase) * walk, 0, 0, 0, walk, phase)
    if (eyes) {
      hands ??= firstPerson(glowTex)
      hands.pose(kit, elapsed / 1000, canvas.clientWidth / canvas.clientHeight, null, walk, phase)
    }
  } else attack()
  figure.visible = !eyes
  camera.position.set(7 * Math.sin(yaw), gait ? 2.36 : 3.7, 7 * Math.cos(yaw))
  camera.lookAt(0, gait ? 1.18 : 1.46, 0)
  renderer.render(scene, eyes ? perspective : camera)
  if (eyes) hands.render(renderer)
  requestAnimationFrame(frame)
}
function attack() {
  magic.clear()
  const spell = weapon === 'spell' ? demos[slot + 1] : undefined
  const motion = { weapon, slot: spell ? (spells[spell].power ? 0 : 1) : slot, spell, ms, began: 0 }
  if (eyes) hands ??= firstPerson(glowTex)
  const arrows = weapons[weapon]?.group === 'ranged'
  if (spell) magic.cast({ fx: spell, x: 0, z: spells[spell].power ? 2 : 0 }, figure, 0)
  else
    magic.cast(
      {
        fx: arrows ? 'arrow' : weapon === 'magic' ? 'spark' : 'swing',
        x: 0,
        z: arrows ? 4.8 : 2,
        to: 'training',
        value: 1,
        motion,
      },
      figure,
      0,
    )
  // Scrubbing can jump backwards. Resample the short tip trail before the requested pose.
  for (let i = 8; i >= 0; i--) {
    const t = (time - i * 12) / 1000
    if (t < 0) continue
    if (eyes) hands.pose(kit, t, canvas.clientWidth / canvas.clientHeight, motion)
    figure.motion = motion
    figure.animate(t, 0, 0)
    magic.paint(t, false)
  }
}
requestAnimationFrame(frame)
