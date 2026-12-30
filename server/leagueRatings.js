import { division, formats } from '../client/arenaRooms.js'
import { gear } from '../client/gear.js'
import { weapons } from '../client/progression.js'

export const day = 86400000
export const duration = 56 * day
export const initial = () => ({ r: 1200, rd: 240, sigma: 0.06, games: 0, wins: 0, draws: 0 })
const scale = 173.7178
// Glicko-2. One completed match per rating period, tau = .5. The two
// opponents are always read from the same pre-match snapshot.
export function updateRating(a, b, result) {
  const phi = a.rd / scale,
    g = 1 / Math.sqrt(1 + 3 * (b.rd / scale / Math.PI) ** 2)
  const expected = 1 / (1 + Math.exp((g * (b.r - a.r)) / scale))
  const v = 1 / (g * g * expected * (1 - expected))
  const delta = v * g * (result - expected),
    start = Math.log(a.sigma ** 2)
  function f(x) {
    const e = Math.exp(x),
      t = phi * phi + v + e
    return (e * (delta * delta - t)) / (2 * t * t) - (x - start) / 0.25
  }
  let lo = start - 8,
    hi = start + 8
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2
    if (f(mid) > 0) lo = mid
    else hi = mid
  }
  const sigma = Math.exp((lo + hi) / 4)
  const variance = 1 / (1 / (phi * phi + sigma * sigma) + 1 / v)
  return {
    r: Math.max(0, a.r + scale * variance * g * (result - expected)),
    rd: scale * Math.sqrt(variance),
    sigma,
    games: a.games + 1,
    wins: a.wins + Number(result === 1),
    draws: a.draws + Number(result === 0.5),
  }
}
export function strength(p) {
  const skill = Math.max(...Object.keys(weapons).map((k) => p.skills[k] || 0))
  const equipment = Object.values(p.equipment || {}).reduce((n, k) => n + (gear[k]?.tier || 0), 0)
  return skill + equipment * 0.8 + Math.min(10, Object.keys(p.runes || {}).length * 2)
}
export const lineup = (members) =>
  members
    .map((q) => q.p.id)
    .sort()
    .join('|')
export const individual = (n, id) => n + ':' + id
export const squad = (members) =>
  members.length === 1 ? individual(1, members[0].p.id) : 'T' + members.length + ':' + lineup(members)
export const kind = (members) =>
  members.every((q) => q.p.automated) ? 'ai' : members.some((q) => q.p.automated) ? 'mixed' : 'human'
export function estimate(db, members, n = members.length) {
  const team = n === members.length && db.ratings[squad(members)]
  const people = members.map((s) => db.ratings[individual(n, s.p.id)] || initial())
  const mean = (k) => people.reduce((v, p) => v + p[k], 0) / people.length
  const w = n > 1 && team ? Math.min(0.7, team.games / 15) : 0
  return {
    r: mean('r') * (1 - w) + (team?.r || 0) * w,
    rd: mean('rd') * (1 - w) + (team?.rd || 0) * w,
    power: members.reduce((v, s) => v + strength(s.p), 0) / members.length,
  }
}
export const windowFor = (ms) => (ms < 30000 ? 100 : ms < 60000 ? 175 : ms < 120000 ? 250 : 350)
export function pairCost(a, b, now) {
  if (
    a.members.length !== b.members.length ||
    (a.human && kind(b.members) !== 'human') ||
    (b.human && kind(a.members) !== 'human')
  )
    return Infinity
  const gap = Math.abs(a.skill.r - b.skill.r),
    power = Math.abs(a.skill.power - b.skill.power)
  if (gap > windowFor(now - Math.max(a.at, b.at)) || power > 32) return Infinity
  return gap + power * 6 + Math.abs(a.skill.rd - b.skill.rd) * 0.25
}
export function table(db, players, n, teams = false, category = 'all') {
  const prefix = (teams && n > 1 ? 'T' : '') + n + ':'
  return Object.entries(db.ratings)
    .filter(
      ([id, row]) =>
        id.startsWith(prefix) &&
        row.games &&
        (category === 'all' || category === row.kind) &&
        row.ids.every((id) => players.has(id)),
    )
    .sort((a, b) => b[1].r - a[1].r || b[1].wins - a[1].wins)
    .map(([id, row], i) => ({
      id,
      rank: i + 1,
      name: row.ids.map((id) => players.get(id).name).join(' + '),
      score: Math.round(row.r),
      games: row.games,
      wins: row.wins,
      draws: row.draws,
      kind: row.kind,
      tier: division(Math.round(row.r), row.games, i + 1),
    }))
}
export function season(g) {
  const data = (g.db.league ??= {
    number: 1,
    start: g.now,
    ratings: {},
    history: [],
    archives: [],
    wallet: {},
    enabled: true,
  })
  return data
}
export function rollover(g, data) {
  if (g.now < data.start + duration) return
  const champions = []
  for (const n of formats)
    for (const teams of n === 1 ? [false] : [false, true]) {
      const top = table(data, g.teams.characters, n, teams)
        .filter((q) => q.games >= 10)
        .slice(0, 10)
      champions.push({ n, teams, top: top.map((q) => ({ ids: data.ratings[q.id].ids, score: q.score })) })
    }
  data.archives.unshift({ number: data.number, champions })
  data.archives.length = Math.min(12, data.archives.length)
  const steps = Math.floor((g.now - data.start) / duration)
  data.start += duration * steps
  data.number += steps
  data.played = {}
  data.history = []
  for (const [id, row] of Object.entries(data.ratings)) {
    if (!row.games || !row.ids.every((k) => g.teams.characters.has(k))) delete data.ratings[id]
    else
      data.ratings[id] = {
        ...initial(),
        r: 1200 + (row.r - 1200) * 0.5 ** steps,
        ids: row.ids,
        kind: row.kind,
      }
  }
}
