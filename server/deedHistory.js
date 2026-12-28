import { floors, species } from '../client/depths.js'
import { bosses } from '../client/finds.js'
import { gear } from '../client/gear.js'
import { catalog } from '../client/martialEconomy.js'
import { deedGoals } from '../client/distinctions.js'

// Closed catalogues. Never import names, possessions, rewards or dates from a backup.
export const kinds = {
  floors: floors.map(f => String(f.x)),
  vaults: floors.filter(f => f.vault).map(f => String(f.x)),
  tamed: Object.keys(species).filter(k => species[k].tame),
  bosses: Object.keys(bosses),
  legendary: Object.keys(gear).filter(k => gear[k].tier >= 4 && !gear[k].stone),
  plants: ['nettle','sunleaf','bell','ember','moss','lotus','lily'],
  recipes: Object.keys(catalog(true).recipes),
}

// Everything in this file predates the first live ledger. Fish caught since then
// are disjoint. The import marker and the ledger share one atomic world save.
export function importDeeds(db, history) {
  if (db.deedHistoryVersion || history?.version !== 1 || !history.entries) return 0
  let updated = 0
  for (const p of Object.values(db.players)) {
    if (p.automated || !Object.hasOwn(history.entries,p.id)) continue
    const row = history.entries[p.id]
    const d = p.deeds || {}
    let changed = false
    for (const [kind,ids] of Object.entries(kinds)) {
      if (!Array.isArray(row?.[kind])) continue
      for (const id of ids) {
        if (!row[kind].includes(id) || Object.hasOwn(d[kind] || {},id)) continue
        ;(d[kind] ??= {})[id] = true
        changed = true
      }
    }
    for (const key of ['fish','solo']) {
      const n = row?.[key]
      if (!Number.isInteger(n) || n <= 0 || n > deedGoals[key] || d[key] >= deedGoals[key]) continue
      if (key === 'solo' && (!Array.isArray(row.vaults) || !row.vaults.some(id => kinds.vaults.includes(id)))) continue
      d[key] = Math.min(deedGoals[key],(d[key] || 0) + n)
      changed = true
    }
    if (!changed) continue
    p.deeds = d
    p.deedRevision = (p.deedRevision || 0) + 1
    updated++
  }
  db.deedHistoryVersion = 1
  return updated
}
