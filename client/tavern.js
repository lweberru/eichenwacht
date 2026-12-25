import { floor } from './hirsch/floor.js'
// One floor plan for walking, interaction, the minimap and both 3D views.
// Positions are local metres. The room origin is unique per inn.
export const hall = { w: 13.1, d: 10 }
export const innRoom = (room) => !!room?.venue && room.kind === 'inn'
const slots = Array.from({ length: 7 }, () => ({ place: 'Tresen' }))
for (let i = 0; i < 5; i++)
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2 + [-0.16, 0.65, -0.47, 0.24, 0.91][i] + 0.18 * Math.sin(5.3 * i + 2.23 * j)
    slots.push({
      a: a + Math.PI + 0.115 * Math.sin(j * 3.94 + i),
      place: 'Tisch ' + (i + 1),
    })
  }
const cast = [
  {
    seat: 1,
    role: 'Küferin',
    action: 'drink',
    style: 'tilda',
    text: 'Die Delle im Fass? Das war mein Kopf. Seit gestern spielen wir hier ohne Äxte.',
  },
  {
    seat: 3,
    role: 'Postreiter',
    action: 'eat',
    style: 'brann',
    text: 'Ich hab drei versiegelte Briefe im Stiefel und keinen Pfennig für den Wirt. Also sag ihm bloß nicht, dass ich gleich abreite.',
  },
  {
    seat: 5,
    role: 'Schifferin',
    action: 'drink',
    style: 'ida',
    text: 'Einmal hat mir einer seine halbe Mannschaft beim Würfeln abgenommen. Die andere Hälfte saß unterm Tisch.',
  },
  {
    seat: 8,
    role: 'Wandergeiger',
    action: 'eat',
    style: 'alrik',
    text: 'Mein Bogen ist gerissen. Also spiele ich heute den Löffel. Hörst du? Ich halte den Takt.',
  },
  {
    seat: 10,
    role: 'Schreiberin',
    action: 'drink',
    style: 'mira',
    text: 'Wenn ich den Leuten ein zweites Bier bestelle, bekomme ich immer das bessere Ende ihrer Geschichten.',
  },
  {
    seat: 12,
    role: 'Gießer',
    action: 'eat',
    style: 'jorik',
    text: 'Ich gieße Glocken. Die tiefe dort draußen habe ich dreimal eingeschmolzen, bevor sie so schön klang.',
  },
  {
    seat: 14,
    role: 'Schneiderin',
    action: 'drink',
    style: 'lene',
    text: 'Schau mal auf den Saum meiner Schürze. Jeder bunte Faden steht für eine Stadt, in der ich einmal war.',
  },
  {
    seat: 17,
    role: 'Späher',
    action: 'drink',
    style: 'arvo',
    text: 'Von hier seh ich die Tür und das Messer in der Tischplatte. Lass es stecken. Sonst fangen sie wieder an.',
  },
  {
    seat: 19,
    role: 'Bergfrau',
    action: 'eat',
    style: 'oda',
    text: 'So ein warmer Teller nach der letzten Schicht ist mir lieber als ein Beutel voll Silber.',
  },
  {
    seat: 21,
    role: 'Bote',
    action: 'drink',
    style: 'senn',
    text: 'Wenn du den Wachen begegnest, war ich nie hier. Und wenn du meiner Mutter begegnest, erst recht nicht.',
  },
  {
    seat: 24,
    role: 'Fährtenleserin',
    action: 'eat',
    style: 'pera',
    text: 'Draußen vor der Tür ist eine Spur. Drei kleine Pfoten im Mehl. Ich tippe auf den Kater des Bäckers.',
  },
  {
    seat: 26,
    role: 'Kartenspieler',
    action: 'drink',
    style: 'tamo',
    text: 'Du darfst die Karten mischen. Die Würfel behalt ich. Bei denen weiß ich, was fällt.',
  },
  {
    role: 'Lautenistin',
    action: 'lute',
    style: 'nele',
    text: 'Wenn ich die tiefe Saite anzupfe, tanzen die Krüge auf dem Tresen mit.',
  },
  {
    role: 'Trommler',
    action: 'drum',
    style: 'jorik',
    text: 'Zwei Schläge mit den Fingern, einer mit dem Ballen. Versuch es mal auf der Tischkante.',
  },
  {
    role: 'Flötist',
    action: 'flute',
    style: 'vale',
    text: 'Die letzte Strophe spielen wir nur, wenn die Wirtin mitsingt. Letztes Mal sind zwei Scheiben gesprungen.',
  },
  {
    role: 'Fiedler',
    action: 'fiddle',
    style: 'kuno',
    text: 'Den Bogen streich ich ganz sacht. Sonst hört ihr das Knarren vom Mast der Morgenstern gar nicht.',
  },
  {
    role: 'Sängerin',
    action: 'tambourine',
    style: 'ida',
    text: 'Sechs am Tisch und sieben Krüge. Heb mir den letzten auf, bis ich die Strophe zu Ende hab.',
  },
].map((p, i) => ({ ...p, id: 'patron' + i }))
export const inns = Array.from({ length: 7 }, (_, i) => floor(i, hall, slots, cast))
export const { seats, guests: company } = inns[0]
export const innFor = (room) => inns[room?.station] || inns[0]
const firstNames = [
  'Hedda',
  'Kalle',
  'Runa',
  'Enno',
  'Ylvi',
  'Falk',
  'Dora',
  'Simo',
  'Rika',
  'Harko',
  'Asta',
  'Tilo',
  'Elva',
  'Bodo',
  'Piet',
]
const family = [
  'Fassbinder',
  'Eisquell',
  'Seebach',
  'Goldblatt',
  'Wiesengrund',
  'Erzklang',
  'Reet',
  'Berghang',
  'Falkenau',
  'Laufer',
  'Rotfuß',
  'Blank',
  'Sturm',
  'Kiesel',
  'Schilf',
]
export function guestName(i, station) {
  // A different local company performs in each village.
  const shift = station || 0
  // The singers and fiddlers join after the original story and dice guests.
  if (i === 15 || i === 16) {
    const names =
      i === 15
        ? ['Eike', 'Jost', 'Arnd', 'Geert', 'Hinrik', 'Wulf', 'Lutz']
        : ['Alva', 'Marit', 'Jorun', 'Fenna', 'Edda', 'Liska', 'Svea']
    return names[shift % names.length] + ' ' + family[(i + shift * 4) % family.length]
  }
  const pool = i % 2 || i === 14 ? [1, 3, 5, 7, 9, 11, 13, 14] : [0, 2, 4, 6, 8, 10, 12]
  const index = i === 14 ? 7 : Math.floor(i / 2)
  return firstNames[pool[(index + shift) % pool.length]] + ' ' + family[(i + shift * 4) % family.length]
}
export const availableSeats = seats
  .map((s, i) => ({ ...s, id: 'stool' + i }))
  .filter((_, i) => !company.some((p) => p.seat === i))
export function innLayout(x, station = 0) {
  const plan = inns[station] || inns[0]
  const { sign, boxes, circles, guests } = plan
  const put = (type, o, extra) => ({ type, ...o, x: x + o.x, ...extra })
  return [
    { type: 'exit', x, z: hall.d - 0.45, r: 0.55, title: 'Ins Freie' },
    put('counter', { x: -4.33 * sign, z: -1.45 }, { r: 1.55, title: 'Zur Schankwirtin' }),
    ...boxes.map(([l, r, n, s], i) =>
      put(['kegs', 'stage', 'stove'][i] || 'kegs', {
        x: (sign * (r + l)) / 2,
        z: (n + s) / 2,
        w: (r - l) / 2,
        d: (s - n) / 2,
      })
    ),
    ...circles.filter(([, , r]) => r !== 0.38).map(([u, z, w]) => put('roundtable', { x: sign * u, z, w, d: w })),
    ...availableSeats.map(({ id }) => {
      const seat = plan.seats[Number(id.slice(5))]
      return put('stool', seat, { id, r: 0.2, title: 'Hinsetzen · ' + seat.place })
    }),
    ...guests.map((p, i) => put('patron', p, { r: 0.38, title: p.role, index: i })),
  ]
}

// Each clue requires a conversation in the right inn. The next objective
// can be reconstructed from a single saved step even after reconnecting.
export const innStories = [
  {
    title: 'Der verlorene Takt',
    gold: 38,
    steps: [
      [
        0,
        4,
        'Die Noten für das Fest sind weg. Als ich den Bogen zum Trocknen hinlegte, saß der Gießer noch am Nachbartisch. Frag ihn bitte, ehe er geht.',
      ],
      [
        0,
        5,
        'Der Zettel mit den schwarzen Punkten? Den hat der Trommler unter die Trommel geklemmt. Damit der Kessel nicht so scheppert, hat er gesagt.',
      ],
      [
        0,
        13,
        'Au weh, ich dachte, das sei die Rechnung! Die Noten sind heil. Bestell der Schreiberin, dass der letzte Takt auf der Rückseite steht.',
      ],
      [
        0,
        4,
        'Auf der Rückseite! Ich habe nur die Vorderseite abgeschrieben. Bleib noch ein Lied. Das nächste spielen sie für dich.',
      ],
    ],
  },
  {
    title: 'Ein Licht für die Heimkehr',
    gold: 132,
    steps: [
      [
        0,
        12,
        'Mein Vater lief mit der Morgenstern aus. Seitdem fehlt jede Nachricht. In Dornhafen sitzt eine Schifferin am Tresen. Frag sie nach dem Segel mit dem silbernen Saum.',
      ],
      [
        2,
        2,
        'Die Morgenstern? Der Sturm hat ihren Mast geknickt. Die Mannschaft ist an Land. Ein Postreiter nahm die Briefe mit nach Frostwacht.',
      ],
      [
        1,
        1,
        'Die Briefe sind durchnässt, aber diese Zeile kann ich lesen. »Elva, lass das Licht im Fenster. Ich bin auf dem Heimweg.« Bring ihr die Nachricht nach Lichtfurt.',
      ],
      [
        0,
        12,
        'Er lebt! Als Kind durfte ich die Laterne jeden Abend selbst anzünden. Heute stelle ich sie in das Fenster über der Bühne. Danke.',
      ],
    ],
  },
]
export function nextClue(p, index) {
  const story = innStories[index]
  const step = p.innTales?.[index] || 0
  if (!story || !Number.isInteger(step) || !story.steps[step]) return
  const [station, guest, text] = story.steps[step]
  return { ...inns[station].guests[guest], station, guest, text, step, story, name: guestName(guest, station) }
}
