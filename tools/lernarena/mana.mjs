// Synthetic extension only. Leave recorded v2 observations and legacy weights unchanged.
import { inputs, outputs } from '../../server/battleObservation.js'
import { maxima, rank } from '../../client/progression.js'
import { network } from './net.mjs'

export const meditate = outputs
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
export function withMeditation(row, g, s) {
  const { p } = s
  const mage = p.weapon === 'magic'
  const allowed =
    mage &&
    p.mp < maxima(p).mp &&
    p.hp > 0 &&
    !p.death &&
    !s.art &&
    !s.saddle &&
    !s.away &&
    !p.jail &&
    !p.trip &&
    !p.room &&
    !(p.stunnedUntil > g.now || p.silencedUntil > g.now || s.next > g.now)
  const split = inputs - outputs + 1
  const x = [
    ...row.x.slice(0, split),
    mage ? rank(p, 'meditation') / 100 : 0,
    ...row.x.slice(split),
    Number(allowed),
  ]
  return {
    x,
    mask: [...row.mask, allowed],
    commands: [...row.commands, allowed ? { op: 'skill', skill: 'meditation' } : null],
  }
}
