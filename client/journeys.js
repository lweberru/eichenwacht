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
        waiting: 'Schau am Mühlrad nach. Das Tau müsste noch im Wasser hängen.',
        ready: 'Die blauen Fasern kenne ich. Wir müssen uns entscheiden, wem wir zuerst helfen.',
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
            waiting:
              'Für die Bergung brauche ich den Bausatz. Hast du schon am Leuchtfeuer nachgesehen?',
            ready: 'Damit bekommen wir den Kahn wieder flott. Wie kann ich dir helfen?',
            npc: 'nele',
            story:
              'Das Tau stammt von Neles Kahn. Baue einen Bausatz für die Bergung und prüfe das Leuchtfeuer am Hafen.',
            goals: [goods('chest'), visit('Feuer von Dornhafen')],
            reward: { gold: 80, bandage: 3 },
          },
          {
            choice: 'Die Besatzung retten',
            title: 'Lichter für die Vermissten',
            waiting: 'Brot und ein Heiltrank würden uns helfen. Denk auch an das Leuchtfeuer.',
            ready: 'Endlich etwas zu essen! Den Trank bringe ich gleich zum Steuermann.',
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
        waiting: 'Erledige erst einen Einzelauftrag für mich. Dann reden wir über die Schmuggler.',
        ready: 'Du hast Wort gehalten. Jetzt zeige ich dir den Weg.',
        npc: 'nele',
        story:
          'Ich kenne das Versteck der Schmuggler. Erledige erst einen einzelnen Auftrag für mich, dann verrate ich dir den Zugang.',
        goals: [order('nele')],
        reward: { gold: 35, rune: 2 },
      },
      {
        title: 'Fässer unter der Asche',
        waiting: 'Such im Westgewölbe der Aschengruft nach dem Siegel der Fährleute.',
        ready: 'Das Siegel der Fährleute! Jetzt können wir die Fracht endlich zurückfordern.',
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
        waiting: 'Zeig mir die Kerben vom Frosttor und bring mir zwei Dietriche.',
        ready: 'Gib mir die Dietriche. Ich sehe schon zwei Spuren, denen wir nachgehen könnten.',
        npc: 'brann',
        story:
          'Ich habe Kerben am Frosttor entdeckt. Untersuche das Tor und fertige zwei Dietriche für Brann in Falkenfels.',
        goals: [visit('Frosttor'), goods('lockpick', 2)],
        reward: { gold: 30, rune: 1 },
      },
      {
        paths: [
          {
            choice: 'Der Fährte folgen',
            title: 'Im Schatten des Adlertors',
            waiting: 'Hast du das Adlertor untersucht und meinen Einzelauftrag erledigt?',
            ready: 'Die Kerben passen genau. Gleich siehst du, was sich dahinter verbirgt.',
            npc: 'brann',
            story:
              'Der Abdruck unter dem Bogen passt zu meinem Schlüssel. Erkunde das Adlertor und erledige einen Einzelauftrag für mich.',
            goals: [visit('Adlertor'), order('brann')],
            reward: { gold: 42, rune: 2 },
          },
          {
            choice: 'Die Tinte untersuchen',
            title: 'Idas blasse Tinte',
            waiting: 'Sieh an der Goldmühle nach und erledige einen Einzelauftrag für mich.',
            ready: 'Die Tinte färbt sich schon. Siehst du den Abdruck unter der Schrift?',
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
        waiting: 'Ohne Reiserune und drei Stück Eisenerz bleibt die Pforte verschlossen.',
        ready: 'Ich spüre, wie die Rune im Eisen warm wird. Jetzt gibt das Tor nach.',
        npc: 'jorik',
        story:
          'Zum Öffnen der eisernen Pforte braucht Jorik eine frisch geschriebene Reiserune und drei Stück Eisenerz.',
        goals: [goods('rune'), goods('ore', 3)],
        reward: { gold: 55, potion: 3, bandage: 2 },
      },
      {
        title: 'Zwei Hälften im Eis',
        waiting: 'Mir fehlen noch die Zeichen aus beiden Hallen des Eisenschlunds.',
        ready: 'Endlich ist die Inschrift vollständig. Das Tor ist wieder sicher.',
        npc: 'jorik',
        story:
          'Vergleiche die Zeichen in beiden Hallen des Eisenschlunds. Kehre mit der vollständigen Inschrift zu mir zurück.',
        goals: [vault(1, -22, -19, 'Westhalle'), vault(1, 22, -19, 'Osthalle')],
        reward: { gold: 150, sword: 1, rune: 3 },
        bonus: 1,
      },
    ],
  },
  {
    id: 'echo',
    name: 'Kristall und Sternenlicht',
    start: 'tilda',
    chapters: [
      {
        title: 'Die alten Steine',
        waiting: 'Sieh am Steinkreis von Silberhang und am Schrein der alten Eiche nach den Runen.',
        ready: 'Beide Zeichen zeigen dieselbe grüne Ader tief unter der Steppe. Wähle deine Spur.',
        npc: 'tilda',
        story:
          'Im Archiv fand ich Skizzen einer leuchtenden Höhlenwelt. Besuche den Steinkreis von Silberhang und den Schrein der alten Eiche, um die Peilung zu prüfen.',
        goals: [visit('Steinkreis von Silberhang'), visit('Schrein der alten Eiche')],
        reward: { gold: 38, rune: 1 },
      },
      {
        paths: [
          {
            choice: 'Über die Kupfersteppe',
            title: 'Schatten auf der Sonnenuhr',
            waiting: 'Prüfe die Sonnenuhr der Steppe und bring mir einen Heiltrank für die Kartografen.',
            ready: 'Der Zeiger weist genau zur Smaragdkaverne im Osten. Jetzt kennen wir den Zugang.',
            npc: 'lene',
            story:
              'Die Sonnenuhr der Steppe soll zur Mittagszeit den Höhleneingang markieren. Suche sie auf und braue einen Heiltrank für Lene in Goldhain.',
            goals: [visit('Sonnenuhr der Steppe'), goods('potion')],
            reward: { gold: 56, rune: 2 },
          },
          {
            choice: 'An der Saphirküste entlang',
            title: 'Treibgut am Südkap',
            waiting: 'Schau beim Schiffswrack am Südkap vorbei und bring mir zwei frische Fische.',
            ready: 'Die Seekarte aus dem Wrack nennt tatsächlich eine grüne Grotte unter der Steppe.',
            npc: 'senn',
            story:
              'Am Schiffswrack am Südkap tauchten grüne Kristallsplitter auf. Untersuche das Wrack und fange zwei Fische für Senn in Dornhafen.',
            goals: [visit('Schiffswrack am Südkap'), goods('fish', 2)],
            reward: { gold: 56, bandage: 3 },
          },
        ],
      },
      {
        title: 'Schlüssel für die Grotte',
        waiting: 'Hilf mir mit einem Einzelauftrag und bring zwei Dietriche für die versunkenen Truhen.',
        ready: 'Damit bist du bereit für die Smaragdkaverne. Pass auf die Golems und den Koloss auf.',
        npc: 'tilda',
        story:
          'Bevor du hinabsteigst, erledige bitte einen Einzelauftrag für mich und stelle zwei Dietriche her.',
        goals: [order('tilda'), goods('lockpick', 2)],
        reward: { gold: 65, potion: 2, rune: 2 },
      },
      {
        title: 'Das Herz der Smaragdkaverne',
        waiting: 'Erkunde beide großen Hallen der Smaragdkaverne und berichte mir von dem Leuchten.',
        ready: 'Unglaublich – eine ganze Höhlenlandschaft unter der Steppe! Diese Entdeckung gehört ins Archiv.',
        npc: 'tilda',
        story:
          'Steige in die Smaragdkaverne östlich der Kupfersteppe hinab. Erkunde die Westgrotte und die Ostgrotte und kehre zu Tilda zurück.',
        goals: [vault(2, -19, 10, 'Westgrotte'), vault(2, 20, -10, 'Ostgrotte')],
        reward: { gold: 185, armor: 1, rune: 3 },
        bonus: 2,
      },
    ],
  },
  {
    id: 'shadow',
    name: 'Schatten über den Bastionen',
    start: 'arvo',
    chapters: [
      {
        title: 'Wache im Nordfrost',
        waiting: 'Prüfe die Alte Wetterwarte und die Eisstatue der Nordwacht auf Spuren des Risses.',
        ready: 'Die Nadeln der Wetterwarte schlagen nach Westen aus. Dort draußen sammeln sich fremde Mächte.',
        npc: 'arvo',
        story:
          'Über dem Nachtforst flackert ein violetter Schein. Untersuche die Alte Wetterwarte und die Eisstatue der Nordwacht und melde mir, was du siehst.',
        goals: [visit('Alte Wetterwarte'), visit('Eisstatue der Nordwacht')],
        reward: { gold: 48, rune: 1 },
      },
      {
        paths: [
          {
            choice: 'Die Moorlichter prüfen',
            title: 'Nebel über Schilfgrund',
            waiting: 'Sieh an der Sumpflaterne von Schilfgrund nach und bring zwei Verbände mit.',
            ready: 'Das Licht im Moor reagiert auf das Geisterschloss und das Dunkelelfen-Dorf. Eine ernste Warnung.',
            npc: 'alrik',
            story:
              'Im Irrlichtermoor meldet man unheimliche Laternen nahe der Kultisten und Dunkelelfen. Besuche die Sumpflaterne von Schilfgrund und bring Alrik zwei Verbände.',
            goals: [visit('Sumpflaterne von Schilfgrund'), goods('bandage', 2)],
            reward: { gold: 64, rune: 2 },
          },
          {
            choice: 'Den Klippen folgen',
            title: 'Echo am Klippenmonolith',
            waiting: 'Besuche den Klippenmonolith und bring mir drei Eisenerz für neue Hufeisen.',
            ready: 'Der Monolith summt im selben Takt wie der Sternenriss im fernen Nordwesten.',
            npc: 'kuno',
            story:
              'Reiter hörten am Klippenmonolith ein fremdes Summen. Untersuche den Stein und bring Kuno drei Eisenerz.',
            goals: [visit('Klippenmonolith'), goods('ore', 3)],
            reward: { gold: 68, potion: 2 },
          },
        ],
      },
      {
        title: 'Bann gegen den Riss',
        waiting: 'Hilf mir mit einem Einzelauftrag und bring eine frische Reiserune als Anker.',
        ready: 'Der Anker hält. Du kannst den Sternenriss im tiefen Nachtforst betreten.',
        npc: 'arvo',
        story:
          'Die Parallelwelt hinter dem Sternenriss verzerrt den Rückweg. Erledige einen Einzelauftrag für Arvo in Frostwacht und bring ihm eine frische Reiserune.',
        goals: [order('arvo'), goods('rune')],
        reward: { gold: 78, potion: 3, rune: 2 },
      },
      {
        title: 'Jenseits des Sternenrisses',
        waiting: 'Kartografiere die beiden schwebenden Inseln im Sternenriss und kehre lebend zurück.',
        ready: 'Du hast das Reich jenseits des Risses gesehen und bist zurückgekehrt. Ganz Eichenwacht schuldet dir Dank.',
        npc: 'alrik',
        story:
          'Betritt den Sternenriss tief im Nachtforst, erreiche die Westinsel und die Ostinsel und berichte Alrik von dieser Parallelwelt.',
        goals: [vault(3, -18, 10, 'Westinsel'), vault(3, 19, 10, 'Ostinsel')],
        reward: { gold: 220, sword: 1, rune: 4 },
        bonus: 3,
      },
    ],
  },
]

export function chapter(series, progress) {
  const step = series.chapters[progress?.step ?? 0]
  return step?.paths ? step.paths[progress.route] : step
}
// The previous hand-in names the speaker of the new assignment. The new
// chapter's npc is the destination and may be someone else entirely.
export function journeySpeaker(series, progress) {
  return progress?.step > 0
    ? chapter(series, { step: progress.step - 1, route: progress.route }).npc
    : series.start
}
// A chapter may require a separate job before its own hand-in opens.
export function requiredJobs(p) {
  const ids = new Set()
  for (const series of journeys) {
    const j = p.journeys?.[series.id]
    if (!j?.counts?.length) continue
    chapter(series,j)?.goals.forEach((g,i)=>{
      if (g.type==='order' && j.counts[i]<g.count) ids.add(g.npc)
    })
  }
  return ids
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
export function waypoints(p, includeReturns = true) {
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
    if (includeReturns && !depthAt(p) && delivered(ch, progress, p.bag)) points.push(patrons.find((n) => n.id === ch.npc))
  }
  return points
}
