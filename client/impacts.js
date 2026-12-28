// The same goods and phase rules drive quotes at the counter and on the server.
export const festivalGold = 12
export const festivalMinutes = 5
export const recoveryPlans = {
  wolves:['Die Nacht der Wölfe','bread','wood',4],
  robbers:['Der Schatz der Räuber','ore','resin',3],
  brood:['Die Brut der Spinnenkönigin','potion','herb',3],
  pirates:['Die schwarzen Segel','fish','wood',4],
  plague:['Die Seuche von Eichenwacht','herb','potion',1],
  rift:['Der Riss zur Unterwelt','shard','ore',3],
  winter:['Der ewige Winter','wood','resin',3],
  walls:['Die Belagerung','ore','wood',5],
  bloodmoon:['Die Blutmondnacht','potion','dew',2],
  triad:['Das Erwachen der drei Drachen','shard','ore',4],
  orcs:    ['Überfall auf den Handelsweg', 'bread', 'wood', 4],
  dragons: ['Drachenbrand', 'potion', 'ore', 3],
  frost:   ['Wintereinbruch', 'wood', 'resin', 3],
  ghosts:  ['Fieber im Nebel', 'herb', 'potion', 1],
  siege:   ['Zerstörte Brücke', 'fish', 'wood', 5],
  arson:   ['Rauch in der Mine', 'ore', 'dew', 3],
  stars:   ['Splitter auf dem Handelsweg', 'shard', 'herb', 3],
}
export function localPrice(item, city, impacts, base) {
  const local = impacts?.find(r => r.city === city && recoveryPlans[r.kind]?.[1] === item)
  if (!local) return base
  // Round toward zero. At most ten percent, even for one cheap item.
  if (local.stage === 'fest') return base - Math.floor(base / 10)
  return ['shortage','build'].includes(local.stage) ? base + Math.floor(base / 10) : base
}
