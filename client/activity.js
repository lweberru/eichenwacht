import { tameMs } from './taming.js'

// Durations are visual only. Combat, gathering and movement have their own timelines.
export const duration = Object.freeze({
  track: 2180,
  forage: 3000,
  map: 2360,
  hide: 1060,
  meditation: 2400,
  flute: 2360,
  lute: 2360,
  voice: 2360,
  tactics: 880,
  vet: 1840,
  tame: tameMs,
  call: 1180,
  release: 1320,
  cooking: 2220,
  firemaking: 1750,
  extinguish: 1550,
  light: 970,
  craft: 1720,
  smith: 1850,
  tinker: 1560,
  tailoring: 1940,
  fletcher: 1800,
  inscription: 2110,
  alchemy: 1920,
  locks: 1350,
  steal: 1140,
  trade: 1110,
  handover: 1310,
  loot: 1050,
  move: 990,
  drink: 1230,
  eat: 1420,
  bandage: 1360,
  read: 1720,
  study: 1960,
  greet: 1100,
  speak: 1560,
  dress: 940,
  draw: 570,
  offering: 1490,
  door: 860,
})
export function activityTime(action, now) {
  if (!action || !Object.hasOwn(duration, action.kind)) return
  const u = (now - action.start) / duration[action.kind]
  if (u >= 0 && u < 1) return u
}
