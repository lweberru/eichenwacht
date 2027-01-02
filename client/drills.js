// Fixed exercise ids are also the only persistent academy rewards.
export const drills = {
  dummy: 'Holzpuppe',
  moving: 'Seitlich ausweichen',
  rush: 'Anlaufender Gegner',
  armor: 'Schwer gepanzert',
  trio: 'Drei Ziele',
  crowd: 'Fünf Ziele',
  aid: 'Verwundete Verbündete',
  pack: 'Angreifendes Rudel',
  boss: 'Weltboss-Attrappe',
  spar: 'Sparring',
}
export const challenges = {
  stop: ['Der unermüdliche Heiler', 'Unterbrich drei Heilungen.', 3, 'dummy'],
  space: ['Fang mich doch', 'Halte nach deinem ersten Treffer 30 s lang mindestens 4 m Abstand.', 30, 'rush'],
  save: [
    'Die letzte Bastion',
    'Heile die beiden Verbündeten und besiege die Angreifer ohne Verluste.',
    2,
    'pack',
  ],
  shot: [
    'Der perfekte Schuss',
    'Triff das bewegte Ziel aus mindestens 18 m mit dem Meisterschuss.',
    1,
    'moving',
  ],
  flame: ['Flammenmeister', 'Besiege fünf Ziele mit Flächenzaubern.', 5, 'crowd'],
  will: ['Der eiserne Wille', 'Löse eine Betäubung mit Willenskraft.', 1, 'rush'],
  mix: ['Meister der Elemente', 'Triff mit Kernaktionen dreier verschiedener Wege.', 3, 'dummy'],
}
export const grades = ['Anfänger', 'Fortgeschritten', 'Meister']
export const styles = ['Defensiv', 'Taktisch', 'Aggressiv']
export const kitTypes = ['Einfach', 'Wie ich', 'Legendär']
export const weaponIds = {
  blade: 'sword',
  axe: 'axe',
  mace: 'mace',
  fencing: 'rapier',
  archery: 'bow',
  crossbow: 'crossbow',
  magic: 'wand',
}
