// Read the GitHub checklist without changing it. Boss variants share a type ID
// with their base species, so match both the displayed name and the type.
import { key, report } from './checklist.mjs'
import { species } from '../../client/depths.js'
import { bosses } from '../../client/finds.js'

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

report(4, catalog)
