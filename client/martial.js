import { rank, weapons } from './progression.js'

// Only the new book attacks against players, before protection and damage caps.
export const artPvp = { ranged: 1.12, melee: 0.94, meleeVsRanged: 0.72 }
// Isolated duels and league only. Keep the open world and melee mirrors unchanged.
export const duelDamageFactors = Object.freeze({ ranged: 0.71, rangedVsMagic: 0.75, melee: artPvp.melee, meleeVsRanged: 0.69, meleeVsMagic: 1.52 })

export function artPvpFactor(ranged, targetWeapon, factors = artPvp) {
  if (ranged) return targetWeapon === 'magic' ? factors.rangedVsMagic ?? factors.ranged : factors.ranged
  if (weapons[targetWeapon]?.group === 'ranged') return factors.meleeVsRanged
  return targetWeapon === 'magic' ? factors.meleeVsMagic ?? factors.melee : factors.melee
}

export const martialItems = {
  leather: 'Leder',
  weaponOil: 'Waffenöl',
  leatherWrap: 'Lederwickel',
  powerBalm: 'Kraftsalbe',
  bloodEssence: 'Blutessenz',
  battlePowder: 'Kampfpulver',
  runeSteel: 'Runenstahl',
  masterTip: 'Meisterspitze',
  fireTip: 'Brandspitze',
  poisonTip: 'Giftessenz',
  shadowDust: 'Schattenpulver',
  huntingCord: 'Jagdschnur',
}

const materials = { Ö: 'weaponOil', L: 'leatherWrap', K: 'powerBalm', B: 'bloodEssence', P: 'battlePowder', R: 'runeSteel' }
const attack = 'Kampfkunst', defense = 'Verteidigung', control = 'Beherrschung', command = 'Kriegskunst'
const instant = [0, 450], quick = [250, 500], heavy = [650, 650], travel = [100, 350], shout = [350, 550]

function combatCost(items, materials) {
  const cost = {}
  for (const letter of items) {
    const key = materials[letter]
    cost[key] = (cost[key] || 0) + 1
  }
  return cost
}

function warrior(number, name, section, rank, price, sp, items, cooldown, times, description, rules = {}) {
  const id = 'N' + String(number).padStart(2, '0')
  const book = typeof price === 'string'
  if (book) martialItems['manual' + id] = price + ' · ' + name
  const learn = book ? { ['manual' + id]: 1 } : price ? { gold: price } : {}
  const cost = combatCost(items, materials)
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
  warrior(10, 'Schockschlag', control, 16, 'Lehrbuch I', 16, 'P', 16, [0, 750],
    '130 % Schaden und je nach Waffenrang 1–3 s Betäubung.', { factor: 1.3 }),
  warrior(11, 'Verwunden', attack, 18, 65, 15, 'B', 18, quick,
    '175 % Schaden. Das Ziel erhält 6 s lang 40 % weniger Heilung.', { factor: 1.75, duration: 6000 }),
  warrior(12, 'Blutrausch', attack, 20, 'Lehrbuch I', 18, 'B', 24, heavy,
    'Opfere 12 % des maximalen Lebens für 480 % Schaden. Erfordert mehr als 25 % Leben.',
    { factor: 4.8, noCrit: true, pvpCap: 0.30 }),
  warrior(13, 'Schlachtruf', command, 20, 55, 16, 'K', 40, shout,
    'Verbündete im Umkreis von 10 m verursachen 12 s lang 12 % mehr physischen Schaden.',
    { target: 'self', radius: 10, duration: 12000 }),
  warrior(14, 'Kampftanz', defense, 22, 70, 20, 'L', 32, instant,
    '5 s lang 70 % Chance, Geschossen auszuweichen, und 35 % im Nahkampf.', { duration: 5000 }),
  warrior(15, 'Rettungssprung', command, 24, 75, 17, 'K', 25, travel,
    'Springe zum Teammitglied und schütze es 4 s um 35 %, mit Schild um 40 %.',
    { target: 'ally', range: 12, travel: 300, duration: 4000 }),
  warrior(16, 'Klingensturm', attack, 25, 'Lehrbuch I', 26, 'P', 22, [500, 500],
    '3 s beweglicher Rundumangriff. Bis zu sechs Gegner in 3 m erleiden je bis zu 360 % Schaden.',
    { target: 'area', radius: 3, limit: 6, hits: 6, interval: 500, factor: 3.6 }),
  warrior(17, 'Kriegskette', control, 26, 'Lehrbuch I', 20, 'L', 25, heavy,
    'Ziehe einen Gegner auf freier Strecke zu dir. Im PvP bis 6 m.', { range: 9, pvpRange: 6, min: 1.7 }),
  warrior(18, 'Schildfestung', defense, 28, 95, 22, 'L', 45, instant,
    '5 s lang 65 % Schutz, mit Schild 70 %. Du bist 60 % langsamer und kannst nicht angreifen.', { duration: 5000 }),
  warrior(19, 'Furchtgebrüll', command, 30, 85, 20, 'B', 35, shout,
    'Bis zu fünf gewöhnliche Gegner in 8 m fliehen 3 s. Im PvP 2 s Verlangsamung.',
    { target: 'area', radius: 8, limit: 5, duration: 3000 }),
  warrior(20, 'Lebensentzug', attack, 32, 'Lehrbuch II', 20, 'B', 22, heavy,
    '240 % Schaden. Heilt dich um 40 % des Lebensverlustes, höchstens 18 % deines Lebens.', { factor: 2.4 }),
  warrior(21, 'Letzter Widerstand', defense, 38, 'Lehrbuch II', 28, 'KK', 120, instant,
    'Überlebe innerhalb von 6 s einmal einen tödlichen Treffer mit 15 % Leben.', { duration: 6000 }),
  warrior(22, 'Bodenbrecher', control, 40, 'Lehrbuch II', 25, 'R', 32, [0, 1300],
    '215 % Schaden im Umkreis von 5 m. Wirft bis zu fünf Gegner für 2 s um.',
    { target: 'area', radius: 5, limit: 5, factor: 2.15 }),
  warrior(23, 'Hinrichtung', attack, 50, 'Lehrbuch II', 24, 'R', 25, heavy,
    '300 % Schaden. Unter 25 % Zielleben sind es 550 % ohne kritischen Treffer.', { factor: 3, execute: 5.5 }),
  warrior(24, 'Banner der Standhaftigkeit', command, 55, 'Lehrbuch II', 30, 'R', 75, [1200, 400],
    '15 s lang 20 % Schutz und schnellere Ausdauerregeneration für Verbündete in 7 m.',
    { target: 'self', radius: 7, duration: 15000 }),
  warrior(25, 'Avatar des Krieges', command, 65, 'Meisterlehrbuch', 38, 'RR', 120, [600, 600],
    '10 s lang 30 % mehr Waffenschaden, 25 % Schutz und 20 % mehr Lauftempo.',
    { target: 'self', duration: 10000 }),
])

const shots = 'Schießkunst', ammo = 'Spezialmunition', traps = 'Jagdtechnik', ranger = 'Waldläufer'
const fast = [200, 450], special = [550, 650], trap = [700, 400], scout = [100, 400]
const hunterMaterials = {
  A: 'arrow', F: 'fireTip', G: 'poisonTip', S: 'shadowDust', J: 'huntingCord', M: 'masterTip',
}

// Both schools use the same ranks, prices and manual tiers. Each manual is
// nevertheless a distinct item, including the original F12 trial book.
function hunter(number, name, section, sp, items, cooldown, times, description, rules = {}) {
  const suffix = String(number).padStart(2, '0')
  const id = 'F' + suffix
  const { rank, learn: tier } = arts['N' + suffix]
  const learn = { ...tier }
  if (tier['manualN' + suffix]) {
    const key = number === 12 ? 'masterManual' : 'manual' + id
    martialItems[key] = martialItems['manualN' + suffix].split(' · ')[0] + ' · ' + name
    delete learn['manualN' + suffix]
    learn[key] = 1
  }
  const cost = combatCost(items, hunterMaterials)
  arts[id] = {
    name, description, section, group: 'ranged', rank, learn, sp, cost, cooldown,
    windup: times[0], recovery: times[1], target: 'enemy', ...rules,
  }
}

hunter(1, 'Schnellschuss', shots, 8, 'A', 4, fast,
  'Nach 0,2 s ein schneller Schuss mit 150 % Schaden.', { factor: 1.5 })
hunter(2, 'Windlauf', ranger, 12, 'J', 22, scout,
  '5 s lang 35 % schneller laufen, im PvP 22 %.', { target: 'self', duration: 5000 })
hunter(3, 'Brandpfeil', ammo, 12, 'F', 10, special,
  '145 % Schaden. 75 % Chance auf 120 % Brand über 6 s. Baumbrände kosten Karma.',
  { factor: 1.45, dot: 1.2, duration: 6000 })
hunter(4, 'Fangschlinge', traps, 12, 'J', 16, trap,
  'Lege 45 s lang eine Schlinge an deinem Standort. Fesselt den ersten Gegner für 4 s.',
  { target: 'self', radius: 1.5, duration: 45000, field: true })
hunter(5, 'Jägermal', shots, 10, 'J', 20, scout,
  '12 s lang 15 % mehr Schaden mit eigenen Fernkampftreffern gegen das markierte Ziel.',
  { range: 30, duration: 12000 })
hunter(6, 'Doppelschuss', shots, 13, 'AA', 8, [250, 400],
  'Zwei Pfeile mit je 125 % Schaden nach 0,25 und 0,65 s.', { factor: 2.5, hits: 2, interval: 400 })
hunter(7, 'Giftpfeil', ammo, 13, 'G', 15, special,
  '100 % Schaden und 180 % Gift über 12 s.', { factor: 1, dot: 1.8, duration: 12000 })
hunter(8, 'Festpinnen', traps, 15, 'J', 18, fast,
  '100 % Schaden. Fesselt 3 s am Ort. Angriffe im Stand bleiben möglich.', { factor: 1 })
hunter(9, 'Ausweichsprung', ranger, 14, 'J', 18, travel,
  'Springe bis zu 5 m zurück und löse Verlangsamungen.', { target: 'self', travel: 300 })
hunter(10, 'Dauerbeschuss', shots, 24, 'AAAAA', 18, [500, 500],
  'Fünf Schüsse mit je 90 % Schaden in 2,5 s. Währenddessen halbes Lauftempo.',
  { factor: 4.5, hits: 5, interval: 500, pvpCap: 0.30 })
hunter(11, 'Rüstungsbrecher', ammo, 16, 'M', 18, special,
  '180 % Schaden und 8 s lang 25 % weniger gegnerische Rüstung.', { factor: 1.8, duration: 8000 })
hunter(12, 'Meisterschuss', shots, 26, 'M', 22, [2800, 400],
  '2,8 s unbeweglich zielen und für 600 % treffen. Bewegung oder ein gezielter Konter bricht mit 2 s Pause ab. Schattenmantel wirkt beim Zielen bis zum Ablauf weiter.',
  { range: 30, factor: 6, noCrit: true, stationary: true, interrupt: 2000 })
hunter(13, 'Erschütterungsschuss', traps, 16, 'F', 20, special,
  '130 % Schaden und bis zu 5 m Rückstoß.', { factor: 1.3 })
hunter(14, 'Störschuss', traps, 14, 'J', 9, [0, 650],
  '90 % Schaden. Bricht Vorbereitungen ab und sperrt Spezialfähigkeiten für 2 s.',
  { factor: 0.9, duration: 2000 })
hunter(15, 'Späherblick', ranger, 15, 'S', 45, scout,
  '15 s lang Gegner bis 25 m und Fallen bis 18 m aufspüren. Tarnung verkürzt die Reichweite.',
  { target: 'self', duration: 15000 })
hunter(16, 'Explosivpfeil', ammo, 21, 'F', 18, special,
  '230 % Schaden am Ziel und 140 % an bis zu fünf weiteren Gegnern in 4 m.',
  { factor: 2.3, splash: 1.4, radius: 4, limit: 5 })
hunter(17, 'Rauchfalle', traps, 18, 'S', 30, trap,
  'Bei Auslösung 6 s Rauch. Feindliche Fernangriffe verlieren 40 Prozentpunkte Trefferchance.',
  { target: 'ground', range: 18, radius: 4, duration: 6000, field: true })
hunter(18, 'Deckungsfeuer', ranger, 22, 'AAAA', 30, [1250, 500],
  'Vier Pfeile über 5 s. Insgesamt 175 % Schaden. Betroffene verursachen 25 % weniger Schaden.',
  { target: 'ground', range: 18, radius: 4, hits: 4, interval: 1250, field: true, duration: 5000 })
hunter(19, 'Schattenmantel', ranger, 23, 'SS', 75, scout,
  '15–25 s verborgen, im PvP 8–12 s. Der erste direkte Schuss erhält 25 % mehr Schaden, im PvP 12 %.',
  { target: 'self' })
hunter(20, 'Herzsucher', shots, 20, 'M', 18, special,
  '290 % Schaden und 35 Prozentpunkte mehr kritische Trefferchance.', { factor: 2.9, critBonus: 0.35 })
hunter(21, 'Seuchenschuss', ammo, 25, 'G', 28, special,
  '8 s Giftwolke mit insgesamt 240 % Schaden und 35 % weniger Heilung.', { radius: 4, duration: 8000 })
hunter(22, 'Krähenfüße', traps, 22, 'J', 28, trap,
  '10 s lang 50 % langsamer. Je selbst gelaufenem Meter 18 % Schaden, höchstens 180 %.',
  { target: 'ground', range: 18, radius: 3.5, duration: 10000, field: true })
hunter(23, 'Tödliche Serie', shots, 30, 'AAA', 32, [600, 500],
  'Drei Schüsse in 2 s. Treffer verstärken den Folgeschuss, insgesamt bis zu 540 % Schaden.',
  { factor: 5.4, hits: 3, interval: 700 })
hunter(24, 'Feuerregen', ammo, 32, 'FF', 45, [1200, 500],
  '8 s lang brennende Pfeile im Radius von 5 m. Insgesamt 420 % Schaden pro Gegner.',
  { target: 'ground', range: 18, radius: 5, duration: 8000, field: true })
hunter(25, 'Geist des Falken', ranger, 36, 'SS', 120, [600, 600],
  '10 s lang 30 % schneller angreifen, 15 Prozentpunkte mehr kritische Treffer und 15 % mehr Lauftempo.',
  { target: 'self', duration: 10000 })

export function schoolRank(p, art) {
  return Math.max(...Object.keys(weapons).filter(k => weapons[k].group === art.group).map(k => rank(p, k)))
}

// This pouch never enters inventory, trade, death bags or guild storage.
export const starterSalts = { emberSalt: 35, stormSalt: 24, frostSalt: 18, lifeEssence: 14 }
export const starterSupplies = {
  ...starterSalts,
  weaponOil: 15, leatherWrap: 10, powerBalm: 10, arrow: 40, fireTip: 5, huntingCord: 10,
}
export function usesLeft(p, cost, free = false) {
  if (free || p.leagueFighter) return '∞'
  return Math.min(...Object.entries(cost).map(([id, n]) => Math.floor(availableSupply(p,id) / n)))
}
export const availableSupply = (p, key) => p.leagueFighter && key !== 'potion' ? Infinity : (p.bag[key] || 0) + (p.artSupplies?.[key] || 0)
