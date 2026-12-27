// Rectangles in local metres for both maps. The collision grid already
// swapped the axes of quarter-turned plots. Undo that before rotating a roof.
export function footprint(o) {
  if (o.parcel && o.cover > 0) {
    const cross = !!(o.parcel.turn % 2)
    return { w: cross ? o.hz : o.hx, d: cross ? o.hx : o.hz, kind: 'roof' }
  }
  if (o.barrier === 'wall' || o.barrier === 'pier')
    return { w: o.hx, d: o.hz, kind: 'stone' }
  if (o.barrier === 'fence' || o.barrier === 'leaf')
    return { w: o.hx, d: o.hz, kind: 'wood' }
}

// Offline atlas, also used by the minimap. Do not join piers across a gate.
export function drawPlot(g, o) {
  const shape = footprint(o)
  if (!shape) return false
  const { w, d, kind } = shape
  g.save()
  g.translate(o.x, o.z)
  g.rotate(-o.a)
  if (kind === 'wood') {
    // At three pixels per metre a real 15 cm rail is below one pixel.
    const u = Math.max(.19, w), v = Math.max(.19, d)
    g.fillStyle = '#71452d'
    g.fillRect(-u, -v, u * 2, v * 2)
    g.restore()
    return true
  }
  g.fillStyle = '#413637'
  g.fillRect(-w, -d, w * 2, d * 2)
  if (kind === 'roof') {
    const civic = o.type === 'hall'
    const shop = o.type === 'venue' || o.type === 'tailor'
    g.fillStyle = civic ? '#477388' : shop ? '#a64b34' : '#c08e5b'
    g.fillRect(.26 - w, .26 - d, 2 * w - .52, 2 * d - .52)
    g.fillStyle = civic ? '#81aec0' : shop ? '#ea9161' : '#ffde9a'
    g.fillRect(.26 - w, .26 - d, 2 * w - .52, d - .26)
    g.fillStyle = '#fff2bb'
    g.fillRect(-.54, d - .58, 1.08, .58)
  } else if (kind === 'stone') {
    g.fillStyle = '#b7a591'
    g.fillRect(.18 - w, .18 - d, 2 * w - .36, 2 * d - .36)
  }
  g.restore()
  return true
}
