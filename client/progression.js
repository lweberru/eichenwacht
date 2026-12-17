// Display, training and the attribute advanced by a skill share one definition.
export const attributes = { str: 'Stärke', dex: 'Geschick', int: 'Intelligenz', agi: 'Tempo' }
export const groups = {
  'Waffen & Abwehr': {
    blade: ['Schwertkampf', 'str', 'Mit der Klinge treffen. Stärkere Hiebe und kürzere Pausen.'],
    archery: [
      'Bogenschießen',
      'dex',
      'Bogen und Pfeile einsetzen. Stärkere Schüsse und kürzere Pausen.',
    ],
    fencing: ['Fechten', 'dex', 'Mit dem Rapier treffen. Stärkere Stiche und kürzere Pausen.'],
    mace: ['Keulenkampf', 'str', 'Mit dem Streitkolben treffen. Stärkere Schläge und kürzere Pausen.'],
    wrestle: ['Ringen', 'str', 'Unbewaffnet treffen. Stärkere Schläge und kürzere Pausen.'],
    tactics: ['Taktik', 'int', 'Waffentreffer. Schadensbonus alle zehn Ränge, abhängig von der Waffe.'],
    anatomy: ['Anatomie', 'int', 'Nahkampf. Schadensbonus alle zwölf Ränge, abhängig von der Waffe.'],
    parry: ['Parieren', 'dex', 'Mit Schild getroffen werden. −1 Schaden je 15 Ränge.'],
    focus: [
      'Konzentration',
      'dex',
      'Beim Sprinten Ausdauer verbrauchen. Schnellere Erholung und mehr Tempo.',
    ],
  },
  'Magie & Heilung': {
    magic: ['Magie', 'int', 'Zaubern. +1 Schaden je 5 Ränge. Neue Sprüche ab 4 bis 65 bei Alrik.'],
    heal: ['Heilkunde', 'int', 'Wunden heilen oder verbinden. Mehr Heilung.'],
    resist: ['Magieresistenz', 'str', 'Magische Treffer erleiden. −1 Schaden je 10 Ränge.'],
    evaluate: ['Magiekunde', 'int', 'Angriffszauber wirken. +1 Schaden je 10 Ränge.'],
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
      'Reiserunen schreiben. Ab Rang 10 mehr Runen pro Herstellung.',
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
    swim: [
      'Schwimmen',
      'dex',
      'Je 4 m im Wasser trainieren. Mehr Tempo und weniger Ausdauerverbrauch. Treibe im Wasser, um dich zu erholen.',
    ],
    wood: ['Holzfällen', 'str', 'Bäume fällen. +1 Holz je 20 Ränge.'],
    ore: ['Bergbau', 'str', 'Erz abbauen. +1 Erz je 20 Ränge.'],
    fish: ['Angeln', 'dex', 'Am Wasser angeln. +1 Fisch je 20 Ränge.'],
    herb: ['Kräuterkunde', 'int', 'Kräuter sammeln. +1 Kraut je 15 Ränge.'],
    tame: [
      'Tierzähmung',
      'dex',
      'Tiere zähmen oder züchten. Erhöht die Lebensgrenze beim Zähmen. Pferde ab Rang 10, 30 und 55.',
    ],
    lore: ['Tierkunde', 'int', 'Begleiter kämpfen lassen. +1 Tierschaden je 8 Ränge.'],
    vet: [
      'Tierpflege',
      'int',
      'Aktives Tier mit Fisch stärken. Verlängert den Schadensbonus.',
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
      'Neue Gebiete zu Fuß vermessen. Deckt mehr von der Karte auf und findet weiter entfernte Truhen.',
      'Vermessen',
    ],
  },
  'Handwerk & Handel': {
    craft: ['Schreinerei', 'str', 'Bausätze herstellen und Häuser bauen. Ab Rang 10 mehr Bausätze.'],
    smith: [
      'Schmiedekunst',
      'str',
      'Klingen, Rüstungen und Waffen schmieden. Mehr Schaden mit Metallwaffen. Bessere Stücke ab 10, 30 und 60.',
    ],
    alchemy: ['Alchemie', 'int', 'Tränke brauen. Mehr Ausbeute, stärkere oder länger wirksame Tränke.'],
    cooking: ['Kochen', 'int', 'Proviant zubereiten. Höhere Ausbeute und bessere Heilung beim Essen.'],
    tailoring: ['Schneiderei', 'dex', 'Verbände nähen. Ab Rang 10 zusätzliche Verbände.'],
    fletcher: [
      'Bogenbau',
      'dex',
      'Bögen und Pfeile bauen. Mehr Pfeile, stärkere Treffer und bessere Bögen ab 10, 30 und 60.',
    ],
    tinker: ['Feinmechanik', 'dex', 'Dietriche bauen. Ab Rang 10 zusätzliche Dietriche.'],
    trade: [
      'Handel',
      'int',
      'Waren an Marktstände verkaufen. Bis zu 25 % des Listenpreises zusätzlich.',
    ],
  },
  'List & Musik': {
    steal: ['Diebeskunst', 'dex', 'Anderen Spielern in der Wildnis Gold stehlen. Höherer Ertrag.'],
    locks: ['Schlösser öffnen', 'dex', 'Verschlossene Truhen mit Dietrich öffnen. Mehr Gold.'],
    hide: [
      'Verbergen',
      'dex',
      'In der Wildnis verstecken. Tiere verlieren deine Spur länger.',
      'Verstecken',
    ],
    stealth: ['Schleichen', 'dex', 'Verborgen gehen. Weitere Strecken ohne Entdeckung.'],
    music: [
      'Musizieren',
      'dex',
      'Eine Weise spielen. Stellt mehr Ausdauer in der Gruppe her.',
      'Musik spielen',
    ],
    peace: ['Besänftigen', 'int', 'Tiere mit Musik beruhigen. Wirkung hält länger.', 'Besänftigen'],
    discord: [
      'Dissonanz',
      'int',
      'Wilde Gegner mit einem Missklang schwächen. Verstärkt Schaden.',
      'Missklang',
    ],
  },
}
export const catalog = Object.assign({}, ...Object.values(groups))
export const rank = (p, k) => p.skills[k] || 0
export const maxima = (p) => ({ hp: 75 + p.stats.str, sp: 75 + p.stats.dex, mp: 75 + p.stats.int })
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
export const exercises = (n) => 1 + Math.floor(n / 10) + Math.floor((n / 40) ** 2)
export function train(p, k) {
  const stat = catalog[k][1]
  p.practice ??= {}
  p.idle ??= {}
  p.idle[k] = 0
  const n = rank(p, k)
  if (n < 100) {
    const count = (p.practice[k] || 0) + 1
    const improved = count >= exercises(n)
    p.practice[k] = improved ? 0 : count
    if (improved) p.skills[k] = n + 1
  }
  advance(p, stat)
  if (agilitySkills.includes(k)) advance(p, 'agi')
}
export const agilitySkills = ['focus', 'swim', 'track', 'stealth', 'fencing']
function advance(p, stat) {
  if (++p.training[stat] >= 10) {
    p.training[stat] = 0
    p.stats[stat] = Math.min(100, p.stats[stat] + 1)
  }
}
export const weapons = {
  blade: { name: 'Klinge', d: 14, range: 2.8, delay: 640 },
  mace: { name: 'Streitkolben', d: 31, range: 2.6, delay: 980, item: 'mace' },
  fencing: { name: 'Rapier', d: 17, range: 3, delay: 455, item: 'rapier' },
  archery: { name: 'Bogen', d: 22, range: 13, delay: 840, item: 'bow' },
  wrestle: { name: 'Fäuste', d: 10, range: 2.1, delay: 480 },
}
