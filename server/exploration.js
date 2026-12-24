import {
  blockIndex,
  dayMs,
  expandMap,
  chartFor,
  indexAt,
  seen,
  visibility,
} from '../client/exploration.js'
import { floorAt, sight } from '../client/depths.js'

export function upgradeMaps(db) {
  for (const planes of Object.values(db.atlases || {})) {
    if (planes[0]?.length === 5400)
      planes[0] = Buffer.from(expandMap(Buffer.from(planes[0], 'base64'))).toString('base64')
  }
}
// Store one bitmap per character and plane, outside the 20 Hz player payload.
// Send a complete plane on entry, changes and periodically to recover skipped frames.
export function explore(game, s) {
  const { p } = s
  // The test map is drawn locally. Never merge test trips or the boosted map radius
  // into the permanent atlas. Force a normal survey when the test ends.
  if (p.room || game.db.testProfiles?.[p.id]) {
    delete s.chart
    return
  }
  const chart = chartFor(p)
  const { size, cell, dungeon, zone } = chart
  const radius = Math.floor(visibility(p, game.now))
  const day = Math.floor(game.now / dayMs)
  const key = indexAt(chart, p.x, p.z) + ':' + radius + ':' + day
  const enter = s.chart?.zone !== zone
  if (enter) {
    const maps = (game.db.atlases ??= {})
    const saved = (maps[p.id] ??= {})
    let bits = saved[zone]
      ? Buffer.from(saved[zone], 'base64')
      : Buffer.alloc(Math.ceil((size * size) / 8))
    const visits = (game.db.visits ??= {})
    const planes = (visits[p.id] ??= {})
    const dates = (planes[zone] ??= { since: day })
    // Enlarge a legacy 80 m survey only when the character returns.
    if (dungeon && bits.length === 800) {
      bits = Buffer.from(expandMap(bits))
      const old = { ...dates }
      const offset = (size - 80) / 2
      for (const key of Object.keys(old)) if (/^\d+$/.test(key)) delete dates[key]
      for (let i = 0; i < 64; i++)
        if (old[i] != null) dates[blockIndex(chart, (i % 8) * 10 + offset, Math.floor(i / 8) * 10 + offset)] = old[i]
    }
    s.chart = { zone, bits, saved, dates }
  }
  const a = s.chart
  let changed = enter
  if (a.key !== key) {
    a.key = key
    for (
      let z = Math.floor((p.z - chart.top - radius) / cell);
      z <= (p.z - chart.top + radius) / cell;
      z++
    ) {
      for (
        let x = Math.floor((p.x - chart.left - radius) / cell);
        x <= (p.x - chart.left + radius) / cell;
        x++
      ) {
        const target = { x: chart.left + (x + 0.5) * cell, z: chart.top + (z + 0.5) * cell }
        const i = indexAt(chart, target.x, target.z)
        if (i < 0 || Math.hypot(target.x - p.x, target.z - p.z) > radius) continue
        if (dungeon && (!floorAt(dungeon, target.x, target.z) || !sight(p, target))) continue
        const block = blockIndex(chart, x, z)
        if ((a.dates[block] ?? a.dates.since) !== day) {
          a.dates[block] = day
          changed = true
        }
        if (seen(a.bits, i)) continue
        a.bits[i >> 3] |= 1 << (i & 7)
        changed = true
      }
    }
  }
  if (changed) a.saved[zone] = a.bits.toString('base64')
  if (changed || game.now >= a.refresh) {
    a.refresh = game.now + 15000
    return { zone, mask: a.saved[zone], day, dates: a.dates }
  }
}
