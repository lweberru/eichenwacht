import { spells } from './world.js'
import { spellWindup, recoverySeconds } from './combat.js'
import { zonesOfMagic } from './elements.js'
import { pvpFrostMs } from './pvpMagic.js'
import { mastery, actionPower } from './masteries.js'

// Store only overrides. Each world and each running arena owns its revision.
export const knobs = {
  selfHeal: ['Selbstheilung im Duell und in der Liga (%)', 50, 120, 1],
  mana: ['Mana', 1, 100, 1],
  cooldown: ['Pause (s)', 1, 600, 0.1],
  windup: ['Zauberzeit (ms)', 0, 3500, 10],
  duration: ['Dauer (s)', 1, 300, 1],
  damage: ['Schaden je Impuls', 1, 100, 1],
  power: ['Schaden PvE', 1, 180, 1],
  low: ['PvP min', 1, 100, 1],
  high: ['PvP max', 1, 120, 1],
  r: ['Radius / halbe Länge (m)', 1, 10, 0.1],
  width: ['Halbe Tiefe (m)', 0.5, 4, 0.1],
  grow: ['Ausbreitung (ms)', 100, 850, 10],
  slow: ['Bremse PvE (ms)', 100, 5000, 10],
  pvpSlow: ['Bremse PvP (ms)', 100, 3500, 10],
}
export function defaults(id) {
  const s = spells[id],
    field = zonesOfMagic[id]
  const row = { mana: s.mana, cooldown: recoverySeconds[id] }
  if (['lifeflow', 'heal', 'spring'].includes(id)) row.selfHeal = 100
  if (spellWindup[id]) row.windup = spellWindup[id]
  if (s.power) Object.assign(row, { power: s.power, low: s.duel[0], high: s.duel[1] })
  if (s.radius) row.r = s.radius
  const duration =
    { veil: 4, gust: 2, bloodmark: 6, aegis: 12, ward: 20, invisible: 12, disguise: 90 }[id] ?? s.duration
  if (
    duration &&
    [
      'lifeflow',
      'spring',
      'veil',
      'gust',
      'bloodmark',
      'ward',
      'invisible',
      'disguise',
      'light',
      'aegis',
      'portal',
    ].includes(id)
  )
    row.duration = duration
  if (field)
    for (const k of ['duration', 'damage', 'r', 'width', 'grow', 'slow']) if (field[k]) row[k] = field[k]
  if (pvpFrostMs[id]) row.pvpSlow = pvpFrostMs[id]
  return row
}
export function editBalance(rules, { id, revision, values, reset }) {
  if (typeof id !== 'string' || !Object.hasOwn(spells, id) || revision !== (rules.balanceRevision || 0))
    return false
  const base = defaults(id),
    change = {}
  if (!reset) {
    if (!values || typeof values !== 'object' || Object.keys(values).length !== Object.keys(base).length)
      return false
    for (const [k, n] of Object.entries(values)) {
      if (!Object.hasOwn(base, k)) return false
      const [, min, max, step] = knobs[k]
      if (!Number.isFinite(n) || n < min || n > max || Math.abs(n / step - Math.round(n / step)) > 1e-6)
        return false
      if (n !== base[k]) change[k] = n
    }
    if (
      values.low > values.high ||
      (values.duration > 30 && zonesOfMagic[id]?.grow) ||
      (id === 'spring' && values.duration >= values.cooldown) ||
      (id === 'heal' && (values.windup < 580 || values.windup > 2000)) ||
      (['spring', 'chorus'].includes(id) && values.windup < 1050) ||
      (id === 'meteor' && values.windup < 150) ||
      (id === 'trap' && values.r < zonesOfMagic.trap.trigger)
    )
      return false
  }
  const next = { ...rules.spellBalance }
  if (Object.keys(change).length) next[id] = change
  else delete next[id]
  if (['heal', 'spring', 'chorus'].includes(id)) {
    const time = key => next[key]?.windup ?? spellWindup[key]
    if (time('heal') >= Math.min(time('spring'), time('chorus'))) return false
  }
  rules.spellBalance = next
  rules.balanceRevision = revision + 1
  return true
}
export function tuned(p, id, settings = p?.spellBalance) {
  const base = spells[id],
    mod = settings?.[id]
  const save =
    (id === 'burst' && mastery(p, 'flame') >= 50) ||
    (id === 'splinter' && mastery(p, 'frost') >= 50) ||
    (id === 'vortex' && mastery(p, 'storm') >= 25) ||
    (id === 'ward' && mastery(p, 'light') >= 50)
  const power = actionPower(p, id)
  if (!mod && !save && power === 1) return base
  const result = { ...base, ...mod, mana: Math.max(1, (mod?.mana ?? base.mana) - (save ? 2 : 0)) }
  // Snapshot the bonus on cast. Keep the original damage for admin edits and PvP curves.
  if (base.power && power !== 1) result.schoolPower = power
  if (base.duel) result.duel = [mod?.low ?? base.duel[0], mod?.high ?? base.duel[1]]
  if (base.radius) result.radius = mod?.r ?? base.radius
  return result
}
export function zone(p, id, settings = p?.spellBalance) {
  const base = zonesOfMagic[id]
  if (!base) return
  const mod = settings?.[id],
    frost = mastery(p, 'frost')
  const extra = id === 'frostfield' && frost >= 25 ? 0.3 : 0
  const slow = id === 'hail' && frost >= 75 ? 150 : 0
  return {
    ...base,
    ...mod,
    r: (mod?.r ?? base.r) + extra,
    slow: (mod?.slow ?? base.slow ?? 0) + slow,
    pvpSlow: (mod?.pvpSlow ?? pvpFrostMs[id] ?? 0) + slow,
    schoolPower: actionPower(p, id),
    openingBonus: id === 'firewall' && mastery(p, 'flame') >= 25 ? 1.05 : 1,
  }
}
export function balanceForms(rules) {
  const groups = Object.entries(spells).map(([id, s]) => {
    const mod = rules.spellBalance?.[id],
      row = { ...defaults(id), ...mod }
    return (
      '<details><summary>' +
      s.name +
      (mod ? ' ✦' : '') +
      ' · ' +
      row.mana +
      ' MP · ' +
      row.cooldown +
      ' s</summary>' +
      '<form class="magic-balance" data-id="' +
      id +
      '" data-revision="' +
      (rules.balanceRevision || 0) +
      '"><div class="options admin-rules">' +
      Object.entries(row)
        .map(([k, n]) => {
          const [name, min, max, step] = knobs[k]
          return (
            '<label>' +
            name +
            ' <input required type="number" name="' +
            k +
            '" min="' +
            min +
            '" max="' +
            max +
            '" step="' +
            step +
            '" value="' +
            n +
            '"></label>'
          )
        })
        .join('') +
      '</div><button type="submit">Speichern</button> <button type="submit" formnovalidate data-reset="1">Standardwerte</button></form></details>'
    )
  })
  return (
    '<details id="magic-settings"><summary>Zauberwerte · ' +
    (rules.balanceRevision || 0) +
    '</summary><p>Gilt ab dem nächsten Einsatz. Laufende Arenen und Felder bleiben unverändert. ✦ Geändert</p>' +
    groups.join('') +
    '</details>'
  )
}
