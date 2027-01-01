import { gameConfirm, cancelConfirmation } from './confirmDialog.js'
import { word, gift } from './community.js'
import { feedbackText as textFor, scales } from './feedbackLanguage.js'
import { topics, levels } from './feedbackStats.js'
import { sealAccountRequest } from './accountRequest.js'
const en = document.documentElement.lang === 'en'
const t = textFor(document.documentElement.lang)
const q = s => document.querySelector(s)
const stars = Object.entries(topics).slice(0,-1).map(([id, names]) =>
  `<fieldset class="rating"><legend>${t(...names)}</legend><div class="stars">
    ${[1,2,3,4,5].map(n => `<label><input type="radio" name="${id}" value="${n}" aria-label="${n} / 5"><span aria-hidden="true">★</span></label>`).join('')}
    <button class="reset" type="button" aria-label="${t('Wertung entfernen','Clear rating')}">×</button></div></fieldset>`).join('')
q('#survey').innerHTML = `
  <p>${word("bonus")} · ${gift(5)} · ${word("voice")} → <a href="/spielen">${word("panel")}</a></p>
  <details id="signin"><summary>${t('Als Gast bewerten oder mit Spielkonto anmelden','Rate as a guest or sign in with your game account')}</summary>
    <p>${t('Mit Konto kannst du deine Bewertung pro Spielversion ändern. Die Anmeldung gilt nur für diese Seite.', 'Sign in to edit your rating for each version. This sign-in applies to this page only.')}</p>
    <form id="auth" method="post"><label>${t('Kontoname','Account name')}<input id="user" autocomplete="username" required maxlength="24"></label>
    <label>${t('Passwort','Password')}<input id="password" type="password" autocomplete="current-password" required maxlength="128"></label>
    <button disabled>${t('Anmelden','Sign in')}</button></form>
  </details>
  <div id="account" hidden>${t('Mit Spielkonto angemeldet','Signed in')} · <a href="">${t('Abmelden','Sign out')}</a></div>
  <form id="ratings" method="post">
    <p>${t('1 Stern = schlecht · 5 Sterne = ausgezeichnet','1 star = poor · 5 stars = excellent')}</p>
    ${stars}
    <label>${t('Schwierigkeit','Difficulty')}
      <select id="difficulty"><option value="">${t('Ohne Wertung','Skip')}</option>
      ${scales(document.documentElement.lang,levels).map((s,i)=>`<option value="${i+1}">${s}</option>`).join('')}</select>
    </label>
    <label>${t('Was gefällt dir besonders?','What do you like most?')}<textarea id="liked" maxlength="800" rows="3"></textarea></label>
    <label>${t('Was sollten wir verbessern?','What could we improve?')}<textarea id="improve" maxlength="800" rows="3"></textarea></label>
    <input id="website" type="text" tabindex="-1" autocomplete="off" hidden>
    <p>${t('Bitte keine persönlichen Angaben. Die Administration sieht dein Feedback ohne Kontonamen. Die Bewertungen fließen in Statistiken ein. Speicherung für 180 Tage.', 'Please omit personal details. Administrators see your feedback without your account name. Ratings are used for statistics. Data is kept for 180 days.')}</p>
    <label class="choice"><input id="share" type="checkbox">${t('Ich möchte meine Kommentare auch für freigegebene KI-Assistenten der Administration zur Auswertung freigeben. Optional und jederzeit widerrufbar.', 'I agree to share my comments with approved administrator AI assistants for analysis. Optional and revocable at any time.')}</label>
    <p><a href="/datenschutz#feedback">${t('Datenschutz und Widerruf','Privacy and withdrawal')}</a></p>
    <button id="submit" disabled>${t('Feedback absenden','Send feedback')}</button>
  </form>
  <details id="withdraw"><summary>${t('Feedback löschen','Delete feedback')}</summary>
    <label id="receipt">${t('Löschcode für Gastfeedback','Guest deletion code')}<input id="code" maxlength="36" autocomplete="off"></label>
    <button id="remove" disabled>${t('Löschen','Delete')}</button>
  </details>`
const form = q('#ratings')
const submit = q('#submit')
const notice = text => { q('#notice').textContent = text; q('#notice').focus() }
let key, signed = false, busy = false
const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/welt')
function lock(value) {
  busy = value
  submit.disabled = q('#remove').disabled = q('#auth button').disabled = value || !key
}
for (const button of form.querySelectorAll('.reset')) button.onclick = () => {
  const selected = button.parentNode.querySelector(':checked')
  if (selected) selected.checked = false
}
ws.onmessage = event => {
  const m = JSON.parse(event.data)
  if (m.challenge) {
    key = Uint8Array.from(atob(m.challenge), c => c.charCodeAt(0))
    lock(busy)
    return
  }
  if (m.logout) return location.reload()
  if (!(m.accountError || m.feedbackLogin || m.feedbackResult || m.feedbackError)) return
  lock(false)
  if (m.accountError) return notice(t('Anmeldung fehlgeschlagen. Bitte erneut anmelden.', 'Sign-in failed. Please sign in again.'))
  if (m.feedbackError) return notice(m.feedbackError === 'limit' ? t('Zu viele Versuche. Bitte später erneut versuchen.', 'Too many attempts. Try later.') : t('Bitte Eingaben prüfen oder später erneut versuchen.', 'Check your input or try again later.'))
  if (m.feedbackLogin) {
    signed = true
    q('#signin').hidden = q('#receipt').hidden = true
    q('#account').hidden = false
    q('#remove').textContent = t('Mein Feedback für alle Versionen löschen','Delete my feedback for all versions')
    if (m.mine) {
      form.reset()
      for (const [k,v] of Object.entries(m.mine.ratings)) {
        if (k === 'difficulty') q('#difficulty').value = v
        else form.elements[k].value = String(v)
      }
      for (const field of ['liked','improve']) q('#'+field).value = m.mine[field]
      q('#share').checked = m.mine.share
      submit.textContent = t('Feedback aktualisieren','Update feedback')
    }
    q('#notice').textContent = ''
  }
  if (m.feedbackResult) {
    if (!signed || m.feedbackResult.removed) form.reset()
    q('#code').value = ''
    const { removed, code } = m.feedbackResult
    form.hidden = !signed && !removed
    q('#signin').hidden = signed || form.hidden
    notice(removed ? t('Feedback gelöscht.','Feedback deleted.') : t('Danke für dein Feedback!', 'Thanks for your feedback!') +
      (code ? t(' Bitte bewahre diesen Löschcode auf: ', ' Save this deletion code: ') + code : ''))
    if (signed) submit.textContent = removed ? t('Feedback absenden','Send feedback') : t('Feedback aktualisieren','Update feedback')
  }
}
function send(payload) {
  if (busy || !key || ws.readyState !== WebSocket.OPEN) return
  lock(true)
  ws.send(JSON.stringify(payload))
}
q('#auth').onsubmit = e => {
  e.preventDefault()
  send(sealAccountRequest({ op:'login', feedback:true, name:q('#user').value.trim(), password:q('#password').value },key))
  q('#password').value = ''
}
form.onsubmit = e => {
  e.preventDefault()
  const ratings = Object.fromEntries([...new FormData(form)].map(([k,v])=>[k, Number(v)]))
  if (q('#difficulty').value) ratings.difficulty = Number(q('#difficulty').value)
  if (!Object.keys(ratings).length) return notice(t('Bitte mindestens eine Bewertung auswählen.', 'Please choose at least one rating.'))
  const fields = { ratings, liked:q('#liked').value, improve:q('#improve').value, share:q('#share').checked }
  send({ op:'feedbackSubmit', account:signed, website:q('#website').value, ...fields })
}
q('#remove').onclick = async () => {
  if (!signed && !q('#code').value.trim()) return q('#code').focus()
  const remove = signed || q('#code').value.trim()
  if (await gameConfirm(t('Feedback dauerhaft löschen?', 'Permanently delete feedback?'),document.documentElement.lang))
    send({ op:'feedbackSubmit', account:signed, remove })
}
ws.onclose = () => {
  cancelConfirmation()
  lock(true)
  if (!form.hidden) notice(t('Verbindung getrennt. Bitte neu laden.', 'Disconnected. Reload this page.'))
}
window.addEventListener('pagehide', () => { form.reset(); ws.close() })
window.addEventListener('pageshow', event => { if (event.persisted) location.reload() })
