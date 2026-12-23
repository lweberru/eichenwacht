// Display, training and the attribute advanced by a skill share one definition.
export const attributes = { str: 'Stärke', dex: 'Geschick', int: 'Intelligenz', agi: 'Tempo' }
export const groups = {
  'Waffen & Abwehr': {
    axe: ['Axtkampf', 'str', 'Mit der Axt treffen. Stärkere Hiebe und kürzere Pausen.'],
    crossbow: [
      'Armbrustschießen',
      'dex',
      'Mit der Armbrust treffen. Stärkere Schüsse und schnelleres Nachladen.',
    ],
    blade: ['Schwertkampf', 'str', 'Mit der Klinge treffen. Stärkere Hiebe und kürzere Pausen.'],
    archery: ['Bogenschießen', 'dex', 'Mit dem Bogen treffen. Stärkere Schüsse und kürzere Pausen.'],
    fencing: ['Fechten', 'dex', 'Mit dem Rapier treffen. Stärkere Stiche und kürzere Pausen.'],
    mace: ['Keulenkampf', 'str', 'Mit dem Streitkolben treffen. Stärkere Schläge und kürzere Pausen.'],
    wrestle: ['Ringen', 'str', 'Unbewaffnet treffen. Stärkere Schläge und kürzere Pausen.'],
    tactics: [
      'Taktik',
      'int',
      'Waffentreffer und Verspotten. Schadensbonus alle zehn Ränge. Verspotten bindet im Nahkampf bis zu 6 Gegner auf 8 m für 6 s, Champions und Bosse für 4 s. 15 Ausdauer, 24 s Abklingzeit.',
      'Verspotten',
    ],
    anatomy: ['Anatomie', 'int', 'Nahkampf. Schadensbonus alle zwölf Ränge, abhängig von der Waffe.'],
    parry: ['Parieren', 'dex', 'Mit Schild getroffen werden. −1 Schaden je 15 Ränge.'],
    armoring: [
      'Rüstungskunde',
      'str',
      'Treffer in Rüstung einstecken. Zusammen mit deiner besten Waffenfertigkeit schaltest du bessere Rüstung frei.',
    ],
    focus: [
      'Konzentration',
      'dex',
      'Beim Sprinten Ausdauer verbrauchen. Alle 24 m eine Übung. Schnellere Erholung und Training für Tempo.',
    ],
  },
  'Magie & Heilung': {
    magic: [
      'Magie',
      'int',
      'Mit dem Zauberstab treffen oder zaubern. +1 direkter Zauberschaden je 5 Ränge. Neue Sprüche ab 4 bis 65 bei Alrik.',
    ],
    heal: ['Heilkunde', 'int', 'Wunden heilen oder verbinden. Mehr Heilung.'],
    resist: ['Magieresistenz', 'str', 'Magische Treffer erleiden. −1 Schaden je 10 Ränge.'],
    evaluate: [
      'Magiekunde',
      'int',
      'Angriffszauber wirken. +1 direkter Schaden je 10 Ränge. Verstärkt auch anhaltende Felder.',
    ],
    meditation: [
      'Meditation',
      'int',
      'Fehlendes Mana sammeln. +1 Mana je 3 Ränge und schnellere Regeneration.',
      'Meditieren',
    ],
    spirit: [
      'Geistkunde',
      'int',
      'Mondschutz oder Quellsegen wirken. Längerer Schutz und stärkere Gruppenheilung.',
    ],
    inscription: [
      'Inschriftenkunde',
      'int',
      'Unter C ab Rang 0 Pergament (1 Holz, 1 Sternkraut) und Eschenstäbe fertigen. Ab Rang 25 Reiserunen (3 Mondsplitter, 2 Sternkraut, 2 Glutharz) für entdeckte Städte (25 Min. Pause). Bessere Stäbe ab 10, 30 und 60.',
    ],
  },
  'Wildnis & Tiere': {
    firemaking: [
      'Feuermachen',
      'dex',
      'Entzünde im Freien mit 2 Holz ein Lagerfeuer. Übung hilft bei Wind, Regen und Sturm.',
      'Zum Lager',
    ],
    ride: [
      'Reiten',
      'agi',
      'Alle 60 m im Sattel üben. Mehr Reittempo, weniger Ausdauer beim Galopp und Zugang zu anspruchsvollen Pferden.',
    ],
    climb: [
      'Klettern',
      'str',
      'Auf steilen Hängen alle 3 Höhenmeter üben. Mehr Tempo und weniger Ausdauerverbrauch beim Aufstieg.',
    ],
    swim: [
      'Schwimmen',
      'dex',
      'Je 4 m im Wasser trainieren. Mehr Tempo und weniger Ausdauerverbrauch. Treibe im Wasser, um dich zu erholen.',
    ],
    wood: [
      'Holzfällen',
      'str',
      'Bäume fällen. 5 bis 2 Hiebe, +1 Holz je 20 Ränge und Chance auf Mehrertrag.',
    ],
    ore: [
      'Bergbau',
      'str',
      'Eisenadern abbauen. 5 bis 2 Hiebe, +1 Erz je 20 Ränge und Chance auf Mehrertrag.',
    ],
    fish: [
      'Angeln',
      'dex',
      'Auswerfen und beim Biss einholen. Höhere Ränge verkürzen die Wartezeit und verlängern das Zeitfenster. +1 Fisch je 20 Ränge.',
    ],
    herb: [
      'Kräuterkunde',
      'int',
      'Pflanzen prüfen und pflücken. 60 % Erfolg, +1 Prozentpunkt je 2 Ränge bis 100 %. +1 Kraut je 15 Ränge.',
    ],
    tame: [
      'Tierzähmung',
      'dex',
      'Biete einem Tier sein Lieblingsfutter an. Nach fünf Sekunden erhältst du doppelte Übung, auch bei einem Fehlschlag. Mit mehr Übung steigt die Chance und du musst wilde Tiere weniger schwächen. Pferde ab 10, 30 und 55.',
    ],
    lore: ['Tierkunde', 'int', 'Begleiter kämpfen lassen. +1 Tierschaden je 8 Ränge.'],
    vet: [
      'Tierpflege',
      'int',
      'Begleiter mit 1 Forelle füttern. Du übst auch bei Treffern des satten Tiers. 6 bis 16 dauerhafte EP je Fütterung.',
      'Tier füttern',
    ],
    track: [
      'Fährtenlesen',
      'int',
      'Wildtiere orten. Radius von 30–130 m, für Pferde 50–200 m.',
      'Spuren suchen',
    ],
    map: [
      'Kartografie',
      'int',
      'Gebiete von 40 m vermessen. Nach 32 anderen Gebieten erneut möglich. Truhen bis 50–150 m. Aufgedeckte Orte verblassen erst nach 14–56 Tagen.',
      'Vermessen',
    ],
  },
  'Handwerk & Handel': {
    craft: [
      'Schreinerei',
      'str',
      'Bausätze, Flöten und Lauten herstellen. Ab Rang 10 mehr Bausätze. Häuser ab hohem Rang.',
    ],
    smith: [
      'Schmiedekunst',
      'str',
      'Klingen, Rüstungen und Waffen schmieden. Mehr Schaden mit Metallwaffen. Bessere Stücke ab 10, 30 und 60.',
    ],
    alchemy: ['Alchemie', 'int', 'Tränke brauen. Mehr Ausbeute, stärkere oder länger wirksame Tränke.'],
    cooking: [
      'Kochen',
      'int',
      'Am Lagerfeuer oder Hausofen Brot backen. Höhere Ausbeute und bessere Heilung beim Essen.',
    ],
    tailoring: [
      'Schneiderei',
      'dex',
      'Verbände nähen. Ab Rang 10 zusätzliche Verbände. Fertige Umhänge, Beinlinge und Schuhe.',
    ],
    fletcher: [
      'Bogenbau',
      'dex',
      'Bögen, Armbrüste und Pfeile bauen. Mehr Pfeile, stärkere Treffer und bessere Waffen ab 10, 30 und 60.',
    ],
    tinker: [
      'Feinmechanik',
      'dex',
      'Dietriche bauen. Ab Rang 10 zusätzliche Dietriche. Stelle Ringe und Ketten her.',
    ],
    trade: [
      'Handel',
      'int',
      'Waren an Händler und Marktstände verkaufen. Steigert den Ankaufspreis von 25 % auf bis zu 40 % des Kaufpreises.',
    ],
  },
  'List & Musik': {
    steal: [
      'Diebeskunst',
      'dex',
      'Mit Taschenspielertricks überall außerhalb des Kampfs üben (ohne Beute, Karma- oder Kopfgeldverlust). In der Wildnis bei fremden Spielern bis 2,3 m stehlen: 3–8 Gold oder 1–2 Holz bzw. Erz (+10 Kopfgeld).',
      'Taschenspielertrick',
    ],
    locks: [
      'Schlösser öffnen',
      'dex',
      'Truhen mit Dietrich öffnen. Bis zu 60 Gold mehr. Am Markt kostet eine Übung einen Dietrich und bringt keine Beute.',
    ],
    hide: [
      'Verbergen',
      'dex',
      'In der Wildnis verstecken. Gewöhnliche Monster verlieren deine Spur 10 bis 35 Sekunden. Andere Spieler sehen dich.',
      'Verstecken',
    ],
    stealth: [
      'Schleichen',
      'dex',
      'Gehe nach dem Verbergen ohne Sprint. Alle 2 m trainierst du. Mit mehr Übung steigert sich die Reichweite von 4 auf 27 m.',
    ],
    music: [
      'Musizieren',
      'dex',
      'Singen oder Flöte und Laute unter C bauen. Füllt bis zu 33 zusätzliche Ausdauer in deiner Nähe auf.',
      'Musik spielen',
    ],
    peace: [
      'Besänftigen',
      'int',
      'Gewöhnliche Gegner bis 9 m beruhigen, mit Flöte 13 m. 4–14 Sekunden Ruhe bis zum nächsten Treffer, mit Laute 2 s länger. Verspottete Gegner bleiben beim Krieger.',
      'Besänftigen',
    ],
    discord: [
      'Dissonanz',
      'int',
      'Missklang gegen gewöhnliche Gegner. Für 11 s, mit Laute 14 s, +4 bis +20 Schaden je Treffer. Wirksamer Zusatzschaden zählt für deine Beute.',
      'Missklang',
    ],
  },
}
// Active skills have an explicit action, including those started on a target or recipe.
export const skillMode = (key) =>
  catalog[key]?.[3] ||
  [
    'wood',
    'ore',
    'fish',
    'herb',
    'tame',
    'locks',
    'steal',
    'trade',
    'craft',
    'smith',
    'tinker',
    'fletcher',
    'cooking',
    'tailoring',
    'alchemy',
    'inscription',
  ].includes(key)
    ? 'Aktiv'
    : 'Begleitend'
export const catalog = Object.assign({}, ...Object.values(groups))
export const rank = (p, k) => p.skills[k] || 0
// Only completed ranks count. Keep the starter values and add a quadratic
// bonus to the original point per rank. These rules also drive the admin UI.
export const growth = (level) => ((level - 25) / 75) ** 2
export const maxima = ({ stats: { str, dex, int } }) => ({
  hp: 75 + str + Math.round(175 * growth(str)),
  sp: 75 + dex + Math.round(50 * growth(dex)),
  mp: 75 + int + Math.round(75 * growth(int)),
})
export const speedBonus = (level = 25) => (level - 25) * 0.002 + 0.05 * growth(level)
export const weaponBonus = (level) => Math.floor((level - 25) / 5 + 9 * growth(level))
export function initialize(p) {
  p.stats ??= { str: 25, dex: 25, int: 25 }
  p.training ??= { str: 0, dex: 0, int: 0 }
  p.stats.agi ??= 25
  p.training.agi ??= 0
  p.skills ??= {}
  p.explored ??= []
  p.steeds ??= []
  if (!p.lightKit) {
    p.bag.torch = (p.bag.torch || 0) + 2
    p.lightKit = true
  }
  p.weapon ??= 'blade'
}
// A geometric cost per rank gives logarithmic growth in total practice.
// Keep integer counters in the save. Only completed ranks unlock equipment and spells.
// Round cumulative costs instead of individual steps so the full climb is
// exactly 100,000 attempts. Both curves leave 5,500 for the final rank.
export const mastery = 100000
function curve(start, rate) {
  const thresholds = Array.from({ length: 101 }, (_, n) =>
    Math.round(
      (mastery * Math.expm1((rate * Math.max(0, n - start)) / (100 - start))) / Math.expm1(rate),
    ),
  )
  return (n) => (n >= 100 ? 0 : thresholds[n + 1] - thresholds[n])
}
export const exercises = curve(0, 5.6363)
export const statExercises = curve(25, 4.1758)
export const agilitySkills = ['focus', 'swim', 'track', 'stealth', 'fencing']
const partial = (n, count, cost) => (n >= 100 ? 100 : n + Math.floor((10 * (count || 0)) / cost(n)) / 10)
export const skillValue = (p, k) => partial(rank(p, k), p.practice?.[k], exercises)
export const statValue = (p, k) => partial(p.stats[k], p.training[k], statExercises)
export const decimal = (n) => n.toFixed(1).replace('.', ',')

// Losing a whole rank preserves the fraction already earned towards the next one.
export function loseRanks(p, k, loss) {
  const n = rank(p, k),
    next = Math.max(0, n - loss)
  if (p.practice?.[k])
    p.practice[k] = n >= 100 ? 0 : Math.floor((p.practice[k] * exercises(next)) / exercises(n))
  p.skills[k] = next
}

function advance(values, counts, key, cost) {
  const n = values[key] || 0
  if (n >= 100) return
  const count = (counts[key] || 0) + 1
  if (count >= cost(n)) {
    values[key] = n + 1
    counts[key] = 0
  } else counts[key] = count
}

export function train(p, ...keys) {
  p.practice ??= {}
  p.idle ??= {}
  const stats = new Set()
  for (const k of keys) {
    p.idle[k] = 0
    advance(p.skills, p.practice, k, exercises)
    stats.add(catalog[k][1])
    if (agilitySkills.includes(k)) stats.add('agi')
  }
  for (const stat of stats) advance(p.stats, p.training, stat, statExercises)
}
export const herbChance = (level) => Math.min(100, 60 + Math.floor(level / 2))
export const strokeCost = { wood: 6, ore: 7 }
export const sprintCost = (p) => (p.mount ? 6 - rank(p, 'ride') * 0.03 : 7)
export const strokes = (level) => Math.max(2, 5 - Math.floor(level / 25))
export function yieldAmount(item, level, roll) {
  const base = (item === 'wood' ? 4 : item === 'ore' ? 3 : 1) + Math.floor(level / 20)
  if (item === 'fish' || roll >= level / 125) return base
  return base + 1 + Math.floor(level / 40)
}
export const styles = { melee: 'Nahkampf', ranged: 'Fernkampf', magic: 'Magie' }
export const weapons = {
  axe: { group: 'melee', name: 'Streitaxt', d: 32, range: 2.9, delay: 930, item: 'axe' },
  crossbow: { group: 'ranged', name: 'Armbrust', d: 31, range: 24, delay: 1090, item: 'crossbow' },
  magic: { group: 'magic', name: 'Zauberstab', d: 14, range: 20, delay: 940 },
  blade: { group: 'melee', name: 'Klinge', d: 14, range: 2.8, delay: 640 },
  mace: { group: 'melee', name: 'Streitkolben', d: 31, range: 2.6, delay: 980, item: 'mace' },
  fencing: { group: 'melee', name: 'Rapier', d: 17, range: 3, delay: 455, item: 'rapier' },
  archery: { group: 'ranged', name: 'Bogen', d: 22, range: 22, delay: 840, item: 'bow' },
  wrestle: { group: 'melee', name: 'Fäuste', d: 10, range: 2.1, delay: 480 },
}
