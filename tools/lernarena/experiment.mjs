import { mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { random } from '../../client/world.js'
import { fight } from './arena.mjs'
import { controller, fresh, imitate, demonstrations, size } from './net.mjs'

const repetition = Number(process.env.RUN ?? 0)
if (!Number.isInteger(repetition) || repetition < 0 || repetition > 20) throw Error('RUN 0–20')
const mixed = process.env.MIXED === '1'
const dir = new URL(
  '../../.private/lernarena/' + (mixed ? 'mixed/' : '') + (repetition ? 'run' + repetition + '/' : ''),
  import.meta.url,
)
mkdirSync(dir, { recursive: true, mode: 0o700 })
const save = (name, data) =>
  writeFileSync(new URL(name + '.json', dir), JSON.stringify(data), { mode: 0o600 })
const rounds = Number(process.argv[2] ?? 10)
if (!Number.isInteger(rounds) || rounds < 1 || rounds > 1000) throw Error('1–1000 Runden à 100 Kämpfe')
const demo = process.argv[3]
const initial = fresh(71 + repetition)
let teacher
if (demo) {
  if (statSync(demo).size > 5000000) throw Error('Datei zu groß')
  const rows = demonstrations(JSON.parse(readFileSync(demo, 'utf8')))
  teacher = imitate(initial, rows)
  console.log(rows.length, 'Beispiele für Nachahmung')
}
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length
// A permutation of 32-bit seeds: consecutive IDs do not mean similar start distances.
const seeds = (first, n) => Array.from({ length: n }, (_, i) => Math.imul(first + i, 0x9e3779b1) >>> 0)
const validation = seeds(200000, 16)
function fitness(weights, pool) {
  const agent = controller(weights)
  return mean(pool.map((seed, i) => fight(seed, mixed && i % 2 ? 'pack' : 'wolf', 'B', agent).score))
}

// Cross-entropy method: rank complete trajectories, not individual hits.
// All 20 candidates in a round get the same 5 starts. Keep an independent champion.
const rng = random(24751 + repetition)
const normal = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng())
let centre = teacher ?? initial,
  sigma = Array(size).fill(teacher ? 0.12 : 0.38)
let winner = centre,
  top = fitness(winner, validation)
const history = []
for (let round = 1; round <= rounds; round++) {
  const starts = seeds(round * 5, 5)
  const batch = Array.from({ length: 20 }, () => {
    const weights = centre.map((v, i) => v + normal() * sigma[i])
    return { weights, score: fitness(weights, starts) }
  }).sort((a, b) => b.score - a.score)
  const elite = batch.slice(0, 5)
  centre = centre.map((v, i) => 0.3 * v + 0.7 * mean(elite.map((e) => e.weights[i])))
  sigma = sigma.map((s, i) =>
    Math.max(0.055, 0.6 * s + 0.4 * Math.sqrt(mean(elite.map((e) => (e.weights[i] - centre[i]) ** 2)))),
  )
  for (const candidate of [centre, batch[0].weights]) {
    const score = fitness(candidate, validation)
    if (score > top) {
      top = score
      winner = candidate
    }
  }
  history.push({ training: round * 100, validation: top })
  console.log(round * 100, 'Trainingskämpfe · bisher bester Auswahlwert', top.toFixed(2))
  if ([1, 10, 100, 1000, rounds].includes(round))
    save((demo ? 'imitation-' : 'netz-') + round * 100, { weights: winner, history })
}

const models = {
  A: null,
  E: null,
  B: controller(winner),
  C: controller(winner),
  Z: controller(initial),
  // Deliberately simple control to spot policies that only discovered one opener.
  F: ({ mask }) => ({ move: 0, action: [5, 2, 1].find((i) => mask[i]) ?? 0 }),
  ...(teacher ? { D: controller(teacher) } : {}),
}
const report = { repetition, rounds, history, summary: [], replays: [], pairs: [] }
for (const [scene, n, offset] of [
  ['wolf', 100, 300000],
  ['pack', 40, 400000],
  ['champion', 12, 500000],
]) {
  const runs = {}
  for (const [mode, policy] of Object.entries(models)) {
    const cases = seeds(offset, n).map((seed, i) => {
      const frames = i < 3 ? [] : null
      const result = fight(seed, scene, mode, policy, frames)
      if (frames) report.replays.push({ scene, mode, seed, frames })
      return result
    })
    runs[mode] = cases
    const avg = (key) => +mean(cases.map((c) => c[key])).toFixed(2)
    const row = {
      scene,
      mode,
      n,
      wins: cases.filter((c) => c.win).length,
      deaths: cases.filter((c) => c.dead).length,
      time: avg('seconds'),
      damage: avg('damage'),
      mana: avg('mana'),
      score: avg('score'),
      progress: +(100 * mean(cases.map((c) => c.progress))).toFixed(1),
    }
    report.summary.push(row)
    console.log(JSON.stringify(row))
  }
  for (const key of ['A', 'E', 'Z', 'F', ...(teacher ? ['D'] : [])]) {
    const gap = runs.B.map((c, i) => c.score - runs[key][i].score)
    const rand = random(721)
    const bootstrap = Array.from({ length: 2000 }, () =>
      mean(gap.map(() => gap[Math.floor(rand() * n)])),
    ).sort((a, b) => a - b)
    report.pairs.push({ scene, against: key, delta: mean(gap), low: bootstrap[50], high: bootstrap[1949] })
  }
}
save(demo ? 'report-demo' : 'report', report)
console.table(report.pairs)
