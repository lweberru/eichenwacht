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
