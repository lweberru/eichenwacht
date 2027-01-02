// Event enemies disappear between waves. Keep only battle totals and awarded
// items with the active event, so reconnecting or restarting never pays twice.
export function eventRow(e, id) {
  const rows = e.recap ??= {}
  return rows[id] ??= { dealt: 0, taken: 0, healed: 0, goals: 0, items: {} }
}

export function recordEvent(g, m, id, key, amount) {
  if (!m.eventId) return
  const e = g.events?.data.active
  if (e?.id === m.eventId) eventRow(e, id)[key] += amount
}

export function eventLoot(e, id, items) {
  const bag = eventRow(e, id).items
  for (const [key, count] of Object.entries(items)) bag[key] = (bag[key] || 0) + count
}

// A private receipt, independent of the voluntary detailed team report.
// No inventories, identifiers, positions or loot of other characters go over the wire.
export function victory(g, kind, title, participants) {
  if (g.arena || !participants.length) return
  const rows = participants.map(({p, stats}) => ({
    name: p.name, ai: p.automated || undefined,
    dealt: Math.round(stats?.dealt || 0), taken: Math.round(stats?.taken || 0),
    healed: Math.round(stats?.healed || 0), goals: stats?.goals || 0,
  }))
  const order = rows.map((_, i) => i)
  const score = i => rows[i].dealt + rows[i].taken + rows[i].healed
  order.sort((a,b) => score(b) - score(a))
  for (const [i, {p, items, lastHit}] of participants.entries()) {
    const s = g.online.get(p.id)
    if (!s || p.automated || s.match) continue
    const party = [rows[i]]
    // Always include yourself first, then your own team before other groups.
    if (p.team) for (const j of order) {
      if (party.length >= 5) break
      if (j !== i && participants[j].p.team === p.team) party.push(rows[j])
    }
    for (const j of order) {
      if (party.length >= 5) break
      if (!party.includes(rows[j])) party.push(rows[j])
    }
    s.send({ victory: { kind, title, party, more: rows.length - party.length, items, lastHit } })
  }
}
