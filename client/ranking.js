import { rankedLink } from './heroLinks.js'
import { t, language } from './i18n.js'
import { word } from './community.js'
import { karmaText } from './justice.js'

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
const scoring = 'Ein Fertigkeitsrang bringt einen Punkt, ein Zehntel 0,1 Punkte. Jeder bekannte Spruch bringt 12 Punkte. Je Gütestufe zählt die aktive Waffe 15 Punkte, Brust und Schild je 6, die übrigen neun Rüstungs- und Schmuckplätze je 2. Zusammen sind das bis zu 225 Punkte. Karma zeigt den Ruf, zählt aber nicht zur Punktzahl.'
let serial = 0

// Keep search, filters and page controls mounted while new results arrive.
export function openRanking(main, name, send) {
  const format = new Intl.NumberFormat(language(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const number = n => format.format(n)
  const columns = ['Weltrang','Figur','Karma','Können','Ausrüstung','Magie','Gesamt'].map(k => t(k))
  const nav = (action, symbol, label) =>
    `<button data-rank="${action}" aria-label="${t(label)}" title="${t(label)}" disabled>${symbol}</button>`
  main.innerHTML = `<section class="rank-view" translate="no">
    <div class="rank-summary">
      <button data-rank="mine" disabled><span>${t('Mein Platz')}</span> <b></b> <span aria-hidden="true">›</span></button>
      <span class="rank-count"></span>
      <button data-rank="refresh" title="${t('Aktualisieren')}" aria-label="${t('Aktualisieren')}">↻</button>
    </div>
    <div class="rank-filter">
      <input type="search" maxlength="40" autocomplete="off" placeholder="${t('Figur suchen')}" aria-label="${t('Figur suchen')}">
      <select aria-label="${t('Figuren filtern')}">
        <option value="">${t('Alle')}</option>
        <option value="human">${t('Ohne KI')}</option>
        <option value="ai">${t('Nur KI')}</option>
      </select>
      <button data-rank="online" aria-pressed="false">${t('Nur online')}</button>
    </div>
    <div class="rank-list" tabindex="0" aria-label="${t('Rangliste')}">
      <table><thead><tr>${columns.map(c => '<th scope="col">'+c+'</th>').join('')}</tr></thead><tbody></tbody></table>
      <p role="status">${t('Die Rangliste wird geladen …')}</p>
    </div>
    <div class="rank-pages">
      <span aria-live="polite"></span>
      ${nav('first','«','Erste Seite')}${nav('prev','‹','Vorherige Seite')}
      <label><input type="number" inputmode="numeric" min="1" value="1" aria-label="${t('Seite')}"> / <b>1</b></label>
      ${nav('next','›','Nächste Seite')}${nav('last','»','Letzte Seite')}
    </div>
    <footer><details><summary>${t('Punkteberechnung')}</summary><p>${t('Um Mitternacht (Berliner Zeit) erhält die erste Figur ohne KI- oder Adminstatus den Himmelsdrachen bis zur nächsten Vergabe. Du findest ihn unter Heim & Tiere → Tiere.')}</p><p>${t(scoring)}</p></details>
      <button data-go="guilds">${t('Gildenverzeichnis')}<span class="key-hint"> · F3</span></button>
    </footer>
  </section>`
  const view = main.querySelector('.rank-view')
  const get = selector => view.querySelector(selector)
  const control = key => get('[data-rank="'+key+'"]')
  const search = get('input[type=search]'), type = get('select'), page = get('input[type=number]')
  const list = get('.rank-list')
  let pending, searchTimer, presenceTimer, current = 1, pages = 1, online = false
  function request(to, mode = 'page') {
    clearTimeout(searchTimer)
    clearTimeout(presenceTimer)
    presenceTimer = null
    pending = { serial: ++serial, mode }
    list.setAttribute('aria-busy','true')
    send({ op:'ranking', serial, page:to, online, type:type.value, query:search.value, mine:mode === 'mine' })
  }
  function toggle(value) {
    online = value
    control('online').setAttribute('aria-pressed',String(value))
  }
  search.oninput = () => {
    clearTimeout(searchTimer)
    clearTimeout(presenceTimer)
    presenceTimer = null
    searchTimer = setTimeout(() => request(1), 240)
  }
  search.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) request(1) }
  type.onchange = () => request(1)
  page.onchange = () => {
    const n = Math.min(pages, Math.max(1, Math.trunc(page.valueAsNumber) || current))
    page.value = n
    if (n !== current) request(n)
  }
  page.onkeydown = e => { if (e.key === 'Enter') page.blur() }
  view.onclick = e => {
    const action = e.target.closest('button')?.dataset.rank
    if (!action) return
    if (action === 'mine' || action === 'reset') {
      type.value = search.value = ''
      toggle(false)
      return request(1, action)
    }
    if (action === 'online') {
      toggle(!online)
      return request(1)
    }
    if (action === 'refresh') return request(current, 'refresh')
    request({ first:1, prev:current-1, next:current+1, last:pages }[action])
  }
  function row(q) {
    const status = q.online ? t('Online') : t('Offline')
    return `<tr class="${q.name === name ? 'mine' : ''}">
      <td><span class="${q.place <= 3 ? 'rank-medal rank-'+q.place : ''}">${q.place}</span></td>
      <td><i class="${q.online?'lit':''}" role="img" aria-label="${status}" title="${status}"></i>${rankedLink(q)}
        ${q.communityTitle ? '<small>'+esc(word(q.communityTitle))+'</small>' : ''}
        <small class="rank-parts">${columns[3]} ${number(q.ability)} · ${columns[4]} ${q.gear} · ${columns[5]} ${q.magic}</small></td>
      <td class="${q.karma < 0 ? 'outlaw' : 'virtue'}">${karmaText(q.karma)}</td>
      <td>${number(q.ability)}</td><td>${q.gear}</td><td>${q.magic}</td>
      <td>${number(q.total)}</td></tr>`
  }
  request(1)
  return {
    close() {
      clearTimeout(searchTimer)
      clearTimeout(presenceTimer)
    },
    presence() {
      if (!presenceTimer) presenceTimer = setTimeout(() => request(current, 'refresh'), 5000)
    },
    receive({ ranking, standings:s }) {
      if (!s || s.serial !== pending.serial) return
      current = s.page
      pages = s.pages
      list.removeAttribute('aria-busy')
      control('mine').disabled = !s.place
      control('mine').querySelector('b').textContent = s.place ? '#' + s.place + ' · ' + number(s.score) + ' ' + t('Pkt.') : ''
      get('.rank-count').textContent = s.total+' '+t('Figuren')+' · '+s.online+' '+t('online')
      get('.rank-pages span').textContent = s.matches+' '+t('Ergebnisse')
      control('first').disabled = control('prev').disabled = current === 1
      control('last').disabled = control('next').disabled = current === pages
      if (document.activeElement !== page) page.value = current
      page.max = pages
      get('.rank-pages b').textContent = pages
      get('tbody').innerHTML = ranking.map(row).join('')
      get('table').hidden = !ranking.length
      get('[role=status]').hidden = !!ranking.length
      if (!ranking.length) get('[role=status]').innerHTML = t('Keine Figur gefunden.')+' <button data-rank="reset">'+t('Filter zurücksetzen')+'</button>'
      if (pending.mode === 'mine') {
        const mine = get('.mine')
        if (mine) list.scrollTop = mine.offsetTop - (list.clientHeight - mine.offsetHeight) / 2
      } else if (pending.mode !== 'refresh') list.scrollTop = 0
    },
  }
}
