import { guide } from './fieldguide.js'
import { waypoints } from './journeys.js'
import { swimming } from './land.js'
import { journal } from './journal.js'
import { events } from './events.js'
import { beginDialogue, talkButton } from './dialogue.js'
import { patrons, residents, traders, direction } from './quests.js'
import { surface } from './chart.js'
import { depthAt, depths, species } from './depths.js'
import { weapons, attributes, groups, maxima, rank } from './progression.js'
import { spells, weatherNames, towns, ruins, town, localObjects, markets, SIZE } from './world.js'
import {
  dist,
  safe,
  zone,
  skills,
  icons,
  names,
  recipes,
  price,
  label,
  actions,
  hints,
} from './world.js'
export const $ = (s) => document.querySelector(s)
const paths = {
  bow: 'M4 3C10 2 11 6 14 9L15 10C18 13 22 14 21 20M4 3L6 18L21 20M3 21L21 3M15 3H21V9M4 17L7 20',
  arrow: 'M2 22L21 3M14 4L21 3L20 10L14 4M2 22V17L6 13V18H11L7 22H2',
  quests:
    'M6 3H20Q23 3 22 8H18V6Q18 3 20 3 M18 6V19Q18 22 15 22H4Q1 22 2 17H14Q13 22 16 22 M6 17V6Q6 3 9 3 M9 8H15 M9 12H13',
  magic: 'M12 1L14 9L22 12L14 14L12 23L10 14L2 12L10 9Z M4 3V7 M2 5H6 M20 17V21 M18 19H22',
  bag: 'M9 5V4Q9 2 12 2T15 4V5 M4 17V11A7 6 0 0 1 11 5H13A7 6 0 0 1 20 11V19Q20 22 17 22H7Q4 22 4 19Z M8 10H16 M8 21V15H16V21 M12 14V17 M4 13H2V19H4 M20 13H22V19H20',
  skills:
    'M12 6Q6 2 2 4V19Q6 17 12 21Q18 17 22 19V4Q18 2 12 6V21 M5 8L9 9 M5 12L9 13 M15 9L19 8 M15 13L19 12',
  craft:
    'M4 20L13 10L16 13L6 22Z M9 5L13 2L22 11L18 15L15 12L16 10L12 6L10 7Z M9 14L3 8L2 4L6 5L11 11 M15 16L20 21L21 19L16 14',
  home: 'M2 12L12 3L22 12 M5 10V21H10V14H14V21H19V10 M16 6V4H19V9',
  settings:
    'M9 4L10 2H14L15 4L17 5L20 5L22 9L20 11V13L22 15L20 19L17 19L15 20L14 22H10L9 20L7 19H4L2 15L4 13V11L2 9L4 5L7 5Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
  map: 'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22Z M9 2V19 M15 5V22',
  safe: 'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6Z M8 12L11 15L16 9',
  bad: 'M3 3L7 4L19 16L16 19L4 7Z M14 20L20 14 M17 18L21 22 M16 8L20 4 M7 15L3 19',
  sun: 'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12 M12 1V4 M12 20V23 M1 12H4 M20 12H23 M5 5L7 7 M17 17L19 19 M5 19L7 17 M17 7L19 5',
  chat: 'M3 4H21V17H10L4 21V17H3Z M7 9H17 M7 13H13',
  market: 'M3 10L5 3H19L21 10Q19 15 15 11Q12 15 9 11Q5 15 3 10 M5 13V21H19V13 M10 21V16H14V21',
}
export const icon = (k) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>'
const titles = {
  dialogue: 'Gespräch',
  guidebook: 'Bestiarium',
  quests: 'Auftragsbuch',
  magic: 'Zauberbuch',
  bag: 'Rucksack',
  skills: 'Fertigkeiten',
  craft: 'Handwerk',
  home: 'Heim & Tiere',
  settings: 'Einstellungen',
  map: 'Weltkarte',
  market: 'Markt von Lichtfurt',
}
export const menus = {
  magic: 'B',
  bag: 'I',
  skills: 'K',
  craft: 'C',
  home: 'H',
  settings: 'O',
  map: 'M',
}
const picture = (i) =>
  'background-position:' + ((i % 4) * 100) / 3 + '% ' + (Math.floor(i / 4) * 100) / 3 + '%'
const art = (k) =>
  ['bow', 'arrow'].includes(k)
    ? '<div class="art bow-art">' + icon(k) + '</div>'
    : '<div class="art" style="' + picture(icons[k]) + '"></div>'
const row = (k, text, btn = '') =>
  '<div class="row">' + (k ? art(k) : '') + '<div>' + text + '</div>' + btn + '</div>'
const button = (txt, op, item = '', disabled = false) =>
  '<button data-op="' +
  op +
  '" data-item="' +
  item +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  txt +
  '</button>'
const money = (p) => row('gold', '<strong>' + (p.bag.gold || 0) + ' Gold</strong>')
const tags = {
  bow: 'Für Fernangriffe mit Pfeilen',
  arrow: 'Munition für den Bogen',
  shield: 'Pariert automatisch',
  mace: 'Schwere Nahkampfwaffe',
  rapier: 'Schnelle Nahkampfwaffe',
  lockpick: 'Öffnet eine verschlossene Truhe',
  bandage: 'Versorgt Wunden',
  rune: 'Reise zwischen Städten über M',
  resin: 'Zauberzutat aus Holz',
  dew: 'Zauberzutat vom Angeln',
  shard: 'Zauberzutat aus Eisenadern',
  armor: '−4 Schaden durch Kreaturen',
  sword: '+12 Nahkampfschaden',
  ruby: 'Opfergabe oder Tierfutter',
  potion: 'Heilt 45 Leben',
  bread: 'Heilt 15 Leben und füllt Ausdauer',
  chest: 'Zum Hausbau',
  fish: 'Zum Zähmen und Züchten',
}
export function log(text, tone = '') {
  const e = document.createElement('div')
  e.textContent = text
  e.className = tone
  const box = $('#history')
  box.append(e)
  if (box.children.length > 70) box.firstChild.remove()
  if (tone === 'world' && $('#channels button').className !== 'on') e.hidden = true
  box.scrollTop = box.scrollHeight
}
let heraldTimer
export function announce({ kind, area, message, phase }) {
  const title = events[kind].title + ' · ' + area
  log(title + ' · ' + message, 'gold')
  const el = $('#herald')
  clearTimeout(heraldTimer)
  setText(el.querySelector('strong'), title)
  setText(el.querySelector('span'), message)
  el.hidden = false
  heraldTimer = setTimeout(
    () => {
      el.hidden = true
    },
    phase === 'join' ? 5000 : 7500,
  )
}
function updateEvent(state) {
  const e = state.worldEvent,
    card = $('#world-event')
  card.hidden = !e
  if (!e) return
  const p = state.me,
    info = events[e.kind],
    seconds = Math.max(0, Math.ceil((e.expires - state.now) / 1000))
  const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  const point = e.points.reduce((a, b) => (dist(p, b) < dist(p, a) ? b : a))
  const where = depthAt(p) ? 'An der Oberfläche' : direction(p, point, false)
  const count = e.total - e.points.length + ' / ' + e.total
  if (card.dataset.kind !== e.kind) {
    card.dataset.kind = e.kind
    card.querySelector('.pennant').innerHTML = icon(e.kind === 'stars' ? 'magic' : 'bad')
    setText(card.querySelector('strong'), info.title)
  }
  setText(card.querySelector('time'), time)
  setText($('#event-progress'), count + '  ·  ' + where)
  const target = $('#event-target')
  if (target)
    setText(target, count + ' · ' + time + ' übrig\n' + (depthAt(p) ? where : direction(p, point)))
}
export function notice(text, tone = 'gold') {
  const e = document.createElement('div'),
    c = $('#notices')
  e.textContent = text
  e.className = tone
  c.append(e)
  if (c.children.length > 3) c.firstChild.remove()
  setTimeout(() => e.remove(), 2550)
}
export function setText(el, t) {
  if (el.textContent !== t) el.textContent = t
}
export function setup(send, act, quality, sound, cast) {
  let page = '',
    tab = 'shop',
    state,
    dialog,
    reply,
    stories = false,
    signature = '',
    shop = '',
    lite = new URLSearchParams(location.search).has('lite') || matchMedia('(pointer:coarse)').matches,
    audio = true,
    channel = 'world',
    lastMap = 0,
    zoneName = ''
  const panel = $('#panel'),
    main = $('main')
  const bar = $('#bar'),
    menu = $('#menu')
  for (let i = 1; i <= 8; i++)
    bar.insertAdjacentHTML(
      'beforeend',
      '<button class="action art" aria-label="' +
        actions[i] +
        '" data-act="' +
        i +
        '" style="' +
        picture(i) +
        '"><kbd>' +
        i +
        '</kbd>' +
        (i === 1
          ? '<span class="bow-art" hidden>' +
            icon('bow') +
            '</span><span id="ammo" class="count" hidden></span>'
          : '') +
        (i === 8 ? '<span class="count"></span>' : '') +
        '</button>',
    )
  for (const [k, v] of Object.entries(menus))
    if (k !== 'map')
      menu.insertAdjacentHTML(
        'beforeend',
        '<button aria-label="' +
          titles[k] +
          '" class="shortcut" data-go="' +
          k +
          '">' +
          icon(k) +
          '<kbd>' +
          v +
          '</kbd></button>',
      )
  $('#journal').innerHTML = icon('quests') + '<span>Aufträge</span><b>J</b>'
  $('#send span').innerHTML = icon('chat')
  $('#send').onsubmit = (e) => {
    e.preventDefault()
    let input = $('#line')
    if (input.value.trim()) send({ op: 'chat', text: input.value })
    input.value = ''
    input.blur()
  }
  $('#fold').onclick = () => $('#chat').classList.toggle('folded')
  ;[...$('#channels').children].slice(0, 2).forEach(
    (b, i) =>
      (b.onclick = () => {
        channel = i ? 'sys' : 'world'
        $('#channels button.on').classList.remove('on')
        b.classList.add('on')
        for (const e of document.querySelectorAll('#history .world')) e.hidden = channel !== 'world'
        $('#history').scrollTop = $('#history').scrollHeight
      }),
  )
  const tip = $('#tip')
  for (const el of document.querySelectorAll('[data-act],.shortcut')) {
    el.onmouseenter = () => {
      if (document.body.classList.contains('touch')) return
      const key = el.dataset.act,
        k = el.dataset.go,
        u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui'))
      tip.innerHTML = key
        ? '<strong class="gold">' + actions[key] + '</strong><br>' + hints[key]
        : titles[k] + ' · ' + menus[k]
      tip.style.display = 'block'
      let r = el.getBoundingClientRect()
      tip.style.left =
        Math.min((r.left + r.width / 2) / u, innerWidth / u - tip.offsetWidth / 2 - 9) + 'px'
      tip.style.bottom = (innerHeight - r.top) / u + 20 + 'px'
    }
    el.onmouseleave = () => (tip.style.display = 'none')
  }
  function showBook(series) {
    dialog = null
    stories = series
    signature = ''
    main.scrollTop = 0
    render()
  }
  function conversation(m) {
    if (m.update || m.finished) {
      if (page !== 'quests' || dialog?.conversation !== m.conversation) return
      if (m.finished) return open('')
    }
    if (page !== 'quests') open('quests')
    dialog = m
    signature = ''
    main.scrollTop = 0
    render()
  }
  function open(k, shopID) {
    dialog = null
    if (!state) return
    if (reply) main.replaceChildren()
    reply = null
    page = page === k ? '' : k
    panel.hidden = !page
    signature = ''
    shop = shopID || ''
    tab = shop ? 'market' : 'shop'
    tip.style.display = 'none'
    for (const el of menu.children) el.classList.toggle('on', el.dataset.go === page)
    if (!page) return
    panel.className = page
    $('#badge').innerHTML = icon(page === 'guidebook' ? 'skills' : page === 'dialogue' ? 'chat' : page)
    $('h2').textContent = shop ? 'Hausladen' : titles[page]
    main.scrollTop = 0
    render()
  }
  $('#close').onclick = () => open('')
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const { act: key, go, op, item } = b.dataset
    if (key) {
      act(+key)
      return
    }
    if (go) {
      open(go)
      return
    }
    if (!op) return
    if (op === 'journal' || op === 'stories') return showBook(op === 'stories')
    if (op === 'journey') {
      send({ op, series: item, step: Number(b.dataset.step), route: Number(b.dataset.route) })
      return
    }
    if (op === 'dialogue') {
      open('dialogue')
      $('h2').textContent = residents.find((n) => n.id === item).name
      reply = beginDialogue(main, item, send)
      return
    }
    if (op === 'talk') {
      act(0, item)
      return
    }
    if (op === 'quest') {
      const { npc, action } = b.dataset
      if (
        action !== 'cancel' ||
        confirm('Diesen Auftrag wirklich aufgeben? Der Fortschritt geht verloren.')
      )
        send({ op, action, npc, id: item })
      return
    }
    if (op === 'cast') {
      cast(item)
      return
    }
    if (op === 'skill') {
      send({ op, skill: item })
      return
    }
    if (op === 'travel') {
      send({ op, name: item })
      return
    }
    if (op === 'store') {
      open('market', item)
      return
    }
    if (op === 'tab') {
      tab = item
      signature = ''
      render()
      return
    }
    if (op === 'quality') {
      lite = !lite
      quality(lite)
      signature = ''
      render()
      return
    }
    if (op === 'sound') {
      audio = !audio
      sound.mute(!audio)
      signature = ''
      render()
      return
    }
    if (op === 'name') {
      send({ op, name: $('#rename').value })
      return
    }
    if (op === 'offer') {
      send({ op, shop, item: $('#good').value, gold: +$('#price').value })
      return
    }
    if (op === 'take') {
      send({ op, shop, id: item })
      return
    }
    if (op === 'stash' || op === 'out') {
      send({ op: 'stash', out: op === 'out', item })
      return
    }
    if (op === 'pet' || op === 'release') {
      if (op === 'release' && !confirm('Dieses Tier endgültig freilassen?')) return
      send({ op: 'pet', index: +item, release: op === 'release' })
      return
    }
    send({ op, item })
  })
  main.oninput = (e) => {
    if (e.target.dataset.volume) sound.volume(e.target.dataset.volume, e.target.value / 100)
  }
  function render() {
    if (!page || page === 'dialogue') return
    const p = state.me,
      home = state.homes.find((o) => o.owner === p.id),
      near = home && dist(home, p) < 6
    const owner = state.homes.find((h) => h.id === shop)?.owner
    const sig = JSON.stringify(
      page === 'quests'
        ? [
            p.quests,
            p.journeys,
            p.ordersDone,
            p.bag,
            Math.round(p.x),
            Math.round(p.z),
            state.entities.filter((o) => o.type === 'npc' && dist(o, p) <= 2.6).map((o) => o.id),
          ]
        : page === 'settings'
          ? [p.name, lite, audio, state.online]
          : page === 'map'
            ? [town(p)?.name, depthAt(p)?.name, p.bag.rune, state.worldEvent?.id]
            : [
                p.bag,
                p.skills,
                home,
                p.pets,
                near,
                page === 'home' ? state.buildProblem : null,
                state.offers,
                tab,
                p.bounty,
                p.weapon,
                p.stats,
                p.training,
                state.rules.pvp,
                page === 'magic' ? Math.floor(p.mp) : 0,
              ],
    )
    if (sig === signature) return
    signature = sig
    const pos = main.scrollTop
    let html = ''
    if (page === 'quests') html = journal(state, dialog, art, stories)
    if (page === 'bag') {
      html =
        money(p) +
        '<h3>Waffenwahl</h3><div class="modes">' +
        Object.entries(weapons)
          .map(([k, w]) =>
            button((p.weapon === k ? '✓ ' : '') + w.name, 'weapon', k, !!w.item && !p.bag[w.item]),
          )
          .join('') +
        '</div><p class="equipped">Aktiv · ' +
        weapons[p.weapon].name +
        ' · ' +
        weapons[p.weapon].range +
        ' m' +
        (p.weapon === 'archery' ? ' · ' + (p.bag.arrow || 0) + ' Pfeile' : '') +
        '</p>' +
        (p.weapon === 'archery'
          ? '<p>' +
            (p.bag.arrow
              ? 'Klicke zum Schießen auf einen Gegner oder visiere ihn mit Umschalt + Klick an und drücke 1.'
              : 'Keine Pfeile. Stelle unter C aus 1 Holz und 1 Eisenerz zehn Pfeile her oder kaufe sie am Markt.') +
            '</p>'
          : !p.bag.bow
            ? '<p>Für den Fernkampf brauchst du einen Bogen und Pfeile. Beides gibt es am Markt und im Handwerk (C).</p>'
            : '') +
        '<h3>Im Gepäck</h3>'
      for (const [k, n] of Object.entries(p.bag))
        if (k !== 'gold') {
          const equip =
            k === 'sword' ? 'blade' : Object.keys(weapons).find((key) => weapons[key].item === k)
          html += row(
            k,
            names[k] + ' × ' + n + '<small>' + (tags[k] || 'Rohstoff') + '</small>',
            equip
              ? p.weapon === equip
                ? '<span class="sys">Angelegt</span>'
                : button('Anlegen', 'weapon', equip)
              : k === 'bandage'
                ? button('Verbinden', 'bandage')
                : k === 'potion'
                  ? '<button data-act="8">Trinken</button>'
                  : k === 'bread'
                    ? button('Essen', 'eat')
                    : k === 'shield' || k === 'armor'
                      ? '<span class="sys">Angelegt</span>'
                      : '',
          )
        }
      html +=
        '<h3>Ausrüstung</h3><p>Werkzeuge und eine einfache Klinge hast du immer dabei. Die Klinge verwendet automatisch dein bestes Schwert. Rüstung und Schild wirken, sobald du sie trägst. Beim Tod bleibt dein gesamtes Gepäck samt Gold zurück.</p><button data-go="craft">Zum Handwerk</button>'
    }
    if (page === 'magic') {
      html =
        '<p>Umschalt + Klick visiert eine Kreatur an. Ohne Ziel triffst du den nächsten Gegner. Andere Spieler musst du anklicken.</p>'
      for (const [k, v] of Object.entries(spells)) {
        const enough = Object.entries(v.cost).every(([i, n]) => p.bag[i] >= n) && p.mp >= v.mana
        html +=
          '<div class="row"><span class="sigil ' +
          k +
          '">' +
          v.symbol +
          '</span><div><strong>' +
          v.name +
          '</strong> · ' +
          v.mana +
          ' MP<small>' +
          v.desc +
          '</small><small>' +
          Object.entries(v.cost)
            .map(([i, n]) => names[i] + ' ' + (p.bag[i] || 0) + '/' + n)
            .join(' · ') +
          '</small></div>' +
          button('Wirken · ' + v.shortcut, 'cast', k, !enough) +
          '</div>'
      }
      html +=
        '<h3>Zutaten finden</h3><p>4 · Bäume liefern Glutharz.<br>5 · Eisenadern liefern Mondsplitter.<br>6 · Angeln liefert Flusstau.<br>E · Sammle violettes Sternkraut.</p>'
    }
    if (page === 'skills') {
      html =
        '<div class="stats">' +
        Object.entries(attributes)
          .map(
            ([k, n]) =>
              '<div>' + n + '<b>' + p.stats[k] + '</b><small>' + p.training[k] + ' / 10</small></div>',
          )
          .join('') +
        '</div><p>Je zehn Übungen steigern den zugehörigen Grundwert bis 100. Stärke erhöht Leben und Waffenschaden, Geschick die Ausdauer, Intelligenz Mana und Zauberschaden.</p>'
      for (const [group, entries] of Object.entries(groups)) {
        html += '<h3>' + group + '</h3>'
        for (const [k, [name, stat, desc, action]] of Object.entries(entries)) {
          html += row(
            '',
            '<strong>' +
              name +
              '</strong> · ' +
              rank(p, k) +
              '/100<div class="grow"><div style="width:' +
              rank(p, k) +
              '%"></div></div><small>' +
              desc +
              ' · ' +
              attributes[stat] +
              '</small>',
            action ? button(action, 'skill', k) : '',
          )
        }
      }
      html +=
        '<h3>Kopfgeld · ' +
        p.bounty +
        ' Gold</h3><p>Außerhalb der Schutzzonen sind Kämpfe und Diebstahl zwischen Spielern möglich. Wer Unschuldige tötet oder stiehlt, bekommt ein Kopfgeld.</p>'
    }
    if (page === 'craft') {
      html = '<p>Sammle Material und stelle unterwegs Ausrüstung und Vorräte her.</p>'
      for (const [k, r] of Object.entries(recipes)) {
        const enough = Object.entries(r.cost).every(([i, n]) => p.bag[i] >= n)
        html += row(
          k,
          '<strong>' +
            names[k] +
            ' × ' +
            (r.qty || 1) *
              (1 + (r.skill === 'smith' ? 0 : Math.min(3, Math.floor(rank(p, r.skill) / 10)))) +
            '</strong><small>' +
            Object.entries(r.cost)
              .map(([i, n]) => names[i] + ' ' + (p.bag[i] || 0) + '/' + n)
              .join(' · ') +
            '</small><small>' +
            tags[k] +
            '</small>',
          button('Herstellen', 'craft', k, !enough),
        )
      }
      html +=
        '<h3>Material finden</h3><p>Fälle Bäume mit 4, gewinne Erz an grauen Felsen mit 5 und angle am Fluss mit 6. Sammle violettes Sternkraut mit E.</p>'
    }
    if (page === 'guidebook') html = guide(tab, button)
    if (page === 'home') {
      if (!home)
        html =
          '<h3>Ein Haus bauen</h3><p>1. Sammle 8 Holz (4) und 2 Eisenerz (5). Stelle mit C einen Bausatz her oder kaufe ihn am Markt für 52 Gold.</p><p>2. Suche außerhalb der Stadt eine Lichtung. Der Kreis markiert den Bauplatz 4,3 m nördlich von dir. Mit WASD kannst du ihn verschieben.</p>' +
          (state.buildProblem
            ? '<span class="gold">' + state.buildProblem + '</span>'
            : '<span class="sys">Bauplatz frei · Ein Haus pro Figur</span>') +
          row(
            'chest',
            'Bausatz × ' + (p.bag.chest || 0),
            button('Haus errichten', 'build', '', !p.bag.chest || !!state.buildProblem),
          ) +
          '<button data-go="craft">Zum Handwerk</button>'
      else {
        html =
          '<p>Dein Heim bei ' +
          Math.round(home.x) +
          ' / ' +
          Math.round(home.z) +
          ' ist ' +
          Math.round(dist(p, home)) +
          ' m entfernt. Lager und Zucht sind direkt am Haus verfügbar.</p>'
        if (near) {
          html +=
            button('Dachfarbe', 'style') +
            ' ' +
            button('Vorplatz', 'decor') +
            ' ' +
            button('Hausladen', 'store', home.id) +
            '<h3>Lager</h3>'
          for (const k of Object.keys(names))
            if (p.bag[k] || home.bag[k])
              html += row(
                k,
                names[k] +
                  '<small>Bei dir ' +
                  (p.bag[k] || 0) +
                  ' · Hier ' +
                  (home.bag[k] || 0) +
                  '</small>',
                button('Lagern', 'stash', k, !p.bag[k]) + button('Nehmen', 'out', k, !home.bag[k]),
              )
          html +=
            '<h3>Zucht</h3><p>Du brauchst zwei Tiere der aktiven Art und drei Forellen.</p>' +
            button('Züchten', 'breed')
        }
      }
      html =
        '<button data-go="guidebook">Bestiarium · ' +
        Object.keys(species).length +
        ' Arten</button>' +
        html
      html +=
        '<h3>Tiere · ' +
        p.pets.length +
        ' / 6</h3><p>Mit 7 zähmst du Tiere. Hasen und Hirsche mögen Sternkraut, Füchse, Schnee-Eulen und Wölfe Forellen. Keiler brauchen Brot, Lindwürmer Feuerherzen. Schwäche aggressive Tiere zuerst.</p>'
      p.pets.forEach((v, i) => {
        html += row(
          '',
          label[v] + (!i ? ' · Aktiv' : ''),
          (i ? button('Aktiv', 'pet', i) : '') + button('Freilassen', 'release', i),
        )
      })
    }
    if (page === 'market') {
      html = shop
        ? money(p)
        : money(p) +
          '<div class="tabs">' +
          ['shop', 'sell', 'market']
            .map(
              (t, i) =>
                '<button class="' +
                (tab === t ? 'on' : '') +
                '" data-op="tab" data-item="' +
                t +
                '">' +
                ['Einkauf', 'Verkauf', 'Spielermarkt'][i] +
                '</button>',
            )
            .join('') +
          '</div>'
      const vendor = !shop && traders.find((n) => dist(p, n.market) < 5.5)
      if (vendor) {
        $('h2').textContent = 'Markt von ' + vendor.city
        html = talkButton(vendor) + html
      }
      if (tab === 'shop')
        for (const [k, n] of Object.entries(price))
          html += row(k, names[k], button(n + ' Gold · Kaufen', 'buy', k, !(p.bag.gold >= n)))
      if (tab === 'sell')
        for (const [k, n] of Object.entries(p.bag))
          if (k !== 'gold')
            html += row(
              k,
              names[k] + ' × ' + n,
              button(
                Math.ceil(price[k] * (0.5 + rank(p, 'trade') / 400)) + ' Gold · Verkaufen',
                'sell',
                k,
              ),
            )
      if (tab === 'market') {
        const goods = Object.keys(p.bag).filter((k) => k !== 'gold')
        if (!shop || owner === p.id) {
          html +=
            '<p>Biete ein Stück aus deinem Gepäck an. Deine Angebote sind am Markt und an deinem Haus erhältlich, auch wenn du offline bist.</p>'
          if (goods.length)
            html +=
              '<div class="row"><select id="good">' +
              goods.map((k) => '<option value="' + k + '">' + names[k] + '</option>').join('') +
              '</select><input id="price" type="number" value="5" min="1" max="999">' +
              button('Anbieten', 'offer') +
              '</div>'
        }
        const offers = state.offers.filter((o) => !shop || o.owner === owner)
        html += '<h3>Angebote</h3>'
        if (!offers.length) html += '<p>Noch keine Angebote.</p>'
        for (const o of offers)
          html += row(
            o.item,
            names[o.item] + ' · ' + o.gold + ' Gold<small>' + o.name + '</small>',
            button(o.owner === p.id ? 'Zurücknehmen' : 'Kaufen', 'take', o.id),
          )
      }
    }
    if (page === 'map') {
      html =
        '<div class="guide"><div><canvas id="big" width="900" height="900"></canvas><p class="gold" id="coords"></p></div><div>'
      const dungeon = depthAt(p)
      if (state.worldEvent) {
        const info = events[state.worldEvent.kind]
        html +=
          '<div class="event-guide"><h3>' +
          info.title +
          '</h3><b id="event-target"></b><p>' +
          info.goal +
          ' ' +
          (dungeon ? 'Verlasse den Dungeon im Süden.' : 'Folge den leuchtenden Ringen.') +
          '</p><small>' +
          (info.pack ? 'Lande einen Treffer' : 'Birg einen Splitter') +
          ' für den Bonus bei Erfolg · ' +
          info.gold +
          ' Gold und eine Reiserune.</small></div>'
      }
      if (dungeon)
        html +=
          '<h3>' +
          dungeon.name +
          '</h3><p>Türkis · Ausgang im Süden &nbsp; Gold · Truhen &nbsp; Rot · Gegner</p><p>Besiege den Kronenwächter. Du findest ihn ' +
          (dungeon === depths[0] ? 'im Nordosten' : 'in der nördlichen Halle') +
          '. Der Vorraum ist geschützt.</p>'
      else
        html +=
          '<h3>Dungeons</h3>' +
          depths
            .map(
              (d) =>
                '<p><b>' + d.name + '</b> · ' + d.gate.x + ' / ' + d.gate.z + '<br>' + d.hint + '</p>',
            )
            .join('') +
          '<h3>Städtereise</h3><p>Innerhalb einer Schutzzone kannst du eine Reiserune einsetzen. Vorrat · ' +
          (p.bag.rune || 0) +
          '</p><div class="modes">' +
          towns
            .map((t) => button(t.name, 'travel', t.name, !town(p) || town(p) === t || !p.bag.rune))
            .join('') +
          '</div><p>Violett · Dungeon &nbsp; Gold · Stadt und Auftrag &nbsp; Rot · Gegner<br>Weiß · Beute &nbsp; Türkis · Heim und Erkundung</p><p>Vom Westtor in Lichtfurt führt ein Pfad zur Mühle. Am Spiegelsee und an der Saphirküste kannst du angeln.</p>'
      html += '</div></div>'
    }
    if (page === 'settings') {
      html =
        '<strong>Eichenwacht</strong> · ' +
        state.online +
        ' online<div class="row"><input id="rename" maxlength="18" value="' +
        p.name +
        '">' +
        button('Umbenennen', 'name') +
        '</div><div class="row">' +
        button('Grafik · ' + (lite ? 'Sparsam' : 'Hoch'), 'quality') +
        button('Ton · ' + (audio ? 'An' : 'Aus'), 'sound') +
        '</div>' +
        button('Figur wechseln', 'roster') +
        ' ' +
        button('Abmelden', 'logout') +
        '<h3>Lautstärke</h3>' +
        Object.entries({ music: 'Musik', world: 'Umgebung', effect: 'Effekte' })
          .map(
            ([k, title]) =>
              '<label class="row">' +
              title +
              '<input type="range" min="0" max="100" data-volume="' +
              k +
              '" value="' +
              Math.round(sound.levels[k] * 100) +
              '"></label>',
          )
          .join('') +
        '<h3>Steuerung</h3>'
      if (document.body.classList.contains('touch'))
        html +=
          '<p>Links ziehen zum Gehen, bis zum Rand zum Sprinten. Tippe auf den Boden zum Laufen, auf Objekte zum Benutzen. Zwei Finger zoomen. Halte ein Ziel kurz gedrückt, um es anzuvisieren, oder wechsle mit „Ziel“. „Stopp“ löst das Ziel und hält dich an.</p><p>Leiste von links nach rechts · Angriff, Feuerkugel, Heilung, Holz, Erz, Angeln, Zähmen und Heiltrank. Tippe oben rechts auf die Karte oder links auf dein Porträt.</p>'
      for (const [key, text] of [
        ['WASD / Pfeile', 'Laufen · Umschalt zum Sprinten'],
        ['Maus', 'Klicken oder halten zum Laufen'],
        ['Mausrad', 'Kamera zoomen'],
        ['Umschalt + Klick', 'Gegner aus der Distanz anvisieren'],
        ['E', 'Interagieren oder plündern'],
        ['1 – 8', 'Aktionsleiste'],
        ['B', 'Zauberbuch · F, Q, R, G, Z'],
        ['I / K / C', 'Rucksack, Fertigkeiten, Handwerk'],
        ['J', 'Auftragsbuch'],
        ['H / M', 'Heim und Tiere, Weltkarte'],
        ['Enter', 'Weltchat'],
        ['Esc', 'Fenster schließen, Ziel lösen'],
      ])
        html += row('', text, '<strong>' + key + '</strong>')
      html +=
        '<h3>Unterwegs</h3><p>Klicke ein Ziel an, um hinzugehen und zu interagieren. Klicke einen anderen Spieler an und nutze 1 oder 2 für einen Angriff oder T für Diebstahl. Außerhalb des Schutzkreises kann jeder deine Beute nehmen.</p><p>Deine Figuren sind mit deinem Konto verbunden. Die Verwaltung findest du bei der Figurenwahl. Der Server sichert die Welt alle fünf Sekunden.</p>'
    }
    if (!state.rules.pvp) {
      html = html
        .replace(
          /Außerhalb der Schutzzonen sind.*?Kopfgeld\./,
          'PvP und Diebstahl sind auf dieser Welt ausgeschaltet.',
        )
        .replace(/Klicke einen anderen Spieler.*?Diebstahl\./, '')
    }
    main.innerHTML = html
    if (page === 'map') {
      const chart = $('#big')
      chart.onpointermove = (e) => {
        const r = chart.getBoundingClientRect(),
          d = depthAt(state.me),
          span = d ? 68 : SIZE * 2 + 30
        chart.cursor = [
          (d?.x || 0) + ((e.clientX - r.left) / r.width - 0.5) * span,
          ((e.clientY - r.top) / r.height - 0.5) * span,
        ].map(Math.round)
      }
      chart.onpointerleave = () => (chart.cursor = null)
    }
    main.scrollTop = pos
  }
  function update(data) {
    state = data
    const p = state.me
    setText($('#name'), p.name)
    const total =
      (p.quests?.length || 0) + Object.values(p.journeys || {}).filter((j) => j.counts.length).length
    setText($('#journal span'), 'Aufträge' + (total ? ' · ' + total : ''))
    const attack = weapons[p.weapon]
    if (bar.children[0].dataset.weapon !== p.weapon) {
      bar.children[0].dataset.weapon = p.weapon
      bar.children[0].setAttribute('aria-label', attack.name)
      bar.querySelector('.bow-art').hidden = p.weapon !== 'archery'
      $('#ammo').hidden = p.weapon !== 'archery'
      bar.children[0].style.cssText = picture(
        { blade: 1, archery: 4, mace: 5, wrestle: 14, fencing: 1 }[p.weapon],
      )
      actions[1] = attack.name
      hints[1] = 'Angriff · ' + attack.range + ' m · 5 Ausdauer'
    }
    ;['hp', 'mp', 'sp'].forEach((k, i) => {
      const b = $('#plate').children[i + 1],
        n = Math.ceil(p[k]),
        max = maxima(p)[k]
      b.firstElementChild.style.width = (n / max) * 100 + '%'
      setText(b.lastElementChild, n + ' / ' + max)
    })
    setText($('#bar [data-act="8"] .count'), p.bag.potion || 0)
    if (p.weapon === 'archery') setText($('#ammo'), String(p.bag.arrow || 0))
    bar.classList.toggle('cooling', data.cool > 110)
    bar.style.setProperty('--remaining', Math.min(1, data.cool / 850))
    const loc = zone(p)
    if (loc + state.rules.pvp + safe(p) !== zoneName) {
      zoneName = loc + state.rules.pvp + safe(p)
      setText($('.location strong'), loc)
      $('#safe').className = safe(p) ? '' : 'danger'
      $('#safe').innerHTML = safe(p)
        ? icon('safe') + 'Schutzzone'
        : icon('bad') + (depthAt(p) ? 'Dungeon · ' : 'Wildnis · ') + (state.rules.pvp ? 'PvP' : 'PvE')
      if (!safe(p)) notice('Beim Tod verlierst du dein Gepäck.', 'bad')
    }
    if (
      page === 'market' &&
      (shop
        ? !state.homes.some((h) => h.id === shop && dist(h, p) < 6)
        : !markets.some((o) => dist(o, p) < 5.5))
    )
      open('')
    setText(
      $('#climate'),
      (state.weather === 'cave' ? 'Unter Tage' : weatherNames[state.weather]) +
        (swimming(p) ? ' · Schwimmen ' + rank(p, 'swim') + (p.sp <= 0 ? ' · Erschöpft' : '') : '') +
        (p.ward > state.now ? ' · Schild ' + Math.ceil((p.ward - state.now) / 1000) + ' s' : '') +
        (p.hidden > state.now ? ' · Verborgen' : '') +
        (p.slow > state.now ? ' · Verlangsamt' : ''),
    )
    render()
    if (performance.now() - lastMap > 130) {
      lastMap = performance.now()
      updateEvent(state)
      map($('#mini'), state, false)
      if (page === 'map') {
        map($('#big'), state, true)
        const point = $('#big').cursor
        setText(
          $('#coords'),
          'Standort · ' +
            Math.round(p.x) +
            ' / ' +
            Math.round(p.z) +
            (point ? '　 Ziel · ' + point.join(' / ') : ''),
        )
      }
      const date = new Date(state.now).toLocaleTimeString('de-DE', {
        hour: '2-digit',
        minute: '2-digit',
      })
      if ($('#clock').textContent !== date) $('#clock').innerHTML = icon('sun') + date
    }
  }
  return {
    open,
    reply: (m) => reply?.(m),
    conversation,
    showBook,
    update,
    get page() {
      return page
    },
  }
}
function map(c, s, full) {
  const g = c.getContext('2d'),
    w = c.width,
    h = w / 2,
    depth = depthAt(s.me),
    k = full ? w / (depth ? 68 : SIZE * 2 + 30) : w / 53,
    p = s.me
  const X = (x) => h + k * (x - (full ? depth?.x || 0 : p.x)),
    Z = (z) => h + k * (z - (full ? 0 : p.z))
  function disk(x, z, r, color, outline = false) {
    g.beginPath()
    g.arc(X(x), Z(z), r, 0, Math.PI * 2)
    g.fillStyle = color
    g.fill()
    if (outline) {
      g.strokeStyle = '#242628'
      g.lineWidth = 3
      g.stroke()
    }
  }
  if (depth) {
    g.fillStyle = '#10121f'
    g.fillRect(0, 0, w, w)
    for (const [x, z, r, t] of depth.rooms) {
      g.fillStyle = z === 24 ? '#44767b' : '#585468'
      g.fillRect(X(depth.x + x - r), Z(z - t), 2 * k * r, 2 * k * t)
    }
    for (const o of localObjects(p, 65))
      if (o.type === 'cache' && !s.spent.includes(o.id)) disk(o.x, o.z, full ? 11 : 6, '#ffcb65', true)
    disk(depth.x, 27, full ? 15 : 9, '#65ffe7', true)
  } else if (full && c.background) g.drawImage(c.background, 0, 0)
  else {
    const done = surface(g, X, Z, k)
    if (!full)
      for (const o of localObjects(p, 32)) {
        if (o.type === 'well') disk(o.x, o.z, 1.14 * k, '#7bfff6', true)
        if (o.type === 'stall') disk(o.x, o.z, 1.35 * k, '#ffd57b', true)
        if (o.type === 'ruin') disk(o.x, o.z, 1.2 * k, '#e44536', true)
      }
    g.strokeStyle = '#ffe89dcc'
    g.lineWidth = 2.8
    g.beginPath()
    for (const t of towns) {
      g.beginPath()
      g.arc(X(t.x), Z(t.z), t.r * k, 0, Math.PI * 2)
      g.stroke()
    }

    if (full && done) {
      c.background = document.createElement('canvas')
      c.background.width = c.background.height = w
      c.background.getContext('2d').drawImage(c, 0, 0)
    }
  }
  if (!depth) for (const d of depths) disk(d.gate.x, d.gate.z, full ? 9 : 10, '#b27bff', true)
  for (const o of s.homes) disk(o.x, o.z, 11, '#4ef7ce', true)
  for (const o of s.loot) disk(o.x, o.z, 7, 'white', true)
  for (const o of s.entities)
    if (o.id !== p.id && o.type !== 'npc' && !o.pet)
      disk(
        o.x,
        o.z,
        full ? (depth ? 10 : o.type === 'player' ? 5 : 2.6) : o.type === 'player' ? 8 : 6,
        species[o.type]?.dmg === 0 ? '#ffba46' : o.type === 'player' ? '#4ed5fa' : '#ff5646',
        !full,
      )
  if (full && !depth) {
    g.textAlign = 'center'
    g.lineJoin = 'round'
    function title(x, z, text, font, color) {
      g.font = font
      g.strokeStyle = '#191e1fd6'
      g.lineWidth = 5
      g.strokeText(text, X(x), Z(z))
      g.fillStyle = color
      g.fillText(text, X(x), Z(z))
    }
    for (const [x, z, name] of [...ruins, [-2, -48, 'Kronenruine']]) {
      disk(x, z, 6, '#ed9162', true)
      title(x, z - 10, name, 'bold 18px Inter', '#ffebbd')
    }
    for (const [x, z, name] of [
      [-126, 65, 'Spiegelsee'],
      [130, -98, 'Drachensee'],
      [-267, 62, 'Irrlichtermoor'],
      [193, -56, 'Kupferkamm'],
      [240, 307, 'Saphirküste'],
      [-120, -313, 'Weißgrat'],
      [-89, 167, 'Honigauen'],
    ]) {
      title(x, z, name, 'italic 18px Georgia,serif', '#fff7db')
    }
    for (const t of towns) {
      const x = X(t.x),
        y = Z(t.z)
      g.fillStyle = '#332426'
      g.strokeStyle = '#ffe2a0'
      g.lineWidth = 2.8
      g.beginPath()
      for (const [dx, dz] of [
        [-11, 9],
        [-11, -8],
        [-6, -8],
        [-6, -3],
        [-2, -3],
        [-2, -10],
        [2, -10],
        [2, -3],
        [6, -3],
        [6, -8],
        [11, -8],
        [11, 9],
      ])
        g.lineTo(x + dx, y + dz)
      g.closePath()
      g.fill()
      g.stroke()
      title(t.x, t.z === 0 ? -15 : t.z - 22, t.name, 'bold 24px Title,serif', '#ffebaa')
    }
  }
  if (!depth)
    for (const n of patrons) {
      const o = s.entities.find((o) => o.id === n.id) || n
      disk(o.x, o.z, full ? 8 : 11, '#ffd267', true)
      if (s.me.quests?.some((q) => q.npc === n.id && q.visit && !q.visited))
        disk(n.site.x, n.site.z, full ? 9 : 12, '#72ffda', true)
    }
  for (const point of waypoints(p)) {
    const size = full ? 17 : 15
    g.save()
    g.translate(X(point.x), Z(point.z))
    g.rotate(Math.PI / 4)
    g.lineWidth = 7
    g.strokeStyle = '#112633'
    g.strokeRect(-size / 2, -size / 2, size, size)
    g.lineWidth = 3.5
    g.strokeStyle = '#fff7bd'
    g.strokeRect(-size / 2, -size / 2, size, size)
    g.restore()
  }
  if (!depth && s.worldEvent) {
    const e = s.worldEvent,
      star = e.kind === 'stars'
    const size = full && !star ? 18 : 13
    const points = full && !star ? e.points.slice(0, 1) : e.points
    g.save()
    for (const o of points) {
      disk(o.x, o.z, size, star ? '#194570' : '#892d27', true)
      g.strokeStyle = star ? '#81fffc' : '#ffb074'
      g.lineWidth = 4
      g.beginPath()
      g.arc(X(o.x), Z(o.z), size + 6 + 4 * Math.sin(s.now * 0.005), 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = '#fff9ca'
      g.font = 'bold ' + size * 1.65 + 'px Inter'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(star ? '✦' : '!', X(o.x), Z(o.z) + 1)
    }
    g.restore()
  }
  g.save()
  g.translate(X(p.x), Z(p.z))
  g.rotate(-p.a)
  g.strokeStyle = '#112633'
  g.lineWidth = 5
  g.fillStyle = '#fff4c2'
  g.beginPath()
  g.moveTo(0, 20)
  g.lineTo(13, -15)
  g.lineTo(0, -9)
  g.lineTo(-13, -15)
  g.closePath()
  g.stroke()
  g.fill()
  g.restore()
  if (!full) {
    const f = g.createRadialGradient(h, h, h * 0.73, h, h, h)
    f.addColorStop(0, '#00000000')
    f.addColorStop(1, '#10111782')
    g.fillStyle = f
    g.fillRect(0, 0, w, w)
  }
}
