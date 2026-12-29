// Run from stdin on the host over the private maintenance connection.
// Only an anonymous pipe is supported. Never send these rows to a terminal.
import fs from 'node:fs'
import { createHash } from 'node:crypto'

if (!fs.fstatSync(1).isFIFO() && !fs.fstatSync(1).isSocket()) throw Error('Ausgabe nur über Pipe')
const file = process.argv[2]
const dir = file + '.learning/'
const day = Math.floor(Date.now() / 86400000)
const rows = []
if (file && fs.existsSync(dir)) {
  const { accounts } = JSON.parse(fs.readFileSync(file, 'utf8'))
  for (const [id, a] of Object.entries(accounts)) {
    if (a.blocked || id !== a.id || rows.length >= 10000) continue
    const path = dir + createHash('sha256').update(id).digest('hex') + '.json'
    if (!fs.existsSync(path)) continue
    const r = JSON.parse(fs.readFileSync(path, 'utf8'))
    if (r.enabled !== true || r.version !== 3 || !Number.isFinite(r.changedAt)) continue
    for (const row of r.rows.slice(-Math.min(512, 10000 - rows.length))) {
      if (
        !Number.isInteger(row.day) ||
        row.day < Math.floor(r.changedAt / 86400000) ||
        day - row.day < 0 ||
        day - row.day >= 14
      )
        continue
      const { x, mask, move, action } = row
      if (
        Array.isArray(x) &&
        x.length === 140 &&
        x.slice(87, 90).every((v) => v === 0) &&
        x.every((v) => Number.isFinite(v) && v >= 0 && v <= 1) &&
        Array.isArray(mask) &&
        mask.length === 44 &&
        mask[0] &&
        mask.every((v, i) => typeof v === 'boolean' && (!i || Number(v) === x[96 + i])) &&
        Number.isInteger(move) &&
        move >= 0 &&
        move < 5 &&
        (action === null || (Number.isInteger(action) && action > 0 && mask[action]))
      )
        rows.push({ x, mask, move, action })
    }
  }
}
process.stdout.write(JSON.stringify({ format: 'lernarena-3', consent: true, rows }))
