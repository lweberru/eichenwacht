# Die Kampf-KI von Eichenwacht

**Ergänzung zum Lernverfahren vom 29. Dezember 2026.** Der [private Paarvergleich](KAMPFMODELLE.md#gemeinsames-lernen-im-privaten-labor) baut auf dem synthetischen Spielernetz mit 140 Eingaben auf. Das GPU-Labor liefert den gemeinsamen Ausgangspunkt. Die CPU prüft einzelne Entscheidungen in wiederholbaren Kämpfen und trainiert im Arbeitsspeicher zwei Kopien mit denselben simulierten Beobachtungen. Die frühere direkte Nachahmung weiter unten dokumentiert den historischen Versuchsaufbau.

**Spielbetrieb ab 1.3.118** · [Freigabe und Rückschalter](LERNARENA.md#freigegebener-kampfmodus-ab-13118). Die Spielwelt nutzt zwei feste, synthetisch trainierte Modelle auf der CPU. Beide werden einmal beim Start neben dem Spielstand geladen und vor der Aktivierung geprüft. Weitere Versuche im GPU-Labor haben keinen direkten Schreibzugriff auf diese Modelle.

- [KI-Abenteurer](../server/decisions.js) wählen das Ziel und prüfen Annäherung und Sicht. [Serie 7](../server/combatAI.js) verarbeitet 140 Werte mit 24 tanh-Neuronen. Bei 4.609 Gewichten einschließlich Bias ergeben sich fünf Bewegungswerte und 44 Aktionswerte. Die größte zulässige Ausgabe je Gruppe bestimmt den Vorschlag. Der Server prüft jeden Befehl über die gewöhnliche Spielsteuerung.
- [Serie 13](../server/combatModels.js) verwendet eine GRU mit zwölf Zustandswerten je Verfolger und Ziel. Vier Eingaben beschreiben die beiden letzten beobachteten Verschiebungen in der Ebene. Zwei Ausgaben verschieben das Laufziel eines geeigneten Monsters um maximal drei Meter. Bei fehlender Sicht wird der Verlauf verworfen.
- Der gemeinsame Schalter unter **Weltverwaltung → Weltregeln → Kampf-KI** wirkt im laufenden Betrieb. Er setzt Verlauf und Entscheidungszähler zurück. Die Welt speichert die Auswahl unabhängig von der privaten Spielprobe.

**Entwicklungsstand 1.3.115** · [Kapitel 7](#7-drei-klassen-und-das-gpu-system) erklärt die erweiterte Lernarena mit 132 Eingaben, 48 Ausgaben und dem gemessenen CPU/GPU-Vergleich. [Kleine Infrastrukturübersicht](lernarena-infrastruktur.svg)

Die Kapitel 1 bis 6 dokumentieren das erste Modell von 1.3.114 und die ursprüngliche Zielarchitektur. Das Zahlenbeispiel gilt nur für diese erste Version.

**Was passiert in einer Drittelsekunde Kampf?** In einem Versuch mit drei Wölfen weicht die Magierin zuerst zurück und wirkt Sternlanze. 300 Millisekunden später weicht sie weiter zurück, während ihre Waffe noch gesperrt ist. Nach 1,55 Sekunden bleibt sie stehen und wirft eine Feuerkugel. Hinter diesen drei Entscheidungen stecken acht künstliche Neuronen, zwei getrennte Auswahlen und die verbindlichen Regeln des Spiels.

Beim ersten Versuch steuerte die Regel-KI die Figuren im Live-Spiel. Mit Zustimmung liefert das Spiel Beispiele für die Entwicklung. Das erste Netz steuerte nur eine Magierin in der isolierten Lernarena. Sämtliche Zahlen im Rechenbeispiel stammen aus einem simulierten Kampf.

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
| 4 · Lokale Kampfentscheidung | Aus dem aktuellen Zustand eine kurze Bewegung und eine Aktion vorschlagen | Im Labor alle 300 ms, zusätzlich 100 ms im Vergleich | Das erste Netz lief nur in der Arena. Seit 1.3.118 sind die freigegebenen Nachfolger in die Taktik eingebunden. |
| 5 · Spielregeln und Ausführung | Kosten, Sicht, Reichweite, Blickrichtung, Wegfreiheit, Abklingzeiten, Treffer und Folgen | Bei Befehlen und im Welttakt von nominell 50 ms | [Server](../server/main.js), [Spielregeln](../server/game.js) und [Waffenkampf](../server/combat.js) in Spiel und Simulation |
| 6 · Lernen und Kontrolle | Freigegebene Beispiele, Training, Vergleiche, Grenzen und Rücknahme | Außerhalb der Spielschleife | Automatisches GPU-Labor mit Berichten und Kandidatenwahl. Keine automatische Freigabe für den Spielbetrieb. |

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

## 7. Drei Klassen und das GPU-System

Stand der Entwicklung vom 29. Dezember 2026 für 1.3.115. Die technische Frage lautet jetzt, wie gut ein gemeinsames Netz eine vorgegebene Rolle mit wechselnden Mitteln ausfüllt. Der Versuch verwendet die Spielregeln des Servers in isolierten Welten. Die bisherige Live-KI bleibt unverändert.

![Verteilung der Spielsimulation, des Lernens und der Prüfung auf CPU und GPU](lernarena-infrastruktur.svg)

### Was genau berechnen wir?

Ein Beispiel ist eine Magierin, die für die Heilung zuständig ist. Sie sieht den angegriffenen Krieger in sieben Metern Entfernung. Der Krieger hat nur noch ein Drittel seiner Lebenspunkte. Sie kennt Heilung und Mondschutz, hat aber das letzte Kraut für Heilung verbraucht. Im Eingang bleibt „Heilung gelernt“ gesetzt. Die Materialreserve dieser Fähigkeit fällt auf null. Die Maske sperrt die Selbst- und Teamvariante der Heilung. Ist der Krieger bereits geschützt, darf der Schild auf ihm ebenfalls nicht erneut ausgelöst werden. Ein anderes erreichbares Teammitglied ohne Schild kann weiterhin infrage kommen. Das Netz bewertet die verbleibenden Möglichkeiten. Die Spielregeln prüfen den Vorschlag bei der Ausführung erneut.

Die Taktik wählt im Versuch den nächsten Gegner und für Hilfe grundsätzlich ein erreichbares Teammitglied mit niedrigem Lebensanteil. Ein Mensch kann beim Vormachen ein anderes gültiges Teammitglied wählen. Die Probe behält dann den Hilfsbedarf dieses Ziels. Weder Namen noch Ziel-IDs oder Ortskoordinaten gelangen in das Beispiel. Das Netz lernt die Art der Hilfe. Eine freie Wahl zwischen mehreren Verletzten muss separat geprüft werden.

### Eingaben von lernarena-2

Die Zahlen sind nullbasiert. [battleObservation.js](../server/battleObservation.js) begrenzt die Werte auf 0 bis 1 und rundet auf Hundertstel.

| Index | Bedeutung |
| --- | --- |
| 0–4 | Eigene Anteile an Leben, Mana und Ausdauer, Lebensanteil des Gegners, Distanz relativ zu 34 m |
| 5–9 | Gegnerzahl bis fünf, Verlangsamung des Gegners, Aktionspause bis 1,6 s, Waffenrang, Elitegegner |
| 10–15 | Weitere erreichbare Teammitglieder bis drei, Leben, Schild und Lebensstrom beim Hilfsziel, eigener Schild, Kontrollverlust oder Stille |
| 16–23 | Eine aktive Waffenart aus Klinge, Axt, Streitkolben, Fechtwaffe, Fäuste, Bogen, Armbrust und Stab |
| 24–26 | Vereinbarte Rolle als Tank, Schaden oder Heilung. Unvergeben ergibt drei Nullen |
| 27–51 | 25 erlernte Einträge des aktiven Buchs |
| 52–76 | Material für jeweils null bis fünf Anwendungen. Die knappste Zutat bestimmt die Zahl. Mana, Ausdauer und Pausen wirken zusätzlich in der Maske |
| 77–86 | Maximales Leben und Mana, Waffenschaden, Rüstung, Fernkampf des Gegners, Schlagstärke, logarithmisches Maximalleben des Gegners, sein Fokus auf die Figur, eigener Lebensstrom, Dunkelheit |
| 87–89 | Nur in den Laboraufgaben vorgegebene Absicht für Heimkehr, Verstärkung oder Tarnung. In normalen Kämpfen und Spielproben immer null |
| 90–131 | 42 Verfügbarkeiten neben der stets erlaubten Warteoption |

### Ausgaben und Bezahlung

Ein Netz mit **132 Eingaben, 24 tanh-Neuronen und 48 Ausgaben** hat einschließlich der Konstanten 4.392 Parameter. Die ersten fünf Ausgaben wählen Halten, Zurück, Links, Rechts oder Vor. Die anderen 43 bewerten die folgenden Alternativen. Der Waffenmodus gibt jedem wiederverwendeten Platz seine Bedeutung.

| Aktionsindex | Befehl |
| --- | --- |
| 0–4 | Warten, Standardangriff und drei Waffenmanöver |
| 5–29 | Einträge 1 bis 25 aus dem Krieger-, Jäger- oder Magierbuch. Reihenfolge in `books` |
| 30–32 | Heilung, Lebensstrom und Mondschutz auf einem Teammitglied. Die Buchplätze bleiben für Selbsthilfe |
| 33–34 | Willenskraft und Sprung |
| 35–42 | Heil-, Mana-, Ausdauertrank, dann die fünf weiteren Elixiere gemäß `drinks` |

Das Modell sieht 25 Buchplätze gleichzeitig. Eine Figur kann mit einem Bogen keine Stabmagie wählen. Die Maske prüft unter anderem Buch, Rang, Verbrauchsmaterial, Abklingzeit, Zustand, Ziel und Reichweite. Für Kampfkünste teilen sich Maske und Spiel die Prüfungen aus [martial.js](../server/martial.js). Eine vorbereitete Aktion liefert erst bei der ersten Zahlung ein Beispiel. Unterbrechungen davor entfallen. Eine Salve erzeugt eine Entscheidung. Ein bezahlter Fehlschuss bleibt ein gültiger Versuch. Die Maske ist eine Momentaufnahme. Der Server darf später etwa bei Zielverlust abbrechen.

### Training und Infrastruktur

1. **CPU auf dem GPU-System.** Acht Node.js-Prozesse simulieren je einen Teil der Starts. Pro 50 ms Spielzeit läuft ein normaler Tick. Eine freie Figur entscheidet alle 300 ms. Ein künstlicher Lehrer setzt rollenabhängige Prioritäten und probiert an Trainingsstarts gelegentlich andere zulässige Aktionen aus. In der Prüfung entfällt die Zufallsauswahl.
2. **GPU auf demselben System.** [accelerator.py](../tools/lernarena/accelerator.py) nutzt PyTorch 2.6.0 mit CUDA 12.4. Eine NVIDIA L40S verarbeitet die Beispiele als Float32. Ein Paket umfasst bis zu 1.024 Entscheidungen. Zwei Kreuzentropieverluste für Bewegung und Aktion werden addiert. Gesperrte Aktionswerte erhalten vor der Berechnung minus unendlich. Adam optimiert 24 Epochen mit Lernrate 0,006. Dies ist überwachtes Nachahmungslernen. Die Siege verändern die Gewichte in diesem Versuch nicht unmittelbar.
3. **CPU auf demselben System.** Der Export schreibt die Gewichte zeilenweise mit dem Bias am Zeilenende. [net.mjs](../tools/lernarena/net.mjs) berechnet daraus Vorschläge für neue Kämpfe. Die Vergleichsgruppe nutzt den künstlichen Lehrer. Die Produktions-KI war kein Teilnehmer dieses Vergleichs.
4. **Entwicklungsrechner.** Er startet den Lauf und übernimmt nur Messwerte und synthetische Gewichte zur Prüfung. Der GPU-Versuch hat keinen Zugriff auf die laufende Welt nötig. Nach dem ersten Vergleich wurde aus dem temporären Aufbau eine dauerhafte Installation auf dem GPU-System. Dort bleiben die benötigten Simulationsmodule, Modellgewichte und Messwerte für weitere Läufe erhalten. Die Freigabe zur Sammlung von Spielerbeispielen ist davon getrennt.

### Messung und Grenzen

Der abschließende Lauf nutzte **10.000 Kämpfe und 5.000 kurze Aufträge**. Es entstanden 512.970 Entscheidungen. Für den Leistungsvergleich trainierten vier CPU-Threads und die GPU nacheinander dasselbe Netz mit gleicher Initialisierung und Paketfolge auf demselben Rechner. Der zusätzliche CPU-Lauf ist jetzt nur über `--compare-cpu` aktiv.

| Abschnitt | Messzeit |
| --- | ---: |
| Erzeugung der Beispiele auf acht CPU-Prozessen | 58 s |
| Netztraining auf vier CPU-Threads als Referenz | 16,100 s |
| Netztraining auf der GPU | 11,756 s |
| Vergleichskämpfe und Prüfaufträge auf der CPU | 16 s |

Die GPU verkürzte die reine Trainingszeit um rund 27 Prozent. Sie erreichte etwa den 1,37-fachen Durchsatz. Die Stoppuhr beim Lernen umfasst die Optimierung einschließlich abschließender Synchronisation. Sie schließt Start, Dateizugriff und Geräteübertragung aus. Über alle drei gemessenen Abschnitte ergibt das rechnerisch rund fünf Prozent weniger Zeit, wenn man den CPU-Referenzlauf durch den GPU-Lauf ersetzt. Die größte Einzelzeit entfällt auf die Simulation. Die beiden Netze wählten auf den Trainingsbeispielen bis zur gemessenen Genauigkeit dieselbe Aktion. Das ist eine Kontrolle der Rechenwege, keine Aussage über neue Kämpfe.

Die [Ergebnistabelle](LERNARENA.md#dritte-versuchsreihe) zeigt das verbleibende Risiko bei Champions. Alle 75 Buchfähigkeiten kamen in den Beispielen vor. Das Netz bevorzugt viele davon selten. Für die spätere Entscheidung zählen deshalb Ergebnisse je Gegnergruppe, Rolle und Stärke, erfolgreiche Rettungen und selbstständige Zielwahl.

## 8 · Hilfe und Mana in der synthetischen Arena

Der Modus `classic` erhält die alte Vergleichssteuerung. Für `rescue` erzeugt der Lehrer andere Beispiele. Er bevorzugt bei Verletzungen Einzelheilung, lässt bei kritischem Leben einen zweiten Magier aushelfen und setzt früher Tränke und Schutz ein. Das Netz lernt die Aktionswahl daraus. Eine separate Formationsregel korrigiert nur die Bewegung des Heilers, wenn der lebende Tank mehr als sieben Meter entfernt ist. Sie wählt die passendste der vier Laufrichtungen relativ zur Blickrichtung. Das Netz sieht keine zusätzlichen Koordinaten. Dieser Versuch bewertet das Zusammenspiel aus Netz und Taktik.

**Meditation** erweitert nur die synthetischen Daten im Modus `mana`. [mana.mjs](../tools/lernarena/mana.mjs) lässt die ersten 90 Werte gleich, fügt bei Index 90 den Fertigkeitsrang geteilt durch 100 ein und kodiert bei 91 bis 133 die Verfügbarkeit der Aktionen 1 bis 43. Die neue Aktion 43 ist Meditation. Das Netz hat 134 Eingaben, 24 Tanh-Neuronen und 5 Bewegungs- plus 44 Aktionswerte. Das ergibt 4.465 Gewichte einschließlich aller Biaswerte. Eine Zeile für PyTorch enthält 180 Float32-Werte einschließlich separater Maske, Bewegungs- und Aktionsindex. Die Größenprüfung trennt diese Gewichte vom bisherigen Modell. Diese Zwischenstufe gehört nur zum Labor. Ab 1.3.115 kommt für freiwillige Beispiele das erweiterte Format aus Kapitel 9 zum Einsatz.

Der Magier benötigt fehlendes Mana und eine freie Aktion. Stille und Betäubung sperren Meditation. Der tatsächliche Spielbefehl in [abilities.js](../server/abilities.js) gibt sofort Mana bis zum Maximum zurück und belegt die nächste normale Aktion für 2,4 Sekunden. Der Ertrag beträgt 18 plus abgerundetes Rangdrittel plus gerundete 15 % der maximalen Manapunkte über 100. Die Zehnsekundenprüfung im Spiel betrifft die Lernpunkte. Das Labor zählt nur vom Spiel bestätigten Zuwachs. Es gibt keinen zusätzlichen Manabonus im Simulator.

Jede siebte Startnummer im Training reduziert das Startmana der Magier auf 22 % des sonst ausgewürfelten Betrags. Der Meditationsrang variiert mit dem Profil. In der Kontrolle `passive` bleiben Rang, passive Regeneration, Tränke und dieselben Gewichte erhalten. Der Verfügbarkeitseintrag in der Eingabe bleibt identisch. Nur beim Auswählen unter den Ausgabewerten wird Meditation gesperrt. Bis zur ersten Meditation sehen beide Steuerungen dieselbe Situation. Ohne eine einzige Meditation müssen Siege, Todesfälle, Dauer und Zahl der ausgeführten Aktionen exakt gleich sein, sonst bricht der Vergleich ab. Die Kontrolle misst den Nutzen der Aktion für dieses Modell. Ein eigenständig ohne Meditation trainiertes Netz wäre ein anderer Vergleich.

[triage.mjs](../tools/lernarena/triage.mjs) beobachtet im Test die tatsächliche Heilung durch andere, einschließlich späterer Heilimpulse. Unter 50 % Leben beginnt eine kritische Phase, die ab 60 %, beim Tod oder zum Kampfende endet. Der erste positive Beitrag zählt einmal, bis 1,5 Sekunden als schnelle Hilfe. Selbstheilung löst keine Fremdhilfe aus. Die Diagnose prüft bei Entscheidungen des Heilers vor der ersten Hilfe mögliche Hindernisse wie Reichweite, Aktionspause und Material. Mehrere Messpunkte können zum selben Fall gehören. Die Zähler erlauben keine eindeutige Todesursache. `lowManaChecks` zählt Entscheidungen von Magiern mit weniger als 15 % Mana bei abgelaufener Aktionspause. Die Dauer und die Todesfälle beeinflussen auch diesen Zähler.

## 9 · Gemeinsame Beobachtung für Spiel und Geländeversuch

In 1.3.115 teilen sich der freiwillige Beobachter und der Laborplan `field` die [Erweiterung der Eingaben](../server/fieldObservation.js). Das Format `lernarena-3` hat 140 Eingaben, 24 Tanh-Neuronen, fünf Bewegungsentscheidungen und 44 Aktionswerte. Das ergibt 4.609 Gewichte und 186 Float32-Werte je künstlichem Trainingsbeispiel. Die beiden älteren Netzgrößen bleiben für Vergleiche getrennt.

| Index | Bedeutung |
| --- | --- |
| 0–86 | Basiswerte für eigene Figur, Gegner, Teamhilfe, Ausrüstung, Buch und Vorräte wie in Kapitel 7 |
| 87–89 | Rückzug, Verstärkung, Tarnung als vorgegebene taktische Aufgaben. Bei menschlichen Beispielen immer null |
| 90 | Rang der Meditation beim Magier, geteilt durch 100 |
| 91 | Mitglied eines Teams, auch wenn gerade niemand in Heilreichweite steht |
| 92 | Freie Schussbahn zum Bezugsgegner |
| 93–94 | Je ein Meter seitlich in den beiden relativen Bewegungsrichtungen begehbar |
| 95–96 | Nach dem möglichen Seitenschritt freie Schussbahn |
| 97–139 | Zulässigkeit der Aktionen 1 bis 43 einschließlich Meditation |

Die Seitenschritte prüfen je fünf Teilwege mit dem Kollisionsradius der Figur. Es bleiben nur Wahrheitswerte. Ein bereits angreifendes Monster hinter einem Hindernis darf Bewegung, Selbsthilfe oder Teamhilfe erklären. Die Angriffsprüfung des Spiels bleibt maßgeblich. Eine Stabaktion zur Meditation wird vor der Managutschrift beobachtet. Bei vollem Mana entsteht kein Beispiel. Das Konto sieht die letzten bis zu 512 Beispiele als Summe und aufgeteilt nach Gruppenmitgliedschaft. Diese Einteilung enthält keine andere Identität und sagt nichts über die tatsächliche Beteiligung anderer Figuren aus.

Der erste Monsterversuch [hunt.mjs](../tools/lernarena/hunt.mjs) wertet ausschließlich Bewegungen aus. Ein eigenes PyTorch-Netz mit vier Eingaben, 16 Tanh-Neuronen und zwei Ausgaben lernt aus den letzten beiden Verschiebungen über je 300 ms die Verschiebung der nächsten 600 ms. Die zukünftige Bewegung dient nur als Lernziel. Für das Netz wird der Vorhalt auf drei Meter und im Nahbereich zusätzlich nach Abstand begrenzt. Beide Varianten laufen mit der normalen Geschwindigkeit der Art und derselben Kollisionsprüfung. Die Kontrolle verfolgt das Ziel ohne aktiven Ansturm. Sichtverlust beendet den Versuch. Beide Varianten erreichen dasselbe Ziel, wenn das Monster bei freier Sicht innerhalb von acht Sekunden auf 1,52 m herankommt. Offene Punkte bleiben Ansturm, vollständiger Kampf, Bindung ans Rudel und Rückkehr zum Spawn.

### Öffentliche Fortschritte

Nach einem vollständigen Lauf liest [publish.mjs](../tools/lernarena/publish.mjs) ausschließlich Laufparameter und Summen künstlicher Prüfungen. Die Auswahl der Kennzahlen und Versuchsarten ist auf beiden Seiten begrenzt. Der Absender signiert mit einem eigenen Ed25519-Schlüssel auf dem GPU-System. Der Spielserver verwendet ausschließlich den öffentlichen Schlüssel unter `SAVE_FILE.arena.pub`. Ohne ihn ist die Annahme aus. Keine Übernahme von Beispielen aus der Spielwelt, Modellen, freiem Text oder Dateipfaden. Die private Auswertung über `compare.sh` hat keinen Veröffentlichungsweg.

[arenaReports.js](../server/arenaReports.js) kombiniert die historischen Reihen 0 bis 7 mit atomar gespeicherten Folgeberichten unter `SAVE_FILE.arena.json`. Eine Seriennummer steht für einen festen Bericht. Identische Wiederholung ist erlaubt, widersprüchliche Wiederholung wird abgelehnt. Nach Fehlern lässt sich der fertige Bericht über `node tools/lernarena/publish.mjs "$out"` erneut übertragen. Mit `--preview` bleibt er im Labor. Auf dem Trainingsrechner liegt der private Schlüssel in `.private/lernarena/report-key.pem`. Ohne Schlüssel überspringt ein anderer Rechner die Veröffentlichung. Neue Kennzahlen erst im Absender, in der Eingangsprüfung und in der viersprachigen Anzeige ergänzen. Neue Serien mit bekannten Kennzahlen erscheinen ohne weiteren Release.

## 10 · Fortlaufende Serien ab 10

[Arbeitsplan und Betrieb](LERNARENA.md#automatischer-laborbetrieb) · [Dienst](../tools/lernarena/watch.sh) · [Ablauf](../tools/lernarena/cycle.sh) · [Modellarchiv](../tools/lernarena/registry.mjs)

**Abenteurer.** Das Netz mit 140 Eingängen, 24 Tanh-Neuronen und 5 + 44 Ausgaben bleibt im gleichen Format. Ausgangspunkt jeder Generation ist die beste kompatible Laborbasis. Die CPU erzeugt mit dem unveränderten Elternnetz vollständige Kämpfe. Der Zufallsstrom für die Befehlsauswahl ist vom Spiel getrennt. Pro Schritt speichern die Übungsprozesse 140 Merkmale, 44 zulässige Aktionen, Bewegung und Aktionsindex, die gemeinsame logarithmische Wahrscheinlichkeit der beiden gezogenen Vorschläge sowie die Teamwertung. Eine gesperrte Aktion hat Wahrscheinlichkeit null. Die normale taktische Schicht darf einen Vorschlag weiter einschränken.

**Lernen.** [improve.py](../tools/lernarena/improve.py) vergleicht die Wahrscheinlichkeiten zwischen JavaScript und PyTorch vor dem ersten Update. Bei einer Abweichung ab 0,001 bricht der Versuch ab. Das separate Bewertungsnetz mit 32 verborgenen Einheiten schätzt den vollständigen Teamertrag aus der aktuellen Beobachtung. Fünf Durchgänge minimieren den quadratischen Fehler. Der normalisierte Unterschied zwischen Endertrag und Vorhersage steuert anschließend PPO-Clip. Maximal vier Durchgänge mit Adam, Lernrate 0,00018, Verhältnisgrenzen 0,85 und 1,15, Gradientennorm höchstens 0,5. Bei mittlerer geschätzter KL-Divergenz über 0,012 endet die Aktualisierung vorzeitig. Ein zusätzlicher Nachahmungsterm mit Gewicht 0,04 übt bekannte Entscheidungen. Das Bewertungsnetz und der Optimierer werden je Lauf neu erstellt. Die exportierten Gewichte gehören nur zum Aktionsnetz.

Ein Sieg bringt 1, ein anderer Ausgang −1. Abzüge gelten für den Anteil gefallener Figuren, verbrauchte Gegenstände und verstrichene Zeit. Restleben und im Weltbosstraining verursachter Fortschritt zählen begrenzt. Es gibt keine direkte Punktprämie für das wiederholte Heilen, Ausweichen oder Meditieren. Der Endertrag ist für alle beteiligten Figuren gleich. Der Beitrag einer einzelnen Rettung wird so nur indirekt bewertet.

**Verfolger.** [memory.py](../tools/lernarena/memory.py) trainiert eine GRU mit zwölf Zustandseinträgen aus zwei beobachteten Bewegungsvektoren pro Schritt. Ein linearer Ausgang schätzt die beiden Koordinatenänderungen in 600 ms. Der GPU-Vergleich verwendet volle Float32-Genauigkeit. [memory.mjs](../tools/lernarena/memory.mjs) berechnet dieselben Reset-, Update- und Kandidatenwerte auf der CPU. Kontrollsequenzen müssen auf 0,0001 übereinstimmen. [sparring.mjs](../tools/lernarena/sparring.mjs) ersetzt allein im Prozess der künstlichen Übungskämpfe den Import der Verfolgung für das Spielmodul. Das Messprogramm und der Spielserver laden diese Umleitung nie. Bei Wechsel des Ziels, bei fehlender Sicht oder nach einer Pause beginnt der Zustand von vorn. Die Vorhersage verschiebt das Laufziel um höchstens drei Meter. Anstürme, Geschwindigkeit, Treffer und Schaden folgen den normalen Regeln. Der nächste Lauf enthält als Zusatztraining kurze Ausschnitte der vergangenen Kämpfe mit den simulierten Abenteurern. Die festen Fluchtwege der Vergleichsgrafik bleiben davon getrennt.

**Prüfung.** [review.mjs](../tools/lernarena/review.mjs) prüft gepaarte Erfolge, Verluste, Aufwand und Abweichungen für Haupt- und Teilgruppen. Zusätzlich zum Abstandskriterium gelten ab Serie 14 mindestens 20 unterschiedliche Siegausgänge. [raids.mjs](../tools/lernarena/raids.mjs) testet alle acht Bosse. Die derzeitige Übersicht auf der Homepage zählt die Raids nicht als normale Championprüfungen. [load.mjs](../tools/lernarena/load.mjs) misst auf der CPU des Labors die Beobachtung und Netzauswertung für 100 synthetische Figuren mit festen Ausgangslagen. Eine Serie umfasst 20 Aufwärm- und 125 Messrunden. Das 95. Perzentil muss für die Laborwahl unter 50 ms bleiben. Die Kosten einer kompletten laufenden Spielwelt sind darin nicht enthalten.

**Stumme Gegenprobe.** [shadow.mjs](../tools/lernarena/shadow.mjs) hält im Labor zwei Modellstände fest. Im selben Kampf bleibt die Zuordnung bestehen. Die Gegenprobe ruft beide Netze ohne Befehle auf und vergleicht zwölf deterministische Kampfergebnisse einschließlich aktiver Fähigkeiten, Kosten und Spielzeit mit dem ursprünglichen Durchlauf. Bei Rücknahme wird der verworfene Stand gesperrt und die Auswahl eingefroren. Es gibt weder einen Produktionsimport noch eine Schnittstelle für das Laden von Modellen in die Spielwelt.
