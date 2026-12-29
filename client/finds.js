// Each number is the width of one disjoint interval in 10,000. The rest is no item.
// Columns run from uncommon to mythic. No secondary roll can upgrade a miss.
export const rates = {
  wild: [48, 2, 0, 0, 0],
  wild2: [135, 15, 0, 0, 0],
  wild3: [198, 31, 1, 0, 0],
  wild4: [287, 60, 3, 0, 0],
  elite: [400, 94, 6, 0, 0],
  elite3: [540, 148, 12, 0, 0],
  elite4: [680, 200, 20, 0, 0],
  dungeon: [330, 66, 4, 0, 0],
  dungeon2: [400, 93, 7, 0, 0],
  dungeon3: [470, 120, 10, 0, 0],
  dungeon4: [527, 158, 15, 0, 0],
  dungeon5: [600, 180, 20, 0, 0],
  champion: [1150, 400, 50, 0, 0],
  warden: [1450, 490, 50, 10, 0],
  vaultGuard: [2000, 880, 100, 20, 0],
  boss: [6780, 2500, 600, 100, 20],
  chest: [350, 50, 0, 0, 0],
  depthChest: [700, 190, 10, 0, 0],
  vault: [1350, 610, 40, 0, 0],
  order: [430, 68, 2, 0, 0],
  journey: [1080, 110, 10, 0, 0],
  series: [0, 9800, 200, 0, 0],
  story: [840, 155, 5, 0, 0],
}
export const martialRates = { ...rates, boss: [0, 6000, 3200, 700, 100] }
export const bossFocusChance = 0.5
export const bossRecoveryHint = 'Nach 60 Sekunden ohne Treffer erholt sich ein Weltboss, solange er kein Ziel hat. Das grüne Kreuz zeigt die Heilung von 0,5 % des maximalen Lebens pro Sekunde an. Ein neuer Treffer startet die Wartezeit von vorn.'
export const bossFocusHint = 'Bei Weltbossen richtet sich die Hälfte der seltenen bis legendären Funde nach deiner im Kampf genutzten Hauptwaffe. Jede der drei Arten hat dieselbe Chance. Magie bietet Stab, Umhang oder Amulett. Fernkampf bietet die verwendete Waffe, Ring oder Armschienen. Nahkampf bietet die verwendete Waffe, Schild oder Brustschutz. Bei Fäusten ersetzt ein Ring die Waffe. Für die andere Hälfte und Kämpfe ohne erkennbare Hauptwaffe gilt die normale Auswahl nach Kreatur.'
export const crownTier = 3
export const sourceNames = {
  wild: 'Wildnis · leicht',
  wild2: 'Wildnis · mittel',
  wild3: 'Wildnis · schwer',
  wild4: 'Wildnis · extrem',
  elite: 'Starke Art · mittel',
  elite3: 'Starke Art · schwer',
  elite4: 'Starke Art · extrem',
  dungeon: 'Aschengruft I',
  dungeon2: 'Aschengruft II',
  dungeon3: 'Eisenschlund I',
  dungeon4: 'Eisenschlund II',
  dungeon5: 'Eisenschlund III',
  champion: 'Champion',
  warden: 'Kronenwächter',
  vaultGuard: 'Kronenwächter am Kronenschatz',
  boss: 'Weltboss',
  chest: 'Truhe im Freien',
  depthChest: 'Dungeontruhe',
  vault: 'Kronenschatz',
  order: 'Einzelauftrag',
  journey: 'Etappe einer Nebenreihe',
  series: 'Finale einer Nebenreihe',
  story: 'Hauptgeschichte vor dem Finale',
}
export const percent = (n) => String(n / 100).replace('.', ',') + ' %'
export const totalChance = (source, table = rates) => table[source].reduce((a, b) => a + b, 0)
export const questHint = (source) =>
  (totalChance(source) === 10000
    ? 'Garantierte Ausrüstung'
    : 'Ausrüstung · ' + percent(totalChance(source))) +
  ' · ' +
  percent(rates[source][2]) +
  ' episch'
export const strongTypes = [
  'dragon',
  'golem',
  'drake',
  'wyrm',
  'orcChief',
  'mammoth',
  'hydra',
  'manticore',
  'obsidianGolem',
  'lich',
]
// Once the tier is known, prefer equipment suited to the opponent.
// The remaining draws still allow every regular family.
export const focusChance = 0.6
export const favored = {
  wolf: ['boots', 'bracers', 'archery'],
  boar: ['helm', 'shoulders', 'axe'],
  bear: ['armor', 'mace', 'legs'],
  crab: ['shield', 'bracers', 'gorget'],
  scorpion: ['fencing', 'ring', 'bracers'],
  toad: ['cloak', 'magic', 'boots'],
  treant: ['archery', 'magic', 'shield'],
  harpy: ['archery', 'shoulders', 'boots'],
  cobra: ['fencing', 'amulet', 'ring'],
  troll: ['mace', 'axe', 'shoulders'],
  slime: ['legs', 'boots', 'cloak'],
  mimic: ['ring', 'amulet', 'crossbow'],
  beetle: ['armor', 'shield', 'helm'],
  drake: ['helm', 'armor', 'gorget', 'legs'],
  dragon: ['magic', 'amulet', 'cloak'],
  orc: ['blade', 'axe', 'shield'],
  orcChief: ['axe', 'mace', 'armor', 'helm'],
  wyrm: ['fencing', 'ring', 'amulet'],
  spider: ['crossbow', 'bracers', 'legs'],
  skeleton: ['blade', 'shield', 'gorget'],
  wraith: ['magic', 'cloak', 'amulet'],
  bat: ['crossbow', 'cloak', 'boots'],
  golem: ['armor', 'shield', 'mace'],
  warden: ['helm', 'armor', 'gorget', 'legs'],
  shark: ['axe', 'blade', 'bracers'],
  serpent: ['magic', 'amulet', 'cloak'],
  croc: ['armor', 'shield', 'boots'],
  colossus: ['armor', 'helm', 'mace', 'shield'],
  astralLord: ['magic', 'amulet', 'ring', 'cloak'],
  dreadKnight: ['blade', 'armor', 'helm', 'shield'],
  drowScout: ['archery', 'crossbow', 'boots'],
  drowBlade: ['fencing', 'blade', 'bracers'],
  drowMage: ['magic', 'ring', 'cloak'],
  cultist: ['magic', 'amulet', 'gorget'],
  mammoth: ['mace', 'armor', 'helm', 'shoulders'],
  hydra: ['axe', 'cloak', 'legs', 'amulet'],
  manticore: ['archery', 'fencing', 'boots', 'bracers'],
  obsidianGolem: ['shield', 'armor', 'mace', 'gorget'],
  lich: ['magic', 'ring', 'amulet', 'cloak'],
}
export const bosses = {
  dragon: 'Rauchnarbe',
  golem: 'Der Eisenschmied',
  troll: 'Der Torbrecher',
  wyrm: 'Nachtzahn',
  orcChief: 'Grimmfaust',
  drake: 'Frostklaue',
  bear: 'Graurücken',
  treant: 'Der Wurzelkönig',
}
// A single ring slot prevents stacking relic powers. Core stats stay at legendary strength.
export const relics = {
  dragon: ['Glutsiegel', '+4 Mana je Mondtrank', 0xff7748],
  golem: ['Eisenpuls', '+0,4 Ausdauer pro Sekunde bei Erholung', 0xffc963],
  troll: ['Torbrechers Eid', '+6 Ausdauer je Ausdauertrank', 0x80eaff],
  wyrm: ['Nachthauch', '+0,25 Mana pro Sekunde bei Erholung', 0xbe9eff],
  orcChief: ['Blutschwur', '+5 Leben je Heiltrank', 0xff5066],
  drake: ['Winterstern', '+2 Leben je Gruppenheilung und Ziel', 0x549dff],
  bear: ['Herz des Nordens', '+0,25 Leben pro Sekunde in Ruhe', 0xffac79],
  treant: ['Wurzelbund', '+3 Leben bei direkter Einzelheilung', 0x80ffaf],
}
export const relicId = (type) => 'sigil_' + type
