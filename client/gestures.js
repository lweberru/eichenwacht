// WebKit can cancel the pointer stream without delivering the last viewport
// resize. Recheck on the next press as well as after page/keyboard transitions.
export function gameGestures(doc, viewport, release, resetTouch) {
  const root = doc.documentElement
  const win = doc.defaultView
  const meta = doc.querySelector?.('meta[name=viewport]')
  const initial = meta?.content
  let playing = false,
    recover = false,
    timer,
    cleanup
  const options = { capture: true, passive: false }
  function sync() {
    const scale = viewport?.scale || 1
    // A settled PWA can report a stale scale even though the entire layout fits.
    const fits = viewport?.width > 0 && root.clientWidth > 0 && viewport.width >= root.clientWidth - 2
    const scaled = playing && scale > 1.015 && !fits
    if (scaled !== recover) {
      recover = scaled
      release()
    }
    root.classList.toggle('game-input', playing && !scaled)
    root.classList.toggle('page-zoom', scaled)
    if (initial && win?.navigator?.maxTouchPoints) {
      const value = playing && !scaled ? initial + ', maximum-scale=1, user-scalable=no' : initial
      if (meta.content !== value) meta.content = value
    }
    if (recover && win && !timer)
      timer = win.setTimeout(() => {
        timer = undefined
        sync()
      }, 180)
  }
  function intercept(e) {
    if (!playing) return
    if (e.type === 'touchstart') win?.clearTimeout(cleanup)
    if (recover || e.type === 'touchstart') sync()
    if (recover || !e.cancelable) return
    const surface = e.target.closest?.('#scene,#stick')
    if (
      surface ||
      e.touches?.length > 1 ||
      e.type.startsWith('gesture') ||
      (e.type === 'touchmove' &&
        e.target.closest?.('#hud') &&
        !e.target.closest?.('#chat,#panel,input,textarea,select,[data-scroll]'))
    )
      e.preventDefault()
  }
  for (const type of ['touchstart', 'touchmove', 'gesturestart', 'gesturechange', 'gestureend'])
    doc.addEventListener(type, intercept, options)
  doc.addEventListener('pointerdown', sync, options)
  for (const type of ['touchend', 'touchcancel'])
    doc.addEventListener(
      type,
      (e) => {
        if (!playing) return
        sync()
        // A missed pointerup must never leave the old finger owning the stick.
        if (!e.touches?.length && resetTouch) cleanup = win.setTimeout(resetTouch, 32)
      },
      options,
    )
  doc.addEventListener(
    'dblclick',
    (e) => {
      if (
        playing &&
        !recover &&
        e.target.closest?.('#hud,#scene') &&
        !e.target.closest?.('input,textarea,select')
      )
        e.preventDefault()
    },
    options,
  )
  for (const type of ['resize', 'scroll', 'scrollend']) viewport?.addEventListener(type, sync)
  for (const type of ['pageshow', 'orientationchange', 'focus'])
    win?.addEventListener(type, () => {
      if (playing) {
        release()
        sync()
      }
    })
  return {
    setPlaying(active) {
      playing = active
      sync()
    },
    get recovering() {
      return recover
    },
  }
}
