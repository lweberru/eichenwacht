import { gear } from './gear.js'
import { runeItems } from './runeLore.js'

// Only newly earned drops reach grant(). The feed uses the same thresholds
// and derives names, icons and quality from trusted item IDs.
export const findItem = (id) => runeItems[id] || gear[id]
export const isDiscovery = (id) => runeItems[id]?.tier >= 2 || gear[id]?.tier >= 3
