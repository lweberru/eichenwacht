import { dist } from '../client/world.js'
import { landscapeName } from '../client/land.js'

// UTC buckets hold the last observed tendencies of each day, not player actions.
const day = 86400000
const dayOf = (now) => Math.floor(now / day)

export function recentDays(days, now) {
  const end = dayOf(now)
  if (!Array.isArray(days)) return []
  return days
    .slice(-7)
    .filter(
      (d) =>
        Array.isArray(d) &&
        d.length === 4 &&
        Number.isSafeInteger(d[0]) &&
        d[0] <= end &&
        d[0] > end - 7 &&
        d.slice(1).every((n) => Number.isInteger(n) && Math.abs(n) <= 100),
    )
}

export function updateDays(days, now, { caution, solidarity, distance }) {
  const today = dayOf(now)
  const snapshots = recentDays(days, now).filter((d) => d[0] !== today)
  snapshots.push([today, ...[caution, solidarity, distance].map((n) => Math.round(n * 100))])
  return snapshots
}

// Only a public wagon's outcome and approximate ambush site are kept.
// No travel trace or individual character appears in the road memory.
const limit = 48
const residual = (r, now) => r.risk * 2 ** (-Math.max(0, now - r.at) / (3 * day))
const grid = (v) => Math.round(v / 8) * 8

export function roadMemory(stored) {
  const roads = new Map()
  function remember(r) {
    const key = r.x + ',' + r.z
    roads.delete(key)
    roads.set(key, r)
    if (roads.size > limit) roads.delete(roads.keys().next().value)
  }
  if (Array.isArray(stored))
    for (const r of stored.slice(-limit)) {
      if (
        r &&
        [r.x, r.z].every((v) => Number.isInteger(v) && Math.abs(v) <= 2048 && v % 8 === 0) &&
        Number.isFinite(r.at) &&
        Number.isFinite(r.risk) &&
        r.risk >= 0 &&
        r.risk <= 1 &&
        Number.isSafeInteger(r.arrived) &&
        r.arrived >= 0 &&
        Number.isSafeInteger(r.lost) &&
        r.lost >= 0
      )
        remember(r)
    }
  return {
    outcome(point, arrived, now) {
      const x = grid(point.x),
        z = grid(point.z)
      const prev = roads.get(x + ',' + z)
      const risk = prev ? residual(prev, now) : 0
      remember({
        x,
        z,
        at: now,
        risk: arrived ? Math.max(0, risk - 0.36) : Math.min(1, risk + 0.7),
        arrived: (prev?.arrived || 0) + Number(arrived),
        lost: (prev?.lost || 0) + Number(!arrived),
      })
    },
    save: () => [...roads.values()],
    avoid(p, target, courage, now) {
      const nearby = []
      for (const row of roads.values()) {
        if (Math.abs(row.x - p.x) > 30 || Math.abs(row.z - p.z) > 30 || dist(row, target) < 12) continue
        const risk = residual(row, now)
        if (risk < 0.08 * courage) continue
        nearby.push({
          x: row.x,
          z: row.z,
          radius: 4 + 6 * risk - 0.45 * courage,
          cost: 1 + risk * (2.5 - 0.23 * courage),
        })
      }
      return nearby
    },
    status(now) {
      return [...roads.values()]
        .reverse()
        .slice(0, 6)
        .map((row) => ({
          region: landscapeName(row),
          x: row.x,
          z: row.z,
          arrived: row.arrived,
          lost: row.lost,
          risk: residual(row, now),
        }))
    },
  }
}
