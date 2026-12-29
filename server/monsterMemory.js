// Per creature and current visible opponent only. No account data or saved history.
const lifetime = 20000
function mark(events, now) {
  if (events.length === 4) events.shift()
  events.push(now)
}
function weight(events, now) {
  while (events.length && now - events[0] >= lifetime) events.shift()
  return events.reduce((n, t) => n + Math.min(1, (t + lifetime - now) / 8000), 0)
}
export function encounterMemory(id, now) {
  let seed = now | 0
  for (const c of String(id)) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619)
  return {
    seed,
    side: variety(seed, 0, 9) < 0 ? 1 : -1,
    born: now,
    retreat: [],
    turns: [],
    fields: [],
    seen: new WeakSet(),
    run: 0,
    pauseUntil: 0,
    retryAt: 0,
  }
}

// One small preference per action for a whole manoeuvre. Independent of game RNG.
function variety(seed, slot, index) {
  let x = seed ^ Math.imul(slot + 1, 0x9e3779b1) ^ Math.imul(index + 1, 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296 - 0.5
}

export function recall(mem, profile, m, q, d, now, zones, row) {
  const { group, traits } = profile
  const [, mind, , , , agility, anticipate, , risk] = traits
  const prev = mem.last
  const dx = q.x - prev?.x,
    dz = q.z - prev?.z
  const stride = Math.hypot(dx, dz)
  const continuous = prev && now - prev.at <= 450 && stride < 3.6
  const moving = continuous && stride > 0.16
  if (moving && dx * (q.x - m.x) + dz * (q.z - m.z) > 0.55 * stride * d) {
    mem.run += stride
    if (mem.run >= 2.4) {
      mark(mem.retreat, now)
      mem.run = 0
    }
  } else mem.run = 0
  if (moving && prev.stride && dx * prev.dx + dz * prev.dz < -0.5 * stride * prev.stride) mark(mem.turns, now)
  mem.last = { at: now, x: q.x, z: q.z, dx, dz, stride: moving ? stride : 0, d }

  // Only count separate harmful areas from this opponent on our path.
  for (const z of zones) {
    if (z.owner !== q || mem.seen.has(z.token) || !z.threat) continue
    mem.seen.add(z.token)
    mark(mem.fields, now)
  }
  const retreat = Math.min(1, weight(mem.retreat, now) / 2)
  const feints = Math.min(1, weight(mem.turns, now) / 2)
  const repeated = Math.min(1, Math.max(0, weight(mem.fields, now) - 1))
  const alert = repeated * mind * (1 - risk)
  // A prey animal slipped away before the ambush could connect. Regroup briefly.
  if (
    group === 'ambush' &&
    !m.elite &&
    continuous &&
    prev.d <= 2.1 &&
    d > 2.3 &&
    row.x[13] &&
    now >= mem.retryAt
  ) {
    mem.pauseUntil = now + 600
    mem.retryAt = now + 6000
  }
  if (now < mem.pauseUntil && d > 2.3 && !row.mask[3] && !row.mask[7]) row.mask[6] = true
  const bias = (row.bias = Array(row.mask.length).fill(0))
  const slot = Math.floor((now - mem.born) / 2400)
  // Keep strikes, cover and danger responses outside the variation lottery.
  if (!row.mask[7] && !row.mask[3] && !row.mask[5]) {
    for (const i of [0, 1, 2, 4, 6, 8])
      if (row.mask[i])
        bias[i] = variety(mem.seed, slot, i) * 0.14 * agility + (mem.previous === i ? 0.024 : 0)
    bias[1] += 0.18 * retreat * anticipate - 0.32 * feints * mind
    if (group === 'solitary') bias[0] += 0.12 * retreat * row.x[20]
    if (now < mem.pauseUntil) bias[6] += 0.4
  }
  if (!row.mask[7]) bias[3] += 0.52 * alert
  return {
    // Scale only the existing, bounded forecast. Slow heavy creatures stay direct.
    lead: (1 + 0.38 * retreat * anticipate) * (1 - 0.8 * feints * mind),
    reverse: alert > 0.15,
  }
}
