// Shared by the simulation, map, administration and handbook.
import { missions } from './eventWords.js'
export const grades = ['', 'Leicht', 'Mittel', 'Schwer', 'Sehr schwer', 'Extrem']
export const practiceBonus = [0,0,10,20,35,50]
export const wavePause = grade => [0,30,35,40,50,60][grade]
export const recommendedParty = (kind, grade = events[kind].grade) => ['','1–2','2–3','3–4','4–5','5+'][grade]
export const eventGold = e => Math.round(events[e.kind].gold * (e.elite ? 1.4 : 1))
export function drawEvent(recent, roll = Math.random) {
  const keys = Object.keys(events).filter(k => !recent.includes(k))
  const groups = [20,30,25,18,7].map((weight,i) =>
    ({ weight, pool:keys.filter(k=>events[k].grade===i+1) })).filter(g=>g.pool.length)
  let n = roll()*groups.reduce((sum,g)=>sum+g.weight,0)
  const {pool} = groups.find(g=>(n-=g.weight)<0) || groups.at(-1)
  return pool[Math.floor(roll()*pool.length)]
}
export const events = {
  orcs: {
    title: 'Orkbande',
    call: 'Eine Orkbande zieht über die Landstraße.',
    goal: 'Besiegt zwei Orkbanden mit je einem Häuptling und drei Kriegern.',
    success: 'Die Orkbande ist geschlagen.',
    pack: ['orcChief', 'orc', 'orc', 'orc'],
    gold: 60,
  },
  dragons: {
    title: 'Drachenüberfall',
    call: 'Ein Glutdrache und zwei Eiswyvern greifen die Handelsstraße an!',
    goal: 'Besiegt in zwei Wellen je einen Glutdrachen und zwei Eiswyvern.',
    success: 'Die Handelsstraße ist wieder frei.',
    pack: ['dragon', 'drake', 'drake'],
    gold: 145,
  },
  frost: {
    title: 'Der eisige Marsch',
    call: 'Eisengolems brechen aus der Tiefe hervor.',
    goal: 'Zerschlagt zwei Wellen mit je zwei Eisengolems und drei Frostflatterern.',
    success: 'Das letzte Eis ist gebrochen.',
    pack: ['golem', 'bat', 'golem', 'bat', 'bat'],
    gold: 95,
  },
  ghosts: {
    title: 'Geisterzug',
    call: 'Ein Geisterzug sucht die Wege heim.',
    goal: 'Bannt in zwei Wellen die Nebelgeister und ihre Knochenwache.',
    success: 'Die Geister sind zur Ruhe gekommen.',
    pack: ['wraith', 'skeleton', 'skeleton', 'wraith'],
    gold: 55,
  },
  siege: {
    title: 'Sturm auf den Sonnenhof',
    call: 'Orks sammeln sich am Sonnenhof nordöstlich von Goldhain! Verteidigt die Scheune.',
    goal: 'Schützt den Sonnenhof in drei Wellen. Repariert die Scheune mit zwei Holz.',
    success: 'Der Hof ist gerettet. Die Ernte ist sicher!',
    pack: ['orc', 'orc', 'orc', 'orcChief'],
    gold: 210,
    objective: true,
  },
  arson: {
    title: 'Brandstifter im Hain',
    call: 'Brandstifter marschieren auf den Hain zu! Rettet die Bäume.',
    goal: 'Besiegt drei Wellen. Wählt „Feuer löschen“ oder wirkt Frost. Wenn drei Bäume verbrennen, ist der Hain verloren.',
    success: 'Der Hain ist gerettet. Die Feuer sind aus.',
    pack: ['orc', 'orc', 'orc', 'wraith'],
    gold: 225,
    objective: true,
  },
  stars: {
    title: 'Sternenregen',
    call: 'Sternensplitter sind vom Himmel gefallen.',
    goal: 'Sammelt gemeinsam alle sechs Sternensplitter ein.',
    success: 'Alle Sternensplitter sind geborgen.',
    count: 6,
    gold: 35,
  },
}

for (const [kind,grade] of Object.entries({ stars:1, ghosts:1, orcs:1, frost:2, dragons:3, siege:3, arson:3 }))
  events[kind].grade = grade
for (const [kind,[grade,gold,base,[title],[goal]]] of Object.entries(missions))
  events[kind] = { grade, gold, title, goal, call:goal, success:'Gefahr gebannt', mission:true, base }
