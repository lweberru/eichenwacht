// The first mount needs no riding experience. Time in the saddle opens the others.
export const mounts = {
  pinto: {
    name: 'Auenschecke',
    habitat: 'orchard',
    pace: 1.55,
    need: 10,
    ride: 0,
    food: 'herb',
    amount: 6,
    spots: 6,
    seconds: 300,
    hide: 0xae542b,
    mane: 0x492522,
    voice: [547, 1240, 3, 'triangle'],
  },
  dun: {
    name: 'Steppenfalbe',
    habitat: 'steppe',
    pace: 1.77,
    need: 30,
    ride: 15,
    food: 'bread',
    amount: 5,
    spots: 3,
    seconds: 600,
    hide: 0xe9a957,
    mane: 0x251d26,
    voice: [482, 965, 4, 'triangle'],
  },
  frostmare: {
    name: 'Frostschimmel',
    habitat: 'frost',
    pace: 1.98,
    need: 55,
    ride: 35,
    food: 'ruby',
    amount: 2,
    spots: 1,
    seconds: 900,
    hide: 0xc9e4fb,
    mane: 0x455b89,
    voice: [618, 1420, 3, 'sine'],
  },
}
for (const v of Object.values(mounts)) Object.assign(v, { tame: true, hp: 75, dmg: 0, height: 3.26 })
export const ridingLimit = (p, v) =>
  (p.skills.tame || 0) < v.need
    ? 'Tierzähmung ' + v.need
    : (p.skills.ride || 0) < v.ride
      ? 'Reiten ' + v.ride
      : ''

export const saddleTime = 1200
export function seatPhase(change, now) {
  const remain = Math.max(0, Math.min(1, (change.until - now) / saddleTime))
  return change.down ? remain : 1 - remain
}
export function smoothStep(t, from, to) {
  const u = Math.max(0, Math.min(1, (t - from) / (to - from)))
  return u * u * (3 - 2 * u)
}
export const seatHeight = (u) =>
  smoothStep(u, 0.12, 0.68) + 0.21 * Math.sin(Math.PI * smoothStep(u, 0.33, 1))
export function requiresFooting(o) {
  return !o.burning && ['tree', 'wheat', 'herb', 'rock', 'fish', 'loot', 'cache'].includes(o.type)
}
