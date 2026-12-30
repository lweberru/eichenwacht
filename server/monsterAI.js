import { inWeather } from './regionalWeather.js'
import { dist, clear, safe, nearby } from '../client/world.js'
import { species } from '../client/depths.js'
import { insideField, zonesOfMagic } from '../client/elements.js'
import { spellElement, elementMultiplier } from '../client/affinity.js'
import { clearShot } from '../client/cover.js'
import { samePlane } from './instances.js'
import { concealed } from './karma.js'
import { holdsBoss } from './worldboss.js'
import { contributionMs } from './contributions.js'
import { encounterMemory, recall } from './monsterMemory.js'
import { memory } from './combatModels.js'
import { familyOf, temperament, observation, moves } from './monsterTraits.js'

export function monsterNet(weights) {
  const vector = (v, n) => Array.isArray(v) && v.length === n && v.every((n) => Number.isFinite(n) && Math.abs(n) < 100)
  const matrix = (a, n, k) => Array.isArray(a) && a.length === n && a.every((row) => vector(row, k))
  if (!Array.isArray(weights) || weights.length !== 4) throw Error('Monsterprofil inkompatibel')
  const [a, b, c, d] = weights
  if (!matrix(a, 32, 24) || !vector(b, 32) || !matrix(c, moves.length, 32) || !vector(d, moves.length))
    throw Error('Monsterprofil inkompatibel')
  const dot = (w, x, bias) => {
    for (let i = 0; i < w.length; i++) bias += w[i] * x[i]
    return bias
  }
  return ({ x, mask, bias }) => {
    if (!Array.isArray(x) || x.length !== 24 || !x.every(Number.isFinite) || mask.length !== moves.length) throw Error('Beobachtung ungültig')
    const h = a.map((w, i) => Math.tanh(dot(w, x, b[i])))
    let best = -Infinity,
      index
    for (let i = 0; i < c.length; i++)
      if (mask[i]) {
        const score = dot(c[i], h, d[i]) + (bias?.[i] ?? 0)
        if (score > best) {
          best = score
          index = i
        }
      }
    if (!Number.isFinite(best)) throw Error('Keine gültige Aktion')
    return moves[index]
  }
}

// Only threats that are visible and can actually affect this creature.
export function dangers(g, m) {
  const zones = []
  for (const { area, owner } of g.fields.active) {
    const def = zonesOfMagic[area.key]
    if (
      !def ||
      def.trigger ||
      area.rune ||
      area.blast ||
      area.until <= g.now ||
      area.start > g.now ||
      dist(m, area) > (area.r ?? def.r) + 4 ||
      !samePlane(area, m) ||
      !samePlane(owner, m) ||
      !g.hunts.canHit(owner, m) ||
      !clearShot(g, area, m)
    )
      continue
    zones.push({
      owner,
      token: area,
      contains: (p) => insideField(area, p, undefined, 0.08),
      exposure: (elementMultiplier(m.type, spellElement[area.key]) - 0.8) * 2.5,
    })
  }
  for (const f of g.hunterFields?.active || []) {
    if (
      f.armed ||
      !['F18', 'F21', 'F24'].includes(f.id) ||
      dist(m, f) > f.radius + 4 ||
      !g.hunterFields.live(f) ||
      !g.hunterFields.hostile(f, m)
    )
      continue
    zones.push({ owner: f.owner, token: f, contains: (p) => dist(p, f) <= f.radius, exposure: 0.5 })
  }
  return zones
}

const step = (p, a, r) => ({ x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r })
const angle = (m, q) => Math.atan2(q.x - m.x, q.z - m.z)

function escape(g, m, q, side, zones, inside) {
  const mode = species[m.type].aquatic ? 'water' : !!species[m.type].amphibious
  const obstacles = nearby(m, g.db.homes)
  const heading = angle(m, q)
  let best = Infinity,
    dest
  for (const turn of [0, 0.82, -0.82, 1.42, -1.42, 1.91, -1.91, 2.4, -2.4, Math.PI]) {
    const a = heading + turn * side
    let cost = 0,
      blocked = false
    for (let i = 1; i <= 8; i++) {
      const pt = step(m, a, i * 0.48)
      if (!clear(pt, obstacles, 0.32, mode) || safe(pt)) {
        blocked = true
        break
      }
      for (const field of zones) if (field.contains(pt)) cost += 1 + field.exposure
    }
    if (blocked || (!inside && cost > 0)) continue
    const end = step(m, a, 2.1)
    // Among equally safe directions keep advancing, with a stable preferred side.
    cost += Math.abs(turn) * 0.23
    if (cost < best) {
      best = cost
      dest = end
    }
  }
  return dest
}

const related = (a, b) =>
  a.type === b.type ||
  (a.type.startsWith('drow') && b.type.startsWith('drow')) ||
  (a.type.startsWith('orc') && b.type.startsWith('orc'))

export function monsterController(g, decide, gru) {
  let states = new WeakMap(),
    enabled = g.db.settings?.monsterTactics !== false && g.db.settings?.learnedCombat !== false,
    errors = 0,
    calls = 0
  let groups = new Map(),
    at
  function group(m, q) {
    if (at !== g.now) {
      at = g.now
      groups = new Map()
      for (const a of g.mobs) {
        if (
          !a.target ||
          a.hp <= 0 ||
          a.peace > at ||
          a.tamer ||
          a.eventId ||
          a.ambush ||
          !species[a.type]?.dmg
        )
          continue
        if (!groups.has(a.target)) groups.set(a.target, [])
        groups.get(a.target).push(a)
      }
    }
    let position = 0,
      guard
    for (const a of groups.get(q.id) || []) {
      if (
        a === m ||
        a.rangeId !== m.rangeId ||
        !related(m, a) ||
        dist(a, m) > 10 ||
        !samePlane(m, a) ||
        !clearShot(g, m, a)
      )
        continue
      if (a.id < m.id) position++
      if (a.hp < a.max * 0.4 && (!guard || a.hp / a.max < guard.hp / guard.max)) guard = a
    }
    return { position, guard }
  }

  function teams(m, visible, valid) {
    const rows = g.teams.contributions.fights.get(m)
    return new Set(
      visible
        .filter(
          (p) => valid(p) && (p.id === m.target || g.now - rows?.get(p.id)?.last <= contributionMs(g, m)),
        )
        .map((p) => p.team || p.id),
    ).size
  }
  function plan(m, q, d, visible, valid) {
    const now = g.now,
      kind = species[m.type],
      range = kind.range || 0
    const ready = !(m.attackAt > now)
    let s = states.get(m)
    const rank = m.elite === 'boss' || kind.dungeonBoss || m.type === 'warden' ? 2 : m.elite ? 1 : 0
    if (!s || s.q !== q || now - s.seen >= 20000) {
      s = {
        q,
        mem: encounterMemory(m.id, now),
        profile: temperament(m.type, m.id, rank),
        born: now,
        next: now,
        path: [],
        predict: memory(gru),
      }
      states.set(m, s)
    }
    if (now - s.seen > 200) {
      s.path.length = 0
      s.predict = memory(gru)
      s.next = now
      s.mem.last = s.mem.previous = undefined
    }
    s.seen = now
    // A cached sidestep must never cost a newly available strike.
    if (now < s.next) return ready && d <= (range || 1.52) ? null : s.order
    s.next = now + 300
    const path = s.path
    path.push({ x: q.x, z: q.z })
    if (path.length > 3) path.shift()
    const moving =
      path.length === 3 && dist(path[1], q) > 0.08 && dist(path[1], q) < 3.6 && dist(path[0], path[1]) < 3.6
    const shift = moving
      ? s.predict([
          (q.x - path[1].x) / 2,
          (q.z - path[1].z) / 2,
          (path[1].x - path[0].x) / 2,
          (path[1].z - path[0].z) / 2,
        ])
      : null
    if (!moving && path.length === 3) s.predict = memory(gru)
    const { position, guard } = group(m, q)
    const side = position ? (position % 2 ? 1 : -1) : s.profile.side * s.mem.side
    const heading = angle(m, q)
    const zones = dangers(g, m)
    let inside = false,
      ahead = false
    for (const z of zones) {
      const here = z.contains(m)
      const crossing = [0.6, 1.2, 1.8, 2.4].some((r) => r < d && z.contains(step(m, heading, r)))
      z.threat = here || crossing
      inside ||= here
      ahead ||= crossing
    }
    const exposure = zones.reduce((v, z) => Math.max(v, z.exposure), 0)
    const pressure = rank === 2 ? teams(m, visible, valid) : 1
    const row = observation(s.profile, {
      hp: m.hp / m.max,
      range,
      d,
      ready,
      moving,
      wing: position > 0,
      inside,
      ahead,
      exposure,
      ally: !!guard && dist(guard, q) < d + 1.5 && now - s.born < 3000,
      home: m.base ? dist(m, m.base) : 0,
      opening: now - s.born < 450 && !m.chase,
      rank,
      pressure,
    })
    if (m.elite === 'boss' && holdsBoss(g, m)) row.mask[4] = row.mask[8] = false
    const reaction = recall(s.mem, s.profile, m, q, d, now, zones, row)
    // Local habits only vary an already permitted manoeuvre, never an attack,
    // a rescue, a danger response or the target itself.
    const local = !rank && !row.mask[7] && !row.mask[3] && !row.mask[5] && g.experience?.read(m)
    const spread = local ? local.distance * s.profile.traits[5] : 0
    if (spread) {
      if (row.mask[2]) row.bias[2] += 0.26 * spread
      if (row.mask[8]) row.bias[8] += 0.18 * spread
      if (row.mask[2] || row.mask[8]) row.bias[0] -= 0.12 * spread
    }
    const action = decide(row)
    s.mem.previous = moves.indexOf(action)
    if (!row.mask[moves.indexOf(action)]) throw Error('Ungültiger Vorschlag')
    calls++
    let dest,
      force = false
    switch (action) {
      case 'lead': {
        const scale = Math.min(
          reaction.lead * Math.min(1, (d - (range || 1.52)) / 2),
          (m.level === 1 ? 1 : 3) / (Math.hypot(...shift) || 1),
        )
        dest = { x: q.x + shift[0] * scale, z: q.z + shift[1] * scale }
        break
      }
      case 'flank':
        dest = step(q, heading + (side * Math.PI) / 2, Math.min(3, d * 0.42) * (1 + 0.16 * spread))
        break
      case 'guard':
        dest = step(guard, angle(guard, q), Math.min(1.7, dist(guard, q)))
        break
      case 'avoid':
        dest = escape(g, m, q, reaction.reverse ? -side : side, zones, inside)
        force = !!dest
        break
      case 'back':
        dest = step(m, heading + Math.PI, 1.8)
        force = true
        break
      case 'circle':
        dest = step(m, heading + side * 1.35, 1.5 + 0.22 * spread)
        force = true
        break
      case 'wait':
        return (s.order = { action, hold: true })
    }
    return (s.order = dest ? { action, dest, force } : null)
  }
  return {
    get enabled() {
      return enabled
    },
    forget: (m) => states.delete(m),
    status: () => ({ enabled, calls, errors }),
    switch(on, persist = true) {
      enabled = on
      states = new WeakMap()
      groups.clear()
      at = undefined
      calls = 0
      if (!persist) return
      g.rules.monsterTactics = on
      g.db.settings = { ...g.rules }
    },
    waveAxis(m, q, point, a) {
      const rows = g.teams.contributions.fights.get(m)
      let best = 12,
        axis = a + Math.PI / 2
      for (const p of g.players) {
        if (
          p === q ||
          (q.team && q.team === p.team) ||
          p.death ||
          p.hp <= 0 ||
          p.trip ||
          p.room ||
          p.jail ||
          concealed(g, p) ||
          !samePlane(m, p) ||
          !g.hunts.canHit(p, m) ||
          !(g.now - rows?.get(p.id)?.last <= contributionMs(g, m))
        )
          continue
        const d = dist(point, p)
        if (d > 1 && d < best && dist(m, p) < 19 && inWeather(g,m,p) && clearShot(g, m, p)) {
          axis = angle(point, p)
          best = d
        }
      }
      return axis
    },
    preference(m, q, wound) {
      // Small tie-breakers only. Existing taunt, target lock and threat come first.
      if (m.eventId || m.ambush || m.elite || !species[m.type]?.dmg) return 0
      const group = familyOf(m.type)
      if (group === 'pack' || group === 'ambush') return 0.65 * wound
      if (group === 'solitary' && m.base) return Math.max(0, 0.6 - dist(m.base, q) * 0.06)
      if (group === 'fighter' || group === 'swarm') return m.warned === q.id && m.warnUntil > g.now ? 0.5 : 0
      return 0
    },
    order(m, q, d, visible, valid) {
      if (
        !enabled ||
        !q ||
        g.arena ||
        m.eventId ||
        m.ambush ||
        m.practice ||
        m.anger ||
        m.pet ||
        m.owner ||
        m.rootUntil > g.now ||
        !species[m.type]?.dmg ||
        (m.chase?.rushEnd > g.now && m.chase.rushAt <= g.now)
      )
        return
      try {
        return plan(m, q, d, visible, valid)
      } catch {
        enabled = false
        errors++
        console.error('Monster-KI · Rückfall auf bisherige Steuerung')
      }
    },
  }
}
