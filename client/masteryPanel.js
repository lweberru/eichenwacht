import {
  paths,
  steps,
  bonuses,
  budget,
  limits,
  points,
  validPlan,
  needsReset,
  resetCost,
} from './masteries.js'
import { arts } from './martial.js'
import { spells, dist } from './world.js'
import { t } from './i18n.js'

const button = (action, label, off = false) =>
  '<button data-mastery="' + action + '"' + (off ? ' disabled' : '') + '>' + t(label) + '</button>'
const summary = (plan) =>
  Object.entries(plan)
    .filter(([id]) => Object.hasOwn(paths, id))
    .map(([id, n]) => t(paths[id][0]) + ' ' + n)
    .join(' · ') || '–'
const near = (state) =>
  state.entities.some((o) => ['alrik', 'garrik', 'elara'].includes(o.id) && dist(o, state.me) <= 2.6)
export function masteryPanel() {
  let selected = 'flame',
    draft = {},
    key,
    confirming
  function sync(p) {
    const token = p.id + '-' + (p.mastery?.revision || 0)
    if (token === key) return
    key = token
    draft = { ...(p.mastery?.order?.plan || p.mastery?.plan) }
    selected = Object.keys(draft)[0] || 'flame'
    confirming = null
  }
  function change(p, step) {
    const copy = { ...draft }
    const value = (copy[selected] || 0) + step
    if (value > 0) copy[selected] = value
    else delete copy[selected]
    return !points(copy) || validPlan(p, copy) ? copy : null
  }
  function click(state, action, send, close) {
    const p = state.me
    sync(p)
    const verify = confirming === action
    confirming = null
    if (Object.hasOwn(paths, action)) {
      selected = action
      return
    }
    if (action === 'undo') {
      key = null
      sync(p)
      return
    }
    if (action === 'clear') {
      draft = {}
      return
    }
    if (action === 'more' || action === 'less') {
      draft =
        change(
          p,
          action === 'more' ? (draft[selected] ? 5 : 10) : -((draft[selected] || 0) <= 10 ? 10 : 5),
        ) || draft
      return
    }
    if (action === 'save') {
      try {
        localStorage.setItem('ew.plan.' + p.id, JSON.stringify(draft))
      } catch {}
      return
    }
    if (action === 'load') {
      try {
        const v = JSON.parse(localStorage.getItem('ew.plan.' + p.id))
        if (validPlan(p, v)) draft = v
      } catch {}
      return
    }
    if (!verify && ['apply', 'choose', 'cancel'].includes(action)) {
      confirming = action
      return
    }
    const practice = ['dummy', 'moving', 'loan'].includes(action)
    send({
      op: 'mastery',
      action: practice ? 'practice' : action,
      mode: practice ? action : undefined,
      plan: draft,
      path: selected,
      revision: p.mastery?.revision || 0,
      price: resetCost(p, state.now),
    })
    if (practice || action === 'exam') close()
  }
  function view(state) {
    const p = state.me
    sync(p)
    const { plan = {}, order } = p.mastery || {}
    const price = resetCost(p, state.now),
      available = budget(p),
      left = available - points(draft)
    const [name, group, keys] = paths[selected]
    const can = near(state) && !state.combat && !state.duel && !p.mount
    const reset = needsReset(plan, draft)
    const active = draft[selected] || 0
    const missing = Math.max(0, points(plan) - points(draft))
    const blocked = !can || !validPlan(p, draft)
    let html =
      '<button data-go="armory">‹ Charakter</button><h3>' +
      t('Meisterschaft') +
      ' · ' +
      points(draft) +
      ' / ' +
      available +
      '</h3>' +
      '<p>Aktiv · ' +
      summary(plan) +
      '</p><strong>Entwurf · ' +
      summary(draft) +
      '</strong><p>' +
      (available ? 'Frei · ' + left + ' · Max. 3' : 'Ab Rang 10') +
      '</p>'
    for (const [id, title] of [
      ['magic', 'Magier'],
      ['melee', 'Krieger'],
      ['ranged', 'Jäger'],
    ]) {
      html +=
        '<div class="row"><strong>' +
        title +
        ' · ' +
        limits(p)[id] +
        '</strong><div>' +
        Object.entries(paths)
          .filter(([, v]) => v[1] === id)
          .map(([k, v]) => button(k, (k === selected ? '◆ ' : '') + t(v[0]) + ' ' + (draft[k] || 0)))
          .join(' ') +
        '</div></div>'
    }
    html +=
      '<h3>' +
      t(name) +
      ' · ' +
      active +
      '</h3>' +
      keys
        .split(' ')
        .map((k) => {
          const a = arts[k] || spells[k]
          return (
            (p.book?.includes(k) || p.arts?.includes(k) ? '✓ ' : '') +
            t(a.name) +
            ' (' +
            (a.rank ?? a.level) +
            ')'
          )
        })
        .join(' · ') +
      '<p>' +
      steps.map((v, i) => (active >= v ? '✓ ' : '◇ ') + v + ' · ' + t(bonuses[selected][i])).join('<br>') +
      '</p>'
    if (!order)
      html +=
        button('less', active === 10 ? '−10' : '−5', !active) +
        button('more', active ? '+5' : '+10', !change(p, active ? 5 : 10)) +
        button('clear', 'Leeren') +
        button('undo', 'Zurück') +
        button('save', 'Entwurf speichern', !validPlan(p, draft)) +
        button('load', 'Entwurf laden')
    html +=
      '<p>Alrik · Garrik · Elara · Lichtfurt · ' + (can ? '✓' : 'Zu Fuß und kampffrei beim Lehrer') + '</p>'
    html +=
      button('dummy', 'Übungspuppe', blocked) +
      button('moving', 'Übungsduell', blocked) +
      button('loan', 'Leihfigur · 100', blocked)
    if (order) {
      const minutes = Math.max(0, Math.ceil((order.ready - state.now) / 60000))
      html +=
        '<h3>Meisterprüfung · ' +
        order.stage +
        '/3</h3><p>' +
        summary(order.plan) +
        ' · ' +
        minutes +
        ' min · ' +
        price +
        ' Gold</p>'
      if (order.stage < 3)
        html +=
          '<p>' +
          t(paths[order.path][0]) +
          ' · ' +
          ['Übungspuppe', 'Bewegliches Ziel', 'Übungsduell'][order.stage] +
          ' · Besiege das Ziel mit ' +
          (order.stage + 1) +
          ' verschiedenen Kernaktionen.</p>' +
          button('exam', 'Prüfung starten', !can)
      else
        html += button(
          'apply',
          confirming === 'apply' ? 'Bestätigen · −' + price + ' Gold' : 'Übernehmen',
          !can || minutes > 0 || !(p.bag.gold >= price),
        )
      html += button('cancel', confirming === 'cancel' ? 'Abbruch bestätigen' : 'Abbrechen', !can)
    } else {
      if (reset && !missing) {
        const delta = (id) => draft[id] - (plan[id] || 0)
        const best = Math.max(...Object.keys(draft).map(delta))
        const choices = Object.keys(draft).filter((id) => delta(id) === best)
        const exam = choices.includes(selected) ? selected : choices[0]
        html +=
          '<p>Meisterprüfung · ' +
          t(paths[exam][0]) +
          (choices.length > 1 ? ' · Bei Gleichstand oben den Prüfungsweg wählen.' : '') +
          '</p>'
      }
      if (missing) html += '<p>Mindestens ' + points(plan) + ' Punkte verteilen.</p>'
      html +=
        '<p>Reset · ' +
        price +
        ' Gold · 6 h · 3 Prüfungen. Binnen 72 h doppelter Preis. Bis zur Übernahme bleibt deine Wahl aktiv.</p>' +
        button(
          'choose',
          confirming === 'choose'
            ? 'Bestätigen · ' + summary(draft)
            : reset
              ? 'Reset vorbereiten'
              : 'Kostenlos zuweisen',
          blocked || missing || (!reset && points(draft) === points(plan)),
        )
    }
    return html
  }
  return { view, click, near }
}
