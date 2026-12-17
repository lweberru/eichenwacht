// Coordinates stay relative to each floor. The two original origins are also
// persistent atlas IDs and quest destinations and must never be reassigned.
const vestibule = [
  [0, 24, 7, 6],
  [0, 15, 2, 6],
]
export function expand(entries) {
  const [crypt, mine] = entries
  Object.assign(crypt, {
    grade: 1,
    floor: 1,
    total: 2,
    hall: 'Halle der Urnen',
    next: 900,
    hint: 'Südlich von Lichtfurt · Mittel bis schwer · 2 Ebenen',
    seals: [
      [-23, -19, 'Asche'],
      [22, 4, 'Glut'],
    ],
    stair: [19, -20],
    traps: [
      [-12, 5],
      [0, -7],
    ],
  })
  crypt.rooms.push(
    [-21, -6, 2, 7],
    [-21, -18, 6, 6],
    [-11, -18, 7, 2],
    [13, 6, 7, 2],
    [10, 12, 2, 6],
    [16, 15, 6, 3],
  )
  Object.assign(mine, {
    grade: 3,
    floor: 1,
    total: 3,
    hall: 'Vorwerk',
    next: 1100,
    hint: 'Südlich von Frostwacht · Schwer bis extrem · 3 Ebenen',
    seals: [
      [-13, 14, 'Erz'],
      [14, 14, 'Eis'],
    ],
    stair: [0, -22],
    traps: [
      [-22, -7],
      [22, -7],
      [0, -16],
    ],
  })
  mine.rooms.push(
    [-22, 12, 2, 4],
    [-16, 14, 7, 3],
    [22, 12, 2, 4],
    [16, 14, 7, 3],
    [-13, -7, 4, 4],
    [-16, -7, 5, 2],
    [13, -7, 4, 4],
    [16, -7, 5, 2],
  )
  const kiln = {
    x: 900,
    floor: 2,
    grade: 2,
    above: 500,
    hall: 'Glutgewölbe',
    // Split through the funeral galleries. A narrow central passage joins both arms.
    rooms: [
      ...vestibule,
      [0, 8, 6, 5],
      [-13, 9, 9, 2],
      [-22, 10, 6, 7],
      [14, 7, 10, 2],
      [22, 9, 6, 7],
      [-22, -1, 2, 7],
      [-18, -6, 6, 5],
      [-10, -6, 6, 2],
      [0, -6, 6, 4],
      [0, 0, 2, 5],
      [22, -4, 2, 8],
      [22, -12, 6, 5],
      [15, -12, 4, 2],
      [12, -17, 2, 7],
      [17, -23, 7, 2],
      [24, -23, 5, 5],
      [-18, -14, 2, 6],
      [-22, -22, 7, 6],
      [-10, -22, 7, 2],
      [0, -21, 8, 7],
      [7, -21, 7, 2],
    ],
    seals: [
      [-24, -23, 'Trauer'],
      [25, -24, 'Flamme'],
    ],
    vault: [0, -25],
    traps: [
      [-13, 9],
      [0, -5],
      [22, -2],
      [12, -17],
    ],
    chests: [
      [-25, 12],
      [25, 11],
      [-21, -7],
      [24, -14],
    ],
    packs: [
      ['skeleton', 1, 7],
      ['spider', -17, 9],
      ['wraith', -24, 7],
      ['slime', 23, 10],
      ['mimic', 25, 12],
      ['spider', -14, -6],
      ['wraith', -18, -7],
      ['skeleton', 0, -4],
      ['wraith', 21, -12],
      ['spider', 24, -21],
      ['skeleton', -24, -20],
      ['wraith', -18, -22],
      ['warden', 0, -20],
      ['skeleton', 5, -20],
    ],
  }
  const foundry = {
    x: 1100,
    grade: 4,
    floor: 2,
    above: 700,
    hall: 'Kettenwerk',
    next: 1300,
    // The eastern seal can be approached through the northern loop or a switchback in the south.
    rooms: [
      ...vestibule,
      [0, 9, 5, 5],
      [-10, 9, 7, 2],
      [-16, 11, 5, 6],
      [-22, 13, 5, 2],
      [-26, 8, 3, 7],
      [-23, -4, 6, 7],
      [-23, -14, 2, 7],
      [-22, -23, 7, 6],
      [-12, -23, 6, 2],
      [-4, -23, 5, 5],
      [-13, -5, 6, 2],
      [-9, -10, 3, 6],
      [-2, -14, 9, 2],
      [4, -17, 2, 6],
      [4, -5, 5, 5],
      [4, -11, 2, 5],
      [10, 9, 7, 2],
      [14, 9, 5, 6],
      [15, 1, 2, 5],
      [19, -2, 6, 2],
      [25, 1, 4, 6],
      [25, -9, 2, 6],
      [21, -14, 7, 5],
      [18, -21, 2, 5],
      [16, -25, 7, 4],
      [6, -24, 6, 2],
      [23, 14, 6, 3],
      [26, 9, 2, 5],
    ],
    seals: [
      [-25, -25, 'Amboss'],
      [25, 14, 'Kette'],
      [5, -5, 'Esse'],
    ],
    stair: [16, -26],
    traps: [
      [-16, 10],
      [-23, -13],
      [4, -14],
      [17, -2],
      [20, -14],
    ],
    chests: [
      [-26, 7],
      [-6, -23],
      [13, 12],
      [25, -16],
    ],
    packs: [
      ['bat', 1, 9],
      ['beetle', -12, 9],
      ['wraith', -19, 13],
      ['golem', -23, -3],
      ['drake', -21, -21],
      ['bat', -17, -24],
      ['beetle', -8, -10],
      ['wraith', -2, -22],
      ['golem', 2, -4],
      ['bat', 7, -4],
      ['drake', 15, 8],
      ['golem', 23, 14],
      ['mimic', 13, 13],
      ['bat', 24, 2],
      ['beetle', 18, -12],
      ['drake', 23, -14],
      ['warden', 15, -23],
    ],
  }
  const heart = {
    x: 1300,
    floor: 3,
    grade: 5,
    above: 1100,
    hall: 'Herz aus Eis',
    rooms: [
      ...vestibule,
      [0, 8, 6, 5],
      [-10, 7, 6, 2],
      [-15, 7, 4, 6],
      [-20, 1, 7, 2],
      [-25, 9, 4, 8],
      [-25, -7, 3, 8],
      [-22, -17, 6, 6],
      [-15, -23, 5, 2],
      [-11, -17, 2, 8],
      [-7, -11, 6, 2],
      [-2, -8, 5, 5],
      [-4, 0, 2, 5],
      [6, -7, 6, 2],
      [12, -7, 4, 5],
      [9, 8, 5, 2],
      [14, 10, 5, 6],
      [22, 12, 6, 2],
      [25, 5, 4, 9],
      [20, -4, 7, 2],
      [25, -10, 2, 6],
      [23, -21, 6, 7],
      [13, -22, 7, 2],
      [0, -22, 9, 7],
      [-9, -21, 4, 2],
    ],
    seals: [
      [-26, 12, 'Winter'],
      [-23, -18, 'Silber'],
      [26, 1, 'Sturm'],
    ],
    vault: [0, -26],
    traps: [
      [-15, 7],
      [-25, -8],
      [-2, -10],
      [12, -7],
      [24, 11],
      [24, -15],
      [0, -19],
    ],
    chests: [
      [-26, -15],
      [-11, -21],
      [14, 13],
      [25, -24],
      [-3, -7],
    ],
    packs: [
      ['beetle', 2, 9],
      ['bat', -12, 6],
      ['golem', -24, 10],
      ['wraith', -25, 5],
      ['drake', -21, -17],
      ['golem', -18, -16],
      ['bat', -10, -12],
      ['mimic', -2, -6],
      ['wraith', -5, -8],
      ['drake', 12, -6],
      ['golem', 14, 11],
      ['bat', 16, 8],
      ['beetle', 23, 10],
      ['wraith', 24, 3],
      ['drake', 21, -19],
      ['golem', 25, -23],
      ['beetle', -6, -23],
      ['warden', 0, -21],
      ['wraith', 6, -20],
    ],
  }
  const floors = [crypt, mine, kiln, foundry, heart]
  for (const d of floors) {
    const root = d === crypt || d === kiln ? crypt : mine
    d.ice = root === mine
    d.total = root.total
    d.z = 0
    d.tint = root.tint
    if (d.above) d.name = root.name + ' · ' + d.hall
    d.threat = ['', 'Mittel', 'Schwer', 'Schwer', 'Sehr schwer', 'Extrem'][d.grade]
    d.multiplier = [0, 1, 1.35, 1.5, 1.8, 2.25][d.grade]
  }
  return floors
}
export const activated = (p, x, index) => !!(p.seals?.[x] & (1 << index))
export const complete = (p, d) => d.seals.every((_, i) => activated(p, d.x, i))
export function buildDepths(floors, add, portals, creatures) {
  for (const [i, d] of floors.entries()) {
    if (d.above) {
      const parent = floors.find((v) => v.x === d.above)
      const [a, b] = parent.stair
      const up = add('portal', d.x, 27, 1.3)
      Object.assign(up, {
        title: 'Aufstieg · ' + parent.hall,
        style: +d.ice,
        dest: { x: d.above + a, z: b + 2.6 },
      })
      portals.push(up)
      for (const [x, z] of d.chests) add('cache', d.x + x, z)
      for (const [j, [type, x, z]] of d.packs.entries())
        creatures.push({
          type,
          x: d.x + x,
          z,
          id: 'd' + i + '-' + j,
          seconds: type === 'warden' ? 300 : 95,
        })
    }
    for (const [j, [x, z, title]] of d.seals.entries()) {
      const o = add('seal', d.x + x, z, 0.64)
      Object.assign(o, { title: 'Siegel · ' + title, style: +d.ice, index: j })
    }
    if (d.stair) {
      const [x, z] = d.stair
      const gate = add('portal', d.x + x, z, 1.3)
      const next = floors.find((q) => q.x === d.next)
      Object.assign(gate, {
        title: 'Abstieg · ' + next.hall,
        style: +d.ice,
        down: true,
        dest: { x: d.next, z: 24 },
      })
      portals.push(gate)
    } else {
      const [x, z] = d.vault
      Object.assign(add('cache', d.x + x, z), { vault: true, title: 'Kronenschatz' })
    }
  }
}
