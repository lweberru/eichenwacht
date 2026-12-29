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
