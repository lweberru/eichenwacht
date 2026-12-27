// Fixed positions in Lichtfurt. Keep practice objects out of the global
// world generator so IDs in existing save files and quest routes stay stable.
export const instructors = [
  {
    id: 'garrik',
    type: 'npc',
    name: 'Garrik',
    job: 'Waffenmeister',
    city: 'Lichtfurt',
    group: 'melee',
    x: -13,
    z: -22,
    a: 0.94,
    color: 2,
  },
  {
    id: 'elara',
    type: 'npc',
    name: 'Elara',
    job: 'Waldläuferin',
    city: 'Lichtfurt',
    group: 'ranged',
    x: -18.5,
    z: -54,
    a: 1.94,
    color: 4,
  },
]

export const ranges = [
  { x: -18, z: -26, length: 12, half: 2.7, alongZ: false },
  { x: -14.5, z: -65, length: 30, half: 3, alongZ: true },
]
export const practiceTargets = [
  {
    id: 'dummy',
    type: 'dummy',
    name: 'Übungspuppe',
    group: 'melee',
    x: ranges[0].x,
    z: ranges[0].z,
    a: Math.PI / 2,
    r: 0.45,
  },
  {
    id: 'bullseye',
    type: 'dummy',
    name: 'Zielscheibe',
    group: 'ranged',
    x: ranges[1].x,
    z: ranges[1].z,
    a: 0,
    r: 0.45,
  },
]
