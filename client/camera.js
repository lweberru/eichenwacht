// These axes serve rendering, occlusion, click picking, and movement.
export function orientation(angle = 0, tilt = 45, eyes = false) {
  const r = (angle * Math.PI) / 180,
    c = Math.cos(r),
    s = Math.sin(r)
  const a = (tilt * Math.PI) / 180
  return {
    s,
    c,
    tilt,
    eyes,
    sin: Math.sin(a),
    cos: Math.cos(a),
    horizontal: (x, z) => c * x - s * z,
    depth: (x, z) => s * x + c * z,
    ground: (x, z) => ({ dx: x * c + z * s, dz: z * c - x * s }),
  }
}

// The same optical model drives the GPU, nameplates and ground picking. Below 30°
// the lens moves in from infinity while preserving the apparent scale at the target.
export function framing(axes, p, width, height, zoom, eyeHeight, range, terrain, lift = 0) {
  const { s, c, sin, cos, eyes, tilt } = axes
  const k = eyes ? 1 : Math.max(0, Math.min(1, (30 - tilt) / 20))
  const blend = k * k * (3 - 2 * k)
  const perspective = blend > 0
  const scale = zoom * Math.min(width / 24, height / 16.8)
  const radius = Math.max(eyeHeight > 2.65 ? 6.4 : 5.2, 8 / zoom)
  const distance = eyes ? 0 : perspective ? radius / blend : 70
  let focus =
    lift +
    (terrain ? terrain(p.x, p.z) : 0) +
    (eyes ? eyeHeight : blend * Math.max(1.05, eyeHeight * 0.76))
  const offset = (1 - blend) * 1.08
  const x = p.x - offset * s,
    z = p.z - offset * c
  // A low third-person camera may look up without placing the lens
  // underground. Apply the same offset to rendering, labels and picking.
  if (!eyes && tilt < 10) {
    const floor = terrain ? terrain(x + distance*cos*s, z + distance*cos*c) : 0
    focus = Math.max(focus, floor + .35 - distance*sin)
  }
  const focal = eyes
    ? height * 0.83 * Math.min(1.8, Math.max(0.83, zoom))
    : distance * (scale * (1 - blend) + (height * blend) / (1.04 * radius))
  const near = perspective ? Math.max(0.07, distance - 64) : 0.1
  const far = perspective ? distance + range + 12 : 180
  function project(wx, wz, h = 0) {
    const depth = axes.depth(wx - x, wz - z)
    const forward = distance - depth * cos - (h - focus) * sin
    if (forward < near || forward > far || (perspective && Math.hypot(wx - p.x, wz - p.z) > range))
      return { x: -Infinity, y: -Infinity, scale: 0 }
    const size = perspective ? focal / forward : scale
    return {
      x: width / 2 + axes.horizontal(wx - x, wz - z) * size,
      y: height / 2 + (depth * sin - (h - focus) * cos) * size,
      scale: size,
    }
  }
  function world(px, py) {
    let right = (px - width / 2) / scale,
      depth = 0
    if (terrain) {
      // Intersect the actual slope, including terrain above the horizon in first person.
      const row = (py - height / 2) / (perspective ? focal : scale)
      const col = (px - width / 2) / (perspective ? focal : scale)
      const at = (d) => {
        const k = perspective ? d : 1
        const local = axes.ground(col * k, (distance - d) * cos + row * k * sin)
        const wx = x + local.dx,
          wz = z + local.dz
        return { x: wx, z: wz, y: focus + (distance - d) * sin - row * k * cos - terrain(wx, wz) }
      }
      let last = near
      for (let d = near; d <= far; d += 0.22) {
        const q = at(d)
        if (q.y <= 0) {
          let hi = d
          for (let n = 0; n < 11; n++) {
            const mid = (last + hi) / 2
            if (at(mid).y <= 0) hi = mid
            else last = mid
          }
          const point = at(hi)
          if (perspective && Math.hypot(point.x - p.x, point.z - p.z) > range) return null
          return { x: point.x, z: point.z }
        }
        last = d
      }
      return null
    }
    if (perspective) {
      const row = (py - height / 2) / focal
      const down = sin + row * cos
      if (down <= 0) return null
      const t = (focus + distance * sin) / down
      if (t < near || t > far) return null
      right = (t * (px - width / 2)) / focal
      depth = distance * cos + t * (row * sin - cos)
      if (Math.hypot(right, depth - offset) > range) return null
    }
    if (!perspective) depth = (py - height / 2) / scale / sin
    const { dx, dz } = axes.ground(right, depth)
    return { x: x + dx, z: z + dz }
  }
  return {
    x: x + distance * cos * s,
    y: focus + distance * sin,
    z: z + distance * cos * c,
    near,
    far,
    perspective,
    blend,
    range,
    distance,
    scale,
    focal,
    project,
    world,
  }
}

export function course(yaw, dx, dz) {
  return Math.hypot(dx, dz) > 0.001 ? yaw + (Math.atan2(dx, -dz) * 180) / Math.PI : 0
}
// Match a free swipe: right looks east from north, up looks towards the horizon.
// Integrate on key transitions too, so a short tap between frames is not lost.
export function keyboardLook(rotate) {
  const held = new Set()
  let last = 0
  function update(now) {
    if (!held.size || now <= last) return
    const dt = Math.min(0.085, (now - last) / 1000)
    last = now
    const yaw = Number(held.has('ArrowLeft')) - Number(held.has('ArrowRight'))
    const pitch = Number(held.has('ArrowDown')) - Number(held.has('ArrowUp'))
    if (yaw || pitch) rotate(yaw * 120 * dt, pitch * 60 * dt)
  }
  return {
    key(name, down, now) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(name)) return false
      if (held.has(name) !== down) {
        if (!held.size) last = now
        update(now)
        if (down) held.add(name)
        else held.delete(name)
      }
      return true
    },
    update,
    clear: () => held.clear(),
  }
}
const minTilt = -22, levelTilt = 6
export function cameraControls(apply, notice, facing, resetZoom = () => {}) {
  let angle = 0,
    tilt = 45,
    previous
  const key = 'eichenwacht.camera'
  try {
    const v = JSON.parse(localStorage.getItem(key))
    if (Number.isFinite(v?.angle) && Number.isFinite(v.tilt) && v.tilt >= minTilt && v.tilt <= 80) {
      angle = v.angle
      tilt = v.tilt
    }
  } catch {}
  const $ = (s) => document.querySelector(s)
  let save, lastCourse, outsideCourt, groundPitch, eyePitch
  const radar = $('#radar')
  function set(yaw, pitch) {
    angle = ((((yaw + 180) % 360) + 360) % 360) - 180
    const eyes = !!previous
    tilt = Math.min(80, Math.max(eyes ? -45 : minTilt, pitch))
    apply(orientation(angle, tilt, eyes))
    radar.style.setProperty('--yaw', angle + 'deg')
    const button = $('#eyes')
    button.setAttribute('aria-pressed', String(eyes))
    button.title = eyes ? 'Zurück zur Außenansicht' : 'Durch die Augen der Figur'
    button.setAttribute('aria-label', button.title)
    if ($('#lens')) $('#lens').textContent = eyes ? 'Außenansicht' : 'Augenhöhe'
    if ($('#tilt')) $('#tilt').min = eyes ? -45 : minTilt

    for (const [id, n] of [
      ['angle', angle],
      ['tilt', tilt],
    ]) {
      const slider = $('#' + id)
      if (slider) {
        slider.value = Math.round(n)
        slider.nextElementSibling.textContent = Math.round(n) + '°'
      }
    }
    $('#compass svg').style.transform = 'rotate(' + angle + 'deg)'
    if (eyes || outsideCourt || groundPitch !== undefined) return
    clearTimeout(save)
    const saved = JSON.stringify({ angle, tilt })
    save = setTimeout(() => {
      try {
        localStorage.setItem(key, saved)
      } catch {}
    }, 250)
  }
  function reset() {
    resetZoom()
    previous = null
    set(0, groundPitch === undefined ? 45 : levelTilt)
  }
  function toggleEyes() {
    if (previous) {
      const { yaw, pitch } = previous
      previous = null
      set(yaw, pitch)
    } else {
      previous = { yaw: angle, pitch: tilt }
      const a = facing()
      set(Number.isFinite(a) ? 180 + (a * 180) / Math.PI : angle, 5)
    }
  }
  $('#eyes').onclick = toggleEyes
  function rotate(x, y) {
    set(angle + x, tilt + y)
  }
  $('#compass').onclick = reset
  const full = $('#fullscreen')
  const restore = $('#return-full')
  // A desktop PWA can be a narrow, resizable window even in standalone mode.
  const standalone =
    navigator.standalone ||
    (matchMedia('(display-mode: standalone)').matches && !matchMedia('(any-pointer: fine)').matches)
  const lobby = $('#gate-full')
  const remember = $('#start-full')
  const preference = 'eichenwacht.startFull'
  try {
    remember.checked = localStorage.getItem(preference) === 'yes'
  } catch {}
  remember.onchange = () => {
    try {
      localStorage.setItem(preference, remember.checked ? 'yes' : 'no')
    } catch {}
  }
  $('#display-mode').hidden = !!standalone || !matchMedia('(any-pointer: fine)').matches
  let wasFull = false,
    leaving = false
  const active = () => document.fullscreenElement || document.webkitFullscreenElement
  function update() {
    const now = !!active()
    if (now) restore.hidden = true
    if (
      wasFull &&
      !now &&
      !leaving &&
      (navigator.maxTouchPoints > 0 || document.body.classList.contains('touch'))
    ) {
      // System gestures can exit native fullscreen. Re-entry requires the player's tap.
      restore.hidden = false
    }
    if (!now) leaving = false
    wasFull = now
    full.setAttribute('aria-pressed', String(now))
    full.title = active() ? 'Vollbild verlassen' : 'Vollbild'
    full.setAttribute('aria-label', full.title)
    lobby.textContent = full.title
    lobby.setAttribute('aria-pressed', String(now))
    if ($('#wide')) $('#wide').textContent = full.title
    window.dispatchEvent(new Event('resize'))
  }
  function explain(text) {
    const output = $('#account-error')
    if (output && !document.documentElement.classList.contains('game-input')) output.textContent = text
    else notice(text, 'bad')
  }
  async function toggle() {
    if (standalone && !active())
      return notice('App-Ansicht aktiv · Du spielst bereits ohne Browserleiste.')
    const root = document.documentElement
    const enter = root.requestFullscreen || root.webkitRequestFullscreen
    if (!enter)
      return explain('Vollbild über den grünen Fensterknopf am Mac oder das Browsermenü einschalten.')
    try {
      leaving = !!active()
      if (leaving) await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
      else await enter.call(root)
      update()
    } catch {
      leaving = false
      explain('Vollbild über den grünen Fensterknopf am Mac oder das Browsermenü einschalten.')
    }
  }
  restore.onclick = () => {
    if (!active()) toggle()
  }
  $('#dismiss-full').onclick = () => {
    restore.hidden = true
  }
  full.onclick = lobby.onclick = toggle
  window.addEventListener('keydown', (e) => {
    if (e.altKey && e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.repeat && !standalone) {
      e.preventDefault()
      toggle()
    }
  })
  // Enter during the user's click, before the server replies and activation expires.
  $('#load').addEventListener(
    'click',
    (e) => {
      if (
        !$('#display-mode').hidden &&
        remember.checked &&
        !active() &&
        e.target.closest('button[data-do="select"]:enabled')
      )
        toggle()
    },
    true,
  )
  for (const name of ['fullscreenchange', 'webkitfullscreenchange'])
    document.addEventListener(name, update)
  if (standalone) {
    full.hidden = true
  }
  set(angle, tilt)
  function controls(root) {
    root.innerHTML =
      '<label class="row">Drehung<input type="range" min="-180" max="180" id="angle"><output></output></label><label class="row">Neigung<input type="range" min="-22" max="80" id="tilt"><output></output></label><div class="options"><button id="lens">Augenhöhe</button><button id="north">Zurücksetzen</button><button id="wide">Vollbild wechseln</button></div><p>Mit ← und → drehst du die Kamera. ↑ hebt den Blick, ↓ senkt ihn. Du kannst dabei mit WASD laufen. Mit der Maus die rechte Taste halten und ziehen. Wische mit einem Finger auf freier Fläche. Hoch und runter neigt die Kamera, links und rechts dreht sie. Wechsle die Richtung ohne Absetzen oder wische diagonal für beides zugleich. Spreize zwei Finger zum Zoomen. Die Minikarte dreht mit, die Weltkarte zeigt Norden oben. Der Kompass stellt Richtung, Neigung und Spielzoom zurück.</p>'
    if (navigator.maxTouchPoints && !standalone) {
      root.insertAdjacentHTML(
        'beforeend',
        '<p>Am iPad ohne Browserleiste spielen? Öffne Eichenwacht in Safari und wähle „Teilen“ → „Zum Home-Bildschirm“. Aktiviere „Als Web-App öffnen“. Starte dann über das Symbol. So spielst du ohne abwischbares Browser-Vollbild.</p>',
      )
    }
    $('#angle').oninput = (e) => set(+e.target.value, tilt)
    $('#tilt').oninput = (e) => set(angle, +e.target.value)
    $('#lens').onclick = toggleEyes
    $('#north').onclick = reset
    $('#wide').textContent = full.title
    $('#wide').hidden = !!standalone
    $('#wide').onclick = toggle
    set(angle, tilt)
  }
  return {
    get pitch() { return tilt },
    flight(active) {
      if (active && groundPitch === undefined) {
        eyePitch = previous ? tilt : undefined
        groundPitch = previous?.pitch ?? tilt
        if (previous) previous.pitch = levelTilt
        set(angle, levelTilt)
      } else if (!active && groundPitch !== undefined) {
        const saved = groundPitch
        groundPitch = undefined
        if (previous) {
          previous.pitch = saved
          set(angle, eyePitch ?? 5)
        } else set(angle, saved)
      }
    },
    court(facing) {
      if(Number.isFinite(facing)){
        outsideCourt??={angle,tilt,previous}
        set(180+facing*180/Math.PI,previous?5:Math.max(20,tilt))
      }else if(outsideCourt){
        const saved=outsideCourt
        outsideCourt=null
        previous=saved.previous
        set(saved.angle,saved.tilt)
      }
    },
    rotate,
    reset,
    controls,
    toggleEyes,
    get eyes() {
      return !!previous
    },
    track(dx, dz) {
      const next = course(angle, dx, dz)
      if (lastCourse === next) return
      lastCourse = next
      radar.style.setProperty('--course', next + 'deg')
    },
    get forward() {
      return (angle * Math.PI) / 180 + Math.PI
    },
    get heading() {
      return previous ? (angle * Math.PI) / 180 + Math.PI : undefined
    },
  }
}
