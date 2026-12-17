import { trailsOfTheBell } from './bell.js'
export const palace = { id: 'palace', royal: true, name: 'Kronensaal', x: 2000, size: 2, items: {} }
export const court = [
  ['aldren', 'König Aldren', 'König von Eichenwacht', 0, -4, 2],
  ['siva', 'Siva', 'Hofarchivarin', -6, -1, 1],
  ['ruen', 'Ruen', 'Hauptmann der Wache', 6, 1, 3],
].map(([id, name, job, x, z, color]) => ({
  id,
  name,
  job,
  x: palace.x + x,
  z,
  color,
  type: 'npc',
  a: 0,
  city: 'Goldhain',
  court: true,
  r: 0.27,
}))
export const throne = { x: -140, z: 194, r: 6.8 }
export const invitation =
  '„Der König bittet dich nach Goldhain. Zeig diesen Brief bei der Post in Lichtfurt vor, dann nimmt die Kutsche dich einmal umsonst mit. Im Schloss erwartet dich Aldren am Ende des roten Teppichs.“'
export const chapters = [
  {
    title: 'Der versiegelte Brief',
    who: 'aldren',
    goal: 'Betritt Schloss Abendrot im Nordwesten von Goldhain und sprich mit König Aldren.',
    line: '„Die Grenzglocke schlägt, obwohl ihr Klöppel seit Jahren in meiner Truhe liegt. Jemand öffnet das Eisenlager unter unserem Siegel. Mit jedem Schlag reicht die Straße der Toten weiter. Findest du heraus, wer meinen Namen benutzt?“',
    action: 'Dem König die Treue schwören',
    reward: { rune: 3 },
  },
  {
    title: 'Das achte Blatt',
    who: 'siva',
    goal: 'Frage Siva auf der Westseite des Kronensaals nach dem Siegel des Fährbundes.',
    line: '„Sieben Blätter voller Namen, das achte herausgerissen. Unter der Kerze sehe ich den Abdruck eines Kahnseils. An Miras Westmühle treiben seit der Unglücksnacht blaue Fasern im Wasser.“',
    action: 'Das Register untersuchen',
  },
  {
    title: 'Was das Rad bewahrt',
    site: 'Westmühle',
    goal: 'Untersuche das Mühlrad westlich von Lichtfurt.',
    line: 'In einer Kerbe steckt blaues Tau. Als du es löst, fällt eine dünne Bleiplatte heraus. Darauf stehen acht winzige Vögel und die Losung des Leuchtfeuers von Dornhafen.',
    action: 'Die Bleiplatte bergen',
    reward: { gold: 45 },
  },
  {
    title: 'Licht für die Verlorenen',
    site: 'Feuer von Dornhafen',
    goal: 'Bring die Bleiplatte zum Leuchtturm von Dornhafen. Entzünde das Signal mit zwei Glutharz.',
    cost: { resin: 2 },
    line: 'Im Gegenlicht erscheint ein zweiter Befehl. „Lasst den Kahn im Dunkeln passieren. Acht Kinder an Bord.“ Die Unterschrift gehört Hauptmann Ruen. Unter ihr zeichnen sich Kerben wie am Frosttor ab.',
    action: 'Das verborgene Signal lesen',
    reward: { rune: 2 },
  },
  {
    title: 'Das stumme Geläut',
    site: 'Frosttor',
    goal: 'Untersuche die Kerben am Frosttor in Frostwacht.',
    line: 'Die Bleiplatte passt in den Stein. Tief unter deinen Füßen schlägt eine Glocke. Ein Stück schwarzes Eisen bricht aus der Mauer. Darin steckt die Hälfte des königlichen Siegels.',
    action: 'Die Siegelhälfte lösen',
    reward: { shard: 5 },
  },
  {
    title: 'Der Preis der Rettung',
    who: 'ruen',
    goal: 'Stelle Hauptmann Ruen im Schloss zur Rede. Bring sechs Eisenerz für eine Gussform mit.',
    cost: { ore: 6 },
    line: '„Ich habe das Feuer gelöscht. Ein Freibeuter wartete auf genau diesen Kahn. Acht Kinder leben, weil wir die Fracht in der Aschengruft versenkt haben. Das Siegel brach, und nun ruft der Eisenhall die Toten. Gieß beide Zeichen neu.“',
    action: 'Die Gussform anfertigen',
    reward: { potion: 3 },
  },
  {
    title: 'Unter der Asche',
    crypt: true,
    goal: 'Betritt die Aschengruft südlich von Lichtfurt. Besiege dort drei Feinde und aktiviere beide Siegel auf Ebene 1. Schließe vor Ort über J ab.',
    line: 'Zwei Töne greifen ineinander. Die Toten weichen zurück. In der erkalteten Form liegt ein Siegel, außen die Krone, innen die acht Vögel. Zwischen ihren Flügeln erkennst du Sivas Namen.',
    action: 'Das Siegel neu gießen',
    reward: { core: 1, gold: 100 },
  },
  {
    title: 'Das verschwundene Kind',
    who: 'siva',
    goal: 'Zeige Siva im Schloss die acht Vögel.',
    line: '„Ich war die Jüngste. Als ich lesen lernte, habe ich das achte Blatt selbst entfernt. Mit dem Siegel kann der König die Tore schließen. Aber wer das Blatt besitzt, kennt unsere neuen Namen. Wem würdest du es anvertrauen?“',
    action: 'Sivas Zeugnis mitnehmen',
  },
  ...trailsOfTheBell,
  {
    title: 'Zwei Hände, eine Krone',
    who: 'aldren',
    goal: 'Entscheide bei König Aldren über das Schicksal des Siegels.',
    line: '„Heute Nacht kann ich das Lager schließen. Morgen muss jemand über den Schlüssel wachen. Soll die Krone ihn allein tragen oder soll der Fährbund mitentscheiden?“',
    choices: ['Der Krone anvertrauen', 'Mit dem Fährbund teilen'],
    reward: { gold: 500, rune: 5, core: 2 },
  },
]
export const endings = [
  {
    title: 'Hüter der Krone',
    line: 'Aldren verschließt das Lager mit dem neuen Siegel und schmilzt das Register zu einer Glocke ein. Ruen legt sein Schwert nieder. Jeden Frühling führt Siva acht namenlose Gäste an die Tafel des Königs. An der Tür hältst du Wache.',
  },
  {
    title: 'Stimme des Fährbunds',
    line: 'Aldren und Siva drücken gemeinsam das Siegel in den Stein. Der Eisenhall verstummt. Ruen setzt als erster Fährmann wieder über, diesmal bei vollem Licht. Am Bug seines Kahns wehen acht blaue Bänder. Das neunte trägt deine Farben.',
  },
]
