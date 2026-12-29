// The same format is checked during packaging and before replacing the search index.
import { createHash } from 'node:crypto'

export const releaseId = /^[a-f0-9]{64}$/
export const gameVersion = /^\d+\.\d+\.\d+$/
const digest = data => createHash('sha256').update(JSON.stringify(data)).digest('hex')
const text = s => typeof s === 'string' && s.trim().length > 0
export function validate(data, expected) {
  const { schema, build, version, rows, names, checksum } = data
  if (schema !== 1 || (expected && expected !== build) || typeof build !== 'string' || (build !== 'bundled' && !releaseId.test(build)) ||
      typeof version !== 'string' || !gameVersion.test(version) ||
      !Array.isArray(names) || names.length < 250 || !names.every(n => text(n.name) && text(n.en)) ||
      !Array.isArray(rows) || rows.length < 700 || !rows.every(r => text(r.section) && text(r.text) && typeof r.item === 'boolean') ||
      !rows.some(r => r.item) || !rows.some(r => r.section === 'Zauber') ||
      checksum !== digest({ schema, build, version, names, rows }))
    throw Error('Ungültiges Spielwissen')
  return data
}
export function pack(build, version, names, rows) {
  const data = { schema: 1, build, version, names, rows }
  return validate({ ...data, checksum: digest(data) })
}
