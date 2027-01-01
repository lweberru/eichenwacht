import { t } from './i18n.js'
import { launchMs } from './flight.js'

const obstacles = {
  roof:'Dach', tree:'Baum', rock:'Fels', wall:'Mauer oder Zaun', water:'Wasser', object:'Bodenhindernis',
}
export function flightStatus(f) {
  const height = Math.round(f.height)+' m'
  if (f.blocked === 'edge') return height+' · '+t('Kartenrand')
  if (!f.obstacle) return height + (f.vertical > 0 ? ' ↗' : f.vertical < 0 ? ' ↘' : '')
  const reason = t(obstacles[f.obstacle])
  return height+' · '+(f.blocked === 'land' ? t('Landung gesperrt')+' · ' : '↑ ')+reason
}

export function flightControls(send) {
  const hud = document.getElementById('hud')
  const launch = document.getElementById('takeoff')
  const pad = document.getElementById('flightpad')
  const status = pad.querySelector('output')
  const [up,down] = pad.querySelectorAll('button')
  let timer, held, active, available, charging, last
  function stop(id) {
    if (held == null || (id != null && id !== held)) return
    clearInterval(timer)
    held = null
    send({op:'flight',direction:0})
  }
  function press(id,direction) {
    if (held != null || !available) return
    if (!active && direction < 0) return
    send({op:'flight',direction})
    if (!active || charging) return
    held = id
    timer = setInterval(()=>send({op:'flight',direction}),200)
  }
  for (const [button,sign] of [[up,1],[down,-1]]) {
    button.onpointerdown = e => {
      if (e.button !== 0) return
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      press(e.pointerId,sign)
    }
    button.onlostpointercapture = button.onpointercancel = button.onpointerup = e => stop(e.pointerId)
    button.onclick = e => { if (!e.detail) { press('click',sign); stop('click') } }
    button.oncontextmenu = e => e.preventDefault()
  }
  launch.onclick = () => press('start',1)
  window.addEventListener('keydown',e=>{
    if (!available || !['PageUp','PageDown'].includes(e.code) || e.altKey || e.ctrlKey || e.metaKey ||
        e.target.closest?.('input,textarea,select,dialog,[contenteditable]') || document.querySelector('dialog[open]')) return
    e.preventDefault()
    e.stopImmediatePropagation()
    if (!e.repeat) press(e.code,e.code === 'PageUp' ? 1 : -1)
  },true)
  window.addEventListener('keyup',e=>stop(e.code))
  window.addEventListener('blur',()=>stop())
  document.addEventListener('visibilitychange',()=>stop())
  return state => {
    const p = state?.me, f = p?.flight
    available = p?.mount === 'skywing' && !state.saddle && !p.death && !p.jail && !p.trip && !p.room
    active = !!(available && f)
    charging = active && !f.height
    if (!active) stop()
    hud.classList.toggle('in-flight',active)
    pad.hidden = !active
    launch.hidden = !available || active
    if (!available) { last = undefined; return }
    const label = charging ? t('Start')+' · '+Math.ceil(Math.min(launchMs,f.ready-state.now)/1000)+' s'
      : active ? flightStatus(f)
      : t('Abheben')
    if (label === last) return
    last = label
    if (!active) {
      launch.querySelector('span').textContent = label
      launch.title = label+' · '+t('Bild auf')
      return
    }
    up.disabled = charging
    up.querySelector('span').textContent = t('Hoch')
    down.querySelector('span').textContent = t(charging?'Abbrechen':'Runter')
    up.title = t('Bild auf')
    down.title = t('Bild ab')
    status.textContent = label
  }
}
