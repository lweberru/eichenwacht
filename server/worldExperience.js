// A world-local, exponentially discounted estimate of recent encounters.
// No episode log, accounts, coordinates, player examples or training service.
import { landscapeName } from '../client/land.js'
import { depthAt } from '../client/depths.js'
import { maxima } from '../client/progression.js'
import { dist, safe } from '../client/world.js'
import { familyOf } from './monsterTraits.js'
import { recentDays, updateDays, roadMemory } from './worldHistory.js'

const halfLife = 36 * 3600000
const contact = 15000
const modes = ['off', 'observe', 'active']
const neutral = Object.freeze({ caution: 0, solidarity: 0, distance: 0 })
const habitat = (m) => landscapeName(m.base ?? m)
const fresh = (at, now) => 2 ** (-Math.max(0, now - at) / halfLife)
const eligible = (m) =>
  m &&
  !m.name &&
  !m.elite &&
  !m.eventId &&
  !m.ambush &&
  !m.practice &&
  !m.holding &&
  !m.owner &&
  !m.pet &&
  !m.anger &&
  !m.tamer &&
  !m.instance &&
  m.type !== 'guard' &&
  m.type !== 'dummy' &&
  !depthAt(m) &&
  familyOf(m.type)
const keyFor = (m) => habitat(m) + '/' + familyOf(m.type)
const clamp = (v) => Math.max(-1, Math.min(1, v))

// A neutral prior prevents any single fight from defining a region. The previous
// evidence loses weight both with elapsed time and with new observations.
function add(entry, sample, now) {
  const prior = entry ? 0.86 * fresh(entry.at, now) : 0
  return { at: now, weight: 1 + (entry?.weight || 0) * prior, sum: sample + (entry?.sum || 0) * prior }
}
function estimate(entry, now) {
  if (!entry || !Number.isFinite(entry.at) || !Number.isFinite(entry.sum) || !Number.isFinite(entry.weight))
    return 0
  const factor = fresh(entry.at, now)
  const n = entry.weight * factor
  if (n < 2) return 0
  return clamp((entry.sum * factor) / (n + 2)) * Math.min(1, n - 2)
}
function values(record, now) {
  if (!record) return neutral
  return {
    caution: estimate(record.harm, now),
    solidarity: estimate(record.aid, now),
    distance: estimate(record.range, now),
  }
}

export function worldExperience(g, initialMode) {
  let encounters = new WeakMap(),
    wounded = new WeakMap()
  const records = new Map()
  const byRegion = new Map()
  function index(row) {
    const name = row.key.split('/')[0]
    if (!byRegion.has(name)) byRegion.set(name, new Map())
    byRegion.get(name).set(row.key, row)
    records.set(row.key, row)
  }
  const stored = g.db.worldExperience
  const roads = roadMemory(stored?.version === 1 ? stored.roads : null)
  function persist() {
    g.db.worldExperience = { version: 1, rows: [...records.values()], roads: roads.save() }
  }
  if (stored?.version === 1 && Array.isArray(stored.rows)) {
    for (const row of stored.rows.slice(-256)) {
      if (
        typeof row?.key === 'string' &&
        /^[\p{L} -]{1,60}\/[a-z]+$/u.test(row.key) &&
        Number.isSafeInteger(row.count) &&
        row.count > 0 &&
        Number.isFinite(row.at) &&
        [row.harm, row.aid, row.range].every(
          (v) =>
            v == null ||
            (Number.isFinite(v.at) &&
              Number.isFinite(v.weight) &&
              v.weight > 0 &&
              v.weight < 8 &&
              Number.isFinite(v.sum) &&
              Math.abs(v.sum) <= v.weight),
        )
      )
        index(row)
    }
  }
  // A deployment may seed the mode once. A later admin choice always takes precedence.
  if (g.rules.worldLearning == null && modes.includes(initialMode)) {
    g.rules.worldLearning = initialMode
    g.db.settings = { ...g.db.settings, worldLearning: initialMode }
  }
  let mode = modes.includes(g.rules.worldLearning) ? g.rules.worldLearning : 'observe'
  const running = () =>
    mode !== 'off' && !g.arena && g.rules.learnedCombat !== false && g.combatAI?.enabled !== false

  function resetContacts() {
    encounters = new WeakMap()
    wounded = new WeakMap()
  }

  function track(p, m) {
    if (
      !running() ||
      !p?.automated ||
      !eligible(m) ||
      p.room ||
      p.trip ||
      p.jail ||
      safe(p) ||
      p.duelUntil > g.now ||
      g.online.get(p.id)?.match ||
      !g.mobs.includes(m)
    )
      return
    let episode = encounters.get(m)
    if (episode?.done && g.now - episode.last <= contact) return
    if (!episode || g.now - episode.last > contact) {
      episode = { key: keyFor(m), hurt: false, helped: false, far: 0, near: 0 }
      encounters.set(m, episode)
    }
    episode.last = g.now
    return episode
  }

  function finish(m, loss, victim) {
    const e = encounters.get(m)
    if (!loss) encounters.delete(m)
    if (!e || !running() || e.done || g.now - e.last > contact || !eligible(m)) return
    if (loss && (!victim || wounded.get(victim)?.e !== e)) return
    e.done = true
    const old = records.get(e.key)
    // A group of near-simultaneous kills should only contribute one observation.
    if (old && g.now >= old.at && g.now - old.at < 10000) return
    const now = g.now
    const row = {
      key: e.key,
      at: now,
      count: (old?.count || 0) + 1,
      harm: add(old?.harm, loss ? 1 : e.hurt ? 0.4 : -0.35, now),
      aid: e.helped ? add(old?.aid, 1, now) : e.teamWound ? add(old?.aid, -0.3, now) : old?.aid,
      range: e.far + e.near ? add(old?.range, (e.far - e.near) / (e.far + e.near), now) : old?.range,
    }
    row.days = updateDays(old?.days, now, values(row, now))
    records.delete(e.key)
    index(row)
    if (records.size > 256) {
      const oldest = records.keys().next().value
      records.delete(oldest)
      byRegion.get(oldest.split('/')[0]).delete(oldest)
    }
    persist()
  }

  return {
    resetContacts,
    wagon(point, arrived) {
      if (!running()) return
      roads.outcome(point, arrived, g.now)
      persist()
    },
    detours(p, target, courage = 3) {
      if (mode !== 'active' || !running() || !p.automated || depthAt(p)) return []
      return roads.avoid(p, target, courage, g.now)
    },
    switch(next) {
      if (!modes.includes(next)) return false
      mode = next
      resetContacts()
      g.rules.worldLearning = mode
      g.db.settings = { ...g.rules }
      return true
    },
    strike(p, m) {
      const e = track(p, m)
      if (e) e[dist(p, m) > 5 ? 'far' : 'near']++
    },
    wound(p, m) {
      const e = track(p, m)
      if (!e) return
      if (p.hp <= maxima(p).hp * 0.45) e.hurt = true
      if (p.team) e.teamWound = true
      wounded.set(p, { e, at: g.now, team: p.team })
    },
    // Only the effect received by the bot counts. No source, spell or other player state is retained.
    helped(p) {
      const w = wounded.get(p)
      if (running() && w && !w.e.done && w.team && w.team === p.team && g.now - w.at <= 8000)
        w.e.helped = true
    },
    finish,
    read(m) {
      if (mode !== 'active' || !running() || !records.size || !eligible(m)) return neutral
      return values(records.get(keyFor(m)), g.now)
    },
    follow(p, distance) {
      if (mode !== 'active' || !running() || !p.automated || !records.size || safe(p) || depthAt(p))
        return distance
      const area = byRegion.get(landscapeName(p))
      if (!area?.size) return distance
      let pull = 0,
        count = 0
      for (const row of area.values()) {
        const { caution, solidarity } = values(row, g.now)
        if (!caution && !solidarity) continue
        pull += clamp(0.65 * caution + 0.75 * solidarity)
        count++
      }
      return count ? distance - (1.2 * pull) / count : distance
    },
    status() {
      return {
        mode,
        running: running(),
        today: Math.floor(g.now / 86400000),
        roads: roads.status(g.now),
        areas: [...records.values()].reverse().map((row) => ({
          key: row.key,
          count: row.count,
          days: recentDays(row.days, g.now),
          ...values(row, g.now),
        })),
      }
    },
  }
}
