import { follow } from './combos.js'
import { artPvp, arts } from '../client/martial.js'
import { courses, manualSource, teacherFor } from '../client/academy.js'
import { catalog } from '../client/martialEconomy.js'
import { favoriteLimit, schools, schoolIds } from '../client/martialRack.js'
import { practiceTargets } from '../client/martialGrounds.js'
import { t } from '../client/i18n.js'

// Shared by the generated reference and the trial world's /handbuch page.
export function martialGuide(lang) {
  const en = lang === 'en'
  const label = s => t(s, lang)
  const { names } = catalog(true)
  const books = Object.entries(courses).map(([group, course]) => {
    const teacher = teacherFor(group)
    const target = practiceTargets.find(o => o.group === group)
    const intro = [schools[group], teacher.name, course.site, target.name].map(label).join(' · ')
    const lesson = course.steps.map(([id]) => label(arts[id].name)).join(' → ')
    const rows = schoolIds[group].map(id => arts[id]).map(a => {
      const source = a.learn.gold ? teacher.name + ' · ' + a.learn.gold + ' Gold'
        : a.rank ? manualSource(a) : 'Start'
      const cost = Object.entries(a.cost).map(([key, n]) => n + ' × ' + label(names[key])).join(', ')
      return [label(a.name), label(a.section), a.rank, label(source), a.sp, cost || '–', a.cooldown, label(a.description)]
    })
    return { group, intro, lesson, rows }
  })
  const title = en ? 'Combat arts in Lichtfurt' : 'Kampfkünste in Lichtfurt'
  const paragraphs = en ? [
    'B or the book icon opens the Mage, Warrior and Hunter tabs in one window. Close it with ×, Esc or B. Tap an ability on the right to use it. Hunter abilities with a ground target need a second tap in the world. With the book closed, Alt+K uses your last selected learned martial art. Willpower sits above Skills next to the attack buttons. Effects and warnings appear below your profile.',
    'Outside combat you can arrange up to ' + favoriteLimit + ' learned favorites per book. Mage has three groups and Warrior and Hunter have four each. No group has a separate limit. The right bar has Book and Reorder. Spells cast directly. Without a target, offensive spells fire in the direction you face. By default the slots are shared evenly among chapters with learned abilities. ✓ means learned and ★ marks a favorite on the right. Tap + in an empty group to open its chapter. When all slots are full, use “Replace favorite” in the book to choose which favorite to remove. The side panel follows your weapon. Your three special attacks stay above the basic attack.',
    'At Elara’s range in Lichtfurt, equip a bow or crossbow. Tap the target and use your basic attack, or tap it again. The same works with a melee weapon at Garrik’s training dummy. Only you can see your hit count.',
    'See the books in chapter 9 for each training sequence. Only your first five hits per target train your weapon and tactics. Your hit count and direct damage stay visible after that.',
    'Your highest weapon rank in the school determines what you can learn. Your equipped weapon determines what you can use. Visit the teacher for paid lessons. Read a manual anywhere. Starter supplies are bound to your character and used first.',
    'Without a target, attacks aim in your viewing direction. An empty swing or shot still costs supplies and stamina and starts the cooldown. Charge and Rescue Leap only move you towards a valid target. Select a point for Hunter traps. Use Willpower to break a stun, root or slow.',
  ] : [
    'B oder das Buchsymbol öffnet ein Fenster mit den Reitern Magier, Krieger und Jäger. Schließe es mit ×, Esc oder B. Tippe eine Fähigkeit rechts an, um sie auszuführen. Bei Jagdkünsten mit Bodenziel tippe anschließend in die Welt. Alt+K nutzt bei geschlossenem Buch die zuletzt gewählte erlernte Kampfkunst. Willenskraft liegt über Skills neben den Angriffstasten. Effekte und Warnungen erscheinen unter deinem Profil.',
    'Außerhalb des Kampfes kannst du je Buch bis zu ' + favoriteLimit + ' erlernte Fähigkeiten als Favoriten ordnen. Magier haben drei Gruppen, Krieger und Jäger jeweils vier. Es gibt keine eigene Obergrenze pro Gruppe. Rechts findest du Buch und Ordnen. Zauber wirken direkt. Ohne Ziel wirken Angriffszauber in Blickrichtung. Die Plätze verteilen sich automatisch auf die Gruppen mit erlernten Fähigkeiten. ✓ bedeutet erlernt und ★ markiert einen Favoriten in der rechten Leiste. Tippe in einer leeren Gruppe auf +, um das Kapitel zu öffnen. Bei voller Leiste wählst du im Buch unter „Favorit ersetzen“ den bisherigen Favoriten aus. Die Seitenleiste folgt der Waffe. Die drei Spezialangriffe liegen über dem Standardangriff.',
    'Am Schießstand bei Elara in Lichtfurt wählst du einen Bogen oder eine Armbrust. Tippe die Zielscheibe an und nutze den Standardangriff oder tippe sie erneut an. An Garriks Übungspuppe geht das mit einer Nahkampfwaffe. Die Trefferanzeige gehört dir allein.',
    'Die Übungsfolgen für beide Plätze findest du in Kapitel 9 bei den Büchern. Nur deine ersten fünf Treffer je Ziel trainieren die Waffe und Taktik. Die Anzeige für Treffer und direkten Schaden bleibt erhalten.',
    'Zum Lernen zählt dein höchster Waffenrang der Schule, zum Einsatz die aktive Waffe. Für Unterricht gegen Gold besuchst du den Lehrer. Ein Lehrbuch kannst du überall lesen. Der Startvorrat ist an deine Figur gebunden und wird zuerst verbraucht.',
    'Ohne ausgewähltes Ziel greifst du in Blickrichtung an. Auch Schläge und Schüsse ins Leere kosten Material und Ausdauer und lösen die Abklingzeit aus. Ansturm und Rettungssprung bewegen dich nur zu einem gültigen Ziel. Für Jägerfallen wählst du einen Punkt. Willenskraft löst Betäubung, Fesselung und Verlangsamung.',
  ]
  const percent = factor => Math.round(factor * 100) + (en ? '%' : ' %')
  paragraphs.push(en
    ? `Against players, book strikes use ${percent(artPvp.melee)} of their base damage in melee or ${percent(artPvp.meleeVsRanged)} against a bow or crossbow. Ranged book shots use ${percent(artPvp.ranged)}. Damage caps still apply.`
    : `Gegen Spieler gehen Nahkampftreffer aus dem Buch mit ${percent(artPvp.melee)} ihres Grundschadens in die Berechnung ein, gegen Bogen oder Armbrust mit ${percent(artPvp.meleeVsRanged)}. Für Schüsse aus dem Jägerbuch gelten ${percent(artPvp.ranged)}. Die Schadensgrenzen bleiben bestehen.`)
  paragraphs.push(en
    ? 'A gold border shows the remaining time for a follow-up. Stay on the same enemy for targeted attacks. Starting the follow-up spends the chance, even on a miss. Changing weapons discards open combinations.'
    : 'Ein goldener Rand zeigt die Restzeit für eine Folgeaktion. Bleibe bei gezielten Angriffen am selben Gegner. Mit Beginn der Folgeaktion verbrauchst du die Gelegenheit auch bei einem Fehlschlag. Beim Waffenwechsel verfallen offene Kombinationen.')
  for (const { group } of [arts.N01, arts.F01]) {
    const pairs = Object.entries(follow).filter(([id]) => arts[id].group === group)
    paragraphs.push(pairs.flatMap(([id, steps]) => steps.map(([next, ms]) =>
      label(arts[id].name) + ' → ' + label(arts[next].name) + ' (' +
      (ms ? ms / 1000 + ' s' : en ? 'while hidden' : 'in Tarnung') + ')')).join(' · '))
  }
  paragraphs.push(en
    ? 'With a teammate, Earthbreaker shatters the overlapping part of a Frost field. Frozen water stays solid. Wounding a monster poisoned by a teammate increases the healing penalty to 50%.'
    : 'Bodenbrecher zersplittert die Eisfläche eines Teammitglieds nur dort, wo sich beide Flächen überschneiden. Gefrorenes Wasser bleibt stabil. Verwunden erhöht die Heilhemmung bei einem durch Giftpfeil eines Teammitglieds vergifteten Monster auf 50 %.')
  paragraphs.push(en
    ? 'Repeated ranged hits let tougher land enemies anticipate your path. Change direction when a warning appears. Champions can be interrupted. World bosses keep their ground attacks at range and change tactics at 65% and 30% health. Leave the marked area and watch for a second pulse. Stop attacking and leave the hunting ground to escape.'
    : 'Nach wiederholten Distanztreffern schneiden stärkere Landgegner deinen Weg ab. Wechsle bei einer Warnung die Richtung. Champions kannst du unterbrechen. Weltbosse setzen ihre Flächenangriffe auch auf Distanz ein und wechseln bei 65 % und 30 % Leben die Taktik. Verlasse die Markierung und achte auf eine zweite Welle. Zum Fliehen stellst du die Angriffe ein und verlässt das Revier.')
  paragraphs.push(en
    ? 'For a world boss, try one melee fighter, two attackers and a healer. Any group size can fight. Frequent close melee hits or a taunt at the front keep the boss focused and reduce Worldquake damage for everyone. After a 2.2-second warning it hits combatants and their teammates within 32 m of the marked centre. Shield before impact and heal afterwards. Expect faster waves as the boss loses health.'
    : 'Für Weltbosse empfehlen wir einen Nahkämpfer, zwei Angreifer und einen Heiler. Jede Gruppengröße kann antreten. Regelmäßige Nahkampftreffer oder Verspotten an der Front binden den Boss und schwächen das Weltenbeben für alle ab. Nach 2,2 Sekunden Vorwarnung trifft es Kämpfende und ihre Teammitglieder im Umkreis von 32 m um die Markierung. Schützt euch vor dem Einschlag und heilt danach. Bei schnellen Lebensverlusten des Bosses folgen die Beben früher.')
  paragraphs.push(en
    ? 'World boss rewards require a contribution in the last 60 seconds. Stay alive and active until victory. At 20% contribution, earn a personal item (60% rare, 32% epic, 7% legendary or 1% mythical), one bound Boss Token and training. Damage dealt, damage taken and healing others count. Smaller contributions give a proportionally lower item chance.'
    : 'Zum Weltbosssieg musst du leben, aktiv sein und in den letzten 60 Sekunden beigetragen haben. Ab 20 % Beitrag bekommst du persönlich einen Gegenstand (60 % selten, 32 % episch, 7 % legendär oder 1 % mythisch), eine gebundene Bossmarke und Übungspunkte. Ausgeteilter und erlittener Schaden sowie wirksame Heilung anderer zählen. Darunter sinkt die Fundchance anteilig.')
  paragraphs.push(en
    ? 'Half of rare through legendary finds favor your main combat style. Training adds 10% of a rank to your main skill, 5% each to up to two other skills used and 2% to the main attribute. Ranks stop at 100. Visit Taron by the fountain outside Goldhain Castle. Choose an epic item for 10 tokens, a volume II manual for 15, legendary equipment for 40 or a mythical signet ring for 100.'
    : 'Die Hälfte der seltenen bis legendären Funde passt zum hauptsächlichen Kampfstil. Du erhältst 10 % eines Rangs für die Hauptfertigkeit, je 5 % für bis zu zwei weitere eingesetzte Fertigkeiten und 2 % für das Hauptattribut. Die Grenze bleibt Rang 100. Bei Taron am Brunnen vor dem Schloss in Goldhain wählst du ein episches Stück für 10 Marken, ein Lehrbuch II für 15, ein legendäres Stück für 40 oder einen mythischen Siegelring für 100.')
  const headers = en
    ? ['Ability', 'Group', 'Rank', 'Learn from', 'Stamina', 'Supplies', 'Cooldown (s)', 'Effect']
    : ['Fähigkeit', 'Gruppe', 'Rang', 'Lernweg', 'Ausdauer', 'Kampfmittel', 'Pause (s)', 'Wirkung']
  return { title, paragraphs, books, headers }
}
