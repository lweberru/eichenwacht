// Fixed positions in Lichtfurt. Keep practice objects out of the global
// world generator so IDs in existing save files and quest routes stay stable.
export const instructors = [
  { id: 'garrik', type: 'npc', name: 'Garrik', job: 'Waffenmeister', city: 'Lichtfurt',
    group: 'melee', x: 32.4, z: -6.9, a: 0.94, color: 2 },
  { id: 'elara', type: 'npc', name: 'Elara', job: 'Waldläuferin', city: 'Lichtfurt',
    group: 'ranged', x: -9.5, z: 5.2, a: 1.94, color: 4 },
]

export const practiceTargets = [
  { id: 'dummy', type: 'dummy', name: 'Übungspuppe', group: 'melee', x: 35.8, z: -7.5, a: -1.15, r: 0.45 },
  { id: 'bullseye', type: 'dummy', name: 'Zielscheibe', group: 'ranged', x: -7.7, z: 12, a: Math.PI, r: 0.45 },
]
