// Both side boundaries belong to the forward half-plane. World +Z is yaw zero.
export function inFront(p, q, a = p.a || 0) {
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

// Standing still in third person permits a full orbit. An opening attack
// sends its facing before the action, without changing ordinary interactions.
export function travelYaw(current, dx, dz, view, locked) {
  if (locked) return view
  return dx || dz ? Math.atan2(dx, dz) : current
}

export function turnsToAim(data, combat, dir) {
  if (combat) return data.op === 'art' || data.op === 'cast' || data.op === 'act'
  if (dir.dx || dir.dz) return false
  return data.op === 'art' || data.op === 'cast' || (data.op === 'act' && (data.key === 1 || data.key === 2))
}
