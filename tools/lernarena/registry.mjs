import fs from 'node:fs'
import { join } from 'node:path'
import { checkRaids, review } from './review.mjs'
import { baseline } from '../../server/combatModels.js'
import { fieldNet } from './mana.mjs'

const root = '.private/lernarena/continuous'
const index = join(root, 'state.json')
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))
function save(file, data) {
  fs.writeFileSync(file + '.new', JSON.stringify(data) + '\n', { mode: 0o600 })
  fs.renameSync(file + '.new', file)
}
function weights(file) {
  const w = read(file)
  if (!Array.isArray(w) || w.length !== fieldNet.size || !w.every(Number.isFinite))
    throw Error('Modellformat')
  return w
}
const [cmd, source] = process.argv.slice(2)
fs.mkdirSync(root, { recursive: true, mode: 0o700 })
if (cmd === 'init') {
  if (
    fs.existsSync(index) ||
    (source && !/^series=7$/m.test(fs.readFileSync(join(source, 'run.info'), 'utf8')))
  )
    throw Error('Anfangsmodell prüfen')
  save(join(root, '7.json'), source ? weights(join(source, 'weights.json')) : baseline().players)
  save(index, { next: 10, best: 7, focus: 'solo' })
  process.exit(0)
}
const state = read(index)
const series = state.next
if (!Number.isSafeInteger(series) || series < 10 || series > 4000) throw Error('Seriennummer')
const folder = join(root, String(series))
const path = (k) => join(folder, k + '.json')
const parent = weights(
  state.best === 7 ? join(root, '7.json') : join(root, String(state.best), 'weights.json'),
)
if (cmd === 'prepare') {
  if (fs.existsSync(join(root, 'PAUSE'))) process.exit(3)
  fs.mkdirSync(folder, { recursive: true, mode: 0o700 })
  const plan = { series, parent: state.best, focus: state.focus, format: 'lernarena-3' }
  if (!fs.existsSync(path('plan'))) save(path('plan'), plan)
  if (!fs.existsSync(path('parent'))) save(path('parent'), parent)
  fs.writeFileSync(join(folder, 'run.info'), 'series=' + series + '\nplan=field\n')
  console.log(series)
} else if (cmd === 'finish') {
  const plan = read(path('plan'))
  if (
    plan.parent !== state.best ||
    plan.series !== series ||
    plan.focus !== state.focus ||
    plan.format !== 'lernarena-3' ||
    JSON.stringify(weights(path('parent'))) !== JSON.stringify(parent)
  )
    throw Error('Abstammung')
  const w = weights(path('weights'))
  if (w.every((v, i) => v === parent[i])) throw Error('Keine Aktualisierung')
  const result = review(read(path('results')), read(path('update')))
  const raids = checkRaids(Array.from({ length: 8 }, (_, i) => read(path('raid-' + i))))
  result.raids = raids
  if (raids.regression) {
    result.advance = false
    result.reasons.push('worldboss')
    result.focus = 'champion'
  }
  const timing = read(path('load'))
  if (!(timing.ms95 > 0 && timing.ms95 < 50)) {
    result.advance = false
    result.reasons.push('load')
  }
  save(path('review'), result)
  // Keep scores and all weights. Only discard reproducible raw matrices of this cycle.
  for (let i = 0; i < 8; i++)
    for (const type of ['trajectory-', 'batch-']) {
      const file = join(folder, type + i)
      if (fs.existsSync(file)) fs.unlinkSync(file)
    }
  save(index, { next: series + 1, best: result.advance ? series : state.best, focus: result.focus })
  console.log(JSON.stringify({ series, ...result }))
} else throw Error('Befehl')
