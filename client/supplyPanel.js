import { art } from './itemArt.js'
import { catalog } from './martialEconomy.js'
import { availableSupply } from './martial.js'
import { skillValue, rank, exercises, weapons } from './progression.js'
import { skills, objects, dist } from './world.js'
import { fishing } from './land.js'
import { language, t } from './i18n.js'
import { stockItems, batchMs, supplyLimits, supplyTargets, supplyPlan } from './provisions.js'

const l = (de, en) => language() === 'en' ? en : t(de)
const item = id => t(catalog(true).names[id])
const button = (action, text, disabled = false, active = false) =>
  '<button data-stock="' + action + '"' + (disabled ? ' disabled' : '') +
  (active ? ' aria-pressed="true"' : '') + '>' + text + '</button>'
const bar = (n, goal) => '<progress max="' + Math.max(goal, 1) + '" value="' + n + '"></progress>'
const count = (n, max) => '<b>' + n + ' / ' + max + '</b>'

// Only run a map search on explicit request. Availability outside sight can change.
function closest(state, key) {
  const p = state.me
  let best, distance = Infinity
  function visit(o) {
    const d = dist(p, o)
    if (d < distance) { distance = d; best = o }
  }
  if (key === 'dew') {
    for (let r = 0; r <= 1400 && r < distance; r += 2) {
      for (let i = -r; i <= r; i += 2)
        for (const [x,z] of [[i,r],[i,-r],[r,i],[-r,i]]) {
          const o = { x: p.x + x, z: p.z + z }
          if (Math.abs(o.x) <= 676 && Math.abs(o.z) <= 676 && fishing(o)) visit(o)
        }
    }
  } else {
    const spent = new Set(state.spent)
    const kind = { wood: 'tree', resin: 'tree', ore: 'rock', shard: 'rock' }[key]
    for (const o of objects)
      if ((kind ? o.type === kind : o.type === 'herb' && o.plant === key) &&
          !spent.has(o.id)) visit(o)
  }
  if (best) return { x: best.x, z: best.z, name: item(key) }
}

export function supplyPanel(send, navigate) {
  let group, owner, minutes = 10, targets, alternative = 'nettle', focus, lastJob
  function reset(state, key) {
    const p = state.me
    group = Object.keys(stockItems).find(g => stockItems[g].includes(key)) ||
      (state.artActions && weapons[p.weapon]?.group) || 'magic'
    owner = p.id
    focus = key
    minutes = 10
    targets = null
    lastJob = null
    alternative = 'nettle'
  }
  function plan(state) {
    const history = state.supplyHistory?.[group]
    const goals = targets || supplyTargets(group, minutes, history)
    return { ...supplyPlan(state.me, group, goals, alternative), goals, history }
  }
  function click(state, value) {
    const [action, key] = value.split('.')
    if (action === 'stop') { lastJob = null; send({ op: 'supplies', stop: true }); return }
    if (action === 'route') return navigate(closest(state, key))
    if (state.supplyJob) return
    lastJob = null
    if (action === 'group') { group = key; focus = null; targets = null }
    if (action === 'minutes') { minutes = +key; targets = null }
    if (action === 'custom') targets = plan(state).goals
    if (action === 'herb') alternative = key
    if (action === 'start') {
      send({ op: 'supplies', group, alternative, targets: plan(state).goals })
    }
    if (action === 'more' || action === 'less' || action === 'skip') {
      const current = plan(state), row = current.rows.find(r => r.id === key)
      targets = current.goals
      targets[key] = action === 'skip' ? 0 : action === 'more'
        ? Math.min(supplyLimits.target, Math.max(row.have, row.goal) + row.qty)
        : Math.max(0, row.goal - row.qty)
    }
  }
  function view(state) {
    const p = state.me
    if (owner !== p.id) reset(state)
    const job = state.supplyJob
    let html = '<section class="provisions"><h3>' + l('Kampfvorrat auffüllen','Restock combat supplies') + '</h3>'
    if (job || lastJob) {
      if (job) lastJob = job
      const { total, done, rows, skills: start } = lastJob
      const completed = !job && rows.every(r => availableSupply(p,r.id) >= r.goal)
      html += '<div class="stock-live"><div>' + (job ? l('Ansätze', 'Batches') + ' ' + count(done,total) +
        ' · ~' + Math.ceil((total - done) * batchMs / 1000) + ' s ' + button('stop',l('Abbrechen','Cancel')) :
        (completed ? l('Vorrat aufgefüllt','Restocked') : l('Aktueller Vorrat','Current stock')) +
          button('back',l('Neu planen','Plan again'))) + '</div>' +
        (job ? bar(done, total) : '') +
        Object.keys(start).map(k => '<div><strong>' + t(skills[k]) + '</strong> ' + start[k].toFixed(1) +
          ' → ' + skillValue(p,k).toFixed(1) + (rank(p,k) < 100 ?
            ' · ' + (p.practice?.[k] || 0) + '/' + exercises(rank(p,k)) + ' ' + l('Punkte','points') : '') + '</div>').join('') + '</div>'
      for (const row of rows) {
        const have = availableSupply(p, row.id)
        html += '<div class="stock-line">' + art(row.id) + '<div>' + item(row.id) + ' · ' +
          count(have, row.goal) + bar(have, row.goal) + '</div></div>'
      }
      return html + '</section>'
    }
    const { goals, history, rows, missing, total } = plan(state)
    const partial = rows.some(r => r.required > r.batches)
    html += '<div class="stock-controls">' + (state.artActions ?
      ['melee','ranged','magic'].map((g,i) => button('group.' + g, [l('Krieger','Warrior'),l('Jäger','Hunter'),l('Magier','Mage')][i],false,g===group)).join('') : '') +
      '</div><strong>' + l('Für wie viel Kampfzeit soll der Vorrat reichen?', 'How long should your supplies last in combat?') +
      '</strong><div class="stock-controls stock-time">' +
      [10,20,30].map(m => button('minutes.'+m, m + ' min',false,!targets && m===minutes)).join('') +
      button('custom', l('Eigene Mengen','Custom amounts'), false, !!targets) +
      '</div><small>' + (targets ? l('Mit − und + anpassen. Eine Zeitwahl berechnet alle Mengen neu.', 'Adjust with − and +. Choosing a time recalculates all amounts.') :
        l('Die Mengen gelten für etwa', 'Estimated supplies for') + ' ' + minutes + ' ' + l('Minuten Kampf','minutes of combat') +
        ' · ' + (history ? l('Nach deinem letzten Verbrauch geschätzt','Estimated from recent use') : l('Startvorschlag','Starter estimate'))) + '</small>'
    const affected = rows.filter(r => catalog(true).recipes[r.id].cost.nettle).map(r => item(r.id))
    html += '<strong>' + l('Kraut für', 'Herb for') + ' ' + affected.join(' · ') + '</strong>' +
      '<div class="stock-controls">' + ['nettle','sunleaf','lily'].map(k => button('herb.'+k,item(k),false,k===alternative)).join('') +
      '</div><small>' + l('Pro Ansatz', 'Per batch') + ' 1 × ' + item(alternative) + ' · ' + l('gleicher Ertrag', 'same yield') + '</small>'
    const oversized = total > supplyLimits.batches
    html += '<div class="stock-live">' + button('start', (partial ? l('Teilmenge starten','Make available') :
      l('Herstellen','Craft')) + ' · ' + l('Ansätze','Batches') + ' ' + total + ' · ~' + Math.ceil(total * batchMs / 1000) + ' s',
      !total || oversized || !!state.combat || !!p.mount) +
      '<small>' + (oversized ? l('Höchstens 1.200 Ansätze','Up to 1,200 batches') :
        l('Zu Fuß stehen bleiben. Bewegung und Kampf stoppen die Serie.','Stand still on foot. Movement and combat stop the queue.')) + '</small></div>'
    if (Object.keys(missing).length) {
      html += '<small>' + l('Fehlt insgesamt · Fundort antippen','Shortfall · tap to locate') + '</small><div class="stock-controls">'
      for (const [k,n] of Object.entries(missing)) html += button('route.'+k, n + ' × ' + item(k) + (k === 'leather' ? l(' · Wildtiere',' · Wildlife') : ' ↗'), k === 'leather')
      html += '</div>'
    }
    html += '<small>' + l('Vorrat / Ziel · ± ein Ansatz','Stock / goal · ± one batch') + '</small>'
    for (const r of rows.sort((a,b) => Number(b.id===focus)-Number(a.id===focus))) {
      const label = r.locked ? t(skills[r.skill]) + ' ' + r.level : r.batches + ' × ' + r.qty
      html += '<div class="stock-line">' + art(r.id) + '<div><strong>' + item(r.id) + '</strong> ' + count(r.have,goals[r.id]) +
        '<small>' + Object.entries(r.cost).map(([k,n]) => n+' '+item(k)).join(' + ') +
        ' → ' + r.qty + '</small><small>' + label + '</small></div><div class="stock-controls">' +
        button('less.'+r.id,'−',!r.goal) + button('more.'+r.id,'+',r.locked) +
        button('skip.'+r.id,'×',!r.goal) + '</div></div>'
    }
    return html + '</section>'
  }
  return { view, click, reset }
}
