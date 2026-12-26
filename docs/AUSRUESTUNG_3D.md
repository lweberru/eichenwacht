# Eichenwacht · Sichtbare Ausrüstung und Gegenstände in 3D

26. Dezember 2026 · Parallel zu [Runenkunst](RUNENKUNST.md) · [3D-Ausbau](3D-AUSBAU.md) · [Funktionsstand](../FEATURES.md)

## Zielbild

Beim Wechsel von der Stahlklinge zum Lichtbrecher erkennt man die neue Waffe im Rucksack, in der Hand und am Schattenriss. Beim Anlegen eines Frostwacht-Harnischs verändern sich Brust und Rücken derselben Figur. Gesicht, Körperbau, Kleidung an den freien Stellen und die gewählten Farben bleiben erkennbar. Auch Mitspieler und KI tragen ihre tatsächliche Ausrüstung. Wer ein Stück näher betrachten möchte, kann es allein drehen, heranzoomen und seine Verzierungen von allen Seiten betrachten. Das gilt auch für Fundstücke, Zutaten und Bücher.

Die Bestandsaufnahme beschreibt 1.3.24. Die Entwurfsziele und Abnahmebedingungen reichen über den ersten spielbaren Stand hinaus. Der Fortschritt steht am Ende.

## Bestand und Umfang

Die Zählung verwendet eindeutige Schlüssel aus `catalog(true).names` in `client/martialEconomy.js`. Stand 1.3.24 umfasst 181 Schlüssel. Mit den 125 regulären Runen des parallelen Arbeitsstands ergeben sich 306. Mengen, Besitz, Signaturen, eingebaute Runen und Farbauswahlen erzeugen keine weiteren Grundmodelle.

| Gruppe | Anzahl | Umfang |
| --- | ---: | --- |
| Waffen | 35 | Sieben Familien mit je fünf Güten |
| Schutz und Schmuck | 55 | Elf Familien mit je fünf Güten |
| Mythische Siegelringe | 8 | Eigene Motive aus `client/finds.js` |
| Lehrbücher | 20 | Alle Schlüssel aus `manuals`, erkennbar an Einband, Schließe und Schulzeichen |
| Grundbestand | 25 | Holz, Erz, Kraut, Fisch, Trank, Getreide, Fleisch, Landbrot, Braten, Brot, Truhe, Gold, Rubin, Harz, Splitter, Tau, Fackel, Kern, Pfeil, Dietrich, Verband, Pergament, Reiserune, Flöte und Laute |
| Weitere Pflanzen | 9 | Nessel bis Wurzel, je eigene Blatt-, Blüten- oder Wurzelform |
| Weitere Tränke | 7 | Mana bis Einsicht, unterscheidbare Flaschen, Verschlüsse und Etiketten |
| Schriftrollen | 10 | Silhouetten der aufgerollten Ränder, Siegel und Zeichen je Spruch |
| Kampfkunstmaterial | 12 | Leder, Öle und Salben, Wicklung, Essenz, Pulver, Runenstahl, drei Spitzen, Staub und Schnur |
| Reguläre Runen | 125 | 25 Zeichen in je fünf Fassungen aus `client/runeLore.js` |

Für jede ID eine konkrete, rundum ausgearbeitete 3D-Variante und ein eigenes daraus abgeleitetes Symbol. Gemeinsame Grundformen sind ausdrücklich vorgesehen. Beispiel für Bücher sind austauschbare geprägte Deckel, Rücken und Verschlüsse. Die acht vorgesehenen mythischen Runen und künftige Fragmente bei Aufnahme in den Katalog ergänzen. Die Reiserune behält ihre eigene Form. Persönlicher Runenstaub als Kontostand erhält ein gemeinsames Schalenmotiv. Acht Kleidungsvarianten sowie Arbeitsgeräte zum Angeln, Fällen und Schürfen separat prüfen. Die Holzfälleraxt und die Streitaxt haben verschiedene Aufgaben.

### Ausgangslage vor 1.3.25

- `client/gear.js` definiert Güten, Stücke und 15 Plätze einschließlich Kleidung. `equipmentView` liefert unter anderem Waffen-, Brust- und Schildstufe sowie weitere Teile als Kennungen. Nahkampf, Fernkampf und Magie belegen eigene Plätze. In der Hand erscheint die aktive Waffe.
- `client/realisticHero.js` wählt über `resolveHeroKey` aus 24 Körpervorlagen für vier Völker, zwei Körpervarianten und drei Rollen. Bei angelegtem Brustschutz erscheint der Ritterkörper. Kleidung und Rüstung sind bereits in die Vorlagen eingearbeitet. Eine einfache zusätzliche Schicht würde doppelte Ränder und Durchdringungen verursachen.
- Sieben Waffenmodelle und ein Schildmodell werden je Typ als GLB geklont. Die Stufe verändert an diesen geladenen Modellen kaum die Gestalt. Der Umhang hat einen beweglichen Ansatz. `client/avatarRegalia.js` ergänzt unter anderem Helm, Ring und Amulett. Schulter, Arme, Beine, Stiefel und Hals haben im realistischen Pfad noch keine eigenständige vollständige Ausstattung.
- `client/itemArt.js` nutzt unter anderem die gemalten Tafeln `art/waffen.webp` und `art/ruestung.webp`. Die Figur in `client/character.js` und `client/wardrobe.js` besitzt bereits eine Drehansicht. Die Gegenstände brauchen denselben Zugriff aus `client/loadout.js`.
- `client/view.js` kann bei geänderter Ausstattung die ganze Figur neu erzeugen. Das ist bei häufigen Waffenwechseln und nachgeladenen Modellen ein wichtiger Messpunkt. `client/models.js` enthält den vereinfachten Ersatzpfad.

## Gestaltung

Bestehende Namen und Eigenschaften aus `client/gear.js` bestimmen die Motive. Material, Umriss und Bauweise tragen den Qualitätsunterschied bis zur kleinsten Anzeige. Reichweite, Trefferfläche, Handposition und Beweglichkeit bleiben gleich. Ein außergewöhnliches Stück darf auch feiner und schlanker werden.

| Güte | Schwert | Brustschutz | Armschienen |
| --- | --- | --- | --- |
| I · Gewöhnlich | Stahlklinge mit gerader Parierstange und Ledergriff | Bewegliche Kettenreihen, Ledersaum | Glattes Leder und zwei Riemen |
| II · Ungewöhnlich | Wachschwert mit breiter Fehlschärfe und Messingknauf | Überlappende Schuppen und Nietenreihen | Jägerschienen mit gesteppten Kanten |
| III · Selten | Falkenschneide mit geschwungenen Flügeln am Griff | Frostwacht-Harnisch mit kühlen, kantigen Platten | Klippenschienen mit gestuften Stahlrippen |
| IV · Episch | Mondstahl mit silberner Hohlkehle und Mondsichel | Gewand der Asche mit dunklen Lamellen über Stoff | Sturmschienen mit durchbrochenem Blitzmotiv |
| V · Legendär | Lichtbrecher mit geteilter Krone am Griff und Kristalleinlage | Kronenpanzer mit getriebenem Wappen und Goldrändern | Adlerklauen mit einzeln gefassten Federn |
| VI · Mythisch | Für spätere Inhalte reserviert | Für spätere Inhalte reserviert | Für spätere Inhalte reserviert |

Die acht vorhandenen mythischen Ringe erhalten jeweils eine eigene Fassung und ein klar lesbares Bossrelief. Die für diese Ringe geltende sechste Güte fügt den übrigen Familien keine neuen Spielwerte hinzu.

### Formen und Verankerung

| Familie | Erkennbares Merkmal | Befestigung und Prüfung |
| --- | --- | --- |
| Schwert, Rapier, Axt, Streitkolben | Parierstange, Korb, Axtblatt, Schlagkopf | Bestehender Griff der Waffenhand, lokale Achse und Spitze je Modell kalibrieren |
| Bogen, Armbrust | Wurfarme, Sehne, Schaft und Bügel | Stützhand, Auflage und Abschusspunkt in Ruhe und beim Schuss prüfen |
| Zauberstab | Astgabel, Krone und gefasster Stein | Griff und `weaponTip` für Zauberursprung erhalten |
| Schild | Rand, Buckel, Wappen und Schildform | Linke Hand mit Innengriff, Unterarm frei, Ausblenden des Magierschilds respektieren |
| Brustschutz, Beinzeug | Kette, Stoff, Schuppen oder gegliederte Platten | Am vorhandenen Skelett gewichten, Hüfte und Knie beim Reiten und Sitzen testen |
| Schultern, Hals | Schulterkappen und Kragenhöhe | Schlüsselbein und Oberarm getrennt bewegen, Hals bei Kopfdrehung frei lassen |
| Armschienen, Stiefel | Stulpen, Schnallen, Schaft und Sohlen | Unterarme paarweise, Fuß und Unterschenkel getrennt, Bodenkontakt erhalten |
| Helm | Kappe, Visier und Krone | Kopf, Haarkürzung und Ohrenausschnitte je Volk, Option zum Verbergen erhalten |
| Umhang | Schnitt, Saum und Schließe | Bestehenden `cloakPivot` erhalten, Abstand zu Schulter und Sattel prüfen |
| Ring, Amulett | Fassung, Siegel und Kettenform | `ring_01_l` und `spine_03` verwenden, Abstand zum Harnisch anpassen |

## Technischer Aufbau

1. **Ein gemeinsamer Katalog.** Aus den Spieltabellen ein versioniertes Verzeichnis erzeugen. Je ID stehen dort Familie, Güte, Modellteile, Materialregionen, verdeckte Körperflächen, Befestigung, Detailstufen, Maße, Vorschaukamera und Symbolposition. Ein Prüfbericht nennt fehlende und doppelte Zuordnungen. Neue Einträge in den Spieltabellen lösen einen sichtbaren Prüfhinweis aus. Die Einträge enthalten ausschließlich Darstellung.
2. **Körper vorbereiten.** In Blender an den realen 24 Vorlagen zuerst prüfen, welche Flächen unter Kleidung durchgehend vorhanden sind. Fehlende Unterkleidung ergänzen und verdeckbare Bereiche an Nähten aufteilen. Passformen pro Volk und Körperbau aus einer gemeinsamen Vorlage ableiten. Vorhandene Gewichte übertragen, Gelenkränder von Hand korrigieren. Divers über die bestehende Körperwahl testen. Die neutralen Bereiche behalten die Farben aus `client/avatarColors.js`.
3. **Nur betroffene Teile austauschen.** Aus den sichtbaren IDs und Anzeigeoptionen einen Schlüssel bilden. Beim Wechsel die passende Geometrie im Hintergrund bereitstellen und in einem Bild tauschen. Figur, Skelett, Animation, Reittier, Namensschild und Kameraziel bleiben bestehen. Veraltete Ladeantworten verwerfen. Ein Arbeitsgerät verdrängt die Waffe vorübergehend, beim Rückwechsel kehren Waffe und Gravur gemeinsam zurück.
4. **Rüstung zusammenfassen.** Körper und flexible Teile mit kompatiblen Knochenindizes, Gewichten und Materialtafeln zusammenführen. Verdeckte Dreiecke beim Zusammenbau weglassen. Paarige starre Platten können vollständig an ein Gelenk gewichtet werden. Beweglicher Umhang und austauschbare Handobjekte bleiben getrennt. Materialien und unveränderte Geometrien teilen, nur das Skelett und veränderliche Zustände pro Figur halten. Gleiche Zusammenstellungen über einen begrenzten Zwischenspeicher wiederverwenden.
5. **Übertragung klein halten.** Bestehende öffentliche Ausstattungsdaten nutzen und nur fehlende sichtbare Informationen ergänzen. Effekte am konkreten Exemplar ausrichten. Eine Figur kann zwei gleiche Schwerter mit verschiedenen Runen besitzen. Bei einem reinen Runenwechsel nur das Zeichen und den Effekt aktualisieren. Keine Modellpfade aus Spielertexten, keine Besitzdaten anderer Spieler übertragen. Kampfwerte, Ausrüstung und Handel bleiben serverseitig.
6. **Runen abstimmen.** Die fünf Plätze aus [Runenkunst](RUNENKUNST.md) erhalten Materialmasken und Verlaufspunkte an aktiver Waffe, Brust, Armschienen, Stiefeln und Amulett. Statische Gütemerkmale lassen die aktive Rune klar hervortreten. Glut, Frost und Sturm gemeinsam mit R07 prüfen. Den zeitversetzten Puls, die Entfernung und die Abschaltbarkeit mit R08 teilen. Keine eigene Lichtquelle je Stück und keine Modellkopie pro Kombination.

### Herstellung und Symbole

- Vorhandene GLBs und die im lokalen Produktionsverzeichnis verfügbaren Werkzeuge `tools/studio/prep_weapon.py` und `tools/studio/rig_character.py` als Ausgangspunkt verwenden. Größen, Richtung, Griff, Spitze, Knochen und Nullstellung je Familie dokumentieren. Lokale GPU und Blender für Varianten, Detailreduktion, Materialberechnung und Serienbilder nutzen. Kostenpflichtige Bildgenerierung ist für die Serienfertigung nicht eingeplant.
- Pro Stück eine rundum geschlossene Ansicht mit Innenseiten, Rückseite und Beschlägen erstellen. Daraus die tragbare Variante und vereinfachte Ferngeometrie ableiten. Kleine Fasen, Gravuren und Nähte in Normalen- und Rauheitskarten übertragen. Die Silhouette bleibt echte Geometrie.
- Symbole vorab in Blender mit identischem warmem Hauptlicht, kühlem Streiflicht und transparentem Hintergrund rendern. Waffen diagonal, Brust frontal mit leichter Drehung, Schmuck großformatig. Spitzen und Griffe vollständig im Bild halten. Pro Güte die echte Variante rendern. Stufenzeichen, Stapelzahl, Sperre und Rune separat im UI platzieren.
- Auf 32, 48 und 64 Bildpunkten prüfen, insbesondere die Lesbarkeit vor dunklen und hellen Hintergründen sowie in Graustufen. Bilder mit Rand gegen Farbübersprechen in kleine WebP-Tafeln je Gruppe packen. `art()` bleibt gemeinsamer Einstieg für Rucksack, Charakter, Schnellleiste, Händler, Lager, Beute, Herstellung und Belohnungen. Eine volle Tasche lädt ausschließlich die benötigten Bildtafeln.

### Bedienung der Einzelansicht

Im Gegenstandsdetail öffnet **In 3D ansehen** bzw. **Inspect in 3D** die Ansicht. Ziehen dreht, zwei Finger oder Mausrad zoomen. Pfeiltasten drehen, Plus und Minus zoomen, eine Taste setzt die Ansicht zurück. Sichtbares Schließen, Escape und Zurück führen mit gleichem Filter, Eintrag und Scrollstand zurück. Gesten in der Ansicht steuern weder Kamera noch Figur. Keine zusätzliche dauerhafte HUD-Taste.

Zunächst erscheint das Symbol. Erst beim Öffnen das Modell der gewählten ID laden. Kamera aus Modellmaßen berechnen, sehr kleine Stücke automatisch vergrößern. Ein neutraler Ausstellungsgrund und eine zweite Lichtstellung machen Kanten und Gravuren sichtbar. Bei Ausrüstung zwischen Einzelstück und Vorschau am eigenen Körper umschalten. Anprobieren ändert keinen Inventarzustand. Beim Schließen den Zeichenprozess anhalten, Ladeaufträge entwerten und Referenzen freigeben. Bei Fehlern bleiben Bild, Name und Bedienung verfügbar. Den Betrachter mit Figurenansicht, Runenwerkstatt und später der Grafikvorschau auf der Homepage teilen.

## Leistung und Abnahme

Die Zahlen aus [3D-Ausbau](3D-AUSBAU.md) sind historische Orientierung. Vor dem Piloten einen aktuellen Vergleich auf demselben iPad Air in hoher Qualität und auf einem Desktop aufnehmen. Feste Kamera, identische Ausrüstung, gleiche Figurenanzahl, identisches Wetter und wiederholbarer Kampf in einer isolierten Welt. Kaltstart und warme Wiederholung getrennt messen.

| Bereich | Vorschlag für die Freigabe |
| --- | --- |
| Eigene Figur und Nähe bis etwa 12 m | Volle Form und Materialqualität. Höchstens ein zusätzlicher Zeichenaufruf je naher Figur durch zusammengefasste Rüstung. Ziel für die gesamte Szene ist der bisherige Aufwand. |
| Etwa 12 bis 25 m | Vereinfachte Kleinteile, auf Materialtafeln gebackene Beschläge, reduzierte Runen. |
| Ab etwa 25 m | Silhouette, Waffenart, Farben und statische Gravur erhalten. Kleine Schmuckgeometrie entfällt. Wechsel mit getrennten Hin- und Rückschwellen gegen Flackern absichern. |
| Laden | Keine hochauflösende Einzelansicht beim Weltstart. Sichtbare eigene Teile zuerst, dann Figuren in der Nähe. Uploads und Shader-Vorbereitung über mehrere Bilder verteilen. Modellfehler führen zum vorhandenen Ersatzpfad. |
| Vergleich | Mindestens drei gleich lange Läufe je Szene. Bildzeit p95 und p99, Spitzen über 50 und 100 ms, Zeichenaufrufe, Dreiecke inklusive Schatten, Texturen, Speicher und Ladevolumen erfassen. Server-Takt, Paketabstände und RTT danebenhalten. |
| Entscheidung | Ziel ist gleiche oder bessere Bildzeit. Bei mehr als 3 % schlechterer p95, wiederholt schlechterer p99 oder neuen sichtbaren Hängern nacharbeiten. Nach 20 Anzeigen und Wechseln muss sich der Speicher stabilisieren. |

Besonders zu prüfen sind zehn unterschiedlich ausgestattete Figuren vor dem Schloss, eine berittene Gruppe, ein Bosskampf mit Flächenzaubern und fünf aktiven Runen je Figur sowie schnelles Wechseln zwischen Waffe, Arbeitsgerät und Vorschau. Die Einzelansicht teilt sich nach Möglichkeit einen vorhandenen Renderer. Bei ruhender Ansicht ohne Animation nur nach Interaktion neu zeichnen. Welt und Kampf laufen beim Betrachten weiter.

## Arbeitspakete und Übergabe

- [x] A00 · Katalog, Familien, Qualitätsstufen, bestehende Montagepunkte, Lücken und Schnittstelle zu Runen erfassen.
- [ ] A01 · Prüfkatalog mit allen IDs, Bericht über vorhandene Modelle und Symbole, Referenzmessungen und feste Kamerapositionen erstellen.
- [ ] A02 · Pilot mit fünf Schwertern, fünf Brustteilen und fünf Armschienen. Je ein Vergleichsbild am selben Körper von vorn, hinten und im Kampf sowie die zugehörigen 15 kleinen Symbole erzeugen.
- [x] A03 · Einzelansicht mit Drehung, Zoom, Anprobe, Rückkehr und Ladefehlern in beiden Sprachen an Rucksack und Charakter anbinden.
- [x] A04 · Gelenkpositionen, Sitz der sichtbaren Ausrüstung und Oberflächen auf allen 24 Vorlagen und den zwölf abgeleiteten Formen geprüft.
- [ ] A04 · Reittiere und Pilot mit Glut, Frost und Sturm auf dem iPad abnehmen. Wechsel direkt am selben Skelett für alle Teile bleibt ein eigener Ausbau.
- [ ] A05 · Übrige sechs Waffenfamilien und Schild abschließen. Nahkampf, Fernkampf, Zaubern, Arbeitsgeräte und Waffenwechsel testen.
- [ ] A06 · Helm, Beinzeug, Stiefel, Schultern, Kragen, Umhang, Ringe und Amulett einschließlich aller acht Siegelringe abschließen. Damit sind 98 Ausrüstungsstücke abgedeckt.
- [ ] A07 · 63 übrige Gegenstände und 20 Lehrbücher in Serien herstellen. Alle Inventar- und Handelsansichten auf die neuen Symbole umstellen.
- [ ] A08 · 125 reguläre Runen mit R07/R08 abschließen. Mit R09 die später hinzukommenden IDs ergänzen. Vollständigkeit gegen den dann aktuellen Katalog prüfen.
- [ ] A09 · Mehrspieler-, Geräte- und Langzeittest, deutsche und englische Anleitung, Homepage mit drehbaren Beispielen, Funktionsstand und Übergabe aktualisieren.

## Passform in 1.3.37 · 26. Dezember 2026

Im [Völkervergleich](https://eichenwacht.klue.de/voelker.html?set=5) ein Set wählen. Die Rolle legt weiterhin das Grundmodell fest. Ritter tragen den Brustpanzer, Magier und Waldläufer behalten Robe und Wams. Helm, Schmuck, Umhang und Schild lassen sich danach einzeln anpassen. Werkzeug, Waffe und Bewegungen können bei gleicher Körperform gewechselt werden. „Zurücksetzen“ stellt die Grundausstattung wieder her.

- `node tools/avatar-fit.mjs` misst die neutralen Oberflächen der 24 ausgelieferten GLB-Dateien sowie die zwölf mit `bodyVariant` abgeleiteten Formen. Die Tabelle in `client/avatarMeasurements.js` enthält Maße in Millimetern vor der Skalierung auf die Volksgröße. Die 3D-Vorschau, das Charakterbild und die Spielwelt verwenden dieselben Werte. Die Körpermodelle werden weiter nach Bedarf geladen.
- `client/avatarFit.js` berechnet die sechs Rüstungsbereiche einmal je geladener Geometrie aus der Gelenkzuordnung und den Maßen. Vier zusätzliche Bytes je Körperpunkt enthalten Richtung und Stärke der Erhebung sowie den Platz. Die unveränderte Oberfläche unter dem Panzer verhindert eine zweite Schicht an den Gelenken. Das Spiel verwendet weiterhin das vorhandene Skelett und die Qualitätsstufen für entfernte Figuren. Ein Ausrüstungswechsel kann die Figur weiterhin neu aufbauen. Das Modell teilt dann die Geometrien mit der vorigen Instanz.
- Zu Pferd biegt der Vertex-Shader die unteren Falten des Umhangs über den Sattel. Der Übergang folgt dem Aufsitzen, der Körperform und dem Galopp. Die Stickerei bleibt am Stoff. Figuren zu Fuß verwenden weiterhin den einfacheren Umhang-Shader. Für den Sitz wurde der Auenschecke im Stand und im Galopp geprüft.
- Am linken Handschuh der Bergzwerg-Magierin verbanden 31 Dreiecke die Hand mit dem Gürtel. Die beiden Öffnungen sind mit 27 Dreiecken getrennt geschlossen. Texturen und Gelenke blieben erhalten. `tests/held_gear.test.js` prüft Schwert- und Bogengriff im Stand, beim Angriff und im Lauf, Abstand des Umhangsaums vom Boden, UV-Nähte, freie Finger, die sechs Bereiche und die gemeinsame Nutzung von Effektgeometrien.
- `node tools/avatar-check.mjs front` erzeugt eine Tafel mit 24 Figuren. Weitere Ansichten heißen `back`, `bow`, `sprint`, `mounted` und `runes`. Für den Vergleich `bench` im jeweiligen Checkout ausführen. Playwright mit Chromium ist erforderlich. `PLAYWRIGHT_MODULE` darf auf eine vorhandene Installation verweisen.

### Messung in der lokalen Testszene

Zehn Figuren mit Set V in Bewegung, 720 × 360 Pixel, Chromium mit Software-WebGL, keine Spielwelt, Schatten oder Netzwerkverbindung. Nach fünf Aufwärmbildern folgen drei Durchgänge zu je 100 Bildern und zwei Serien mit je 20 neu aufgebauten Figuren. Das Auslesen eines Pixels nach jedem Bild erzwingt die Fertigstellung der Grafikarbeit. Die Zeiten sind keine Prognose für das iPad Air. Die Zähler beziehen sich auf registrierte Geometrien und Texturen im Renderer, nicht auf den gesamten Grafikspeicher.

| Messwert | 1.3.36 | 1.3.37 |
| --- | ---: | ---: |
| Median der drei mittleren Bildzeiten | 105,2 ms | 104,1 ms |
| p95 je Durchgang in ms | 114,8 / 108,7 / 111,6 | 115,2 / 110,8 / 108,6 |
| p99 je Durchgang in ms | 117,3 / 121,9 / 112,9 | 119,3 / 117,7 / 112,7 |
| Zeichenaufrufe im letzten Bild der Messreihe | 107 | 107 |
| Dreiecke im selben Bild | 476.372 | 476.372 |
| Geometrien vor / nach 20 / nach 40 Wechseln | 100 / 217 / 337 | 43 / 43 / 43 |
| Texturen / Shaderprogramme | 54 / 12 | 54 / 12 |

Bei den Wechseln wird dieselbe Ausrüstung wieder aufgebaut, damit die Zähler keine neuen Modelle enthalten. Die Zahl der Aufrufe variiert mit der Leuchtphase. Am Ende beider Wechselserien waren es in beiden Versionen 216 Aufrufe und 480.428 Dreiecke. In diesem Versuch bleibt der Median der p95-Werte innerhalb des 3-%-Ziels. Für die Spielwelt sind weiterhin Reittiere, Bosskampf und Schatten auf dem iPad zu messen.

## Umsetzungsstand 1.3.26

A03 ist umgesetzt. Beim Drehen leert die Ansicht vor jedem Bild die gesamte transparente Fläche. Anprobieren verwendet die geladene Figur mit einer lokalen Auswahl und gibt eigene Skelettdaten beim Wechsel frei. Die 98 Ausrüstungssymbole stammen aus der neuen Einzelansicht. Die Atlasdateien erzeugt `tools/waffen-icons.mjs`. Feine Schuppen, Schmuck und Stickerei bleiben auf die Einzelansicht und Bilder beschränkt. Waffen und Schilde erhalten ab II zusätzlich echte Geometrie am Körper.

Zehn gleich ausgerüstete Elfen mit Schwert, Schild und vollständiger Ausrüstung V, jeweils in derselben Pose bei Zeit null. Gezählt sind sichtbare Meshes und Dreiecke im Szenengraphen, keine GPU-Messung.

| Variante | Meshes | Dreiecke |
| --- | ---: | ---: |
| 1.3.25 | 150 | 488 280 |
| 1.3.26 nah | 170 | 497 480 |
| 1.3.26 bei 20 m | 90 | 485 960 |
| 1.3.26 bei 28 m | 60 | 461 360 |

Andere Figuren verlieren oberhalb von 18 m feine Verzierungen und Lichteffekte, oberhalb von 26 m kleinen Schmuck. Auf dem Rückweg erscheinen diese Details bei 15 bzw. 23 m wieder. Die eigene Figur bleibt ausgenommen. Offen sind Passform und Bildrate am iPad sowie der Vergleich aller Körpervorlagen.

## Umsetzungsstand 1.3.25

- [x] Alle 306 Schlüssel sind in der Einzelansicht erreichbar. 98 Ausrüstungsstücke, 83 übrige Dinge und 125 Runen teilen Grundformen nach Familie. Die Qualität bestimmt unter anderem Metall, Besatz, Relief und Fassungen. Die acht Siegelringe tragen die Farben der Bosse.
- [x] In Rucksack und Charakterfenster öffnet **3D** ein Dialogfenster. Ziehen und Pfeiltasten drehen, + und − oder das Mausrad zoomen. I bis V vergleichen die regulären Stufen. × und Escape kehren zur Auswahl zurück. Keine zusätzliche Spielaktion. Der Dialog teilt den vorhandenen Vorschau-Renderer und zeichnet nach Änderungen. Beim Schließen werden temporäre Modelle freigegeben.
- [x] `client/weaponGrades.js` formt sieben Waffenarten und Schilde pro Stufe einmal aus den GLB-Vorlagen. Handposition, Indexdaten, UV-Koordinaten und Texturen bleiben erhalten. `client/avatarColors.js` integriert sechs Rüstungsbereiche in die vorhandene animierte Oberfläche. Der Shader ändert Farbe, Relief und Zierlinien in der Bindepose. Das detailliertere Modell in `client/plates.js` bleibt der Einzelansicht und den Icons vorbehalten. Amulett, Helm und Ring nutzen gemeinsame Geometrien. Umhänge verwenden das eingefärbte Grundmodell.
- [x] `node tools/waffen-icons.mjs` erzeugt die WebP-Tafeln für 181 Ausrüstungs- und Inventargegenstände lokal mit Playwright und Chromium. Die übrigen 125 Symbole nutzen dieselben Vektorpfade wie die erhabenen Zeichen der 3D-Runen. Bei Katalogänderungen Anordnung prüfen und Tafeln neu erzeugen.

### Geometrievergleich am 26. Dezember 2026

Zehn identische Elfinnen mit Klinge, Schild und allen Rüstungsteilen in derselben Güte. Zählung mit `traverseVisible` direkt nach dem Aufbau der realistischen Figur, ohne Texturen und ohne tatsächliches Zeichnen. Ausgangsstand `af6886a`, Vergleich `c32379e`.

| Güte | Sichtbare Meshes vorher und nachher | Dreiecke vorher | Dreiecke danach |
| --- | ---: | ---: | ---: |
| Gewöhnlich | 90 | 478.880 | 478.880 |
| Selten | 90 | 486.560 | 487.960 |
| Legendär | 210 | 488.640 | 490.600 |

Das zusätzliche Relief am Ring erhöht die Dreieckszahl bei legendären Teilen um rund 0,4 %. Die Lichtpartikel der legendären Ausrüstung gab es bereits. Für Aussagen über Bildzeiten, Shaderkosten und reale Zeichenaufrufe ist der Gerätetest erforderlich. Bei Lehrbüchern gleicher Schule und Stufe sind die feinen Unterschiede auf 40 Pixeln schwer zu erkennen.

**Nächster Schritt** ist der direkte Vergleich am Gerät mit drei identischen Szenen. Sichtbarkeit der unterschiedlichen Brustteile und Armschienen in typischer Spielentfernung prüfen, dann zusätzliche Konturteile nur innerhalb des gemessenen Budgets ergänzen. Die Vergleichsansicht tauscht keine getragene Ausrüstung. Die vollständige Sichtprüfung aller Körpervarianten bleibt offen.

Für Änderungen die bestehenden Prüfungen in `tests/held_gear.test.js`, `tests/avatar_regalia.test.js`, `tests/avatar_colors.test.js`, `tests/graphics.test.js` und `tests/equipment.test.js` erweitern. Neue Tests in die explizite Liste von `npm test` aufnehmen. Zusätzlich alle IDs, fehlende Dateien, falsche Griffe, vertauschte Körperteile, Ausblenden, Wiederanmeldung und veraltete Ladeantworten prüfen. Eine bestandene automatische Prüfung ersetzt die Sichtabnahme von Händen, Gesichtern, Kleidung und Bewegungen auf dem Gerät nicht.
