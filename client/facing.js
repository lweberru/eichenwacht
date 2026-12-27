// Both side boundaries belong to the forward half-plane. World +Z is yaw zero.
export function inFront(p, q) {
  const a = p.a || 0
  return (q.x - p.x) * Math.sin(a) + (q.z - p.z) * Math.cos(a) >= -1e-7
}

export function shotHeading(p, heading) {
  if (!Number.isFinite(heading)) return undefined
  return Math.cos(heading - (p.a || 0)) >= -1e-7 ? heading : p.a || 0
}

// Shared by server movement and local prediction, including diagonal input.
export function combatStride(a, dx, dz) {
  const length = Math.hypot(dx, dz)
  if (!length) return 1
  const forward = (dx * Math.sin(a) + dz * Math.cos(a)) / length
  return forward >= 0.7071 ? 1 : forward <= -0.7071 ? 0.7 : 0.85
}
