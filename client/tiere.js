import * as T from './vendor/three.module.min.js'
import { beastTypes, preloadBeast, realisticBeast } from './beasts.js'
import { classicAnimal, hero } from './models.js'
import { realisticHero, preloadAvatar } from './realisticHero.js'
import { species } from './depths.js'
import { names, random } from './world.js'
import { mounts, saddleTime, seatPhase } from './mounts.js'
import { cadence } from './locomotion.js'
import { leap, leapPhase, mountAirTime, mountLeapCooldown } from './relief.js'
import { timing } from './combat.js'
import { auraTexture, sorcery } from './sorcery.js'

const byId = (id) => document.getElementById(id)
const tack = byId('tack'), stage = byId('stage'), canvas = byId('viewer')
const notice = byId('notice'), compare = byId('compare'), pause = byId('pause')
const collection = byId('collection')
const { sin, cos, PI } = Math
const clamp = (x, min, max) => Math.min(max, Math.max(min, x))
const notes = {
  pinto: 'An den Obstwiesen verraten helle Flecken die Auenschecke. Sie lässt auch ungeübte Reiter in den Sattel.',
  dun: 'Die dunkle Mähne weht weit über den sandfarbenen Rücken. Steppenfalben ziehen auch die Postkutsche.',
  frostmare: 'Im Schnee zeichnet sich zuerst die dunkle Mähne ab. Kein anderes Reittier in Eichenwacht ist schneller.',
  wolf: 'Der Waldwolf senkt die Schultern, bevor er zubeißt. Gezähmt hält er beim Laufen den Kopf höher.',
  fox: 'Der Rotfuchs lauscht mit gespitzten Ohren. Bei einem Haken schwingt sein buschiger Schwanz gegen die Kurve.',
  boar: 'Noch vor dem Anlauf richten sich die Borsten auf. Beim Stoß treffen die Hauer zuerst.',
  bear: 'Bei jedem Schritt wälzen sich die mächtigen Schultern vor. Für einen Prankenhieb holt der Zottelbär weit aus.',
  stag: 'Zwischen den Stämmen ist das verzweigte Geweih weithin sichtbar. Beim Schwimmen hebt der Hirsch das Haupt.',
  hare: 'Ein Satz mit beiden Hinterläufen bringt den kleinen Hasen auf Tempo. Auf der Flucht liegen die Ohren eng am Rücken.',
  cow: 'Auf den Weiden am Sonnenhof grasen die Kühe dicht am Zaun. Ihr Schwanz schlägt nach lästigen Fliegen.',
  pig: 'Schweine durchwühlen mit dem Rüssel die feuchte Erde. Bei Gefahr flüchten sie mit erstaunlich schnellen Schritten.',
}
const farm = { cow: { name: 'Kuh', hp: 85 }, pig: { name: 'Schwein', hp: 47 } }
const entry = (id) => species[id] || farm[id]
const signature = {
  wolf: ['Zubeißen', 'bite'], boar: ['Kopfstoß', 'charge'], bear: ['Prankenhieb', 'bite'],
  fox: ['Haken schlagen', 'turn'], stag: ['Geweih senken', 'bite'], hare: ['Flüchten', 'flee'],
  cow: ['Grasen', 'feed'], pig: ['Wühlen', 'feed'],
}
const params = new URLSearchParams(location.search)
let type = beastTypes.includes(params.get('tier')) ? params.get('tier') : 'pinto'
let revision = 0, pair = [], compareOn = false, gait = 'idle', riding = false
let displayed = type
let angle, tilt, zoom, elapsed = 0, previous = 0, phase = 0, playing = true, action
const focus = new T.Vector3(), detail = byId('detail')
const jumper = { mount: true, cooldowns: { leap: 0 } }
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
renderer.setClearColor(0, 0)
// Swimming descends below y=0. Clip the legs just inside the plinth base,
// otherwise they emerge in the air beneath the display.
renderer.clippingPlanes = [new T.Plane(new T.Vector3(0, 1, 0), 0.32)]
renderer.setPixelRatio(Math.min(2, devicePixelRatio))
renderer.autoClear = false
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 42)
const scene = new T.Scene()
const sun = new T.DirectionalLight(0xffe6bf, 2.15), rim = new T.DirectionalLight(0xffda90, 2.2)
sun.position.set(-4, 8, 5)
rim.position.set(3, 5, -4)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
Object.assign(sun.shadow.camera, { left: -4, right: 4, bottom: -4, top: 4, far: 22 })
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias = 0.013
scene.add(new T.HemisphereLight(0xe2f3ff, 0x947d65, 1.77), sun, rim)
new ResizeObserver(() => renderer.setSize(stage.clientWidth, stage.clientHeight, false)).observe(stage)

// An atmospheric backdrop is painted once and shared by both views.
function woodland() {
  const bg = byId('forest'), g = bg.getContext('2d'), rand = random(128)
  const w = bg.width = 1600, h = bg.height = 880
  const sky = g.createLinearGradient(0, 0, 0, h)
  for (const [stop, color] of [[0, '#769c96'], [0.41, '#f8d595'], [0.66, '#a69969'], [1, '#132829']]) sky.addColorStop(stop, color)
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  for (let layer = 0; layer < 5; layer++) {
    g.fillStyle = ['#7c7c6666', '#576c5e93', '#3c6157c9', '#1d403bd4', '#102a28cc'][layer]
    for (let i = 0; i < 245; i++) {
      const x = rand() * w
      const edge = Math.abs(x / w - 0.52) * 2
      const y = 410 + 82 * layer - edge * 105 + sin(x / 179 + layer) * 38
      const length = (55 + rand() * 109 + 45 * layer) * (0.36 + edge)
      g.beginPath()
      g.moveTo(x, y - length)
      for (const side of [1, -1]) {
        for (let j = 0; j <= 22; j++) {
          const u = (side === 1 ? j : 22 - j) / 22
          const d = length * u * (j % 2 ? 0.11 : 0.19) * (0.76 + 0.4 * rand())
          g.lineTo(x + d * side, y + length * (u - 1))
        }
        if (side === 1) g.lineTo(x, y + 320)
      }
      g.fill()
    }
  }
  const glow = g.createRadialGradient(530, 220, 0, 530, 220, 930)
  glow.addColorStop(0, '#fff3cdad')
  glow.addColorStop(0.55, '#f3bd7415')
  glow.addColorStop(1, '#071d23b3')
  g.fillStyle = glow
  g.fillRect(0, 0, w, h)
  const mist = g.createLinearGradient(0, h * 0.4, 0, h)
  mist.addColorStop(0, '#506a6600')
  mist.addColorStop(0.52, '#57736b80')
  mist.addColorStop(1, '#112823ef')
  g.fillStyle = mist
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 160; i++) {
    g.fillStyle = 'rgba(255,230,165,' + rand() * 0.62 + ')'
    g.beginPath()
    g.arc(rand() * w, rand() * h, 0.3 + rand() ** 2 * 1.8, 0, 2 * PI)
    g.fill()
  }
}
woodland()

// A shallow plinth with a seeded patch of grass. The ground receives the
// actual animated shadow, including lifted hooves and the rider's weapon.
function terrain() {
  const group = new T.Group(), rand = random(590)
  const ground = document.createElement('canvas')
  ground.width = ground.height = 512
  const ctx = ground.getContext('2d')
  const soil = ctx.createRadialGradient(255, 242, 18, 255, 255, 253)
  soil.addColorStop(0, '#948558')
  soil.addColorStop(0.55, '#81824b')
  soil.addColorStop(1, '#475628')
  ctx.fillStyle = soil
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 24000; i++) {
    ctx.fillStyle = i % 2 ? '#eece7d35' : '#1f34095d'
    ctx.fillRect(rand() * 512, rand() * 512, rand() * 5, rand() * 3)
  }
  const texture = new T.CanvasTexture(ground)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const turf = new T.Mesh(new T.CircleGeometry(2.94, 96), new T.MeshStandardMaterial({ map: texture }))
  turf.rotation.x = -PI / 2
  turf.receiveShadow = true
  const vertices = [], colors = [], c = new T.Color()
  for (let i = 0; i < 1900; i++) {
    const a = i * 2.4, r = 2.88 - rand() ** 2 * 1.62, x = r * cos(a), z = r * sin(a)
    const height = (0.03 + 0.19 * rand()) * r / 3
    for (let j = 0; j < 4; j++) {
      const dx = (rand() - 0.5) * 0.16, dz = (rand() - 0.5) * 0.14
      vertices.push(x + dx, 0, z + dz, x + dx + 0.028, 0, z + dz, x + dx * 1.9, height * (0.36 + rand()), z + dz * 1.9)
      c.setHex(i % 29 === 0 && j === 0 ? 0xffd883 : rand() < 0.5 ? 0x97a656 : 0x6a8544)
      colors.push(c.r * 0.36, c.g * 0.36, c.b * 0.36, c.r * 0.4, c.g * 0.4, c.b * 0.4, c.r, c.g, c.b)
    }
  }
  const blades = new T.BufferGeometry()
  blades.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  blades.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  group.add(turf, new T.Mesh(blades, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })))
  return group
}
const meadow = terrain()
const base = new T.Mesh(new T.CylinderGeometry(2.95, 2.78, 0.21, 96), new T.MeshStandardMaterial({ color: 0x263336 }))
base.position.y = -0.22
const trim = new T.Mesh(new T.CylinderGeometry(2.96, 2.96, 0.046, 96), new T.MeshStandardMaterial({ color: 0xd4a15b, metalness: 0.4 }))
trim.position.y = -0.046
function waterTexture() {
  const c = document.createElement('canvas'), rand = random(378)
  c.width = c.height = 512
  const g = c.getContext('2d')
  const depth = g.createRadialGradient(246, 232, 15, 256, 256, 255)
  depth.addColorStop(0, '#144a59')
  depth.addColorStop(0.7, '#2b8381')
  depth.addColorStop(1, '#5da998')
  g.fillStyle = depth
  g.fillRect(0, 0, c.width, c.height)
  for (let i = 0; i < 2900; i++) {
    const x = rand() * 512, y = rand() * 512, r = 3 + rand() * 27
    g.beginPath()
    g.moveTo(x, y)
    g.bezierCurveTo(x + r * 0.3, y + 6, x + r * 0.8, y - 5, x + r, y)
    g.strokeStyle = i % 4 ? '#0c444b42' : '#c0efdc69'
    g.lineWidth = 0.4 + rand() ** 3 * 2.8
    g.stroke()
  }
  const texture = new T.CanvasTexture(c)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
const pool = new T.Mesh(new T.CircleGeometry(2.95, 96), new T.MeshStandardMaterial({ map: waterTexture(), roughness: 0.24 }))
pool.rotation.x = -PI / 2
pool.receiveShadow = true
const ripples = Array.from({ length: 5 }, () => {
  const ring = new T.Mesh(new T.RingGeometry(0.981, 1, 90), new T.MeshBasicMaterial({ color: 0xbafafa, transparent: true }))
  ring.position.z = 0.014
  pool.add(ring)
  return ring
})
scene.add(meadow, base, trim, pool)

const strip = new T.Scene()
const key = new T.DirectionalLight(0xffebcc, 2.25)
key.position.set(-3, 4, 5)
strip.add(new T.HemisphereLight(0xfaf8ef, 0xa79c8c, 1.85), key)
const iconCamera = camera.clone()
const buttons = new Map()
function measure(model) {
  model.updateMatrixWorld(true)
  return new T.Box3().setFromObject(model)
}
function release(model) {
  model.removeFromParent()
  model.traverse((part) => part.skeleton?.dispose())
}
// Classic figures have separate meshes instead of named bones. The muzzle
// is the foremost piece in their neutral pose, even with a mounted rider.
function classicHead(model) {
  let forward = -Infinity, head
  const marker = new T.Object3D(), center = new T.Vector3()
  model.traverse((piece) => {
    if (!piece.isMesh) return
    const geometry = piece.geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    geometry.boundingBox.getCenter(center).applyMatrix4(piece.matrixWorld)
    if (center.z <= forward) return
    forward = center.z
    head = piece
  })
  if (!head) return model
  head.geometry.boundingBox.getCenter(marker.position)
  head.add(marker)
  return marker
}
function portrait(id) {
  const model = realisticBeast(id) || classicAnimal(id)
  model.animate(0, 0, 0, 0, 0, 0, 0)
  model.rotation.y = -1.03
  const box = measure(model), center = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3())
  const half = Math.max(size.y / 1.84, size.x / 2.95)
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
for (const id of beastTypes) {
  const b = document.createElement('button')
  b.dataset.type = id
  b.setAttribute('aria-busy', 'true')
  const icon = document.createElement('canvas')
  icon.width = 217
  icon.height = 140
  icon.setAttribute('aria-hidden', 'true')
  b.append(icon, entry(id).name)
  b.onclick = () => select(id)
  collection.append(b)
  buttons.set(id, b)
}
function revealSelection() {
  const b = buttons.get(type)
  collection.scrollLeft = b.offsetLeft - collection.offsetLeft - (collection.clientWidth - b.offsetWidth) / 2
}
new ResizeObserver(revealSelection).observe(collection)
let thumbnail
async function thumbnails() {
  // Load one additional animal per frame, after the selected animal.
  for (const id of [type, ...beastTypes.filter((id) => id !== type)]) {
    await preloadBeast(id)
    await new Promise((done) => { thumbnail = { id, done } })
  }
}
function select(id) {
  type = id
  const v = entry(type), horse = mounts[type]
  const role = horse ? 'Reittier' : farm[type] ? 'Hoftier' : v.companion ? 'Wildtier · Begleiter' : 'Wildtier'
  byId('category').textContent = role
  byId('name').textContent = v.name
  byId('description').textContent = notes[type]
  document.title = v.name + ' · Tierwelt · Eichenwacht'
  const facts = horse ? [
    ['Tierzähmung', 'ab ' + v.need], ['Reiten', v.ride ? 'ab ' + v.ride : 'ab Beginn'],
    ['Futter', v.amount + ' × ' + names[v.food]], ['Reitbonus', '+' + Math.round((v.pace - 1) * 100) + ' %'],
  ] : [
    ['Lebenspunkte', v.hp], ...(v.dmg ? [['Grundschaden', v.dmg]] : []),
    ...(v.companion ? [['Futter', names[v.food]], ['Begleitschaden', v.companion]] : []),
    ...(farm[type] ? [['Haltung', 'Bauernhöfe']] : []),
  ]
  byId('facts').replaceChildren(...facts.flatMap(([label, value]) => {
    const dt = document.createElement('dt'), dd = document.createElement('dd')
    dt.textContent = label
    dd.textContent = value
    return [dt, dd]
  }))
  const modes = horse ? [['Wild', 'wild'], ['Gesattelt', 'saddle'], ['Reiterin', 'female'], ['Reiter', 'male']]
    : v.companion ? [['Wild', 'wild'], ['Begleiter', 'pet'], ['Wild und zahm', 'both']] : []
  if (type === 'dun') modes.push(['Zuggeschirr', 'coach'])
  const old = tack.value
  tack.replaceChildren(...modes.map(([text, value]) => new Option(text, value)))
  if (modes.some(([, key]) => key === old)) tack.value = old
  byId('loadout').hidden = !modes.length
  byId('loadout').firstChild.textContent = horse ? 'Ausstattung' : 'Verhalten'
  byId('gaits').querySelector('[data-gait=run]').textContent = horse ? 'Galopp' : 'Sprint'
  for (const [key, b] of buttons) b.setAttribute('aria-pressed', String(key === type))
  revealSelection()
  const url = new URL(location.href)
  url.searchParams.set('tier', type)
  history.replaceState(null, '', url)
  return show()
}
byId('next').onclick = () => select(beastTypes[(beastTypes.indexOf(type) + 1) % beastTypes.length])
byId('prev').onclick = () => select(beastTypes[(beastTypes.indexOf(type) + beastTypes.length - 1) % beastTypes.length])

function button(id, spec) {
  const b = byId(id)
  b.hidden = !spec
  if (spec) {
    b.textContent = spec[0]
    b.onclick = () => play(spec[1])
  }
}
async function show() {
  const current = ++revision, id = type, mode = tack.value
  const rider = mode === 'male' || mode === 'female'
  const gear = mode === 'coach' ? 'coach' : mode === 'saddle'
  byId('gaits').querySelector('[data-gait=walk]').textContent = id === 'wolf' && mode !== 'pet' ? 'Anschleichen' : 'Schritt'
  const kit = { mount: id, realisticMount: true, classicMount: true, look: { gender: mode === 'female' ? 1 : 0, race: 0 }, outfit: 2 }
  notice.hidden = false
  notice.textContent = 'Das Tier wird geladen …'
  const [ready] = await Promise.all([preloadBeast(id), rider && preloadAvatar(mode, kit, 'archery')])
  if (current !== revision) return
  const modern = ready && (rider ? realisticHero('hero', 0, 'archery', '', kit) : realisticBeast(id, gear))
  const classic = () => rider ? hero('hero', 0, 'archery', '', kit) : classicAnimal(id, gear === true)
  const pets = mode === 'both'
  const models = pets ? [modern || classic(), realisticBeast(id) || classic()]
    : modern ? (compareOn ? [classic(), modern] : [modern]) : [classic()]
  for (const old of pair) release(old)
  pair = models
  displayed = id
  riding = rider
  compare.disabled = !modern && !pets
  const captions = byId('captions').children
  captions[0].textContent = pets ? 'Wild' : 'Klassisch'
  captions[1].textContent = pets ? 'Begleiter' : 'Realistisch'
  compare.setAttribute('aria-pressed', String(pair.length === 2))
  compare.textContent = pair.length === 2 ? 'Einzelansicht' : 'Vergleichen'
  byId('captions').hidden = pair.length !== 2
  notice.hidden = !!modern
  if (!modern) notice.textContent = '3D-Modell nicht verfügbar · Klassische Ansicht'
  button('action', mounts[id] ? ['Springen', 'jump'] : signature[id])
  button('extra', riding ? ['Bogenschuss', 'shot'] : mode === 'wild' && mounts[id] ? ['Grasen', 'feed']
    : mode === 'pet' || pets ? ['Füttern', 'feed'] : id === 'pig' ? ['Flüchten', 'flee'] : id === 'cow' ? ['Wenden', 'turn'] : null)
  for (const [i, model] of pair.entries()) {
    model.riding = rider
    model.pet = mode === 'pet' || (pets && i === 1)
    model.traverse((part) => {
      if (part.isMesh) part.castShadow = true
      if (part.isRealisticBeast) model.headTarget = part.getObjectByName('head')
    })
    model.animate(0, 0, 0, 0, 0, 0, 0, rider ? 1 : 0)
    scene.add(model)
  }
  // Match world units for the two generations. A short animal and a tall
  // rider get different framing, but the comparison never distorts scale.
  const extent = new T.Box3()
  for (const model of pair) {
    extent.union(measure(model))
    model.headTarget ??= classicHead(model)
  }
  const size = extent.getSize(new T.Vector3())
  const scale = Math.min(4.82 / size.z, 3.13 / size.y)
  for (const model of pair) model.scale.multiplyScalar(scale)
  action = undefined
  jumper.cooldowns.leap = 0
  if (rider && gait === 'swim') setGait('idle')
}
tack.onchange = async () => {
  const mode = tack.value
  if (riding && mode === 'saddle') {
    play('down')
    return
  }
  await show()
  if (riding && mode === tack.value) play('up')
}
compare.onclick = () => {
  if (tack.value === 'both') tack.value = 'wild'
  compareOn = pair.length === 1
  show()
}
function run(enabled) {
  playing = enabled
  pause.textContent = playing ? 'Ⅱ' : '▶'
  pause.title = playing ? 'Pause' : 'Abspielen'
  pause.setAttribute('aria-label', pause.title)
}
run(!matchMedia('(prefers-reduced-motion: reduce)').matches)
pause.onclick = () => run(!playing)
function setGait(key) {
  gait = key
  action = undefined
  for (const model of pair) model.motion = null
  jumper.cooldowns.leap = 0
  for (const b of byId('gaits').children) b.setAttribute('aria-pressed', String(b.dataset.gait === gait))
  if (gait === 'swim' && riding) {
    tack.value = 'wild'
    show()
  }
  run(true)
}
for (const b of byId('gaits').children) b.onclick = () => setGait(b.dataset.gait)
// Only build the projectile batches once a rider actually takes a shot.
const shots = []
let aura
function shoot(model, index, ms) {
  if (!shots[index]) {
    const view = new T.Scene()
    shots[index] = { view, fx: sorcery(view, aura ??= auraTexture()) }
  }
  const { fx } = shots[index]
  fx.clear()
  model.motion = { weapon: 'archery', slot: 0, ms, began: elapsed }
  model.visible = true
  fx.cast({ fx: 'arrow', motion: model.motion, x: 5 * sin(angle), z: 5 * cos(angle) }, model, elapsed)
  model.visible = false
}
function play(kind) {
  if (!pair.length) return
  if (gait === 'swim' || ['up', 'down', 'feed'].includes(kind)) setGait('idle')
  run(true)
  const duration = { jump: mountAirTime, shot: timing('archery', 0), up: saddleTime, down: saddleTime,
    bite: 850, charge: 1230, feed: 2300, flee: 2200, turn: type === 'cow' ? 3150 : 1550 }[kind]
  action = { kind, start: elapsed, duration }
  if (kind === 'jump') jumper.cooldowns.leap = elapsed * 1000 + mountLeapCooldown
  for (const [i, model] of pair.entries()) {
    model.motion = null
    if (kind === 'shot') shoot(model, i, duration)
  }
}

function reset() {
  detail.setAttribute('aria-pressed', 'false')
  angle = -1.02
  tilt = 0.18
  zoom = 1
}
reset()
byId('reset').onclick = reset
detail.onclick = () => {
  detail.setAttribute('aria-pressed', String(detail.getAttribute('aria-pressed') !== 'true'))
  zoom = 1
}
for (const b of document.querySelectorAll('[data-angle]')) b.onclick = () => {
  angle = -Number(b.dataset.angle) * PI / 180
  tilt = 0.1
}
function magnify(factor) {
  zoom = clamp(zoom * factor, 0.78, 2.55)
}
byId('zoomIn').onclick = () => magnify(1.2)
byId('zoomOut').onclick = () => magnify(1 / 1.2)
canvas.onwheel = (event) => {
  event.preventDefault()
  magnify(Math.exp(-event.deltaY * 0.0014))
}
canvas.onkeydown = (event) => {
  const keys = {
    ArrowLeft: () => (angle -= 0.16), ArrowRight: () => (angle += 0.16),
    ArrowUp: () => (tilt = Math.min(1.2, tilt + 0.1)), ArrowDown: () => (tilt = Math.max(0.06, tilt - 0.1)),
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
    angle += (e.clientX - prev.clientX) * 0.014
    tilt = clamp(tilt + (e.clientY - prev.clientY) * 0.007, 0.06, 1.2)
  }
}
canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId)

function update(dt) {
  const kind = action?.kind
  const began = action?.start || 0
  const u = action ? clamp((elapsed - action.start) * 1000 / action.duration, 0, 1) : 0
  if (u >= 1) {
    action = undefined
    if (kind === 'down') show()
  }
  const quick = kind === 'flee' || kind === 'turn' && displayed === 'fox'
  const speed = quick ? Math.min(1, sin(u * PI) * 2.6) : 0
  const run = gait === 'run' ? 1 : speed
  const water = gait === 'swim' ? 1 : 0
  const effort = Math.max({ idle: 0, walk: 0.58, trot: 1, run: 1, swim: 0.62 }[gait],
    speed, kind === 'turn' || kind === 'charge' ? 0.65 * sin(PI * u) : 0)
  const strike = kind === 'charge' ? sin(PI * Math.max(0, u * 1.67 - 0.67))
    : kind === 'bite' || kind === 'shot' ? sin(PI * u) : 0
  const turn = kind === 'turn' ? sin(PI * u) * (displayed === 'fox' ? 1.65 * sin(2 * PI * u) : 2.15) : 0
  const feed = kind === 'feed' ? Math.min(1, sin(PI * u) * 2.4) : 0
  const now = elapsed * 1000, jump = leap(jumper, now), progress = leapPhase(jumper, now)
  const seat = kind === 'down' || kind === 'up' ? seatPhase({ until: began * 1000 + saddleTime, down: kind === 'down' }, now) : 1
  const speedFactor = mounts[displayed]?.pace || 1
  phase += dt * cadence(effort * (run ? 6.4 : 3.8) * speedFactor, 1)
  for (const model of pair) {
    model.rotation.y = angle + turn
    model.nibble = tack.value === 'both' && !model.pet ? 0 : feed
    model.position.y = jump * model.scale.y
    const k = sin(phase) * effort
    if (mounts[displayed] && !riding) model.animate(elapsed, k, strike, water, elapsed * 4.2, effort, phase, run, jump, progress)
    else model.animate(elapsed, k, strike, water, elapsed * 4.2, effort, phase, seat, jump, false, run, progress)
  }
  meadow.visible = !water
  pool.visible = !!water
  if (water) ripples.forEach((ring, i) => {
    const t = (elapsed * 0.51 + i / ripples.length) % 1
    ring.scale.setScalar(0.94 + t * 1.91)
    ring.material.opacity = 0.64 * (1 - t)
  })
  return jump
}

renderer.setAnimationLoop((now) => {
  const dt = playing ? Math.min(0.075, (now - previous) / 1000) : 0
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
  if (!pair.length) return
  const jump = update(dt) * pair[0].scale.y
  const width = stage.clientWidth / pair.length, height = stage.clientHeight
  const close = detail.getAttribute('aria-pressed') === 'true'
  focus.set(0, (gait === 'swim' ? 0.5 : 1.24) + 0.5 * jump, 0)
  const size = (close ? Math.max(1.11, 1.21 * height / width)
    : Math.max(2.36 + jump * 0.53 + 0.62 * sin(tilt), 3.09 * height / width)) / zoom
  const span = size * width / height
  Object.assign(camera, { left: -span, right: span, top: size, bottom: -size })
  camera.updateProjectionMatrix()
  renderer.setScissorTest(true)
  for (const model of pair) model.visible = false
  for (const [i, model] of pair.entries()) {
    model.visible = true
    if (close) model.headTarget.getWorldPosition(focus)
    camera.position.set(0, 10 * sin(tilt), 10 * cos(tilt)).add(focus)
    camera.lookAt(focus)
    renderer.setScissor(i * width, 0, width, height)
    renderer.setViewport(i * width, 0, width, height)
    renderer.render(scene, camera)
    if (action?.kind === 'shot') {
      shots[i].fx.paint(elapsed, false)
      renderer.render(shots[i].view, camera)
    }
    model.visible = false
  }
})
select(type).then(thumbnails)
