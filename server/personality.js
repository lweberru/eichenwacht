import { traits } from '../client/agents.js'

const keys = Object.keys(traits)
const bias = {
  explorer: { curiosity: 1, risk: 1 },
  hunter: { courage: 1, ambition: 1 },
  mage: { helpful: 1, curiosity: 1 },
  maker: { patience: 1, ambition: 1 },
  gatherer: { greed: 1, patience: 1 },
}

// Stable for legacy saves, independent of name, login time and object order.
export function personality(id, a, overrides = {}) {
  const values = {}
  for (const key of keys) {
    let n = 0
    for (const c of id + '/' + key) n = Math.imul(n ^ c.charCodeAt(0), 16777619)
    const ethic = key === 'helpful' || key === 'loyalty' ? { good: 1, neutral: 0, evil: -1 }[a.ethic] : 0
    const base = 1 + (n >>> 0) % 5 + (bias[a.profile]?.[key] || 0) + (ethic || 0)
    values[key] = overrides[key] ?? Math.max(1, Math.min(5, base))
  }
  return values
}

export function validTraits(input) {
  return input && typeof input === 'object' && !Array.isArray(input) &&
    Object.entries(input).every(([key, n]) => keys.includes(key) && Number.isInteger(n) && n >= 1 && n <= 5)
}

export function disposition(a) {
  const t = a.traits
  return {
    drink: (60 - 4 * t.courage) / 100,
    heal: ((a.ethic === 'good' ? 70 : 42) + 5 * t.helpful) / 100,
    follow: 6.5 - t.loyalty * 0.5,
    revenge: 6000 + t.grudge * 2000,
    invite: (180 - t.social * 20) * 1000,
    wait: (35 + t.patience * 5) * 1000,
    hunt: (100 + 20 * t.risk) / 100,
  }
}

export function motivation(t, skill, level) {
  const drive = ['map','track','swim','climb','ride','locks'].includes(skill) ? t.curiosity
    : ['wood','ore','trade','fish','herb','steal'].includes(skill) ? t.greed : 3
  return (0.4 + drive * 0.2) / (1 + level / (40 + 10 * (6 - t.ambition)))
}
