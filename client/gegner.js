import { en, galleryLanguage, label } from './galleryLanguage.js'
import * as T from './vendor/three.module.min.js'
import { foeTypes, preloadFoe, realisticFoe, releaseVolley } from './foes.js'
import { classicAnimal } from './models.js'
import { species } from './depths.js'
import { cadence } from './locomotion.js'
import { random } from './world.js'
import { auraTexture, sorcery } from './sorcery.js'
import { byId, facts, galleryViewport, measure, release } from './galleryViewport.js'

const { sin, cos, PI } = Math
const profiles = {
  orc: {
    attack: 'Axthieb', home: 'Dornenwacht',
    text: 'Der Krieger duckt sich hinter den Rand seiner Schulterplatte. Tritt zurück, sobald er die Axt hebt. Bei der Orkbande kommen oft mehrere Krieger auf einmal.',
  },
  orcChief: {
    attack: 'Spalthieb', home: 'Aschenzähne', kind: 'cleave',
    text: 'Am schweren Streitkolben erkennst du den Anführer. Vor seinem Spalthieb sind die Flanken sicherer als der Platz direkt vor ihm.',
  },
  dreadKnight: {
    attack: 'Ansturm', home: 'Nebelfeste', kind: 'charge',
    text: 'Der Ritter trägt dunkle Platten und deckt sich mit dem Schild. Weiche seinem Ansturm zur Seite aus, dann bleibt dir Zeit für einen Gegenangriff.',
  },
  drowScout: {
    attack: 'Pfeilfächer', home: 'Nachtschatten', kind: 'cleave',
    text: 'An den Rändern des Dorfes lauern Späher im Schatten. Der Bogen reicht weiter als die Magie ihrer Gefährtin. Achte beim Zielen auf den Pfeilfächer.',
  },
  drowBlade: {
    attack: 'Doppelschlag', home: 'Nachtschatten', kind: 'charge',
    text: 'Die Klinge führt in jeder Hand eine Waffe und stößt aus dem Lauf zu. Ein Schritt zur Seite bringt dich aus der Bahn des Angriffs.',
  },
  drowMage: {
    attack: 'Schattenzauber', home: 'Nachtschatten', kind: 'cast',
    text: 'Violettes Licht an der Stabspitze kündigt den Zauber an. Bleib in Bewegung, denn die Magierin kann dich mit ihren Treffern verlangsamen.',
  },
  cultist: {
    attack: 'Feuerzauber', home: 'Aschenzirkel', kind: 'cast',
    text: 'Unter der roten Kapuze glimmt die Asche. Verlasse den Zielkreis vor dem Feuerstoß. Gegen diesen Kultisten wirkt Eis besonders gut.',
  },
}

const view = galleryViewport({
  ids: foeTypes, query: 'art', angle: -0.39,
  name: (id) => en ? label(species[id].name).replace('Dark Elf ', '') : species[id].name.replace('Dunkelelfen-', ''),
  preload: preloadFoe, modelForIcon: (id) => realisticFoe(id) || classicAnimal(id),
  portraitPose(model, center, size) {
    const head = model.getObjectByName('head')
    if (!head) return size.y * 0.53
    head.getWorldPosition(center)
    const height = center.y
    center.y -= 0.08 * height
    return height * 0.264
  },
})
const { scene } = view
const sun = new T.DirectionalLight(), rim = new T.DirectionalLight()
const sky = new T.HemisphereLight(0xfff3e7, 0x91644c, 1.65)
sun.position.set(-4, 6, 5)
rim.position.set(3, 5, -4)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
Object.assign(sun.shadow.camera, { left: -5, right: 5, bottom: -5, top: 5, far: 22 })
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias = 0.014
scene.add(sky, sun, rim)

const lights = {
  dusk: { sky: ['#33334b', '#c77459', '#ffcf83', '#522e37'], sun: 0xffe6cd, rim: 0xff9a53, power: 2.45 },
  day: { sky: ['#4c7695', '#96c7cf', '#fce3a2', '#8a8b7b'], sun: 0xfff6df, rim: 0xffebc3, power: 2.72 },
  night: { sky: ['#080e20', '#152b55', '#6384a4', '#0a1328'], sun: 0xb5dcff, rim: 0x87ceff, power: 1.8 },
}

// Distant ridges, ruined towers and fires share a deterministic skyline
// across light settings. Only changing the time of day repaints it.
function relight() {
  const mode = byId('light').value, palette = lights[mode]
  sun.color.setHex(palette.sun)
  sun.intensity = palette.power
  rim.color.setHex(palette.rim)
  rim.intensity = 3.8
  sky.intensity = mode === 'night' ? 1.07 : 1.83
  const c = byId('citadel'), g = c.getContext('2d'), rand = random(757)
  const w = c.width = 1600, h = c.height = 880
  const haze = g.createLinearGradient(0, 0, 0, h)
  palette.sky.forEach((v, i) => haze.addColorStop([0, 0.32, 0.54, 1][i], v))
  g.fillStyle = haze
  g.fillRect(0, 0, w, h)
  const glow = (x, y, radius, color) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, radius)
    grad.addColorStop(0, color)
    grad.addColorStop(1, color.slice(0, 7) + '00')
    g.fillStyle = grad
    g.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  const stars = random(937)
  if (mode === 'night') {
    for (let i = 0; i < 175; i++) {
      g.fillStyle = i % 2 ? '#f5f9ffb5' : '#ffc69488'
      const size = 0.6 + stars() ** 3 * 2.4
      g.fillRect(stars() * w, stars() * h * 0.44, size, size)
    }
    glow(1070, 153, 139, '#cde4ff7b')
    g.fillStyle = '#e8f4ffd8'
    g.beginPath()
    g.arc(1070, 153, 31, 0, PI * 2)
    g.fill()
  }
  glow(683, 278, 535, mode === 'night' ? '#bde7ff3a' : '#ffedb9a2')
  for (let j = 0; j < 5; j++) {
    g.fillStyle = ['#41475a24', '#34374947', '#2b314865', '#2025389e', '#15182bb3'][j]
    g.beginPath()
    g.moveTo(0, h)
    for (let x = 0; x <= w + 10; x += 8) {
      const y = 520 + j * 69 - Math.abs(800 - x) * 0.26 + 49 * cos(x * 0.01 + j * 3)
      g.lineTo(x, y + rand() * 16 + 17 * sin(x / 37 + j))
    }
    g.lineTo(w, h)
    g.fill()
  }
  function keep(x, y, width, opacity) {
    const stone = g.createLinearGradient(x, 0, x + width, 0)
    const left = x < w / 2
    stone.addColorStop(0, (left ? '#090f1d' : '#343240') + opacity)
    stone.addColorStop(0.5, '#141729' + opacity)
    stone.addColorStop(1, (left ? '#343240' : '#090f1d') + opacity)
    g.fillStyle = stone
    g.fillRect(x, y, width, h)
    g.fillRect(x - 7, y, width + 14, 14)
    for (let i = 0; i < 5; i++) g.fillRect(x - 7 + i * width * 0.236, y - 19, width * 0.16, 19)
    if (width > 100) {
      const pole = x + width * 0.43
      g.fillRect(pole, y - 119, 3, 119)
      const d = left ? -1 : 1
      g.fillStyle = mode === 'night' ? '#321932' : '#601f29'
      g.beginPath()
      g.moveTo(pole, y - 113)
      g.bezierCurveTo(pole + d * 47, y - 110, pole + d * 44, y - 77, pole + d * 115, y - 84)
      g.quadraticCurveTo(pole + d * 58, y - 36, pole, y - 72)
      g.fill()
    }
    for (let i = 0; i < 3; i++) {
      const u = x + width * (0.25 + 0.22 * i)
      g.fillStyle = i === 1 ? '#0e152888' : '#ffc5818a'
      g.fillRect(u, y + 34, 5, 23)
      if (i !== 1) glow(u, y + 44, 37, '#ff782648')
    }
  }
  for (const [x, width, y] of [[0, 275, 355], [1301, 299, 405]]) {
    g.fillStyle = '#1c1c3166'
    g.fillRect(x, y, width, h)
    for (let i = 0; i < width; i += 29) g.fillRect(x + i, y - 12, 14, 12)
  }
  keep(243, 318, 83, '70')
  keep(107, 230, 123, 'ad')
  keep(-27, 154, 91, 'dd')
  keep(1259, 374, 84, '67')
  keep(1358, 297, 108, 'ab')
  keep(1513, 199, 98, 'de')
  const fog = g.createLinearGradient(0, 0, 0, h)
  fog.addColorStop(0.39, '#251e2f00')
  fog.addColorStop(0.64, mode === 'night' ? '#607ea74d' : '#c48d784a')
  fog.addColorStop(1, '#080d18')
  g.fillStyle = fog
  g.fillRect(0, 0, w, h)
  for (const x of [165, 1418]) glow(x, h, 383, '#ff692488')
  for (let i = 0; i < 156; i++) {
    const x = rand() ** 2 * 637, y = 240 + 645 * Math.sqrt(rand())
    g.fillStyle = ['#ffb36398', '#ffec9d9c', '#ec753eaa'][i % 3]
    g.fillRect(i % 2 ? x : w - x, y, rand() * 3, 1 + rand() ** 3 * 6)
  }
}
byId('light').onchange = relight
relight()

// Stone disk with two hammered brass bands and a radiating inlay.
function dais() {
  const tile = document.createElement('canvas'), rand = random(180)
  tile.width = tile.height = 768
  const g = tile.getContext('2d')
  g.translate(384, 384)
  const stone = g.createRadialGradient(0, 0, 0, 0, 0, 381)
  stone.addColorStop(0, '#65616a')
  stone.addColorStop(1, '#302d36')
  g.fillStyle = stone
  g.fillRect(-384, -384, 768, 768)
  for (const r of [300, 308, 361, 375]) {
    g.strokeStyle = '#aa8352'
    g.lineWidth = r === 375 ? 6 : 2
    g.beginPath()
    g.arc(0, 0, r, 0, PI * 2)
    g.stroke()
  }
  for (let i = 0; i < 32; i++) {
    g.rotate(PI / 16)
    g.fillStyle = i % 4 === 0 ? '#d9af66' : '#946642'
    g.beginPath()
    g.moveTo(0, 314)
    g.lineTo(9, 333)
    g.lineTo(0, 354)
    g.lineTo(-9, 333)
    g.fill()
    g.fillStyle = '#0f15204a'
    g.fillRect(-1, 150, 2, 145)
  }
  for (let i = 0; i < 31000; i++) {
    g.fillStyle = i % 2 ? '#0d0f1a4a' : '#e5c1991c'
    g.fillRect(rand() * 768 - 384, rand() * 768 - 384, rand() * 7, rand() * 5)
  }
  const map = new T.CanvasTexture(tile)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const base = new T.Mesh(new T.CylinderGeometry(1, 0.96, 0.134, 96), new T.MeshStandardMaterial({ color: 0x211c23 }))
  base.position.y = -0.079
  const top = new T.Mesh(new T.CircleGeometry(1, 96), new T.MeshStandardMaterial({ map }))
  top.rotation.x = -PI / 2
  top.receiveShadow = true
  const gold = new T.Mesh(new T.CylinderGeometry(1.002, 1, 0.025, 96), new T.MeshStandardMaterial({ color: 0xb88b53 }))
  gold.position.y = -0.016
  return new T.Group().add(base, top, gold)
}
const pedestal = dais()
const marker = new T.Mesh(new T.RingGeometry(0.65, 0.67, 64), new T.MeshBasicMaterial({ color: 0xffc96e }))
marker.rotation.x = -PI / 2
marker.position.y = 0.007
marker.visible = false
scene.add(pedestal, marker)

const notice = byId('notice'), compare = byId('compare'), action = byId('action'), group = byId('group')
let current, revision = 0, mode = 'solo', gait = 'idle', attackAge = 0, attacking = false
let panels = [], height = 0, reactionAge = 0
const effects = new Map()
let aura
function shoot(model, index, t) {
  if (!effects.has(index)) {
    const layer = new T.Scene()
    effects.set(index, { layer, particles: sorcery(layer, aura ??= auraTexture()) })
  }
  const { particles } = effects.get(index)
  const type = model.foeType
  const fx = type === 'drowScout' ? 'arrow' : type === 'cultist' ? 'fire' : 'bolt'
  const start = model.weaponTip()
  const flight = 420, r = 4.5
  if (model.volley) {
    releaseVolley(model, particles, t, 0, { x: start.x, z: start.z, a: view.angle, r, until: flight })
    return
  }
  const x = start.x + r * sin(view.angle), z = start.z + r * cos(view.angle)
  particles.cast({ fx, x, z, flight }, model, t, start)
}

function party(type) {
  if (type === 'orcChief') return ['orc', 'orc']
  if (type === 'orc') return ['orcChief', 'orc']
  if (type.startsWith('drow')) return foeTypes.filter((id) => id.startsWith('drow') && id !== type)
  // Both appear together in the Sternenriss.
  return type === 'cultist' ? ['dreadKnight', 'cultist'] : ['cultist', 'cultist']
}

function makePanel(models) {
  const panel = new T.Group()
  for (const [i, model] of models.entries()) {
    model.animate(0, 0, 0)
    model.traverse((part) => { if (part.isMesh) part.castShadow = true })
    let head = model.getObjectByName('head')
    if (!head) {
      // The old models don't have an articulated head joint.
      head = new T.Object3D()
      head.position.y = measure(model).max.y * 0.88 / model.scale.y
      model.add(head)
    }
    const eye = head.getWorldPosition(new T.Vector3()).y
    height = Math.max(height, eye * 1.18)
    if (i === 0) panel.headTarget = head
    else model.position.set(i === 1 ? -2.2 : 2.2, 0, -0.75)
    model.stridePhase = 1.87 * i
    panel.add(model)
  }
  scene.add(panel)
  return panel
}

async function select(id) {
  current = id
  const v = species[id], info = profiles[id]
  const role = v.magic ? 'Magie' : v.range ? 'Fernkampf' : 'Nahkampf'
  document.title = label(v.name) + ' · ' + label('Gegner') + ' · Eichenwacht'
  byId('category').textContent = label(role)
  byId('name').textContent = label(v.name)
  byId('description').textContent = label(info.text)
  action.textContent = label(info.attack)
  facts([
    ['Lebenspunkte', v.hp], ['Grundschaden', v.dmg],
    [v.range ? 'Reichweite' : 'Angriffspause', v.range ? v.range.toLocaleString(galleryLanguage) + ' m'
      : (v.delay / 1000).toLocaleString(galleryLanguage) + ' s'],
    ['Fundort', info.home],
  ])
  const ticket = ++revision
  const ids = mode === 'group' ? [id, ...party(id)] : [id]
  notice.hidden = false
  notice.textContent = label('Modelle werden geladen …')
  await Promise.all(ids.map(preloadFoe))
  if (ticket !== revision) return
  const models = ids.map((type) => {
    const model = realisticFoe(type) || classicAnimal(type)
    model.foeType = type
    model.earlyVolley = type === 'drowScout'
    return model
  })
  for (const panel of panels) {
    panel.removeFromParent()
    for (const model of [...panel.children]) release(model)
  }
  height = 0
  panels = [makePanel(models)]
  const modern = models[0].isRealisticFoe
  if (mode === 'compare' && modern) {
    const classic = classicAnimal(id)
    classic.foeType = id
    panels.unshift(makePanel([classic]))
  }
  const team = mode === 'group', pair = panels.length === 2
  marker.visible = team
  const radius = team ? 3.65 : height * 0.58
  pedestal.scale.set(radius, 1, radius)
  notice.hidden = models.every((m) => m.isRealisticFoe)
  if (!notice.hidden) notice.textContent = label('Ein 3D-Modell fehlt · Klassische Darstellung')
  compare.disabled = !modern
  compare.textContent = label(pair ? 'Einzelansicht' : 'Vergleichen')
  compare.setAttribute('aria-pressed', String(pair))
  group.setAttribute('aria-pressed', String(team))
  group.textContent = label(team ? 'Einzeln' : 'Im Trupp')
  byId('captions').hidden = !pair
  resetMotion()
}

function changeMode(key) {
  mode = mode === key ? 'solo' : key
  byId('detail').setAttribute('aria-pressed', 'false')
  view.zoom = 1
  select(current)
}
compare.onclick = () => changeMode('compare')
group.onclick = () => changeMode('group')

function resetMotion() {
  for (const { particles } of effects.values()) particles.clear()
  attackAge = 0
  reactionAge = 0
  attacking = gait === 'battle'
  action.style.removeProperty('--progress')
}
for (const b of byId('gaits').children) b.onclick = () => {
  gait = b.dataset.gait
  for (const btn of byId('gaits').children) btn.setAttribute('aria-pressed', String(btn === b))
  resetMotion()
  view.run(true)
}
action.onclick = () => {
  resetMotion()
  attacking = true
  view.run(true)
}

// Stagger attack starts in a squad. Both generations in comparison mode
// get the same clock, including the pause between raising and striking.
const windup = 1, swing = 0.78, duration = windup + swing
function advance(model, dt, t, index, panel) {
  const v = species[model.foeType]
  const run = gait === 'run' ? 1 : 0, pace = run ? 1 : gait === 'walk' ? 0.56 : 0
  const rate = cadence(v.speed * pace * (run ? 1.5 : 1), 1)
  model.stridePhase += dt * rate
  const age = attacking ? attackAge - 0.28 * index : -1
  model.windup = age > 0 && age < windup ? age / windup : 0
  model.windupKind = profiles[model.foeType].kind
  model.swing = age >= windup && age < duration ? (duration - age) / swing : 0
  model.inBattle = attacking || gait === 'hit'
  model.exposed = age > duration && age < duration + 0.43
  model.hurt = gait === 'hit' && !attacking ? Math.max(0, 1 - reactionAge / 0.3) : 0
  model.rotation.y = view.angle
  // Avoid synchronised breathing between copies of the same fighter.
  model.animate(t + 0.72 * index, sin(model.stridePhase) * pace, sin(PI * model.swing),
    0, 0, pace, model.stridePhase, 1, 0, false, run)
  if (v.range && model.foeRelease) shoot(model, panel, t)
}
view.start(select, (dt, t) => {
  if (!panels.length) return
  const team = panels[0].children.length > 1
  reactionAge = (reactionAge + dt) % 1.21
  if (attacking) {
    attackAge += dt
    if (attackAge > duration + (team ? 0.56 : 0) + (gait === 'battle' ? 0.91 : 0)) {
      attacking = gait === 'battle'
      attackAge = 0
    }
    action.style.setProperty('--progress', attackAge < duration ? attackAge / duration : 0)
  }
  panels.forEach((panel, i) => panel.children.forEach((model, j) => advance(model, dt, t, j, i)))
  view.render(panels, {
    y: height * 0.48,
    halfHeight: height * 0.76 + 0.44 * sin(view.tilt),
    halfWidth: team ? 3.81 : height * 0.65,
    detailHeight: height * 0.25, detailWidth: height * 0.22,
    after(i, camera) {
      const fx = effects.get(i)
      if (!fx) return
      fx.particles.paint(t, false)
      view.renderer.render(fx.layer, camera)
    },
  })
})
