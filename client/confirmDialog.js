// One game-owned modal, also usable inside the world administration dialog.
// Only explicit acceptance resolves true. Escape, navigation and disconnect cancel.
const labels = {
  de: ['Bestätigung', 'Abbrechen', 'Bestätigen'],
  en: ['Confirmation', 'Cancel', 'Confirm'],
  fr: ['Confirmation', 'Annuler', 'Confirmer'],
  es: ['Confirmación', 'Cancelar', 'Confirmar'],
}
let pending
export function cancelConfirmation() {
  pending?.(false)
}
export function gameConfirm(message, lang, { title, accept } = {}) {
  if (pending) return Promise.resolve(false)
  const words = labels[lang] || labels.de
  const box = document.createElement('dialog')
  box.className = 'game-confirm'
  box.translate = false
  box.setAttribute('aria-labelledby','confirm-heading')
  box.setAttribute('aria-describedby','confirm-message')
  box.innerHTML = '<h2 id="confirm-heading"></h2><p id="confirm-message"></p><div><button type="button" autofocus></button><button type="button"></button></div>'
  box.querySelector('h2').textContent = title || words[0]
  box.querySelector('p').textContent = message
  const [no,yes] = box.querySelectorAll('button')
  no.textContent = words[1]
  yes.textContent = accept || words[2]
  return new Promise(resolve => {
    const finish = ok => {
      if (pending !== finish) return
      pending = undefined
      window.removeEventListener('pagehide',cancelConfirmation)
      if (box.open) box.close()
      box.remove()
      resolve(ok)
    }
    pending = finish
    box.onclick = e => {
      e.stopPropagation()
      if (e.target === yes) finish(true)
      else if (e.target === no || e.target === box) finish(false)
    }
    box.onkeydown = e => {
      e.stopPropagation()
      if (e.key === 'Escape') { e.preventDefault(); finish(false) }
    }
    box.oncancel = e => { e.preventDefault(); finish(false) }
    box.onclose = () => finish(false)
    window.addEventListener('pagehide',cancelConfirmation)
    document.body.append(box)
    try { box.showModal() } catch { finish(false) }
  })
}
