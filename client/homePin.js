// The map rotates in CSS. The house itself stays upright. The stem points at
// the exact location even when we raise the pin to avoid covering the player.
export function paintHome(g, point, player, full, active, yaw) {
  const half = g.canvas.width / 2
  const dx = point.x - player.x,
    dy = point.y - player.y
  const distance = Math.hypot(dx, dy)
  if (!full && !active && distance > half * 0.9) return
  const ratio = full ? 1 : Math.min(1, (half * 0.79) / Math.max(1, distance))
  const x = player.x + dx * ratio,
    y = player.y + dy * ratio
  const r = full ? 30 : 21
  if (full && (x < 0 || y < 0 || x > half * 2 || y > half * 2)) return
  const clamp = (n) => Math.max(r + 4, Math.min(2 * half - r - 4, n))
  const pin = { x: clamp(x), y: clamp(full ? y + (y < 88 ? 1 : -1) * 46 : y) }
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  function line(a, b, color, width) {
    g.beginPath()
    g.moveTo(a.x, a.y)
    g.lineTo(b.x, b.y)
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  }
  if (active && distance > r + 22) {
    g.setLineDash(full ? [11, 11] : [7, 9])
    const start = { x: player.x + (dx * 19) / distance, y: player.y + (dy * 19) / distance }
    line(start, { x, y }, '#102725', 7)
    line(start, { x, y }, '#90ffdc', 3)
    g.setLineDash([])
  }
  if (full) {
    line(point, pin, '#0e2421', 10)
    line(point, pin, '#82ffdb', 5)
  }
  g.translate(pin.x, pin.y)
  g.rotate((-yaw * Math.PI) / 180)
  g.scale(r / 24, r / 24)
  g.beginPath()
  g.arc(0, 0, 24, 0, Math.PI * 2)
  g.fillStyle = '#103d38'
  g.fill()
  g.lineWidth = 7
  g.strokeStyle = '#0c191b'
  g.stroke()
  g.lineWidth = 3.5
  g.strokeStyle = active ? '#ffe39a' : '#77ffda'
  g.stroke()
  g.fillStyle = '#fff0c1'
  g.beginPath()
  g.moveTo(-12, -1)
  g.lineTo(0, -11)
  g.lineTo(12, -1)
  g.lineTo(12, 12)
  g.lineTo(4, 12)
  g.lineTo(4, 3)
  g.lineTo(-4, 3)
  g.lineTo(-4, 12)
  g.lineTo(-12, 12)
  g.fill()
  const roof = { x: 0, y: -16 }
  line({ x: -16, y: -2 }, roof, '#9bffdd', 3)
  line(roof, { x: 16, y: -2 }, '#9bffdd', 3)
  g.restore()
  return pin
}
