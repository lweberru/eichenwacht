import { options as appearanceFields } from './appearance.js'
import { catalog, groups } from './progression.js'

export const storyLimit = 1800
export const inspirationLimit = 200
export const ethics = { good: 'Gut', neutral: 'Neutral', evil: 'Böse' }
export const traits = {
  courage: 'Mut', helpful: 'Hilfsbereitschaft', greed: 'Gier', loyalty: 'Loyalität',
  ambition: 'Ehrgeiz', social: 'Geselligkeit', grudge: 'Nachtragendheit',
  curiosity: 'Neugier', patience: 'Geduld', risk: 'Risikobereitschaft',
}
export const profiles = {
  explorer: ['Entdecker', 'map track swim climb ride hide stealth locks'],
  gatherer: ['Sammler', 'wood fish ore herb tame lore vet firemaking cooking'],
  hunter: ['Jäger', 'archery blade crossbow tactics anatomy parry armoring heal'],
  maker: ['Handwerker', 'smith fletcher craft alchemy tailoring inscription tinker trade'],
  mage: ['Magier', 'magic focus meditation spirit resist evaluate heal music discord peace'],
}
export function biases(profile) {
  const preferred = profiles[profile][1].split(' ')
  return Object.fromEntries(Object.keys(catalog).map((k) => [k, preferred.includes(k) ? 5 : 2]))
}
function dialogueStatus(d) {
  const result = {done:'Handlung begonnen',declined:'Abgelehnt',changed:'Lage geändert',talk:'Gespräch',suggest:'Vorschlag',
    clarify:'Rückfrage',silent:'Enthaltung',error:'Keine gültige Antwort'}
  const goal = {follow:'Begleiten',meet:'Treffpunkt',wait:'Warten',untilWave:'Wellenpause',rest:'Rast',cancel:'Abbruch',invite:'Einladung',
    apply:'Beitritt',hunt:'Jagd',camp:'Orklager',event:'Ereignis',boss:'Weltboss',heal:'Heilung',healer:'Heilerrolle',
    tank:'Schutzrolle',damage:'Schadensrolle',wood:'Holz',fish:'Fischen',ore:'Erz',herb:'Kräuter'}
  return ['Freie Gespräche', {team:'Team',region:'Region',guild:'Gilde'}[d.channel],
    result[d.result],goal[d.action],d.ms+' ms',d.remaining && d.remaining+' Etappen',
    d.count+' Entscheidungen',d.actions+' Zusagen',d.errors+' Ausfälle'].filter(Boolean).join(' · ')
}

export function agentPanel(state, esc, button, selected, atelier = () => '') {
  const agent = state.agents.find(a => a.id === selected) || (selected !== 'new' && state.agents[0])
  const active = state.agents.filter(a => a.enabled).length
  const options = (set, v) =>
    Object.entries(set)
      .map(
        ([k, name]) =>
          '<option value="' + k + '" ' + (v === k ? 'selected' : '') + '>' + name + '</option>',
      )
      .join('')
  const form = (a) => `
 <form id="agent-profile" class="traveller" data-agent="${esc(a.id || '')}">
 <div class="agent-basics"><div>
 <label>Figurenname<input name="name" required minlength="3" maxlength="18" value="${esc(a.name || '')}" placeholder="z. B. Enno"></label>
 <div class="agent-grid">
 <label>Gesinnung<select name="ethic">${options(ethics, a.ethic)}</select></label>
 <label>Vorlage<select name="profile">${options(Object.fromEntries(Object.entries(profiles).map(([k, v]) => [k, v[0]])), a.profile)}</select></label>
 <label>Spielen (Min.)<input type="number" required min="1" max="1440" name="play" value="${a.play}"></label>
 <label>Schlafen (Min.)<input type="number" required min="1" max="1440" name="sleep" value="${a.sleep}"></label>
 </div>
 </div><div class="agent-appearance">
 ${atelier(a, true)}
 <button type="button" data-do="rollLook">Zufallsfelder neu würfeln</button>
 </div></div>
 <section class="biographer" data-character="${esc(a.name || '')}">
 ${
   state.canDraft
     ? `<label>Stichworte für die KI (optional)<input name="hint" autocomplete="off" maxlength="${inspirationLimit}" placeholder="Z. B. Geigenbauerin aus Dornhafen"></label>
 <button type="button" data-do="agentDraft">✦ KI-Entwurf erstellen</button>
 <small>Aus Name, Gesinnung, Vorlage und Stichworten entstehen Geschichte und Neigungen. Verwende nur erfundene Angaben.</small>
 <div role="status" data-draft-status></div>
 <div class="bio-preview" hidden>
 <b>Vorschau</b>
 <p data-story></p>
 <div data-talents></div>
 <div class="options"><button type="button" data-do="applyDraft">Entwurf übernehmen</button><button type="button" data-do="discardDraft">Verwerfen</button></div>
 </div>`
     : '<button type="button" disabled>✦ KI-Entwurf erstellen</button><small>Auf diesem Server ist kein Modell eingerichtet.</small>'
 }
 </section>
 <label>Hintergrundgeschichte<textarea rows="6" name="story" required maxlength="${storyLimit}" placeholder="Auf der Suche nach seiner verschollenen Schwester folgt Enno den Spuren der Wölfe.">${esc(a.story || '')}</textarea></label>
 <details><summary>Persönlichkeit</summary>
 <p>1 bedeutet schwach ausgeprägt, 5 sehr stark. Automatisch wählt beim Speichern einen festen Wert für diese Figur.</p>
 <div class="agent-grid">${Object.entries(traits).map(([k, name]) =>
   '<label>' + name + '<select name="trait-' + k + '">' +
   options({ auto: 'Automatisch', 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 }, String(a.traits?.[k] ?? 'auto')) +
   '</select></label>').join('')}</div>
 </details>
 <details><summary>Neigungen für ${Object.keys(catalog).length} Fertigkeiten</summary>
 <p>1 bedeutet selten, 5 besonders gerne. Eine andere Vorlage setzt alle Neigungen neu.</p>
 ${Object.entries(groups)
   .map(
     ([group, items]) =>
       '<h3>' +
       group +
       '</h3><div class="agent-grid">' +
       Object.entries(items)
         .map(
           ([k, v]) =>
             '<label>' +
             v[0] +
             '<select name="pref-' +
             k +
             '">' +
             options({ 1: '1 · selten', 2: 2, 3: 3, 4: 4, 5: '5 · oft' }, String(a.weights[k])) +
             '</select></label>',
         )
         .join('') +
       '</div>',
   )
   .join('')}
 </details>
 <button type="submit" form="agent-profile" class="primary">${a.id ? 'Änderungen speichern' : 'Schlafende Figur erstellen'}</button>
 </form>`
  const list = [...state.agents].sort((a,b) => a.name.localeCompare(b.name))
  const profile = agent || { profile: 'explorer', weights: biases('explorer'), play: 45, sleep: 90, color: Math.floor(Math.random()*5) }
  const status = a => `<article>
 <div class="topline"><b translate="no">${esc(a.name)}</b><div>${button('Figurenwerte','editHero',a.id)}
 ${a.enabled ? button(a.awake ? 'Schlafen legen' : 'Aufwecken', a.awake ? 'agentSleep' : 'agentWake', a.id) : ''}
 ${button(a.enabled ? 'Deaktivieren' : 'Aktivieren', a.enabled ? 'agentOff' : 'agentOn', a.id)}</div></div>
 <p>${!a.enabled ? 'Deaktiviert' : (a.awake ? 'Spielt' : 'Schläft') + ' · noch ' + a.minutes + ' Min.'} · ${a.orders} Aufträge erledigt</p>
 ${a.enabled ? '<small>Beim Wechsel beginnt die gewählte Spiel- oder Schlafzeit sofort. Danach läuft der Zeitplan weiter.</small>' : ''}
 ${a.awake ? '<p>' + esc(a.task) + ' · ' + (a.guided ? 'Modellimpuls' : 'Lokale Entscheidung') + '</p>' : ''}
 ${a.behavior ? '<p>' + esc(a.behavior) + '</p>' : ''}
 ${a.dialogue ? '<p>' + esc(dialogueStatus(a.dialogue)) + '</p>' : ''}
 ${a.relationships?.length ? '<details><summary>Beziehungen · ' + a.relationships.length + '</summary>' +
   a.relationships.map(b => '<p><b>' + esc(b.name) + '</b> · ' + esc(b.status) + ' · ' + esc(b.last) +
    '<br>Vertrauen ' + b.trust + ' · Sympathie ' + b.liking + ' · Respekt ' + b.respect +
    '<br>Dankbarkeit ' + b.thanks + ' · Rivalität ' + b.rivalry + ' · Feindschaft ' + b.hostility + '</p>').join('') +
    '</details>' : ''}
 ${a.lastDefeat ? '<p><b>Letzte Niederlage</b> · ' + esc(a.lastDefeat) + '</p>' : ''}
 </article>`
  return `<section class="adventurers">
 <div class="admin-tools">
 <select aria-label="KI-Abenteurer" id="agent-choice">
 <option value="new" ${agent ? '' : 'selected'}>Neue KI-Figur</option>
 ${list.map(a => '<option value="' + esc(a.id) + '"' + (agent === a ? ' selected' : '') + '>' +
    esc(a.name) + ' · ' + (appearanceFields.race[a.look?.race] || '') + ' · ' +
    (a.enabled ? a.awake ? 'Spielt' : 'Schläft' : 'Deaktiviert') + '</option>').join('')}
 </select>
 ${button('+ KI-Figur anlegen','newAgent')}
 <small>${active} / 12 · Aktive Zeitpläne</small></div>
 ${agent ? status(agent) : '<p>Neue KI-Figuren starten deaktiviert.</p>'}
 ${form(profile)}
 <small>${state.planner ? 'Modellsteuerung eingerichtet' : 'Lokale Steuerung'} · Bis zu zwölf Zeitpläne können aktiv sein. Deaktivierte Figuren bleiben abgemeldet. Zeiten gelten ab Phasenbeginn.</small>
 </section>`
}
export function agentInput(form, values, appearance) {
  const weights = Object.fromEntries(Object.keys(catalog).map((k) => [k, Number(values['pref-' + k])]))
  return {
    op: 'admin',
    action: 'agentSave',
    ...appearance,
    id: form.dataset.agent,
    name: values.name,
    story: values.story,
    profile: values.profile,
    ethic: values.ethic,
    play: Number(values.play),
    sleep: Number(values.sleep),
    traits: Object.fromEntries(Object.keys(traits).filter(k => values['trait-' + k] !== 'auto')
      .map(k => [k, Number(values['trait-' + k])])),
    weights,
  }
}

// A preview belongs to this particular form, never to the next admin view.
export function draftControls(transmit) {
  let serial = 0,
    pending
  const previews = new WeakMap()
  const input = (form) => ({
    name:
      form.elements.namedItem('name')?.value.trim() ||
      form.querySelector('.biographer').dataset.character,
    hint: form.elements.hint.value.trim(),
    ethic: form.elements.ethic.value,
    profile: form.elements.profile.value,
  })
  function discard(form) {
    previews.delete(form)
    form.querySelector('.bio-preview').hidden = true
  }
  function reset() {
    clearTimeout(pending?.timer)
    pending = null
  }
  function receive({ request, error, story, weights }) {
    if (!pending || request !== pending.request) return
    const { form, signature } = pending
    reset()
    if (!form.isConnected) return
    const trigger = form.querySelector('[data-do="agentDraft"]')
    trigger.disabled = false
    trigger.textContent = '✦ Neu entwerfen'
    const status = form.querySelector('[data-draft-status]')
    if (error) {
      status.textContent = error
      return
    }
    if (signature !== JSON.stringify(input(form))) {
      status.textContent = 'Die Vorgaben haben sich geändert. Bitte erstelle einen neuen Entwurf.'
      return
    }
    const preview = form.querySelector('.bio-preview')
    preview.querySelector('[data-story]').textContent = story
    const talents = preview.querySelector('[data-talents]')
    talents.replaceChildren()
    for (const [score, label] of [
      [5, 'Leidenschaften'],
      [4, 'Gerne'],
      [1, 'Meidet'],
    ]) {
      const list = Object.keys(catalog)
        .filter((k) => weights[k] === score)
        .map((k) => catalog[k][0])
      if (!list.length) continue
      const line = document.createElement('div')
      const title = document.createElement('b')
      title.textContent = label + ' · ' + score + '/5'
      line.append(title, document.createTextNode(list.join(', ')))
      talents.append(line)
    }
    previews.set(form, { story, weights, signature })
    preview.hidden = false
    status.textContent = 'Der Entwurf ist noch nicht übernommen.'
  }
  function click(button) {
    const form = button.form,
      op = button.dataset.do
    const status = form.querySelector('[data-draft-status]')
    if (op === 'agentDraft') {
      if (pending) {
        status.textContent = 'Bitte warte, bis der laufende Entwurf fertig ist.'
        return
      }
      const args = input(form),
        request = ++serial
      form.dataset.edited = 'true'
      button.disabled = true
      button.textContent = 'Die KI schreibt …'
      status.textContent = 'Das kann einige Sekunden dauern.'
      const timer = setTimeout(
        () => receive({ request, error: 'Zeitüberschreitung. Versuche es erneut.' }),
        40000,
      )
      pending = { form, request, signature: JSON.stringify(args), timer }
      transmit({ op: 'admin', action: 'agentDraft', request, ...args })
      return
    }
    const preview = previews.get(form)
    if (!preview) return
    discard(form)
    if (op === 'discardDraft') {
      status.textContent = 'Entwurf verworfen.'
      return
    }
    if (preview.signature !== JSON.stringify(input(form))) {
      status.textContent = 'Die Vorgaben haben sich geändert. Bitte erstelle einen neuen Entwurf.'
      return
    }
    form.elements.story.value = preview.story
    for (const [key, value] of Object.entries(preview.weights))
      form.elements['pref-' + key].value = value
    status.textContent =
      'Übernommen. Du kannst Geschichte und Neigungen noch ändern. Speichere danach das Profil.'
    form.elements.story.scrollTop = 0
  }
  return { click, receive, reset }
}
