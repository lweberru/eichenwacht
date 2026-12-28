import { deedGoals } from '../client/distinctions.js'
import { guestSong, innPosition, innPrograms } from '../client/innPrograms.js'

// Only authoritative actions call these helpers. One timestamp per catalog entry,
// no identities of other players, no positions and no per-tick history.
function ledger(g,p) {
  if (!g.adventures || g.arena || p.automated || g.db.testProfiles?.[p.id]) return
  return p.deeds ??= {}
}

export function found(g,p,kind,id) {
  const d = ledger(g,p)
  if (!d) return
  const bucket = d[kind] ??= {}
  if (Object.hasOwn(bucket,id)) return
  bucket[id] = g.now
  p.deedRevision = (p.deedRevision || 0) + 1
}

export function advanceDeed(g,p,kind,value = 1) {
  const limit = deedGoals[kind]
  const d = ledger(g,p)
  if (!d || d[kind] >= limit || !(value > 0)) return
  d[kind] = Math.min(limit, (d[kind] || 0) + value)
  if (d[kind] === limit) found(g,p,'goals',kind)
  else p.deedRevision = (p.deedRevision || 0) + 1
}

// Presence during a performance is verifiable even when local audio is muted.
// Sample only in the inn. A visiting band request can use an out-of-town song.
export function trackPerformance(g,s) {
  const p = s.p
  if (s.away || p.room?.kind !== 'inn' || !innPrograms[p.room.station]) {
    delete s.performance
    return
  }
  const station = p.room.station
  const show = g.db.innShows?.[station]
  const pos = innPosition(station,g.now,show)
  const song = innPrograms[station][pos.index] || guestSong(show)
  if (!song || p.deeds?.songs?.[song.id]) return
  const old = s.performance
  const start = g.now - Math.round(pos.time*1000)
  if (old?.song !== song.id || old.station !== station || old.start !== start || g.now - old.last > 2500)
    s.performance = { station, song:song.id, start, since:g.now, last:g.now }
  else {
    old.last = g.now
    if (g.now - old.since >= 10000) found(g,p,'songs',song.id)
  }
}
