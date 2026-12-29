import { shopPrice } from './reputation.js'
import { bandMember } from './band.js'
import { mayors, localOrders, councilOrder } from './council.js'
import { talkButton } from './dialogue.js'
import { trades, venues, signs, sights, settlements, ports } from './provinces.js'
import { company, guestName, innStories, nextClue } from './tavern.js'
import { timetable } from './routeMap.js'
import { departures, directions } from './routes.js'
import { dist, price, sellPrice, names } from './world.js'
import { rank } from './progression.js'
import { repairCost } from './combat.js'
import { depthAt } from './depths.js'
import { direction } from './quests.js'
export let route
export function follow(id, i) {
  route = id ? directions(signs.find((o) => o.id === id))[i] : undefined
}
export function guideResource(target) {
  route = { resource: true, name: target.name, points: [target] }
}
export function guideSmith(smith) {
  route = { smith: smith.id, name: smith.name, points: [smith] }
}
export function guideHall(h) {
  route = { hall: h.id, name: 'Gildenhaus', points: [{ x: h.x, z: h.z, m: 0 }], distance: 0 }
}
export function guideHome(p, h) {
  if (!h || h.owner !== p.id || p.room?.id === h.id) return
  route = { home: h.id, name: 'Mein Haus', points: [{ x: h.x, z: h.z, m: 0 }], distance: 0 }
}
export function guideBoat(p, b) {
  if (!b || b.owner !== p.id || p.boat === b.id) return
  route = { boat: b.id, name: 'Mein Boot', points: [{ x: b.x, z: b.z, m: 0 }], distance: 0 }
}
export function guideMate(id) {
  route = { mate: id }
}
export function paintRoute(g, X, Z, scale, record) {
  if (!route || route.hall || route.home || route.boat || route.mate) return
  if (route.inn != null || route.smith || route.resource) {
    const inn=route.points[0]
    record?.(inn,'route',route.name,14,X(inn.x,inn.z),Z(inn.z,inn.x))
    g.save()
    g.font='bold 24px serif'
    g.textAlign='center'
    g.fillStyle='#ffda65'
    g.strokeStyle='#23170e'
    g.lineWidth=4
    g.strokeText('✦',X(inn.x,inn.z),Z(inn.z,inn.x))
    g.fillText('✦',X(inn.x,inn.z),Z(inn.z,inn.x))
    g.restore()
    return
  }
  g.save()
  g.beginPath()
  for (const p of route.points) {
    g.lineTo(X(p.x,p.z), Z(p.z,p.x))
    record?.(p,'route',route.name,7)
  }
  g.lineJoin = 'round'
  g.strokeStyle = '#4b2b15'
  g.lineWidth = Math.max(5, scale * 0.98)
  g.stroke()
  g.strokeStyle = '#ffda65'
  g.lineWidth *= 0.67
  g.stroke()
  g.restore()
}
export function journeyLabel(p, now, party) {
  if (route?.inn != null && !p.trip) {
    const lead = innLead(p, route.inn)
    if (!lead) route = undefined
    else {
      if (lead.venue.id !== route.points[0].id) guideInn(p,route.inn)
      return lead.name+' · '+lead.where+' · '+lead.bearing
    }
  }
  if (route?.mate && !party?.members.some((q) => q.id === route.mate && q.position)) route = undefined
  if (p.trip) {
    const { kind, name, departure, arrival } = p.trip
    return (
      (kind === 'port' ? 'Schiff' : 'Postkutsche') +
      ' nach ' +
      name +
      ' · ' +
      (now < departure
        ? 'Abfahrt in ' + Math.ceil((departure - now) / 1000)
        : 'Ankunft in ' + Math.max(0, Math.ceil((arrival - now) / 1000))) +
      ' s'
    )
  }
  if (route?.resource) {
    const target = route.points[0]
    if (p.room) return target.name + ' · Ins Freie gehen'
    if (depthAt(p)) return target.name + ' · Zur Oberfläche'
    if (dist(p, target) < 2.45) route = undefined
    return target.name + ' · ' + direction(p, target, false)
  }
  if (route?.smith) {
    const smith = route.points[0]
    if (p.room) return smith.name + ' · Ins Freie gehen'
    if (depthAt(p)) return smith.name + ' · Zur Oberfläche'
    if (dist(p, smith) <= 2.45 && !p.boat) {
      route = undefined
      return smith.name + ' · Runenwerkstatt'
    }
    return smith.name + ' · ' + smith.city + ' · ' + direction(p, smith, false)
  }
  if (route?.mate) {
    const mate = party.members.find((q) => q.id === route.mate)
    const { position: point } = mate
    if (!point.via && dist(point, p) < 3) {
      route = undefined
      return mate.name + ' erreicht'
    }
    return [mate.name, point.via, direction(p, point, false)].filter(Boolean).join(' · ')
  }
  if (route?.home) {
    if (p.room?.id === route.home) {
      route = undefined
      return 'Zuhause angekommen'
    }
    if (p.room) return 'Heimweg · Ins Freie gehen'
    const depth = depthAt(p)
    if (depth) return 'Heimweg · Zum Ausgang · ' + direction(p, { x: depth.x, z: 27 }, false)
  }
  if (route?.boat) {
    if (p.boat === route.boat) {
      route = undefined
      return 'Boot erreicht'
    }
    if (p.room) return 'Zum Boot · Ins Freie gehen'
    const depth = depthAt(p)
    if (depth) return 'Zum Boot · Zum Ausgang · ' + direction(p, { x: depth.x, z: 27 }, false)
  }
  if (!route || p.room || p.x > 400) return ''
  const end = route.points.at(-1)
  if (dist(p, end) < 6) {
    const name = route.name
    route = undefined
    return name + ' erreicht'
  }
  const next = route.points.reduce((a, b) => (dist(p, a) < dist(p, b) ? a : b))
  const q = route.points.find((q) => q.m > next.m + 8) || end
  const dir = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'][
    (8 + Math.round((Math.atan2(q.x - p.x, p.z - q.z) * 4) / Math.PI)) % 8
  ]
  return route.name + ' · ' + dir + ' · ' + Math.round(dist(next, p) + route.distance - next.m) + ' m'
}
export function discoveries(p) {
  const known = sights.filter((o) => p.discoveries?.includes(o.title))
  return (
    '<h3>Entdeckungen · ' +
    known.length +
    ' / ' +
    sights.length +
    '</h3>' +
    (known.length
      ? known
          .map((o) => '<details><summary>' + o.title + '</summary><p>' + o.story + '</p></details>')
          .join('')
      : '<p>Suche abseits der Wege nach alten Denkmälern. Jeder erste Fund bringt 12 Gold.</p>')
  )
}
export function visitPanel(state, page, id, button, row, read, selection) {
  const p = state.me,
    gold = p.bag.gold || 0
  if (page === 'sign') {
    const sign = signs.find((o) => o.id === id)
    if (!sign) return ''
    return (
      '<p>Wähle ein Ziel. Die goldene Linie folgt den Straßen auf deiner Karte.</p>' +
      directions(sign)
        .map(({ name, distance, dir }, i) =>
          row(
            '',
            name + '<small>' + dir + ' · ' + distance + ' m</small>',
            button('Weg zeigen', 'follow', i),
          ),
        )
        .join('')
    )
  }
  if (page === 'relic') {
    const o = sights.find((o) => o.id === id)
    return (
      '<h3>' +
      o.title +
      '</h3><p>' +
      o.story +
      '</p><p>In deiner Karte unter Entdeckungen vermerkt.</p><button data-go="map">Karte öffnen</button>'
    )
  }
  const o = venues.find((o) => o.id === p.room?.venue)
  if (!o) return ''
  if (o.kind === 'council') {
    const mayor = mayors[o.station]
    const order = councilOrder(p, mayor)
    return '<div class="visit-intro council-office"><small>' + o.title + '</small><h3>' + mayor.job + ' ' + mayor.name +
      '</h3></div>' + talkButton(mayor) +
      (state.guided ? '' : order ? municipalCard(p, order, button, read)
        : '<p>Dank dir sind alle Anliegen in ' + mayor.city + ' erledigt.</p>') +
      button('Ins Freie', 'exit')
  }
  if (o.kind==='inn') {
    const index=company.findIndex(guest=>guest.id===id)
    if(index>=0)return visitGuest(state,company[index],index,o,button,read)
  }
  const [title, text, stock] = trades[o.kind],
    here = (o.kind === 'port' || o.harbor !== undefined ? ports : settlements)[o.station]
  let html =
    '<div class="visit-intro"><small>' +
    title +
    ' · ' +
    here.name +
    '</small><h3>' +
    o.title +
    '</h3><p>' +
    text +
    '</p>' +
    read(o.id, text) +
    '<strong>' +
    gold +
    ' Gold im Beutel</strong></div>'
  const routes = departures(o)
  if (routes.length) html += timetable(state, o, routes, selection)
  if (o.kind === 'inn')
    html +=
      '<h3>Gaststube</h3><p>' + (state.guided
        ? 'Wähle einen freien Stuhl am Tisch oder an der Bar. Geh los, um wieder aufzustehen.'
        : 'Wähle einen freien Stuhl am Tisch oder an der Bar. Geh los, um wieder aufzustehen. Gäste mit ✦ haben einen Hinweis. Im Auftragsbuch findest du die Wirtshausgeschichten.') +
      '</p><p>Der Eintopf füllt Leben und Ausdauer auf. Übernachten ist kostenlos.</p>' +
      button('♫ Musikwunsch', 'bandTalk') + ' ' +
      button('Eintopf · 4 Gold', 'meal', '', gold < 4) +
      ' ' +
      button('Übernachten & Figur wechseln', 'sleep')
  if (o.kind === 'forge') {
    html += '<h3>Reparaturen</h3>'
    const worn = Object.entries(p.wear || {}).filter(
      ([id, n]) => n > 0 && (id === 'starter' || p.bag[id]),
    )
    if (!worn.length) html += '<p>Die Klingen sind in Ordnung.</p>'
    for (const [k, n] of worn)
      html += row(
        'sword',
        names[k] || 'Klinge',
        button('Reparieren · ' + repairCost(n) + ' G', 'mend', k, gold < repairCost(n)),
      )
  }
  if (stock.length) {
    const stockMap = state.shopStock || {}
    const qtyBtn = (label, op, item, qty, disabled) =>
      '<button data-op="' +
      op +
      '" data-item="' +
      item +
      '" data-qty="' +
      qty +
      '"' +
      (disabled ? ' disabled' : '') +
      '>' +
      label +
      '</button>'
    html +=
      '<h3>Ankauf & Verkauf</h3>' +
      stock
        .map((k) => {
          const avail = Object.hasOwn(stockMap, k) ? stockMap[k] : 99
          const owned = p.bag[k] || 0
          const unitBuy = shopPrice(p,o,price[k],k,state.impacts)
          const unitSell = sellPrice(p, k)
          const stackable = ['bread', 'fish', 'arrow', 'torch', 'lockpick', 'bandage', 'potion'].includes(k)
          const buyBtns = stackable
            ? qtyBtn('Kauf ×1 (' + unitBuy + ' G)', 'buy', k, 1, gold < unitBuy || avail < 1) +
              qtyBtn('×5 (' + shopPrice(p,o,price[k]*5,k,state.impacts) + ' G)', 'buy', k, 5, gold < shopPrice(p,o,price[k]*5,k,state.impacts) || avail < 5) +
              qtyBtn('×10 (' + shopPrice(p,o,price[k]*10,k,state.impacts) + ' G)', 'buy', k, 10, gold < shopPrice(p,o,price[k]*10,k,state.impacts) || avail < 10)
            : qtyBtn('Kauf · ' + unitBuy + ' G', 'buy', k, 1, gold < unitBuy || avail < 1)
          const sellBtns = k === 'arrow' ? qtyBtn('×' + Math.min(50,owned) + ' (+' + Math.floor(unitSell * Math.min(50,owned)) + ' G)', 'sell', k, Math.min(50,owned), owned < 2) :
            owned >= 5
              ? qtyBtn('Verkauf ×1 (+' + unitSell + ' G)', 'sell', k, 1, !owned) +
                qtyBtn('×5', 'sell', k, 5, owned < 5)
              : qtyBtn('Verkauf · ' + unitSell + ' G', 'sell', k, 1, !owned)
          const stockInfo =
            avail > 0
              ? 'Auf Lager · ' + avail + ' · Im Beutel · ' + owned
              : '<span style="color:#ff9482">Ausverkauft</span> · Im Beutel · ' + owned
          return row(
            k,
            names[k] + '<small>' + stockInfo + '</small>',
            '<div class="options" style="gap:4px">' + buyBtns + sellBtns + '</div>',
          )
        })
        .join('')
  }
  return (
    html +
    '<div class="visit-footer"><button data-op="exploreRoom">Umsehen</button>' +
    button('Ins Freie', 'exit') +
    '</div>'
  )
}

function innLead(p, index) {
  const clue = nextClue(p, index)
  if (!clue) return
  const venue = venues.find((v) => v.kind === 'inn' && v.station === clue.station)
  if (!venue) return
  const inside = p.room?.venue === venue.id
  const point = inside ? { x: p.room.x + clue.x, z: clue.z } : venue
  const town = settlements[clue.station].name
  const where = inside ? clue.place || 'Bühne' : town + ' · ' + venue.title
  const bearing = inside || !p.room ? direction(p, point, false) : 'Ins Freie gehen'
  return { ...clue, venue, inside, point, where, bearing }
}
export function innDestination(p) {
  if (route?.inn == null) return
  const lead = innLead(p, route.inn)
  if (lead && (!p.room || lead.inside)) return lead.point
}
export function tavernTarget(p, id) {
  if (p.room?.kind !== 'inn') return false
  return innStories.some((_, i) => {
    const step = nextClue(p, i)
    return step?.id === id && venues.some((v) => v.id === p.room.venue && v.station === step.station)
  })
}
export function guideInn(p, index) {
  const task = innLead(p, index)
  if (task) route = { inn: index, name: task.story.title, points: [{ ...task.venue, m: 0 }], distance: 0 }
}
export function innJournal(p, button, activeOnly = false) {
  const cards = innStories
      .map((story, i) => {
        const step = innLead(p, i)
        if (!step) return activeOnly ? '' : '<p>✓ ' + story.title + ' · abgeschlossen</p>'
        const last = story.steps[step.step - 1]
        return (
          '<article class="chapter"><small>' +
          (step.step ? 'Nächster Hinweis' : 'In der Gaststube beginnen') +
          ' · ' +
          step.step +
          ' / ' +
          story.steps.length +
          ' · ' +
          story.gold +
          ' Gold</small><h3>' +
          story.title +
          '</h3>' +
          (last ? '<p>„' + last[2] + '“</p>' : '') +
          '<p><b>' +
          step.name +
          '</b> · ' +
          step.role +
          '<br>' +
          step.where +
          ' · ' +
          step.bearing +
          '</p>' +
          button('Weg zeigen', 'guideInn', i) +
          '</article>'
        )
      })
      .join('')
  return cards ? '<h3>Wirtshausgeschichten</h3>' + cards : ''
}
function visitGuest(state, guest, index, venue, button, read) {
  const p = state.me,
    id = venue.id + '-' + guest.id
  const chat = !state.guided && state.innChat
  const story = chat?.id === guest.id && innStories[chat.index]
  const line = story ? story.steps[chat.step][2] : guest.text
  let text =
    '<div class="visit-intro"><small>' +
    guest.role +
    ' · ' +
    (guest.place || 'Bühne') +
    '</small><h3>' +
    guestName(index, venue.station) +
    '</h3><p>„' +
    line +
    '“</p>' +
    read(id, line) +
    '</div>'
  if (bandMember(guest)) text += button('♫ Musikwunsch','bandTalk',index)
  if (story) {
    const step = innLead(p, chat.index)
    text +=
      '<article class="chapter"><h3>' +
      story.title +
      '</h3>' +
      (step
        ? '<p>Sprich mit ' +
          step.name +
          ' · ' +
          step.where +
          ' · ' +
          step.bearing +
          '</p>' +
          button('Weg zeigen', 'guideInn', chat.index)
        : '<p>✓ Abgeschlossen · +' + story.gold + ' Gold</p>') +
      '</article>'
  }
  const footer = '<div class="visit-footer"><button data-op="exploreRoom">Verabschieden</button></div>'
  if (state.guided) return text + footer
  for (const [i, tale] of innStories.entries()) {
    const step = nextClue(p, i)
    if (step?.station !== venue.station || step.guest !== index) continue
    text +=
      '<article class="chapter"><small>Wirtshausgeschichte · ' +
      tale.gold +
      ' Gold</small><h3>' +
      tale.title +
      '</h3>' +
      button(
        step.step === 0
          ? 'Auftrag annehmen'
          : step.step === tale.steps.length - 1
            ? 'Nachricht überbringen'
            : 'Nachfragen',
        'innTale',
        i + '.' + step.step
      ) +
      '</article>'
  }
  return text + footer
}

export function municipalJournal(p) {
  return localOrders(p).map(order => municipalCard(p, order)).join('')
}
function municipalCard(p, order, button, read) {
  const {mayor, task, active, ready, index, step, delivery, point} = order
  const here = p.room?.venue === mayor.venue
  const route = task.stops.map((o,i) =>
    '<p>' + (i < step ? '✓ ' : (i+1) + '. ') + o.title +
    (point === o && !p.room ? ' · ' + direction(p, o) : '') + '</p>').join('')
  const key = mayor.venue + '/' + index
  const action = !button ? here ? '<button data-go="venue">Zum Ratstisch</button>' : ''
    : !active ? button('Auftrag annehmen', 'council', 'start/' + key)
    : button(ready ? 'Auftrag abgeben' : order.detail, 'council', 'finish/' + key, !ready)
  return '<article class="visit-intro council-order"><small>Ortsauftrag · ' + mayor.city + ' · ' +
    (index + 1) + ' / ' + mayor.tasks.length + '</small><h3>' + task.title + '</h3><p>„' +
    task.text + '“</p>' + (read ? read(mayor.id,task.text) : '') +
    '<strong>Der Reihe nach draußen besuchen</strong>' + route +
    (delivery ? '<p>Zur Abgabe mitbringen · ' + delivery + '</p>' : '') +
    '<p>Zurück zu ' + mayor.name + ' · ' + mayor.hall.title +
    (point === mayor.hall && !p.room ? ' · ' + direction(p, point) : '') +
    '</p><div class="council-reward"><strong>' + task.gold + ' Gold · +3 Karma</strong>' + action + '</div></article>'
}
