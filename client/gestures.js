// Pointer events drive the game. Stop WebKit's parallel page gesture before
// it claims the pointers, including pinches which start over two HUD elements.
export function gameGestures(doc, viewport, release) {
  const root = doc.documentElement
  let playing = false,
    recover = false
  function sync() {
    const scaled = playing && (viewport?.scale || 1) > 1.015
    if (scaled !== recover) {
      recover = scaled
      release()
    }
    root.classList.toggle('game-input', playing && !scaled)
    root.classList.toggle('page-zoom', scaled)
  }
  function intercept(e) {
    if (!playing || recover || !e.cancelable) return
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
    doc.addEventListener(type, intercept, { capture: true, passive: false })
  viewport?.addEventListener('resize', sync)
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
