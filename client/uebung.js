import * as T from './vendor/three.module.min.js'
import { firstPerson } from './firstPerson.js'
import { hero } from './models.js'
import { costText, timing, techniques, techniqueInfo } from './combat.js'
import { weapons } from './progression.js'
import { spells } from './world.js'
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
  time = 0,
  yaw = -0.73,
  last = 0,
  playing = !matchMedia('(prefers-reduced-motion)').matches
for (const [id, w] of Object.entries(weapons)) select.add(new Option(w.name, id))
select.add(new Option('Zauber', 'spell'))
function choose(index) {
  slot = index
  time = 0
  ms = weapon === 'spell' ? 690 : timing(weapon, index)
  $('nav')
    .querySelectorAll('button')
    .forEach((el, i) => el.setAttribute('aria-pressed', String(i === index + 1)))
  $('#info').textContent =
    weapon === 'spell'
      ? spells[demos[index + 1]].desc
      : index < 0
        ? weapons[weapon].name + ' · Standardangriff · ' + costText(weapon)
        : techniqueInfo(weapon, index)
}
function change() {
  weapon = select.value
  if (figure) scene.remove(figure)
  kit = {
    weapon: weapon === 'spell' ? 'magic' : weapon,
    outfit: 2,
    armorTier: 2,
    weaponTier: 2,
    look: { race: 0, gender: 0, cut: 3, hair: 0, skin: 1 },
  }
  figure = hero('armor', 2, kit.weapon, '', kit)
  scene.add(figure)
  for (const el of $('nav').querySelectorAll('button')) el.remove()
  const names =
    weapon === 'spell'
      ? demos.map((k) => spells[k].name)
      : ['Standard', ...techniques[weapon].map((v) => v.name)]
  for (const [i, name] of names.entries()) {
    const b = document.createElement('button')
    b.textContent = name
    b.onclick = () => choose(i - 1)
    $('nav').append(b)
  }
  choose(weapon === 'blade' ? 2 : weapon === 'spell' ? -1 : 0)
}
select.onchange = change
const params = new URLSearchParams(location.search)
if (Object.hasOwn(weapons, params.get('waffe'))) select.value = params.get('waffe')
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
  if (playing) time = (time + Math.min(80, now - last) * Number(speed.value)) % (ms + 340)
  last = now
  seek.value = Math.min(1000, (time * 1000) / ms)
  const spell = weapon === 'spell' ? demos[slot + 1] : undefined
  const motion = { weapon, slot: spell ? (spells[spell].power ? 0 : 1) : slot, spell, ms, began: 0 }
  if (eyes) {
    hands ??= firstPerson(glowTex)
    hands.pose(kit, time / 1000, canvas.clientWidth / canvas.clientHeight, motion)
  }
  figure.visible = !eyes
  camera.position.set(7 * Math.sin(yaw), 3.7, 7 * Math.cos(yaw))
  camera.lookAt(0, 1.46, 0)
  magic.clear()
  const arrows = weapons[weapon]?.group === 'ranged'
  if (spell) magic.cast({ fx: spell, x: 0, z: spells[spell].power ? 2 : 0 }, figure, 0)
  else
    magic.cast(
      {
        fx: arrows ? 'arrow' : weapon === 'magic' ? 'spark' : 'swing',
        x: 0,
        z: arrows ? 4.8 : 2,
        motion,
      },
      figure,
      0,
    )
  // Scrubbing can jump backwards. Resample the short tip trail before the requested pose.
  for (let i = 8; i >= 0; i--) {
    const t = (time - i * 12) / 1000
    if (t < 0) continue
    figure.motion = motion
    figure.animate(t, 0, 0)
    magic.paint(t, false)
  }
  renderer.render(scene, eyes ? perspective : camera)
  if (eyes) hands.render(renderer)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
