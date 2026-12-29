# Die Kampf-KI von Eichenwacht

Technischer Entwurf und überprüfter Stand von Version 1.3.114 · 29. Dezember 2026

**Was passiert in einer Drittelsekunde Kampf?** In einem Versuch mit drei Wölfen weicht die Magierin zuerst zurück und wirkt Sternlanze. 300 Millisekunden später weicht sie weiter zurück, während ihre Waffe noch gesperrt ist. Nach 1,55 Sekunden bleibt sie stehen und wirft eine Feuerkugel. Hinter diesen drei Entscheidungen stecken acht künstliche Neuronen, zwei getrennte Auswahlen und die verbindlichen Regeln des Spiels.

Im Live-Spiel steuert die bisherige Regel-KI die Figuren. Mit Zustimmung liefert das Spiel Beispiele für die Entwicklung. Das hier beschriebene Netz steuert bislang nur eine Magierin in der isolierten Lernarena. Sämtliche Zahlen im Rechenbeispiel stammen aus einem simulierten Kampf.

[1 · Vorbild und Software](#1-vorbild-und-software) · [2 · Eingaben](#2-was-das-netz-sieht) · [3 · Rechenbeispiel](#3-wie-das-netz-entscheidet) · [4 · Trainingsmethoden](#4-wie-das-netz-lernt) · [5 · Zielarchitektur](#5-meine-bevorzugte-architektur-für-eichenwacht) · [6 · Nachprüfen](#6-die-entscheidung-nachprüfen)

## 1. Vorbild und Software

### Was wir von OpenAI Five übernehmen

Das Vorbild ist die Schleife aus **beobachten, handeln, Konsequenzen simulieren und verbessern**. Die Spiellogik kann den für eine Figur relevanten Teil der Welt direkt in Zahlen übersetzen. Ein trainiertes Modell berechnet daraus während des Spiels eine Handlung. Der wesentlich teurere Lernprozess kann unabhängig davon laufen.

| Frage | OpenAI Five im Forschungsbericht von 2019 | Eichenwacht in der Lernarena |
|---|---|---|
| Was sieht das Modell? | Strukturierte Spielinformationen aus Dota 2 | 14 Zahlen aus unseren Kampfregeln |
| Wie erinnert es sich? | Rekurrentes LSTM mit 4.096 Einheiten und eigenem Zustand pro Held | Kleine vollständig verbundene Schicht mit acht Einheiten. Jede Entscheidung beginnt ohne Gedächtnis. |
| Was entscheidet es? | Mehrere Ausgaben für Aktion und Parameter wie Ziel oder Position, zusätzlich eine Schätzung der erwarteten künftigen Belohnung | Eine relative Bewegung und eine Aktion. Das Labor legt Ziel und Blickrichtung fest. |
| Wie lernt es? | Spiele gegen andere Versionen des eigenen Verhaltens, sogenanntes Self-Play, und Proximal Policy Optimization (PPO) | Suche über Netzparameter gegen regelgesteuerte Gegner sowie überwachtes Lernen aus Beispielen |
| Was wird geteilt? | Fünf Helden verwenden Kopien derselben Netzparameter | Die beiden Ausgaben einer einzelnen Magierin teilen sich acht Zwischenwerte. Es gibt noch kein gelerntes Teamspiel. |

Quelle für den Vergleich ist [OpenAI, *Dota 2 with Large Scale Deep Reinforcement Learning*, Abschnitt 2 und Anhang H](https://arxiv.org/abs/1912.06680). Der [frühere OpenAI-Five-Beitrag von 2018](https://openai.com/index/openai-five/) beschreibt eine kleinere Ausbaustufe mit 1.024 LSTM-Einheiten. Daher findet man beide Zahlen. OpenAI Five dient als Forschungsbeispiel. Eichenwacht verwendet eigenen Code und eigene Gewichte.

### Welche Bibliotheken sind tatsächlich im Einsatz?

| Aufgabe | Eingesetzte Technik | Einstieg in den Code |
|---|---|---|
| Simulation | Node.js ab 22, JavaScript-ES-Module, echte Spielinstanz ohne Renderer, eigener Zufallsgenerator für reproduzierbare Starts | [arena.mjs](../tools/lernarena/arena.mjs), [Game](../server/game.js), [world.js](../client/world.js) |
| Merkmale und erlaubte Aktionen | Gemeinsame Funktionen für Spiel und Labor, Abstände, Ränge, Reichweiten, Kosten und Vorräte | [combatObservation.js](../server/combatObservation.js), [combat.js](../client/combat.js) |
| Neuronales Netz | Eigene Implementierung mit JavaScript-Arrays, Schleifen und `Math.tanh`. Für das Training zusätzlich `Math.exp` und explizite Rückwärtsrechnung | [net.mjs](../tools/lernarena/net.mjs) |
| Suche und Statistik | Eigene Cross-Entropy Method, Zufallsstichproben, paarweise Vergleiche und Bootstrap | [experiment.mjs](../tools/lernarena/experiment.mjs), [monitor.mjs](../tools/lernarena/monitor.mjs), [alerts.mjs](../tools/lernarena/alerts.mjs) |
| Freiwillige Beispiele | Node-Standardmodule `node:fs` und `node:crypto`, interne Übergabe über SSH und eine Pipe | [learning.js](../server/learning.js), [samples.mjs](../tools/lernarena/samples.mjs), [learn.mjs](../tools/lernarena/learn.mjs) |
| Wiedergabe und Tests | Lokales HTML, Canvas, optional `node:http`, Tests mit `node:test` und `node:assert/strict` | [Studio](../tools/lernarena/studio.mjs), [Netztests](../tests/agents.test.js), [Erfassungstests](../tests/learning.test.js) |
| Gespräche und Absprachen | Separater, konfigurierbarer Sprachmodelldienst über eine mit Chat Completions kompatible HTTP-Schnittstelle | [model.js](../server/model.js), [agentChat.js](../server/agentChat.js), [agentReply.js](../server/agentReply.js) |

Die Kampfberechnung läuft lokal auf der CPU. Mit 237 Parametern sind Vorwärtsrechnung und Training direkt lesbar. Für diesen Versuch gibt es keine Abhängigkeit von PyTorch, TensorFlow, ONNX Runtime, einem GPU-Dienst oder einer externen Modell-API. Auch bei einer späteren Umstellung der Trainingssoftware soll der Server seine Kampfentscheidungen lokal treffen.

## 2. Was das Netz sieht

Eine Beobachtung besteht aus einem Zahlenvektor `x` und einer Aktionsmaske `mask`. Die Tabelle verwendet die **nullbasierten Indizes aus dem Code**. Die rechte Spalte zeigt den ersten Entscheidungspunkt des Beispiels bei 50 ms.

| Index | Bedeutung | Berechnung | Beispiel |
|---|---|---|---:|
| 0 | Eigenes Leben | LP / maximale LP | 0,90 |
| 1 | Eigenes Mana | MP / maximale MP | 0,54 |
| 2 | Leben des Ziels | Ziel-LP / maximale Ziel-LP | 1,00 |
| 3 | Entfernung | Meter / 20, höchstens 1 | 0,328 |
| 4 | Gegnerzahl | Anzahl / 3, höchstens 1 | 1,00 |
| 5 | Ziel verlangsamt | 1 solange der Effekt aktiv ist, sonst 0 | 0 |
| 6 | Eigene Aktionspause | Restzeit in ms / 1.600, begrenzt auf 0 bis 1 | 0 |
| 7 | Stabangriff möglich | Aktionsmaske 1 | 1 |
| 8 | Feuerkugel möglich | Aktionsmaske 2 | 1 |
| 9 | Frostlanze möglich | Aktionsmaske 3 | 1 |
| 10 | Selbstheilung möglich | Aktionsmaske 4 | 1 |
| 11 | Sternlanze möglich | Aktionsmaske 5 | 1 |
| 12 | Eisblüte möglich | Aktionsmaske 6 | 1 |
| 13 | Supernova möglich | Aktionsmaske 7 | 0 |

Die erste Beobachtung beschreibt 90 von 100 LP, 54 von 100 MP und drei lebende Wölfe. Das nächste Tier steht rund 6,56 m entfernt und hat 73 von 73 LP. Die Zahl 1 bei der Gegnerzahl könnte in einer größeren Begegnung auch vier oder zehn Gegner bedeuten. Die Normierung verliert bewusst Details.

**Warum die Verfügbarkeit zweimal vorkommt.** Die letzten sieben Werte lassen das Netz seine Bewegung an den verfügbaren Aktionen ausrichten. Zusätzlich schließt die Maske gesperrte Aktionen bei der Auswahl zuverlässig aus. Warten hat den Index 0, ist stets erlaubt und braucht keinen eigenen Eingang. Die Maske enthält acht Wahrheitswerte. Sie erweitert die Eingabeschicht also nicht um weitere acht Merkmale.

Die Vorprüfung betrachtet je nach Aktion unter anderem Aktionspause, Reichweite, Mana, Rang, Eintrag im Zauberbuch, Vorräte, Abklingzeit und fehlendes Leben. Die Spielregeln prüfen bei Ausführung erneut, ob die Aktion in der Welt zulässig ist.

**Wo Simulation und Vormachen voneinander abweichen.** Im Labor zählt die Umgebung alle lebenden Szenariogegner und wählt den nächsten aus. Bei freiwilligen Spielbeispielen zählen das tatsächliche Monsterziel und die angreifenden Monster auf derselben Ebene mit freier Schussbahn bis 20 m. Bei Bewegung oder Selbstheilung dient der nächste passende Angreifer als Bezug. Spielbeispiele werden auf Hundertstel gerundet. Das Labor rechnet intern ungerundet. Beim Vergleich müssen wir diese Unterschiede berücksichtigen.

**Was heute fehlt.** Die Eingabe verrät weder die Gegnerart noch die absolute LP-Zahl, den Blickwinkel, die Position eines zweiten Wolfs, den Weg hinter der Figur, eine Feuerwand oder das Leben eines Verbündeten. Das Netz kann einen gesunden Champion und einen gesunden Wolf bei sonst gleichen Werten nicht auseinanderhalten. Ein Schritt nach links kann in einer Situation perfekt und in einer anderen gefährlich sein. Ohne ein Merkmal für diese Gefahr kann das Netz den Unterschied nicht lernen.

## 3. Wie das Netz entscheidet

![Rechenschritte des Kampfnetzes bei 1,55 Sekunden](lernarena-netz.svg)

Das Modell ist ein kleines **mehrschichtiges Perzeptron** (MLP). Jede der acht Einheiten der verborgenen Schicht kombiniert alle 14 Eingaben mit eigenen Gewichten. Ein zusätzlicher gelernter Grundwert heißt Bias. Der hyperbolische Tangens begrenzt die Zwischenwerte auf den Bereich von −1 bis +1. Aus diesen acht Zahlen berechnet eine lineare Schicht 13 Bewertungen, auch Logits genannt. Im Code wird sie anschließend in zwei Gruppen geteilt.

| Rechnung | Gewichte | Bias | Summe |
|---|---:|---:|---:|
| 14 Eingaben → 8 Zwischenwerte | 112 | 8 | 120 |
| 8 Zwischenwerte → 5 Bewegungen | 40 | 5 | 45 |
| 8 Zwischenwerte → 8 Aktionen | 64 | 8 | 72 |
| **Gesamt** | **216** | **21** | **237** |

```text
h = tanh(W₁ · x + b₁)                8 Zwischenwerte
y = W₂ · h + b₂                      13 Bewertungen
move   = argmax(y[0..4])              höchste Bewegungsbewertung
action = argmax(y[5..12] mit Maske)   höchste erlaubte Aktionsbewertung
```

Die Gewichte liegen hintereinander in einem Array, der Bias jeweils am Ende einer Zeile. Die Zwischenwerte sind gelernte Kombinationen. Wir können daraus keine fest beschrifteten Neuronen für „Angst“ oder „Mut“ ablesen. Die Bewertungen sind relative Zahlen innerhalb einer Gruppe. Ein Wert von 1,697 ist weder eine Wahrscheinlichkeit noch ein Schadenswert.

### Ein echter Entscheidungswechsel

Nach 1,55 Sekunden leben noch zwei der drei Wölfe. Die Magierin hat rund 92 % Leben, 42 % Mana und wieder Handlungsfreiheit. Der letzte Einsatz der Sternlanze wirkt noch auf ihre Verfügbarkeit. Die folgenden Werte sind auf drei Nachkommastellen gerundet.

```text
x    = [0.924, 0.420, 1, 0.363, 0.667, 0, 0, 1, 1, 1, 1, 0, 1, 0]
mask = [true, true, true, true, true, false, true, false]
h    = [0.498, 0.032, -0.445, 0.637, -0.528, 0.833, 0.985, -0.991]
```

| Index je Gruppe | Bewegung | Wert | Aktion | Rohwert | Auswahl |
|---:|---|---:|---|---:|---|
| 0 | **Halten** | **1,274** | Warten | −0,831 | erlaubt |
| 1 | Zurück | 1,213 | Stab | 0,197 | erlaubt |
| 2 | Links | −0,180 | **Feuerkugel** | **0,562** | **gewählt** |
| 3 | Rechts | 0,281 | Frostlanze | 0,276 | erlaubt |
| 4 | Vor | −0,195 | Selbstheilung | −0,958 | erlaubt |
| 5 | | | Sternlanze | 1,697 | gesperrt |
| 6 | | | Eisblüte | −1,578 | erlaubt |
| 7 | | | Supernova | −1,094 | gesperrt |

Die Maske setzt die Werte gesperrter Aktionen für die Auswahl auf minus unendlich. Die Sternlanze scheidet damit aus. Unter den verbleibenden Aktionen gewinnt die Feuerkugel. Bei Gleichstand gewinnt der erste Index. `controller()` gibt **`{ move: 0, action: 2 }`** zurück. Die Arena richtet die Figur auf den nächsten Gegner aus und übergibt einen Bewegungsbefehl ohne Laufrichtung sowie den Zauber `fire` an `Game.handle()`. Treffer, Kosten und Schaden bestimmt das Spiel.

| Zeit im selben Kampf | Bewegung | Aktion | Beobachtung |
|---|---|---|---|
| 0,05 s | Zurück | Sternlanze | Drei gesunde Wölfe, Sternlanze verfügbar |
| 0,35 s | Zurück | Warten | Alle sieben aktiven Optionen gesperrt. Bewegung bleibt möglich. |
| 1,55 s | Halten | Feuerkugel | Zwei Wölfe, Sternlanze weiterhin gesperrt |
| 2,15 s | Zurück | Frostlanze | Das aktuelle Ziel hat noch rund 12 % Leben. |

Der Versuch endet nach 6,9 Sekunden mit einem Sieg und ohne gemessenen Lebensverlust. Das ist eine einzelne nachvollziehbare Entscheidungskette. Für die Stärke zählen die [Vergleiche über viele Starts](LERNARENA.md#zweite-versuchsreihe--29-dezember-2026).

## 4. Wie das Netz lernt

### A · Durch Ausprobieren ganzer Kämpfe

Die [Cross-Entropy Method im Experiment](../tools/lernarena/experiment.mjs) ist eine gradientenfreie Suche nach guten Netzparametern. Die Simulation bewertet den gesamten Kampf. Sie braucht keine vorgegebene richtige Aktion für jeden Moment.

1. Ausgangspunkt sind 237 Parameter. Pro Parameter gibt es einen Mittelwert und eine Streuung. Die Streuung startet bei 0,38 oder bei 0,12 nach einer vorgelagerten Nachahmung.
2. Pro Generation entstehen 20 Varianten durch normalverteilte Änderungen. Alle spielen dieselben fünf Startlagen. So kann eine Variante nicht allein durch leichtere Gegner gewinnen.
3. Der Mittelwert der fünf Kampfwertungen bestimmt die Rangfolge. Die besten fünf Varianten verschieben den Mittelpunkt der Suche zu 70 % in Richtung ihres Mittelwerts. Die Streuung wird ebenfalls angepasst und bleibt mindestens 0,055.
4. Der neue Mittelpunkt und der beste Kandidat treten auf 16 separaten Auswahlfällen an. Nur eine Verbesserung ersetzt den bisher besten Stand. Diese Fälle beeinflussen die Auswahl und sind daher keine unabhängige Abschlussprüfung.
5. 100 Generationen ergeben 10.000 Trainingskämpfe mit 500 Startfällen. Zusätzliche Auswahlkämpfe und abschließende Prüfungen werden getrennt gezählt.

```text
Punkte = 300 bei Sieg, −100 bei Tod, sonst 0
       + 100 × abgebauter Anteil des gesamten Gegnerlebens
       − 1,6 × verlorene LP − 3 × Sekunden − 0,18 × verbrauchtes Mana
```

LP- und Manaabnahmen werden schrittweise nach Regeneration summiert. Im Beispiel ergeben sich 300 + 100 − 3 × 6,9 − 0,18 × 55,46 = **369,3172 Punkte**. Die Wertung belohnt bisher weder gerettete Verbündete noch einen sinnvollen Rückzug. Ein lange aussichtsloser Kampf kann schlechter abschneiden als ein früher Tod. Deshalb braucht jede weitere Rolle ein passendes Erfolgskriterium.

### B · Durch Abschauen menschlicher Entscheidungen

Bei der **Verhaltensnachahmung** (Behavior Cloning) gibt ein Beispiel die gewünschte Bewegung und gegebenenfalls die Aktion vor. Für jede Gruppe rechnet `imitate()` die Bewertungen mit Softmax in Wahrscheinlichkeiten um. Die Kreuzentropie misst den Fehler gegenüber der vorgeführten Wahl. Backpropagation berechnet den Einfluss jedes Parameters auf den Fehler. Ein stochastischer Gradientenabstieg aktualisiert die Gewichte nach jedem Beispiel. Die Lernrate ist `0.05 / (1 + Epoche / 5)`, beginnend mit Epoche 0.

Hier ist eine wichtige Feinheit. **`action: null` bedeutet „nur die Bewegung ist bekannt“.** Der direkte Fehler für den Aktionsausgang ist dann null. **`action: 0` bedeutet „bewusst warten“.** Diese Unterscheidung verhindert, dass jede Bewegung während einer Aktionspause als freiwilliges Nichtstun gelernt wird. Über die gemeinsame Zwischenschicht können Bewegungsbeispiele trotzdem spätere Aktionsbewertungen beeinflussen.

Der [private Vergleich](../tools/lernarena/learn.mjs) trainiert einmal zwölf Durchgänge auf einem zufällig initialisierten Netz und einmal drei Durchgänge auf dem vortrainierten Simulationsnetz. Als Gegenproben dienen die heutige KI, das untrainierte Netz und die reine Simulation. Ab 20 Aktionsbeispielen kann der Vergleich laufen. Ob Menschen die KI tatsächlich verbessern, muss anhand unbekannter Kämpfe geprüft werden. Der Weg der Beispiele und der Widerruf sind in der [Betriebsdokumentation](LERNARENA.md#technische-architektur) beschrieben.

Die beiden Verfahren tragen ähnlich klingende Namen. Bei A wählen gute **Kampfergebnisse** die nächste Generation aus. Bei B korrigieren vorgeführte **Einzelentscheidungen** die Gewichte über den Fehlergradienten.

## 5. Meine bevorzugte Architektur für Eichenwacht

**Eine Figur, mehrere Entscheidungsebenen.** Ein Team kann sich vor einem Kampf minutenlang über Rollen unterhalten. Im Kampf muss dieselbe Figur innerhalb eines Bruchteils einer Sekunde auf einen Angriff reagieren. Dafür braucht jede Ebene eigene Informationen, einen passenden Takt und klare Grenzen. Dieses Kapitel beschreibt das Zielbild und ordnet ihm die vorhandenen Bausteine zu.

| Ebene | Verantwortlich für | Wann sie arbeitet | Stand |
|---|---|---|---|
| 1 · Persönlichkeit und Gedächtnis | Vorlieben, Beziehungen, Erfahrungen nach Niederlagen, längerfristige Ziele | Bei Erlebnissen und Planwechseln | Im Spiel vorhanden, u. a. [Ziele](../server/agentGoals.js), [Beziehungen](../server/agentBonds.js) und [Niederlagen](../server/agentDefeat.js) |
| 2 · Sprache und Planung | Freie Unterhaltung, Absichten, Rollen, Treffpunkte und Vorschläge | Asynchron bei Nachrichten oder anstehenden Plänen | [Absprachen](../server/agentAgreements.js) und [Planung](../server/autonomy.js) im Spiel. Ein Reflex wartet auf keine Textantwort. |
| 3 · Taktik und Navigation | Bedrohungen gewichten, Ziel halten, Verbündete schützen, Stellung und Rückzug wählen | Im regulären Entscheidungszyklus meist alle 300 ms, Wegverfolgung auch dazwischen | [Entscheidungen](../server/decisions.js), [Taktik](../server/agentTactics.js), [Gefahren](../server/agentEvasion.js) und [Wege](../server/navigation.js) im Spiel |
| 4 · Lokale Kampfentscheidung | Aus dem aktuellen Zustand eine kurze Bewegung und eine Aktion vorschlagen | Im Labor alle 300 ms, zusätzlich 100 ms im Vergleich | Das beschriebene Netz läuft nur in der Arena. Eine Anbindung an die Taktik ist geplant. |
| 5 · Spielregeln und Ausführung | Kosten, Sicht, Reichweite, Blickrichtung, Wegfreiheit, Abklingzeiten, Treffer und Folgen | Bei Befehlen und im Welttakt von nominell 50 ms | [Server](../server/main.js), [Spielregeln](../server/game.js) und [Waffenkampf](../server/combat.js) in Spiel und Simulation |
| 6 · Lernen und Kontrolle | Freigegebene Beispiele, Training, Vergleiche, Grenzen und Rücknahme | Außerhalb der Spielschleife | Beispiele im Spiel, manuelle Laborläufe und Warnungen vorhanden. Automatische Trainingsserien und Modellfreigaben sind offen. |

### Ein Teamkampf im Zielbild

Eine Spielerin sagt im Teamchat „Ich übernehme den Troll, bleib hinter mir und heile mich.“ Die angesprochene KI kann zusagen oder einen anderen Plan vorschlagen. Nach der Zusage bleibt die Rolle als Abmachung erhalten. Die Taktik prüft, wer tatsächlich Schaden bekommt, wer erreichbar ist und ob der Standort hinter der Front sicher bleibt.

Taucht eine Feuerfläche auf, muss die Figur sofort einen begehbaren Ausweg finden. Die Taktik gibt für den nächsten Schritt zulässige Wege und ein priorisiertes Ziel vor. Das künftige lokale Modell bewertet kurze Bewegungen und passende Aktionen innerhalb dieser Grenzen. Der Server kann einen inzwischen ungültigen Befehl ablehnen. Beim nächsten Schritt wird die aktuelle Situation neu bewertet.

**Was davon erst entwickelt werden muss.** Die heutige Regel-KI kann schon mit Rollen und Gefahren umgehen. Das aktuelle Labornetz kann nur sich selbst heilen und wird auf den nächsten Gegner ausgerichtet. Für die Kombination müssen wir unter anderem das Unterstützungsziel, dessen Gefährdung, die voraussichtliche Wirkzeit und sichere Bewegungsrichtungen abbilden. Die Aufgabe „Heiler“ allein verrät dem Netz noch nicht, wer gerade Hilfe braucht.

### Wie wir das Netz sinnvoll erweitern

| Nächste Frage | Benötigte zusätzliche Beobachtung | Prüfung im Labor |
|---|---|---|
| Kommt der Gegner näher? | Änderung der Entfernung über die letzten Schritte, letzte Bewegung, eigene Geschwindigkeit | Gleiche Entfernung einmal bei Annäherung und einmal bei Flucht |
| Ist Rückwärtslaufen sicher? | Freier Weg und drohender Flächenschaden je Richtung, Zeit bis zum Einschlag | Mauer im Rücken, Feuer links, sicherer Ausweg rechts |
| Ist der Gegner zu stark? | Gegnerklasse, relative Stärke, eingehender Schaden und verfügbare Reserven | Wolf und Champion mit identischen LP-Prozenten, Rückzug als legitimes Ergebnis |
| Wen muss ich schützen? | Zugewiesene Rolle, sichtbares Ziel, Lebensanteil und Bedrohung wichtiger Teammitglieder | Zwei Magier mit unterschiedlichem Auftrag, verwundeter Tank und unterbrochene Sichtlinie |
| Wann darf ein Rudel helfen? | Wahrnehmung, Abstand zur Gruppe und zum Revier, erreichbare Wege | Flucht muss möglich bleiben. Monster bekommen eigene Ziele und eigene Schwierigkeitsgrenzen. |

Zuerst sollten wir für diese Fragen gezielt Merkmale und Gegenproben hinzufügen. Reicht eine kurze Historie nicht aus, lässt sich ein kleines rekurrentes Netz mit Gedächtnis gegen das heutige MLP testen. Erst bei wirklich wechselseitigem Lernen wäre Self-Play sinnvoll. Ein Modell gegen drei fest programmierte Wölfe ist weiterhin ein Test gegen eine feste Gegenseite.

### Wer entscheidet bei einem Konflikt?

1. **Spielregeln haben Vorrang.** Das Netz darf weder Ressourcen erzeugen noch Treffer direkt setzen. Es darf keine unsichtbaren Gegner oder zukünftigen Zufallsereignisse als Eingaben bekommen.
2. **Die Taktik setzt den Rahmen.** Sie bestimmt das Ziel und kann gefährliche Bewegungen sperren oder einen Rückzug anordnen. Das Netz bewertet die verbleibenden Möglichkeiten. Eine Bewegungsmaske gehört zum Entwurf. Heute existiert nur die Aktionsmaske.
3. **Pro Schritt gibt es eine ausführende Steuerung.** Zuerst würde das Netz nur mitrechnen. Die bisherige KI handelt weiter. Bei einer späteren Freigabe müssen fehlende, verspätete oder ungültige Ausgaben zur Regelsteuerung zurückführen. Es darf keine doppelte Aktion oder doppelte Zahlung geben.
4. **Neue Gewichte bleiben prüfpflichtig.** Eine bessere Siegquote kann schlechteres Spiel bedeuten. Wir vergleichen nach Rolle, Gegnerart und Erfahrungsstufe unter anderem Reaktionszeit, Rettungen, Fluchtchancen und Ressourcenverbrauch. Trainingsläufe dürfen regelmäßig stattfinden, eine Übernahme in die Welt braucht eine eigene Entscheidung.

Die bisherigen Ergebnisse sprechen für diese Trennung. Bei 100 neuen Rudelstarts gewinnt die Regel-KI 50-mal, eine feste Eröffnung schon 80-mal und die drei trainierten Varianten 91- bis 99-mal. Gegen den Champion gibt es keinen Sieg. Weder der schnellere Takt noch die Erhöhung auf 10.000 Trainingskämpfe bringt durchgehend bessere Ergebnisse. Für den nächsten Versuch sind vielfältigere Prüffälle und aussagekräftigere Eingaben wichtiger.

## 6. Die Entscheidung nachprüfen

Der gezeigte Kampf stammt aus dem reinen Simulationslauf 4, intern `RUN=3`, Variante B, Rudelfall 900000, Startwert 2525845920. Das gespeicherte Netz liegt lokal im ignorierten Verzeichnis. Falls es fehlt, erzeugt `RUN=3 node tools/lernarena/experiment.mjs 100` einen neuen Trainingslauf und überschreibt die entsprechenden lokalen Versuchsdateien. Der folgende Aufruf liest nur das vorhandene Simulationsnetz und verwendet dieselbe Entscheidungsfunktion wie der Vergleich.

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { arena, moves, actions } from './tools/lernarena/arena.mjs'
import { controller } from './tools/lernarena/net.mjs'

const { weights } = JSON.parse(readFileSync('.private/lernarena/run3/netz-10000.json'))
const choose = controller(weights)
const match = arena(2525845920, 'pack', 'B', input => {
  const decision = choose(input)
  const t = match.frame().t
  if ([50, 350, 1550, 2150].includes(t)) {
    console.log(t, input.x, input.mask, moves[decision.move], actions[decision.action])
  }
  return decision
})
while (!match.done) match.step()
console.log(match.result())
JS
```

[Zurück zu den Versuchen, dem Datenschutz und den offenen Schritten](LERNARENA.md)
