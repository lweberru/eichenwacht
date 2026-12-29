import { readFileSync } from 'node:fs'
import { books } from '../../server/battleObservation.js'
const [path, parts] = process.argv.slice(2)
const counts = {},
  seen = new Set(),
  families = new Set()
const checkOnly = process.argv.includes('--evaluate-only')
for (const stage of checkOnly ? ['evaluate'] : ['simulate', 'evaluate']) {
  counts[stage] = {}
  for (let i = 0; i < Number(parts); ++i) {
    const row = JSON.parse(readFileSync(path + '/' + stage + i + '.json'))
    for (const [k, v] of Object.entries(row.results)) {
      const total = (counts[stage][k] ??= {})
      for (const [metric, n] of Object.entries(v)) total[metric] = (total[metric] || 0) + n
    }
    if (stage === 'simulate') {
      row.seen.forEach((id) => seen.add(id))
      row.families.forEach((id) => families.add(id))
    }
  }
}
const missing = checkOnly
  ? null
  : Object.values(books)
      .flat()
      .filter((id) => !seen.has(id))
const warnings = []
for (const caseName of ['solo', 'group', 'champion']) {
  const net = counts.evaluate['net-' + caseName],
    teacher = counts.evaluate['teacher-' + caseName]
  if (!net?.n || net.n !== teacher.n) throw Error('Unvollständige Prüfung')
  if (net.deaths > teacher.deaths) warnings.push(caseName + ' · mehr Todesfälle')
  if (net.rejected) warnings.push(caseName + ' · zurückgewiesene Aktionen')
  if (Math.abs(net.won - teacher.won) / net.n > 0.1)
    warnings.push(caseName + ' · deutlicher Stärkeunterschied')
}
if (missing?.length) warnings.push('Buch unvollständig')
if (counts.evaluate['passive-champion']) {
  for (const key of ['soloMage', 'group', 'champion']) {
    const active = counts.evaluate['net-' + key],
      passive = counts.evaluate['passive-' + key]
    if (!active?.n || active.n !== passive?.n || passive.meditations)
      throw Error('Meditationskontrolle fehlt')
    if (active.deaths > passive.deaths || active.won < passive.won)
      warnings.push(key + ' · Nachteil mit Meditation')
  }
}
console.log(
  JSON.stringify({ families: checkOnly ? null : families.size, missing, warnings, ...counts }, null, 2),
)
