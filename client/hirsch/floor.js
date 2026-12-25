const bar = { x: -5.25, z: -4.6, radius: 3.58 }
// South door stays clear for arrival and reconnect. Alternate the service
// wing and open the dance floor towards different tables in each house.
const layouts = [
  [1, [-8.6, 2.1], [-3.72, 4.2], [3.9, 3.8], [9.9, 1.9], [-8.75, 7.36], [8.36, 5.63]],
  [1, [-9.1, 1.73], [-3.84, 5.82], [4.32, 5.97], [9.27, 1.33], [-8.75, 7.36], [4.92, 1.33]],
  [-1, [-8.7, 1.58], [-3.91, 2.54], [4.36, 5.65], [9.76, 1.62], [-8.75, 7.36], [-3.82, 7.15]],
  [-1, [-8.77, 1.7], [-4.04, 5.58], [4.1, 1.56], [9.36, 1.5], [-8.75, 7.36], [4.42, 6.52]],
  [1, [-8.81, 1.29], [-3.72, 2.72], [4.02, 6.6], [9.21, 1.5], [-8.75, 7.36], [4.8, 1.42]],
  [-1, [-9.14, 1.65], [-3.67, 6.21], [4.1, 3.16], [9.77, 1.42], [-8.75, 7.36], [8.48, 6.41]],
  [1, [-8.79, 1.7], [-3.87, 3.89], [4.43, 1.83], [9.23, 1.32], [-8.75, 7.36], [3.97, 6.14]],
]
export function floor(station, hall, seats, company) {
  const [sign, ...points] = layouts[station]
  const dance = points.pop(),
    tables = points
  const pillars = [
    [-10.15, -1.92],
    [-1.03, -1.92],
    [1.42, -2.35],
    [9.85, -2.35],
    [-11.9, 4.1],
    [-6.36, 4.1],
    [6.55, 4.1],
    [11.9, 4.1],
  ]
  const places = seats.map(({ a, place }, i) => {
    if (i < 7) {
      const t = (i - 3) * 0.417
      return { place, x: bar.x + 4.22 * Math.sin(t), z: bar.z + 4.22 * Math.cos(t), a: t + Math.PI }
    }
    const [x, z] = tables[Math.floor((i - 7) / 4)]
    return { place, x: x - 1.51 * Math.sin(a), z: z - 1.51 * Math.cos(a), a }
  })
  const stage = [
    [2.65, -3.61, 0.12],
    [5.66, -3.62, 0],
    [8.51, -3.64, -0.38],
    [6.93, -3.49, -0.32],
    [4.34, -3.48, -0.18],
  ]
  const troupe = company.map((p, i) => {
    if (p.seat != null) return { ...p, ...places[p.seat] }
    const [x, z, a] = stage[i - 12]
    return { ...p, x, z, a }
  })
  // x, z, heading from north, elevation angle
  const views = {
    Eingang: [0, 9.08, 0, 0.093],
    Tresen: [-1.68, 1.86, 0.648, 0.216],
    Bühne: [station ? 5.8 : 4.8, station ? 0.45 : 1.18, station ? 0.067 : -0.067, 0.06],
    Kamin: [-7.5, -0.35, 1.86, 0],
    'Tisch 5': [-6.64, 8.38, 1.087, -0.152],
  }
  const friends = [
    [-0.84, -5.72],
    [-0.32, -6.78],
  ]
  const circles = [
    ...friends.map(([x, z]) => [x, z, 0.39]),
    [bar.x, bar.z, bar.radius],
    ...tables.map(([x, z]) => [x, z, 1.06]),
    ...pillars.map(([x, z]) => [x, z, 0.48]),
    ...places.map((s) => [s.x, s.z, 0.38]),
    [...dance, 0.93],
  ]
  const boxes = [
    [-9.1, -1.34, -10, bar.z],
    [1.32, 10, -10, -1.65],
    [-13.1, -11.46, -1.2, 2.4],
    [-11.97, -6, 9, 10],
    [10.8, 13.1, -9.6, -4.3],
    [10.8, 13.1, 6.3, 9.85],
  ]
  // Render geometry in local coordinates. Interactions, cameras, audio and
  // server positions use the same reflection about the entrance axis.
  const orient = (p) => ({ ...p, x: p.x * sign, a: p.a * sign })
  for (const v of Object.values(views)) {
    v[0] *= sign
    v[2] *= sign
  }
  function clear(x, z, fromX, fromZ) {
    x *= sign
    fromX *= sign
    const edge = 0.27
    if (Math.abs(x) > hall.w - 0.56 || Math.abs(z) > hall.d - 0.62) return false
    for (const [u, v, r] of circles) {
      const dist = (x - u) ** 2 + (z - v) ** 2
      if (dist >= (r + edge) ** 2) continue
      // A seat snaps to the centre of its chair. Always permit standing up
      // and stepping away without permitting entry from outside the circle.
      if (r === 0.38 && dist > (fromX - u) ** 2 + (fromZ - v) ** 2) continue
      return false
    }
    for (const [l, r, n, s] of boxes) if (x > l - edge && x < r + edge && z > n - edge && z < s + edge) return false
    return true
  }
  function move(p, dx, dz, origin = 0) {
    // Subdivide long frames, then slide along furniture.
    const steps = Math.ceil(Math.hypot(dx, dz) / 0.075)
    for (let i = 0; i < steps; i++) {
      if (clear(p.x - origin + dx / steps, p.z, p.x - origin, p.z)) p.x += dx / steps
      if (clear(p.x - origin, p.z + dz / steps, p.x - origin, p.z)) p.z += dz / steps
    }
  }
  return {
    station,
    sign,
    dance,
    bar,
    tables,
    pillars,
    places,
    troupe,
    friends,
    views,
    circles,
    boxes,
    clear,
    move,
    guests: troupe.map(orient),
    seats: places.map(orient),
  }
}
