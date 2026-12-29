# Lernarena für die Kampf-KI

Begonnen am 29. Dezember 2026. Reiner Entwicklungsversuch. Keine Aktivierung in der Spielwelt.

## Fragestellung

Kann eine kleine gelernte Steuerung auf unbekannten Startlagen schneller und mit weniger Schaden als die heutige KI gewinnen? Bleibt sie dabei glaubwürdig und bezahlbar, auch wenn mehrere Figuren gleichzeitig kämpfen? Ein schneller Modellaufruf allein ist kein Erfolg.

## Arbeitsteilung

Das Sprachmodell bleibt für Gespräche, Absichten und Absprachen zuständig. Die Taktik behält Teamrolle, Zielwahl und Rückzug. Ein kleines neuronales Netz soll Bewegung und Aktionswahl gleichzeitig bewerten. Der Server prüft jede Aktion einschließlich Sichtlinie, Bewegung, Mana, Materialien und Abklingzeit. Für die spätere Integration sind 50–150 ms pro Reflexentscheidung denkbar. Im ersten Vergleich bekommen alle dieselben 300 ms zwischen Entscheidungen, damit Geschwindigkeit keinen Vorteil vortäuscht.

## Versuchsplan

- [x] L01 Lokale Arena mit echtem Spielcode, isolierten Figuren, festen Startwerten und wiederholbaren Kämpfen.
- [x] L02 A heutige Regel-KI, B gelerntes Aktions- und Bewegungsverhalten, C Regel-KI mit gelernter Bewegung. Gleiche Startlagen, getrennte Trainings-, Auswahl- und Prüffälle. Zufälliges Ausgangsnetz als zusätzliche Kontrolle.
- [x] L03 Magier gegen Waldwolf. Erfolg vor Restleben, Zeit und Ressourcen. Flucht und Zeitablauf sind keine Siege. Danach Transfer auf drei Wölfe und einen Champion ohne Nachtraining.
- [x] L04a Freiwilliges Vormachen, Export und Nachahmung mit künstlichem Lehrer technisch geprüft.
- [ ] L04b Gesonderte freiwillige menschliche Demonstrationen. Bewegungs- und Aktionsentscheidungen aus Beobachtungen nachahmen. Gegenüberstellung von Nachahmung, Lernen durch Kampf und einer Kombination.
- [x] L05a Zuschaueransicht, Leistungsprobe für den Netzaufruf und erster Fehlervergleich.
- [ ] L05b Mehrere Karten und vollständige Kosten der Wahrnehmung im Spieltakt messen. Trainingsstände nach 100, 1.000, 10.000 und 100.000 Kämpfen nur bei entsprechend großem Trainingslauf ausweisen.
- [ ] L06 Weitere Karten, Deckung, Nahkampf, Bogenschießen, Gruppenrollen, PvP mit wechselnden Gegnern und individuelle Stile. Belohnung für Rettung und Zielerfüllung, keine Belohnung für endloses Weglaufen.
- [ ] L07 Erst nach unabhängiger Prüfung über mehrere Trainingsläufe, menschlicher Spielprobe, Lastprobe, Sicherheitsprüfung und gesonderter Freigabe über einen Einsatz entscheiden. Dann zunächst stumm mitrechnen, Rückfall auf Regeln bei Fehler oder Zeitüberschreitung.

Die Arena liest keine Produktionsdaten. Keine Aufzeichnung regulärer Spieler. Gewichte und Demonstrationen bleiben lokal. Keine automatische Übernahme in die laufende Welt.

## Durchführung

Node.js 22, keine zusätzlichen Bibliotheken, kein Modellanbieter und keine GPU nötig. Alle Ausgaben liegen im ignorierten Verzeichnis `.private/lernarena/`. Das Labor importiert Spielregeln nur in Richtung vom Spiel in die Werkzeuge. Die Produktionsprozesse importieren das Labor nicht. Keine Änderung der Spielversion, kein Deployment.

```sh
node tools/lernarena/experiment.mjs 10
RUN=1 node tools/lernarena/experiment.mjs 10
RUN=2 node tools/lernarena/experiment.mjs 10
node tools/lernarena/measure.mjs
node tools/lernarena/tempo.mjs
node tools/lernarena/studio.mjs
node tools/lernarena/studio.mjs --dev
```

Der erste Aufruf reicht für die Ansicht. Die beiden Wiederholungen ändern Anfangsgewichte und Suchzufall bei identischen Fällen. Die Zahl 10 steht für zehn Generationen. Das Studio liest die letzten Berichte der Läufe 0 bis 2. Die Datei `.private/lernarena/Lernarena.html` läuft offline im Browser. Sie enthält eine Draufsicht der jeweils ersten drei Prüffälle je Gegnerart und Verfahren sowie die Gesamtwerte. Keine handverlesenen Höhepunkte. Der Kreis entspricht 5 m, die Figur blickt bei eigener Eingabe zum nächsten lebenden Gegner. In der Wiedergabe markiert die Linie dessen Richtung.

Mit `--dev` läuft zusätzlich ein einzelner lokaler Übungsplatz unter `http://127.0.0.1:8098`. Auf demselben Rechner im Browser öffnen, Gegner auswählen und zu „Vormachen“ wechseln. Jede bestätigte Eingabe simuliert sechs Schritte von je 50 ms. Zwischen den Entscheidungen ruht der Kampf. Die Gegnerauswahl gilt beim Start einer neuen Partie. Ein zweiter Tab würde den gleichen Platz verwenden. Mit Strg+C beenden. Kein öffentlicher Testserver, kein Login, keine Verbindung zur produktiven Spielwelt.

### Freiwilliges Vormachen

1. Offline lassen sich 24 unabhängige Situationen bewerten. In der lokalen Übungspartie haben die Eingaben echte Folgen. Beide Wege verwenden eigene Übungsfälle.
2. Unter „Vormachen“ optional den Haken setzen. Bewegung und Aktion bestimmen. Während der Aktionspause wird nur die Bewegung als Lernziel gewertet. Bereits getroffene Entscheidungen werden beim Einschalten nicht nachträglich erfasst.
3. „Beispiele speichern“ exportiert die vorgemerkten Entscheidungen als `Lernprobe.json`. Es gibt keinen automatischen Upload. Die lokale Übungspartie überträgt für die Simulation nur den gewählten Befehl an den lokalen Prozess. Der merkt sich den aktuellen Kampf im Arbeitsspeicher. Die Beispiele verwaltet der Browser. Vor dem Schließen lassen sie sich dort löschen. Exportierte Dateien separat löschen.
4. Eine freiwillig bereitgestellte Datei privat ablegen und prüfen. Der Import erwartet die Kennung `lernarena-1`, Freigabevermerk und maximal 10.000 Beispiele. Nur normierte Beobachtungen, erlaubte Aktionen und Auswahl fließen ins Lernen ein. Keine Namen, Konten, Zeitstempel, Weltkoordinaten, Bilder oder Nachrichten. Der Vermerk allein belegt keine Herkunft. Nur absichtlich überlassene Dateien verwenden.

```sh
node tools/lernarena/experiment.mjs 10 .private/lernarena/Lernprobe.json
```

Der Nachahmungslauf schreibt `report-demo.json` und eigene Gewichte. D enthält nur Nachahmung, B und C beginnen in diesem Lauf mit dem nachgeahmten Modell. Zum Vergleich den normalen Bericht mit gleicher Laufnummer heranziehen. Die statische Ansicht liest nur die Standardberichte. Menschliche Aufzeichnungen und daraus abgeleitete Modelle bleiben privat. Für eine belastbare Aussage unterschiedliche Spielende und getrennte Übungspartien für Training und Prüfung vorsehen. Keine normalen Spielsitzungen mitschneiden.

## Was wird gelernt?

- `tools/lernarena/arena.mjs` erzeugt pro Kampf eine frische Game-Instanz, eine Magierin mit Magie 35, Stab und Verbrauchsmaterial, Sonne und eine Waldwolfbegegnung nahe X −90, Z 185. Die Entfernung variiert zwischen 2,4 und 14,4 m, der Anlaufwinkel etwas, Leben und Mana beginnen bei 50–99 %. Der Wolf hat 73 LP, der Champion 1.450 LP. Das Rudel besteht aus drei bereits angreifenden Wölfen. Der Aufbau prüft keine Alarmierung des Rudels. Zeitgrenzen 20 s und beim Champion 60 s.
- A nutzt die vorhandene Steuerung mit festem Magierprofil. B wählt relativ zum nächsten Gegner eine von fünf Bewegungen sowie eine von acht Aktionen. Warten, Stab, Feuerkugel, Frostlanze, Heilung, Sternlanze, Eisblüte und Supernova stehen zur Wahl. Zielauswahl und Blickrichtung sind vorgegeben. C übernimmt die Aktionswahl von A und ersetzt die Bewegung am Entscheidungszeitpunkt durch B. Die bestehende Navigation kann zwischenzeitlich weiterwirken.
- Z verwendet das untrainierte Anfangsnetz. F steht still und priorisiert Sternlanze vor Feuerkugel und Stabangriff. E startet A mit zwölf Sekunden aktivem Kampfstatus, wodurch der Waffenwechsel anfangs gesperrt ist. Dieser Status beeinflusst auch die Bewegung. E isoliert daher den Waffeneffekt nur näherungsweise.
- `net.mjs` nutzt 14 Eingaben für eigene LP und Mana, Gegnerleben, Distanz, Anzahl, Verlangsamung, verbleibende Aktionspause und sieben Verfügbarkeiten. Acht Neuronen mit tanh und zwei getrennte Ausgaben ergeben 237 Gewichte einschließlich Bias. Das Netz kennt keine Zukunft und hat kein Gedächtnis. Bewegungen und Ziele werden relativ zur aktuellen Lage festgelegt. Die Verfügbarkeitsprüfung ist eine Vorauswahl. Der Server bleibt für Ausführung, Kosten und Treffer zuständig.
- `experiment.mjs` optimiert die Gewichte direkt mit der Cross-Entropy-Methode. 20 Kandidaten begegnen je Generation denselben fünf Gegnerstarts. Die besten fünf bestimmen die nächste Verteilung. Zehn Generationen bedeuten 1.000 Trainingskämpfe, also 50 verschiedene Startfälle. Das ist belohnungsbasierte Suche über ganze Kämpfe. PPO, GPU-Training oder Lernen im laufenden Spiel sind nicht erforderlich. Für Nachahmung gibt es zusätzlich überwachtes Lernen mit getrennten Fehlern für Bewegung und Aktion.
- Wertung pro Kampf in Punkten. Sieg +300, Tod −100, anteiliger Abbau des gesamten Gegnerlebens am Ende bis +100, je verlorenen LP −1,6, Sekunde −3 und verbrauchtem Mana −0,18. HP- und Manaabnahmen werden pro Schritt nach Verrechnung der Regeneration gemessen. Verbrauchsmaterial wird regulär abgezogen, bisher ohne eigene Wertung. Ein früher Tod kann bei aussichtslosen Kämpfen günstiger erscheinen als langes Überleben. Die Wertung vor dem nächsten Championversuch überarbeiten.
- 16 getrennte Auswahlfälle bestimmen den besten Trainingsstand. 100 Einzel-, 40 Rudel- und zwölf Championfälle bleiben bis zur Prüfung unberührt. Trainingsstarts, Auswahl, Test und Vormachen nutzen getrennte Zahlenbereiche. Zufallsfolgen für Angriffe, Schaden und kritische Treffer sind je Fall festgelegt. Die Spiel-Engine vergibt interne IDs weiterhin selbst. Im synchronen Labor wird der Zufallsgenerator nur für die Dauer von Aufbau und Spielschritt getauscht und auch bei Fehlern wiederhergestellt. Nie in einen laufenden Spielprozess einbinden.

## Befunde vom 29. Dezember 2026

Alle drei Trainingsläufe sahen ausschließlich einzelne Wölfe. Die Spalten zeigen Siege in denselben Prüffällen. Deshalb sind drei Wiederholungen keine 120 unabhängigen Rudeltests.

| Verfahren | Waldwolf von 100 | Rudel von 40 | Champion von 12 |
|---|---:|---:|---:|
| A heutige Regeln | 99 | 19 | 0 |
| E Regeln mit Kampfstatus | 100 | 20 | 0 |
| F feste Folge | 100 | 30 | 0 |
| Z untrainiert | 100 / 41 / 97 | 35 / 1 / 4 | 0 / 0 / 0 |
| B trainiert | 100 / 98 / 100 | 39 / 28 / 35 | 0 / 0 / 0 |
| C Kombination | 100 / 87 / 100 | 28 / 14 / 28 | 0 / 0 / 0 |

**Einzelkampf.** Die Schwierigkeit ist zu niedrig für einen aussagekräftigen Vergleich allein anhand der Siege. A verlor im Mittel 18,04 LP, F 5,38 LP und B 2,27 / 2,63 / 2,63 LP. F war mit 1,28 s im Mittel mindestens so schnell wie B mit 1,39 / 2,53 / 1,28 s. Die Sternlanze ist bereits eine starke Eröffnung.

**Rudel.** B gewinnt häufiger als A, benötigt im ersten Lauf allerdings 67,91 statt 42,44 Mana pro Versuch. Im zweiten Lauf von B endeten elf Kämpfe mit Zeitablauf und einer mit Tod. F schlägt B in diesem Lauf nach Siegen. Z erreicht im ersten Lauf bereits 35 Siege. Die Kombination ist unzuverlässig. Reine Bewegung ohne passende Aktionswahl reicht nicht. Als Nächstes Rückzug, abgebrochene Verfolgung, Ressourcen und Stehenbleiben getrennt auswerten, eine robuste feste Vergleichstaktik beibehalten und dann frische Prüffälle reservieren.

**Champion.** Kein Sieg. Das Netz aus Lauf 1 erreichte im Mittel etwa 33 % Lebensverlust beim Champion gegenüber etwa 13 % mit A. Für schwerere Gegner zuerst eine realistische Ausrüstung und einen Rückzug als eigenes Ziel vorsehen. Diese Messung sagt nichts über Teamleistung aus.

**Reaktionszeit.** In einem zweiten Versuch auf 40 weiteren Rudelstarts pro Modell hat nur B mit unveränderten Gewichten alle 100 statt 300 ms entschieden. Siege je Lauf bei 300 ms waren 39, 25 und 35. Bei 100 ms waren es 38, 31 und 35. Im zweiten Lauf verringerte sich die Zahl der Zeitabläufe von 14 auf 4, zugleich stiegen die Todesfälle von 1 auf 5. Alle drei Netze verloren bei kürzerem Takt im Mittel mehr Leben. Höhere Frequenz allein ist kein verlässlicher Vorteil. Die Netze sollten für den tatsächlich verwendeten Takt trainiert und Richtungswechsel begrenzt werden. Der Zusatzversuch gehört nicht zu den Wiedergaben im Studio.

**Kosten.** Auf dem Entwicklungsrechner brauchten 95 % der gemessenen Serien von 50 aufeinanderfolgenden Modellentscheidungen höchstens rund 0,073 ms. 10.000 Serien nach 2.000 zum Aufwärmen. Nur der Netzaufruf auf der CPU. Wahrnehmung, Wegfindung, Kollision, Kampfregeln, Netzverkehr und Serverlast sind darin nicht enthalten.

**Nachahmung.** Tests mit künstlichem Lehrer und automatisierten Browserentscheidungen prüfen die technische Kette. Drei absichtlich sehr einseitige Browserbeispiele mit Bewegung und Warten führten zu keinem Sieg. Eine kleine Stichprobe kann passives Verhalten verstärken. Es liegen keine menschlichen Trainingsdaten vor. Weiterhin offen sind reale Demonstrationen, Training mit 100-ms-Takt, andere Gebiete, Hindernisse und unabhängige Bestätigung vor jedem Produktiveinsatz.
