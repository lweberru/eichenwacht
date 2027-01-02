import {
  paths,
  pathsBySkill,
  rankPoints,
  nextUnlock,
  steps,
  bonuses,
  budget,
  limits,
  points,
  validPlan,
  needsReset,
  resetCost,
  mastery,
  trainedArt,
} from './masteries.js'
import { scalingText, builds, buildName, schoolOfBuild, template, rankedPaths, applies, pathForAction, themes } from './specializations.js'
import { catalog } from './skillCatalog.js'
import { arts } from './martial.js'
import { spells, dist, safe } from './world.js'
import { art } from './itemArt.js'
import { tuned } from './spellBalance.js'
import { t, language } from './i18n.js'

const mentors = { alrik: 'Alrik', garrik: 'Garrik', elara: 'Elara' }
const groups = { magic: 'Magier', melee: 'Krieger', ranged: 'Jäger' }
const button = (action, label, off = false, cls = '') =>
  '<button class="' +
  cls +
  '" data-mastery="' +
  action +
  '"' +
  (off ? ' disabled' : '') +
  '>' +
  label +
  '</button>'
const summary = (plan) =>
  rankedPaths(plan)
    .map((id) => t(paths[id][0]) + ' ' + plan[id])
    .join(' · ') || '–'
const near = (state) =>
  !state.me.room &&
  !state.me.instance &&
  state.entities?.find((o) => Object.hasOwn(mentors, o.id) && dist(o, state.me) <= 2.6)?.id
function progress(p, available) {
  const ranks = (key) => p.skills?.[key] || 0
  const best = Object.values(pathsBySkill).flat().reduce((a, b) => ranks(a) >= ranks(b) ? a : b)
  const source = rankPoints(ranks(best)) < available
    ? t('Bisher freigeschaltet')
    : t(catalog[best][0]) + ' ' + ranks(best)
  const next = nextUnlock(available)
  const milestone = next ? '+' + next.gain + ' ' + t('ab Rang') + ' ' + next.rank : t('Maximum erreicht')
  return (
    '<div class="path-progress"><b>' + source + ' → ' + available + ' ' + t('Punkte') +
    '</b> · <strong>' + milestone + '</strong><small>' +
    t('Ab Rang 10 zählt dein höchster Kampfrang, aufgerundet auf ein Vielfaches von fünf. Jede Gruppe hat ein eigenes Limit.') +
    '</small></div>'
  )
}
export function teacherLinks(id) {
  if (!Object.hasOwn(mentors, id)) return ''
  return (
    '<div class="teacher-links">' +
    ['Spezialisierung', 'Ausprobieren', 'KI-Beratung']
      .map(
        (l, i) =>
          '<button data-mentor="' +
          id +
          '" data-start="' +
          ['edit', 'test', 'ask'][i] +
          '">' +
          t(l) +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}
export function masteryPanel() {
  let draft, key, selected, confirming, skill, advice, section, warning
  function sync(p) {
    const token = p.id + '-' + (p.mastery?.revision || 0)
    if (token === key) return
    key = token
    draft = { ...(p.mastery?.order?.plan || p.mastery?.plan) }
    selected = rankedPaths(draft)[0] || Object.keys(paths).find((id) => limits(p)[paths[id][1]] === budget(p))
    skill = advice = confirming = warning = null
    section = 'edit'
  }
  function change(p, id, n) {
    const copy = { ...draft, [id]: n }
    if (!n) delete copy[id]
    return !points(copy) || validPlan(p, copy) ? copy : null
  }
  function receive(state, result) {
    sync(state.me)
    if (advice?.pending !== result.teacher || result.revision !== state.me.mastery?.revision) return false
    advice = result
    return true
  }
  function click(state, action, send, close) {
    const p = state.me
    sync(p)
    const verify = confirming === action
    confirming = warning = null
    const [op, id, num] = action.split('.')
    if (op === 'ask') {
      if (advice?.pending && advice.until > state.now) {
        section = 'ask'
        return
      }
      advice = null
      section = 'ask'
      const teacher = near(state)
      if (id && id !== teacher) return
      if (!teacher || !budget(p) || state.testing || state.duel) return
      advice = { pending: teacher, until: state.now + 11000 }
      send({ op: 'mastery', action: 'advice', teacher })
      return
    }
    if (['templates', 'edit', 'test'].includes(action)) {
      section = action
      return
    }
    if (op === 'inspect' && pathForAction(id)) {
      section = 'edit'
      selected = pathForAction(id)
      skill = id
      return
    }
    if (op === 'skill') {
      skill = id
      return
    }
    if (op === 'select' || op === 'set') {
      selected = id
      skill = null
      if (op === 'set') draft = change(p, id, +num) || draft
      return
    }
    if (op === 'build') {
      const next = template(p, id)
      if (next) {
        draft = next
        selected = rankedPaths(next)[0]
        skill = null
        section = 'edit'
      }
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
    if (action === 'save' || action === 'load') {
      try {
        const name = 'ew.plan.' + p.id
        if (action === 'save') {
          localStorage.setItem(name, JSON.stringify(draft))
          warning = 'Entwurf gespeichert.'
          return
        }
        const v = JSON.parse(localStorage.getItem(name))
        if (validPlan(p, v)) {
          draft = v
          selected = rankedPaths(v)[0]
          skill = null
          section = 'edit'
          return
        }
      } catch {}
      warning = 'Kein gültiger Entwurf verfügbar.'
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
  function card(p, id, locked) {
    const [color, hint, icon] = themes[id],
      n = draft[id] || 0,
      prev = p.mastery?.plan?.[id] || 0
    const set = (v, label, cls = '') => button('set.' + id + '.' + v, label, locked || !change(p, id, v), cls)
    return (
      '<article style="--path:' +
      color +
      '" class="path-card ' +
      (id === selected ? 'picked' : '') +
      '">' +
      button(
        'select.' + id,
        art(icon) + '<span><b>' + t(paths[id][0]) + '</b><small>' + t(hint) + '</small></span>',
        false,
        'path-name',
      ) +
      set(n <= 10 ? 0 : n - 5, '−') +
      '<strong>' +
      (prev !== n ? '<small>' + prev + ' → </small>' : '') +
      n +
      '</strong>' +
      set(n ? n + 5 : 10, '+') +
      '<div class="path-steps" style="--progress:' +
      n +
      '%">' +
      steps.map((v) => set(v, v, v <= n ? 'lit' : '')).join('') +
      '</div></article>'
    )
  }
  function detail(p) {
    const [name, group, list] = paths[selected],
      keys = list.split(' ')
    const n = draft[selected] || 0,
      active = mastery(p, selected)
    const action = skill && keys.includes(skill) ? skill : keys[0]
    const data = spells[action] || arts[action]
    const preview = {
      ...p,
      weapon: group === 'magic' ? 'magic' : group === 'melee' ? 'blade' : 'archery',
      mastery: { plan: draft },
      skills: { magic: n, blade: n, archery: n },
    }
    const cost = (q) =>
      spells[action] ? tuned(q, action).mana + ' MP' : trainedArt(q, action, data).sp + ' ' + t('AU')
    const impact = (value) =>
      [scalingText(selected, value, language(), action), ...bonuses[selected]
        .filter((_, i) => steps[i] <= value && applies(selected, i, action))
        .map((v) => t(v))].filter(Boolean).join(' · ') || '–'
    return (
      '<aside style="--path:' +
      themes[selected][0] +
      '"><h3>' +
      t(name) +
      ' · ' +
      n +
      '</h3>' +
      '<p>' + t('Aktiv') + ' · ' + (scalingText(selected, active, language()) || '–') +
      '<br>' + t('Entwurf') + ' · ' + (scalingText(selected, n, language()) || '–') + '</p>' +
      '<small>' +
      t('Für Boni zählt der aufgerundete Rang der ausgerüsteten Waffe. Die letzte Stufe wirkt ab Rang 96.') +
      '</small>' +
      steps
        .map(
          (v, i) =>
            '<div class="path-perk ' +
            (active >= v ? 'earned' : n >= v ? 'planned' : '') +
            '"><b>' +
            v +
            '</b><span>' +
            t(bonuses[selected][i]) +
            '</span><small>' +
            (n < v ? '+' + (v - n) : active >= v ? '✓' : t('Plan')) +
            '</small></div>',
        )
        .join('') +
      '<div class="path-icons">' +
      keys
        .map((k) =>
          button('skill.' + k, art(k) || t((spells[k] || arts[k]).name), false, k === action ? 'chosen' : ''),
        )
        .join('') +
      '</div>' +
      '<b>' +
      t(data.name) +
      ' · ' +
      t('Rang') +
      ' ' +
      (data.level ?? data.rank) +
      ' · ' +
      { magic: 'Alrik', melee: 'Garrik', ranged: 'Elara' }[group] +
      '</b> · ' +
      t(p.book?.includes(action) || p.arts?.includes(action) ? 'Gelernt' : 'Noch nicht gelernt') +
      '<p>' +
      t('Aktiv') +
      ' · ' +
      cost(p) +
      ' · ' +
      impact(active) +
      '</p><p>' +
      t('Entwurf') +
      ' · ' +
      cost(preview) +
      ' · ' +
      impact(n) +
      '</p></aside>'
    )
  }
  function view(state) {
    const p = state.me
    sync(p)
    const { plan = {}, order } = p.mastery || {},
      cap = limits(p),
      available = budget(p),
      used = points(draft),
      price = resetCost(p, state.now),
      reset = needsReset(plan, draft)
    const mentor = near(state)
    const locked = state.testing
      ? 'Im Testprofil nicht verfügbar.'
      : state.masteryLocked ||
        (state.duel || state.lobby
          ? 'Verlasse zuerst Arena, Duell oder Warteschlange.'
          : state.combat
            ? 'Warte bis zum Kampfende.'
            : '')
    const invalid = !validPlan(p, draft)
    let html =
      '<div class="path-desk"><div class="path-points"><strong>' +
      t('Frei') +
      ' ' +
      (available - used) +
      ' / ' +
      available +
      '</strong><span>' +
      t('Aktiv') +
      ' · ' +
      summary(plan) +
      '</span><span>' +
      t('Entwurf') +
      ' · ' +
      summary(draft) +
      '</span></div>'
    html += progress(p, available)
    if (!order)
      html +=
        '<div class="path-tools">' +
        Object.entries({ edit: 'Wege', templates: 'Vorlagen', ask: 'KI-Beratung', test: 'Ausprobieren' })
          .map(([k, l]) => button(k, t(l), false, k === section ? 'chosen' : ''))
          .join('') +
        '</div>'
    if (section === 'templates' && !order) {
      html +=
        '<p>' +
        t('Vorlagen ersetzen nur den Entwurf. Die Punkte passen sich deinem Rang an.') +
        '</p><div class="path-templates">' +
        Object.keys(groups)
          .map(
            (g) =>
              '<div><h3>' +
              t(groups[g]) +
              '</h3>' +
              Object.keys(builds)
                .filter((id) => schoolOfBuild(id) === g)
                .map((id) => {
                  const sample = template(p, id)
                  return button(
                    'build.' + id,
                    t(buildName(p, id)) + '<small>' + summary(sample || builds[id][2]) + '</small>',
                    !sample,
                  )
                })
                .join('') +
              '</div>',
          )
          .join('') +
        '</div>'
    } else if (section === 'ask' && !order) {
      if (advice?.pending && advice.until <= state.now) advice = { error: 'Bitte erneut versuchen.' }
      const suggestion = advice?.id && template(p, advice.id)
      if (suggestion) {
        const main = rankedPaths(suggestion)[0],
          keys = paths[main][2].split(' ').filter((k) => p.book?.includes(k) || p.arts?.includes(k))
        html +=
          '<h3>' +
          mentors[advice.teacher] +
          ' · ' +
          t(buildName(p, advice.id)) +
          '</h3><p translate="no">' +
          (advice.reason
            ? advice.reason.replace(/[<>&]/g, (c) => '&#' + c.charCodeAt(0) + ';')
            : t('Automatische Empfehlung nach Waffe, Fähigkeiten und Team.') +
              ' ' +
              keys.map((k) => t((spells[k] || arts[k]).name)).join(' · ')) +
          '</p><p>' +
          summary(suggestion) +
          '</p>' +
          button('build.' + advice.id, t('Vorschlag übernehmen'), false, 'chosen') +
          ' <small>' +
          t('Nur als Entwurf') +
          '</small>'
      } else
        html +=
          '<p>' +
          t(
            advice?.error ||
              (advice?.pending
                ? 'Dein Lehrer überlegt …'
                : !mentor
                  ? 'Besuche Alrik, Garrik oder Elara in Lichtfurt.'
                  : locked || 'Erreiche zuerst Rang 10.'),
          ) +
          '</p>'
    } else if (section === 'test' && !order) {
      const reason =
        locked ||
        (!mentor
          ? 'Besuche Alrik, Garrik oder Elara in Lichtfurt.'
          : p.mount
            ? 'Steige zum Üben ab.'
            : invalid
              ? 'Wähle zuerst einen Weg.'
              : '')
      html +=
        '<p>' +
        t('Freies Üben · keine Kosten, keine Wertung') +
        '</p><p>' +
        t(reason) +
        '</p>' +
        ['dummy', 'moving', 'loan']
          .map((k, i) =>
            button(
              k,
              t(['Übungspuppe', 'Übungsduell', 'Leihfigur'][i]) + (i === 2 ? ' · 100' : ''),
              !!reason,
            ),
          )
          .join('')
    } else {
      html +=
        '<div class="path-layout"><div><small>' +
        t('Bis zu drei Wege. Tippe auf eine Stufe oder nutze + und −.') +
        '</small>'
      for (const [g, label] of Object.entries(groups)) {
        const ids = Object.keys(paths).filter((k) => paths[k][1] === g)
        const next = nextUnlock(cap[g])
        html +=
          '<h3>' +
          t(label) +
          ' · ' +
          ids.reduce((sum, k) => sum + (draft[k] || 0), 0) +
          ' / ' +
          cap[g] +
          '</h3>' +
          (next ? '<small>' + t('Nächstes Gruppenlimit') + ' · ' + (cap[g] + next.gain) + ' ' +
            t('ab Rang') + ' ' + next.rank + '</small>' : '') +
          ids
            .map(
              (id) =>
                card(p, id, !!order) +
                (selected === id ? '<div class="path-inline">' + detail(p) + '</div>' : ''),
            )
            .join('')
      }
      html += '</div><div class="path-side">' + detail(p) + '</div></div>'
      if (!order)
        html +=
          button('save', t('Entwurf speichern'), invalid) +
          button('load', t('Entwurf laden')) +
          button('clear', t('Leeren'))
    }
    html += '<footer aria-live="polite">'
    if (warning) html += '<small>' + t(warning) + '</small>'
    if (order) {
      const min = Math.max(0, Math.ceil((order.ready - state.now) / 60000)),
        trial = order.stage < 3
      const reason =
        locked ||
        (!safe(p)
          ? 'Zum Umverteilen eine Schutzzone aufsuchen.'
          : trial && p.mount
            ? 'Steige zum Üben ab.'
            : !trial && !(p.bag.gold >= price)
              ? 'Nicht genug Gold.'
              : '')
      html +=
        '<strong>' +
        t('Meisterprüfung') +
        ' · ' +
        t(paths[order.path][0]) +
        ' · ' +
        order.stage +
        '/3 · ' +
        min +
        ' min · ' +
        price +
        ' ' +
        t('Gold') +
        '</strong>'
      if (trial)
        html +=
          '<small>' +
          t(['Übungspuppe', 'Bewegliches Ziel', 'Übungsduell'][order.stage]) +
          ' · ' +
          t('Besiege das Ziel mit verschiedenen Kernaktionen.') +
          ' × ' +
          (order.stage + 1) +
          '</small>'
      html +=
        '<small>' +
        t(reason) +
        '</small>' +
        button('cancel', t(confirming === 'cancel' ? 'Abbruch bestätigen' : 'Abbrechen'), !!locked) +
        (trial
          ? button('exam', t('Prüfung starten'), !!reason, 'chosen')
          : button(
              'apply',
              t(confirming === 'apply' ? 'Bestätigen' : 'Übernehmen') + ' · −' + price,
              !!reason || min > 0,
              'chosen',
            ))
    } else {
      const missing = used < points(plan),
        same = !reset && used === points(plan)
      const reason =
        locked ||
        (missing
          ? 'Verteile alle bisher eingesetzten Punkte.'
          : reset && !safe(p)
            ? 'Zum Umverteilen eine Schutzzone aufsuchen.'
            : !used
              ? 'Wähle zuerst einen Weg.'
              : '')
      if (reset && !missing) {
        const exam = rankedPaths(draft)
          .sort((a, b) => Number(b === selected) - Number(a === selected))
          .sort((a, b) => draft[b] - (plan[b] || 0) - draft[a] + (plan[a] || 0))[0]
        html +=
          '<small>' +
          t('Meisterprüfung') +
          ' · ' +
          t(paths[exam][0]) +
          ' · ' +
          price +
          ' ' +
          t('Gold') +
          ' · ' +
          t('6 h und drei Prüfungen. Binnen 72 h doppelter Preis. Die bisherige Wahl bleibt aktiv.') +
          '</small>'
      }
      html +=
        '<small>' +
        t(reason) +
        '</small>' +
        button('undo', t('Verwerfen'), same) +
        button(
          'choose',
          confirming === 'choose'
            ? t('Bestätigen') + ' · ' + summary(draft)
            : t(reset ? 'Reset vorbereiten' : 'Kostenlos zuweisen'),
          !!reason || invalid || same,
          'chosen',
        )
    }
    return html + '</footer></div>'
  }
  return { view, click, near, receive, wait: (state) => !!advice?.pending && advice.until > state.now }
}
