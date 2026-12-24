# P08c · Weltbosse für Vierergruppen

24.12.2026 · [Lokale Kampfprobe](KAMPFKUENSTE.md#lokale-kampfprobe) · Vergleich mit [P08b](https://github.com/lweberru/eichenwacht/commit/3f1635b0bc9058ebf444fbb4caa57852aeccf78e). Live läuft 1.1.9.

**Zielgruppe sind vier Spieler mit einem Nahkämpfer an der Front, zwei Angreifern und einem Heiler.** Jede Besetzung darf den Kampf beginnen und beenden. Auch nach einem Ausfall bleiben Schaden und Sieg möglich. Der Server zählt keine Rollen und prüft keine Mindestgröße. Damit entfällt das frühere Ziel vergleichbarer Solochancen.

## Weltenbeben

- Alle acht Weltbosse behalten ihre Lebenspunkte, Grundangriffe und [eigenen Manöver](KAMPFKUENSTE-P08B.md). Ab dem ersten erlittenen Schaden beginnt zusätzlich das Weltenbeben. Ohne Ziel und nach 18 Sekunden ohne Treffer, bei vollständiger Heilung, Tod oder Rückzug endet die Folge. Die Zeitgeber gehören zum laufenden Kampf und werden nicht gespeichert.
- Der erste Einschlag kommt nach 7 Sekunden, frühestens nach 4,7 Sekunden. Spätere Einschläge folgen im Abstand von 4,5 bis 8 Sekunden. Die Phasen bei 65 und 30 % Bossleben sowie jede zwölfte Sekunde bis Sekunde 48 beschleunigen die Folge. Ein Verlust von 16 Prozentpunkten seit Kampfbeginn oder der letzten Warnung kann die nächste Warnung vorziehen. Verzögerte Servertakte holen keine Einschläge nach.
- **2,2 Sekunden Warnzeit** mit Bodenringen und Countdown auf Deutsch und Englisch. Der Mittelpunkt bleibt fest. Der Server prüft beim Einschlag die aktuelle Entfernung zum angekündigten Punkt. Wer mehr als 32 m entfernt ist, entkommt. Normales Kreisen auf Schussweite genügt selten.
- Gefährdet sind das aktuelle Ziel, Personen mit frischem Kampfbeitrag und ihre Teammitglieder im Revier. Nur bei der Warnung erfasste und beim Einschlag noch beteiligte Spieler werden getroffen. Unbeteiligte Passanten und geschützte Figuren bleiben verschont. Die bisherigen Regeln für Flucht und Rückkehr bleiben bestehen.
- Vor Schutz und Abwehr beträgt der magische Schaden 60 % des persönlichen Lebensmaximums, plus 4 Prozentpunkte je weiterer Phase und 9 je 12 Sekunden, gedeckelt bei 82 %. Feste Abwehr kann bis zu 10 % des Schadens abfangen. Aktiver Schutz, geteilte Schäden und Dunkelheit gelten nach den normalen Kampfregeln.
- **30 % weniger Bebenschaden für alle**, wenn das Bossziel mit Nahkampfwaffe in Sicht und höchstens 3,5 m entfernt ist und den Boss mit einem direkten Treffer in den letzten 2,7 Sekunden oder aktivem Verspotten bindet. In dieser Zeit ziehen gewöhnliche Treffer anderer Spieler den Boss nicht von der Front ab. Schutz vor dem Einschlag und Gruppenheilung danach helfen der gesamten Gruppe.
- Computergesteuerte Teammitglieder wählen nach erlernten und bezahlbaren Zaubern einen Heiler. Nahkämpfer nutzen Verspotten und das erlernte Banner. Es gelten die regulären Aktionen und Kosten.

## Ergebnisse der Kampfprobe

Je 32 gepaarte Versuche pro Zeile und Rang. Jede Bossart kam viermal vor, mit Startabständen von 4 und 10 m, jeweils mit und ohne seitliche Bewegung. Beide Stände erhielten dieselben Startwerte und dieselbe Rollensteuerung. Jede Figur hatte zwei Heil- und sechs Manatränke. Die Angaben sind gewonnene Kämpfe.

| Besetzung | Rang 75 vorher | Rang 75 jetzt | Rang 100 vorher | Rang 100 jetzt |
|---|---:|---:|---:|---:|
| Nahkämpfer und Heiler | 4 | 0 | 32 | 1 |
| Dazu ein Bogen | 31 | 2 | 32 | 31 |
| Dazu ein Angriffsmagier, insgesamt vier | 32 | 25 | 32 | 32 |
| Fünf mit zweitem Nahkämpfer | 32 | 30 | 32 | 32 |
| Vier mit zweitem Bogen anstelle des Nahkämpfers | 32 | 1 | 32 | 7 |
| Vier mit zweitem Bogen anstelle des Heilers | 31 | 0 | 32 | 20 |

**Vierergruppe auf Rang 75** · Die erweiterte Reihe mit 128 Kämpfen schließt die ersten 32 ein. Die Gruppe gewann 100 Kämpfe, vorher alle 128. Pro Boss gab es 16 Versuche. Grimmfaust, Frostklaue und der Wurzelkönig fielen je 16-mal, Graurücken 15-mal, der Torbrecher 14-mal, der Eisenschmied 11-mal, Rauchnarbe 9-mal und Nachtzahn 3-mal.

**Solo** · Von 320 Versuchen mit Klinge, Bogen oder Magie auf Rang 75 und 100 gewannen vorher 48, davon drei ohne Schaden. Jetzt gab es keinen Sieg. In 128 zusätzlichen Magierversuchen mit Lebensstrom, Heilung und je 15 Heil- und Manatränken sank die Zahl der Siege von 112 auf null. Die Vergleichswerte aller 280 normalen Kämpfe und 200 Championkämpfe blieben identisch.

**Grenzen** · Der Vergleich nutzt gesteuerte Testfiguren bei Tageslicht. Er misst weder die Erfolgsquote menschlicher Gruppen noch die eigenständige Koordination von Begleitern. Auf Rang 100 gewinnen auch viele Dreiergruppen und Gruppen ohne spezialisierten Heiler. Ein Duo besiegte Grimmfaust. Als Nächstes Nachtzahn mit vier Spielern auf Rang 75 und die Warnung auf dem iPad Air prüfen. Die Anzeige benötigt einen zusätzlichen Zeichenaufruf während der Warnung.

## Wiederholen

Den oben verlinkten Referenzstand in einem eigenen Ordner neben dem aktuellen Projekt bereitstellen. Alle Läufe verwenden isolierte Spielwelten.

```sh
npm test
node tools/martial-kiting.mjs ../p08b --runden=2
node tools/martial-kiting.mjs ../p08b --selbstschutz --runden=2
node tools/martial-pve.mjs ../p08b 32 '^boss/' --rollen > ../rollen.jsonl
node tools/martial-pve-report.mjs ../rollen.jsonl
node tools/martial-pve.mjs ../p08b 128 '^boss/75/vier$' --rollen > ../vier.jsonl
```

Die Regeln stehen in `server/worldboss.js`, die Warnung in `client/quake.js` und `client/hazards.js`. Die Tests `worldboss`, `quakesGraphics` und `agentBoss` prüfen Treffer, Abbruch, Schutzeffekte, Anzeige und Rollenaktionen.
