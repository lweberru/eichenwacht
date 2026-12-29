// Stream in, aggregates out. No models or samples written. Do not pipe into publish.mjs.
import { readFileSync, fstatSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { baseline } from '../../server/combatModels.js'
import { fieldNet } from './mana.mjs'
import { proposals, screen, rehearsal, trainPair, evaluate, minimum } from './paired.mjs'

let [source, id = '7'] = process.argv.slice(2)
if (source === '--best') {
  const root = '.private/lernarena/continuous'
  const { best } = JSON.parse(readFileSync(root + '/state.json'))
  if (!Number.isSafeInteger(best)) throw Error('Kein Laborstand')
  id = best
  source = root + (best === 7 ? '/7.json' : '/' + best + '/weights.json')
}
const series = Number(id)
if (!Number.isSafeInteger(series) || series < 1 || series > 4000) throw Error('Seriennummer')
if (!fstatSync(0).isFIFO() && !fstatSync(0).isSocket()) throw Error('Lernprobe nur über Pipe')
const parent = source ? JSON.parse(readFileSync(source)) : baseline().players
if (
  !Array.isArray(parent) ||
  parent.length !== fieldNet.size ||
  !parent.every((n) => Number.isFinite(n) && Math.abs(n) < 100)
)
  throw Error('Elternmodell')
const offset = series * 1000032
let groups
try {
  let input = ''
  for await (const chunk of process.stdin) {
    input += chunk
    if (input.length > 20000000) throw Error()
  }
  groups = proposals(JSON.parse(input))
} catch {
  throw Error('Lernprobe ungültig oder ohne Freigabe')
}
const { counts, verified } = screen(groups, parent, offset)
const summary = {
  series,
  parent: createHash('sha256').update(JSON.stringify(parent)).digest('hex'),
  ...counts,
  minimum,
  status: 'insufficient',
}
if (verified.length >= minimum) {
  const pool = rehearsal(parent, offset, Math.min(64, Math.floor(verified.length / 3)))
  const pair = trainPair(parent, verified, pool)
  summary.mix = pair.mix
  summary.results = evaluate(pair, offset)
  summary.status = 'compared'
}
console.log(JSON.stringify(summary))
