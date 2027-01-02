import { duelRange, staffPower, versusPlayer, weaponLock } from '../server/combat.js'
import { fieldPvp, offensiveBonus, pvpFrostMs, pvpAttack } from '../client/pvpMagic.js'
import { gateways } from '../client/lichtfurtPlan.js'
import { instructors, ranges, practiceTargets } from '../client/martialGrounds.js'
import { runeItems, sockets, grades, fee, words, runeKinds, wordDetail } from '../client/runeLore.js'
import { practiceRate, practiceTip } from '../client/practiceGuide.js'
import { recommendations } from '../client/keyProfiles.js'
import { schoolIds } from '../client/martialRack.js'
import { martialGuide } from '../server/martialGuide.js'
import { help as adminHelp } from '../client/gmData.js'
import { spellDamage, fieldDamage, duelRefund, healingPower, potionPower, regeneration, spellBonus } from '../client/vitals.js'
import { plazas } from '../client/streets.js'
import { mayors } from '../client/council.js'
import { settlements, venues, ports, wards, trades } from '../client/provinces.js'
import { lines } from '../client/routes.js'
import { court, chapters } from '../client/crown.js'
import { guildOrders, thresholds as guildThresholds, objectiveNames } from '../client/guildOrders.js'
import { guildRanks, stoneCost, charges, tinctures } from '../client/heraldry.js'
import { furniture, blueprints, maxHomes } from '../client/estate.js'
import { boatPlans, maxBoats, sailColors, sailPatterns } from '../client/boats.js'
import {
  attackCost,
  castTime,
  techniques,
  techniqueRange,
  costText,
  shapeText,
  effectText,
  keys,
  recoverySeconds,
  thresholds,
} from '../client/combat.js'
import { outfits, boutiques } from '../client/appearance.js'
import { zonesOfMagic, fieldMagic } from '../client/elements.js'
import { odds } from '../client/taming.js'
import { habitat, preferences } from '../client/fieldguide.js'
import {
  martialRates,
  bossFocusHint,
  bossRecoveryHint,
  sourceNames,
  percent,
  totalChance,
  bosses,
  relicId,
  strongTypes,
  focusChance,
  crownTier,
} from '../client/finds.js'
import { journeys, goalName } from '../client/journeys.js'
import { events, grades as eventGrades, recommendedParty } from '../client/events.js'
import { patrons, traders, supplies } from '../client/quests.js'
import fs from 'node:fs'
import { camps, bastions, frontier } from '../client/frontier.js'
import { armament, gear, qualities, places, requirements, sets, statText, bonusText } from '../client/equipment.js'
import { herbs, elixirs } from '../client/arcana.js'
import { mounts, skywing } from '../client/mounts.js'
import { flightSpeed, maxFlight, launchMs, landingHeight } from '../client/flight.js'
import {
  groups,
  skillMode,
  weapons,
  attributes,
  agilitySkills,
  exercises,
  statExercises,
  strokeCost,
  sprintCost,
  maxima,
  speedBonus,
  weaponBonus,
} from '../client/progression.js'
import { landmarks, spells, skills } from '../client/world.js'
import { catalog } from '../client/martialEconomy.js'
const { recipes, names } = catalog(true)
import { depths, floors, species } from '../client/depths.js'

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
  '## Spielstart und Updates',
  '',
  'Am Wappen mit der goldenen Eiche erkennst du Eichenwacht im Browser und auf dem Home-Bildschirm. Ab Version 0.26.0 lädt das Spiel bei einem Versionswechsel die Seite selbst neu. Nach einem geplanten Update kann der aktive Tab die gleiche Figur innerhalb von 90 Sekunden einmalig wieder anmelden. Andernfalls erscheint die Anmeldung.',
  '',
  'Am PC schaltest du mit **Alt + Enter** ins Vollbild. **J** öffnet das Auftragsbuch neben der Minimap. Ziehe an der Titelleiste oder direkt an der Minimap. Die sechs Symbole links neben der Minimap kannst du am Griff oder an einem Symbol zusammen verschieben. **O** setzt die Positionen auf Wunsch zurück.',
  '',
  '## Grundwerte und Fortschritt',
  '',
  'Unter **K** siehst du alle ' +
    Object.keys(skills).length +
    ' Fertigkeiten mit ihrem Trainingsfortschritt. Die Anzeige zeigt Zehntel und die nötigen Punkte und die ungefähre Zahl der Einsätze bis zum nächsten Rang. Für Boni und Freischaltungen zählen volle Ränge. Nach 40 aktiven Stunden ohne Einsatz gelten Fertigkeiten auf Rang 25–99 als eingerostet. Ab dem ersten Einsatz bringen die ersten fünf Übungen höchstens fünf aktive Minuten lang halbe Punkte. Unter K stehen Zeit und Restübungen. Die Sondergutschrift eines Weltbosses zählt voll und beendet das Aufwärmen für die belohnten Fertigkeiten. Grundwerte beginnen bei 25 und steigen ebenfalls immer langsamer bis 100. Ein Nahkampftreffer kann gleichzeitig die Waffe, Taktik und Anatomie trainieren. Dabei wird jeder betroffene Grundwert einmal geübt. Auch auf Rang 100 zählt weiteres Üben für den Grundwert.',
  '',
  '- Stärke erhöht die Lebenspunkte und den Schaden physischer Waffen.',
  '- Geschick erhöht Ausdauer und Trefferchance. Es verkürzt die Grundpause der Waffe um bis zu 20 %.',
  '- Intelligenz erhöht Mana, die Heilwirkung und den Schaden von Stab und Zaubern. Felder verteilen den Schadensbonus über ihre Laufzeit.',
  '- Tempo erhöht die Lauf- und Reitgeschwindigkeit an Land um bis zu 20 %. Reiten, Sprinten, Schwimmen, Fährtenlesen, Schleichen und Fechten trainieren Tempo.',
  '',
  'Alle drei Balken starten mit 100 Punkten. Jeder Rang darüber gibt einen Punkt und einen mit dem Rang quadratisch wachsenden Zuschlag. Die Spalten zeigen die Grundwerte einzeln. Der Waffenbonus fließt vor dem Faktor der jeweiligen Waffe in den Schaden ein. Der Zauberbonus gilt für direkte Treffer. Die Prozentangabe für Tempo gilt auch für die verkürzte Grundpause durch Geschick.',
  '',
)
const sumUntil = (cost, first, level) =>
  Array.from({ length: level - first }, (_, i) => cost(first + i)).reduce((sum, n) => sum + n, 0)
const number = (n) => n.toLocaleString('de-DE')
const examples = [25, 38, 50, 75, 90, 100].map((level) => ({
  stats: { str: level, dex: level, int: level, agi: level },
  skills: {},
}))
table(
  'Wirkung der Grundwerte',
  ['Rang', 'Leben', 'Ausdauer', 'Mana', 'Tempobonus', 'Waffenbonus', 'Zauberbonus', 'Leben/s in Ruhe', 'Mana/s bei Meditation 0', 'Mana/s bei Meditation 100'],
  examples.map((p) => {
    const level = p.stats.str,
      max = maxima(p)
    return [
      level,
      max.hp,
      max.sp,
      max.mp,
      number(Math.round(1000 * speedBonus(level)) / 10) + ' %',
      weaponBonus(level),
      spellBonus(p),
      number(regeneration(p).hp),
      number(regeneration(p).mp),
      number(regeneration({ ...p, skills: { meditation: 100 } }).mp),
    ]
  }),
)
out.push(
  'Mana erholt sich auch im Kampf. Meditation stellt je nach Rang sofort 30–40 % des maximalen Manas wieder her. Sie belegt 2,4 Sekunden die nächste Aktion und ist nach 40 Sekunden wieder bereit. Musik kann die Ausdauer jeder Figur einmal in 15 Sekunden auffüllen, auch wenn mehrere Musiker spielen.',
  '',
  'Die natürliche Heilung beginnt nach acht Sekunden ohne Treffer. Konzentration und Meditation verstärken die Erholung von Ausdauer und Mana. Unter **K** siehst du die Werte deiner Figur. **B** zeigt die Wirkung deiner Zauber, **I** die Wirkung der Tränke.',
  '',
  'Für die folgenden Beispiele haben Zaubernde und Empfänger die angegebenen Grundwerte. Magie, Geistkunde, Heilkunde und Alchemie stehen jeweils auf 100. Bei Gruppenheilung wird das maximale Leben jedes einzelnen Ziels berücksichtigt. Die tatsächliche Heilung ist durch die fehlenden Punkte begrenzt.',
  '',
)
table(
  'Heilung und Tränke bei voll ausgebildeten Fertigkeiten',
  [
    'Grundwert',
    'Heilung',
    'Lebensstrom je Sekunde',
    'Lichtgebet je Welle',
    'Chor des Lebens',
    'Heiltrank',
    'Mondtrank',
    'Ausdauertrank',
  ],
  examples.map((p) => {
    const caster = { ...p, skills: { magic: 100, spirit: 100, heal: 100, alchemy: 100 } }
    return [
      p.stats.str,
      ...['heal', 'lifeflow', 'spring', 'chorus'].map((key) => healingPower(caster, key)),
      ...['potion', 'mana', 'energy'].map((key) => potionPower(caster, key)),
    ]
  }),
)
table(
  'Übungen pro Rang',
  ['Rang', 'Fertigkeitspunkte ab 0', 'Punkte bis zum nächsten Rang', 'Grundwert ab 25', 'Bis zum nächsten Grundwert'],
  [0, 1, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 95, 99, 100].map((level) => [
    level,
    number(sumUntil(exercises, 0, level)),
    level === 100 ? '–' : number(exercises(level)),
    level < 25 ? '–' : number(sumUntil(statExercises, 25, level)),
    level < 25 || level === 100 ? '–' : number(statExercises(level)),
  ]),
)
out.push(
  '## Gemeinsam unterwegs',
  '',
  'Am Markt, bei Auftraggebern und am Hof erscheinen persönliche Zurufe in einer Sprechblase. Aktiviere die NPC-Stimmen unter **O → Sprachausgabe**, um sie auch zu hören. Zum Antworten sprich die Figur an.',
  '',
  'Mit eigenem Pferd erscheint die Pferdetaste zum Auf- und Absteigen. Alternativ drücke **V**. Der Wechsel dauert 1,2 Sekunden. Im Sattel kannst du kämpfen und erhältst Monsterbeute. Für Rohstoffe, Angeln, Truhen und manuelle Beute steigst du ab.',
  '',
  '**Auf dem Touchscreen** findest du unten die dynamischen Skills und den Chat. In der Nähe eines Ziels wechselt die große Aktionstaste zur passenden Handlung. Unter **Schnelltasten** (Tastatur **0**) wählst du Platz und Kategorie. Auch **Belegen** direkt am Gegenstand, Rezept, Spruch oder der aktiven Fertigkeit führt zu den acht Plätzen.',
  '',
  'Im Rucksack **I** kannst du Namen und Wirkungen suchen und nach Kategorie, Seltenheit oder Menge filtern und sortieren. Ziehe ein Bild auf die untere Leiste. Ziehe zwei Plätze aufeinander, um sie zu tauschen. Ab Werk belegen Nahkampf, Fernkampf, Zauberstab, Heiltrank, Mondtrank, Verband, Brot und Fackel die acht Plätze.',
  '',
  'Der Zauberstab öffnet die Leiste rechts. Ein Tipp wirkt den Spruch. Ziehe die Symbole zum Umsortieren oder verwende **Ordnen** und tippe nacheinander den Spruch und den neuen Platz an. Über **↺** stellst du die ursprüngliche Reihenfolge her. Der Server speichert die Anordnung für jede Figur.',
  '',
  'Alle ' +
    Object.keys(spells).length +
    ' Sprüche lassen sich vormerken. Alle Schnellplätze wirken Zauber direkt. Das gilt auch für früher gespeicherte Geländevarianten. Zum Wirken musst du den Spruch gelernt und den nötigen Rang erreicht haben. Trage den Zauberstab und achte auf Mana und Zutaten. Eine Materialtaste zeigt den Vorrat und passende Rezepte oder Zauber.',
  '',
  'Wische auf freier Spielfläche nach oben oder unten, um die Kamera zu neigen, und nach links oder rechts, um sie zu drehen. Wechsle die Richtung ohne Absetzen oder wische diagonal für beides zugleich. Zwei Finger auf der Spielwelt zoomen. Der Steuerknüppel zählt dabei separat.',
  '',
  'Frag im Teamchat „Wer übernimmt die Heilung?“ oder „Wer tankt?“. Auch „Merle, machst du bitte Schaden?“ und „Ich tanke“ funktionieren per Text und Sprache. Die KI kann ablehnen. Mit „Rollen?“ hörst oder liest du die Zusagen. Eine Person hält die Front, eine heilt, mehrere können Schaden machen. Bei mehreren Zusagen für dieselbe Einzelrolle entscheidet der Waffenrang. Du kannst gezielt um einen Wechsel bitten oder mit „Ich gebe meine Rolle ab“ selbst Platz machen. Die Absprachen gelten für die aktuelle Teamsitzung.',
  '',
  'Im Chat öffnet **Name ＋** die Aktion **Ins Team einladen**. Wer dir im Weltchat, in der Region, in der Gilde oder per Flüstern schreibt, kann die Einladung auch von außerhalb der Region erhalten. Das gilt auch für KI-Antworten. Für ein festes Doppel wartest du auf den Beitritt und wählst **Krone → Antreten → 2 vs 2 → Mit KI → Suche starten**. Eine laufende Einzelsuche musst du vorher beenden.',
  '',
  'Tippe auf eine Figur oder ihren Namen und wähle **Ins Team einladen**. Alternativ findest du unter **Team** (Taste **9**) freie Figuren und offene Teams im Umkreis des Regionschats (40 m), auch bei Dunkelheit und ohne Sichtkontakt. Bei einem Team genügt ein Mitglied in der Region. Wähle **Beitritt anfragen** und bleibe bis zur Entscheidung in der Nähe. Die erste Einladung erstellt das Team. **Annehmen** oder **Ablehnen** erscheint für 45 Sekunden. Ein Team umfasst bis zu fünf Figuren. Ein Klick auf den Balken in der Teamliste links oben oder auf der Karte wählt das Teammitglied sichtbar als Ziel für Einzelzauber (**Heilung**, **Lebensstrom** oder **Mondschutz** bis 32 m bei freier Sicht). Das **Lichtgebet** reicht 14 m. **Chor des Lebens** und **Sternenwall** erreichen dein Team und Gildenmitglieder bis 36 m auch hinter Deckung. Räume und Dungeoninstanzen bleiben getrennt. In der Arena zählt nur deine Seite. Sobald du ein Monster angreifst oder dich selbst wählst, wird das Teammitglied wieder abgewählt. In Dungeons landet dein Team automatisch in derselben Team-Instanz. Über dem Porträt siehst du die Restzeiten von Mondschutz, Sternenwall und Lebensstrom. **Aktionen → Rangliste** oder **F2** zeigt die Rangliste aus Fertigkeitsrängen, Sprüchen und Ausrüstung.',
  '',
  'Die zusätzliche Spalte **Karma** zeigt den Ruf. Unter null sehen andere dich rot. In allen sieben Orten patrouillieren zwei Stadtwachen, in Goldhain zusätzlich die Schlosswache. Sie erkennen Geächtete im selben Ort auf zwölf Meter, sprinten auf sie zu und können sie verhaften. Das gilt auch für KI-Figuren. Bevor die Wache dich entdeckt, kannst du dich zu Fuß verbergen und mit mehr als zwei Metern Abstand vorbeischleichen. Nach einer Festnahme kannst du drei Minuten warten oder 60 Gold zahlen. Danach hast du zwei Minuten freies Geleit. Besiegte Wachen kehren nach drei Minuten zurück. PvP und Diebstahl setzen voraus, dass beide Figuren außerhalb der Schutzzonen stehen. [Karma und Stadtwachen](README.md#karma-und-stadtwachen).',
  '',
  '**O** oder **Porträt → Einstellungen** öffnet Kamera, Sprachausgabe und Lager. Im Dorf ist die Unterbrechung sicher. Im Freien brauchst du zwei Holz je Feuerversuch und nach dem Entzünden den Knopf zum Schlafen. Ohne Schlaf bleibt deine Figur in der Welt. Beim Tod bleiben alle Ränge erhalten. Du kannst dein Gepäck zehn Minuten frei zugänglich am Todesort lassen oder es behalten. Bei Bergung erhältst du 20 aktive Minuten lang 25 % weniger Fertigkeitspunkte. Während des Aufwärmens greift allein der stärkere Abzug. Die Bergung kostet 2 % des mitgeführten Goldes über 250, abgerundet bis höchstens 150 Gold. Eine weitere Bergung während der Erholung setzt nur die Zeit zurück. In den ersten fünf aktiven Spielstunden ist die Bergung kostenlos und ohne Abzug.',
  '',
  'Unter **O → Sprachausgabe** kannst du dir die festen Serverstimmen anhören und das Tempo einstellen. NPCs und deine Figur sprechen anfangs beide. **Aufträge** liest das aktuelle Hauptziel vor. Nach dem Treueschwur erklärt dir Aldren selbst den Weg zu Siva. Bei einer Abgabe hörst du die Person vor dir. Auch unterwegs kannst du es über die goldene Weganzeige und **Anhören** wiederholen. Sind die Stimmen ausgeschaltet, kannst du sie direkt im Auftragsbuch einschalten. Frühere Reden wie die von König Aldren findest du über **Aufträge → Die achte Glocke → Der versiegelte Brief → Anhören**. [Stimmen und Wiederholung](README.md#sprachausgabe).',
  '',
  'Unter **O → Lautstärke** zeigt das Notensymbol den Titel. Der Regler **Effekte** bestimmt auch die Lautstärke der Angriffs- und Trefferlaute von Monstern bis 18 m Entfernung. **Nächstes Stück** wechselt innerhalb der Musik für deinen Aufenthaltsort. Die Musik hat einen eigenen Regler. Nach einem Kampf im gleichen Gebiet geht das unterbrochene Stück weiter. [Musik und Orte](README.md#musik).',
  '',
  'Wer angreift, getroffen oder verfolgt wird oder einen Kämpfer heilt, kann außerhalb der Dörfer weder lagern noch schlafen. Nach zwölf ruhigen Sekunden endet der Kampfstatus. Die Musik wechselt je nach Region.',
  '',
  '**Verspotten** unter **K → Taktik** oder neben dem Sprung bindet im Nahkampf bis zu sechs sichtbare Gegner in 8 m für 6 Sekunden, Champions und Bosse für 4 Sekunden. Auch wenn andere angreifen oder heilen, bleibst du ihr Ziel. Bleib sichtbar und in 14 m Nähe. Der Ruf kostet 15 Ausdauer und hat 24 Sekunden Abklingzeit. Ein Gegner kann frühestens 12 Sekunden nach einem Ruf erneut verspottet werden.',
  '',
  '**Musizieren** füllt Ausdauer auf. **Besänftigen** lässt verspottete Gegner in Ruhe. **Missklang** erhöht jeden Treffer um 4 bis 20 Schaden für 11 Sekunden, mit Laute für 14 Sekunden. Die beiden Kampflieder wirken nur auf gewöhnliche Gegner und kosten jeweils 12 Ausdauer. Jeder tatsächlich abgezogene Zusatzpunkt zählt bei der Beute für den Musiker. Der Grundschaden bleibt beim Angreifer.',
  '',
  'Unter dem Lebensbalken eines Monsters zeigt „Schwach“, welches Element mehr Schaden verursacht. „Resistent“ bedeutet weniger Schaden. Neutrale Gegner haben keine Zusatzzeile. Alle sehen neue Runenfunde ab Selten und Ausrüstungsfunde ab Episch.',
  '',
  'Monsterbeute geht direkt in den Rucksack. Du kannst durch Angriff, erlittenen Schaden oder wirksame Heilung anderer eine [persönliche Beutechance](#beutechancen) verdienen. Auch mehrere Teams und Einzelspieler können am selben Kampf teilnehmen. Spielerbeutel bleiben manuell. Nimm Team- oder Gildengepäck über die große Taste auf und gib es in bis zu 3 m Entfernung mit der Übergabetaste oder über **Team** zurück. Nach zehn Minuten oder wenn die letzte gemeinsame Team- oder Gildenzugehörigkeit endet, erfolgt die Rückgabe automatisch.',
  '',
  `Sprinten kostet zu Fuß ${sprintCost({})} Ausdauer je Sekunde. Auf gewöhnlichen Reittieren sind es anfangs ${sprintCost({ mount: true, skills: {} })} und bei Reiten 100 noch ${sprintCost({ mount: true, skills: { ride: 100 } })}. Mit 100 Ausdauer sprintest du zu Fuß auf ebenem Boden rund 14 Sekunden.`,
  '',
  `Am Baum und an der Eisenader brauchst du bei Rang 0, 25, 50 und 75 jeweils 5, 4, 3 und 2 Hiebe. Holzfällen kostet ${strokeCost.wood}, Bergbau ${strokeCost.ore} Ausdauer pro Hieb. Während der 0,8 Sekunden pro Schlag erholst du dich nicht. Wiederhole die große Aktionstaste oder **E**. Nach 20 Sekunden ohne Hieb verfällt der Fortschritt. Der letzte Hieb bringt 4 Holz oder 3 Erz, dazu ein Stück je 20 Ränge. Die Chance auf zusätzliche Stücke wächst je Rang um 0,8 Prozentpunkte. Der Bonus umfasst ab Rang 1, 40 und 80 jeweils 1, 2 und 3 Stücke.`,
  '',
  'Am Ufer zeigt die große Taste **Auswerfen**. Tippe einmal für 5 Ausdauer. Warte auf Ton und goldenen Ring und wähle **Einholen**. Auch **E** funktioniert am freien Ufer für beide Schritte. Ein höherer Angelrang verkürzt die Wartezeit von 3,5–5 auf 1,5–3 Sekunden und verlängert das Zeitfenster von 5 auf 8 Sekunden. Der Fang bringt mindestens vier Flusstau und pro 20 Ränge eine Forelle mehr. Kampf oder mehr als 1,5 m Abstand vom Angelplatz unterbrechen den Versuch.',
  '',
  'Über Skills → Kräuter aufspüren öffnest du das Kräuterbuch. Wähle alle Arten oder zum Beispiel die Salzrose an der Küste. Bleib zu Fuß drei Sekunden stehen. Die Suche kostet fünf Ausdauer und ist nach 30 Sekunden wieder bereit. Prüfe und pflücke mit E oder Antippen. Auf der Weltkarte zeigt Kräutervorkommen deine früheren Fundgebiete.',
  '',
  'Kräuterkunde erweitert den Radius auf Rang 0, 20, 40, 60, 80 und 100 auf 20, 35, 50, 75, 100 und 120 Meter. Ab 20 erfährst du die Richtung, ab 40 die Art, ab 60 die ungefähre Entfernung. Dann bewegen sich passende sichtbare Pflanzen bis acht Meter Entfernung 15 Sekunden lang und schimmern. Ab 80 zeigt die Minikarte ein Suchgebiet. Auf Rang 100 erkennst du besonders dichte Bestände. Nur erfolgreiche Suchen in neuen Gebieten trainieren die Fertigkeit.',
  '',
  'Kartografie verkleinert die Fundgebiete ab 25 von 48 auf 12 Meter. Ab 50 siehst du die Zahl der erfolgreichen Ernten und ab 75 einen Goldrand ab drei Ernten. Nach 14 bis 56 Tagen verblassen alte Fundgebiete. Auf Rang 100 bleiben alle erhalten. Frühere belegte Arten zählen im Buch, Gebiete und Erntezahlen erst ab Version 1.3.112.',
  '',
  'Prüfe eine Pflanze mit der Blumentaste und pflücke sie innerhalb von 20 Sekunden mit derselben Taste. Jeder Schritt kostet eine Ausdauer. Kräuterkunde steigt auch durch Fehlversuche. Die Erfolgschance beginnt bei 60 % und erreicht bei Rang 80 volle 100 %. Du bekommst sieben Kräuter und eines je 40 Ränge, mit etwas Glück zwei weitere. Nur brauchbare Funde zählen für Aufträge.',
  '',
  'Bäume erneuern sich in 15 Minuten, Erz in 25, Kräuter in sechs und Truhen in zwölf. Die Fristen überdauern einen Serverneustart.',
  '',
)
for (const [group, entries] of Object.entries(groups))
  table(
    group,
    ['Fertigkeit', 'Training', 'Grundwert', 'Punkte je Einsatz', 'Übung und Wirkung', 'Schaltfläche unter K'],
    Object.entries(entries).map(([id, [name, stat, desc, action]]) => [
      name,
      skillMode(id),
      attributes[stat] + (agilitySkills.includes(id) ? ' + Tempo' : ''),
      practiceRate(id),
      (desc + ' ' + practiceTip(id)).trim(),
      action ||
        (id === 'inscription'
          ? 'Rune schreiben'
          : id === 'cooking'
            ? 'Brot backen'
            : skillMode(id) === 'Aktiv'
              ? 'Am Ziel oder im Handwerk'
              : 'Begleitend'),
    ]),
  )
out.push(
  '## Bewegung und Arena',
  '',
  'Mit **WASD** läufst du, mit **Umschalt** sprintest du. **← und →** drehen die Kamera, **↑ und ↓** heben und senken den Blick. Du kannst im Stand und beim Laufen in beiden Perspektiven die Kamera bewegen.',
  '',
  'Im Kampf blickst du in Kamerarichtung. Drehe dich mit den Pfeiltasten oder wische rechts über die Spielfläche. Vorwärts läufst du mit vollem Tempo, seitwärts mit 85 % und rückwärts mit 70 %. Sprinten geht nur vorwärts. Du kannst direkt vor dir und bis genau zur Seite angreifen. Ein grauer Zielring warnt dich, wenn ein Gegner hinter dir oder die Sicht versperrt ist. Erst wenn kein gültiges Ziel gefunden wird, entsteht die Feuerwand vor dir. Wirbel, Supernova und bestehende Felder wirken weiterhin rundum.',
  '',
  'Nutze Deckung gegen Fernangriffe. Hinter Kuppen, Häusern, Mauern, hohen Erzfelsen und Baumstämmen wird der Zielring grau. Du kannst noch während des Pfeilflugs in Deckung gehen. Tritt seitlich heraus, um selbst anzugreifen. Offene Tore, Baumkronen, abgebaute Vorkommen und andere Figuren lassen Schüsse durch. Bei Flächenzaubern zählt die Linie vom Mittelpunkt des Felds. Die große Schockwelle eines Weltbosses durchdringt Deckung.',
  '',
  'Sobald die Arena deine Zusage braucht, hörst du einmal einen Doppelton. Die Teamabfrage und die gefundene Partie zählen getrennt. Der Regler **Effekte** bestimmt die Lautstärke. Auch im Hintergrund bleibt der Hinweis hörbar, solange der Browser die Spielseite und den Ton weiterlaufen lässt. Bei ausgeschaltetem Spielton bleibt er stumm.',
  '',
  '**Arena der Krone** · Über die Krone im Spielmenü öffnest du Antreten, Rangliste und Belohnungen. Wähle 1 vs 1, 2 vs 2 oder 4 vs 4. Im Doppel kannst du dich auch allein anmelden. Wähle „Nur Menschen“ oder „Mit KI“. Freie KI-Figuren können nach der angezeigten Wartezeit einspringen, standardmäßig nach zehn Sekunden. Mit „Wer kommt zum 2 gegen 2?“ kannst du im Welt- oder Regionschat Interessenten suchen. Melde dich anschließend selbst an. Das Duo gilt nur für die Runde. Übungsduelle und Gilden findest du über das Gruppensymbol.',
  '',
  '## Kampfakademie',
  '',
  'Öffne die Krone und wähle Training. Starte im Freien zu Fuß und außerhalb eines Kampfes. Bei einer Sperre siehst du den Grund direkt beim Start. Während des Kampfes läuft die Restzeit mit. Lass die Ansicht offen, die Startmöglichkeiten erscheinen von selbst. Im Unterricht kannst du dir eine Aktion vorführen lassen und sie anschließend mit einer Leihfigur über das Buch oder die Leiste selbst auslösen. Reise und Tarnung werden nur vorgeführt.',
  '',
  'Für einen Vergleich wählst du unter Frei üben zuerst Variante A, eine Waffe und ein Ziel. Beende die Übung, kopiere A nach B und ändere etwa die Spezialisierung. Bleibe für beide Versuche gleich lange am selben Ziel. Die Auswertung zeigt unter anderem die ersten fünf Sekunden, wirksame Heilung und Manaverbrauch. Beide Ergebnisse bleiben bis zum Neuladen im Spieltab.',
  '',
  'Sparring bietet einen einstellbaren KI-Gegner. Im Übungsduell können zwei bis acht Figuren antreten. Für eine Herausforderung kannst du eine passende Leihfigur wählen. Die sieben Abzeichen bleiben erhalten. Training kostet keine Vorräte und hat keinen Einfluss auf Rang, Beute oder Erfahrung. Für das reguläre Waffentraining bleiben die öffentlichen Übungsbahnen bei Lichtfurt geöffnet.',
  '',
  'Für eine Proberunde allein oder mit Freunden öffnest du Training → Übungsduell. Wähle den Kampfplatz, dann Zwei Seiten. Lade zuerst die gewünschten Mitspieler ein. Unter Gast-KI wählst du die Stärke und füllst für 1 vs 1, 2 vs 2 oder 4 vs 4 auf. Alternativ wählst du eine Spezialisierung und fügst sie gezielt bei Blau oder Rot hinzu. Die Stärke gilt jeweils für neu hinzugefügte Figuren. Entfernen gibt einen Platz wieder frei. Wähle Duell starten, sobald alle bereit sind.',
  '',
  'Gast-KI gibt es auch bei Jeder gegen jeden. Sie existiert nur für die Runde. Die Revanche verwendet dieselben Rollen und Stärken. Die Gäste brauchen keinen Platz in der offenen Welt.',
  '',
  '## Spezialisierung, Meisterschaft und Übungsplatz',
  '',
  'Öffne **Stern → Spezialisierung** oder **Charakter → Spezialisierung**. Die goldene Zahl am Stern zeigt freie Punkte. Wähle eine Vorlage oder tippe auf eine Stufe. Die Symbole zeigen die Boni der einzelnen Aktionen. Erst nach Bestätigung gilt die neue Verteilung. Ab Rang 10 einer Kampffertigkeit kannst du bis zu drei Wege kombinieren. Ab Rang 10 zählt dein höchster erreichter Rang in Magie, Nahkampf oder Fernkampf. Wir runden ihn auf das nächste Vielfache von fünf auf. Magie 78 ergibt 80 Spezialisierungspunkte. Ab Rang 81 erhältst du 85, ab Rang 96 alle 100. Die Übersicht zeigt die nächste Schwelle. Jede Gruppe hat ein eigenes Limit. Die Punkte der Gruppen werden nicht addiert. Für jeden Weg brauchst du mindestens zehn Punkte. Die Boni bei 10, 25, 50, 75 und 100 setzen die passende Waffe voraus. Für die Boni wird der aktuelle Rang dieser Waffe genauso aufgerundet. Mit 100 Punkten auf einem Weg wirkt der letzte Bonus ab Rang 96. Die fünf Kernaktionen lernst du weiterhin einzeln. Alrik unterrichtet auch Funkenstoß, Aderstich, Lichtlanze, Blutmal, Eissplitter, Blutschleier, Sturmschritt und Bluternte.',
  '',
  'Über **KI-Beratung** bei einem Lehrer erhältst du einen persönlichen Vorschlag. Er ändert nur den Entwurf. Probiere den Entwurf bei Alrik, Garrik oder Elara in Lichtfurt mit einer Kopie deiner Figur aus. Das kostet weder Vorräte noch Ligapunkte. Freie Punkte kannst du außerhalb von Kampf und Warteschlange ohne Lehrer kostenlos vergeben. Um Punkte zurückzunehmen, starte die Meisterprüfung in einer Schutzzone. Gewinnen musst du gegen ein ruhendes Ziel, ein bewegliches Ziel und einen Übungspartner. Setze dabei mindestens eine, zwei und zuletzt drei verschiedene Kernaktionen des Prüfungswegs ein. Bis du nach sechs Stunden bestätigst, gilt deine alte Wahl. Du zahlst dann 20 Gold pro freigeschaltetem Punkt. Innerhalb von 72 Stunden nach einem Wechsel verdoppelt sich der Preis. Abbrechen ist kostenlos.',
  '',
  '## Kampf und Steuerung',
  '',
  'Feuerwand, Eisfläche, Eisregen, Windwirbel und Meteoritenschauer breiten sich vom Zielpunkt nach außen aus. Der leuchtende Rand zeigt, wo der erste Impuls gerade ankommt. In der Mitte trifft er sofort, außen etwas später. Betrittst du das Feld erneut, löst du keinen weiteren Starttreffer aus. Die Tabellen nennen die Standardwerte. Maßgeblich sind die Einstellungen deiner Welt im Zauberbuch.',
  '',
  '**Zauber unterbrechen** · Unter der Lebensleiste einer sichtbaren Figur erkennst du am Namen, am goldenen Balken und an der Restzeit, wie lange sie noch vorbereitet. Ein getarnter Schütze bleibt verborgen, bis du ihn entdeckst. Normale Treffer stoppen keine Vorbereitung. Schockschlag, Bodenbrecher und Störschuss können jede Vorbereitung abbrechen. Ansturm, Schildstoß, Schnellschuss, Erschütterungsschuss und Donnerkeil stören nur Aktionen mit ◆, etwa Heilung oder Meisterschuss. Die beiden Betäubungen wirken sofort. Beim Störschuss startet der Pfeil sofort, muss aber rechtzeitig treffen. ◆ gilt für Heilung, Lichtgebet, Chor des Lebens, Durchatmen, Blutrausch, Banner der Standhaftigkeit, Dauerbeschuss, Meisterschuss und Deckungsfeuer. Die übrigen Vorbereitungen tragen ✦. Für eine Störung der Konzentration muss der Treffer vor der Auslösung Leben kosten. Auch angekündigte Schockangriffe und Beben von Monstern können die Konzentration brechen. Willenskraft schützt zwei Sekunden vor diesen Störungen und Betäubung. Störschuss sperrt weiterhin zwei Sekunden lang Spezialfähigkeiten. Bewegung beendet den Meisterschuss. Ein normaler Treffer kann den Schattenmantel aufheben, ohne das Zielen abzubrechen. Heilung dauert 1,5 Sekunden, mit Licht ab 75 Punkten 1,42 Sekunden. Chor des Lebens braucht je nach Heilstärke 1,75 bis 2,50 Sekunden, Lichtgebet 1,85 bis 2,60 Sekunden. Frostlanze, Mondschutz und Sternenwall wirken sofort. Auch Lebensstrom startet sofort und heilt dann schrittweise.',
  '',
  '**Waffenwahl in der Liga** · Wechsle deine Waffe während der 15 Sekunden in der Startbox. Sobald sich das Gitter öffnet, bleibst du bis zum Rundenende im Kampf. Auch hinter Deckung kannst du die Waffe dann nicht mehr wechseln.',
  '',
  '**Seitlich ausweichen** · Lauf während des Flugs quer zur Schusslinie. Bei einem gezielten Geschoss können so bis zu 20 % der sonst sicheren Treffer vorbeigehen. Je größer der Abstand und je langsamer das Geschoss, desto mehr bringt dir der Querweg. Bis 2 m gibt es keinen Bonus. Geradeaus vor oder zurück zu laufen bringt diesen Vorteil nicht. Deckung kann den Treffer ganz verhindern. Verlasse bei Flächenangriffen den Wirkungsbereich. Das gilt in der Arena und in der freien Welt auch gegen Monster.',
  '',
  'Der automatische Standardangriff hilft nur gegen Gegner, die dich angreifen oder mit denen du bereits kämpfst. Eine Auswahl allein startet keinen Angriff. Im Nahkampf hast du 160° Angriffswinkel, volle Reichweite und 90 % Tempo. Stab, Bogen und Armbrust nutzen 90°, drei Viertel der Reichweite und 75 % Tempo im Stand oder 50 % in Bewegung. Beim Wechsel auf einen anderen Gegner brauchen sie 0,7 Sekunden zum Zielen. Manuell kannst du mit vollem Tempo, 180° und voller Reichweite angreifen. Die Automatik kostet wie gewohnt Mana oder Ausdauer und pausiert beim Sprinten und in Tarnung. Unter Einstellungen → Spiel & Figur kannst du sie abschalten.',
  '',
  'Auf dem Bildschirm liegt der große Standardangriff unten rechts. Links daneben liegt der Sprung. Darüber stehen die drei Spezialangriffe in einer Reihe. Tippe auf eine beliebige Stelle im jeweiligen Feld. Außerhalb des Kampfes kann die große Taste eine passende Aktion in der Nähe anbieten.',
  '',
  'Mit **Sprung** links neben dem Angriff oder einem kurzen Druck auf **Shift** (auch **# / Bild ↑**) springst du zu Fuß für 7 Ausdauer. Nach einer Sekunde ist der Sprung wieder bereit. Halte die Richtung beim Absprung am Ufer. An steilen Hängen kletterst du automatisch. Beim Angriff von oben erhöht jeder halbe Meter Geländevorsprung die direkte Trefferchance um einen Prozentpunkt, bis zu fünf Punkte zusätzlich und höchstens 98 % insgesamt.',
  '',
  'Kurzmeldungen und Ankündigungen erscheinen am Chat. Auch eingeklappt zeigt er neue Hinweise an. Im Reiter **System** kannst du Servermeldungen nachlesen.',
  '',
  'Die Tasten entsprechen der Standardbelegung. Die Tasten **1, 2, 3** lösen die Spezialangriffe aus. Über **0** oder im Rucksack belegst du die acht Aktionsplätze für diese Figur. Drücke **Alt + 1** bis **Alt + 3** und **4** bis **8** für diese Plätze. **O → PC-Tastatur** bietet die klassische Belegung. Die Leertaste greift immer mit der gewählten Waffe an. Unter **B** zeigt das Zauberbuch, welche Zutaten fehlen. Mit der großen Aktionstaste erhältst du Glutharz am Baum, Mondsplitter an einer Eisenader und Flusstau beim Angeln. Sammle violettes Sternkraut mit **E**.',
  '',
)
table(
  'Spezialangriffe',
  ['Waffe', 'Taste', 'Angriff', 'Rang', 'Schaden gegen Monster', 'PvP-Angriffsbonus vor Begrenzung', 'Einsatz', 'Dauer', 'Pause', 'Effekt'],
  Object.entries(techniques).flatMap(([k, list]) =>
    list.map((t, i) => [
      skills[k],
      keys[i],
      t.name,
      thresholds[i],
      Math.round(t.factor * 100) + ' %',
      ['guard', 'riposte'].includes(t.effect) ? '–' : '+' + number((offensiveBonus(t) - 1) * 100) + ' %',
      costText(k, t),
      (t.ms / 1000).toFixed(2).replace('.', ',') + ' s',
      t.seconds + ' s',
      effectText[t.effect] +
        (' · ' + techniqueRange(k, t).toLocaleString('de-DE') + ' m') +
        ' · ' +
        shapeText(t),
    ]),
  ),
)
out.push(
  'Im PvP zählt bei Waffen die gesamte Angriffsdauer. Offensive Spezialangriffe erhalten einen Schadensbonus. Ein Waffentreffer kostet vor der Abwehr höchstens 35 % des maximalen Lebens. Mit Bogen und Armbrust gegen Spieler triffst du härter, wenn du vor dem Schuss eine Viertelsekunde stillstehst. Beim Schießen bewegst du dich kurz langsamer.',
  '',
  'Direkte Buchzauber profitieren gegen Monster von Magie, Magiekunde und der Qualität des Stabs. Flächentreffer aus dem Buch treffen weitere Monster mit 75 % des Schadens. Das gilt auch für Supernova. Bei Eisblüte sind es 50 %. Felder behalten ihren Schaden pro Impuls.',
  '',
  'Im PvP verursacht jeder direkte Zauber höchstens 35 % des maximalen Lebens vor Abwehr. Direkte Magie einschließlich der Stabangriffe verliert zwischen 5 und 11 m bis zu 9 % Schaden. Nur direkte Buchzauber geben bei einem gültigen Spielertreffer die Hälfte der Manakosten oberhalb von 5 Mana zurück, aufgerundet. Nach einem Spielertreffer ist für 8 Sekunden die eigene Sofortheilung auf 21 plus 12 % des maximalen Lebens begrenzt. Wer in diesem Zeitraum **Heilung** auf sich wirkt, löst 9 statt 4 Sekunden Abklingzeit aus.',
  '',
  'Grundreichweiten bei freier Sicht · Zauberstab ' +
    weapons.magic.range +
    ' m, Bogen ' +
    weapons.archery.range +
    ' m, Armbrust ' +
    weapons.crossbow.range +
    ' m. Tippe den gewünschten Gegner direkt an. Weltbosse können allein oder im Team bekämpft werden.',
  '',
  'Das erste Weltenbeben trifft frühestens 10 Sekunden nach Kampfbeginn. Zwischen zwei Einschlägen liegen 12 bis 16 Sekunden. Du hast jeweils 2,2 Sekunden Zeit, den markierten Bereich zu verlassen. Ein Nahkämpfer, der den Boss bindet, schwächt das Beben um 30 %.',
  '',
  'Rufe im Weltchat zum Kampf auf, etwa mit „Wer kommt mit zum Wurzelkönig?“. Ein vorbereitetes KI-Team kann sich melden. Bietet eine einzelne KI Hilfe an, tippe auf ihren Namen im Chat und lade sie ein. Wenn keine KI helfen kann, siehst du einen persönlichen Hinweis.',
  '',
  'Pfeile, Bolzen, Stabgeschosse und offensive Geschosszauber wirken beim Einschlag. Kosten und Abklingzeit beginnen beim Auslösen. Monster bleiben zunächst bei ihrem Ziel. Bei normalen Gegnern sind es drei Sekunden, bei Champions und Dungeonbossen fünf, bei Weltbossen sechs. Danach können Nahkämpfer eine Verfolgung abfangen oder wiederholt starke Treffer die Aufmerksamkeit umlenken. Brennen und Blutungen lenken ein Monster mit gültigem Ziel nicht ab. Hat sein Opfer höchstens 30 % Leben und ist in Schlagweite, bleibt es besonders hartnäckig. Mit Verspotten kannst du sofort eingreifen. Wer von einer Straße aus angreift, muss mit Verfolgung rechnen. Unsichtbarkeit, Schutzgebiete und versperrte Sicht unterbrechen die Verfolgung.',
  '',
  'Die Werte beziehen sich auf den normalen Treffer gegen ein Monster. Gegen andere Figuren sind Schaden und Verlangsamung begrenzt. Ein Waffenwechsel behält die Pause auf dem jeweiligen Platz. Ein Grundangriff kostet mit Rapier oder Fäusten 3 Ausdauer, mit der Klinge 4,5, mit den übrigen Nahkampf- und Schusswaffen 5. Der Grundangriff mit dem Zauberstab kostet nur 5 Mana. Lege im Zauberbuch oder im Rucksack den Stab an, um gelernte Sprüche zu wirken. Du hast immer einen einfachen Stab dabei. Für jeden Spezialschuss reicht ein Pfeil, auch für die Salve. Die drei Stabtechniken kosten je ein Sternkraut. Waffen im Nahkampf halten 60 Spezialangriffe. Schmieden und Marktstände reparieren für 1 Gold pro angefangene 6 Punkte. Identische Exemplare teilen die Schärfe pro Figur. Standardangriffe und Ringen bleiben möglich.',
  '',
)
const trial = martialGuide('de')
out.push('## ' + trial.title, '', ...trial.paragraphs.flatMap(p => [p, '']))
table('Runenwerkstatt · Grundpreise vor Fertigkeitsrabatten', ['Güte','Runenstaub gewinnen','Qualität verbessern in Gold + Staub','Runenart wechseln in Gold + Staub','Einsetzen in Gold + Staub','Entnehmen in Gold + Staub'],
  grades.slice(0,5).map((grade,i)=>[grade,-fee('grind',i)[1],fee('merge',i)?.join(' + ') || '–',fee('reshape',i).join(' + '),fee('insert',i).join(' + '),fee('extract',i).join(' + ')]))
out.push('Unter [Runen in 3D](https://eichenwacht.klue.de/#runen) kannst du alle 25 Runen und acht mythische Varianten ohne Anmeldung vergleichen. Wähle zuerst ein Ausrüstungsteil und dann eine passende Rune. Mit „Leuchten auslösen“ wiederholst du die Animation ab der Güte Selten.', '')
table('Runen auf legendärer Stufe', ['Platz','Rune','Wirkung'],
  Object.values(runeItems).filter(o=>o.tier===4).map(o=>[sockets[o.slot],o.name,o.effect]))
out.push(
  '### Legendäre Waffenrunen im Kampf',
  '',
  'Der Effekt gilt für die aktive Waffe. Für eine legendäre Waffenrune brauchst du mindestens eine epische Waffe und die Werkstatt von Tharion in Goldhain. Zusatzeffekte lösen nur beim direkten Haupttreffer aus. Glut, Frost und Sturm teilen sich eine Auslösepause.',
  '',
  '| Waffenrune | Gegen Monster | Gegen andere Spieler | Pause nach Auslösung |',
  '| --- | --- | --- | --- |',
  '| Glutrune | +6 % Schaden und 20 % Brandchance | +3 % Schaden und 10 % Chance auf einen zusätzlichen Treffer von höchstens 4 Schaden | 4 s |',
  '| Frostrune | +4 % Schaden und 20 % Chance auf 1,5 s Verlangsamung. Bei Champions 0,75 s. Welt- und Dungeonbosse sind immun gegen diese Verlangsamung. | +2 % Schaden und 10 % Chance auf bis zu 0,75 s Verlangsamung | 3 s |',
  '| Sturmrune | 12 % Chance auf einen Blitz mit 40 % des Treffers als Grundschaden. Das zweite Ziel muss innerhalb von 5 m um das erste liegen und freie Sicht erlauben. | Nur in der Arena, dort 6 % Chance | 2 s |',
  '| Blutrune | 5 % Lebensentzug bei direktem Schaden | 2,5 % Lebensentzug bei direktem Schaden | – |',
  '| Spaltrune | +5 % Schaden gegen Monster | 5 % Rüstungsdurchdringung nach der PvP-Halbierung des Nennwerts von 10 % | – |',
  '',
  'Beim Wechsel der Runenart kosten legendäre Waffenrunen 500 Gold und 100 Runenstaub. Drei lose, ungeschützte legendäre Waffenrunen ergeben eine andere legendäre Waffenrune. Die Zielart darf unter den drei Zutaten nicht vorkommen. Inschriftenkunde ab Rang 25 senkt das Einsetzen auf 450 Gold und 100 Staub. Ab Rang 75 kostet das Entnehmen 200 Gold und 40 Staub.',
  '',
)
out.push('Unter **Runenwerkstatt → Runenwörter** zählt **Vorhanden** auch passende Runen im Rucksack oder auf einem anderen Stück. **Ausgerüstet** zählt die angelegten Runen ab Selten und die Rune der gezogenen Waffe. Mit **Runenwechsel und Aktivierung prüfen** vergleichst du Boni und Gebühren. Erst **Wechseln und aktivieren** führt alle Entnahmen und Einsätze zusammen aus. Ersetzte Runen bleiben dir im Rucksack erhalten.', '')
table('Runenwörter ab seltener Güte', ['Wort','Kombination','Wirkung für Selten / Episch / Legendär'],
  words.map(o=>[o.name,o.kinds.map(k=>runeKinds[k].name).join(' · '),wordDetail(o)]))
out.push('**Tastenprofile** · Tab wechselt im freien Spiel zwischen Kampf und Abenteuer. In der Empfehlung sind Q, R, F, C, G, H, T, Y und Z in beiden Profilen gleich. Die Tabellen zeigen die empfohlene Kampfbelegung. Unter **0 → Tastenbelegung** kannst du je Profil Aktionen zuweisen, Tasten tauschen oder leeren und beide Leisten bestücken. [Alle Tasten und Profile](docs/TASTATUR.md)', '')
for (const { group, intro, lesson, rows } of trial.books) {
  table(intro, ['Taste', ...trial.headers], rows.map((row,i)=>[recommendations[group][schoolIds[group][i]],...row]))
  out.push('**Übungsfolge** · ' + lesson, '')
}
table(
  'Zauber',
  ['Taste', 'Spruch', 'Magie ab', 'Erlernen', 'Mana', 'Abklingzeit', 'Verbrauch außerhalb der Liga', 'Grundwirkung im PvE', 'Gegen Spieler'],
  Object.entries(spells)
    .sort(([, a], [, b]) => a.level - b.level)
    .map(([id, s]) => [
      recommendations.magic[id],
      s.name,
      s.level,
      s.scroll ? 'Rolle · ' + s.source : s.fee != null ? s.fee + ' Gold' : 'Bei Spielbeginn',
      s.mana,
      recoverySeconds[id] + ' s',
      costs(s.cost),
      (s.range ? 'Reichweite ' + s.range + ' m · ' : '') + s.desc,
      s.duel ? s.duel.join('–') + ' vor Boni' : zonesOfMagic[id] ? 'Siehe PvP-Felder' : '–',
    ]),
)
// Use the same calculations as the server. Keep each row understandable in a single search result.
const mage = {
  ...examples.find((p) => p.stats.int === 75),
  skills: { magic: 75, evaluate: 75, tactics: 75, inscription: 75 },
  weapon: 'magic',
  equipment: { magic: 'wand2' },
  bag: { wand2: 1 },
}
const staff = armament(mage)
const example = 'Rang 75 mit ' + staff.weapon.name
const slow = (key) => pvpFrostMs[key] ? number(pvpFrostMs[key] / 1000) + ' s langsam' : '–'
const atRange = (value, range) => [5, 11].map((x) =>
  range < x ? 'außer Reichweite' : Math.round(value * duelRange({ x: 0, z: 0 }, { x, z: 0 }))).join(' / ')
const directSpells = Object.entries(spells).filter(([, s]) => s.duel)
const staffHits = techniques.magic.map((t) => {
  const lock = weaponLock(t, t.ms, staff.delay)
  const base = versusPlayer(staff.damage, staff.delay, false, lock, t) * staffPower(mage) * pvpAttack
  return { t, base }
})
out.push(
  '## Magier im PvP · Arena und Duelle', '',
  'PvP-Angriffe als Magier in der Arena bei 5 m (' + example + ', ohne Runen, mittlere Streuung, vor Abwehr und Lebensgrenze, kein kritischer Treffer). ' +
    [...staffHits.map(({ t, base }) => [t.name, Math.round(base)]),
     ...directSpells.map(([, s]) => [s.name, spellDamage(mage, s, 0, staff.weapon.tier, true)])]
      .sort((a,b) => b[1] - a[1]).map(([name,value]) => name + ' ' + value).join(' · ') +
    '. Das sind Trefferbeispiele. Für schnellen Schaden eignen sich Feuerring und Feuerkugel, für Abstand Frostlanze und Eissturm. Supernova trifft nur im Nahbereich.', '',
)
table(
  'PvP-Arena · Magierangriffe im Vergleich',
  ['Angriff', 'PvP-Regel', 'Beispielschaden vor Abwehr bei 5 / 11 m (' + example + ')', 'Mana', 'Pause', 'Kontrolle'],
  [
    ...directSpells.map(([id, s]) => [
      s.name,
      'Buch · ' + s.duel.join('–') + ' vor Boni · Vorbereitung ' + number(castTime(mage, id) / 1000) + ' s',
      atRange(spellDamage(mage, s, 0, staff.weapon.tier, true), s.range),
      s.mana + ' (Treffer erstattet ' + duelRefund(s) + ')',
      number(recoverySeconds[id]) + ' s',
      slow(id),
    ]),
    ...staffHits.map(({ t, base }) => [
      t.name,
      'Zauberstab · +' + number((offensiveBonus(t) - 1) * 100) + ' % auf zeitabhängigen Schaden vor Begrenzung',
      atRange(base, techniqueRange('magic', t)),
      attackCost(mage, 'magic', t),
      number(t.seconds) + ' s',
      slow(t.effect),
    ]),
  ],
)
out.push(
  'Im PvP steigt der Angriffswert vor Rundung und Schadensgrenzen für Waffen, Kampfkünste und Schadenszauber um 4 %. Für Bogenschüsse und Armbrustschüsse mit der Waffe sind es stattdessen 6 %, für Feuerring, Kettenblitz, Sternenfall und Meteoritenschauer 8 %. Heilung und Schaden gegen Monster bleiben gleich. Im PvP gelten für Feuerkugel, Frostlanze und andere Buchangriffe eigene Schadensspannen. Magie, Magiekunde, Intelligenz und Stabqualität bestimmen den Wert innerhalb der Spanne. Der Vergleich nutzt Grundwerte und relevante Fertigkeiten auf 75, Sternenast ohne Runen, mittlere Streuung und keinen kritischen Treffer. Er zeigt einen gelungenen Haupttreffer vor Abwehr und Lebensgrenze. Der tatsächliche Schaden hängt auch von Schutz und Magieresistenz ab.',
  '',
  'Sternlanze, Eisblüte und Supernova haben im PvP keinen festen Faktor zum normalen Stabtreffer. Die Rate beträgt höchstens 35 und ergibt sich aus 20 plus 62,5 mal Waffenschaden geteilt durch die Grundpause in Millisekunden. Der Server multipliziert mit der tatsächlichen Aktionssperre in Sekunden und dem Angriffsbonus. Nach der Begrenzung auf 58 folgen Magierang, Entfernung, Streuung, Runen und kritische Treffer. Die Prozentwerte gegen Monster gelten hier nicht.',
  '',
  'Feuerkugel und Feuerring brauchen keine Vorbereitung, Sternenfall braucht Vorbereitung. Ab 25 aktiven Frostpunkten friert die Frostlanze ein einzelnes Ziel bei Lebensverlust sichtbar ein. Sie stoppt Bewegungen und unterbricht Aktionen für bis zu 1 s im PvP oder 1,6 s gegen normale Monster. Bosse widerstehen. Willenskraft löst das Eis. Frostlanze, Eissturm und Eisblüte bremsen an Land auf 45 % Bewegungstempo. Willenskraft verhindert die Verlangsamung, Blocken halbiert die Dauer und die Freiheitsrune kann sie weiter kürzen. Mehrere Bremsen addieren sich nicht. Für Eissturm gilt dieselbe Dauer auf Haupt- und Nebenzielen.',
  '',
)
table(
  'PvP-Felder · Magier in der Arena',
  ['PvP-Feld', 'Erster Impuls vor Abwehr (' + example + ')', 'Weitere Impulse', 'Summe bei voller Dauer', 'Kontrolle je Treffer'],
  Object.entries(zonesOfMagic).map(([id, def]) => {
    const raw = fieldDamage(mage, def, 0, true)
    const pulses = Array.from({ length: def.trigger ? 1 : def.duration }, (_, i) => fieldPvp(raw, def, i * 1000))
    return [
      spells[id].name,
      pulses[0],
      pulses.length > 1 ? (pulses.length - 1) + ' × ' + pulses[1] : 'einmalig',
      pulses.reduce((sum, damage) => sum + damage, 0),
      def.wind ? 'Rückstoß' : slow(id),
    ]
  }),
)
out.push(
  'Bei Feuerwand und Meteoritenschauer trifft der erste Impuls der Fläche besonders hart. Späteres Betreten löst ihn nicht erneut aus. Die Summe setzt voraus, dass das Ziel bei jedem Impuls in der Fläche bleibt. Eisfläche und Eisregen bremsen bei jedem Treffer. Für die Sprengfalle zählt nur die Auslösung.',
  '',
)
table(
  'Kräuter',
  ['Name', 'Fundort'],
  Object.values(herbs).map(([name, , region]) => [name, region]),
)
out.push(
  'Unterricht gibt es bei Alrik südlich des Mondbrunnens in Lichtfurt. Gold oder Schriftrolle werden einmalig verbraucht. Zum Wirken brauchst du den angelegten Zauberstab, den Rang, Mana und die genannten Zutaten.',
  '',
)
table(
  'Tränke',
  ['Name', 'Alchemie ab', 'Wirkung'],
  [
    [names.potion, 0, 'Heilt 45–120 Leben. Zehn Sekunden Abklingzeit.'],
    ...Object.values(elixirs).map((v) => [v.name, v.level, v.desc]),
  ],
)
out.push(
  'Heilung, Mana und Ausdauer wirken sofort. Die übrigen Tränke wirken je nach Alchemie 45 bis 90 Sekunden. Mehrfaches Trinken derselben Sorte während der Wirkung ist gesperrt.',
  '',
)
out.push(
  'Öffne **Charakter** über das Porträt, **F1** oder **I → Charakter & Ausrüstung**. Tippe auf einen der 15 Plätze, um passende Stücke zu sehen. Ziehe ein Symbol aus dem Vorrat auf den Platz oder wähle **Anlegen**. Unter **Details** im Rucksack gelangst du direkt zum Stück.',
  '',
  'Wähle deine Waffe vor dem Kampf über die ersten drei Plätze der unteren Leiste. Bei aktiver Kampfanzeige kannst du keine Waffe wechseln, anlegen oder ablegen. In der Wildnis endet der Kampf meist zwölf Sekunden nach der letzten Gefahr. **Alt + 1/2/3** zieht die vorbereitete Nahkampfwaffe, Fernwaffe oder den Stab. Auf dem Mac nutze **⌥**. Bei freiem Nahkampf- oder Stabplatz bleibt die Übungswaffe spielbar. Für den Fernkampf musst du einen Bogen oder eine Armbrust anlegen. Über **0** kannst du jeden Platz anders belegen.',
  '',
  'Rüstungskunde steigt beim Einstecken von Treffern mit mindestens einem Rüstungsteil. Für höhere Güten zählt zusätzlich deine beste Waffenfertigkeit. Schild, Schmuck und Umhang haben eigene Voraussetzungen. Der Server prüft Besitz, Platz und Ränge beim Anlegen und für die Wirkung.',
  '',
)
table(
  'Ausrüstung',
  ['Name', 'Platz', 'Güte', 'Wirkung', 'Voraussetzung', 'Set'],
  Object.values(gear).map((v) => [
    v.name,
    places[v.place],
    qualities[v.tier].name,
    statText(v),
    requirements(v),
    v.set?.name || '–',
  ]),
)
table(
  'Setboni',
  ['Set', 'Gemeinsam tragen', 'Bonus'],
  sets.map((s) => [s.name, s.ids.map((id) => gear[id].name).join(', '), bonusText(s.stat, s.value)]),
)
out.push(
  'Jedes Set braucht genau die genannten Stücke am Körper. Verschiedene Sets können gleichzeitig wirken. Der gesamte Schutz wird auf ganze Punkte gerundet. Ein Schild addiert je 15 Ränge Parieren einen Punkt. Mit legendärer Ausrüstung und Parieren auf Rang 90 erreichst du ohne Zauber und Tränke 30 Schutz.',
  '',
  'Der Bonus auf direkten Zauberschaden wirkt in Duellen zur Hälfte. Bei Fernwaffen im PvP wirkt der Waffenschadensbonus zusätzlich auf den Schuss. Nach einer Viertelsekunde im Stand ist dieser Zuschlag höher als beim Laufen. Das Limit von 35 % der maximalen Lebenspunkte pro Waffentreffer gilt weiterhin.',
  '',
)
out.push(
  'Der örtliche Handel führt gewöhnliche Ausrüstung. Höhere Güten stammen aus dem Handwerk bis einschließlich episch, aus Beute, aus Aufträgen oder dem Spielerhandel. Unter **I → Beutechancen** findest du die gleichen Tabellen im Spiel.',
  '',
)
table(
  'Beutechancen',
  ['Quelle', 'Mindestens ungewöhnlich', ...qualities.slice(1).map((q) => q.name)],
  Object.entries(martialRates).map(([id, row]) => [
    sourceNames[id],
    percent(totalChance(id, martialRates)),
    ...row.map((n) => (n ? percent(n) : '–')),
  ]),
)
out.push(
  'Die Tabellen zeigen die volle Chance pro Figur und Sieg, Öffnung oder Abschluss. Die Güten schließen einander aus. Die erste Zahl ist die Summe der fünf Güten. Gold, Materialien, Schriftrollen und feste Belohnungen wie das gewöhnliche Kettenhemd des Kronenwächters kommen getrennt dazu.',
  '',
  'Wer in den letzten 60 Sekunden (Weltboss 90 Sekunden) Schaden verursacht, Schaden durch das Monster erlitten oder bei anderen den Schaden genau dieses Monsters geheilt hat, erhält einen persönlichen Wurf. Das gilt auch ohne gemeinsames Team. Beim Sieg muss die Figur leben, aktiv und in derselben Welt oder Dungeoninstanz sein. Für Ausrüstung zählt der Beitrag über den laufenden Kampf. Nach 60 Sekunden ohne weiteren Beitrag verfällt er, bei Weltbossen nach 90 Sekunden. Ein Champion oder Weltboss verwendet nur seine eigene Zeile.',
  '',
  'Bei Weltbossen beträgt die Schwelle für die volle Tabellenchance 80 % geteilt durch die Anzahl aktiver Überlebender mit mindestens 2 % Beitrag. Für die Rechnung zählen mindestens vier und höchstens 16 Figuren. Bei allen anderen Gegnern gilt die volle Chance ab 20 % Beitrag. Die halbe Schwelle ergibt die halbe Chance für jede Güte. Der ausgeteilte Schaden zählt relativ zu den maximalen Lebenspunkten des Monsters. Hat das Monster sich regeneriert und dadurch insgesamt mehr Schaden erlitten, zählt diese größere Summe. Dazu kommen erlittener Schaden nach Rüstung und wirksame Heilung anderer, jeweils geteilt durch den gesamten von diesem Monster verursachten Schaden. Damit ein Kratzer allein keine volle Chance bringt, verwendet die Berechnung als Mindestwert die Lebenspunkte des Monsters, höchstens 100. Bei einem Gegner mit 1.000 Lebenspunkten, der insgesamt 200 Schaden verursacht, genügen 200 ausgeteilte, 40 erlittene oder 40 bei anderen geheilte Lebenspunkte für die volle Chance. Die Anteile addieren sich. Nach einem Serverneustart beginnt die Erfassung bei null.',
  '',
  'Gold, Materialien, Schriftrollen und feste Gegenstände werden einmal erzeugt und nach denselben Gewichten aufgeteilt. Die volle Chance entspricht einem vollen Anteil. Der Zufall verteilt unteilbare Reste. Weder der letzte Treffer noch bloße Nähe sichern einen Fund.',
  '',
  'Starke Arten sind ' +
    strongTypes.map((t) => species[t].name).join(', ') +
    '. Im leichten Startgebiet gilt für alle gewöhnlichen Gegner die erste Zeile. Im Eisenschlund verwenden starke Arten die extreme Stufe. Bei Überfällen gilt mindestens die schwere Stufe. Auf der untersten Ebene jedes Dungeons gilt für den Kronenwächter die Zeile am Kronenschatz.',
  '',
  'Für einen bezahlten Gildenbeitrag gilt die Chance eines Einzelauftrags. Jede abgeschlossene Nebenreihe gibt mindestens ein seltenes Stück. Das Finale der Hauptgeschichte gewährt einmalig eine freie Wahl (' +
    qualities[crownTier].name +
    ') über **J → Die achte Glocke → Königsgabe wählen**. Beide Enden und ältere abgeschlossene Spielstände sind berechtigt.',
  '',
  'Automatische Beute erscheint kurz über dem Chat. Epische, legendäre und mythische Funde werden mit Figur und Herkunft in der ganzen Welt angekündigt. Handwerk, Handel und zurückgegebenes Gepäck lösen keinen solchen Hinweis aus.',
  '',
)
table(
  'Bevorzugte Ausrüstung',
  ['Kreatur', 'Bevorzugte Waffenarten und Plätze'],
  Object.entries(species)
    .filter(([, v]) => v.dmg)
    .map(([type, v]) => [v.name, preferences(type)]),
)
out.push(
  bossRecoveryHint,
  '',
  bossFocusHint,
  '',
  'Bei der normalen Auswahl nach Kreatur für ungewöhnliche bis legendäre Ausrüstung wählt der Server zu ' +
    Math.round(100 * focusChance) +
    ' % aus der passenden Zeile, sonst gleichverteilt aus allen 18 Arten. Für die Wahrscheinlichkeit eines bestimmten Stücks multiplizierst du die Chance seiner Güte mit dem Anteil seiner Art. Beim Eiswyvern in der höchsten Gefahrenstufe beträgt die Chance auf einen Frostwacht-Helm rund 0,344 % pro Sieg (2 % × (0,60 / 4 + 0,40 / 18)).',
  '',
)
table(
  'Mythische Siegelringe',
  ['Weltboss', 'Art', 'Ring', 'Zusätzliche Wirkung'],
  Object.entries(bosses).map(([type, title]) => [
    title,
    species[type].name,
    gear[relicId(type)].name,
    gear[relicId(type)].power,
  ]),
)
out.push(
  'Nur der genannte Weltboss kann den jeweiligen Ring fallen lassen. Bei Taron in Goldhain kannst du jeden Ring gezielt für 100 Bossmarken wählen. Ein Ring benötigt Magieresistenz 85, erhöht den Waffenschaden um 5 % und verleiht genau eine besondere Wirkung. Die Ringe gehören keinem Set an. Auf der Rangliste zählt ein Ring wie ein legendäres Stück.',
  '',
)
table(
  'Reittiere',
  ['Art', 'Gebiet', 'Zähmen ab', 'Reiten ab', 'Fährtenlesen ab', 'Futter', 'Tiere in freier Wildbahn', 'Tempo ohne Boni', 'Ausdauerverbrauch im Sprint'],
  Object.entries(mounts).map(([id, v]) => [
    v.name,
    habitat(id),
    v.need,
    v.ride,
    v.track,
    v.amount + ' × ' + names[v.food],
    v.spots,
    Math.round(v.pace * 100) + ' %',
    Math.round(100 * (v.sprint ?? 1)) + ' %',
  ]),
)
out.push(
  `**${skywing.name}** · Um Mitternacht (Berliner Zeit) erhalten die führende Figur der Weltrangliste und die Figur mit der besten persönlichen Arena-Saisonwertung aus 1v1, 2v2 und 4v4 je eine Leihgabe für den Tag. KI und Admins sind ausgenommen. Ein Doppelsieg gibt einen Drachen für beide Erfolge. Dauerhafte Zuweisungen bleiben unabhängig davon erhalten. Wähle im Stall Aufsteigen. Die Sprungtaste wird zu Abheben. Du brauchst ${launchMs/1000} Sekunden Ruhe auf freiem, trockenem Boden. Im Vorwärtsflug schaust du zum Steigen nach oben und zum Sinken nach unten. Beim Schweben kannst du dich frei umsehen. Hoch und Runter oder Bild auf und Bild ab steuern unabhängig vom Blick die Flughöhe bis ${maxFlight} m. Flugtempo ${flightSpeed} m/s. Der Drache steigt vor Baumstämmen und Dächern bei Bedarf automatisch und kehrt danach auf die gewählte Höhe zurück. Die Dachform bestimmt die nötige Höhe. ↑ Dach kündigt den Überflug an. Landung gesperrt bezieht sich nur auf die Stelle direkt unter dir. Beim Sinken auf ${Math.round(landingHeight*100)} cm über freiem, trockenem Boden landest du automatisch. Während des Fluges ist der Kampf gesperrt.`,
  '',
  'Im Moor ziehen Nebelbänke auf, im Norden schneit es und in der Kupfersteppe rollen Steppenläufer im Wind. Dichter Nebel begrenzt die Sicht am Tag auf 16 m. Auch Gegner und KI-Abenteurer sehen weniger. Der Pfeil zeigt, wohin der Wind weht. Mit Rückenwind näherst du dich unauffälliger. Bei Gegenwind entdecken dich Monster und Wachen früher.',
  '',
  '**Skills → Tierfährte lesen** zeigt die Tierarten und nötigen Ränge. Die Tiere wechseln ihre Weide. Bei Erfolg führt der erste Hinweis zu einer älteren Spur. Gehe den Abdrücken nach und halte auf den letzten Metern selbst Ausschau. Mit Übung werden sie deutlicher und dichter. Du kannst jedes Tier auch ohne Fährte entdecken. Für die Begleiter Nebelschweif und Sternhirsch brauchst du zum Spurenlesen Rang 50 bzw. 60 und zum Zähmen Rang 60 bzw. 70. Der Nebelschweif verlangsamt bis zu drei Gegner für 3–4 Sekunden. Der Sternhirsch heilt je nach Stufe 10–20 Leben.',
  '',
  'Unter Heim und Tiere wählst du für jedes gerufene Tier einen Modus. Defensiv schützt es dich bis 6 m, unterstützend folgt es deinem letzten Treffer bis 18 m. Friedlich greift es nie an. Die Pfote kennzeichnet seine Treffer. Jede Tierart hat eine eigene Spezialfähigkeit mit 10 Sekunden Wartezeit. [Alle neun Fähigkeiten und Kampfregeln](docs/BEGLEITER.md)',
  '',
  'Nach einem Fehlschlag schonen dein Autoangriff und dein Begleiter das Tier zwölf Sekunden lang. Du kannst dich weiterhin manuell verteidigen. Andere Gegner bleiben Ziele für den automatischen Angriff.',
  '',
  'Das erste Pferd setzt keine Reitpraxis voraus. Nähere dich mit dem Futter und wähle die Pfotentaste. Wähle dein Pferd unter **Heim & Tiere → Tiere** und steige danach mit **V** auf oder ab. **Umschalt** oder der äußere Rand des Steuerknüppels beschleunigt dich zu Fuß um 56 %, im Sattel um 32 %.',
  '',
)
out.push(
  '### Kampfvorrat auffüllen',
  '',
  'Öffne **C → Kampfvorrat auffüllen**, wähle Schule und 10, 20 oder 30 Minuten. Prüfe Mengen, Ersatzpflanze und fehlende Zutaten. Die Empfehlung nutzt den bisherigen Verbrauch oder einen Startwert. Ein Ansatz dauert 0,6 Sekunden. Du siehst Bestand, Ziel, Fertigkeit und Übung. Bewegung, Kampf oder Abbruch beenden die Serie. Fertige Ansätze bleiben erhalten.',
  '',
  'Die Zahl am Zauber oder an der Kunst zählt vollständige Anwendungen aus Beutel und Rucksack. Mana, Ausdauer und Abklingzeit gelten zusätzlich. Die vier neuen Alchemierezepte sind ab Rang 0 verfügbar. Vier Mengen stehen für die Ausbeute auf Rang 0 / 25 / 60 / 90, jeweils ab Freischaltung.',
  '',
  'Champions teilen 363–1.182 Gold und ein gebundenes Versorgungspaket nach Beuteanteilen. Teilansprüche bleiben erhalten. Weltbosse teilen 4.063–6.563 Gold. Der gemeinsame Goldbetrag entspricht jeweils einem Viertel der maximalen Lebenspunkte, aufgerundet.',
  '',
)
table(
  'Rezepte unter C',
  ['Grundmenge', 'Herstellung', 'Fertigkeit', 'Rang ab', 'Material'],
  Object.entries(recipes).map(([key, r]) => [
    r.batches?.join(' / ') || (r.martial ? [0,1,2,3].map(i => Math.max(4, r.qty+i)).join(' / ') : r.qty || 1),
    names[key],
    skills[r.skill],
    r.level || 0,
    costs(r.cost),
  ]),
)
table(
  'Städte',
  ['Ort', 'Art', 'X', 'Z', 'Geschützter Kern', 'Weitere Viertel'],
  settlements.map((t) => [
    t.name,
    t.role,
    t.x,
    t.z,
    t.r + ' m',
    wards
      .filter((w) => w.name === t.name)
      .map((w) => w.quarter)
      .join(', ') || '–',
  ]),
)
const coordinates = (p) => [p.x, p.z].map((n) => n.toFixed(1).replace('.', ',')).join(' / ')
table(
  'Plätze und Marktstände',
  ['Ort', 'Marktplatz', 'Marktstand', 'Rathausplatz'],
  settlements.map((t, i) => [
    t.name,
    coordinates(t),
    coordinates(traders[i].market),
    coordinates(plazas.find((s) => s.kind === 'council' && s.city === i)),
  ]),
)
out.push(
  'Auf der Karte (**M** oder Minikarte antippen) erkennst du Gassen an den hellen Wegen zwischen den Dächern. Dunkle Steinlinien mit hellem Kern zeigen die Stadtmauer. Die Lücken zwischen den Pfeilern sind offen. Schmale braune Linien markieren Gartenzäune. Zoome in der 3D-Ansicht für die Gartentore näher heran.',
  '',
)
const side = g => g.horizontal ? (g.z < 0 ? 'Norden' : 'Süden') : (g.x < 0 ? 'Westen' : 'Osten')
table(
  'Stadttore in Lichtfurt',
  ['Seite', 'Kutschentor bei X / Z', 'Fußpforten bei X / Z'],
  ['Norden', 'Osten', 'Süden', 'Westen'].map(direction => {
    const gates = gateways.filter(g => side(g) === direction)
    return [direction, ...[true, false].map(wide =>
      gates.filter(g => (g.width >= 5) === wide).map(coordinates).join(' · '))]
  }),
)
out.push(
  'Die roten Zielpunkte auf der Karte markieren die Übungsbahnen. Vom Markt durch das breite Nordtor und dann links kommst du zu Garrik. Hinter seiner Übungsbahn führt der Weg weiter nach Norden zu Elara. Am Südtor führt die Straße westlich am Eingang der Aschengruft vorbei.',
  '',
)
table(
  'Übungsplätze vor dem Nordtor',
  ['Unterricht', 'Lehrkraft bei X / Z', 'Ziel bei X / Z', 'Bahnlänge'],
  practiceTargets.map((target, i) => {
    const teacher = instructors.find(n => n.group === target.group)
    return [teacher.job, teacher.name + ' · ' + coordinates(teacher),
      target.name + ' · ' + coordinates(target), ranges[i].length + ' m']
  }),
)
table(
  'Rathäuser und Ortsaufträge',
  ['Ort', 'Rathaus bei X / Z', 'Am Ratstisch', 'Erster Auftrag', 'Zweiter Auftrag'],
  mayors.map(n => [n.city, coordinates(n.hall), n.name, ...n.tasks.map(t => t.title)]),
)
out.push(
  'Mit **E** oder per Antippen eintreten. Nimm den Auftrag am Ratstisch an. Gehe draußen in der angegebenen Reihenfolge an die markierten Ziele heran. Das Auftragsbuch zeigt, was noch fehlt. Bring die geforderten Waren zur Abgabe ins selbe Rathaus mit. Jeder Ortsauftrag bringt einmalig Gold und 3 Karma.',
  '',
)
table(
  'Poststellen und Häfen',
  ['Haltestelle', 'Schalter bei X / Z', 'Direkte Ziele'],
  venues
    .filter((o) => ['post', 'port'].includes(o.kind))
    .map((o) => [
      (o.kind === 'post' ? 'Post · ' : 'Hafen · ') +
        (o.kind === 'post' ? settlements : ports)[o.station].name,
      coordinates(o),
      lines
        .filter((l) => l.kind === o.kind && l.from === o.station)
        .map((l) => l.name)
        .join(', '),
    ]),
)
table(
  'Reisezeiten in beiden Richtungen',
  ['Linie', 'Zwischen', 'Und', 'Fahrpreis', 'Dauer', 'Takt'],
  lines
    .filter((l) => l.from < l.to)
    .map((l) => [
      l.kind === 'post' ? 'Postkutsche' : 'Küstensegler',
      (l.kind === 'post' ? settlements : ports)[l.from].name,
      l.name,
      l.fare + ' Gold',
      l.duration / 1000 + ' s',
      l.kind === 'post' ? '72 s' : '96 s',
    ]),
)
out.push(
  'Am Schalter zeigt die Linienkarte deinen Standort in Türkis. Tippe auf ein direktes Ziel oder eine Zeile im Fahrplan. Die Strecke leuchtet golden. Prüfe Richtung, Länge, Fahrzeit, Preis und die verbleibende Zeit. Erst **Einsteigen** bucht die Fahrt. Deine Erkundungskarte bleibt beim Vergleichen unverändert. Der Einstieg ist in den letzten 24 Sekunden vor der Kutschfahrt oder 32 Sekunden vor der Schiffsreise möglich. Die Fahrtdauer zählt ab Abfahrt.',
  '',
)
table(
  'Geschäfte in den Orten',
  ['Ort', 'Bäckerei', 'Fischhandel', 'Schmiede', 'Wirtshaus'],
  settlements.map((t, i) => [
    t.name,
    ...['baker', 'fish', 'forge', 'inn'].map((kind) =>
      coordinates(venues.find((o) => o.kind === kind && o.station === i && o.harbor === undefined)),
    ),
  ]),
)
table(
  'Sortiment der Fachgeschäfte',
  ['Geschäft', 'Ankauf und Verkauf'],
  Object.values(trades)
    .filter((t) => t[2].length)
    .map(([title, , items]) => [title, items.map((k) => names[k]).join(', ')]),
)
table(
  'Gesprächspartner',
  ['Stadt', 'Am Stadtplatz', 'Am Markt'],
  settlements.map((t) => {
    const contact = (n) => n.name + ' · ' + n.job
    return [
      t.name,
      patrons
        .filter((n) => n.city === t.name)
        .map(contact)
        .join(', ') || '–',
      contact(traders.find((n) => n.city === t.name)),
    ]
  }),
)
out.push(
  'Im Kronensaal von Schloss Abendrot im Nordwesten von Goldhain findest du ' +
    court.map((n) => n.name + ' (' + n.job + ')').join(', ') +
    '. **E** öffnet das Kapitel und den Zugang zum freien Gespräch.',
  '',
  'Wähle in der Nähe mit E oder am Stand „Mit … reden“. Freie Nachrichten und bis zu sechs Gesprächsrunden gehen mit Spielkontext an den KI-Dienst. Bei Alrik gehören der Magierang und die bekannten Sprüche dazu. Bitte gib keine privaten Daten ein. Über „Verlauf löschen“ entfernst du die Erinnerung für diese Figur und Person aus der aktuellen Welt.',
  '',
)
table(
  'Die achte Glocke',
  ['Kapitel', 'Nächstes Ziel', 'Material', 'Belohnung'],
  chapters.flatMap((step, i) =>
    (step.paths || [step]).map((c, k) => [
      String(i + 1) + (step.paths ? (k ? ' B' : ' A') : '') + ' · ' + c.title,
      c.goal,
      costs(c.cost || {}) || '–',
      (costs(c.reward || {}) || '–') + (i === chapters.length - 1 ? ' und Kronenornat mit Titel' : ''),
    ]),
  ),
)
out.push(
  'Die Einladung des Königs liegt automatisch bereit. In Lichtfurt führt die goldene Raute zur Post. Eine Freifahrt bringt dich nach Goldhain. Gehe zum Schloss im Nordwesten und im Saal zu Aldren. Die goldene Weganzeige öffnet das Kapitel, J das Auftragsbuch. Die Buchstaben A und B stehen für alternative Wege. Die vier kürzeren Auftragsreihen sind freiwillig.',
  '',
  'Die Jagd zählt nur während des aktiven Kapitels. Bleibe mit dem richtigen Gegner im goldenen Kreis. Teammitglieder können dir bis 18 m Entfernung helfen. Bestätige den Abschluss im Jagdgebiet oder auf der jeweiligen Dungeon-Ebene. Läden musst du betreten.',
  '',
)
table(
  'Schneidereien',
  ['Laden', 'X / Z', 'Kleidung und Preis'],
  boutiques.map((o) => [
    o.title,
    o.x + ' / ' + o.z,
    o.stock.map((i) => outfits[i].name + ' · ' + outfits[i].price + ' Gold').join(', '),
  ]),
)
table(
  'Hausbau',
  ['Plan', 'Betten', 'Ränge', 'Gesamtkosten'],
  blueprints.map((h) => [
    h.name,
    h.beds,
    Object.entries(h.skills)
      .map(([k, n]) => skills[k] + ' ' + n)
      .join(', '),
    costs(h.cost),
  ]),
)
out.push(
  `Jede Figur darf höchstens ${maxHomes} Häuser besitzen und eigene Häuser mit leerer Truhe wieder entfernen. Der Zustand wird in Prozent angezeigt und sinkt unbesucht langsam um 25 % pro Woche.`,
  '',
)
table(
  'Private Boote',
  ['Boot', 'Plätze', 'Tempo', 'Sprint', 'Haltbarkeit', 'Ränge', 'Material'],
  boatPlans.map((b) => [
    b.name,
    b.seats === 1 ? '1 (Solo)' : b.seats + ' (Team)',
    b.speed.toLocaleString('de-DE') + ' m/s',
    b.sprint.toLocaleString('de-DE') + ' m/s',
    b.hp,
    Object.entries(b.skills)
      .map(([k, n]) => skills[k] + ' ' + n)
      .join(', '),
    costs(b.cost),
  ]),
)
out.push(
  `Unter **Heim & Tiere → Boote** kannst du Boote bauen und verwalten. Brücken öffnen sich bei der Anfahrt und schließen sich nach der Durchfahrt automatisch. Jede Figur darf höchstens ${maxBoats} Boote besitzen, Segel in ${sailColors.length} Farben und ${sailPatterns.length} Mustern gestalten, Schäden mit Holz reparieren und Boote wieder entfernen. Ungenutzte Boote verrotten langsam um 10 % pro Woche und können nicht angegriffen werden. Vom Boot aus sind nur Fernkampf und Magie erlaubt. Feuerangriffe können ein bemanntes Boot entzünden; mit **E** oder Frostzaubern wird das Feuer gelöscht.`,
  '',
)
table(
  'Einrichtung',
  ['Möbel', 'Verbrauch je Stück'],
  Object.values(furniture).map((f) => [f.name, costs(f.cost)]),
)
out.push(
  'Über H verwaltest du Berechtigungen und Einrichtung. Unter „Möbel verschieben“ ziehst du einzelne Möbel mit Maus oder Finger an einen neuen Platz. „Drehen“ ändert die Ausrichtung um 90 Grad. Eine Erweiterung verbraucht nur die Differenz der Baukosten. Pro sieben Tagen ohne Besuch verfällt das Haus um eine Stufe. Die vierte sperrt den Zutritt. Die Reparatur einer Stufe am Haus kostet 32 Holz und 12 Eisenerz.',
  '',
)
table(
  'Gilden unter F3',
  ['Rangnummer', 'Rang', 'Zusätzliche Rechte'],
  guildRanks
    .slice(1)
    .map((name, i) => [
      i + 1,
      name,
      [
        'Gildenchat, Hauszugang, Einzelheilung, Gepäckrettung und gegenseitiger PvP-Schutz',
        'Anschlagbrett pflegen und Gildenhaus reparieren',
        'Einladen, über Bewerbungen entscheiden und Gildenaufträge starten',
        'Aufträge abbrechen, Ränge vergeben, ausschließen, Stein versetzen, Leitung übertragen, Gilde auflösen',
      ][i],
    ]),
)
out.push(
  'Mitglieder haben über den Gildenstein automatisch Zutritt zum Gildenhaus. Für andere Privathäuser brauchen Gäste eine eigene Berechtigung, etwa einen Ersatzschlüssel. Bitte einen KI-Abenteurer über den Team- oder Gildenchat hinein oder sprich ihn mit @Name vor der Tür an. Beim Betreten gelten die normalen Regeln für Zutritt, Gebäudezustand und Kampf.',
  '',
  `Gildenstein im eigenen Haus · ${costs(stoneCost)}. Für das Wappen stehen ${charges.length} Zeichen und ${tinctures.length} Farben zur Wahl. Nach Übergabe der Leitung wird der bisherige Meister Vogt. Unter **Meine Gilde** schlägt die Suche beim Tippen bis zu fünf Namen vor. Wähle einen Vorschlag und bestätige mit **Einladen**. Einladungen und Bewerbungen verfallen nach sieben Tagen.`,
  '',
)
table(
  'Gildenaufträge',
  [
    'Stufe',
    'Ruhm zur Freigabe',
    'Auftrag',
    'Teilziele',
    'Ruhm allein / gemeinsam',
    'Grundbetrag in Gold',
  ],
  guildOrders.map((job) => [
    job.level,
    guildThresholds[job.level - 1],
    job.title,
    Object.entries(job.goals)
      .map(([key, count]) => count + ' × ' + objectiveNames[key])
      .join(' · '),
    job.renown + ' / ' + job.renown * 1.25,
    job.gold,
  ]),
)
out.push(
  'Unter **F3 → Aufträge** startet ein Vogt oder der Gildenmeister einen Auftrag für alle Mitglieder. Erst nach einem anderen Abschluss könnt ihr denselben Auftrag wiederholen. Die Gilde erhält ab zwei beteiligten Figuren 25 % mehr Ruhm. Pro Stufe über der ersten steigt der Goldbetrag um 5 %. Ihr teilt ihn nach dem Beitrag zu den einzelnen Zielen. Die Chronik zeigt dir deinen Anteil an den letzten acht Abschlüssen. [Gildenfortschritt](README.md#gildenaufträge-und-stufen).',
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
  'Eine Lieferung kann auch eine Jagd oder einen Ortsbesuch umfassen. Beschaffe die Ware nach Annahme selbst. Gehe bei einer Erkundung bis auf sechs Meter an das Ziel heran. Gib die Ware persönlich ab. Der Goldbetrag entspricht dem Warenwert plus acht Gold mit Verband. Ein Besuch gibt stattdessen 20 Gold über Warenwert, einen Wegzuschlag ab 40 m und eine Reiserune. Eine Jagd gibt 12 Gold über Warenwert plus 16 je Ziel und zwei Verbände.',
  '',
  '### Ortsruf und regionale Aufträge',
  '',
  'Öffne nach dem Startpfad „Wer braucht Hilfe?“ im Auftragsbuch. Sprich mit der Person am goldenen Ausrufezeichen. „Etwas anderes?“ wechselt das Angebot. Bis zu fünf Aufträge sind gleichzeitig möglich, einer pro Person. Funde, Gefangene und Reisende siehst du erst nach der Annahme. Dein aktuelles Team kann mithelfen. Tippe auf das Ziel oder drücke E in seiner Nähe. Im Suchgebiet musst du dich selbst umsehen. Bring Reisende zu Fuß zurück und hilf ihnen bei Bedarf wieder auf. Bei einem grünen Haken übergibst du den Auftrag persönlich und erhältst Gold, Übung und Ortsruf. Ab 300 Ruf gibt es fünf Prozent Einkaufsrabatt, ab 750 die Ortsgeschichte und ab 1500 heroische Aufgaben bei ausreichender Erfahrung.',
  '',
  'Je Ort gelten fünf Rufstufen bei 0, 100, 300, 750 und 1500. Ab 300 erhältst du fünf Prozent Einkaufsrabatt beim örtlichen Händler, abgerundet auf ganze Goldstücke. Die Auftragsstufen erfordern 0, 25, 50, 75 oder 90 in der zugehörigen Fertigkeit. Meisterhaft erfordert zusätzlich 750 Ruf, Heroisch 1500. Nach den ersten drei heroischen Abschlüssen am UTC-Tag gilt bis zum Tageswechsel die Meisterbelohnung. Häufige leichte Wiederholungen geben weniger Karma. [Zahlen und Chancen](docs/NEBENQUESTS.md).',
  '',
  'Ab 750 Ruf findest du die Ortsgeschichte bei der zuständigen Person. Wähle im Gespräch einmalig zwischen Versorgung und Jagd. Besuche die beiden markierten Stationen und kehre zur selben Person zurück. Ein Abbruch lässt beide Wege offen. Dein Andenken erscheint im Buch, bei 1500 Ruf auch ein Ehrensiegel. Bei Handwerksaufträgen kannst du für schnelle Abgabe mehr Gold erhalten, bei Erkundungen für das Erreichen aller Ziele im Verborgenen. Der Bonus reicht bis zur Goldobergrenze der Stufe. Die Eilfrist läuft auch bei Abmeldung weiter. Du kannst den Auftrag danach regulär abgeben.',
  '',
)
out.push(
  'Bei Auftragsreihen zeigt **Zurück zu …** nach erfüllten Zielen die Kontaktperson an. Geh bis auf 2,6 m heran und wähle im Gespräch oder unter **J → Auftragsreihen** einen Weg oder schließe das Kapitel ab. Bei der Übergabe gibst du die geforderte Menge aus deinem Rucksack ab.',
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
  'Nach Kapitel eins wählst du eine der beiden Varianten von Kapitel zwei. Helle Rauten zeigen im erkundeten Gelände den Weg zum Dungeon und dort zu den gesuchten Räumen. Für den Bonus reicht ein Sieg über ein Monster im jeweiligen Dungeon während des letzten Kapitels.',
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
  'Über **E** am Portal gelangst du in den geschützten Vorraum. Hinter den alten Hallen führen Brücken und Rampen zu einem weiteren Siegel und zwei zusätzlichen Truhen je Ebene. Der Ausgang liegt im Süden. Nimm Dietriche für die Truhen mit. Die Karte unter **M** zeigt bereits erkundete Gänge und den entdeckten Ausgang. Mit **L** vergrößerst du den Sichtradius für bis zu sechs Minuten pro Fackel. Die tatsächliche Belegung kann nach Änderungen durch Admins abweichen.',
  '',
)
out.push(
  '### Verlieszellen',
  '',
  'Pro Ebene gibt es acht Zellen. Öffne ein Tor mit einem Dietrich für die ganze Gruppe. Dahinter findest du einen Schatz, gerätst in einen Hinterhalt oder kannst jemanden befreien. Lies dazu den Aushang am Eingang und sprich in der Zelle mit der vermissten Person. Jedes Gruppenmitglied mit aktivem Auftrag im Umkreis von acht Metern erhält einmal pro Ebene eine Belohnung.',
  '',
  'Auf der Karte sind geschlossene Tore orange und offene grün. Benutze **E** oder die Aktionstaste. Eine Zellentruhe benötigt keinen zweiten Dietrich und lässt sich einmal je Instanz plündern. Sie enthält 32 bis 64 Gold, ein Feuerherz und eine Reiserune. Zusätzliche Funde sind möglich.',
  '',
  'Ohne Auftrag kannst du direkt in der Zelle Hilfe anbieten. Sprich die Person anschließend erneut an. Du erhältst 50 bis 90 Gold, ein Feuerherz und zwei Dietriche. Öffnest du in einer neuen Instanz das Tor nach abgeschlossener Rettung, erwarten dich dort Wachen. Das Auftragsbuch (**J**) zeigt die Position des Tors.',
  '',
)
table(
  'Dungeon-Ebenen und Siegel',
  ['Ebene', 'Gefahr', 'Siegel bei X / Z', 'Ziel bei X / Z', 'Gegner'],
  [...floors]
    .sort((a, b) => a.grade - b.grade)
    .map((d) => [
      d.name.split(' · ')[0] + ' ' + d.floor + ' · ' + d.hall,
      d.threat + ' · ' + d.traps.length + ' Fallen · ' + d.packs.length + ' Gegner',
      d.seals.map(([x, z, name]) => name + ' ' + (x + d.x) + ' / ' + z).join(', '),
      (d.stair ? 'Abstieg ' : 'Kronenschatz ') +
        (d.x + (d.stair || d.vault)[0]) +
        ' / ' +
        (d.stair || d.vault)[1],
      [...new Set(d.packs.map(([k]) => species[k].name))].join(', '),
    ]),
)
out.push(
  'Aktiviere alle Siegel mit **E**. Sie gelten für dein Team auf dieser Ebene. Heilquellen stellen 50 % Leben, Mana und Ausdauer wieder her und gewähren 20 Sekunden Schutz. Inschriften erzählen Hintergründe und belohnen die erste Entdeckung. Meide leuchtende Kreise. Besiege am Ende den Kronenwächter oder Endboss und öffne den Kronenschatz mit einem Dietrich. Im Süden geht es wieder hinauf.',
  '',
)
table(
  'Orklager',
  ['Lager', 'X', 'Z', 'Gefahr', 'Besatzung'],
  camps.map((c) => [c.name, c.x, c.z, frontier[c.level], 'Häuptling und ' + (c.level + 1) + ' Krieger']),
)
table(
  'Feindliche Bastionen',
  ['Bastion', 'Art', 'X', 'Z', 'Gefahr', 'Bewohner'],
  bastions.map((b) => [
    b.name,
    b.kind,
    b.x,
    b.z,
    frontier[b.level],
    [...new Set(b.roster.map(([k]) => species[k].name))].join(', '),
  ]),
)
out.push(
  'Nimm einen Dietrich für die Truhe mit. Auf der Oberfläche beginnt mittlere Gefahr bei 85 m, schwere bei 210 m und extreme bei 300 m Abstand von Lichtfurt. Gefahrenstufen beziehen sich auf die regulären Gegner an ihrem Spawnpunkt. Stadtgrenzen, Dungeons und Weltereignisse haben eigene Regeln.',
  '',
)
table(
  'Geländezauber',
  ['Spruch', 'Fläche', 'Wirkung auf die Umgebung'],
  Object.entries(fieldMagic).map(([k, v]) => [
    spells[k].name,
    v.width ? v.r * 2 + ' × ' + v.width * 2 + ' m' : v.r.toLocaleString('de-DE') + ' m Radius',
    v.wind
      ? 'Wirbelt Blätter auf und reißt Kräuter aus'
      : v.heat
        ? (v.trigger ? 'Bei Auslösung · ' : '') +
          (v.duration
            ? 'Verbrennt Kräuter, entzündet Bäume und schmilzt Eis'
            : 'Entzündet Bäume und schmilzt Eis')
        : 'Löscht Brände und bildet Eis für ' +
          v.seconds +
          ' Sekunden' +
          (v.duration ? ' ab dem letzten Impuls' : ''),
  ]),
)
out.push(
  'Auf freiem Boden wirken Feuerwand, Eisfläche, Windwirbel, Sprengfalle, Eisregen und Meteoritenschauer. Die Felder bleiben am gewählten Punkt und prüfen jede Sekunde, welche Feinde im Bereich stehen. Die Sprengfalle reagiert bereits beim Betreten. Sie zerfällt nach 60 Sekunden ungenutzt. In der offenen Welt beginnt ein bloßer Blick in Richtung anderer Spieler keinen PvP-Kampf. Du kannst einen Gegner auswählen oder dich gegen Angriffe wehren. Der erste Treffer gibt pro Feld eine Übung. Für den Bonusschaden zählen Magie und die Hälfte der Magiekunde zusammen. Je 42 Punkte kommt ein Schaden pro Impuls hinzu, bei einer Falle ein Schaden je sechs Punkte.',
  '',
  '**Zielwahl für Flächenzauber** · In Arena, Duell und Spielwelt hat deine Auswahl Vorrang. Ohne gültige Auswahl zählt zuerst der letzte erreichbare Angreifer, der dich in den vergangenen zwölf Sekunden verletzt hat. Danach folgen das Ziel des automatischen Angriffs und der nächste Gegner in der schmalen Blickrichtung. Eine ungültige Auswahl löst einen kurzen Hinweis aus. Verlierst du das Ziel während der Vorbereitung, bricht der Zauber ohne Verbrauch ab. Ein ausdrücklich gewählter Bodenpunkt bleibt erhalten. Bei Weltbossen zählt schon beim ersten Flächenzauber die Breite des großen Körpers. Reichweite und freie Sicht bleiben Voraussetzung. Erst ohne gültiges Ziel entsteht die Feuerwand bis zu 3,2 m vor dir. Eisfläche, Eisregen, Windwirbel, Sprengfalle und Meteoritenschauer entstehen bis zu 3,8 m vor dir. Auch Eissturm, Feuerring und Sternenfall schlagen dann bis zu 3,8 m vor dir ein und verursachen dort Flächenschaden. Ein vorbeilaufender Gegner lenkt einen begonnenen Zauber nicht um. Feuer und Frost wirken am Einschlagort. **E** kostet beim Löschen acht Ausdauer. Bäume brennen 45 Sekunden, bei Regen oder Sturm 25 Sekunden. Ungelöschte Bäume wachsen erst 15 Minuten danach nach.',
  '',
)
table(
  'Weltereignisse',
  ['Ereignis', 'Grad · Gruppe', 'Gemeinsames Ziel', 'Bonus pro beteiligter Figur'],
  Object.entries(events).map(([k,e]) => [e.title, eventGrades[e.grade]+' · '+recommendedParty(k), e.goal, e.gold + ' Gold und eine Reiserune']),
)
out.push(
  'Am **Sonnenhof** fängt beim Sturmangriff ein Ork die Verteidiger ab. Weitere Orks lösen sich bei Treffern vom Hof und verfolgen euch bis zu 30 m von ihrem Posten. Weicht den markierten Gegenschüssen aus. Die übrigen Orks schlagen alle 2,5 Sekunden auf die Scheune ein. Mehrere Hiebe zusammen kosten den Hof einen Prozentpunkt Schutz.',
  '',
  'Die Meldung zeigt Richtung und Entfernung. In erkundeten Gebieten siehst du die Ringe unter **M**. Ihr habt bis zu 20 Minuten. Vor Angriffen auf Hof und Hain bleibt eine Minute zur Vorbereitung. Zwischen Wellen liegen je nach Grad 30 bis 60 Sekunden. Extreme Einsätze haben drei Minuten Vorlauf. Die Empfehlung ist keine Mindestbesetzung. Mit **E** oder per Berührung erledigt ihr die markierten Aufgaben. Elitevarianten der sieben klassischen Ereignisse bringen 40 % mehr Gold. Ab schwer ist ein Runenstein sicher, ab sehr schwer mindestens ungewöhnlich, ab extrem mindestens selten. Der Übungsbonus von 0, 10, 20, 35 oder 50 % gilt für tatsächlich geübte Kampffertigkeiten und zugehörige Hilfen bis höchstens einem Rang. Achtet bei Fernbeschuss auf die markierten Gegenangriffe. Jede weitere Welle hat mehr Leben und verursacht höheren Schaden. Treffer, Splitter, Reparaturen, Löschen der Ereignisbrände und Heilung beteiligter Kämpfer bei den Gegnern zählen. Der Bonus wird bei Erfolg einmal je Figur ausgezahlt.',
  '',
)
table(
  'Kreaturen',
  [
    'Art',
    'Vorkommen',
    'Basisleben',
    'Grundschaden',
    'Angriff',
    'Futter je Versuch',
    'Zähmchance beim Einstieg',
  ],
  Object.entries(species).map(([type, s]) => [
    s.name,
    habitat(type),
    s.hp,
    s.dmg,
    !s.dmg
      ? 'Friedlich'
      : (s.magic ? 'Magisch' : 'Physisch') +
        (s.range ? ' auf ' + s.range + ' m' : s.slow ? ' mit Verlangsamung' : ' im Nahkampf'),
    s.tame ? (s.amount || 1) + ' × ' + names[s.food] : '–',
    s.tame ? odds({ skills: { tame: s.need || 0 } }, type) + ' % ab Rang ' + (s.need || 0) : '–',
  ]),
)
out.push(
  'Schwäche kampfbereite Tiere vorher. Beim Start verbrauchst du das Lieblingsfutter. Bleib fünf Sekunden lang in Sichtweite und höchstens vier Meter entfernt. Jeder abgeschlossene Versuch gibt 20 Punkte, auch bei einem Fehlschlag. Am selben Tier gibt es innerhalb einer Minute nur 2 Punkte. Deine Chance steigt je nach Tierart auf bis zu 90 %. Nach einem Fehlschlag flieht das Tier oder greift in der Wildnis kurz an. Bei Erfolg bleibt es 20 Sekunden in deiner Nähe. Mit **Aufnehmen** behältst du es, mit **Freilassen** kannst du weiter üben.',
  '',
)
table(
  'Adminbefehle',
  ['Befehl', 'Wirkung'],
  adminHelp.map(([cmd, what]) => ['`' + cmd + '`', what]),
)
out.push(
  'Mit **←/→** am Eingabeende oder **↑/↓** wählst du einen Vorschlag, **Tab** übernimmt ihn. Du kannst die Pfeile und Vorschläge auch antippen. Bei Runen trennt ein Leerzeichen Name und Güte. `/item Glutrune Legendär 1` setzt den Bestand der legendären Glutrune auf eins.',
  '',
  '**Nur für Admins.** Öffne **Chat → / Befehle** oder drücke **/**. Im Chat kannst du bis zu 24 Befehle auf einmal einfügen, einen pro Zeile. Testprofile zeigen die Karte ohne Nebel und verzichten zunächst auf Materialkosten im Kampf. Nach dem Test gelten wieder die normale Erkundung und die bisherigen Grundwerte, Fertigkeiten und Sprüche. Inventar und Spielwelt bleiben verändert. [Hinweise zu Tests und Berechtigungen](README.md#figuren-bearbeiten-und-teleportieren)',
  '',
)
const file = new URL('../HANDBUCH.md', import.meta.url),
  content = out.join('\n')
if (process.argv.includes('--check')) {
  if (fs.readFileSync(file, 'utf8') !== content)
    throw new Error('Das Handbuch ist veraltet. Bitte npm run handbuch ausführen.')
} else fs.writeFileSync(file, content)
