// Frozen, synthetic training results. Never load new weights from the training feed.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { fieldInputs, fieldOutputs } from './fieldObservation.js'

function approved(dir, name, digest) {
  const data = readFileSync(join(dir, name))
  if (createHash('sha256').update(data).digest('hex') !== digest) throw Error('Modellstand nicht freigegeben')
  return JSON.parse(data)
}

export function approvedModels(dir) {
  const weights = approved(dir, '7.json', '4a1bde2b0f8ee1ff4af1c03b620791e905dd78eac7753360b89129bca7c690ad')
  const gru = approved(dir, 'memory.json', '5928251f35577c178280a0665a08afb7f2f7bada6a206d621b6e4effb95b9d05')
  const vector = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite)
  const matrix = (v, n, k) => Array.isArray(v) && v.length === n && v.every((row) => vector(row, k))
  if (
    !matrix(gru[0], 36, 4) ||
    !matrix(gru[1], 36, 12) ||
    !vector(gru[2], 36) ||
    !vector(gru[3], 36) ||
    !matrix(gru[4], 2, 12) ||
    !vector(gru[5], 2) ||
    !vector(weights, 4609) ||
    fieldInputs !== 140 ||
    fieldOutputs !== 44
  )
    throw Error('Inkompatibles Kampfmodell')
  return { decide: controller(weights), gru }
}

// Series 7. Same order and tie-breaking as the laboratory network.
export function controller(weights) {
  return ({ x, mask }) => {
    if (x.length !== fieldInputs || !x.every(Number.isFinite) || mask.length !== fieldOutputs || !mask[0])
      return null
    let offset = 0
    function dot(input) {
      let total = 0
      for (const value of input) total += weights[offset++] * value
      return total + weights[offset++]
    }
    const hidden = Array.from({ length: 24 }, () => Math.tanh(dot(x)))
    function best(n, allowed) {
      let index = 0,
        top = -Infinity
      for (let i = 0; i < n; i++) {
        const value = dot(hidden)
        if ((!allowed || allowed[i]) && value > top) {
          top = value
          index = i
        }
      }
      return index
    }
    return { move: best(5), action: best(fieldOutputs, mask) }
  }
}

// PyTorch GRU gate order: reset, update, candidate. State belongs to one target.
export function memory([input, hidden, b1, b2, head, bias]) {
  const layer = (x, w, b) => w.map((row, i) => row.reduce((s, v, j) => s + v * x[j], b[i]))
  const sigmoid = (x) => 1 / (1 + Math.exp(-x))
  const n = head[0].length
  let h = Array(n).fill(0)
  return (x) => {
    const a = layer(x, input, b1),
      b = layer(h, hidden, b2)
    h = h.map((last, i) => {
      const r = sigmoid(a[i] + b[i]),
        z = sigmoid(a[n + i] + b[n + i])
      return (1 - z) * Math.tanh(a[2 * n + i] + r * b[2 * n + i]) + z * last
    })
    return layer(h, head, bias)
  }
}
