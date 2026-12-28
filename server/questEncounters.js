import { randomInt } from 'node:crypto'
import { trails } from '../client/land.js'
import { clear, nearby, safe, dist } from '../client/world.js'
import { depthAt, species } from '../client/depths.js'
import { clearShot } from '../client/cover.js'
import { concealed } from './karma.js'
import { watchPhase, objectives, objectiveText, objectivePoint, wordsFor } from '../client/encounters.js'
import { route } from './navigation.js'

const outside = (p) => !p.room && !p.instance && !p.trip && !p.boat && !p.death && !p.jail && !depthAt(p)
const roads = trails.flat().map(([x, z]) => ({ x, z }))
const ground = (g, o) => !depthAt(o) && clear(o, nearby(o, g.db.homes), 0.72)
const around = (o, a, r) => ({ x: o.x + Math.sin(a) * r, z: o.z + Math.cos(a) * r })
const shuffle = (list) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

// Use dry places by roads. Never insert an encounter into world objects, loot or the mob pool.
export function makeEncounter(g, p, n, kind, tier) {
  const home = { x: n.x, z: n.z }
  const recent = (p.encounterHistory || [])
    .slice(-6)
    .concat((p.quests || []).map((q) => q.scene?.area).filter(Boolean))
  const target = 55 + tier * 25 + randomInt(19)
  const candidates = roads
    .filter((o) => dist(o, n) < target + 65 && dist(o, n) > 32 && !safe(o))
    .map((o) => ({
      o,
      cost:
        Math.abs(dist(o, n) - target) +
        randomInt(20) +
        recent.reduce((cost, r, i) => cost + (dist(o, r) < 24 ? (i + 1) * 100 : 0), 0),
    }))
    .sort((a, b) => a.cost - b.cost)
  for (const { o } of candidates) {
    if (
      !ground(g, o) ||
      (kind === 'escort' && g.mobs.some((m) => m.hp > 0 && species[m.type]?.dmg && dist(m, o) < 4))
    )
      continue
    const points = []
    for (const part of objectives[kind]) {
      const area = points.at(-1) || o
      const hidden = ['key', 'seal', 'chest', 'rim'].includes(part)
      const radius = kind === 'puzzle' ? 3 : kind === 'letter' ? 24 : hidden ? 5 + tier : 5
      const before = points.length
      for (let i = 0; i < 24; i++) {
        const base = kind === 'puzzle' ? o : area
        const at = part === 'guide' ? o : around(base, randomInt(628) / 100, radius)
        if (!ground(g, at) || points.some((q) => dist(q, at) < 2.6) || !clearShot(g, base, at)) continue
        const node = { x: at.x, z: at.z, part }
        if (hidden) node.area = { x: base.x, z: base.z }
        points.push(node)
        break
      }
      if (points.length === before) break
    }
    if (points.length !== objectives[kind].length) continue
    const e = { kind, home, points, step: 0, area: { ...o } }
    if (kind === 'puzzle') {
      e.code = shuffle([0, 1, 2])
      while (e.code.length < 3 + tier) e.code.push((e.code.at(-1) + 1 + randomInt(2)) % 3)
    }
    if (kind === 'heist') {
      e.start = g.now
      e.guard = { ...o, a: Math.atan2(points[0].x-o.x, points[0].z-o.z) }
    }
    if (kind === 'escort') e.hp = 100
    if (kind === 'watch' || kind === 'ward') e.seconds = (kind === 'watch' ? 5 : 10) + tier * 2
    return e
  }
}

function participants(g, p) {
  const members = p.team ? g.teams.members(p) : [p]
  return members.filter(
    (q) =>
      g.connected(q.id) &&
      !g.online.get(q.id).match &&
      !g.guiding(q) &&
      (q === p || (q.team && q.team === p.team)),
  )
}
const active = (p) => (p.quests || []).filter((q) => q.scene && !q.scene.done)
function visible(e, i) {
  if (e.kind === 'puzzle') return true
  if (e.kind === 'trap') return !e.points[i].disabled
  if (e.kind === 'beacon') return i <= e.step
  return i === e.step || (i === e.points.length - 1 && ['rescue', 'remedy', 'wheel'].includes(e.kind))
}
const nodeId = (q, i) => 'scene/' + q.id + '/' + i

export function encounterView(g, p, entities, near) {
  if (!outside(p) || g.arena || g.guiding(p) || (!p.team && !p.quests?.length)) return
  const shared = []
  for (const owner of participants(g, p))
    for (const q of active(owner)) {
      const e = q.scene
      if (owner !== p) {
        const point = objectivePoint(e, p)
        shared.push({
          name: owner.name,
          kind: e.kind,
          x: point.x,
          z: point.z,
          detail: objectiveText(e, g.online.get(p.id).lang || 'de', g.now),
        })
      }
      if (e.guard && near(e.guard)) {
        const phase = watchPhase(e,g.now)
        entities.push({ ...e.guard, id:nodeId(q,'guard'), type:'encounter', kind:e.kind,
          part:'lookout', index:1, usable:false, owner:owner.name, phase,
          a:e.guard.a + (phase === 'distracted' ? Math.PI : 0) })
      }
      e.points.forEach((point, i) => {
        if (!visible(e, i) || !near(point)) return
        const usable = i === e.step || e.kind === 'trap' || e.kind === 'puzzle'
        entities.push({
          id: nodeId(q, i),
          type: 'encounter',
          part: point.part,
          x: point.x,
          z: point.z,
          a: point.a || 0,
          owner: owner.name,
          kind: e.kind,
          index: i,
          usable,
          lit: e.kind === 'beacon' && i < e.step,
          hp: e.hp,
          waiting: e.waiting,
          down: e.down,
          started: e.started,
          step: objectives[e.kind][e.step],
          code: e.code,
          help: owner !== p ? objectiveText(e, g.online.get(p.id).lang || 'de', g.now) : undefined,
        })
      })
    }
  if (shared.length) return shared
}

function announce(g, owner, e, reason) {
  for (const p of participants(g, owner)) {
    const lang = g.online.get(p.id).lang || 'de'
    g.note(
      p,
      owner.name +
        ' · ' +
        wordsFor(e.kind, lang) +
        ' · ' +
        (reason ? wordsFor(reason, lang) : objectiveText(e, lang, g.now)),
    )
  }
}
function next(g, owner, e) {
  e.step++
  if (e.step >= (e.code || e.points).length) {
    e.done = true
    delete e.until
  }
  announce(g, owner, e)
}

function expire(g, owner, e) {
  if (e.until && e.until <= g.now) {
    e.step = 0
    delete e.until
    announce(g, owner, e, 'expired')
  }
}

// The sentry watches the chest for six seconds, then turns away for six.
// Check the actual angle, cover and concealment both on approach and on use.
function detect(g,owner,e,p,hidden) {
  if (e.spotted || hidden || dist(p,e.guard) > 8 || !clearShot(g,e.guard,p)) return
  const a = e.guard.a + (watchPhase(e,g.now) === 'distracted' ? Math.PI : 0)
  if (Math.cos(a - Math.atan2(p.x-e.guard.x,p.z-e.guard.z)) < 0.26) return
  e.spotted = true
  announce(g,owner,e,'caught')
}

export function interactEncounter(g, p, id, hidden = concealed(g,p)) {
  if (!outside(p) || g.arena || g.guiding(p) || !g.connected(p.id)) return
  for (const owner of participants(g, p))
    for (const q of active(owner)) {
      const e = q.scene
      const i = e.points.findIndex((o, i) => nodeId(q, i) === id)
      if (i < 0) continue
      expire(g, owner, e)
      const point = e.points[i]
      if (!visible(e, i) || dist(p, point) > 2.35 || !clearShot(g, p, point)) return
      if (e.kind === 'puzzle') {
        if (e.code[e.step] !== i) {
          e.step = 0
          return announce(g, owner, e, 'wrong')
        }
      } else if (e.kind === 'trap') point.disabled = true
      else if (i !== e.step || e.seconds) return
      if (e.kind === 'escort') {
        if (e.started && !e.down && !e.waiting && p !== owner) return
        if (e.down) e.hp = 65
        Object.assign(e, { started: true, down: false, waiting: false, leader: p.id })
        return announce(g, owner, e)
      }
      if (e.kind === 'heist') {
        detect(g,owner,e,p,hidden)
        e.unseen = p === owner && !e.spotted
      }
      if (e.kind === 'beacon' && !e.step) e.until = g.now + 30000 - 3000 * q.tier
      return next(g, owner, e)
    }
}

// Transient navigation data stays out of saves and network packets.
const motion = new WeakMap()
function escort(g, owner, e, team, dt) {
  const o = e.points[0]
  if (!e.started || e.down) return
  const leader = team.find((p) => p.id === e.leader) || owner
  const d = dist(o, leader)
  e.waiting = !team.includes(leader) || d > 16
  const m = motion.get(e) || {}
  motion.set(e, m)
  if (!e.waiting && !safe(o) && (!m.hit || m.hit <= g.now)) {
    m.hit = g.now + 1000
    const enemy = g.mobs.find(
      (a) =>
        a.hp > 0 &&
        !a.instance &&
        !a.pet &&
        !(a.stunnedUntil > g.now) &&
        species[a.type]?.dmg &&
        dist(a, o) < 3 &&
        clearShot(g, a, o),
    )
    if (enemy) {
      e.hp = Math.max(0, e.hp - Math.min(18, species[enemy.type].dmg))
      if (!e.hp) e.down = true
      announce(g, owner, e)
      if (e.down) return
    }
  }
  if (e.waiting) return
  if (d > 1.3) {
    let target = leader
    const step = Math.min(d - 1.25, dt * 5.8)
    const direct = around(o, Math.atan2(leader.x - o.x, leader.z - o.z), step)
    const clearAt = (v) => clear(v, nearby(v, g.db.homes), 0.31, true)
    if (!clearAt(direct) || !clearShot(g, o, leader) || (m.path?.length && m.plan > g.now)) {
      if (!(m.plan > g.now)) {
        m.path = route(g, o, leader, 1.1)
        m.plan = g.now + 850
      }
      while (m.path?.length && dist(o, m.path[0]) < 0.24) m.path.shift()
      target = m.path?.[0] || leader
    }
    o.a = Math.atan2(target.x - o.x, target.z - o.z)
    const at = around(o, o.a, Math.min(step, dist(o, target)))
    if (clearAt(at)) Object.assign(o, at)
  }
  if (dist(o, e.home) < 4 && dist(leader, e.home) < 5) next(g, owner, e)
}

export function advanceEncounter(g, owner, dt) {
  if (!g.connected(owner.id) || g.arena) return
  for (const q of active(owner)) advanceOne(g, owner, q, dt)
}
function advanceOne(g, owner, q, dt) {
  const e = q.scene
  expire(g, owner, e)
  if (e.kind === 'heist') {
    if (outside(owner)) detect(g,owner,e,owner,concealed(g,owner))
    return
  }
  if (!e.seconds && (e.kind !== 'escort' || !e.started)) return
  const team = participants(g, owner).filter(outside)
  if (e.kind === 'escort') return escort(g, owner, e, team, dt)
  const point = e.points[0]
  const last = motion.get(e) || new Map()
  motion.set(e, last)
  let valid = false
  for (const p of team) {
    const d = dist(p, point)
    const stationary = last.has(p.id) && dist(last.get(p.id), p) < 0.08
    last.set(p.id, { x: p.x, z: p.z })
    if ((e.kind === 'watch' ? stationary && d >= 4 && d <= 12 : d <= 5) && clearShot(g, p, point))
      valid = true
  }
  e.progress = valid ? (e.progress || 0) + dt : 0
  if (e.progress >= e.seconds) next(g, owner, e)
}
