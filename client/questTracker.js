import { regionalTitle } from './regionalJournal.js'
import { contact } from './reputation.js'
import { dist, names, recipes } from './world.js'
import { depthAt } from './depths.js'
import { patrons, direction, readyForReward } from './quests.js'
import { journeys, chapter, delivered, waypoints } from './journeys.js'
import { chapterFor, objective } from './questTargets.js'
import { localOrders } from './council.js'
import { questPins } from './markers.js'

export const TRACKER_LIMIT = 4

const getNpc = (id) => patrons.find((n) => n.id === id)
const escape = (text) =>
  String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

// 8-way compass arrow pointing from player p to world point o (matching game coords: -z = North, +x = East).
export function compassArrow(p, o) {
  if (!p || !o) return '•'
  const dx = o.x - p.x
  const dz = o.z - p.z
  if (Math.hypot(dx, dz) < 1.5) return '◎'
  // 0 = North (-z), PI/2 = East (+x), PI = South (+z), -PI/2 = West (-x)
  const angle = Math.atan2(dx, -dz)
  const idx = Math.round(((angle + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8
  return ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][idx]
}

function navLine(p, point, label = '') {
  if (!point) return label || ''
  if (p.room) return (label ? label + ' · ' : '') + 'Ins Freie'
  if (depthAt(p) !== depthAt(point)) {
    return (label ? label + ' · ' : '') + (depthAt(point) ? 'Im Dungeon' : 'An der Oberfläche')
  }
  const arrow = compassArrow(p, point)
  const dir = direction(p, point, false)
  return arrow + ' ' + dir + (label ? ' · ' + label : '')
}

// Compute all active individual quests and journey chapters with live status, readiness,
// target navigation (direction + distance) and priority sorting (completed/ready orders first).
export function collectTrackedQuests(state, limit = TRACKER_LIMIT) {
  const p = state?.me
  if (!p || state.guided) return { items: [], total: 0, readyCount: 0, readyList: [] }
  const pins = questPins(state)
  const at = (n) => state.entities?.find((o) => o.id === n?.id) || n
  const all = []
  const floor = depthAt(p)
  if (floor && p.rescues?.[floor.x] === 'active') {
    const cell = floor.rescue
    all.push({
      key: 'rescue:' + floor.x, kind: 'order', title: 'Rettungsauftrag · ' + cell.person,
      ready: false, npcName: cell.person, detail: 'Befreien',
      nav: navLine(p, cell, floor.hall), distance: Math.round(dist(p, cell)),
    })
  }

  for (const q of p.quests || []) {
    const npc = contact(q) || getNpc(q.npc)
    const npcPos = npc ? at(npc) : null
    const ready = readyForReward(q, p.bag)
    let point = npcPos
    let targetLabel = npc ? npc.name : ''
    let detail = ''

    if (ready) {
      detail = 'Abgeben bei ' + (npc?.name || 'Auftraggeber')
    } else if (q.hunt && q.hunt.kills < q.hunt.count) {
      point = q.hunt
      targetLabel = q.hunt.name
      detail = `Jagd ${q.hunt.kills}/${q.hunt.count}`
    } else if (q.visit && !q.visited) {
      const site = q.site || npc?.site
      point = site
      targetLabel = site?.title || 'Zielort'
      detail = 'Ort besuchen'
    } else {
      const have = Math.min(q.count, Math.min(q.done || 0, p.bag?.[q.item] || 0))
      const pin = pins.find((o) => o.key === 'order')
      point = pin || npcPos
      targetLabel = names[q.item] || q.item
      detail = `${recipes[q.item] ? 'Herstellen' : 'Sammeln'} ${have}/${q.count} ${names[q.item] || q.item}`
    }

    all.push({
      key: 'q:' + q.id,
      kind: 'order',
      title: q.region ? regionalTitle(q) : q.title || (npc ? 'Auftrag von ' + npc.name : 'Auftrag'),
      ready,
      npcName: npc?.name || '',
      detail,
      nav: navLine(p, point, ready ? npc?.name || '' : targetLabel),
      distance: point ? Math.round(dist(p, point)) : Infinity,
    })
  }

  for (const {mayor, task, index, point, detail, ready} of localOrders(p)) {
    const inside = point.id === p.room?.venue
    all.push({
      key: 'city:' + mayor.station + ':' + index,
      kind: 'order',
      title: task.title,
      ready,
      npcName: mayor.name,
      detail,
      nav: inside ? 'Am Ratstisch' : navLine(p, point, mayor.city),
      distance: inside ? 0 : Math.round(dist(p, point)),
    })
  }
  for (const series of journeys) {
    const j = p.journeys?.[series.id]
    if (!j || !j.counts?.length) continue
    const ch = chapter(series, j)
    if (!ch) continue
    const ready = delivered(ch, j, p.bag)
    const npc = getNpc(ch.npc)
    const npcPos = npc ? at(npc) : null
    let point = npcPos
    let targetLabel = npc?.name || ''
    let detail = ''

    if (ready) {
      detail = 'Kapitel abgeben bei ' + (npc?.name || '')
    } else {
      const openIdx = ch.goals.findIndex(
        (v, i) => j.counts[i] < v.count || (v.type === 'goods' && (p.bag?.[v.item] || 0) < v.count)
      )
      const g = ch.goals[openIdx >= 0 ? openIdx : 0]
      const done = j.counts[openIdx >= 0 ? openIdx : 0] || 0
      const wps = waypoints(p)
      point = wps[0] || pins.find((o) => o.key === 'series') || npcPos
      targetLabel = point?.title || point?.name || ''
      detail = g ? `${done}/${g.count}` : 'Unterwegs'
    }

    all.push({
      key: 'j:' + series.id + ':' + j.step,
      kind: 'series',
      title: ch.title || series.name,
      ready,
      npcName: npc?.name || '',
      detail,
      nav: navLine(p, point, ready ? npc?.name || '' : targetLabel),
      distance: point ? Math.round(dist(p, point)) : Infinity,
    })
  }

  all.sort((a, b) => Number(b.ready) - Number(a.ready) || a.distance - b.distance)
  const readyList = all.filter((o) => o.ready)
  // A chapter can be ready to read without a reward. Keep it out of the
  // completed-order banner and reserve a slot even if all other orders are ready.
  const track = (page, number, start, detail, goal, action) => {
    const nav =
      action ||
      [goal.progress, goal.point && compassArrow(p, goal.point) + ' ' + direction(p, goal.point, false), goal.label]
        .filter(Boolean)
        .join(' · ')
    all.unshift({
      key: page,
      kind: 'main',
      page,
      title: (start ? 'Neu · ' : '') + 'Hauptgeschichte ' + number,
      detail,
      nav,
      start,
      ready: false,
    })
  }
  const chapter = chapterFor(p)
  if (chapter) {
    const goal = objective(p, state.entities)
    track('chronicle', 'I', !p.crown?.stage, chapter.title, goal, goal.ready ? 'Öffnen' : '')
  } else if (Number.isInteger(p.crown?.ending) && !p.crown.gift) {
    track('chronicle', 'I', false, 'Die achte Glocke', null, 'Königsgabe wählen')
  }
  const v = state.voyage
  if (v && !v.intro && (!v.ending || !v.gift)) {
    const action = v.ending ? 'Andenken wählen' : v.read ? 'Weiterlesen' : v.ready ? 'Öffnen' : ''
    track(
      'voyage',
      'II',
      v.turn === 0 && !v.ending,
      v.ending ? 'Der leere Stuhl' : v.read ? v.title : v.task,
      v,
      action
    )
  }
  return {
    items: all.slice(0, limit),
    total: all.length,
    hiddenCount: Math.max(0, all.length - limit),
    readyCount: readyList.length,
    readyList,
  }
}

// Keep bearing and distance outside the truncatable objective on short screens.
export function trackerBearing(nav = '') {
  return nav.match(/[↑↗→↘↓↙←↖◎] (?:[NSOW]+ · \d+ m|In der Nähe)/u)?.[0] || nav
}
const shortGoals = new Map([
  ['Zweite Ebene entsiegeln und das Rad auf Halt stellen', 'Ebene 2 · Rad auf Halt'],
  ['Zweite Ebene entsiegeln und das Zählwerk prüfen', 'Ebene 2 · Zählwerk prüfen'],
  ['Zweite Ebene entsiegeln und die Fäden prüfen', 'Ebene 2 · Fäden prüfen'],
  ['Unseal the second level and set the wheel to Stop', 'Level 2 · Stop the wheel'],
  ['Unseal the second level and check the counter', 'Level 2 · Check the counter'],
  ['Unseal the second level and inspect the threads', 'Level 2 · Inspect the threads'],
])
export function renderTrackerHtml(view, collapsed = false) {
  if (!view.total) return ''
  const badge = view.readyCount ? `<span class="qt-ready-pill">✓ ${view.readyCount} fertig</span>` : ''
  let html =
    `<header>` +
    `<button type="button" class="qt-title" data-go="quests" title="Auftragsbuch öffnen · J">` +
    `<strong>Aufträge (${view.total})</strong>${badge}</button>` +
    `<button type="button" class="qt-toggle" data-qt-toggle="1" aria-label="${collapsed ? 'Aufträge aufklappen' : 'Aufträge einklappen'}">${collapsed ? '▸' : '▾'}</button>` +
    `</header>`
  if (collapsed && view.items[0]?.start)
    html +=
      '<button type="button" class="qt-story" data-go="' +
      view.items[0].page +
      '">⚜ ' +
      escape(view.items[0].title) +
      ' öffnen</button>'
  if (!collapsed) {
    html += '<ul>'
    for (const item of view.items) {
      const main = item.kind === 'main'
      const mark = item.ready ? '✓' : main ? '⚜ ' + (item.page === 'voyage' ? 'II' : 'I') : item.kind === 'series' ? '◆' : '!'
      const bearing = trackerBearing(item.nav)
      const title = [item.title, item.detail, item.nav].filter(Boolean).join(' · ')
      const task = main ? (shortGoals.get(item.detail) || item.detail) : item.title
      html += '<li><button type="button" class="quest-line qt-' + item.kind + (item.ready ? ' ready' : '') +
        '" data-go="' + (main ? item.page : 'quests') + '" title="' + escape(title).replaceAll('"', '&quot;') +
        '"><b>' + mark + '</b><span class="qt-task">' + escape(task) + '</span>' +
        '<span class="qt-nav">' + escape(bearing) + '</span></button></li>'
    }
    html += '</ul>'
    if (view.hiddenCount > 0) {
      html += `<button type="button" class="qt-more" data-go="quests">+ ${view.hiddenCount} weitere im Auftragsbuch (J)</button>`
    }
  }
  return html
}
