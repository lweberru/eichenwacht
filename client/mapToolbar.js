import { remember } from './mapCamera.js'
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
    [
      ['lines', '≋', 'Höhenlinien alle 5 m'],
      ['north', '↑', 'Nach Norden ausrichten'],
      ['pitch', '◩', 'Neigung ändern'],
      ['height', '↕', 'Höhen betonen'],
    ]
      .map(
        ([id, label, tip]) =>
          '<button type="button" data-chart="' +
          id +
          '" title="' +
          t(tip) +
          '" aria-label="' +
          t(tip) +
          '">' +
          label +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}

export function mapButtons(c, view, redraw) {
  const box = c.parentElement,
    angle = box.querySelector('.map-angle')
  if (!angle) return
  const layers = box.querySelectorAll('[data-layer]'),
    tools = angle.querySelectorAll('button')
  function sync() {
    for (const b of layers) b.setAttribute('aria-pressed', String(b.dataset.layer === view.mode))
    for (const b of tools) {
      const key = b.dataset.chart
      b.hidden = key === 'lines' ? view.mode === 'flat' : view.mode !== '3d'
      if (key === 'north') b.style.transform = 'rotate(' + view.yaw + 'rad)'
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
    if (chart === 'pitch') view.pitch = view.pitch < 29 ? 42 : view.pitch < 50 ? 58 : 20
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
  c.syncCompass = () => {
    tools[1].style.transform = 'rotate(' + view.yaw + 'rad)'
  }
  sync()
}
