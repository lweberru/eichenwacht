# Die drei Kampfkünste · Konzept für Eichenwacht 1.2.0

## Start in 60 Sekunden

**Stand 24.12.2026 · P09 online, P08 in der Praxisprüfung.** Ab 1.2.0 sind alle 25 Kriegerfähigkeiten, alle 25 Jägerfähigkeiten und Willenskraft spielbar. Beide Schulen haben eigene Lehrer, Übungen, Lehrbuchfunde und Versorgung. D1–D6 bleiben die Grundlage. Die Einzelhaken N01–N25 und F01–F25 sind für die Endabnahme einschließlich Grafik, Bedienung und beider Sprachen reserviert. Live läuft [1.2.1](https://github.com/lweberru/eichenwacht/commit/7809b6192cfcbfc62c6089023ab95bf606f2adfa) mit [Kampfkünsten ohne Ziel](#duelle-und-gemeinsame-regeln).

**Offen in P08** · [Vierergruppen in echten Bosskämpfen](KAMPFKUENSTE-P08C.md), [Rangunterschiede im PvP](KAMPFKUENSTE-PVP.md), [fünf auffällige Jagdprofile und Materialkosten](KAMPFKUENSTE-PVE.md) untersuchen. [T08 auf dem iPad Air](KAMPFKUENSTE-LEISTUNG.md) abschließen. Für die Praxisprobe stehen zwei dauerhafte Beta-Stufen bereit.

**Für einen neuen Chat** · „Lies AGENTS.md, den aktuellen Stand in docs/UEBERGABE.md und den Anfang von docs/KAMPFKUENSTE.md. Prüfe den Auftrag und den Arbeitsbaum. Bearbeite nur den genannten Punkt mit seinen Abhängigkeiten. Aktualisiere danach den nächsten Schritt, Häkchen und Prüfnachweis. Ohne Umsetzungsauftrag bleibt es bei der Planung.“

**Sparsam weiterlesen.** Mit `rg -n '^## ' docs/KAMPFKUENSTE.md` die Abschnitte suchen. Für eine Fähigkeit z. B. `rg 'N03|N10' docs/KAMPFKUENSTE.md`. Nur zugehörige Regeln, Grafikfamilien und Quelldateien öffnen. Für interne Produktionsschritte im eingerichteten Checkout die lokale Studioanleitung zu den Kampfkünsten unter dem Namen `KAMPFKUENSTE-STUDIO.md` verwenden. Ein öffentlicher Klon enthält nur die fachlichen Vorgaben.

| Aufgabe | Hier weiterlesen | Bestehende Einstiegspunkte |
|---|---|---|
| Regeln und Kosten | Entscheidungen, Fortschritt, Ressourcen | `client/combat.js`, `client/progression.js`, `client/vitals.js`, `server/combat.js`, `server/magic.js` |
| Treffer, Bewegung, Effekte | N01–N25 oder F01–F25, Duelle, Kombinationen | `server/game.js`, `server/projectiles.js`, `server/fields.js`, `server/techniques.js` |
| Lernen und Bedienung | Fortschritt, Bedienung | `client/grimoire.js`, `client/spellRack.js`, `client/strikepad.js`, `client/touch.js`, `client/itemArt.js` |
| Grafik einer Fähigkeit | Eintrag zur ID, Grafiklose, Abnahme | `client/motion.js`, `client/weaponFX.js`, `client/spellFX.js`, `client/fieldFX.js`, `client/effectModels.js` |
| Abgleich | Prüfplan | [Handbuch](../HANDBUCH.md#spezialangriffe), [Kampfwerte](../BALANCING.md), [Magieduelle](Magiekaempfe.md) |

### Kleine Leseportionen

Für die Übergabe reichen zunächst die ersten 15 Zeilen. Dann gezielt nach Bedarf auswählen. Die folgenden Befehle lesen nur Dokumentation aus dem Projektstamm.

```sh
head -n 15 docs/KAMPFKUENSTE.md
rg '^- .*N03 |^- .*F12 |^- .*G0[46] ' docs/KAMPFKUENSTE.md
sed -n '/^## Entscheidungen/,/^## Fortschritt/p' docs/KAMPFKUENSTE.md
```

Je Auftrag möglichst eine Regelgruppe, eine Kombination oder ein Grafiklos abschließen. Erst den betroffenen Test, dann vor einem Spielrelease den Gesamtlauf prüfen. Bei der Übergabe genügen erledigte IDs, Ergebnis und nächster Schritt. Keine wiederholten Vollausgaben von Konzept, Handbuch oder Testprotokoll.

## Arbeitspakete

- [x] P00 Konzept, 50 Fähigkeitseinträge, Grafikumfang und Übergabe festhalten.
- [x] P01 D1–D6 entschieden und 1.1.9 als Vergleichsbasis dokumentiert. Die Messläufe gehören zu P02 und P08.
- [x] P02 Gemeinsame Regeln für Lernen, Ziele, Aktionspause, Kosten, Zustände, Speichern und Wiederanmeldung. Zuerst eine kleine spielbare Probe mit N03 und F12 in einer isolierten Welt.
- [x] P03 Kriegerbuch vervollständigen. Siehe N01–N25.
- [x] P04 Jägerbuch vervollständigen. Siehe F01–F25.
- [x] P05 Lehrer, Einführung, Unterricht, Lehrbücher, Beute, Herstellung, Handel und Startvorräte.
- [x] P06 Beide Bücher, Leisten, deutsche und englische Texte, Symbole, Bewegungen und Effekte. Grafiklose G01–G10 prüfen.
- [x] P07 Kombinationen, Wechsel zwischen Kampfstilen, Gruppen, Duelle, Champions, Weltbosse und computergesteuerte Spieler.
- [ ] P08 Vergleichskämpfe, Materialbilanz, Mehrspielerbetrieb, Geräteprüfungen, Handbuch und Dokumentation abschließen.
- [x] P08b [Verfolgung und Gegenangriffe](KAMPFKUENSTE-P08B.md) für mittlere und große Landgegner, Champions und acht Weltbosse. Kreisbahnen, Flucht, Ausweichen und Gruppen prüfen.
- [x] P08c [Weltenbeben und Rollen](KAMPFKUENSTE-P08C.md) für alle acht Weltbosse. Auf vier Spieler auslegen, jede Besetzung zulassen.
- [x] P08d [Bossbelohnungen und Beta-Start](#belohnungen-und-beta-start) für die gemeinsame Praxisprobe.
- [x] P09 Beide Schulen am 24.12.2026 gemeinsam für den Onlinetest veröffentlicht. Sicherung, Übernahme der Figuren und [Live-Prüfung](UEBERGABE.md#letzter-bestätigter-stand) abgeschlossen.

Ein Haken bei N/F bedeutet, dass Regel, sichtbare Wirkung, Symbol, Bedienung, Texte und Tests geprüft wurden. Teilstände unter „Nachweise“ vermerken. Die Kennung bleibt bei Sortierung und Umbenennung erhalten. Bei Folgeaufträgen nur die betroffenen Zeilen ändern.

## Entscheidungen D1 bis D6

- [x] D1 **Verbrauch** · [Leder, Herstellung, Handel, Startvorrat und Verschleiß](#ressourcen).
- [x] D2 **Zeit und Schaden** · [Ausführung aller 50 Fähigkeiten, Reichweite, kritische Treffer und Training](#zeit-und-schaden).
- [x] D3 **Kontrolle und Schutz** · [Immunitäten, Willenskraft, Schilde, Stapelung und Abbruch](#kontrolle-und-schutz).
- [x] D4 **Tarnung** · [Schleichen, Eröffnungsschuss, Entdeckung und Gegenmaßnahmen](#tarnung-und-entdeckung).
- [x] D5 **Kombinationen** · [Zwölf persönliche Folgen und sechs Gruppenaktionen](#kombinationen).
- [x] D6 **Umfang und Abnahme** · [Lehrer und Lernwege](#fortschritt-und-rollen), [Grafiklose](#grafiklose) und [Messziele](#abnahmekriterien).

**Vergleichsstand 1.1.9.** Die 25 Buchzauber und 24 Spezialangriffe bleiben als Referenz erhalten. Waffen verwenden die Grundpausen aus `client/progression.js`, ihre individuellen Werte aus `client/equipment.js` und im PvP die zeitabhängige Berechnung in `server/combat.js`. Die neuen Regeln ergänzen diesen Stand. Erste [Einzelmessungen](#lokale-kampfprobe) liegen vor. Die Vergleiche für [Monster](KAMPFKUENSTE-PVE.md) und [Duelle](KAMPFKUENSTE-PVP.md) sind ausgewertet.

## Fortschritt und Rollen

Eichenwacht bleibt frei kombinierbar. Waffenwechsel erlauben Mischfiguren. Je Kampfkunst gibt es 25 erlernbare Fähigkeiten und je Waffenart weiterhin drei eigene Spezialangriffe. Insgesamt 75 Buchfähigkeiten und 24 bestehende Waffentechniken. Die 25 Buchzauber, Alrik und die drei Stabtechniken bleiben erhalten.

| Stärke von 1 bis 5 | Nahkampf | Fernkampf | Magie |
|---|---:|---:|---:|
| Einzelschaden | 4 | 5 | 4 |
| Flächenschaden | 3 | 3 | 5 |
| Überleben | 5 | 3 | 2 |
| Bewegung | 3 | 5 | 3 |
| Selbstheilung | 3 | 1 | 5 |
| Gruppenheilung | 0 | 0 | 5 |
| Gruppenschutz | 5 | 3 | 4 |
| Kontrolle | 4 | 5 | 4 |
| Tarnung | 0 | 5 | 4 |
| Distanz | 1 | 5 | 5 |

Garrik, der Waffenmeister, unterrichtet vor dem Nordtor von Lichtfurt bei X −13, Z −22. Neben Waffenständer und Übungspuppe führt er durch Eiserne Haut, Blutiger Schnitt und Ansturm. Elara, die Waldläuferin, lehrt am Schießstand weiter nördlich bei X −18,5, Z −54 Windlauf, Schnellschuss und Brandpfeil. Alrik bleibt am bisherigen Standort. Persönliche Aufgabenreihen sind eine spätere Option.

Der Unterricht kostet Gold und setzt Sichtkontakt und höchstens 2,45 m Abstand zum richtigen Lehrer voraus. Lehrbücher können an jedem Ort gelesen werden. Die Einführung ist freiwillig. An beiden Zielen zählen Grundangriffe sowie die beiden Angriffe der jeweiligen Einführung. Jeder sieht seine eigenen Versuche, Treffer, kritischen Treffer und den direkten Schaden. Nur die ersten fünf Treffer pro Ziel und Figur trainieren die aktive Waffe und Taktik. Die Anzeige bleibt danach und über Anmeldungen hinweg erhalten. Die Ziele geben weder Beute noch Siege. Die beiden Haltungen der Einführung zählen auf dem Übungsplatz als Übung ohne Trainingsgewinn.

Zum Lernen zählt der höchste Rang in Schwertkampf, Axtkampf, Keulenkampf, Fechten oder Ringen für N und in Bogenschießen oder Armbrustschießen für F. Für den Einsatz zählt die aktive Waffenfertigkeit. Mit Schwert 70 ist N25 verfügbar, mit Axt 12 noch gesperrt. Gelerntes bleibt dauerhaft gespeichert. Rangverlust sperrt lediglich den Einsatz, bis der nötige Rang wieder erreicht ist. Keine 50 neuen Trainingswerte. Neue und bestehende Figuren erhalten die Startfähigkeiten einmalig ohne Verlust von Fortschritt oder Belegung.

### Lernwege für beide Bücher

Die Zahl nach N oder F bestimmt die Zeile. Gleiche Ränge können unterschiedliche Lernwege haben. Je Buch zwei Startfähigkeiten, 13 Unterrichtseinheiten für insgesamt 638 Gold, vier Lehrbücher I, fünf Lehrbücher II und ein Meisterlehrbuch. Die Goldpreise folgen den entsprechenden Stufen des Zauberbuchs. Ein Lehrbuch wird erst bei erfolgreichem Erlernen verbraucht.

| Nummer | Rang | Erwerb | Nummer | Rang | Erwerb |
|---|---:|---|---|---:|---|
| 01, 02 | 0 | Start | 14 | 22 | 70 Gold |
| 03 | 4 | 12 Gold | 15 | 24 | 75 Gold |
| 04 | 6 | 16 Gold | 16 | 25 | Buch I |
| 05 | 8 | 20 Gold | 17 | 26 | Buch I |
| 06 | 10 | 32 Gold | 18 | 28 | 95 Gold |
| 07 | 12 | 28 Gold | 19 | 30 | 85 Gold |
| 08 | 14 | 45 Gold | 20 | 32 | Buch II |
| 09 | 14 | 40 Gold | 21 | 38 | Buch II |
| 10 | 16 | Buch I | 22 | 40 | Buch II |
| 11 | 18 | 65 Gold | 23 | 50 | Buch II |
| 12 | 20 | Buch I | 24 | 55 | Buch II |
| 13 | 20 | 55 Gold | 25 | 65 | Meisterbuch |

Buch I aus Truhen oder von starken Gegnern. Buch II aus Dungeontruhen, von Champions oder Bossen. Meisterbuch vom Kronenwächter. Die Buchtypen bezeichnen Fundklassen. Jeder Fund lehrt eine bestimmte Fähigkeit. Alle Lehrbücher sind handelbar, verschenkbar und in der Gildentruhe lagerbar.

Für Kampfkunst-Lehrbücher gibt es einen eigenen Beutewurf. Die bisherige Chance auf Zauberschriftrollen bleibt erhalten. Bei Erfolg sind beide Schulen gleich wahrscheinlich. Die Quelle begrenzt die möglichen Lehrbuchstufen.

| Quelle | Chance auf ein Kampfkunst-Lehrbuch |
|---|---:|
| Gewöhnliche Welttruhe | 20 % |
| Starker Gegner | 15 % |
| Champion | 35 % |
| Dungeontruhe | 50 % |
| Weltboss | 60 % |
| Kronenwächter | 100 %, davon 25 % Meisterlehrbuch |

## Ressourcen

Kein vierter Balken. Magie benötigt Mana und Reagenzien. Beide Waffenschulen teilen sich Ausdauer mit Sprint, Sprung und Schwimmen.

**Leder** kostet 6 Gold beim Händler. Gezähmte Tiere und dekorative Haustiere liefern keines. Die fünf Wildarten heißen in der Spielwelt Rotfuchs, Waldwolf, Wildkeiler, Kronenhirsch und Zottelbär.

| Wildtier | Chance | Leder bei Erfolg |
|---|---:|---:|
| Fuchs | 35 % | 1 |
| Wolf | 55 % | 1–2 |
| Wildschwein | 65 % | 1–2 |
| Hirsch | 80 % | 2–3 |
| Bär | 100 % | 3–5 |

Alle zwölf Verbrauchsgüter sind regulär herstellbar und handelbar. Der Preis ist der Händlerpreis pro Stück in Gold. „Start“ ist der einmalige, an die Figur gebundene und unverkäufliche Zusatzvorrat für neue und bestehende Charaktere.

| Kürzel | Material | Zutaten | Handwerk | Rang | Grundmenge | Preis | Start |
|---|---|---|---|---:|---:|---:|---:|
| Ö | Waffenöl | Glutharz + Eisenerz | Alchemie | 0 | 4 | 6 | 15 |
| L | Lederwickel | Leder + Sternkraut | Schneiderei | 0 | 4 | 5 | 10 |
| B | Blutessenz | Blutwurz + Totenmoos | Alchemie | 20 | 2 | 14 | 0 |
| K | Kraftsalbe | Silbernessel + Sternkraut | Alchemie | 0 | 4 | 6 | 10 |
| P | Kampfpulver | Glutdistel + Eisenerz | Alchemie | 15 | 3 | 10 | 0 |
| R | Runenstahl | Mondsplitter + Eisenerz | Schmiedekunst | 40 | 2 | 20 | 0 |
| A | Pfeil | Holz + Eisenerz | Bogenbau | 0 | 5 | 2 | 40 |
| F | Brandspitze | Glutharz + Eisenerz | Bogenbau | 0 | 4 | 6 | 5 |
| G | Giftessenz | Totenmoos + Nachtlotus | Alchemie | 10 | 3 | 10 | 0 |
| S | Schattenpulver | Nachtlotus + Salzrose | Alchemie | 25 | 2 | 14 | 0 |
| J | Jagdschnur | Leder + Silbernessel | Schneiderei | 0 | 4 | 5 | 10 |
| M | Meisterspitze | Mondsplitter + Eisenerz | Bogenbau | 20 | 2 | 16 | 0 |

Für die elf neuen Mittel gilt ab Handwerksrang 25 ein Bonus von einer Einheit, ab 60 von zwei, ab 90 von drei. Nur die höchste erreichte Stufe zählt. Pfeile behalten ihr Rezept und die bisherige Mengenregel. Der Händlerankauf richtet sich nach Handel. Auch bei maximaler Ausbeute und maximalem Handelsrang Kauf, Herstellung und Rückverkauf auf unbegrenzte Goldgewinne prüfen.

Grundangriffe bleiben ohne Material und mit stumpfer Waffe möglich. Die bisherigen drei Spezialangriffe je Waffe behalten ihre Kosten und Verschleißregeln. Neue offensive Fähigkeiten erfordern eine einsatzfähige Waffe und verbrauchen Kampfmittel ohne weiteren Verschleiß. Rein defensive Fähigkeiten, Bewegung, Kampfrufe und Unterstützung funktionieren auch mit stumpfer Waffe. Ringen bleibt verschleißfrei.

## Leseschlüssel

Jede Zeile enthält ID, Namen, erforderlichen Rang, Ausdauer, Material, Abklingzeit, Wirkung gegen Monster sowie Grafiklos und Bildidee. Zahl vor Material bedeutet Stückzahl. Prozentualer Angriffsschaden bezieht sich auf den nach D2 normierten Treffer der aktiven Waffe gegen Monster. Gesamtwerte für Serien und Zeitwirkungen gelten über die volle Dauer. Ziele müssen gültig, erreichbar und sichtbar sein. Schüsse verwenden die Reichweite der aktiven Fernwaffe, sofern nichts anderes angegeben ist.

## Kriegerbuch

### Kampfkunst

- [ ] **N01 Blutiger Schnitt** · Rang 0 · 9 AU · Ö · 7 s · 120 % sofort und 90 % Blutung über 6 s. **G02** Rote Schnittspur, Wundzeichen im Takt der Blutung.
- [ ] **N05 Finte** · Rang 8 · 10 AU · Ö · 14 s · 100 % Schaden, Verteidigung 6 s um 25 % senken. **G02** Angetäuschter Hieb, gebrochene Schildkontur.
- [ ] **N06 Doppelschlag** · Rang 10 · 14 AU · Ö · 8 s · Zwei schnelle Treffer zu je 125 %. **G02** Kreuzende Schwünge mit zwei Kontaktpunkten.
- [ ] **N11 Verwunden** · Rang 18 · 15 AU · Ö+B · 18 s · 175 % Schaden, 6 s lang 40 % weniger erhaltene Heilung. **G02** Tiefer Hieb, durchstrichener Heiltropfen.
- [ ] **N12 Blutrausch** · Rang 20 · 18 AU · B+Ö · 24 s · 12 % maximales Leben opfern, 480 % Schaden. Nur oberhalb 25 % Leben. Opfer umgeht Schilde, tötet nie selbst. **G02** Pulsierende rote Adern vor dem Hieb, dunkelrote Waffenspur.
- [ ] **N16 Klingensturm** · Rang 25 · 26 AU · Ö+P · 22 s · Beweglicher Rundumangriff über 3 s, insgesamt 360 % je Gegner, höchstens sechs. **G02** Drehschritte, mitlaufende Bogenstreifen und klare Außenkante.
- [ ] **N20 Lebensentzug** · Rang 32 · 20 AU · B+K · 18 s · 240 % Schaden, Heilung um 40 % des tatsächlich zugefügten Schadens, maximal 18 % des eigenen Maximallebens. **G02** Roter Strom vom getroffenen Ziel zur Brust, kurzer Heilimpuls.
- [ ] **N23 Hinrichtung** · Rang 50 · 24 AU · B+R · 25 s · 300 % Schaden, unter 25 % Zielleben 550 %. **G02** Erhobene Waffe, senkrechter Hieb, besondere Trefferfunken unter der Schwelle.

### Verteidigung

- [ ] **N02 Eiserne Haut** · Rang 0 · 12 AU · L · 22 s · 6 s lang 30 % weniger Schaden. **G03** Metallischer Glanz läuft über die Rüstung und verblasst.
- [ ] **N04 Durchatmen** · Rang 6 · 0 AU · K · 40 s · 2 s konzentrieren, dann 30 % der maximalen Ausdauer zurück. **G03** Sichtbarer Atemzug, sich schließender Ring und Erholungsimpuls.
- [ ] **N08 Leibwache** · Rang 14 · 16 AU · L · 30 s · 8 s lang 35 % des Schadens eines Teammitglieds in bis zu 8 m übernehmen. Keine gegenseitige Endlosschleife. **G03** Zwei verbundene Wappen, Lichtimpuls in Übernahmerichtung.
- [ ] **N14 Kampftanz** · Rang 22 · 20 AU · L+K · 32 s · 5 s lang 70 % Ausweichchance gegen Geschosse und 35 % gegen Nahkampf. **G04** Seitliche Ausweichbewegung mit kurzem Nachbild, keine zusätzliche Ortsänderung.
- [ ] **N18 Schildfestung** · Rang 28 · 22 AU · L+P · 45 s · 5 s lang 65 % weniger Schaden, 60 % langsamer, keine Angriffe. **G03** Geduckte Blockhaltung, schimmernde Schutzfront.
- [ ] **N21 Letzter Widerstand** · Rang 38 · 28 AU · B+K+L · 120 s · 6 s lang einmal tödlichen Treffer überleben und mit 15 % Leben verbleiben. **G03** Leuchtendes Herzschild zerbricht bei Rettung, läuft sonst still aus.

### Beherrschung

- [ ] **N03 Ansturm** · Rang 4 · 14 AU · K · 14 s · Aus 4–12 m in etwa 0,3 s zum Ziel, 130 % Schaden, 1 s bremsen. Nur über tatsächlich passierbare Strecke. **G04** Vorbeugen, Staubspur, sichtbarer Stopp und Aufprall.
- [ ] **N07 Schildstoß** · Rang 12 · 12 AU · L · 12 s · 110 % Schaden und bis zu 4 m Rückstoß. **G04** Stoß mit Schild, Waffe oder Unterarm, Druckbogen am Kontakt.
- [ ] **N09 Befreiung** · Rang 14 · 14 AU · K · 30 s · Verlangsamungen und Fesseln lösen, 3 s Schutz vor Fesselung. **G04** Aufspringende Bänder an den Füßen, kurzer Schutzring.
- [ ] **N10 Schockschlag** · Rang 16 · 16 AU · P · 20 s · 120 % Schaden, 1–3 s Betäubung nach Können. **G04** Kurzer Lichtblitz, Taumeln und sichtbares Ende der Betäubung.
- [ ] **N17 Kriegskette** · Rang 26 · 20 AU · L+P · 25 s · Gegner aus bis zu 9 m heranziehen. **G05** Haken fliegt zum Ziel, Kette spannt sich, zieht ein und löst sich.
- [ ] **N22 Bodenbrecher** · Rang 40 · 25 AU · P+R · 32 s · 200 % Schaden im Radius von 5 m, bis zu fünf Gegner für 2 s umwerfen. **G04** Ausholen, Bodenriss, Staubwelle und Aufstehen.

### Kriegskunst

- [ ] **N13 Schlachtruf** · Rang 20 · 16 AU · K+Ö · 40 s · Verbündete innerhalb von 10 m erhalten 12 s lang 12 % mehr physischen Schaden. **G03** Rufgeste, sich öffnender Ring, kleines Waffensymbol an Begünstigten.
- [ ] **N15 Rettungssprung** · Rang 24 · 17 AU · L+K · 25 s · Zum Teammitglied in bis zu 12 m springen, ihm 4 s lang 35 % Schutz geben. **G04** Absprung, Bogen, Landestaub und Schild am Ziel.
- [ ] **N19 Furchtgebrüll** · Rang 30 · 20 AU · P+B · 35 s · Bis zu fünf gewöhnliche Monster fliehen 3 s. **G04** Gezackte Schallwelle und Fluchtzeichen über betroffenen Gegnern.
- [ ] **N24 Banner der Standhaftigkeit** · Rang 55 · 30 AU · L+K+R · 75 s · Banner für 15 s, im Radius von 7 m 20 % Schadensreduktion und erhöhte Ausdauerregeneration für Verbündete. **G05** Banner in Boden setzen, wehender Stoff, auslaufender Rand.
- [ ] **N25 Avatar des Krieges** · Rang 65 · 38 AU · B+K+P+R · 120 s · 10 s lang 30 % mehr Waffenschaden, 25 % weniger erlittener Schaden und 20 % mehr Lauftempo. **G09** Aufglühende Rüstung, Funken und rotgoldene Aura.

## Jägerbuch

### Schießkunst

- [ ] **F01 Schnellschuss** · Rang 0 · 8 AU · A · 4 s · Schuss nach 0,2 s mit 140 % Schaden und kurzer Erholung. **G06** Kurzes Anlegen, helle Sehnenspur.
- [ ] **F05 Jägermal** · Rang 8 · 10 AU · J · 20 s · Eigene Fernkampftreffer verursachen am markierten Gegner 12 s lang 15 % mehr Schaden. **G06** Bernsteinfarbenes Visier über dem Ziel, endet bei Sichtverlust gemäß Tarnregeln.
- [ ] **F06 Doppelschuss** · Rang 10 · 13 AU · 2 A · 8 s · Zwei Schüsse zu je 125 %. **G06** Zwei getrennte Auslösungen, Flugbahnen und Einschläge.
- [ ] **F10 Dauerbeschuss** · Rang 16 · 24 AU · 5 A · 18 s · Fünf Schüsse in 2,5 s zu je 90 %, halbes Lauftempo. Bei Zieltod Serie stoppen, unverbrauchte Pfeile behalten. **G06** Wiederholtes Ziehen und Lösen, eigener Flug und Trefferwurf je Pfeil.
- [ ] **F12 Meisterschuss** · Rang 20 · 26 AU · A+M · 22 s · 2,8 s unbeweglich zielen, 600 % Schaden, bis 30 m. Bewegung bricht mit 2 s Pause ab, Munition erst beim Abschuss verbrauchen. **G06** In die Knie gehen, Spitze aufladen, sichtbare Zielwarnung für den Gegner, Abbruch sauber ausblenden.
- [ ] **F20 Herzsucher** · Rang 32 · 20 AU · A+M · 18 s · 270 % Schaden, kritische Trefferchance um 35 Prozentpunkte erhöht. **G06** Herzförmige Zielmarke, kurzer Lichtstoß bei kritischem Treffer.
- [ ] **F23 Tödliche Serie** · Rang 50 · 30 AU · 3 A+M · 32 s · Drei Schüsse über 2 s, Treffer verstärken den Folgeschuss, insgesamt bis zu 540 %. **G06** Drei zunehmend starke Spuren entsprechend den bestätigten Treffern.

### Spezialmunition

- [ ] **F03 Brandpfeil** · Rang 4 · 12 AU · A+F · 10 s · 145 % Schaden, 75 % Chance auf weitere 120 % Brandschaden über 6 s. Absichtliches Entzünden von Bäumen nutzt bestehende Karmafolgen. **G07** Glühende Spitze, Feuerschweif, Flammen nur bei Entzündung.
- [ ] **F07 Giftpfeil** · Rang 12 · 13 AU · A+G · 15 s · 100 % Schaden und 180 % Gift über 12 s. **G07** Grüne Tropfen, kleine Einschlagswolke und Giftzeichen.
- [ ] **F11 Rüstungsbrecher** · Rang 18 · 16 AU · A+M · 18 s · 180 % Schaden, 25 % weniger gegnerische Rüstung für 8 s. **G06** Metallspitze, Splitter und gerissene Panzerplatte.
- [ ] **F16 Explosivpfeil** · Rang 25 · 21 AU · A+2 F · 18 s · 230 % am Ziel, 140 % an bis zu fünf weiteren Gegnern in 4 m. **G07** Zündfunke, kurze radiale Explosion, verbrannter Rand.
- [ ] **F21 Seuchenschuss** · Rang 38 · 25 AU · A+2 G · 28 s · 8 s Giftwolke mit insgesamt 240 % Schaden und 35 % weniger Heilung. **G07** Niedriger Giftnebel, sichtbare Grenze und Heilhemmung.
- [ ] **F24 Feuerregen** · Rang 55 · 32 AU · 5 A+2 F+M · 45 s · 8 s brennende Pfeile im Radius von 5 m, insgesamt 420 % je Ziel. **G07** Vorwarnkreis, fallende brennende Pfeile und gestaffelte Einschläge.

### Jagdtechnik

- [ ] **F04 Fangschlinge** · Rang 6 · 12 AU · J · 16 s · 45 s haltbar, fesselt ersten Gegner für 4 s am Ort. **G05** Legen, gespannte Schlinge, Zuschnappen an Füßen, Auflösen.
- [ ] **F08 Festpinnen** · Rang 14 · 15 AU · A+J · 18 s · 100 % Schaden, verhindert 3 s jede Bewegung. Angriffe im Stand bleiben möglich. **G06** Tief anvisieren, Schaft am Boden neben den Füßen, Fesselzeichen.
- [ ] **F13 Erschütterungsschuss** · Rang 20 · 16 AU · A+F · 20 s · 130 % Schaden, Rückstoß bis 5 m. **G06** Stoßring und Rückwärtsbewegung bis zur tatsächlichen Endposition.
- [ ] **F14 Störschuss** · Rang 22 · 14 AU · A+J · 22 s · 90 % Schaden, Vorbereitung abbrechen und 2 s neue Spezialfähigkeiten sperren. **G06** Kerbe durch das Zielsymbol und Abbruch der gegnerischen Vorbereitung.
- [ ] **F17 Rauchfalle** · Rang 26 · 18 AU · S+J · 30 s · 6 s Rauch, betroffene Gegner verlieren 40 Prozentpunkte Fernkampftrefferchance. **G07** Rauchstoß und bodennaher grauer Schleier, Figuren bleiben lesbar.
- [ ] **F22 Krähenfüße** · Rang 40 · 22 AU · 2 J+M · 28 s · 10 s Metallspitzenfeld mit 3,5 m Radius und 50 % Verlangsamung. Pro selbst gelaufenem Meter 18 % Waffenschaden, höchstens 180 % je Gegner. Im PvP 1,5 % des maximalen Ziellebens je Meter, höchstens 10 % je Ziel. Stillstand, Rückstoß und Heranziehen verursachen keinen Bewegungsschaden. **G05** Auswurf, funkelnde Spitzen und Treffer beim Auftreten.

### Waldläufer

- [ ] **F02 Windlauf** · Rang 0 · 12 AU · J · 22 s · 5 s lang 35 % mehr Bewegungstempo. **G08** Windstreifen und aufgewirbelte Blätter an den Füßen.
- [ ] **F09 Ausweichsprung** · Rang 14 · 14 AU · J · 18 s · Bis 5 m rückwärts springen und Verlangsamung lösen. **G04** Rückwärtssatz, Landung an der letzten freien Stelle.
- [ ] **F15 Späherblick** · Rang 24 · 15 AU · S · 45 s · 15 s lang Gegner bis 25 m und Fallen bis 18 m bei freier Sicht auf der Minikarte zeigen. Gegen Tarnung gelten die kürzeren Entdeckungsradien in D4. **G08** Suchwelle, Augenzeichen, nur erlaubte Kartenmarken.
- [ ] **F18 Deckungsfeuer** · Rang 28 · 22 AU · 4 A+J · 30 s · 5 s lang einen Bereich beschießen, insgesamt 175 % Schaden, Betroffene verursachen 25 % weniger Schaden. **G07** Gezielte Pfeilfolge, klar abgegrenzter Wirkbereich.
- [ ] **F19 Schattenmantel** · Rang 30 · 23 AU · 2 S · 75 s · Je nach Schleichen 15–25 s verborgen, im PvP 8–12 s. Normales Gehen ohne Sprint. Erster direkter Treffer +25 % Schaden, im PvP +12 %. Eröffnung und Ausnahmen siehe D4. Angriff oder erlittener Schaden einschließlich Flächen, Blutung und Gift beendet die Tarnung. Begleiter verborgen und passiv. **G08** Rauch, eigene Silhouette verblasst, bei Aufdeckung sichtbar zurückkehren.
- [ ] **F25 Geist des Falken** · Rang 65 · 36 AU · S+J+2 M · 120 s · 10 s lang 30 % schneller angreifen, +15 Prozentpunkte kritische Trefferchance und 15 % mehr Lauftempo. **G09** Aufsteigende Falkensilhouette, goldene Federn und auslaufender Windsaum.

## Zeit und Schaden

**D2 · Neue Buchangriffe gegen Monster.** Schaden = aktueller Waffenschaden × Referenzzeit ÷ Grundpause der Waffenart × Fähigkeitsfaktor. Für 200 % ist der Faktor 2. Die Referenzzeit beträgt 0,75 s im Nahkampf und 0,95 s im Fernkampf. Die Grundpause gilt vor persönlichen Tempoboni. Geschick soll den Schaden nicht doppelt erhöhen. PvP verwendet weiterhin die zeitabhängige Berechnung mit den Grenzen aus D3.

**P08 · Versuch für direkte Buchtreffer im PvP.** Vor Abwehr und Schadensgrenzen gelten für Krieger 94 % der zeitabhängigen Basis, gegen Bogen oder Armbrust 72 %. Für Jäger gelten 112 %. [Ergebnisse und Einschränkungen](KAMPFKUENSTE-PVP.md).

| Waffe | Grundschaden | Grundpause | 200 % normiert, gerundet |
|---|---:|---:|---:|
| Schwert | 14 | 0,64 s | 33 |
| Streitaxt | 32 | 0,93 s | 52 |
| Streitkolben | 31 | 0,98 s | 47 |
| Rapier | 17 | 0,455 s | 56 |
| Fäuste | 10 | 0,48 s | 31 |
| Bogen | 22 | 0,84 s | 50 |
| Armbrust | 31 | 1,09 s | 54 |

### Ausführungszeiten

Alle Zeiten in Sekunden ab Beginn. Auf den Vorlauf folgen Auslösung und Erholung. Bei Bewegung kommt die Wegzeit hinzu. Bei Geschossen liegt der Treffer um die Flugzeit nach dem Abschuss. Geschick verkürzt nur die Erholung um bis zu 20 %. Lange Vorbereitungen bleiben erhalten, außer bei ausdrücklich vorgesehenen Kombinationen.

| Gruppe | IDs | Vorlauf oder Ablauf | Erholung |
|---|---|---|---:|
| Sofortige Verteidigung | N02, N08, N09, N14, N18, N21 | 0 | 0,45 |
| Schneller Nahkampf | N01, N05, N07, N10, N11 | 0,25 | 0,50 |
| Schwerer Nahkampf | N12, N20, N23 | 0,65 | 0,65 |
| Bewegung | N03, N15, F09 | 0,1 | 0,35 |
| Kampfrufe | N13, N19 | 0,35 | 0,55 |
| Schwere Kontrolle | N17, N22 | 0,65 | 0,65 |
| Schnellschüsse | F01, F08, F14 | 0,2 | 0,45 |
| Spezialschüsse | F03, F07, F11, F13, F16, F20, F21 | 0,55 | 0,65 |
| Fallen | F04, F17, F22 | 0,7 | 0,4 |
| Waldläufer | F02, F05, F15, F19 | 0,1 | 0,4 |
| Meisterformen | N25, F25 | 0,6 | 0,6 |
| Durchatmen | N04 | 2 | 0,3 |
| Doppelschlag | N06 | Treffer bei 0,25 und 0,65 | 0,4 |
| Klingensturm | N16 | 3 | 0,5 |
| Banner | N24 | 1,2 | 0,4 |
| Doppelschuss | F06 | Abschüsse bei 0,25 und 0,65 | 0,5 |
| Dauerbeschuss | F10 | 2,5 | 0,5 |
| Meisterschuss | F12 | 2,8 | 0,4 |
| Deckungsfeuer | F18 | 5 | 0,5 |
| Tödliche Serie | F23 | 2 | 0,5 |
| Feuerregen | F24 | 1,2, danach selbstständig | 0,5 |

**Reichweite.** Nahkampf nach aktiver Waffe, Bogen 22 m, Armbrust 24 m. F05 und F12 bis 30 m, Bodenziele und Fallenwurf bis 18 m, F04 am Standort oder bis 3 m, N08 bis 8 m. Eigene Distanzangaben gehen vor. Wirkungsradius und Zielentfernung sind getrennte Werte.

**Kritische Treffer.** Direkte Angriffe können kritisch treffen, Serien mit eigenem Wurf je Treffer. Faktor 1,6 gegen Monster und 1,35 im PvP. Gesamtchance maximal 60 % bzw. 40 %. Keine kritischen Treffer für Blutung, Gift, Brand, anhaltende Flächen, N12, F12 und die verstärkte Hinrichtung N23.

**Training.** Pro erfolgreicher Aktion höchstens ein Impuls je beteiligter Fertigkeit, unabhängig von Gegnerzahl, Einzeltreffern und Wirkungsdauer. Ohne tatsächlichen Nutzen keine Übung.

| Aktion | Fertigkeiten |
|---|---|
| Nahkampfangriff | Aktive Waffe, Taktik, Anatomie |
| Fernkampfangriff | Aktive Fernwaffe, Taktik |
| Erfolgreicher Schildblock | Parieren |
| Kampfruf und Gruppenunterstützung | Taktik |
| Kontrolle | Aktive Waffe, Taktik |
| Bewegung | Konzentration |
| Erfolgreiche Tarnung | Schleichen |

**Vergleich für die Abnahme.** Adlerauge mit 395 % bei 1,65 s bleibt Referenz für F12 mit 600 % bei 2,8 s Vorbereitung. Beide mit der jeweiligen Schadensbasis und vollständigen Aktionsdauer vergleichen. Rapier und Schwert gesondert prüfen. Einsatzgrund, Kosten und Wirkung von Klingenwall, Bluternte, Brecher und Verspotten neben den neuen Fähigkeiten bewerten.

## Duelle und gemeinsame Regeln

- Der Server entscheidet über Rang, aktive Waffe, Material, Ausdauer, Sicht, Reichweite, Hindernisse, Schutzgebiet, Instanz und gültige Gegner. Menschen und computergesteuerte Spieler unterliegen denselben Regeln. Keine Kosten bei von Anfang an ungültigen Zielen. Kosten, Abklingzeit und Treffer dürfen pro Aktion nur einmal anfallen. Serien rechnen die tatsächlich abgefeuerten Geschosse ab.
- Seit 1.2.1 ist eine fehlende Auswahl erlaubt. Einzelangriffe suchen wie beim Magier in Blickrichtung. Ist die Richtung frei, bleibt sie auch im Eingabepuffer frei. Schlag, Schuss oder Schutzgeste kosten regulär Ausdauer, Material und Abklingzeit. Ohne Treffer gibt es keinen Treffereffekt oder Trainingsfortschritt. N03 und N15 bewegen die Figur nur mit gültigem Ziel. N08 und N15 erlauben „Ohne Ziel“. N16, N19 und N22 prüfen den Umkreis bei der Wirkung. Bodenflächen erfordern weiterhin einen Punkt. Ein ausdrücklich gewähltes, ungültiges Ziel bleibt ein Fehler.
- Geschosse wirken beim Einschlag. Deckung, Tod, Teamwechsel, Schutz und Instanzwechsel erneut prüfen. Bewegung durch Ansturm, Rückstoß, Kette und Sprung folgt erlaubten Wegen. Mauern, Felsen, gesperrte Gewässer und andere Hindernisse dürfen nicht übersprungen werden.
- Ein gemeinsamer Aktionstakt für alle Bücher und Waffen. Waffenwechsel setzt keine Abklingzeit zurück. Waffenabhängige Haltungen enden beim Gruppenwechsel. N25 und F25 teilen eine Meisterpause. Die gemeinsame Tarnpause ist in D4 geregelt. Lebensstrom und erlaubte Unterstützungszauber bleiben für Mischfiguren sinnvoll.
## Kontrolle und Schutz

**D3 · Kontrolle im PvP.** Schutzzeiten gelten pro Ziel über alle Angreifer hinweg.

- Nach vollständiger Betäubung oder Niederwurf, etwa durch N10 oder N22, folgen 8 s Immunität gegen weitere vollständige Kontrolle.
- Fesseln, Rückstoß und Heranziehen teilen sich eine Abschwächung. Erster Effekt mit voller PvP-Wirkung, zweiter innerhalb von 10 s mit halber Wirkung, danach 8 s Immunität. Nach 10 s ohne weiteren solchen Effekt wird die Abschwächung zurückgesetzt.
- Bei Verlangsamung gilt nur der stärkste Effekt. Im PvP höchstens 55 % Bewegungstempo verlieren.

**Willenskraft** ist eine allgemeine Aktion für alle ab Spielbeginn, außerhalb der 25 Fähigkeiten je Schule. Auch während einer Betäubung einsetzbar. Sie löst Betäubung, Fesselung und Verlangsamung und schützt 2 s vor erneuter Kontrolle. Keine Materialkosten, 90 s Abklingzeit. N09 bleibt mit seiner eigenen kürzeren Pause erhalten.

### Schild und Obergrenzen

Schildtechniken bleiben auch als Waffenblock oder waffenlos mit passender Bewegung verfügbar. Der Bonus erfordert einen tatsächlich getragenen Schild. PvP-Grenzen gehen vor.

| ID | Ohne Schild | Mit Schild |
|---|---|---|
| N02 | 30 % Schutz | 35 % Schutz |
| N18 | 65 % Schutz | 70 % Schutz |
| N08 | 35 % Übernahme | 40 % Übernahme |
| N07 | 4 m Rückstoß | 4 m Rückstoß und 25 % mehr Schaden |
| N15 | 35 % Schutz | 40 % Schutz |

| Temporäre Wirkung | PvE | PvP |
|---|---:|---:|
| Schadensreduktion | 70 % | 45 % |
| Zusätzlicher Angriffsschaden aus Stärkungen | 60 % | 30 % |
| Heilungsreduktion | 60 % | 35 % |
| Verringerte Verteidigung | 40 % | 25 % |
| Zusätzliches Bewegungstempo | 50 % | 25 % |
| Ausweichchance aus Fähigkeiten | 70 % | 45 % |

Rüstung und permanente Charakterwerte separat berechnen. Bei gleichartigen Effekten zählt die stärkste Wirkung. Verschiedene Schutzarten werden multiplikativ verrechnet und danach begrenzt. Gleiche Gruppenboni stapeln nicht. Keine rekursiven Übernahmen oder Heilung aus überschüssigem Schaden.

Blutung, Gift und Brand werden je Angreifer und Schadensart erneuert. Gegen Monster dürfen unterschiedliche Angreifer jeweils eigene Wirkungen haben. Im PvP höchstens zwei gleichzeitige Wirkungen je Schadensart von verschiedenen Angreifern und insgesamt höchstens 5 % des maximalen Ziellebens je Sekunde aus diesen drei Arten. Zusätzlich gelten die Grenzen pro Laufzeit unten.

### Abbruch und Zustandswechsel

| Ereignis | Folge |
|---|---|
| Tod oder Abmeldung | Eigene Haltungen, Tarnung und anhaltende Felder enden. Abklingzeiten bleiben erhalten. |
| Waffenwechsel | Waffenabhängige Haltungen und Serien enden. Persönliche Kombinationen verfallen. |
| Instanzwechsel | Zurückgelassene Fallen und Flächen verschwinden. |
| Abbruch vor Auslösung | Kein Materialverbrauch, kurze Abbruchpause. Bei F12 genau 2 s. |
| Unterbrechung nach Auslösung | Verbrauchte Ressourcen bleiben verbraucht. |
| Zielverlust während einer Serie | Serie endet, ungenutzte Munition bleibt erhalten. |

Maximal drei aktive Fallen pro Spieler, davon höchstens zwei Fangschlingen.

### Besondere PvP-Werte

| Fähigkeit | PvP-Abweichung |
|---|---|
| N10 / F08 / F04 / N22 | Maximal 1,2 / 1,5 / 1,8 / 0,8 s Kontrolle |
| N19 | 2 s Verlangsamung anstelle von Flucht |
| N17 / N03 / N07 | Höchstens 6 / 10 / 2,5 m |
| F19 / F02 / N14 | Tarnung 12 s mit kleinerem Eröffnungsbonus, Windlauf +22 %, Geschossausweichen 45 % |
| N12 / F12 / N23 | 30 / 35 / 35 % des maximalen Ziellebens vor Abwehr |
| F10 / F23 | 30 / 35 % des maximalen Ziellebens für die gesamte Serie vor Abwehr |
| N20 | Heilung bis 10 % des eigenen Maximallebens |
| Blutung, Gift, Brand | Je maximal 12 % des maximalen Ziellebens über die volle Laufzeit |

Obergrenze für einzelne direkte PvP-Treffer wie bisher 35 % vor Abwehr, einschließlich kritischer Treffer und Kombinationen. Niedrigere Sondergrenzen gehen vor. PvP-Schaden nach Aktionsdauer, Abwehr und geltenden Regeln für bewegte Schützen kalkulieren. Mehrfachaktionen dürfen Grenzen nicht über Teiltreffer aushebeln.

### Champions und Weltbosse

[P08b · Manöver, Ausweichmöglichkeiten und Messungen](KAMPFKUENSTE-P08B.md). Zwei zeitlich getrennte direkte Fernkampftreffer lösen verstärkte Verfolgung aus. Die acht Weltbosse setzen ihre Phasen bei 65 % und 30 % Leben auch gegen Fernkämpfer ein. Die folgenden Grenzen gelten weiterhin.

[P08c · Weltenbeben und Rollen](KAMPFKUENSTE-P08C.md). Ein Nahkämpfer an der Front, zwei Angreifer und ein Heiler bilden die Referenzgruppe. Die Gruppengröße ist frei. In 32 m trifft das angekündigte Weltenbeben auch Fernkämpfer und Heiler. Eine aktive Front reduziert seinen Schaden für alle um 30 %. Beim Tod eines Mitspielers geht der Kampf weiter.

Anteile beziehen sich auf die Wirkung gegen gewöhnliche Monster. Immunität gegen Kontrolle lässt den direkten Schadensanteil bestehen.

| Wirkung | Champion | Weltboss |
|---|---:|---:|
| Betäubung und Fesselung, Dauer | 50 % | immun |
| Verlangsamung, Stärke | 60 % | 25 % |
| Rückstoß und Heranziehen, Strecke | 50 % | immun |
| Verteidigung senken | 75 % | 50 % |
| Blutung, Gift und Brand | 100 % | 80 % |

Spätere Option für Gruppen ist ein Beitrag wirkungsloser Kontrollversuche zum Unterbrechen bestimmter Bossangriffe. Für Furcht und Umwerfen gesondert die erlaubten Gegnertypen prüfen.

## Tarnung und Entdeckung

**D4 · Drei Formen.** Gewöhnliches Verstecken und Schleichen behalten die bestehenden Regeln und kosten keine Kampfmittel. Sprint beendet diese Tarnung. Magische Unsichtbarkeit dauert wie bisher 12 s und benötigt Mana und Reagenzien. Nur F19 gewährt den Eröffnungsbonus. F19 und magische Unsichtbarkeit teilen sich 75 s Abklingzeit. Nach Aufdeckung einer Kampftarnung bleibt gewöhnliches Verstecken 8 s gesperrt.

| Schleichen | F19 gegen Monster | F19 im PvP |
|---:|---:|---:|
| 0 | 15 s | 8 s |
| 25 | 17,5 s | 9 s |
| 50 | 20 s | 10 s |
| 75 | 22,5 s | 11 s |
| 100 | 25 s | 12 s |

**Schattenmantel.** Normales Lauftempo. Angriffe, offensive Aktionen, jede tatsächliche Schadenswirkung einschließlich Flächen, Blutungen, Gift und Brand, Sprint, Aufsteigen, Waffenwechsel, Sammeln, Plündern, Stehlen und andere aktive Interaktionen beenden F19. Auch weitere Fähigkeiten beenden die Tarnung. Der Begleiter bleibt währenddessen verborgen und passiv.

**Eröffnung.** Beim ersten Schuss aus der Tarnung erhält nur der erste direkte Treffer +25 % gegen Monster bzw. +12 % im PvP. Kein Bonus für Gift, Brand oder Flächen. Auch ein Fehlschuss beendet die Tarnung. Bei F12 wird der Schütze bereits zu Beginn des Zielens sichtbar. Die Spitze leuchtet und das Ziel erhält sofort die Warnung über die gesamte Vorbereitung. Der Eröffnungsbonus ist nur für diesen Schuss vorgemerkt. Abbruch lässt den Schützen sichtbar und verwirft den Bonus.

**Späherblick F15.** Für 15 s bei 45 s Abklingzeit und nur bei freier Sicht gelten folgende Reichweiten.

| Ziel | Reichweite |
|---|---:|
| Gewöhnliche Gegner | 25 m |
| Fallen | 18 m |
| Schleichen | 14 m |
| Schattenmantel | 10 m |
| Magische Unsichtbarkeit | 5 m |

Nur der Späher erhält eine anvisierbare, halbtransparente Silhouette. Andere sehen den Gegner erst bei tatsächlichem Treffer oder anderweitiger Aufdeckung. Innerhalb von 2 m wird körperliche Tarnung automatisch erkannt. Magische Unsichtbarkeit bleibt davon ausgenommen.

Feindliche Flächen können getarnte, bereits rechtmäßig angreifbare PvP-Gegner aufdecken. Unbeteiligte, Verbündete und geschützte Spieler bleiben sicher. Keine verdeckten Positionen über Tier, Zielmarke, Minikarte oder fremde Effekte verraten. Die heutige Regel für direkt gewählte PvP-Feldziele ausdrücklich testen.

## Kombinationen

**D5 · Auslösung.** Die erste Fähigkeit muss erfolgreich wirken. Ein goldener Rand mit Restzeit zeigt die mögliche Folgeaktion. Ihr Einsatz verbraucht die Gelegenheit einmalig, auch bei Fehlschlag. Gegnerbezogene Folgen gelten nur am selben Ziel. Eigene Stärkungen und Bewegungen dürfen ohne gemeinsames Gegnerziel kombiniert werden. Waffenwechsel löscht offene persönliche Kombinationen. Keine automatische Verkettung. Die Obergrenzen für Schaden, Heilung und Kontrolle bleiben gültig.

| Folge | Zeitfenster | Gegen Monster | Im PvP |
|---|---:|---|---|
| N03 → N10 | 3 s | +0,5 s Betäubung bei gewöhnlichen Monstern | Keine Verlängerung |
| N01 → N20 | 6 s | +25 % Heilung | +12 % Heilung |
| N05 → N12 | 5 s | +15 % Schaden | +7 % Schaden |
| N07 → N03 | 3 s | 5 AU weniger | 5 AU weniger |
| N02 → N08 | 5 s | 15 % weniger übernommener Schaden | 8 % weniger |
| N01 → N23 | 6 s | Hinrichtungsschwelle 30 % | Schwelle 27 % |
| F05 → F12 | 8 s | 0,5 s kürzere Vorbereitung | 0,3 s kürzer |
| F08 → F03 | 3 s | 100 % Brandchance | 90 % Brandchance |
| F07 → F10 | 6 s | Treffer verlängern Gift um insgesamt bis zu 3 s | Bis zu 1,5 s |
| F19 → F12 | Während Tarnung beginnen | Garantierter Treffer bei weiterhin gültigem Ziel | +20 Prozentpunkte Trefferchance |
| F04 → F16 | 4 s | +20 % Schaden am gefangenen Ziel | +10 % |
| F17 → F02 | 5 s | Löst Verlangsamungen | Löst Verlangsamungen |

Bei N07 → N03 sinkt die Mindestdistanz auf 2 m, wenn der Schildstoß den Gegner tatsächlich mindestens 1 m bewegt hat. Ein direkt an einer Wand gestoppter Stoß löst die Folge nicht aus. Bei F19 → F12 bleiben Warnung, Sichtprüfung und Deckung wirksam.

### Sechs Gruppenaktionen

- [x] Eisfläche → N22 zersplittert Eis in der Überschneidung. Einmalig 80 % zusätzlicher Waffenschaden, im PvP höchstens 5 % des maximalen Ziellebens. Dort endet die Eisfläche. Gefrorenes Wasser bleibt unberührt.
- [x] F04 → Feuerwand hält das Ziel im Feuer.
- [x] N05 → F12 nutzt die geschwächte Verteidigung.
- [x] Verspotten → F24 bindet Monster im Zielgebiet.
- [x] Lebensstrom → N12 gleicht das Opfer allmählich aus.
- [x] F07 → N11 erhöht die Heilhemmung gegen Monster von 40 auf 50 %. Im PvP bleiben maximal 35 %.

Nur die erste und letzte Gruppenaktion erhalten eine zusätzliche Wirkung.

## Bedienung

- [x] Seit 1.3.4 nutzen alle drei Schulen dieselbe Buchansicht und Favoritenlogik. Drei Magiegruppen, je vier Gruppen für Krieger und Jäger. Bis zu 16 erlernte Fähigkeiten je Schule ohne Obergrenze pro Gruppe. Seit 1.3.5 wirkt ein Tipp rechts direkt. Zauberbuch und Schnellplätze wirken ebenfalls direkt. Bisherige Geländeplätze behalten ihren Spruch.

- [x] Willenskraft ist seit 1.3.2 für alle drei Schulen direkt über Skills neben dem Angriffsrad erreichbar. Bei Betäubung oder Fesselung leuchtet die Taste auf. Warnungen und laufende Effekte stehen links unter dem Profil.

- [x] B öffnet das Buch der aktiven Waffe. Über Reiter im selben Fenster alle drei Bücher einsehen. ×, Escape oder B schließt es. Die rechte Leiste löst die Fähigkeit direkt aus. Bei Jagdkünsten mit Bodenziel folgt ein zweiter Tipp in die Welt. Magier wirken auch Flächenzauber direkt auf ihr Ziel oder in Blickrichtung. Die Seitenleiste wechselt mit der Waffengruppe. Je Buch bis zu 16 frei sortierbare Favoriten, alle 25 im Buch erreichbar. Vier einklappbare Gruppen je neuer Schule, drei Spezialangriffe am Rad erhalten. Seit 1.3.3 verteilt die Standardbelegung die Plätze gleichmäßig. ✓ steht für erlernt, ★ für einen Favoriten. Bei voller Leiste kann ein erlernter Eintrag im Buch einen Favoriten ersetzen und landet in seiner eigenen Gruppe.
- [x] Bestehende Belegungen bewahren. Die Favoriten rechts bleiben je Stil getrennt. Seit 1.3.108 gilt unten eine gemeinsame Leiste mit acht Plätzen. Maus, Tastatur, Ziehen auf die Schnellleiste, Touch bei gehaltenem Steuerknüppel, Hoch- und Querformat testen. Die letzten 250 ms der Aktionspause puffern maximal eine bereite Eingabe. Bei Waffenwechsel keine alte Eingabe versehentlich ausführen.
- [x] Fehlenden Rang, Lehrort oder Fundklasse, Material mit Ist/Soll und Bezugsquelle, Ausdauer, Restzeit und Abbruchgrund zeigen. Zielwahl für Gegner, Boden, Selbst und Team getrennt prüfen. Vorbereitung, Warnung und Kombinationsrand optisch unterscheiden.
- [x] Texte, Hilfen, Beschreibungen, Trainingsfortschritt und Handbuch in die vorhandenen deutschen und englischen Abläufe aufnehmen. Namen und Zahlen aus einer gemeinsamen Quelle beziehen.

## Grafiklose

**D6 · Geplanter Umfang.** 50 Fähigkeitssymbole, elf neue Materialbilder, ein Lederbild, sechs Lehrbuchbilder aus zwei Grundmotiven, zwei Lehrerporträts und zwei Figuren. Für Übungsplatz und Schießstand etwa 5–8 Objekte, für Kette, Banner, Fallen und Zubehör etwa 8–12. Etwa 15–20 Grundbewegungen und 50 individuelle Effektdarstellungen sind vorgesehen.

Zuerst zwei Stilproben, danach je Schule zwei Symboltafeln. Alle Motive einzeln prüfen und erst dann zu den beiden 5×5-Rastern zusammensetzen. Falls die Qualität nicht reicht, kleinere Gruppen nach der Probe bewerten. Der vereinbarte Kostenrahmen und die Aufteilung stehen in der privaten Studioanleitung. Die Planung löst keine Aufträge aus.

Die Kurzregie steht jeweils am Ende der N/F-Zeile. Über die G-Kennung alle verwandten Aufgaben finden. Gemeinsame Bewegungen, Geschosse und Flächen zuerst wiederverwenden. Eine neue Fähigkeit benötigt nicht zwangsläufig ein eigenes 3D-Modell.

- [x] **G01 Symbole** · 50 unverwechselbare quadratische Motive. Je Buch ein 5×5-Raster in aufsteigender ID-Reihenfolge. N01/F01 oben links, N25/F25 unten rechts. Stahl, Kupfer und Rot für N, Waldgrün, Bernstein und Federn für F. Silhouette auch bei 32 px, mit Abklingkreis und ohne Farberkennung prüfen. Für elf neue Verbrauchsmittel, Bücher und Leder eigene Bestandsprüfung.
- [ ] **G02 Hiebe und Entzug** · Schwungspur an Hand oder Waffe, eigene Kontaktpunkte für Doppeltreffer, Statuszeichen für Blutung, Schwächung und Heilhemmung. Lebensstromrichtung bei N20 prüfen.
- [ ] **G03 Schutz und Unterstützung** · Körperkontur, Schutzfront, Verbindungsband, Rufring und Rettungszeichen. Getrennte Varianten für Schild, Zweihandwaffe und Fäuste.
- [ ] **G04 Bewegung und Kontrolle** · Start, Weg, Stopp, Landung und Reaktion des Ziels an bestätigte Positionen binden. Bei Blockade oder Abbruch dürfen keine Nachbilder stehen bleiben.
- [ ] **G05 Gegenstände** · Bedarf für Kettenhaken und wiederholtes Glied, Banner mit Standfuß und Stoff, Schlinge sowie eine wiederholte Metallspitze prüfen. Bodenanker, Handanschluss, Orientierung und Sicht für Feinde definieren.
- [ ] **G06 Pfeile und Bolzen** · Vorhandene Geschosse und Schussbewegungen für Bogen und Armbrust nutzen. Warnung, Aufladung, Auslösung, Flug und Einschlag getrennt zeigen. Abbruch, Fehlschuss und teilweise ausgeführte Serien prüfen.
- [ ] **G07 Feuer, Gift, Rauch und Flächen** · Sichtbarer Rand entspricht dem gültigen Gebiet. Vorlauf, Wirkzeit und Verblassen getrennt abstimmen. Geschosse gemeinsam zeichnen. Rauch verdeckt weder Figuren noch wichtige Warnungen.
- [ ] **G08 Tarnung und Aufklärung** · Sicht jeweils aus eigener, verbündeter und feindlicher Perspektive prüfen. Keine verräterischen Schatten, Begleiter, Markierungen oder Namensschilder.
- [ ] **G09 Meisterformen** · Vorhandene Figur und Ausrüstung bleiben sichtbar. Aura, Federn, Falkensilhouette und Ende der Haltung auch bei Wechsel und Tod prüfen.
- [ ] **G10 Ergänzungen** · Lehrpersonal, Porträts, Übungsplatz, Schießstand, Lehrbücher, Kombinationseffekte wie Eissplitter und Anzeigen sichten. Vor Neuanfertigung vorhandene Modelle und freie Standflächen prüfen.

### Grafikabnahme pro ID

1. Bildidee, Wiederverwendung und benötigte neue Dateien festhalten. Zuerst N03, F12 und je ein Symbol prüfen, erst danach Serien planen.
2. Startpose, Vorwarnung, Kontakt, aktive Dauer, Abbruch und Ende mit den Spielzeiten abgleichen. Auch aus Ich-Perspektive, mit anderer Körpergröße und bei niedriger Bildrate prüfen.
3. Umrisse, Lesbarkeit, Nacht, Schnee, dichter Wald und mehrere gleichzeitige Effekte auf Hoch und Sparsam vergleichen. Im Nahbereich Qualität halten. Warnungen, Trefferzeit und Flächengrenzen bleiben bei jeder Stufe erhalten.
4. Vor Freigabe Dateigröße, Geometrie, Zeichenaufrufe und Bildpausen mit gleicher Szene vor und nach der Änderung festhalten. Fehlende Dateien dürfen keinen Spielabbruch verursachen. Nur freigegebene Endergebnisse samt nötigen Herkunfts- und Lizenzangaben ins öffentliche Projekt aufnehmen.

## Abnahmekriterien

**D6 · Entwicklungsziele.** [Lokale Messungen](KAMPFKUENSTE-LEISTUNG.md) für N03 und F12 sowie zehn Effekte liegen vor. T02–T05 mit vergleichbaren Startbedingungen auf dem Gerät aufnehmen. Grafik auf dem echten iPad Air prüfen. Zielwerte nach Messung getrennt von Browserergebnissen dokumentieren.

| Messung | Ziel |
|---|---|
| Normaler Einzelkampf | Möglichst 60 FPS |
| Fünf Gegner | Im typischen Verlauf mindestens 45 FPS |
| Große Gruppenkämpfe | Möglichst mindestens 35 FPS |
| Zusätzliche Zeichenaufrufe | Höchstens 3 je gewöhnlicher Fähigkeit, 8 je Meisterfähigkeit, insgesamt 35 bei zehn gleichzeitigen Fähigkeiten |
| Bildpausen über 100 ms | Keine wiederkehrenden, durch neue Effekte ausgelösten Pausen |
| Unmittelbares Umfeld | Volle Grafikqualität erhalten |
| Zusätzliche Serverzeit aller Kampfeffekte | Möglichst unter 3 ms pro Spieltakt im definierten Lasttest |

Vor Veröffentlichung mindestens 100.000 automatisierte Begegnungen einschließlich gezielter Suche nach überstarken Kombinationen mit computergesteuerten Spielern. Für T06 und T07 gelten die folgenden Ziele.

| Vergleich | Ziel |
|---|---|
| Gleichwertige Kampfstile im PvP | 45–55 % Siege je Stil |
| Spiegelduelle | 47–53 % |
| Mittlere Kampfdauer gegen gewöhnliche Monster | Höchstens 15 % kürzer als in 1.1.9 |
| Kampfdauer gegen Champions | Höchstens 20 % kürzer als in 1.1.9 |
| Materialverbrauch in Gold bei vergleichbarer Jagd | Möglichst innerhalb von ±20 % zwischen den Stilen |
| Unzulässige Ergebnisse | Dauerbetäubung, unbegrenzte Selbstheilung oder Tarnung und übermächtige Waffenwechselkombinationen ausschließen |

## Prüfplan

- [x] T01 Je Fähigkeit Erfolg, Fehlschlag, fehlendes Material, falsche Waffe, Ranggrenze, Pause, Zielverlust, Tod, Abbruch und Wiederanmeldung prüfen. Verbrauch, Übungen und Belohnungen je Aktion kontrollieren. Bestehende Spielstände in einer isolierten Kopie prüfen.
- [x] T02 Nahkampf gegen Magie mit Frostlanze, N09, N03, N10, N05, Mondschutz und Windwirbel. Deckung, Distanz und Reaktionsfenster beider Seiten prüfen.
- [x] T03 Fernkampf gegen drei Orks und Häuptling mit F04, F19, F12, F24, F09, F02, F08 und F13. Munition, Ausdauer, Rückzug und Gegnerverfolgung prüfen.
- [x] T04 Dreiergruppe am Weltboss mit Verspotten, N24, F05, F11, Lebensstrom, N18, F12 und Sternenwall. Tankwechsel, Schutzgrenzen und Gruppenheilung prüfen.
- [x] T05 Missbrauchsprobe mit Mondschutz, Lebensstrom, N25, Waffenwechsel, F19 und F12. Mehrere Angreifer, dauerhafte Kontrolle, Begleiter, geschützte Zonen, doppelte Eingaben und Abmeldung einbeziehen.
- [x] T06 Bestehende Vergleiche unter `tools/balance.mjs`, `tools/gear-balance.mjs`, `tools/magic-balance.mjs` und `tools/magic-fights.mjs` auf Eignung prüfen. 1.1.9 und Entwurf mit gleichen Startwerten, Zufallsfolgen und vertauschten Seiten vergleichen. Ränge 0, 10, 25, 50, 75 und 100, alle Waffen und Ausrüstungsstufen, mehrere Distanzen, Bewegung und Stand, mit und ohne Vorräte sowie Mischfiguren.
- [x] T07 Siege, Kampfdauer, Zeit ohne Gegenwehr, Fluchten, verbleibende Ressourcen, Kosten in Gold und Materialsammelzeit pro Kampf getrennt für Einzelgegner, Gruppen, Champions, Bosse und PvP auswerten. Zielrichtung bei gleichwertigen Figuren ist 52:48 für Krieger gegen Schützen, Schützen gegen Magier und Magier gegen Krieger, Spiegelduelle 50:50. Stichprobengröße und Unsicherheit ausweisen. Keine pauschale Erhöhung von Monsterleben oder -schaden.
- [ ] T08 Bestehende Prüfungen wie `tests/tactical_combat.test.js`, `tests/blade_balance.test.js`, `tests/effects3d.test.js`, `tests/touchplay.test.js` ergänzen. Neue Tests in die explizite Liste aufnehmen. Gesamtlauf, Handbuch, Browser und echtes iPad Air getrennt belegen.

## Belohnungen und Beta-Start

- **[Weltbossbeute](../HANDBUCH.md#beutechancen)** · Persönlicher Wurf mit 60 % selten, 32 % episch, 7 % legendär und 1 % mythisch. Der Beitrag bestimmt den Anteil der Tabellenchance. Bei erkennbarer Hauptwaffe folgt die Hälfte der nichtmythischen Funde der zugehörigen Schule. Die übrigen folgen der bisherigen Artenwahl. Der mythische Zufallsfund bleibt der jeweilige Bossring.
- **Übung** · Ab 20 % Beitrag erhält jede berechtigte Figur eine Bossmarke und einen Bonus von 10 % eines Rangs für die wichtigste eingesetzte Fertigkeit, je 5 % für bis zu zwei weitere sowie 2 % für das Hauptattribut. Angriff und Heilung zählen relativ zum Lebensvorrat des Bosses beziehungsweise seinem ausgeteilten Schaden. An der Obergrenze 100 gibt es keine weiteren Punkte. Zuständig sind `server/contributions.js`, `server/bossProgress.js` und `server/teams.js`.
- **Taron** · In Goldhain am Weg von der Brunnenmitte zum Schlosstor rechts. Marken sind ein persönlicher Zähler außerhalb des Inventars. Die Liste unter `client/bossShop.js` enthält alle 54 Prämien. Der Server prüft Standort, Sicht, Preis und Kontostand. Die Kosten betragen 10 für epische Stücke, 15 für Lehrbuch II, 40 für legendäre Stücke und 100 für einen mythischen Siegelring nach Wahl.
- **[Beta-Start](../README.md#figuren-bearbeiten-und-teleportieren)** · Admins können Figuren dauerhaft auf mindestens 50 oder 75 anheben. Alle Zauber und Kampfkünste bis zum Rang werden erlernt. Einmalige Mindestausstattung mit regulärem Verbrauch. Keine Marken, keine automatischen Zuweisungen. `server/beta.js` verwaltet die Vergabe. `/test 100` bleibt ein vorübergehender Selbsttest.

## Lokale Kampfprobe

1. Im Projektordner `npm run kampfprobe` starten und [die lokale Spielwelt](http://127.0.0.1:8092/spielen) öffnen. Jeder Start verwendet ein eigenes temporäres Verzeichnis. Auch `npm start` aktiviert beide Kampfschulen. Die zusätzliche Testausstattung bleibt auf den lokalen Probestart beschränkt.
2. Eine Testfigur anlegen. Blutiger Schnitt, Eiserne Haut, Schnellschuss und Windlauf sind bereits erlernt. Im Rucksack steht der gebundene Startvorrat getrennt von frei handelbaren Gegenständen. Für einen Bogen 4 Holz und 2 Glutharz im Bogenbau verarbeiten oder 34 Gold am Markt bezahlen.
3. **B** oder das Buchsymbol öffnet das Buch der aktiven Waffe. Über die Reiter lassen sich alle Bücher lesen. Für die eigene Auswahl bis zu 16 gelernte Fähigkeiten pro Schule mit dem Stern markieren und unter **Ordnen** einsortieren. Mit **Belegen** oder durch Ziehen auf die Schnellleiste zuweisen. Bei der ersten Änderung werden die bisherigen Tasten in beide neuen Stile übernommen. Die Lehrerzeile nennt Ort, Richtung und Entfernung. Beim Lehrer auf den Namen tippen oder die Aktion „Sprechen“ verwenden. Die drei Übungen zeigen den eigenen Fortschritt. Über die Auswahlliste alle 13 Unterrichtseinheiten aufrufen. Jede kostet einmalig Gold, zusammen 638 Gold je Schule.
4. Zum Üben die Puppe oder Zielscheibe anvisieren. Grundangriff verwenden oder eine erlernte Fähigkeit direkt rechts antippen. **Alt+K** verwendet bei geschlossenem Buch die zuletzt gewählte erlernte Technik der aktiven Schule. Ansturm benötigt 4 bis 12 m freie Strecke. Ein Buchfund im Rucksack führt direkt zum passenden Eintrag. Dort mit **Lehrbuch lesen** bestätigen.
5. Im Handwerk die Herstellung und am Markt die Kauf- und Verkaufspreise prüfen. Beim Einsatz werden gebundene Einheiten zuerst verbraucht. Verkaufen, Verschenken, Plündern, Spielermarkt und Gildentruhe greifen nur auf das reguläre Gepäck zu. Wenn die letzte gebundene Einheit verbraucht ist, bleibt der leere Vorrat gespeichert.
6. Außerhalb der Schutzgebiete einen Gegner anvisieren. Für Leibwache und Rettungssprung ein sichtbares Teammitglied auswählen. Willenskraft bleibt bei Betäubung verfügbar. Zum Waffenwechsel das Kampfende abwarten.
7. Bogen oder Armbrust ausrüsten. Dauerbeschuss gegen ein einzelnes Ziel testen. Für Rauchfalle, Krähenfüße, Deckungsfeuer und Feuerregen eine Bodenposition wählen. Escape oder Alt+K bricht die Zielwahl ab. Fangschlinge liegt am eigenen Standort. Der Brandpfeil hat für Bäume eine separate Schaltfläche mit Karmahinweis.
8. Mit derselben Figur erneut anmelden. Gelerntes und laufende Pausen bleiben innerhalb dieser Welt erhalten. Mit der Abmeldung enden eigene Haltungen, Tarnung, Banner, Fallen, Felder und laufende Aktionen. Ein neuer Serverstart erzeugt eine neue Welt.

**Schnelltest** · `npm run kampfprobe -- --ausstattung` gibt neuen Testfiguren zusätzlich Schwertkampf, Bogen und Armbrust auf Rang 65, beide Fernwaffen, Schild, Gold für beide Schulen, alle Lehrbücher und frei verfügbare Kampfmittel. Auch hier gelten die Lehrerstandorte.

**Erprobungswerte aus P05** · Welttruhen und starke Gegner aus den drei höheren Beutetabellen gewähren Buch I. Dungeontruhen, Champions und Bosse gewähren Buch II. Beim Kronenwächter entfallen 75 % auf Buch II und 25 % auf das Meisterlehrbuch. Die anderen beiden Dungeonbosse nutzen die 60-%-Chance der Weltbosse. Es gibt einen eigenen Wurf je Sieg vor der Teamverteilung. Die bisherige Schriftrollenbeute bleibt erhalten. Bei Runenstahl und Meisterspitzen ist der Rückkauf auf 2 bis 3 Gold begrenzt, damit auch die höchste Ausbeute keinen Gewinn aus gekauften Zutaten erzeugt.

**Einstieg P05** · Lehrer, Dialoge und Übungsziele in `client/academy.js`, `client/martialGrounds.js`, `client/martialGrounds3d.js` und `server/academy.js`. Vorrat in `client/martial.js` und `server/warrior.js`. Handelsdaten in `client/martialEconomy.js`, Beutewürfe in `server/martialLoot.js`. Gezielte Prüfung mit `node --test tests/academy.test.js tests/martialEconomy.test.js tests/martialLoot.test.js`.

**Code für die nächste Etappe** · Werte und Lernwege in `client/martial.js`, Ausführung, Treffer und Serien in `server/martial.js`, Zustände, Bewegung und Gruppenwirkungen in `server/warrior.js`. Schaden, Heilung und Eingaben laufen über `server/game.js` und `server/combat.js`. Geschosse verwenden `server/projectiles.js`. Die Jägerfelder liegen in `server/hunterFields.js`, die Sichtregeln in `server/karma.js`. Pilotbuch und Effekte liegen in `client/martialTrial.js` und `client/martialFX.js`. Gezielte Prüfung mit `node --test tests/martial.test.js tests/warrior.test.js tests/hunter.test.js tests/hunterFields.test.js`.

**Erprobungswerte aus P04** · Folgende Annahmen bei den Vergleichskämpfen prüfen.

- F06 löst nach 0,25 und 0,65 s aus. F10 schießt alle 0,5 s, F18 alle 1,25 s. F23 schießt nach 0,6, 1,3 und 2 s mit 120 % Grundschaden. Jeder unmittelbar vorausgehende bestätigte Treffer der Serie erhöht den nächsten Schuss um 60 Prozentpunkte, bis 240 %. Ein Fehlschuss setzt die Folge zurück. Verzögerte Serientakte verschieben die weiteren Schüsse.
- F04 und F17 warten bis 45 s auf den ersten Gegner in 1,5 m. F17 erzeugt dann für 6 s Rauch in 4 m. F18 wirkt je Einschlag für 1,25 s in 4 m. F21 und F24 wirken ab Beginn in acht Sekundenimpulsen. Außerhalb der Arena kann ein Feld nur ausdrücklich gewählte, zulässige PvP-Gegner und feindliche Monster treffen.
- F02 und F19 verwenden in der Arena und während des laufenden PvP-Zeitfensters die kürzeren Werte. Der erste direkte Schuss erhält den Eröffnungsbonus auch beim gewöhnlichen Fernangriff. F25 beschleunigt normale Angriffe und verkürzt bei Buchfähigkeiten die Erholung. Die festen Vorbereitungen und Serienabstände bleiben erhalten.
- F11 folgt der Rüstungsregel von N05. F13 stößt bis zu 5 m zurück und teilt die Abschwächung mit F04, F08, N07 und N17. Gift, Brand und Blutung teilen im PvP ein Zeitbudget. F03 nutzt für ein ausdrücklich gewähltes Baumziel bis 18 m die bestehende Waldbrandregel.

**Erprobungswerte aus P03** · Diese Ergänzungen zu D1–D6 sind bei den Vergleichskämpfen zu überprüfen.

- N05 verringert die anrechenbare Abwehr von Spielern. Monster haben keinen eigenen Rüstungswert. Bei ihnen erhöht Finte den direkten Schaden um den entsprechenden Anteil. Für Champions und Bosse gelten die Abschwächungen aus D3.
- N10 betäubt für 1 s plus 20 ms je Waffenrang. N22 trifft bis zu fünf Gegner und wirft gewöhnliche Monster 2 s, Champions 1 s und Spieler höchstens 0,8 s um. Bosse erhalten den Schaden und behalten ihre Bewegungsfreiheit.
- N16 wirkt in 3 m bei sechs getrennten Treffern alle 0,5 s. Das Limit von sechs Gegnern gilt über die gesamte Aktion. N19 wirkt in 8 m. Außerhalb der Arena ziehen diese Flächen und N22 nur ausdrücklich anvisierte Spieler in den Kampf.
- N24 erhöht die normale Ausdauerregeneration im Wirkungsbereich um 50 %. Mehrere Banner wirken nur einmal. N08 verteilt einen bereits abgewehrten Treffer einmalig. Schildboni erfordern einen ausgerüsteten Schild.
- Die Leisten und Symbole wurden in P06 ergänzt. P07 ergänzt Kombinationen und die Initiative für computergesteuerte Spieler.

**Einzelmessung vom 24.12.2026** · Rang 20 je Waffenart, Startwerte der Attribute, Standardwaffen, unbewegter Bär, mittlere Schadensstreuung, Treffer ohne kritischen Schaden. Der Test misst die Aktionspause ab Eingabe und den Lebensverlust. Grundangriff und erste Waffentechnik ergaben in allen acht Fällen dieselben Werte wie in 1.1.9. Gemessen wurde in 10-ms-Schritten. Im regulären Spiel erfolgt die Auflösung mit dem nächsten Spieltakt.

| Waffe | Grundangriff · Schaden / Pause | Erste Technik · Schaden / Pause | Buchfähigkeit · Schaden / Pause | Treffer ab Eingabe |
|---|---|---|---|---|
| Klinge | 19 / 627 ms | Wuchthieb 53 / 1.140 ms | N03 26 / 750 ms | 400 ms |
| Rapier | 21 / 446 ms | Ausfall 62 / 1.030 ms | N03 41 / 750 ms | 400 ms |
| Bogen | 23 / 823 ms | Adlerauge 92 / 1.650 ms | F12 176 / 3.200 ms | 3.090 ms |
| Armbrust | 32 / 1.068 ms | Durchschuss 71 / 1.320 ms | F12 188 / 3.200 ms | 3.090 ms |

Beim Bogen liegen Adlerauge und Meisterschuss in diesem Einzelversuch bei rund 56 bzw. 55 Schaden je Sekunde Aktionspause. Abklingzeit, Abbrüche, Trefferchance und gegnerische Bewegung müssen in den Vergleichskämpfen separat einfließen. Ansturm endet 1,65 m vor der ursprünglichen Zielposition. Ausweichen kann den Treffer verhindern.

## Nachweise

Pro bearbeitetem Paket nur eine aktuelle Zeile. Teilstand mit Kennung, Grafiklos, Prüfergebnis und offenem Rest aktualisieren. Keine privaten Produktionsdaten eintragen.

| Punkt | Ergebnis | Noch offen |
|---|---|---|
| P00 | Konzept vom 24.12.2026 dokumentiert | Planung in P01 konkretisiert |
| P01 | D1–D6 am 24.12.2026 bestätigt. Alle 50 Zeitzuordnungen und zwölf persönlichen Kombinationen dokumentiert. | Messziele in P08 überprüfen. |
| P02 | 24.12.2026 · N03 und F12 in separater Welt. 719 Tests einschließlich 16 neuer Prüfungen sowie Handbuchprüfung bestanden. Chromium mit Touch-Eingabe und Alt+K. G04 mit Vorbeugen und Staubspur, G06 mit Zielen, Aufladung, Zielringen und Geschossflug. Zwei vorläufige Symbole. | G01/G04/G06 endgültig prüfen. Lehrer, Materialillustrationen, englische Texte, Kombinationsregeln, echte iPad-Messung und Gesamtbalance stehen aus. |
| P03 | 24.12.2026 · N01–N25 spielbar, Willenskraft verfügbar. 765 Tests einschließlich 46 Kriegerbuchtests und 16 gemeinsamer Prüfungen sowie die Handbuchprüfung bestanden. Chromium mit Touch, Maus und Alt+K in Hoch- und Querformat. Vorläufige Effekte in höchstens drei gemeinsamen Zeichenaufrufen. | Endabnahme der einzelnen Fähigkeiten, Gesamtbalance und echte Geräteprüfung stehen aus. |
| P04 | 24.12.2026 · F01–F25 mit Bogen und Armbrust, vier Buchgruppen, Schussserien, Tarnung, Späherblick, Fallen und Flächen. 819 Tests einschließlich 46 Jägerbuchtests und acht Feldtests sowie Handbuchprüfung bestanden. Chromium mit Maus, Touch und Alt+K, Dauerbeschuss und Windlauf, Hoch- und Querformat. F22 mit Escape ohne Verbrauch abgebrochen, danach per Touch in 3,5 m Radius mit zwei Jagdschnüren und einer Meisterspitze platziert. | Bewegungen und Effekte vorläufig. Einzelabnahme, Gesamtbalance und echtes iPad stehen aus. |
| P05 | 24.12.2026 · Beide Lehrer und Übungsplätze, Unterricht, Lehrbücher und Leder als Beute, Rezepte, Handel und gebundene Vorräte. 847 Tests einschließlich 12 Prüfungen zu Unterricht und Vorrat, neun zu Wirtschaft und sieben zu Beute sowie die Handbuchprüfung bestanden. Chromium mit Touch, Maus und Alt+K, Unterricht bei beiden Lehrern, Zielscheibe, Brandpfeil, Handwerk und Rucksack. | P06 als Nächstes. Für die Lehrer werden vorhandene Figurenmodelle genutzt. Die endgültige Gestaltung, beide Sprachen, Leisten, Kombinationen, Gesamtbalance und echte Geräteprüfung stehen aus. |
| P06 | 24.12.2026 · 864 Tests einschließlich sechs zu Leisten, vier zur Darstellung, zwei zu Symbolen und fünf zur Sprache sowie Handbuchprüfung bestanden. In Chromium Wechsel aller drei Bücher, Ziehen auf Schnellplätze, Touch-Belegung, Sortieren, Unterricht, Windlauf mit gehaltenem Steuerknüppel und Willenskraft bei Betäubung geprüft. G01 bei 32 px, Graustufen und Abklingkreis geprüft. | G02–G10 technisch integriert, visuelle Endabnahme je Fähigkeit und echtes iPad Air offen. Für die Lehrenden und Plätze bleiben die Modelle aus P05. Eissplitter und goldener Kombinationsrand folgen in P07. |
| P07 | 24.12.2026 · Alle zwölf persönlichen Folgen und sechs Gruppenaktionen einschließlich der teilweisen Zerstörung einer Eisfläche und stärkerer Heilhemmung im Team. Duellkopien sind von Vorräten und fremden Stärkungen getrennt. Computergesteuerte Spieler nutzen regulären Unterricht, Lehrbücher, Handwerk, Markt, Zielprüfung und Kosten. Nachweise in `tests/artCombos.test.js`, `tests/groupArts.test.js`, `tests/martialIntegration.test.js` und `tests/agentMartial.test.js`. | 901 Prüfungen im ersten Lauf bestanden. Unter paralleler Browserlast lief der Netzwerktest ins Zeitlimit. Im getrennten Lauf bestanden beide Netzwerkprüfungen und alle 15 Kombinationstests einschließlich vier zusätzlicher Fälle. Insgesamt 906 verschiedene Prüfungen sowie die Handbuchprüfung. Im englischen Chromium-Client goldenen Rand für N02 → N08, 5 s Restzeit und Ablauf geprüft. |
| P08 | 24.12.2026 · 1.044 Tests und Handbuchprüfung bestanden. Eingabepuffer beim Instanzwechsel, Zielstopp vor F12 und Rückweg nach Flächenschaden korrigiert. 100.224 Duelle, 8.064 Paare gegen Monster, zehn gleichzeitige Aktionen und 2.400 von 2.400 Zuständen über zehn lokale Verbindungen. | Rangunterschiede, fünf Jagdprofile und Materialbilanz nachprüfen. T08 auf dem echten iPad Air ausstehend. |
| P08b | 24.12.2026 · 1.068 Tests, Handbuch, 800 gepaarte Einzelversuche, 96 Gruppenpaare und 8.064 Paare mit 1.1.9. Von 128 einfachen Kreisversuchen mit Bogen oder Magie gelangen 20 Siege, keiner schadensfrei. | [Ergebnisse](KAMPFKUENSTE-P08B.md) · Gruppenziel in P08c geklärt. |
| P08c | 24.12.2026 · 1.080 Tests und Handbuch. Keine Solosiege in 320 Weltbosskämpfen und 128 weiteren Versuchen mit Selbstheilung. Auf Rang 75 gewann die Vierergruppe 25 von 32 Kämpfen, ohne Heiler keinen. [Vergleich und Grenzen](KAMPFKUENSTE-P08C.md). | Nachtzahn mit vier Spielern und die Warnung auf dem iPad prüfen. |
| P08d | 24.12.2026 · 1.096 Tests inklusive Mehrspieler-Neustart und Beta-Stufen. Handbuch und 54 Prämien geprüft. | T08 und Vierergruppe in der Praxis. |
| P09 | 24.12.2026 · Build `4920941750a9…` online. Spielstand geprüft, 41 Clientdateien, deutsche und englische Hilfe, HTTPS und WebSocket bestätigt. | P08 in der Live-Welt weiter prüfen. |

**Prüfumfang P08.** T01 nutzt neu erzeugte Spielstände des unveränderten Quellstands 1.1.9. Die 129 Regeltests prüfen unter anderem beide Bücher beim Instanzwechsel. T02 und T03 nutzen reguläre Serveraktionen. T06 und T07 sind als Messungen abgeschlossen. Die Zielwerte sind teilweise verfehlt. T08 bleibt bis zur Messung mit einem echten iPad Air offen.

**Messung P06.** Isolierter Effektaufbau in Node 22 nach 1.000 Aufwärm- und 3.000 Messschritten. Zehn gleichzeitige N03/F12 benötigen vor und nach P06 zwei Zeichenaufrufe und 1.530 Dreiecke bei 0,015 ms im 95. Perzentil. Für N06/N18/N17/N24/N25/F04/F17/F22/F24/F25 bleiben es drei Aufrufe, die Spitze steigt von 3.046 auf 3.086 Dreiecke und das 95. Perzentil von 0,078 auf 0,082 ms. `martialFX.js` wächst von 19.630 auf 24.429 Byte. Die Zahlen betreffen allein den Aufbau der Geometrie. Bildrate und Bildpausen werden getrennt geprüft.
