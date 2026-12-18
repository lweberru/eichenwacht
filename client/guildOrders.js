// Community progress is independent of the four ranks held by characters.
export const thresholds = [0, 120, 360, 800, 1600]
export const guildLevel = (renown = 0) => thresholds.filter((n) => renown >= n).length
export const guildPurse = (job, level) => Math.round(job.gold * (1 + 0.05 * (level - 1)))

export const guildOrders = [
  {
    id: 'bridge',
    level: 1,
    title: 'Ein Steg für die Westmühle',
    story:
      'Mira braucht Holz für einen Steg und Eisen für die Beschläge. Zeigt ihren Leuten, wo sie beides finden.',
    renown: 48,
    gold: 64,
    goals: { wood: 24, ore: 12 },
  },
  {
    id: 'lanterns',
    level: 1,
    title: 'Die Nacht der Laternen',
    story:
      'Lichtfurt erwartet Pilger. Die Zünfte brauchen ein Muster für die Wegbeleuchtung und Verbände für die Wundstube.',
    renown: 48,
    gold: 60,
    goals: { torch: 12, bandage: 8 },
  },
  {
    id: 'ferry',
    level: 1,
    title: 'Ein Fest am Kai',
    story:
      'Nele richtet ein Fest für die Fährleute aus. Angelt Forellen und probiert das Brotrezept im Handwerk aus.',
    renown: 56,
    gold: 80,
    goals: { fish: 12, bread: 6 },
  },
  {
    id: 'patrol',
    level: 2,
    title: 'Die Straßenwacht',
    story:
      'Die Orklager rücken an die Straße heran. Stellt Pfeile her und macht den Weg für die Post frei.',
    renown: 84,
    gold: 116,
    goals: { arrow: 60, orcs: 8 },
  },
  {
    id: 'relief',
    level: 2,
    title: 'Hilfe für die Dörfer',
    story:
      'Der Hof sucht verlässliche Helfer. Erledigt Einzelaufträge der Einwohner und braut Heiltränke für eure Reisen.',
    renown: 96,
    gold: 144,
    goals: { errands: 4, potion: 8 },
  },
  {
    id: 'depths',
    level: 3,
    title: 'Licht unter Tage',
    story:
      'Die Bergleute hören Schritte unter dem Fels. Nehmt Fackeln mit ins Gewölbe und drängt die Kreaturen zurück.',
    renown: 120,
    gold: 176,
    goals: { torch: 16, underground: 16 },
  },
  {
    id: 'siege',
    level: 4,
    title: 'Der gebrochene Ring',
    story:
      'Die Orks verschanzen sich vor den Stollen. Verteilt eure Kräfte zwischen den Lagern und den Verliesen.',
    renown: 160,
    gold: 232,
    goals: { orcs: 12, underground: 18, potion: 10 },
  },
  {
    id: 'crown',
    level: 5,
    title: 'Aufgebot der Krone',
    story:
      'König Aldren ruft die erfahrensten Gilden. Helft den Einwohnern, sichert die Pässe und steigt in die dunklen Hallen hinab.',
    renown: 220,
    gold: 320,
    goals: { errands: 5, orcs: 16, underground: 24 },
  },
]
export const orderById = (id) => guildOrders.find((job) => job.id === id)
export const objectiveNames = {
  wood: 'Holz gewinnen',
  ore: 'Eisenerz abbauen',
  fish: 'Forellen angeln',
  torch: 'Fackeln herstellen',
  bandage: 'Verbände herstellen',
  bread: 'Brot im Handwerk backen',
  potion: 'Heiltränke brauen',
  arrow: 'Pfeile herstellen',
  orcs: 'Orkkrieger oder Orkhäuptlinge besiegen',
  underground: 'Monster im Verlies besiegen',
  errands: 'Einzelaufträge bei Einwohnern abgeben',
}
