import { westWall, northWall, east, south } from './land.js'

const atlas = new Image()
atlas.src = './art/karte.webp'

// Paint a subtle alpine mountain border along the impassable western and northern edges
// so the 2D map matches the 3D world's natural mountain and ocean frame.
function paintBorderMountains(g, X, Z, k) {
  g.save()
  const swCoast = south(-680)
  const neCoast = east(-680)

  // Western mountain belt (from NW corner down to SW sea cliffs)
  g.beginPath()
  g.moveTo(X(-720), Z(-720))
  for (let z = -720; z <= swCoast + 6; z += 18) g.lineTo(X(westWall(z) + 6), Z(z))
  g.lineTo(X(-720), Z(swCoast + 16))
  g.closePath()
  g.fillStyle = '#474f56'
  g.fill()

  // Northern mountain belt (from NW corner east to NE sea cliffs)
  g.beginPath()
  g.moveTo(X(-720), Z(-720))
  for (let x = -720; x <= neCoast + 6; x += 18) g.lineTo(X(x), Z(northWall(x) + 6))
  g.lineTo(X(neCoast + 16), Z(-720))
  g.closePath()
  g.fillStyle = '#5b6a78'
  g.fill()

  // Crisp peak triangles along both borders for readability at any zoom level
  const drawPeak = (wx, wz, size, snowy) => {
    const px = X(wx),
      py = Z(wz),
      s = Math.max(2.5, size * k)
    g.beginPath()
    g.moveTo(px - s, py + s * 0.55)
    g.lineTo(px, py - s * 0.9)
    g.lineTo(px + s, py + s * 0.55)
    g.closePath()
    g.fillStyle = snowy ? '#7b8a99' : '#65645c'
    g.fill()
    g.beginPath()
    g.moveTo(px - s * 0.44, py - s * 0.25)
    g.lineTo(px, py - s * 0.9)
    g.lineTo(px + s * 0.44, py - s * 0.25)
    g.closePath()
    g.fillStyle = snowy ? '#eef5fb' : '#cfd7dc'
    g.fill()
  }
  for (let z = -690; z <= swCoast - 8; z += 30) {
    drawPeak(westWall(z) - 18, z, 15, z < -180)
  }
  for (let x = -660; x <= neCoast - 8; x += 30) {
    drawPeak(x, northWall(x) - 18, 16, true)
  }
  g.restore()
}

export function surface(g, X, Z, k) {
  const w = g.canvas.width
  g.fillStyle = '#14364a'
  g.fillRect(0, 0, w, w)
  if (atlas.naturalWidth) {
    g.drawImage(atlas, X(-720), Z(-720), 1152 * k, 1152 * k)
    paintBorderMountains(g, X, Z, k)
  }
  return !!atlas.naturalWidth
}
export function ready(callback) {
  if (!atlas.naturalWidth) atlas.addEventListener('load', callback, { once: true })
}
