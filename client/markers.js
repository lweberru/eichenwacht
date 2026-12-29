import { hasOffer, jobFor, ownerOf } from './adventures.js'
import { objectivePoint, wordsFor } from './encounters.js'
import { t } from './i18n.js'
import { dist, objects, recipes, names } from './world.js'
import { depthAt } from './depths.js'
import { patrons, readyForReward } from './quests.js'
import { journeys, chapter, waypoints, delivered, requiredJobs } from './journeys.js'
import { localOrders } from './council.js'
import { piers } from './land.js'

const colors = {
  available:'#ffdc73',active:'#ffd38e',
  order: '#d29aff',
  series: '#79ffd0',
  hunt: '#ff8461',
  return: '#95ed71',
  trail: '#7bffe3',
}
const mark = { available:'!',active:'?', order: '!', series: '◆', hunt: '×', return: '✓', trail: '✧' }
const getNpc = (id) => patrons.find((n) => n.id === id)
const pools = {}
const last = {}
function source(item, s) {
  const p = s.me,
    type = { wood: 'tree', ore: 'rock', shard: 'rock', resin: 'tree', herb: 'herb' }[item]
  if (!type && !['fish', 'dew', 'swim'].includes(item)) return
  const objectsForItem = (pools[item] ??= type
    ? objects.filter((o) => o.type === type && (type !== 'herb' || o.plant === 'herb') && !depthAt(o))
    : piers.map((o) => ({ x: o.x + o.halfLength - 0.2, z: o.z })))
  const old = last[item]
  if (old && dist(old, p) < 14 && !s.spent?.includes(old.point.id)) return old.point
  const used = new Set(s.spent)
  let best = Infinity,
    point
  for (const o of objectsForItem) {
    if (used.has(o.id)) continue
    const d = (p.x - o.x) ** 2 + (p.z - o.z) ** 2
    if (d < best) {
      point = o
      best = d
    }
  }
  if (point) last[item] = { x: p.x, z: p.z, point }
  return point
}
// The HUD and the map must resolve the same ingredient for this particular task.
// A shared map pin can represent several orders and has no quest identity.
export function goodsTarget(item, s) {
  const recipe = recipes[item]
  if (recipe) {
    item = Object.keys(recipe.cost).find((k) => (s.me.bag[k] || 0) < recipe.cost[k])
    if (!item) {
      if (recipe.skill === 'cooking' && s.fires?.length) return { point: s.fires[0], title: 'Lagerfeuer' }
      return
    }
  }
  return { point: source(item, s), title: names[item] || 'Wasser' }
}
// Build once per snapshot, outside the render loop. A hand-in outranks
// another offer even when the recipient did not start the quest.
export function turnInCheck({me:p,guided,duel}) {
  if (guided || duel || depthAt(p)) return () => false
  const ids = new Set()
  for (const q of p.quests || []) {
    const id = ownerOf(q)
    if (id && readyForReward(q,p.bag)) ids.add(id)
  }
  for (const series of journeys) {
    const j = p.journeys?.[series.id]
    if (!j?.counts?.length) continue
    const ch = chapter(series,j)
    if (ch && delivered(ch,j,p.bag)) ids.add(ch.npc)
  }
  for (const {ready,mayor} of localOrders(p)) if (ready) ids.add(mayor.venue)
  const desk = p.room?.kind === 'council' && ids.has(p.room.venue)
  return o => o.type === 'counter' ? desk : ids.has(o.id)
}

export function npcBadge(s,o,ready,required) {
  if (s.guided) return ''
  if (ready) return '✓ '
  if (o.court) return '♛ '
  if (jobFor(s.me,o.id)) return '? '
  if (s.adventures && !o.offer) return ''
  return (required ?? requiredJobs(s.me)).has(o.id) ? '◆ ' : '! '
}

export function npcTag(s,o,done,required,useHint='') {
  const badge = npcBadge(s,o,done,required)
  const offer = badge === '◆ '
  return {
    text:badge + o.name + (done ? ' · '+t('Abgeben') : offer ? ' · '+t('Auftrag annehmen') : '') + useHint,
    style:done ? 'deliver turn-in' : offer ? 'patron chapter-job' : 'patron',
  }
}

export function questPins(s) {
  const p = s.me,
    points = []
  if (s.guided || p.room || s.duel) return points
  function add(point, key, title) {
    if (!point || depthAt(point) !== depthAt(p)) return
    if (!points.some((o) => o.key === key && o.x === point.x && o.z === point.z))
      points.push({ x: point.x, z: point.z, key, title, r: key === 'hunt' ? point.r : 0 })
  }
  if (s.trail && !s.trail.prints) add(s.trail, 'trail', s.trail.name)
  for (const point of waypoints(p,false)) add(point, 'series', point.title || point.name || 'Nebenreihe')
  const floor = depthAt(p)
  if (floor) {
    if (p.rescues?.[floor.x] === 'active') add(floor.rescue, 'order', floor.rescue.person)
    return points
  }
  function goods(item, key) {
    const target = goodsTarget(item, s)
    if (target) add(target.point, key, target.title)
  }
  const handIn = turnInCheck(s), required = requiredJobs(p)
  for (const n of patrons) {
    const ready = handIn(n)
    if (!ready && !s.adventures && !required.has(n.id)) continue
    const q = jobFor(p,n.id)
    const offer = !s.adventures || hasOffer(p,n,s.now)
    if (ready || q || offer)
      add(s.entities?.find(o=>o.id===n.id)||n,ready?'return':q?'active':required.has(n.id)?'series':'available',n.name)
  }
  for (const point of s.sharedEncounters || []) add(point,'order',point.name+' · '+wordsFor(point.kind))
  for (const q of p.quests || []) {
    if (readyForReward(q, p.bag)) continue
    const n = getNpc(ownerOf(q))
    if (q.scene) {
      add(objectivePoint(q.scene,p),'order',wordsFor(q.scene.kind))
      continue
    }
    if (q.hunt && q.hunt.kills < q.hunt.count) add(q.hunt, 'hunt', q.hunt.name)
    if (q.visit && !q.visited) add(q.site || n.site, 'order', (q.site || n.site).title)
    if (q.count && (q.done < q.count || !(p.bag[q.item] >= q.count))) goods(q.item, 'order')
  }
  for (const {point, ready, task, stop} of localOrders(p)) {
    add(point, ready ? 'return' : 'order', point.title + ' · ' + task.title)
    if (!stop && !ready) goods(task.item, 'order')
  }
  for (const series of journeys) {
    const j = p.journeys?.[series.id]
    if (!j) continue
    chapter(series, j)?.goals.forEach((v, i) => {
      if (j.counts[i] >= v.count && (v.type !== 'goods' || p.bag[v.item] >= v.count)) return
      if (v.type === 'goods' || v.type === 'swim') goods(v.item || 'swim', 'series')
    })
  }
  return points
}
export function legend(s) {
  if (s.guided) return '<p class="map-key"><b style="color:#96fffc">◆ Startpfad</b></p>'
  return (
    '<p class="map-key"><b style="color:#96fffc">◉ Du</b> · <b style="color:#ffcf54">◆ Hauptgeschichte</b><br>' +
    Object.keys(colors)
      .map(
        (k) =>
          '<b style="color:' +
          colors[k] +
          '">' +
          mark[k] +
          ' ' +
          t({available:'Angebot',active:'Aktiv',order:'Auftrag',series:'Nebenreihe',hunt:'Jagd',return:'Abgabe',trail:'Spur'}[k]) +
          '</b>',
      )
      .join(' · ') +
    '</p><small>' +
    questPins(s)
      .map((o) => mark[o.key] + ' ' + o.title + ' (' + Math.round(o.x) + ' / ' + Math.round(o.z) + ')')
      .join(' · ') +
    '</small>'
  )
}
export function markOrders(g, s, X, Z, k, full, points, record) {
  const h = g.canvas.width / 2
  g.save()
  const size = full ? 17 : 11
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = 'bold ' + Math.round(1.52 * size) + 'px sans-serif'
  for (const o of points) {
    const x = X(o.x, o.z),
      y = Z(o.z, o.x)
    if (o.r) {
      g.beginPath()
      g.arc(x, y, o.r * k, 0, Math.PI * 2)
      g.strokeStyle = colors.hunt
      g.lineWidth = 3
      g.setLineDash([9, 7])
      g.stroke()
      g.setLineDash([])
    }
    if (o.key === 'trail') {
      g.beginPath()
      g.moveTo(X(s.me.x, s.me.z), Z(s.me.z, s.me.x))
      g.lineTo(x, y)
      g.strokeStyle = s.trail.cache ? '#ffce68' : colors.trail
      g.lineWidth = 4
      g.setLineDash([3, 8])
      g.stroke()
      g.setLineDash([])
    }
    if (!full && Math.hypot(x - h, y - h) > 0.9 * h && o.key !== 'trail') continue
    const ratio = full ? 1 : Math.min(1, (h * 0.8) / Math.max(1, Math.hypot(x - h, y - h)))
    let u = h + (x - h) * ratio,
      v = h + (y - h) * ratio
    const dx = u - X(s.me.x, s.me.z),
      dy = v - Z(s.me.z, s.me.x),
      range = Math.hypot(dx, dy)
    if (full && range < 52) {
      const theta = range ? Math.atan2(dy, dx) : -Math.PI / 2
      u = X(s.me.x, s.me.z) + 53 * Math.cos(theta)
      v = Z(s.me.z, s.me.x) + 53 * Math.sin(theta)
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(u, v)
      g.strokeStyle = colors[o.key]
      g.lineWidth = 3
      g.stroke()
    }
    g.beginPath()
    record?.(o,o.key,o.title,size,u,v)
    g.arc(u, v, size, 0, Math.PI * 2)
    g.fillStyle = colors[o.key]
    g.strokeStyle = '#120d20'
    g.lineWidth = 4
    g.fill()
    g.stroke()
    g.fillStyle = '#171526'
    g.fillText(mark[o.key], u, v + 1)
  }
  g.restore()
}
