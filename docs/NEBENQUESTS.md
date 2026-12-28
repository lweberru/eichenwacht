# Nebenaufträge und regionaler Ruf

## Modelle für Auftragsziele · 1.3.94

- [x] „Auf leisen Pfoten“ und „Ein verwundetes Tier“ verwenden denselben Rotfuchs wie die Wildnis. Das verletzte Tier duckt sich mit gebeugten Läufen, gesenktem Kopf und angelegten Ohren. Jedes Tier hat seine eigene Skelettanimation.
- [x] Reisender, Gefangene, Absender und Empfänger tragen die animierten Modelle der Bewohner. Auch die Gefangenen aller neun Verliese nutzen diese Darstellung.
- [x] Für das Heilkraut, die Truhe und die versiegelte Schriftrolle stehen die Modelle der Spielwelt und der Gegenstandsvorschau bereit. Pfotenspuren, Schlüssel, Fußfessel, Fallen, Symbolsteine, Wagen und Zubehör, Signalfeuer und Laterne haben eigene 3D-Modelle.
- [x] Die Anzeige wechselt bei eintreffenden Modelldateien auch mitten im Auftrag. Bei einem Ladefehler bleibt die vereinfachte Darstellung bedienbar. Geometrie und Texturen werden geteilt. Das Ende eines Auftrags gibt die Ressourcen der einzelnen Figur frei. Die Sichtbarkeit für Teams, die Entfernungen und der Fortschritt bleiben unverändert.

**Weitere Aufträge** Für Figuren zuerst die vorhandenen Tier- und Bewohnermodelle in [encounterModels.js](../client/encounterModels.js) einbinden. Für feste Objekte in [encounterProps.js](../client/encounterProps.js) ein vorhandenes Weltmodell verwenden oder die Teile zu einer wiederverwendbaren Vorlage zusammenfassen. [Modelltests](../tests/beasts.test.js) durchlaufen alle Einträge in der Aufgabenliste.

## Persönliche Abenteuer · 1.3.93

**Ziel** Jede Nebenquest soll ein eigenes kleines Erlebnis bieten und den Fortschritt beschleunigen. Handgriffe wie das erste Brot gehören in den Startpfad. Danach gibt es pro Person ein Gespräch und einen aktuellen Vorschlag. Das frühere Angebot mit mehreren Stufen und der zusätzliche Einzelauftrag entfallen im Spiel. Die älteren Abschnitte ab „Spielidee“ dokumentieren die Entwicklung bis 1.3.92.

### Arbeitsstand

- [x] Q01 · Gemeinsame Vergabe für alle 16 Auftraggeber in zehn Orten. Bis zu fünf aktive Aufgaben, höchstens eine neue Zusage pro Person. Bereits angenommene Einzelaufträge und Ortsaufträge behalten ihren Inhalt und ihre Konditionen.
- [x] Q02 · Persönliche Historie der letzten zwölf Annahmen einschließlich abgebrochener Aufgaben. Für Begegnungen entfallen laufende Arten und normalerweise die letzten acht bis neun Arten. Bei knappem Vorrat darf die älteste Art zurückkehren, außer sie war unter den letzten beiden. Die letzten sechs Gebiete erhalten bei der Platzsuche einen deutlichen Malus. Wiederholung desselben Angebots nach Abschluss frühestens nach 30 Minuten. Kein tägliches Auftragslimit.
- [x] Q03 · Zwölf persönliche Begegnungen und weitere Jagd-, Erkundungs-, Handwerks- und Versorgungsaufträge. Die Westmühle bleibt ein Ort der Geschichten. Kurze Routen wählen aus mehreren Zielen. Jagd und Erkundung brauchen keine zusätzliche Warenlieferung. Die erste Auswahl legt den Schwerpunkt auf persönliche Begegnungen.
- [x] Q04 · Die KI erhält eine begrenzte Auswahl aus dem möglichen Angebot mit Beruf, Motiv, Wetter, Ruf und letzten Aufgabenarten. Der Server legt Ziele, Kosten und Lohn fest. Das spielbare Angebot erscheint sofort. Ein anderer KI-Vorschlag wird als Alternative aufbewahrt. „Etwas anderes?“ wechselt die Aufgabe. Annehmen und Wechseln funktionieren auch im Sprachgespräch. Ohne Modell steht die lokale Beschreibung zur Verfügung.
- [x] Q05 · Fünf Stufen, Ortsruf, persönliche Lernboni, Tagesregel für heroische Prämien und Auswertung nach Ort, Art und Stufe. Die Tabelle weiter unten enthält die Beutewerte.
- [x] Q06 · Goldene Ausrufezeichen, Fragezeichen bei laufenden Aufträgen und grüne Haken zur Abgabe. J zeigt aktive Aufgaben, „Wer braucht Hilfe?“ nach Entfernung, Ortsruf und Auftragsreihen. Karte und Schnellansicht verweisen auf den aktuellen Schritt. Bedienung und Texte in DE, EN, FR und ES.
- [x] Q07 · Zehn einmalige Ortsgeschichten mit zwei Wegen und Andenken. Bei Siegel, Befreiung, Tierhilfe und Geleit kann die Figur bei der Übergabe den halben Lohn für 25 zusätzliche Rufpunkte spenden. Die Wache verfolgt eine Spur. Der Auftraggeber bevorzugt danach die Spurensuche, sobald sie wieder verfügbar ist.
- [x] Q08 · Automatische Prüfungen, isolierte Spielprobe, Übernahme der bestehenden Welt und Live-Kontrolle. Die spätere Messung mit echten Spielzeiten gehört zu N04.

### Persönlicher Spielraum

Erst die Annahme erzeugt Gegenstände und Figuren im jeweiligen Auftrag. Sichtbar sind sie für die auftraggebende Spielfigur und deren aktuell beigetretene Teammitglieder, solange die Figur verbunden ist. Einladungen allein reichen nicht. Bei Benutzung prüft der Server Zugehörigkeit, Schritt, Reichweite und Sichtlinie erneut. Es gibt keine zusätzlichen Einträge in der gemeinsamen Beute, Monsterliste oder Kollision. Alle können am selben Fund mitwirken. Nur der Auftragnehmer erhält den Abschluss und entscheidet über den Lohn. Ortsgeschichten, gewöhnliche Gegner und öffentliche Hintergrundfiguren bleiben gemeinsam sichtbar.

| Begegnung | Handlung |
| --- | --- |
| Das verlorene Siegel | Im Suchgebiet das Siegel finden und aufheben |
| In Ketten | Schlüssel im Gras finden und an der Gefangenen die Fußfessel öffnen |
| Der letzte Heimweg | Reisenden abholen, vor Monstern schützen und zum Auftraggeber zurückführen |
| Spuren im Staub | Drei Spuren untersuchen und das Versteck entdecken |
| Die Wilderer | Drei Fallen in beliebiger Reihenfolge entschärfen |
| Ein verwundetes Tier | Zwei Heilpflanzen finden und den Fuchs versorgen |
| Feuer am Pass | Drei Feuer innerhalb der Frist entzünden, bei Bedarf erneut versuchen |
| Die drei Zeichen | Steine in der angezeigten Folge berühren. Ein Fehler startet nur die Folge neu |
| Auf leisen Pfoten | In 4–12 m Abstand stillstehen und den Fuchs beobachten |
| Die gebrochene Achse | Rad und Achse bergen, Karren reparieren |
| Die geheime Botschaft | Brief beim Boten holen und der Wache übergeben |
| Die Nachtwache | Im Umkreis von fünf Metern bei der Laterne Wache halten |

Alle Aufgaben sind allein lösbar. Zum Helfen das Ziel antippen, anklicken oder in der Nähe E drücken. Suchziele zeigen zunächst die Umgebung. Beim Geleit darf die Gruppe Gegner umgehen. Der Reisende wartet bei mehr als 16 m Abstand und kann bei null Leben vor Ort wieder aufgerichtet werden. Es gibt keinen endgültigen Verlust und keinen Verbrauch eines eigenen Dietrichs. Für einen Abbruch dient „Aufgeben“. Fortschritt und Fundorte bleiben nach dem erneuten Anmelden erhalten.

### Schwierigkeit und Übung

Das Können für persönliche Abenteuer richtet sich nach der stärksten Fertigkeit oder zweimal der Zahl abgeschlossener Aufträge bis Rang 75, je nachdem, was höher ist. Ab 25 entfallen die einfache Siegelsuche und der Botengang. In einer fremden Stadt bleibt das Können erhalten. Für Meister- und Heldenstufe gelten zusätzlich 750 und 1500 Ruf. Fachaufträge richten sich nach dem passenden Handwerk oder der Kampferfahrung. Es gibt keinen automatischen Aufstieg aller Monster.

Ab der dritten Stufe sind die Zielanteile 70 % passend, 25 % anspruchsvoll und 5 % außergewöhnlich. Die erste Stufe ist immer regulär. Die zweite hat 30 % anspruchsvolle Varianten. Je nach Aufgabe wachsen Suchgebiet, Weg, Dauer oder Länge des Rätsels. Beim Signalfeuer verkürzt sich die Frist. Der Zufallswert bleibt pro Spielfigur und Auftraggeber bis zur nächsten vollen oder halben Stunde gleich, auch nach Angebotswechsel oder erneuter Anmeldung. Die tatsächliche Verteilung hängt von der Wahl der Spielenden ab.

Der Übungsbonus von 25, 40, 60 oder heroisch 80 % bezieht sich auf ein Aufgabenbudget von zwei bis sechs üblichen Übungen der angezeigten Fertigkeit. Bei Begegnungen gibt es Grundübung und Bonus zusammen, bei regulären Tätigkeiten nur den Bonus zusätzlich zur tatsächlichen Übung. Erholung, Wiedereinstieg, maximal ein Rang pro Übergabe und Rang 100 bleiben berücksichtigt. Die ersten drei heroischen Abschlüsse je UTC-Tag erhalten die volle Prämie, danach gilt die Meisterprämie. Der angestrebte Zeitvorteil von 25–35 % ist eine Balancinghypothese und muss im Spiel gemessen werden.

### Prüfstand und Spielprobe

[1.3.93](https://github.com/lweberru/eichenwacht/commit/508e6f7e4059dd7176666d335a5e21b0550402fa) ist seit 27. Dezember 2026 live. Alle 1.609 Tests bestanden. Spielstand vor und nach dem Update mit Prüfsumme und Ladeprobe gesichert. Spielstart, Neuladen, Spielverbindung, neue Clientdateien, Homepage und Handbuch in vier Sprachen geprüft.

In der isolierten Testwelt wurden die Schritte aller zwölf Begegnungen an zehn Orten geprüft. Die Tests setzen Figuren für die einzelnen Schritte gezielt um. Geleit mit Bewegung, Schaden und Wiederaufstehen, Teamwechsel, gleichzeitiger Zugriff und erneute Anmeldung haben eigene Prüfungen. Die Touchprobe in Chromium führte über J, „Wer braucht Hilfe?“, Mira und „Etwas anderes?“ zur Annahme der Befreiung.

2.500 simulierte Annahmen mit anschließendem Abbruch, verteilt auf fünf Profile und alle 16 Bewohner, ergaben keine unmittelbar wiederholte Aufgabenart. In einem Fall lag der Mittelpunkt des Suchgebiets auf einer der letzten sechs Positionen. Bei den 2.000 Angeboten oberhalb der Einstiegsstufe mit mindestens 30 erledigten Aufgaben gab es 1.380 reguläre, 540 anspruchsvolle und 80 außergewöhnliche Aufträge. Die Stichprobe prüft die Angebotsauswahl. Zur Prüfung von N04 sind reale Laufwege, Kämpfe und Spielzeiten nötig.

Für die Spielprobe zuerst nach dem Startpfad beim goldenen Ausrufezeichen eine Aufgabe annehmen. Bei einem persönlichen Fund anschließend eine zweite Figur einladen und die Annahme des Teams abwarten. Die zweite Figur kann das Ziel bedienen. Nach dem Austritt verschwindet es für sie wieder. Bei der Rückgabe entscheidet die erste Figur über den Lohn. Zum Vergleich mit einem fortgeschrittenen Charakter einen anderen Ort besuchen und die Stufe sowie die vorgeschlagene Übung vergleichen.

**Einstieg für die weitere Arbeit** [Auswahl](../client/adventures.js), [Ziele und Sprachfassungen](../client/encounters.js), [Gespräch](../server/quests.js), [Annahme und Vergütung](../server/regionalOrders.js), [Begegnungen](../server/questEncounters.js), [3D-Modelle](../client/encounterModels.js), [Tests](../tests/encounters.test.js).


## Historischer Stand bis 1.3.92


Beschluss vom 27. Dezember 2026 auf Grundlage von 1.3.87. Vier einmalige Reihen mit je vier Kapiteln, 14 Rathausaufträge, zwei Wirtshausgeschichten, Rettungen und Gildenaufträge bleiben erhalten. Elf Einwohner vergeben zusätzlich wiederholbare Einzelaufträge. Die Auswertung des alten Systems ergab bei drei Waldwölfen mit Rang 75 nur 0,65 bis 2,40 Sekunden mittlere Kampfzeit pro Gruppe in der Arena. Reise, Gefahr und alternatives Handwerk verdienen eigenes Gewicht.

## Spielidee

Jede Figur baut unabhängig vom Karma eine Beziehung zu jedem der zehn Orte auf. Auch in Weidenbrück, Hochquell, Eisbucht, Südkap und Nordlicht braucht es einen dauerhaften Weg zum Aufstieg. Der Ortsname ist der Schlüssel, auch in Übersetzungen. Dornhafen und sein Hafen gehören zusammen. Ruhm der Gilde bleibt getrennt.

| Punkte | Ruf | Zugang |
| ---: | --- | --- |
| 0 | Fremder | Normale Aufträge |
| 100 | Bekannter | Zusätzliche Varianten |
| 300 | Freund des Ortes | Bessere Einkaufspreise |
| 750 | Vertrauter | Meisteraufträge und Ortsgeschichten |
| 1500 | Held der Stadt | Heroische Aufträge und besondere Auszeichnungen |

Auftragsbuch und Karte zeigen Status, Bedingungen, benötigte Ware, Ziel und Rückweg. Der Server bestätigt Tätigkeit, Ortsbezug und Abgabe. KI-Figuren spielen nach denselben Regeln und die Bewohner können den Ruf im Gespräch aufgreifen. Ältere Figuren erhalten nachvollziehbare Gutschriften für gespeicherte Leistungen. Es gibt keine Schätzung aus dem Goldbestand und keine erneute Auszahlung alter Beute.

## Balancingziel

Leichte Hilfe bleibt wählbar. Maßgeblich ist die passende Fertigkeit bei der Annahme. Der Auftrag bleibt danach stabil. Monster in der offenen Welt behalten ihre Werte. Die Zeit umfasst Beschaffung, Wege und Rückkehr. Die Werte sind Zielkorridore für Praxistests.

| Stufe | Fertigkeit | Minuten | Gold über Warenwert | Karma | Staub | Ausrüstung / ab selten / ab episch / legendär |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Einfach | 0 | 1–2 | 25–70 | 2 | – | 5 / 0,7 / 0,02 / 0 % |
| Erfahren | 25 | 2–4 | 80–180 | 4 | 2–5 | 8 / 2 / 0,2 / 0 % |
| Anspruchsvoll | 50 | 4–7 | 200–450 | 6 | 5–15 | 15 / 6 / 0,8 / 0 % |
| Meisterhaft | 75 | 7–12 | 500–1000 | 10 | 15–35 | 25 / 15 / 3 / 0,1 % |
| Heroisch | 90 | 12–20 | 1200–2500 | 15 | 35–75 | 40 / 30 / 8 / 0,5 % |

Die Chancen sind inklusive höherer Güten. Es gibt einen Wurf je Abschluss. Bossmarken und mythische Beute bleiben Weltbossen vorbehalten. Für spätere Vielfalt kommen Runen, passende Kampfvorräte, Lernboni und kosmetische Auszeichnungen in Frage.

Kein Tageslimit für die Zahl der Aufträge. Höchstens fünf gleichzeitig, 30 Minuten Abstand bei identischer Aufgabe. Einfache Wiederholungen geben weniger Karma. Die ersten drei heroischen Abschlüsse pro Figur und UTC-Tag bekommen die volle Sonderprämie, danach bleiben Aufträge mit regulärer Belohnung spielbar. Kein Freikauf. Keine Beschränkung der vier Nebenreihen oder der Gildenaufträge.

## Umsetzung und Abnahme

- [x] N01 Rufkonto pro Figur, Altbestand, Einwohner, Rathaus, Geschichten, Handel und Auftragsbuch mit allen zehn Orten.
- [x] N02 Regionales Angebot, alle fünf Stufen, Wege, Gefahr, Belohnungen, Schutz gegen Wiederholungen, Karten- und KI-Anbindung.
- [x] N03 Örtliche Geschichten, Wahl zwischen Kampf und friedlichen Wegen, weitere Aufgaben und Anerkennung.
- [ ] N04 Erprobung mit Menschen und KI, Ertrag je Minute, iPad-Bedienung, Verteilung nach Ort und Stufe.

Für neue Varianten bestehende Handlungen verwenden. Kopfgeld auf Champions, Eskorten, Rettung, Sabotage, Spionage, Schatzsuche, Handwerk mit Qualität, eilige Lieferung, Verteidigung, Diplomatie, Tierkunde und Gruppenmissionen jeweils nur anbieten, wenn Ziele verfügbar sind und eine Prüfung auf dem Server existiert. Eine Geschichte darf eine Figur zum Beispiel mit der Reparatur der Mühle beginnen lassen und bis zur Befreiung ihres Lieferanten führen. Bereits angenommene Aufträge bleiben einlösbar. Gespräche dürfen keine Beute erfinden.

Je veröffentlichungsfähigem Paket isolierte Tests mit alten und neuen Figuren, Wechsel der Sprache, Abmeldung, doppelter Abgabe, Ortswechsel und Tageswechsel. Handbuch, Featureliste und Übergabe pflegen. Vor und nach dem Einspielen Sicherung prüfen.

### N01 und N02 · 1.3.88

Einwohner geben 15 Ruf für eine Lieferung, 20 mit Besuch und 25 mit Jagd. Die frühere Vergütung bleibt erhalten, bei Besuchen kommen pro vier Meter über 40 m etwa ein Gold hinzu. Ältere Aufträge bleiben einlösbar. Rathausaufträge geben 40, abgegebene Kapitel 30, das Finale 80, die abgeschlossene Wirtshausgeschichte 50 beim letzten Ort. Aus der alten Lieferhistorie zählen pro nachweisbarer Person 15 Punkte. Die Obergrenze ist 1500.

Der neue regionale Auftrag liegt im Auftragsbuch direkt am Ortsruf. Eine regionale Zusage belegt einen von fünf Plätzen. Ortswechsel ist ohne Abbruch möglich. Jeder Ort bietet örtliche Vorräte, Handwerk, Jagd und ab 100 Erkundung. Maßgeblich sind beim Sammeln der Beruf, bei der Fertigung die Rezeptfertigkeit und bei Jagden der höchste Waffenrang. Vier schwieriger werdende Stufen führen über zusätzliche feste Stationen. Annahme und Übergabe im Freien im selben Ort. Der erste Ausbau lässt KI-Spieler in der Auftragsrunde selbst regionale Vorräte wählen. Die Personengespräche erhalten den lokalen Ruf als Kontext.

Die Sperre für dasselbe regionale Angebot gilt pro Ort, Tätigkeit und Stufe. Bei Einwohnern zählt die Kombination aus Person, Ware und Ziel. Bei einfachen Hilfen sinkt der Karmaertrag innerhalb eines halbstündigen Fensters nach drei Abschlüssen von zwei auf einen Punkt, nach sechs auf null. Die normale heroische Vergütung ab dem vierten Abschluss entspricht der Meisterstufe. Ortswechsel setzt den Zähler nicht zurück. 5 % Einkaufsrabatt gelten für den Gesamtpreis pro Kauf und werden auf ganze Goldstücke abgerundet.

### N03 · 1.3.89

Ab 750 Ruf bietet jeder Ort einmalig eine Geschichte an. Beide Wege führen über zwei feste Stationen und zurück in die Stadt. Bei der Versorgung wird die vierfache Grundmenge benötigt, bei der Sicherung die doppelte sowie eine Jagd. Die Geschichte wird wie eine anspruchsvolle Aufgabe bezahlt. Ausschlaggebend ist der Ruf, es gibt keine weitere Ranghürde. Ein Abbruch lässt die Wahl offen. Nach der Übergabe bleiben Weg, Erinnerungsstück und Ausgang im Auftragsbuch. Das Ehrensiegel bei 1500 ist rein kosmetisch.

| Ort | Geschichte | Anerkennung |
| --- | --- | --- |
| Lichtfurt | Das stumme Rad | Mühlensiegel |
| Frostwacht | Die letzte Glocke | Frostglocke |
| Dornhafen | Zwei Feuer | Lotsenstern |
| Goldhain | Das geteilte Brot | Goldene Ähre |
| Falkenfels | Die falsche Spur | Falkenfeder |
| Weidenbrück | Der verschwundene Steg | Weidenzweig |
| Hochquell | Bitteres Quellwasser | Quellkristall |
| Eisbucht | Unter dem Packeis | Silberflosse |
| Südkap | Die gläserne Fracht | Glasmuschel |
| Nordlicht | Eine Nacht ohne Sterne | Polarlicht |

Bei neuen Handwerksaufträgen zählt die Rückgabe innerhalb von 90 Sekunden je Stufe als Eillieferung, bei Erkundungen das verborgene Erreichen jeder Station. Beides gibt bis zu 10 % des Stufenminimums extra innerhalb der Goldobergrenze. Der Bonus ist freiwillig. Die Eilfrist läuft auch bei Abmeldung weiter. Weitere Varianten aus dem Ideenpool erfordern eine eigene Verfügbarkeits- und Zielprüfung.

### N04 · Messung ab 1.3.89

Der Vergleich aller 220 Angebote zeigte für eine einfache Jagd ab Nordlicht 1107 Meter Luftlinie hin und zurück. Bei den ersten zwei Stufen haben nahe Jagdgebiete mit Gegnern bis 85 LP in 165 Metern Vorrang. Einfache und erfahrene Erkundungen verwenden auch tatsächliche regionale Sehenswürdigkeiten und Wegweiser. Alte Aufgaben behalten die zugesagten Ziele.

- [x] Isolierte Prüfungen für zehn Orte, beide Wege, Erreichbarkeit am Ziel, Rückkehr, Speicherung und KI-Wahl.
- [x] Anonyme Summen nach Ort, Stufe, Tätigkeit und Spieler/KI. Lokal mit `node tools/ortsauftraege.mjs PFAD_ZUR_SICHERUNG` prüfen. Zeiten von Annahme bis Abgabe enthalten Pausen. Abgaben nach über einer Stunde zählen als Abschluss und bleiben aus Zeit und Gold pro Minute heraus. Der Warenwert wird abgezogen. Es werden keine Namen, Texte oder individuellen Verläufe in die Statistik aufgenommen.
- [ ] Echte iPad-Runde und Auswertung bei genügend natürlichen Abschlüssen. Zielkorridore mit Ergebnissen vergleichen. Sehr kurze Aufträge auf Bündelung, lange auf Wege und Abbrüche prüfen. Keine automatische Preisänderung.

### Persönliche Vergabe ab 1.3.92

- [x] **J → Ortsruf** dient als Wegweiser. Jede Annahme und Abgabe findet bei der genannten Person statt. Die frühere ortsweite Übergabe aus N02 ist damit abgelöst. Die Person muss im selben Ort im Freien und höchstens 2,6 m entfernt sein. Abbrechen bleibt im Buch möglich.
- [x] Bestehende Zusagen behalten Ziele, Belohnung und Fortschritt. Der Server leitet für sie den Kontakt aus Ort und Rolle ab. Neue Zusagen speichern die Kennung. Beide Wege jeder Ortsgeschichte gehören derselben Person.
- [x] Die Schnellansicht nennt Handlung und Ziel, zeigt den Fortschritt und führt zur Rückgabe. Auch KI-Figuren suchen die Person auf. Eine Übergabe zählt für eine passende Nebenreihe bei diesem Bewohner.

| Ort | Versorgung und Handwerk | Jagd und Erkundung | Geschichte |
| --- | --- | --- | --- |
| Lichtfurt | Mira | Alrik und Tilda | Mira |
| Frostwacht | Jorik und Arvo | Jorik | Arvo |
| Dornhafen | Senn und Nele | Nele und Senn | Nele |
| Goldhain | Lene und Ida | Ida und Lene | Lene |
| Falkenfels | Brann | Kuno | Brann |
| Weidenbrück | Silja | Silja | Silja |
| Hochquell | Levin | Levin | Levin |
| Eisbucht | Yrsa | Yrsa | Yrsa |
| Südkap | Samir | Samir | Samir |
| Nordlicht | Ivar | Ivar | Ivar |
