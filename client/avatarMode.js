// Shared by the avatar and animal factories. Either may be loaded first.
const storageKey = 'eichenwacht.avatars.2'
const listeners = new Set()
let mode = 'classic'
try {
  if (globalThis.localStorage?.getItem(storageKey) === 'realistic') mode = 'realistic'
} catch {}

export const getAvatarMode = () => mode
export function setAvatarMode(value) {
  mode = value === 'classic' ? 'classic' : 'realistic'
  try {
    globalThis.localStorage?.setItem(storageKey, mode)
  } catch {}
  notifyAvatarReady()
}
export function onAvatarReady(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export function notifyAvatarReady() {
  for (const fn of listeners) fn()
}
