# Die drei Kampfkünste · Entwurf für Eichenwacht 1.2.0

## Start in 60 Sekunden

**Stand 24.12.2026 · Nur Planung.** Basis [1.1.9](https://github.com/lweberru/eichenwacht/commit/70d070275a4e35de7558c2cc35730ede43a23dc9). 1.2.0 ist ein Vorschlag. Alle Zahlen sind Testwerte. Es gibt noch keine neuen Spielinhalte, Bilder, Tests oder Freigabe zur Umsetzung.

**Nächster Schritt P01** · Im nächsten Planungsauftrag die offenen Regeln D1–D6 mit dem Betreiber klären. Vorher weder Code noch Grafikproduktion starten. Zuletzt abgeschlossen wurde P00. Kein laufender Produktionsauftrag.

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
- [ ] P01 D1–D6 entscheiden und das Verhalten von 1.1.9 als Vergleich festhalten.
- [ ] P02 Gemeinsame Regeln für Lernen, Ziele, Aktionspause, Kosten, Zustände, Speichern und Wiederanmeldung. Zuerst eine kleine spielbare Probe mit N03 und F12 in einer isolierten Welt.
- [ ] P03 Kriegerbuch vervollständigen. Siehe N01–N25.
- [ ] P04 Jägerbuch vervollständigen. Siehe F01–F25.
- [ ] P05 Lehrer, Einführung, Unterricht, Lehrbücher, Beute, Herstellung, Handel und Startvorräte.
- [ ] P06 Beide Bücher, Leisten, deutsche und englische Texte, Symbole, Bewegungen und Effekte. Grafiklose G01–G10 prüfen.
- [ ] P07 Kombinationen, Wechsel zwischen Kampfstilen, Gruppen, Duelle, Champions, Weltbosse und computergesteuerte Spieler.
- [ ] P08 Vergleichskämpfe, Materialbilanz, Mehrspielerbetrieb, Geräteprüfungen, Handbuch und Dokumentation abschließen.
- [ ] P09 Beide Schulen gemeinsam veröffentlichen, wenn beauftragt. Sicherung, Live-Prüfung und Übergabe gemäß Projektregeln.

Ein Haken bei N/F bedeutet, dass Regel, sichtbare Wirkung, Symbol, Bedienung, Texte und Tests geprüft wurden. Teilstände unter „Nachweise“ vermerken. Die Kennung bleibt bei Sortierung und Umbenennung erhalten. Bei Folgeaufträgen nur die betroffenen Zeilen ändern.

## Entscheidungen vor der Umsetzung

- [ ] D1 **Verbrauch.** Ledervorrat gegen vorhandene Rohstoffe prüfen. Mengen, Handwerk, Freischaltrang, Bezugsquelle, Verkaufspreis und Startvorrat je Material festlegen. Festlegen, welche Waffenaktionen auch mit stumpfer Waffe funktionieren.
- [ ] D2 **Zeit und Schaden.** Pro Fähigkeit Vorlauf, Trefferzeit, Erholung, Reichweite, kritische Treffer und Trainingsimpuls bestimmen. Waffen mit unterschiedlichen Grundpausen normieren. Auch gegen vorhandene Techniken wie Adlerauge, Klingenwall, Bluternte, Brecher und Verspotten vergleichen.
- [ ] D3 **Kontrolle und Schutz.** Zeitfenster und Dauer der Bewegungsimmunität, Schildbonus, Obergrenze für Heilungsreduktion, Stapeleffekte mehrerer Angreifer und Verhalten bei Tod, Wechsel und Unterbrechung festlegen. F22 braucht Schaden pro Meter und eine Obergrenze.
- [ ] D4 **Tarnung.** Reichweite und Stärke der Entdeckung, reduzierten Eröffnungstreffer im PvP, Zeitpunkt der Enttarnung beim Zielen, Schutzregeln für Flächen und Wechselwirkung mit Schleichen, Unsichtbarkeit und Begleitern entscheiden.
- [ ] D5 **Kombinationen.** Zeitfenster, Verbrauch der Gelegenheit, zulässige Ziele und Boni im PvP festlegen. N07 stößt bis zu 4 m, N03 verlangt mindestens 4 m Abstand. Übergang auch bei Hindernissen testen. F12 darf seine Warnung aus der Tarnung nicht verlieren.
- [ ] D6 **Umfang und Abnahme.** Lernverteilung unten, Lehrpersonal, Orte, Probeszenen, Leistungsgrenzen und Kostenrahmen für Grafiken bestätigen. Die Zuordnung zu Lehrbüchern bei gleichem Rang ist ein Vorschlag. Keine Produktionskosten allein durch das Setzen eines Hakens auslösen.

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

Garrik, der Waffenmeister, unterrichtet am geplanten Übungsplatz bei der Schmiede in Lichtfurt. Elara, die Waldläuferin, lehrt am geplanten Schießstand am Ortsrand. Beide erhalten eigene Dialoge und eine Einführung. Persönliche Aufgabenreihen sind eine spätere Option.

Zum Lernen zählt der höchste Rang in Schwertkampf, Axtkampf, Keulenkampf, Fechten oder Ringen für N und in Bogenschießen oder Armbrustschießen für F. Für den Einsatz zählt die aktive Waffenfertigkeit. Mit Schwert 70 ist N25 verfügbar, mit Axt 12 noch gesperrt. Gelerntes bleibt dauerhaft gespeichert. Rangverlust sperrt lediglich den Einsatz, bis der nötige Rang wieder erreicht ist. Keine 50 neuen Trainingswerte. Neue und bestehende Figuren erhalten die Startfähigkeiten einmalig ohne Verlust von Fortschritt oder Belegung.

### Lernwege für beide Bücher

Die Zahl nach N oder F bestimmt die Zeile. Gleiche Ränge können unterschiedliche Lernwege haben. Je Buch zwei Startfähigkeiten, 13 Unterrichtseinheiten und zehn Lehrbücher. Die Goldpreise folgen den entsprechenden Stufen des Zauberbuchs. Ein Lehrbuch wird erst bei erfolgreichem Erlernen verbraucht.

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

Buch I aus Truhen oder von starken Gegnern. Buch II aus Dungeontruhen, von Champions oder Bossen. Meisterbuch vom Kronenwächter. Die Buchtypen bezeichnen Fundklassen. Jeder Fund lehrt eine bestimmte Fähigkeit.

## Ressourcen

Kein vierter Balken. Magie benötigt Mana und Reagenzien. Beide Waffenschulen teilen sich Ausdauer mit Sprint, Sprung und Schwimmen. Die Verbrauchsgüter sollen Herstellung und Handel lohnend machen. Grundangriffe bleiben ohne Material nutzbar. Neue Nahkampffähigkeiten mit Verbrauchsgut kosten keinen zusätzlichen normalen Verschleiß. Die bisherigen drei Techniken je Waffe behalten ihre Kosten.

| Kürzel | Material | Rezeptentwurf | Zweck |
|---|---|---|---|
| Ö | Waffenöl | Glutharz + Eisenerz | Angriff |
| L | Lederwickel | Leder + Sternkraut | Schutz |
| B | Blutessenz | Blutwurz + Totenmoos | Lebenskräfte |
| K | Kraftsalbe | Silbernessel + Sternkraut | Erholung und Bewegung |
| P | Kampfpulver | Glutdistel + Eisenerz | Kontrolle und Fläche |
| R | Runenstahl | Mondsplitter + Eisenerz | Meistertechniken |
| A | Pfeil | Holz + Eisenerz, bestehendes Rezept | Schuss |
| F | Brandspitze | Glutharz + Eisenerz | Feuer |
| G | Giftessenz | Totenmoos + Nachtlotus | Gift |
| S | Schattenpulver | Nachtlotus + Salzrose | Tarnung und Ablenkung |
| J | Jagdschnur | Leder + Silbernessel | Fallen und Bewegung |
| M | Meisterspitze | Mondsplitter + Eisenerz | Präzision |

Neue Materialien sollen handelbar sein und je Herstellung 2–5 Einheiten nach Können ergeben. Einfache Vorräte 4–8 Gold, mittlere 10–16, seltene 20–30 oder nur Herstellung. Pfeile separat nach dem geltenden Rezept behandeln. Leder bei Bedarf als Tierbeute ergänzen. Gleiche Zutatenpaare Ö/F und R/M bei der Herstellung über Zielprodukt und Handwerk unterscheiden.

## Leseschlüssel

Jede Zeile enthält ID, Namen, erforderlichen Rang, Ausdauer, Material, Abklingzeit, Wirkung gegen Monster sowie Grafiklos und Bildidee. Zahl vor Material bedeutet Stückzahl. Prozentualer Angriffsschaden bezieht sich auf den normalen Treffer der aktiven Waffe gegen Monster. Gesamtwerte für Serien und Zeitwirkungen gelten über die volle Dauer. Ziele müssen gültig, erreichbar und sichtbar sein. Schüsse verwenden die Reichweite der aktiven Fernwaffe, sofern nichts anderes angegeben ist.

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
- [ ] **N08 Leibwache** · Rang 14 · 16 AU · L · 30 s · 8 s lang 35 % des Schadens eines nahen Teammitglieds übernehmen. Keine gegenseitige Endlosschleife. **G03** Zwei verbundene Wappen, Lichtimpuls in Übernahmerichtung.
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

- [ ] **F01 Schnellschuss** · Rang 0 · 8 AU · A · 4 s · Sofortiger Schuss mit 140 % Schaden und kurzer Erholung. **G06** Kurzes Anlegen, helle Sehnenspur.
- [ ] **F05 Jägermal** · Rang 8 · 10 AU · J · 20 s · Eigene Fernkampftreffer verursachen am markierten Gegner 12 s lang 15 % mehr Schaden. **G06** Bernsteinfarbenes Visier über dem Ziel, endet bei Sichtverlust gemäß Tarnregeln.
- [ ] **F06 Doppelschuss** · Rang 10 · 13 AU · 2 A · 8 s · Zwei Schüsse zu je 125 %. **G06** Zwei getrennte Auslösungen, Flugbahnen und Einschläge.
- [ ] **F10 Dauerbeschuss** · Rang 16 · 24 AU · 5 A · 18 s · Fünf Schüsse in 2,5 s zu je 90 %, halbes Lauftempo. Bei Zieltod Serie stoppen, unverbrauchte Pfeile behalten. **G06** Wiederholtes Ziehen und Lösen, eigener Flug und Trefferwurf je Pfeil.
- [ ] **F12 Meisterschuss** · Rang 20 · 26 AU · A+M · 22 s · 2,8 s unbeweglich zielen, 600 % Schaden, bis 30 m. Bewegung bricht mit kurzer Pause ab, Munition erst beim Abschuss verbrauchen. **G06** In die Knie gehen, Spitze aufladen, sichtbare Zielwarnung für den Gegner, Abbruch sauber ausblenden.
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
- [ ] **F22 Krähenfüße** · Rang 40 · 22 AU · 2 J+M · 28 s · 10 s Metallspitzenfeld, 50 % Verlangsamung und Schaden nach zurückgelegter Strecke. **G05** Auswurf, funkelnde Spitzen und Treffer beim Auftreten.

### Waldläufer

- [ ] **F02 Windlauf** · Rang 0 · 12 AU · J · 22 s · 5 s lang 35 % mehr Bewegungstempo. **G08** Windstreifen und aufgewirbelte Blätter an den Füßen.
- [ ] **F09 Ausweichsprung** · Rang 14 · 14 AU · J · 18 s · Bis 5 m rückwärts springen und Verlangsamung lösen. **G04** Rückwärtssatz, Landung an der letzten freien Stelle.
- [ ] **F15 Späherblick** · Rang 24 · 15 AU · S · 45 s · 15 s lang nahe Gegner und Fallen auf der Minikarte zeigen, Tarnung besser erkennen. **G08** Suchwelle, Augenzeichen, nur erlaubte Kartenmarken.
- [ ] **F18 Deckungsfeuer** · Rang 28 · 22 AU · 4 A+J · 30 s · 5 s lang einen Bereich beschießen, insgesamt 175 % Schaden, Betroffene verursachen 25 % weniger Schaden. **G07** Gezielte Pfeilfolge, klar abgegrenzter Wirkbereich.
- [ ] **F19 Schattenmantel** · Rang 30 · 23 AU · 2 S · 75 s · Bis 25 s verborgen, normales Gehen ohne Sprint. Erster Schuss +25 % Schaden. Angriff oder erlittener Schaden einschließlich Flächen, Blutung und Gift beendet die Tarnung. Begleiter verborgen und passiv. **G08** Rauch, eigene Silhouette verblasst, bei Aufdeckung sichtbar zurückkehren.
- [ ] **F25 Geist des Falken** · Rang 65 · 36 AU · S+J+2 M · 120 s · 10 s lang 30 % schneller angreifen, +15 Prozentpunkte kritische Trefferchance und 15 % mehr Lauftempo. **G09** Aufsteigende Falkensilhouette, goldene Federn und auslaufender Windsaum.

## Duelle und gemeinsame Regeln

- Der Server entscheidet über Rang, aktive Waffe, Material, Ausdauer, Sicht, Reichweite, Hindernisse, Schutzgebiet, Instanz und gültige Gegner. Menschen und computergesteuerte Spieler unterliegen denselben Regeln. Keine Kosten bei von Anfang an ungültigen Zielen. Kosten, Abklingzeit und Treffer dürfen pro Aktion nur einmal anfallen. Serien rechnen die tatsächlich abgefeuerten Geschosse ab.
- Geschosse wirken beim Einschlag. Deckung, Tod, Teamwechsel, Schutz und Instanzwechsel erneut prüfen. Bewegung durch Ansturm, Rückstoß, Kette und Sprung folgt erlaubten Wegen. Mauern, Felsen, gesperrte Gewässer und andere Hindernisse dürfen nicht übersprungen werden.
- Ein gemeinsamer Aktionstakt für alle Bücher und Waffen. Waffenwechsel setzt keine Abklingzeit zurück. Waffenabhängige Haltungen enden beim Gruppenwechsel. N25 und F25 teilen eine Meisterpause. Alle Tarnfähigkeiten teilen eine Tarnpause. Lebensstrom und erlaubte Unterstützungszauber bleiben für Mischfiguren sinnvoll.
- Gleichartige prozentuale Schutzwirkungen verwenden den stärksten Wert. Gesamter temporärer Schutz höchstens 70 % gegen Monster und 45 % gegen Spieler. Gleiche Gruppenboni stapeln nicht. Gleiche Blutung, Gift oder Brand je Verursacher erneuern. Keine unendlichen Schadensketten oder Selbstheilung durch überschüssigen Schaden.
- Schildtechniken auch als Waffenblock oder waffenlos mit angepasster Bewegung anbieten. Tatsächlich getragene Schilde sollen einen kleinen Vorteil geben.
- F19 verbirgt vor Monstern und Spielern. Eine feindliche Fläche darf einen getarnten, bereits beteiligten PvP-Gegner aufdecken. Unbeteiligte, Verbündete und geschützte Spieler bleiben sicher. Keine verdeckten Positionen über Tier, Zielmarke, Minikarte oder fremde Effekte verraten. Die heutige Regel für direkt gewählte PvP-Feldziele ausdrücklich testen.
- Nach voller Betäubung 8 s Immunität gegen weitere Betäubungen. Für Fesseln, Rückstoß und Heranziehen gilt gemeinsam je Ziel über alle Angreifer hinweg die erste Wirkung voll, die zweite binnen 10 s halb, danach zeitweise Immunität. Offene Dauer siehe D3.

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

Anteile beziehen sich auf die Wirkung gegen gewöhnliche Monster. Immunität gegen Kontrolle lässt den direkten Schadensanteil bestehen.

| Wirkung | Champion | Weltboss |
|---|---:|---:|
| Betäubung und Fesselung, Dauer | 50 % | immun |
| Verlangsamung, Stärke | 60 % | 25 % |
| Rückstoß und Heranziehen, Strecke | 50 % | immun |
| Verteidigung senken | 75 % | 50 % |
| Blutung, Gift und Brand | 100 % | 80 % |

Spätere Option für Gruppen ist ein Beitrag wirkungsloser Kontrollversuche zum Unterbrechen bestimmter Bossangriffe. Für Furcht und Umwerfen gesondert die erlaubten Gegnertypen prüfen.

## Kombinationen

Der goldene Rand zeigt eine mögliche Folgeaktion. Grenzen für Schaden, Heilung und Kontrolle gelten auch bei Kombinationen. Ein Folgebonus wird erst bei bestätigter Wirkung ausgelöst.

| Folge | Bonus | Folge | Bonus |
|---|---|---|---|
| N03 → N10 | +0,5 s Betäubung gegen gewöhnliche Monster | F05 → F12 | Vorbereitung 0,5 s kürzer |
| N01 → N20 | +25 % Heilwirkung | F08 → F03 | Bei Treffer sichere Entzündung |
| N05 → N12 | +15 % Schaden | F07 → F10 | Treffer verlängern Gift um insgesamt bis zu 3 s |
| N07 → N03 | 5 AU weniger | F19 → F12 | Garantierter Treffer bei weiterhin gültigem Ziel |
| N02 → N08 | Übernommener Schaden weitere 15 % geringer | F04 → F16 | +20 % gegen das gefangene Ziel |
| N01 → N23 | Erhöhte Wirkung schon unter 30 % Leben | F17 → F02 | Löst auch Verlangsamungen |

Gruppenproben ohne automatischen Zusatzbonus, außer wo ausdrücklich vorgesehen.

- [ ] Eisfläche → N22 zersplittert Eis mit zusätzlichem Flächenschaden. Höhe und Geländefolge klären.
- [ ] F04 → Feuerwand hält das Ziel im Feuer. N05 → F12 nutzt die schwächere Verteidigung.
- [ ] Verspotten → F24 bindet Monster im Zielgebiet. Lebensstrom → N12 gleicht das Opfer allmählich aus.
- [ ] F07 → N11 kombiniert Gift und Heilhemmung. Eine zusätzliche Heilhemmung wäre eine eigene offene Balanceentscheidung.

## Bedienung

- [ ] B öffnet das Buch der aktiven Waffe. Über Reiter alle drei Bücher einsehen. Die Seitenleiste wechselt mit der Waffengruppe. Je Buch bis zu 16 frei sortierbare Favoriten, alle 25 im Buch erreichbar. Vier einklappbare Gruppen je neuer Schule, drei Spezialangriffe am Rad erhalten.
- [ ] Bestehende Belegungen bewahren. Je Stil getrennt speichern. Maus, Tastatur, Ziehen auf die Schnellleiste, Touch bei gehaltenem Steuerknüppel, Hoch- und Querformat testen. Die letzten 250 ms der Aktionspause puffern maximal eine bereite Eingabe. Bei Waffenwechsel keine alte Eingabe versehentlich ausführen.
- [ ] Fehlenden Rang, Lehrort oder Fundklasse, Material mit Ist/Soll und Bezugsquelle, Ausdauer, Restzeit und Abbruchgrund zeigen. Zielwahl für Gegner, Boden, Selbst und Team getrennt prüfen. Vorbereitung, Warnung und Kombinationsrand optisch unterscheiden.
- [ ] Texte, Hilfen, Beschreibungen, Trainingsfortschritt und Handbuch in die vorhandenen deutschen und englischen Abläufe aufnehmen. Namen und Zahlen aus einer gemeinsamen Quelle beziehen.

## Grafiklose

Die Kurzregie steht jeweils am Ende der N/F-Zeile. Über die G-Kennung alle verwandten Aufgaben finden. Gemeinsame Bewegungen, Geschosse und Flächen zuerst wiederverwenden. Eine neue Fähigkeit benötigt nicht zwangsläufig ein eigenes 3D-Modell.

- [ ] **G01 Symbole** · 50 unverwechselbare quadratische Motive. Je Buch ein 5×5-Raster in aufsteigender ID-Reihenfolge. N01/F01 oben links, N25/F25 unten rechts. Stahl, Kupfer und Rot für N, Waldgrün, Bernstein und Federn für F. Silhouette auch bei 32 px, mit Abklingkreis und ohne Farberkennung prüfen. Für elf neue Verbrauchsmittel, Bücher und eventuell Leder eigene Bestandsprüfung.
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

## Prüfplan

- [ ] T01 Je Fähigkeit Erfolg, Fehlschlag, fehlendes Material, falsche Waffe, Ranggrenze, Pause, Zielverlust, Tod, Abbruch und Wiederanmeldung prüfen. Verbrauch, Übungen und Belohnungen je Aktion kontrollieren. Bestehende Spielstände in einer isolierten Kopie prüfen.
- [ ] T02 Nahkampf gegen Magie mit Frostlanze, N09, N03, N10, N05, Mondschutz und Windwirbel. Deckung, Distanz und Reaktionsfenster beider Seiten prüfen.
- [ ] T03 Fernkampf gegen drei Orks und Häuptling mit F04, F19, F12, F24, F09, F02, F08 und F13. Munition, Ausdauer, Rückzug und Gegnerverfolgung prüfen.
- [ ] T04 Dreiergruppe am Weltboss mit Verspotten, N24, F05, F11, Lebensstrom, N18, F12 und Sternenwall. Tankwechsel, Schutzgrenzen und Gruppenheilung prüfen.
- [ ] T05 Missbrauchsprobe mit Mondschutz, Lebensstrom, N25, Waffenwechsel, F19 und F12. Mehrere Angreifer, dauerhafte Kontrolle, Begleiter, geschützte Zonen, doppelte Eingaben und Abmeldung einbeziehen.
- [ ] T06 Bestehende Vergleiche unter `tools/balance.mjs`, `tools/gear-balance.mjs`, `tools/magic-balance.mjs` und `tools/magic-fights.mjs` auf Eignung prüfen. 1.1.9 und Entwurf mit gleichen Startwerten, Zufallsfolgen und vertauschten Seiten vergleichen. Ränge 0, 10, 25, 50, 75 und 100, alle Waffen und Ausrüstungsstufen, mehrere Distanzen, Bewegung und Stand, mit und ohne Vorräte sowie Mischfiguren.
- [ ] T07 Siege, Kampfdauer, Zeit ohne Gegenwehr, Fluchten, verbleibende Ressourcen, Kosten in Gold und Materialsammelzeit pro Kampf getrennt für Einzelgegner, Gruppen, Champions, Bosse und PvP auswerten. Zielrichtung bei gleichwertigen Figuren ist 52:48 für Krieger gegen Schützen, Schützen gegen Magier und Magier gegen Krieger, Spiegelduelle 50:50. Stichprobengröße und Unsicherheit ausweisen. Keine pauschale Erhöhung von Monsterleben oder -schaden.
- [ ] T08 Bestehende Prüfungen wie `tests/tactical_combat.test.js`, `tests/blade_balance.test.js`, `tests/effects3d.test.js`, `tests/touchplay.test.js` ergänzen. Neue Tests in die explizite Liste aufnehmen. Gesamtlauf, Handbuch, Browser und echtes iPad Air getrennt belegen.

## Nachweise

Pro bearbeitetem Paket nur eine aktuelle Zeile. Teilstand mit Kennung, Grafiklos, Prüfergebnis und offenem Rest aktualisieren. Keine privaten Produktionsdaten eintragen.

| Punkt | Ergebnis | Noch offen |
|---|---|---|
| P00 | Konzept vom 24.12.2026 dokumentiert | P01 und sämtliche Umsetzungsschritte |
