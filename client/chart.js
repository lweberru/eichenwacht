const atlas = new Image()
atlas.src = './art/karte.webp'
export function surface(g, X, Z, k) {
  const w = g.canvas.width
  g.fillStyle = '#14364a'
  g.fillRect(0, 0, w, w)
  if (atlas.naturalWidth) g.drawImage(atlas, X(-384), Z(-384), 768 * k, 768 * k)
  return !!atlas.naturalWidth
}
export function ready(callback) {
  if (!atlas.naturalWidth) atlas.addEventListener('load', callback, { once: true })
}
