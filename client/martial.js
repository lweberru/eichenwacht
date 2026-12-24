import { rank, weapons } from './progression.js'

export const martialItems = {
  weaponOil: 'Waffenöl',
  leatherWrap: 'Lederwickel',
  powerBalm: 'Kraftsalbe',
  bloodEssence: 'Blutessenz',
  battlePowder: 'Kampfpulver',
  runeSteel: 'Runenstahl',
  masterTip: 'Meisterspitze',
  masterManual: 'Lehrbuch I · Meisterschuss',
}

const materials = { Ö: 'weaponOil', L: 'leatherWrap', K: 'powerBalm', B: 'bloodEssence', P: 'battlePowder', R: 'runeSteel' }
const attack = 'Kampfkunst', defense = 'Verteidigung', control = 'Beherrschung', command = 'Kriegskunst'
const instant = [0, 450], quick = [250, 500], heavy = [650, 650], travel = [100, 350], shout = [350, 550]

function warrior(number, name, section, rank, price, sp, items, cooldown, times, description, rules = {}) {
  const id = 'N' + String(number).padStart(2, '0')
  const book = typeof price === 'string'
  if (book) martialItems['manual' + id] = price + ' · ' + name
  const learn = book ? { ['manual' + id]: 1 } : price ? { gold: price } : {}
  const cost = Object.fromEntries([...items].map(letter => [materials[letter], 1]))
  return [id, {
    name, description, section, group: 'melee', rank, learn, sp, cost, cooldown,
    windup: times[0], recovery: times[1], target: section === defense ? 'self' : 'enemy',
    ...rules,
  }]
}

export const arts = Object.fromEntries([
  warrior(1, 'Blutiger Schnitt', attack, 0, 0, 9, 'Ö', 7, quick,
    '120 % Schaden und weitere 90 % als Blutung über 6 s.', { factor: 1.2, bleed: 0.9 }),
  warrior(2, 'Eiserne Haut', defense, 0, 0, 12, 'L', 22, instant,
    '6 s lang 30 % Schutz, mit Schild 35 %.', { duration: 6000 }),
  warrior(3, 'Ansturm', control, 4, 12, 14, 'K', 14, travel,
    'Stürme zum Gegner, triff für 130 % und bremse ihn 1 s. Im PvP bis 10 m.',
    { min: 4, range: 12, pvpRange: 10, travel: 300, factor: 1.3, slow: 1000 }),
  warrior(4, 'Durchatmen', defense, 6, 16, 0, 'K', 40, [2000, 300],
    '2 s stillstehen und 30 % der maximalen Ausdauer zurückgewinnen.', { stationary: true }),
  warrior(5, 'Finte', attack, 8, 20, 10, 'Ö', 14, quick,
    '100 % Schaden. Senkt die Verteidigung 6 s um 25 %.', { factor: 1, duration: 6000 }),
  warrior(6, 'Doppelschlag', attack, 10, 32, 14, 'Ö', 8, [250, 400],
    'Nach 0,25 und 0,65 s je ein Hieb mit 125 % Schaden.', { factor: 2.5, hits: 2, interval: 400 }),
  warrior(7, 'Schildstoß', control, 12, 28, 12, 'L', 12, quick,
    '110 % Schaden und bis zu 4 m Rückstoß. Mit Schild 25 % mehr Schaden.', { factor: 1.1 }),
  warrior(8, 'Leibwache', defense, 14, 45, 16, 'L', 30, instant,
    '8 s lang 35 % des Schadens eines Teammitglieds übernehmen, mit Schild 40 %.',
    { target: 'ally', range: 8, duration: 8000 }),
  warrior(9, 'Befreiung', control, 14, 40, 14, 'K', 30, instant,
    'Löst Verlangsamungen und Fesseln. 3 s Schutz vor Fesselung.', { target: 'self', duration: 3000 }),
  warrior(10, 'Schockschlag', control, 16, 'Lehrbuch I', 16, 'P', 20, quick,
    '120 % Schaden und je nach Waffenrang 1–3 s Betäubung.', { factor: 1.2 }),
  warrior(11, 'Verwunden', attack, 18, 65, 15, 'ÖB', 18, quick,
    '175 % Schaden. Das Ziel erhält 6 s lang 40 % weniger Heilung.', { factor: 1.75, duration: 6000 }),
  warrior(12, 'Blutrausch', attack, 20, 'Lehrbuch I', 18, 'BÖ', 24, heavy,
    'Opfere 12 % des maximalen Lebens für 480 % Schaden. Erfordert mehr als 25 % Leben.',
    { factor: 4.8, noCrit: true, pvpCap: 0.30 }),
  warrior(13, 'Schlachtruf', command, 20, 55, 16, 'KÖ', 40, shout,
    'Verbündete im Umkreis von 10 m verursachen 12 s lang 12 % mehr physischen Schaden.',
    { target: 'self', radius: 10, duration: 12000 }),
  warrior(14, 'Kampftanz', defense, 22, 70, 20, 'LK', 32, instant,
    '5 s lang 70 % Chance, Geschossen auszuweichen, und 35 % im Nahkampf.', { duration: 5000 }),
  warrior(15, 'Rettungssprung', command, 24, 75, 17, 'LK', 25, travel,
    'Springe zum Teammitglied und schütze es 4 s um 35 %, mit Schild um 40 %.',
    { target: 'ally', range: 12, travel: 300, duration: 4000 }),
  warrior(16, 'Klingensturm', attack, 25, 'Lehrbuch I', 26, 'ÖP', 22, [500, 500],
    '3 s beweglicher Rundumangriff. Bis zu sechs Gegner in 3 m erleiden je bis zu 360 % Schaden.',
    { target: 'area', radius: 3, limit: 6, hits: 6, interval: 500, factor: 3.6 }),
  warrior(17, 'Kriegskette', control, 26, 'Lehrbuch I', 20, 'LP', 25, heavy,
    'Ziehe einen Gegner auf freier Strecke zu dir. Im PvP bis 6 m.', { range: 9, pvpRange: 6, min: 1.7 }),
  warrior(18, 'Schildfestung', defense, 28, 95, 22, 'LP', 45, instant,
    '5 s lang 65 % Schutz, mit Schild 70 %. Du bist 60 % langsamer und kannst nicht angreifen.', { duration: 5000 }),
  warrior(19, 'Furchtgebrüll', command, 30, 85, 20, 'PB', 35, shout,
    'Bis zu fünf gewöhnliche Gegner in 8 m fliehen 3 s. Im PvP 2 s Verlangsamung.',
    { target: 'area', radius: 8, limit: 5, duration: 3000 }),
  warrior(20, 'Lebensentzug', attack, 32, 'Lehrbuch II', 20, 'BK', 22, heavy,
    '240 % Schaden. Heilt dich um 40 % des Lebensverlustes, höchstens 18 % deines Lebens.', { factor: 2.4 }),
  warrior(21, 'Letzter Widerstand', defense, 38, 'Lehrbuch II', 28, 'BKL', 120, instant,
    'Überlebe innerhalb von 6 s einmal einen tödlichen Treffer mit 15 % Leben.', { duration: 6000 }),
  warrior(22, 'Bodenbrecher', control, 40, 'Lehrbuch II', 25, 'PR', 32, heavy,
    '200 % Schaden im Umkreis von 5 m. Wirft bis zu fünf Gegner für 2 s um.',
    { target: 'area', radius: 5, limit: 5, factor: 2 }),
  warrior(23, 'Hinrichtung', attack, 50, 'Lehrbuch II', 24, 'BR', 25, heavy,
    '300 % Schaden. Unter 25 % Zielleben sind es 550 % ohne kritischen Treffer.', { factor: 3, execute: 5.5 }),
  warrior(24, 'Banner der Standhaftigkeit', command, 55, 'Lehrbuch II', 30, 'LKR', 75, [1200, 400],
    '15 s lang 20 % Schutz und schnellere Ausdauerregeneration für Verbündete in 7 m.',
    { target: 'self', radius: 7, duration: 15000 }),
  warrior(25, 'Avatar des Krieges', command, 65, 'Meisterlehrbuch', 38, 'BKPR', 120, [600, 600],
    '10 s lang 30 % mehr Waffenschaden, 25 % Schutz und 20 % mehr Lauftempo.',
    { target: 'self', duration: 10000 }),
])

arts.F12 = {
  name: 'Meisterschuss', section: 'Jägerbuch', group: 'ranged', rank: 20, learn: { masterManual: 1 },
  description: '2,8 s unbeweglich zielen und für 600 % treffen. Bewegung bricht mit 2 s Pause ab.',
  target: 'enemy', sp: 26, cost: { arrow: 1, masterTip: 1 }, cooldown: 22, range: 30,
  windup: 2800, recovery: 400, factor: 6, noCrit: true, stationary: true, interrupt: 2000,
}

export function schoolRank(p, art) {
  return Math.max(...Object.keys(weapons).filter(k => weapons[k].group === art.group).map(k => rank(p, k)))
}
