import { herbs, elixirs } from './arcana.js'

export const searchRadius = level => [20,35,50,75,100,120][Math.floor(level / 20)]
export const uses = id => Object.values(elixirs).filter(e => e.cost[id]).map(e => e.name)
export const flowerColor = id => '#' + herbs[id][1].toString(16).padStart(6,'0')
export const directions = ['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten']

// Only rounded observations travel to the client and to the agent planner.
export function herbHint(clue) {
  const parts = [clue.rich ? 'Dichter Bestand' : clue.several ? 'Mehrere Pflanzen' : 'Kräuterspuren']
  if (clue.species) parts.push(herbs[clue.species][0])
  if (clue.octant != null) parts.push(directions[clue.octant])
  if (clue.band != null) parts.push(clue.band + '–' + (clue.band + 20) + ' m')
  return parts.join(' · ')
}
