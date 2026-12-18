# Ausrüstung im Kampf

**18. Dezember 2026 · 0.32.1 und 0.33.0**

Die erste Figur bzw. die Spielergruppe steht links. Jede Begegnung wurde pro Stand 40 Mal simuliert. Die 19 Begegnungen je Stand ergeben zusammen 1.520 Kämpfe. Für einen Vergleich der beiden Versionen wurde dasselbe [Skript](../tools/gear-balance.mjs) in beiden Quellständen ausgeführt. Die alte Version basiert auf `4297f12`.

- Die Figuren bewegen sich und starten in Duellen mit zehn Metern Abstand. Für jede der 20 Startzahlen je Duell tauschen sie einmal die Seiten. Ein Kampf endet nach spätestens 300 Sekunden.
- Fertigkeiten liegen auf dem genannten Rang, Grundwerte mindestens bei 25. Die fünf Ränge 0, 25, 50, 75 und 100 entsprechen aufsteigend den fünf Güten von gewöhnlich bis legendär. Vorher trugen die Figuren Waffe, Oberkörperschutz und Schild. Jetzt tragen sie zusätzlich die neun neuen Teile und damit drei vollständige Sets. Die Messung erfasst alle Änderungen gemeinsam.
- Das Dreierteam besteht aus Klinge, Heiler und Bogen. Im Fünferteam kommen eine zweite Klinge und ein Stab hinzu. Die Figuren starten mit zwei Heiltränken, einem Manatrank, 20 Pfeilen und 20 Einheiten je benötigter Zutat. Die Spalte **Bossschutz** zählt Abbrüche durch die Mindestgröße der Gruppe.

## Was die Ergebnisse zeigen

- Auf Rang 0 gewann die Klinge 18 der 40 Duelle gegen Bogen und 21 gegen Stab. Auf Rang 25 blieb ihr ein deutlicher Vorteil mit 31 und 28 Siegen.
- Die Verteilung auf Rang 100 hat sich stark verschoben. Gegen den Bogen gewann die Klinge noch 21 statt 40 Duelle, gegen den Stab 12 statt 30. In der Stichprobe ist der Stab damit im Vorteil.
- Auf Rang 75 gewann die Klinge allein gegen den Drachenchampion 10 statt 5 Kämpfe. Ein Dreierteam gewann 16 statt 8 Bosskämpfe. Die Fünfergruppe gewann auf beiden Ständen alle 40 Versuche. Auf Rang 100 gewann sogar die einzelne Klinge alle Kämpfe gegen den Champion.
- Die Werte gelten für diese automatischen Angriffsfolgen und vollständige Ausrüstung. Sie lassen sich nur eingeschränkt auf menschliche Gegner, teilweise gefüllte Plätze und gemischte Güten übertragen.

## Version 0.33.0

[Versuchsaufbau und Leseschlüssel](../BALANCING.md) · 40 Kämpfe je Zeile · Startzahl 33047 · Zeitlimit 300 s

| Kampf | Siege | Niederlagen | Bossschutz | Remis | Zeitlimit | Sieganteil | P10 / Median / P90 (s) | Siegdauer (Median, s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 · Klinge gegen Bogen | 18 | 22 | 0 | 0 | 0 | 45,0 % | 9,5 / 10,1 / 11,6 | 10,2 |
| 0 · Klinge gegen Stab | 21 | 19 | 0 | 0 | 0 | 52,5 % | 10,3 / 11,6 / 16,6 | 11,9 |
| 25 · Klinge gegen Bogen | 31 | 9 | 0 | 0 | 0 | 77,5 % | 9,8 / 10,9 / 11,4 | 10,8 |
| 25 · Klinge gegen Stab | 28 | 12 | 0 | 0 | 0 | 70,0 % | 11,3 / 13,2 / 18,4 | 13,1 |
| 50 · Klinge gegen Bogen | 28 | 12 | 0 | 0 | 0 | 70,0 % | 11,3 / 13,2 / 14,8 | 12,8 |
| 50 · Klinge gegen Stab | 15 | 25 | 0 | 0 | 0 | 37,5 % | 15,3 / 23,0 / 26,0 | 21,4 |
| 50 · Klinge gegen Drachenchampion | 0 | 40 | 0 | 0 | 0 | 0,0 % | 9,3 / 12,4 / 13,7 | – |
| 50 · Drei gegen Drachenboss | 0 | 0 | 40 | 0 | 0 | 0,0 % | 34,7 / 51,6 / 59,9 | – |
| 50 · Fünf gegen Drachenboss | 0 | 0 | 40 | 0 | 0 | 0,0 % | 51,0 / 62,9 / 74,3 | – |
| 75 · Klinge gegen Bogen | 26 | 14 | 0 | 0 | 0 | 65,0 % | 23,3 / 24,1 / 25,1 | 24,0 |
| 75 · Klinge gegen Stab | 23 | 17 | 0 | 0 | 0 | 57,5 % | 30,5 / 34,4 / 36,2 | 31,5 |
| 75 · Klinge gegen Drachenchampion | 10 | 30 | 0 | 0 | 0 | 25,0 % | 24,1 / 30,7 / 34,6 | 34,4 |
| 75 · Drei gegen Drachenboss | 16 | 0 | 24 | 0 | 0 | 40,0 % | 69,5 / 80,3 / 84,0 | 81,8 |
| 75 · Fünf gegen Drachenboss | 40 | 0 | 0 | 0 | 0 | 100,0 % | 42,2 / 42,9 / 44,7 | 42,9 |
| 100 · Klinge gegen Bogen | 21 | 19 | 0 | 0 | 0 | 52,5 % | 32,4 / 33,5 / 34,5 | 33,4 |
| 100 · Klinge gegen Stab | 12 | 28 | 0 | 0 | 0 | 30,0 % | 44,5 / 46,6 / 49,1 | 46,0 |
| 100 · Klinge gegen Drachenchampion | 40 | 0 | 0 | 0 | 0 | 100,0 % | 20,3 / 20,9 / 22,0 | 20,9 |
| 100 · Drei gegen Drachenboss | 40 | 0 | 0 | 0 | 0 | 100,0 % | 45,0 / 45,8 / 47,1 | 45,8 |
| 100 · Fünf gegen Drachenboss | 40 | 0 | 0 | 0 | 0 | 100,0 % | 25,5 / 26,1 / 26,5 | 26,1 |

## Version 0.32.1

[Versuchsaufbau und Leseschlüssel](../BALANCING.md) · 40 Kämpfe je Zeile · Startzahl 33047 · Zeitlimit 300 s

| Kampf | Siege | Niederlagen | Bossschutz | Remis | Zeitlimit | Sieganteil | P10 / Median / P90 (s) | Siegdauer (Median, s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 · Klinge gegen Bogen | 19 | 21 | 0 | 0 | 0 | 47,5 % | 9,6 / 10,7 / 11,6 | 10,3 |
| 0 · Klinge gegen Stab | 21 | 19 | 0 | 0 | 0 | 52,5 % | 10,3 / 11,7 / 16,6 | 11,9 |
| 25 · Klinge gegen Bogen | 33 | 7 | 0 | 0 | 0 | 82,5 % | 9,8 / 10,9 / 11,4 | 10,8 |
| 25 · Klinge gegen Stab | 27 | 13 | 0 | 0 | 0 | 67,5 % | 11,3 / 13,5 / 18,3 | 13,3 |
| 50 · Klinge gegen Bogen | 31 | 9 | 0 | 0 | 0 | 77,5 % | 11,3 / 13,3 / 15,6 | 12,9 |
| 50 · Klinge gegen Stab | 18 | 22 | 0 | 0 | 0 | 45,0 % | 15,3 / 21,9 / 26,1 | 21,0 |
| 50 · Klinge gegen Drachenchampion | 0 | 40 | 0 | 0 | 0 | 0,0 % | 9,3 / 12,4 / 13,7 | – |
| 50 · Drei gegen Drachenboss | 0 | 0 | 40 | 0 | 0 | 0,0 % | 41,0 / 48,4 / 61,8 | – |
| 50 · Fünf gegen Drachenboss | 0 | 1 | 39 | 0 | 0 | 0,0 % | 52,2 / 60,6 / 77,6 | – |
| 75 · Klinge gegen Bogen | 33 | 7 | 0 | 0 | 0 | 82,5 % | 23,8 / 24,9 / 26,4 | 24,6 |
| 75 · Klinge gegen Stab | 22 | 18 | 0 | 0 | 0 | 55,0 % | 31,4 / 34,8 / 36,5 | 33,9 |
| 75 · Klinge gegen Drachenchampion | 5 | 35 | 0 | 0 | 0 | 12,5 % | 24,1 / 30,7 / 36,1 | 35,3 |
| 75 · Drei gegen Drachenboss | 8 | 0 | 32 | 0 | 0 | 20,0 % | 64,7 / 82,9 / 94,2 | 90,6 |
| 75 · Fünf gegen Drachenboss | 40 | 0 | 0 | 0 | 0 | 100,0 % | 45,9 / 46,6 / 48,5 | 46,6 |
| 100 · Klinge gegen Bogen | 40 | 0 | 0 | 0 | 0 | 100,0 % | 32,9 / 33,6 / 35,5 | 33,6 |
| 100 · Klinge gegen Stab | 30 | 10 | 0 | 0 | 0 | 75,0 % | 45,2 / 47,5 / 50,4 | 47,0 |
| 100 · Klinge gegen Drachenchampion | 40 | 0 | 0 | 0 | 0 | 100,0 % | 21,1 / 22,3 / 23,7 | 22,3 |
| 100 · Drei gegen Drachenboss | 40 | 0 | 0 | 0 | 0 | 100,0 % | 48,3 / 49,0 / 50,4 | 49,0 |
| 100 · Fünf gegen Drachenboss | 40 | 0 | 0 | 0 | 0 | 100,0 % | 27,2 / 27,8 / 28,2 | 27,8 |
