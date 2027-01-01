import { profilePaths } from './heroLinks.js'
import { names, skills, spells } from './world.js'
import { gear, equipped } from './equipment.js'
import { groups, maxima } from './progression.js'
import { rideables as mounts } from './mounts.js'
import { help, englishHelp, choices, looks, titles, pets, values, bounds, normalized, teleportPoint } from './gmData.js'
import { language, t, confirmText } from './i18n.js'
import { art } from './itemArt.js'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const button = (text, cmd) => `<button type="button" data-command="${esc(cmd)}">${esc(text)}</button>`
const row = (text, right, image = '') => `<div class="gm-row">${image}<span>${text}</span>${right}</div>`
const section = (title) => `<h3>${title}</h3>`
const numeric = (label, action, n, min = 0, max = 100, icon = '') =>
  row(
    esc(label),
    `<form data-action="${action}"><input type="number" aria-label="${esc(label)}" required min="${min}" max="${max}" value="${n}"><button>Setzen</button></form>`,
    icon,
  )
const toggle = (on, cmd) => button(on ? 'Entfernen' : 'Hinzufügen', cmd + (on ? ' aus' : ' an'))
const pages = {
  stats: 'Figur',
  specialization: 'Spezialisierung',
  skills: 'Fertigkeiten',
  book: 'Zauber',
  bag: 'Gepäck',
  look: 'Aussehen',
  pets: 'Tiere',
  tp: 'Teleport',
  help: 'Befehle',
}

function contents(data, page) {
  const p = data.hero
  if (page === 'help')
    return (p.betaLevel == null ? '' : row('Dauerhafter Beta-Start', '<code>/beta 50 · /beta 75</code>')) +
      (language() === 'en' ? englishHelp : help)
      .map(([cmd, what]) => row(esc(what), '<code>' + esc(cmd) + '</code>')).join('')
  if (page === 'tp') {
    if (!data.self) return '<p>Betritt mit einer Figur die Welt, um dich zu teleportieren.</p>'
    const places = [
      ...data.rows.filter((o) => o.active && o.id !== data.self).map((o) => ['@' + o.name, 'Online']),
      ...data.places,
    ]
    let group = ''
    return (
      '<p>Reise mit deiner eigenen Figur zum Ziel.</p><form data-action="/tp"><input required placeholder="X Z · -255 13" aria-label="Koordinaten"><button>Reisen</button></form>' +
      places
        .map(([name, category]) => {
          const title = group === category ? '' : section(category)
          group = category
          const label = name.startsWith('@') ? '<span translate="no">' + esc(name) + '</span>' : esc(name)
          return title + row(label, button('Reisen', '/tp ' + name))
        })
        .join('')
    )
  }
  if (page === 'specialization') return profilePaths(p.mastery)
  if (p.locked) return '<p>Bearbeitung nach Wiederkehr, Haft oder Fahrt möglich.</p>'
  if (p.testing && p.id !== data.self) return '<p>Diese Figur verwendet gerade ein Testprofil.</p>'
  if (page === 'stats') {
    const max = maxima(p)
    return (
      (data.self === p.id
        ? `<article><b>${p.testing ? 'Testprofil aktiv' : 'Hochstufige Figur ausprobieren'}</b>
  <p>${p.testing ? 'Beim Beenden werden Fertigkeiten, Grundwerte und Zauber zurückgesetzt.' : 'Alle Fertigkeiten und Grundwerte auf 100, alle Sprüche gelernt. Endet bei Abmeldung, Tod oder mit /test aus.'} Gepäck, Quests und die Welt bleiben echt.</p>
  <p>${language() === 'en' ? 'Pack → Rune workshop → Test runes. Try all 125 variants without spending items.' : 'Rucksack → Runenwerkstatt → Test-Runen. Alle 125 Varianten ohne Materialkosten ausprobieren.'}</p>
  <p><b>Karte ohne Nebel</b> · Während des Tests bleibt dein Erkundungsstand unverändert.</p>
  <p><b>${!p.testing || p.freeCombat ? 'Ohne Verbrauch' : 'Mit Verbrauch'}</b> · Zutaten, Pfeile und Waffenverschleiß im Kampf. Mana, Ausdauer und Abklingzeiten gelten immer.</p>
  ${p.testing ? button(p.freeCombat ? 'Verbrauch einschalten' : 'Verbrauch ausschalten', p.freeCombat ? '/verbrauch an' : '/verbrauch aus') + ' ' + button('Test beenden', '/test aus') : button('Rang 100 testen', '/test 100')}</article>`
        : '') +
      (p.betaLevel != null && !p.testing
        ? `<article><b>Dauerhafter Beta-Start</b>
          <p>Alle Grundwerte und Fertigkeiten mindestens auf Zielrang, alle Zauber und Kampfkünste bis dahin. Höhere Werte bleiben erhalten. Normale Kosten und Fortschritt.</p>
          <p>Seltene Ausrüstung auf Rang 50, epische auf Rang 75. Dazu Zutaten, Kampfmittel, Pfeile, Tränke und Verbände.</p>
          <p>${language() === 'en' ? 'Claim five runes, gold and dust at the workshop. Visit Tharion for epic runes.' : 'Fünf Wahlrunen samt Gold und Staub in der Werkstatt abholen. Epische Runen gibt es bei Tharion.'}</p>
          ${p.betaLevel ? '<p>Bereits vergeben · Beta ' + p.betaLevel + '</p>' : ''}
          ${p.betaLevel < 50 ? button('Beta 50', '/beta 50') : ''}
          ${p.betaLevel < 75 ? button('Beta 75', '/beta 75') : ''}</article>`
        : '') +
      section('Grundwerte und Vorräte') +
      `<p>Höchstwerte dieser Figur · ${max.hp} Leben · ${max.sp} Ausdauer · ${max.mp} Mana. Erhöhe zuerst Stärke, Geschick oder Intelligenz und fülle anschließend die Balken auf.</p>` +
      Object.entries(values)
        .map(([k, v]) =>
          numeric(
            v,
            '/wert ' + k,
            Math.ceil(k === 'gold' ? p.bag.gold || 0 : (p.stats[k] ?? p[k] ?? 0)),
            ...bounds(k, p),
          ),
        )
        .join('') +
      button('Leben, Mana und Ausdauer auffüllen', '/heilen')
    )
  }
  if (page === 'skills')
    return (
      numeric('Alle Fertigkeiten', '/skill alle', '') +
      Object.entries(groups)
        .map(
          ([label, list]) =>
            section(label) +
            Object.keys(list)
              .map((k) => numeric(skills[k], '/skill ' + k, p.skills[k] || 0))
              .join(''),
        )
        .join('')
    )
  if (page === 'book')
    return (
      button('Alle lernen', '/zauber alle an') +
      button('Alle vergessen', '/zauber alle aus') +
      Object.entries(spells)
        .map(([k, o]) =>
          row(
            esc(o.name) +
              '<small>Magie ' +
              o.level +
              (p.book.includes(k) ? ' · gelernt' : '') +
              '</small>',
            button(
              p.book.includes(k) ? 'Vergessen' : 'Lernen',
              '/zauber ' + k + (p.book.includes(k) ? ' aus' : ' an'),
            ),
            art(k),
          ),
        )
        .join('')
    )
  if (page === 'bag')
    return (
      button('Ausrüstungspaket ergänzen', '/paket') +
      button('Waffen reparieren', '/reparieren') +
      '<p>Das Paket ergänzt dauerhaft legendäre Waffen, alle Rüstungsteile, Schmuck und Schild sowie je 50 Pfeile, Verbände und Zutaten. Setze einen Bestand auf 0, um ihn zu entfernen.</p>' +
      Object.entries(names)
        .sort(
          ([a], [b]) =>
            Number(!!p.bag[b]) - Number(!!p.bag[a]) || t(names[a]).localeCompare(t(names[b]), language()),
        )
        .map(([k, v]) => {
          const equip =
            gear[k] &&
            p.bag[k] &&
            !((p.weapon === gear[k].slot || !gear[k].damage) && equipped(p, gear[k].slot)?.id === k)
          return numeric(
            v,
            '/item ' + k,
            p.bag[k] || 0,
            0,
            1000000,
            art(k) + (equip ? button('Anlegen', '/ausrüsten ' + k) : ''),
          )
        })
        .join('')
    )
  if (page === 'pets')
    return (
      section('Reittiere') +
      Object.entries(titles(mounts))
        .map(([k, v]) => row(esc(v), toggle(p.steeds.includes(k), '/reittier ' + k)))
        .join('') +
      section('Begleiter · ' + p.pets.length + ' / 6') +
      Object.entries(pets)
        .map(([k, v]) => numeric(v, '/tier ' + k, p.pets.filter((id) => id === k).length, 0, 6))
        .join('')
    )
  if (page === 'look')
    return (
      row(
        'Name',
        `<form data-action="/name"><input required maxlength="18" aria-label="Name" value="${esc(p.name)}"><button>Ändern</button></form>`,
      ) +
      Object.entries(looks)
        .map(([k, v]) =>
          row(
            v,
            `<form data-action="/look ${k}"><select aria-label="${v}">${choices[k].map((o, i) => `<option ${(p.look[k] ?? p[k]) === i ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select><button>Setzen</button></form>`,
          ),
        )
        .join('')
    )
}

export function gmPanel(send, feedback) {
  const dialog = document.createElement('div'),
    shortcut = document.querySelector('#admin-menu')
  dialog.id = 'gm'
  let current,
    page = 'stats',
    filter = '',
    allowed = false
  const reset = () => {
    dialog.remove()
    dialog.replaceChildren()
    current = null
    page = 'stats'
    filter = ''
  }
  const request = (text, target) => send({ op: 'gm', text, ...(target ? { target } : {}) })
  const run = async (text) => {
    if (!text) return
    const p = current.hero
    const tp = text.startsWith('/tp ')
    if (
      !tp &&
      (p.id !== current.self || /^\/(?:beta |paket|skill alle|zauber alle aus|name )/.test(text)) &&
      !await confirmText(p.name + ' · ' + text + '\n' + t('Änderung übernehmen?'))
    )
      return
    if (allowed && current?.hero.id === p.id) request(text, tp ? current.self : p.id)
  }
  function applyFilter() {
    for (const el of dialog.querySelectorAll('.gm-row'))
      el.hidden = !normalized(el.textContent).includes(normalized(filter)) &&
        !normalized(t(el.textContent)).includes(normalized(filter))
    for (const el of dialog.querySelectorAll('h3')) {
      let next = el.nextElementSibling
      while (next?.hidden) next = next.nextElementSibling
      el.hidden = !next?.classList.contains('gm-row')
    }
  }
  function paint(keep = false) {
    const scroll = keep ? dialog.querySelector('section')?.scrollTop : 0
    if (!keep) filter = ''
    const { hero: p, rows, self, message } = current
    dialog.innerHTML = `<div class="gm-select"><select aria-label="Figur auswählen" id="gm-target">${rows.map((o) => `<option value="${esc(o.id)}" ${o.id === p.id ? 'selected' : ''}>${esc(o.name)}${o.id === self ? ' · Ich' : o.active ? ' · Online' : ' · Offline'}</option>`).join('')}</select>
   <span>${esc(p.zone)}${p.testing ? ' · Test aktiv' : ''}</span>${p.automated ? `<button data-do="editAgent" data-id="${esc(p.id)}">KI-Profil</button>` : ''}<button data-refresh>Aktualisieren</button></div>
   <nav>${Object.entries(pages)
     .map(([k, v]) => `<button data-tab="${k}" aria-pressed="${k === page}">${v}</button>`)
     .join('')}</nav>
   <div class="gm-info"><input id="gm-find" type="search" aria-label="Einträge suchen" placeholder="${pages[page]} durchsuchen" value="${esc(filter)}"><output role="status">${esc(message || (page === 'tp' ? 'Du selbst reist.' : page === 'help' ? 'Befehle im Chat sind privat.' : p.testing ? 'Test aktiv · Gepäck und Welt bleiben echt.' : 'Änderungen werden sofort gespeichert.'))}</output></div>
   <section data-scroll>${contents(current, page)}</section>`
    applyFilter()
    if (scroll) dialog.querySelector('section').scrollTop = scroll
  }
  dialog.oninput = (e) => {
    if (e.target.id !== 'gm-find') return
    filter = e.target.value
    applyFilter()
  }
  dialog.onchange = (e) => {
    if (e.target.id !== 'gm-target') return
    const target = e.target.value
    e.target.value = current.hero.id
    request('/admin', target)
  }
  dialog.onsubmit = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const field = e.target.elements[0]
    if (e.target.dataset.action === '/tp' && !teleportPoint(field.value)) {
      dialog.querySelector('output').textContent = t('Koordinaten') + ' · X Z · -255 13'
      field.focus()
      return
    }
    run(e.target.dataset.action + ' ' + field.value.trim())
  }
  dialog.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.hasAttribute('data-refresh')) return request('/admin', current.hero.id)
    if (b.dataset.tab) {
      page = b.dataset.tab
      current.message = ''
      return paint()
    }
    if (b.dataset.command) run(b.dataset.command)
  }
  return {
    mount(holder, target, fromChat) {
      holder.replaceChildren(dialog)
      dialog.textContent = '…'
      if (!fromChat) request('/admin',target)
    },
    role(value) {
      allowed = !!value
      shortcut.hidden = !allowed
      document.querySelector('[data-channel=admin]').hidden = !allowed
      if (!allowed) shortcut.textContent = 'Admin'
      document.body.classList.toggle('gm-access', allowed)
      if (!allowed) reset()
    },
    get allowed() {
      return allowed
    },
    get open() {
      return dialog.isConnected
    },
    close: reset,
    receive(data) {
      if (data.error) {
        if (dialog.isConnected && current) {
          dialog.querySelector('output').textContent = data.error
          dialog.querySelector('#gm-target').value = current.hero.id
        } else if (dialog.isConnected) dialog.textContent = data.error
        else feedback(data.error, 'bad')
        return
      }
      if (!allowed) return
      if (!data.hero) {
        if (data.teleported) dialog.remove()
        if (data.message) feedback(data.message, 'gold')
        return
      }
      const keep = dialog.isConnected && current?.hero.id === data.hero.id
      if (!dialog.isConnected) return
      if (data.help) page = 'help'
      current = data
      paint(keep)
    },
  }
}
