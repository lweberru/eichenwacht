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
  dragons: {
    title: 'Drachenüberfall',
    call: 'Ein Glutdrache und zwei Eiswyvern greifen die Handelsstraße an!',
    goal: 'Besiegt den Glutdrachen und beide Eiswyvern.',
    success: 'Die Handelsstraße ist wieder frei.',
    pack: ['dragon', 'drake', 'drake'],
    gold: 145,
  },
  frost: {
    title: 'Der eisige Marsch',
    call: 'Eisengolems brechen aus der Tiefe hervor.',
    goal: 'Zerschlagt zwei Eisengolems und vertreibt drei Frostflatterer.',
    success: 'Das letzte Eis ist gebrochen.',
    pack: ['golem', 'bat', 'golem', 'bat', 'bat'],
    gold: 95,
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
