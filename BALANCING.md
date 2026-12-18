# Wie lange dauern Kämpfe in Eichenwacht?

Der [Ausrüstungsvergleich](docs/Ausruestungsbalance.md) zeigt 1.520 Kämpfe mit den Regeln von 0.32.1 und 0.33.0. Mit `node tools/gear-balance.mjs` wiederholst du die 760 Kämpfe der aktuellen Version.

Die [Magiekämpfe mit Bewegung](docs/Magiekaempfe.md) und die [Einzelwerte für Buch und Stab](docs/Zaubervergleich-0.32.0.md) zeigen den Stand ab 0.32.0.

**Vergleich von 0.29.0 und 0.30.0 · Stand 18. Dezember 2026**

[Alle 171 Begegnungen im Vergleich](docs/Kampfvergleich.md) · [Einzelwerte 0.29.0](docs/Kampfergebnisse-0.29.0.md) · [Einzelwerte 0.30.0](docs/Kampfergebnisse.md) · [Grundwerte und Heilung](HANDBUCH.md#wirkung-der-grundwerte)

Je Version traten automatisierte Figuren in 171 Begegnungen jeweils 100 Mal an. Insgesamt sind das 34.200 Kämpfe. Startwerte, Seitenwechsel und Zufallsstart stimmen zwischen den Versionen überein. Änderungen an den Angriffen beeinflussen, wann und wie viele Zufallszahlen im Kampf verwendet werden. Die Tabellen nennen den Median bis zum Ende eines Kampfes, einschließlich Niederlagen und Bossschutz.

## Wie viel Vorsprung geben fünf Ränge?

Die Tabelle zeigt die Siege der schwächeren Klinge aus 100 Duellen. Die ersten fünf Paare verwenden das Startgepäck. Bei den übrigen trägt das Paar jeweils dieselbe Ausrüstung der niedrigeren Stufe.

| Fertigkeiten | Siege vorher | Siege jetzt | Dauer jetzt |
| --- | ---: | ---: | ---: |
| 0 gegen 5 | 48 | 51 | 9,0 s |
| 5 gegen 10 | 2 | 30 | 9,3 s |
| 10 gegen 15 | 33 | 44 | 9,8 s |
| 15 gegen 20 | 29 | 48 | 10,1 s |
| 20 gegen 25 | 26 | 28 | 9,9 s |
| 25 gegen 30 | 20 | 39 | 10,8 s |
| 50 gegen 55 | 13 | 23 | 13,7 s |
| 75 gegen 80 | 8 | 10 | 25,6 s |
| 90 gegen 95 | 1 | 8 | 30,6 s |

Zu Beginn liegen die Chancen oft nahe beieinander. Auf Rang 10 und 25 kommt jeweils ein Manöver hinzu. Ausrüstung bleibt wichtig. Gegen eine zweite neue Figur mit gewöhnlicher Waffe, Rüstung und Schild gewinnt die Figur mit Startgepäck 20 von 100 Duellen, zuvor keines. In der leichten Wildnis gewinnt eine neue Figur weiterhin jeden Versuch gegen einen einzelnen Wolf oder Bären. Der Wolf hält jetzt 1,9 Sekunden durch, der Bär 3,3 Sekunden. Zuvor waren es jeweils 0,7 Sekunden.

## Spezialangriffe und Fernkampf

Auf Rang 100 braucht ein Schwertduell mit Manövern auf beiden Seiten 34,6 statt 71,5 Sekunden. In der Variante gegen reine Standardangriffe steigt die Siegquote der Klinge mit Manövern von 0 auf 100 %, auf Rang 75 von 27 auf 100 %. Mit Startgepäck auf Rang 0 steigt sie von 59 auf 63 %. Die lange Angriffspause fließt jetzt in den Schaden ein. Offensive Manöver erhalten einen Zuschlag. Das starke Ergebnis der festen Abfolge auf hohen Rängen verdient weitere Tests mit gezielt eingesetzter Deckung.

Der bewegliche Bogen gewinnt auf Rang 100 jetzt 53 statt 100 Duelle, auf Rang 75 sind es 47 statt 100. In der großen Vergleichstabelle steht bei `bow-retreat` die Klinge zuerst, dort stehen somit die jeweils übrigen Siege. Im Stand steigt die Siegquote des Bogens auf Rang 100 von 3 auf 55 %. Gegen Angriffsmagie schwankt die Quote des stehenden Bogens noch deutlich zwischen Rang 75 (80 %) und Rang 100 (20 %).

## Champions und Weltbosse

| Gruppe und Gegner | Siege vorher | Siege jetzt | Dauer vorher | Dauer jetzt |
| --- | ---: | ---: | ---: | ---: |
| 1 × Rang 75 gegen Glutdrache | 100 | 7 | 9,8 s | 29,5 s |
| 1 × Rang 100 gegen Glutdrache | 100 | 100 | 6,2 s | 22,3 s |
| 3 × Rang 50 gegen Grimmfaust | 100 | 52 | 29,1 s | 95,5 s |
| 3 × Rang 75 gegen Rauchnarbe | 100 | 7 | 29,5 s | 76,8 s |
| 4 × Rang 75 gegen Rauchnarbe | 100 | 97 | 20,8 s | 58,8 s |
| 5 × Rang 75 gegen Rauchnarbe | 100 | 100 | 18,0 s | 49,8 s |
| 5 × Rang 100 gegen Rauchnarbe | 100 | 100 | 11,2 s | 29,8 s |

Bei Rauchnarbe bringt eine vierte Figur auf Rang 75 eine zweite Klinge und 90 zusätzliche Siege. Fünferteams gewinnen auf den Rängen 60, 65 und 70 jeweils 8, 34 und 88 Kämpfe. Zwei Figuren auf Rang 100 schaffen bereits 93 Siege. Für die nächste Runde sind alternative Rollenverteilungen, gemischte Ränge und menschliche Gruppen besonders interessant.

## Kämpfe selbst wiederholen

Im Projektordner mit Node.js ab Version 22 ausführen. Die Simulation läuft ohne Netzwerk in frischen Spielwelten im Arbeitsspeicher. Sie liest keine Spielstände und schreibt keine Figuren in die laufende Welt.

```sh
node tools/balance.mjs --list
node tools/balance.mjs --case boss-dragon-3-50 --runs 100 --seed 290
node tools/balance.mjs --case pvp-100-vs-basic --runs 100 --seed 290 --json
node tools/balance.mjs
```

Der letzte Aufruf berechnet die ganze Tabelle. Für einen Vergleich vor und nach einer Regeländerung dieselbe Startzahl und dieselben Begegnungen verwenden. Standard sind 100 Versuche je Begegnung und die Startzahl 290. Eine andere gerade Anzahl von 2 bis 10.000 lässt sich mit `--runs` angeben. Mit `--json` kommen Einzelergebnisse einschließlich Zufallsstart, Seitenwechsel, Restleben und Zahl der ausgeführten Aktionen hinzu. Die Aktionen zählen für den ganzen Kampf. Weitere Begegnungen lassen sich in [scenarios()](tools/balance.mjs) ergänzen. Die [Testfiguren](tools/arena.mjs) laufen im eigenen Prozess. Nur während des synchronen Versuchs verwendet dieser Prozess eine vorgegebene Zufallsfolge für das Weltgeschehen.

Für den Vergleich mit 0.29.0 in einer separaten Kopie des Stands `e06d26c` die beiden Dateien `tools/arena.mjs` und `tools/balance.mjs` aus 0.30.0 verwenden. So stehen auch dort die 71 neuen Begegnungen und das längere Zeitlimit zur Verfügung. In beiden Projektkopien mit `node tools/balance.mjs --json` jeweils eine Ergebnisdatei erzeugen. Mit `node tools/compare.mjs vorher.json nachher.json` in 0.30.0 die Tabelle ausgeben. Das Werkzeug prüft Profile, Anzahl, Zeitlimit, Zufallsstart und Seitenwechsel.

## Leseschlüssel

- **PvP** zählt Siege der zuerst genannten Figur. `pvp-75-80` bezeichnet Klinge 75 gegen Klinge 80. Dieselbe Zufallsfolge wird mit getauschten Seiten wiederholt. 100 Duelle bilden 50 Paare. Die 50 % bei identischen Figuren ergeben sich aus dem Seitenwechsel.
- **Varianten** haben gleich starke Figuren, sofern keine zweite Zahl angegeben ist. `basic` beschränkt beide auf Standardangriffe, `vs-basic` nur die zweite Figur. `bow` und `magic` ersetzen die zweite Klinge durch Bogen oder Angriffsmagie. Bei `bow-magic` steht der Bogen zuerst. `far` startet auf 18 m, `retreat` lässt den Bogen beim Näherkommen der Klinge über die Lichtung laufen. `epic` gibt beiden Figuren epische Ausrüstung.
- **Einstieg** mit `start` verwendet die angegebenen Fertigkeitsränge und Grundwerte von 25 plus einem Punkt pro drei Ränge. Rang 0 startet mit dem regulären Gepäck einschließlich eines Heiltranks. Bei `gear` trägt nur die zweite Figur gewöhnliche Ausrüstung, bei `archery`, `moving` und `magic` beide. Die ausgerüsteten Figuren erhalten passende Sprüche und Zutaten, einen Heiltrank und einen Mondtrank. `moving` lässt den Bogen ausweichen. Bei `same` kämpfen beide in der Ausrüstung der niedrigeren Stufe.
- **Wildnis** bezeichnet mit `wild-1-wolf-0` einen einzelnen Wolf im leichten Gebiet gegen eine neue Figur. Die zweite Region ist mittelschwer. `bear` setzt einen Bären ein.
- **Jagd** zählt Siege der gesamten Gruppe. Nach `champion` oder `boss` kommen Art, Gruppengröße und Rang. Bei `mix` sind die einzelnen Ränge in der Reihenfolge der Teamplätze angegeben. `orcChief` steht für Orkhäuptling oder Grimmfaust, `dragon` für Glutdrache oder Rauchnarbe, `troll` für den Torbrecher. Bei `offense` wechselt die Heilfigur zu Angriffsmagie. Bei `stay` entfällt das Ausweichen vor Warnflächen. `no-pots` entfernt alle Tränke.
- **Bossschutz** zählt gesondert, sobald nur noch eine Figur lebt. Ohne Rückkehr gefallener Mitglieder kann das Team keinen weiteren Schaden mehr verursachen. Vorübergehend zu große Distanz beendet den Versuch nicht. Unter **Niederlagen** fallen verlorene Duelle und vollständig besiegte Gruppen.
- **Dauer** läuft ab Kampfbeginn einschließlich Annäherung. Der Median halbiert die sortierten Zeiten, P10 und P90 begrenzen die mittleren 80 %. Die letzte Spalte enthält nur Siege. Ein Zeitlimit von 300 Sekunden zählt in der Gesamtzahl der Versuche, aber nicht als abgeschlossener Kampf in der Dauerstatistik. 44 Kämpfe der neuen Version dauerten länger als 120 Sekunden. Mit denselben Startzahlen bis 300 Sekunden wiederholt, brachten sie zwölf weitere Siege. Am Ende gab es keine Zeitüberschreitungen oder Remis.

## Versuchsaufbau und Grenzen

- Der reguläre Server verarbeitet Bewegung, Angriffe, Flugzeiten, Treffer, Ausrüstung, Verbrauch, Regeneration, Heilung, Teamregeln und Monsterverhalten in Schritten von 50 ms. Champions und Bosse entstehen über die reguläre Jagdlogik auf Schwierigkeitsstufe „Extrem“. Die Startposition ist auf einer ebenen Lichtung festgelegt. Die Entfernung entlang der Angriffsrichtung beträgt standardmäßig 10 m. Seitenversatz im Team kommt hinzu.
- Außer bei den Einstiegs- und Wildnisprofilen steht ein Rang für alle vier Grundwerte und die relevanten trainierten Fertigkeiten einer Figur. Die Profile 25, 50, 75 und 100 tragen jeweils ungewöhnliche, seltene, epische und legendäre Ausrüstung einschließlich Rüstung und Schild. Die Profile sind vorbereitete Testfiguren mit passenden Sprüchen. Ein echtes Einsteigerprofil beginnt mit weniger Fertigkeiten und Ausrüstung.
- Die Teamplätze sind Klinge, Heilung mit Stab, Bogen, zweite Klinge und Angriffsmagie. Die kleineren Gruppen verwenden die ersten Plätze dieser Reihenfolge. Außerhalb der Einstiegs- und Wildnisversuche beginnt eine Figur mit zwei Heiltränken, einem Mondtrank, 20 Pfeilen und 20 Einheiten je benötigter Zauberzutat. Trainingsfortschritt und Verbrauch gelten nur bis zum Ende des jeweiligen Versuchs.
- Die Klinge bevorzugt Klingenwall, Wuchthieb und Wirbel in dieser Reihenfolge, wenn sie verfügbar sind. Sonst greift sie normal an. Die Heilfigur priorisiert Gruppenheilung, Einzelheilung, Quellsegen und Sternenwall und greift bei ausreichendem Mana an. Angriffsmagie umfasst unter anderem Blitz, Feuer, Selbstheilung und Lebensentzug. Bei Warnflächen versucht jede Figur mit 60 % Wahrscheinlichkeit auszuweichen. Reaktionszeiten, Treffer und Ausweichentscheidungen variieren.
- Die Simulation erfasst keine menschliche Abstimmung, Netzverzögerungen, Ausrüstungswechsel, Rückkehr nach Tod, Reittiere, Begleiter oder weitere Gegner. Andere Waffen, Geländeformen, Spezialisierungen und Zauberfolgen können die Ergebnisse verändern. Das Werkzeug dient dem Vergleich von Regelständen und ersetzt keine Spieltests mit Gruppen.
