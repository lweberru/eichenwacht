// Shared by the simulation, map, administration and handbook.
export const events = {
  orcs: {
    title: 'Orkbande',
    call: 'Eine Orkbande zieht über die Landstraße.',
    goal: 'Besiegt den Häuptling und seine drei Krieger.',
    success: 'Die Orkbande ist geschlagen.',
    pack: ['orcChief', 'orc', 'orc', 'orc'],
    gold: 60,
  },
  ghosts: {
    title: 'Geisterzug',
    call: 'Ein Geisterzug sucht die Wege heim.',
    goal: 'Bannt die beiden Nebelgeister und ihre Knochenwache.',
    success: 'Die Geister sind zur Ruhe gekommen.',
    pack: ['wraith', 'skeleton', 'skeleton', 'wraith'],
    gold: 55,
  },
  stars: {
    title: 'Sternenregen',
    call: 'Sternensplitter sind vom Himmel gefallen.',
    goal: 'Sammelt gemeinsam alle sechs Sternensplitter mit E.',
    success: 'Alle Sternensplitter sind geborgen.',
    count: 6,
    gold: 35,
  },
}
