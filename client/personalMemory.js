import { t } from './i18n.js'

export function memoryBook(send, log) {
  const button = document.getElementById('memory-book')
  const box = document.createElement('dialog')
  box.id = 'personal-notes'
  box.setAttribute('aria-labelledby', 'memory-heading')
  box.setAttribute('data-scroll', '')
  document.body.append(box)
  let timer
  function request(action, token) {
    send({ op: 'personalNotes', action, token })
  }
  function open() {
    document.getElementById('fold').click()
    box.replaceChildren()
    const close = document.createElement('button')
    close.textContent = t('Schließen')
    close.onclick = () => box.close()
    box.append(close)
    box.showModal()
    request('list')
  }
  button.onclick = open
  function clear() {
    clearTimeout(timer)
    box.replaceChildren()
    button.classList.remove('waiting')
  }
  box.onclose = clear
  box.onkeydown = (e) => e.stopPropagation()
  function show(items) {
    if (!box.open) return
    clearTimeout(timer)
    box.replaceChildren()
    function add(parent, tag, text, click) {
      const el = document.createElement(tag)
      el.textContent = text
      if (click) el.onclick = click
      parent.append(el)
      return el
    }
    const header = add(box, 'header', '')
    add(header, 'h2', t('Erinnerungen')).id = 'memory-heading'
    add(header, 'button', '×', () => box.close()).setAttribute('aria-label', t('Schließen'))
    add(
      box,
      'p',
      t(
        'Sprich eine KI-Figur direkt an. Nur bestätigte Notizen bleiben 30 Tage für eure persönlichen Gespräche erhalten.',
      ),
    )
    if (!items.length) add(box, 'small', t('Noch keine Erinnerungen.'))
    for (const n of items) {
      const row = add(box, 'article', '')
      row.translate = false
      const title = add(row, 'strong', n.name)
      const countdown = add(title, 'small', '')
      if (n.previous) add(row, 'del', n.previous)
      add(row, 'p', n.text)
      const action = (label, key) => add(row, 'button', t(label), () => request(key, n.token))
      if (n.seconds) {
        action(n.previous ? 'Ersetzen' : 'Merken', 'save').className = 'accept'
        action('Verwerfen', 'dismiss')
      } else {
        action('Vergessen', 'forget')
        countdown.textContent = n.days + ' ' + t('Tage')
      }
    }
    const start = performance.now()
    const rows = [...box.querySelectorAll('article')]
    function tick() {
      let active = false
      for (const [i, n] of items.entries())
        if (n.seconds) {
          const left = n.seconds - Math.floor((performance.now() - start) / 1000)
          if (left <= 0) return request('list')
          rows[i].querySelector('small').textContent = left + ' s'
          active = true
        }
      if (active) timer = setTimeout(tick, 1000)
    }
    tick()
    button.classList.toggle(
      'waiting',
      items.some((n) => n.seconds),
    )
  }
  return {
    open,
    show,
    reset() {
      box.close()
      clear()
    },
    offer() {
      if (box.open) return request('list')
      if (!button.classList.contains('waiting'))
        log(t('Neue Erinnerung prüfen · Chat → Erinnerungen (90 s)'), 'gold')
      button.classList.add('waiting')
      clearTimeout(timer)
      timer = setTimeout(() => button.classList.remove('waiting'), 90000)
    },
  }
}
