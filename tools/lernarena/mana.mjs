import { inputs, outputs } from '../../server/battleObservation.js'
import { meditate, fieldInputs, fieldOutputs } from '../../server/fieldObservation.js'
export { meditate, withMeditation } from '../../server/fieldObservation.js'
import { network } from './net.mjs'

export const fieldNet = network(fieldInputs, 24, fieldOutputs, 'lernarena-3')
export const manaNet = network(inputs + 2, 24, outputs + 1, 'lernarena-mana')
// Counterfactual control. Keep the network inputs identical right up to the
// first meditation. Only mask its logit when selecting the runner-up.
export function withoutMeditation(policy) {
  return (row) => {
    if (!row.mask[meditate]) return policy(row)
    const mask = row.mask.slice()
    mask[meditate] = false
    return policy({ ...row, mask })
  }
}
