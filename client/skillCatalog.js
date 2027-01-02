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
      'Stellt sofort 30–40 % deines maximalen Manas wieder her. 40 s Pause. Höhere Ränge verbessern auch die automatische Manaregeneration.',
      'Meditieren',
    ],
    spirit: [
      'Geistkunde',
      'int',
      'Mondschutz oder Lichtgebet wirken. Längerer Schutz und stärkere Gruppenheilung.',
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
      'Kräuterbuch öffnen und auf 20–120 m suchen. Prüfen und pflücken mit 60–100 % Erfolg. 7–9 Kräuter und Chance auf 2 weitere.',
    ],
    tame: [
      'Tierzähmung',
      'dex',
      'Biete einem Tier sein Lieblingsfutter an. Nach fünf Sekunden erhältst du 20 Punkte (2 beim selben Tier innerhalb einer Minute), auch bei einem Fehlschlag. Mit mehr Übung steigt die Chance und du musst wilde Tiere weniger schwächen. Pferde ab 10, 30, 55, 60 und 70.',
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
      'Wildtiere orten (30–130 m). Tierfährten lesen (50–200 m). Mit Übung erkennst du mehr und deutlichere Abdrücke.',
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
      'Verbirg dich 10 bis 35 Sekunden vor Monstern. Mit negativem Karma kannst du vor der Entdeckung im Ort zu Fuß schleichen. Halte mehr als 2 m Abstand zur Wache.',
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
      'Singe oder spiele Flöte oder Laute. Musik gibt dir und anderen in der Nähe höchstens alle 15 s Ausdauer zurück.',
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
