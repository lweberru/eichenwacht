// These axes serve rendering, occlusion, click picking, and movement.
export function orientation(angle = 0, tilt = 45) {
  const r = (angle * Math.PI) / 180,
    c = Math.cos(r),
    s = Math.sin(r)
  const a = (tilt * Math.PI) / 180
  return {
    s,
    c,
    sin: Math.sin(a),
    cos: Math.cos(a),
    horizontal: (x, z) => c * x - s * z,
    depth: (x, z) => s * x + c * z,
    ground: (x, z) => ({ dx: x * c + z * s, dz: z * c - x * s }),
  }
}

export function cameraControls(apply, notice) {
  let angle = 0,
    tilt = 45
  const key = 'eichenwacht.camera'
  try {
    const v = JSON.parse(localStorage.getItem(key))
    if (Number.isFinite(v?.angle) && v.tilt >= 30 && v.tilt <= 80) {
      angle = v.angle
      tilt = v.tilt
    }
  } catch {}
  const $ = (s) => document.querySelector(s)
  let save
  function set(yaw, pitch) {
    angle = ((((yaw + 180) % 360) + 360) % 360) - 180
    tilt = Math.min(80, Math.max(30, pitch))
    apply(orientation(angle, tilt))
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
    clearTimeout(save)
    save = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify({ angle, tilt }))
      } catch {}
    }, 250)
  }
  function reset() {
    set(0, 45)
  }
  function rotate(x, y) {
    set(angle + x, tilt + y)
  }
  $('#compass').onclick = reset
  const full = $('#fullscreen')
  const active = () => document.fullscreenElement || document.webkitFullscreenElement
  function update() {
    full.setAttribute('aria-pressed', String(!!active()))
    full.title = active() ? 'Vollbild verlassen' : 'Vollbild'
    full.setAttribute('aria-label', full.title)
    window.dispatchEvent(new Event('resize'))
  }
  async function toggle() {
    const root = document.documentElement
    const enter = root.requestFullscreen || root.webkitRequestFullscreen
    if (!enter) return notice('Vollbild ist hier nur über das Browsermenü oder als Web-App verfügbar.')
    try {
      if (active()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
      else await enter.call(root)
      update()
    } catch {
      notice('Der Browser hat Vollbild abgelehnt. Nutze das Browsermenü.', 'bad')
    }
  }
  full.onclick = toggle
  for (const name of ['fullscreenchange', 'webkitfullscreenchange'])
    document.addEventListener(name, update)
  set(angle, tilt)
  function controls(root) {
    root.innerHTML =
      '<label class="row">Drehung<input type="range" min="-180" max="180" id="angle"><output></output></label><label class="row">Neigung<input type="range" min="30" max="80" id="tilt"><output></output></label><div class="options"><button id="north">Zurücksetzen</button><button id="wide">Vollbild wechseln</button></div><p>Rechte Maustaste halten und ziehen. Auf dem Touchscreen mit zwei Fingern drehen, verschieben oder zoomen. Der Kompass stellt die Ansicht zurück.</p>'
    $('#angle').oninput = (e) => set(+e.target.value, tilt)
    $('#tilt').oninput = (e) => set(angle, +e.target.value)
    $('#north').onclick = reset
    $('#wide').onclick = toggle
    set(angle, tilt)
  }
  return { rotate, reset, controls }
}
