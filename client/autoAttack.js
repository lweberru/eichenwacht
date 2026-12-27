const key = 'eichenwacht.autoAttack'
export let autoAttack = true
try { autoAttack = localStorage.getItem(key) !== 'off' } catch {}

export function setAutoAttack(enabled) {
  autoAttack = enabled
  try { localStorage.setItem(key, enabled ? 'on' : 'off') } catch {}
}
