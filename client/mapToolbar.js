import { mapHints } from './mapHints.js'
import { remember, pitchMin, pitchMax, clampPitch } from './mapCamera.js'
import { t } from './i18n.js'

export function toolbar() {
  return (
    '<div class="map-modes" translate="no">' +
    [
      ['flat', t('Karte')],
      ['relief', t('Relief')],
      ['3d', '3D'],
    ]
      .map(([mode, label]) => '<button type="button" data-layer="' + mode + '">' + label + '</button>')
      .join('') +
    '</div><div class="map-angle" translate="no">' +
    '<button type="button" data-chart="lines">≋</button>' +
    '<button type="button" data-chart="north">↑</button>' +
    '<button type="button" data-chart="height"><svg width="24" height="22" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M1 18 10 3 19 18Z M6 10 10 12 13 9 M14 10 17 6 23 18H18"/></svg></button>' +
    '<label class="chart-pitch"><span>' +
    t('Neigung') +
    ' <b aria-hidden="true"></b></span>' +
    '<input aria-label="' +
    t('Neigung') +
    '" type="range" min="' +
    pitchMin +
    '" max="' +
    pitchMax +
    '" step="1"></label></div>'
  )
}

export function mapButtons(c, view, redraw) {
  const box = c.parentElement,
    angle = box.querySelector('.map-angle')
  mapHints(box)
  if (!angle) return
  const label = angle.querySelector('.chart-pitch'),
    slider = label.querySelector('input'),
    degrees = label.querySelector('b')
  const north = angle.querySelector('[data-chart=north]')
  function syncView() {
    north.style.transform = 'rotate(' + view.yaw + 'rad)'
    const value = Math.round(view.pitch)
    if (slider.valueAsNumber !== value) slider.value = String(value)
    const display = value + '°'
    if (degrees.textContent !== display) {
      degrees.textContent = display
      slider.setAttribute('aria-valuetext', display)
    }
  }
  const layers = box.querySelectorAll('[data-layer]'),
    tools = angle.querySelectorAll('button')
  function sync() {
    label.hidden = view.mode !== '3d'
    syncView()
    for (const b of layers) b.setAttribute('aria-pressed', String(b.dataset.layer === view.mode))
    for (const b of tools) {
      const key = b.dataset.chart
      b.hidden = key === 'lines' ? view.mode === 'flat' : view.mode !== '3d'
      if (key === 'height' || key === 'lines')
        b.setAttribute('aria-pressed', String(key === 'height' ? view.exaggerated !== false : view.lines))
    }
  }
  let frame
  c.finishTransition = () => {
    cancelAnimationFrame(frame)
    if (view.blend != null) {
      delete view.blend
      redraw()
    }
  }
  function select(e) {
    e.stopPropagation()
    const { layer, chart } = e.currentTarget.dataset
    const from = view.blend ?? (view.mode === '3d' ? 1 : 0)
    cancelAnimationFrame(frame)
    delete view.blend
    if (layer) view.mode = layer
    if (chart === 'lines') view.lines = !view.lines
    if (chart === 'north') view.yaw = 0
    if (chart === 'height') view.exaggerated = view.exaggerated === false
    remember(view)
    sync()
    const to = view.mode === '3d' ? 1 : 0
    if (!layer || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) return redraw()
    let begin
    function step(now) {
      if (!c.isConnected) {
        delete view.blend
        return
      }
      begin ??= now
      const t = Math.min(1, (now - begin) / 300)
      if (t < 1) {
        view.blend = from + (to - from) * t * t * (3 - 2 * t)
        redraw(true)
        frame = requestAnimationFrame(step)
      } else {
        delete view.blend
        sync()
        redraw()
      }
    }
    frame = requestAnimationFrame(step)
  }
  for (const b of [...layers, ...tools]) b.onclick = select
  c.syncMapControls = syncView
  let pending = 0
  slider.onpointerdown = (e) => {
    c.finishTransition()
    c.adjustingPitch = true
    slider.setPointerCapture?.(e.pointerId)
  }
  slider.oninput = () => {
    const value = slider.valueAsNumber
    c.finishTransition()
    view.pitch = clampPitch(value)
    syncView()
    if (!pending)
      pending = requestAnimationFrame(() => {
        pending = 0
        redraw(true)
      })
  }
  function finish() {
    cancelAnimationFrame(pending)
    pending = 0
    c.adjustingPitch = false
    remember(view)
    redraw()
  }
  slider.onchange = finish
  slider.onpointercancel =
    slider.onlostpointercapture =
    slider.onpointerup =
      () => {
        if (c.adjustingPitch) finish()
      }
  sync()
}
