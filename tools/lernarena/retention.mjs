// Only finished and reported synthetic lab runs. Never scan world, package or consent stores.
import fs from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const day = 86400000
const raw = /^(paths|opponents|(?:motion|batch|trajectory)-[0-7])$/
const weights = /^(weights|memory|parent|inherited)\.json$/
function regular(file) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false })
  return stat?.isFile() ? stat : null
}
function json(file) {
  const stat = regular(file)
  if (!stat || stat.size > 65536) throw Error('Laborstand prüfen')
  return JSON.parse(fs.readFileSync(file))
}

export function retention(root, remove = false, now = Date.now()) {
  const { next, best } = json(join(root, 'state.json'))
  if (
    !Number.isSafeInteger(next) ||
    next < 10 ||
    next > 4001 ||
    !Number.isSafeInteger(best) ||
    best < 7 ||
    best >= next
  )
    throw Error('Seriennummern prüfen')
  const keep = new Set([best])
  const folders = []
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^[1-9]\d{1,3}$/.test(entry.name) || +entry.name >= next) continue
    const id = +entry.name
    const dir = join(root, entry.name)
    const review = join(dir, 'review.json')
    if (!regular(review) || !regular(join(dir, 'plan.json'))) continue
    const plan = json(join(dir, 'plan.json'))
    if (plan.series !== id || plan.format !== 'lernarena-3') continue
    folders.push({ id, dir, parent: plan.parent, finished: regular(review).mtimeMs })
  }
  // An incomplete chain must not cause pruning of old references.
  let parent = best
  for (let i = 0; i < 5 && parent !== 7; i++) {
    const run = folders.find((f) => f.id === parent)
    if (!run || !Number.isInteger(run.parent) || run.parent < 7 || run.parent >= parent)
      throw Error('Unvollständige Modellabstammung')
    parent = run.parent
    keep.add(parent)
  }
  const plan = []
  for (const { id, dir, finished } of folders) {
    if (keep.has(id) || id >= next - 5 || fs.lstatSync(join(dir, 'KEEP'), { throwIfNoEntry: false })) continue
    if (!regular(join(dir, 'published')) && !regular(join(dir, 'preview.json'))) continue
    for (const name of fs.readdirSync(dir)) {
      const days = raw.test(name) ? 14 : weights.test(name) ? 90 : 0
      if (!days) continue
      const stat = regular(join(dir, name))
      if (stat && now - Math.max(finished, stat.mtimeMs) >= days * day)
        plan.push({ id, name, bytes: stat.size })
    }
  }
  if (remove) for (const { id, name } of plan) fs.unlinkSync(join(root, String(id), name))
  return { remove, bytes: plan.reduce((sum, p) => sum + p.bytes, 0), files: plan }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = '.private/lernarena/continuous'
  const apply = process.argv[2] === '--apply' && process.env.LAB_RETENTION === '1'
  console.log(JSON.stringify(retention(root, apply)))
}
