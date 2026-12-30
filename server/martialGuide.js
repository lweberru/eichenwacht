import { myths } from '../client/mythic.js'
import { runeItems } from '../client/runeLore.js'
import { follow } from './combos.js'
import { spellWindup } from '../client/combat.js'
import { artPvp, duelDamageFactors, arts } from '../client/martial.js'
import { courses, manualSource, teacherFor } from '../client/academy.js'
import { catalog } from '../client/martialEconomy.js'
import { favoriteLimit, schools, schoolIds } from '../client/martialRack.js'
import { practiceTargets } from '../client/martialGrounds.js'
import { t } from './language.js'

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
    'The star icon opens the Mage, Warrior and Hunter tabs in one window. Close it with × or Esc. Tap an ability on the right to use it. Hunter abilities with a ground target need a second tap in the world. With the book closed, Alt+K uses your last selected learned martial art. Willpower sits above Skills next to the attack buttons. Effects and warnings appear below your profile.',
    'Outside combat you can arrange up to ' + favoriteLimit + ' learned favorites per book. Mage has three groups and Warrior and Hunter have four each. No group has a separate limit. The right bar has Book and Reorder. Spells cast directly. Without a target, offensive spells fire in the direction you face. By default the slots are shared evenly among chapters with learned abilities. ✓ means learned and ★ marks a favorite on the right. Tap + in an empty group to open its chapter. When all slots are full, use “Replace favorite” in the book to choose which favorite to remove. The side panel follows your weapon. Your three special attacks stay above the basic attack.',
    'Leave Lichtfurt through the north gate. Garrik’s yard on the left has a 12 m run-up. Continue north to Elara’s 30 m archery range. At the range, equip a bow or crossbow. Tap the target and use your basic attack, or tap it again. The same works with a melee weapon at Garrik’s training dummy. Only you can see your hit count.',
    'Rune workshop · Open the workshop from your pack. Sivra in Lichtfurt (8, −21) handles results up to rare. Tharion in Goldhain (−144, 206) handles all five regular grades. Stand within 2.45 m and finish combat first.',
    'Tap the runesmith’s name or the Runes button nearby. Choose Try runes or tap the magic training dummy. Use borrowed stones to compare attacks, healing and defence with and without runes. Try all 25 types, eight mythic powers and twelve rune words for free. Each test shows successful triggers against a wounded golem. Real fights use the listed chances. You earn no loot, skills or discoveries. Choose a destination from your pack to find a workshop. Select a rune in your pack to open it directly.',
    'Salvage for rune dust gives you 5, 15, 45, 135 or 405 personal rune dust. Upgrade quality turns three identical runes into one of the next grade. Change rune type trades three runes of the same slot and grade for a different type of your choice at that grade. Review the price and confirm. Protect from processing prevents socketing or consuming the entire stack. Loose runes can still be traded, stored or lost with your pack.',
    'Runes drop in addition to normal loot. Small, medium and large monsters have a 0.5%, 2% or 4% chance. Elite foes have 8%, dungeon creatures 5%, champions 25%, dungeon guardians 50% and crown treasure 35%. Full world boss credit gives five dust and a personal rune, 75% rare, 23% epic or 2% legendary. Partial credit reduces the drop chance.',
    'Weapon runes and equipment · All 25 runes glow at uncommon, pulse at rare and shed sparks at epic. Legendary stones have individual animations. Blood flows towards your hand, a shield forms on the chest and wind curls around your boots. Reset the 3D view to replay. Low graphics show a simpler glow. Light alone does not indicate a hit.',
    'Mythic rituals · Each world boss can drop a personal fragment. Full credit gives a 25% chance. After eight full-credit misses the next qualifying win guarantees one. Taron sells a chosen fragment for 10 boss tokens. At Tharion, combine 5 fragments of one boss, the matching loose legendary rune, 2,500 gold and 500 dust. Select Mythic rituals to check progress.',
    'Use legendary gear. Setting costs 1,000 gold and 200 dust, extraction 500 and 100 before skill discounts. Mythic stones cannot be salvaged or transmuted. One extra boss power is active, in order of weapon, chest, bracers, boots and amulet. Other stones keep legendary bonuses. Mythic protection, healing and stamina bonuses are halved in PvP. Under Display, cycle Rune effects independently of the graphics preset. Tap the fusion to skip it.',
    ...myths.map(m=>m.bossEN+' · '+m.en+' · '+runeItems[m.base].en+' · '+m.detailEN),
    'Beta 50 and 75 · Choose one rune per slot at the workshop, rare at 50 and epic at 75. Each comes with gold and dust for one insertion and extraction. In the admin test profile, open Test runes in the workshop to try any regular or mythic bonus outside combat. Tap again to remove it. Test runes expire with the profile.',
    'Choose a loose rune, select Insert rune and choose a matching item. Check the fee in gold and dust, then confirm. Extract rune returns both pieces intact. Only your active weapon, chest, bracers, boots and amulet grant bonuses. A rune may be one grade above its item at most. Each old engraving yields 50 dust. Tharion’s letter in the workshop lets you choose one rare rune and insert it once for free. Travel runes stay separate.',
    'Rune book · Ask Tharion in Goldhain to teach you about runes. His five short lessons include an example and a free practice recipe. Turn on NPC voices to listen. Open the rune book from your character or workshop. Three matching equipped runes of rare grade or better form a word. The weakest sets its grade. Discoveries stay in your book. If several words match, choose one outside combat. Until you choose, the strongest applies. The admin test profile lets you try any word without unlocking it.',
    'See the books in chapter 9 for each training sequence. Only your first five hits per target train your weapon and tactics. Your hit count and direct damage stay visible after that.',
    'Your highest weapon rank in the school determines what you can learn. Your equipped weapon determines what you can use. Visit the teacher for paid lessons. Read a manual anywhere. Starter supplies are bound to your character and used first.',
    'Without a target, attacks aim in your viewing direction. An empty swing or shot still costs supplies and stamina and starts the cooldown. Charge and Rescue Leap only move you towards a valid target. Select a point for Hunter traps. Use Willpower to break a stun, root or slow.',
  ] : [
    'Das Sternsymbol öffnet ein Fenster mit den Reitern Magier, Krieger und Jäger. Schließe es mit × oder Esc. Tippe eine Fähigkeit rechts an, um sie auszuführen. Bei Jagdkünsten mit Bodenziel tippe anschließend in die Welt. Alt+K nutzt bei geschlossenem Buch die zuletzt gewählte erlernte Kampfkunst. Willenskraft liegt über Skills neben den Angriffstasten. Effekte und Warnungen erscheinen unter deinem Profil.',
    'Außerhalb des Kampfes kannst du je Buch bis zu ' + favoriteLimit + ' erlernte Fähigkeiten als Favoriten ordnen. Magier haben drei Gruppen, Krieger und Jäger jeweils vier. Es gibt keine eigene Obergrenze pro Gruppe. Rechts findest du Buch und Ordnen. Zauber wirken direkt. Ohne Ziel wirken Angriffszauber in Blickrichtung. Die Plätze verteilen sich automatisch auf die Gruppen mit erlernten Fähigkeiten. ✓ bedeutet erlernt und ★ markiert einen Favoriten in der rechten Leiste. Tippe in einer leeren Gruppe auf +, um das Kapitel zu öffnen. Bei voller Leiste wählst du im Buch unter „Favorit ersetzen“ den bisherigen Favoriten aus. Die Seitenleiste folgt der Waffe. Die drei Spezialangriffe liegen über dem Standardangriff.',
    'Geh durch das Nordtor von Lichtfurt. Links liegt Garriks Übungsplatz mit 12 m Anlauf. Folge dem Weg weiter nach Norden zu Elaras 30 m langer Schussbahn. Am Schießstand wählst du einen Bogen oder eine Armbrust. Tippe die Zielscheibe an und nutze den Standardangriff oder tippe sie erneut an. An Garriks Übungspuppe geht das mit einer Nahkampfwaffe. Die Trefferanzeige gehört dir allein.',
    'Runenwerkstatt · Öffne die Werkstatt im Rucksack. Sivra in Lichtfurt (8, −21) bearbeitet Aufträge bis zur seltenen Güte. Tharion in Goldhain (−144, 206) beherrscht alle fünf regulären Stufen. Geh bis auf 2,45 m heran und beende zuerst den Kampf.',
    'Tippe in der Nähe auf den Namen oder auf Runen. Wähle „Runen ausprobieren“ oder tippe die magische Übungspuppe an. Wähle ein Runenwort oder bestücke die fünf Plätze einzeln. Der Probekampf vergleicht Angriff, Heilung und Abwehr mit und ohne Runen. Alle 25 Arten, acht Bosskräfte und zwölf Wörter stehen kostenlos zur Verfügung. Am verwundeten Golem gelingen Zufallseffekte immer. Im Kampf gelten die angegebenen Chancen. Die Übung bringt keine Beute, Erfahrung oder Entdeckungen. Vom Rucksack aus kannst du den Weg zur Werkstatt markieren oder die Werkstatt direkt für eine ausgewählte Rune öffnen.',
    '„Runenstaub gewinnen“ ergibt pro Rune 5, 15, 45, 135 oder 405 Staub. „Qualität verbessern“ macht aus drei identischen Runen eine der nächsthöheren Güte. Mit „Runenart wechseln“ erhältst du für drei Runen desselben Platzes und derselben Güte eine andere Runenart deiner Wahl in gleicher Güte. Prüfe den Preis und bestätige. „Vor Verarbeitung schützen“ verhindert das Einsetzen und Verarbeiten des ganzen Stapels. Lose Runen bleiben handelbar, lassen sich einlagern und können mit deinem Gepäck verloren gehen.',
    'Runen fallen zusätzlich zur bisherigen Beute. Kleine, mittlere und große Monster haben 0,5 %, 2 % oder 4 % Chance. Für Elitegegner gelten 8 %, für Dungeonmonster 5 %, für Champions 25 %, für Dungeonwächter 50 % und für den Kronenschatz 35 %. Bei vollem Weltbossbeitrag erhältst du fünf Staub und eine persönliche Rune, zu 75 % selten, 23 % episch oder 2 % legendär. Bei geringerem Beitrag sinkt die Fundchance.',
    'Waffenrunen und Ausrüstung · Alle 25 Runen glimmen ab Ungewöhnlich, pulsieren ab Selten und ziehen ab Episch Funken mit sich. Ab Legendär hat jede Rune ihre eigene Bewegung. Blut fließt zur Hand zurück, ein Schild zeichnet sich auf dem Brustschutz ab und Wind umspielt die Stiefel. „Ansicht zurücksetzen“ wiederholt den Effekt in 3D. Bei niedriger Grafik bleibt ein einfaches Leuchten. Das Licht zeigt keinen Treffer an.',
    'Mythische Rituale · Jeder Weltboss kann ein persönliches Fragment hinterlassen. Bei vollem Beitrag beträgt die Chance 25 %. Nach acht vollen Fehlschlägen ist der nächste volle Sieg garantiert erfolgreich. Taron verkauft ein wählbares Fragment für 10 Bossmarken. Tharion benötigt fünf Fragmente desselben Bosses, die passende lose legendäre Rune, 2.500 Gold und 500 Staub. Unter „Mythische Rituale“ siehst du deinen Fortschritt.',
    'Nutze legendäre Ausrüstung. Einsetzen kostet vor Rabatten 1.000 Gold und 200 Staub, Entnehmen 500 und 100. Mythische Runen lassen sich weder zerlegen noch umformen. Nur eine Bosskraft wirkt. Vorrang haben Waffe, Brustschutz, Armschienen, Stiefel und Amulett in dieser Reihenfolge. Weitere Steine behalten ihre legendären Boni. Mythischer Schutz, Heilung und Ausdauer sind im PvP halbiert. Unter Anzeige kannst du Runeneffekte unabhängig von der Grafikstufe einstellen. Ein Tipp überspringt die Verschmelzung.',
    ...myths.map(m=>m.bossName+' · '+m.name+' · '+runeItems[m.base].name+' · '+m.detail),
    'Beta 50 und 75 · Wähle in der Werkstatt eine Rune je Platz, selten auf 50 und episch auf 75. Jede bringt Gold und Staub für einmal Einsetzen und Entnehmen mit. Im Admin-Testprofil wählst du in der Werkstatt unter „Test-Runen“ außerhalb des Kampfes reguläre oder mythische Boni. Erneutes Antippen entfernt die Rune. Test-Runen verfallen mit dem Profil.',
    'Wähle eine lose Rune, öffne „Rune einsetzen“ und tippe beim passenden Gegenstand auf „Einsetzen“. Prüfe Gold und Staub und bestätige den Auftrag. Unter „Rune entnehmen“ erhältst du beide Teile unversehrt zurück. Es wirken die aktive Waffe, Brustschutz, Armschienen, Stiefel und Amulett. Die Rune darf höchstens eine Güte über dem Stück liegen. Pro alter Gravur erhältst du 50 Staub. Über Tharions Brief in der Werkstatt wählst du einmal eine seltene Rune und lässt sie einmal gratis einsetzen. Reiserunen bleiben eigenständig.',
    'Runenbuch · Wähle bei Tharion in Goldhain „Tharion, erklär mir die Runen“. In fünf kurzen Abschnitten zeigt er dir ein Beispiel und den Weg zur kostenlosen Übung. Mit eingeschalteten NPC-Stimmen kannst du ihm zuhören. Das Runenbuch öffnest du über die Figur oder die Werkstatt. Drei passende angelegte Runen ab Selten bilden ein Wort. Die schwächste bestimmt seine Güte. Entdeckte Wörter bleiben im Buch. Passen mehrere Wörter, wählst du außerhalb des Kampfes eines aus. Bis dahin wirkt das stärkste. Im Admin-Testprofil kannst du jedes Wort ohne dauerhafte Freischaltung ausprobieren.',
    'Die Übungsfolgen für beide Plätze findest du in Kapitel 9 bei den Büchern. Nur deine ersten fünf Treffer je Ziel trainieren die Waffe und Taktik. Die Anzeige für Treffer und direkten Schaden bleibt erhalten.',
    'Zum Lernen zählt dein höchster Waffenrang der Schule, zum Einsatz die aktive Waffe. Für Unterricht gegen Gold besuchst du den Lehrer. Ein Lehrbuch kannst du überall lesen. Der Startvorrat ist an deine Figur gebunden und wird zuerst verbraucht.',
    'Ohne ausgewähltes Ziel greifst du in Blickrichtung an. Auch Schläge und Schüsse ins Leere kosten Material und Ausdauer und lösen die Abklingzeit aus. Ansturm und Rettungssprung bewegen dich nur zu einem gültigen Ziel. Für Jägerfallen wählst du einen Punkt. Willenskraft löst Betäubung, Fesselung und Verlangsamung.',
  ]
  paragraphs.push(en
    ? `Life stream and both shields activate instantly. Heal takes ${spellWindup.heal} ms. Spring and Chorus take 1050–1800 ms depending on healing power. A hit that costs health interrupts preparation, including Master shot. Mana and supplies are spent on release. The cooldown starts then too. Keep still for Master shot. Shadow cloak can hide your aim until release, but still expires normally. Scouts can detect you.`
    : `Lebensstrom und beide Schilde wirken sofort. Heilung braucht ${spellWindup.heal} ms. Quellsegen und Chor des Lebens brauchen je nach Heilstärke 1050–1800 ms. Ein Treffer mit Lebenspunktverlust unterbricht die Vorbereitung, auch beim Meisterschuss. Mana und Material werden erst beim Auslösen verbraucht. Dann beginnt die Abklingzeit. Für den Meisterschuss musst du stillstehen. Der Schattenmantel verbirgt dich beim Zielen bis zum Schuss, sofern er noch wirkt. Späher können dich entdecken.`)
  const percent = factor => Math.round(factor * 100) + (en ? '%' : ' %')
  const duel = duelDamageFactors
  paragraphs.push(en
    ? `In practice duels and league matches, melee book strikes use ${percent(duel.melee)} against melee weapons, ${percent(duel.meleeVsRanged)} against bows or crossbows and ${percent(duel.meleeVsMagic)} against wands. Ranged book shots use ${percent(duel.ranged)}. Damage caps still apply.`
    : `In Übungsduellen und in der Liga zählen Nahkampftreffer aus dem Buch mit ${percent(duel.melee)} gegen Nahkampfwaffen, ${percent(duel.meleeVsRanged)} gegen Bogen oder Armbrust und ${percent(duel.meleeVsMagic)} gegen den Zauberstab. Jägerschüsse aus dem Buch zählen mit ${percent(duel.ranged)}. Schadensgrenzen gelten weiterhin.`)
  paragraphs.push(en
    ? `In open-world PvP, book strikes use ${percent(artPvp.melee)} of their base damage in melee or ${percent(artPvp.meleeVsRanged)} against a bow or crossbow. Ranged book shots use ${percent(artPvp.ranged)}. Damage caps still apply.`
    : `Im offenen PvP gehen Nahkampftreffer aus dem Buch mit ${percent(artPvp.melee)} ihres Grundschadens in die Berechnung ein, gegen Bogen oder Armbrust mit ${percent(artPvp.meleeVsRanged)}. Für Schüsse aus dem Jägerbuch gelten ${percent(artPvp.ranged)}. Die Schadensgrenzen bleiben bestehen.`)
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
  paragraphs.push(
    label("Mehrere Teams empfohlen. Letzter Treffer bringt dem Team bei voller Beteiligung je eine weitere Bossmarke und 100 Gold."),
    label("Jedes Team sollte seine Front und Heilung selbst organisieren. Regelmäßige Nahkampftreffer oder Verspotten binden den Boss und schwächen das Weltenbeben für alle ab. Nach 2,2 Sekunden Vorwarnung trifft es Kämpfende und ihre Teammitglieder im Umkreis von 32 m um die Markierung. Schützt euch vor dem Einschlag und heilt danach. Bei schnellen Lebensverlusten des Bosses folgen die Beben früher."),
    label("Im Umkreis von 50 m um den Erscheinungsort ruhen PvP und Diebstahl bis 15 Sekunden nach Sieg oder Rückzug des Bosses. Bei Grimmfaust gelten die normalen PvP-Regeln."),
    label("Bei Weltbossen zählt dein Beitrag 90 Sekunden. Für volle Beute brauchst du bei 4 Beteiligten 20 %, bei 8 nur 10 % und ab 16 nur 5 %. Schaden, erlittene Treffer und wirksame Heilung anderer zählen."),
    label("Bei vollem Beitrag erhältst du einen persönlichen Fund (60 % selten, 32 % episch, 7 % legendär, 1 % mythisch), eine gebundene Bossmarke und Übungspunkte. Darunter sinkt die Fundchance anteilig."),
    label("Für die Gruppengröße zählen nur aktive Überlebende mit mindestens 2 % Beitrag. Wer den letzten Treffer landet, braucht ebenfalls 2 %, um den Teambonus auszulösen. Für den Bonus musst du beim letzten eigenen Beitrag bereits im Siegerteam gewesen sein und die volle Beuteschwelle erreichen."),
  )
  paragraphs.push(en
    ? 'Half of rare through legendary finds favor your main combat style. Training adds 10% of a rank to your main skill, 5% each to up to two other skills used and 2% to the main attribute. Ranks stop at 100. Visit Taron by the fountain outside Goldhain Castle. Choose an epic item for 10 tokens, a volume II manual for 15, legendary equipment for 40 or a mythical signet ring for 100.'
    : 'Die Hälfte der seltenen bis legendären Funde passt zum hauptsächlichen Kampfstil. Du erhältst 10 % eines Rangs für die Hauptfertigkeit, je 5 % für bis zu zwei weitere eingesetzte Fertigkeiten und 2 % für das Hauptattribut. Die Grenze bleibt Rang 100. Bei Taron am Brunnen vor dem Schloss in Goldhain wählst du ein episches Stück für 10 Marken, ein Lehrbuch II für 15, ein legendäres Stück für 40 oder einen mythischen Siegelring für 100.')
  const headers = en
    ? ['Ability', 'Group', 'Rank', 'Learn from', 'Stamina', 'Supplies', 'Cooldown (s)', 'Effect']
    : ['Fähigkeit', 'Gruppe', 'Rang', 'Lernweg', 'Ausdauer', 'Kampfmittel', 'Pause (s)', 'Wirkung']
  if (lang==='fr' || lang==='es') return {title:label(title),paragraphs:paragraphs.map(label),books,headers:headers.map(label)}
  return { title, paragraphs, books, headers }
}
