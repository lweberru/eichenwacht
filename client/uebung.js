import { acoustics } from './acoustics.js'
import { cues } from './foley.js'
import { en, label } from './galleryLanguage.js'
import * as T from './vendor/three.module.min.js'
import { firstPerson } from './firstPerson.js'
import { preloadAvatar, realisticHero } from './realisticHero.js'
import { zonesOfMagic } from './elements.js'
import { hero, animal } from './models.js'
import { preloadFoe, realisticFoe } from './foes.js'
import { preloadBeast, realisticBeast } from './beasts.js'
import { arts, martialItems } from './martial.js'
import { schools, schoolIds } from './martialRack.js'
import { martialFX } from './martialFX.js'
import { practiceModel } from './martialGrounds3d.js'
import { practiceTargets } from './martialGrounds.js'
import { cadence } from './locomotion.js'
import { species } from './depths.js'
import { costText, timing, techniques, techniqueInfo } from './combat.js'
import { weapons } from './progression.js'
import { spells, SPEED, names } from './world.js'
import { auraTexture, sorcery } from './sorcery.js'

const $ = (s) => document.querySelector(s)
const listen = $('#listen')
let soundContext,
  mixer,
  request = 0,
  sample = null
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
const stage = new T.Mesh(new T.CylinderGeometry(2.6, 2.65, 0.14, 96), new T.MeshStandardMaterial({ color: 0x344446 }))
stage.position.y = -0.09
const platform = new T.Group()
scene.add(platform)
platform.add(stage)
for (const radius of [1.32, 2.42, 2.49]) {
  const band = new T.Mesh(
    new T.RingGeometry(radius - 0.014, radius, 96),
    new T.MeshBasicMaterial({ color: 0xc9a366, side: T.DoubleSide })
  )
  band.rotation.x = -Math.PI * 0.5
  band.position.y = -0.014
  platform.add(band)
}
const glowTex = auraTexture()
const magic = sorcery(scene, glowTex)
let eyes = false,
  hands,
  kit
const actors = new Map()
const effects = martialFX(scene, actors, glowTex, camera)
const targets = practiceTargets.map((o) => practiceModel({ ...o, a: Math.PI }))
const artChoice = $('#art')
artChoice.onchange = () => choose(schoolIds[weapon].indexOf(artChoice.value) - 1)
let art, target, distance, sequence
const demos = schoolIds.magic
const spellChoice = $('#spell')
for (const id of demos) spellChoice.add(new Option(label(spells[id].name), id))
spellChoice.onchange = () => choose(spellChoice.selectedIndex - 1)
const pov = $('#pov')
pov.onclick = () => {
  eyes = !eyes
  updateLink()
  canvas.style.cursor = eyes ? 'default' : 'grab'
  pov.textContent = label(eyes ? 'Außenansicht' : 'Ich-Perspektive')
  pov.setAttribute('aria-pressed', String(eyes))
  $('figcaption').textContent = label(eyes ? 'Ich-Perspektive' : 'Seitlich ziehen zum Drehen')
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
for (const [id, w] of Object.entries(weapons)) select.add(new Option(label(w.name), id))
select.add(new Option(label(schools.magic), 'spell'))
for (const group of ['melee', 'ranged']) select.add(new Option(label(schools[group]), group))
select.add(new Option(label('Bewegung'), 'gang'))
const walks = [
  { title: 'Gehen', speed: SPEED },
  { title: 'Sprinten', speed: SPEED * 1.56 },
  { title: 'Ork', speed: species.orc.speed, type: 'orc' },
  { title: 'Wolf', speed: 4, type: 'wolf' },
]
function choose(index) {
  stopSample()
  slot = index
  listen.hidden = slot < 0 || !Object.hasOwn(weapons, weapon)
  time = 0
  gait = weapon === 'gang' ? walks[index + 1] : null
  magic.clear()
  effects([], 0)
  actors.clear()
  if (target) scene.remove(target)
  art = artChoice.hidden ? null : schoolIds[weapon][index + 1]
  artChoice.value = art || ''
  const action = arts[art]
  target = action && ['enemy', 'ally'].includes(action.target) ? targets[+(weapon === 'ranged')] : null
  distance =
    action?.target === 'ground' || (target && (weapon === 'ranged' || ['N03', 'N15'].includes(art)))
      ? 4.2
      : target
        ? 1.8
        : 0
  platform.scale.z = 1 + distance / 5
  platform.position.z = distance / 2
  if (target) {
    target.position.z = distance
    actors.set('training', target)
    scene.add(target)
  }
  const outfit = kit
  const show = (next) => {
    if (figure !== next) {
      figure?.disposeFoe?.()
      if (figure?.disposeAvatar) {
        figure.disposeAvatar()
        figure.traverse(part => part.skeleton?.dispose())
      }
      if (figure) scene.remove(figure)
      figure = next
      scene.add(figure)
    }
    actors.set('player', figure)
    figure.position.z = 0
    figure.motion = null
    if (gait) {
      const rate = cadence(gait.speed, figure.scale.y)
      ms = (2000 * Math.PI) / rate
      figure.travel = gait.speed / rate
    }
  }
  if (gait?.type) {
    const type = gait.type
    show(animal(type))
    const wolf = type === 'wolf'
    ;(wolf ? preloadBeast(type) : preloadFoe(type)).then((ready) => {
      if (!ready || gait?.type !== type || kit !== outfit) return
      const model = wolf ? realisticBeast(type) : realisticFoe(type)
      if (model) show(model)
    })
  } else if (figure?.userData.demoKit === kit) show(figure)
  else {
    show(hero('armor', 2, kit.weapon, '', kit))
    preloadAvatar('hero', kit, kit.weapon)?.then(() => {
      if (kit !== outfit || gait?.type || figure?.userData.demoKit === kit) return
      const model = realisticHero('hero', 2, kit.weapon, '', kit)
      if (model) {
        model.userData.demoKit = kit
        show(model)
      }
    })
  }
  spellChoice.hidden = weapon !== 'spell'
  if (!spellChoice.hidden) spellChoice.selectedIndex = index + 1
  pov.disabled = !!(gait?.type || art)
  if (pov.disabled && eyes) pov.onclick()
  pov.hidden = pov.disabled
  if (action) {
    const first = Math.max(action.windup, 360)
    const interval = action.interval || 0
    const end = first + interval * ((action.hits || 1) - 1)
    sequence = { first, interval, end }
    ms = end + Math.max(action.recovery, action.duration || action.target === 'ground' ? 1700 : 850)
  } else if (!gait) ms = weapon === 'spell' ? (zonesOfMagic[demos[index + 1]] ? 3600 : 1460) : timing(weapon, index)
  updateLink()
  resize()
  $('nav')
    .querySelectorAll('button')
    .forEach((el, i) => el.setAttribute('aria-pressed', String(i === index + 1)))
  const spell = weapon === 'spell' && spells[demos[index + 1]]
  const info = $('#info')
  if (action || spell) {
    const move = action || spell
    const cost = Object.entries(move.cost || {}).map(([key, n]) => n + ' × ' + label(martialItems[key] || names[key]))
    info.textContent = [
      label(move.name),
      (en ? 'Rank ' : 'Rang ') + (action ? action.rank : spell.level),
      action ? action.sp + (en ? ' stamina' : ' Ausdauer') : spell.mana + ' Mana',
      ...cost,
      action && (en ? 'Cooldown ' : 'Pause ') + action.cooldown + ' s',
      label(move.description || move.desc || ''),
      action && (en ? 'Demonstration with adjusted timing' : 'Beispiel mit angepassten Wirkzeiten'),
      action?.target === 'ally' && (en ? 'Dummy stands in for an ally' : 'Puppe als Teammitglied'),
    ]
      .filter(Boolean)
      .join(' · ')
  } else if (gait)
    info.textContent =
      label(gait.title) +
      ' · ' +
      (en ? 'Use the slider to inspect each step.' : 'Mit dem Schieberegler kannst du jeden Schritt einzeln ansehen.')
  else
    info.textContent =
      index < 0
        ? [label(weapons[weapon].name), en ? 'Basic attack' : 'Standardangriff', label(costText(weapon))].join(' · ')
        : label(techniqueInfo(weapon, index))
}
function updateLink() {
  const url = new URL(location.href)
  const p = url.searchParams
  for (const key of ['kunst', 'zauber', 'bewegung', 'waffe', 'angriff', 'blick']) p.delete(key)
  if (art) p.set('kunst', art)
  else if (gait) p.set('bewegung', slot + 1)
  else if (weapon === 'spell') p.set('zauber', demos[slot + 1])
  else {
    p.set('waffe', weapon)
    p.set('angriff', slot + 1)
  }
  if (eyes) p.set('blick', 'ich')
  history.replaceState(null, '', url)
}
function change(initial) {
  weapon = select.value
  artChoice.hidden = !['melee', 'ranged'].includes(weapon)
  if (!artChoice.hidden) {
    artChoice.replaceChildren()
    const sections = new Map()
    for (const id of schoolIds[weapon]) {
      const a = arts[id]
      if (!sections.has(a.section)) {
        const group = document.createElement('optgroup')
        group.label = label(a.section)
        sections.set(a.section, group)
        artChoice.append(group)
      }
      sections.get(a.section).append(new Option(label(a.name), id))
    }
  }
  $('h1').textContent = label(
    weapon === 'gang'
      ? 'Bewegung'
      : !artChoice.hidden
        ? schools[weapon]
        : weapon === 'spell'
          ? schools.magic
          : 'Waffenübungen'
  )
  kit = {
    weapon:
      weapon === 'ranged'
        ? 'archery'
        : weapon === 'gang' || weapon === 'melee'
          ? 'blade'
          : weapon === 'spell'
            ? 'magic'
            : weapon,
    outfit: 2,
    armorTier: ['spell', 'magic'].includes(weapon) ? undefined : 2,
    weaponTier: 2,
    look: { race: 0, gender: 0, cut: 3, hair: 0, skin: 1 },
  }
  for (const el of $('nav').querySelectorAll('button')) el.remove()
  const names =
    weapon === 'gang'
      ? walks.map((w) => w.title)
      : weapon === 'spell' || !artChoice.hidden
        ? []
        : ['Standard', ...techniques[weapon].map((v) => v.name)]
  for (const [i, name] of names.entries()) {
    const b = document.createElement('button')
    b.textContent = label(name)
    b.onclick = () => choose(i - 1)
    $('nav').append(b)
  }
  choose(initial ?? (weapon === 'blade' ? 2 : -1))
}
select.onchange = () => change()
const params = new URLSearchParams(location.search)
let initial
if (Object.hasOwn(arts, params.get('kunst'))) {
  select.value = arts[params.get('kunst')].group
  initial = schoolIds[select.value].indexOf(params.get('kunst')) - 1
} else if (demos.includes(params.get('zauber'))) {
  select.value = 'spell'
  initial = demos.indexOf(params.get('zauber')) - 1
} else if (params.has('bewegung')) {
  select.value = 'gang'
  yaw = -1.24
  speed.value = '1'
  if (/^[0-3]$/.test(params.get('bewegung'))) initial = Number(params.get('bewegung')) - 1
} else {
  select.value = Object.hasOwn(weapons, params.get('waffe')) ? params.get('waffe') : 'blade'
  if (/^[0-3]$/.test(params.get('angriff'))) initial = Number(params.get('angriff')) - 1
}
change(initial)
if (params.get('blick') === 'ich' && !pov.disabled) pov.click()
function run(value) {
  playing = value
  play.textContent = label(value ? 'Pause' : 'Abspielen')
}
run(playing)
// Use the game's spatial mixer on demand. A tap plays one gesture at
// real speed, never an unsolicited loop or a replay after changing weapons.
function stopSample() {
  ++request
  mixer?.clear()
  sample = null
  listen.disabled = false
  listen.textContent = en ? 'Play with sound · 1×' : 'Mit Ton · 1×'
}
listen.onclick = async () => {
  stopSample()
  const token = request
  run(false)
  listen.disabled = true
  listen.textContent = en ? 'Loading…' : 'Lädt …'
  try {
    soundContext ??= new (window.AudioContext || window.webkitAudioContext)()
    await soundContext.resume()
    if (token !== request) return
    function gain(out, volume) {
      const g = soundContext.createGain()
      g.gain.value = volume
      g.connect(out)
      return g
    }
    mixer ??= acoustics(soundContext, window, gain(soundContext.destination, 0.58), gain)
    if (!(await mixer.prepareWeapons())) throw Error('audio')
    if (token !== request) return
    const actor = { id: 'preview', x: 0, z: 0 }
    mixer.follow(actor, null, null, false)
    const fx = weapons[weapon].group === 'ranged' ? 'arrow' : weapon === 'magic' ? 'spark' : 'swing'
    mixer.emit(actor, actor, ({ play }) => cues(fx, { weapon, slot, ms }, { value: fx === 'swing' ? 1 : 0 }, play))
    sample = soundContext.currentTime
    time = 0
    last = performance.now()
    speed.value = '1'
    run(true)
    listen.disabled = false
    listen.textContent = en ? 'Replay · 1×' : 'Erneut · 1×'
  } catch {
    if (token === request) {
      listen.disabled = false
      listen.textContent = en ? 'Sound unavailable · Retry' : 'Ton fehlt · Neu laden'
    }
  }
}
play.onclick = () => {
  stopSample()
  run(!playing)
}
speed.onchange = stopSample
seek.oninput = () => {
  stopSample()
  run(false)
  time = (ms * seek.value) / 1000
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (sample !== null) run(false)
    stopSample()
  }
})
window.addEventListener('pagehide', () => {
  stopSample()
  mixer?.dispose()
  mixer = undefined
  soundContext?.close()
  soundContext = undefined
})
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
    spell = weapon === 'spell' && demos[slot + 1],
    area = zonesOfMagic[spell],
    radius = area?.r || spells[spell]?.radius || 0,
    span = art
      ? Math.max(distance ? 2.45 : 2.15, ((distance / 2 + 2.25) * h) / w, (arts[art].radius || 0) * 0.7)
      : area || radius > 2
        ? Math.max(3.72, radius * 0.7 + 1, ((radius + 1.23) * h) / w)
        : Math.max(2.05, (3.16 * h) / w)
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
    if (sample !== null) {
      time = Math.min(ms, (soundContext.currentTime - sample) * 1000)
      if (time >= ms) run(false)
    } else time = (time + dt) % (ms + (gait ? 0 : 340))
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
  } else if (art) martialAttack()
  else attack()
  figure.visible = !eyes
  const spell = weapon === 'spell' && demos[slot + 1]
  const wide = zonesOfMagic[spell] || spells[spell]?.radius > 2
  const focus = art ? distance / 2 : wide ? 2.8 : spells[spell]?.power ? 1.67 : 0
  camera.position.set(7 * Math.sin(yaw), gait ? 2.36 : wide ? 5.4 : 3.7, focus + 7 * Math.cos(yaw))
  camera.lookAt(0, gait ? 1.18 : 1.46, focus)
  renderer.render(scene, eyes ? perspective : camera)
  if (eyes) hands.render(renderer)
  requestAnimationFrame(frame)
}
// Rebuild the current hit from the slider time so a seek cannot accumulate projectiles.
function martialAttack() {
  const a = arts[art]
  const { first, interval, end } = sequence
  const hit = interval ? Math.max(0, Math.ceil((Math.min(time, end) - first) / interval)) : 0
  const impact = first + hit * interval
  const start = hit ? impact - interval : 0
  const motion = {
    weapon: kit.weapon,
    art,
    slot: -1,
    step: hit + 1,
    ms: impact - start + Math.min(a.recovery, 320),
    began: start / 1000,
  }
  const travel = Math.min(1, time / first)
  if (art === 'N03' || art === 'N15') figure.position.z = travel * (distance - 1.45)
  if (art === 'F09') figure.position.z = -travel * 1.5
  figure.motion = motion
  figure.animate(time / 1000, 0, 0)
  const active = time >= impact
  const event = {
    id: art,
    from: 'player',
    to: target ? 'training' : a.target === 'self' ? 'player' : undefined,
    x: 0,
    z: distance,
    step: hit + 1,
    active,
    at: active ? impact : start,
    until: active ? ms : impact,
  }
  effects([event], time)
  const lastHit =
    time < first
      ? -Infinity
      : interval
        ? Math.min(end, first + Math.floor((time - first) / interval) * interval)
        : first
  target?.kick(a.target === 'enemy' ? (time - lastHit) / 1000 : 0)
  magic.clear()
  if (target && weapon === 'ranged') {
    magic.cast({ fx: 'arrow', x: 0, z: distance, to: 'training', value: 1, motion }, figure, start / 1000)
    magic.paint(time / 1000, false, [], time, figure.position)
  }
}
function attack() {
  magic.clear()
  const spell = weapon === 'spell' ? demos[slot + 1] : undefined
  const area = zonesOfMagic[spell]
  const motion = {
    weapon: kit.weapon,
    slot: spell ? (spells[spell].power || area ? 0 : 1) : slot,
    spell,
    ms: spell ? 690 : ms,
    began: 0,
  }
  const fields = area
    ? [
        {
          key: spell,
          x: 0,
          z: 3,
          a: 0,
          start: 0,
          until: 3600,
          blast: spell === 'trap' && time >= 2910 ? 2910 : undefined,
        },
      ]
    : []
  if (eyes) hands ??= firstPerson(glowTex)
  const arrows = weapons[weapon]?.group === 'ranged'
  if (spell) magic.cast({ fx: spell, x: 0, z: area || spells[spell].power ? 3 : 0 }, figure, 0)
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
      0
    )
  // Scrubbing can jump backwards. Resample the short tip trail before the requested pose.
  for (let i = spell ? 0 : 8; i >= 0; i--) {
    const t = (time - i * 12) / 1000
    if (t < 0) continue
    if (eyes) hands.pose(kit, t, canvas.clientWidth / canvas.clientHeight, motion)
    figure.motion = motion
    figure.animate(t, 0, 0)
    magic.paint(t, false, fields, time, figure.position)
  }
}
requestAnimationFrame(frame)
