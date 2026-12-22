const listeners = new Set()
export function onAvatarReady(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export function notifyAvatarReady() {
  for (const fn of listeners) fn()
}
