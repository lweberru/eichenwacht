import { clearShot } from '../client/cover.js'
import { road } from '../client/land.js'
import { dist, safe, town, clear, nearby, farm } from '../client/world.js'
import { species, sight } from '../client/depths.js'
import { maxima } from '../client/progression.js'
import { isSmallMob } from './techniques.js'
import { holdsBoss } from './worldboss.js'
import { invisible } from './karma.js'
import { samePlane } from './instances.js'

const focusTime = 10000

// Only a direct hit starts or renews the faster pursuit. Passive aggro, alarms,
// ongoing damage, raids and dungeon bosses retain their own movement rules.
function provoke(m, p, now, martial) {
  const kind = species[m.type]
  if (!kind.dmg || !m.base || m.eventId || (!martial && m.elite === 'boss') || kind.dungeonBoss ||
      m.type === 'warden' || kind.aquatic || kind.amphibious) return
  if (m.chase?.id !== p.id) {
    const trail = m.chase?.trail || m.homeward?.trail || []
    m.chase = { id: p.id, trail, seen: { x: p.x, z: p.z, at: now } }
  }
  m.homeward = null
  m.chase.until = m.retaliation.until
  const c = m.chase
  // Count separated direct hits outside attack range, not individual ticks or
  // the pellets of one volley. A successful answer ends the streak.
  if (martial && (m.elite || (m.level !== 1 && !isSmallMob(m)))) {
    c.tier = m.elite === 'boss' ? 4 : m.elite ? 3 : kind.hp >= 100 ? 2 : 1
    if (dist(m, p) > (kind.range || 1.52) + 1) {
      if (!(c.lastShot > now - 400)) {
        c.shots = c.lastShot > now - 4500 ? Math.min(3, c.shots + 1) : 1
        c.lastShot = now
      }
    } else c.shots = 0
  }
  c.pressureUntil = now + 2700
}

export function taunted(m, now) {
  const r = m.retaliation
  return r?.taunt && r.until > now && r.id === m.target
}

// Only a change of opponent starts a commitment. The longer retaliation
// clock still controls pursuit and may be renewed by the current attacker.
export function focusOn(m, q, now) {
  if (m.target === q?.id) return
  m.target = q?.id
  m.focusUntil = q ? now + (m.elite === 'boss' ? 6000 : m.elite || species[m.type].dungeonBoss ? 5000 : 3000) : 0
}

function committed(m, q, d, now) {
  return m.focusUntil > now ||
    (d <= (species[m.type].range || 1.52) + 1 && q.hp <= 0.3 * maxima(q).hp)
}

function keepOpponent(g, m, challenger, periodic) {
  const s = g.online.get(m.target), q = s?.p
  if (!q || s.match || s.away || q.death || q.hp <= 0 || q.jail || q.trip || q.room ||
      !samePlane(m, q) || safe(q) || invisible(q, g.now) || q.hidden > g.now ||
      (g.martial && m.elite && !g.hunts.canHit(q, m)) || !clearShot(g, m, q)) return false
  const d = dist(m, q)
  if (periodic || committed(m, q, d, g.now)) return true
  if (!retaliating(m, q, g.now)) return false
  // A fighter closing to melee can intercept a chase. At comparable
  // distances only sustained, clearly stronger attacks draw the monster.
  if (dist(m, challenger) <= 2.5 && d > 5.5) return false
  return !g.teams.contributions.outpressures(m, challenger)
}

// Damage may come from a lingering field whose owner is now hidden or behind a hill.
// Only the monster that was hit remembers the attacker. The alarm has its own radius.
export function retaliate(g, m, p, periodic = false) {
  if (m.homeward?.locked || (periodic && m.homeward)) return
  if (taunted(m, g.now) || (p.id !== m.target && holdsBoss(g, m))) return
  if (p.death || p.jail || safe(p) || invisible(p, g.now) || p.hidden > g.now) return
  // Raiders can circle a barn after a direct hit. A lingering field never
  // reveals its owner behind cover, and a volley still needs a clear shot.
  const exposed = clearShot(g, m, p)
  if (!exposed && (periodic || !m.eventId || !sight(m, p))) return
  if (m.type === 'wolf' && !m.eventId) {
    if (!periodic) defendPack(g,m,p)
  } else rally(g, m, p)
  if (m.hp <= 0) return
  if (species[m.type].dmg) delete m.anger
  if (exposed && m.eventId && m.eventId === g.events.data.active?.id) g.events.counter(m, p)
  if (m.target && m.target !== p.id && species[m.type].dmg && keepOpponent(g, m, p, periodic)) return
  focusOn(m, p, g.now)
  m.a = Math.atan2(p.x - m.x, p.z - m.z)
  m.retaliation = { id: p.id, until: g.now + focusTime }
  if (!periodic) provoke(m, p, g.now, g.martial)
  else if (g.martial && !m.chase && !m.elite && !m.eventId && species[m.type]?.dmg)
    m.returnUntil = g.now + 45000
}
export const retaliating = (m, q, now) =>
  m.retaliation?.until > now && m.retaliation.id === q.id && m.target === q.id

// A direct hit can be seen from farther away than a passing traveller.
// Helpers close at ordinary speed and never relay the call. A second hit on
// the same pack cannot keep adding fresh attackers while they are answering.
function defendPack(g, m, p) {
  const now = g.now
  if (m.elite || m.packUntil > now || m.pet || m.owner || m.holding || !samePlane(m,p)) return
  const limit = m.level === 1 ? 1 : 2
  const helpers = []
  for (const a of g.mobs) {
    if (a === m || a.type !== 'wolf' || a.hp <= 0 || a.elite || a.eventId || a.rangeId !== m.rangeId ||
        a.pet || a.owner || a.holding || a.tamer || a.trust?.until > now || a.peace > now ||
        a.stunnedUntil > now || a.homeward || a.chase || a.target || a.packUntil > now) continue
    const d = dist(a,m)
    if (d > 18 || dist(a.base || a,m.base || m) > 22 || dist(a,p) > 32 ||
        !samePlane(a,m) || safe(a) || !clearShot(g,m,a) || !clearShot(g,a,p)) continue
    helpers.push({a,d})
  }
  m.packUntil = now + 10000
  helpers.sort((x,y) => x.d-y.d)
  for (const {a} of helpers.slice(0,limit)) {
    focusOn(a,p,now)
    a.packUntil = m.packUntil
    a.retaliation = {id:p.id,until:now+8500}
    a.returnUntil = now+45000
  }
  if (helpers.length) g.cry(helpers[0].a,'alert')
}

// Sound a short local alarm. Ordinary wildlife only defends its own species.
export function rally(g, m, p) {
  if (m.alertAt > g.now || (m.type === 'wolf' && !m.eventId &&
      (m.packUntil > g.now || m.warnUntil > g.now))) return
  m.alertAt = g.now + 5000
  const raid = m.eventId && g.events?.data.active
  let responding = raid ? raid.members.filter(a=>a !== m && a.hp>0 && (a.target===p.id || (a.warned===p.id && a.warnUntil>g.now))).length : 0
  for (const ally of raid ? raid.members : g.mobs) {
    if (
      ally === m ||
      ally.hp <= 0 ||
      ally.target ||
      ally.peace > g.now ||
      m.eventId !== ally.eventId ||
      !species[ally.type].dmg
    )
      continue
    if (!m.eventId && m.type !== ally.type) continue
    if (m.type === 'wolf' && !m.eventId && (ally.rangeId !== m.rangeId || !samePlane(m,ally))) continue
    if (raid && (ally.runner || ally.assault || ((raid.lanes || raid.paths) && responding >= 2))) continue
    if (dist(ally, m) < (m.eventId ? 22 : 8) && clearShot(g, m, ally)) {
      ally.warned = p.id
      ally.warnUntil = g.now + (raid ? 12500 : 4000)
      responding++
    }
  }
}
export function chooseTarget(g, m, visible, valid) {
  if (!species[m.type].dmg) return
  const plan = m.eventId ? g.events.data.active?.tactic : null
  const hunter = plan === 'jagd' || m.type === 'wraith'
  let target,
    best = -Infinity
  for (const q of visible) {
    const d = dist(q, m),
      current = q.id === m.target || q.id === m.chase?.id
    const warned = m.warnUntil > g.now && m.warned === q.id
    if (!valid(q) || (!current && !warned && d >= (m.eventId ? 12 : hunter ? 11 : 7.8))) continue
    if (m.eventId && !g.events.inRange(m, q)) continue
    if (retaliating(m, q, g.now) || (q.id === m.target && committed(m, q, d, g.now))) return q
    const wound = 1 - q.hp / maxima(q).hp
    // Only this creature's healed damage draws attention.
    const healing = g.teams.contributions.healingThreat(m, q)
    const value =
      (current ? 2.6 : 0) +
      (warned ? 1.5 : 0) +
      wound * (hunter ? 9 : 3) +
      (g.monsterAI?.enabled ? g.monsterAI.preference(m,q,wound) : 0) +
      healing * (hunter ? 10 : 4) -
      d
    if (value > best) {
      best = value
      target = q
    }
  }
  return target
}
// Take the shorter arc outside the orcs battering the barn. Hugging the wall
// leaves no room to pass a stationary ally, especially during a pincer attack.
function aroundBarn(m, q, heading) {
  if (dist(m, farm) > farm.r + 3) return
  const a = Math.atan2(m.x - farm.x, m.z - farm.z)
  const delta = Math.atan2(q.x - farm.x, q.z - farm.z) - a
  if (Math.cos(delta) > 0.8 || Math.cos(heading - a) > 0.35) return
  const ahead = a + Math.sign(Math.sin(delta)) * 0.35
  const radius = farm.r + 2.55
  return Math.atan2(farm.x + Math.sin(ahead) * radius - m.x, farm.z + Math.cos(ahead) * radius - m.z)
}
// Prefer a direct line, then slide around the obstruction on a consistent side.
// Try short arcs only. A blocked creature cannot step through a wall or out of a dungeon.
export function pursue(g, m, dest, q, step, retreat = false) {
  if (m.rootUntil > g.now) return
  const from = g.hunterFields?.active.length ? { x: m.x, z: m.z } : null
  const result = walk(g, m, dest, q, step, retreat)
  if (from) g.hunterFields.moved(m, from)
  return result
}

function walk(g, m, dest, q, step, retreat) {
  const obstacles = nearby(m, g.db.homes)
  const base = Math.atan2(dest.x - m.x, dest.z - m.z) + (retreat ? Math.PI : 0)
  const raid = m.eventId && g.events.data.active
  // Flank on approach, then close directly instead of circling the barn for the whole chase.
  const tactical =
    raid?.tactic === 'zange' && q && dist(m, q) > 3 && (raid.kind !== 'siege' || m.track.length < 80)
  const bias = tactical ? (m.slot % 2 ? 1 : -1) * 0.52 : 0
  const detour = raid?.kind === 'siege' && q ? aroundBarn(m, q, base + bias) : undefined
  const side = m.detour || 1
  const answering = q && retaliating(m, q, g.now)
  // Roads stay quiet for passers-by. A creature may answer a shot from the road
  // and must also be able to leave the road again after the chase.
  const avoidRoad = (m.rangeId || m.elite) && species[m.type].dmg && !answering && !m.homeward && road(m.x, m.z) >= 1.4
  // Let the front rank fight. Both raiders and regular melee packs fan out around a target
  // instead of stacking directly behind each other.
  const pack = q
    ? (m.eventId ? g.events.data.active?.members || [] : g.mobs).filter(
        (a) => a !== m && a.hp > 0 && dist(m, a) < 1.35,
      )
    : []
  const kind = species[m.type]
  const mode = kind?.aquatic ? 'water' : kind?.amphibious ? true : false
  // When navigating around a corner or pillar, keep trying wider arcs on the chosen side before flipping.
  const angles =
    m.detourUntil > g.now
      ? [0, 0.45, 0.9, 1.35, 1.75, 2.15, -0.45, -0.9, -1.35, -1.75]
      : [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.75, -1.75, 2.15, -2.15]
  for (const offset of angles) {
    const angle = (detour ?? base + bias) + offset * side
    const next = { x: m.x + Math.sin(angle) * step, z: m.z + Math.cos(angle) * step }
    if (
      (m.type === 'guard'
        ? town(next)?.name !== m.town.name
        : (kind?.dmg || m.anger) && safe(next)) ||
      (avoidRoad && road(next.x, next.z) < 1.4) ||
      !clear(next, obstacles, 0.32, mode)
    )
      continue
    if (pack.some((a) => dist(a, next) < Math.min(0.95, dist(a, m)))) continue
    if (m.eventId) m.track.push({ x: m.x, z: m.z })
    if (offset) {
      m.detour = Math.sign(offset) * side
      m.detourUntil = g.now + 1200
    } else if (!(m.detourUntil > g.now)) {
      m.detour = 0
    }
    const turning = answering && m.retaliation.until - g.now > focusTime - 400
    m.a = retreat ? base - Math.PI : turning ? base : angle
    m.x = next.x
    m.z = next.z
    return
  }
  m.detour = -(m.detour || 1)
  m.detourUntil = g.now + 900
  m.roamUntil = 0
}
