import { court } from './crown.js'
import { markets, towns, landmarks, names, recipes, dist } from './world.js'

// The same definitions drive the journal, server contracts and model context.
export const patrons = [
  ['mira', 'Mira', 'Müllerin', 'Lichtfurt', 'Westmühle', ['wood', 'herb', 'bread']],
  ['jorik', 'Jorik', 'Torwächter', 'Frostwacht', 'Frosttor', ['ore', 'potion', 'wood']],
  ['nele', 'Nele', 'Leuchtfeuerhüterin', 'Dornhafen', 'Feuer von Dornhafen', ['fish', 'wood', 'bread']],
  ['ida', 'Ida', 'Kräuterkundige', 'Goldhain', 'Goldmühle', ['potion', 'herb', 'fish']],
  ['brann', 'Brann', 'Schlosser', 'Falkenfels', 'Adlertor', ['lockpick', 'ore', 'wood']],
  ['tilda', 'Tilda', 'Archivarin', 'Lichtfurt', 'Westmühle', ['lockpick', 'potion', 'wood']],
  ['arvo', 'Arvo', 'Glockengießer', 'Frostwacht', 'Frosttor', ['ore', 'herb', 'bread']],
  ['senn', 'Senn', 'Fährmann', 'Dornhafen', 'Feuer von Dornhafen', ['fish', 'potion', 'wood']],
  ['lene', 'Lene', 'Papiermacherin', 'Goldhain', 'Goldmühle', ['herb', 'wood', 'bread']],
  ['alrik', 'Alrik', 'Zaubermeister', 'Lichtfurt', 'Westmühle', ['herb', 'potion', 'bread']],
  ['kuno', 'Kuno', 'Bote', 'Falkenfels', 'Adlertor', ['bread', 'fish', 'lockpick']],
].map(([id, name, job, city, place, items], i) => {
  const t = towns.find((t) => t.name === city)
  return {
    id,
    name,
    job,
    city,
    items,
    color: i < 5 ? i : (i + 2) % 5,
    x: id === 'alrik' ? -4.3 : t.x + (i < 5 ? 2.25 : -3),
    z: id === 'alrik' ? 1.3 : t.z + (i < 5 ? 0 : 5),
    site: landmarks.find((o) => o.title === place),
  }
})

export const traders = [
  ['hanne', 'Hanne', 'Kornhändlerin'],
  ['oda', 'Oda', 'Erzhändlerin'],
  ['tamo', 'Tamo', 'Schiffsausrüster'],
  ['pera', 'Pera', 'Gewürzhändlerin'],
  ['vale', 'Vale', 'Pfandleiher'],
].map(([id, name, job], i) => ({ id, name, job, city: towns[i].name, market: markets[i] }))
export const residents = [...patrons, ...traders, ...court]

// An animal wandering past the square must not change the action under a finger.
export function nearbyAction(inReach, player, focus) {
  const priority = (o) =>
    o.id === focus
      ? 0
      : o.burning ||
          ['palace', 'tailor', 'evidence', 'house', 'exit'].includes(o.type) ||
          o.type === 'farm' ||
          o.type === 'npc' ||
          o.type === 'stall'
        ? 1
        : 2
  return inReach.sort((a, b) => priority(a) - priority(b) || dist(a, player) - dist(b, player))[0]
}
export const supplies = {
  wood: [
    4,
    'Fälle einen Baum mit 2 bis 5 Hieben. Wähle dafür wiederholt die Axt am Baum.',
    'Balken für den Winter',
  ],
  ore: [
    3,
    'Nutze an einer Eisenader die Spitzhacke, bis das Erz im Gepäck ist.',
    'Eisen für den Wiederaufbau',
  ],
  fish: [2, 'Angle am Ufer.', 'Ein Fang für die Wache'],
  herb: [2, 'Sammle Sternkraut an den violetten Blüten.', 'Unter dem Sternenlicht'],
  potion: [1, 'Braue im Handwerk einen Heiltrank.', 'Für die Verwundeten'],
  bread: [1, 'Backe im Handwerk ein Brot.', 'Ein warmer Laib'],
  lockpick: [2, 'Stelle im Handwerk Dietriche her.', 'Ein klemmendes Schloss'],
}
export const describe = (items) =>
  Object.entries(items)
    .map(([k, n]) => n + ' × ' + names[k])
    .join(' · ')
export function taskHint(item) {
  const recipe = recipes[item]
  return supplies[item][1] + (recipe ? ' Zutaten mitbringen – ' + describe(recipe.cost) + '.' : '')
}
export const readyForReward = (q, bag) =>
  q.done >= q.count && (bag[q.item] || 0) >= q.count && (!q.visit || q.visited)
export function direction(p, o, coordinates = true) {
  const metres = Math.round(dist(p, o))
  const heading = ['O', 'SO', 'S', 'SW', 'W', 'NW', 'N', 'NO'][
    (8 + Math.round((Math.atan2(o.z - p.z, o.x - p.x) * 4) / Math.PI)) % 8
  ]
  const text = metres > 2 ? heading + ' · ' + metres + ' m' : 'In der Nähe'
  if (!coordinates) return text
  return text + '  (' + Math.round(o.x) + ' / ' + Math.round(o.z) + ')'
}
