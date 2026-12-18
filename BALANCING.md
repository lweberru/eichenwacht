# Wie lange dauern Kämpfe in Eichenwacht?

**Spielregeln von 0.29.0 · Stand 18. Dezember 2026**
[Alle 100 Begegnungen mit Siegquoten und Zeiten](docs/Kampfergebnisse.md) · [Grundwerte und Heilung](HANDBUCH.md#wirkung-der-grundwerte)

10.000 Kämpfe mit automatisierten Figuren zeigen, wo sich ein Spieltest besonders lohnt. Die Werte hängen von Ausrüstung, Verhalten und Gelände ab. 100 Siege aus 100 Versuchen gelten für die hier getestete Taktik. Andere Gruppen können zu anderen Ergebnissen kommen.

## Was auffällt

**Schwertduelle.** Mit zwei Heiltränken pro Seite dauern Duelle gleich starker Figuren im Median 12,5 Sekunden auf Rang 25 und 71,5 Sekunden auf Rang 100. Ohne Tränke sinkt der Wert auf Rang 100 auf 41,4 Sekunden. Gegen Rang 76 gewinnt eine Figur auf Rang 75 noch 39 von 100 Kämpfen, gegen Rang 80 acht und gegen Rang 85 keinen. Diese drei Vergleiche nutzen dieselbe epische Ausrüstung.

**Spezialangriffe.** Auf Rang 100 gewinnt die Klinge mit der festgelegten Reihenfolge der Manöver kein Duell gegen eine Klinge, die ausschließlich den Standardangriff nutzt. Ein normaler Treffer gegen diese legendäre Ausrüstung verursacht ohne aktiven Schutz 5 Schaden bei 397 ms Pause. Ein Wuchthieb verursacht 8 bei 996 ms Pause. Im [PvP-Schadensmodell](server/combat.js) ist der Multiplikator auf 1,55 begrenzt. Als nächsten Versuch lohnt es sich, die längere Angriffspause bei der PvP-Berechnung zu berücksichtigen. Das Ergebnis gilt für den automatischen Einsatz der Manöver. Gezieltes Blocken oder ein Wirbel gegen mehrere Monster haben andere Vorteile.

**Bewegung.** Im direkten Vergleich auf Rang 100 gewinnt der Bogen im Stand drei Duelle gegen die Klinge. Mit 18 m Startabstand sind es vier. Beim Schießen in Bewegung gewinnt er alle 100. Der Nahkämpfer läuft direkt hinterher. Abfangen, Deckung und Hindernisse sollten vor einer Änderung des Bogenschadens getestet werden.

**Champions.** Eine einzelne Klinge besiegt den Glutdrachen auf Rang 50 in 27 von 100 Versuchen, auf Rang 75 in allen Versuchen. Zu dritt auf Rang 100 fällt er schon nach 2,7 Sekunden im Median.

**Weltbosse.** Bei Rauchnarbe macht auf Rang 50 eine vierte Figur einen großen Unterschied. Sie bringt eine zweite Klinge und damit auch eine weitere Figur für den Nahkampf ins Team.

| Team gegen Rauchnarbe | Siege aus 100 | Median bis zum Ende | Median der Siege |
| --- | ---: | ---: | ---: |
| 2 × Rang 50 | 0 | 38,9 s | – |
| 3 × Rang 50 | 15 | 52,0 s | 55,0 s |
| 4 × Rang 50 | 98 | 37,6 s | 37,6 s |
| 5 × Rang 50 | 100 | 29,9 s | 29,9 s |
| 2 × Rang 75 | 100 | 49,0 s | 49,0 s |
| 5 × Rang 100 | 100 | 11,2 s | 11,2 s |

Das Dreierteam auf Rang 50 verlor alle Kämpfe in drei getrennten Varianten. Es ersetzte die Heilfigur durch einen Angriffsmagier, verzichtete auf Tränke oder ignorierte Warnflächen. Auf Rang 75 gewann das Dreierteam selbst in diesen Varianten immer. Auch die Rollenverteilung zählt. Klinge 75, Heilung 50 und Bogen 25 erreichten 92 Siege. Beim Tausch der Ränge von Klinge und Heilung waren es 48.

Für eine nächste Testrunde bieten sich längere Bossphasen für starke Gruppen und zusätzliche Vergleiche zwischen Rang 50 und 75 an. Eine pauschale Erhöhung des Boss-Schadens würde gerade die kleinen Teams treffen, die schon heute früh ausscheiden.

## Kämpfe selbst wiederholen

Im Projektordner mit Node.js ab Version 22 ausführen. Die Simulation läuft ohne Netzwerk in frischen Spielwelten im Arbeitsspeicher. Sie liest keine Spielstände und schreibt keine Figuren in die laufende Welt.

```sh
node tools/balance.mjs --list
node tools/balance.mjs --case boss-dragon-3-50 --runs 100 --seed 290
node tools/balance.mjs --case pvp-100-vs-basic --runs 100 --seed 290 --json
node tools/balance.mjs
```

Der letzte Aufruf berechnet die ganze Tabelle. Für einen Vergleich vor und nach einer Regeländerung dieselbe Startzahl und dieselben Begegnungen verwenden. Standard sind 100 Versuche je Begegnung und die Startzahl 290. Eine andere gerade Anzahl von 2 bis 10.000 lässt sich mit `--runs` angeben. Mit `--json` kommen Einzelergebnisse einschließlich Zufallsstart, Seitenwechsel, Restleben und Zahl der ausgeführten Aktionen hinzu. Die Aktionen zählen für den ganzen Kampf. Weitere Begegnungen lassen sich in [scenarios()](tools/balance.mjs) ergänzen. Die [Testfiguren](tools/arena.mjs) laufen im eigenen Prozess. Nur während des synchronen Versuchs verwendet dieser Prozess eine vorgegebene Zufallsfolge für das Weltgeschehen.

## Leseschlüssel

- **PvP** zählt Siege der zuerst genannten Figur. `pvp-75-80` bezeichnet Klinge 75 gegen Klinge 80. Dieselbe Zufallsfolge wird mit getauschten Seiten wiederholt. 100 Duelle bilden 50 Paare. Die 50 % bei identischen Figuren ergeben sich aus dem Seitenwechsel.
- **Varianten** haben gleich starke Figuren, sofern keine zweite Zahl angegeben ist. `basic` beschränkt beide auf Standardangriffe, `vs-basic` nur die zweite Figur. `bow` und `magic` ersetzen die zweite Klinge durch Bogen oder Angriffsmagie. Bei `bow-magic` steht der Bogen zuerst. `far` startet auf 18 m, `retreat` lässt den Bogen beim Näherkommen der Klinge über die Lichtung laufen. `epic` gibt beiden Figuren epische Ausrüstung.
- **Jagd** zählt Siege der gesamten Gruppe. Nach `champion` oder `boss` kommen Art, Gruppengröße und Rang. Bei `mix` sind die einzelnen Ränge in der Reihenfolge der Teamplätze angegeben. `orcChief` steht für Orkhäuptling oder Grimmfaust, `dragon` für Glutdrache oder Rauchnarbe, `troll` für den Torbrecher. Bei `offense` wechselt die Heilfigur zu Angriffsmagie. Bei `stay` entfällt das Ausweichen vor Warnflächen. `no-pots` entfernt alle Tränke.
- **Bossschutz** zählt gesondert, sobald nur noch eine Figur lebt. Ohne Rückkehr gefallener Mitglieder kann das Team keinen weiteren Schaden mehr verursachen. Vorübergehend zu große Distanz beendet den Versuch nicht. Unter **Niederlagen** fallen verlorene Duelle und vollständig besiegte Gruppen.
- **Dauer** läuft ab Kampfbeginn einschließlich Annäherung. Der Median halbiert die sortierten Zeiten, P10 und P90 begrenzen die mittleren 80 %. Die letzte Spalte enthält nur Siege. Ein Zeitlimit von 120 Sekunden zählt in der Gesamtzahl der Versuche, aber nicht als abgeschlossener Kampf in der Dauerstatistik. In dieser Serie gab es keine Zeitüberschreitungen oder Remis.

## Versuchsaufbau und Grenzen

- Der reguläre Server verarbeitet Bewegung, Angriffe, Flugzeiten, Treffer, Ausrüstung, Verbrauch, Regeneration, Heilung, Teamregeln und Monsterverhalten in Schritten von 50 ms. Die Monster entstehen über die reguläre Jagdlogik auf Schwierigkeitsstufe „Extrem“. Die Startposition ist auf einer ebenen Lichtung festgelegt. Die Entfernung entlang der Angriffsrichtung beträgt standardmäßig 10 m. Seitenversatz im Team kommt hinzu.
- Ein Rang steht für alle vier Grundwerte und die relevanten trainierten Fertigkeiten einer Figur. Die Profile 25, 50, 75 und 100 tragen jeweils ungewöhnliche, seltene, epische und legendäre Ausrüstung einschließlich Rüstung und Schild. Die Profile sind vorbereitete Testfiguren mit passenden Sprüchen. Ein echtes Einsteigerprofil beginnt mit weniger Fertigkeiten und Ausrüstung.
- Die Teamplätze sind Klinge, Heilung mit Stab, Bogen, zweite Klinge und Angriffsmagie. Die kleineren Gruppen verwenden die ersten Plätze dieser Reihenfolge. Eine Figur beginnt mit zwei Heiltränken, einem Mondtrank, 20 Pfeilen und 20 Einheiten je benötigter Zauberzutat. Trainingsfortschritt und Verbrauch gelten nur bis zum Ende des jeweiligen Versuchs.
- Die Klinge bevorzugt Klingenwall, Wuchthieb und Wirbel in dieser Reihenfolge, wenn sie verfügbar sind. Sonst greift sie normal an. Die Heilfigur priorisiert Gruppenheilung, Einzelheilung, Quellsegen und Sternenwall und greift bei ausreichendem Mana an. Angriffsmagie umfasst unter anderem Blitz, Feuer, Selbstheilung und Lebensentzug. Bei Warnflächen versucht jede Figur mit 60 % Wahrscheinlichkeit auszuweichen. Reaktionszeiten, Treffer und Ausweichentscheidungen variieren.
- Die Simulation erfasst keine menschliche Abstimmung, Netzverzögerungen, Ausrüstungswechsel, Rückkehr nach Tod, Reittiere, Begleiter oder weitere Gegner. Andere Waffen, Geländeformen, Spezialisierungen und Zauberfolgen können die Ergebnisse verändern. Das Werkzeug dient dem Vergleich von Regelständen und ersetzt keine Spieltests mit Gruppen.
