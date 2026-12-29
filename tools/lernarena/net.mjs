import { random } from '../../client/world.js'
import { moves, actions } from './arena.mjs'

// Shared tanh layer, separate movement and spell logits. Last weight per row is bias.
export function network(inputs, hidden, count, format) {
  const split = moves.length,
    outputs = split + count
  const start = (inputs + 1) * hidden
  const size = start + (hidden + 1) * outputs
  function fresh(seed) {
    const rand = random(seed)
    return Array.from({ length: size }, () => rand() - 0.5)
  }
  function layer(w, offset, x, n, activate) {
    const out = []
    for (let i = 0; i < n; i++) {
      let v = 0
      for (const input of x) v += w[offset++] * input
      v += w[offset++]
      out.push(activate ? Math.tanh(v) : v)
    }
    return out
  }
  function forward(w, { x, mask }) {
    const h = layer(w, 0, x, hidden, true)
    const logits = layer(w, start, h, outputs, false)
    for (let i = 0; i < mask.length; i++) if (!mask[i]) logits[split + i] = -Infinity
    return { h, m: logits.slice(0, split), a: logits.slice(split) }
  }
  const best = (v) => v.indexOf(Math.max(...v))
  const controller = (w) => (sample) => {
    const { m, a } = forward(w, sample)
    return { move: best(m), action: best(a) }
  }

  // Reset hidden gradients for every example. Mask impossible actions before softmax.
  function error(v, label) {
    if (label === null) return v.map(() => 0)
    const max = Math.max(...v)
    const p = v.map((z) => Math.exp(z - max))
    const total = p.reduce((a, b) => a + b)
    return p.map((z, i) => z / total - Number(i === label))
  }

  function imitate(initial, rows, epochs = 12, learningRate = 0.05) {
    const w = initial.slice(),
      shuffled = rows.slice(),
      rand = random(8244)
    for (let epoch = 0; epoch < epochs; epoch++) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1))
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }
      for (const row of shuffled) {
        const { h, m, a } = forward(w, row)
        const delta = error(m, row.move).concat(error(a, row.action))
        const back = h.map(() => 0)
        let k = start
        const rate = learningRate / (1 + epoch / 5)
        for (const d of delta) {
          for (let i = 0; i < hidden; i++) {
            back[i] += w[k] * d
            w[k++] -= rate * d * h[i]
          }
          w[k++] -= rate * d
        }
        k = 0
        for (let i = 0; i < hidden; i++) {
          const d = rate * back[i] * (1 - h[i] ** 2)
          for (const v of row.x) w[k++] -= d * v
          w[k++] -= d
        }
      }
    }
    return w
  }

  // Demonstrations contain no account, player identifiers, positions, chat or free text.
  function demonstrations(data) {
    if (
      data?.format !== format ||
      data.consent !== true ||
      !Array.isArray(data.rows) ||
      !data.rows.length ||
      data.rows.length > 10000
    )
      throw Error('Keine freigegebene Lernprobe')
    return data.rows.map(({ x, mask, move, action }) => {
      if (
        !Array.isArray(x) ||
        x.length !== inputs ||
        !x.every((v) => Number.isFinite(v) && v >= 0 && v <= 1) ||
        !Array.isArray(mask) ||
        mask.length !== count ||
        mask[0] !== true ||
        !mask.every((v, i) => typeof v === 'boolean' && (!i || Number(v) === x[inputs - count + i])) ||
        !Number.isInteger(move) ||
        move < 0 ||
        move >= split ||
        (action !== null && (!Number.isInteger(action) || action < 0 || action >= count || !mask[action]))
      )
        throw Error('Ungültige Lernprobe')
      return { x, mask, move, action }
    })
  }
  return { size, fresh, imitate, controller, demonstrations, forward }
}
export const { size, fresh, imitate, controller, demonstrations } = network(
  14,
  8,
  actions.length,
  'lernarena-1',
)
