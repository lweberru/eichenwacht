// Spoilerwarnung. Each stop unlocks only the next slice of the manuscript.
// Columns: destination, player instruction, exclusive paragraph boundary, optional challenge.
import { book } from './secondBook.js'
import '../client/world.js'
import { venues } from '../client/provinces.js'
export const errand =
  'Bringst du Tilo seinen Kochlöffel zurück? Den langen mit dem Brandfleck. Im Stillen Hirsch, an Tisch fünf. Und lass ihn seine Karten selbst mischen, dann hast du wenigstens was zu lachen.'
const tilo = venues.find((v) => v.kind === 'inn' && v.station === 0).id + '-patron11'
const voices = {
  gast: { 1: 'mira', 4: tilo, 6: tilo, 10: tilo },
  krone: { 3: 'aldren', 5: 'aldren' },
  bund: { 2: 'maera', 4: 'maera' },
  becher: { 1: tilo, 5: tilo, 7: 'jonna', 9: tilo, 10: 'jonna', 15: tilo },
  tor: { 1: 'kuno', 5: 'kuno', 8: 'vale' },
  wrack: { 1: 'lene', 3: 'lene', 7: 'senn' },
  wetter: { 5: 'brann' },
  pfand: { 1: 'vale', 3: tilo, 5: tilo, 8: tilo, 9: tilo },
  markt: { 1: 'kuno' },
  werkstatt: { 1: 'brann', 2: 'kuno', 3: 'brann', 6: 'kuno' },
  tausch: { 8: tilo },
  hof: { 3: 'grete', 5: 'grete' },
  medizin: { 1: 'oda' },
  steg: { 2: tilo, 4: tilo, 9: 'jonna', 13: 'jonna' },
  insel: { 1: 'jonna', 7: 'jonna' },
  probe: { 1: 'marten', 2: 'jonna', 8: 'marten' },
  rad: { 1: 'marten', 6: 'marten' },
  plan: { 5: tilo, 6: 'marten' },
  ort: { 5: 'chronist' },
  kampf2: { 6: 'grete' },
  kampf3: { 7: tilo },
  ende1: { 5: 'marten' },
  ende3: { 2: 'oda' },
  schluss: { 5: tilo, 9: 'jonna', 10: tilo, 11: 'jonna', 13: tilo },
}
export const stops = {
  gast: [['tilo', 'Miras Löffel zu Tilo an Tisch 5 bringen', 13]],
  krone: [
    ['aldren', 'Aldren um eine Audienz bitten', 4],
    ['aldren', 'Den Geleitbrief entgegennehmen', 6],
    ['post3', 'Den Wagen vor der Post suchen', 8],
  ],
  bund: [
    ['bank', 'Ruen am Fluss bei Goldhain treffen', 5],
    ['bank', 'Das Treibgut untersuchen', 8],
    ['post3', 'Kuno bei der Post abholen', 10],
  ],
  becher: [
    ['tilo', 'Mit Tilo an Tisch 5 sprechen', 2],
    ['tilo', 'Das Tischzeichen geben', 7, 'knock'],
    ['tilo', 'Den Becher ans Ohr halten', 12],
    ['tilo', 'Das Fundstück untersuchen', 16],
  ],
  tor: [
    ['kuno', 'Kuno nach seiner Prüfung fragen', 6],
    ['Adlertor', 'Einen Abdruck aus Wachs nehmen', 7],
    ['vale', 'Vale den Abdruck zeigen', 9],
  ],
  wrack: [
    ['lene', 'Lene in Goldhain um Rat bitten', 2],
    ['port0', 'In Dornhafen die schwimmende Post erproben', 4, 'post'],
    ['wreck', 'Am Wrack 3 Krabben vertreiben und den Beutel bergen', 6, 'dive'],
    ['senn', 'Mit Senn ein Unterseil flechten', 8],
  ],
  wetter: [
    ['brann', 'Brann den Abdruck zeigen', 2],
    ['Eisstatue der Nordwacht', 'Die Lücke in der Maßlehre vermessen', 3],
    ['weather', '3 Angreifer abwehren und die Windsegel spannen', 6, 'sail'],
    ['brann', 'Mit Brann den Keil anpassen', 8],
  ],
  pfand: [
    ['vale', 'Den Nachweis einlösen', 2],
    ['vale', 'Tilo zuhören', 7],
    ['vale', 'Die beiden Hälften vergleichen', 11],
  ],
  markt: [
    ['vale', 'Den Frachtbrief vor der Zunft verlesen', 4],
    ['kuno', 'Das Urteil mit Kuno anhören', 7],
  ],
  werkstatt: [
    ['brann', 'Die Tür schließen', 5],
    ['brann', 'Beim Bau der Hülsen helfen', 9],
  ],
  tausch: [
    ['Adlertor', 'Den zweiten Bart einsetzen', 4],
    ['Sonnenbogen', 'Die Gegenplatte freilegen', 7],
    ['Adlertor', 'Mit Kuno die Zeichen verabreden', 9],
  ],
  hof: [
    ['marsh', 'Die Vorsteherin am Brunnen suchen', 6],
    ['marsh', 'Grete beim Schöpfen helfen', 10],
  ],
  geleit: [
    ['oak', 'Den Spruch der Fuhrleute lesen', 2],
    ['Bärenpfad', 'Der Bärin folgen', 3, 'trail'],
    ['road', '4 Moorbestien abwehren und die Trasse abstecken', 5],
    ['marsh', 'Gretes ersten Wagen begleiten', 6],
  ],
  medizin: [
    ['ida', 'Jonnas Bericht zu Ida bringen', 1],
    ['oda', 'Die Wasserprobe prüfen lassen', 3],
    ['Klippenmonolith', 'Drei Filter vergleichen', 4, 'filter'],
    ['ida', 'Die Lieferung bei Ida abholen', 5],
    ['gate', 'Die Ladung am Lastseil befestigen', 6],
  ],
  steg: [
    ['rift', 'Erste Ebene · 3 Gegner bezwingen und die Siegel lösen', 2],
    ['rift', 'Den Steg entriegeln', 6, 'bridge'],
    ['rift', 'Jonna an der Schule suchen', 11],
    ['rift', 'Die Fahrgäste zählen', 14],
  ],
  insel: [
    ['rift', 'Das Melderegister prüfen', 4, 'count'],
    ['rift', 'Jonna nach dem Fährmann fragen', 8],
    ['rift', 'Der Erschütterung nachgehen', 10],
  ],
  probe: [
    ['rift', 'Marten eine Belastungsprobe anbieten', 4],
    ['rift', 'Last und Pause bestimmen · 4 Holz, 2 Eisenerz', 5, 'load'],
    ['rift', 'Den Messingstift sichern', 9],
  ],
  rad: [
    ['rift', 'Die Tür des Fährhauses verriegeln', 5],
    ['rift', 'Marten entwaffnen und die drei Riegel schließen', 8, 'duel'],
  ],
  plan: [
    ['rift', 'Grete ans Rohr holen', 4],
    ['rift', 'Tilo ausreden lassen', 9],
  ],
  weg: [
    ['rift', 'Die Bündel zum Steg bringen', 4],
    ['rift', 'Die Schwachen über den Steg führen', 7, 'aid'],
    ['rift', 'Den Rückzug vorbereiten', 9],
  ],
  ort: [
    ['marsh', 'Die letzten drei Familien anhören', 2],
    ['oak', 'Der Räucherin das Ufer zeigen', 2, 'river'],
    ['charter', 'Das Schulrecht und das Land sichern', 3],
    ['marsh', 'Mit dem alten Mann sprechen', 6],
    ['marsh', 'Den Apfeltrieb bergen und die Wagen geleiten', 8, 'aid'],
  ],
  silber: [
    ['stone', 'Das Hüpfspiel untersuchen', 2],
    ['oda', 'Mit der Bergzunft verhandeln', 3],
    ['mine', 'Erste Ebene · Siegel lösen und das Grubenglas ausrichten', 3, 'glass'],
    ['dome', 'Siegel lösen und den Kristallkoloss bezwingen', 5],
    ['stone', 'Den Herzstein einsetzen', 7],
  ],
  kampf1: [
    ['sanctum', 'Zweite Ebene entsiegeln und das Rad auf Halt stellen', 3],
    ['sanctum', 'Die Führungsseile verteidigen', 5, 'guard'],
    ['lord', 'Den Astralweber bezwingen', 8],
  ],
  kampf2: [
    ['sanctum', 'Zweite Ebene entsiegeln und das Zählwerk prüfen', 2],
    ['sanctum', 'Die Wagen zählen und das Rad blockieren', 4, 'wheel'],
    ['lord', 'Den Astralweber bezwingen und das Rad freigeben', 9],
  ],
  kampf3: [
    ['sanctum', 'Zweite Ebene entsiegeln und die Fäden prüfen', 1],
    ['sanctum', 'Den Lampenhof vom Netz lösen', 2, 'web'],
    ['lord', 'Den Astralweber am Rad bezwingen', 3],
    ['stone', 'Den neuen Anleger erreichen', 5],
    ['stone', 'Die Pfeiler im Kreis verbinden und den Weber vernichten', 8, 'light'],
  ],
  ende1: [
    ['marsh', 'Gretes Schule besuchen', 3],
    ['marsh', 'Martens erste Stunde anhören', 6],
  ],
  ende2: [
    ['marsh', 'Die alte Schule aufsuchen', 1],
    ['oak', 'Zur neuen Siedlung gehen', 4],
    ['oak', 'Wasser für den Setzling bringen', 7],
  ],
  ende3: [
    ['stone', 'Die Treppe besteigen', 4],
    ['marsh', 'Die Post in Empfang nehmen', 6],
  ],
  schluss: [
    ['tilo', 'An Tisch 5 einkehren', 7],
    ['tilo', 'Zum Essen bleiben', 15],
  ],
}
export const extraLines = {
  krone:
    'Du tauschst Aldrens Geleitbrief gegen eine vom König besiegelte Urkunde für das Land an der alten Eiche. Die Schule bekommt das erste Dach.',
  bund: 'Maera überschreibt dir die alte Uferwiese des Bundes für die neue Siedlung an der Eiche. Die Schule bekommt das erste Dach.',
  geleit: 'Die Trasse hält. Bei Tagesanbruch sind die ersten Wagen schon am Ziel.',
  medizin: 'Du gehst mit der Stange voraus und kennzeichnest die letzten drei sicheren Übergänge.',
  markt: 'Die Zunft schickt den versprochenen Wagen. Kuno sitzt auf dem Bock.',
  werkstatt: 'Kuno gibt über die Hülsen die Zeichen an beide Ufer weiter.',
  wrack: 'Senns Unterseil spannt sich. Für einen Augenblick trägt es das ganze Gewicht.',
  wetter: 'Branns Keil greift. Der Rückstoß geht durch den Boden, das Rad steht still.',
  probe: 'Marten hat sich an der Winde festgebunden. Er lässt die Kurbel keine Sekunde aus der Hand.',
  rad: 'Marten zeigt dir mit der gesunden Hand, wie du die Winde zwischen zwei Angriffen sperrst.',
  memory: 'Heute ist es still an seinem Tisch.',
  river: 'Die Räucherin prüft die Strömung und nimmt den ersten Schlüssel vom Haken.',
  glass: 'Ein grüner Strahl zeichnet einen Weg in den Kristalldom.',
}
export const paragraphs = (id, i) => {
  const start = stops[id][i - 1]?.[2] || 0
  return book[id].lines
    .slice(start, stops[id][i][2])
    .map((text, j) => ({ voice: voices[id]?.[start + j] || 'chronist', text }))
}

// Wrong answers let the reader try again. A failed duel or defence restarts just that encounter.
export const trials = {
  knock: [
    [
      'Wie rief Tilo zum Essen?',
      'Zweimal klopfen, einmal scharren',
      'Einmal klopfen, zweimal scharren',
      'Dreimal klopfen',
    ],
  ],
  post: [
    [
      'Der Brief schwimmt in einer Hülle voller Luft. Wo bleibt er hängen?',
      'Unter dem Steg',
      'Unter dem Anker',
      'Im Ballast',
    ],
  ],
  dive: [
    [
      'Die Strömung zieht durch beide Hälften des Rumpfes.',
      'Eine Leine zwischen den Hälften spannen',
      'Mit der Strömung tauchen',
    ],
    ['Wo suchst du die Post?', 'Unter der Decke', 'Unter dem Kiel'],
  ],
  sail: [
    [
      'Am Dach schlagen die Läden nach außen. Der Regen steigt auf.',
      'Segel am Boden verankern',
      'Segel am First lösen',
    ],
  ],
  trail: [
    [
      'Die Spur ist im Moos tief, auf den Steinen flach. Wo trägt der Weg einen Wagen?',
      'Auf dem Steingrat',
      'Im weichen Moos',
    ],
  ],
  filter: [
    [
      'Nur der engste Filter hält sehr feinen Staub zurück.',
      'Feines Leinen doppelt legen',
      'Grobes Sieb',
      'Kiesel',
    ],
  ],
  bridge: [
    [
      'Die Leitung spricht mit Tilos Stimme. Gib das vertraute Zeichen.',
      'Kurz, kurz, scharren',
      'Lang, lang, kurz',
    ],
  ],
  count: [['86 Fahrgäste, elf Verstorbene, neunzehn Kinder. Wie viele müssen hinüber?', '94', '86', '116']],
  load: [
    [
      'Die Lastgrenze liegt bei 32 Steinen. Wähle die kleinste sichere Zahl an Fahrten für 94.',
      '3 Fahrten',
      '2 Fahrten',
      '4 Fahrten',
    ],
    [
      'Der Zeiger fällt nach 8 Herzschlägen auf null. Wann darf der nächste Wagen los?',
      'Nach 8 Schlägen',
      'Sofort',
      'Nach 4 Schlägen',
    ],
  ],
  duel: [
    [
      'Der Haken schwingt auf Kniehöhe. Marten deckt die Brust.',
      'Überspringen und Fußriegel schließen',
      'Hoher Hieb',
      'Zurück zur Tür',
    ],
    [
      'Der Haken liegt um den Gürtel. Marten zieht.',
      'Mitgehen und Griff einklemmen',
      'Dagegen stemmen',
      'Waffe ziehen',
    ],
    [
      'Marten holt weit nach links aus. Der dritte Riegel ist frei.',
      'Rechts vorbei und Rad sperren',
      'Den Kopf angreifen',
      'Haken greifen',
    ],
  ],
  river: [['Die Räucherin braucht strömendes Wasser.', 'Flusswiese pachten', 'Teich ausheben']],
  glass: [
    [
      'Rot nimmt Grün auf, Blau bricht es. Der klare Kristall lässt es passieren.',
      'Grün durch Klar',
      'Grün durch Rot',
      'Grün durch Blau',
    ],
  ],
  guard: [
    ['Der linke Strang franst aus. Die Schule ist noch auf dem Steg.', 'Fäden links durchtrennen', 'Steg einholen'],
    ['Die Kinder sind drüben, der Boden bricht.', 'Zur Steinplatte zurückweichen', 'Stellung halten'],
    ['Ein Kind ruft. Von vorn hörst du zwei Schläge und ein Kratzen.', 'Dem Klopfen folgen', 'Dem Kind folgen'],
  ],
  wheel: [
    ['Noch drei Wagen, aber der Zeiger steht bereits auf eins.', 'Die Achse sperren', 'Null abwarten'],
    ['Staub fällt unter dem linken Schatten nach oben.', 'Links den Faden lösen', 'Rechts den Faden lösen'],
    ['Ein Wagen auf dem Schiefer. Ein Schatten ruft „Frei!“', 'Den letzten Wagen durchlassen', 'Das Rad lösen'],
  ],
  web: [
    ['Vom Ufer nach innen laufen die Fäden blau, weiß, rot. Löse zuerst das Ufer.', 'Blau', 'Weiß', 'Rot'],
    ['Die mittlere Verbindung spannt sich.', 'Weiß', 'Blau', 'Rot'],
    ['Nur der innere Faden hält noch.', 'Rot', 'Weiß', 'Blau'],
  ],
  light: [
    [
      'Der Weber stößt nach der Westseite. Im Osten leuchtet der erste Pfeiler.',
      'Nach Osten ausweichen',
      'Den Westen halten',
      'Einen Hieb parieren',
    ],
    [
      'Zwei Strahlen kreuzen sich im Norden. Das Netz ist noch im Süden.',
      'Den Faden nach Norden ziehen',
      'Den Südpfeiler drehen',
      'Im Süden angreifen',
    ],
    ['Sein Panzer glüht. Der Herzstein löst sich.', 'Den Stein fixieren', 'Die Fäden loslassen'],
    ['Die Brust liegt im gebündelten Licht frei.', 'Durch den Lichtkegel zustoßen', 'Hinter den Pfeiler rollen'],
  ],
}
