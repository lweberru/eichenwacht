// Shared by the simulation, map, administration and handbook.
export const recommendedParty = (kind) =>
  kind === 'dragons' ? '4–5' : events[kind].objective ? '3–5' : '3'
export const events = {
  orcs: {
    title: 'Orkbande',
    call: 'Eine Orkbande zieht über die Landstraße.',
    goal: 'Besiegt zwei Orkbanden mit je einem Häuptling und drei Kriegern.',
    success: 'Die Orkbande ist geschlagen.',
    pack: ['orcChief', 'orc', 'orc', 'orc'],
    gold: 60,
  },
  dragons: {
    title: 'Drachenüberfall',
    call: 'Ein Glutdrache und zwei Eiswyvern greifen die Handelsstraße an!',
    goal: 'Besiegt in zwei Wellen je einen Glutdrachen und zwei Eiswyvern.',
    success: 'Die Handelsstraße ist wieder frei.',
    pack: ['dragon', 'drake', 'drake'],
    gold: 145,
  },
  frost: {
    title: 'Der eisige Marsch',
    call: 'Eisengolems brechen aus der Tiefe hervor.',
    goal: 'Zerschlagt zwei Wellen mit je zwei Eisengolems und drei Frostflatterern.',
    success: 'Das letzte Eis ist gebrochen.',
    pack: ['golem', 'bat', 'golem', 'bat', 'bat'],
    gold: 95,
  },
  ghosts: {
    title: 'Geisterzug',
    call: 'Ein Geisterzug sucht die Wege heim.',
    goal: 'Bannt in zwei Wellen die Nebelgeister und ihre Knochenwache.',
    success: 'Die Geister sind zur Ruhe gekommen.',
    pack: ['wraith', 'skeleton', 'skeleton', 'wraith'],
    gold: 55,
  },
  siege: {
    title: 'Sturm auf den Sonnenhof',
    call: 'Orks sammeln sich am Sonnenhof nordöstlich von Goldhain! Verteidigt die Scheune.',
    goal: 'Schützt den Sonnenhof in drei Wellen. Repariert die Scheune mit zwei Holz.',
    success: 'Der Hof ist gerettet. Die Ernte ist sicher!',
    pack: ['orc', 'orc', 'orc', 'orcChief'],
    gold: 210,
    objective: true,
  },
  arson: {
    title: 'Brandstifter im Hain',
    call: 'Brandstifter marschieren auf den Hain zu! Rettet die Bäume.',
    goal: 'Besiegt drei Wellen. Wählt „Feuer löschen“ oder wirkt Frost. Wenn drei Bäume verbrennen, ist der Hain verloren.',
    success: 'Der Hain ist gerettet. Die Feuer sind aus.',
    pack: ['orc', 'orc', 'orc', 'wraith'],
    gold: 225,
    objective: true,
  },
  stars: {
    title: 'Sternenregen',
    call: 'Sternensplitter sind vom Himmel gefallen.',
    goal: 'Sammelt gemeinsam alle sechs Sternensplitter ein.',
    success: 'Alle Sternensplitter sind geborgen.',
    count: 6,
    gold: 35,
  },
}
