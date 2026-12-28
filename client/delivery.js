// Fixed private scenery at the edge of Lichtfurt's northern training field.
// World collisions and the public mob pool are deliberately left alone.
export const miraCall = 'Wölfe vor dem Nordtor! Bitte finde die Wache und hilf unserem Händler.'
export const deliveryTitle = 'Die verschwundene Lieferung'
export const scenes = {
  watchman: { part: 'recipient', x: -16, z: -30, a: 0.6, name: 'Verwundete Wache' },
  wagon: { part: 'cart', x: -9, z: -30, a: 0.7, name: 'Wagen durchsuchen' },
  cargo: { part: 'chest', x: -12, z: -30, a: 0, name: 'Lieferkiste öffnen' },
  rescue: { part: 'captive', x: -6.8, z: -24, a: -1.6, name: 'Händler befreien' },
}
export const deliverySteps = [
  { id: 'watchman', title: 'Finde die Wache', hint: 'Mira bittet dich um Hilfe. Wölfe haben den Wagen vor dem Nordtor überfallen. Sprich dort mit der verwundeten Wache.' },
  { id: 'cargo', title: 'Öffne die Lieferkiste', hint: 'In der Kiste liegt eine Zange. Durchsuche den Wagen nach dem Schlüssel oder öffne die Kiste mit einem Dietrich.' },
  { id: 'rescue', title: 'Befreie den Händler', hint: 'Der Händler steckt in einer Falle. Tippe ihn an, um die Kette mit der Zange zu lösen.' },
  { id: 'welcome', title: 'Feiere im Stillen Hirsch', hint: 'Der Händler ist frei. Kehre zum Wirtshaus von Lichtfurt zurück. Dort wartet die Schankrunde auf dich.' },
]
export const deliveryOrder = ['talk','watchman','basic','combat','cargo','rescue','welcome']
export const deliveryHints = {
  basic: 'Die Wache zeigt zum Waldrand. Wähle einen markierten Gegner, blicke zu ihm und greife mit der großen Taste oder Leertaste an.',
  combat: 'Besiege einen Gegner. Probiere die kleine Taste über dem Angriff für einen Sonderangriff. Bei Gefahr kehre zur Wache zurück.',
}
export const keyHint = 'Du hast den Schlüssel. Öffne jetzt die Kiste beim Wagen.'
export const toolHint = 'Fertige im Handwerk unter Feinwerk einen Dietrich oder suche den Schlüssel am Wagen.'
export const party = 'Die Gäste stoßen auf dich an. Der Händler schenkt dir einen Nebelumhang für Magieresistenz 10.'
export const courses = {
  craft: ['Handwerk', 'wood', 'ore', 'makeTorch', 'makePick'],
  wild: ['Unterwegs', 'post', 'fish', 'well'],
  fight: ['Kampf', 'basic', 'special', 'combat'],
  magic: ['Magie', 'gather', 'magic'],
  crypt: ['Aschengruft', 'light', 'dungeon'],
  rest: ['Rasten', 'camp', 'sleep'],
  inn: ['Wirtshaus', 'inn'],
}
