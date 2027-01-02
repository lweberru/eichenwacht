import { dist, localObjects, portals, safe, town, towns } from './world.js'
import { depthAt, species } from './depths.js'
import { fishing } from './land.js'
import { direction, patrons } from './quests.js'
import { venues } from './provinces.js'
import { binding } from './bindings.js'
import { atFire, restProblem } from './survival.js'
import { courses, deliveryTitle, scenes, keyHint } from './delivery.js'
import { onboardingView, ONBOARDING_STEPS, trailSteps } from './onboarding.js'

const origin = towns.find((t) => t.name === 'Lichtfurt')
const nearest = (p, list) => list.reduce((best, o) => (!best || dist(p, o) < dist(p, best) ? o : best), undefined)
const atStart = (kind) => venues.find((o) => o.kind === kind && o.station === 0)
const bank = { x: 11, z: -5 }
const nodes = { gather: 'herb', wood: 'tree', ore: 'rock', well: 'well' }
const names = { tree: 'Baum', rock: 'Erzader', herb: 'Kraut', well: 'Mondbrunnen' }
const symbols = {
  talk: 'chat',
  inn: 'home',
  post: 'home',
  gather: 'flower',
  wood: 'axe',
  ore: 'pick',
  well: 'water',
  dungeon: 'portal',
  fish: 'fish',
}
const recipes = { makeTorch: 'torch', makePick: 'lockpick' }
const fight = ['basic', 'special', 'combat']
const marker = (o, name, height = 2) => o && { id: o.id, x: o.x, z: o.z, name, height }

// Static landmarks are public. Use the same nearby, live entities as the player for moving targets.
export function lessonGuide(state, step) {
  const { me: p, entities, work, now } = state
  let { id, hint } = step
  if (p.room)
    return {
      id: 'exit',
      hint:
        p.room.kind === 'post'
          ? 'Im Fahrplan siehst du Abfahrt und Preis. Schließe ihn mit × und wähle „Ins Freie“.'
          : 'Sieh dich in Ruhe um. Schließe das Fenster mit × und wähle „Ins Freie“.',
    }
  if (p.trip || p.death || p.jail) return {}
  const floor = depthAt(p)
  if (floor)
    return {
      id: 'dungeon',
      hint: 'Geh durch das Tor am Eingang wieder an die Oberfläche.',
      point: marker(
        portals.find((o) => depthAt(o) === floor && o.z > 19),
        'Ausgang',
        3
      ),
    }
  if (Object.hasOwn(scenes, id)) {
    const key = id === 'cargo' && !p.onboarding?.key && !p.bag.lockpick ? 'wagon' : id
    const site = scenes[key]
    return { id: key, hint: id === 'cargo' && p.onboarding?.key ? keyHint : hint,
      point: marker({ ...site, id: 'delivery/' + key }, site.name, site.part === 'chest' ? 1.3 : 2.5) }
  }
  if (id === 'welcome') id = 'inn'
  if (id === 'light' && !p.bag.torch && !p.torchLeft) {
    id = 'makeTorch'
    hint = ONBOARDING_STEPS.find((s) => s.id === id).hint
  }
  if ((id === 'makeTorch' && (!p.bag.wood || !p.bag.resin)) || (id === 'camp' && !(p.bag.wood >= 2))) {
    hint = id === 'camp'
      ? 'Du brauchst 2 Holz für das Lagerfeuer. Fälle einen Baum mit mehreren Hieben.'
      : 'Dir fehlt Material. Fälle mit mehreren Hieben einen Baum für Holz und Glutharz.'
    id = 'wood'
  }
  if (id === 'makePick' && !p.bag.ore) {
    id = 'ore'
    hint = 'Dir fehlt Erz. Tippe am markierten Felsen mehrfach auf die Spitzhacke.'
  }
  if (p.mount && (nodes[id] || ['fish', 'camp'].includes(id))) return { id: 'dismount', hint: 'Steige zuerst ab.' }
  let point,
    progress = ''
  if (nodes[id]) {
    const type = nodes[id]
    const spent = new Set(state.spent)
    for (const id of state.protectedTrees || []) spent.add(id)
    const available = (q) => localObjects(q, 60).filter((o) => o.type === type && !spent.has(o.id) && !depthAt(o))
    const local = available(p)
    const target = local.find((o) => o.id === work?.id) || nearest(p, local) || nearest(origin, available(origin))
    point = marker(target, names[type], type === 'herb' ? 1 : 2.2)
    if (target && work?.id === target.id) progress = work.done + ' / ' + work.required
    if (!target) hint = 'Hier ist gerade nichts verfügbar. Versuche es später oder überspringe die Übung.'
  }
  if (id === 'talk')
    point = marker(entities.find((o) => o.id === 'mira') || patrons.find((o) => o.id === 'mira'), 'Mira', 3.3)
  if (id === 'inn' || id === 'post')
    point = marker(atStart(id), id === 'inn' ? 'Zum stillen Hirsch' : 'Poststation', 3.4)
  if (id === 'fish') {
    if (work?.kind === 'fish')
      hint = now >= work.biteAt ? 'Ein Biss! Jetzt einholen!' : 'Stillstehen und auf den Biss warten.'
    else if (!fishing(p) || dist(p, bank) > 1.5) point = marker(bank, 'Angelplatz', 1.25)
  }
  if (fight.includes(id)) {
    const foes = entities.filter(
      (o) =>
        o.hp > 0 &&
        species[o.type]?.dmg > 0 &&
        species[o.type].dmg <= 10 &&
        species[o.type].hp <= 65 &&
        !o.pet &&
        !o.elite &&
        !o.pacified &&
        !o.eventId &&
        !safe(o) &&
        !depthAt(o)
    )
    const foe = nearest(p, foes)
    if (foe) point = marker(foe, species[foe.type].name, 2.7)
    else if (state.wolfGround) {
      const area = state.wolfGround
      point = marker(area, 'Wolfsrevier')
      hint = 'Folge der Markierung zum Wolfsrevier. Ist es leer, warte auf einen neuen Gegner.'
    }
  }
  if (id === 'dungeon') point = marker(portals[0], 'Aschengruft', 3.4)
  if (id === 'camp' || id === 'sleep') {
    if (id === 'camp' && town(p))
      return {
        hint: 'Geh für ein Lagerfeuer aus dem Ort auf eine freie Fläche.',
        point: marker({ x: 0, z: 23 }, 'Lagerplatz'),
      }
    if (restProblem(p, now)) return { hint: restProblem(p, now) }
    if (id === 'sleep' && !town(p) && !atFire(p, now))
      return {
        hint: 'Kehre zum Rasten in den Ort oder zu deinem brennenden Feuer zurück.',
        point: p.fire?.until > now ? marker(p.fire, 'Lagerfeuer') : marker(origin, 'Lichtfurt'),
      }
  }
  return { id, hint, point, progress }
}

const find = (selector) => document.querySelector(selector)
function focusFor({ id, point }, page, p) {
  if (!id) return
  if (page) {
    if (page === 'craft' && recipes[id])
      return (
        find('#panel [data-craft-tab=tinker][aria-pressed=false]') ||
        find('#panel [data-op=craft][data-item=' + recipes[id] + ']') ||
        find('#panel [data-craft-filter=all]')
      )
    if (page === 'settings' && ['camp', 'sleep'].includes(id))
      return find('#panel [data-settings-tab=game][aria-pressed=false]') || find('#panel [data-op=' + id + ']')
    if (['venue', 'dialogue', 'craft'].includes(page)) return find('#close')
    return
  }
  if (id === 'exit') return find('#interior')
  if (id === 'dismount') return find('[data-op=ride]')
  if (id === 'sleep' || id === 'camp') return find('#menu [data-go=settings]')
  if (recipes[id]) return find('#menu [data-go=craft]')
  if (id === 'magic' && p.weapon === 'magic') {
    const heal = find('#spell-rack [data-rune=heal]')
    return (
      find('#rack-toggle[aria-expanded=false]') ||
      heal?.closest('.collapsed')?.querySelector('[data-rack-fold]') ||
      heal ||
      find('#menu [data-go=magic]')
    )
  }
  if (id === 'magic' || id === 'light') {
    for (let i = 1; i <= 8; i++)
      if (binding(p, i) === (id === 'magic' ? 'magic' : 'torch')) return find('#bar [data-act="' + i + '"]')
    return find('#menu [data-go=' + (id === 'magic' ? 'magic' : 'bag') + ']')
  }
  if (id === 'special') return find('#strikepad [data-op=strike][data-item="0"]')
  const primary = find('#strikepad [data-act]')
  if (Object.hasOwn(scenes, id)) return primary?.dataset.nearby === point?.id ? primary : undefined
  if (point?.id && ['talk', 'inn', 'post', 'dungeon'].includes(id) && primary?.dataset.nearby !== point.id) return
  if (primary && (symbols[id] ? primary.dataset.symbol === symbols[id] : fight.includes(id) && !primary.dataset.symbol))
    return primary
}

function lessonTitle(view) {
  const number = view.current ? view.steps.indexOf(view.current) + 1 : view.total
  return (view.delivery ? deliveryTitle : view.course ? courses[view.course][0] : 'Startpfad') + ' · ' + number + ' / ' + view.total
}

function lessonActions(view) {
  return (
    (view.current ? '<button data-guide="skip" data-lesson="' + view.current.id + '">Überspringen</button>' : '') +
    (view.unclaimed ? '<button data-guide="claim">Abholen · ' + view.unclaimed + '</button>' : '')
  )
}

export function startJournal(p, view) {
  const ob = p.onboarding
  const list = trailSteps(view ? ob : { delivery: ob?.delivery })
  const lines = list.map((s) => {
    const status = ob?.steps?.[s.id] ? '✓' : ob?.skipped?.[s.id] ? '↷' : s.id === view?.current?.id ? '◆' : '○'
    return '<li>' + status + ' ' + s.title + '<small>' + s.hint + '</small></li>'
  })
  const info = 'Einzelne Schritte kannst du ohne Belohnung überspringen und später nachholen.'
  const more = list.some(({ id, reward }) =>
    view ? ob?.skipped?.[id] : !ob?.steps?.[id] || (reward && !ob?.claimed?.[id])
  )
  const options = view?.current ? '' : Object.entries(courses).map(([id, [title, ...ids]]) => {
    const done = ids.filter(k => ob?.steps?.[k]).length
    const pending = ids.some(k => ob?.steps?.[k] && !ob.claimed?.[k] && ONBOARDING_STEPS.find(s => s.id === k)?.reward)
    if (done === ids.length && !pending) return ''
    return '<button data-guide="course" data-lesson="' + id + '">' + title + ' · ' + done + '/' + ids.length + (pending ? ' ★' : '') + '</button>'
  }).join('')
  const lessons = '<details class="ui-fold start-list"><summary>Freiwillige Übungen</summary><div class="start-actions">' +
    options + '</div>' +
    '<p>Finde im Bestiarium das Futter eines Pferdes. Suche es dann mit Fährtenlesen und nähere dich zu Fuß.</p>' +
    '<button data-go="guidebook">Bestiarium</button>' +
    '<p>Suche ein Team in der Nähe. Bitte um Aufnahme oder lade eine Figur aus der Region ein.</p>' +
    '<button data-go="team">Team</button>' +
    '<p>Besuche Sivra vor dem Nordtor und probiere Leihsteine an der magischen Übungspuppe.</p>' +
    '<button data-trail-smith="sivra">Sivra · Lichtfurt</button>' +
    '<p>Sieh dir den Materialbedarf der Waldhütte an. Prüfe draußen die Vorschau, bevor du baust.</p>' +
    '<button data-go="home">Heim & Tiere</button></details>'
  const overview =
    '<details class="ui-fold start-list"><summary>' +
    (view ? 'Alle Übungen' : ob?.delivery ? deliveryTitle : 'Startpfad · ' + list.length + ' Übungen') +
    '</summary><p>' +
    info +
    '</p>' +
    (more && !view?.course
      ? '<button data-guide="resume">' + (view ? 'Übersprungene nachholen' : 'Startpfad fortsetzen') + '</button>'
      : '') +
    (view && !view.current ? '<button data-guide="dismiss">Startpfad ausblenden</button>' : '') +
    '<ul>' +
    lines.join('') +
    '</ul></details>'
  if (!view) return overview + lessons
  const step = view.current
  return (
    '<section class="start-current"><div class="start-heading"><strong>' + lessonTitle(view) +
    '</strong><span>Empfohlen</span></div><h3>' + (step?.title || 'Belohnung abholen') +
    '</h3><p>' + (step?.hint || 'Deine Belohnungen warten auf dich.') +
    '</p><div class="start-route"></div><div class="start-actions">' +
    (step ? '<button data-go="quests">Weiter im Spiel</button>' : '') +
    lessonActions(view) + '</div>' +
    (view.course ? '<button data-guide="dismiss">Startpfad ausblenden</button>' :
    step ? '<div class="start-release"><p>Nach der Einführung erscheinen alle Aufträge. Du kannst den Startpfad später fortsetzen.</p>' +
      '<button data-guide="dismiss">Startpfad beenden</button></div>' : '') +
    overview + '</section>' + (step ? '' : lessons)
  )
}

export function startTrail(send, setText) {
  const card = find('#onboarding')
  const note = document.createElement('p')
  note.className = 'start-route'
  let previous = '',
    focus,
    scrollKey = ''
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-guide]')
    if (b) send({ op: 'onboarding', action: b.dataset.guide, id: b.dataset.lesson })
  })
  return (s, page) => {
    const view = s.duel?.practice ? null : onboardingView(s.me, s.homes, s.boats)
    const step = view?.current
    const guide = step ? lessonGuide(s, step) : {}
    s.startPoint = guide.point
    const key = view ? [s.me.id, view.course, step?.id, view.unclaimed].join('/') : 'off'
    if (key !== previous) {
      previous = key
      card.hidden = !view
      card.innerHTML = !view
        ? ''
        : '<button data-go="quests" class="quest-line"><b>✦ ' +
          (step ? view.steps.indexOf(step) + 1 + '/' + view.total : '✓') +
          '</b><span class="qt-task">' + (step?.title || 'Belohnung abholen') +
          '</span><span class="start-route"></span></button>'
    }
    if (view) {
      const hint = guide.hint || step?.hint || 'Deine Belohnungen warten auf dich.'
      const line = [guide.point?.name, guide.point && direction(s.me, guide.point, false), guide.progress]
        .filter(Boolean)
        .join(' · ')
      // Keep the visible instructions live without replacing controls during a tap.
      const current = page === 'quests' && find('#panel .start-current')
      const bearing = guide.point && direction(s.me, guide.point, false)
      setText(card.querySelector('.start-route'), [bearing, guide.progress].filter(Boolean).join(' · '))
      const goal = guide.id === 'dismount' ? 'Steige zuerst ab'
        : guide.id === 'wood' && step?.id === 'camp' ? '2 Holz fürs Feuer sammeln'
        : step?.id === 'welcome' ? step.title
        : guide.id !== step?.id && guide.point ? guide.point.name : step?.title
      setText(card.querySelector('.qt-task'), goal || step?.title || 'Belohnung abholen')
      const row = card.querySelector('button')
      const detail = [lessonTitle(view), step?.title, hint, line].filter(Boolean).join(' · ')
      if (row.dataset.tip !== detail) {
        row.dataset.tip = detail
        row.title = row.ariaLabel = detail
      }
      if (current) {
        setText(current.querySelector('p'), hint)
        setText(current.querySelector('.start-route'), line ? '◆ ' + line : '')
      }
    }
    const inPanel =
      step &&
      (page === 'craft' ||
        (page === 'venue' && s.me.room) ||
        (page === 'settings' && ['camp', 'sleep'].includes(step.id)))
    if (inPanel) {
      if (!note.isConnected) find('#panel main').prepend(note)
      setText(note, '◆ ' + lessonTitle(view) + ' · ' + (guide.hint || step.hint))
    } else if (note.isConnected) note.remove()
    const next = focusFor(guide, page, s.me)
    if (next !== focus) {
      focus?.classList.remove('start-focus')
      focus = next
      focus?.classList.add('start-focus')
    }
    const scroll = focus && ['craft', 'settings'].includes(page) && focus.dataset.op ? page + guide.id : ''
    if (scroll && scroll !== scrollKey) focus.scrollIntoView({ block: 'nearest' })
    scrollKey = scroll
  }
}

export function paintStart(g, point, X, Z, h, full) {
  if (!point) return
  const x = X(point.x, point.z) - h,
    z = Z(point.z, point.x) - h
  const factor = full ? 1 : Math.min(1, (h * 0.82) / (Math.hypot(x, z) || 1))
  g.save()
  g.beginPath()
  g.arc(h + x * factor, h + z * factor, full ? 17 : h * 0.067, 0, Math.PI * 2)
  g.lineWidth = full ? 10 : 6
  g.strokeStyle = '#03232c'
  g.stroke()
  g.lineWidth *= 0.55
  g.strokeStyle = '#6bffef'
  g.stroke()
  g.restore()
}
