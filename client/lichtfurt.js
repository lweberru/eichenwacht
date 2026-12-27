import { millRace } from './millRace.js'
import * as T from './vendor/three.module.min.js'
import { language } from './i18n.js'
import { river } from './land.js'
import { free, stops } from './lichtfurtPlan.js'
import { homes } from './lichtfurtHouses.js'
import { streets } from './lichtfurtStreet.js'
import { updateWindowLights } from './windowLights.js'
import { realisticHero, preloadAvatar } from './realisticHero.js'

const lang = language()
document.documentElement.lang = lang
const text = {
  de: [
    'Baustudie',
    'Gasse',
    'Gärten',
    'Westtor',
    'Markt',
    'Brücke',
    'Mauer',
    'Abend',
    'Tag',
    'Übersicht',
    'Rundgang',
    'Laufen mit Steuerkreis oder WASD · Zum Umsehen ziehen',
    'Wähle einen Ort für den Rundgang',
    'Die Vorschau konnte nicht geladen werden.',
  ],
  en: [
    'Town study',
    'Alley',
    'Gardens',
    'West gate',
    'Market',
    'Bridge',
    'Wall',
    'Dusk',
    'Day',
    'Overview',
    'Walk',
    'Move with the stick or WASD · Drag to look around',
    'Choose a stop to explore on foot',
    'The preview could not load.',
  ],
  fr: [
    'Maquette',
    'Ruelle',
    'Jardins',
    'Porte ouest',
    'Marché',
    'Pont',
    'Rempart',
    'Soir',
    'Jour',
    'Vue globale',
    'Visite',
    'Avance avec le joystick ou ZQSD · Fais glisser pour regarder',
    'Choisis un lieu à explorer à pied',
    'Impossible de charger la visite.',
  ],
  es: [
    'Maqueta',
    'Callejón',
    'Jardines',
    'Puerta oeste',
    'Mercado',
    'Puente',
    'Muralla',
    'Tarde',
    'Día',
    'Vista aérea',
    'Paseo',
    'Usa el mando o WASD para caminar · Arrastra para mirar',
    'Elige una parada para explorar a pie',
    'No se pudo cargar la vista previa.',
  ],
}[lang]
const el = (selector) => document.querySelector(selector)
el('a').href = '/ortschaften.html?lang=' + lang
el('small').textContent = text[0]
const canvas = el('canvas')
const stick = el('#stick')
const loading = el('#loading')
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

async function start() {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(63, 1, 0.08, 260)
  const map = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 320)
  map.position.set(0, 142, 69)
  map.lookAt(0, 0, 1)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const sun = new T.DirectionalLight(0xffefd7, 2.4)
  sun.position.set(-42, 68, 31)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -77, right: 77, bottom: -62, top: 62, near: 0.1, far: 192 })
  sun.shadow.normalBias = 0.04
  sun.shadow.bias = -0.00015
  const sky = new T.HemisphereLight(0xfffeff, 0xd1bbac, 1.52)
  scene.add(sun, sky)
  const fog = new T.Fog(0xd8e6e8, 24, 76)
  const kit = { look: { gender: 1, race: 0 }, poseWeapon: 'magic' }
  streets(scene)
  const race = millRace()
  scene.add(race)
  const [{ templates: buildings, lanterns }] = await Promise.all([
    homes(scene),
    preloadAvatar('hero', kit, 'magic'),
  ])
  const hero = realisticHero('hero', 0, 'magic', '', kit)
  if (!hero) throw new Error('Lichtfurt')
  // The sunlight uses a static shadow map. Moving actors get a separate contact shadow.
  hero.traverse((part) => {
    part.castShadow = false
  })
  const mask = document.createElement('canvas')
  mask.width = mask.height = 64
  const ctx = mask.getContext('2d')
  const falloff = ctx.createRadialGradient(32, 32, 1, 32, 32, 32)
  falloff.addColorStop(0, '#1c1020bc')
  falloff.addColorStop(1, '#1c102000')
  ctx.fillStyle = falloff
  ctx.fillRect(0, 0, 64, 64)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.37, 1.04),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(mask), transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(hero, shadow)
  const houses = scene.children.filter((obj) => obj.isRealistic3d && obj.name.startsWith('o'))
  const marker = new T.Mesh(
    new T.RingGeometry(1.05, 1.75, 32),
    new T.MeshBasicMaterial({ color: 0xffc846, depthTest: false, transparent: true }),
  )
  marker.rotation.x = -Math.PI / 2
  marker.renderOrder = 10
  scene.add(marker)
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    const w = Math.max(72, 43 * camera.aspect)
    Object.assign(map, { left: -w, right: w, top: w / camera.aspect, bottom: -w / camera.aspect })
    map.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1.6, devicePixelRatio, 1800 / innerWidth))
    renderer.setSize(innerWidth, innerHeight, false)
  }
  addEventListener('resize', resize)
  resize()

  let x,
    z,
    yaw,
    pitch,
    overview = false,
    night = false
  let finger,
    look,
    mx = 0,
    mz = 0
  const keys = new Set()
  function stop() {
    finger = look = undefined
    keys.clear()
    mx = mz = 0
    el('i').style.transform = ''
  }
  function toggleMap(value) {
    stop()
    overview = value
    scene.fog = value ? null : fog
    stick.hidden = value
    marker.visible = value
    if (value) marker.position.set(x, 0.22, z)
    el('#view').textContent = text[value ? 10 : 9]
    el('footer').textContent = text[value ? 12 : 11]
  }
  function visit(index) {
    toggleMap(false)
    ;({ x, z, yaw } = stops[index])
    pitch = stops[index].pitch ?? -0.08
    hero.rotation.y = yaw
    for (const [j, button] of [...el('nav').children].entries())
      button.setAttribute('aria-pressed', String(j === index))
  }
  stops.forEach((s, i) => {
    const button = document.createElement('button')
    button.textContent = text[i + 1]
    button.onclick = () => visit(i)
    el('nav').append(button)
  })
  function evening(value) {
    night = value
    for (const lamp of lanterns) lamp.lampBulb.visible = value
    el('#light').textContent = text[value ? 8 : 7]
    sun.intensity = night ? 0.48 : 2.5
    sun.color.setHex(night ? 0xffab78 : 0xffe6be)
    sky.color.setHex(night ? 0x91abed : 0xfffaff)
    sky.intensity = night ? 0.87 : 1.55
    scene.background = new T.Color(night ? 0x31395d : 0xc2ddea)
    fog.color.copy(scene.background)
    renderer.shadowMap.needsUpdate = true
  }
  el('#light').onclick = () => evening(!night)
  el('#view').onclick = () => toggleMap(!overview)
  visit(0)
  evening(false)
  function steer(e) {
    if (finger !== e.pointerId) return
    const box = stick.getBoundingClientRect()
    const dx = e.clientX - box.x - box.width / 2,
      dz = e.clientY - box.y - box.height / 2
    const reach = box.width * 0.31
    const div = Math.max(reach, Math.hypot(dx, dz))
    mx = dx / div
    mz = -dz / div
    el('i').style.transform = 'translate(' + mx * reach + 'px,' + -mz * reach + 'px)'
  }
  stick.onpointerdown = (e) => {
    if (finger !== undefined) return
    finger = e.pointerId
    stick.setPointerCapture(finger)
    steer(e)
  }
  stick.onpointermove = steer
  stick.onpointercancel =
    stick.onlostpointercapture =
    stick.onpointerup =
      (e) => {
        if (finger !== e.pointerId) return
        mx = mz = 0
        finger = undefined
        el('i').style.transform = ''
      }
  canvas.onpointerdown = (e) => {
    if (look || overview) return
    look = { id: e.pointerId, x: e.clientX, y: e.clientY }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (look?.id !== e.pointerId) return
    yaw += (e.clientX - look.x) * 0.006
    pitch = clamp(pitch - (e.clientY - look.y) * 0.005, -0.7, 0.98)
    look.x = e.clientX
    look.y = e.clientY
  }
  canvas.onpointercancel =
    canvas.onlostpointercapture =
    canvas.onpointerup =
      (e) => {
        if (look?.id === e.pointerId) look = null
      }
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.code === 'Escape') toggleMap(false)
    if (e.code.startsWith('Arrow')) e.preventDefault()
    keys.add(e.code)
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', stop)
  document.addEventListener('visibilitychange', stop)
  let previous = 0,
    phase = 0
  const key = (name) => Number(keys.has(name))
  function frame(ms) {
    const t = ms / 1000
    const dt = Math.min(0.066, t - previous)
    previous = t
    if (!overview) {
      yaw += dt * 1.9 * (key('ArrowLeft') - key('ArrowRight'))
      const forward = mz + key('KeyW') - key('KeyS') + key('ArrowUp') - key('ArrowDown')
      const right = mx + key('KeyD') - key('KeyA')
      const d = (dt * 4.65) / Math.max(1, Math.hypot(forward, right))
      const sin = Math.sin(yaw),
        cos = Math.cos(yaw)
      const dx = d * (forward * sin - right * cos),
        dz = d * (forward * cos + right * sin)
      const oldX = x,
        oldZ = z
      if (free(x + dx, z)) x += dx
      if (free(x, z + dz)) z += dz
      const moved = Math.hypot(x - oldX, z - oldZ)
      const step = Math.min(1, moved / (dt * 3.1 || 1))
      phase += moved * 2.85
      hero.along = forward / Math.max(1, Math.hypot(forward, right))
      hero.across = right / Math.max(1, Math.hypot(forward, right))
      hero.rotation.y = yaw
      const deck = Math.abs(z - 3) < 2.9 && Math.abs(x - river(3)) < 5.2 ? 0.17 : 0
      hero.position.set(x, deck, z)
      hero.animate(t, Math.sin(phase) * step, 0, 0, 0, step, phase)
      let arm = 0
      while (arm < 5.4 && free(x - sin * (arm + 0.15), z - cos * (arm + 0.15), 0.26)) arm += 0.15
      shadow.visible = hero.visible = arm > 2.88
      shadow.position.set(x, deck + 0.022, z)
      const height = 1.7 + deck
      camera.position.set(x - sin * arm, height + arm * (0.23 + Math.max(0, -pitch)), z - cos * arm)
      camera.lookAt(x + sin * 3, height + Math.tan(pitch) * 3, z + cos * 3)
    }
    buildings.get('wood')?.updateTown?.(t)
    race.updateTown(t, night ? 1 : 0)
    const mill = buildings.get('windmill')
    if (mill?.rotor) mill.rotor.rotation.z = t * 0.42
    buildings.get('hall')?.setHour?.(night ? 21 : 10)
    updateWindowLights(night ? 1 : 0, t)
    for (const house of houses)
      house.visible =
        overview ||
        renderer.shadowMap.needsUpdate ||
        Math.hypot(x - house.position.x, z - house.position.z) < 83
    renderer.render(scene, overview ? map : camera)
    loading.hidden = true
  }
  frame(0)
  renderer.setAnimationLoop(frame)
}
start().catch((e) => {
  loading.textContent = text[13]
  console.error(e)
})
