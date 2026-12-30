import { dist, spells } from '../client/world.js'
import { instructors } from '../client/martialGrounds.js'
import { combatTime } from '../client/survival.js'
import { budget, limits, paths, validPlan, needsReset, points, resetCost } from '../client/masteries.js'
import { arts } from '../client/martial.js'
import { maxima, weapons } from '../client/progression.js'
import { randomUUID } from 'node:crypto'

export function awaken(p) {
  const high = limits(p)
  if (Math.max(...Object.values(high)) === 0) return
  p.mastery ??= { plan: {}, revision: 0 }
  p.mastery.high = high
}
export function nearMentor(g, p) {
  return (
    !p.room &&
    !p.instance &&
    (instructors.some((i) => dist(p, i) <= 2.6) ||
      g.quests.people.some((i) => i.id === 'alrik' && dist(p, i) <= 2.6))
  )
}
const mainPath = (plan, prior = {}) =>
  Object.keys(plan).sort((a, b) => plan[b] - (prior[b] || 0) - (plan[a] - (prior[a] || 0)))[0]

export function handleMastery(g, s, m) {
  const { p } = s,
    now = g.now
  const fail = (text) => g.note(p, text, 'bad')
  if (!g.martial || g.arena || !nearMentor(g, p))
    return fail('Besuche Alrik, Garrik oder Elara in Lichtfurt.')
  if (
    p.death ||
    p.hp <= 0 ||
    s.away ||
    s.ticket ||
    s.match ||
    s.lobby ||
    s.art ||
    s.pendingCast ||
    p.trip ||
    p.jail ||
    p.mount ||
    p.boat ||
    s.saddle ||
    p.invisibleUntil > now ||
    p.cloakUntil > now ||
    combatTime(p, now) ||
    g.db.testProfiles?.[p.id] ||
    g.fields.active.some((f) => f.owner === p) ||
    g.hunterFields.active.some((f) => f.owner === p) ||
    g.war.list.some((e) => e.source === p && e.until > now) ||
    ['ward', 'gustUntil', 'offeredUntil', 'lightSparkUntil'].some((k) => p[k] > now) ||
    p.bloodShield?.until > now ||
    p.finish?.until > now ||
    p.lifeflow?.until > now
  )
    return fail(
      'Erst zu Fuß, ohne Kampfeffekte und außerhalb von Kampf, Warteschlange und Testprofil möglich.',
    )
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
  if (m.action === 'apply' && order) {
    if (order.stage < 3 || order.ready > now) return fail('Prüfung oder Vorbereitung noch offen.')
    const price = resetCost(p, now)
    if (price !== m.price || !(p.bag.gold >= price) || !validPlan(p, order.plan))
      return fail('Prüfe Gold und Verteilung.')
    p.bag.gold -= price
    data.plan = order.plan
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
    const delta = (id) => (plan[id] || 0) - (data.plan[id] || 0)
    const best = mainPath(plan, data.plan)
    const path =
      typeof m.path === 'string' && Object.hasOwn(plan, m.path) && delta(m.path) === delta(best)
        ? m.path
        : best
    data.order = { plan, path, stage: 0, ready: now + 21600000, price: 20 * budget(p) }
    g.note(p, 'Meisterprüfung begonnen. Deine bisherige Wahl bleibt aktiv.')
  } else {
    data.plan = plan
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
      p.hp = Math.max(50, Math.round(p.hp * (stage === 2 ? 0.8 : 0.55)))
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
      p.mastery.plan = plan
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
  p.mastery.plan = { [best[seed % best.length]]: budget(p) }
  p.mastery.revision++
}
