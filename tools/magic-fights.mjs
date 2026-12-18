import { series, summary } from './balance.mjs'
import { profile } from './arena.mjs'

// Run the same script and arena against both releases. Optional arguments:
// number of fights per match, matchup filter (regexp), random seed.
const matches = []
const loadout = (rank, role) => ({
  ...profile(rank, role),
  stats: rank <= 25 ? 25 + Math.floor(rank / 3) : rank,
})
for (const n of [0, 10, 25, 50, 75, 100]) {
  const magic = loadout(n, 'magic')
  for (const role of ['blade', 'archery']) {
    matches.push({ id: n + '-' + role, party: [magic, loadout(n, role)], pots: n <= 25 ? 1 : 2 })
  }
  if (n >= 25) matches.push({ id: n + '-staff', party: [magic, { ...magic, staffOnly: true }] })
  if (n >= 75)
    for (const role of ['blade', 'archery'])
      matches.push({ id: n + '-meteor-' + role, party: [magic, loadout(n, role)], finisher: true })
  if (n >= 75) matches.push({ id: n + '-firewall', party: [magic, loadout(n, 'archery')], field: true })
  if (n >= 75)
    matches.push({ id: n + '-stationary', party: [magic, loadout(n, 'blade')], mobile: false })
}
// Do both mages survive long enough to exhaust ingredients?
for (const n of [75, 100]) {
  const magic = { ...loadout(n, 'magic'), reagents: 50 }
  matches.push({ id: n + '-supplies', party: [magic, { ...magic, staffOnly: true }] })
}
for (const n of [50, 75])
  for (const gap of [-5, 5])
    matches.push({
      id: n + '-blade-' + (n + gap),
      party: [loadout(n, 'magic'), loadout(n + gap, 'blade')],
    })
for (const [elite, type, n, size] of [
  ['champion', 'orcChief', 50, 2],
  ['champion', 'dragon', 100, 1],
  ['champion', 'orcChief', 50, 1],
  ['champion', 'dragon', 75, 1],
  ['champion', 'dragon', 50, 2],
  ['champion', 'dragon', 75, 2],
  ['boss', 'orcChief', 50, 3],
  ['boss', 'orcChief', 75, 3],
  ['boss', 'dragon', 75, 3],
  ['boss', 'dragon', 100, 3],
  ['boss', 'dragon', 75, 4],
  ['boss', 'dragon', 100, 4],
  ['boss', 'dragon', 75, 5],
]) {
  const roles = ['magic', 'blade', 'healer', 'archery', 'blade'].slice(0, size)
  matches.push({
    id: [elite, type, n, size].join('-'),
    elite,
    type,
    party: roles.map((role) => loadout(n, role)),
  })
}
const runs = Number(process.argv[2] || 100)
if (!Number.isSafeInteger(runs) || runs < 2 || runs % 2)
  throw Error('Gerade Anzahl von Kämpfen erwartet.')
for (const m of matches) {
  if (process.argv[3] && !new RegExp(process.argv[3]).test(m.id)) continue
  const results = series({ mobile: true, ...m }, runs, process.argv[4] ?? 'Eichenwacht-Magie')
  const distance = results[0].paths?.map((_, i) =>
    Math.round(results.reduce((sum, r) => sum + r.paths[i], 0) / runs),
  )
  console.log(JSON.stringify({ id: m.id, ...summary(results), distance }))
}
