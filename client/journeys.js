import { landmarks, recipes, names } from './world.js'
import { depths, depthAt } from './depths.js'
import { patrons } from './quests.js'

// Stable IDs and chapter indices are part of saved characters.
const visit = (title) => ({ type: 'visit', point: landmarks.find((o) => o.title === title), count: 1 })
const vault = (index, x, z, title) => ({
  type: 'visit',
  point: { x: depths[index].x + x, z, title },
  count: 1,
})
const goods = (item, count = 1) => ({ type: 'goods', item, count })
const order = (npc) => ({ type: 'order', npc, count: 1 })
export const journeys = [
  {
    id: 'cargo',
    name: 'Die versunkene Fracht',
    start: 'mira',
    chapters: [
      {
        title: 'Ein Band im Schilf',
        npc: 'mira',
        story:
          'Am Mühlrad hing ein blaues Tau. Schwimm ein Stück durch das Wasser und sieh an der Westmühle nach, ob du das Zeichen der Fährleute findest.',
        goals: [{ type: 'swim', count: 4 }, visit('Westmühle')],
        reward: { gold: 20, rune: 1 },
      },
      {
        paths: [
          {
            choice: 'Den Kahn bergen',
            title: 'Ein Floß für den Hafen',
            npc: 'nele',
            story:
              'Das Tau stammt von Neles Kahn. Baue einen Bausatz für die Bergung und prüfe das Leuchtfeuer am Hafen.',
            goals: [goods('chest'), visit('Feuer von Dornhafen')],
            reward: { gold: 80, bandage: 3 },
          },
          {
            choice: 'Die Besatzung retten',
            title: 'Lichter für die Vermissten',
            npc: 'nele',
            story:
              'Die Fährleute sind unterkühlt. Bring Nele frisches Brot und einen Heiltrank. Am Leuchtfeuer findest du die letzte Spur.',
            goals: [goods('bread'), goods('potion'), visit('Feuer von Dornhafen')],
            reward: { gold: 50, potion: 2 },
          },
        ],
      },
      {
        title: 'Das Schweigen der Hüterin',
        npc: 'nele',
        story:
          'Nele kennt das Versteck der Schmuggler. Erledige einen einzelnen Auftrag für sie und gib ihn ab. Erst dann verrät sie den Zugang.',
        goals: [order('nele')],
        reward: { gold: 35, rune: 2 },
      },
      {
        title: 'Fässer unter der Asche',
        npc: 'mira',
        story:
          'Die Fracht liegt im Westgewölbe der Aschengruft. Suche dort das Siegel der Fährleute und kehre damit zu Mira zurück.',
        goals: [vault(0, -21, 5, 'Westgewölbe')],
        reward: { gold: 105, armor: 1, rune: 2 },
        bonus: 0,
      },
    ],
  },
  {
    id: 'seal',
    name: 'Das gebrochene Siegel',
    start: 'jorik',
    chapters: [
      {
        title: 'Das Schloss am Frosttor',
        npc: 'brann',
        story:
          'Jorik hat Kerben am Frosttor entdeckt. Untersuche das Tor und fertige zwei Dietriche für Brann in Falkenfels.',
        goals: [visit('Frosttor'), goods('lockpick', 2)],
        reward: { gold: 30, rune: 1 },
      },
      {
        paths: [
          {
            choice: 'Der Fährte folgen',
            title: 'Im Schatten des Adlertors',
            npc: 'brann',
            story:
              'Der Abdruck unter dem Bogen passt zu Branns Schlüssel. Erkunde das Adlertor und verdiene sein Vertrauen mit einem Einzelauftrag.',
            goals: [visit('Adlertor'), order('brann')],
            reward: { gold: 42, rune: 2 },
          },
          {
            choice: 'Die Tinte untersuchen',
            title: 'Idas blasse Tinte',
            npc: 'ida',
            story:
              'Nur Ida kann die Schrift am Siegel sichtbar machen. Untersuche die Goldmühle und hilf ihr mit einem Einzelauftrag.',
            goals: [visit('Goldmühle'), order('ida')],
            reward: { gold: 52, rune: 2 },
          },
        ],
      },
      {
        title: 'Eine zweite Prägung',
        npc: 'jorik',
        story:
          'Zum Öffnen der eisernen Pforte braucht Jorik eine frisch geschriebene Reiserune und drei Stück Eisenerz.',
        goals: [goods('rune'), goods('ore', 3)],
        reward: { gold: 55, potion: 3, bandage: 2 },
      },
      {
        title: 'Zwei Hälften im Eis',
        npc: 'jorik',
        story:
          'Vergleiche die Zeichen in beiden Hallen des Eisenschlunds. Kehre mit der vollständigen Inschrift zum Torwächter zurück.',
        goals: [vault(1, -22, -19, 'Westhalle'), vault(1, 22, -19, 'Osthalle')],
        reward: { gold: 150, sword: 1, rune: 3 },
        bonus: 1,
      },
    ],
  },
]

export function chapter(series, progress) {
  const step = series.chapters[progress?.step ?? 0]
  return step?.paths ? step.paths[progress.route] : step
}
export function delivered(ch, progress, bag) {
  return ch.goals.every(
    (goal, i) =>
      progress.counts[i] >= goal.count && (goal.type !== 'goods' || (bag[goal.item] || 0) >= goal.count),
  )
}
export function goalName(goal) {
  if (goal.type === 'swim') return 'Schwimmen in offenem Wasser · Meter'
  if (goal.type === 'order')
    return 'Einzelauftrag abgeben · ' + patrons.find((n) => n.id === goal.npc).name
  if (goal.type === 'visit') return goal.point.title + ' erkunden'
  return names[goal.item] + (recipes[goal.item] ? ' herstellen' : ' sammeln')
}
export function waypoints(p) {
  const points = []
  for (const series of journeys) {
    const progress = p.journeys?.[series.id]
    if (!progress) continue
    const ch = chapter(series, progress)
    if (!ch) continue
    ch.goals.forEach((g, i) => {
      if (g.type !== 'visit' || progress.counts[i] >= g.count) return
      const d = depthAt(g.point)
      if (depthAt(p) === d) points.push(g.point)
      else if (d && !depthAt(p)) points.push(d.gate)
    })
    if (!depthAt(p) && delivered(ch, progress, p.bag)) points.push(patrons.find((n) => n.id === ch.npc))
  }
  return points
}
