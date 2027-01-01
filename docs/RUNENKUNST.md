# Die Runenkunst von Eichenwacht

Weltweite Fundmeldungen erscheinen ab Selten für Runen und ab Episch für Ausrüstung. Nur neu gewährte Beute zählt. Handel, Gepäckbergung und erneutes Einloggen lösen keine Meldung aus.

Beschluss vom 26. Dezember 2026 · [Funktionsstand](../FEATURES.md) · [Spielanleitung](../HANDBUCH.md)

## Runenwörter direkt wechseln · 1.3.160

**Vorhanden** zählt die passenden Runenarten ab Selten, einschließlich gebundener und geschützter Runen. **Ausgerüstet** zählt davon nur die tatsächlich getragenen Runen, bei Waffen die gezogene Waffe. Erst mit allen drei passenden Runen kann das Wort wirken. Die schwächste bestimmt seine Güte. Ein bereits vollständig angelegtes Wort lässt sich ohne Sockelgebühr auswählen.

Bei **Asche und Glut** mit Glutrune V auf der Waffe und Fokusrune III auf dem Amulett zählt eine lose Jagdrune III im Rucksack für 3/3 vorhanden und 2/3 ausgerüstet. Trägst du eine Geschickrune III auf den Armschienen, kostet die Entnahme regulär 40 Gold und 8 Runenstaub, der Einsatz der Jagdrune 75 Gold und 15 Runenstaub. Für insgesamt 115 Gold und 23 Runenstaub erhältst du das seltene Wort. Die Geschickrune kommt lose in den Rucksack.

1. Wähle das Wort und prüfe die Herkunft der drei Runen. Bei mehreren passenden Steinen kannst du die Quelle ändern. Die Vorauswahl bevorzugt verwendbare lose Runen und innerhalb gleicher Voraussetzungen die niedrigere Güte. Bei einer gebundenen Rune kannst du auch selbst das andere Stück anlegen.
2. **Runenwechsel und Aktivierung prüfen** zeigt je betroffenem Sockel den bisherigen und den neuen Bonus sowie das aktive und das künftige Wort. Eine veränderte Bosskraft erscheint separat. Die Summe enthält auch Entnahmen von anderen Stücken, persönliche Rabatte und gegebenenfalls den ersten kostenlosen Einsatz.
3. **Wechseln und aktivieren** bestätigt alle Schritte zusammen. Die Vorschau funktioniert unterwegs und bei fehlendem Guthaben. Für Sockelarbeiten musst du außerhalb des Kampfes beim geeigneten Runenmeister stehen. Geschützte Steine bleiben gesperrt. Die Vorschau weist auf fehlende Runen, zu geringe Ausrüstungsgüte oder einen fehlenden Ausrüstungsplatz hin.

Client und Server berechnen mit `client/wordPlan.js` über dieselben Einzelgebühren einen vollständigen Plan auf einer Kopie. `server/runeForge.js` prüft Auswahl, Ausrüstung, Werkstatt, Revision und Angebot vor der ersten Änderung. Der Server wertet erst den fertigen Zustand für die Entdeckung des Worts aus.

## Runenwerkstatt · 1.3.127

Öffne **Rucksack → Runenwerkstatt** oder besuche Sivra in Lichtfurt oder Tharion in Goldhain. Unterwegs kannst du planen und dir den Weg zeigen lassen. Änderungen bestätigt der Runenmeister vor Ort außerhalb des Kampfes.

- **Meine Runen** zeigt die gezogene Waffe, Brustschutz, Armschienen, Stiefel und Amulett. Ein Tipp auf einen Platz beschränkt die Liste auf dessen Runen. „Alle Plätze“ hebt diese Einschränkung auf. Suche nach Name oder Wirkung und die Auswahl der Güte lassen sich kombinieren. Die rechte Seite zeigt den gewählten Stein, die Anzahl und die möglichen Arbeiten. Ziehen dreht den Stein.
- **Einsetzen prüfen** öffnet die Kosten und die Wirkung auf das getragene Set. Am belegten Platz findest du **Rune entnehmen**, auch für Gegenstände im Gepäck. In der Bestätigung siehst du die zurückkehrende Rune. Eine verstaute Zweitwaffe verändert die aktiven Boni erst beim Ziehen.
- **Runenwörter** sortiert die zwölf Kombinationen nach fehlenden Steinen und Güte. Die Vorschau zeigt den Ursprung jeder Rune und den geplanten Wechsel auf der angelegten Ausrüstung. Am Übungsplatz öffnet „An der Puppe testen“ die gewählte Kombination mit Leihsteinen.
- **Mythische Rituale** zeigt alle acht Bosskräfte. Wähle eine Kraft für die Wirkung, die passende legendäre Rune, deinen Fragmentstand und deine Fehlversuche. Bei Tharion kannst du mit fünf passenden Fragmenten, 2.500 Gold und 500 Staub das Ritual prüfen und bestätigen. Nur eine Bosskraft wirkt. Die Reihenfolge der fünf Plätze entscheidet.
- **Übungspuppe** öffnet vor Ort die kostenlose Probe. Die obere Reihe zeigt weiterhin deine Ausrüstung, die Plätze bei der Puppe sind Leihsteine. Außerhalb der Reichweite bietet das Spiel die Wegführung an.

### Technische Umsetzung

`client/runeWorkshop.js` verwaltet Auswahl und Bestätigung. `client/runeDesk.js` und `client/runeDesk.css` zeigen Plätze, Suche, Filter und Vergleich. Für die Vorschau ersetzt der Client das Stück in einer Kopie der Ausrüstung und wertet sie mit `runeWords` und `activeMyth` aus. Die Angebote kommen aus `socketPlan` und `forgePlan`. `server/runeForge.js` prüft weiterhin unter anderem Kosten, Bestand, Nähe und Revision. Ein Platz- oder Bereichswechsel verwirft die Bestätigung. An den gespeicherten Runen ändert sich durch das Update nichts.

`client/runePreview.js` nutzt für die gewählte Rune ein 224 × 224 Pixel großes Bild und denselben 3D-Renderer wie die Gegenstandsansicht. Die automatische Bewegung ist auf rund 15 Bilder pro Sekunde begrenzt. Außerhalb der Ansicht ruht sie. Bei reduzierter Bewegung bleibt der Stein per Hand drehbar. Ohne 3D bleibt das Symbol sichtbar.

## Magische Übungspuppe · 1.3.58

- [x] Tharion und Sivra bieten **Runen ausprobieren** an. Ein Tipp auf die Puppe öffnet dieselbe Ansicht. **Winterjäger** ist voreingestellt. **Leeren** beginnt eine freie Probe. Die fünf Plätze nehmen je einen Stein auf, dazu ist eine Bosskraft pro Probe möglich. Wortvorlagen füllen drei Plätze ab Selten. Die getrennte Rezeptübung zeigt das Aufwerten.
- [x] **Vor Verarbeitung schützen** gilt für den ganzen Stapel einschließlich Einsetzen. Handel und Verlust bei Tod bleiben möglich. **Aufwerten** verbraucht drei identische Steine für die nächste Güte. **Umformen** nimmt drei Steine desselben Platzes und derselben Güte für eine andere Art gleicher Güte. **Zerlegen** verbraucht einen Stein.
- [x] `server/runePractice.js` vergleicht unabhängige PvE-Proben mit und ohne Leihsteine über die Kampf-, Wort- und Bossfunktionen. Der Angreifer hat 30 Leben, das Ziel 20 % Leben, der Grundtreffer beträgt 100. Zufallseffekte lösen zu Anschauungszwecken sicher aus. Alle zwölf Wörter und acht Bosskräfte haben eigene Auslöser. Die Messwerte zeigen einen Vergleich unter festen Bedingungen. Sie sind keine persönliche Schadensprognose.
- [x] Nur die eigene Sitzung sieht den Treffer. Die Probe ändert weder Ausrüstung noch Kosten, Abklingzeiten, Buch, Fertigkeiten oder Beute. Die regulären Übungsziele, Admin-Testprofile und Beta-Geschenke bleiben getrennt.

## Ziel und Einstieg für die Weiterarbeit

Auch nach Waffenrang 100 bleiben Jagd, Handel und gemeinsame Bosskämpfe wertvoll. Tharion, Hüter der alten Zeichen, verbindet gefundene Artefakte. Spieler entscheiden zwischen einer starken einzelnen Rune, einem Runenwort und dem nächsten Qualitätssprung. Jede bezahlte Arbeit gelingt garantiert. Keine zufällige Zerstörung, kein Würfeln auf Eigenschaften innerhalb einer Stufe und kein Kauf gegen echtes Geld.

Die Zahlen sind die vereinbarte Ausgangsbalance. Preise mit realen Goldverdiensten, Wirkungen in Solo-, Team- und PvP-Tests prüfen. Abgehakte Pakete sind vollständig. Teilstände und der nächste Schritt stehen am Ende. Mit 1.3.28 ersetzt die Runenwerkstatt das frühere Gravieren in der Spielwelt.

## Arbeitspakete

- [x] R01 · Gegenstandsschlüssel, sechs Qualitäten, fünf Plätze, getrennte Exemplare und einmalige Migration mit Probe auf einer Kopie.
- [x] R02 · Stapel, Staub, Handel, Hauslager, Beutel, Sperren, Suche und Figurenansicht.
- [x] R03 · Eigener Beutewurf, Vorlieben, Quellen im Bestiarium und persönliche Bossbelohnung.
- [x] R04 · Tharion, Lehrling, Werkstatt, Vorschau, Preise und sichere Bestätigung aller Arbeiten.
- [x] R05 · 25 Runen mit PvE- und PvP-Regeln, Kosten, Abklingzeiten und Waffenwechsel.
- [x] R06 · Zwölf Runenwörter, dauerhafte Entdeckungen, Hinweise und Wahl bei mehreren Treffern.
- [x] R07 · Beurteilbare 3D-Prototypen Glut, Frost und Sturm zur visuellen Abnahme.
- [x] R08 · 25 reguläre 3D-Effekte, Zeichen, Vorschau, Anprobe und Entfernungsstufen.
- [x] R08 · Überspringbare Verschmelzung am Steintisch und separater Qualitätsregler.
- [ ] R08 · Praxistest auf dem iPad. Die Werkstattszene mit Lupe und Werkzeug am NPC bleibt als grafischer Ausbau offen.
- [x] R09 · Acht mythische Runen, Fragmente, Pechschutz und Taron.
- [x] R10 · KI mit denselben Kosten und Regeln, freiwillige Einführung, Brief und Umstellung der Bestandsfiguren.
- [x] R11 · Simulationen auf 50/75/100, Vierergruppen, Solo-Magier, PvP und Spielstandtest mit Wiederanmeldung.
- [ ] R11 · Gerätemessung auf dem iPad und Vergleich mit menschlichen Gruppen.
- [x] R12 · Homepage, Handbuch, deutsche und englische Bedienung, Tests und Veröffentlichung je Stand.

## Spielstand 1.3.36 · 26. Dezember 2026

**R08.** Unter Einstellungen → Anzeige schaltet „Runeneffekte“ zwischen Automatisch, Sparsam, Aus und Hoch um. Automatisch übernimmt die Grafikstufe. Aus unterdrückt die Effekte in der Welt und die Werkstattanimation. Die bewusst gestartete 3D-Vorschau bleibt verfügbar. Die Verschmelzung erscheint nach bestätigtem Auftrag oder lokaler Übung, ist antippbar und dauert höchstens 1,9 Sekunden. Die Einstellung zur Bewegungsreduktion wird berücksichtigt.

**R09.** Die acht Steine der sechsten Güte behalten den legendären Grundbonus und die Zugehörigkeit zu Runenwörtern. Die Wortstärke endet bei Legendär. Eine zusätzliche Bosskraft gilt in der Reihenfolge aktive Waffe, Brustschutz, Armschienen, Stiefel und Amulett. Ein virtueller mythischer Stein im Adminprofil hat Vorrang. Die laufende Abklingzeit bleibt beim Ausrüstungswechsel erhalten. Der Siegelring ist unabhängig. Die Zuordnung und die Startwerte stehen in `client/mythic.js` und im [Handbuch](../HANDBUCH.md).

Der Beutewurf in `server/fragments.js` ist unabhängig von den Ringen. Teilbeiträge erhalten eine anteilige Chance, nur volle Fehlschläge zählen für die Garantie. Ein erfolgreicher Fund setzt nur den Zähler dieses Bosses zurück. Der Kauf bei Taron berührt den Zähler nicht. Fragmente werden bei der Figur gespeichert. Das fertige Ritual verbraucht eine lose legendäre Rune, fünf Fragmente, 2.500 Gold und 500 Staub. Die Werkstatt zeigt die Rechnung vorab, der Server prüft Besitz, Sperren, Preis, Ort und Auftragsversion. Die höchste Güte darf weder umgeformt noch zerlegt werden.

**R10.** Freie KI-Figuren suchen in bis zu 38 m Entfernung eine passende Werkstatt auf. Sie nutzen die regulären Werkstattaufträge und setzen nur auf passenden leeren Plätzen ein. Bei der Verarbeitung lassen sie 50 Gold übrig, geben keine Bossmarken aus und greifen im Team oder Kampf nicht ein. Tharion kann auch ihr Ritual ausführen, sofern sie danach die Kosten des Einsetzens tragen können.

**R11.** Reproduzierbar mit `node tools/martial-pve.mjs --runen`. Je Zeile acht unterschiedliche Weltbosse für den Solomagier und dieselben acht für Klinge, Bogen, Heilung und Magie. Je 18 PvP-Duelle mit vertauschten Seiten, drei Startabständen und festen Startwerten. Reguläre Steine auf Rang 50 sind episch, auf 75 und 100 legendär. Der mythische Vergleich tauscht je Figur einen Stein aus. Das Profil auf Rang 50 trägt epische Ausrüstung, die keine mythischen Runen aufnehmen kann.

| Rang | Steine | Solo gewonnen | Team gewonnen | Sekunden bis zum Team-Ergebnis im Mittel | PvP-Siege Klinge / Bogen / Magie |
|---|---|---:|---:|---:|---|
| 50 | Keine | 0/8 | 0/8 | 55 | 8 / 5 / 5 |
| 50 | Regulär | 0/8 | 0/8 | 48 | 10 / 2 / 6 |
| 75 | Keine | 0/8 | 6/8 | 39 | 7 / 8 / 3 |
| 75 | Regulär | 0/8 | 8/8 | 35 | 5 / 7 / 6 |
| 75 | Mythisch | 0/8 | 8/8 | 35 | 5 / 7 / 6 |
| 100 | Keine | 0/8 | 8/8 | 27 | 5 / 8 / 5 |
| 100 | Regulär | 0/8 | 8/8 | 25 | 5 / 8 / 5 |
| 100 | Mythisch | 0/8 | 8/8 | 25 | 5 / 8 / 5 |

Die Zeiten enthalten Niederlagen. Bei 50 endet der Kampf früher mit einer Niederlage. Die kleine Vergleichsreihe rechtfertigt keine pauschale Anpassung der Bosswerte. Die acht Einzelmechaniken sind separat in `tests/runeMythic.test.js` geprüft. Der automatische Durchlauf ersetzt keine menschliche Gruppe.

**Zusatztest auf Rang 50.** `RUNE_ARCHERY=1 node tools/martial-pve.mjs --runen` kombiniert drei Abstände, drei Taktiken, sechs Startwerte und beide Seiten. Von je 108 Duellen gegen Klinge gewann der Bogen 29 ohne Runen und 33 mit epischen Runen. Gegen Magie waren es 38 ohne und 25 mit Runen. Der Bogen lag also schon ohne Steine zurück. Die Unterschiede können von der getesteten Ausrüstung und Spielweise abhängen. Vor einer Änderung an den Klassenwerten mit menschlichen Spielern nachprüfen.

## Plätze und Gegenstände

Genau je eine Rune wirkt auf aktiver Waffe (Angriff), Brustschutz (Schutz), Armschienen (Kampf), Stiefeln (Bewegung) und Amulett (Seele). Nur die aktuell verwendete Waffe wirkt. Ringe, Schilde und andere Teile bleiben ohne neuen Platz. Ein mythischer Siegelring ist zusätzlich möglich. Maximal eine mythische Rune und ein Runenwort aktiv. Höchstens eine Stufe über der Güte des Gegenstands. Legendäre Ausrüstung trägt also auch mythische Runen.

Gleiche lose Runen stapeln. Beim Einsetzen genau ein Stück abtrennen. Zwei identische Schwerter können verschiedene Runen tragen. Beim Entnehmen das konkrete Stück und die Rune getrennt zurückgeben. Beim Tausch, Verkauf im Hausladen, Lagern, Bergen, Tod und Wiederanmelden reist die Rune mit ihrem Gegenstand. Persönlicher Staub verbleibt auch beim Tod bei der Figur. Wertvolle Runen lassen sich gegen Verbrauch sperren. Zerlegen hochwertiger Stücke braucht eine ausdrückliche Bestätigung. Zustand, Besitz, Entfernung, Preis und Platz serverseitig unmittelbar vor Zahlung erneut prüfen. Kein doppelter Vollzug nach Doppeltipp oder Wiederverbindung.

## Katalog

Feste Werte auf legendärer Stufe. Die regulären Stufen sind weiß, grün, blau, violett und gold. Mythisch ist rot. Die Glutrune steigt mit 1 / 2 / 3 / 4,5 / 6 % Schaden und 4 / 7 / 11 / 15 / 20 % Brandchance. Weitere Werte abgestuft aus dem gemeinsamen Katalog ableiten. Dauer, Abklingzeit und Auslöseschwelle getrennt von der Stärke behandeln.

| Platz | Rune | Legendäre Wirkung |
|---|---|---|
| Waffe | Glut | +6 % Angriffsschaden, 20 % Brandchance |
| Waffe | Frost | +4 % Angriffsschaden, Chance auf 1,5 s Verlangsamung, selten 12 % Chance |
| Waffe | Sturm | 12 % Chance auf einen Blitz zum zweiten Gegner |
| Waffe | Blut | 5 % des direkten Schadens als Leben |
| Waffe | Spaltung | 10 % Rüstungsdurchdringung |
| Brust | Eisen | 7 % weniger körperlicher Schaden |
| Brust | Spiegel | 7 % weniger magischer Schaden |
| Brust | Leben | +8 % maximales Leben |
| Brust | Dornen | 8 % direkter Nahkampfschaden zurück |
| Brust | Wächter | Unter 25 % Leben Schild über 12 % des Maximums, 90 s Pause |
| Armschienen | Präzision | +4 Prozentpunkte kritische Trefferchance |
| Armschienen | Berserker | Unter 40 % Leben +10 % Schaden |
| Armschienen | Geschick | Drei Waffenmanöver 7 % schneller bereit |
| Armschienen | Kraft | 10 % weniger Ausdauer für Kampfkünste |
| Armschienen | Jagd | +8 % Schaden gegen Monster unter 25 % Leben |
| Stiefel | Wind | +5 % Lauftempo außerhalb des Kampfes |
| Stiefel | Freiheit | 20 % kürzere Verlangsamung und Fesselung |
| Stiefel | Ausdauer | +10 % maximale Ausdauer |
| Stiefel | Wanderung | 15 % geringere Sprintkosten |
| Stiefel | Schatten | 12 % geringere Entdeckungsweite für Monster |
| Amulett | Fokus | 8 % weniger Manakosten |
| Amulett | Heilung | 9 % stärkere Heilzauber |
| Amulett | Geist | +10 % maximales Mana |
| Amulett | Erneuerung | 12 % schnellere natürliche Erholung |
| Amulett | Gemeinschaft | Positive Effekte auf Teammitglieder halten 10 % länger |

Elemente und Resistenzen aus client/affinity.js nutzen. Stäbe unterstützen offensive Magie. Keine Auslösekaskaden zwischen Runen, kein Mehrfachgewinn aus vielen Flächenzielen. Auslösepausen an die Figur binden. Ziele und tatsächlichen Schaden einschließlich Überheilung und Übertrefferschaden beachten. Keine Übungsziele als Energiequelle. Bosskontrollschutz bleibt. PvP separat dämpfen. Ziel sind rund 15–20 % mehr Wirksamkeit in der gewählten Rolle bei optimalen legendären Runen. Alte Schutzgravuren erreichten 18 % Minderung plus Rüstung, deshalb die Übergangsbalance separat vergleichen.

## Runenwörter

Drei passende Runen ab selten. Die schwächste bestimmt die Stärke. Hinweise im Buch, in Inschriften, Schriftrollen und Gesprächen erleichtern die Suche. Eine passende Kombination wirkt auch ohne vorherigen Hinweis. Entdeckte Wörter dauerhaft im Buch markieren, fehlende Runen zeigen. Die letzten vier ergänzen die acht beschlossenen Beispiele.

| Name | Kombination | Wirkung |
|---|---|---|
| Unbeugsam | Eisen · Kraft · Freiheit | Bei wenig Leben Bewegungshemmnisse lösen |
| Blutmond | Blut · Berserker · Leben | Bei wenig Leben stärkerer Lebensentzug |
| Winterjäger | Frost · Präzision · Wind | Kritischer Treffer gegen gebremstes Monster gibt Ausdauer |
| Sturmbringer | Sturm · Geschick · Ausdauer | Jede fünfte erfolgreiche Waffentechnik ruft einen Blitz |
| Licht der Hoffnung | Heilung · Leben · Freiheit | Kurzer Schild beim Heilen eines schwer verletzten Verbündeten |
| Asche und Glut | Glut · Jagd · Fokus | Glut springt beim Tod eines brennenden Monsters einmal über |
| Nachtwanderer | Blut · Schatten · Präzision | Erster Angriff aus Tarnung gibt Ausdauer |
| Segen der Eiche | Gemeinschaft · Ausdauer · Eisen | Hilfe für Verbündete stärkt kurz die eigene Abwehr |
| Morgenwacht | Spiegel · Geist · Geschick | Nach abgewehrter Magie etwas Mana zurück |
| Dornenpfad | Dornen · Wanderung · Kraft | Nach einem Sprint kurz weniger Nahkampfschaden |
| Letzte Bastion | Wächter · Erneuerung · Ausdauer | Auslaufender Wächter schützt mit kurzer Regeneration |
| Felsenbruch | Spaltung · Präzision · Freiheit | Kritischer Treffer erleichtert kurz den nächsten Hieb gegen gepanzerte Monster |

## Werkstatt und Wirtschaft

Tharion arbeitet in Goldhain nahe Schloss Abendrot, mit Abstand zu Taron. In Lichtfurt bearbeitet sein Lehrling Aufträge bis einschließlich seltener Ergebnisqualität. Runen werden gefunden, gehandelt oder aus anderen verbunden. Kein Rohstoffrezept für neue Runen.

| Güte | Einsetzen Gold + Staub | Entnehmen Gold + Staub | Zerlegen in Staub | Drei gleiche zur nächsten Stufe, Gold + Staub |
|---|---|---|---|---|
| Gewöhnlich | 10 + 2 | 5 + 1 | 5 | 25 + 5 |
| Ungewöhnlich | 25 + 5 | 15 + 3 | 15 | 75 + 15 |
| Selten | 75 + 15 | 40 + 8 | 45 | 250 + 50 |
| Episch | 200 + 40 | 100 + 20 | 135 | 750 + 150 |
| Legendär | 500 + 100 | 250 + 50 | 405 | Nur besonderes Ritual |
| Mythisch | 1.000 + 200 | 500 + 100 | Gesperrt | – |

81 gewöhnliche Exemplare ergeben über vier Stufen eine legendäre Rune. Alternativ drei beliebige Runen desselben Platzes und derselben Güte gegen eine gewählte derselben Güte umformen. Inschriftenkunde ab 25 senkt Einsetzgold um 10 %, ab 50 Verschmelzungsstaub um 10 %, ab 75 beide Entnahmekosten um 20 %, bei 100 eigene Signatur. Alchemie 50 / 100 liefert 10 / 20 % mehr Staub. Arbeit bleibt ohne Fertigkeiten möglich.

## Jagd und Beute

| Quelle | Chance | Güte |
|---|---|---|
| Kleine / mittlere / große Monster | 0,5 / 2 / 4 % | Gewöhnlich bis weiß / grün / blau |
| Elite | 8 % | Grün bis blau |
| Dungeonmonster | 5 % | Weiß bis blau |
| Champion | 25 % | Grün bis violett |
| Dungeonwächter | 50 % | Blau bis violett |
| Kronenschatz | 35 % | Blau bis violett |
| Weltboss | 100 % bei vollem Beitrag | 75 % selten, 23 % episch, 2 % legendär |

Unabhängig von bestehender Beute. Beim Weltboss persönliche Vergabe mit Beitragsgewicht, bei der Hälfte der Funde Orientierung an der Kampfschule einschließlich effektiver Heilung. Feuerwesen bevorzugen Glut und Berserker, Frostwesen Frost und Freiheit, Orks Kraft und Eisen, Untote Blut und Schatten, Golems Eisen und Spaltung, Waldwesen Leben und Erneuerung, Magiewesen Fokus und Geist, Harpyien Sturm und Wind. Quellen im Bestiarium anzeigen.

## Mythische Runen

Eine passende legendäre Rune, fünf persönliche Fragmente desselben Bosses, 500 Staub und 2.500 Gold. Bei vollem Beitrag 25 % Fragmentchance. Nach acht Fehlschlägen garantiert der neunte entsprechende Sieg ein Fragment. Pro Figur und Boss speichern. Bei Taron ein wählbares Fragment für zehn Bossmarken. Ringchance bleibt unverändert.

| Boss | Rune | Zusatzeffekt |
|---|---|---|
| Wurzelkönig | Herz der Eiche | Schutzwurzeln und Regeneration bei starker Verwundung |
| Torbrecher | Eid des Unbeugsamen | Schutz nach schweren Treffern |
| Frostklaue | Ewiger Winter | Kleines Frostfeld unter dem getroffenen Monster |
| Nachtzahn | Seele der Nacht | Schutzschleier beim Verlassen der Tarnung |
| Rauchnarbe | Atem der Asche | Kleine Feuerwelle |
| Grimmfaust | Ruf der Horde | Kritische Treffer fördern Ausdauer naher Teammitglieder |
| Eisenschmied | Herz aus Stein | Schutz wächst im Stand im Kampf |
| Graurücken | Zorn des Nordens | Bei niedrigem Leben nächster direkter Angriff gestärkt |

## Bedienung, Grafik und Klang

Rucksackfilter, Reiter bei der Ausrüstung und Werkbank ohne zusätzliche dauerhafte HUD-Taste. Vorher und nachher vergleichen, Drehansicht, Zahlung bestätigen, kurze überspringbare Verschmelzung. Runder Steintisch, schwebende Runen, Tiegel, Bücher, Kristalle. Tharion prüft die Zeichen durch eine Lupe, bearbeitet sie mit Werkzeug, Funken und dezentem Klang.

Weiß graviert, Grün glimmt, Blau pulsiert alle 10–15 s, Violett wandert mit wenigen Partikeln, Gold bekommt Elementbewegung, Rot eine individuelle Reaktion. Glut wandert vom Griff zur Spitze, Frost bildet Kristalle, Sturm springt zwischen Bogenenden, Blut pulsiert zum Griff, Heilung funkelt golden, Herz der Eiche wächst als Rankenmuster. Bestehende Modelle, Blender und lokale GPU bevorzugen. Gemeinsame Texturen und Shader statt Kopien jeder Kombination. Kostenpflichtige Bildgenerierung nur gezielt einsetzen. Keine dynamische Lichtquelle pro Rune. Zeitversetzte Effekte, bei etwa 12 m vereinfachen, ab 25 m nur Gravur. Grafikeinstellung und iPad-Lasttest.

## Wechsel und Betrieb

Je gültiger alter Ausrüstungsgravur einmalig 50 Staub. Eine Figur mit mindestens einer solchen Gravur erhält außerdem eine seltene Wahlrune mit einmaligem kostenlosem Einsetzen und einen Brief Tharions mit dem Betrag. Alte Boni entfernen. Reiserunen, Runenstahl, Meisterstücke und Signaturen erhalten. Keine Umwandlung von Reiserunen. Fortsetzbare, versionsgesicherte Migration vor Freischaltung auf Kopie prüfen, einschließlich Todesbeutel, Handel, zweitem Laden und Rollen. Sicherung vor Live-Wechsel. Keine Spielstände im Repository.

## Alle regulären 3D-Effekte · 1.3.34 · 26. Dezember 2026

**R08.** Im [Vergleich](https://eichenwacht.klue.de/#runen) zuerst das Ausrüstungsteil wählen. Die fünf zugehörigen Steine lassen sich in allen regulären Güten vergleichen. Gewöhnlich bleibt statisch, Ungewöhnlich glimmt, Selten pulsiert, Episch zeigt zusätzlich Funken. Erst Legendär zeigt die individuelle Form.

| Platz | Motive auf Legendär |
| --- | --- |
| Waffe | Glutspirale, wachsende Eiskristalle, Sturmblitze, roter Doppelpuls zur Hand, gezackte Spaltwellen |
| Brustschutz | Eiserne Sechsecke, Spiegelrauten, Herz, Dornen, Wächterschild |
| Armschienen | Fadenkreuz, Berserkerkrallen, Geschicksschleife, Kraftwinkel, Geweih |
| Stiefel | Windwirbel, Flügel, Ausdauerbögen, Kompass, Schattenmond |
| Amulett | Fokusbahn, Heilstrahlen, Geistspirale, Blüte, drei verbundene Ringe |

Alle fünf Plätze beginnen zeitversetzt im Abstand von 2,4 Sekunden. Ein Puls dauert 2,6 Sekunden und wiederholt sich nach zwölf Sekunden. Arme und Beine einer Seite bewegen die Zeichen mit dem jeweiligen Gelenk. Ab zwölf Metern und bei niedriger Grafik leuchtet nur noch eine Seite jedes Paars mit vereinfachter Geometrie. Ab 25 Metern entfallen alle Effektaufrufe. Reduzierte Bewegung unterdrückt die automatischen Pulse. In der Vorschau lassen sie sich von Hand starten.

Isolierte WebKit-Messung mit 32 Trägern, je fünf legendären Runen, gemischten Motiven und 24 Stichproben über zwölf Sekunden. Maximal 52 zusätzliche Zeichenaufrufe und 10.666 Dreiecke in der Nähe, 36 und 936 bei niedriger Grafik oder zwölf Metern, null bei 25 Metern. Die Messung erfasst nur die Runen. Die Bildrate im Spiel auf dem iPad bleibt zu prüfen.

## Runenwörter und Lehre · 1.3.29 · 26. Dezember 2026

**R07 · 1.3.32.** Die drei Waffenprototypen sind bereit für die Sichtprüfung. Unter [Runen in 3D](https://eichenwacht.klue.de/#runen) jeweils Legendär und „Leuchten auslösen“ wählen. Schwert mit Glut drehen und den Weg vom Griff bis zur Spitze verfolgen. Beim Stab mit Frost auf die wachsenden Kristalle achten. Beim Bogen mit Sturm müssen die Blitze beide Enden verbinden. In der Werkstatt und beim Betrachten eingesetzter Steine startet „Ansicht zurücksetzen“ den Effekt erneut. Bei reduzierter Bewegung erfolgt die Wiedergabe nur auf Abruf. Im Adminprofil über `/test 100` jeden Stein auf allen regulären Stufen durchgehen. Die Wahlsteine aus Beta 50 und 75 zeigen die seltene und epische Stufe.

`client/runeEffects.js` enthält die Pfade in lokalen Waffenkoordinaten, die gemeinsam genutzten Geometrien und einen Shader. Ein Durchlauf dauert 2,6 Sekunden und startet alle zwölf Sekunden, zeitversetzt je Träger. Pro sichtbarem Effekt höchstens ein zusätzlicher Zeichenaufruf ohne Lichtquelle oder Schatten. Ab zwölf Metern und bei niedriger Grafik nur 26 Dreiecke, ab 25 Metern keine Effektzeichnung. In R07 blieben gewöhnliche Steine, die übrigen Runenarten und bisherige Gravuren statisch. Im isolierten Browserlauf ergaben 32 gleichzeitig ausgelöste legendäre Effekte 32 Zeichenaufrufe und 10.512 Dreiecke, vereinfacht 832 Dreiecke. Bei normalem Zeitversatz waren in 24 Stichproben höchstens acht sichtbar. Die visuelle Abnahme und der Lastvergleich im Spiel auf dem iPad bleiben offen. R08 baut auf diesen drei Mustern auf.

**R06.** Alle zwölf Wörter wirken mit den im [Handbuch](../HANDBUCH.md#runenwörter-ab-seltener-güte) aufgeführten Startwerten. Drei angelegte Steine ab Selten reichen aus. Weder ein Hinweis noch ein Besuch der Werkstatt sind dafür nötig. Die schwächste Rune bestimmt die Güte. Bei zwei vollständigen Wörtern hat die letzte noch passende Wahl Vorrang. Sonst gewinnt das stärkere, bei gleicher Güte die Reihenfolge der Tabelle. Eine Wahl lässt sich außerhalb des Kampfes kostenlos ändern. Die Entdeckungen bleiben nach Ablegen, Tod und erneuter Anmeldung erhalten.

**Runenbuch.** Über Figur oder Werkstatt öffnen. Die Auswahl zeigt den Ausrüstungsplatz, die wirksame Güte und Hinweise zu noch fehlenden, losen oder bereits in anderen Stücken eingesetzten Steinen. Im Adminprofil belegt „Dieses Wort testen“ drei virtuelle Plätze in der gewählten Güte und entfernt andere Teststeine. Unbelegte Plätze behalten ihre echten Boni. Permanente Entdeckungen und die echte Wortwahl bleiben im Test unverändert. Beta 50 und 75 nutzen die reguläre Entdeckung mit ihren Wahlrunen.

**Kampfregeln.** Auslösepausen hängen an der Figur. Übungsziele, Flächennebentreffer und Folgetreffer zählen nicht als eigener direkter Angriff. Sturmbringer zählt die drei Waffenmanöver, je Aktion höchstens einmal. Asche und Glut springt auf einen erreichbaren Gegner über, der übergesprungene Brand kann selbst nicht weiterspringen. Felsenbruch gilt gegen Elitegegner, Golems, Kolosse, Schattenritter, Kronenwächter, Käfer, Krabben und Orkhäuptlinge. Der Folgetreffer muss dasselbe Ziel treffen. Unbeugsam löst Fesseln und Verlangsamungen, Betäubungen bleiben bestehen. Die Letzte Bastion beginnt beim Ablauf oder Verbrauch eines tatsächlich ausgelösten Wächterschilds.

**PvP.** Halbe Zusatzwerte bei Blutmond, Sturmbringer, Nachtwanderer, Morgenwacht, Segen der Eiche und Dornenpfad. Die Herkunft des Wächterschilds bestimmt die Halbierung bei Letzte Bastion. Licht der Hoffnung prüft den PvP-Zustand des Empfängers. Unbeugsam hat im PvP die doppelte Pause. Winterjäger, Asche und Glut und Felsenbruch gelten gegen Monster.

**R10 anteilig.** „Tharion, erklär mir die Runen“ in Goldhain öffnet fünf freiwillige, wiederholbare Seiten mit NPC-Stimme und direkter Wahl zwischen Winterjäger und der kostenlosen Übung. Für Inschriften und Schriftrollen gibt es feste Kombinationshinweise. Die selbständige Arbeit der KI kam mit 1.3.36 hinzu.

## Historischer Stand 1.3.28 · 26. Dezember 2026

**Werkstatt.** Bei Sivra bis Selten und bei Tharion bis Legendär. „Rune wählen“ zeigt bei mehreren Stapeln die Auswahl. „Rune einsetzen“ listet die passenden Stücke mit angelegten zuerst. „Rune entnehmen“ zeigt alle gebundenen Runen, auch bei leerem Vorrat an losen Steinen. Die Vorschau in 3D bleibt kostenlos. Vor der Bestätigung sind beide Teile und der konkrete Preis sichtbar. Das Entfernen gibt beide unversehrt zurück. Die Sperre schützt lose Steine vor Verbrauch in der Werkstatt.

**Admin-Test.** Mit `/test 100` unter Rucksack → Runenwerkstatt → Test-Runen außerhalb eines Kampfes die Plätze einzeln belegen. Das funktioniert auch unterwegs ohne eigene Ausrüstung. Erneutes Antippen entfernt eine Test-Rune, „Alle Test-Runen entfernen“ setzt die fünf Plätze zurück. Jeder Testplatz ersetzt den regulären Bonus, solange er belegt ist. Es entstehen keine handelbaren Steine. Abmeldung, Tod, Serverneustart oder `/test aus` beenden den Test. Normale Aufträge in der Werkstatt verändern weiterhin den echten Besitz.

**Beta-Start.** Für bereits aktive und neue Figuren gilt die aktuelle Beta-Stufe. Mit 50 gibt es pro Platz eine seltene Rune bei Sivra oder Tharion, mit 75 pro Platz eine epische bei Tharion. Jede Wahl ist einzeln zu bestätigen und bringt die regulären Kosten für einen Ein- und Ausbau mit den aktuellen Rabatten. Bei Inschriftenrang 50 sind das 108 Gold und 23 Staub je Rune, bei 75 sind es 260 Gold und 56 Staub. Danach gelten normale Preise und Spielregeln. Das Upgrade auf 75 eröffnet die epische Auswahl auch bei zuvor genutztem Rang 50. Offene seltene Ansprüche verfallen beim Upgrade.

**R01 und R10.** Der Umstieg erfolgt pro Figur mit Versionsmarke. Der persönliche Brief ist bis zur Nutzung des kostenlosen Einsetzens in der Werkstatt zu lesen. Die Wahl ist einmalig und die Ermäßigung an Art und Güte des gewählten Steins gebunden. Wer ihn vorher tauscht oder verbraucht, kann später eine gleichartige seltene Rune kostenlos einsetzen. R01 ist für alle regulären Steine umgesetzt. Die sechste Güte folgte mit R09. Die KI kann bestückte Stücke regulär ausrüsten. Eigenständige Aufträge folgten mit R10.

**Aufbewahrung.** Der Schlüssel verbindet die ID des Ausrüstungsstücks und die Runen-ID mit einer Tilde. Gleiche Kombinationen stapeln. Das erste Exemplar wird angelegt, bearbeitet oder übertragen. Weitere Exemplare mit abweichenden Metadaten liegen in `gearCopies`. Die Signatur der Herstellung und die der Runenkunst sind getrennt. Der Hauszustand bleibt unabhängig vom Zustand eingelagerter Waffen.

**Kampf.** Werte und Chancen je Güte stehen in `client/runeLore.js`. Lebensentzug bezieht sich auf den tatsächlich verlorenen Lebensanteil des Hauptziels. Flächen, Übungsziele, Rückwürfe und Folgetreffer erzeugen keine Ketten. Gegen Monster ohne Rüstungswert bringt Spaltung die halbe Durchdringung als Prozentbonus. Glut verwendet den viersekündigen Brand, Frost bremst für 1,5 Sekunden, bei Elite halb so lange. Weltbosse und Dungeonbosse sind vor der Runenbremse geschützt. Sturm trifft ein weiteres gültiges Ziel im Umkreis von fünf Metern mit 40 % des wirksamen Schadens vor Elementanpassung. Die drei Auslösepausen von 4, 3 und 2 Sekunden bleiben beim Waffenwechsel an der Figur. Der Wächter schützt nach einem überlebten Treffer unter 25 % Leben bis zu acht Sekunden lang, danach gilt der Rest der 90 Sekunden Pause.

**PvP.** Direkte prozentuale Schadensboni, Rüstungsdurchdringung, zusätzliche kritische Chance, Minderung, Schildstärke, Lebensentzug, Rückwurf, Verkürzung von Fesseln und elementare Auslösechancen sind gegen Spieler halbiert. Glut verursacht bei Auslösung bis zu vier Punkte vor Abwehr. Frost bremst höchstens 0,75 Sekunden. Sturm springt zwischen Spielern nur in der Arena über. Die bisherigen Schadensgrenzen für den Haupttreffer bleiben bestehen. Die Rollenbalance und die Auswirkungen der abgelösten Schutzgravuren bleiben unter R11 zu prüfen.

## Zwischenstand 1.3.25 · 26. Dezember 2026

R01–R04 umfassen bisher 125 lose Runen, Handel und Markt, eine persönliche Staubmenge, Sperren gegen Bearbeitung, eigene Beutewürfe und die Werkstätten. Sivra in Lichtfurt arbeitet bis Blau. Tharion in Goldhain beherrscht alle fünf regulären Stufen. Das Umformen kostet wie das geplante Einsetzen. Bei vollem Beitrag bringen Weltbosse zusätzlich fünf Staub, Champions und Wächter mit 50 % drei Staub, andere zugelassene Quellen mit 5 % einen Staub. Spieler prüfen das Ergebnis mit den Kosten vor der Bestätigung. Der Server prüft erneut und verwirft veraltete Aufträge.

R07, R08 und R12 bieten eine zweisprachige Vorschau unter [Runen in 3D](https://eichenwacht.klue.de/#runen). Alle losen Steine haben eine drehbare [Einzelansicht](AUSRUESTUNG_3D.md). Die Prüfung aller fünf Plätze am Gerät steht aus. Die Auswahl der Wörter und die Effekte auf der Homepage dienen der Vorschau.

Damals geplant war die durchgängige Einzelstückzuordnung aus R01/R02, auch in Hauslager, Beutel, Handel und Ausrüstung, dann R04/R05 gemeinsam prüfen. Die Proberoutinen in `server/runeMigration.js` greifen im laufenden Spiel nicht ein. Bestehende Gravuren behalten ihre Wirkung. Vor der echten Umstellung Kampfwerte, Entnahme, Brief, Wahlrune und Wiederanmeldung gemeinsam prüfen.

## Zwischenstand 1.3.26 · 26. Dezember 2026

R01, R02 und R04 verwenden in der **Sockelvorschau** den gemeinsamen Schlüssel aus `client/runeSockets.js`. Die Simulation trennt genau ein Exemplar aus dem Stapel, berechnet Einsetzen und Entnahme mit den Fertigkeiten der Figur und lässt den echten Besitz unverändert. Die Werkstatt zeigt passende Ausrüstung und setzt einen drehbaren Stein auf die Modelloberfläche. Aus der Vorschau lässt sich keine Serveraktion auslösen.

Vor der Freigabe des Bindens den Rückweg über Hauslager, Beutel, Handel, Tod und Wiederanmeldung mit mehreren gleichen Stücken prüfen. Kampfwerte, Bestätigung und Migration bleiben gemeinsam vorzubereiten. Bestehende Gravuren gelten weiter.

## Zwischenstand 1.3.27 · 26. Dezember 2026

R04 und R10 haben eine freiwillige Einführung bei beiden Schmieden. Bei leerem Bestand zeigt die Werkstatt den Unterschied zwischen losen Runen, Gravuren und Reiserunen. **Mit Leihsteinen üben** zeigt für jede der 25 Arten das Ergebnis der ersten Verschmelzung einschließlich der persönlichen Kosten eines echten Auftrags. Die Übung sendet keine Inventaraktion. Für eigene Steine bleiben Verschmelzen, Umformen und Zerlegen mit Bestätigung verfügbar.

Der Einstieg war mit leerem Bestand auf einen Beutehinweis beschränkt. Ein Tipp auf den Namen per Maus konnte daneben gehen, auch die Aktionspause konnte Anfragen verschlucken. Die Werkstatt prüft die Entfernung am Server vor dem Öffnen und bei jedem Auftrag erneut. Die angezeigte Rune aus dem Rucksack wird übernommen. Sperren, fehlende Beträge und die Lehrlingsgrenze bleiben sichtbar. Die Navigation führt vom Rucksack zur gewählten Werkstatt.

R01/R02 und die echte Aktivierung der Sockel mit R05 folgten ab 1.3.28. Keine automatische Vergabe von Steinen und keine Änderung der Beutequoten oder laufender Gravuren.
