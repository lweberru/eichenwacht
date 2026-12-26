import { inspectionEffect } from './runeMount.js'
import { runeDuration, weaponEffect, socketEffect } from './runeEffects.js'
import { preloadAvatar, realisticHero } from './realisticHero.js'
import { hero } from './models.js'
import * as T from './vendor/three.module.min.js'
import { gear, slots, qualities, equipmentView } from './gear.js'
import { runeItems, stoneId, gradeEN } from './runeLore.js'
import { catalog } from './martialEconomy.js'
import { language, t } from './i18n.js'
import { regaliaItem } from './regaliaItem.js'
import { runeStone } from './runeStone.js'
import { drawItemScene } from './wardrobe.js'

// A cosmetic override only. The actual loadout, learned ranks, bindings and
// possessions stay intact even when comparing a tier the player cannot wear.
export function fitting(p, v) {
  const kit = { ...equipmentView(p), look: p.look, outfit: p.outfit, weapon: p.weapon }
  if (v.damage) {
    kit.weapon = v.slot
    kit.weaponTier = v.tier
    kit.weaponRune = v.stone || p.enchants?.[v.id]
  } else if (v.place === 'armor' || v.place === 'shield') {
    kit[v.place + 'Tier'] = v.tier
    kit[v.place + 'Rune'] = v.stone || p.enchants?.[v.id]
    if (v.place === 'armor') kit.armor = true
  } else {
    if (['boots','bracers','amulet'].includes(v.place)) kit[v.place + 'Rune'] = v.stone
    const ids = kit.accessories?.split(',').filter((id) => gear[id]?.place !== v.place) || []
    kit.accessories = [...ids, v.plain || v.id].join(',')
  }
  return kit
}

// Fit the stone to the actual front surface, including asymmetric bows.
// Sample the visible contour once, then rotate the stone with its host.
function socketModel(model, v, stone) {
  const box = new T.Box3().setFromObject(model, true)
  const size = box.getSize(new T.Vector3())
  const y = box.min.y + size.y * (v.damage ? 0.7 : 0.57)
  const center = box.getCenter(new T.Vector3())
  let best,
    score = Infinity
  const p = new T.Vector3()
  model.traverse((o) => {
    if (!o.isMesh) return
    const a = o.geometry.attributes.position
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld)
      const cost = Math.abs(p.y - y) * 2 + Math.abs(p.x - center.x) * 0.22 - p.z
      if (cost < score) {
        score = cost
        best = p.clone()
      }
    }
  })
  const mark = runeStone(stone)
  mark.scale.setScalar(size.length() * (v.damage ? 0.033 : 0.052))
  mark.position.copy(best)
  const group = new T.Group()
  group.add(model, mark)
  group.userData.mark = mark
  return group
}

export function inspectItem(id, owner, previewStone) {
  if (document.getElementById('gear-viewer')) return
  const en = language() === 'en'
  const dialog = document.createElement('dialog')
  dialog.id = 'gear-viewer'
  dialog.setAttribute('aria-labelledby', 'view-title')
  dialog.innerHTML = `
 <button class="view-close" aria-label="${en ? 'Close' : 'Schließen'}">×</button>
 <small></small><h2 id="view-title"></h2>
 <canvas width="640" height="640" tabindex="0" aria-label="${en ? 'Drag to turn or use arrow keys' : 'Zum Drehen ziehen oder Pfeiltasten nutzen'}"></canvas>
 <div role="status"></div>
 <div class="view-tiers"></div>
 <div class="view-actions"><button aria-label="${en ? 'Zoom out' : 'Verkleinern'}">−</button><button>${en ? 'Reset view' : 'Ansicht zurücksetzen'}</button><button aria-label="${en ? 'Zoom in' : 'Vergrößern'}">+</button><button class="view-fit" aria-pressed="false" hidden></button></div>`
  const get = (s) => dialog.querySelector(s)
  const canvas = get('canvas'),
    status = get('[role=status]'),
    tiers = get('.view-tiers')
  document.body.append(dialog)
  dialog.showModal()
  canvas.width = canvas.height = Math.min(
    1024,
    Math.max(640, Math.ceil(canvas.clientWidth * devicePixelRatio)),
  )
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 20),
    pivot = new T.Group()
  camera.position.z = 5
  scene.add(pivot, new T.HemisphereLight(0xfff8ea, 0x7688ad, 1.48))
  function light(color, power, x, y, z) {
    const sun = new T.DirectionalLight(color, power)
    sun.position.set(x, y, z)
    scene.add(sun)
  }
  light(0xffe6c6, 2.4, -3, 4, 3)
  light(0xa6e6ff, 3.8, 2, 2, -3)
  light(0xffc686, 1.1, 3, -2, 2)
  let activeKey = id
  const toggle = get('.view-fit')
  const bound = gear[id]?.stone
  const stone = runeItems[bound || previewStone]
  const canTry = owner && gear[id] && (!stone || bound)
  let wearing = false
  if (canTry) {
    toggle.hidden = false
    toggle.textContent = en ? 'Try on' : 'Anprobieren'
    toggle.onclick = () => {
      wearing = !wearing
      toggle.setAttribute('aria-pressed', String(wearing))
      toggle.textContent = wearing ? (en ? 'Item only' : 'Einzelansicht') : en ? 'Try on' : 'Anprobieren'
      reset()
      show(activeKey)
    }
  }
  let sequence = 0,
    frame = 0,
    drag,
    zoom,
    object,
    unique
  function release(model) {
    if (model?.userData.mark) return release(model.userData.mark)
    if (model?.userData.fitting) {
      // The GLB and prop caches own the shared geometries and materials.
      model.disposeAvatar?.()
      const skeletons = new Set()
      model.traverse((o) => {
        if (o.isSkinnedMesh) {
          skeletons.add(o.skeleton)
          if (!model.disposeAvatar) o.material.dispose()
        }
      })
      for (const skeleton of skeletons) skeleton.dispose()
      return
    }
    const assets = new Set()
    model?.traverse((o) => {
      if (o.name === 'runeEffect') return
      if (o.geometry) assets.add(o.geometry)
      if (o.material) for (const m of [o.material].flat()) assets.add(m)
    })
    for (const a of assets) a.dispose()
  }
  function fail() {
    status.textContent = en ? '3D view unavailable' : '3D-Ansicht nicht verfügbar'
  }
  let preview, started, timer
  function redraw() {
    if (frame || !dialog.open || !object) return
    frame = requestAnimationFrame((now) => {
      frame = 0
      camera.zoom = zoom
      camera.updateProjectionMatrix()
      try {
        clearTimeout(timer)
        const elapsed = (now - started) / 1000
        if (preview) preview.show(Math.min(1, elapsed / runeDuration))
        drawItemScene(canvas, scene, camera)
        if (preview && elapsed < runeDuration) timer = setTimeout(redraw, 32)
      } catch {
        fail()
      }
    })
  }
  function reset() {
    zoom = 1
    pivot.rotation.set(
      !wearing && gear[id]?.slot === 'ring' ? 0.69 : 0.17,
      wearing && gear[id]?.slot === 'cloak' ? 2.8 : -0.38,
      0,
      'YXZ',
    )
    redraw()
  }
  const variants = stone
    ? []
    : gear[id] && !gear[id].boss
      ? slots[gear[id].slot]
      : runeItems[id]
        ? qualities.map((_, i) => stoneId(runeItems[id].kind, i)).filter(k=>runeItems[k])
        : []
  async function show(key) {
    activeKey = key
    const request = ++sequence
    const v = gear[key],
      r = runeItems[key],
      level = (v || r)?.tier
    const color = qualities[level]?.color || '#f9dda2'
    get('h2').textContent = t(v?.name || r?.name || catalog(true).names[key])
    get('small').textContent = [
      level != null ? (en ? gradeEN[level] : qualities[level].name) : '3D',
      stone && !bound
        ? en
          ? 'Preview · ' + stone.en
          : 'Vorschau · ' + stone.name
        : key === id && owner
          ? en
            ? 'Inventory'
            : 'Im Besitz'
          : en
            ? 'Comparison'
            : 'Vergleich',
    ].join(' · ')
    dialog.style.setProperty('--tone', color)
    for (const b of tiers.children) b.setAttribute('aria-pressed', String(b.value === key))
    status.textContent = '…'
    canvas.style.visibility = 'hidden'
    try {
      let next
      if (wearing) {
        const kit = fitting(owner, v)
        await preloadAvatar(owner.look?.gender === 1 ? 'female' : 'male', kit, kit.weapon)
        if (request !== sequence || !dialog.open) return
        const args = [kit.armor ? 'armor' : 'hero', owner.color, kit.weapon, '', kit]
        next = realisticHero(...args) || hero(...args)
        next.userData.fitting = true
        next.animate(0, 0, 0)
      } else
        next = v
          ? await regaliaItem(v)
          : r
            ? runeStone(r)
            : (await import('./inventoryProps.js')).treasure(key)
      if (request !== sequence || !dialog.open) {
        if (!v) release(next)
        return
      }
      if (stone && v?.damage && !wearing) next = socketModel(next, v, stone)
      if (unique) release(object)
      pivot.clear()
      object = next
      unique = !v || wearing || !!(stone && v.damage)
      const box = new T.Box3().setFromObject(next, true)
      const size = box.getSize(new T.Vector3()).length()
      if (!size || !Number.isFinite(size)) throw Error('bounds')
      next.position.sub(box.getCenter(new T.Vector3()))
      pivot.scale.setScalar(
        wearing ? 1.86 / Math.max(...box.getSize(new T.Vector3()).toArray()) : 1.97 / size,
      )
      // Measure the solid model first. Only the short demonstration needs
      // continuous frames. Reset replays it without rebuilding the model.
      let effect
      if (wearing) effect = next.runeEffect
      else if (r) effect = socketEffect(next, r.id, r.slot, 2.45, [0,0,.25])
      else if (stone && v) effect = v.damage
        ? weaponEffect(next.children[0], v.slot, stone.id)
        : inspectionEffect(next, stone.id)
      preview = effect?.tier >= 2 ? effect : undefined
      started = matchMedia('(prefers-reduced-motion: reduce)').matches ? -Infinity : performance.now()
      pivot.add(next)
      canvas.style.visibility = ''
      status.textContent = preview
        ? en ? 'Drag to rotate · Reset to replay' : 'Ziehen zum Drehen · Zurücksetzen für erneuten Effekt'
        : en ? 'Drag to rotate' : 'Zum Drehen ziehen'
      redraw()
    } catch {
      if (request === sequence) fail()
    }
  }
  for (const [i, key] of variants.entries()) {
    const b = document.createElement('button')
    b.value = key
    b.textContent = ['I', 'II', 'III', 'IV', 'V', 'VI'][i]
    b.style.color = qualities[i].color
    b.title = en ? gradeEN[i] : qualities[i].name
    b.onclick = () => show(key)
    tiers.append(b)
  }
  const [minus, home, plus] = dialog.querySelectorAll('.view-actions button')
  function magnify(step) {
    zoom = T.MathUtils.clamp(zoom + step, 0.6, 3)
    redraw()
  }
  minus.onclick = () => magnify(-0.25)
  plus.onclick = () => magnify(0.25)
  home.onclick = () => {
    started = performance.now()
    reset()
  }
  function turn(dx, dy) {
    pivot.rotation.y += dx
    pivot.rotation.x = T.MathUtils.clamp(pivot.rotation.x + dy, -1.55, 1.55)
    redraw()
  }
  canvas.onpointerdown = (e) => {
    if (drag) return
    drag = e
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onlostpointercapture = () => {
    drag = null
  }
  canvas.onpointermove = (e) => {
    if (e.pointerId !== drag?.pointerId) return
    turn((e.clientX - drag.clientX) * 0.013, (e.clientY - drag.clientY) * 0.013)
    drag = e
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    magnify(-Math.sign(e.deltaY) * 0.15)
  }
  dialog.onkeydown = (e) => {
    const delta = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[
      e.key
    ]
    if (delta) {
      e.preventDefault()
      turn(...delta)
    }
    e.stopPropagation()
  }
  get('.view-close').onclick = () => dialog.close()
  dialog.onclose = () => {
    sequence++
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    if (unique) release(object)
    pivot.clear()
    dialog.remove()
  }
  reset()
  show(id)
}
