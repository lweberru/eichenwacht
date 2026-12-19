import { catalog, groups } from './progression.js'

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
export function agentPanel(state, esc, button) {
  const options = (set, v) =>
    Object.entries(set)
      .map(
        ([k, name]) =>
          '<option value="' + k + '" ' + (v === k ? 'selected' : '') + '>' + name + '</option>',
      )
      .join('')
  const form = (a) => `
 <form class="traveller" data-agent="${esc(a.id || '')}">
 ${!a.id ? '<label>Figurenname<input name="name" required minlength="3" maxlength="18" placeholder="z. B. Enno"></label>' : ''}
 <label>Hintergrundgeschichte<textarea rows="3" name="story" required maxlength="480" placeholder="Auf der Suche nach seiner verschollenen Schwester folgt Enno den Spuren der Wölfe.">${esc(a.story || '')}</textarea></label>
 <div class="agent-grid">
 <label>Gesinnung<select name="ethic">${options({ good: 'Gut', neutral: 'Neutral', evil: 'Böse' }, a.ethic)}</select></label>
 <label>Vorlage<select name="profile">${options(Object.fromEntries(Object.entries(profiles).map(([k, v]) => [k, v[0]])), a.profile)}</select></label>
 <label>Spielen (Min.)<input type="number" required min="1" max="1440" name="play" value="${a.play}"></label>
 <label>Schlafen (Min.)<input type="number" required min="1" max="1440" name="sleep" value="${a.sleep}"></label>
 </div>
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
 <button type="submit" class="primary">${a.id ? 'Änderungen speichern' : 'Schlafende Figur erstellen'}</button>
 </form>`
  return `<section class="adventurers">
 <div class="topline"><b>KI-Abenteurer · ${state.agents.length}</b>${button('Aktualisieren', 'admin')}</div>
 <p>${state.planner ? 'Modellsteuerung eingerichtet' : 'Lokale Steuerung'} · Bis zu zwölf Zeitpläne können aktiv sein. Deaktivierte Figuren bleiben abgemeldet. Zeiten gelten ab Phasenbeginn.</p>
 ${state.agents
   .map(
     (a) => `<article>
 <div class="topline"><b>${esc(a.name)}</b>${button(a.enabled ? 'Deaktivieren' : 'Aktivieren', a.enabled ? 'agentOff' : 'agentOn', a.id)}</div>
 <p>${!a.enabled ? 'Deaktiviert' : (a.awake ? 'Spielt' : 'Schläft') + ' · noch ' + a.minutes + ' Min.'} · ${a.orders} Aufträge erledigt</p>
 ${a.awake ? '<p>' + esc(a.task) + ' · ' + (a.guided ? 'Modellimpuls' : 'Lokale Entscheidung') + '</p>' : ''}
 <details><summary>Profil und Zeiten bearbeiten</summary>${form(a)}</details>
 </article>`,
   )
   .join('')}
 <details><summary>+ KI-Figur anlegen</summary>${form({ profile: 'explorer', weights: biases('explorer'), play: 45, sleep: 90 })}</details>
 </section>`
}
export function agentInput(form, values) {
  const weights = Object.fromEntries(Object.keys(catalog).map((k) => [k, Number(values['pref-' + k])]))
  return {
    op: 'admin',
    action: 'agentSave',
    id: form.dataset.agent,
    name: values.name,
    story: values.story,
    profile: values.profile,
    ethic: values.ethic,
    play: Number(values.play),
    sleep: Number(values.sleep),
    weights,
  }
}
