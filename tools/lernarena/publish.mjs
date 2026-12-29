// Only deterministic synthetic summaries. Never read weights, examples or identity data.
import fs from 'node:fs'
import { sign } from 'node:crypto'
import { join } from 'node:path'

const [, , folder, mode] = process.argv
const root = '.private/lernarena/'
const key = root + 'report-key.pem'
if (!fs.existsSync(key) && mode !== '--preview') process.exit(0)
const read = (name) => fs.readFileSync(join(folder, name), 'utf8')
const info = Object.fromEntries(
  read('run.info')
    .split('\n')
    .map((l) => l.split('=')),
)
const report = JSON.parse(read('results.json'))
const plan = info.plan || (info.control === 'output-only' ? 'mana' : 'classic')
if (!report.simulate && info.control !== 'output-only') throw Error('Keine abgeschlossene Kontrollmessung')
const rows = []
for (const group of [
  'solo',
  'soloMage',
  'group',
  'champion',
  'early',
  'advanced',
  'open',
  'obstacle',
  'wolf',
  'bear',
  'orc',
]) {
  for (const name of ['net', 'teacher', 'reference', 'passive']) {
    const v = report.evaluate[name + '-' + group]
    if (!v || (name === 'passive' && info.control !== 'output-only' && !info.outputOnly)) continue
    rows.push({
      group,
      name,
      n: v.n,
      won: v.won,
      deaths: v.deaths,
      ...Object.fromEntries(
        ['lost_tank', 'critical', 'meditations', 'sideSteps', 'rejected']
          .filter((k) => k in v)
          .map((k) => [k, v[k]]),
      ),
    })
  }
}
let course
if (fs.existsSync(join(folder, 'plan.json'))) {
  const progress = JSON.parse(read('review.json'))
  const lineage = JSON.parse(read('plan.json'))
  const fixed = JSON.parse(read('course.json'))
  const chase = fs.existsSync(join(folder, 'chase.json')) ? { chase: JSON.parse(read('chase.json')).won } : {}
  course = {
    ...fixed,
    ...chase,
    parent: lineage.parent,
    focus: lineage.focus,
    advance: progress.advance,
    practices: 1536,
    warnings: progress.cautions.length,
    reason: progress.advance
      ? 'improved'
      : progress.reasons.some((v) => v !== 'insufficient')
        ? 'balance'
        : 'uncertain',
  }
}
const data = {
  ...(course ? { course } : {}),
  series: Number(info.series),
  plan,
  low: info.lowMana === '1',
  training: Object.values(report.simulate || {}).reduce((n, r) => n + (r.won === undefined ? 0 : r.n), 0),
  rows,
}
if (mode === '--preview') console.log(JSON.stringify(data))
else {
  const signature = sign(null, Buffer.from(JSON.stringify(data)), fs.readFileSync(key)).toString('base64')
  const response = await fetch('https://eichenwacht.klue.de/api/lernarena', {
    method: 'POST',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'X-Arena-Signature': signature },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw Error('Bericht ' + response.status)
  console.log('Laborbericht veröffentlicht', data.series)
}
