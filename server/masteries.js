import { consult } from './masteryAdvice.js'
import { dist, spells, safe } from '../client/world.js'
import { instructors } from '../client/martialGrounds.js'
import { combatTime } from '../client/survival.js'
import { budget, limits, paths, validPlan, needsReset, points, resetCost } from '../client/masteries.js'
import { arts } from '../client/martial.js'
import { maxima, weapons, guardTransition } from '../client/progression.js'
import { randomUUID } from 'node:crypto'

// Show the chosen identity independently of temporary weapon changes.
// Other clients receive only a visual tier and the leading paths.
export function pathGlow(p) {
  const plan = p.mastery?.plan
  if (!plan) return
  let top = 0
  for (const id in plan) if (Object.hasOwn(paths, id) && plan[id] > top) top = plan[id]
  if (top < 25) return
  return { stage: Math.min(4, Math.floor(top / 25)), paths: Object.keys(plan).filter(id => Object.hasOwn(paths, id) && plan[id] === top) }
}

export function awaken(p) {
  const high = limits(p)
  if (Math.max(...Object.values(high)) === 0) return
  p.mastery ??= { plan: {}, revision: 0 }
  p.mastery.high = high
}
export function nearMentor(g, p, id) {
  return (
    !p.room &&
    !p.instance &&
    (instructors.some((i) => (!id || id === i.id) && dist(p, i) <= 2.6) ||
      g.quests.people.some((i) => i.id === 'alrik' && (!id || id === i.id) && dist(p, i) <= 2.6))
  )
}
const mainPath = (plan, prior = {}) =>
  Object.keys(plan).sort((a, b) => plan[b] - (prior[b] || 0) - (plan[a] - (prior[a] || 0)))[0]

export function blocked(g, s) {
  const { p } = s,
    now = g.now
  if (s.ticket || s.match || s.lobby) return 'Verlasse zuerst Arena, Duell oder Warteschlange.'
  if (p.death || p.hp <= 0 || p.jail || s.away) return 'Deine Figur ist gerade nicht verfügbar.'
  if (p.trip || p.boat || s.saddle) return 'Beende zuerst deine Reise.'
  if (s.pendingCast || s.art || combatTime(p, now)) return 'Warte bis zum Kampfende.'
  if (g.db.testProfiles?.[p.id]) return 'Im Testprofil nicht verfügbar.'
  if (
    p.invisibleUntil > now ||
    p.cloakUntil > now ||
    g.fields.active.some((f) => f.owner === p) ||
    g.hunterFields.active.some((f) => f.owner === p) ||
    g.war.list.some((e) => e.source === p && e.until > now) ||
    ['ward', 'gustUntil', 'offeredUntil', 'lightSparkUntil'].some((k) => p[k] > now) ||
    p.bloodShield?.until > now ||
    p.finish?.until > now ||
    g.prayers?.has(p) || p.lifeflow?.until > now
  )
    return 'Warte, bis deine Kampfeffekte abgelaufen sind.'
}
function applyPlan(p, plan) {
  const adjust = guardTransition(p)
  p.mastery.plan = plan
  adjust()
}

export function handleMastery(g, s, m) {
  const { p } = s,
    now = g.now
  const fail = (text) => g.note(p, text, 'bad')
  if (!g.martial || g.arena || g.db.testProfiles?.[p.id]) return fail('Im Testprofil nicht verfügbar.')
  if (m.action === 'seen' && p.mastery) {
    p.mastery.seen = true
    return
  }
  if (
    m.action === 'advice' &&
    p.mastery &&
    ['alrik', 'garrik', 'elara'].includes(m.teacher) &&
    nearMentor(g, p, m.teacher)
  )
    return consult(g, s, m.teacher)
  if (m.action === 'advice') return fail('Besuche Alrik, Garrik oder Elara in Lichtfurt.')
  if (m.action === 'practice' && !nearMentor(g, p))
    return fail('Besuche Alrik, Garrik oder Elara in Lichtfurt.')
  if ((m.action === 'practice' || m.action === 'exam') && p.mount) return fail('Steige zum Üben ab.')
  const reason = blocked(g, s)
  if (reason) return fail(reason)
  awaken(p)
  const data = p.mastery
  if (!data) return fail('Erreiche zuerst Rang 10.')
  if (data.revision !== m.revision) return fail('Bitte prüfe die aktuelle Verteilung.')
  const order = data.order
  if (m.action === 'cancel' && order) {
    delete data.order
    data.revision++
    return g.note(p, 'Meisterprüfung abgebrochen. Kein Gold abgezogen.')
  }
  if ((m.action === 'apply' || m.action === 'exam') && !safe(p))
    return fail('Zum Umverteilen eine Schutzzone aufsuchen.')
  if (m.action === 'apply' && order) {
    if (order.stage < 3 || order.ready > now) return fail('Prüfung oder Vorbereitung noch offen.')
    const price = resetCost(p, now)
    if (price !== m.price || !(p.bag.gold >= price) || !validPlan(p, order.plan))
      return fail('Prüfe Gold und Verteilung.')
    p.bag.gold -= price
    applyPlan(p, order.plan)
    data.changed = now
    delete data.order
    data.revision++
    return g.note(p, 'Meisterschaft übernommen · −' + price + ' Gold', 'gold')
  }
  if (m.action === 'exam' && order && order.stage < 3) return practice(g, s, order.plan, order)
  if (!validPlan(p, m.plan)) return fail('Ungültige Verteilung der Meisterschaftspunkte.')
  const plan = { ...m.plan }
  if (m.action === 'practice' && ['dummy', 'moving', 'loan'].includes(m.mode))
    return practice(g, s, plan, null, m.mode)
  if (order || m.action !== 'choose' || points(plan) < points(data.plan))
    return fail('Verteile alle bisher eingesetzten Punkte.')
  if (needsReset(data.plan, plan)) {
    if (!safe(p)) return fail('Zum Umverteilen eine Schutzzone aufsuchen.')
    const delta = (id) => (plan[id] || 0) - (data.plan[id] || 0)
    const best = mainPath(plan, data.plan)
    const path =
      typeof m.path === 'string' && Object.hasOwn(plan, m.path) && delta(m.path) === delta(best)
        ? m.path
        : best
    data.order = { plan, path, stage: 0, ready: now + 21600000, price: 20 * budget(p) }
    g.note(p, 'Meisterprüfung begonnen. Deine bisherige Wahl bleibt aktiv.')
  } else {
    applyPlan(p, plan)
    g.note(p, 'Meisterschaft übernommen.', 'gold')
  }
  data.revision++
}

// Both actors are private duel copies. Only the server records successful stages.
function practice(g, s, plan, order, mode) {
  const path = order?.path ?? mainPath(plan)
  const group = paths[path][1]
  const opponent = {
    p: { ...s.p, id: 'practice-' + randomUUID(), name: 'Übungspartner', automated: true },
    send: () => {},
  }
  g.duels.start({ mode: 'sides', id: randomUUID() }, [
    [s, { side: 0 }],
    [opponent, { side: 1 }],
  ])
  const match = s.match
  const entry = match.players.get(s),
    other = match.players.get(opponent),
    actor = entry.fighter.p
  const stage = order?.stage
  match.training = {
    owner: s,
    order,
    stage,
    path,
    actor,
    foe: other.fighter.p,
    entry,
    other,
    used: new Set(),
  }
  if (mode === 'dummy' || stage === 0) other.agent = null
  const keys = new Set(paths[path][2].split(' '))
  match.arena.recordTrial = (p, key) => {
    if (p === actor && keys.has(key) && match.arena.now >= match.start) match.training.used.add(key)
  }
  actor.mastery = { plan }
  actor.hp = maxima(actor).hp
  const loan = order || mode === 'loan'
  for (const p of [actor, other.fighter.p]) {
    p.leagueFighter = true
    p.leagueSize = 1
    if (p === actor && loan) {
      p.weapon = { magic: 'magic', melee: 'blade', ranged: 'archery' }[group]
      if (order) p.skills[p.weapon] = Math.max(75, p.skills[p.weapon] || 0)
      else for (const k of Object.keys(p.skills)) p.skills[k] = 100
      p.book = Object.keys(spells)
      p.arts = Object.keys(arts)
      Object.assign(p, maxima(p))
    }
    if (p !== actor) {
      delete p.mastery
      p.weapon = 'blade'
      p.hp = Math.max(50, Math.round(maxima(p).hp * (stage === 2 ? 0.8 : 0.55)))
      p.skills.blade = Math.min(p.skills.blade || 0, 35)
    }
  }
  g.note(
    s.p,
    order
      ? 'Meisterprüfung · ' + (stage + 1) + '/3 · ' + paths[path][0]
      : 'Freies Üben · keine Kosten, keine Wertung',
  )
}

export function checkTrial(g, match) {
  const { owner, order, actor, foe, entry, other, stage, used, path } = match.training
  const now = g.now,
    arena = match.arena
  if (now < match.start) return
  if (other.agent && other.agent.next <= now && stage === 1) {
    const t = (now - match.start) / 1500
    arena.handle(other.fighter, { op: 'move', dx: Math.sin(t), dz: Math.cos(t), a: t })
    other.agent.next = now + 250
  }
  const done = actor.hp <= 0 || foe.hp <= 0 || now >= match.end
  if (!done) return
  const ok =
    order &&
    actor.hp > 0 &&
    foe.hp <= 0 &&
    used.size >= stage + 1 &&
    owner.p.mastery.order === order &&
    order.stage === stage
  if (ok) {
    order.stage++
    owner.p.mastery.revision++
  }
  g.duels.active.delete(match)
  delete owner.match
  delete owner.chart
  match.players.clear()
  owner.send({
    reset: true,
    log: !order
      ? 'Übung beendet.'
      : ok
        ? 'Meisterprüfung · ' + order.stage + '/3'
        : 'Versuche es erneut. Besiege dein Gegenüber mit mindestens ' +
          (stage + 1) +
          ' verschiedenen Kernaktionen.',
    tone: 'gold',
  })
}

export function chooseAgent(p) {
  if (!p.automated || !p.mastery || p.mastery.order) return
  const current = Object.keys(p.mastery.plan)
  const free = budget(p) - points(p.mastery.plan)
  if (!free) return
  if (current.length) {
    const id = current[0]
    const plan = { ...p.mastery.plan, [id]: p.mastery.plan[id] + free }
    if (validPlan(p, plan)) {
      applyPlan(p, plan)
      p.mastery.revision++
    }
    return
  }
  const preferred = weapons[p.weapon]?.group
  const group = [preferred, 'magic', 'ranged', 'melee'].find((k) => p.mastery.high[k] === budget(p))
  const options = Object.keys(paths).filter((k) => paths[k][1] === group)
  const seed = [...p.id].reduce((n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 0)
  const known = new Set([...(p.book || []), ...(p.arts || [])])
  const score = (id) => paths[id][2].split(' ').filter((k) => known.has(k)).length
  const best = options.filter((k) => score(k) >= Math.max(...options.map(score)) - 1)
  applyPlan(p, { [best[seed % best.length]]: budget(p) })
  p.mastery.revision++
}
