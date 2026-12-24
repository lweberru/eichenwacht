# P08b · Verfolgung und Gegenangriffe

24.12.2026 · [Kampfprobe](KAMPFKUENSTE.md#lokale-kampfprobe) · Stand vor dem Vergleich ist [P08](https://github.com/lweberru/eichenwacht/commit/023aa0dd1976f9c97714feb4b7d4f13dea98e8d2). Der Live-Stand 1.1.9 bleibt unverändert.

**Einfache Kreisbahnen führten in 128 Weltbossversuchen mit Magie und Bogen zu keinem schadensfreien Sieg mehr.** In P08 waren es 118. Wer Warnungen liest und die Richtung wechselt, kann weiterhin ungetroffen gewinnen. Die Ergebnisse beruhen auf automatisierten Figuren und zwei Zufallsfolgen. Sie schätzen keine allgemeine Siegquote menschlicher Spieler.

## Was die Gegner tun

- Kleine Gegner und das Startgebiet behalten ihre bisherige Verfolgung. Bei den übrigen Landgegnern zählen direkte Treffer außerhalb ihrer Angriffsreichweite mit mindestens 400 ms und weniger als 4,5 s Abstand. Brennen und andere regelmäßige Schadensimpulse verlängern den Spurt nicht. Ein Nahkampftreffer des Spielers oder ein erfolgreicher Gegentreffer beendet die Serie.
- Ab dem zweiten Treffer laufen mittlere Gegner schneller auf. Große Gegner ab 100 artspezifischen Lebenspunkten vor Gebietsskalierung schneiden den Weg ab. Einige Arten nutzen Sonderangriffe. Für Champions und Weltbosse gelten eigene Stufen. Die Vorhersage nutzt die zuletzt sichtbare Bewegung. Ein bereits angekündigter Angriff folgt keinem Richtungswechsel.
- Wer aufhört zu schießen, nimmt nach 2,7 s den zusätzlichen Druck aus der Verfolgung. Der letzte direkte Treffer bindet das Ziel bis zu zehn Sekunden, in unmittelbarer Nähe kann der Gegner weiterkämpfen. Außerhalb des Reviers von 42 m endet der Zugriff der Elite. Rückwege berücksichtigen Hindernisse. Verspotten, Schutzgebiete, Sicht und Instanzen bleiben wirksam.
- Weltbosse reagieren auch auf Fernangriffe jenseits der alten Sichtweite von 19 m. Sie lösen ihre vorhandenen Phasen bei 65 % und 30 % Leben auch aus der Entfernung aus. Sie variieren ihre Aktionen, verkürzen einzelne Pausen und zeigen den nächsten Angriff für 1,55 / 1,425 / 1,30 s an. Nach vollständiger Erholung beginnen sie wieder in Phase eins.
- Ein Gegenangriff belegt eine reguläre Aktion. Gesundheit und Grundschaden bleiben gleich. Ein erster Einschlag entspricht höchstens einem Grundtreffer vor Abwehr. Ein angekündigter zweiter Bodenimpuls hat 38 % davon vor Rundung. Überlappende Felder desselben Gegenmanövers und die beiden Pfeile treffen je Welle nur einmal. Champions bleiben unterbrechbar, Weltbosse behalten ihren Schutz vor Kontrolle.

| Weltboss | Erkennbare Antwort | Gegenmaßnahme |
|---|---|---|
| Rauchnarbe | Feuerfächer und nachbrennender Boden | Fächer seitlich verlassen, zweiten Kreis beachten |
| Der Eisenschmied | Felswurf und aufbrechender Boden | Nach der Markierung die Richtung wechseln |
| Der Torbrecher | Ansturm auf gerader Bahn | Quer zur Spur ausweichen |
| Nachtzahn | Taucht ab und vor dem Ziel auf | Aus dem Landekreis treten |
| Grimmfaust | Kriegssprung im Wechsel mit zwei Orkbogenschützen | Beide Schussbahnen verlassen. Die Schützen verschwinden nach einer Salve und geben keine Beute |
| Frostklaue | Frostfächer und Eisflächen | Dem ersten Treffer ausweichen, um beweglich zu bleiben |
| Graurücken | Raubtiersprung mit ausdauerzehrendem Brüllen | Seitlich aus dem Kreis laufen |
| Der Wurzelkönig | Wurzeln mit 0,85 s Bindung, zweite Welle auf beiden Seiten | Durch die Lücke laufen oder Willenskraft einsetzen |

## Vergleich der Spielweisen

800 gepaarte Einzelversuche je Stand auf derselben freien Fläche mit denselben Startwerten. Jeweils 50 ms pro Spieltakt, Eingaben alle 150 ms, maximal vier Minuten, Tageslicht. Ein erster Nachtlauf zeigte eingeschränkte Sicht des Bogens. Alle hier berichteten Einzelversuche wurden deshalb ab Mittag neu gerechnet. Die Figuren erhalten Ausrüstung ihres Rangs und reichlich Vorrat, ohne Heiltränke. Der Test zählt eingehenden Schaden auch dann, wenn er später regeneriert wird.

**Weltbosse** · Alle acht Arten auf Rang 75 und 100 mit zwei Startwerten. Kreisbahnen von 12 und 19,5 m ohne Reaktion auf Warnungen. Das Ausweichprofil reagiert nach frühestens 300 ms auf sichtbare Gefahren, prüft acht Richtungen und versucht als Fernkämpfer 12 bis 16 m Abstand zu halten. Der Krieger schließt auf. Jede Ergebniszelle nennt Siege und davon schadensfreie Siege.

| Spielweise | Starts je Stand | P08 | P08b |
|---|---:|---:|---:|
| Magier 75, Kreisbahnen | 32 | 25 / 25 | 0 / 0 |
| Magier 100, Kreisbahnen | 32 | 32 / 32 | 8 / 0 |
| Jäger 75, Kreisbahnen | 32 | 32 / 30 | 0 / 0 |
| Jäger 100, Kreisbahnen | 32 | 32 / 31 | 12 / 0 |
| Magier 75, Ausweichen | 16 | 16 / 16 | 2 / 0 |
| Magier 100, Ausweichen | 16 | 16 / 16 | 13 / 3 |
| Jäger 75, Ausweichen | 16 | 16 / 16 | 0 / 0 |
| Jäger 100, Ausweichen | 16 | 16 / 16 | 13 / 0 |
| Bogen und Magie, stehend | 64 | 0 / 0 | 0 / 0 |
| Krieger, Nahkampf und Ausweichen | 64 | 0 / 0 | 0 / 0 |

Sieben P08-Versuche des Magiers auf Rang 75 erreichten das Zeitlimit. **Nachtrag in [P08c](KAMPFKUENSTE-P08C.md)** · Die neue Vorgabe ist ein Kampf für vier Spieler. Die folgenden Einzelwerte beschreiben den früheren Stand. Mit der untersuchten Taktik überlebt der Krieger keinen Weltboss. Für eine Bewertung seiner Möglichkeiten sind defensivere Rotationen, gezielte Unterbrechungen bei Champions, Schutz und Selbstheilung gesondert zu prüfen. Unter den Kreisbahnen fallen Grimmfaust und Graurücken mit den meisten verbliebenen Solosiegen auf. Ein Gruppenminimum gibt es weiterhin nicht.

**Übrige Gegner** · Bär, Weidenwächter, Orkhäuptling, Troll und Lindwurm als Champions und gewöhnliche Gegner, dazu Wildkeiler und Klippenharpyie im normalen Profil. Ränge 75 und 100 bei Champions, 25 und 50 bei normalen Gegnern. Über alle drei Waffen und Bewegungsarten bleiben 280 von 280 gewöhnlichen Kämpfen gewonnen. Die schadensfreien Siege sinken von 212 auf 185. Bei Champions sinken die Siege von 183 auf 179 in 200 Starts, davon ohne Schaden von 73 auf 23. Allein auf den beiden Kreisbahnen fallen die schadensfreien Championsiege von 36 auf 6 bei 80 Starts.

**Gruppen** · Je 32 gepaarte Weltbossversuche auf Rang 75. Klinge, Bogen und Heiler, ab vier Figuren zusätzlich ein Magier, bei fünf eine weitere Klinge. Die Bossart wird je Startwert gezogen. Alle acht Arten kamen vor, in unterschiedlicher Häufigkeit. Die Zeiten sind Mittelwerte der beidseitig gewonnenen Kämpfe.

| Gruppe | Siege P08 → P08b | Zeit P08 → P08b |
|---|---:|---:|
| Drei | 32 → 31 | 48,56 → 49,02 s |
| Vier | 32 → 32 | 33,09 → 33,28 s |
| Fünf | 32 → 32 | 24,43 → 25,00 s |

## Gegenprüfung und Abnahme

Der vollständige Vergleich mit 1.1.9 umfasste 8.064 Paare in 63 Reihen. Die vier auffälligen Einzelprofile (Armbrust 10, Fäuste 25 und 50, Rapier 50) und Klinge 75 beim Champion liegen weiter außerhalb der [Zeitziele](KAMPFKUENSTE-PVE.md). Die Dreiergruppe auf Rang 75 besiegte in beiden Ständen jeweils 123 von 128 Weltbossen. Bei 119 gemeinsamen Siegen dauerte der Kampf durchschnittlich 60,05 s in 1.1.9 und 48,71 s in P08b. Dieser Vergleich enthält die neuen Kampfbücher. Die oben stehende Gruppentabelle isoliert die Änderung seit P08.

Der Gesamtlauf mit 1.068 Tests einschließlich 24 neuer Prüfungen und die Handbuchprüfung bestanden. Die Serverprüfungen decken unter anderem Abbruch, Spurwechsel, Geländesperre, Flucht, Heimweg, zweite Bodenwelle und Nacht ab. In Chromium mit WebGL erschienen zwei Orkbogenschützen samt Bögen und Pfeilen. Die isolierte Szene benötigte bei 720 × 480 Pixeln mit beiden Bahnen 22 bis 24 Zeichenaufrufe und nach dem Ausblenden wieder einen. Das sind die Gesamtwerte der Szene. Die zusätzlichen Markierungen und Geschosse verwenden eine gemeinsame Instanzgruppe. Die Abnahme auf dem echten iPad Air steht weiter aus.

## Wiederholen

In einem zweiten Ordner `../p08` den Quellstand vor P08b bereitstellen. Für den älteren Vergleich `../base119` wie in der [Jagdprüfung](KAMPFKUENSTE-PVE.md) verwenden. Die Werkzeuge arbeiten in eigenen Testwelten.

```sh
node tools/martial-kiting.mjs ../p08 --kurz
node tools/martial-kiting.mjs ../p08 --runden=2 --json > ../kreise.jsonl
node tools/martial-pve.mjs ../p08 32 '^boss' --schulen > ../gruppen.jsonl
node tools/martial-pve-report.mjs ../gruppen.jsonl
node tools/martial-pve.mjs ../base119 128 > ../jagd.jsonl
node tools/martial-pve-report.mjs ../jagd.jsonl
```
