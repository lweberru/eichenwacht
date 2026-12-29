import { species } from './depths.js'
import { skillValue } from './progression.js'
import { mounts } from './mounts.js'
export const tameMs = 5000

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
  mistfox: 33, starstag: 48, moonhorn: 61, embermane: 70,
}
export function odds(p, type) {
  const v = species[type]
  const level = skillValue(p, 'tame')
  if (!v?.tame || level < (v.need || 0)) return 0
  // Skilled handlers still have to reckon with the wildest species.
  const challenge = difficulty[type]
  const entry = 40 - Math.floor(challenge * 0.75)
  const ceiling = 90 - Math.floor(challenge * 0.25)
  return Math.min(ceiling, Math.max(6, entry + Math.floor(level * 0.74)))
}
export const canKeep = (p, type) => (mounts[type] ? !p.steeds.includes(type) : p.pets.length < 6)
