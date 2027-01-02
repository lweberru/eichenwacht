import { skyCommand, skyPreview, skyUpdate, climateAdmin } from './climateAdmin.js'
import { communityPanel, gift, shareLink, word } from './community.js'
import { sealAccountRequest } from './accountRequest.js'
import { learningPanel } from './learningPanel.js'
import { language, languagePicker, loginLanguage, t, confirmText } from './i18n.js'
import { adminShell, markPage, adminContent, combatMode } from './admin.js'
import { agentInput, biases, draftControls } from './agents.js'
import { watchRelease } from './updates.js'
import { atelier, rollLook, readLook, preview, portrait } from './wardrobe.js'
import { editor } from './editor.js'
import { colors } from './world.js'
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
export function gate(transmit, leave, audio, gm, icon) {
  const updates = watchRelease()
  const drafts = draftControls(transmit)
  const world = document.querySelector('#world-admin')
  let playing = false
  // Use the same forms, confirmations and draft handlers in both contexts.
  let page, data, selected, filter, creating, saved, submitting
  let arenaRefresh
  const dirty = () => q('form[data-edited]')
  const discard = () => confirmText('Ungespeicherte Eingaben verwerfen?')
  function openWorld(section = 'overview', fromChat = false) {
    if (!account?.admin || world.open) return
    world.append(root)
    mode = root.dataset.stage = 'admin'
    root.style.display = 'grid'
    root.innerHTML = adminShell(icon, crest)
    filter = ''
    world.showModal()
    switchPage(section, undefined, fromChat)
  }
  function closeWorld(notify = true) {
    if (!world.open) return
    gm.close()
    world.close()
    root.style.display = 'none'
    root.replaceChildren()
    world.before(root)
    drafts.reset()
    data = page = selected = creating = saved = submitting = undefined
    mode = playing ? 'play' : 'roster'
    if (notify) {
      transmit({ op: 'admin', action: 'close' })
      if (!playing) transmit({op:'roster'})
    }
  }
  world.oncancel = async (e) => {
    e.preventDefault()
    if (!dirty() || await discard()) closeWorld()
  }
  function filterUsers() {
    for (const row of root.querySelectorAll('[data-search]'))
      row.hidden = !row.dataset.search.includes(filter.toLowerCase().trim())
  }
  function drawAgent(form) {
    form.querySelector('[data-do=rollLook]').disabled = !form.querySelector('.cuts option[value=auto]:checked')
    preview(form, data.agents.find(a => a.id === form.dataset.agent)?.outfit || 0)
  }
  function updateHabits(selected) {
    q('#combat-mode').innerHTML = combatMode(data.combatAI, button, data.monsterAI, data.worldExperience, selected)
  }
  function paintAdmin() {
    const holder = q('#admin-content')
    drafts.reset()
    q('[form=agent-profile]')?.remove()
    if (page==='climate') {
      const area=q('#sky-auto')?.elements.region.value || 'wood'
      const scope=q('#sky-live')?.elements.scope.value || area
      const showEvents=q('#event-weather')?.open
      holder.innerHTML=climateAdmin(data.climate,area,scope)
      if (showEvents) q('#event-weather').open=true
      return skyPreview(holder,data.climate)
    }
    holder.innerHTML = adminContent(page,data,{esc,button,icon,atelier,selected,filter})
    clearTimeout(arenaRefresh)
    if(page==='arena' && ['pending','travel'].includes(data.leagueAgents?.result)){
      arenaRefresh=setTimeout(()=>{
        if(world.open && page==='arena' && !dirty()) transmit({op:'admin',action:'list'})
      },data.leagueAgents.result==='pending'?2400:5000)
    }
    if (page === 'users') filterUsers()
    if (page === 'agents') {
      q('.admin-heading').append(q('[form=agent-profile]'))
      selected = q('#agent-choice').value
      drawAgent(q('.traveller'))
    }
  }
  async function switchPage(next, target, fromChat = false) {
    if (dirty() && !await discard()) {
      q('#admin-page').value = page
      return
    }
    const refresh = !data || page === 'spawns' || page === 'figures' || page === next
    page = next
    if (page === 'agents' && target) selected = target
    gm.close()
    drafts.reset()
    q('[form=agent-profile]')?.remove()
    markPage(root,page)
    const holder = q('#admin-content')
    holder.scrollTop = 0
    holder.textContent = '…'
    q('#account-error').textContent = ''
    if (page === 'figures') return gm.mount(holder, target, fromChat)
    if (page === 'spawns') return transmit({op:'admin',action:'spawns'})
    if (refresh) return transmit({op:'admin',action:'list'})
    paintAdmin()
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
    const gameOnly = document.querySelector('meta[name="game-only"]')?.content
    root.dataset.stage = mode
    root.style.display = 'flex'
    root.innerHTML = `<div class="entry ${wide ? 'wide' : ''}"><div class="brand">${crest}<h1>Eichenwacht</h1></div>
 <div class="pane">${languagePicker()}${inner}<div id="account-error" role="alert"></div></div>
 <div class="sound-strip"><label class="remember-check gate-volume"><input type="checkbox" id="gate-enabled">${t('Ton an')}</label>${button('Spielton starten', 'playSound')}${button('Nächstes Stück', 'nextMusic')}<span role="status" id="gate-sound"></span></div>
 <div class="world-status"><i></i>Lichtfurt &nbsp; · &nbsp; <span data-online>${online}</span> online</div><div class="legal">${gameOnly ? '' : '<a href="/">Startseite</a> · '}${gameOnly === 'compact' ? '' : '<a href="/handbuch">Handbuch</a> · '}<a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a> · <a href="https://github.com/lweberru/eichenwacht/blob/main/LICENSE.md" target="_blank" rel="noopener noreferrer">Lizenz</a> · <a href="https://github.com/lweberru/eichenwacht/blob/main/THIRD_PARTY.md" target="_blank" rel="noopener noreferrer">Drittanbieter</a></div></div>`
    soundButton()
    root.scrollTop = 0
  }
  function error(text) {
    const message = q('#change-password button:disabled') && q('#password-result')
    if (message) {
      message.textContent = t(text)
      q('#change-password button').disabled = false
    } else if (q('#account-error')) q('#account-error').textContent = text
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
  function learningQuestion() {
    const state=account?.learning
    const content=state && learningPanel(state,language(),true)
    if(!content) return
    const dialog=document.createElement('dialog')
    dialog.className='learning-question'
    dialog.setAttribute('aria-labelledby','learning-question')
    dialog.setAttribute('translate','no')
    dialog.innerHTML=languagePicker()+content
    root.append(dialog)
    dialog.onclose=()=>{
      dialog.remove()
      q('.learning-panel summary')?.focus({preventScroll:true})
    }
    dialog.showModal()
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
    html += learningPanel(a.learning,language())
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
    // Closed details still expose their inputs to browser password managers.
    html += '<details class="recovery-panel" id="account-protection"><summary>Kontoschutz · Passwort ändern</summary>' +
      (a.hasRecovery ? '' : '<small>Wiederherstellungscode einrichten (empfohlen)</small>') + '<div></div></details>'
    const protection = () =>
      '<form id="change-password"><p>Andere Sitzungen werden beendet. Gespeicherte Anmeldungen verfallen. Dein Wiederherstellungscode bleibt gültig.</p>' +
      '<input type="hidden" name="username" autocomplete="username" value="' + esc(a.account) + '">' +
      input('oldPassword', 'Aktuelles Passwort', 'type="password" minlength="12" maxlength="128" autocomplete="current-password"') +
      input('password', 'Neues Passwort', 'type="password" minlength="12" maxlength="128" autocomplete="new-password" placeholder="Mindestens 12 Zeichen"') +
      input('repeat', 'Passwort bestätigen', 'type="password" minlength="12" maxlength="128" autocomplete="new-password"') +
      '<button type="submit">Passwort ändern</button><span id="password-result" role="status"></span></form><hr><h3>' +
      (a.hasRecovery ? 'Wiederherstellungscode aktiv' : 'Wiederherstellungscode einrichten (empfohlen)') +
      '</h3><p>' +
      (a.hasRecovery
        ? 'Aus Sicherheitsgründen wird ein bestehender Code nie im Klartext gespeichert. Du kannst mit deinem Passwort jederzeit einen neuen Code erzeugen (der vorherige wird dadurch ungültig).'
        : 'Dein Konto hat noch keinen Wiederherstellungscode. Gib dein aktuelles Passwort ein, um jetzt deinen persönlichen Code zu erstellen und sicher zu notieren.') +
      '</p><form id="new-recovery">' +
      input('currentPassword', 'Aktuelles Passwort', 'type="password" minlength="12" maxlength="128" autocomplete="current-password"') +
      '<button type="submit">' +
      (a.hasRecovery ? 'Neuen Code erzeugen' : 'Wiederherstellungscode erstellen') +
      '</button></form>'
    html += '<details class="deletion-menu"><summary>Figur oder Konto löschen</summary>'
    for (const c of a.chars)
      html += '<div><b translate="no">' + esc(c.name) + '</b>' + button('Figur löschen', 'removeCharacter', c.id) + '</div>'
    html += '<div><b translate="no">' + esc(a.account) + '</b>' + button('Konto löschen', 'removeAccount') + '</div></details>'
    if (a.bootstrap)
      html += '<details id="server-setup"><summary>Serververwaltung einrichten</summary><div></div></details>'
    const activation = () =>
        '<p>Nur für den Serverbetreiber. Gib den einmaligen Code aus der Datei world.json.admin-code im Datenordner ein.</p><form id="activate">' +
        input('code', 'Einrichtungscode', 'type="password" autocomplete="off"') +
        '<button type="submit">Admin aktivieren</button></form>'
    layout(html)
    for (const [id, content] of [['#account-protection', protection], ['#server-setup', activation]]) {
      const details = q(id)
      if (!details) continue
      details.ontoggle = () => {
        const hint = details.querySelector('small')
        if (hint) hint.hidden = details.open
        details.querySelector('div').innerHTML = details.open ? content() : ''
      }
    }
    learningQuestion()
    if(a.learning) a.learning.ask=false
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
  let directory = document.querySelector('meta[name="game-directory"]')?.content
  function secret(payload, submit) {
    if (busy || !key) return
    busy = true
    const btn = submit || q('button[type=submit]')
    if (btn) btn.disabled = true
    transmit(sealAccountRequest({ ...payload, ...loginLanguage(), directory }, key))
  }
  async function selectAgent(id) {
    if (dirty() && !await discard()) {
      q('#agent-choice').value = selected
      return
    }
    selected = id
    q('#account-error').textContent = ''
    paintAdmin()
  }
  async function editSkyRegion(region) {
    const current=q('#sky-settings').dataset.region
    const auto=q('#sky-auto')
    if (region===current) {
      q('#sky-live').elements.scope.value=region
      return skyPreview(root,data.climate)
    }
    if (auto.dataset.profile && !await confirmText('Ungespeicherte Eingaben verwerfen?')) {
      auto.elements.region.value=current
      return
    }
    delete auto.dataset.profile
    if (!auto.dataset.global) delete auto.dataset.edited
    skyPreview(root,data.climate,region)
  }
  root.oninput = (e) => {
    if (e.target.closest('#gm')) return
    if (e.target.form === submitting) submitting = null
    if (e.target.id === 'admin-page') return switchPage(e.target.value)
    if (e.target.id === 'habit-region') {
      const roads = q('#road-history')?.open
      updateHabits(e.target.value)
      q('#local-history').open = true
      q('#road-history').open = !!roads
      q('#habit-region')?.focus({preventScroll:true})
      return
    }
    if (e.target.closest('.climate-admin')) {
      if (e.target.form.id==='sky-events') {
        e.target.closest('.sky-event').dataset.edited='true'
        e.target.form.dataset.edited='true'
        e.target.form.querySelector('button').disabled=false
        return
      }
      if (e.target.name==='region') return editSkyRegion(e.target.value)
      if (e.target.form.id==='sky-auto')
        e.target.form.dataset[e.target.closest('#sky-settings')?'profile':'global']='true'
      e.target.form.dataset.edited='true'
      if (+e.target.value && ['rain','snow'].includes(e.target.name))
        e.target.form.elements[e.target.name==='rain'?'snow':'rain'].value='0'
      return skyPreview(root,data.climate)
    }
    if (e.target.id === 'agent-choice') return selectAgent(e.target.value)
    if (e.target.id === 'account-filter') {
      filter = e.target.value
      return filterUsers()
    }
    if (e.target.form?.classList.contains('magic-balance') || ['rules','announce','league-settings'].includes(e.target.form?.id)) e.target.form.dataset.edited = 'true'
    if (e.target.matches('.agent-appearance select, .agent-appearance input')) {
      rollLook(e.target.form,e.target)
      drawAgent(e.target.form)
    }
    if (e.target.id === 'gate-enabled') return audio.mute(!e.target.checked)
    if (e.target.form?.classList.contains('traveller')) e.target.form.dataset.edited = 'true'
    if (e.target.name === 'profile' && e.target.form?.classList.contains('traveller'))
      for (const [k, v] of Object.entries(biases(e.target.value)))
        e.target.form.elements['pref-' + k].value = v
    if (mode === 'create' && e.target.name !== 'character') preview(root)
    if (mode === 'admin') q('#account-error').textContent = ''
  }
  root.onsubmit = async (e) => {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.target))
    if (world.open) submitting = e.target
    if (e.target.classList.contains('traveller')) {
      creating = e.target.dataset.agent ? null : values.name.trim().replace(/ +/g,' ').normalize('NFC')
      return transmit(agentInput(e.target, values, readLook(e.target)))
    }
    if (e.target.id === 'deletion' && mode === 'deletion' && deletion) {
      if (busy) return
      const { name, whole, id } = deletion
      if (values.confirmation !== name) return error('Gib den angezeigten Namen genau ein.')
      const question = whole ? 'Konto und alle Figuren unwiderruflich löschen?' : 'Diese Figur unwiderruflich löschen?'
      const successor = whole && account.successors?.find(u => u.id === values.successor)
      const transfer = successor ? '\n' + t('Serverleitung übergeben an') + ' ' + successor.name : ''
      e.target.elements.currentPassword.value = ''
      if (!await confirmText(t(question) + '\n' + name + transfer) || mode !== 'deletion' || deletion?.id !== id) return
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
    if (e.target.id === 'change-password') {
      if (busy) return
      const msg = q('#password-result')
      if (values.password !== values.repeat) {
        msg.textContent = t('Die Passwörter stimmen nicht überein.')
        return
      }
      msg.textContent = ''
      e.target.reset()
      return secret({ op: 'changePassword', currentPassword: values.oldPassword, password: values.password },
        e.target.querySelector('button'))
    }
    if (e.target.id === 'new-recovery') return secret({ op: 'newRecovery', password: values.currentPassword })
    if(e.target.classList.contains('magic-balance')){
      const {id,revision}=e.target.dataset
      return transmit({op:'admin',action:'spellBalance',id,revision:Number(revision),reset:!!e.submitter?.dataset.reset,
        values:Object.fromEntries(Object.entries(values).map(([k,v])=>[k,Number(v)]))})
    }
    if (e.target.id==='league-settings')
      return transmit({op:'admin',action:'leagueActivity',settings:Object.fromEntries(
        Object.entries(values).map(([k,v])=>[k,Number(v)]))})
    if (e.target.id==='sky-events') {
      submitting.dataset.command='events'
      return transmit(skyCommand(e.target,'events'))
    }
    if (e.target.id==='sky-auto' || e.target.id==='sky-live') {
      submitting.dataset.command=e.target.id==='sky-auto'?'configure':'start'
      return transmit(skyCommand(e.target,submitting.dataset.command))
    }
    if (e.target.id === 'rules')
      return transmit({
        op: 'admin',
        action: 'rules',
        registration: !!values.registration,
        pvp: !!values.pvp,
        harvest: Number(values.harvest),
        weather: data.rules.weather,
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
  document.addEventListener('ew-language', () => {
    const panel = root.querySelector('.learning-panel')
    if (panel && account?.learning) {
      const open=panel.open
      panel.outerHTML=learningPanel(account.learning,language())
      q('.learning-panel').open=open
      const dialog=q('.learning-question[open]')
      if(dialog)dialog.innerHTML=languagePicker()+learningPanel({...account.learning,ask:true},language(),true)
    }
  })
  root.onclick = async (e) => {
    const b = e.target.closest('button[data-do]')
    if (!b || busy) return
    const { do: op, id } = b.dataset
    if (op==='regionSky') {
      return editSkyRegion(id)
    }
    if (['stopSky','resumeSky','resetSky'].includes(op)) {
      submitting=b.form
      submitting.dataset.command={stopSky:'stop',resumeSky:'resume',resetSky:'reset'}[op]
      return transmit(skyCommand(b.form,submitting.dataset.command))
    }
    if (op === 'learning' && account?.learning) {
      q('.learning-question[open]')?.close()
      if(id==='later') return
      const {version,revision} = account.learning
      const enabled = id === 'accept'
      busy = true
      return transmit({op,version,revision,enabled,adult:enabled})
    }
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
    if (op === 'admin') return openWorld()
    if (op === 'leagueTry' && dirty()) return void (q('#account-error').textContent=t('Ungespeicherte Änderungen'))
    if (op === 'eventWeather') {
      switchPage('climate')
      if (q('#event-weather')) {
        q('#event-weather').open=true
        q('#event-weather').scrollIntoView({block:'start'})
      }
      return
    }
    if (op === 'section') return switchPage(id)
    if (op === 'refresh') return switchPage(page)
    if (op === 'editHero') return switchPage('figures',id)
    if (op === 'editAgent') return switchPage('agents',id)
    if (op === 'newAgent') return selectAgent('new')
    if (op === 'rollLook') {
      submitting = null
      q('#account-error').textContent = ''
      rollLook(b.form)
      b.form.dataset.edited = 'true'
      return drawAgent(b.form)
    }
    if (world.open && op === 'back') {
      if (!dirty() || await discard()) closeWorld()
      return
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
      !await confirmText(
        b.closest('.character').querySelector('strong').textContent +
          (op === 'promote'
            ? ' vollen Zugriff auf die Weltverwaltung erteilen?'
            : ' die Adminrolle entziehen?'),
      )
    )
      return
    if (op === 'modelSelect' || op === 'modelFreeze') {
      const revision = b.closest('#combat-packages')?.dataset.revision
      const title = b.closest('.topline')?.querySelector('b')?.textContent
      const prompt = op === 'modelSelect' ? 'Für die ganze Welt zu ' + title + ' wechseln?' :
        id === 'on' ? 'Modellwechsel für diese Welt sperren?' : 'Modellwechsel wieder erlauben?'
      if (!revision || !await confirmText(prompt)) return
      return transmit({ op:'admin', action:op, id, revision })
    }
    if (op === 'startBoss' && !await confirmText(t('Weltboss für alle rufen?') + '\n' + b.textContent)) return
    if (op === 'stopEvent' && !await confirmText('Weltereignis für alle ohne Abschlussbelohnung beenden?')) return
    if (mode === 'roster' && (op === 'removeCharacter' || op === 'removeAccount'))
      return deletionForm(op === 'removeAccount', id)
    if (op === 'new') return create()
    if (op === 'back') return transmit({ op: 'roster' })
    if (op === 'takeover') {
      const current = account?.chars.find((c) => c.id === id && c.online)
      if (!current || !await confirmText(current.name + ' hier weiterspielen? Das andere Gerät wird abgemeldet.')) return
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
      !await confirmText(
        'Dieses Konto wirklich ' +
          (op === 'kick' ? 'trennen' : op === 'mute' ? 'für 1 Stunde stummschalten' : 'sperren') +
          '?',
      )
    )
      return
    if (op === 'startEvent') return transmit({ op:'admin', action:op, id,
      grade:Number(document.querySelector('#event-grade')?.value) || undefined,
      elite:document.querySelector('#event-elite')?.checked })
    transmit({ op: 'admin', action: op, id, ...(op === 'mute' ? { minutes: 60 } : {}) })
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
      if (!world.open && (m.adminState || m.adminOK || m.spawnState || m.agentDraft)) return true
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
      if (m.passwordChanged) {
        busy = false
        saveRememberToken(null)
        const form = q('#change-password')
        if (form) {
          form.reset()
          form.querySelector('button').disabled = false
          q('#password-result').textContent = t('Passwort geändert.')
        } else error('Passwort geändert.')
        return true
      }
      if (m.accountError) {
        submitting = creating = null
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
          if (!m.role && world.open) {
            closeWorld(false)
            if (!playing) {
              roster()
              return true
            }
          }
          account.bootstrap = false
          if (root.style.display === 'none') return true
          if (mode === 'roster') roster()
        }
        return true
      }
      if (m.spawnState) {
        if (page !== 'spawns') return true
        const area = q('#spawn-area')?.selectedIndex || 0
        q('#admin-content').innerHTML = '<div id="editor"></div>'
        editor(root, m.spawnState, transmit, m.changed, area)
        if (m.changed) q('#account-error').textContent = 'Gespeichert.'
        return true
      }
      if (m.agentDraft) {
        drafts.receive(m.agentDraft)
        return true
      }
      if (m.adminOK) {
        const message={events:'Wetter gespeichert.',start:'Wetter aktiv.',configure:'Wetter gespeichert.',stop:'Wetter gestoppt.',
          resume:'Wettersteuerung zurückgesetzt.',reset:'Wettersteuerung zurückgesetzt.'}[submitting?.dataset.command]
        if (submitting) {
          if (submitting.id==='sky-events') {
            for (const row of submitting.querySelectorAll('[data-edited]')) delete row.dataset.edited
            submitting.querySelector('button').disabled=true
          }
          delete submitting.dataset.edited
          delete submitting.dataset.profile
          delete submitting.dataset.global
        }
        submitting = null
        saved = page
        q('#account-error').textContent = message ? t(message) : 'Gespeichert.'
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
        data = m
        if (creating && saved === 'agents') selected = m.agents.find(a => a.name === creating)?.id
        if (saved) creating = null
        const selectedArea = page === 'rules' && q('#habit-region')?.value
        const opened = page === 'rules' ? ['local-history','road-history','combat-packages','magic-settings'].filter(id => q('#'+id)?.open) : []
        const update = saved === page && !dirty()
        saved = null
        if (page==='climate' && q('#sky-live') && !update) {
          skyUpdate(root,data.climate)
          return true
        }
        if (!['figures','spawns'].includes(page) &&
            (update || (!dirty() && !q('form:focus-within, #account-filter:focus, .traveller'))))
          paintAdmin()
        else if (page === 'rules' && q('#combat-mode')) updateHabits()
        if (selectedArea && q('#combat-mode')) updateHabits(selectedArea)
        for (const id of opened) {
          const panel = q('#'+id)
          if (panel) panel.open = true
        }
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
