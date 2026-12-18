import { createHash } from 'node:crypto'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { fight, profile, limit } from './arena.mjs'

export function scenarios() {
  const rows = []
  const duel = (id, a, b, extra = {}) => rows.push({ id: 'pvp-' + id, party: [a, b], ...extra })
  const hunt = (elite, type, n, rank, variant = '', extra = {}) => {
    const roles = ['blade', variant === 'offense' ? 'magic' : 'healer', 'archery', 'blade', 'magic']
    const party = roles.slice(0, n).map((role, i) => profile(Array.isArray(rank) ? rank[i] : rank, role))
    rows.push({
      id: [elite, type, n, Array.isArray(rank) ? 'mix-' + rank.join('-') : rank, variant]
        .filter(Boolean)
        .join('-'),
      party,
      elite,
      type,
      ...extra,
    })
  }
  for (const n of [25, 50, 75, 100]) {
    duel(n + '-' + n, profile(n), profile(n))
    if (n < 100) duel(n + '-' + (n + 25), profile(n), profile(n + 25))
  }
  duel('75-100-epic', profile(75), profile(100, 'blade', 3))
  for (const n of [76, 80, 85]) duel('75-' + n, profile(75), profile(n))
  for (const n of [75, 100]) {
    duel(n + '-no-pots', profile(n), profile(n), { pots: 0 })
    duel(n + '-basic', profile(n), profile(n), { specials: false })
    duel(n + '-vs-basic', profile(n), profile(n), { basicOpponent: true })
    duel(n + '-bow', profile(n), profile(n, 'archery'))
    duel(n + '-bow-far', profile(n), profile(n, 'archery'), { distance: 18 })
    duel(n + '-bow-retreat', profile(n), profile(n, 'archery'), { retreat: true })
    duel(n + '-magic', profile(n), profile(n, 'magic'))
    duel(n + '-bow-magic', profile(n, 'archery'), profile(n, 'magic'))
  }
  for (const type of ['orcChief', 'dragon'])
    for (const rank of [25, 50, 75, 100])
      for (const size of [1, 2, 3]) hunt('champion', type, size, rank)
  for (const type of ['orcChief', 'troll', 'dragon'])
    for (const rank of [25, 50, 75, 100])
      for (const size of type === 'dragon' ? [2, 3, 4, 5] : [2, 3, 5]) hunt('boss', type, size, rank)
  for (const rank of [50, 75]) {
    hunt('boss', 'dragon', 3, rank, 'offense')
    hunt('boss', 'dragon', 3, rank, 'stay', { avoidance: 0 })
    hunt('boss', 'dragon', 3, rank, 'no-pots', { pots: 0 })
  }
  hunt('boss', 'dragon', 3, [75, 50, 25])
  hunt('boss', 'dragon', 3, [50, 75, 25])
  hunt('boss', 'dragon', 5, [75, 50, 25, 50, 25])
  // Keep the first 100 profiles intact so their original trials can be replayed.
  const beginner = (n, tier = null, role = 'blade') => ({
    ...profile(n, role, tier),
    stats: 25 + Math.floor(n / 3),
  })
  for (const n of [0, 5, 10, 15, 20, 25]) {
    duel('start-' + n + '-' + n, beginner(n), beginner(n))
    if (n < 25) duel('start-' + n + '-' + (n + 5), beginner(n), beginner(n + 5))
    if (n === 0 || n === 10 || n === 25) {
      duel('start-' + n + '-gear', beginner(n), beginner(n, 0), { pots: 1 })
      duel('start-' + n + '-vs-basic', beginner(n), beginner(n), { basicOpponent: true })
      for (const role of ['archery', 'magic'])
        duel('start-' + n + '-' + role, beginner(n, 0), beginner(n, 0, role), { pots: 1 })
      duel('start-' + n + '-moving', beginner(n, 0), beginner(n, 0, 'archery'), {
        pots: 1,
        retreat: true,
      })
      for (const type of ['wolf', 'bear'])
        for (const region of [1, 2])
          rows.push({ id: 'wild-' + region + '-' + type + '-' + n, region, type, party: [beginner(n)] })
    }
  }
  for (const n of [25, 50, 90]) {
    for (const delta of [1, 5, 10])
      duel(n + '-' + (n + delta) + '-same', profile(n), profile(n + delta, 'blade', Math.floor(n / 25)))
    duel(n + '-vs-basic', profile(n), profile(n), { basicOpponent: true })
    duel(n + '-bow', profile(n), profile(n, 'archery'))
    duel(n + '-bow-retreat', profile(n), profile(n, 'archery'), { retreat: true })
  }
  for (const n of [35, 60, 65, 70, 85]) {
    hunt('champion', 'dragon', 1, n)
    hunt('boss', 'dragon', 3, n)
    hunt('boss', 'dragon', 5, n)
  }
  return rows
}

// Use common random numbers for comparisons. Filtering or reordering the
// scenarios must not change a result. In PvP each seed is played from both sides.
export function series(match, runs, seed) {
  const results = []
  for (let i = 0; i < runs; i++) {
    const index = match.elite || match.region ? i : Math.floor(i / 2)
    const roll = createHash('sha256')
      .update(seed + '/' + index)
      .digest()
      .readUInt32LE()
    const mirror = !match.elite && !match.region && i % 2 === 1
    results.push({ seed: roll, mirror, ...fight(match, roll, mirror) })
  }
  return results
}

export function summary(results) {
  const counts = { win: 0, loss: 0, protected: 0, draw: 0, timeout: 0 }
  const decided = [],
    wins = []
  for (const r of results) {
    counts[r.outcome]++
    if (r.outcome !== 'timeout') decided.push(r.seconds)
    if (r.outcome === 'win') wins.push(r.seconds)
  }
  const quantile = (list, q) => {
    if (!list.length) return null
    const i = q * (list.length - 1)
    return (
      Math.round(100 * (list[Math.floor(i)] + (i % 1) * (list[Math.ceil(i)] - list[Math.floor(i)]))) /
      100
    )
  }
  decided.sort((a, b) => a - b)
  wins.sort((a, b) => a - b)
  return {
    ...counts,
    winRate: (100 * counts.win) / results.length,
    p10: quantile(decided, 0.1),
    median: quantile(decided, 0.5),
    p90: quantile(decided, 0.9),
    winMedian: quantile(wins, 0.5),
  }
}

export function heading(runs, seed) {
  return [
    '# Kampfergebnisse',
    '',
    '[Versuchsaufbau und Leseschlüssel](../BALANCING.md) · ' +
      runs +
      ' Kämpfe je Zeile · Startzahl ' +
      seed +
      ' · Zeitlimit ' +
      limit +
      ' s',
    '',
    '| Kampf | Siege | Niederlagen | Bossschutz | Remis | Zeitlimit | Sieganteil | P10 / Median / P90 (s) | Siegdauer (Median, s) |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ].join('\n')
}

export function row(match, stats) {
  const num = (n) => (n === null ? '–' : n.toFixed(1).replace('.', ','))
  return (
    '| ' +
    [
      match.id,
      stats.win,
      stats.loss,
      stats.protected,
      stats.draw,
      stats.timeout,
      num(stats.winRate) + ' %',
      [stats.p10, stats.median, stats.p90].map(num).join(' / '),
      num(stats.winMedian),
    ].join(' | ') +
    ' |'
  )
}

function main() {
  const { values } = parseArgs({
    options: {
      runs: { type: 'string', default: '100' },
      seed: { type: 'string', default: '290' },
      case: { type: 'string' },
      json: { type: 'boolean' },
      list: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  })
  if (values.help) {
    console.log('node tools/balance.mjs [--list] [--case ID] [--runs 100] [--seed 290] [--json]')
    return
  }
  const runs = Number(values.runs),
    seed = Number(values.seed)
  const matches = scenarios().filter((m) => values.case === undefined || m.id === values.case)
  if (!matches.length) throw Error('Unbekannter Kampf. Verfügbare IDs mit --list anzeigen.')
  if (values.list) return console.log(matches.map((m) => m.id).join('\n'))
  if (!Number.isSafeInteger(seed) || !Number.isSafeInteger(runs) || runs < 2 || runs > 10000 || runs % 2)
    throw Error('Ganze Startzahl und gerade Anzahl von 2 bis 10.000 Kämpfen erforderlich.')
  if (!values.json) console.log(heading(runs, seed))
  else process.stdout.write(JSON.stringify({ runs, seed, limit }).slice(0, -1) + ',"matches":[')
  for (const [index, match] of matches.entries()) {
    const results = series(match, runs, seed)
    const stats = summary(results)
    if (values.json) {
      process.stdout.write((index ? ',' : '') + JSON.stringify({ match, stats, results }))
      continue
    }
    console.log(row(match, stats))
  }
  if (values.json) console.log(']}')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
