# Wie Monster kämpfen lernen

Konzept und Prüfprotokoll ab 29. Dezember 2026 · [Lernarena](LERNARENA.md)

Ein Wolf jagt mit dem Rudel, ein Bär verteidigt sein Revier, ein Golem hält den Weg. Auch bei gleichen Lebenspunkten und Waffenreichweiten soll die Art am Verhalten erkennbar sein. Einsteiger dürfen weiter entkommen. Höhere Siegraten allein sind kein Erfolg.

## Arbeitspakete

- [x] M01 Alle angreifenden Arten automatisch einordnen, Ausnahmen und Mischformen kennzeichnen.
- [x] M02 Neun vererbbare Merkmale und kleine individuelle Unterschiede je Kreatur.
- [x] M03 Ein gemeinsames Netz für alle Monster mit erlaubten Aktionen und CPU-Auswertung.
- [x] M04 Auf dem GPU-System Annäherung, Vorhalt, Angriff und Rückzug trainieren.
- [x] M05 Gruppen koordinieren, Helfer und Anführer unterscheiden.
- [x] M06 Abstand, Sichtlinien, Flächeneffekte, Elementargefahr und vorhandene Spezialangriffe berücksichtigen.
- [x] M07 Wassergrenzen, Ufer, Amphibien und Sonderwesen prüfen.
- [x] M08 Champions und Dungeonbosse mit bestehenden Angriffen und Vorwarnungen verbinden.
- [x] M09 Weltbosse gegen unabhängige Teams prüfen. Keine schnelleren Zielwechsel.
- [x] M10 In beiden Richtungen mit synthetischen Gegnern trainieren. Prüfstarts vom Training trennen.
- [x] M11 Gepaarte Vergleiche, Lastmessung und automatisierte private Spielprobe.
- [ ] M11 Persönliche Sichtprüfung des Artverhaltens durch den Betreiber.
- [x] M12 Separater Admin-Schalter und Rücknahme im laufenden Spiel.
- [ ] M12 Gemeinsame Produktionsfreigabe nach Sichtprüfung. Produktion bis dahin auf S7 und S13 belassen.

## Vorgehen

Die Spielregeln bestimmen, was ein Monster sehen, betreten und angreifen darf. Der Server behält Provokation, Zielbindung, Reichweite, Kosten, Lebenspunkte, Schaden, Warnzeiten, Reviergrenzen und Rückkehr. Das Netz bewertet im Kampf kurze taktische Entscheidungen. Verdeckte Gegner, unentdeckte Fallen, künftige Eingaben und andere Instanzen bleiben verborgen. Bewegung nutzt die vorhandene Kollision. Für untätige Wesen fällt keine Netzauswertung an.

Die neun Familien teilen ihre Gewichte. Ein Profil kombiniert Aggression, Intelligenz, Kooperation, Selbsterhaltung, Ausdauer bei der Verfolgung, Wendigkeit, Voraussicht, Reviertreue und Risikobereitschaft.

| Familie | Beispiel | Ziel der Bewertung |
| --- | --- | --- |
| Rudel | Waldwolf | Gemeinsam verfolgen, freie Flanke nutzen |
| Einzeljäger | Zottelbär | Im eigenen Revier Druck machen |
| Hinterhalt | Glutspinne | Kurz abwarten, zuschlagen und lösen |
| Schwergewicht | Eisengolem | Stellung halten, nachsetzen, wenig ausweichen |
| Krieger | Orkkrieger | Zusammenrücken und verwundete Verbündete decken |
| Fernkämpfer | Dunkelelfen-Späher | Freie Schussbahn und Abstand |
| Magier | Erzlich | Wirkpausen nutzen, gefährliche Flächen verlassen |
| Schwarm | Frostflatterer | Über unterschiedliche Seiten anfliegen und lösen |
| Wasserjäger | Riffhai | Im erlaubten Gewässer abfangen |

## Freigabe

Verglichen wird gegen die aktuelle Produktion mit identischen Ausgangslagen. Wir prüfen Solo- und Gruppenkämpfe, verschiedene Ränge, Verfolgungen, Fluchtchancen und Gegenmittel. Zusätzlich messen wir Aktionsverteilung je Familie, Kosten der CPU-Auswertung und Regelverstöße. Die öffentliche Lernarena soll nur zusammengefasste Laborzahlen zeigen. Ein Trainingslauf darf keinen aktiven Modellstand ersetzen. Eine Verschlechterung für Anfänger oder Verlust einer typischen Eigenheit erfordert eine neue Gegenprobe.

## Modell und Betrieb

- 39 kampffähige Arten. Wasser, Reichweite, Magie, Größe, Tempo und Leben liefern die Standardzuordnung. Hinweise ergänzen Rudel, Hinterhalt und Mischformen. Der Anteil der Nebenfamilie beträgt 28 %. Die individuelle Abweichung von höchstens fünf Punkten pro Merkmal bleibt je Art und Kennung stabil. Friedliche Tiere, Begleiter, Übungspuppen, Ereigniswellen und geskriptete Überfälle behalten ihre Regeln.
- 24 Eingaben aus neun Merkmalen, Lebensanteil, Reichweite, Distanz, Schlagdistanz erreicht, Angriff bereit, Zielbewegung, Flankenrolle, Gefahr am Standort und auf dem Weg, Elementrisiko, verletztem Verbündeten, Heimatabstand, Kampfbeginn, Eliterang und Zahl beteiligter Gruppen. Die Familie selbst und die Artkennung erhält das Netz nicht.
- PyTorch, 24 → 32 mit tanh → 9 Aktionswerte. Nicht erlaubte Vorschläge sind von der Auswahl ausgeschlossen. Zur Wahl stehen Annähern, Abfangen, Flankieren, Ausweichen, Zurückweichen, Decken, Abwarten, Angreifen und Umkreisen. S13 schätzt aus den letzten Bewegungen mit seinem rekurrenten Netz den Vorhalt. Der Server wertet M2 auf der CPU im Abstand von 300 ms aus, ein neuer Schlag hat Vorrang vor gespeicherten Schritten. Die zweite Welle eines Weltbosses darf sich an einer weiteren beteiligten Gruppe orientieren.
- Training im isolierten Arbeitsverzeichnis des GPU-Systems mit synthetischen Welten, freigegebenen S7/S13-Gewichten und `bash tools/lernarena/run-beasts.sh`. Simulation mit Node, Training mit PyTorch und CUDA. Beaufsichtigte Regression auf vorgegebene taktische Bewertungen mit AdamW. Keine kontinuierliche Anpassung im laufenden Spiel. 108.000 Situationen plus 23.876 Beobachtungen aus 720 Kämpfen. Bei 12.000 separaten Situationen stimmten 97,82 % der Entscheidungen mit der Bewertungsregel überein. Das misst die Nachbildung der Vorgabe, keine Spielstärke.
- Die zweite Variante berücksichtigt Reviertreue und Verletzungen stärker. Einzeljäger wählten in der Vergleichsserie 672-mal Vorhalt und 614-mal Ausweichen. Schwergewichte hielten ihren direkten Kurs. Krieger entschieden sich 147-mal für Deckung. Die Zähler erfassen Vorschläge. Eine Kollision oder ein Angriff kann den Weg verändern.
- Ein mit 27.852 Spieleraktionen nachtrainiertes Gegenmodell blieb im Labor. In 432 Vergleichen hatte es 186 gefallene Figuren gegenüber 98 mit S7 gegen dieselben neuen Monster und 95 mit beiden bisherigen Modellen. Die private Probe verwendet S7 und M2.
- Für den Betrieb liegen die geprüften Gewichte außerhalb von Git neben S7 und S13. Nur `monster-2.json` mit der in `server/monsterAI.js` hinterlegten Prüfsumme schaltet die Option frei. Der Hauptschalter deaktiviert beide Modelle. Ein ungültiger Vorschlag von M2 lässt die Welt auf S13 zurückfallen. Der getrennte Schalter erlaubt eine Rückkehr zu S13 bei weiter aktivem S7.

## Gegenprobe vom 29. Dezember 2026

2.000 paarweise identische Startlagen gegen S7. Jede der 39 Arten hat 24 Solo- und 24 Gruppenszenarien, davon zwölf mit Champion. Die drei Wasserarten werden im Drachensee aus Booten bekämpft. Ein Vorlauf mit ausschließlich schwimmenden Figuren war ungeeignet, weil sie kaum angreifen dürfen. Dazu kommen acht Weltbosse mit je 16 Läufen gegen zwei unabhängige Viererteams auf Rang 75 oder 100. Diese künstlichen Zusammenstellungen sind keine Prognose der Siegrate in der öffentlichen Welt.

| Startlagen | Zahl | Spielersiege S13 → M2 | Gefallene Figuren S13 → M2 |
| --- | ---: | ---: | ---: |
| Solo | 936 | 771 → 771 | 99 → 98 |
| Viererteam | 936 | 812 → 813 | 210 → 203 |
| Weltbosse | 128 | 99 → 96 | 358 → 372 |
| Gesamt | 2.000 | 1.682 → 1.680 | 667 → 673 |

Bei den 311 Solo-Starts bis Rang 30 stiegen die Siege von 230 auf 231. Die Weltbosse verdienen besondere Beobachtung. Mit festem Winkel der zweiten Welle blieben es 372 gefallene Figuren. Beim Test der zusätzlichen Planung für 100 gleichzeitig aktive Monster über 1.200 Takte lag das 95. Perzentil bei 0,58 ms auf dem Arbeitsrechner. Der Test misst nur die Planung, keine Bildrate. Reproduktion mit `node tools/lernarena/beastLoad.mjs MODELLVERZEICHNIS`. Das Werkzeug `beastReport.mjs` prüft die Vollständigkeit des Vergleichs und erzeugt die aggregierte Tabelle für die Homepage. Keine Einzelprotokolle veröffentlichen.
