import { extend } from './deepWings.js'

// Coordinates stay relative to each floor. The two original origins are also
// persistent atlas IDs and quest destinations and must never be reassigned.
const vestibule = [
  [0, 24, 7, 6],
  [0, 15, 2, 6],
]
export function expand(entries) {
  const [crypt, mine, cavern, astral] = entries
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
    // Additional hidden crypt alcove, southern loop and ossuary gallery
    [-12, 14, 5, 3],
    [-10, 10, 2, 4],
    [-25, -10, 3, 4],
    [11, -6, 4, 4],
    [15, -6, 5, 2],
    [5, -6, 4, 2],
  )
  crypt.shrines = [[11, -6, 'Aschenschrein']]
  crypt.inscriptions = [
    [
      -13,
      15,
      'Grabschrift der Urnen',
      '„Acht Glocken trugen die Gründer hinab. Wer das Westgewölbe betritt, meide die Glutplatten im Norden.“',
    ],
  ]
  crypt.pillars = [
    [-4, 5, 0.72],
    [4, 5, 0.72],
    [-4, -17, 0.72],
    [4, -17, 0.72],
  ]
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
    // Additional mining shafts & hidden ore vault
    [0, -7, 4, 4],
    [-6, -7, 4, 2],
    [6, -7, 4, 2],
    [0, -1, 2, 4],
  )
  mine.shrines = [[0, -7, 'Frostquell']]
  mine.inscriptions = [
    [
      -13,
      -5,
      'Tafel der Stollenmeister',
      '„Im tiefsten Eis ruht das Herz des Schlunds. Nur wer beide Siegel weckt, öffnet die Kettenkammer.“',
    ],
  ]
  mine.pillars = [
    [-3, -19, 0.72],
    [3, -19, 0.72],
    [-19, -15, 0.72],
    [19, -15, 0.72],
  ]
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
    shrines: [[-4, -6, 'Schrein der Glut']],
    inscriptions: [
      [
        23,
        -22,
        'Chronik des Glutgewölbes',
        '„Zwischen Trauer und Flamme wacht der Hüter über den Kronenschatz. Ein Schritt zur Seite rettet vor seinem Schlag.“',
      ],
    ],
    pillars: [
      [-4, -21, 0.72],
      [4, -21, 0.72],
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
    shrines: [[-13, -12, 'Eisbrunnen des Kettenwerks']],
    inscriptions: [
      [
        -4,
        -24,
        'Inschrift der Esse',
        '„Drei Siegel binden die Tiefen. Der östliche Bogen verbirgt eine Abkürzung am Rand des Abgrunds.“',
      ],
    ],
    pillars: [
      [-22, -23, 0.72],
      [24, -10, 0.72],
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
    shrines: [[-2, -8, 'Schrein des Nordlichts']],
    inscriptions: [
      [
        23,
        -22,
        'Vermächtnis des Herzens',
        '„Kalt wie Glas, tief wie der Fjord – wer die drei Zeichen im Ring entfacht, fordert den letzten Wächter.“',
      ],
    ],
    pillars: [
      [-5, -22, 0.76],
      [5, -22, 0.76],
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
  Object.assign(cavern, {
    grade: 3,
    floor: 1,
    total: 2,
    hall: 'Leuchtende Grotte',
    next: 1700,
    seals: [
      [-21, 12, 'Moos'],
      [21, -12, 'Smaragd'],
    ],
    stair: [18, -24],
    traps: [
      [-11, 7],
      [10, 6],
      [-2, -18],
    ],
    shrines: [[-22, -7, 'Smaragdquelle']],
    inscriptions: [
      [
        0,
        6,
        'Bergmannszeichen der Grotte',
        '„Tief unter der Steppe wachsen grüne Kristalle wie Bäume. Hüte dich vor dem lebenden Koloss im Dom darunter.“',
      ],
    ],
    pillars: [
      [3, -15, 0.72],
      [15, 13, 0.72],
    ],
  })
  const crystalDome = {
    x: 1700,
    floor: 2,
    grade: 4,
    above: 1500,
    hall: 'Kristalldom',
    rooms: [
      ...vestibule,
      [0, 8, 6, 5],
      [-10, 8, 6, 3],
      [-19, 8, 6, 7],
      [-20, -3, 3, 7],
      [-19, -14, 6, 7],
      [-11, -18, 6, 3],
      [10, 8, 6, 3],
      [19, 8, 6, 7],
      [20, -3, 3, 7],
      [19, -14, 6, 7],
      [11, -18, 6, 3],
      [0, -18, 10, 9],
      [0, -4, 5, 5],
      [0, 2, 2, 5],
      [0, -10, 2, 5],
    ],
    seals: [
      [-21, -15, 'Quarz'],
      [21, -15, 'Beryll'],
    ],
    vault: [0, -25],
    traps: [
      [-19, -3],
      [19, -3],
      [0, -10],
      [-6, -18],
      [6, -18],
    ],
    chests: [
      [-22, 11],
      [22, 11],
      [-22, -18],
      [22, -18],
    ],
    shrines: [[0, -4, 'Heilquelle der Tiefe']],
    inscriptions: [
      [
        -19,
        10,
        'Steintafel des Kristalldoms',
        '„Der Kristallkoloss erwacht im Zentrum. Lock ihn um die Säulen herum, wenn die Erde bebt.“',
      ],
    ],
    pillars: [
      [-7, -14, 0.72],
      [7, -14, 0.72],
    ],
    packs: [
      ['beetle', -18, 8],
      ['slime', -19, -13],
      ['golem', -11, -18],
      ['beetle', 18, 8],
      ['spider', 19, -13],
      ['golem', 11, -18],
      ['colossus', 0, -19],
    ],
  }
  Object.assign(astral, {
    grade: 4,
    floor: 1,
    total: 2,
    hall: 'Schwebende Brücken',
    next: 2100,
    seals: [
      [-20, 12, 'Äther'],
      [21, -12, 'Spiegel'],
    ],
    stair: [0, -20],
    traps: [
      [-10, 6],
      [10, 6],
      [-11, -14],
      [11, -14],
    ],
    shrines: [[19, 13, 'Sternenbrunnen']],
    inscriptions: [
      [
        -4,
        8,
        'Riss-Chronik I',
        '„Jenseits des Nachtforsts schweben die Splitter einer älteren Welt. Nur wer die schmalen Brücken meistert, erreicht das Sanktum.“',
      ],
    ],
    pillars: [
      [-15, -13, 0.72],
      [15, -13, 0.72],
    ],
  })
  const astralSanctum = {
    x: 2100,
    floor: 2,
    grade: 5,
    above: 1900,
    hall: 'Sanktum der Sterne',
    rooms: [
      ...vestibule,
      [0, 8, 6, 5],
      [-11, 9, 7, 2],
      [-20, 10, 6, 6],
      [-22, -1, 2, 7],
      [-20, -12, 6, 6],
      [-12, -16, 5, 2],
      [11, 9, 7, 2],
      [20, 10, 6, 6],
      [22, -1, 2, 7],
      [20, -12, 6, 6],
      [12, -16, 5, 2],
      [0, -18, 10, 9],
      [0, -4, 4, 4],
      [0, 2, 2, 5],
      [0, -10, 2, 5],
    ],
    seals: [
      [-22, 12, 'Zenit'],
      [22, 12, 'Nadir'],
      [0, -4, 'Horizont'],
    ],
    vault: [0, -25],
    traps: [
      [-22, -1],
      [22, -1],
      [-6, -18],
      [6, -18],
      [0, -12],
    ],
    chests: [
      [-23, -14],
      [23, -14],
      [-22, 8],
      [22, 8],
    ],
    shrines: [[0, 8, 'Astralquelle']],
    inscriptions: [
      [
        -20,
        -11,
        'Riss-Chronik II',
        '„Der Astralweber lenkt Sternenfeuer aus der Ferne. Suche Schutz hinter den Säulen und schlage zwischen seinen Wellen zu.“',
      ],
    ],
    pillars: [
      [-7, -14, 0.72],
      [7, -14, 0.72],
    ],
    packs: [
      ['wraith', -19, 10],
      ['cultist', -20, -12],
      ['dreadKnight', -12, -16],
      ['wraith', 19, 10],
      ['cultist', 20, -12],
      ['dreadKnight', 12, -16],
      ['astralLord', 0, -19],
    ],
  }
  const floors = [crypt, mine, kiln, foundry, heart, cavern, crystalDome, astral, astralSanctum]
  for (const d of floors) {
    const root =
      d === crypt || d === kiln
        ? crypt
        : d === mine || d === foundry || d === heart
          ? mine
          : d === cavern || d === crystalDome
            ? cavern
            : astral
    d.ice = root === mine
    d.theme = root.theme
    d.total = root.total
    d.z = 0
    d.tint = root.tint
    if (d.above) d.name = root.name + ' · ' + d.hall
    d.threat = ['', 'Mittel', 'Schwer', 'Schwer', 'Sehr schwer', 'Extrem'][d.grade]
    d.hpMultiplier = [0, 1, 1.55, 2.1, 2.75, 3.5][d.grade]
    d.dmgMultiplier = [0, 1, 1.3, 1.65, 2.1, 2.6][d.grade]
    d.multiplier = d.hpMultiplier
    extend(d)
  }
  return floors
}
export const activated = (p, x, index) => !!(p.seals?.[x] & (1 << index))
export const complete = (p, d) => d.seals.every((_, i) => activated(p, d.x, i))
const portalStyle = (d) => (d.theme === 'cavern' ? 2 : d.theme === 'astral' ? 3 : +d.ice)
export function buildDepths(floors, add, portals, creatures, allFloors = floors, offset = 0) {
  for (const [k, d] of floors.entries()) {
    const i = offset + k
    const st = portalStyle(d)
    if (d.above) {
      const parent = allFloors.find((v) => v.x === d.above)
      const [a, b] = parent.stair
      const up = add('portal', d.x, 27, 1.3)
      Object.assign(up, {
        title: 'Aufstieg · ' + parent.hall,
        style: st,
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
          seconds: type === 'warden' || type === 'colossus' || type === 'astralLord' ? 360 : 95,
        })
    }
    for (const [j, [x, z, title]] of d.seals.entries()) {
      const o = add('seal', d.x + x, z, 0.64)
      Object.assign(o, { title: 'Siegel · ' + title, style: st, index: j })
    }
    if (d.stair) {
      const [x, z] = d.stair
      const gate = add('portal', d.x + x, z, 1.3)
      const next = allFloors.find((q) => q.x === d.next)
      Object.assign(gate, {
        title: 'Abstieg · ' + next.hall,
        style: st,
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
export function buildDungeonFeatures(floors, add, portals, creatures) {
  for (const [idx, d] of floors.entries()) {
    const st = portalStyle(d)
    if (idx >= 5 && !d.above) {
      const entrance = add('portal', d.gate.x, d.gate.z, 1.3)
      const exit = add('portal', d.x, 27, 1.3)
      Object.assign(entrance, { style: st, title: d.name, dest: { x: d.x, z: 24 } })
      Object.assign(exit, { style: st, title: 'Ausgang', dest: { x: d.gate.x, z: d.gate.z - 2.6 } })
      portals.push(entrance, exit)
      for (const [x, z] of d.chests) add('cache', d.x + x, z)
      for (const [j, [type, x, z]] of d.packs.entries())
        creatures.push({ type, x: d.x + x, z, id: 'd' + idx + '-' + j, seconds: 95 })
    }
    if (idx >= 5) buildDepths([d], add, portals, creatures, floors, idx)
    for (const [x, z, title] of d.shrines || [])
      Object.assign(add('shrine', d.x + x, z, 0.72), { title, style: st })
    for (const [x, z, title, lore] of d.inscriptions || [])
      Object.assign(add('inscription', d.x + x, z, 0.52), { title, lore, style: st })
    for (const [x, z, r] of d.pillars || [])
      Object.assign(add('pillar', d.x + x, z, r || 0.75), { style: st })
  }
}
