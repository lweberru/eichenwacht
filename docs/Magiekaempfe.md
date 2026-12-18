# Magie in Bewegung · 0.31.2 und 0.32.0

Am 18. Dezember 2026 liefen pro Version 4.300 Kämpfe in der Hauptreihe und 2.000 Duelle zur Kontrolle mit einer anderen Zufallsfolge. Die 12.600 Kämpfe fanden in lokalen Kopien des Spielservers statt. Die [Einzelmessungen](Zaubervergleich-0.32.0.md) zeigen zusätzlich Treffer, Reichweite, Kosten und Angriffe über 20 Sekunden. Zum Vergleich gibt es die [alten Werte](Zaubervergleich.md) und den [ursprünglichen Vorschlag](Magiebalance.md).

## Was sich im Spiel ändert

- **Gegen Monster** zählt die Stabqualität jetzt auch für direkte Buchzauber. Sternlanze trifft weit, Eisblüte bremst, Supernova wirkt rund um die Figur. Auf Rang 100 mit „Erstes Licht“ trifft die Sternlanze für 312 statt 369, Donnerkeil für 263 statt 95. Über 20 Sekunden mit Grundangriffen liegen beide bei 4.368 und 4.331 Schaden. Gegen vier nahe Monster kommt Sternenfall auf 1.123 Schaden pro Einsatz, Supernova auf 742. Die bereits bestehenden Felder behalten ihre Impulse.
- **Gegen Figuren** ersetzen spruchspezifische Werte die einheitliche Grenze von 34 vor Abwehr bei direkten Buchzaubern. Auf 4 m gegen gleich gerüstete Figuren auf Rang 100 verursachen Feuerkugel, Donnerkeil und Sternenfall jetzt 10, 19 und 22 statt dreimal 15 Schaden. Der direkte Treffer ist vor Abwehr auf 35 % des maximalen Lebens des Ziels begrenzt. Stab und direkte Magie verlieren von 5 bis 11 m gleichmäßig bis zu 9 % Schaden. Weitere Gegner im Wirkbereich müssen Monster sein.
- **Mana** wird beim Auslösen abgezogen. Nur wenn ein direkter Buchzauber eine gegnerische Figur trifft, kommt die Hälfte der Kosten oberhalb von 5 Mana zurück, aufgerundet. Bei Sternenfall sind das 19 von 42 Mana. Fehlt beim Einschlag die Sicht oder hat das Ziel eine Schutzzone erreicht, entfällt die Erstattung.
- **Heilung** auf die eigene Figur hat für acht Sekunden nach einem Spielertreffer eine Grenze von 21 plus 12 % des maximalen Lebens. Wer sich in dieser Zeit damit heilt, löst neun statt vier Sekunden Abklingzeit aus. Die normale Heilwirkung bleibt die Obergrenze. Heilung auf andere, Lebensstrom, Quellsegen, Chor des Lebens und Tränke bleiben unverändert.

## Duelle

Die Pfeile führen vom alten zum neuen Stand. Die erste Figur ist immer ein Magier. Pro Zeile gibt es 100 Duelle, davon 50 mit vertauschten Startseiten. Die Dauer ist der Median aller Entscheidungen in Sekunden. Die Wegstrecken sind die im neuen Stand tatsächlich gelaufenen Meter im Mittel für Magier und Gegner. In der Kontrollspalte stehen die Siege aus 100 zusätzlichen Duellen pro Stand mit einer zweiten Zufallsfolge.

| Rang | Gegner oder Variante | Siege | Dauer in s | Strecke in m | Siege Kontrolle |
|---:|---|---:|---:|---:|---:|
| 0 | Klinge | 58 → 66 | 14,35 → 11,45 | 35 / 24 | 65 → 49 |
| 0 | Bogen | 63 → 44 | 12,83 → 11,93 | 37 / 28 | 66 → 43 |
| 10 | Klinge | 38 → 39 | 14,08 → 12,78 | 39 / 26 | 52 → 52 |
| 10 | Bogen | 55 → 42 | 13,48 → 12,18 | 35 / 27 | 54 → 41 |
| 25 | Klinge | 64 → 51 | 14,95 → 12,85 | 40 / 27 | 71 → 50 |
| 25 | Bogen | 72 → 49 | 14,75 → 12,95 | 38 / 29 | 69 → 52 |
| 25 | Stab | 0 → 53 | 27,65 → 27,18 | 76 / 78 | 0 → 47 |
| 50 | Klinge | 42 → 43 | 26,33 → 24,3 | 70 / 43 | 44 → 52 |
| 50 | Bogen | 71 → 46 | 25,05 → 25,03 | 71 / 56 | 71 → 42 |
| 50 | Stab | 0 → 38 | 37,25 → 38,38 | 109 / 112 | 0 → 55 |
| 75 | Klinge | 31 → 48 | 39,25 → 34,73 | 111 / 66 | 27 → 41 |
| 75 | Bogen | 69 → 42 | 37,67 → 35,3 | 105 / 84 | 69 → 39 |
| 75 | Stab | 0 → 56 | 51,43 → 56,45 | 171 / 173 | 0 → 67 |
| 75 | Sternenfall gegen Klinge | 1 → 52 | 36,58 → 34,67 | 111 / 66 | 0 → 46 |
| 75 | Sternenfall gegen Bogen | 11 → 57 | 35,88 → 35,5 | 105 / 84 | 7 → 50 |
| 75 | Feuerwand gegen Bogen | 79 → 70 | 35,03 → 34,17 | 103 / 81 | – |
| 75 | Klinge, Magier steht still | 27 → 44 | 39,35 → 34,63 | – | – |
| 100 | Klinge | 72 → 36 | 58,35 → 47,93 | 162 / 96 | 76 → 32 |
| 100 | Bogen | 98 → 57 | 53,85 → 49,35 | 153 / 121 | 100 → 54 |
| 100 | Stab | 0 → 100 | 73,72 → 65,32 | 214 / 214 | 0 → 100 |
| 100 | Sternenfall gegen Klinge | 0 → 69 | 50,2 → 47,35 | 161 / 95 | 0 → 69 |
| 100 | Sternenfall gegen Bogen | 0 → 57 | 51,33 → 48,45 | 151 / 120 | 0 → 60 |
| 100 | Feuerwand gegen Bogen | 91 → 48 | 52,97 → 49 | 152 / 121 | – |
| 100 | Klinge, Magier steht still | 67 → 28 | 58,4 → 48,03 | – | – |
| 50 | Klinge 45 | 95 → 90 | 23,2 → 16,3 | 57 / 36 | – |
| 50 | Klinge 55 | 13 → 20 | 27,3 → 24,23 | 71 / 43 | – |
| 75 | Klinge 70 | 99 → 99 | 31,92 → 31,5 | 100 / 60 | – |
| 75 | Klinge 80 | 0 → 4 | 39,65 → 34,53 | 111 / 66 | – |
| 75 | Stab mit 50 Zutaten | 0 → 53 | 51,43 → 55,5 | 167 / 171 | – |
| 100 | Stab mit 50 Zutaten | 0 → 84 | 71,8 → 73,9 | 237 / 241 | – |

**Einordnung.** Gegen den beweglichen Bogen auf Rang 100 sinken die Siege in der Hauptreihe von 98 auf 57. Mit Sternenfall gegen die Klinge auf Rang 75 steigen sie von 1 auf 52. Unterschiede zwischen Zauberfolgen bleiben spürbar. Auf Rang 100 gewinnt der Magier gegen die Klinge mit Sternenfall 69 und ohne ihn 36 von 100 Duellen. Auf Rang 75 bleibt Feuerwand gegen den Bogen stark.

**Offen bleibt das Magierduell auf Rang 100.** Bei 20 Einheiten je Zutat gewinnt die Kombination aus Buch und Stab alle 100 Kämpfe gegen den Stab mit Heilung. Vorher gewann der Stab alle. Auch die Kontrollreihe bestätigt das. Bei je 50 Einheiten gewinnt die Kombination noch 84 Kämpfe. Vorräte beeinflussen damit das Ergebnis. Auf Rang 75 liegt dieselbe Kombination bei 56 beziehungsweise 53 Siegen. Fünf Ränge Unterschied bei allen Fertigkeiten und Grundwerten zugleich wiegen weiterhin schwer. Proben mit gemischten Fertigkeiten, freier Taktikwahl und menschlichen Teams stehen aus.

## Champions und Bosse

Die Zahl vor dem Pfeil gilt für 0.31.2. Die letzte Spalte zeigt die durchschnittlich zurückgelegte Strecke des Gegners auf 0.32.0. Der Bossschutz beendet einen Versuch, wenn nur noch eine Figur lebt. Die Dauer umfasst auch verlorene Versuche und Abbrüche durch Bossschutz.

| Gegner | Rang | Figuren | Siege aus 100 | Bossschutz | Dauer in s | Gegner in m |
|---|---:|---:|---:|---:|---:|---:|
| Champion · Orkhäuptling | 50 | 2 | 100 → 100 | 0 → 0 | 22,73 → 18,65 | 22 |
| Champion · Drache | 100 | 1 | 100 → 100 | 0 → 0 | 44,78 → 25,98 | 6 |
| Champion · Orkhäuptling | 50 | 1 | 0 → 79 | 0 → 0 | 57,4 → 58,5 | 94 |
| Champion · Drache | 75 | 1 | 0 → 2 | 0 → 0 | 41 → 40,95 | 7 |
| Champion · Drache | 50 | 2 | 4 → 16 | 0 → 0 | 31,25 → 32,17 | 21 |
| Champion · Drache | 75 | 2 | 100 → 100 | 0 → 0 | 21,95 → 17,4 | 18 |
| Boss · Grimmfaust | 50 | 3 | 93 → 93 | 7 → 7 | 134,8 → 132,52 | 212 |
| Boss · Grimmfaust | 75 | 3 | 100 → 100 | 0 → 0 | 53,18 → 50,7 | 76 |
| Boss · Rauchnarbe | 75 | 3 | 0 → 2 | 96 → 98 | 80,38 → 83,35 | 65 |
| Boss · Rauchnarbe | 100 | 3 | 100 → 100 | 0 → 0 | 53,9 → 48,75 | 39 |
| Boss · Rauchnarbe | 75 | 4 | 96 → 95 | 4 → 5 | 68,03 → 64,57 | 46 |
| Boss · Rauchnarbe | 100 | 4 | 100 → 100 | 0 → 0 | 39,3 → 36,25 | 23 |
| Boss · Rauchnarbe | 75 | 5 | 100 → 100 | 0 → 0 | 49,73 → 47 | 38 |

**Gruppengröße.** Bei Rauchnarbe auf Rang 75 schaffen es zwei von 100 Dreierteams und 95 von 100 Viererteams. Der Orkhäuptling als Champion ist für Magier auf Rang 50 deutlich leichter geworden. In den Soloversuchen steigen ihre Siege von 0 auf 79. Der Drachenchampion bleibt für eine einzelne Figur auf Rang 75 gefährlich. Die Werte der Gegner wurden für diesen Vergleich beibehalten.

## Versuchsaufbau und Wiederholung

1. `node tools/magic-fights.mjs` schreibt für jede Begegnung eine JSON-Zeile. Der erste Parameter ist die gerade Anzahl an Kämpfen je Zeile, der zweite filtert die Kennungen, der dritte setzt die Zufallsfolge. Die Kontrollreihe verwendet `node tools/magic-fights.mjs 100 '^[0-9]+-(blade|archery|staff|meteor-.*)$' Magie-Kontrolle`. Für den alten Stand die beiden Dateien `tools/arena.mjs` und `tools/magic-fights.mjs` aus 0.32.0 in eine getrennte Kopie von `b7c3f8a` übernehmen. Die Spielregeln bleiben dort unverändert.
2. Startabstand im Duell 10 m, Sonnenschein, 50 ms pro Simulationsschritt, Bewegungseingaben alle 150 ms. Fernkämpfer gehen 1,2 Sekunden seitwärts und pausieren 1,2 Sekunden, dann wechseln sie die Richtung. Sie verfolgen entfernte Gegner. Nahkämpfer laufen auf 1,8 m heran. Bei markierten Gefahren versuchen die Figuren in 60 % der Fälle auszuweichen. Monster verwenden die reguläre Steuerung des Servers. Die Duelle ohne Ausfallschritte dienen als Vergleich. Keine Begegnung überschritt das Zeitlimit von 300 Sekunden.
3. Relevante Fertigkeiten entsprechen dem Tabellenrang. Die Grundwerte entsprechen bis Rang 25 dem Wert 25 plus einem abgerundeten Drittel des Rangs, darüber dem Rang selbst. Die Ausrüstung steigt alle 25 Ränge um eine Qualität. Pro Figur gibt es 20 Pfeile, 20 Einheiten je bekannter Zutat, einen Manatrank und zwei Heiltränke. In den Duellen auf Rang 0 bis 25 gegen Klinge und Bogen ist es ein Heiltrank. Bei den Vorratsversuchen haben beide Magier je 50 Einheiten pro Zutat.
4. Die Angriffsmagie priorisiert bei Verletzungen Heilung und Blutpakt, danach Donnerkeil, Feuerkugel, verfügbare Stabmanöver und den Grundangriff. Bei Jagden und in den Sternenfall-Duellen steht Sternenfall vor Donnerkeil. Die Feuerwand-Variante legt zuerst ein Feld. Der Stabgegner nutzt ebenfalls Heilung, greift aber ausschließlich mit dem Stab an. Die Jagdgruppen beginnen mit Angriffsmagie und ergänzen je nach Größe nacheinander Klinge, Heiler, Bogen und zweite Klinge.
5. Die Regeln entscheiden über Treffer, Projektilflug, Verbrauch, Abwehr, Heilung und Tod. Die Figuren lernen keine neue Taktik. Die Wege sind keine Ausweichgarantie. Die Ergebnisse sind für diese Profile reproduzierbare Stichproben und erlauben keine Aussage über die Siegquote aller Spieler.
