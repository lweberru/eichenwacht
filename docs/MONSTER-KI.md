# Wie Monster kämpfen lernen

Konzept und Prüfprotokoll ab 29. Dezember 2026 · [Lernarena](LERNARENA.md)

Ein Wolf jagt mit dem Rudel, ein Bär verteidigt sein Revier, ein Golem hält den Weg. Auch bei gleichen Lebenspunkten und Waffenreichweiten soll die Art am Verhalten erkennbar sein. Einsteiger dürfen weiter entkommen. Höhere Siegraten allein sind kein Erfolg.

### Was vom letzten Kampf bleibt

Ab 1.3.122 können Erfahrungen aus der Wildnis über viele Begegnungen und Neustarts hinweg die Bewegungen prägen. Wenn KI-Figuren ein Rudel wiederholt aus der Entfernung treffen, können Wölfe der Gegend beim nächsten Umkreisen einen weiteren Bogen ziehen. Überwiegt später der Nahkampf, kann der Bogen enger werden. Art, individuelle Veranlagung und das Kurzzeitgedächtnis bleiben wirksam. Die [regionalen Gewohnheiten](KAMPFMODELLE.md#wie-die-spielwelt-eigene-erfahrungen-sammelt) stehen zunächst auf „Beobachten“.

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
- [x] M12 Freigabe durch den Betreiber für private und öffentliche Welt.
- [x] M13 Kurzzeitgedächtnis je Monster und Ziel mit Verfallszeit.
- [x] M14 Reaktion auf Rückzug, Finten, entkommene Beute und wiederholte Flächen.
- [x] M15 Stabile Verhaltensvarianten bei vergleichbaren Möglichkeiten.
- [x] M16 Bewegungsproben, Lasttest und gepaarte Kämpfe mit M2+.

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
- Bis 1.3.120 liegt die geprüfte `monster-2.json` neben S7 und S13 außerhalb des Repositorys. Ab 1.3.121 sind alle drei in [der Serverbasis](../server/models/default) enthalten. Die [Modellverwaltung](KAMPFMODELLE.md) beschreibt den Wechsel eigener Pakete. Der Hauptschalter deaktiviert beide Modelle. Ein ungültiger Vorschlag von M2 lässt die Welt auf S13 zurückfallen. Der getrennte Schalter erlaubt eine Rückkehr zu S13 bei weiter aktivem S7.

## Gegenprobe vom 29. Dezember 2026

2.000 paarweise identische Startlagen gegen S7. Jede der 39 Arten hat 24 Solo- und 24 Gruppenszenarien, davon zwölf mit Champion. Die drei Wasserarten werden im Drachensee aus Booten bekämpft. Ein Vorlauf mit ausschließlich schwimmenden Figuren war ungeeignet, weil sie kaum angreifen dürfen. Dazu kommen acht Weltbosse mit je 16 Läufen gegen zwei unabhängige Viererteams auf Rang 75 oder 100. Diese künstlichen Zusammenstellungen sind keine Prognose der Siegrate in der öffentlichen Welt.

| Startlagen | Zahl | Spielersiege S13 → M2 | Gefallene Figuren S13 → M2 |
| --- | ---: | ---: | ---: |
| Solo | 936 | 771 → 771 | 99 → 98 |
| Viererteam | 936 | 812 → 813 | 210 → 203 |
| Weltbosse | 128 | 99 → 96 | 358 → 372 |
| Gesamt | 2.000 | 1.682 → 1.680 | 667 → 673 |

Bei den 311 Solo-Starts bis Rang 30 stiegen die Siege von 230 auf 231. Die Weltbosse verdienen besondere Beobachtung. Mit festem Winkel der zweiten Welle blieben es 372 gefallene Figuren. Beim Test der zusätzlichen Planung für 100 gleichzeitig aktive Monster über 1.200 Takte lag das 95. Perzentil bei 0,58 ms auf dem Arbeitsrechner. Der Test misst nur die Planung, keine Bildrate. Reproduktion mit `node tools/lernarena/beastLoad.mjs MODELLVERZEICHNIS`. Das Werkzeug `beastReport.mjs` prüft die Vollständigkeit des Vergleichs und erzeugt die aggregierte Tabelle für die Homepage. Keine Einzelprotokolle veröffentlichen.

## M2+ · Taktisches Kurzzeitgedächtnis ab 1.3.120

Die Spielidee ist ein erkennbarer Charakter mit etwas Spielraum. Wer einen Wolf zweimal in dieselbe Richtung lockt, darf mit einem entschlosseneren Abfangversuch rechnen. Wechselt die Figur plötzlich die Richtung, kann der Wolf ins Leere laufen. Nach mehreren solchen Finten wird er vorsichtiger. Ein Bär bevorzugt mit wachsendem Abstand zum Revierzentrum eher den direkten Weg. Eine Glutspinne kann nach einem entkommenen Beutetier kurz innehalten. Ein Ork kann nach mehreren Feuerwänden eine andere freie Seite wählen. Ein Golem bleibt meist auf Kurs. Diese Reaktionen sind Möglichkeiten, keine vorgeschriebenen Abläufe.

### M13 · Beobachtung und Vergessen

[monsterMemory.js](../server/monsterMemory.js) verwaltet je Kreatur und aktuellem Ziel höchstens vier Zeitpunkte je Muster. Mindestens 2,4 Meter zusammenhängender Bewegung vom Monster weg zählen als Rückzug. Gemessen wird allein die Zielbewegung. Eine klare Umkehr zwischen zwei Bewegungen zählt als Finte. Nur wirksame, sichtbare Schadensflächen des Gegners am Standort oder auf dem direkten Weg zählen. Eine schwache Referenz auf die Fläche verhindert Mehrfachzählung desselben Zaubers. Der Einfluss sinkt nach zwölf Sekunden und endet nach zwanzig Sekunden. Bei einer Sichtlücke wird die Bewegungsvorhersage verworfen. Zielwechsel, Rückkehr, Tod und Abschalten verwerfen den Zustand. Es gibt keine Speicherung im Spielstand, kein Gedächtnis über Begegnungen hinweg und kein Nachtraining während des Kampfs.

### M14 · Reaktion auf die eigene Spielweise

[monsterAI.js](../server/monsterAI.js) verwendet die unveränderten geprüften Gewichte von M2 und S13. Die jüngste Erfahrung verschiebt erlaubte Aktionswerte und skaliert den bestehenden Vorhalt. Das Limit von einem Meter für Stufe eins und drei Metern darüber gilt weiterhin. Nach mindestens zwei getrennten Gefahrenflächen berücksichtigen umsichtigere Wesen Ausweichen stärker. Die bevorzugte Seite wechselt bei vergleichbar sicheren Auswegen. Die Flucht aus einem Hinterhalt kann eine Pause von höchstens 600 ms auslösen, frühestens nach sechs Sekunden erneut. Ein erreichbarer Schlag unterbricht das Warten. Schaden, Trefferchancen, Lebenspunkte, Tempo, Aggro und Warnzeiten bleiben unverändert.

### M15 · Variation und Lesbarkeit

Die Kreatur bekommt für eine Begegnung eine bevorzugte Seite. Die Position im Rudel hat Vorrang. Beim Vergleich ähnlicher Bewegungen wirkt eine kleine, von der Wendigkeit abhängige Abweichung von höchstens 0,07 Punkten je Aktion. Sie bleibt für 2,4 Sekunden stabil. Die bisherige Aktion erhält 0,024 Punkte für Kontinuität. Bei bereitstehendem Schlag, Deckung eines Verbündeten oder unmittelbarer Flächengefahr entfällt die Zufallskomponente der Bewertung. Kennung und Startzeit liefern reproduzierbare Varianten, ohne den Zufallsgenerator für Treffer oder Beute zu berühren.

### M16 · Abnahme und Betrieb

Fünf Prüffragen bleiben maßgeblich. Erkennt man die Art, reagiert sie auf die eigene Taktik, gibt es mehrere plausible Verläufe, wirken die Bewegungen flüssig und bleiben Flucht und Gegenmittel fair? Die Sichtprüfung in echten Kämpfen ergänzt die folgenden technischen Proben.

- `node tools/lernarena/beastBehavior.mjs MODELLVERZEICHNIS` vergleicht 39 Arten mit je 24 Kennungen in festen Planungssituationen. Nach einer Pause sind die letzten Schritte identisch. Nur die frühere Bewegung variiert. Bei 715 von 936 Fällen unterschied sich der Vorschlag oder Zielpunkt nach längerem Rückzug, bei 687 nach Finten. Alle 24 Wölfe passten sich an, die 168 Schwergewichte blieben gleich. Eine zweite getrennte Feuerwand änderte 109 Vorschläge oder Wege. Eine andere Begegnungszeit allein änderte in der Rückzugsprobe 35 Entscheidungen oder Wege. 73.008 Auswertungen ohne Modellfehler. Das sind geplante Bewegungen, die der Server noch auf Kollisionen prüft.
- `beastLoad.mjs` mit 100 aktiven Monstern und 1.200 Takten ergab 0,61 ms im 95. und 0,92 ms im 99. Perzentil für die Planung auf dem Arbeitsrechner.
- `beastTrial.mjs review` mit den gleichen synthetischen Starts und unverändertem S7 auf dem GPU-System. Die Homepage zeigt die Ergebnisse je Familie. Die ältere M2-Tabelle oben bleibt als Vergleich erhalten.

| Startlagen | Zahl | Spielersiege S13 → M2+ | Todesfälle S13 → M2+ |
| --- | ---: | ---: | ---: |
| Solo | 936 | 771 → 771 | 99 → 98 |
| Darunter bis Rang 30 | 311 | 230 → 231 | 54 → 53 |
| Viererteam | 936 | 812 → 812 | 210 → 204 |
| Weltbosse | 128 | 99 → 99 | 358 → 368 |
| Gesamt | 2.000 | 1.682 → 1.682 | 667 → 670 |

Die mittlere Dauer stieg von 9,09 auf 9,27 Sekunden. Bei Weltbossen und Wassergegnern die Todesfälle weiter beobachten. Der Betreiber hat den Einsatz in beiden Welten freigegeben. Seit 1.3.120 melden die private und die öffentliche Welt S7, S13 und M2+ als aktiv. 1.803 Tests und die private Spielprobe einschließlich Umschalten bestanden. Bei gültigen Modellen startet M2+ standardmäßig, eine gespeicherte Abschaltung bleibt erhalten. Unter **Weltverwaltung → Weltregeln** kann das Artverhalten separat abgeschaltet werden. Dann bleiben S7 und die bisherige S13-Verfolgung aktiv. Bei fehlendem oder ungültigem Zusatzmodell bleibt es automatisch bei dieser Kombination.
