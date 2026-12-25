// One floor plan for walking, interaction, the minimap and both 3D views.
// Positions are local metres. The room origin is unique per inn.
export const hall = { w: 13.1, d: 10 }
export const innRoom = (room) => !!room?.venue && room.kind === 'inn'
export const bar = { x: -5.3, z: -6.45, w: 5.62, d: 0.62 }
export const stage = { x: 6.7, z: -6.86, w: 4.65, d: 2.33 }
export const tables = [
  [-7.9, -0.5],
  [-2.8, 1.53],
  [3.79, 0.39],
  [8.91, 4.93],
  [-9.52, 5.85],
]
// Parcels and casks stacked along the walls also block movement.
export const stores = [
  [-12.03, -7.74, 0.78, 1.63],
  [12.04, -6.14, 0.66, 1.71],
  [12.03, 1.48, 0.82, 1.55],
  [-5.47, 8.94, 1.72, 0.84],
  [6.36, 8.97, 1.63, 0.81],
]
export const seats = []
for (let i = 0; i < 7; i++)
  seats.push({
    x: bar.x + (i - 3) * 1.51,
    z: bar.z + 1.18 + 0.12 * Math.sin(i * 1.94),
    a: Math.PI + 0.18 * Math.sin(i * 2.7),
    place: 'Tresen',
  })
for (const [i, [x, z]] of tables.entries())
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2 + [-0.16, 0.65, -0.47, 0.24, 0.91][i] + 0.18 * Math.sin(5.3 * i + 2.23 * j)
    const r = 1.51 + 0.095 * Math.sin(j + 5 * i)
    seats.push({
      x: x + r * Math.sin(a),
      z: z + r * Math.cos(a),
      a: a + Math.PI + 0.115 * Math.sin(j * 3.94 + i),
      place: 'Tisch ' + (i + 1),
    })
  }
export const company = [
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
    x: 3.78,
    z: -5.82,
    a: 0.23,
    role: 'Lautenistin',
    action: 'lute',
    style: 'nele',
    text: 'Wenn ich die tiefe Saite anzupfe, tanzen die Krüge auf dem Tresen mit.',
  },
  {
    x: 6.68,
    z: -6.26,
    a: -0.08,
    role: 'Trommler',
    action: 'drum',
    style: 'jorik',
    text: 'Zwei Schläge mit den Fingern, einer mit dem Ballen. Versuch es mal auf der Tischkante.',
  },
  {
    x: 10.04,
    z: -5.9,
    a: -0.42,
    role: 'Flötist',
    action: 'flute',
    style: 'vale',
    text: 'Die letzte Strophe spielen wir nur, wenn die Wirtin mitsingt. Letztes Mal sind zwei Scheiben gesprungen.',
  },
  {
    x: 5.29,
    z: -5.71,
    a: 0.18,
    role: 'Fiedler',
    action: 'fiddle',
    style: 'kuno',
    text: 'Den Bogen streich ich ganz sacht. Sonst hört ihr das Knarren vom Mast der Morgenstern gar nicht.',
  },
  {
    x: 8.17,
    z: -5.62,
    a: -0.22,
    role: 'Sängerin',
    action: 'tambourine',
    style: 'ida',
    text: 'Sechs am Tisch und sieben Krüge. Heb mir den letzten auf, bis ich die Strophe zu Ende hab.',
  },
].map((p, i) => ({ ...seats[p.seat], ...p, id: 'patron' + i }))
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
    const names = i === 15 ? ['Eike','Jost','Arnd','Geert','Hinrik','Wulf','Lutz']
      : ['Alva','Marit','Jorun','Fenna','Edda','Liska','Svea']
    return names[shift % names.length] + ' ' + family[(i + shift * 4) % family.length]
  }
  const pool = i % 2 || i === 14 ? [1, 3, 5, 7, 9, 11, 13, 14] : [0, 2, 4, 6, 8, 10, 12]
  const index = i === 14 ? 7 : Math.floor(i / 2)
  return firstNames[pool[(index + shift) % pool.length]] + ' ' + family[(i + shift * 4) % family.length]
}
export const availableSeats = seats
  .map((s, i) => ({ ...s, id: 'stool' + i }))
  .filter((_, i) => !company.some((p) => p.seat === i))
export function innLayout(x) {
  const put = (type, o, extra) => ({ type, ...o, x: x + o.x, ...extra })
  return [
    { type: 'exit', x, z: hall.d - 0.45, r: 0.55, title: 'Ins Freie' },
    put('counter', bar, { r: 1.55, title: 'Zur Schankwirtin' }),
    put('stage', stage),
    ...stores.map(([x, z, w, d]) => put('kegs', { x, z, w, d })),
    ...tables.map(([tx, z]) => put('roundtable', { x: tx, z, w: 1.01, d: 1.01 })),
    put('stove', { x: -12.25, z: 2.86, w: 0.73, d: 1.7, turn: 3 }),
    ...availableSeats.map((s) => put('stool', s, { r: 0.2, title: 'Hinsetzen · ' + s.place })),
    ...company.map((p, i) => put('patron', p, { r: 0.38, title: p.role, index: i })),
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
  return { ...company[guest], station, guest, text, step, story, name: guestName(guest, station) }
}
