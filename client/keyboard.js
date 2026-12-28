import { keys } from './combat.js'
// Keep the character's eight saved bindings independent of the local PC layout.
const storageKey = 'eichenwacht.keyboard'
export let classic = false
try {
  classic = localStorage.getItem(storageKey) === 'classic'
} catch {}
export function useClassic(value) {
  classic = value
  try {
    localStorage.setItem(storageKey, value ? 'classic' : 'combat')
  } catch {}
}
export const slotKey = (i) => (!classic && i <= 3 ? 'Alt+' + i : String(i))
const classicKeys = [',', '.', '-']
export const specialKey = (i) => (classic ? classicKeys[i] : keys[i])
export function classicAttack(e) {
  // Match the printed key. On QWERTZ the physical Minus key produces ß.
  if (!classic || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
  const i = classicKeys.indexOf(e.key)
  if (i >= 0) return i
}
export function numberKey(e, editing = false) {
  if (e.ctrlKey || e.metaKey) return
  const n = /^(Digit|Numpad)[1-8]$/.test(e.code)
    ? Number(e.code.slice(-1))
    : /^[1-8]$/.test(e.key)
      ? Number(e.key)
      : 0
  if (!n || (e.altKey && n > 3)) return
  if (n <= 3 && !classic && !e.altKey && !editing) return { special: n - 1 }
  return { slot: n }
}
// A Shift chord (target selection, spell or other command) never jumps on release.
export function shiftControl() {
  const held = new Set()
  let start = null,
    tap = false
  const threshold = 240
  return {
    down(key, now) {
      if (!held.size) {
        start = now
        tap = !classic
      }
      held.add(key)
    },
    chord() {
      tap = false
    },
    sprint(now) {
      return held.size > 0 && (classic || now - start >= threshold)
    },
    up(key, now) {
      if (!held.delete(key) || held.size) return false
      return tap && now - start <= threshold
    },
    clear() {
      held.clear()
      tap = false
    },
  }
}
