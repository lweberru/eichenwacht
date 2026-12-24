import { rank, weapons } from './progression.js'

export const martialItems = {
  powerBalm: 'Kraftsalbe',
  masterTip: 'Meisterspitze',
  masterManual: 'Lehrbuch I · Meisterschuss',
}

export const arts = {
  N03: {
    name: 'Ansturm', group: 'melee', rank: 4, learn: { gold: 12 },
    sp: 14, cost: { powerBalm: 1 }, cooldown: 14, min: 4, range: 12, pvpRange: 10,
    windup: 100, travel: 300, recovery: 350, factor: 1.3, slow: 1000,
  },
  F12: {
    name: 'Meisterschuss', group: 'ranged', rank: 20, learn: { masterManual: 1 },
    sp: 26, cost: { arrow: 1, masterTip: 1 }, cooldown: 22, range: 30,
    windup: 2800, recovery: 400, factor: 6, noCrit: true, stationary: true, interrupt: 2000,
  },
}

export function schoolRank(p, art) {
  return Math.max(...Object.keys(weapons).filter(k => weapons[k].group === art.group).map(k => rank(p, k)))
}
