// The first mount needs no riding experience. Time in the saddle opens the others.
export const mounts = {
  pinto: {
    name: 'Auenschecke', hp: 100, track: 0,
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
    name: 'Steppenfalbe', hp: 115, track: 10,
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
    name: 'Frostschimmel', hp: 130, track: 25,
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
  moonhorn: {
    name: 'Mondhorn', hp: 145, habitat: 'wood', track: 55, pace: 2.11, sprint: .75, need: 60, ride: 40,
    food: 'herb', amount: 18, spots: 1, seconds: 1080,
    hide: 0x9ee4ed, mane: 0x287a98, voice: [720, 1280, 3, 'sine'],
  },
  embermane: {
    name: 'Glutmähne', hp: 155, habitat: 'steppe', track: 68, pace: 2.21, sprint: .90, need: 70, ride: 50,
    food: 'ruby', amount: 4, spots: 1, seconds: 1200,
    hide: 0x582323, mane: 0xe2581d, voice: [290, 760, 3, 'triangle'],
  },
}
// Rewards live outside the species, spawn, tracking and taming registries.
export const skywing = { name:'Himmelsdrache', pace:1.26, need:0, ride:0 }
export const rideables = { ...mounts, skywing }
export const hasSteed = (p, type) => p.steeds.includes(type) || (type === 'skywing' && !!p.dragonLoan)
export const firstSteed = p => p.steeds[0] || (p.dragonLoan ? 'skywing' : undefined)
export const wildCompanions = {
  mistfox: {
    name: 'Nebelschweif', habitat: 'frost', track: 50, tame: true, need: 60,
    hp: 32, dmg: 0, companion: 6, food: 'fish', spots: 2, seconds: 540,
    voice: [810, 1660, 2, 'sine'],
  },
  starstag: {
    name: 'Sternhirsch', habitat: 'wood', track: 60, tame: true, need: 70,
    hp: 110, dmg: 0, companion: 8, food: 'herb', spots: 2, seconds: 780, height: 3.2,
    voice: [230, 650, 1, 'triangle'],
  },
}
export const trackable = { ...mounts, ...wildCompanions }
for (const v of Object.values(mounts)) Object.assign(v, { tame: true, dmg: 0, height: 3.26 })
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
