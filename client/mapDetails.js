import { t } from './i18n.js'
import { label, safe, names, zone, dist } from './world.js'
import { species } from './depths.js'
import { altitude } from './relief.js'
import { wet, road } from './land.js'
import { brookAt } from './springs.js'
import { signText } from './wayfinding.js'
import { direction } from './routes.js'
import { herbs } from './arcana.js'

const descriptions = {
  bridge: 'Brücke',
  district: 'Gebäude',
  barn: 'Scheune',
  mill: 'Mühle',
  watch: 'Wachturm',
  tower: 'Turm',
  beacon: 'Leuchtturm',
  palace: 'Schloss',
  arch: 'Stadttor',
  tree: 'Baum',
  hall: 'Halle',
  lodge: 'Orklager',
  drowHouse: 'Gebäude',
  keep: 'Festung',
  tailor: 'Schneiderei',
  farm: 'Bauernhof · Hier findest du Felder und Tiere.',
  post: 'Poststation · Hier kannst du mit der Kutsche reisen.',
  port: 'Hafen · Hier legen Schiffe an.',
  inn: 'Wirtshaus · Hier kannst du rasten und der Band zuhören.',
  council: 'Rathaus · Hier findest du den Rat der Stadt.',
  venue: 'Handwerksbetrieb · Geh zur Tür, um einzutreten.',
  relic: 'Fundort · Untersuche das Denkmal vor Ort.',
  portal: 'Dungeon · Durch dieses Tor gelangst du unter die Erde.',
  cellGate: 'Verlies · Orange Tore öffnest du mit einem Dietrich. Grüne sind offen.',
  rescueOrder: 'Hier beginnt ein Rettungsauftrag.',
  cache: 'Schatztruhe · Öffne sie vor Ort.',
  shrine: 'Heilquelle · Hier kannst du dich erholen.',
  inscription: 'Inschrift · Lies sie vor Ort.',
  seal: 'Aktiviere alle Siegel dieser Ebene, um weiterzukommen.',
  stair: 'Hier geht es tiefer ins Verlies.',
  exit: 'Hier verlässt du diesen Bereich.',
  camp: 'Feindliches Lager · Rechne mit mehreren Wachen.',
  ruin: 'Ruine · Erkunde die Überreste vor Ort.',
  boss: 'Weltboss · Hier kämpfen mehrere Gruppen gemeinsam.',
  event: 'Weltereignis · Hier kannst du zum gemeinsamen Ziel beitragen.',
  npc: 'Sprich diese Person vor Ort an.',
  player: 'Spielerfigur',
  guard: 'Stadtwache',
  house: 'Wohnhaus',
  boat: 'Mein Boot',
  guild: 'Gildenhaus',
  team: 'Teammitglied',
  self: 'Dein Standort',
  loot: 'Beute · Geh zum Fundort, um sie einzusammeln.',
  fire: 'Feuer · Halte Abstand.',
  ice: 'Eisfläche',
  herb: 'Suchgebiet · Hier können Kräuter wachsen.',
  goal: 'Aktuelles Ziel',
  start: 'Startpfad',
  available: 'Hier kannst du einen Auftrag annehmen.',
  active: 'Laufender Auftrag',
  order: 'Auftragsziel',
  series: 'Auftragsreihe',
  hunt: 'Jagdgebiet',
  return: 'Hier kannst du einen Auftrag abgeben.',
  trail: 'Spur',
  route: 'Markierter Weg',
  fall: 'Wasserfall',
  arena: 'Duell',
  seat: 'Sitzplatz',
  stool: 'Sitzplatz',
  roundtable: 'Tisch',
  counter: 'Tresen',
}
function terrain(p) {
  if (brookAt(p.x, p.z, true)) return 'Bach'
  if (wet(p)) return 'Gewässer'
  if (road(p.x, p.z) < 0) return 'Straße'
  return 'Gelände'
}

export function describe(pin, me) {
  const { point: p, kind } = pin
  const type = p.type || kind
  const title =
    pin.title ||
    p.title ||
    p.name ||
    (kind === 'herb' && (names[p.id] || herbs[p.id]?.[0])) ||
    label[type] ||
    descriptions[kind] ||
    zone(p)
  let info = descriptions[kind] || descriptions[type]
  if (kind === 'sign') info = signText(p.id)
  if (kind === 'venue') info = descriptions[p.kind] || info
  if (kind === 'town')
    info = [p.role, 'Reiserune']
      .filter(Boolean)
      .map((s) => t(s))
      .join(' · ')
  if (kind === 'room') info = 'Dungeon'
  if (kind === 'entity' && species[type]) info = species[type].dmg ? 'Gegner' : 'Tier'
  if (kind === 'terrain' || kind === 'area') info = terrain(p)
  const details = [t(info || zone(p))]
  if (p.max > 0 && Number.isFinite(p.hp)) details.push('♥ ' + p.hp + ' / ' + p.max)
  if (!pin.indoor) details.push(t(zone(p)), ...(safe(p) ? [t('Schutzzone')] : []))
  const where = [
    t(direction(me, p)),
    Math.round(dist(me, p)) + ' m',
    'X ' + Math.round(p.x) + ' · Z ' + Math.round(p.z),
  ]
  if (!pin.indoor) where.push('↥ ' + Math.round(altitude(p)) + ' m')
  return {
    title: t(title),
    text: [...new Set(details)].filter((v) => v && v !== t(title)).join(kind === 'sign' ? '\n' : ' · '),
    where: where.join(' · '),
  }
}

// Register the final canvas position, including label offsets and displaced party/quest markers.
export function beginDetails(c, X, Z, indoor, world) {
  const pins = []
  c.placePins = pins
  c.pickGround = world
  c.homePins = []
  c.boatPins = []
  c.partyPins = []
  return (
    point,
    kind,
    title,
    r = 8,
    x = X(point.x, point.z),
    y = Z(point.z, point.x),
    action,
    halfWidth = 0,
  ) => {
    if (
      !Number.isFinite(x + y) ||
      x + r + halfWidth < 0 ||
      y + r < 0 ||
      x - r - halfWidth > c.width ||
      y - r > c.height
    )
      return
    pins.push({ point, kind, title, r, x, y, action, halfWidth, indoor })
  }
}

export function placesAt(chart, u, v, tolerance) {
  const hits = []
  for (const pin of chart.placePins || []) {
    const d = Math.hypot(Math.max(0, Math.abs(pin.x - u) - pin.halfWidth), pin.y - v)
    if (d <= Math.max(tolerance, pin.r)) hits.push({ pin, d })
  }
  hits.reverse().sort((a, b) => a.d - b.d)
  const seen = new Set()
  const pins = []
  for (const { pin } of hits) {
    const key =
      pin.kind === 'route' ? 'route' : [pin.kind, pin.point.id, pin.title, pin.point.x, pin.point.z].join('|')
    if (!seen.has(key)) pins.push(pin)
    seen.add(key)
  }
  for (const { o, left, top, right, bottom } of (chart.land?.bounds || []).slice().reverse()) {
    if (u < left - 2 || u > right + 2 || v < top - 2 || v > bottom + 2) continue
    if (pins.some((pin) => pin.point === o || (pin.point.x === o.x && pin.point.z === o.z))) continue
    pins.push({ point: o, kind: o.type === 'gate' ? 'portal' : o.type })
  }
  const ground = chart.pickGround?.(u, v)
  if (ground && (!pins.length || (!ground.indoor && terrain(ground.point) !== 'Gelände'))) pins.push(ground)
  return pins
}

export function inspectMap(chart, event, me, go) {
  const frame = chart.parentElement
  frame.querySelector('.place-info')?.remove()
  const rect = chart.getBoundingClientRect(),
    scale = chart.width / rect.width
  const u = (event.clientX - rect.left) * scale,
    v = ((event.clientY - rect.top) * chart.height) / rect.height
  const pins = placesAt(chart, u, v, (event.pointerType === 'touch' ? 20 : 10) * scale)
  if (!pins.length) return
  const panel = document.createElement('section')
  panel.className = 'map-popover place-info' + (v > chart.height * 0.56 ? ' top' : '')
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('data-scroll', '')
  panel.translate = false
  panel.onclick = (e) => e.stopPropagation()
  function add(parent, tag, text, handler) {
    const el = document.createElement(tag)
    el.textContent = text
    if (handler) el.onclick = handler
    parent.append(el)
    return el
  }
  function display(index) {
    const pin = pins[index]
    const { title, text, where } = describe(pin, me)
    panel.replaceChildren()
    panel.setAttribute('aria-label', title)
    const header = add(panel, 'header', '')
    add(header, 'strong', title)
    if (pins.length > 1) {
      const next = add(header, 'button', index + 1 + ' / ' + pins.length + ' ›', () =>
        display((index + 1) % pins.length),
      )
      next.setAttribute('aria-label', t('Weitere Orte'))
    }
    add(header, 'button', '×', () => panel.remove()).setAttribute('aria-label', t('Schließen'))
    if (text) add(panel, 'p', text)
    const footer = add(panel, 'footer', '')
    add(footer, 'small', where)
    if (pin.action)
      add(footer, 'button', t(pin.action.type === 'town' ? 'Reiserune' : 'Weg zeigen'), () => go(pin.action))
  }
  display(0)
  frame.append(panel)
}
