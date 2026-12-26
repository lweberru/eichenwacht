import { exercises, catalog } from '../client/progression.js'
import { dist, price, revivalPoint } from '../client/world.js'
import { gear } from '../client/gear.js'
import { depthAt, sight, species } from '../client/depths.js'
import { approach, halt } from './navigation.js'

const minute = 60000

// Remember a few dangerous encounters, not a history of other players.
export function danger(a, point, now) {
  return a.lessons?.find(
    (h) =>
      h.until > now &&
      (dist(h, point) < 22 ||
        (h.type && h.type === point.type) ||
        (h.eventId && h.eventId === point.eventId)),
  )
}

// Approximate the time to earn the ranks back on the actual training curve.
// Even a long training setback does not justify risking irreplaceable loot.
function keepReason(p, a, d, now) {
  if (!d.losses.length) return 'Keine Ränge gefährdet'
  if (a.retrieval) return 'Bergung noch offen'
  const { type, elite, eventId } = d.cause || {}
  if (!type || type === 'pvp' || elite || eventId || depthAt(d)) return 'Gefährlicher Rückweg'
  if (danger(a, { ...d, type }, now)) return 'Erneute Niederlage'
  if (dist(revivalPoint(d), d) > 100) return 'Weiter Rückweg'
  let value = 0
  for (const [id, n] of Object.entries(d.bag)) {
    if (n <= 0) continue
    if (gear[id]?.tier > 0 || id === 'ruby' || p.quests?.some((q) => q.item === id))
      return 'Wertvolles Gepäck'
    const cost = price[id] ?? (gear[id] ? 42 : { gold: 1, torch: 5, arrow: 1, bandage: 4 }[id])
    if (cost == null) return 'Besonderer Gegenstand'
    value += cost * n
  }
  if (value > 120) return 'Wertvolles Gepäck'
  let effort = 0
  for (const { key, points } of d.losses)
    for (let i = 1; i <= points; i++) effort += exercises(p.skills[key] - i)
  if (effort < Math.max(100, 2 * value)) return 'Übung leichter nachzuholen'
}

export function reviveAgent(g, r, a) {
  const { s } = r,
    { p } = s,
    d = p.death
  if (!r.reviveAt) {
    r.reviveAt = g.now + 4500
    r.revision++
  }
  r.task = 'Erholt sich nach einer Niederlage'
  if (g.now < r.reviveAt) return false
  const empty = !Object.values(d.bag).some((n) => n > 0)
  const reason = empty ? undefined : keepReason(p, a, d, g.now)
  const choice = reason ? 'keep' : 'drop'
  const id = g.handle(s, { op: 'revive', choice, id: d.id })
  if (p.death) return false
  const { x, z, place } = d
  const { type, eventId, elite } = d.cause || {}
  const repeat = !!danger(a, { x, z, type, eventId }, g.now)
  const cause = type === 'pvp' ? 'Spieler' : species[type]?.name || 'Wildnis'
  const entry = {
    x,
    z,
    type,
    eventId,
    elite,
    bossId: d.cause?.bossId,
    cause,
    place,
    choice,
    reason: empty ? 'Leerer Rucksack' : reason || 'Hoher Trainingsaufwand und kurzer Weg',
    until: g.now + (repeat ? 15 : 5) * minute,
    loss:
      choice === 'keep'
        ? d.losses.map(({ key, points }) => (catalog[key]?.[0] || key) + ' −' + points).join(', ')
        : '',
  }
  a.lessons = [entry, ...(a.lessons || [])].slice(0, 6)
  const pack = id && g.db.loot.find((b) => b.id === id && b.ownerId === p.id)
  if (pack) {
    a.retrieval = { id, until: pack.until }
    entry.outcome = 'Bergung geplant'
  } else if (a.retrieval) {
    // A second death en route must not start a chain of naked return trips.
    a.retrieval.waitUntil = g.now + minute
    a.retrieval.escort = true
  }
  Object.assign(r, {
    reviveAt: 0,
    rival: null,
    revenge: null,
    restUntil: 0,
    detour: 0,
    check: null,
    onMission: false,
    planAt: g.now + 1000,
    prowl: entry.until,
    equipAt: 0,
    supplyAt: g.now + 5000,
    restAt: g.now + 45000,
  })
  r.task = pack
    ? 'Holt sein Gepäck zurück'
    : empty
      ? 'Erholt sich nach einer Niederlage'
      : 'Behält das Gepäck'
  return true
}

export function lastLesson(a, now) {
  const h = a.lessons?.[0]
  if (!h) return
  return [
    h.place,
    h.cause,
    h.choice === 'keep' ? 'Gepäck behalten' : 'Fertigkeiten behalten',
    h.reason,
    h.loss,
    h.outcome,
    h.until > now ? 'Vorsicht für ' + Math.ceil((h.until - now) / minute) + ' Min.' : '',
  ]
    .filter(Boolean)
    .join(' · ')
}

// No pack contents in the agent state. Only the normal interaction can award
// the items and remove the bag, even if somebody else just picked it up.
export function retrieve(g, r, a, escorted) {
  const job = a.retrieval
  if (!job) return false
  const { s } = r,
    { p } = s
  const pack = g.db.loot.find((o) => o.id === job.id && o.ownerId === p.id && o.until > g.now)
  const lesson = a.lessons.find((h) => h.outcome === 'Bergung geplant')
  function end(outcome) {
    if (lesson) lesson.outcome = outcome
    delete a.retrieval
    r.task = outcome
    r.onMission = false
    r.guarded = false
    r.equipAt = 0
    r.planAt = g.now + 1000
    r.supplyAt = g.now + 1000
    halt(g, r)
    return true
  }
  if (!pack) {
    const rescued = [...g.teams.carriers].some((q) =>
      q.rescued?.some((b) => b.id === job.id && b.ownerId === p.id),
    )
    if (rescued) return end('Von Verbündeten gesichert')
    return end(job.until <= g.now ? 'Beutel verfallen' : 'Beutel nicht mehr da')
  }
  r.onMission = true
  if (dist(p, pack) <= 2.35 && sight(p, pack)) {
    g.handle(s, { op: 'act', key: 0, id: pack.id })
    if (!g.db.loot.includes(pack)) return end('Eigenes Gepäck geborgen')
    halt(g, r)
    return true
  }
  r.guarded =
    !escorted &&
    g.mobs.some(
      (m) =>
        m.hp > 0 &&
        species[m.type]?.dmg &&
        dist(p, m) < 35 &&
        dist(m, pack) < (m.eventId ? 30 : m.elite ? 22 : 16) &&
        sight(p, m),
    )
  if (
    r.guarded ||
    job.waitUntil > g.now ||
    (job.escort && !escorted) ||
    r.blocked.get(pack.id) > g.now
  ) {
    r.task = 'Bergung · wartet auf einen sicheren Weg'
    halt(g, r)
    return true
  }
  r.task = 'Holt sein Gepäck zurück'
  approach(g, r, pack, 1.9)
  return true
}
