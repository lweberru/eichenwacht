import { keepsakes } from './keepsakes.js'
import { language as uiLanguage } from './i18n.js'
import { blueprints, furniture, condition, extension, repairCost, maxHomes, houseCondition } from './estate.js'
import {
  boatPlans,
  boatRepairCost,
  maxBoats,
  sailColors,
  sailPatterns,
} from './boats.js'
import { dist, skills } from './world.js'
import { rank, decimal, skillValue } from './progression.js'
import { describe } from './quests.js'

const preview = (type, index, label) =>
  `<a class="build-preview" href="/ortschaften.html#${type}${index}" target="_blank" rel="noopener">${label} ↗</a>`
const housePreview = i => preview('house', i, 'Außenansicht') + ' · ' + preview('room', i, 'Innenraum')
const near = (p, h) => (p.room ? p.room.id === h.id : dist(p, h) <= h.r + 2.35)
const nearBoat = (p, b) => p.boat === b.id || (!p.room && dist(p, b) <= 5.4)
const afford = (p, cost) => Object.entries(cost).every(([k, n]) => (p.bag[k] || 0) >= n)
const bar = (pct) => {
  const cls = pct < 25 ? ' bad' : pct < 50 ? ' warn' : ''
  return '<div class="condition-bar' + cls + '"><i style="width:' + pct + '%"></i></div>'
}

const entry = (p, h, button, now) => {
  const own = p.id === h.owner,
    inside = p.room?.id === h.id
  const here = near(p, h)
  const pct = h.condition ?? houseCondition(h)
  const hasBag = Object.values(h.bag || {}).some((n) => n > 0)
  let html =
    '<article class="chapter"><small>' +
    (h.stone ? 'Gildenhaus · ' + h.stone.name + ' · ' : '') +
    (own ? 'Eigener Schlüssel' : h.visiting ? 'Hausbesuch · '+h.holder+' · '+Math.ceil((h.visiting-now)/60000)+' min' : h.stone ? 'Gildenschlüssel' : 'Gastschlüssel · ' + h.holder) +
    '</small><h3>' +
    blueprints[h.size].name +
    ' · ' +
    pct +
    ' % (' +
    condition[h.wear] +
    ')</h3>' +
    bar(pct) +
    '<p>' +
    Math.round(h.x) +
    ' / ' +
    Math.round(h.z) +
    ' · ' +
    h.free +
    ' freie Betten · ' +
    (h.items.stove ? 'Ofen' : 'Kein Ofen') +
    '</p>'
  if (inside)
    html +=
      button('Verlassen', 'exit') +
      ' ' +
      (h.visiting ? '' : button('Schlafen & Figur wechseln', 'sleep', '', !h.items.stove || h.free <= 0)) +
      ' ' +
      (h.items.stove ? button('2 Fischbrote · 1 Forelle, 1 Holz', 'cook') : '')
  else if (here)
    html +=
      button('Aufschließen & eintreten', 'enter', h.id, h.wear === 4) +
      (own ? '' : ' ' + button('Hausladen', 'store', h.id))
  else if (own) html += button('Heimweg anzeigen', 'guideHome', h.id)
  if (h.stone || own)
    html +=
      '<p><button data-go="guilds">' +
      (h.stone ? 'Zur Gilde' : p.guild ? 'Gildenstein verwalten' : 'Gilde gründen') +
      '</button></p>'
  if (own || (h.stone && p.guildRank >= 2)) {
    html +=
      '<p>Langsamer Verfall: Jede unbesuchte Woche kostet 25 % (eine Stufe). Bei 0 % bleibt das Haus erhalten und lässt sich reparieren.</p>'
    if (here && h.wear)
      html += button('Reparieren · ' + describe(repairCost), 'repair', h.id, !afford(p, repairCost))
  }
  if (own && here) {
    html +=
      ' <button data-op="demolish" data-item="' +
      h.id +
      '" data-house="' +
      h.id +
      '"' +
      (hasBag ? ' disabled title="Leere zuerst die Haustruhe"' : '') +
      '>Haus entfernen</button>'
    if (hasBag) html += '<p><small>Zum Entfernen zuerst alle Gegenstände aus dem Lager nehmen.</small></p>'
  }
  html += '</article>'
  return html
}

export function homeSection(p,section) {
  if(section==='animals') return section
  return !p.room && (section==='boats' || (!section && p.boat)) ? 'boats' : 'house'
}

export function homeTabs(p,section) {
  const tabs=[['house','Haus'],['boats','Boote'],['animals','Tiere']]
  return '<div class="tabs home-tabs">'+tabs.filter(([id])=>id!=='boats'||!p.room)
    .map(([id,label])=>`<button data-op="tab" data-item="${id}" class="${section===id?'on':''}" aria-pressed="${section===id}">${label}</button>`)
    .join('')+'</div>'
}

export function residence(state, activeHome, button, row) {
  const p = state.me
  if (p.room?.royal)
    return (
      '<h3>Schloss Abendrot</h3><button data-go="chronicle">Die achte Glocke</button> ' +
      button('Zum Schlosshof', 'exit')
    )
  const ownHomes = state.homes.filter((h) => h.owner === p.id)
  const guests = state.homes.filter((h) => h.key && h.owner !== p.id)
  let html = guests.map((h) => entry(p, h, button, state.now)).join('')
  if (p.room && !ownHomes.some((h) => h.id === p.room.id)) return html

  for (const h of ownHomes) {
    if (p.room && p.room.id !== h.id) continue
    html += entry(p, h, button, state.now)
    if (!near(p, h)) continue
    if(state.adventures) {
      const action=(act,label,item='',disabled=false)=>
        '<button data-house-life="'+act+'" data-house="'+h.id+'" data-item="'+item+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
      html+='<h3>Hausgalerie</h3><p>Lagere Waffen, Rüstung und Bücher unten in der Truhe und wähle „Ausstellen“. Pro Art ist ein Platz frei.</p>'
      for(const id of h.trophies||[])
        html+=action('display',(h.gallery?.trophy===id?'✓ ':'')+keepsakes[id][1],id)
      if(!p.room){
        const left=Math.max(0,Math.ceil((h.garden-state.now)/60000))
        html+='<h3>Garten und Stall</h3>'+action('garden',!h.garden?'Hausgarten anlegen':left?'Ernte · '+left+' min':'Garten ernten','',!!left)
        if(p.stabled && p.pets?.length) html+=action('stable',h.stable?'Stall ausblenden':'Begleiter am Haus zeigen')
      }
      html+='<h3>Hausbesuch</h3><small>Bis zu drei Kontakte für je 30 Minuten einladen. Kein Schlafplatz und kein Zugriff auf die Truhe.</small><div class="options"><input id="visitor" placeholder="Figurenname" maxlength="18">'+action('invite','Einladen')+'</div>'
      for(const v of h.visits||[]) if(v.name)
        html+=row('',v.name+' · '+Math.max(0,Math.ceil((v.until-state.now)/60000))+' min',action('cancel','Zurückziehen',v.id))
    }
    if (p.room) {
      html +=
        '<h3>Einrichtung</h3><p>Zum Übernachten braucht jede Figur ein freies Bett. Ein Ofen genügt für alle Gäste.</p>'
      if (Object.values(h.items).some(Boolean))
        html += '<button data-arrange>Möbel verschieben</button>'
      if (state.voyage?.ending === 3 && h.items.table)
        html += button(p.room.starTable ? 'Sternenkarte abnehmen' : 'Sternenkarte in den Tisch einlegen', 'furnish', 'starTable')
      for (const [k, v] of Object.entries(furniture)) {
        const n = h.items[k] || 0,
          max = k === 'bed' ? blueprints[h.size].beds : 1
        html += row(
          '',
          v.name + ' · ' + n + '/' + max + (n < max ? '<small>' + describe(v.cost) + '</small>' : ''),
          n < max ? button('Bauen', 'furnish', k, !afford(p, v.cost)) : '✓',
        )
      }
    } else
      html +=
        '<button data-op="style" data-house="' +
        h.id +
        '">Dachfarbe</button> ' +
        '<button data-op="decor" data-house="' +
        h.id +
        '">Vorplatz</button> ' +
        button('Hausladen', 'store', h.id)
    html +=
      '<h3>Schlüsselverzeichnis</h3><p>Gäste können eintreten, kochen und übernachten. Beim Entzug des Schlüssels kehren sie nach Lichtfurt zurück.</p><div class="options"><input id="friend" placeholder="Figurenname" aria-label="Gast" maxlength="18">' +
      '<button data-op="grant" data-house="' +
      h.id +
      '">Schlüssel vergeben</button></div>'
    for (const q of h.guests)
      html += row(
        '',
        q.name + (q.sleeping ? ' · schläft' : ''),
        '<button data-op="revoke" data-item="' + q.id + '" data-house="' + h.id + '">Einziehen</button>',
      )
    blueprints.forEach((v, i) => {
      if (i <= h.size) return
      const cost = extension(i, h.size)
      const trained = Object.entries(v.skills).every(([k, n]) => rank(p, k) >= n)
      html +=
        '<h3>Erweitern · ' +
        v.name +
        ' · ' +
        v.beds +
        ' Betten</h3>' + housePreview(i) + '<p>' +
        Object.entries(v.skills)
          .map(([k, n]) => skills[k] + ' ' + decimal(skillValue(p, k)) + '/' + n)
          .join(' · ') +
        '</p><p>' +
        describe(cost) +
        '</p><button data-op="expand" data-item="' +
        i +
        '" data-house="' +
        h.id +
        '"' +
        (!trained || !afford(p, cost) ? ' disabled' : '') +
        '>Erweitern</button>'
    })
  }

  if (!p.room && ownHomes.length < maxHomes) {
    html +=
      '<h3>Ein Haus bauen · ' +
      ownHomes.length +
      ' / ' +
      maxHomes +
      '</h3><p>Der Kreis liegt 4,3 m nördlich von dir. Fertige die Bausätze im Handwerk und bringe die übrigen Materialien mit. Jede Figur kann höchstens ' +
      maxHomes +
      ' Häuser besitzen.</p><strong>' +
      (state.buildProblem || 'Bauplatz frei') +
      '</strong> <button data-go="craft">Handwerk</button>'
    blueprints.forEach((v, i) => {
      const cost = extension(i, undefined)
      const trained = Object.entries(v.skills).every(([k, n]) => rank(p, k) >= n)
      html +=
        '<h3>' +
        v.name +
        ' · ' +
        v.beds +
        ' Bett' +
        (v.beds === 1 ? '' : 'en') +
        '</h3>' + housePreview(i) + '<p>' +
        Object.entries(v.skills)
          .map(([k, n]) => skills[k] + ' ' + decimal(skillValue(p, k)) + '/' + n)
          .join(' · ') +
        '</p><p>' +
        describe(cost) +
        '</p>' +
        button('Haus errichten', 'build', i, !trained || !afford(p, cost) || !!state.buildProblem)
    })
  }
  return html
}

export function boatsSection(state) {
  const p = state.me
  if (p.room) return ''
  const boats = state.boats || []
  const own = boats.filter((b) => b.own)
  const team = boats.filter((b) => !b.own && b.canBoard && nearBoat(p, b))
  let html =
    '<h3>Private Boote · ' +
    own.length +
    ' / ' +
    maxBoats +
    '</h3><p>Boote bleiben am Wasser liegen und verrotten ungenutzt nur langsam (10 % je Woche). Vom Boot aus kämpfst du nur mit Fernkampf und Magie. Friedliche Fahrten werden von Wasserwesen nicht angegriffen.</p>'
  for (const b of [...own, ...team]) {
    const plan = boatPlans[b.size] || boatPlans[0]
    const here = nearBoat(p, b)
    const aboard = p.boat === b.id
    const burning = b.burning > state.now
    const repair = boatRepairCost(b)
    html +=
      '<article class="chapter"><small>' +
      (b.own ? 'Eigenes Boot' : 'Teamboot · ' + (b.holder || '')) +
      ' · ' +
      plan.seats +
      (plan.seats === 1 ? ' Platz' : ' Plätze') +
      ' · ' +
      plan.speed.toLocaleString(uiLanguage()) +
      ' m/s</small><h3>' +
      plan.name +
      ' · ' +
      b.condition +
      ' % (' +
      (burning ? 'Brennt!' : b.state) +
      ')</h3>' +
      bar(b.condition) +
      '<p>' +
      Math.round(b.x) +
      ' / ' +
      Math.round(b.z) +
      ' · An Bord: ' +
      b.crew.length +
      '/' +
      plan.seats +
      ' · Segel: ' +
      sailPatterns[b.sailPattern] +
      ' (' +
      sailColors[b.sailColor].name +
      ' / ' +
      sailColors[b.sailAccent].name +
      ')</p><div class="options">'
    if (burning && here)
      html += '<button data-op="boat" data-action="extinguish" data-item="' + b.id + '">Feuer löschen</button>'
    if (aboard)
      html += '<button data-op="boat" data-action="leave" data-item="' + b.id + '">Aussteigen (V)</button>'
    else if (here && b.canBoard && b.condition > 0)
      html += '<button data-op="boat" data-action="board" data-item="' + b.id + '">Einsteigen</button>'
    if (here && b.condition < 100 && !burning)
      html +=
        '<button data-op="boat" data-action="repair" data-item="' +
        b.id +
        '"' +
        (!afford(p, repair) ? ' disabled' : '') +
        '>Reparieren · ' +
        repair.wood +
        ' Holz</button>'
    if (b.own && !here)
      html += '<button data-op="guideBoat" data-item="' + b.id + '">Weg zum Boot</button>'
    if (b.own && here)
      html += '<button data-op="boat" data-action="remove" data-item="' + b.id + '">Boot entfernen</button>'
    html += '</div>'
    if (b.own && here) {
      html +=
        '<details><summary>Segelfarbe & Muster ändern</summary><small>Hauptfarbe</small><div class="sail-swatches">' +
        sailColors
          .map(
            (c, idx) =>
              '<button class="sail-swatch' +
              (b.sailColor === idx ? ' on' : '') +
              '" style="background:' +
              c.hex +
              '" title="' +
              c.name +
              '" aria-label="Hauptfarbe ' +
              c.name +
              '" data-op="boat" data-action="paint" data-item="' +
              b.id +
              '" data-color="' +
              idx +
              '" data-accent="' +
              b.sailAccent +
              '" data-pattern="' +
              b.sailPattern +
              '"></button>',
          )
          .join('') +
        '</div><small>Musterfarbe</small><div class="sail-swatches">' +
        sailColors
          .map(
            (c, idx) =>
              '<button class="sail-swatch' +
              (b.sailAccent === idx ? ' on' : '') +
              '" style="background:' +
              c.hex +
              '" title="' +
              c.name +
              '" aria-label="Musterfarbe ' +
              c.name +
              '" data-op="boat" data-action="paint" data-item="' +
              b.id +
              '" data-color="' +
              b.sailColor +
              '" data-accent="' +
              idx +
              '" data-pattern="' +
              b.sailPattern +
              '"></button>',
          )
          .join('') +
        '</div><small>Muster</small><div class="options">' +
        sailPatterns
          .map(
            (name, idx) =>
              '<button' +
              (b.sailPattern === idx ? ' class="on"' : '') +
              ' data-op="boat" data-action="paint" data-item="' +
              b.id +
              '" data-color="' +
              b.sailColor +
              '" data-accent="' +
              b.sailAccent +
              '" data-pattern="' +
              idx +
              '">' +
              name +
              '</button>',
          )
          .join('') +
        '</div></details>'
    }
    html += '</article>'
  }
  if (own.length < maxBoats) {
    html +=
      '<p><strong>' +
      (state.boatProblem || 'Wasserplatz frei · Boot kann zu Wasser gelassen werden') +
      '</strong></p>'
    boatPlans.forEach((plan, i) => {
      const trained = Object.entries(plan.skills).every(([k, n]) => rank(p, k) >= n)
      html +=
        '<h4>' +
        plan.name +
        ' · ' +
        plan.seats +
        (plan.seats === 1 ? ' Person' : ' Personen (Team)') +
        ' · ' +
        plan.speed.toLocaleString(uiLanguage()) +
        ' m/s · Haltbarkeit ' +
        plan.hp +
        '</h4>' + preview('boat', i, '3D-Ansicht') + '<p>' +
        Object.entries(plan.skills)
          .map(([k, n]) => skills[k] + ' ' + decimal(skillValue(p, k)) + '/' + n)
          .join(' · ') +
        '</p><p>' +
        describe(plan.cost) +
        '</p><button data-op="boat" data-action="build" data-item="' +
        i +
        '"' +
        (!trained || !afford(p, plan.cost) || !!state.boatProblem ? ' disabled' : '') +
        '>Boot zu Wasser lassen</button>'
    })
  }
  return html
}
