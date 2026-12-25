import { ORIGIN, SIZE, east, south } from './land.js'
import { settlements, ports } from './provinces.js'
import { lines, priceForTrip, schedule, direction } from './routes.js'

// A public transport chart, independent of the character's exploration mask.
// Only the coastline, stops and scheduled paths are printed on it.
const edge = ORIGIN - SIZE
const span = SIZE * 2
const percent = (n) => (((n - edge) * 100) / span).toFixed(2) + '%'
const position = (p) => `left:${percent(p.x)};top:${percent(p.z)}`
const pathCache = new WeakMap()
function path(line) {
  if (!pathCache.has(line)) {
    // Coach physics samples every 45 cm. A few metres suffice on this chart.
    const points = line.path.filter(
      (p, i, a) => !i || i === a.length - 1 || Math.floor(p.m / 5) !== Math.floor(a[i - 1].m / 5),
    )
    pathCache.set(line, points.map((p) => Math.round(p.x) + ',' + Math.round(p.z)).join(' '))
  }
  return pathCache.get(line)
}
function coastline() {
  const points = [edge + ',' + edge]
  let x
  for (let z = edge; z <= edge + span; z += 4) {
    x = Math.round(east(z))
    if (z >= south(x)) break
    points.push(x + ',' + z)
  }
  for (; x >= edge; x -= 4) points.push(x + ',' + Math.round(south(x)))
  return points.join(' ') + ' ' + edge + ',' + Math.round(south(edge))
}
const coast = coastline()
function markerClass(p) {
  return 'station-mark' + (p.x > 175 ? ' west' : p.x < -420 ? ' inset' : p.z <= 0 ? ' above' : '')
}
function chart(o, routes, chosen) {
  const stops = o.kind === 'port' ? ports : settlements
  const stop = (p, i) => {
    const here = i === o.station,
      line = routes.find((l) => l.to === i)
    const classes = markerClass(p) + (here ? ' origin' : '')
    const body = `<i></i><b>${p.name}</b>`
    const attrs = `class="${classes}" style="${position(p)}"`
    return line
      ? `<button ${attrs} data-route="${line.id}" aria-label="${p.name} auf der Karte wählen" aria-pressed="${chosen === line}">${body}</button>`
      : `<span ${attrs} ${here ? 'aria-label="Dein Standort · ' + p.name + '"' : ''}>${body}</span>`
  }
  const route = (l, cls) => `<polyline class="${cls}" points="${path(l)}"/>`
  const network = lines.filter(
    (l) => l.kind === o.kind && l.from < l.to && l.from !== o.station && l.to !== o.station,
  )
  return `<div class="route-map" role="group" aria-label="Linienkarte · Norden oben">
  <svg aria-hidden="true" viewBox="${edge} ${edge} ${span} ${span}">
    <defs>
      <radialGradient id="mainland" cx=".43" cy=".45" r=".7"><stop stop-color="#45584b"/><stop offset="1" stop-color="#1b3030"/></radialGradient>
      <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 100V0H100" fill="none" stroke="#fce8b026" stroke-width="3"/></pattern>
    </defs>
    <polygon points="${coast}" fill="url(#mainland)" stroke="#d7cc937a" stroke-width="4"/>
    <rect x="${edge}" y="${edge}" width="${span}" height="${span}" fill="url(#grid)"/>
    ${network.map((l) => route(l, 'network')).join('')}
    ${routes
      .filter((l) => l !== chosen)
      .map((l) => route(l, 'direct'))
      .join('')}
    ${route(chosen, 'backing')}${route(chosen, 'selected')}
    <g transform="translate(-565 -558)" fill="#f3dcab" stroke="#f3dcab">
     <circle r="49" stroke-width="2" fill="none"/><path d="M0 -70L12 -12 65 0 12 12 0 65 -12 12 -65 0 -12 -12Z" fill="#141e25" stroke-width="2"/>
     <path d="M0 -70L12 -12 0 0 -12 -12Z M-65 0L0 0 -12 12Z M0 65L0 0 12 12Z M65 0H0L12 -12Z"/>
     <text y="-80" text-anchor="middle" font-size="33">N</text>
    </g>
  </svg>
  ${
    o.kind === 'port'
      ? settlements
          .filter((t) => !ports.some((q) => q.name === t.name))
          .map(
            (p) =>
              `<span class="${markerClass(p)} reference" style="${position(p)}"><i></i><b>${p.name}</b></span>`,
          )
          .join('')
      : ''
  }
  ${stops.map(stop).join('')}
  <div class="route-scale">100 m</div>
  </div>`
}
function timing(line, now, enough) {
  const { departure, opens, open } = schedule(line, now)
  const seconds = Math.ceil((departure - now) / 1000)
  return {
    departure,
    open,
    seconds,
    caption: !enough
      ? 'Gold fehlt'
      : open
        ? 'Einsteigen'
        : 'Einstieg in ' + Math.ceil((opens - now) / 1000) + ' s',
  }
}
export function timetable(state, o, routes, selection) {
  const p = state.me
  const chosen =
    routes.find((l) => l.id === selection) || routes.find((l) => !priceForTrip(p, l)) || routes[0]
  const stops = o.kind === 'port' ? ports : settlements
  const from = stops[o.station]
  const fare = priceForTrip(p, chosen)
  const enough = (p.bag.gold || 0) >= fare
  const ticket = timing(chosen, state.now, enough)
  return `<h3>Fahrplan · ${o.kind === 'port' ? 'Küstensegler' : 'Postkutsche'}</h3>
  <div class="timetable"><div>${chart(o, routes, chosen)}
  <p>Türkis zeigt deinen Standort, Gold die gewählte Strecke. Tippe auf ein Ziel oder einen Eintrag.</p></div>
  <div>
  <section class="trip-ticket">
    <strong>${from.name} → ${chosen.name}</strong>
    <small>${direction(from, stops[chosen.to])} · ${Math.round(chosen.length)} m · ${chosen.duration / 1000} s Fahrt · <span class="departure-clock">Abfahrt in ${ticket.seconds} s</span></small>
    <button data-op="board" data-item="${chosen.id}" data-departure="${ticket.departure}" ${ticket.open && enough ? '' : 'disabled'}>${ticket.caption}</button>
    <span>${fare ? fare + ' Gold' : state.guided ? 'Kostenlos' : 'Einladung des Königs · kostenlos'}</span>
  </section>
  ${routes
    .map((l) => {
      const f = priceForTrip(p, l)
      const time = timing(l, state.now, true)
      return `<button class="departure${time.open ? ' boarding' : ''}" data-route="${l.id}" aria-pressed="${l === chosen}">
    <strong>${l.name}</strong><span>Abfahrt in ${time.seconds} s</span>
    <small>${f ? f + ' Gold' : 'Kostenlos'} · ${l.duration / 1000} s Fahrt · ${direction(from, stops[l.to])}</small></button>`
    })
    .join('')}
  </div></div>`
}

// Update only countdowns while the timetable is open. Rebuilding the entire
// panel each second would discard focus and interrupt touch gestures.
export function updateDepartures(main, state) {
  const board = main.querySelector('[data-op="board"]')
  if (!board) return
  for (const row of main.querySelectorAll('.departure')) {
    const line = lines.find((l) => l.id === row.dataset.route)
    const enough = (state.me.bag.gold || 0) >= priceForTrip(state.me, line)
    const time = timing(line, state.now, enough)
    row.classList.toggle('boarding', time.open)
    row.querySelector('span').textContent = 'Abfahrt in ' + time.seconds + ' s'
    if (line.id !== board.dataset.item) continue
    main.querySelector('.departure-clock').textContent = 'Abfahrt in ' + time.seconds + ' s'
    board.dataset.departure = time.departure
    board.disabled = !time.open || !enough
    if (board.textContent !== time.caption) board.textContent = time.caption
  }
}
