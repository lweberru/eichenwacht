import { precipitationRates, weatherMinutes } from './climate.js'
import { bosses } from './finds.js'
import { events, grades } from './events.js'
import { weatherNames } from './world.js'
import { agentPanel } from './agents.js'

const pages = {
  overview: ['Übersicht', 'home'],
  figures: ['Figuren bearbeiten', 'bag'],
  agents: ['KI-Abenteurer', 'magic'],
  users: ['Konten', 'safe'],
  events: ['Weltereignisse & Weltbosse', 'bad'],
  spawns: ['Spawnpunkte', 'map'],
  rules: ['Weltregeln', 'settings'],
}

export function adminShell(icon, crest) {
  return `<header class="admin-title">${crest}<h2>Weltverwaltung</h2>
    <button type="button" data-do="back" aria-label="Schließen">×</button></header>
    <nav class="admin-nav" aria-label="Weltverwaltung">${Object.entries(pages).map(([id,[label,key]]) =>
      `<button data-do="section" data-id="${id}">${icon(key)}<span>${label}</span></button>`).join('')}</nav>
    <select id="admin-page" aria-label="Weltverwaltung">${Object.entries(pages).map(([id,[label]]) =>
      `<option value="${id}">${label}</option>`).join('')}</select>
    <div class="admin-main">
      <div class="admin-heading"><h2></h2><button data-do="refresh">Aktualisieren</button></div>
      <div id="account-error" role="status"></div>
      <div id="admin-content" data-scroll></div>
    </div>`
}

export function markPage(root, page) {
  root.querySelector('#admin-page').value = page
  root.querySelector('.admin-heading h2').textContent = pages[page][0]
  root.querySelector('[data-do=refresh]').hidden = page === 'figures'
  for (const b of root.querySelectorAll('.admin-nav button'))
    b.setAttribute('aria-current', b.dataset.id === page ? 'page' : 'false')
}

function tendencyTable(days, today) {
  if (!days?.length) return ''
  const dates = Array.from({length:7},(_,i)=>today-6+i)
  const headers = dates.map(day => {
    const d = new Date(day*86400000)
    return '<th scope="col">'+d.getUTCDate()+'.'+(d.getUTCMonth()+1)+'.</th>'
  }).join('')
  const lines = ['Vorsicht','Teamhilfe','Umkreisen'].map((name,i) => {
    const cells = dates.map(day => {
      const row = days.find(d=>d[0]===day)
      if (!row) return '<td aria-label="Keine Begegnung">·</td>'
      const value = row[i+1]
      const tint = value>0 ? '129,212,190' : '235,170,113'
      return '<td style="background:rgba('+tint+','+Math.abs(value)/180+')">'+(value>0?'+':'')+value+'</td>'
    }).join('')
    return '<tr><th scope="row">'+name+'</th>'+cells+'</tr>'
  }).join('')
  return '<div class="tendency"><table><thead><tr><th>UTC</th>'+headers+'</tr></thead><tbody>'+lines+'</tbody></table></div>'
}

function localHabits(state, button, selected) {
  if (!state) return ''
  const labels = {off: 'Aus', observe: 'Beobachten', active: 'Anwenden'}
  const families = {pack:'Rudel',solitary:'Einzelgänger',fighter:'Kämpfer',water:'Wasserwesen',swarm:'Schwärme',
    heavy:'Schwere Gegner',ambush:'Lauerjäger',marksman:'Fernkämpfer',caster:'Zauberwirker'}
  const title = area => {
    const [region,family] = area.key.split('/')
    return region.replace(/[^\p{L} -]/gu,'')+' · '+(families[family] || 'Wildnis')
  }
  const picked = selected && state.areas.find(area=>area.key===selected)
  const choices = state.areas.length>6 || picked ? `<label>Region und Familie
    <select id="habit-region"><option value="">Letzte sechs</option>${state.areas.slice().sort((a,b)=>a.key.localeCompare(b.key,'de'))
      .map(area=>`<option value="${area.key.replace(/[^\p{L} \/-]/gu,'')}"${area===picked?' selected':''}>${title(area)}</option>`).join('')}</select></label>` : ''
  const rows = (picked ? [picked] : state.areas.slice(0,6)).map(area => {
    const traits = []
    if (area.caution > .05) traits.push('vorsichtiger bei der Jagd')
    if (area.caution < -.05) traits.push('mutiger bei der Jagd')
    if (area.solidarity > .05) traits.push('frühere Hilfe im Team')
    if (area.solidarity < -.05) traits.push('weniger Vertrauen in Hilfe')
    if (area.distance > .05) traits.push('weitere Bögen um die Beute')
    if (area.distance < -.05) traits.push('engere Bögen um die Beute')
    return `<p><b>${title(area)}</b> · ${area.count} Begegnung${area.count === 1 ? '' : 'en'}<br>${traits.join(' · ') || 'Noch keine klare Tendenz'}</p>` + tendencyTable(area.days,state.today)
  }).join('')
  const roads = (state.roads || []).map(r => {
    const name = r.region.replace(/[^\p{L} -]/gu,'')
    const note = r.risk >= .4 ? 'Umweg wahrscheinlich' : r.risk >= .08 ? 'Einige gehen noch einen Umweg' : 'Weg wieder frei'
    return `<p><b>${name} · ≈ ${r.x} / ${r.z}</b><br>${r.arrived} angekommen · ${r.lost} verloren · ${note}</p>`
  }).join('')
  return `<h3>Erfahrung der Welt</h3>
    <p>${labels[state.mode]}${!state.running && state.mode !== 'off' ? ' · pausiert' : ''} · „Beobachten“ sammelt Erfahrungen. „Anwenden“ lässt sie auch auf das Verhalten wirken. Ohne neue Erlebnisse lässt der Einfluss nach.</p>
    <div class="topline">${Object.entries(labels).map(([id,label]) => id === state.mode ? `<b>${label}</b>` : button(label,'worldLearning',id)).join('')}</div>
    <details id="local-history"><summary>Regionale Tendenzen · 7 Tage</summary>
      <p>Letzter Stand pro Tag. Positive Werte stehen für mehr Vorsicht, frühere Hilfe oder weitere Bögen. Negative Werte zeigen die Gegenrichtung. 0 ist neutral, ein Punkt bedeutet keine Aufzeichnung. Die Skala reicht von −100 bis +100.</p>
      ${choices}${rows || '<p>Noch keine Erfahrungen aus der Wildnis.</p>'}</details>
    <details id="road-history"><summary>Versorgungswege</summary>${roads || '<p>Noch kein Geleit mit Hinterhalt entschieden.</p>'}</details>`
}

function packages(state, button) {
  if (!state) return ''
  const { current, active, failed, frozen, metrics } = state
  const channel = {stable:'stabil',experimental:'experimentell',local:'lokal'}
  const lines = state.packages.map(p => {
    const chosen = p.id === current
    const source = p.id === 'default' ? 'Mitgeliefert' : channel[p.channel] || 'Bestand'
    const role = chosen ? 'Ausgewählt' : p.previous ? 'Vorgänger ' + p.previous : 'Bereit'
    const act = p.previous === 1 ? 'Zurückwechseln' : 'Freigeben'
    return `<div class="topline"><span style="overflow-wrap:anywhere">${role} · ${source}<br>
      <b>${p.label || 'Nicht lesbar'}</b></span>
      ${!chosen && !frozen && p.label ? button(act, 'modelSelect', p.id) : ''}</div>`
  }).join('')
  return `<details id="combat-packages" data-revision="${state.revision}"><summary>Modellpakete · ${frozen ? 'Wechsel gesperrt' : 'Manuelle Auswahl'}</summary>
    ${current !== active ? '<p>Auswahl nicht geladen. Aktiver Stand siehe oben.</p>' : ''}
    ${failed ? '<p>Automatisch zurückgenommen · ' + failed.slice(0,10) + '</p>' : ''}
    ${metrics?.calls ? '<p>' + metrics.calls + ' Entscheidungen · Ø ' + (metrics.ms / metrics.calls).toFixed(3) + ' ms</p>' : ''}
    <p>Ein Wechsel gilt sofort für diese Welt. Regionale Erfahrungen bleiben erhalten.
    Einfrieren sperrt die Auswahl. Die automatische Rücknahme bei Fehlern bleibt aktiv.</p>
    ${button(frozen ? 'Wechsel erlauben' : 'Einfrieren','modelFreeze',frozen ? 'off' : 'on')}
    ${lines}</details>`
}


export function combatMode(ai, button, monsters, experience, selected) {
  if (!ai) return '<p>Lernmodell nicht verfügbar</p>'
  const tactics = !monsters || !ai.enabled ? '' : `
    <div class="topline"><b>${monsters.enabled ? 'Artverhalten aktiv' : 'Standardverfolgung aktiv'}</b>
    ${button(monsters.enabled ? 'Standardverfolgung nutzen' : 'Artverhalten nutzen', 'monsterMode', monsters.enabled ? 'off' : 'on')}</div>
    <small>${ai.model ? '' : 'M2+ · '}${monsters.calls}</small>
    ${monsters.errors ? '<p>Modellfehler erkannt</p>' : ''}`
  return `<div class="topline"><b>${ai.enabled ? 'Lernmodell aktiv' : 'Bisherige KI aktiv'}</b>
         ${button(ai.enabled ? 'Bisherige KI nutzen' : 'Lernmodell nutzen', 'combatMode', ai.enabled ? 'off' : 'on')}</div>
         <small>${ai.model || 'S7 / S13'} · ${ai.calls} / ${ai.leads}</small>${tactics}
         ${ai.errors ? '<p>Modellfehler erkannt</p>' : ''}
         <p>Der Wechsel gilt sofort für die ganze Welt und bleibt nach einem Neustart erhalten.</p>${localHabits(experience,button,selected)}`
}

export function adminContent(page, m, {esc,button,icon,atelier,selected,filter}) {
  if (page === 'agents') return agentPanel(m,esc,button,selected,atelier)
  if (page === 'users') return `<label class="admin-search">Konten · ${m.users.length}
    <input id="account-filter" type="search" placeholder="Konto oder Figur suchen" value="${esc(filter)}"></label>
 ${m.users
   .map((u) => {
     const muted = u.mutedUntil === -1 || u.mutedUntil > Date.now()
     const muteTag =
       u.mutedUntil === -1
         ? ' · Stumm'
         : muted
           ? ' · Stumm (' + Math.max(1, Math.ceil((u.mutedUntil - Date.now()) / 60000)) + ' Min.)'
           : ''
     return `<div class="character" data-search="${esc([u.name,...u.names].join(' ').toLowerCase())}"><div><strong>${esc(u.name)}</strong> ${u.id === m.founder ? '· Erster Admin' : u.admin ? '· Admin' : u.blocked ? '· Gesperrt' : ''}${muteTag}<small>${u.names.map((name,i) => u.heroIds?.[i] ? button(esc(name),'editHero',u.heroIds[i]) : esc(name)).join(' ') || 'Noch keine Figur'}</small><small class="sys">${u.online.length ? 'Online · ' + u.online.map(esc).join(', ') : ''}</small></div>${u.admin ? '' : (u.online.length ? button('Trennen', 'kick', u.id) : '') + button(muted ? 'Ton frei' : 'Stumm (1 Std.)', muted ? 'unmute' : 'mute', u.id) + button(u.blocked ? 'Freigeben' : 'Sperren', u.blocked ? 'unblock' : 'block', u.id)}${m.canPromote && !u.blocked && m.founder !== u.id ? button(u.admin ? 'Rolle entziehen' : 'Zum Admin ernennen', u.admin ? 'demote' : 'promote', u.id) : ''}</div>`
   })
   .join('')}`
  const active = m.worldEvent, boss = m.worldBoss
  if (page === 'events') return ` <div class="topline"><b>Weltereignisse</b>${button(m.automaticEvents ? 'Automatik pausieren' : 'Automatik einschalten', 'automaticEvents', m.automaticEvents ? 'off' : 'on')}</div>
 ${active ? '' : `<label>Schwierigkeit <select id="event-grade">${grades.map((grade,i)=>'<option value="'+i+'">'+(grade||'Wie vorgesehen')+'</option>').join('')}</select></label>
 <label><input id="event-elite" type="checkbox"> ✦ Elitevariante</label>`}
 <div class="options admin-events">${
   active
     ? '<strong>' +
       esc(events[active.kind].title) + ' · '+grades[active.grade || events[active.kind].grade] + (active.elite?' · Elite':'') +
       ' · ' +
       (active.waves > 1
         ? 'Welle ' + active.wave + ' / ' + active.waves
         : active.total - active.remaining + ' / ' + active.total) +
       '</strong>' +
       button('Ereignis beenden', 'stopEvent', active.id)
     : Object.entries(events)
         .map(([k, e]) => button(e.title + ' · ' + grades[e.grade] + (e.mission?'':' ✦'), 'startEvent', k))
         .join('')
 }</div>
 <h3>Weltbosse</h3>
 ${boss ? `<strong>${esc(boss.title)} · ${boss.hp}/${boss.max} · X ${boss.x} / Z ${boss.z} · ${Math.max(0, Math.ceil((boss.until-Date.now())/60000))} min</strong>`
 : `<p>Weltboss für 45 Minuten in einem passenden Revier rufen.</p>
 <div class="options admin-events">${Object.entries(bosses).map(([k,name]) =>
    button(esc(name) + (k === 'orcChief' && m.rules?.pvp ? ' · PvP' : ''), 'startBoss', k)).join('')}</div>`}
`
  const r = m.rules
  if (page === 'rules') {
    const choices = (values,current,unit) => values.map(v =>
      '<option value="' + v + '"' + (current === v ? ' selected' : '') + '>' + v + ' ' + unit + '</option>').join('')
    const check = (v) => v ? 'checked' : ''
    return `<h3>Kampf-KI</h3><div id="combat-mode">${combatMode(m.combatAI, button, m.monsterAI, m.worldExperience)}</div>
    ${packages(m.modelStore, button)}
    <form id="rules"><div class="options admin-rules">
 <label><input type="checkbox" name="pvp" ${check(r.pvp)}> PvP</label>
 <label><input type="checkbox" name="registration" ${check(r.registration)}> Registrierung</label>
 <label>Ertrag <select name="harvest">${[1, 2, 3, 4, 5].map((i) => '<option value="' + i + '" ' + (r.harvest === i ? 'selected' : '') + '>×' + i + '</option>').join('')}</select></label>
 </div><h3>Wetter</h3><div class="options admin-rules"><label>Wetter <select name="weather">${Object.entries(weatherNames)
   .map(
     ([k, v]) =>
       '<option value="' + k + '" ' + (k === r.weather ? 'selected' : '') + '>' + v + '</option>',
   )
   .join('')}</select></label>
 <label>Niederschlagsanteil <select name="precipitation">${choices(precipitationRates, r.precipitation ?? 20, '%')}</select></label>
 <label>Wetterintervall <select name="weatherInterval">${choices(weatherMinutes, r.weatherInterval ?? 2, 'min')}</select></label></div>
 <p>Bei wechselndem Wetter gilt der Anteil für Regen und Gewitter zusammen. Im Norden fällt stattdessen Schnee. Gleiche Wetterphasen können aufeinanderfolgen.</p>
 <button type="submit">Regeln speichern</button></form><hr>${button('Sicherung erstellen', 'backup')}
`
  }
  const stat = (id, value, label) => `<button data-do="section" data-id="${id}">
    ${icon(pages[id][1])}<strong>${value}</strong><span>${label}</span></button>`
  return `<div class="admin-stats">
    ${stat('users',m.users.filter(u => u.online.length).length,'Konten online')}
    ${stat('figures',m.users.reduce((n,u)=>n+u.names.length,0),'Spielfiguren')}
    ${stat('agents',m.agents.filter(a=>a.awake).length+' / '+m.agents.length,'KI im Spiel')}
    </div>
    <div class="admin-links">
      <button data-do="section" data-id="events">${icon('bad')}<span>Weltereignisse & Weltbosse<strong>${[active && esc(events[active.kind].title),boss && esc(boss.title)].filter(Boolean).join(' · ') || 'Kein aktives Ereignis'}</strong></span>›</button>
      <button data-do="section" data-id="rules">${icon('sun')}<span>Wetter<strong>${weatherNames[m.weather] || weatherNames[r.weather]} · Ertrag ×${r.harvest}</strong></span>›</button>
    </div>
    <h3>Weltmeldung</h3> <form id="announce"><input name="text" required maxlength="170" aria-label="Weltmeldung" placeholder="Nachricht an alle Spieler"><button type="submit">Senden</button></form>
`
}
