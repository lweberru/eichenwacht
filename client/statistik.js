import { feedbackAdmin } from './feedbackAdmin.js'
import { trafficPanel } from './traffic.js'
import { sealAccountRequest } from './accountRequest.js'

const en = document.documentElement.lang === 'en'
const q = selector => document.querySelector(selector)
const form = q('form'), panel = q('#traffic'), status = q('#status')
const login = q('#login'), logout = q('#logout')
if (en) {
  document.title = 'Website statistics · Eichenwacht'
  q('h1').textContent = 'Website statistics'
  q('#hint').textContent = 'Sign in with your Eichenwacht administrator account.'
  q('label span').textContent = 'Account name'
  q('label + label span').textContent = 'Password'
  login.textContent = 'Sign in'
  logout.textContent = 'Sign out'
}
let socket, key, period = 7
const feedback = feedbackAdmin(en, m => { if (socket?.readyState === 1) socket.send(JSON.stringify(m)) })
function clear() {
  const previous = socket
  socket = key = null
  previous?.close()
  panel.replaceChildren()
  resetReaders()
  feedback.clear()
  panel.hidden = logout.hidden = login.disabled = true
  form.hidden = false
  form.reset()
  delete status.dataset.busy
}
function connect() {
  clear()
  if (!window.isSecureContext) {
    status.textContent = en ? 'Please use HTTPS.' : 'Bitte über HTTPS öffnen.'
    return
  }
  status.textContent = en ? 'Connecting…' : 'Verbindung wird aufgebaut …'
  const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/welt')
  socket = ws
  ws.onclose = () => {
    if (socket !== ws) return
    clear()
    status.textContent = en ? 'Disconnected. Reload this page.' : 'Verbindung getrennt. Bitte Seite neu laden.'
  }
  ws.onmessage = event => {
    if (socket !== ws) return
    const m = JSON.parse(event.data)
    feedback.message(m)
    if (m.readers) showReaders(m)
    if (m.readerError) pairing.textContent = en ? "Check name and limit." : "Name und Anzahl der Zugänge prüfen."
    if (m.challenge) {
      key = Uint8Array.from(atob(m.challenge), c => c.charCodeAt(0))
      if (!status.dataset.busy) {
        login.disabled = false
        status.textContent = ''
      }
    }
    if (m.role === false || m.logout || (m.accountError && form.hidden)) {
      clear()
      status.textContent = en ? 'Session ended.' : 'Sitzung beendet.'
    } else if (m.accountError) {
      delete status.dataset.busy
      login.disabled = false
      status.textContent = en ? 'Sign-in failed. Check your credentials and administrator access.' : m.accountError
    } else if (m.traffic) {
      delete status.dataset.busy
      status.textContent = ''
      form.hidden = true
      panel.hidden = logout.hidden = false
      panel.innerHTML = trafficPanel(m.traffic, period, en)
    }
  }
}
form.onsubmit = event => {
  event.preventDefault()
  if (login.disabled || !key || socket?.readyState !== WebSocket.OPEN) return
  const request = sealAccountRequest({
    op: 'login', dashboard: true, name: q('#user').value.trim(), password: q('#password').value,
  }, key)
  q('#password').value = ''
  login.disabled = true
  status.dataset.busy = '1'
  status.textContent = en ? 'Signing in…' : 'Anmeldung läuft …'
  socket.send(JSON.stringify(request))
}
panel.onclick = event => {
  const button = event.target.closest('button[data-do="traffic"]')
  if (!button || socket?.readyState !== WebSocket.OPEN) return
  period = Number(button.dataset.id)
  socket.send(JSON.stringify({ op: 'traffic' }))
}
logout.onclick = connect
window.addEventListener('pagehide', clear)
window.addEventListener('pageshow', event => { if (event.persisted) connect() })
const readers = q('#readers'), pairing = q('#pairing'), list = q('#readerList')
let expiry, names = []
function resetReaders() {
  readers.hidden = true
  readers.open = false
  pairing.textContent = ''
  list.replaceChildren()
  clearTimeout(expiry)
  names = []
}
q('#readerHelp').textContent = en
  ? 'Connect to ' + location.origin + '/mcp with OAuth. Enter the single-use code only on the Eichenwacht consent page within ten minutes. Read-only access to traffic, player counts, servers, world events, feedback ratings and opted-in comments.'
  : 'Verbinde deinen Client per OAuth mit ' + location.origin + '/mcp. Gib den Einmalcode innerhalb von zehn Minuten nur auf der Eichenwacht-Freigabeseite ein. Reiner Lesezugriff auf Besucherzahlen, Spielerzahlen, Server, Weltereignisse, Feedbackbewertungen und freigegebene Kommentare.'
if (en) {
  readers.querySelector('summary').textContent = 'MCP · Reader access'
  q('#readerLabel').textContent = 'Access name'
  q('#issue').textContent = 'Create one-time code'
}
function change(action, name) {
  if (names.some(n => n.toLowerCase() === name.toLowerCase()) &&
      !confirm((en ? 'Revoke the existing access for ' : 'Bestehenden Zugang widerrufen für ') + name + '?')) return
  pairing.textContent = ''
  socket.send(JSON.stringify({op:'reader', action, name}))
}
q('#issue').onclick = () => change('issue', q('#readerName').value.trim())
function showReaders(m) {
  readers.hidden = false
  names = m.readers
  list.replaceChildren()
  for (const name of names) {
    const row = document.createElement('div'), revoke = document.createElement('button')
    row.textContent = name
    revoke.textContent = en ? 'Revoke' : 'Widerrufen'
    revoke.onclick = () => change('revoke', name)
    row.append(revoke)
    list.append(row)
  }
  if (m.code) {
    pairing.textContent = m.code
    clearTimeout(expiry)
    expiry = setTimeout(() => { pairing.textContent = '' }, 600000)
  }
}
connect()
