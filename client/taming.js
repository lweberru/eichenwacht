import { species } from './depths.js'
import { skillValue } from './progression.js'
import { mounts } from './mounts.js'
const difficulty = {
  hare: 0,
  fox: 3,
  stag: 10,
  owl: 17,
  boar: 21,
  wolf: 26,
  wyrm: 48,
  pinto: 19,
  dun: 34,
  frostmare: 55,
}
export function odds(p, type) {
  const v = species[type]
  const level = skillValue(p, 'tame')
  if (!v?.tame || level < (v.need || 0)) return 0
  return Math.min(98, Math.max(8, Math.floor(58 + level * 1.12 - difficulty[type])))
}
export const canKeep = (p, type) => (mounts[type] ? !p.steeds.includes(type) : p.pets.length < 6)
