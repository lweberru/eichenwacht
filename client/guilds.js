import { language as uiLanguage } from './i18n.js'
import { charges, tinctures, shield, crestParts, stoneCost, guildRanks } from './heraldry.js'
import { guildOrders, orderById, guildPurse, thresholds, objectiveNames } from './guildOrders.js'
import { condition } from './estate.js'
import { describe } from './quests.js'
import { names } from './world.js'
import { tradeableItems } from './tradeRules.js'

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const shape = (points) => points.map((pair) => pair.join(',')).join(' ')
function crest(index) {
  const { label, color, points } = crestParts(index)
  return `<svg class="arms" role="img" aria-label="${label}" viewBox="0 0 40 48">
 <polygon points="${shape(shield)}" fill="${color}" stroke="#edc780" stroke-width="2.4" stroke-linejoin="round"/>
 <polygon points="${shape(points)}" fill="#ffdf96"/></svg>`
}
export function paintGuild(ctx, x, y, index, large) {
  const { color, points } = crestParts(index)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(large ? 0.98 : 0.65, large ? 0.98 : 0.65)
  const polygon = (outline, fill, stroke) => {
    ctx.beginPath()
    for (const [a, b] of outline) ctx.lineTo(a - 20, b - 24)
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
    if (stroke) {
      ctx.lineWidth = 3
      ctx.strokeStyle = stroke
      ctx.stroke()
    }
  }
  polygon(shield, color, '#fff2bd')
  polygon(points, '#ffdf96')
  ctx.restore()
}
const btn = (action, text, id = '', extra = '') =>
  `<button data-guild="${action}" data-item="${id}" ${extra}>${text}</button>`
const hero = (index, title, subtitle) =>
  `<section class="guild-banner">${crest(index)}<div><strong>${esc(title)}</strong><small>${subtitle}</small></div></section>`
function founding(p, home) {
  const inside = home && p.room?.id === home.id
  const ready = Object.entries(stoneCost).every(([key, n]) => (p.bag[key] || 0) >= n)
  const picker = (name, values) =>
    values
      .map(
        ([label], i) =>
          `<label class="herald-choice" title="${label}"><input type="radio" name="${name}" value="${i}" aria-label="${label}" ${i === 0 ? 'checked' : ''}><span>${name === 'color' ? `<i style="background:${values[i][1]}"></i>` : crest(i)}</span></label>`,
      )
      .join('')
  return `${hero(0, 'Gildenstein', 'Wähle Schildfarbe und Zeichen')}
 <p>Der Stein macht dein Haus zum Gildenhaus. Mitglieder können dort eintreten, kochen und mit Ofen und freiem Bett übernachten. Deine Truhe und deine Gastschlüssel bleiben privat.</p>
 ${!inside ? `<div class="guild-row"><span>${home ? 'Betritt zuerst dein Haus.' : 'Für die Gründung brauchst du ein eigenes Haus.'}</span><button data-go="home">Heim & Tiere</button></div>` : ''}
 <label>Gildenname<input id="guild-name" maxlength="28" placeholder="z. B. Hüter der Westmühle" autocomplete="off"></label>
 <h3>Schildfarbe</h3><div class="herald-options">${picker('color', tinctures)}</div>
 <h3>Wappenzeichen</h3><div class="herald-options">${picker('charge', charges)}</div>
 <h3>Material für den Stein</h3><p>${describe(stoneCost)}</p>
 ${btn('create', 'Gildenstein einbauen & gründen', '', inside && ready ? 'class="primary"' : 'disabled')}
 ${inside && !ready ? '<small>Es fehlen noch Materialien im Rucksack.</small>' : ''}`
}
export function previewCrest(main) {
  const index =
    Number(main.querySelector('[name=color]:checked').value) * charges.length +
    Number(main.querySelector('[name=charge]:checked').value)
  const banner = main.querySelector('.guild-banner')
  banner.querySelector('.arms').outerHTML = crest(index)
  banner.querySelector('small').textContent = crestParts(index).label
  return index
}
function directory(book, p) {
  let html = ''
  for (const r of book.inbox.filter((r) => r.by))
    html += `<div class="guild-card"><strong>${esc(r.name)}</strong><p>${esc(r.by)} lädt dich ein.</p>
 <div class="options">${btn('accept', 'Annehmen', r.id)}${btn('decline', 'Ablehnen', r.id)}</div></div>`
  html += `<div class="guild-row"><strong>${book.directory.length} Gilden</strong>${btn('list', 'Aktualisieren')}</div>`
  if (!book.directory.length)
    html +=
      '<p>Noch steht kein Gildenstein in Eichenwacht. Unter „Gründen“ kannst du dir die Wappen und Baukosten ansehen.</p>'
  for (const [i, g] of book.directory.entries()) {
    const pending = book.inbox.find((r) => r.group === g.id)
    html += `<div class="guild-row"><b>${i + 1}</b>${crest(g.crest)}<div><strong>${esc(g.name)}</strong><small>Stufe ${g.level} · ${g.count} ${g.count === 1 ? 'Mitglied' : 'Mitglieder'} · ${esc(g.master)}</small></div>
  ${p.guild ? (g.id === p.guild ? btn('mine', 'Öffnen') : '') : pending ? (pending.by ? 'Eingeladen' : btn('cancel', 'Zurückziehen', pending.id)) : btn('apply', 'Bewerben', g.id)}</div>`
  }
  if (!p.guild)
    html +=
      '<p>Einladung oder Bewerbung gilt sieben Tage. Eine Figur kann einer Gilde angehören. Mit dem Beitritt enden alle anderen Anfragen.</p>'
  return html
}
function memberRow(q, p, hall) {
  let html = `<div class="guild-row"><i class="guild-dot ${q.online ? 'lit' : ''}" aria-label="${q.online ? 'Online' : 'Offline'}"></i><div><strong>${esc(q.name)}${q.id === p.id ? ' · Du' : ''}</strong><small>${q.rank} · ${guildRanks[q.rank]}${q.id === hall?.owner ? ' · Hausbesitz' : ''}</small></div></div>`
  if (p.guildRank === 4 && q.id !== p.id)
    html += `<details class="guild-manage"><summary>${esc(q.name)} verwalten</summary><div class="options">
 <select aria-label="Rang für ${esc(q.name)}">${guildRanks
   .slice(1, 4)
   .map(
     (title, i) =>
       `<option value="${i + 1}" ${q.rank === i + 1 ? 'selected' : ''}>${i + 1} · ${title}</option>`,
   )
   .join('')}</select>
 ${btn('rank', 'Rang vergeben', q.id)}</div>
 <details><summary>Leitung übertragen</summary><p>${esc(q.name)} wird Gildenmeister. Du wirst Vogt. Das Haus bleibt in bisherigem Besitz.</p>${btn('transfer', 'Jetzt übergeben', q.id)}</details>
 <details><summary>Mitglied ausschließen</summary><p>${q.id === hall?.owner ? 'Das Gildenhaus schließt. ' : ''}Der Zugang zur Gilde endet sofort.</p>${btn('remove', 'Ausschließen', q.id)}</details></details>`
  return html
}
function progress(label, value, total) {
  return `<label class="guild-progress"><span>${label}</span><b>${value} / ${total}</b><progress value="${value}" max="${total}"></progress></label>`
}

function orders(g, p) {
  const next = thresholds[g.level]
  const bonus = (g.level - 1) * 5
  let html = hero(
    g.crest,
    g.name,
    'Gildenstufe ' + g.level + (bonus ? ' · ' + bonus + ' % mehr Auftragsgold' : ''),
  )
  html += next
    ? progress('Gildenruhm für Stufe ' + (g.level + 1), g.renown, next)
    : `<p>Höchste Stufe · ${g.renown} Ruhm</p>`
  if (g.history?.length) {
    html +=
      '<details class="guild-receipts"><summary>Chronik · ' +
      esc(orderById(g.history[0].id).title) +
      '</summary>'
    for (const entry of g.history) {
      html += `<div class="guild-row"><div><strong>${orderById(entry.id).title}</strong><small>${new Date(entry.at).toLocaleDateString(uiLanguage() === 'en' ? 'en-US' : 'de-DE')} · ${entry.contributors} beteiligt · +${entry.renown} Ruhm</small><small>${entry.gold} Gold verteilt · Dein Anteil ${entry.own} Gold</small></div></div>`
    }
    html += '</details>'
  }
  const active = g.order
  html += active ? '<h3>Gemeinsamer Auftrag</h3>' : '<h3>Auftragswahl</h3>'
  if (!active && p.guildRank < 3)
    html += '<p>Ein Vogt oder der Gildenmeister wählt den nächsten Auftrag aus.</p>'
  for (const job of active ? [orderById(active.id)] : guildOrders) {
    const locked = g.level < job.level
    const repeat = g.history?.[0]?.id === job.id
    if (locked) {
      html += `<div class="guild-row"><div>${job.title}<small>Ab Gildenstufe ${job.level}</small></div></div>`
      continue
    }
    html += `<section class="guild-card guild-order"><strong>${job.title}</strong><p>${job.story}</p>`
    for (const [key, n] of Object.entries(job.goals)) {
      html += active
        ? progress(objectiveNames[key], active.done[key] || 0, n)
        : `<small>${n} × ${objectiveNames[key]}</small>`
    }
    const extra = active?.contributors > 1
    html += `<p class="guild-prize">${guildPurse(job, g.level)} Gold · ${extra ? job.renown * 1.25 : job.renown} Ruhm${extra ? ' mit Gruppenbonus' : ''}</p>`
    if (active) {
      html += `<small>${active.contributors} beteiligt · Dein Beitrag ${Math.round((100 * active.own) / Object.keys(job.goals).length)} %</small>`
      if (p.guildRank === 4)
        html += `<details><summary>Auftrag abbrechen</summary><p>Der Fortschritt geht ohne Belohnung verloren.</p>${btn('stopOrder', 'Abbruch bestätigen', active.token)}</details>`
    } else if (repeat) html += '<small>Nach einem anderen Abschluss wieder verfügbar.</small>'
    else if (p.guildRank >= 3) html += btn('startOrder', 'Auftrag beginnen', job.id)
    html += '</section>'
  }
  return (
    html +
    '<p>Ab Beginn zählt, was ihr sammelt, herstellt und erledigt. Ihr behaltet die Waren. Für jedes Ziel gibt es denselben Anteil am Gold. Ihr teilt ihn nach eurer Leistung. Ab zwei beteiligten Figuren erhält die Gilde 25 % mehr Ruhm. Die Auszahlung erfolgt automatisch, auch offline.</p>'
  )
}
function own(g, state, home) {
  const p = state.me,
    hall = state.homes.find((h) => h.stone?.id === g.id)
  let html = hero(
    g.crest,
    g.name,
    `${guildRanks[p.guildRank]} · Stufe ${g.level} · ${g.count} ${g.count === 1 ? 'Mitglied' : 'Mitglieder'}`,
  )
  html += `<div class="options">${btn('chat', 'Gildenchat')}<button data-go="team">Team & Gepäck</button></div>
 <div class="guild-card"><strong>Anschlagbrett</strong><p>${esc(g.notice || 'Noch kein Aushang.')}</p>
 ${p.guildRank >= 2 ? `<details><summary>Aushang ändern</summary><div class="options"><input id="guild-notice" aria-label="Aushang" maxlength="200" value="${esc(g.notice || '')}">${btn('notice', 'Speichern')}</div></details>` : ''}</div>`
  if (hall)
    html += `<div class="guild-row"><div><strong>Gildenhaus</strong><small>${Math.round(hall.x)} / ${Math.round(hall.z)} · ${condition[hall.wear]} · Betten frei ${hall.free}</small></div>${btn('guide', 'Weg zeigen')}<button data-go="home">Haus</button></div>`
  else
    html +=
      '<p>Der Stein ist eingelagert. Der Gildenmeister kann ihn im eigenen Haus wieder aufstellen.</p>'
  if (p.guildRank >= 3) {
    html += `<h3>Einladen</h3>
 <div class="options"><input id="guild-invite" role="combobox" aria-label="Figurenname" placeholder="Figurenname suchen" maxlength="18" autocomplete="off" autocorrect="off" spellcheck="false" aria-autocomplete="list" aria-controls="guild-matches" aria-expanded="false">${btn('invite', 'Einladen', '', 'disabled')}</div>
 <ul id="guild-matches" role="listbox" aria-label="Gildenlose Figuren" hidden></ul>
 <small id="guild-hint" role="status"></small>`
    for (const r of g.requests)
      html += `<div class="guild-row"><div><strong>${esc(r.name)}</strong><small>${r.by ? 'Eingeladen von ' + esc(r.by) : 'Bewerbung'}</small></div>
  ${r.by ? btn('cancel', 'Zurückziehen', r.id) : btn('approve', 'Aufnehmen', r.id) + btn('reject', 'Ablehnen', r.id)}</div>`
  }
  html += '<h3>Mitglieder</h3>' + g.members.map((q) => memberRow(q, p, hall)).join('')
  if (p.guildRank === 4) {
    if (home && home.id === p.room?.id && !home.stone)
      html += `<details><summary>Gildenstein hier aufstellen</summary><p>Das bisherige Gildenhaus verliert seinen Gildenzugang.</p>${btn('move', 'Stein versetzen')}</details>`
    html += `<details><summary>Gilde auflösen</summary><p>Alle Mitgliedschaften enden. Der Stein verfällt. Gib den Gildennamen zur Bestätigung ein.</p><div class="options"><input id="guild-confirm" aria-label="Gildenname bestätigen" autocomplete="off">${btn('disband', 'Auflösen')}</div></details>`
  } else
    html += `<details><summary>Gilde verlassen</summary><p>${hall?.owner === p.id ? 'Das Gildenhaus schließt. ' : ''}Der Gildenzugang endet sofort.</p>${btn('leave', 'Austritt bestätigen')}</details>`
  return html
}
// A response can arrive after editing, choosing a name or reopening the panel.
let search = 0
export function bindGuildInvite(main, guild, send) {
  const field = main.querySelector('#guild-invite')
  if (!field) return
  const button = main.querySelector('[data-guild="invite"]')
  const list = main.querySelector('#guild-matches')
  const hint = main.querySelector('#guild-hint')
  let timer,
    active = -1
  function close() {
    clearTimeout(timer)
    search++
    active = -1
    list.hidden = true
    list.replaceChildren()
    field.setAttribute('aria-expanded', 'false')
    field.removeAttribute('aria-activedescendant')
    hint.textContent = ''
  }
  function select(id) {
    button.dataset.item = id
    button.disabled = !id
  }
  function request() {
    close()
    select('')
    const query = field.value.trim()
    if (!query) return
    const token = search
    timer = setTimeout(() => {
      if (field.isConnected && search === token)
        send({ op: 'guild', action: 'suggest', guild, query, search: token })
    }, 140)
  }
  field.oninput = request
  field.onfocus = () => {
    if (field.value && !button.dataset.item) request()
  }
  field.onblur = close
  // Leave native button activation to the browser, outside the game's chat and attack shortcuts.
  button.onkeydown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') event.stopPropagation()
  }
  // Keep focus until click. Cancelling pointerdown also suppresses taps in WebKit.
  list.onmousedown = (event) => event.preventDefault()
  field.onkeydown = (event) => {
    if (event.isComposing || list.hidden) return
    const { key } = event
    if (!['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(key)) return
    event.preventDefault()
    if (key === 'Escape') return close()
    const rows = list.children
    if (key === 'Enter') return rows[Math.max(0, active)].click()
    if (active >= 0) rows[active].setAttribute('aria-selected', 'false')
    const step = key === 'ArrowDown' ? 1 : -1
    active = active < 0 && step < 0 ? rows.length - 1 : (active + step + rows.length) % rows.length
    rows[active].setAttribute('aria-selected', 'true')
    field.setAttribute('aria-activedescendant', rows[active].id)
    rows[active].scrollIntoView({ block: 'nearest' })
  }
  return ({ search: token, matches }) => {
    if (token !== search || !field.isConnected) return
    if (!matches.length) {
      hint.textContent = 'Keine passende Figur gefunden, die du einladen kannst.'
      return
    }
    for (const [i, match] of matches.entries()) {
      const row = document.createElement('li')
      row.id = 'guild-match-' + i
      row.setAttribute('role', 'option')
      row.setAttribute('aria-selected', 'false')
      row.textContent = match.name
      row.onclick = (event) => {
        field.value = match.name
        select(match.id)
        close()
        if (event.detail) field.blur()
      }
      list.append(row)
    }
    if (matches[0].name.toLowerCase() === field.value.trim().toLowerCase()) select(matches[0].id)
    list.hidden = false
    field.setAttribute('aria-expanded', 'true')
    list.scrollIntoView({ block: 'nearest' })
  }
}
function vaultView(g, state) {
  const p = state.me
  const v = g.vault || { gold: 0, items: {}, log: [], insideHall: false, canWithdraw: p.guildRank >= 2 }
  let html = hero(g.crest, g.name, 'Gildenkasse · ' + v.gold + ' Gold')
  if (!v.insideHall) {
    html +=
      '<p>Betritt euer <strong>Gildenhaus</strong>, um Gold oder Gegenstände einzulagern oder zu entnehmen.</p>' +
      (g.hall ? `<div class="options">${btn('guide', 'Weg zum Gildenhaus')}</div>` : '')
  } else {
    html += `<div class="guild-card"><strong>Gildenkasse (${v.gold} Gold)</strong>
 <div class="options"><input id="guild-vault-gold" type="number" min="1" max="1000000" value="50" aria-label="Goldbetrag">${btn('vaultPut', 'Einzahlen', 'gold')}${v.canWithdraw ? btn('vaultTake', 'Entnehmen', 'gold') : ''}</div>
 ${!v.canWithdraw ? '<small>Entnahmen sind ab Rang 2 (Herold) möglich.</small>' : ''}</div>`
  }
  const stored = Object.entries(v.items || {})
    .filter(([, n]) => n > 0)
    .sort(([a], [b]) => (names[a] || a).localeCompare(names[b] || b, 'de'))
  html += '<h3>In der Gildentruhe (' + stored.length + ' / 40)</h3>'
  if (!stored.length) html += '<p>Die Gildentruhe ist leer.</p>'
  for (const [k, n] of stored) {
    html += `<div class="guild-row"><div><strong>${esc(names[k] || k)}</strong><small>${n} × vorhanden</small></div>${
      v.insideHall && v.canWithdraw
        ? btn('vaultTake', '−1', k, 'data-amount="1"') + (n > 1 ? btn('vaultTake', 'Alle', k, 'data-amount="' + n + '"') : '')
        : ''
    }</div>`
  }
  if (v.insideHall) {
    const mine = tradeableItems(p.bag)
    html += '<h3>Aus deinem Rucksack einlagern</h3>'
    if (!mine.length) html += '<p>Keine handelbaren Gegenstände im Rucksack.</p>'
    for (const [k, n] of mine) {
      html += `<div class="guild-row"><div><strong>${esc(names[k] || k)}</strong><small>${n} × im Rucksack</small></div>${btn('vaultPut', '+1', k, 'data-amount="1"')}${n > 1 ? btn('vaultPut', 'Alle', k, 'data-amount="' + n + '"') : ''}</div>`
    }
  }
  html += '<h3>Buchungsprotokoll</h3>'
  if (!v.log?.length) html += '<p>Noch keine Buchungen vorhanden.</p>'
  for (const entry of v.log || []) {
    const label = entry.item === 'gold' ? 'Gold' : names[entry.item] || entry.item
    html += `<div class="guild-row"><div><strong>${entry.dir === '+' ? '+' : '−'}${entry.amount} × ${esc(label)}</strong><small>${esc(entry.by)} · ${new Date(entry.at).toLocaleString(uiLanguage() === 'en' ? 'en-US' : 'de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></div></div>`
  }
  return html
}
export function guildPanel(state, book, pane) {
  const p = state.me,
    home = state.homes.find((h) => h.owner === p.id)
  if (!book || book.mine?.id !== p.guild)
    return '<p>Gildenverzeichnis wird geladen …</p>' + btn('list', 'Erneut laden')
  const selected = state.guided && pane === 'orders' ? 'mine' : pane || (p.guild ? 'mine' : 'directory')
  const tab = (key, text) => btn(key, text, '', selected === key ? 'class="on"' : '')
  return `<nav class="guild-tabs">${tab('directory', 'Verzeichnis')}${p.guild ? tab('mine', 'Meine Gilde') + (state.guided ? '' : tab('orders', 'Aufträge')) + tab('vault', 'Truhe & Kasse') : tab('found', 'Gründen') + '<button data-go="ranking">Rangliste</button>'}</nav>
 ${selected === 'directory' ? directory(book, p) : p.guild ? (selected === 'orders' ? orders(book.mine, p) : selected === 'vault' ? vaultView(book.mine, state) : own(book.mine, state, home)) : founding(p, home)}
 ${p.guild ? '<button data-go="ranking">Rangliste</button>' : ''}
 <details class="guild-help"><summary>Rechte und Vorteile</summary>
 <p>Mitglieder können einander weder angreifen noch bestehlen. Ihr könnt euch gegenseitig heilen, versiegeltes Gepäck bergen, die Gildentruhe nutzen und im Gildenchat schreiben. Gruppenzauber wirken auch auf Gildenmitglieder in Sichtweite. Quellsegen reicht 7 m, Chor des Lebens und Sternenwall reichen 18 m.</p>
 <p>1 · Mitglieder haben Zugang zum Gildenhaus und dürfen in Kasse &amp; Truhe einlagern.<br>2 · Herolde können den Aushang ändern, das Gildenhaus reparieren und aus Kasse &amp; Truhe entnehmen.<br>3 · Vögte laden ein, entscheiden über Bewerbungen und starten Gildenaufträge.<br>4 · Der Gildenmeister vergibt Ränge, schließt Mitglieder aus und kann die Leitung übergeben.</p></details>`
}
export function guildRequest(b, main, book, p) {
  const action = b.dataset.guild,
    id = b.dataset.item
  const guild = action === 'apply' ? id : book?.inbox.find((r) => r.id === id)?.group || p.guild
  const request = { op: 'guild', action, id, guild }
  const input = (selector) => main.querySelector(selector)?.value
  if (action === 'create') {
    request.name = input('#guild-name')
    request.crest = previewCrest(main)
  }
  if (action === 'invite' && !id) request.name = input('#guild-invite')
  if (action === 'rank') request.rank = Number(b.parentElement.querySelector('select').value)
  if (action === 'notice') request.text = input('#guild-notice')
  if (action === 'disband') request.name = input('#guild-confirm')
  if (action === 'vaultPut' || action === 'vaultTake') {
    request.item = id
    request.amount = id === 'gold' ? Math.max(1, parseInt(input('#guild-vault-gold'), 10) || 0) : Math.max(1, parseInt(b.dataset.amount, 10) || 1)
  }
  return request
}
