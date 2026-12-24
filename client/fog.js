import {
  blockSize,
  blocksAcross,
  mistOpacity,
  expandMap,
  chartFor,
  indexAt,
  seen,
} from './exploration.js'
import { floorAt } from './depths.js'

function decode(chart, mask) {
  const size = Math.ceil(chart.size ** 2 / 8)
  if (
    typeof mask !== 'string' ||
    (mask.length !== Math.ceil(size / 3) * 4 && mask.length !== (chart.dungeon ? 1068 : 5400))
  )
    return
  try {
    const raw = atob(mask)
    if (raw.length === size || raw.length === (chart.dungeon ? 800 : 4050))
      return expandMap(Uint8Array.from(raw, (c) => c.charCodeAt(0)))
  } catch {
    /* Ignore incomplete or invalid local data. */
  }
}

// Only cache masks received for the active character. No client data is
// uploaded. A new browser gets the same complete chart from the server.
export function atlas(storage = () => window.localStorage) {
  let key, bits, last
  return (p, packet) => {
    if (p.room) {
      key = bits = last = undefined
      return
    }
    const chart = chartFor(p)
    const id = 'eichenwacht:map:v1:' + p.id + ':' + chart.zone
    if (key !== id) {
      key = id
      bits = last = undefined
      try {
        bits = decode(chart, storage().getItem(key))
      } catch {
        /* Private browsing. */
      }
    }
    if (packet?.zone === chart.zone && packet.mask !== last) {
      const incoming = decode(chart, packet.mask)
      if (incoming) {
        last = packet.mask
        // Discovery is permanent. A smaller or late snapshot cannot hide a known cell.
        if (!bits || incoming.some((v, i) => v & ~bits[i])) {
          if (bits) for (let i = 0; i < bits.length; i++) incoming[i] |= bits[i]
          bits = incoming
          try {
            storage().setItem(key, btoa(String.fromCharCode(...bits)))
          } catch {
            /* The server retains the map. */
          }
        }
      }
    }
    return bits
  }
}

// Test visibility is a view, never a bitmap. Feeding an all-ones mask into
// atlas() would permanently union it into the character's local discoveries.
export function testSurvey(p) {
  const chart = chartFor(p)
  return {
    zone: chart.zone,
    owner: p.id,
    known: (x, z) => indexAt(chart, x, z) >= 0,
    paint() {},
  }
}

// Reuse the two drawing surfaces while walking, including across relogs.
export function surveyReader() {
  const read = atlas()
  const veil = document.createElement('canvas'),
    edge = document.createElement('canvas')
  let previous, result, preview, ageKey
  return (p, packet, testing = false) => {
    if (testing && !p.room) {
      if (preview?.owner !== p.id || preview.zone !== chartFor(p).zone) preview = testSurvey(p)
      return preview
    }
    const data = read(p, packet)
    const nextAge = packet?.dates ? JSON.stringify([packet.day, packet.dates, p.skills?.map]) : ageKey
    if (previous !== data || ageKey !== nextAge) {
      ageKey = nextAge
      previous = data
      result = data && drawSurvey(p, data, veil, edge, packet)
    }
    return result
  }
}

// Draw above terrain and markers. Only the player arrow is drawn on top of the mist.
function drawSurvey(p, data, veil, edge, packet) {
  const chart = chartFor(p)
  const scale = 5
  if (veil.width !== chart.size * scale) veil.width = veil.height = chart.size * scale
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
    if (edge.width !== chart.size) edge.width = edge.height = chart.size
    const downsample = edge.getContext('2d')
    downsample.clearRect(0, 0, edge.width, edge.height)
    downsample.drawImage(veil, 0, 0, edge.width, edge.height)
    g.imageSmoothingQuality = 'high'
    for (let i = 0; i < 2; i++) g.drawImage(edge, 0, 0, veil.width, veil.height)
  }
  if (packet?.dates) {
    const n = blocksAcross(chart),
      side = blockSize * scale
    g.fillStyle = '#192837'
    for (let i = 0; i < n * n; i++) {
      const opacity = mistOpacity(
        packet.day - (packet.dates[i] ?? packet.dates.since),
        p.skills.map || 0,
      )
      if (!opacity) continue
      g.globalAlpha = opacity
      g.fillRect((i % n) * side, Math.floor(i / n) * side, side, side)
    }
    g.globalAlpha = 1
  }
  return {
    zone: chart.zone,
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
      if (x + span < w) ctx.fillRect(x + span, 0, w - x - span, w)
      if (y + span < w) ctx.fillRect(0, y + span, w, w - y - span)
    },
  }
}
