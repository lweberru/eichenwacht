import { addRoad, bank, road, piers, trails, spline, biome, towns } from './land.js'

export const specialty = ['fish', 'bread', 'sword', 'axe', 'rapier', 'mace', 'armor', 'shield']
export const trades = {
  post: ['Poststation', 'Die Pferde stehen bereit. Die Post fährt auch nachts.', []],
  port: ['Hafenamt', 'Die Küstensegler nehmen Reisende mit an Bord.', []],
  baker: ['Bäckerei', 'Das Sauerteigbrot kommt gerade aus dem Steinofen.', ['bread']],
  fish: ['Fischhandel', 'Frischer Fang aus Fluss und Meer. Ich kaufe auch deine Forellen.', ['fish']],
  forge: [
    'Schmiede',
    'Ich schärfe eure Klingen und passe den Harnisch an.',
    ['sword', 'axe', 'rapier', 'mace', 'shield', 'armor', 'ore'],
  ],
  inn: ['Wirtshaus', 'Am Herd wartet ein warmer Eintopf.', []],
  herbs: [
    'Apotheke',
    'Hier duftet es nach getrocknetem Sternkraut.',
    ['herb', 'potion', 'dew', 'bandage'],
  ],
  wood: [
    'Zimmerei',
    'Bohlen aus dem Nachtforst und Harz für die Schiffe.',
    ['wood', 'resin', 'bow', 'arrow', 'crossbow'],
  ],
  jewels: [
    'Edelsteinschleiferei',
    'Die Steine funkeln im Licht der Werkbank.',
    ['ruby', 'shard', 'wand', 'rune'],
  ],
  council: ['Rathaus', 'Im Ratssaal vergibt die Stadt ihre Aufträge.', []],
}
export const venueX = (o) => 200000 + venues.indexOf(o) * 80
export function venueInterior(kind) {
  const items = { rug: 1, planter: 1 }
  if (['baker', 'forge', 'inn'].includes(kind)) items.stove = 1
  if (['post', 'port', 'herbs', 'jewels', 'council'].includes(kind)) items.shelf = 1
  if (['inn', 'baker', 'wood'].includes(kind)) items.table = 1
  if (kind === 'inn') items.bed = 2
  return { items, size: kind === 'inn' ? 2 : 1 }
}

export const taverns = [
  'Zum stillen Hirsch',
  'Zur weißen Eule',
  'Zum goldenen Anker',
  'Zum Kronenkelch',
  'Zur Falkenfeder',
  'Zum Schilfboot',
  'Zum letzten Licht',
]
export const villages = [
  { name: 'Weidenbrück', role: 'Holzfällerdorf', x: -492, z: -44, r: 32 },
  { name: 'Hochquell', role: 'Passdorf', x: -315, z: -508, r: 29 },
]
export const settlements = [...towns, ...villages]
export const ports = piers.map(({ x, z }, i) => ({
  x: x - 10,
  z,
  r: 21,
  name: ['Dornhafen', 'Eisbucht', 'Südkap', 'Nordlicht'][i],
  role: 'Hafen',
  dock: i,
}))
export const wards = [
  [0, 42, 3, 25, 'Brückenviertel'],
  [0, -39, 1, 20, 'Mühlenweg'],
  [1, -92, -275, 21, 'Erzmarkt'],
  [1, -34, -247, 20, 'Eisgärten'],
  [2, 211, 62, 24, 'Segelmacher'],
  [2, 220, 128, 24, 'Salzhöfe'],
  [3, -162, 213, 28, 'Kronenfeld'],
  [3, -83, 231, 26, 'Honigmarkt'],
  [3, -140, 179, 22, 'Rosentor'],
  [4, -290, -63, 24, 'Falkenhorst'],
  [4, -228, -25, 19, 'Passmarkt'],
].map(([i, x, z, r, quarter]) => ({ x, z, r, quarter, name: towns[i].name, role: towns[i].role, i }))
export const zones = [...settlements, ...ports, ...wards]
export const venues = [],
  signs = [],
  sights = []
const stories = [
  [
    -597,
    -552,
    'Die Glocke im Eis',
    'In der Bronze stecken sieben silberne Namen. Die letzte Passwache gab hier das Signal für den Rückzug.',
  ],
  [
    -395,
    -465,
    'Bärenpfad',
    'Im Schiefer liegen die Abdrücke einer Bärin und zweier Jungen, alle drei auf dem Weg nach Süden.',
  ],
  [
    -196,
    -389,
    'Das gläserne Tor',
    'Die Händler von Hochquell öffneten hier im Winter ihre Karawanserei auf dem Eis.',
  ],
  [152, -442, 'Sternwarte', 'Ein zerbrochenes Messingrad zeigt noch immer nach Nordlicht.'],
  [
    265,
    -612,
    'Walknochen',
    'Zwischen den Rippen des Riesen nisten weiße Seeschwalben. Hier verlief einst die Küste.',
  ],
  [
    -613,
    -263,
    'Haus der Flößer',
    'Drei Kerben je Stamm. Bis heute zeichnet Weidenbrück so das Holz für die Flotte.',
  ],
  [
    -426,
    -123,
    'Die singende Esche',
    'Der Wind streicht durch die Pfeifen im Stamm und spielt den alten Postruf.',
  ],
  [
    -599,
    31,
    'Versunkene Kapelle',
    'Die Turmuhr steht auf Mitternacht. Unter dem Schilf schimmern Mosaike.',
  ],
  [
    -381,
    110,
    'Furt der Laternen',
    'Vor dem Bau der Straße zeigten Öllampen den sicheren Weg durch das Moor.',
  ],
  [
    -532,
    254,
    'Schwarzer Deich',
    'Eine alte Rechnung nennt achtzig Boote Torf für den Hof von Goldhain.',
  ],
  [-326, 233, 'Steinkreis', 'Die Schatten der fünf Pfeiler weisen auf die alten Städte des Reichs.'],
  [
    128,
    65,
    'Zöllnerstein',
    'Ein Kupferstück pro Achse kostete der Weg nach Dornhafen. Die Post war befreit.',
  ],
  [
    -106,
    -173,
    'Krähenbrunnen',
    'Zwischen den Steinen verbirgt sich der erste Siegelring der Bergleute.',
  ],
  [60, -63, 'Sonnenbogen', 'Am Morgen der Sommersonnenwende fällt ein Sonnenstrahl durch das Wappen.'],
]
export function provinces(objects, add, dist, reserve, empty) {
  // Add roads only after assigning the legacy resource IDs.
  for (const line of [
    [
      [229, 86],
      [241, 86],
      [249, 86],
    ],
    [
      [-336, -38],
      [-384, -58],
      [-437, -36],
      [-492, -44],
      [-555, -19],
      [-608, 22],
      [-595, 151],
      [-553, 235],
      [-526, 260],
    ],
    [
      [-492, -44],
      [-449, -105],
      [-418, -205],
      [-465, -332],
      [-409, -443],
      [-315, -508],
      [-361, -589],
      [-513, -611],
      [-591, -554],
    ],
    [
      [-315, -304],
      [-302, -353],
      [-315, -419],
      [-295, -451],
      [-315, -508],
    ],
    [
      [-315, -508],
      [-250, -590],
      [-151, -591],
      [-100, -481],
      [-141, -398],
      [-105, -366],
      [-73, -299],
      [-64, -263],
    ],
    [
      [237, -284],
      [225, -363],
      [244, -451],
      [285, -496],
      [piers[3].x - 4, -496],
    ],
    [
      [209, -243],
      [221, -213],
      [228, -195],
      [piers[1].x - 4, -195],
    ],
    [
      [253, 243],
      [269, 244],
      [282, 248],
      [piers[2].x - 4, 248],
    ],
    [
      [-272, 151],
      [-341, 198],
      [-408, 235],
      [-526, 260],
    ],
  ])
    addRoad(line)
  // Make room for the axles at the two original, narrow approaches to Lichtfurt.
  for (const o of objects) {
    if (o.type === 'tailor' && o.x === 10 && o.z === 5) o.z = 6
    if (o.type === 'lamp' && o.x === -14 && o.z === -2) o.z = -2.7
    if (o.type === 'lamp' && o.x === 10 && o.z === 2) o.z = 1.42
    if (o.type === 'lamp' && o.x === -8 && o.z === 1) o.z = 1.64
  }
  for (const w of wards) w.role = towns[w.i].role
  const fixed = objects.filter((o) => !['peak', 'rock', 'tree', 'cache', 'herb'].includes(o.type))
  const built = []
  function place(type, p, r, a = 0) {
    const o = add(type, p.x, p.z, r, a)
    built.push(o)
    reserve(o)
    return o
  }
  // Face the nearest square. Leave a walkable apron around each building and keep road centrelines clear.
  function lot(center, r, offset, start, span, minRoad = 0) {
    for (let j = 0; j < 800; j++) {
      const a = offset + j * 2.39996323,
        d = start + (((j * 37) % 109) / 109) * span
      const p = { x: center.x + Math.sin(a) * d, z: center.z + Math.cos(a) * d }
      if (
        bank(p.x, p.z) < r + 1 ||
        road(p.x, p.z) < r + minRoad ||
        built.some((o) => dist(o, p) < r + o.r + 2.6) ||
        fixed.some((o) => dist(o, p) < r + o.r + 1.6)
      )
        continue
      return p
    }
  }
  function business(o, kind, i) {
    const title =
      kind === 'inn'
        ? trades.inn[0] + ' ' + taverns[i]
        : kind === 'port'
          ? 'Hafenamt · ' + ports[i].name
          : trades[kind][0]
    Object.assign(o, {
      type: 'venue',
      kind,
      title,
      style: Object.keys(trades).indexOf(kind),
      station: i,
    })
    venues.push(o)
  }
  for (const [i, t] of settlements.entries()) {
    const houses = objects.filter((o) => o.type === 'inn' && dist(o, t) < 17)
    houses.forEach((o, j) => business(o, ['post', 'baker', 'inn', 'forge', 'fish'][j], i))
    const kinds = ['post', 'baker', 'inn', 'forge', 'fish', 'herbs', 'wood', 'jewels']
    const squares = wards.filter((w) => w.i === i)
    if (!squares.length) squares.push(t)
    let count = 0
    for (const kind of kinds.slice(houses.length, i === 5 ? 7 : 8)) {
      const w = squares[count++ % squares.length],
        p = lot(w, 3.55, i + count * 1.6, kind === 'post' ? 6 : 8, kind === 'post' ? 1 : 14, -0.6)
      if (!p) throw Error('Kein Bauplatz ' + t.name + ' ' + kind)
      business(place('venue', p, 3.55, Math.atan2(w.x - p.x, w.z - p.z)), kind, i)
    }
    for (const w of squares) {
      for (let j = 0; j < (i === 3 ? 15 : i === 5 ? 13 : i === 6 ? 8 : 9); j++) {
        const style = [0, 1, 4, 0, 2, 4, 3][j % 7],
          r = [3.45, 2.1, 2.3, 1.8, 3.15][style]
        const p = lot(w, r, j * 1.97 + i, 7, w.r - 9, -0.35)
        if (p) place('district', p, r, Math.atan2(w.x - p.x, w.z - p.z)).style = (i % 5) * 5 + style
      }
      for (let j = 0; j < 4; j++) {
        const p = lot(w, 0.26, j * 1.5, 3.2, 9)
        if (p) place('lamp', p, 0.26)
      }
    }
  }
  for (const [i, t] of ports.entries()) {
    const p = lot(t, 3.28, Math.PI, 6.3, 4, -0.6)
    business(place('venue', p, 3.28, Math.atan2(t.x - p.x, t.z - p.z)), 'port', i)
    if (i) {
      const q = lot(t, 3.45, 0, 6.8, 7, -0.5)
      const shop = place('venue', q, 3.45, Math.atan2(t.x - q.x, t.z - q.z))
      shop.harbor = i
      business(shop, 'fish', i)
      for (let j = 0; j < 4; j++) {
        const q = lot(t, 2.1, j * 1.7, 9, 8)
        if (q) place('district', q, 2.1, j).style = 11
      }
    }
  }
  for (const [x, z, title, story] of stories) {
    const p = lot({ x, z }, 1.6, 0, 0, 15)
    const o = place('relic', p, 1.6, sights.length)
    Object.assign(o, { title, story, style: sights.length % 4 })
    sights.push(o)
  }
  // Branch points are actual shared road nodes, not guesses from compass bearings.
  const seen = new Set()
  for (const path of trails)
    for (const [x, z] of path) {
      const k = [x, z].join(',')
      if (
        seen.has(k) &&
        !zones.some((t) => dist(t, { x, z }) < 8) &&
        !signs.some((o) => dist(o, { x, z }) < 12)
      ) {
        const p = lot({ x, z }, 0.28, 0, 2.7, 2.9)
        if (p)
          signs.push(Object.assign(place('sign', p, 0.28), { title: 'Wegweiser', junction: { x, z } }))
      }
      seen.add(k)
    }
  // Keep tree, ore, quest and chest IDs when a new square displaces a resource.
  for (const o of objects) {
    if (o.x > 400 || !['peak', 'rock', 'tree', 'cache', 'herb'].includes(o.type)) continue
    if (
      road(o.x, o.z) >= o.r - 0.55 &&
      !built.some((b) => Math.abs(b.x - o.x) < 11 && dist(o, b) < o.r + b.r + 1.4)
    )
      continue
    for (let j = 1; j <= 1400; j++) {
      const d = 1.6 * Math.sqrt(j),
        p = { x: o.x + Math.sin(j * 2.4) * d, z: o.z + Math.cos(j * 2.4) * d }
      if (road(p.x, p.z) < Math.min(4, o.r + 0.7) || bank(p.x, p.z) < o.r + 1 || !empty(p, o.r + 1.4))
        continue
      Object.assign(o, p)
      reserve(o)
      break
    }
  }
  for (const [title, ...points] of [
    ['Eisfall', [-635, -632], [-558, -574], [-477, -609], [-321, -639], [-275, -538]],
    ['Drachenzähne', [-629, -410], [-523, -353], [-449, -370], [-369, -258]],
    ['Sturmgrat', [79, -605], [163, -571], [201, -472], [130, -382]],
    ['Moorkamm', [-633, 124], [-599, 98], [-534, 37], [-444, 49], [-383, 9]],
  ]) {
    for (const [x, z] of spline(points)) {
      const r = 3.35 + Math.sin(x)
      if (bank(x, z) > r + 2 && road(x, z) > r && empty({ x, z }, r - 0.7))
        Object.assign(place('peak', { x, z }, r, x), {
          s: r,
          title,
          style: biome(x, z) === 'frost' ? 1 : 0,
        })
    }
  }
}
