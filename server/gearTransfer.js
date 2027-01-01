import { syncWords } from './runeWords.js'
import { gear, reconcile, runePower } from '../client/gear.js'
import { maxima } from '../client/progression.js'

// The first piece is the one worn/selected. Store only non-default metadata
// for further copies, so combining two stacks never repairs or signs a copy.
const fields = ['wear', 'makers', 'runeMakers']
function records(p, id) {
  const rows = { ...p.gearCopies?.[id] }
  const first = {}
  for (const k of fields) if (p[k]?.[id]) first[k] = p[k][id]
  if (Object.keys(first).length) rows[0] = first
  return rows
}
function save(p, id, rows) {
  for (const k of fields) {
    if (rows[0]?.[k]) (p[k] ??= {})[id] = rows[0][k]
    else if (p[k]) delete p[k][id]
  }
  delete rows[0]
  if (Object.keys(rows).length) (p.gearCopies ??= {})[id] = rows
  else if (p.gearCopies) delete p.gearCopies[id]
}

// Call after changing counts. Market offers hold one item outside a bag.
export function transferDetails(from, to, id, n = 1, dest = id, socket = false, first = socket) {
  if (!Object.hasOwn(gear, id)) return
  const rest = {},
    next = {}
  const old = (to.bag?.[dest] || n) - n
  for (const [i, row] of Object.entries(records(to, dest))) {
    if (+i < old) next[+i + (first ? n : 0)] = row
  }
  for (const [i, row] of Object.entries(records(from, id))) {
    if (+i < n) next[+i + (first ? 0 : old)] = row
    else rest[+i - n] = row
  }
  save(from, id, rest)
  save(to, dest, next)
  if (socket) {
    if (gear[dest].stone && from.skills.inscription >= 100) (to.runeMakers ??= {})[dest] = from.name
    if (!gear[dest].stone && to.runeMakers) delete to.runeMakers[dest]
  }
}

export function updateLoadout(p) {
  reconcile(p)
  clampGearEffects(p)
}

export function clampGearEffects(p) {
  syncWords(p)
  if (p.guardianUntil && !runePower(p, 'guardian')) {
    delete p.guardianUntil
    delete p.guardianHP
  }
  for (const [k, v] of Object.entries(maxima(p))) p[k] = Math.min(p[k], v)
}
