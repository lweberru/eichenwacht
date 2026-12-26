const key = 'eichenwacht.quality'

// The settings panel and the WebGL renderer must agree on first paint.
// Keep the existing ?lite link as a temporary low-end fallback.
export function lowQuality(win = window) {
  try {
    const saved = win.localStorage.getItem(key)
    if (saved === 'high' || saved === 'low') return saved === 'low'
  } catch {
    /* Storage may be disabled in a private tab. */
  }
  return new URLSearchParams(win.location.search).has('lite')
}
export function rememberQuality(low, win = window) {
  try {
    win.localStorage.setItem(key, low ? 'low' : 'high')
    return true
  } catch {
    return false
  }
}

// A device preference for the game world. Explicit inventory previews are independent.
const runeKey = 'eichenwacht.runeQuality'
const levels = ['auto', 'low', 'off', 'high']
export let runeQuality = 'auto'
try {
  const saved = globalThis.localStorage?.getItem(runeKey)
  if (levels.includes(saved)) runeQuality = saved
} catch {
  /* private browsing */
}
export function cycleRunes() {
  runeQuality = levels[(levels.indexOf(runeQuality) + 1) % levels.length]
  try {
    globalThis.localStorage?.setItem(runeKey, runeQuality)
  } catch {
    /* session only */
  }
}
export function updateRunes(fx, t, distance, low) {
  fx?.update(t, runeQuality === 'off' ? 25 : distance, runeQuality === 'auto' ? low : runeQuality === 'low')
}
