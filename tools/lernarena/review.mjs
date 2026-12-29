// Lab selection only. This module has no game-side consumer.
export const main = ['solo', 'group', 'champion']
const bands = [
  'soloEarly',
  'soloAdvanced',
  'early',
  'advanced',
  'open',
  'obstacle',
  'schoolmelee',
  'schoolranged',
  'schoolmagic',
  ...['10', '30', '50', '75', '90', '100'].map((v) => 'level' + v),
  ...['wolf', 'orc', 'skeleton', 'drowBlade', 'golem', 'troll'].map((v) => 'foe' + v),
]

function total(rows, name, k) {
  return main.reduce((sum, key) => sum + (rows[name + '-' + key][k] ?? 0), 0)
}

export function review(report, update) {
  const rows = report.evaluate
  const reasons = [],
    cautions = []
  if (
    !Number.isFinite(update.kl) ||
    update.kl > 0.02 ||
    update.kl < 0 ||
    !(update.mismatch >= 0 && update.mismatch < 0.001)
  )
    reasons.push('policy')
  if (report.missing?.length !== 0 || report.families !== 6) reasons.push('coverage')
  for (let i = 0; i < 3; i++) {
    const task = rows['task-' + i]
    if (task?.n !== 512 || task.correct !== task.n) reasons.push('order-' + i)
  }
  for (const key of [...main, ...bands]) {
    const v = rows['net-' + key]
    for (const name of ['net', 'teacher', 'reference', 'original']) {
      const r = rows[name + '-' + key]
      if (
        !r ||
        r.n !== v.n ||
        r.n < 100 ||
        ![r.n, r.won, r.deaths, r.ticks, r.consumed, r.rejected].every(
          (n) => Number.isSafeInteger(n) && n >= 0,
        ) ||
        r.won > r.n ||
        r.deaths > 4 * r.n
      )
        throw Error('Unvollständige Prüfung ' + name + ' ' + key)
    }
    const before = rows['reference-' + key],
      old = rows['original-' + key]
    const mainGroup = main.includes(key)
    if (mainGroup && v.n !== (key === 'solo' ? 1536 : 768)) throw Error('Prüfumfang')
    if (
      v.rejected ||
      before.won - v.won > v.n * (mainGroup ? 0.01 : 0.025) ||
      v.deaths - before.deaths > v.n * (mainGroup ? 0.005 : 0.015)
    )
      reasons.push(key)
    if (v.deaths > old.deaths || v.won < old.won || Math.abs(v.won - old.won) > 0.1 * v.n) cautions.push(key)
  }
  for (const metric of ['ticks', 'consumed']) {
    if (total(rows, 'net', metric) > 1.1 * total(rows, 'reference', metric)) reasons.push(metric)
  }
  // Paired outcomes. A lab preference is not a statistical release test.
  const plus = total(rows, 'reference', 'betterWins'),
    minus = total(rows, 'reference', 'worseWins')
  if (plus - minus !== total(rows, 'net', 'won') - total(rows, 'reference', 'won'))
    throw Error('Ungleiche Paare')
  if (
    plus + minus < 20 ||
    plus - minus <= 1.96 * Math.sqrt(plus + minus) ||
    total(rows, 'net', 'deaths') > total(rows, 'reference', 'deaths')
  )
    reasons.push('insufficient')
  const weakness = (key) => {
    const v = rows['net-' + key],
      old = rows['reference-' + key]
    return (v.n - v.won + v.deaths + 2 * Math.max(0, old.won - v.won)) / v.n
  }
  const focus = [...main, 'open', 'obstacle'].sort((a, b) => weakness(b) - weakness(a))[0]
  return {
    advance: reasons.length === 0,
    reasons,
    cautions,
    focus,
    plus,
    minus,
    totals: Object.fromEntries(
      ['net', 'reference', 'original', 'teacher'].map((name) => [
        name,
        Object.fromEntries(
          ['n', 'won', 'deaths', 'ticks', 'consumed', 'rejected'].map((k) => [k, total(rows, name, k)]),
        ),
      ]),
    ),
  }
}

export function checkRaids(reports) {
  if (reports.length !== 8 || new Set(reports.map((r) => r.boss)).size !== 8) throw Error('Weltbosse fehlen')
  const scores = {}
  for (const name of ['previous', 'net', 'original']) {
    const runs = reports.flatMap((r) => r[name])
    if (
      runs.length !== 32 ||
      runs.some(
        (r, i) =>
          !r ||
          typeof r.won !== 'boolean' ||
          r.rank !== (i % 4 < 2 ? 75 : 100) ||
          !Number.isInteger(r.deaths) ||
          r.deaths < 0 ||
          r.deaths > 4 ||
          !Number.isInteger(r.rejected) ||
          r.rejected < 0,
      )
    )
      throw Error('Unvollständige Weltbossprüfung')
    scores[name] = {
      won: runs.filter((r) => r.won).length,
      deaths: runs.reduce((s, r) => s + r.deaths, 0),
      rejected: runs.reduce((s, r) => s + r.rejected, 0),
    }
  }
  return {
    ...scores,
    regression:
      !!scores.net.rejected ||
      scores.net.won < scores.previous.won ||
      scores.net.deaths > scores.previous.deaths,
  }
}
