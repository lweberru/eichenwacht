// The same goods and phase rules drive quotes at the counter and on the server.
export const festivalGold = 12
export const festivalMinutes = 5
export const recoveryPlans = {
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
