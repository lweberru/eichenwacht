import { species } from './depths.js'
import { marketWalk } from './streets.js'
import { settlements, ports, sights } from './provinces.js'
import { mayors } from './council.js'
import { court } from './crown.js'
import { colors, markets, towns, landmarks, names, recipes, dist } from './world.js'

// The same definitions drive the journal, server contracts and model context.
export const patrons = [
  ['mira', 'Mira', 'Müllerin', 'Lichtfurt', 'Westmühle', ['wood', 'herb', 'bread']],
  ['jorik', 'Jorik', 'Torwächter', 'Frostwacht', 'Frosttor', ['ore', 'potion', 'wood']],
  ['nele', 'Nele', 'Leuchtfeuerhüterin', 'Dornhafen', 'Feuer von Dornhafen', ['fish', 'wood', 'bread']],
  ['ida', 'Ida', 'Kräuterkundige', 'Goldhain', 'Goldmühle', ['potion', 'herb', 'fish']],
  ['brann', 'Brann', 'Schlosser', 'Falkenfels', 'Adlertor', ['lockpick', 'ore', 'wood']],
  ['tilda', 'Tilda', 'Archivarin', 'Lichtfurt', 'Steinkreis von Silberhang', ['lockpick', 'potion', 'wood']],
  ['arvo', 'Arvo', 'Glockengießer', 'Frostwacht', 'Eisstatue der Nordwacht', ['ore', 'herb', 'bread']],
  ['senn', 'Senn', 'Fährmann', 'Dornhafen', 'Schiffswrack am Südkap', ['fish', 'potion', 'wood']],
  ['lene', 'Lene', 'Papiermacherin', 'Goldhain', 'Sonnenuhr der Steppe', ['herb', 'wood', 'bread']],
  ['alrik', 'Alrik', 'Zaubermeister', 'Lichtfurt', 'Schrein der alten Eiche', ['herb', 'potion', 'bread']],
  ['kuno', 'Kuno', 'Bote', 'Falkenfels', 'Klippenmonolith', ['bread', 'fish', 'lockpick']],
].map(([id, name, job, city, place, items], i) => {
  const t = towns.find((t) => t.name === city)
  const walk = marketWalk(t, id === 'alrik' ? 2 : i < 5 ? 0 : 1)
  return {
    id,
    name,
    job,
    city,
    items,
    color: i < 5 ? i : (i + 2) % 5,
    x: walk.x,
    z: walk.z,
    walkRadius: walk.radius,
    site: landmarks.find((o) => o.title === place),
  }
})

// The outer settlements have their own residents. Their short walks are
// relative to the village or harbour, just off the through road.
for (const [town, id, name, job, place, items, dx, dz, color] of [
  [settlements[5], 'silja', 'Silja', 'Brückenbauerin', 'Die singende Esche', ['wood','herb','bread'], -5, 4, 2],
  [settlements[6], 'levin', 'Levin', 'Quellhüter', 'Bärenpfad', ['herb','potion','wood'], -3, 6, 3],
  [ports[1], 'yrsa', 'Yrsa', 'Netzflickerin', 'Klippenmonolith', ['fish','lockpick','wood'], -5, 4, 1],
  [ports[2], 'samir', 'Samir', 'Hafenapotheker', 'Südwacht', ['potion','herb','fish'], -5, 4, 4],
  [ports[3], 'ivar', 'Ivar', 'Feuerwart', 'Walknochen', ['wood','ore','fish'], -5, 4, 0],
]) {
  patrons.push({ id, name, job, city: town.name, items, color, x: town.x + dx, z: town.z + dz,
    walkRadius: 0.8, site: [...landmarks, ...sights].find(o => o.title === place) })
}

export const traders = [
  ['hanne', 'Hanne', 'Kornhändlerin'],
  ['oda', 'Oda', 'Erzhändlerin'],
  ['tamo', 'Tamo', 'Schiffsausrüster'],
  ['pera', 'Pera', 'Gewürzhändlerin'],
  ['vale', 'Vale', 'Pfandleiher'],
  ['ilka', 'Ilka', 'Holzhändlerin'],
  ['bent', 'Bent', 'Salzhändler'],
].map(([id, name, job], i) => ({
  id,
  name,
  job,
  city: settlements[i].name,
  color: i % colors.length,
  market: markets[i],
  x: markets[i].x,
  z: markets[i].z + 2.29,
}))
export const residents = [...patrons, ...traders, ...court, ...mayors]

// Compare the distance to the edge of a trunk or vein, not its centre.
// A stray animal or a distant combat target must not cover an available tool.
const shore = { type: 'fish', id: 'fish' }
export function nearbyAction(inReach, player, focus, atWater = false, work, isTurnIn) {
  if (atWater && work?.kind === 'fish') return shore
  const unfinished = work && inReach.find((o) => o.id === work.id && !o.burning)
  if (unfinished) return unfinished
  const priority = (o) => {
    if (o.id === focus && !species[o.type]?.dmg) return 0
    if (isTurnIn?.(o)) return 0.5
    if (
      o.burning ||
      [
        'venue',
        'hall',
        'seat',
        'sign',
        'relic',
        'counter',
        'stool',
        'patron',
        'palace',
        'tailor',
        'evidence',
        'house',
        'exit',
        'farm',
        'encounter',
        'npc',
        'stall',
        'loot',
        'seal',
        'portal',
        'shrine',
        'inscription',
        'cellGate',
        'rescueOrder',
        'reliquary',
        'captive',
      ].includes(o.type)
    )
      return 1
    if (['tree', 'rock', 'herb'].includes(o.type)) return 2
    if (o.type === 'fish') return 3
    return species[o.type] ? 5 : 4
  }
  let best = atWater ? shore : undefined,
    value = atWater ? 3 : Infinity,
    distance = Infinity
  for (const node of inReach) {
    const score = priority(node),
      d = dist(node, player) - (node.r || 0)
    if (score < value || (score === value && d < distance)) {
      best = node
      value = score
      distance = d
    }
  }
  return best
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
  fish: [2, 'Wirf am Ufer aus und tippe bei jedem Biss auf Einholen.', 'Ein Fang für die Wache'],
  herb: [
    2,
    'Prüfe violette Blüten und pflücke Sternkraut. Nur brauchbare Kräuter zählen.',
    'Unter dem Sternenlicht',
  ],
  potion: [1, 'Braue im Handwerk einen Heiltrank.', 'Für die Verwundeten'],
  bread: [1, 'Backe im Handwerk am Lagerfeuer oder Hausofen ein Brot.', 'Ein warmer Laib'],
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
  q.scene ? !!q.scene.done : (!q.count || (q.done >= q.count &&
  (bag[q.item] || 0) >= q.count)) &&
  (!q.visit || q.visited) &&
  (!q.hunt || q.hunt.kills >= q.hunt.count)
export function direction(p, o, coordinates = true) {
  const metres = Math.round(dist(p, o))
  const heading = ['O', 'SO', 'S', 'SW', 'W', 'NW', 'N', 'NO'][
    (8 + Math.round((Math.atan2(o.z - p.z, o.x - p.x) * 4) / Math.PI)) % 8
  ]
  const text = metres > 2 ? heading + ' · ' + metres + ' m' : 'In der Nähe'
  if (!coordinates) return text
  return text + '  (' + Math.round(o.x) + ' / ' + Math.round(o.z) + ')'
}
