import { gameConfirm, cancelConfirmation } from './confirmDialog.js'
import { t } from './i18n.js'
import { feedbackAdmin } from './feedbackAdmin.js'
import { trafficPanel } from './traffic.js'
import { sealAccountRequest } from './accountRequest.js'

const lang = document.documentElement.lang
const en = lang === 'en', fr = lang === 'fr', es = lang === 'es'
const label = text => t(text,lang)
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
if (fr || es) {
  q('h1').textContent = fr ? 'Statistiques du site' : 'Estadísticas del sitio'
  document.title = q('h1').textContent + ' · Eichenwacht'
  q('#hint').textContent = fr ? 'Connecte-toi avec ton compte administrateur Eichenwacht.' : 'Inicia sesión con tu cuenta de administración de Eichenwacht.'
  q('label span').textContent = label('Kontoname')
  q('label + label span').textContent = label('Passwort')
  login.textContent = label('Anmelden')
  logout.textContent = label('Abmelden')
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
    status.textContent = en ? 'Please use HTTPS.' : label('Bitte über HTTPS öffnen.')
    return
  }
  status.textContent = en ? 'Connecting…' : label('Verbindung wird aufgebaut …')
  const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/welt')
  socket = ws
  ws.onclose = () => {
  cancelConfirmation()
    if (socket !== ws) return
    clear()
    status.textContent = en ? 'Disconnected. Reload this page.' : label('Verbindung getrennt. Bitte Seite neu laden.')
  }
  ws.onmessage = event => {
    if (socket !== ws) return
    const m = JSON.parse(event.data)
    feedback.message(m)
    if (m.readers) showReaders(m)
    if (m.readerError) pairing.textContent = en ? "Check name and limit." : label('Name und Anzahl der Zugänge prüfen.')
    if (m.challenge) {
      key = Uint8Array.from(atob(m.challenge), c => c.charCodeAt(0))
      if (!status.dataset.busy) {
        login.disabled = false
        status.textContent = ''
      }
    }
    if (m.role === false || m.logout || (m.accountError && form.hidden)) {
      clear()
      status.textContent = en ? 'Session ended.' : label('Sitzung beendet.')
    } else if (m.accountError) {
      delete status.dataset.busy
      login.disabled = false
      status.textContent = en ? 'Sign-in failed. Check your credentials and administrator access.' : label(m.accountError)
    } else if (m.traffic) {
      delete status.dataset.busy
      status.textContent = ''
      form.hidden = true
      panel.hidden = logout.hidden = false
      panel.innerHTML = trafficPanel(m.traffic, m.traffic.combat?.period ?? period, en)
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
  status.textContent = en ? 'Signing in…' : label('Anmeldung läuft …')
  socket.send(JSON.stringify(request))
}
panel.onclick = event => {
  const button = event.target.closest('button[data-do="traffic"]')
  if (!button || socket?.readyState !== WebSocket.OPEN) return
  period = Number(button.dataset.id)
  socket.send(JSON.stringify({ op: 'traffic', period }))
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
  ? 'Connect to ' + location.origin + '/mcp with OAuth. Enter the single-use code only on the Eichenwacht consent page within ten minutes. Read-only access to traffic, player counts, servers, world events, referral totals, feedback ratings and opted-in comments.'
  : 'Verbinde deinen Client per OAuth mit ' + location.origin + '/mcp. Gib den Einmalcode innerhalb von zehn Minuten nur auf der Eichenwacht-Freigabeseite ein. Reiner Lesezugriff auf Besucherzahlen, Spielerzahlen, Server, Weltereignisse, Empfehlungsstatistik, Feedbackbewertungen und freigegebene Kommentare.'
if (fr || es) {
  q('#readerHelp').textContent = (fr ? 'Connexion OAuth à ' : 'Conexión OAuth a ') + location.origin + (fr
    ? '/mcp. Saisis le code à usage unique uniquement sur la page de consentement d’Eichenwacht dans les dix minutes. Accès en lecture seule aux visites, joueurs en ligne, serveurs, événements, statistiques de parrainage, évaluations et commentaires autorisés.'
    : '/mcp. Introduce el código de un solo uso únicamente en la página de autorización de Eichenwacht antes de diez minutos. Acceso de solo lectura a visitas, jugadores en línea, servidores, eventos, estadísticas de invitaciones, valoraciones y comentarios autorizados.')
  readers.querySelector('summary').textContent = fr ? 'MCP · Accès en lecture' : 'MCP · Accesos de lectura'
  q('#readerLabel').textContent = fr ? 'Nom de l’accès' : 'Nombre del acceso'
  q('#issue').textContent = fr ? 'Créer un code à usage unique' : 'Crear código de un solo uso'
}
if (en) {
  readers.querySelector('summary').textContent = 'MCP · Reader access'
  q('#readerLabel').textContent = 'Access name'
  q('#issue').textContent = 'Create one-time code'
}
async function change(action, name) {
  if (names.some(n => n.toLowerCase() === name.toLowerCase()) &&
      !await gameConfirm((en ? 'Revoke the existing access for ' : fr ? 'Révoquer l’accès de ' : es ? '¿Revocar el acceso de ' : 'Bestehenden Zugang widerrufen für ') + name + '?',lang)) return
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
    revoke.textContent = en ? 'Revoke' : label('Widerrufen')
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
