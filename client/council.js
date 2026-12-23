import { objects, names } from './world.js'
import { settlements, venues, venueX } from './provinces.js'

// Progress is per town. Persist only the order number and how many stops the
// player visited. Never accept coordinates, costs or a reward from a client.
const offices = [
  [
    'Adelheid',
    true,
    [
      [
        'Das erste Brot',
        'Die Postkutsche wartet morgens auf die Brotlieferung. Geh von der Backstube zur Post und prüf, ob der Karren noch durch die Gassen passt.',
        ['baker', 'post'],
        25,
      ],
      [
        'Ein Dach über dem Ofen',
        'Bei Regen läuft Wasser in die Backstube. Sieh bei der Zimmerei nach dem Holz und bring mir vier Scheite für die Reparatur.',
        ['wood'],
        48,
        'wood',
        4,
      ],
    ],
  ],
  [
    'Torben',
    false,
    [
      [
        'Sprödes Eisen',
        'Die Kälte sprengt unsere Türangeln. Sieh dir erst die Schmiede an und prüfe dann die Tür des Wirtshauses. Dort klemmt sie am schlimmsten.',
        ['forge', 'inn'],
        31,
      ],
      [
        'Die nächste Frostnacht',
        'Unsere Nachtwache braucht eine wärmende Salbe. Erkundige dich an der Apotheke und bring mir drei Sternkräuter.',
        ['herbs'],
        56,
        'herb',
        3,
      ],
    ],
  ],
  [
    'Jette',
    true,
    [
      [
        'Die Flutmarke',
        'Am Hafenamt steht eine neue Flutmarke. Vergleiche sie mit dem Wasserstand beim Fischhandel im Ort, bevor ich die Keller räumen lasse.',
        ['dock', 'fish'],
        39,
      ],
      [
        'Suppe für die Lotsen',
        'Die Lotsen werden heute Nacht erst spät abgelöst. Schau am goldenen Anker vorbei und bring zwei Fische für den Suppenkessel mit.',
        ['inn'],
        54,
        'fish',
        2,
      ],
    ],
  ],
  [
    'Eckart',
    false,
    [
      [
        'Die stumme Krone',
        'Man hört den Kronenbrunnen kaum noch. Kontrolliere ihn im Schlosspark und sieh danach bei der Schmiede nach dem Ersatzventil.',
        ['fountain', 'forge'],
        33,
      ],
      [
        'Ein Siegel für den Rat',
        'Der Stein im Ratssiegel ist zerbrochen. Zeig dich bei der Schleiferei und bring mir einen Mondsplitter als Ersatz.',
        ['jewels'],
        78,
        'shard',
        1,
      ],
    ],
  ],
  [
    'Ragna',
    true,
    [
      [
        'Der letzte Wagen',
        'Die Post meldet lockere Radreifen. Folge dem Weg der letzten Kutsche von der Poststation zur Schmiede und berichte mir.',
        ['post', 'forge'],
        34,
      ],
      [
        'Haken für den Steig',
        'Am Steig ist ein Seil gerissen. Prüfe bei der Zimmerei die Verankerung und bring mir drei Stück Eisenerz für neue Haken.',
        ['wood'],
        64,
        'ore',
        3,
      ],
    ],
  ],
  [
    'Wilm',
    false,
    [
      [
        'Mehlstaub im Sägemehl',
        'Heute lag Sägemehl in den Brotsäcken. Sieh bei der Zimmerei und der Bäckerei nach, wo die Karren verwechselt wurden.',
        ['wood', 'baker'],
        26,
      ],
      [
        'Für die Holzflößer',
        'Die Flößer schlafen heute im Wirtshaus. Schau dort nach dem Quartier und bring zwei Brote für die Heimfahrt.',
        ['inn'],
        40,
        'bread',
        2,
      ],
    ],
  ],
  [
    'Selma',
    true,
    [
      [
        'Die kalte Quelle',
        'Der Brunnen am Markt führt trübes Wasser. Schau zuerst dort nach, dann am Eingang der Apotheke. Dort werden die Proben gesammelt.',
        ['well', 'herbs'],
        32,
      ],
      [
        'Wundverband für den Pass',
        'Bei der Poststation warten verletzte Boten. Sieh dort nach dem Rechten und bring mir zwei Verbände für die nächste Fahrt.',
        ['post'],
        56,
        'bandage',
        2,
      ],
    ],
  ],
]
export const mayors = offices.map(([name, female, tasks], station) => {
  const town = settlements[station]
  const local = (kind) => venues.find((o) => o.station === station && o.kind === kind && o.harbor == null)
  const hall = local('council')
  const stop = (kind) => {
    if (kind === 'dock') return venues.find((o) => o.kind === 'port' && o.station === 0)
    if (kind === 'fountain') return objects.find((o) => o.type === 'fountain')
    if (kind === 'well') {
      const o = objects.find((o) => o.type === 'well' && Math.hypot(o.x - town.x, o.z - town.z) < 10)
      return { ...o, title: 'Marktbrunnen' }
    }
    return local(kind)
  }
  return {
    id: name.toLowerCase(),
    name,
    job: female ? 'Bürgermeisterin' : 'Bürgermeister',
    city: town.name,
    color: station % 5,
    venue: hall.id,
    station,
    x: venueX(hall),
    z: -2.81,
    tasks: tasks.map(([title, text, route, gold, item, count]) => ({
      title,
      text,
      stops: route.map(stop),
      gold,
      item,
      count,
    })),
    hall,
  }
})

export function councilOrder(p, mayor) {
  const { index = 0, step } = p.council?.[mayor.station] || {}
  const task = mayor.tasks[index]
  if (!task) return
  const stop = task.stops[step ?? 0]
  const active = step != null
  const { item, count } = task
  const have = p.bag?.[item] || 0
  const delivery = item ? count + ' × ' + names[item] + ' (' + Math.min(count, have) + '/' + count + ')' : ''
  const ready = active && !stop && (!item || have >= count)
  const detail = stop
    ? 'Besuchen · ' + stop.title
    : ready
      ? 'Abgeben bei ' + mayor.name
      : 'Mitbringen · ' + delivery
  return { mayor, task, index, step, active, stop, delivery, ready, detail, point: stop || mayor.hall }
}
export function localOrders(p) {
  return p.council ? mayors.map((n) => councilOrder(p, n)).filter((o) => o?.active) : []
}
