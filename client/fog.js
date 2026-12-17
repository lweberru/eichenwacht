import { chartFor, indexAt, seen } from './exploration.js'
import { floorAt } from './depths.js'

// Draw above terrain and markers. Only the player arrow is drawn on top of the mist.
export function readSurvey(p, { zone, mask }) {
  const chart = chartFor(p)
  if (chart.zone !== zone) return
  const data = Uint8Array.from(atob(mask), (c) => c.charCodeAt(0))
  const veil = document.createElement('canvas')
  const scale = 5
  veil.width = veil.height = chart.size * scale
  const g = veil.getContext('2d')
  const sky = g.createLinearGradient(0, 0, veil.width, veil.height)
  sky.addColorStop(0, '#2d4652')
  sky.addColorStop(0.54, '#192734')
  sky.addColorStop(1, '#344757')
  g.fillStyle = sky
  g.fillRect(0, 0, veil.width, veil.height)
  for (let i = 0; i < 96; i++) {
    const x = ((i * 0.618) % 1) * veil.width,
      y = ((i * 0.361) % 1) * veil.height,
      r = veil.width * (0.045 + (i % 7) * 0.016)
    const puff = g.createRadialGradient(x, y, 0, x, y, r)
    puff.addColorStop(0, i % 3 ? '#acccdb13' : '#050f1a38')
    puff.addColorStop(1, '#abcdea00')
    g.fillStyle = puff
    g.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  g.strokeStyle = '#aac2d51c'
  for (let i = 1; i < 12; i++) {
    const a = (veil.width * i) / 12
    g.beginPath()
    g.moveTo(a, 0)
    g.lineTo(a, veil.height)
    g.moveTo(0, a)
    g.lineTo(veil.width, a)
    g.stroke()
  }
  let count = 0,
    total = 0
  g.globalCompositeOperation = 'destination-out'
  g.fillStyle = 'black'
  g.beginPath()
  for (let j = 0; j < chart.size; j++) {
    let start = -1
    for (let i = 0; i <= chart.size; i++) {
      if (
        i < chart.size &&
        (!chart.dungeon || floorAt(chart.dungeon, chart.left + i + 0.5, chart.top + j + 0.5))
      )
        total++
      if (i < chart.size && seen(data, j * chart.size + i)) {
        count++
        if (start < 0) start = i
      } else if (start >= 0) {
        g.rect(start * scale, j * scale, (i - start) * scale, scale)
        start = -1
      }
    }
  }
  g.fill()
  g.globalCompositeOperation = 'source-over'
  // Feather inward on the explored side only. Unexplored terrain remains opaque.
  if (!chart.dungeon) {
    const edge = document.createElement('canvas')
    edge.width = edge.height = chart.size
    edge.getContext('2d').drawImage(veil, 0, 0, edge.width, edge.height)
    g.imageSmoothingQuality = 'high'
    for (let i = 0; i < 2; i++) g.drawImage(edge, 0, 0, veil.width, veil.height)
  }
  return {
    zone,
    owner: p.id,
    known: (x, z) => seen(data, indexAt(chart, x, z)),
    percent: ((count * 100) / total).toFixed(1).replace('.', ','),
    paint(ctx, X, Z, k) {
      const x = X(chart.left),
        y = Z(chart.top),
        span = chart.size * chart.cell * k,
        w = ctx.canvas.width
      ctx.drawImage(veil, x, y, span, span)
      ctx.fillStyle = '#192837'
      if (x > 0) ctx.fillRect(0, 0, x, w)
      if (y > 0) ctx.fillRect(0, 0, w, y)
      if (x + span < w) ctx.fillRect(x + span, 0, w, w - x - span, w)
      if (y + span < w) ctx.fillRect(0, y + span, w, w - y - span)
    },
  }
}
