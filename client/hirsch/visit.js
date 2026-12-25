import * as T from '../vendor/three.module.min.js'
import { innMusic } from '../innMusic.js'
import { buildInn } from './room.js'
import { houses } from './houses.js'
import { inns } from '../tavern.js'
import { settlements, taverns } from '../provinces.js'
import { language, t } from '../i18n.js'
const en = language() === 'en'
document.documentElement.lang = language()
const station = Math.max(
  0,
  houses.findIndex((h) => h.slug === location.hash.slice(1))
)
const { move, views } = inns[station]
const $ = (q) => document.querySelector(q)
const select = $('#town')
for (const [i, town] of settlements.entries()) select.add(new Option(town.name, houses[i].slug))
select.selectedIndex = station
select.onchange = () => {
  location.hash = select.value
}
window.onhashchange = () => location.reload()
if (en) {
  $('canvas').ariaLabel = 'Walk with W A S D and drag to look around.'
  select.ariaLabel = 'Change inn'
  $('nav').ariaLabel = 'Viewpoint'
  $('#stick').ariaLabel = 'Walk'
  $('#music span').textContent = 'Music'
  $('#music').title = 'Music on or off'
  for (const [id, title] of Object.entries({
    next: 'Next song',
    sun: 'Day or night',
    help: 'Controls',
    hide: 'Hide controls',
    restore: 'Show controls',
  })) {
    const el = $('#' + id)
    el.title = title
    el.ariaLabel = title
  }
  $('#loading').textContent = 'Lighting the lanterns …'
  const paragraphs = document.querySelectorAll('dialog p')
  paragraphs[0].textContent =
    'Drag to look around. Walk with the joystick or W A S D. Use the arrow keys to turn, step forward or step back.'
  paragraphs[1].textContent =
    'Choose one of five viewpoints to start exploring. Tap ♫ for the four songs of this inn. Vocals by CHiAKi.'
  paragraphs[2].textContent =
    'This tour is independent of your character. Take a seat, trade, play Stag’s Dice or follow quests in the game.'
  $('#previews').textContent = 'All previews'
  $('#perf').textContent = 'Performance'
  $('#close').textContent = 'Continue'
}
$('h1').textContent = t(taverns[station])
$('h2').textContent = (en ? 'An evening in ' : 'Ein Abend in ') + settlements[station].name
document.title = t(taverns[station]) + ' · ' + settlements[station].name + ' · Eichenwacht'
if (station) {
  const img = new Image()
  img.src = './hirsch/crest-' + station + '.webp'
  img.alt = ''
  $('.crest svg').replaceWith(img)
}
const canvas = $('canvas'),
  stick = $('#stick'),
  help = $('dialog'),
  fps = $('output')
const scene = new T.Scene(),
  eye = new T.PerspectiveCamera(60, 1, 0.05, 47)
const keys = new Set()
let yaw = 0,
  pitch = 0,
  look,
  walk,
  dx = 0,
  dz = 0,
  day = 1,
  dayTarget = 1
let audio,
  music,
  enabled = false,
  song = '',
  claps = 0,
  time = 0
function stop() {
  keys.clear()
  dx = dz = 0
  walk = look = undefined
  stick.firstElementChild.style.transform = ''
}
function place(key) {
  stop()
  const [x, z, a, b] = views[key]
  eye.position.set(x, 1.76, z)
  yaw = a
  pitch = b
  for (const node of $('nav').children) node.setAttribute('aria-pressed', String(node.dataset.view === key))
}
for (const key of Object.keys(views)) {
  const node = document.createElement('button')
  node.dataset.view = key
  node.textContent = en
    ? { Eingang: 'Door', Tresen: 'Bar', Bühne: 'Stage', Kamin: 'Fire', 'Tisch 5': 'Table 5' }[key]
    : key
  node.onclick = () => place(key)
  $('nav').append(node)
}
place('Eingang')
function steer(e) {
  const r = stick.getBoundingClientRect()
  const x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2
  const size = Math.max(r.width * 0.29, Math.hypot(x, y))
  dx = x / size
  dz = y / size
  stick.firstElementChild.style.transform = 'translate(' + dx * r.width * 0.26 + 'px,' + dz * r.height * 0.26 + 'px)'
}
stick.onpointerdown = (e) => {
  if (walk != null) return
  walk = e.pointerId
  stick.setPointerCapture(walk)
  steer(e)
}
stick.onpointermove = (e) => {
  if (e.pointerId === walk) steer(e)
}
stick.onlostpointercapture = (e) => {
  if (e.pointerId !== walk) return
  dx = dz = 0
  walk = undefined
  stick.firstElementChild.style.transform = ''
}
canvas.onpointerdown = (e) => {
  if (look) return
  look = e
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (e.pointerId !== look?.pointerId) return
  yaw -= (e.clientX - look.clientX) * 0.005
  pitch = T.MathUtils.clamp(pitch - (e.clientY - look.clientY) * 0.004, -1.34, 1.31)
  look = e
}
canvas.onlostpointercapture = (e) => {
  if (look?.pointerId === e.pointerId) look = undefined
}
window.onkeydown = (e) => {
  if (e.target === select || help.open || e.altKey || e.ctrlKey || e.metaKey) return
  keys.add(e.code)
  if (e.code === 'Escape') clean(false)
}
window.onkeyup = (e) => keys.delete(e.code)
window.onblur = stop
function clean(value) {
  stop()
  document.body.classList.toggle('clean', value)
  $('#restore').hidden = !value
}
$('#hide').onclick = () => clean(true)
$('#restore').onclick = () => clean(false)
$('#help').onclick = () => {
  stop()
  help.showModal()
}
$('#close').onclick = () => help.close()
$('#perf').onclick = (e) => {
  fps.hidden = !fps.hidden
  e.currentTarget.setAttribute('aria-pressed', String(!fps.hidden))
}
$('#sun').onclick = (e) => {
  dayTarget = 1 - dayTarget
  e.currentTarget.textContent = dayTarget ? '☀' : '☾'
}
function label() {
  const title = music?.title()
  if (title && song && title !== song) claps = time + 2.45
  if (title) song = title
  $('#song').textContent = enabled ? title || (en ? 'The band is tuning up …' : 'Die Band stimmt sich ein …') : ''
}
async function listen() {
  if (!audio) {
    audio = new AudioContext()
    music = innMusic(
      audio,
      window,
      audio.destination,
      (dest, value) => {
        const node = audio.createGain()
        node.gain.value = value
        node.connect(dest)
        return node
      },
      label
    )
  }
  await audio.resume()
  enabled = !enabled
  $('#music').setAttribute('aria-pressed', String(enabled))
  $('#next').hidden = !enabled
  music.suspend(!enabled)
  if (enabled) {
    music.schedule(station, language())
    music.activate()
  }
  label()
}
$('#music').onclick = () =>
  listen().catch(() => {
    $('#song').textContent = en ? 'Music could not start.' : 'Musik konnte nicht starten.'
  })
$('#next').onclick = () => music.next()
document.onvisibilitychange = () => {
  stop()
  music?.suspend(document.hidden || !enabled)
}
function navigate(dt) {
  const key = (a, b) => Number(keys.has(a) || keys.has(b))
  yaw += 1.69 * dt * (key('ArrowLeft') - key('ArrowRight'))
  const x = dx + key('KeyD') - key('KeyA'),
    z = dz + key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp')
  const k = (dt * 3.1) / Math.max(1, Math.hypot(x, z))
  if (x || z) {
    $('nav [aria-pressed=true]')?.setAttribute('aria-pressed', 'false')
    move(eye.position, k * (Math.cos(yaw) * x + Math.sin(yaw) * z), k * (Math.cos(yaw) * z - Math.sin(yaw) * x))
  }
  eye.rotation.set(pitch, yaw, 0, 'YXZ')
}
async function visit() {
  const render = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  render.toneMapping = T.ACESFilmicToneMapping
  render.toneMappingExposure = 1.02
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    eye.aspect = w / h
    eye.fov = eye.aspect < 1 ? 79 : eye.aspect < 1.5 ? 66 : 58
    eye.updateProjectionMatrix()
    render.setPixelRatio(Math.min(1.7, devicePixelRatio, Math.sqrt(2350000 / (w * h))))
    render.setSize(w, h, false)
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  // Only fixed room geometry contributes. Reuse this depth map during the tour.
  render.shadowMap.enabled = true
  render.shadowMap.autoUpdate = false
  render.shadowMap.type = T.PCFShadowMap
  render.shadowMap.needsUpdate = true
  scene.background = new T.Color(0x362322)
  scene.fog = new T.FogExp2(0x97857f, 0.029)
  const inn = await buildInn(station)
  scene.add(inn)
  let then = performance.now(),
    since = then,
    frames = 0,
    worst = 0
  function tick(now) {
    const ms = now - then,
      dt = Math.min(0.12, ms / 1000)
    then = now
    time += dt
    navigate(dt)
    day += (dayTarget - day) * (1 - Math.exp(-dt * 2))
    inn.updateRoom(eye.position, time, false, music?.beat(), day, Math.max(0, (claps - time) / 2.45))
    render.render(scene, eye)
    frames++
    worst = Math.max(worst, ms)
    if (now - since > 1000) {
      const { triangles, calls } = render.info.render
      fps.textContent =
        Math.round((1000 * frames) / (now - since)) +
        ' FPS · ' +
        Math.round(worst) +
        ' ms max · ' +
        Math.round(triangles / 1000) +
        'k △ · ' +
        calls +
        ' Calls'
      frames = worst = 0
      since = now
    }
    requestAnimationFrame(tick)
  }
  tick(then)
  $('#loading').hidden = true
}
visit().catch((err) => {
  console.error(err)
  $('#loading').textContent = en
    ? 'This tour needs WebGL 2 and the 3D models. Please reload.'
    : 'Der Rundgang braucht WebGL 2 und die 3D-Modelle. Bitte lade die Seite erneut.'
})
