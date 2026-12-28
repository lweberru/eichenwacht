import { precipitationRates, weatherMinutes } from './climate.js'
import { communityPanel, gift, shareLink, word } from './community.js'
import { sealAccountRequest } from './accountRequest.js'
import { languagePicker, loginLanguage, t, confirmText as confirm } from './i18n.js'
import { agentPanel, agentInput, biases, draftControls } from './agents.js'
import { watchRelease } from './updates.js'
import { atelier, readLook, preview, portrait } from './wardrobe.js'
import { events } from './events.js'
import { editor } from './editor.js'
import { colors, weatherNames } from './world.js'
const root = document.querySelector('#load')
const q = (s) => root.querySelector(s)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const crest = '<img src="art/eichenwacht-192.png" alt="">'
const button = (text, action, id = '') =>
  '<button type="button" data-do="' + action + '" data-id="' + esc(id) + '">' + text + '</button>'
const input = (id, title, attrs = '') =>
  '<label>' + title + '<input id="' + id + '" name="' + id + '" required ' + attrs + '></label>'
const REMEMBER_STORAGE_KEY = 'eichenwacht.remember.1'
function loadRememberToken() {
  try {
    const v = localStorage.getItem(REMEMBER_STORAGE_KEY)
    return v && /^[a-f0-9]{64}$/.test(v) ? v : null
  } catch {
    return null
  }
}
function saveRememberToken(token) {
  try {
    if (token && /^[a-f0-9]{64}$/.test(token)) localStorage.setItem(REMEMBER_STORAGE_KEY, token)
    else localStorage.removeItem(REMEMBER_STORAGE_KEY)
  } catch {}
}
export function gate(transmit, leave, audio) {
  const updates = watchRelease()
  const drafts = draftControls(transmit)
  const world = document.querySelector('#world-admin')
  let playing = false
  // Use the same forms, confirmations and draft handlers in both contexts.
  function openWorld() {
    if (!playing || !account?.admin || world.open) return
    world.append(root)
    layout('<p>Weltverwaltung</p>' + button('Schließen', 'back'), true)
    world.showModal()
    transmit({ op: 'admin', action: 'list' })
  }
  function closeWorld(notify = true) {
    if (!world.open) return
    world.close()
    root.style.display = 'none'
    root.replaceChildren()
    world.before(root)
    drafts.reset()
    mode = 'play'
    if (notify) transmit({ op: 'admin', action: 'close' })
  }
  world.oncancel = (e) => {
    e.preventDefault()
    closeWorld()
  }
  audio.rememberMute()
  function soundButton() {
    const b = q('[data-do="playSound"]')
    if (!b) return
    q('#gate-enabled').checked = audio.enabled
    b.disabled = !audio.enabled
    q('[data-do="nextMusic"]').disabled = !audio.enabled
    const silent = !Object.values(audio.levels).some(Boolean)
    b.textContent =
      '♫  ' + (silent ? 'Ton zurücksetzen' : audio.running ? 'Tonprobe spielen' : 'Spielton starten')
    q('#gate-sound').textContent = audio.status()
  }
  audio.subscribe(soundButton)
  let key,
    account,
    mode = 'login',
    busy = false,
    connected = false,
    registration = true,
    online = 0,
    shownRecovery = '',
    deletion,
    ingameRecovery = { code: '', error: '' },
    ingameRecoveryEl = null

  function renderIngameRecovery() {
    if (!ingameRecoveryEl || !ingameRecoveryEl.isConnected) return
    const has = !!account?.hasRecovery
    let html =
      '<p>' +
      (has
        ? 'Wiederherstellungscode ist aktiv. Aus Sicherheitsgründen wird ein Code nie im Klartext gespeichert – mit deinem Passwort kannst du jederzeit einen neuen Code erzeugen (der alte wird dadurch ungültig).'
        : 'Dein Konto hat noch keinen Wiederherstellungscode. Gib dein aktuelles Passwort ein, um jetzt deinen persönlichen Code zu erstellen.') +
      '</p>'
    if (ingameRecovery.code) {
      html +=
        '<div class="recovery-box" style="margin:.5rem 0;padding:.6rem .75rem;border:1px solid #d5b579;border-radius:8px;background:rgba(36,28,18,.78)">' +
        '<strong>Dein neuer Wiederherstellungscode (einmalig angezeigt)</strong>' +
        '<p style="margin:.3rem 0">Notiere oder kopiere ihn sicher:</p>' +
        '<code style="display:block;font-size:1.05em;letter-spacing:.06em;margin:.35rem 0">' +
        esc(ingameRecovery.code) +
        '</code>' +
        '<div class="options">' +
        '<button type="button" data-copy-rec="1">Code kopieren</button>' +
        '<button type="button" data-hide-rec="1">Ausblenden</button>' +
        '</div></div>'
    }
    if (ingameRecovery.error) {
      html += '<p style="color:#ff9482;margin:.35rem 0">' + esc(ingameRecovery.error) + '</p>'
    }
    html +=
      '<form class="ingame-recovery-form" style="display:flex;gap:.45rem;flex-wrap:wrap;align-items:center;margin-top:.4rem">' +
      '<input type="password" name="pw" minlength="12" maxlength="128" autocomplete="current-password" placeholder="Aktuelles Passwort" required style="flex:1 1 170px;min-width:140px">' +
      '<button type="submit">' +
      (has ? 'Neuen Code erzeugen' : 'Code erstellen') +
      '</button></form>'
    ingameRecoveryEl.innerHTML = html
    const copyBtn = ingameRecoveryEl.querySelector('[data-copy-rec]')
    if (copyBtn) {
      copyBtn.onclick = () => {
        navigator.clipboard?.writeText(ingameRecovery.code).then(
          () => {
            copyBtn.textContent = 'Kopiert!'
          },
          () => {},
        )
      }
    }
    const hideBtn = ingameRecoveryEl.querySelector('[data-hide-rec]')
    if (hideBtn) {
      hideBtn.onclick = () => {
        ingameRecovery = { code: '', error: '' }
        renderIngameRecovery()
      }
    }
    const form = ingameRecoveryEl.querySelector('.ingame-recovery-form')
    if (form) {
      form.onsubmit = (ev) => {
        ev.preventDefault()
        const pw = form.elements.pw.value
        if (!pw || pw.length < 12) {
          ingameRecovery = { code: '', error: 'Gib dein aktuelles Passwort ein.' }
          renderIngameRecovery()
          return
        }
        ingameRecovery = { code: '', error: '' }
        secret({ op: 'newRecovery', password: pw })
        form.elements.pw.value = ''
      }
    }
  }
  function layout(inner, wide = false) {
    drafts.reset()
    root.dataset.stage = mode
    if (world.open) {
      root.style.display = 'block'
      root.innerHTML = '<div class="pane">' + inner + '<div id="account-error" role="alert"></div></div>'
      root.scrollTop = 0
      return
    }
    root.style.display = 'flex'
    root.innerHTML = `<div class="entry ${wide ? 'wide' : ''}"><div class="brand">${crest}<h1>Eichenwacht</h1></div>
 <div class="pane">${languagePicker()}${inner}<div id="account-error" role="alert"></div></div>
 <div class="sound-strip"><label class="remember-check gate-volume"><input type="checkbox" id="gate-enabled">${t('Ton an')}</label>${button('Spielton starten', 'playSound')}${button('Nächstes Stück', 'nextMusic')}<span role="status" id="gate-sound"></span></div>
 <div class="world-status"><i></i>Lichtfurt &nbsp; · &nbsp; <span data-online>${online}</span> online</div><div class="legal"><a href="/">Startseite</a> · <a href="/handbuch">Handbuch</a> · <a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a> · <a href="https://github.com/lweberru/eichenwacht/blob/main/LICENSE.md" target="_blank" rel="noopener noreferrer">Lizenz</a> · <a href="https://github.com/lweberru/eichenwacht/blob/main/THIRD_PARTY.md" target="_blank" rel="noopener noreferrer">Drittanbieter</a></div></div>`
    soundButton()
    root.scrollTop = 0
  }
  function error(text) {
    if (q('#account-error')) q('#account-error').textContent = text
    busy = false
    const submit = q('button[type=submit]')
    if (submit) submit.disabled = false
  }
  let invite = /^#invite=([A-Z2-9]{10})$/.exec(location.hash)?.[1] || ''
  let reopen = false
  function auth(type = 'login', msg = '') {
    account = null
    deletion = null
    ingameRecovery = { code: '', error: '' }
    shownRecovery = ''
    mode = type
    const create = type === 'register'
    const reset = type === 'resetPassword'
    if (reset) {
      layout(`<div class="topline"><h2>Passwort zurücksetzen</h2>${button('Zur Anmeldung', 'login')}</div>
 <form>${input('user', 'Kontoname', 'autocomplete="username" minlength="3" maxlength="24" placeholder="Dein Kontoname"')}
 ${input('code', 'Wiederherstellungscode', 'autocomplete="off" minlength="16" maxlength="40" placeholder="EW-XXXX-XXXX-XXXX-XXXX"')}
 ${input('password', 'Neues Passwort', 'type="password" minlength="12" maxlength="128" autocomplete="new-password" placeholder="Mindestens 12 Zeichen"')}
 ${input('repeat', 'Passwort bestätigen', 'type="password" autocomplete="new-password" placeholder="Passwort wiederholen"')}
 <button class="primary" type="submit">Passwort neu setzen <span>→</span></button></form>
 <p>Nach dem Zurücksetzen erhältst du automatisch einen neuen Wiederherstellungscode.</p>`)
      if (msg) error(msg)
      return
    }
    layout(`<div class="tabs">${button('Anmelden', 'login')}${button('Registrieren', 'register')}</div>
 <form>${input('user', 'Kontoname', 'autocomplete="username" minlength="3" maxlength="24" placeholder="Dein Kontoname"')}
 ${input('password', 'Passwort', 'type="password" minlength="12" maxlength="128" autocomplete="' + (create ? 'new' : 'current') + '-password" placeholder="Mindestens 12 Zeichen"')}
 ${create ? input('repeat', 'Passwort bestätigen', 'type="password" autocomplete="new-password" placeholder="Passwort wiederholen"') : ''}
 ${create ? `<label translate="no">${word('invite')}<input name="invite" maxlength="10" value="${invite}" autocomplete="off"></label>${invite ? '<p translate="no">'+word('start')+' · '+gift(3)+'</p>' : ''}` : ''}
 <label class="remember-check"><input type="checkbox" name="remember"><span>Auf diesem Gerät angemeldet bleiben (30 Tage)</span></label>
 <button class="primary" type="submit">${create ? 'Konto erstellen' : 'Anmelden'} <span>→</span></button></form>
 ${create ? '<p>3–24 Zeichen für den Kontonamen. Nach der Registrierung erhältst du einmalig einen Wiederherstellungscode.</p>' : '<p class="auth-help">' + button('Passwort vergessen? Mit Wiederherstellungscode zurücksetzen', 'resetPassword') + '</p>'}
 ${!window.isSecureContext ? '<p class="warning">HTTP-Verbindung · Verwende ein eigenes Spielpasswort.</p>' : ''}`)
    q('[data-do=' + mode + ']').className = 'selected'
    q('[data-do=register]').disabled = !registration
    if (!registration && create) q('button[type=submit]').disabled = true
    if (msg) error(msg)
  }
  function roster() {
    deletion = null
    mode = 'roster'
    const a = account
    let html =
      '<div class="topline"><b translate="no">' +
      esc(a.account) +
      '</b>' +
      button('Abmelden', 'logout') +
      '</div>'
    if (shownRecovery)
      html +=
        '<div class="recovery-box" role="region" aria-label="Wiederherstellungscode">' +
        '<strong>Dein Wiederherstellungscode (einmalig angezeigt)</strong>' +
        '<p>Notiere oder speichere diesen Code sicher – nur damit kannst du ein vergessenes Passwort zurücksetzen.</p>' +
        '<code id="recovery-value">' +
        esc(shownRecovery) +
        '</code>' +
        '<div class="recovery-actions">' +
        button('Code kopieren', 'copyRecovery') +
        button('Sicher notiert', 'dismissRecovery') +
        '</div></div>'
    html +=
      '<h2>Deine Figuren <small>' +
      a.chars.length +
      ' / ' +
      a.limit +
      '</small></h2>'
    if (!a.chars.length && !a.old.length)
      html +=
        '<p>Erstelle deine erste Figur und betrete Lichtfurt. Fertigkeiten lernst du beim Spielen.</p>'
    html += '<div class="roster-list">'
    for (const c of a.chars)
      html += `<div class="character"><span class="art" style="border-color:${colors[c.color]}"></span><div><b style="color:${colors[c.color]}">◆</b> <strong translate="no">${esc(c.name)}${c.communityTitle?' · '+word(c.communityTitle):''}</strong><small>${c.online ? 'Online · ' : c.away ? 'Ungeschützt · ' : ''}${esc(c.zone)} · ${c.hp} LP · ${c.gold} Gold</small></div>${c.online ? button('Übernehmen', 'takeover', c.id) : button(c.fallen ? 'Wiederkehr' : c.away ? 'Zurückkehren' : 'Spielen', 'select', c.id)}</div>`
    html += '</div>'
    if (a.chars.length < a.limit) {
      for (const c of a.old)
        html +=
          '<div class="character"><div>' +
          esc(c.name) +
          '<small>Alte Figur in diesem Browser</small></div>' +
          button('Übernehmen', 'import', c.id) +
          '</div>'
      html += '<button type="button" class="primary" data-do="new">+ Neue Figur</button>'
    }
    html += communityPanel(a,button,esc)
    if (a.knowledgeEnabled) html += '<details class="recovery-panel"><summary>KI verbinden · MCP</summary>' +
      '<p>Nur Spielwissen. Der Einmalcode gilt zehn Minuten und ersetzt den bisherigen KI-Zugang. Gib ihn nur auf der Eichenwacht-Freigabeseite ein.</p>' +
      button('Einmalcode erstellen', 'knowledge', 'issue') + button('KI-Zugang widerrufen', 'knowledge', 'revoke') +
      '<p id="knowledge-code" role="status" translate="no" style="user-select:all;overflow-wrap:anywhere"></p></details>'
    if (a.admin) html += button('Welt verwalten', 'admin')
    html +=
      '<details class="recovery-panel"' +
      (a.hasRecovery ? '' : ' open') +
      '><summary>Kontoschutz · ' +
      (a.hasRecovery ? 'Wiederherstellungscode aktiv' : 'Wiederherstellungscode einrichten (empfohlen)') +
      '</summary><p>' +
      (a.hasRecovery
        ? 'Aus Sicherheitsgründen wird ein bestehender Code nie im Klartext gespeichert. Du kannst mit deinem Passwort jederzeit einen neuen Code erzeugen (der vorherige wird dadurch ungültig).'
        : 'Dein Konto hat noch keinen Wiederherstellungscode. Gib dein aktuelles Passwort ein, um jetzt deinen persönlichen Code zu erstellen und sicher zu notieren.') +
      '</p><form id="new-recovery">' +
      input('currentPassword', 'Aktuelles Passwort', 'type="password" minlength="12" maxlength="128" autocomplete="current-password"') +
      '<button type="submit">' +
      (a.hasRecovery ? 'Neuen Code erzeugen' : 'Wiederherstellungscode erstellen') +
      '</button></form></details>'
    html += '<details class="deletion-menu"><summary>Figur oder Konto löschen</summary>'
    for (const c of a.chars)
      html += '<div><b translate="no">' + esc(c.name) + '</b>' + button('Figur löschen', 'removeCharacter', c.id) + '</div>'
    html += '<div><b translate="no">' + esc(a.account) + '</b>' + button('Konto löschen', 'removeAccount') + '</div></details>'
    if (a.bootstrap)
      html +=
        '<details><summary>Serververwaltung einrichten</summary><p>Nur für den Serverbetreiber. Gib den einmaligen Code aus der Datei world.json.admin-code im Datenordner ein.</p><form id="activate">' +
        input('code', 'Einrichtungscode', 'type="password" autocomplete="off"') +
        '<button type="submit">Admin aktivieren</button></form></details>'
    layout(html)
    if (reopen && q('#community')) {
      q('#community').open = true
      q('#community').scrollIntoView({block:'nearest'})
    }
    reopen = false
    root.querySelectorAll('.character .art').forEach((el, i) => portrait(el, a.chars[i]))
  }
  function deletionForm(whole, id) {
    const target = whole ? null : account.chars.find(c => c.id === id)
    if (!whole && !target) return
    const name = whole ? account.account : target.name
    mode = 'deletion'
    deletion = { name, whole, id: target?.id }
    const affected = whole ? account.chars : [target]
    const transfer = whole && account.successors
    const cancel = button('Abbrechen', 'back')
    let html = '<h2>' + (whole ? 'Konto löschen' : 'Figur löschen') + '</h2>' +
      '<div class="deletion-warning"><strong translate="no">' + esc(name) + '</strong><p>' +
      (whole
        ? 'Dein Konto und alle zugehörigen Figuren werden endgültig gelöscht. Du wirst auf allen Geräten abgemeldet.'
        : 'Nur diese Figur wird endgültig gelöscht. Dein Konto und deine anderen Figuren bleiben erhalten.') +
      '</p>' + (whole && affected.length
        ? '<ul>' + affected.map(c => '<li translate="no">' + esc(c.name) + '</li>').join('') + '</ul>'
        : '') + (affected.length ? '<p>Fortschritt, Inventar, Häuser samt Inhalt, Boote und Marktangebote gehen verloren.</p>' : '') +
      '<p>Auch der Wiederherstellungscode kann das nicht rückgängig machen.</p></div>'
    const blocked = affected.some(c => c.online)
      ? 'Wechsle mit allen betroffenen Figuren zuerst zur Figurenauswahl.'
      : transfer && !transfer.length
        ? 'Ernenne in der Weltverwaltung zuerst einen weiteren Admin für die Serverleitung.'
        : ''
    if (blocked) return layout(html + '<p>' + blocked + '</p>' + cancel)
    html += '<form id="deletion">' +
      (transfer ? '<label>Serverleitung übergeben an<select name="successor" required><option value="">Admin wählen</option>' +
        transfer.map(u => '<option translate="no" value="' + esc(u.id) + '">' + esc(u.name) + '</option>').join('') +
        '</select></label>' : '') +
      input('confirmation', whole ? 'Kontonamen genau eingeben' : 'Figurennamen genau eingeben',
        'autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24"') +
      input('currentPassword', 'Aktuelles Passwort',
        'type="password" minlength="12" maxlength="128" autocomplete="current-password"') +
      '<div class="deletion-actions">' + cancel + '<button type="submit">' +
      (whole ? 'Konto endgültig löschen' : 'Figur endgültig löschen') + '</button></div></form>'
    layout(html)
  }
  function create() {
    mode = 'create'
    layout(`<h2>Neue Figur</h2><form>
 ${input('character', 'Figurenname', 'minlength=3 maxlength=18 placeholder="Name in der Spielwelt" autocomplete=off')}
 ${atelier()}
 <button type="submit" class="primary">Figur erstellen</button>${button('Zurück', 'back')}</form>`)
    preview(root)
    q('#character').focus()
  }
  function admin(m) {
    mode = 'admin'
    const active = m.worldEvent
    const choices = (values,current,unit) => values.map(v =>
      '<option value="' + v + '"' + (current === v ? ' selected' : '') + '>' + v + ' ' + unit + '</option>').join('')
    const r = m.rules,
      check = (v) => (v ? 'checked' : '')
    layout(
      `<div class="topline"><h2>Weltverwaltung</h2>${button(world.open ? 'Schließen' : 'Zurück', 'back')}</div>
 <button type="button" data-gm-open>Figuren bearbeiten</button>
 ${button('Spawnpunkte bearbeiten', 'spawns')}
 <form id="rules"><div class="options">
 <label><input type="checkbox" name="pvp" ${check(r.pvp)}> PvP</label>
 <label><input type="checkbox" name="registration" ${check(r.registration)}> Registrierung</label>
 <label>Ertrag <select name="harvest">${[1, 2, 3, 4, 5].map((i) => '<option value="' + i + '" ' + (r.harvest === i ? 'selected' : '') + '>×' + i + '</option>').join('')}</select></label>
 <label>Wetter <select name="weather">${Object.entries(weatherNames)
   .map(
     ([k, v]) =>
       '<option value="' + k + '" ' + (k === r.weather ? 'selected' : '') + '>' + v + '</option>',
   )
   .join('')}</select></label>
 <label>Niederschlagsanteil <select name="precipitation">${choices(precipitationRates, r.precipitation ?? 20, '%')}</select></label>
 <label>Wetterintervall <select name="weatherInterval">${choices(weatherMinutes, r.weatherInterval ?? 2, 'min')}</select></label></div>
 <p>Bei wechselndem Wetter gilt der Anteil für Regen und Gewitter zusammen. Im Norden fällt stattdessen Schnee. Gleiche Wetterphasen können aufeinanderfolgen.</p>
 <button type="submit">Regeln speichern</button>${button('Sicherung erstellen', 'backup')}</form>
 <div class="topline"><b>Weltereignisse</b>${button(m.automaticEvents ? 'Automatik pausieren' : 'Automatik einschalten', 'automaticEvents', m.automaticEvents ? 'off' : 'on')}</div>
 <div class="options">${
   active
     ? '<strong>' +
       esc(events[active.kind].title) +
       ' · ' +
       (active.waves > 1
         ? 'Welle ' + active.wave + ' / ' + active.waves
         : active.total - active.points.length + ' / ' + active.total) +
       '</strong>' +
       button('Ereignis beenden', 'stopEvent', active.id)
     : Object.entries(events)
         .map(([k, e]) => button(e.title + ' starten', 'startEvent', k))
         .join('')
 }</div>
 ${agentPanel(m, esc, button)}
 <form id="announce"><input name="text" required maxlength="170" aria-label="Weltmeldung" placeholder="Nachricht an alle Spieler"><button type="submit">Senden</button></form>
 <div class="topline"><b>Konten · ${m.users.length}</b>${button('Aktualisieren', 'admin')}</div>
 ${m.users
   .map((u) => {
     const muted = u.mutedUntil === -1 || u.mutedUntil > Date.now()
     const muteTag =
       u.mutedUntil === -1
         ? ' · Stumm'
         : muted
           ? ' · Stumm (' + Math.max(1, Math.ceil((u.mutedUntil - Date.now()) / 60000)) + ' Min.)'
           : ''
     return `<div class="character"><div><strong>${esc(u.name)}</strong> ${u.id === m.founder ? '· Erster Admin' : u.admin ? '· Admin' : u.blocked ? '· Gesperrt' : ''}${muteTag}<small>${u.names.map(esc).join(', ') || 'Noch keine Figur'}</small><small class="sys">${u.online.length ? 'Online · ' + u.online.map(esc).join(', ') : ''}</small></div>${u.admin ? '' : (u.online.length ? button('Trennen', 'kick', u.id) : '') + button(muted ? 'Ton frei' : 'Stumm (1 Std.)', muted ? 'unmute' : 'mute', u.id) + button(u.blocked ? 'Freigeben' : 'Sperren', u.blocked ? 'unblock' : 'block', u.id)}${m.canPromote && !u.blocked && m.founder !== u.id ? button(u.admin ? 'Rolle entziehen' : 'Zum Admin ernennen', u.admin ? 'demote' : 'promote', u.id) : ''}</div>`
   })
   .join('')}`,
      true,
    )
  }
  let directory = document.querySelector('meta[name="game-directory"]')?.content
  function secret(payload) {
    if (busy || !key) return
    busy = true
    const btn = q('button[type=submit]')
    if (btn) btn.disabled = true
    transmit(sealAccountRequest({ ...payload, ...loginLanguage(), directory }, key))
  }
  root.oninput = (e) => {
    if (e.target.id === 'gate-enabled') return audio.mute(!e.target.checked)
    if (e.target.form?.classList.contains('traveller')) e.target.form.dataset.edited = 'true'
    if (e.target.name === 'profile' && e.target.form?.classList.contains('traveller'))
      for (const [k, v] of Object.entries(biases(e.target.value)))
        e.target.form.elements['pref-' + k].value = v
    if (mode === 'create' && e.target.name !== 'character') preview(root)
    if (mode === 'admin') q('#account-error').textContent = ''
  }
  root.onsubmit = (e) => {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.target))
    if (e.target.classList.contains('traveller')) return transmit(agentInput(e.target, values))
    if (e.target.id === 'deletion' && mode === 'deletion' && deletion) {
      if (busy) return
      const { name, whole, id } = deletion
      if (values.confirmation !== name) return error('Gib den angezeigten Namen genau ein.')
      const question = whole ? 'Konto und alle Figuren unwiderruflich löschen?' : 'Diese Figur unwiderruflich löschen?'
      const successor = whole && account.successors?.find(u => u.id === values.successor)
      const transfer = successor ? '\n' + t('Serverleitung übergeben an') + ' ' + successor.name : ''
      e.target.elements.currentPassword.value = ''
      if (!window.confirm(t(question) + '\n' + name + transfer)) return
      q('#account-error').textContent = ''
      return secret({
        op: whole ? 'deleteAccount' : 'deleteCharacter',
        id,
        ticket: account.deletionTicket,
        confirmation: values.confirmation,
        password: values.currentPassword,
        successor: values.successor,
      })
    }
    if (e.target.id === 'activate') return secret({ op: 'activate', code: values.code.trim() })
    if (e.target.id === 'new-recovery') return secret({ op: 'newRecovery', password: values.currentPassword })
    if (e.target.id === 'rules')
      return transmit({
        op: 'admin',
        action: 'rules',
        registration: !!values.registration,
        pvp: !!values.pvp,
        harvest: Number(values.harvest),
        weather: values.weather,
        precipitation: Number(values.precipitation),
        weatherInterval: Number(values.weatherInterval),
      })
    if (e.target.id === 'announce')
      return transmit({ op: 'admin', action: 'announce', text: values.text })
    if (mode === 'create') return transmit({ op: 'create', name: values.character, ...readLook(root) })
    if ((mode === 'register' || mode === 'resetPassword') && values.password !== values.repeat)
      return error('Die Passwörter stimmen nicht überein.')
    if (mode === 'resetPassword')
      return secret({
        op: 'resetPassword',
        name: values.user.trim(),
        code: values.code.trim(),
        password: values.password,
      })
    const legacy = Object.keys(localStorage)
      .filter((k) => k.startsWith('eichenwacht:token:'))
      .map((k) => localStorage.getItem(k))
      .filter((v) => /^[a-f0-9]{64}$/.test(v))
      .slice(0, 40)
    const remember = e.target.querySelector('input[name="remember"]')?.checked === true
    if (!remember) saveRememberToken(null)
    secret({ op: mode, name: values.user.trim(), password: values.password, remember, legacy, invite: values.invite?.trim().toUpperCase() })
  }
  root.onclick = (e) => {
    const b = e.target.closest('button[data-do]')
    if (!b || busy) return
    const { do: op, id } = b.dataset
    if (op.startsWith('reward-')) {
      const action = op.slice(7)
      if (['qr','copy','share'].includes(action)) return shareLink(action)
      reopen = true
      return transmit({op:'community', action, id, title:b.parentElement.querySelector('select')?.value})
    }
    if (op === 'knowledge') return transmit({ op, action: id })
    if (['agentDraft', 'applyDraft', 'discardDraft'].includes(op)) {
      q('#account-error').textContent = ''
      return drafts.click(b)
    }
    if (op === 'admin' && mode === 'admin' && q('.traveller[data-edited]')) {
      if (!confirm('Ungespeicherte Eingaben zu KI-Figuren verwerfen und neu laden?')) return
      for (const form of root.querySelectorAll('.traveller')) delete form.dataset.edited
    }
    if (op === 'nextMusic') {
      if (!audio.levels.music) audio.volume('music', 0.43)
      audio.start()
      return audio.nextSong()
    }
    if (op === 'playSound') {
      if (!Object.values(audio.levels).some(Boolean)) audio.reset()
      return audio.test()
    }
    if (op === 'register' || op === 'login' || op === 'resetPassword') return auth(op)
    if (op === 'copyRecovery') {
      navigator.clipboard?.writeText(shownRecovery).catch(() => {})
      b.textContent = 'Kopiert ✓'
      return
    }
    if (op === 'dismissRecovery') {
      shownRecovery = ''
      return roster()
    }
    if (
      ['promote', 'demote'].includes(op) &&
      !confirm(
        b.closest('.character').querySelector('strong').textContent +
          (op === 'promote'
            ? ' vollen Zugriff auf die Weltverwaltung erteilen?'
            : ' die Adminrolle entziehen?'),
      )
    )
      return
    if (op === 'stopEvent' && !confirm('Weltereignis für alle ohne Abschlussbelohnung beenden?')) return
    if (mode === 'roster' && (op === 'removeCharacter' || op === 'removeAccount'))
      return deletionForm(op === 'removeAccount', id)
    if (op === 'new') return create()
    if (op === 'back') return world.open ? closeWorld() : transmit({ op: 'roster' })
    if (op === 'takeover') {
      const current = account?.chars.find((c) => c.id === id && c.online)
      if (!current || !confirm(current.name + ' hier weiterspielen? Das andere Gerät wird abgemeldet.')) return
      return transmit({ op: 'select', id, takeover: true, proof: updates.proof() })
    }
    if (op === 'select') return transmit({ op, id, proof: updates.proof() })
    if (op === 'logout') {
      const token = loadRememberToken()
      saveRememberToken(null)
      return transmit({ op, token })
    }
    if (op === 'import') return transmit({ op, id })
    if (
      ['kick', 'block', 'mute'].includes(op) &&
      !confirm(
        'Dieses Konto wirklich ' +
          (op === 'kick' ? 'trennen' : op === 'mute' ? 'für 1 Stunde stummschalten' : 'sperren') +
          '?',
      )
    )
      return
    transmit({ op: 'admin', action: op === 'admin' ? 'list' : op, id, ...(op === 'mute' ? { minutes: 60 } : {}) })
  }
  return {
    openWorld, closeWorld,
    get managing() { return world.open },
    disconnect() {
      closeWorld(false)
      playing = false
      connected = false
      busy = false
      account = null
      key = null
      leave()
      layout('<p>Verbindung unterbrochen. Neuer Versuch …</p>')
    },
    handle(m) {
      updates.observe(m)
      if (m.state) playing = true
      if (m.logout || m.roster) {
        closeWorld(false)
        playing = false
      }
      if (playing && !world.open && (m.adminState || m.adminOK || m.spawnState || m.agentDraft)) return true
      if (m.knowledgeAccess) {
        const field = q('#knowledge-code')
        if (field) {
          field.textContent = m.code || t('KI-Zugang widerrufen.')
          if (m.code) setTimeout(() => { if (field.textContent === m.code) field.textContent = '' }, 600000)
        }
        return true
      }
      if (Number.isInteger(m.population)) {
        online = m.population
        const n = root.querySelector('[data-online]')
        if (n) n.textContent = online
        return true
      }
      if (m.challenge) {
        if (updates.changed(m.build)) return true
        key = Uint8Array.from(atob(m.challenge), (c) => c.charCodeAt(0))
        online = m.total
        registration = m.registration
        if (!connected) {
          connected = true
          const token = updates.take()
          const remembered = !token && !invite && loadRememberToken()
          auth(invite && registration ? 'register' : 'login')
          if (token) secret({ op: 'resume', token, proof: updates.proof() })
          else if (remembered) {
            const legacy = Object.keys(localStorage)
              .filter((k) => k.startsWith('eichenwacht:token:'))
              .map((k) => localStorage.getItem(k))
              .filter((v) => /^[a-f0-9]{64}$/.test(v))
              .slice(0, 40)
            secret({ op: 'remember', token: remembered, legacy })
          }
        }
        return true
      }
      if (m.rememberInvalid) {
        saveRememberToken(null)
        busy = false
        const submit = q('button[type=submit]')
        if (submit) submit.disabled = false
        return true
      }
      if (m.inviteError || m.communityError) {
        reopen = false
        error(word(m.inviteError?'bad':'error'))
        return true
      }
      if (m.rested) {
        const c = account?.chars.find(c => c.id === m.rested)
        if (c?.away) {
          c.away = false
          if (mode === 'roster') roster()
        }
        return true
      }
      if (m.accountError) {
        error(m.accountError)
        return true
      }
      if (m.logout) {
        directory = undefined
        if (m.deleted) saveRememberToken(null)
        deletion = null
        leave()
        busy = false
        auth('login', m.reason)
        return true
      }
      if (m.roster) {
        if (invite) {
          invite = ''
          history.replaceState(null,'',location.pathname+location.search)
        }
        busy = false
        leave()
        account = m
        online = m.online
        if (m.rememberToken) saveRememberToken(m.rememberToken)
        if (m.recoveryCode) shownRecovery = m.recoveryCode
        const removed = deletion?.id && !m.chars.some(c => c.id === deletion.id)
        roster()
        if (removed) q('.topline').insertAdjacentHTML('afterend', '<p role="status">Die Figur wurde gelöscht.</p>')
        if (m.asleep && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          root.animate(
            [
              { clipPath: 'inset(49.9% 0 round 50%)', opacity: 0 },
              { clipPath: 'inset(0 round 0%)', opacity: 1 },
            ],
            { duration: 760, easing: 'ease-out' },
          )
        return true
      }
      if (Object.hasOwn(m, 'role')) {
        if (account) {
          account.admin = m.role
          if (!m.role) closeWorld(false)
          account.bootstrap = false
          if (root.style.display === 'none') return true
          if (mode === 'roster' || (!m.role && ['admin', 'spawns'].includes(mode))) roster()
        }
        return true
      }
      if (m.spawnState) {
        const area = q('#spawn-area')?.selectedIndex || 0
        mode = 'spawns'
        layout('<div id="editor"></div>', true)
        editor(root, m.spawnState, transmit, m.changed, area)
        if (m.changed) q('#account-error').textContent = 'Gespeichert.'
        return true
      }
      if (m.agentDraft) {
        drafts.receive(m.agentDraft)
        return true
      }
      if (m.adminOK) {
        q('#account-error').textContent = 'Gespeichert.'
        return true
      }
      if (m.recoveryResult) {
        busy = false
        if (m.recoveryResult.hasRecovery && account) account.hasRecovery = true
        if (m.recoveryResult.code) ingameRecovery = { code: m.recoveryResult.code, error: '' }
        else if (m.recoveryResult.error) ingameRecovery = { code: '', error: m.recoveryResult.error }
        renderIngameRecovery()
        return true
      }
      if (m.adminState) {
        if (
          mode === 'admin' &&
          (q('form:focus-within') || q('.traveller[data-edited]')) &&
          q('#account-error')?.textContent !== 'Gespeichert.'
        )
          return true
        const ok = q('#account-error')?.textContent === t('Gespeichert.')
        admin(m)
        if (ok) q('#account-error').textContent = 'Gespeichert.'
        return true
      }
      return false
    },
    recoveryControls(el) {
      ingameRecoveryEl = el
      renderIngameRecovery()
    },
  }
}
