import { regions } from './regionalPlans.js'
import { isRegional } from './regionalBuildings.js'
import { catalogue } from './architectureCatalogue.js'
import { en, label, galleryLanguage } from './galleryLanguage.js'
import { millRace } from './millRace.js'
import { townWind } from './townMotion.js'
import * as T from './vendor/three.module.min.js'
import { blueprints, furniture } from './estate.js'
import { boatPlans } from './boats.js'
import { localObjects, dist, objects } from './world.js'
import { park } from './streets.js'
import { blockSize, pavement } from './pavement.js'
import { trades, venueInterior, settlements, ports } from './provinces.js'
import { palace, court } from './crown.js'
import { preloadBeast } from './beasts.js'
import { transport, houseInterior, privateBoat, coastalShip, model } from './models.js'
import { residents3D, residentModel } from './residents3d.js'
import { preloadAvatar } from './realisticHero.js'
import { buildingKeyFor, preloadBuilding, realisticProp } from './realisticWorld.js'
import { updateWindowLights } from './windowLights.js'
import { darkness } from './exploration.js'
import { sites } from './landmarkModels.js'
import { soundscape } from './sound.js'

const centres = [...settlements,...ports.slice(1)]

// Preview the same assemblies and room layouts as the game.
// Use a real plot from the world, so the dimensions, floors, entrance
// and moving fittings agree with the corresponding building in play.
const samples = new Map()
for (const o of objects) {
  const model = buildingKeyFor(o)
  if (!model) continue
  const key = o.type === 'hall' ? 'council' : o.kind === 'port' ? 'harbour-office'
    : o.kind === 'fish' ? 'fish' : o.kind === 'jewels' ? 'jewels'
    : o.parcel?.variant ? model + '-' + (o.parcel.variant + 1) : model
  if (o.parcel?.city >= 8) {
    const port = o.parcel.city === 8 ? 'cape' : 'northern'
    if (o.kind || o.parcel.variant === 4) samples.set(port + '-' + (o.kind || model), o)
    continue
  }
  const old = samples.get(key)
  if (!old || (old.parcel?.row && !o.parcel?.row) || (key === 'tavern' && !old.kind && o.kind)) samples.set(key, o)
}
const buildings = {
  ...Object.fromEntries(centres.map((t,i) => ['town'+i, t.name+' · Ortskern'])),
  gardens: 'Goldhain · Schlosspark',
  council: 'Rathaus mit Turmuhr',
  tavern: 'Wirtshaus',
  bakery: 'Bäckerei',
  smithy: 'Schmiede',
  tailor: 'Schneiderei',
  herbalist: 'Kräuterladen',
  post: 'Poststation',
  woodshop: 'Schreinerei',
  fish: trades.fish[0],
  'harbour-office': trades.port[0],
  jewels: trades.jewels[0],
  ...Object.fromEntries(['house-small', 'house-tall'].flatMap((base, i) =>
    Array.from({length: 6}, (_, v) => [
      v ? base + '-' + (v + 1) : base,
      (i ? 'Großes Wohnhaus' : 'Kleines Wohnhaus') + ' · ' + (v + 1),
    ]))),
  ...Object.fromEntries(['cape','northern'].flatMap((key, i) =>
    Object.entries({ 'house-small': 'Kleines Wohnhaus', 'house-tall': 'Großes Wohnhaus',
      port: trades.port[0], fish: trades.fish[0] }).map(([type, name]) =>
      [key + '-' + type, ports[i+2].name + ' · ' + name]))),
  palace: 'Schloss Abendrot',
  watchtower: 'Wachturm',
  barn: 'Scheune',
  windmill: 'Windmühle',
  'oak-bridge': 'Eichenbrücke',
  well: 'Dorfbrunnen',
  stall: 'Marktstand',
  'orc-lodge': 'Orklager',
  'drow-house': 'Dunkelelfenhaus',
  'rune-ruin': 'Runenruine',
}
for (const [i, plan] of blueprints.entries()) {
  buildings['house' + i] = plan.name + ' · außen'
  buildings['room' + i] = plan.name + ' · innen'
}
for (const [i, plan] of boatPlans.entries()) buildings['boat' + i] = plan.name
buildings.port = 'Küstensegler'
buildings.coach = 'Postkutsche'
for (const [kind, [name]] of Object.entries(trades)) buildings['shop-' + kind] = name + ' · innen'
buildings.royal = 'Kronensaal'
Object.assign(buildings, { cache: 'Schatztruhe', loot: 'Beutetruhe', rock: 'Eisenerz' })
Object.assign(buildings, sites, { bivouac: 'Nachtlager' })
const get = (id) => document.getElementById(id)
const select = get('building'), stage = get('stage'), status = get('status'), slider = get('light')
// The craft and the building share a name in German.
const shops = { coach: 'Stagecoach', tailor: 'Tailor’s Shop', woodshop: 'Woodworker’s Shop', 'orc-lodge': 'Orc Camp' }
const plans = catalogue(galleryLanguage)
const featured = new Map()
const built = document.createElement('optgroup')
built.label = ({de:'Im Spiel',en:'In game',fr:'En jeu',es:'En el juego'})[galleryLanguage] || 'Im Spiel'
for (const plan of plans.values()) {
  const city = regions.findIndex(region => region.id === plan.id)
  const o = objects.find(o => o.parcel?.city === city && o.kind === regions[city].trade)
  if (!o) continue
  const key = 'ort-' + plan.id
  featured.set(key, o)
  built.append(new Option(plan.title.split(' · ').slice(1).join(' · '), key))
}
select.append(built)
const designs = document.createElement('optgroup')
designs.label = ({de:'Bauentwürfe',en:'Architectural studies',fr:'Études architecturales',es:'Estudios de arquitectura'})[galleryLanguage] || 'Bauentwürfe'
for (const [key, plan] of plans) designs.append(new Option(plan.title, key))
select.append(designs)
for (const [key, name] of Object.entries(buildings)) {
  const title = en && shops[key] || name.split(' · ').map(label).join(' · ')
  select.add(new Option(title, key))
}
const requested = location.hash.slice(1)
select.value = featured.has(requested) || plans.has(requested) || Object.hasOwn(buildings, requested) ? requested : 'town0'
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

const canvas = stage.querySelector('canvas')
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.09
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const scene = new T.Scene()
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
const inside = new T.PerspectiveCamera(51, 1, 0.012, 42)
const views = {
  lounge: [0, 1.76, 9.08, 0, 2.62, 0],
  bar: [-1.68, 1.76, 1.86, -4.33, 2.3, -2.61],
  band: [4.8, 1.76, 1.18, 5.22, 2.1, -3.48],
  guest: [-6.64, 1.76, 8.38, -8.75, 1.39, 7.36],
}
let focus,
  audio,
  playing = false
function viewpoint(id) {
  focus = views[id]
  for (const b of document.querySelectorAll('[data-seat]'))
    b.setAttribute('aria-pressed', String(b.dataset.seat === id))
  frame()
}
for (const b of document.querySelectorAll('[data-seat]')) b.onclick = () => viewpoint(b.dataset.seat)
function concert(on) {
  playing = on
  if (on && !audio) {
    audio = soundscape()
    audio.listen()
  }
  audio?.mute(!on)
  get('listen').textContent = label(on ? 'Musik aus' : 'Musik an')
  get('listen').setAttribute('aria-pressed', String(on))
}
get('listen').onclick = () => concert(!playing)
const sky = new T.HemisphereLight(0xfff6df, 0xac968b)
const sun = new T.DirectionalLight()
sun.position.set(-5, 9, 6)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 32 })
sun.shadow.normalBias = 0.015
const rim = new T.DirectionalLight(0xffc073, 1.3)
rim.position.set(1, 4, -6)
scene.add(sky, sun, rim)
const base = new T.Group()
scene.add(base)
for (const [radius, depth, y, color] of [
  [1, 0.089, -0.045, 0x746657],
  [0.998, 0.016, -0.095, 0xe6b566],
  [0.97, 0.079, -0.142, 0x373733],
]) {
  const edge = new T.Mesh(new T.CylinderGeometry(radius, radius, depth, 96), new T.MeshStandardMaterial({ color }))
  edge.receiveShadow = true
  edge.position.y = y
  base.add(edge)
}
let angle = 0.48, tilt = 0.26, aspect, height, radius
function frame() {
  if (!height || !aspect) return
  if (focus) {
    const [x,y,z,tx,ty,tz]=focus, scale=current.scale.x
    inside.position.set(x*scale,y*scale,z*scale)
    inside.lookAt(tx*scale,ty*scale,tz*scale)
    inside.aspect=aspect
    inside.fov=aspect<1?78:54
    inside.updateProjectionMatrix()
  }
  const size = 1.06 * Math.max(radius / aspect, (height + 0.18) * 0.5 * Math.cos(tilt) + radius * Math.sin(tilt))
  const center = height * 0.5 - 0.09
  camera.position.set(12 * Math.sin(angle) * Math.cos(tilt), center + 12 * Math.sin(tilt), 12 * Math.cos(angle) * Math.cos(tilt))
  camera.lookAt(0, center, 0)
  Object.assign(camera, { left: -size * aspect, right: size * aspect, top: size, bottom: -size })
  camera.updateProjectionMatrix()
}
new ResizeObserver(() => {
  const w = stage.clientWidth, h = stage.clientHeight
  aspect = w / h
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(w, h, false)
  frame()
}).observe(stage)

// The same parcels as in the live world, cut down to a rotating tabletop.
async function townView(key) {
  const centre = key === 'gardens' ? { x: park.x, z: park.z - 6, r: 23 } : centres[Number(key.slice(4))]
  const { x, z } = centre
  const r = key === 'gardens' ? centre.r + 1 : Math.max(27, Math.min(centre.r + 1, 32))
  const props = localObjects(centre, r).filter(
    (o) =>
      dist(o, centre) + (o.r || 1) < r && !['peak', 'rock', 'herb', 'fence', 'cache', 'piazza', 'abutment'].includes(o.type)
  )
  const keys = new Set(props.filter(o=>!isRegional(o)).map(buildingKeyFor).filter(Boolean))
  await Promise.all([...keys].map(preloadBuilding))
  const scene = new T.Group()
  scene.name = 'town'
  const grass = new T.Mesh(
    new T.CylinderGeometry(r, r, 0.26, 96),
    new T.MeshLambertMaterial({ color: z < -200 ? 0x96a6a0 : 0x85934b })
  )
  grass.receiveShadow = true
  grass.position.y = -0.13
  scene.add(grass)
  const tiles = []
  for (let u = Math.floor((x - r) / blockSize) * blockSize; u < x + r; u += blockSize)
    for (let v = Math.floor((z - r) / blockSize) * blockSize; v < z + r; v += blockSize) {
      const road = pavement(u, v, { x, z, r })
      if (!road) continue
      road.position.set(-x, 0, -z)
      scene.add(road)
      tiles.push(road)
    }
  const mill = key === 'town0' ? millRace() : null
  if (mill) {
    mill.position.set(-x, 0, -z)
    scene.add(mill)
  }
  scene.disposeTown = () => {
    mill?.disposeTown()
    grass.geometry.dispose()
    grass.material.dispose()
    for (const road of tiles) road.geometry.dispose()
  }
  const animated=[]
  scene.updateTown = t => {
    mill?.updateTown(t, night)
    for (const item of animated) item.updateTown(t)
  }
  for (const o of props) {
    const key = buildingKeyFor(o)
    const item = (key && realisticProp(key, o)) || model(o)
    if(item.updateTown)animated.push(item)
    if (item.updateWater) scene.updateWater = item.updateWater
    item.position.x -= x
    item.position.z -= z
    scene.add(item)
  }
  return scene
}

async function preview(key) {
  const site = featured.get(key)
  if (site) {
    const item = realisticProp(buildingKeyFor(site), { ...site, x:0, z:0, a:0 })
    if (key === 'ort-lichtfurt') {
      const section = millRace(null, true)
      section.position.set(-site.x, 0, -site.z)
      item.add(section)
      const wheel = item.updateTown
      item.updateTown = t => {
        wheel(t)
        section.updateTown(t, night)
      }
      item.disposeTown = section.disposeTown
    }
    return withVisitor(item, site, [-1.52, .015, site.parcel.depth * .42 + .65])
  }
  const plan = plans.get(key)
  if (plan) {
    const { architecture } = await import('./architectureStyles.js')
    return withVisitor(architecture(plan.id), {}, plan.visitor)
  }
  if (key.startsWith('town') || key==='gardens') return townView(key)
  const size = Number(key.at(-1)), kind = key.slice(5)
  if (key === 'port') return coastalShip()
  if (key === 'coach') {
    await preloadBeast('dun')
    const group = new T.Group()
    const draw = transport(group, 'post')
    const start = performance.now() / 1000
    group.updateCoach = t => {
      group.odometer = (t - start) * 3.4
      draw(t, 0, 1)
    }
    group.updateCoach(start)
    group.children[0].position.z = -1.65
    return group
  }
  if (/^boat[0-2]$/.test(key))
    return privateBoat({ size, sailPattern: [2, 5, 3][size], sailAccent: size + 1 })
  if (['cache', 'loot', 'rock'].includes(key)) return model({ type: key, x: 0, z: 0 })
  if (/^room[0-2]$/.test(key)) {
    const items = Object.fromEntries(Object.keys(furniture).map(k => [k, 1]))
    return houseInterior({ size, x: 0, items, stone: size === 2 ? { crest: 2, name: 'Eichenwacht' } : undefined })
  }
  if (key === 'shop-inn') {
    const { buildInn } = await import('./hirsch/room.js')
    return buildInn(0, key)
  }
  if (key === 'royal' || key.startsWith('shop-')) {
    const royal = key === 'royal'
    const staff = royal ? court : [{ id: 'shop.' + kind, x: 0, z: -2.81 }]
    await Promise.all(staff.map(({ id }) => {
      const { kit } = residents3D[id]
      return preloadAvatar('', kit, kit.weapon)
    }))
    const room = houseInterior(royal ? { ...palace, x: 0 } : { x: 0, kind, venue: key, ...venueInterior(kind) })
    room.people = []
    for (const { id, x, z } of staff) {
      const actor = residentModel(id)
      if (!actor) continue
      room.attendant?.removeFromParent()
      actor.position.set(x - (royal ? palace.x : 0), 0.04, z)
      actor.animate(0, 0, 0)
      room.people.push(actor)
      room.add(actor)
    }
    return room
  }
  const prop = /^house[0-2]$/.test(key)
    ? { type: 'house', x: 0, z: 0, size, style: size, decor: size }
    : { ...samples.get(key), x: 0, z: 0, a: 0 }
  const source = prop.type ? buildingKeyFor(prop) : key
  if (!isRegional(prop)) await preloadBuilding(source)
  if (key === 'bivouac') {
    const group = new T.Group()
    const camp = realisticProp(key, { x: 0, z: 1.04, preview: true, shelter: { x: 0, z: -0.75 } })
    group.add(camp)
    group.updateFire = camp.updateFire
    return group
  }
  const item = realisticProp(source, prop)
  if (item && (item.structureHeight || source === 'rune-ruin')) return withVisitor(item, prop)
  return item
}

async function withVisitor(item, prop, spot) {
  const { kit } = residents3D['shop.post']
  await preloadAvatar('', kit, kit.weapon)
  const actor = residentModel('shop.post')
  if (actor) {
    const box = new T.Box3().setFromObject(item, true)
    const gate = prop.type === 'arch'
    const side = item.region ? -1.56 : gate ? 0.9 : item.fittings ? -box.max.x * 0.92 : -Math.min(2.4, box.max.x * 0.64)
    const front = gate ? 0.8 : item.fittings ? box.max.z + 0.45 : (item.door?.position.z ?? box.max.z) + 0.83
    actor.position.set(...(spot ?? [side, box.min.y + 0.02, front]))
    if (item.region) actor.position.y = box.min.y + 0.02
    actor.rotation.y = 0.38
    actor.animate(0, 0, 0)
    item.add(actor)
    item.visitor = actor
    item.standRadius = Math.hypot(actor.position.x, actor.position.z) + 0.48
  }
  return item
}

function release(group) {
  if (!group) return
  group.disposeTown?.()
  group.removeFromParent()
  if (group.release) return group.release()
  group.traverse(part => { part.disposeAvatar?.(); part.skeleton?.dispose(); part.disposeTack?.() })
}
let current, revision = 0
const compare = get('compare')
compare.onclick = () => {
  if (!current?.visitor) return
  const visible = !current.visitor.visible
  current.visitor.visible = visible
  compare.setAttribute('aria-pressed', String(visible))
}
async function show() {
  const id = ++revision, key = select.value
  compare.hidden = true
  if (playing) concert(false)
  get('gaststube').hidden = key !== 'shop-inn'
  viewpoint('room')
  status.hidden = false
  status.textContent = 'Das Modell wird geladen …'
  const next = await preview(key)
  if (id !== revision) return release(next)
  if (!next) {
    status.textContent = 'Das Modell konnte nicht geladen werden.'
    return
  }
  if ((next.updateStyle || next.region) && !current?.updateStyle && !current?.region) { angle = 0.41; tilt = 0.23 }
  else if (next.name === 'town') tilt = 0.98
  else if (next.updateRoom) tilt = 0.66
  else if (current?.updateRoom || current?.name === 'town') tilt = 0.26
  release(current)
  current = next
  if (current.visitor) {
    compare.hidden = false
    current.visitor.visible = compare.getAttribute('aria-pressed') === 'true'
  }
  lighting()
  const box = new T.Box3().setFromObject(current, true)
  const span = box.getSize(new T.Vector3())
  const scale = 3.4 / Math.max(span.y, span.x, span.z)
  height = span.y * scale
  radius = current.name === 'town' ? 1.72 : Math.max(1.02, Math.hypot(span.x, span.z) * scale * 0.54, (current.standRadius || 0) * scale)
  base.scale.set(radius, 1, radius)
  current.scale.multiplyScalar(scale)
  current.lights = []
  current.position.y = key === 'rock' ? 0 : -box.min.y * scale
  current.traverse((part) => {
    if (!current.release && part.isMesh && part.name !== 'Kronenbrunnen/Wasser') part.castShadow = part.name !== 'roof'
    if (part.isPointLight) {
      part.distance *= scale
      current.lights.push(part)
    }
  })
  scene.add(current)
  viewpoint(key === 'shop-inn' ? 'lounge' : 'room')
  status.hidden = true
  history.replaceState(null, '', '#' + key)
}
select.onchange = show
function cycle(step) {
  select.selectedIndex = (select.selectedIndex + step + select.length) % select.length
  show()
}
get('back').onclick = () => cycle(-1)
get('next').onclick = () => cycle(1)
get('front').onclick = () => {
  viewpoint('room')
  angle = 0
  tilt = 0.07
  frame()
}
function rotate(a, t) {
  if (focus) viewpoint('room')
  angle = a
  tilt = Math.max(0.04, Math.min(1.23, t))
  frame()
}
let drag
canvas.onpointerdown = (e) => {
  if (!e.isPrimary) return
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, angle, tilt }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (drag?.id === e.pointerId) rotate(drag.angle - (e.clientX - drag.x) * 0.012, drag.tilt + (e.clientY - drag.y) * 0.008)
}
canvas.onlostpointercapture = () => (drag = undefined)
canvas.onkeydown = (e) => {
  const delta = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, 0.09], ArrowDown: [0, -0.09] }[e.key]
  if (!delta) return
  e.preventDefault()
  rotate(angle + delta[0], tilt + delta[1])
}

const periods = document.querySelectorAll('[data-time]')
let night = 0
function lighting() {
  const minute = Math.round(Number(slider.value) * 0.6)
  night = darkness(21 * 60000 + minute * 1000)
  current?.traverse(o=>{
    o.setHour?.(21+minute/60)
    if(o.lampBulb)o.lampBulb.visible=night>0.08
  })
  const clock = minute === 60 ? '22:00' : '21:' + String(minute).padStart(2, '0')
  const time = en ? clock : clock + ' Uhr'
  get('clock').textContent = time
  slider.setAttribute('aria-valuetext', time)
  stage.style.setProperty('--night', night)
  stage.style.setProperty('--sunset', Math.sin(night * Math.PI))
  sky.color.set(0xfff6df).lerp(new T.Color(0x97baff), night)
  sky.groundColor.set(0xc6ad96).lerp(new T.Color(0x7d859a), night)
  sky.intensity = 1.76 - 1.09 * night
  sun.color.set(0xffddaa).lerp(new T.Color(0x758ddd), night)
  sun.intensity = 3.24 * (1 - 0.89 * night)
  rim.color.set(0xffc073).lerp(new T.Color(0x849eee), night)
  rim.intensity = 1.6 - 0.6 * night
  if(current?.name==='inn') {
    sky.intensity=0.53-0.13*night
    sky.color.set(0xb6cdf9)
    sun.intensity=0.44-0.29*night
    sun.color.set(0xffcb97)
    rim.intensity=0.48
    rim.color.set(0xa6bbeb)
  }
  for (const button of periods) button.setAttribute('aria-pressed', button.dataset.time === slider.value)
}
slider.oninput = lighting
for (const button of periods) button.onclick = () => {
  slider.value = button.dataset.time
  lighting()
}
lighting()
show()
renderer.setAnimationLoop((now) => {
  if (!current) return
  if (current.visitor?.visible) current.visitor.animate(now / 1000, 0, 0)
  if (current.rotor) current.rotor.rotation.z = now * 0.00056
  current.updateTown?.(reducedMotion.matches ? 0 : now * 0.001)
  current.updateStyle?.(reducedMotion.matches ? 0 : now * 0.001, night)
  current.updateCoach?.(now * 0.001)
  current.updateFire?.(now * 0.001)
  current.updateWater?.(now * 0.001, false)
  if (current.updateRoom) {
    const scale = current.scale.x
    const eye = focus ? inside : camera
    if (playing) audio.follow({x:eye.position.x/scale,z:eye.position.z/scale,room:{kind:'inn',x:0}},'sun')
    current.updateRoom({ x: eye.position.x / scale, y:(eye.position.y-current.position.y) / scale, z: eye.position.z / scale }, now / 1000, false, playing ? audio.innBeat?.() : undefined, 1 - night)
    for (const light of current.lights) light.intensity *= scale ** light.decay
    for (const actor of current.people || []) actor.animate(now / 1000, 0, 0)
  }
  townWind(reducedMotion.matches ? 0 : now / 1000, 'wind')
  updateWindowLights(night, reducedMotion.matches ? 0 : now / 1000)
  renderer.render(scene, focus ? inside : camera)
})
