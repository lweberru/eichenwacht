import { direction } from './quests.js'

const colors = ['#86ddff', '#ffc58d', '#dea6ff', '#aaff9e', '#ffa9be']
export function memberLink(q, index) {
  if (!q.position) return ''
  return (
    '<button class="mate-link" data-op="guideMate" data-item="' +
    q.id +
    '"><b style="background:' +
    colors[index] +
    '">' +
    (index + 1) +
    '</b><span>' +
    q.name +
    '<small></small></span><strong>Finden ›</strong></button>'
  )
}
export function updateLinks(root, s) {
  for (const button of root.querySelectorAll('.mate-link')) {
    const target = s.party?.members.find((q) => q.id === button.dataset.item)?.position
    if (!target) continue
    const text = [target.via, direction(s.me, target, false)].filter(Boolean).join(' · ')
    const label = button.querySelector('small')
    if (label.textContent !== text) label.textContent = text
  }
}

// Keep the number tied to the roster, even if somebody disconnects. Fan out
// overlapping tags, retaining the line to the reported position.
export function partyPins(members, X, Z, width, player, full, home) {
  const size = full ? 21 : 15,
    half = width / 2
  const taken = [{ x: X(player.x, player.z), y: Z(player.z, player.x), r: full ? 23 : 24 }]
  if (home) taken.push({ ...home, r: full ? 32 : 22 })
  const pins = []
  for (const [index, mate] of (members || []).entries()) {
    const p = mate.position
    if (!p || mate.id === player.id) continue
    const a = X(p.x, p.z),
      b = Z(p.z, p.x)
    const dx = a - half,
      dy = b - half,
      angle = Math.atan2(dy, dx)
    const k = full
      ? Math.min(1, (half - size - 4) / Math.max(1, Math.abs(dx), Math.abs(dy)))
      : Math.min(1, (half * 0.81) / Math.max(1, Math.hypot(dx, dy)))
    const endX = half + dx * k,
      endY = half + dy * k
    let x = endX,
      y = endY
    for (let i = 0; i < 50; i++) {
      if (
        (full ? Math.max(Math.abs(x - half), Math.abs(y - half)) : Math.hypot(x - half, y - half)) <=
          half - size - 2 &&
        taken.every((q) => Math.hypot(x - q.x, y - q.y) > q.r + size + 2)
      )
        break
      const t = angle + (i * Math.PI) / 6,
        r = (2 * size + 8) * (1 + Math.floor(i / 12))
      x = endX + Math.cos(t) * r
      y = endY + Math.sin(t) * r
    }
    const pin = { id: mate.id, index, x, y, endX, endY, r: size }
    taken.push(pin)
    pins.push(pin)
  }
  return pins
}
export function paintParty(c, s, X, Z, full, selected, home) {
  const g = c.getContext('2d')
  const yaw = full ? 0 : parseFloat(c.parentElement.style.getPropertyValue('--yaw')) || 0
  c.partyPins = partyPins(s.party?.members, X, Z, c.width, s.me, full, home)
  for (const pin of c.partyPins) {
    const { x, y, index, r, endX, endY } = pin
    const color = colors[index]
    g.save()
    g.beginPath()
    g.moveTo(endX, endY)
    g.lineTo(x, y)
    g.lineWidth = 4
    g.strokeStyle = color
    g.stroke()
    g.translate(x, y)
    g.rotate((-yaw * Math.PI) / 180)
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.lineWidth = pin.id === selected ? 8 : 5
    g.strokeStyle = pin.id === selected ? '#fff4c2' : '#101921'
    g.stroke()
    g.fillStyle = color
    g.fill()
    g.fillStyle = '#102335'
    g.font = 'bold ' + r * 1.52 + 'px Inter'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(String(index + 1), 0, 1)
    g.restore()
  }
}
