// Read the GitHub checklist without changing it. Boss variants share a type ID
// with their base species, so match both the displayed name and the type.
import { readFileSync } from 'node:fs'
import { species } from '../../client/depths.js'
import { bosses } from '../../client/finds.js'

const doc = readFileSync(new URL('../../docs/3D-AUSBAU.md', import.meta.url), 'utf8')
const phase = doc.split(/^## Phase 4\b/m)[1]?.split(/^## /m)[0]
if (!phase) throw new Error('Phase 4 fehlt in docs/3D-AUSBAU.md')

const key = (name, type) => name + ' (' + type + ')'
const catalog = new Map()
for (const [type, s] of Object.entries(species)) {
  const group = s.pace ? 'Reittiere' : s.dmg > 0 ? 'Kampffähige Kreaturen' : 'Friedliche Wildtiere'
  catalog.set(key(s.name, type), { group })
}
// Farm animals and the shared champion appearance have no entry in species.
catalog.set(key('Kuh', 'cow'), { group: 'Hoftiere' })
catalog.set(key('Schwein', 'pig'), { group: 'Hoftiere' })
catalog.set(key('Champion-Darstellung', 'champion'), { group: 'Champions' })
for (const [type, name] of Object.entries(bosses)) {
  catalog.set(key(name, type), { group: 'Weltbosse', base: key(species[type].name, type) })
}

const errors = []
for (const line of phase.split('\n')) {
  if (!line.startsWith('- [')) continue
  const match = line.match(/^- \[([ xX])\] \*\*(.+?)\*\* \(\x60([^\x60]+)\x60\)(.*)$/)
  if (!match) {
    errors.push('Unbekanntes Format · ' + line)
    continue
  }
  const [, checked, name, type, notes] = match
  const id = key(name, type)
  const entry = catalog.get(id)
  if (!entry) errors.push('Unbekannt · ' + id)
  else if (entry.status) errors.push('Doppelt · ' + id)
  else {
    const stage = notes.match(/\*\*(In Arbeit|Modell|Im Test|Live)\*\*/)?.[1]
    entry.status = checked === ' ' ? stage || 'Offen' : 'Live'
    if (stage && (stage === 'Live') !== (checked !== ' ')) {
      errors.push('Haken und Status widersprechen sich · ' + id)
    }
  }
}

for (const [id, entry] of catalog) {
  if (!entry.status) errors.push('Fehlt · ' + id)
  if (entry.status === 'Live' && entry.base && catalog.get(entry.base)?.status !== 'Live') {
    errors.push('Grundart noch offen · ' + id + ' benötigt ' + entry.base)
  }
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  const entries = [...catalog.values()]
  const live = (items) => items.filter((item) => item.status === 'Live').length
  console.log('Phase 4 · ' + live(entries) + '/' + entries.length + ' Prüfpunkte live')
  for (const group of new Set(entries.map((entry) => entry.group))) {
    const items = entries.filter((item) => item.group === group)
    console.log('  ' + group + ' · ' + live(items) + '/' + items.length)
  }
  for (const [id, entry] of catalog) {
    if (entry.status !== 'Offen') console.log(entry.status + ' · ' + id)
  }
}
