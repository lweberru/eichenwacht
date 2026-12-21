import { trades, venues, signs, sights, settlements, ports } from './provinces.js'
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
export function paintRoute(g, X, Z, scale) {
  if (!route || route.hall || route.home || route.boat || route.mate) return
  g.save()
  g.beginPath()
  for (const p of route.points) g.lineTo(X(p.x), Z(p.z))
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
      '<h3>Gaststube</h3><p>Der Eintopf füllt Leben und Ausdauer auf. Das Bett ist für Gäste kostenlos.</p>' +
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
          const unitBuy = price[k]
          const unitSell = sellPrice(p, k)
          const stackable = ['bread', 'fish', 'arrow', 'torch', 'lockpick', 'bandage', 'potion'].includes(k)
          const buyBtns = stackable
            ? qtyBtn('Kauf ×1 (' + unitBuy + ' G)', 'buy', k, 1, gold < unitBuy || avail < 1) +
              qtyBtn('×5', 'buy', k, 5, gold < unitBuy * 5 || avail < 5) +
              qtyBtn('×10', 'buy', k, 10, gold < unitBuy * 10 || avail < 10)
            : qtyBtn('Kauf · ' + unitBuy + ' G', 'buy', k, 1, gold < unitBuy || avail < 1)
          const sellBtns =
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
