# Wie stark sind die drei Stabangriffe?

**Historische Messung mit 0.31.2 vom 18. Dezember 2026.** Die PvE-Variante ist ab 0.32.0 spielbar. [Aktuelle Werte](Zaubervergleich-0.32.0.md) · [Ergebnisse mit Bewegung, PvP und Jagdgruppen](Magiekaempfe.md)

Gegen Monster hat der Stab gleich zwei Vorteile. Bessere Waffen verstärken seine Treffer, während Buchzauber von der Stabqualität unabhängig sind. Außerdem trifft eine Eisblüte bis zu sechs und eine Supernova bis zu acht Monster mit voller Kraft. Die direkten Flächenzauber aus dem Buch verursachen an weiteren Monstern nur den halben Schaden.

Auf Rang 100 steigert der Wechsel vom Grundstab zu „Erstes Licht“ den Schaden der Sternlanze von 270 auf 369. Der Donnerkeil bleibt bei 95. Selbst der normale Schuss mit „Erstes Licht“ trifft für 104 und kostet nur fünf Mana.

## Ein Einsatz gegen Monster

Alle Werte gelten auf Rang 100 mit „Erstes Licht“. Die Spalten für vier Ziele summieren den Schaden an vier dicht stehenden Wölfen. Die Pfeile führen vom aktuellen Spiel zur getesteten Variante.

| Angriff | Ein Ziel | Vier Ziele | Mana | Reichweite | Abklingzeit |
|---|---:|---:|---:|---:|---:|
| Sternlanze | 369 → 312 | 369 → 312 | 11 → 16 | 26 m | 6 s |
| Eisblüte | 244 → 166 | 976 → 415 | 14 | 21 m | 10 s |
| Supernova | 281 → 229 | 1.124 → 742 | 20 | 6,5 m | 14 s |
| Feuerkugel | 76 → 139 | 76 → 139 | 12 → 9 | 18 m | 1,6 s |
| Donnerkeil | 95 → 263 | 95 → 263 | 26 → 18 | 16 m | 4,5 s |
| Eissturm | 96 → 201 | 240 → 651 | 38 → 30 | 20 m | 16 s |
| Kettenblitz | 103 → 229 | 256 → 742 | 35 → 28 | 20 m | 12 s |
| Sternenfall | 136 → 346 | 340 → 1.123 | 54 → 42 | 21 m | 22 s |

**Empfehlung.** Die Sternlanze bleibt der präzise Eröffnungsschuss mit großer Reichweite. Im engeren Kampf kannst du den Donnerkeil früher wieder einsetzen. Die Eisblüte bleibt der günstige Weg, eine kleine Gruppe zu bremsen. Für längere Kontrolle lohnt sich der Eissturm. Die Supernova trifft rund um die eigene Figur bis zu acht Monster. Der Kettenblitz erreicht vier Ziele aus sicherer Entfernung. Den teuren Sternenfall vom Kronenwächter würde ich für eine große Gruppe aufheben.

## Was bleibt nach 20 Sekunden?

Die Figur nutzt jeweils genau eine Fähigkeit, sobald sie bereit und bezahlbar ist, und sonst den Grundangriff. Bei den Flächenangriffen zählt die Summe über vier Ziele. Volles Mana zu Beginn, laufende Manaregeneration, Flugzeit und Aktionspausen sind eingerechnet.

| Rang und Stab | Ziele | Angriff | Spiel | Versuch |
|---|---:|---|---:|---:|
| 0, Grundstab | 1 | Nur Grundangriff | 450 | 450 |
| 0, Grundstab | 1 | Sternlanze | 580 | 522 |
| 0, Grundstab | 1 | Feuerkugel | 406 | 488 |
| 25, Runenstab | 1 | Sternlanze | 1.107 | 1.015 |
| 25, Runenstab | 1 | Donnerkeil | 804 | 947 |
| 100, Erstes Licht | 1 | Nur Grundangriff | 4.160 | 4.160 |
| 100, Erstes Licht | 1 | Sternlanze | 4.596 | 4.368 |
| 100, Erstes Licht | 1 | Feuerkugel | 2.736 | 4.303 |
| 100, Erstes Licht | 1 | Donnerkeil | 3.491 | 4.331 |
| 100, Erstes Licht | 4 | Supernova | 5.784 | 5.020 |
| 100, Erstes Licht | 4 | Eissturm | 4.120 | 4.942 |
| 100, Erstes Licht | 4 | Sternenfall | 4.188 | 4.971 |

Im Versuch ist die Feuerkugel am Anfang nützlich, auch wenn sie noch keinen Bonus durch Ausrüstung erhält. Das liegt vor allem an ihrer kürzeren Aktionspause. Die Supernova kann in 20 Sekunden zweimal treffen, der Sternenfall einmal. Das erklärt den kleinen Vorsprung der Supernova trotz des stärkeren Einzeltreffers des Sternenfalls.

## Duelle und Grenzen

Im Duell rechnet der Server anders. Direkte Buchzauber sind vor der Abwehr auf 34 Schadenspunkte begrenzt. Mit legendärer Rüstung und Schild sowie Magieresistenz 100 treffen Feuerkugel, Donnerkeil und Sternenfall im Test alle für 15. Sternlanze, Eisblüte und Supernova treffen beim mittleren Schadenswurf für 24, 18 und 22. Ein Meteoritenschauer erreicht dagegen 48, wenn das Ziel alle sechs Sekunden im Feld steht.

Ich würde die PvP-Werte separat testen. Die Versuchsvariante lässt alle Duellwerte und die anhaltenden Felder unverändert. Die Tests messen erfolgreiche Treffer und berücksichtigen weder Ausweichen noch die taktische Wirkung von Verlangsamung, Heilung und Gelände. Als Nächstes sollten bewegte Ziele, kombinierte Angriffsfolgen sowie Heil- und Schadensrollen gegen Champions und Bosse geprüft werden.

## Versuchsaufbau

Im Stand 0.31.2 lassen sich mit `node tools/magic-balance.mjs` die [90 Messreihen für 0.31.2](Zaubervergleich.md) ohne Verbindung zum laufenden Spiel wiederholen. Die Ränge 0, 10, 25, 50, 75 und 100 wurden mit dem Grundstab und den fünf Stabqualitäten geprüft. Auf Rang 100 gab es zusätzlich einen Durchlauf mit dem Grundstab. Pro Zeile gibt es fünf Durchläufe, je einen Einzeleinsatz gegen ein Monster, vier Monster und eine Figur sowie zwei Zeitmessungen gegen ein und vier Monster.

Für den Vorschlag lief derselbe Test mit einer separaten Kopie der Kampfregeln. So lässt sich die Variante nachrechnen.

- Gegen Monster zählen für die drei Stabangriffe 300 %, 160 % und 220 % des normalen Stabschadens. Weitere Treffer erhalten bei Eisblüte 50 %, bei Supernova 75 % des gerundeten ersten Schadens. Die Aktionspausen der Stabangriffe bleiben unverändert.
- Direkte Buchzauber erhalten als Bonus die Hälfte des Magierangs, ein Zehntel des Rangs in Magiekunde und sechs Punkte pro Stufe oberhalb der gewöhnlichen Stabqualität. Grundstab und Eschenstab geben keinen Ausrüstungsbonus. Auf Rang 100 mit legendärem Stab sind das 84 Punkte vor Gewichtung.
- Multipliziere den Bonus je nach Spruch. Für Feuerkugel gilt 0,75, für Frostlanze und Blutpakt 0,6, für Feuerring 0,95, für Donnerkeil 2, für Eissturm 1,25, für Kettenblitz 1,5 und für Sternenfall 2,5. Der gerundete Bonus kommt zum bisherigen Schaden hinzu. Weitere Monster erhalten 75 % des neuen direkten Schadens, abgerundet.
- Die Manakosten stehen in der ersten Tabelle. Die Feuerkugel pausiert andere Angriffe 0,6 statt 1,05 Sekunden. Die Abklingzeiten und Zutaten bleiben gleich.
