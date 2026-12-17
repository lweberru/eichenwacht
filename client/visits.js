import { trades, venues, signs, sights, settlements, ports } from './provinces.js'
import { departures, schedule, directions, priceForTrip } from './routes.js'
import { dist, price, names } from './world.js'
import { rank } from './progression.js'
import { repairCost } from './combat.js'
export let route
export function follow(id, i) {
  route = id ? directions(signs.find((o) => o.id === id))[i] : undefined
}
export function guideHall(h) {
  route = { hall: h.id, name: 'Gildenhaus', points: [{ x: h.x, z: h.z, m: 0 }], distance: 0 }
}
export function paintRoute(g, X, Z, scale) {
  if (!route || route.hall) return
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
export function journeyLabel(p, now) {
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
export function visitPanel(state, page, id, button, row, read) {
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
  if (routes.length) {
    html +=
      '<h3>Fahrplan · ' +
      (o.kind === 'port' ? 'Küstensegler' : 'Postkutsche') +
      '</h3><p>Bezahle beim Einsteigen. Die Fahrt beginnt zur angegebenen Abfahrt.</p>'
    for (const line of routes) {
      const fare = priceForTrip(p, line)
      const { departure, open } = schedule(line, state.now)
      const seconds = Math.ceil((departure - state.now) / 1000)
      const left = seconds - (o.kind === 'port' ? 32 : 24)
      html +=
        '<article class="departure ' +
        (open ? 'boarding' : '') +
        '"><div><strong>' +
        line.name +
        '</strong><small>' +
        (fare ? fare + ' Gold' : 'Einladung des Königs · kostenlos') +
        ' · ' +
        line.duration / 1000 +
        ' s Fahrt</small><span>Abfahrt in ' +
        seconds +
        ' s</span></div><button data-op="board" data-item="' +
        line.id +
        '" data-departure="' +
        departure +
        '" ' +
        (!open || gold < fare ? 'disabled' : '') +
        '>' +
        (open
          ? gold < fare
            ? 'Gold fehlt'
            : 'Einsteigen'
          : 'Einstieg in ' + Math.max(1, left) + ' s') +
        '</button></article>'
    }
  }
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
  if (stock.length)
    html +=
      '<h3>Ankauf & Verkauf</h3>' +
      stock
        .map((k) =>
          row(
            k,
            names[k] + '<small>Im Beutel · ' + (p.bag[k] || 0) + '</small>',
            button('Kauf · ' + price[k] + ' G', 'buy', k, gold < price[k]) +
              button(
                'Verkauf · ' + Math.ceil(price[k] * (0.5 + rank(p, 'trade') / 400)) + ' G',
                'sell',
                k,
                !p.bag[k],
              ),
          ),
        )
        .join('')
  return (
    html +
    '<div class="visit-footer"><button data-op="exploreRoom">Umsehen</button>' +
    button('Ins Freie', 'exit') +
    '</div>'
  )
}
