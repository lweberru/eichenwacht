import { t } from './i18n.js'

const hints = {
  flat: 'Flache Karte mit Wegen und Orten',
  relief: 'Schattierungen zeigen Hügel und Täler',
  '3d': 'Gelände in 3D drehen und neigen',
  lines: 'Höhenlinien alle 5 m',
  north: 'Nach Norden ausrichten',
  height: 'Berge höher darstellen. Der Blickwinkel bleibt gleich.',
  in: 'Hineinzoomen',
  out: 'Herauszoomen',
  me: 'Auf mich zentrieren',
  reset: 'Ganze Karte',
  pitch: 'Links schaust du von oben, rechts schräg über das Gelände.',
}

export function mapHints(box, createTip = () => document.createElement('div')) {
  const tip = createTip()
  tip.className = 'chart-tip'
  tip.id = 'chart-tip'
  tip.hidden = true
  tip.translate = false
  tip.setAttribute('role', 'tooltip')
  box.append(tip)
  let timer, held, active
  function hide() {
    clearTimeout(timer)
    tip.hidden = true
    active?.removeAttribute('aria-describedby')
    active = null
  }
  function show(button, text) {
    hide()
    if (!button.isConnected || button.hidden) return
    active = button
    tip.textContent = text
    button.setAttribute('aria-describedby', tip.id)
    tip.hidden = false
    const frame = box.getBoundingClientRect()
    const anchor = button.getBoundingClientRect()
    const left = (anchor.left + anchor.right) / 2 - frame.left - tip.offsetWidth / 2
    const above = anchor.top - frame.top - tip.offsetHeight - 8
    tip.style.left = Math.max(5, Math.min(frame.width - tip.offsetWidth - 7, left)) + 'px'
    tip.style.top = (above >= 5 ? above : anchor.bottom - frame.top + 7) + 'px'
  }

  // Catch the synthetic click before either the map button or the delegated
  // zoom handler runs. A new press always starts a fresh interaction.
  box.addEventListener(
    'pointerdown',
    () => {
      held = null
      hide()
    },
    true,
  )
  box.addEventListener(
    'click',
    (e) => {
      if (held && held.contains(e.target)) {
        e.stopImmediatePropagation()
        e.preventDefault()
        held = null
      }
    },
    true,
  )
  box.addEventListener('keydown', (e) => {
    held = null
    if (e.key === 'Escape' && active) {
      hide()
      e.preventDefault()
      e.stopPropagation()
    }
  })
  for (const b of box.querySelectorAll('[data-layer],[data-chart],[data-map-zoom],.chart-pitch input')) {
    const key = b.dataset.layer || b.dataset.chart || b.dataset.mapZoom || 'pitch'
    const text = t(hints[key])
    b.removeAttribute('title')
    if (!b.dataset.layer && key !== 'pitch') b.setAttribute('aria-label', text)
    b.onpointerenter = (e) => {
      if (e.pointerType === 'mouse' && !e.buttons) {
        hide()
        timer = setTimeout(() => show(b, text), 300)
      }
    }
    b.onpointerleave = (e) => {
      if (e.pointerType === 'mouse') hide()
    }
    b.onfocus = () => {
      if (b.matches(':focus-visible')) show(b, text)
    }
    b.onblur = () => {
      if (active === b) hide()
    }
    if (key === 'pitch') {
      // The label is a safe touch target for help. Keep native range dragging intact.
      const caption = b.parentElement.querySelector('span')
      caption.onclick = (e) => {
        e.preventDefault()
        show(b, text)
        timer = setTimeout(hide, 2600)
      }
      continue
    }
    b.oncontextmenu = (e) => e.preventDefault()
    b.onpointerdown = (e) => {
      if (e.pointerType === 'mouse') return
      timer = setTimeout(() => {
        held = b
        show(b, text)
      }, 450)
    }
    b.onpointercancel = hide
    b.onpointerup = (e) => {
      if (e.pointerType === 'mouse') return
      clearTimeout(timer)
      if (held === b) timer = setTimeout(hide, 2100)
    }
  }
}
