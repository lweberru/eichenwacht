import { newMagic } from './masteries.js'

export const singleReach = 32
export const groupReach = 36
export const prayerRadius = 14
export const prayerProtection = 25

export const herbs = {
  herb: ['Sternkraut', 0xe279ff, 'Alle Regionen'],
  nettle: ['Silbernessel', 0xe5f6df, 'Wälder und Wiesen'],
  sunleaf: ['Sonnenblatt', 0xffd21a, 'Obstwiesen und Steppe'],
  bell: ['Glockentau', 0x448aff, 'Wälder und Flussufer'],
  ember: ['Glutdistel', 0xff4728, 'Steppe'],
  moss: ['Totenmoos', 0x79cb32, 'Moor'],
  lotus: ['Nachtlotus', 0x8838d8, 'Moor'],
  lily: ['Frostlilie', 0x70e2ff, 'Schneefelder'],
  rose: ['Salzrose', 0xff81a4, 'Küste'],
  root: ['Blutwurz', 0xbd233f, 'Obstwiesen und Schneefelder'],
}
const flora = {
  wood: ['nettle', 'bell'],
  frost: ['lily', 'root'],
  steppe: ['ember', 'sunleaf'],
  orchard: ['sunleaf', 'root', 'nettle'],
  bog: ['lotus', 'moss'],
  beach: ['rose'],
}
export function flowerAt(o, region, water) {
  const n = Number(o.id.slice(1))
  if (n === 35 || n % 4 === 0) return 'herb'
  if (water < 4) return 'bell'
  const choices = flora[region]
  return choices[Math.floor(n / 3) % choices.length]
}
export const elixirs = {
  mana: {
    name: 'Mondtrank',
    level: 0,
    cost: { nettle: 1, dew: 1 },
    desc: 'Stellt je nach Alchemie und Manavorrat 38–133 Mana wieder her.',
  },
  energy: {
    name: 'Ausdauertrank',
    level: 0,
    cost: { sunleaf: 1, herb: 1 },
    desc: 'Stellt je nach Alchemie und Höchstwert 45–133 Ausdauer wieder her.',
  },
  swiftness: {
    name: 'Windtrank',
    level: 5,
    cost: { bell: 2, nettle: 1 },
    desc: 'Je nach Tempo 20–25 % schneller an Land.',
  },
  ironhide: {
    name: 'Steinhaut',
    level: 10,
    cost: { moss: 1, root: 1, ore: 1 },
    desc: 'Je nach Stärke 5–8 Punkte zusätzlicher Schutz.',
  },
  might: {
    name: 'Bärenkraft',
    level: 15,
    cost: { root: 1, ember: 1, resin: 1 },
    desc: 'Je nach Stärke 8–12 zusätzlicher Waffenschaden.',
  },
  renewal: {
    name: 'Lebensquell',
    level: 20,
    cost: { lily: 1, rose: 1, dew: 1 },
    desc: 'Regeneriert auch im Kampf 2–4,5 Leben je Sekunde.',
  },
  insight: {
    name: 'Sternenelixier',
    level: 30,
    cost: { lotus: 1, bell: 1, shard: 2 },
    desc: 'Je nach Intelligenz 12–18 zusätzlicher Zauberschaden, bei Feldern über die Dauer verteilt.',
  },
}
export const master = 'alrik'
export const spellLessons = {
  fire: [0],
  heal: [0],
  ice: [4, 12],
  light: [6, 16],
  ward: [8, 20],
  lifeflow: [14, 45],
  disguise: [20, 55],
  portal: [24, 75],
  invisible: [30, 85],
  recall: [12, 28],
  chorus: [18, 65],
  aegis: [28, 95],
  spring: [16, 'chest'],
  bolt: [20, 'chest'],
  burst: [25, 'chest'],
  drain: [32, 'depth'],
  chain: [40, 'depth'],
  blizzard: [50, 'depth'],
  meteor: [65, 'crown'],
  firewall: [10, 32],
  frostfield: [14, 40],
  vortex: [22, 70],
  trap: [26, 'chest'],
  hail: [38, 'depth'],
  meteors: [55, 'depth'],
}
export const extraSpells = {
  lifeflow: {
    name: 'Lebensstrom',
    shortcut: '–',
    symbol: '❧',
    mana: 10,
    cost: { lifeEssence: 1 },
    delay: 950,
    duration: 20,
    desc: 'Heilt dich oder ein gewähltes Teammitglied in Sichtweite bis 32 m für 20 s um 3–10 Leben pro Sekunde. Auch bei vollem Leben einsetzbar. Erneutes Wirken startet die Dauer neu, ohne die Heilung zu stapeln.',
  },
  light: {
    name: 'Laternenlicht',
    shortcut: '–',
    symbol: '☼',
    mana: 14,
    cost: { resin: 1 },
    delay: 800,
    duration: 180,
    desc: 'Erhellt 3 Minuten lang deine Umgebung wie eine Laterne – kürzer als eine Fackel, aber jederzeit in Nacht und Dungeon wirkbar.',
  },
  portal: {
    name: 'Teamportal',
    shortcut: '–',
    symbol: '◎',
    mana: 40,
    cost: { stormSalt: 2 },
    delay: 1400,
    duration: 90,
    desc: 'Öffnet 90 Sekunden lang ein magisches Portal an deinem Standort, durch das Teammitglieder zu dir reisen können – auch in deine Dungeon-Instanz.',
  },
  firewall: {
    name: 'Feuerwand',
    shortcut: '–',
    symbol: '♨',
    mana: 24,
    range: 18,
    cost: { emberSalt: 1 },
    delay: 1100,
    desc: '12 × 3,2 m quer zur Zielrichtung. 10 s lang 9 Schaden pro Sekunde.',
  },
  frostfield: {
    name: 'Eisfläche',
    shortcut: '–',
    symbol: '❅',
    mana: 20,
    range: 19,
    cost: { frostSalt: 1 },
    delay: 950,
    desc: '10 s lang 4 Schaden pro Sekunde und −55 % Tempo im Umkreis von 5,4 m.',
  },
  vortex: {
    name: 'Windwirbel',
    shortcut: '–',
    symbol: '◎',
    mana: 24,
    range: 18,
    cost: { stormSalt: 1 },
    delay: 900,
    desc: '6 s lang 3 Schaden pro Sekunde und Rückstoß in 4,2 m. Entwurzelt Kräuter.',
  },
  trap: {
    name: 'Sprengfalle',
    shortcut: '–',
    symbol: '✧',
    mana: 23,
    range: 17,
    cost: { emberSalt: 1 },
    delay: 900,
    desc: 'Nach 0,55 s scharf. Bei Annäherung auf 1,15 m einmal 55 Schaden in 3,4 m. Hält 60 s, bis zu 3 Fallen gleichzeitig.',
  },
  hail: {
    name: 'Eisregen',
    shortcut: '–',
    symbol: '❆',
    mana: 34,
    range: 20,
    cost: { frostSalt: 1 },
    delay: 1100,
    desc: '8 s lang 8 Schaden pro Sekunde und kurze Kältestöße in 6 m.',
  },
  meteors: {
    name: 'Meteoritenschauer',
    shortcut: '–',
    symbol: '☄',
    mana: 52,
    range: 21,
    cost: { emberSalt: 2 },
    delay: 1100,
    desc: '6 s lang 19 Schaden pro Sekunde und Feuer im Umkreis von 4,6 m.',
  },
  invisible: {
    name: 'Unsichtbarkeit',
    shortcut: '–',
    symbol: '◌',
    mana: 32,
    cost: { lifeEssence: 1 },
    delay: 1000,
    desc: '12 Sekunden vor Spielern, Wachen und Monstern verborgen. Angriff oder Diebstahl beendet den Zauber. Flächen können dich treffen.',
  },
  disguise: {
    name: 'Verkleidung',
    shortcut: '–',
    symbol: '◈',
    mana: 24,
    cost: { lifeEssence: 1 },
    delay: 1000,
    desc: '90 Sekunden lang sehen Wachen und andere Spieler mindestens +10 Karma. Dein echter Wert bleibt bestehen.',
  },
  chorus: {
    name: 'Chor des Lebens',
    shortcut: '–',
    symbol: '✤',
    mana: 24,
    cost: { lifeEssence: 2 },
    delay: 1100,
    desc: 'Heilt dich sowie Mitglieder deines Teams und deiner Gilde einmalig bis 36 m, auch hinter Deckung. Benötigt ein Team oder eine Gilde.',
  },
  aegis: {
    name: 'Sternenwall',
    shortcut: '–',
    symbol: '⛨',
    mana: 38,
    cost: { lifeEssence: 2 },
    delay: 1300,
    desc: '12 s lang 35 % weniger Schaden für dein Team und nahe Gildenmitglieder auch hinter Deckung bis 36 m.',
  },
  burst: {
    name: 'Feuerring',
    burstPvp: true,
    shortcut: 'X',
    symbol: '☼',
    mana: 24,
    power: 33,
    scaling: 0.95,
    duel: [28, 42],
    range: 17,
    radius: 3.5,
    cost: { emberSalt: 1 },
    delay: 1550,
    desc: '33 Schaden und 75 % davon an weiteren Monstern in 3,5 m.',
  },
  drain: {
    name: 'Blutpakt',
    shortcut: 'Y',
    symbol: '♦',
    mana: 23,
    power: 34,
    scaling: 0.6,
    duel: [29, 33],
    range: 18,
    cost: { lifeEssence: 1 },
    delay: 1800,
    desc: '34 Grundschaden. Entzieht bis zur Hälfte des Schadens, je nach maximalem Leben höchstens 17–34 Punkte.',
  },
  chain: {
    name: 'Kettenblitz',
    burstPvp: true,
    shortcut: 'N',
    symbol: 'ϟ',
    mana: 28,
    power: 53,
    scaling: 1.5,
    duel: [23, 37],
    range: 20,
    radius: 6,
    cost: { stormSalt: 1 },
    delay: 2000,
    desc: '53 Schaden. Springt mit 75 % Schaden auf bis zu drei weitere Monster über.',
  },
  blizzard: {
    name: 'Eissturm',
    shortcut: 'U',
    symbol: '❆',
    mana: 30,
    power: 46,
    scaling: 1.25,
    duel: [17, 26],
    range: 20,
    radius: 6.5,
    cost: { frostSalt: 1 },
    delay: 2200,
    desc: '46 Schaden und 75 % davon an weiteren Monstern in 6,5 m. Verlangsamt 6 Sekunden.',
  },
  meteor: {
    name: 'Sternenfall',
    burstPvp: true,
    shortcut: 'P',
    symbol: '✷',
    mana: 48,
    power: 86,
    scaling: 2.5,
    duel: [37, 50],
    range: 21,
    radius: 5,
    cost: { emberSalt: 2 },
    delay: 3200,
    desc: '86 Schaden und 75 % davon an weiteren Monstern in 5 m.',
  },
}
export const libraries = {
  chest: 'Truhen oder starke Gegner',
  depth: 'Dungeontruhen oder Kronenwächter',
  crown: 'Kronenwächter',
}
export const reagents = {
  emberSalt: ['Glutsalz', { resin: 1, nettle: 1 }, [5, 6, 7, 8]],
  stormSalt: ['Sturmsalz', { shard: 1, root: 1 }, [8, 10, 12, 14]],
  frostSalt: ['Frostsalz', { dew: 1, bell: 1 }, [12, 15, 18, 21]],
  lifeEssence: ['Lebensessenz', { herb: 1, bell: 1 }, [5, 6, 7, 8]],
}
for(const [id,[name,level,mana,range,power,duel,,,desc]] of Object.entries(newMagic)) {
  spellLessons[id]=[level,level===4||id==='splinter'?0:level*2]
  extraSpells[id]={name,shortcut:'–',symbol:'✧',mana,range,power,duel,scaling:0.25,delay:950,
    cost:id==='splinter'?{frostSalt:1}:{herb:1},desc}
}
export function registerMagic(spells, names, recipes, price) {
  for (const [id, [name, cost, batches]] of Object.entries(reagents)) {
    names[id] = name
    recipes[id] = { cost, skill: 'alchemy', batches, qty: batches[0] }
    price[id] = 4
  }
  for (const [id, [name]] of Object.entries(herbs)) {
    names[id] = name
  }
  for (const [id, v] of Object.entries(elixirs)) {
    names[id] = v.name
    recipes[id] = { cost: v.cost, skill: 'alchemy', level: v.level }
  }
  Object.assign(spells, extraSpells)
  for (const [id, [level, lesson]] of Object.entries(spellLessons)) {
    const s = spells[id]
    s.level = level
    if (typeof lesson === 'string') {
      s.scroll = 'scroll_' + id
      names[s.scroll] = 'Schriftrolle · ' + s.name
      s.source = libraries[lesson]
    } else if (lesson !== undefined) s.fee = lesson
  }
}
