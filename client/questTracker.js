import { jobFor, jobInstruction } from './adventures.js'
import { objectiveText, objectivePoint, wordsFor } from './encounters.js'
import { regionalTitle } from './regionalJournal.js'
import { contact } from './reputation.js'
import { dist, names, recipes } from './world.js'
import { language, t } from './i18n.js'
import { depthAt, species } from './depths.js'
import { patrons, direction, readyForReward } from './quests.js'
import { journeys, chapter, delivered } from './journeys.js'
import { chapterFor, objective } from './questTargets.js'
import { localOrders } from './council.js'
import { goodsTarget } from './markers.js'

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

const words = {
  de: {
    gather: 'sammeln', craft: 'herstellen', hunt: 'besiegen', visit: 'besuchen', swim: 'Schwimmen',
    hand: 'Abgeben bei', free: 'befreien',
    talk: 'sprechen', inspect: 'untersuchen', seals: 'Siegel aktivieren', near: 'In der Nähe',
    enemies: 'Gegner besiegen', coach: 'Post in Lichtfurt', bring: 'mitbringen',
  },
  en: {
    gather: 'Gather', craft: 'Craft', hunt: 'Hunt', visit: 'Visit', swim: 'Swim',
    hand: 'Turn in to', free: 'Rescue',
    talk: 'Talk to', inspect: 'Inspect', seals: 'Activate seals', near: 'Nearby',
    enemies: 'Defeat enemies', coach: 'Lichtfurt coach', bring: 'Bring',
  },
  fr: {
    gather: 'Récolter', craft: 'Fabriquer', hunt: 'Chasser', visit: 'Visiter', swim: 'Nager',
    hand: 'Remettre à', free: 'Libérer',
    talk: 'Parler à', inspect: 'Examiner', seals: 'Activer les sceaux', near: 'À proximité',
    enemies: 'Vaincre les ennemis', coach: 'Relais de Lichtfurt', bring: 'Apporter',
  },
  es: {
    gather: 'Recoger', craft: 'Fabricar', hunt: 'Cazar', visit: 'Visitar', swim: 'Nadar',
    hand: 'Entregar a', free: 'Rescatar a',
    talk: 'Hablar con', inspect: 'Examinar', seals: 'Activar sellos', near: 'Cerca',
    enemies: 'Derrotar enemigos', coach: 'Posta de Lichtfurt', bring: 'Llevar',
  },
}

function line(action, target, progress) {
  const w = words[language()]
  if (action === w.swim) return action + ' · ' + progress + ' m'
  if (language() === 'de') {
    if (action === w.talk) return 'Mit ' + target + ' sprechen'
    if ([w.gather, w.craft, w.hunt, w.visit, w.inspect, w.free, w.bring].includes(action)) {
      return (target ? target + ' ' : '') + action + (progress ? ' · ' + progress : '')
    }
  }
  return [action, progress, target].filter(Boolean).join(' ')
}

function goodsStep(state, item, have, count) {
  const w = words[language()]
  const source = goodsTarget(item, state)
  const name = names[item] || item
  const label = source?.title
  const task = line(recipes[item] ? w.craft : w.gather, t(name), have + '/' + count)
  const detail = label && label !== name ? task + ' → ' + t(label) : task
  return { point: source?.point, label, detail }
}

function seriesStep(state, g, done, at) {
  const p = state.me
  const w = words[language()]
  if (g.type === 'goods') return goodsStep(state, g.item, Math.min(done, p.bag[g.item] || 0), g.count)
  if (g.type === 'swim') {
    return { point: goodsTarget('swim', state)?.point, detail: line(w.swim, null, Math.floor(done) + '/' + g.count) }
  }
  if (g.type === 'order') {
    const npc = at(getNpc(g.npc))
    return { point: npc, label: npc.name, detail: npc.name + ' · ' + t(jobInstruction(state,g.npc)) }
  }
  const floor = depthAt(g.point)
  const point = floor && !depthAt(p) ? floor.gate : g.point
  return { point, label: g.point.title, detail: line(w.visit, t(g.point.title)) }
}

function crownStep(c, goal, p) {
  const w = words[language()]
  const cost = Object.entries(c.cost || {}).map(([item, count]) =>
    line(w.bring, t(names[item]), Math.min(count, p.bag?.[item] || 0) + '/' + count))
  let action
  if (c.hunt) action = line(w.hunt, t(species[c.hunt.type].name), goal.progress)
  else if (c.crypt || c.floor) {
    const parts = []
    if (goal.progress) parts.push(line(w.enemies, goal.progress))
    if (goal.tip !== 'Alle Siegel aktiv') parts.push(w.seals)
    if (goal.point) parts.push(t(goal.label))
    action = parts.join(' · ')
  } else if (c.person || c.who) {
    const destination = goal.label === 'Freifahrt · Post Lichtfurt' ? w.coach : t(goal.point && goal.label)
    action = goal.place && goal.point === goal.place
      ? line(w.talk, t(goal.place.name))
      : line(w.visit, destination || t(goal.place?.name))
  } else action = line(c.venue ? w.visit : w.inspect, t(goal.place?.title || goal.label))
  return [action, ...cost].filter(Boolean).join(' · ')
}

// Compute all active individual quests and journey chapters with live status, readiness,
// target navigation (direction + distance) and priority sorting (completed/ready orders first).
export function collectTrackedQuests(state, limit = TRACKER_LIMIT) {
  const p = state?.me
  if (!p || state.guided) return { items: [], total: 0, readyCount: 0, readyList: [] }
  const w = words[language()]
  const at = (n) => state.entities?.find((o) => o.id === n?.id) || n
  const all = []
  const floor = depthAt(p)
  if (floor && p.rescues?.[floor.x] === 'active') {
    const cell = floor.rescue
    all.push({
      key: 'rescue:' + floor.x, kind: 'order', title: 'Rettungsauftrag · ' + cell.person,
      ready: false, npcName: cell.person, detail: line(w.free, cell.person),
      nav: navLine(p, cell, floor.hall), distance: Math.round(dist(p, cell)),
    })
  }

  for (const q of p.quests || []) {
    const npc = contact(q) || getNpc(q.npc)
    const npcPos = npc ? at(npc) : null
    const ready = readyForReward(q, p.bag)
    let point = npcPos
    let targetLabel = npc?.name || ''
    let detail = ''

    if (ready) {
      detail = line(w.hand, npc?.name || t('Auftraggeber')) + (q.region ? ' · ' + q.region : '')
    } else if (q.scene) {
      point = objectivePoint(q.scene,p)
      targetLabel = wordsFor(q.scene.kind)
      detail = objectiveText(q.scene,language(),state.now)
    } else if (q.hunt && q.hunt.kills < q.hunt.count) {
      point = q.hunt
      targetLabel = q.hunt.name
      detail = line(w.hunt, t(q.hunt.name), q.hunt.kills + '/' + q.hunt.count)
    } else if (q.visit && !q.visited) {
      const site = q.site || npc?.site
      point = site
      targetLabel = site?.title || 'Zielort'
      detail = line(w.visit, t(targetLabel))
    } else {
      const have = Math.min(q.count, Math.min(q.done || 0, p.bag?.[q.item] || 0))
      const goal = goodsStep(state, q.item, have, q.count)
      point = goal.point
      targetLabel = goal.label
      detail = goal.detail
    }

    all.push({
      key: 'q:' + q.id,
      kind: 'order',
      title: q.region ? regionalTitle(q) : q.title || (npc ? 'Auftrag von ' + npc.name : 'Auftrag'),
      ready,
      npcName: npc?.name || '',
      detail,
      nav: point ? navLine(p, point, targetLabel) : '',
      distance: point ? Math.round(dist(p, point)) : Infinity,
    })
  }

  for(const point of state.sharedEncounters||[]) {
    all.push({key:'help:'+point.name+':'+point.kind,kind:'order',title:wordsFor(point.kind),ready:false,
      detail:point.name+' · '+point.detail,nav:navLine(p,point,point.name),distance:Math.round(dist(p,point))})
  }
  for (const { mayor, task, index, point, stop, ready } of localOrders(p)) {
    const inside = p.room && p.room.venue === mayor.hall.id
    const supply = !stop && !ready ? goodsStep(state, task.item, p.bag[task.item] || 0, task.count) : null
    const target = supply ? supply.point : point
    const detail = supply ? supply.detail : ready ? line(w.hand, mayor.name) : line(w.visit, t(stop.title))
    all.push({
      key: 'city:' + mayor.station + ':' + index,
      kind: 'order',
      title: task.title,
      ready,
      npcName: mayor.name,
      detail,
      nav: ready && inside ? 'Am Ratstisch' : target ? navLine(p, target, supply?.label || stop?.title || mayor.city) : '',
      distance: ready && inside ? 0 : target ? Math.round(dist(p, target)) : Infinity,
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
    const index = ch.goals.findIndex((g, i) =>
      j.counts[i] < g.count || (g.type === 'goods' && (p.bag[g.item] || 0) < g.count))
    // Show an accepted prerequisite once, with its real objective and bearing.
    // The chapter becomes a separate return only after the server credits it.
    if (!ready && ch.goals[index]?.type === 'order') {
      const job = jobFor(p,ch.goals[index].npc)
      const row = job && all.find(o=>o.key==='q:'+job.id)
      if (row) {
        row.title = ch.title+' · '+row.title
        if (!row.ready) row.detail = row.npcName+' · '+row.detail
        continue
      }
    }
    const { point, label, detail } = ready
      ? { point: npcPos, label: npc?.name, detail: line(w.hand, npc?.name) }
      : seriesStep(state, ch.goals[index], j.counts[index] || 0, at)

    all.push({
      key: 'j:' + series.id + ':' + j.step,
      kind: 'series',
      title: ch.title || series.name,
      ready,
      npcName: npc?.name || '',
      detail,
      nav: point ? navLine(p, point, label) : '',
      distance: point ? Math.round(dist(p, point)) : Infinity,
    })
  }

  all.sort((a, b) => Number(b.ready) - Number(a.ready) || a.distance - b.distance)
  const readyList = all.filter((o) => o.ready)
  // A chapter can be ready to read without a reward. Keep it out of the
  // completed-order banner and reserve a slot even if all other orders are ready.
  const mainChapter = chapterFor(p)
  const track = (page, number, start, detail, goal, action) => {
    const nav =
      action ||
      [goal.progress, goal.point && compassArrow(p, goal.point) + ' ' + direction(p, goal.point, false), goal.label]
        .filter(Boolean)
        .join(' · ')
    all.unshift({
      key: page,
      task: page === 'chronicle' && goal ? crownStep(mainChapter, goal, p) : undefined,
      progress: goal?.progress,
      kind: 'main',
      page,
      title: (start ? 'Neu · ' : '') + 'Hauptgeschichte ' + number,
      detail,
      nav,
      start,
      ready: false,
    })
  }
  if (mainChapter) {
    const goal = objective(p, state.entities)
    track('chronicle', 'I', !p.crown?.stage, mainChapter.title, goal, goal.ready ? 'Öffnen' : '')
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
      const title = [t(item.title), main ? t(item.detail) : item.detail, t(item.nav)].filter(Boolean).join(' · ')
      const task = item.task || (main
        ? [item.progress, t(shortGoals.get(item.detail) || item.detail)].filter(Boolean).join(' · ')
        : item.detail || t(item.title))
      const route = bearing.endsWith(' In der Nähe')
        ? bearing[0] + ' ' + words[language()].near
        : t(bearing.match(/(?:Ins Freie|Im Dungeon|An der Oberfläche)$/)?.[0] || bearing)
      html += '<li><button type="button" translate="no" class="quest-line qt-' + item.kind + (item.ready ? ' ready' : '') +
        '" data-go="' + (main ? item.page : 'quests') + '" title="' + escape(title).replaceAll('"', '&quot;') +
        '"><b>' + mark + '</b><span class="qt-task">' + escape(task) + '</span>' +
        '<span class="qt-nav">' + escape(route) + '</span></button></li>'
    }
    html += '</ul>'
    if (view.hiddenCount > 0) {
      html += `<button type="button" class="qt-more" data-go="quests">+ ${view.hiddenCount} weitere im Auftragsbuch (J)</button>`
    }
  }
  return html
}
