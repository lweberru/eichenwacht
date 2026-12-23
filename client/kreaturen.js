import { galleryLanguage, label } from './galleryLanguage.js'
import * as T from './vendor/three.module.min.js'
import { species as wild } from './depths.js'
import { farmAnimals, habitat } from './fieldguide.js'
import { bosses } from './finds.js'
import { affinitySummary } from './affinity.js'
import { animal, classicAnimal } from './models.js'
import { preloadBeast } from './beasts.js'
import { foeTypes, preloadFoe } from './foes.js'
import { byId, facts, galleryViewport, release } from './galleryViewport.js'
import { dressElite, releaseElite } from './eliteModels.js'

const species = { ...wild, ...farmAnimals }
const ids = Object.keys(species).sort((a, b) => label(species[a].name).localeCompare(label(species[b].name), galleryLanguage))
const preload = (id) => (foeTypes.includes(id) ? preloadFoe(id) : preloadBeast(id))
const kind = byId('kind'),
  rank = byId('rank'),
  notice = byId('notice'),
  compare = byId('compare')
const view = galleryViewport({
  ids: ['manticore', ...ids.filter((id) => id !== 'manticore')],
  query: 'art',
  name: (id) => species[id].name,
  preload,
  modelForIcon: animal,
  angle: -0.62,
  lazy: true,
  portraitPose: (_, center, size) => Math.max(size.y / 1.55, size.x / 2.67),
})
for (const id of ids) kind.add(new Option(label(species[id].name), id))
kind.onchange = () => view.choose(kind.value)
const sun = new T.DirectionalLight(0xffe6c6, 2.39),
  rim = new T.DirectionalLight(0xc9e7ff, 2.45)
sun.position.set(-5, 7, 5)
rim.position.set(1, 3, -5)
view.scene.add(new T.HemisphereLight(0xfffaf2, 0xbcc4d3, 1.75), sun, rim)
view.renderer.toneMapping = T.ACESFilmicToneMapping
view.renderer.toneMappingExposure = 1.2

// A soft contact shadow, shared across species. No separate renderer per panel.
const disk = document.createElement('canvas')
disk.width = disk.height = 128
const ctx = disk.getContext('2d')
const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
fade.addColorStop(0, '#030f14c4')
fade.addColorStop(1, '#030f1400')
ctx.fillStyle = fade
ctx.fillRect(0, 0, 128, 128)
const plane = new T.PlaneGeometry(1, 1)
const shade = new T.MeshBasicMaterial({ map: new T.CanvasTexture(disk), transparent: true, depthWrite: false })
let revision = 0,
  panels = [],
  height,
  radius,
  size,
  state = 'idle',
  clock = 0,
  action = -1
const posed = new T.Box3()
function panel(actor) {
  const group = new T.Group()
  group.actor = actor
  group.headTarget = actor.getObjectByName('head')
  group.add(actor)
  actor.animate(0, 0, 0)
  actor.updateMatrixWorld(true)
  posed.setFromObject(actor, true)
  const span = posed.getSize(new T.Vector3())
  height = Math.max(height, posed.max.y)
  radius = Math.max(radius, span.x * 0.53, span.z * 0.53)
  const shadow = new T.Mesh(plane, shade)
  shadow.rotation.x = -Math.PI / 2
  shadow.scale.set(Math.min(span.x, span.y * 1.4) * 1.35, span.z * 1.2, 1)
  group.add(shadow)
  view.scene.add(group)
  panels.push(group)
}

async function select(id, keep = false) {
  const n = ++revision,
    s = species[id]
  const url = new URL(location.href)
  if (!keep) {
    kind.value = id
    rank.replaceChildren(new Option(label('Normal'), ''))
    if (s.dmg && !s.dungeonBoss) rank.add(new Option(label('Champion'), 'champion'))
    if (bosses[id]) rank.add(new Option(label(bosses[id]), 'boss'))
    byId('loadout').hidden = rank.length === 1
    const requested = url.searchParams.get('rang')
    if (n === 1 && Array.from(rank.options).some((option) => option.value === requested)) rank.value = requested
  }
  if (rank.value) url.searchParams.set('rang', rank.value)
  else url.searchParams.delete('rang')
  history.replaceState(null, '', url)
  byId('name').textContent = label(rank.value === 'boss' ? bosses[id] : s.name)
  byId('category').textContent = label(
    rank.value === 'boss'
      ? 'Weltboss'
      : rank.value
        ? 'Champion'
        : s.dungeonBoss
          ? 'Dungeonboss'
          : s.tame
            ? 'Zähmbar'
            : 'Bestiarium',
  )
  byId('description').textContent = (rank.value === 'boss' ? label(s.name) + ' · ' : '') + label(habitat(id))
  facts([
    ['Leben der Grundart', s.hp],
    ['Angriff', s.magic ? 'Magie' : s.range > 3 ? 'Fernkampf' : s.dmg ? 'Nahkampf' : 'Friedlich'],
    ['Elemente', affinitySummary(id)],
  ])
  notice.hidden = false
  notice.textContent = label('Die Kreatur wird geladen …')
  const ready = await preload(id)
  if (revision !== n) return
  const comparing = compare.getAttribute('aria-pressed') === 'true'
  for (const old of panels) {
    releaseElite(old.actor)
    release(old)
  }
  panels = []
  height = radius = 0
  byId('captions').hidden = !comparing || !ready
  byId('captions').firstElementChild.textContent = label(rank.value ? 'Grundart' : 'Klassisch')
  byId('captions').lastElementChild.textContent = rank.value ? rank.selectedOptions[0].textContent : label('Realistisch')
  if (comparing && ready) panel(rank.value ? animal(id) : classicAnimal(id))
  const actor = animal(id)
  if (rank.value) dressElite(actor, rank.value, id)
  panel(actor)
  size = Math.max(height * 0.78, radius * 0.65)
  notice.hidden = ready
  if (!ready) notice.textContent = label('3D-Modell nicht erreichbar. Die Ersatzansicht ist aktiv.')
  byId('action').disabled = !s.dmg && !s.companion
  clock = 0
  action = -1
}

rank.onchange = () => select(kind.value, true)
compare.onclick = () => {
  compare.setAttribute('aria-pressed', String(compare.getAttribute('aria-pressed') !== 'true'))
  select(kind.value, true)
}
const modes = byId('gaits').querySelectorAll('button')
for (const b of modes)
  b.onclick = () => {
    state = b.dataset.gait
    for (const other of modes) other.setAttribute('aria-pressed', String(other === b))
    view.run(true)
    clock = 0
    action = -1
  }
byId('action').onclick = () => {
  view.run(true)
  action = 0
}
view.start(select, (dt, t) => {
  if (!panels.length) return
  clock += dt
  if (action >= 0) action = action < 1.46 ? action + dt : -1
  const beat = action >= 0 ? action : state === 'fight' ? clock % 2.8 : -1
  const wind = beat >= 0 && beat < 0.93 ? Math.min(1, beat / 0.78) : 0
  const hit = state === 'hit' ? Math.max(0, 1 - (clock % 1.7) / 0.33) : 0
  const swing = beat >= 0.93 ? Math.max(0, 1 - (beat - 0.93) * 2.14) : 0
  const walk = state === 'move' ? 0.86 : 0
  const phase = clock * 6.7
  for (const p of panels) {
    const m = p.actor
    p.rotation.y = view.angle
    Object.assign(m, { windup: wind, swing, hurt: hit, inBattle: beat >= 0, exposed: false })
    m.animate(t, Math.sin(phase) * walk, Math.sin(Math.PI * swing), 0, 0, walk, phase, 0, 0, 0, 0, 0)
    m.updateBoss?.(t)
  }
  view.render(panels, {
    y: height * 0.5,
    halfHeight: size + radius * Math.sin(view.tilt) * 0.54,
    halfWidth: radius * 1.17,
    detailHeight: size * 0.5,
    detailWidth: size * 0.48,
  })
})
