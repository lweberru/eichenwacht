// Lab only. Pinned snapshots never send commands and have no production loader.
import { fieldNet } from './mana.mjs'

export function snapshots() {
  let current = null,
    previous = null,
    frozen = false
  return {
    stage({ version, format, weights }) {
      if (
        frozen ||
        format !== 'lernarena-3' ||
        !Number.isSafeInteger(version) ||
        version < 0 ||
        (current && version <= current.version) ||
        !Array.isArray(weights) ||
        weights.length !== fieldNet.size ||
        !weights.every((v) => Number.isFinite(v) && Math.abs(v) < 100)
      )
        throw Error('Modell abgewiesen')
      previous = current
      current = { version, decide: fieldNet.controller(weights.slice()), blocked: false }
    },
    pin() {
      const fixed = current
      return {
        version: fixed?.version,
        observe(row) {
          if (
            !fixed ||
            fixed.blocked ||
            row?.x?.length !== 140 ||
            row.mask?.length !== 44 ||
            !row.x.every(Number.isFinite) ||
            !row.mask[0]
          )
            return null
          const proposal = fixed.decide(row)
          if (!row.mask[proposal.action] || proposal.move < 0 || proposal.move > 4) return null
          return proposal
        },
      }
    },
    rollback() {
      if (current) current.blocked = true
      current = previous
      previous = null
      frozen = true
    },
  }
}
