import { bosses } from './finds.js'

// One recipe per boss and per base rune. The underlying legendary bonus
// remains the same. Only the first worn mythic gains the extra power.
export const ritual = { gold: 2500, dust: 500, fragments: 5, marks: 10 }
const recipes = [
  [
    'treant',
    'life',
    'Herz der Eiche',
    'Heart of the Oak',
    'The Root King',
    'Unter 30 % Leben schützen Wurzeln 5 s lang vor 15 % Schaden und heilen insgesamt 10 % Leben. Alle 60 s.',
    'Below 30% health, roots reduce damage by 15% for 5 s and restore 10% health in total. Every 60 s.',
  ],
  [
    'troll',
    'guardian',
    'Eid des Unbeugsamen',
    'Oath of the Unyielding',
    'The Gatebreaker',
    'Nach einem Treffer ab 15 % deines maximalen Lebens erleidest du 4 s lang 20 % weniger Schaden. Alle 30 s.',
    'After losing at least 15% of maximum health in one hit, take 20% less damage for 4 s. Every 30 s.',
  ],
  [
    'drake',
    'frost',
    'Ewiger Winter',
    'Eternal Winter',
    'Frostclaw',
    'Ein direkter Treffer erzeugt für 3 s ein Frostfeld von 3,6 m um ein Monster. Verlangsamt gewöhnliche Gegner. Alle 18 s.',
    'A direct hit creates a 3.6 m frost field around a monster for 3 s. Slows ordinary enemies. Every 18 s.',
  ],
  [
    'wyrm',
    'shadow',
    'Seele der Nacht',
    'Soul of Night',
    'Nightfang',
    'Nach Ende der Tarnung erleidest du 4 s lang 18 % weniger Schaden. Alle 30 s.',
    'Take 18% less damage for 4 s after leaving stealth. Every 30 s.',
  ],
  [
    'dragon',
    'ember',
    'Atem der Asche',
    'Breath of Ash',
    'Smokescar',
    'Eine Feuerwelle trifft bis zu drei weitere Monster in 3 m für je 20 % des direkten Schadens, höchstens 30. Alle 12 s.',
    'A fire wave hits up to three other monsters within 3 m for 20% of direct damage each, capped at 30. Every 12 s.',
  ],
  [
    'orcChief',
    'community',
    'Ruf der Horde',
    'Call of the Horde',
    'Grimfist',
    'Kritische Treffer geben Teammitgliedern in 10 m je 6 Ausdauer. Alle 10 s.',
    'Critical hits restore 6 stamina to teammates within 10 m. Every 10 s.',
  ],
  [
    'golem',
    'iron',
    'Herz aus Stein',
    'Heart of Stone',
    'The Ironsmith',
    'Im Kampf steigt der Schutz im Stand pro Sekunde um 2 % bis auf 10 %. Bewegung setzt ihn zurück.',
    'Standing still in combat grants 2% protection per second, up to 10%. Moving resets it.',
  ],
  [
    'bear',
    'rage',
    'Zorn des Nordens',
    'Wrath of the North',
    'Grayback',
    'Unter 35 % Leben verursacht der nächste direkte Angriff auf ein Monster 25 % Zusatzschaden. Alle 20 s.',
    'Below 35% health, your next direct attack against a monster deals 25% extra damage. Every 20 s.',
  ],
]
export const myths = recipes.map(([boss, kind, name, en, bossEN, detail, detailEN]) => ({
  boss,
  kind,
  name,
  en,
  bossName: bosses[boss],
  bossEN,
  detail,
  detailEN,
  base: 'glyph_' + kind + '_4',
  id: 'glyph_' + kind + '_5',
}))
export const byBoss = new Map(myths.map((m) => [m.boss, m]))
export const byBase = new Map(myths.map((m) => [m.base, m]))
