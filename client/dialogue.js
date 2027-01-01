import {teacherLinks} from './masteryPanel.js'
import { confirmText, t } from './i18n.js'
import { speech } from './speech.js'
import { residents } from './quests.js'

export const talkButton = (n) =>
  '<button class="meet" data-op="dialogue" data-item="' +
  n.id +
  '"><strong>Mit ' +
  n.name +
  ' reden</strong><span>' +
  n.job +
  '　›</span></button>'

// Keep the form and focus intact across world updates. Only the transcript changes.
export function beginDialogue(main, id, send, reading) {
  const n = residents.find((n) => n.id === id)
  const request = (action, text) => send({ op: 'dialogue', action, npc: id, text })
  main.innerHTML = `
    <div class="speaker"><strong>${n.job} · ${n.city}</strong><span>KI-Gespräch</span></div>
    ${speech.enabled('npc') || speech.enabled('own') ? '<button data-op="stopReading" class="silence">Vorlesen stoppen</button><small class="voice-note" role="status"></small>' : ''}
    <div class="turns" role="log" aria-label="Gespräch mit ${n.name}"></div>
    <div class="waiting" role="status">Gespräch wird geöffnet …</div>
    <button class="seed" hidden></button>
    <form autocomplete="off">
      <input maxlength="320" aria-label="Nachricht für ${n.name}" placeholder="Was möchtest du sagen?" enterkeyhint="send" disabled>
      <button type="submit" disabled>Senden</button>
    </form>
    <small>Dein Text und bis zu sechs gespeicherte Gesprächsrunden gehen mit Spielkontext an den KI-Dienst. Bitte keine privaten Daten eingeben. Die KI kann sich irren.</small>
    <div class="options">
      ${n.id === 'alrik' ? '<button data-go="magic">Unterricht</button>'+teacherLinks(n.id) : ''}
      ${n.venue ? '<button data-go="venue">Ortsaufträge</button>' : n.market ? '<button data-go="market">Zum Handel</button>' : '<button data-op="talk" data-item="' + id + '">Aufträge</button>'}
      <button class="forget" disabled>Verlauf löschen</button>
    </div>`
  const get = (selector) => main.querySelector(selector)
  const log = get('.turns'),
    status = get('.waiting'),
    seed = get('.seed'),
    forget = get('.forget'),
    input = get('input'),
    submit = get('form button')
  let turns = [],
    pending = '',
    enabled = false,
    question = '',
    greeting = ''
  function line(who, text, own = false) {
    const row = document.createElement('p'),
      label = document.createElement('b')
    if (own) row.className = 'mine'
    label.textContent = who
    row.insertAdjacentHTML('beforeend', reading.line(id, text, false, own ? 'own' : 'npc'))
    const words = document.createElement('span')
    if (own) words.translate = false
    words.textContent = text
    row.append(label, words)
    log.append(row)
  }
  function display(message = '') {
    reading.begin()
    log.replaceChildren()
    if (greeting) line(n.name, greeting)
    for (const t of turns) {
      line('Du', t.text, true)
      line(n.name, t.answer)
    }
    if (pending) line('Du', pending, true)
    status.textContent = message || (pending ? n.name + ' überlegt …' : '')
    seed.hidden = !question || !enabled || !!pending || turns.length > 0
    input.disabled = !enabled
    input.readOnly = !!pending
    submit.disabled = !enabled || !!pending
    forget.disabled = !turns.length && !pending
    log.scrollTop = log.scrollHeight
  }
  seed.onclick = () => {
    input.value = t(question)
    input.focus()
  }
  get('form').onsubmit = (e) => {
    e.preventDefault()
    const text = input.value.trim()
    if (!enabled || pending || !text) return
    pending = text
    input.value = ''
    display()
    request('say', text)
    speech.speak('own', text)
  }
  forget.onclick = async () => {
    if (await confirmText('Die Erinnerung von ' + n.name + ' an dieses Gespräch für deine Figur löschen?') && forget.isConnected)
      request('forget')
  }
  request('open')
  return (m) => {
    if (m.dialogue !== id) return
    if (m.opened) {
      enabled = m.enabled
      greeting = m.errand || m.greeting
      seed.textContent = question = m.question
    }
    if (m.error && pending) input.value = pending
    if (m.forgotten) input.value = ''
    const answered = !!pending && !m.pending && !!m.turns?.length
    if (m.turns) turns = m.turns
    pending = m.pending || ''
    display(
      m.error ||
        (m.forgotten
          ? 'Verlauf im Spiel gelöscht.'
          : !enabled
            ? 'Auf diesem Server ist kein KI-Modell eingerichtet.'
            : ''),
    )
    if (m.opened) return greeting
    if (answered && !m.error && !m.forgotten) return turns.at(-1).answer
  }
}
