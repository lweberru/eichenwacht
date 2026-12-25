// Fixed thresholds on solid stretches of wall. The two-metre throat overlaps
// both the parent hall and the cell, with no gaps in the collision margin.
const plans = {
  500: [
    'Mira',
    [-27, 5, 'W'],
    [22, -24, 'N'],
    [-27, -18, 'W'],
    [-14, -38, 'E'],
    [8, -66, 'N'],
    [34, -52, 'S'],
    [62, -37, 'E'],
    [61, 6, 'E'],
  ],
  700: [
    'Hagen',
    [-22, -26, 'N'],
    [22, -25, 'N'],
    [29, -19, 'E'],
    [-44, -3, 'N'],
    [-61, -56, 'N'],
    [11, -48, 'E'],
    [46, -38, 'W'],
    [64, -10, 'E'],
  ],
  900: [
    'Liora',
    [-24, -6, 'W'],
    [24, -28, 'N'],
    [-29, -22, 'W'],
    [-62, -16, 'W'],
    [-52, -52, 'N'],
    [-14, -44, 'E'],
    [30, -57, 'S'],
    [44, -40, 'W'],
  ],
  1100: [
    'Bran',
    [-22, -29, 'N'],
    [-29, -20, 'W'],
    [-48, -11, 'N'],
    [-65, -39, 'N'],
    [-55, -60, 'W'],
    [22, -66, 'N'],
    [53, -48, 'N'],
    [62, 9, 'E'],
  ],
  1300: [
    'Skadi',
    [-22, -23, 'N'],
    [23, -28, 'N'],
    [-50, -26, 'N'],
    [-39, 7, 'E'],
    [-68, -55, 'N'],
    [-31, -46, 'E'],
    [49, -63, 'E'],
    [61, -50, 'N'],
  ],
  1500: [
    'Fenna',
    [-19, -16, 'N'],
    [-26, -10, 'W'],
    [24, 10, 'E'],
    [25, -21, 'E'],
    [-45, -19, 'N'],
    [-63, -48, 'N'],
    [34, -62, 'E'],
    [54, -51, 'N'],
  ],
  1700: [
    'Jorin',
    [-25, 8, 'W'],
    [-19, -21, 'N'],
    [19, -21, 'N'],
    [-44, -22, 'N'],
    [-57, -36, 'E'],
    [-23, -59, 'E'],
    [7, -39, 'E'],
    [66, 8, 'E'],
  ],
  1900: [
    'Neris',
    [-24, 10, 'W'],
    [-22, -22, 'W'],
    [22, -22, 'E'],
    [-63, -11, 'W'],
    [-60, -41, 'W'],
    [-7, -63, 'E'],
    [64, -63, 'E'],
    [61, 10, 'E'],
  ],
  2100: [
    'Elian',
    [-17, -18, 'N'],
    [17, -18, 'N'],
    [-66, 10, 'W'],
    [-48, -18, 'E'],
    [-56, -56, 'N'],
    [-17, -46, 'E'],
    [56, -56, 'N'],
    [66, 10, 'E'],
  ],
}
const sides = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }

export function carveCells(d) {
  const [name, ...plan] = plans[d.x]
  d.cells = plan.map(([u, z, side], i) => {
    const [dx, dz] = sides[side]
    const x = d.x + u
    d.rooms.push([u + dx, z + dz, 1 + dx * dx, 1 + dz * dz], [u + 5 * dx, z + 5 * dz, 3, 3])
    return { x, z, dx, dz, index: i, level: d.x, person: i === 3 + d.floor ? name : undefined }
  })
  d.rescue = d.cells.find((c) => c.person)
}

export function buildCells(d, add) {
  const board = add('rescueOrder', d.x + 3, 22)
  Object.assign(board, { level: d.x, title: 'Vermisstenmeldung' })
  for (const c of d.cells) {
    const { x, z, dx, dz, level } = c
    const a = Math.atan2(-dx, -dz)
    const gate = add('cellGate', x, z, 1, a)
    c.id = gate.id
    Object.assign(gate, {
      level,
      index: c.index,
      title: 'Zellentor · 1 Dietrich',
      style: d.x === 900 ? 0 : d.ice ? 1 : d.theme === 'astral' ? 3 : d.theme === 'cavern' ? 2 : 0,
    })
    const item = add(c.person ? 'captive' : 'reliquary', x + 5 * dx, z + 5 * dz, 0, a)
    c.content = item
    Object.assign(item, { level, gate: gate.id, title: c.person || 'Schatz der Tiefe' })
  }
}

// Session-only access. Neither the geometry nor an actor's saved profile
// stores another party's set of open doors.
const access = new WeakMap()
export function bindDoors(actor, doors) {
  access.set(actor, doors)
}
export function unlocked(actor, id) {
  return !!access.get(actor)?.has(id)
}
export function crossesGate(d, a, b) {
  for (const gate of d.cells) {
    if (b.id === gate.id || a.id === gate.id) continue
    const { x, z, dx, dz } = gate
    const start = (a.x - x) * dx + (a.z - z) * dz
    const end = (b.x - x) * dx + (b.z - z) * dz
    if (start * end > 0 || start === end) continue
    const t = start / (start - end)
    const side = (a.x - x + (b.x - a.x) * t) * dz - (a.z - z + (b.z - a.z) * t) * dx
    if (Math.abs(side) <= 1 && !unlocked(a, gate.id) && !unlocked(b, gate.id)) return true
  }
  return false
}
export function cellVisible(state, o) {
  if (o.gate && !state.spent.includes(o.gate)) return false
  if (o.type === 'captive' || o.type === 'rescueOrder') {
    if (state.guided) return false
    const status = state.me.rescues?.[o.level]
    return o.type === 'rescueOrder' ? !status : status !== 'done'
  }
  return !state.spent.includes(o.id)
}
