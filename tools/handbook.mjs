import { habitat } from '../client/fieldguide.js'
import { journeys, goalName } from '../client/journeys.js'
import { events } from '../client/events.js'
import { patrons, traders, supplies } from '../client/quests.js'
import fs from 'node:fs'
import { groups, attributes } from '../client/progression.js'
import { landmarks, towns, spells, recipes, names, skills } from '../client/world.js'
import { depths, species } from '../client/depths.js'

const out = []
function table(title, heads, rows) {
  out.push(
    '## ' + title,
    '',
    '| ' + heads.join(' | ') + ' |',
    '| ' + heads.map(() => '---').join(' | ') + ' |',
  )
  for (const row of rows) out.push('| ' + row.join(' | ') + ' |')
  out.push('')
}
const costs = (items) =>
  Object.entries(items)
    .map(([k, n]) => n + ' × ' + names[k])
    .join(', ')
out.push(
  '# Eichenwacht · Nachschlagewerk',
  '',
  'Diese Übersicht entsteht direkt aus den Spieldaten. Die [Anleitung](README.md) beschreibt den Einstieg. Den Stand der Entwicklung findest du in der [Featureliste](FEATURES.md).',
  '',
  '## Grundwerte und Fortschritt',
  '',
  'Unter **K** siehst du alle ' +
    Object.keys(skills).length +
    ' Fertigkeiten mit ihrem Trainingsfortschritt. Erfolgreiche Anwendungen steigern den jeweiligen Rang um eins bis 100. Pro zehn Trainingspunkten desselben Grundwerts steigt dieser von 25 bis höchstens 100. Ein Nahkampftreffer kann gleichzeitig die Waffe, Taktik und Anatomie trainieren. Auch auf Rang 100 zählt weiteres Üben für den Grundwert.',
  '',
  '- Stärke erhöht die Lebenspunkte und den Waffenschaden.',
  '- Geschick erhöht die Ausdauer.',
  '- Intelligenz erhöht Mana und den Schaden von Angriffszaubern.',
  '',
  'Jeder Vorrat hat einen Höchstwert von 75 plus zugehörigem Grundwert. Wähle die Waffe im Rucksack mit **I**. Aktive Fertigkeiten lassen sich direkt im Fenster **K** auslösen.',
  '',
)
for (const [group, entries] of Object.entries(groups))
  table(
    group,
    ['Fertigkeit', 'Grundwert', 'Übung und Wirkung', 'Schaltfläche unter K'],
    Object.values(entries).map(([name, stat, desc, action]) => [
      name,
      attributes[stat],
      desc,
      action || 'Automatisch',
    ]),
  )
out.push(
  'Unter **B** zeigt das Zauberbuch, welche Zutaten fehlen. **4** liefert Glutharz am Baum, **5** Mondsplitter an einer Eisenader und **6** Flusstau beim Angeln. Sammle violettes Sternkraut mit **E**.',
  '',
)
table(
  'Zauber',
  ['Taste', 'Spruch', 'Mana', 'Verbrauch', 'Grundwirkung'],
  Object.values(spells).map((s) => [s.shortcut, s.name, s.mana, costs(s.cost), s.desc]),
)
table(
  'Rezepte unter C',
  ['Grundmenge', 'Herstellung', 'Fertigkeit', 'Material'],
  Object.entries(recipes).map(([key, r]) => [r.qty || 1, names[key], skills[r.skill], costs(r.cost)]),
)
table(
  'Städte',
  ['Ort', 'X', 'Z', 'Schutzradius'],
  towns.map((t) => [t.name, t.x, t.z, t.r + ' m']),
)
table(
  'Gesprächspartner',
  ['Stadt', 'Am Stadtplatz', 'Am Markt'],
  towns.map((t) => {
    const contact = (n) => n.name + ' · ' + n.job
    return [
      t.name,
      patrons
        .filter((n) => n.city === t.name)
        .map(contact)
        .join(', '),
      contact(traders.find((n) => n.city === t.name)),
    ]
  }),
)
out.push(
  'Wähle in der Nähe mit E oder am Stand „Mit … reden“. Freie Nachrichten und bis zu sechs Gesprächsrunden gehen mit Spielkontext an den KI-Dienst. Bitte gib keine privaten Daten ein. Über „Verlauf löschen“ entfernst du die Erinnerung für diese Figur und Person aus der aktuellen Welt.',
  '',
)
table(
  'Aufträge unter J',
  ['Kontakt', 'Stadt', 'Mögliche Lieferungen', 'Optionales Ziel'],
  patrons.map((n) => [
    n.name + ' · ' + n.job,
    n.city,
    n.items.map((k) => supplies[k][0] + ' × ' + names[k]).join(', '),
    n.site.title,
  ]),
)
out.push(
  'Jede Person vergibt jeweils eine Lieferung, manchmal mit einem Erkundungsziel. Beschaffe die Ware nach Annahme selbst. Gehe bei einer Erkundung bis auf sechs Meter an das Ziel heran. Gib die Ware persönlich ab. Der Goldbetrag entspricht dem Warenwert plus acht Gold. Bei einer Erkundung erhältst du zusätzlich zwölf Gold und eine Reiserune, sonst einen Verband.',
  '',
)
for (const series of journeys) {
  const who = (id) => patrons.find((n) => n.id === id).name
  const rows = series.chapters.flatMap((step, i) =>
    (step.paths || [step]).map((ch) => [
      i + 1 + ' · ' + ch.title,
      ch.goals.map((goal) => goalName(goal) + (goal.count > 1 ? ' × ' + goal.count : '')).join(', '),
      who(ch.npc),
      costs(ch.reward) + (ch.bonus !== undefined ? ' · optional ein Feuerherz' : ''),
    ]),
  )
  table(
    series.name + ' · Beginn bei ' + who(series.start),
    ['Kapitel', 'Ziele', 'Abgabe', 'Belohnung'],
    rows,
  )
}
out.push(
  'Nach Kapitel eins wählst du eine der beiden Varianten von Kapitel zwei. Helle Rauten zeigen den Weg zum Dungeon und dort zu den gesuchten Räumen. Für den Bonus reicht ein Sieg über ein Monster im jeweiligen Dungeon während des letzten Kapitels.',
  '',
)
table(
  'Landmarken',
  ['Ort', 'X', 'Z'],
  landmarks.map((l) => [l.title, l.x, l.z]),
)
out.push(
  'Unter **M** zeigt die Karte deinen Standort und die Koordinaten unter dem Mauszeiger an. X nimmt nach Osten zu, Z nach Süden. Angeln ist am Fluss, an Seen, an der Küste und auf dem Steg von Dornhafen möglich.',
  '',
)
table(
  'Dungeons in der Ausgangswelt',
  ['Name', 'Portal X / Z', 'Empfehlung', 'Bewohner'],
  depths.map((d) => [
    d.name,
    d.gate.x + ' / ' + d.gate.z,
    d.hint.replace(' · ', ' – '),
    [...new Set(d.packs.map(([k]) => species[k].name))].join(', '),
  ]),
)
out.push(
  'Über **E** am Portal gelangst du in den geschützten Vorraum. Der Ausgang liegt im Süden. Nimm Dietriche für die Truhen mit. Die Karte unter **M** zeigt die Gänge und den Ausgang. Die tatsächliche Belegung kann nach Änderungen durch Admins abweichen.',
  '',
)
table(
  'Weltereignisse',
  ['Ereignis', 'Gemeinsames Ziel', 'Bonus pro beteiligter Figur'],
  Object.values(events).map((e) => [e.title, e.goal, e.gold + ' Gold und eine Reiserune']),
)
out.push(
  'Folge den leuchtenden Ringen auf der Karte mit **M**. Zum Mitmachen genügt ein Treffer auf einen markierten Gegner oder das Bergen eines Sternensplitters. Der Bonus wird automatisch bei gemeinsamem Erfolg ausgezahlt.',
  '',
)
table(
  'Kreaturen',
  ['Art', 'Vorkommen', 'Leben', 'Grundschaden', 'Angriff', 'Futter zum Zähmen'],
  Object.entries(species).map(([type, s]) => [
    s.name,
    habitat(type),
    s.hp,
    s.dmg,
    !s.dmg
      ? 'Friedlich'
      : (s.magic ? 'Magisch' : 'Physisch') +
        (s.range ? ' auf ' + s.range + ' m' : s.slow ? ' mit Verlangsamung' : ' im Nahkampf'),
    s.tame ? names[s.food] : '–',
  ]),
)
const file = new URL('../HANDBUCH.md', import.meta.url),
  content = out.join('\n')
if (process.argv.includes('--check')) {
  if (fs.readFileSync(file, 'utf8') !== content)
    throw new Error('Das Handbuch ist veraltet. Bitte npm run handbuch ausführen.')
} else fs.writeFileSync(file, content)
