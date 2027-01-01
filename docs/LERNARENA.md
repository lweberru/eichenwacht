# Lernarena für die Kampf-KI

Ab 1.3.122 lernt die [Spielwelt lokal aus Begegnungen](KAMPFMODELLE.md#wie-die-spielwelt-eigene-erfahrungen-sammelt). Der Spielserver gewichtet Erlebtes nach Region und Alter. Das Training der neuronalen Netze bleibt im Labor. Für die Beobachtung dieses Wandels zählen auch die Vielfalt der Manöver und das Verhalten im Team bei gleicher Kampfstärke.

Ab 1.3.121 enthält der Server eine geprüfte synthetische Basis aus S7, S13 und M2. Die früheren Versuchsaufbauten und privaten Speicherorte unten beschreiben die Entwicklung. Für eigene Welten gelten [Modellarchitektur und Datenwege](KAMPFMODELLE.md) und die [Betreiberanleitung](SERVERBETRIEB.md). Die laufende Welt speichert auf Wunsch Beispiele. Der regelmäßige GPU-Lauf arbeitet mit Simulationen und veröffentlicht keine neuen Gewichte in die Welt.

[Monster-KI · Verhaltensgruppen, Training und Freigabe M01 bis M16](MONSTER-KI.md)

Begonnen am 29. Dezember 2026. Ab 1.3.114 kann das Spiel mit Zustimmung Beispiele aufnehmen. Das Training bleibt im Entwicklungslabor.

## Meisterschaften ab 1.3.146 · Labor

Am 30. Dezember 2026 liefen zwei synthetische Trainingsserien und eine eigene Suche für die Duelltaktik auf dem GPU-Rechner. Für die Simulation und alle Vergleichskämpfe nutzt das Labor dessen CPU. PyTorch trainiert auf der L40S mit CUDA. Die neue Serie verwendet nur die Spielmodule und synthetische Figuren. Sie liest weder Weltdateien noch Spieleraufzeichnungen. Das Spiel behält das bisherige geprüfte Netz, die lokalen Erfahrungen und die bisherigen Duellprioritäten.

### Kampf gegen Monster

[mastery.mjs](../tools/lernarena/mastery.mjs) nutzt den Simulator [party.mjs](../tools/lernarena/party.mjs). Jede Serie erzeugt 3.600 Einzelkämpfe, 3.600 Kämpfe mit Zweierteams und 3.600 mit Viererteams. Fertigkeiten, Rollen, Ausrüstung, Monsterfamilien, Champions, Deckung, verfügbare Ressourcen, erlernte Aktionen und Meisterschaften variieren. Es gibt auch Figuren ohne Punkte, reine Wege und Mischungen. Die synthetische Lehrstrategie führt in Serie 2 gezielt Kombinationen wie Blutmal und Bluternte vor. Für die Folgeserie lädt der Trainer die Gewichte der ersten Serie und senkt die Lernrate von 0,006 auf 0,001.

Die 169 Eingaben und 51 Aktionsplätze von `observeMastery` werden um acht Werte für das Feld einschließlich Meditation sowie einen Aktionsplatz für Meditation erweitert. Der Encoder hält Meditation an Position 43 und die acht zusätzlichen Buchzauber an 44 bis 51. Die letzten 51 Eingangswerte spiegeln die Verfügbarkeit aller Aktionen außer Warten. [accelerator.py](../tools/lernarena/accelerator.py) prüft diese Maske vor dem Training. Das Netz `mastery-field-1` hat 177 Eingänge, 48 versteckte Einheiten mit tanh und zwei Ausgaben für fünf Bewegungen und 52 Aktionen. Es lernt per Imitation über 24 Epochen mit Adam. Für einen Einsatz in der Spielwelt wären ein kompatibler Modelllader und weitere Prüfungen nötig.

### Vergleich

Je 512 neue Ausgangslagen pro Gruppengröße und Modell. Die Referenz ist das im Spiel ausgelieferte Feldnetz aus Serie 7 im selben Simulator. Die Zahlen vergleichen die Netze mit identischen Startbedingungen innerhalb einer Serie. Die reale Welt hat weitere Verhaltensregeln. Siege bezeichnen die vollständig besiegte Gegnergruppe bei mindestens einem Überlebenden innerhalb von 30 Sekunden. Todesfälle zählen Figuren.

Serie 1 trainierte auf 682.730 Entscheidungen, Serie 2 auf 698.911 weiteren. In den Prüfsituationen der zweiten Serie kamen alle acht neuen Zauber zum Einsatz. Bei den Viererteams stieg die Zahl der Kämpfe mit Eissplitter von 54 auf 130 und mit Bluternte von 0 auf 17. Alle drei Varianten meldeten null abgewiesene Befehle.

| Prüffeld der zweiten Serie | Referenz Siege / Tote | Erstes Netz Siege / Tote | Weitertrainiert Siege / Tote |
| --- | ---: | ---: | ---: |
| Allein | 503 / 6 | 494 / 8 | 497 / 8 |
| Zu zweit | 416 / 80 | 402 / 62 | 402 / 79 |
| Zu viert | 483 / 31 | 481 / 26 | 482 / 31 |

Die zweite Fassung lag mit 1.381 Siegen unter den 1.402 der Referenz. Die erste Fassung verzeichnete weniger Todesfälle. Deshalb bleiben beide Kandidaten im Labor. Für die nächste Untersuchung besonders die Zweierteams nach Partnerklasse, Überleben und rechtzeitigem Abschluss trennen.

### Ligakämpfe

[duels.mjs](../tools/lernarena/duels.mjs) prüft pro Klasse fünf Gewichtungen für Schutz und Kontrolle in 1.800 Kämpfen mit gespiegelten Seiten, drei Fertigkeitsstufen, allen vier Arenen sowie 1 gegen 1, 2 gegen 2 und 4 gegen 4. Nur die untersuchte Figur erhält abweichende Prioritäten. Die separate Kontrolle umfasst 720 weitere Kämpfe. Der Kandidat mit Schutz +12 und Kontrolle −6 erreichte 132 von 240 Punkten als Magier, 151 als Krieger und 120 als Jäger. Ein Remis zählt einen halben Punkt. Beim Magier liefen 90 der 240 Prüfkämpfe bis zum Zeitlimit. Eine allgemeine Umschaltung ist daraus nicht abgeleitet.

### Wiederholung auf einem Trainingsrechner

Aus dem Projektstamm mit Bash, Node, Python mit PyTorch und CUDA, acht Simulationsprozessen und einem freien privaten Ausgabeordner starten. Bei mehreren Arbeitskopien auf demselben System die vorhandenen gemeinsamen Sperrdateien über `LAB_LOCK` und `LAB_GPU_LOCK` setzen. `PYTHON` kann auf den Interpreter einer virtuellen Umgebung zeigen.

```sh
mkdir -p .private/lernarena
bash tools/lernarena/run-mastery.sh .private/lernarena/m1 1
MASTERY_PARENT=.private/lernarena/m1/weights.json bash tools/lernarena/run-mastery.sh .private/lernarena/m2 2
bash tools/lernarena/run-mastery-duels.sh .private/lernarena/duelle
```

Jede Serie legt Trainingsdaten in `batch-*`, Gewichte in `weights.json` und die Auswertung in `summary.json` ab. Beim Duelllauf enthalten `candidates.json` und `checked.json` die ermittelten Prioritäten. Die Ausgabe bleibt privat. Der bisherige Sechs-Stunden-Lauf, die öffentliche Fortschrittsanzeige und die automatische Auswahl des alten Modellformats bleiben getrennt.


## Duelle ab 1.3.142 · live

Die Duell-KI teilt die Aktionsprüfung der Lernarena über `battleOptions` und `canMeditate`. Die Eingaben des Modells für Monsterkämpfe bleiben unverändert. Spieler als Gegner haben andere Merkmale und erlaubte Ziele. Die Arena wertet daher eigene taktische Prioritäten aus. Die Simulation läuft lokal auf der CPU. Sie braucht weder Konten noch eine GPU noch menschliche Trainingsdaten.

`tools/lernarena/duels.mjs` sucht je Klasse unter fünf Kombinationen aus Schutz- und Kontrollpriorität. Jede Variante spielt in jeder Arena allein, mit jedem der drei Partner und in einem Viererteam mit allen Klassen. Beide Seiten haben dieselbe Klassenmischung. Nur der ausgewählte Platz wechselt die Gewichtung. Auf jedes Spiel folgt das Rückspiel mit vertauschten Seiten. 600 Trainingspartien bestimmen Kandidaten. Weitere 360 Partien vergleichen diese auf neuen Startwerten mit der Grundtaktik. Dieselben 360 Partien laufen zur Kontrolle auch ohne Änderung auf dem ausgewählten Platz. Ein Trainingssieg allein rechtfertigt keine Übernahme. Die Liga liest nur die geprüften Werte in `server/duelWeights.js`. Es gibt keinen automatischen Upload.

### Auswertung der Gewichtung

Diese Auswahl stammt aus dem ersten Trainingslauf mit den kleineren Plätzen vor den neuen Zauberzeiten. Wir testen die daraus übernommenen Prioritäten zusammen mit den aktuellen Regeln auf den größeren Plätzen. Die Messwerte der folgenden Tabelle gelten für den damaligen Stand.

| Klasse | Schutz, Kontrolle im Training | Training von 40 | Kontrolle mit Variante von 120 | Kontrolle mit Grundtaktik von 120 | Vorbereitung |
| --- | --- | ---: | ---: | ---: | --- |
| Magier | +6, +10 | 24 | 61 | 59 | Variante |
| Krieger | +12, −6 | 23 | 61 | 62 | Grundtaktik |
| Jäger | −8, +15 | 22 | 63 | 58 | Variante |

Die Zahlen in der zweiten Spalte werden zu den situationsabhängigen Aktionswerten addiert. Null bleibt ein Ausschluss. Bei Gleichstand im Training gilt die erste Variante. Wir übernehmen für den Testbuild nur Varianten mit positivem Unterschied in der Kontrolle. Die Abstände sind klein und reichen für sich genommen nicht als Nachweis, dass eine Variante generell stärker ist. Beim Magier kippten 30 Kämpfe zum Sieg und 28 zur Niederlage. Die Ergebnisse des kompletten Pakets und der Zusatzprobe ohne Ausweichbonus sind im [Klassenvergleich](../ARENA-VERGLEICH.md) getrennt ausgewiesen.

Für einen Durchlauf aus dem Projektverzeichnis genügt Node.js. Die Ausgaben bleiben in einem temporären Verzeichnis.

```sh
lab=$(mktemp -d)
node tools/lernarena/duels.mjs train 0 1 > "$lab/train.jsonl"
node tools/lernarena/duels.mjs select "$lab/train.jsonl" > "$lab/candidate.json"
node tools/lernarena/duels.mjs check 0 1 "$lab/candidate.json" > "$lab/check.jsonl"
node tools/lernarena/duels.mjs report "$lab/check.jsonl"
echo '{"magic":{"guard":0,"control":0},"melee":{"guard":0,"control":0},"ranged":{"guard":0,"control":0}}' > "$lab/base.json"
node tools/lernarena/duels.mjs check 0 1 "$lab/base.json" > "$lab/reference.jsonl"
node tools/lernarena/duels.mjs report "$lab/reference.jsonl"
node tools/leagueBalance.mjs 0 1 2 > "$lab/league.jsonl"
node tools/lernarena/duelMovement.mjs "$lab/league.jsonl" > "$lab/movement.jsonl"
node tools/lernarena/duelSpells.mjs "$lab/league.jsonl" > "$lab/spells.jsonl"
node tools/lernarena/duelFire.mjs "$lab/league.jsonl" > "$lab/fire.jsonl"
```

Der letzte Klassenvergleich hat eigene Startwerte und bewertet alle Aufstellungen. Die Zusatzproben schalten nur im Labor die Ausweichchance aus oder entfernen gezielt einzelne Zauber aus der jeweiligen Kampfkopie. Der Feuertest misst zusätzlich die Dauer unter 9 MP, verfügbare Meditation, tatsächlich zurückgewonnenes Mana und den größten Nettoverlust gegnerischer Lebenspunkte in drei Sekunden. Das Netzwerk für die freie Welt, seine Modellablage und die dortigen Lernprozesse bleiben getrennt.

### Zauberzeiten ohne Neustart abstimmen

Die Testliga nutzt Kopien im Arbeitsspeicher. Jeder Prozess liest seine lokale JSON-Datei unmittelbar vor einem Paar aus Hin- und Rückspiel und verwendet für beide Kämpfe dieselben Werte. Laufende Partien behalten ihre Regeln. Die Datei enthält ausschließlich Zahlen für Zauberzeiten, Meisterschuss, Erholung, Unterbrechung, Schaden und die Selbstheilung durch Lebensstrom. In der Spielwelt gibt es dafür weder eine Netzwerk-Schnittstelle noch einen Dateiwächter.

```sh
lab=$(mktemp -d)
node tools/lernarena/duelTuning.mjs > "$lab/werte.json"
node tools/lernarena/duelTuning.mjs "$lab/werte.json" 0 1 4 --watch > "$lab/fights.jsonl"
```

Bearbeite die Datei im selben Verzeichnis aus einem zweiten Fenster. Für eine Variante mit 750 ms genügt `{"windup":{"heal":750}}`. Nicht gesetzte Felder nehmen die Standardwerte an. Die Einzelheilung erlaubt 500 bis 2.000 ms. Beide Grundzeiten der Gruppenheilung müssen über der gewählten Einzelheilung liegen. Der Zuschlag für Heilstärke kommt hinzu. Schilde und Lebensstrom bleiben sofort verfügbar. `{"selfStream":0.75}` setzt die Stärke des eigenen Lebensstroms auf 75 %. Erlaubt sind 0,5 bis 1. Auf Verbündete wirkt er voll. Die Statistik `uses.will` erfasst erfolgreiche Befreiungen anhand der neu gestarteten Abklingzeit, da Willenskraft keine normale Aktionspause auslöst. Eine fehlerhafte Änderung verwirft der laufende Prozess. Die Datei `{}` stellt die Vorgaben wieder her. Jede Zeile der Ausgabe enthält die benutzten Werte. Ohne `--watch` endet der Prozess nach der gewünschten Zahl an Durchgängen. Mit `--all` kommen auch Zweier- und Viererteams hinzu.

Für den Vergleich mit genau den Startwerten der großen Auswertung verwende die zuvor erzeugte Datei `league.jsonl`. Die erste Probe erfasst auch Ansturm, Unterbrechungen, Meisterschüsse und Treffer. Die zweite beschränkt sich auf Magier gegen andere Klassen.

```sh
node tools/lernarena/duelCounters.mjs "$lab/league.jsonl" > "$lab/aktionen.jsonl"
echo '{"windup":{"heal":750}}' > "$lab/probe.json"
node tools/lernarena/duelCounters.mjs --settings="$lab/probe.json" "$lab/league.jsonl" > "$lab/vergleich.jsonl"
```

## Erweiterung ab 1.3.120

Das freigegebene Zusatzmodell `monster-2.json` liegt neben den beiden bisherigen Modellen. M2+ ergänzt die neun Artprofile um ein taktisches Gedächtnis von höchstens 20 Sekunden. S13 liefert die Bewegungsvorhersage, S7 steuert weiter die KI-Abenteurer. Die Einstellung `monsterTactics` lässt sich unter **Weltverwaltung → Weltregeln** unabhängig abschalten. Der Hauptschalter schaltet auch das Artverhalten aus. Zum Wiedereinschalten beide Schalter prüfen. Bei fehlender oder fehlerhafter Zusatzdatei bleiben S7 und S13 verfügbar. [Prüfprotokoll und Grenzen](MONSTER-KI.md).

## Erster freigegebener Kampfmodus ab 1.3.118

Nach der privaten Spielprobe hat der Betreiber den ersten Livebetrieb mit Rückschalter freigegeben. Die Freigabe gilt genau für zwei synthetisch trainierte Stände. Das Spiel lädt sie lokal beim Start. Die Homepage zeigt weiter Labormessungen. Neue Trainingsläufe ersetzen die freigegebenen Modelle nicht automatisch.

- **Serie 7** wählt für KI-Abenteurer in geeigneten Monsterkämpfen bis 18 m eine Bewegung und eine erlaubte Aktion. 140 Eingaben, 24 verdeckte Einheiten, fünf Bewegungen und 44 maskierte Aktionen. Zielwahl, Gefahrenreaktion, PvP, Ausrüstung, Kosten und Ausführung bleiben bei den Spielregeln.
- **Serie 13** schätzt bei gewöhnlichen Wölfen, Bären und Orks die Bewegung eines sichtbaren Ziels. Das Kurzzeitgedächtnis wechselt mit dem Ziel. Maximal drei Meter Vorhalt. Kein Vorhalt bei Weltereignissen, Champions oder Weltbossen.
- **Weltverwaltung → Weltregeln → Kampf-KI** wechselt sofort zwischen beiden Modellen gemeinsam und der bisherigen Steuerung. Standard ist das Lernmodell. Die Wahl steht unter `settings.learnedCombat` im Spielstand. Die beiden Zähler seit Start bzw. Umschaltung zählen Entscheidungen von KI-Figuren und Vorhalte der Monster. Der Wechsel löscht das Bewegungsgedächtnis. Ein Ausführungsfehler deaktiviert die Modelle für den laufenden Prozess.
- **Betrieb** · Neben der Spielstandsdatei liegt das private Verzeichnis `combat-s7-s13/` mit `7.json` und `memory.json`. Nur für den Spielserver lesbar halten und bei einem Umzug separat bereitstellen. [combatModels.js](../server/combatModels.js) prüft beide Prüfsummen und Dimensionen vor der Nutzung. Fehlt eine Datei oder weicht sie ab, startet das Spiel mit der bisherigen KI. [combatAI.js](../server/combatAI.js) enthält die beiden lokalen Entscheidungswege. Keine Übungsgegner, Administrator-Übungen oder Trainingsdienste im öffentlichen Spiel.
- **Weiter beobachten** · Überleben, Ressourcenverbrauch, Rückzugsverhalten und Mehrteam-Bosse im echten Spiel prüfen. Der positive Spieleindruck ersetzt keinen statistischen Nachweis der Balance.

**Wie trifft die KI eine Kampfentscheidung?** Die [technische Dokumentation](LERNARENA-TECHNIK.md) erklärt das Vorbild OpenAI Five, den JavaScript-Code, das Rechenbeispiel des ersten Modells und den [Ausbau auf alle drei Klassen](LERNARENA-TECHNIK.md#7-drei-klassen-und-das-gpu-system). [Kapitel 5](LERNARENA-TECHNIK.md#5-meine-bevorzugte-architektur-für-eichenwacht) beschreibt die bevorzugte Architektur für Eichenwacht.

![Prozess und technische Trennung von Spielserver und Lernarena](lernarena-architektur.svg)

## Dauerhaftes Lernen und gemeinsame Freigabe

Weitere Kandidaten bleiben bis zur Freigabe im Labor. Die Homepage darf ausschließlich zusammengefasste Laborzahlen anzeigen. Ein besseres Laborergebnis erteilt keine Freigabe.

```mermaid
flowchart LR
  A[Spielwelt CPU] --> B[Private Auswertung freiwilliger Beispiele]
  B -. abgeleitete Testideen .-> C
  C[Trainingsplan] --> D[CPU simuliert auf Trainingssystem]
  D --> E[GPU trainiert mit PyTorch]
  E --> F[Unabhängige Prüfung]
  F -->|Schwächen| C
  F -->|Verbesserung| G[Laborarchiv]
  G --> C
  F --> H[Homepage mit Summen]
  G -. gemeinsame Freigabe erforderlich .-> I[Lokale Modellprüfung CPU]
  I -. erst nach Freigabe .-> A
```

**Zwei Zeitskalen.** Im Kampf bleiben die Regeln, Wahrnehmung, Teamabsprachen, Rollen, Taktik und Ausführung auf der CPU. Flüchtiges Gedächtnis kann beobachtbare Richtungswechsel, Gefahren und Abklingzeiten berücksichtigen. Keine Einsicht in unsichtbare Gegner oder fremde Eingaben. Langfristig lernt eine getrennte Modellfamilie je Aufgabe auf dem GPU-System. Ein Ausfall des Labors darf keinen Kampf unterbrechen. Konten, Spielstände, private Beispiele und daraus trainierte persönliche Modelle bleiben vom GPU-System und der Homepage getrennt.

### Arbeitsplan ab Serie 10

Die Markierungen beziehen sich auf die Versuche im Labor. L14 wartet noch auf neue Einwilligungen und ausreichend Beispiele. Bei L15 lernen Wolf, Bär und Ork bereits, wie sie ein bewegtes Ziel erreichen. Gemeinsame Entscheidungen des Rudels und eigene Netzfamilien für Champions und Weltbosse sind offen. L16 ist für Verfolger erprobt, für Abenteurer noch offen. Bei L17 bleiben insbesondere die Weltbossgruppen zu schwach. Bei L20 laufen Beobachtung und Lastprobe ausschließlich in der Simulation. L21 ist gesperrt.

- [x] L10 Dauerhafter Trainingsdienst, Sperre gegen parallele Läufe, Wiederanlauf, Speichergrenzen und nachvollziehbare Generationen.
- [x] L11 Vom besten kompatiblen Laborstand weiterlernen. Alte Aufgaben beimischen, frühere Gewichte und Ergebnisse für Gegenproben aufbewahren.
- [x] L12 Eigene Versuche mit maskierten Aktionen und PPO. Teamsieg und Überleben belohnen, Tod, Zeitüberschreitung und Verschwendung begrenzen. Keine Punkte für das wiederholte Auslösen einer Fähigkeit.
- [x] L13 Schwerpunkte aus Fehlversuchen wählen. Der unabhängige Test behält seine Verteilung und neue Startlagen.
- [ ] L14 Menschliche Beispiele mit Einwilligung lokal vergleichen. Nur verallgemeinerte Hypothesen mit synthetischen Situationen prüfen. Vor einer Erfassung zusätzlicher Folgen Zweck und Umfang erneut prüfen.
- [ ] L15 Monster gegen unterschiedliche frühere und aktuelle Strategien antreten lassen. Rudel, Champions und Bosse getrennt auswerten.
- [x] L16 Zeitliche Abhängigkeiten über ein kleines GRU-Netz erproben, pro Kampf zurücksetzen und gegen das einfache Netz messen.
- [ ] L17 Rollen, Heilung, Schutz, Flucht und Koordination bis zu Weltbossen mit wechselnden Teams prüfen.
- [x] L18 Kandidaten mit bisherigen Modellen und echten Spielregeln vergleichen. Siege, Todesfälle, Zeit, Verbrauch, unerlaubte Befehle, Takt und Rechenlast getrennt prüfen. Unklare Ergebnisse erneut messen.
- [x] L19 Automatische Berichte und Verlauf je Modellfamilie, Lernziel, Abstammung und Ablehnungsgrund. Spiel- und Laborstand eindeutig trennen.
- [ ] L20 Zunächst isolierte Lastprobe, später nach Absprache stumm mitrechnen. Keine Befehle, Zufallszustände oder Spielstände ändern.
- [ ] L21 Gemeinsame Erstfreigabe. Danach schrittweiser Einsatz und separat einschaltbare automatische Aktualisierung im freigegebenen Rahmen.

### Zielbild für den späteren Spielbetrieb

Die Verwaltung unterscheidet Labor, Beobachtung, manuelle Freigabe, Automatik und eingefrorenen Stand je Familie. Vor jedem Wechsel werden Herkunft, Version, Eingaben, Ausgaben, Gewichtsdimensionen, endliche Werte, Aktionsmaske und CPU-Budget geprüft. Nur kompatible Gewichte sind ohne Softwareupdate austauschbar. Neue Kämpfe beginnen mit einer fest zugeordneten Version. Laufende Kämpfe behalten ihren Stand. Bei Fehlern sofort auf die bisherigen Regeln zurückfallen. Bei einer Verschlechterung neuer Kämpfe zum bewährten Vorgänger zurückkehren, Automatik sperren und den Betreiber informieren.

Die ersten Prüfungen betreffen kleine Gruppen. Vergleiche nach Klasse, Erfahrungsstufe, Ausrüstung, Gelände, Gruppengröße und Gegnerart trennen. Wiederholte unabhängige Siege über die bisherige Steuerung, faire Anfangsgebiete, glaubwürdige Reaktionen, menschliche Spielprobe und stabile Serverlast sind Voraussetzung. Laborsiege allein genügen nicht. Zielwerte für Reaktionszeiten sind vorläufig 600–1.000 ms für einfache Monster, 350–600 ms für Champions und 250–450 ms für Bosse. Die individuelle Persönlichkeit steuert Risiko und Konsequenz. Angriffsschaden, Sicht, Reichweiten, Kosten und Bewegung bleiben den Spielregeln unterworfen.

## Fragestellung

Kann eine kleine gelernte Steuerung auf unbekannten Startlagen schneller und mit weniger Schaden als die heutige KI gewinnen? Bleibt sie dabei glaubwürdig und bezahlbar, auch wenn mehrere Figuren gleichzeitig kämpfen? Ein schneller Modellaufruf allein ist kein Erfolg.

## Arbeitsteilung

Das Sprachmodell bleibt für Gespräche, Absichten und Absprachen zuständig. Die Taktik behält Teamrolle, Zielwahl und Rückzug. Ein kleines neuronales Netz soll Bewegung und Aktionswahl gleichzeitig bewerten. Der Server prüft jede Aktion einschließlich Sichtlinie, Bewegung, Mana, Materialien und Abklingzeit. Für die spätere Integration sind 50–150 ms pro Reflexentscheidung denkbar. Im ersten Vergleich bekommen alle dieselben 300 ms zwischen Entscheidungen, damit Geschwindigkeit keinen Vorteil vortäuscht.

## Versuchsplan

- [x] L01 Lokale Arena mit echtem Spielcode, isolierten Figuren, festen Startwerten und wiederholbaren Kämpfen.
- [x] L02 A heutige Regel-KI, B gelerntes Aktions- und Bewegungsverhalten, C Regel-KI mit gelernter Bewegung. Gleiche Startlagen, getrennte Trainings-, Auswahl- und Prüffälle. Zufälliges Ausgangsnetz als zusätzliche Kontrolle.
- [x] L03 Magier gegen Waldwolf. Erfolg vor Restleben, Zeit und Ressourcen. Flucht und Zeitablauf sind keine Siege. Danach Transfer auf drei Wölfe und einen Champion ohne Nachtraining.
- [x] L04a Freiwilliges Vormachen, Export und Nachahmung mit künstlichem Lehrer technisch geprüft.
- [x] L04b Freiwilliges Vormachen im Spiel, Widerruf, begrenzte Speicherung und privater Einwegvergleich mit künstlichen Beispielen getestet.
- [ ] L04c Auswertung echter freigegebener Spielbeispiele. Bewegungs- und Aktionsentscheidungen aus Beobachtungen nachahmen. Gegenüberstellung von Nachahmung, Lernen durch Kampf und einer Kombination.
- [x] L05a Zuschaueransicht, Leistungsprobe für den Netzaufruf und erster Fehlervergleich.
- [ ] L05b Mehrere Karten und vollständige Kosten der Wahrnehmung im Spieltakt messen. Trainingsstände nach 100, 1.000, 10.000 und 100.000 Kämpfen nur bei entsprechend großem Trainingslauf ausweisen.
- [x] L06a Drei Schulen, acht Waffenarten, komplette Bücher, gemischte Viererteams und GPU-Training in der isolierten Testwelt.
- [ ] L06b Weitere Karten, Deckung, flexiblere Rollen, PvP mit wechselnden Gegnern und individuelle Stile. Belohnung für Rettung und Zielerfüllung, keine Belohnung für endloses Weglaufen.
- [ ] L07 Erst nach unabhängiger Prüfung über mehrere Trainingsläufe, menschlicher Spielprobe, Lastprobe, Sicherheitsprüfung und gesonderter Freigabe über einen Einsatz entscheiden. Dann zunächst stumm mitrechnen, Rückfall auf Regeln bei Fehler oder Zeitüberschreitung.

- [x] L08 Drei Läufe mit je 10.000 Trainingskämpfen, ein weiterer gemischter Lauf und Warnungen bei großen Abweichungen zur Regel-KI.
- [ ] L09 Regelmäßige, getrennte Auswertung für KI-Spieler und Monster, Freigabe und Rücknahme einzelner Modelle. Kein automatischer Einsatz.

## Durchführung des ersten Modells

Node.js 22, keine zusätzlichen Bibliotheken, kein Modellanbieter und keine GPU nötig. Alle Ausgaben liegen im ignorierten Verzeichnis `.private/lernarena/`. Das Labor importiert Spielregeln nur in Richtung vom Spiel in die Werkzeuge. Die Produktionsprozesse importieren das Labor nicht. Der Release enthält nur die Erfassung, keine Trainingsprogramme.

```sh
node tools/lernarena/experiment.mjs 10
RUN=1 node tools/lernarena/experiment.mjs 10
RUN=2 node tools/lernarena/experiment.mjs 10
node tools/lernarena/measure.mjs
node tools/lernarena/tempo.mjs
node tools/lernarena/studio.mjs
node tools/lernarena/studio.mjs --dev
```

Der erste Aufruf reicht für die Ansicht. Die beiden Wiederholungen ändern Anfangsgewichte und Suchzufall bei identischen Fällen. Die Zahl 10 steht für zehn Generationen. Das Studio liest die letzten Berichte der Läufe 0 bis 2. Die Datei `.private/lernarena/Lernarena.html` läuft offline im Browser. Sie enthält eine Draufsicht der jeweils ersten drei Prüffälle je Gegnerart und Verfahren sowie die Gesamtwerte. Keine handverlesenen Höhepunkte. Der Kreis entspricht 5 m, die Figur blickt bei eigener Eingabe zum nächsten lebenden Gegner. In der Wiedergabe markiert die Linie dessen Richtung.

Mit `--dev` läuft zusätzlich ein einzelner lokaler Übungsplatz unter `http://127.0.0.1:8098`. Auf demselben Rechner im Browser öffnen, Gegner auswählen und zu „Vormachen“ wechseln. Jede bestätigte Eingabe simuliert sechs Schritte von je 50 ms. Zwischen den Entscheidungen ruht der Kampf. Die Gegnerauswahl gilt beim Start einer neuen Partie. Ein zweiter Tab würde den gleichen Platz verwenden. Mit Strg+C beenden. Kein öffentlicher Testserver, kein Login, keine Verbindung zur produktiven Spielwelt.

### Freiwilliges Vormachen

1. Offline lassen sich 24 unabhängige Situationen bewerten. In der lokalen Übungspartie haben die Eingaben echte Folgen. Beide Wege verwenden eigene Übungsfälle.
2. Unter „Vormachen“ optional den Haken setzen. Bewegung und Aktion bestimmen. Während der Aktionspause wird nur die Bewegung als Lernziel gewertet. Bereits getroffene Entscheidungen werden beim Einschalten nicht nachträglich erfasst.
3. „Beispiele speichern“ exportiert die vorgemerkten Entscheidungen als `Lernprobe.json`. Es gibt keinen automatischen Upload. Die lokale Übungspartie überträgt für die Simulation nur den gewählten Befehl an den lokalen Prozess. Der merkt sich den aktuellen Kampf im Arbeitsspeicher. Die Beispiele verwaltet der Browser. Vor dem Schließen lassen sie sich dort löschen. Exportierte Dateien separat löschen.
4. Eine freiwillig bereitgestellte Datei privat ablegen und prüfen. Der Import erwartet die Kennung `lernarena-1`, Freigabevermerk und maximal 10.000 Beispiele. Nur normierte Beobachtungen, erlaubte Aktionen und Auswahl fließen ins Lernen ein. Keine Namen, Konten, Zeitstempel, Weltkoordinaten, Bilder oder Nachrichten. Der Vermerk allein belegt keine Herkunft. Nur absichtlich überlassene Dateien verwenden.

```sh
node tools/lernarena/experiment.mjs 10 .private/lernarena/Lernprobe.json
```

Der Nachahmungslauf schreibt `report-demo.json` und eigene Gewichte. D enthält nur Nachahmung, B und C beginnen in diesem Lauf mit dem nachgeahmten Modell. Zum Vergleich den normalen Bericht mit gleicher Laufnummer heranziehen. Die statische Ansicht liest nur die Standardberichte. Menschliche Aufzeichnungen und daraus abgeleitete Modelle bleiben privat. Für eine belastbare Aussage unterschiedliche Spielende und getrennte Übungspartien für Training und Prüfung vorsehen. Keine normalen Spielsitzungen mitschneiden.

## Was lernt das erste Modell?

- `tools/lernarena/arena.mjs` erzeugt pro Kampf eine frische Game-Instanz, eine Magierin mit Magie 35, Stab und Verbrauchsmaterial, Sonne und eine Waldwolfbegegnung nahe X −90, Z 185. Die Entfernung variiert zwischen 2,4 und 14,4 m, der Anlaufwinkel etwas, Leben und Mana beginnen bei 50–99 %. Der Wolf hat 73 LP, der Champion 1.450 LP. Das Rudel besteht aus drei bereits angreifenden Wölfen. Der Aufbau prüft keine Alarmierung des Rudels. Zeitgrenzen 20 s und beim Champion 60 s.
- A nutzt die vorhandene Steuerung mit festem Magierprofil. B wählt relativ zum nächsten Gegner eine von fünf Bewegungen sowie eine von acht Aktionen. Warten, Stab, Feuerkugel, Frostlanze, Heilung, Sternlanze, Eisblüte und Supernova stehen zur Wahl. Zielauswahl und Blickrichtung sind vorgegeben. C übernimmt die Aktionswahl von A und ersetzt die Bewegung am Entscheidungszeitpunkt durch B. Die bestehende Navigation kann zwischenzeitlich weiterwirken.
- Z verwendet das untrainierte Anfangsnetz. F steht still und priorisiert Sternlanze vor Feuerkugel und Stabangriff. E startet A mit zwölf Sekunden aktivem Kampfstatus, wodurch der Waffenwechsel anfangs gesperrt ist. Dieser Status beeinflusst auch die Bewegung. E isoliert daher den Waffeneffekt nur näherungsweise.
- `net.mjs` nutzt 14 Eingaben für eigene LP und Mana, Gegnerleben, Distanz, Anzahl, Verlangsamung, verbleibende Aktionspause und sieben Verfügbarkeiten. Acht Neuronen mit tanh und zwei getrennte Ausgaben ergeben 237 Gewichte einschließlich Bias. Das Netz kennt keine Zukunft und hat kein Gedächtnis. Bewegungen und Ziele werden relativ zur aktuellen Lage festgelegt. Die Verfügbarkeitsprüfung ist eine Vorauswahl. Der Server bleibt für Ausführung, Kosten und Treffer zuständig.
- `experiment.mjs` optimiert die Gewichte direkt mit der Cross-Entropy-Methode. 20 Kandidaten begegnen je Generation denselben fünf Gegnerstarts. Die besten fünf bestimmen die nächste Verteilung. Zehn Generationen bedeuten 1.000 Trainingskämpfe, also 50 verschiedene Startfälle. Das ist belohnungsbasierte Suche über ganze Kämpfe. PPO, GPU-Training oder Lernen im laufenden Spiel sind nicht erforderlich. Für Nachahmung gibt es zusätzlich überwachtes Lernen mit getrennten Fehlern für Bewegung und Aktion.
- Wertung pro Kampf in Punkten. Sieg +300, Tod −100, anteiliger Abbau des gesamten Gegnerlebens am Ende bis +100, je verlorenen LP −1,6, Sekunde −3 und verbrauchtem Mana −0,18. HP- und Manaabnahmen werden pro Schritt nach Verrechnung der Regeneration gemessen. Verbrauchsmaterial wird regulär abgezogen, bisher ohne eigene Wertung. Ein früher Tod kann bei aussichtslosen Kämpfen günstiger erscheinen als langes Überleben. Die Wertung vor dem nächsten Championversuch überarbeiten.
- 16 getrennte Auswahlfälle bestimmen den besten Trainingsstand. 100 Einzel-, 40 Rudel- und zwölf Championfälle bleiben bis zur Prüfung unberührt. Trainingsstarts, Auswahl, Test und Vormachen nutzen getrennte Zahlenbereiche. Zufallsfolgen für Angriffe, Schaden und kritische Treffer sind je Fall festgelegt. Die Spiel-Engine vergibt interne IDs weiterhin selbst. Im synchronen Labor wird der Zufallsgenerator nur für die Dauer von Aufbau und Spielschritt getauscht und auch bei Fehlern wiederhergestellt. Nie in einen laufenden Spielprozess einbinden.

## Befunde vom 29. Dezember 2026

Alle drei Trainingsläufe sahen ausschließlich einzelne Wölfe. Die Spalten zeigen Siege in denselben Prüffällen. Deshalb sind drei Wiederholungen keine 120 unabhängigen Rudeltests.

| Verfahren | Waldwolf von 100 | Rudel von 40 | Champion von 12 |
|---|---:|---:|---:|
| A heutige Regeln | 99 | 19 | 0 |
| E Regeln mit Kampfstatus | 100 | 20 | 0 |
| F feste Folge | 100 | 30 | 0 |
| Z untrainiert | 100 / 41 / 97 | 35 / 1 / 4 | 0 / 0 / 0 |
| B trainiert | 100 / 98 / 100 | 39 / 28 / 35 | 0 / 0 / 0 |
| C Kombination | 100 / 87 / 100 | 28 / 14 / 28 | 0 / 0 / 0 |

**Einzelkampf.** Die Schwierigkeit ist zu niedrig für einen aussagekräftigen Vergleich allein anhand der Siege. A verlor im Mittel 18,04 LP, F 5,38 LP und B 2,27 / 2,63 / 2,63 LP. F war mit 1,28 s im Mittel mindestens so schnell wie B mit 1,39 / 2,53 / 1,28 s. Die Sternlanze ist bereits eine starke Eröffnung.

**Rudel.** B gewinnt häufiger als A, benötigt im ersten Lauf allerdings 67,91 statt 42,44 Mana pro Versuch. Im zweiten Lauf von B endeten elf Kämpfe mit Zeitablauf und einer mit Tod. F schlägt B in diesem Lauf nach Siegen. Z erreicht im ersten Lauf bereits 35 Siege. Die Kombination ist unzuverlässig. Reine Bewegung ohne passende Aktionswahl reicht nicht. Als Nächstes Rückzug, abgebrochene Verfolgung, Ressourcen und Stehenbleiben getrennt auswerten, eine robuste feste Vergleichstaktik beibehalten und dann frische Prüffälle reservieren.

**Champion.** Kein Sieg. Das Netz aus Lauf 1 erreichte im Mittel etwa 33 % Lebensverlust beim Champion gegenüber etwa 13 % mit A. Für schwerere Gegner zuerst eine realistische Ausrüstung und einen Rückzug als eigenes Ziel vorsehen. Diese Messung sagt nichts über Teamleistung aus.

**Reaktionszeit.** In einem zweiten Versuch auf 40 weiteren Rudelstarts pro Modell hat nur B mit unveränderten Gewichten alle 100 statt 300 ms entschieden. Siege je Lauf bei 300 ms waren 39, 25 und 35. Bei 100 ms waren es 38, 31 und 35. Im zweiten Lauf verringerte sich die Zahl der Zeitabläufe von 14 auf 4, zugleich stiegen die Todesfälle von 1 auf 5. Alle drei Netze verloren bei kürzerem Takt im Mittel mehr Leben. Höhere Frequenz allein ist kein verlässlicher Vorteil. Die Netze sollten für den tatsächlich verwendeten Takt trainiert und Richtungswechsel begrenzt werden. Der Zusatzversuch gehört nicht zu den Wiedergaben im Studio.

**Kosten.** Auf dem Entwicklungsrechner brauchten 95 % der gemessenen Serien von 50 aufeinanderfolgenden Modellentscheidungen höchstens rund 0,073 ms. 10.000 Serien nach 2.000 zum Aufwärmen. Nur der Netzaufruf auf der CPU. Wahrnehmung, Wegfindung, Kollision, Kampfregeln, Netzverkehr und Serverlast sind darin nicht enthalten.

**Nachahmung.** Tests mit künstlichem Lehrer und automatisierten Browserentscheidungen prüfen die technische Kette. Drei absichtlich sehr einseitige Browserbeispiele mit Bewegung und Warten führten zu keinem Sieg. Eine kleine Stichprobe kann passives Verhalten verstärken. Es liegen keine menschlichen Trainingsdaten vor. Weiterhin offen sind reale Demonstrationen, Training mit 100-ms-Takt, andere Gebiete, Hindernisse und unabhängige Bestätigung vor jedem Produktiveinsatz.

## Technische Architektur

Das [Netzdiagramm](lernarena-netz.svg) zeigt die Werte einer einzelnen Entscheidung. Im [Rechenbeispiel](LERNARENA-TECHNIK.md#3-wie-das-netz-entscheidet) wird sichtbar, warum die Magierin trotz höherer Bewertung der Sternlanze eine Feuerkugel wirkt.

[Diagramm in Originalgröße](lernarena-architektur.svg). Es gibt drei getrennte Prozesse. Der Spielserver trifft weiterhin jede Kampfentscheidung nach bisherigen Regeln. Der manuelle Leselauf übergibt freigegebene Beispiele einmalig. Die Entwicklungsumgebung trainiert und bewertet Kandidaten mit künstlichen Figuren und einer eigenen Welt im Arbeitsspeicher. Eine Kopie der Konten oder der Welt wird dafür nicht benötigt.

### 1 · Vom Konto zum Beispiel

1. **Auswahl.** `server/accounts.js` sendet mit der Figurenauswahl einen kleinen Status. `client/gate.js` und `client/learningPanel.js` zeigen die Frage in vier Sprachen. Beim ersten regulären Aufruf erscheint ein modales Fenster. Ablehnen, Schließen und „Ohne Entscheidung weiter“ lassen die neue Aufzeichnung aus. Unter Lernarena bleiben die Wahl sowie getrennte Zähler für Solo und Team erreichbar. Ein automatischer Wiedereinstieg nach einem Update verbraucht die Frage nicht. Die Teilnahme ab 18 ist eine vorsichtige Produktentscheidung mit Selbstauskunft. Der Server erhält kein Geburtsdatum.
2. **Änderung.** Nur die angemeldete, ungesperrte Besitzerin oder der Besitzer in der Figurenauswahl kann die Wahl ändern. Die Nachricht `learning` enthält Version, Revision, Aktivierung und Volljährigkeitsbestätigung. Keine frei wählbare Konto-ID. Die Revision verhindert das Wiedereinschalten über einen alten Dialog auf einem zweiten Gerät. Andere Geräte prüfen bei jedem Beispiel erneut den aktuellen Status. DNT und GPC unterbinden die Erfassung auf der betreffenden Verbindung. Ein Widerruf bleibt möglich.
3. **Beobachtung.** In Version 3 erfassen die optionalen Beobachter die eigene Bewegung und manuelle PvE-Befehle aller Schulen. Bei Kampfkünsten bleibt die Beobachtung bis zur ersten Zahlung an der konkreten Aktion. Abbruch vor Verbrauch, ein Gerätewechsel oder Widerruf verwerfen sie. Autoangriffe erzeugen keine Labels. Ein Gegner, der einen Verbündeten verfolgt, ermöglicht auch Heilbeispiele aus der zweiten Reihe. Keine Aufzeichnung fremder Befehle.
4. **Datenformat.** `server/fieldObservation.js` ergänzt die Basisbeobachtung um Meditation, Teamzugehörigkeit und lokale Deckung. `lernarena-3` hat 140 Eingaben und 44 Aktionsmöglichkeiten. Bei Bewegung ist die Aktion leer. Die alte Stabprobe bleibt getrennt. Ihre Zustimmung pausiert und die nächste reguläre Auswahl fragt einmal neu. Die neue Wahl verwirft die bisherigen Beispiele. Eine Ablehnung bleibt bestehen.
5. **Speicher.** `server/learning.js` verwaltet je Konto eine private Datei unter `SAVE_FILE.learning/`. Der pseudonyme Dateiname leitet sich aus der Konto-ID ab. Nur auf dem Server zuordenbar, kein anonymes Archiv. Die Wahl bleibt bis zur Kontolöschung gespeichert. Pro Beispiel nur ganzzahliger UTC-Tag, Merkmale, Maske und Entscheidung. Maximal 512 Einträge, jeweils vom aktuellen und den 13 vorangegangenen UTC-Tagen. Bereinigung beim Start und Tageswechsel, Prüfung beim Lesen. Neue Beispiele werden mit dem Speicherzyklus getrennt und atomar geschrieben. Bei einem Absturz können die letzten Sekunden fehlen. Die Weltdatei und deren normale Sicherung enthalten diese Beispiele nicht.
6. **Widerruf.** Der Server ersetzt den Datensatz unmittelbar durch die deaktivierte Wahl ohne Beispiele. Das Löschen einer Figur entfernt sämtliche Beispiele des Kontos, damit kein Figurenbezug gespeichert werden muss. Kontolöschung entfernt die Datei. Bei Schreibfehlern die Anzeige und die Serverwarnung prüfen. Kein erfolgreicher Widerruf wird vor der Speicherung quittiert.

### 2 · Private Übergabe und Nachahmung

Auf dem autorisierten Entwicklungsrechner nach dem lokalen Simulationslauf manuell `bash tools/lernarena/compare.sh` starten. Kein öffentlicher Endpunkt, kein Zeitplan. Der Wartungszugang nutzt die vorhandene SSH-Verbindung aus der Infrastruktur. Das Skript `samples.mjs` läuft per Standardeingabe auf dem Spielserver. Es liest den aktuellen Kontobestand nur dort, prüft Sperre, Freigabe, Version und Alter und gibt ausschließlich die vier numerischen bzw. booleschen Lernfelder über eine Pipe weiter. Maximal 10.000 Zeilen, keine Zeitangabe und kein Kontoschlüssel. Bei sehr vielen Freigaben wäre vor der Nutzung eine faire Stichprobe über alle Konten nötig. Keinen Mitschnitt, keine Umleitung in eine Beispieldatei und keine Ausgabe im Terminal anlegen.

Der [gemeinsame Lernversuch](KAMPFMODELLE.md#gemeinsames-lernen-im-privaten-labor) ersetzt den früheren direkten Nachahmungslauf. Zweifach bestätigte Aktionsmuster aus freiwilligen Beispielen ergänzen das synthetische Training. Ab 20 bestätigten Mustern vergleichen wir zwei Kopien derselben Spielersteuerung auf 384 unabhängigen Prüfstarts. Der [Aufruf für eigene Welten](SERVERBETRIEB.md#7-freiwillige-menschliche-spielbeispiele) ist unabhängig vom Wartungszugang. Die Ergebnisse bleiben intern.

### 3 · Überwachung und spätere Freigabe

`monitor.mjs` vergleicht die Simulationsstände paarweise auf frischen Fällen. `alerts.mjs` prüft auch den Nachahmungsvergleich. Vorläufige Laborwarnungen je Gegnerart gelten bei mehr als zehn Prozentpunkten Abweichung der Siegquote, weniger als halbem Lebensverlust bei gleich guter oder besserer Quote, mehr als 30 % zusätzlichem Manaverbrauch, über 10 % Zeitabläufen, null Siegen oder Entscheidungen schneller als alle 300 ms. Keine Warnung bedeutet lediglich weiterprüfen. Kein automatischer Rückkanal, kein Modell im Release.

Später wiederkehrend in begrenzten Durchläufen neu trainieren. Nur Simulationsstände dauerhaft fortführen, menschliche Beispiele bei jedem Lauf frisch freigeben lassen und neu einlesen. Vor einer dauerhaften Nutzung daraus abgeleiteter Modelle müssen Einwilligung, Herkunft, Löschung und Neutraining gesondert geklärt sein. Für jede Version Spielregeln, Trainingsverfahren, Startwerte und aggregierte Ergebnisse protokollieren. Neue verdeckte Prüffälle reservieren und Training von der Auswahl und der letzten Prüfung trennen.

- **KI-Spieler** nach Rolle, Ausrüstung, Erfahrungsstufe und Gruppenstärke mit vergleichbaren Spielern messen. Auf Rettungen, Zielerfüllung, unnatürlich schnelle Reaktionen und abrupte Richtungswechsel achten. Bei Überlegenheit längere Entscheidungsintervalle, begrenzte Präzision und feste Schwierigkeitsprofile in der Arena testen.
- **Monster** separat gegen Einsteiger und erfahrene Gruppen prüfen. Todesrate der Spieler, Fluchtchancen, Vorwarnzeit und Kampfdauer je Gebiet beobachten. Bei zu hoher Schwierigkeit zuerst Verfolgung, Angriffspausen und Rudelkoordination begrenzen. Keine automatische Aufrüstung passend zum einzelnen Menschen.
- **Betrieb** erst nach ausreichend großen Stichproben, wiederholter Prüfung und menschlichen Spieltests. Zuerst ohne Einfluss mitrechnen, danach nur ausdrücklich freigegebene Versionen. Bei schlechteren Ergebnissen den Kandidaten sperren und auf die letzte geprüfte Version oder die Regel-KI zurückgehen. Diese Schalter sind geplant. Derzeit kann nur die Regel-KI live kämpfen.

## Zweite Versuchsreihe · 29. Dezember 2026

Drei weitere Läufe mit jeweils 100 Generationen, 20 Kandidaten und fünf gemeinsamen Trainingsstarts je Generation ergeben 30.000 Trainingskämpfe. Zusätzlich 10.000 Kämpfe mit gemischtem Training aus drei Einzel- und zwei Rudelstarts je Generation. Auswahl- und Testkämpfe kommen jeweils hinzu. Das Studio bezeichnet die drei reinen Läufe als Lauf 4 bis 6. Die zugehörigen internen Nummern beginnen bei 3.

```sh
for i in 3 4 5; do RUN=$i node tools/lernarena/experiment.mjs 100; done
MIXED=1 RUN=3 node tools/lernarena/experiment.mjs 100
START_RUN=3 node tools/lernarena/studio.mjs
node tools/lernarena/monitor.mjs
```

100 gemeinsame zusätzliche Rudelstarts ab Fall 900000. Entscheidungen im Vergleich alle 300 ms. Lebensverlust und Mana sind Mittelwerte pro Versuch, auch bei Niederlagen.

| Verfahren | Siege | Tode | Zeitabläufe | Lebensverlust | Mana |
|---|---:|---:|---:|---:|---:|
| Heutige Regeln | 50 | 50 | 0 | 57,99 | 41,48 |
| Feste Eröffnung | 80 | 20 | 0 | 46,38 | 46,47 |
| Lauf 4 | 99 | 0 | 1 | 4,54 | 63,87 |
| Lauf 5 | 97 | 2 | 1 | 27,51 | 76,85 |
| Lauf 6 | 91 | 9 | 0 | 33,65 | 69,00 |
| Gemischtes Training | 95 | 0 | 5 | 3,35 | 71,32 |

In den drei reinen Läufen sind die ausgewählten Gewichte nach 1.000 und 10.000 Kämpfen jeweils identisch. Mehr Wiederholungen allein lösen das Problem der engen Auswahl auf 16 Wolfsstarts nicht. Bei 100 ms statt 300 ms erreichen die drei Netze 98, 95 und 92 Siege. Beim Champion bleiben alle auf 30 weiteren Starts ohne Sieg. Das gemischte Modell hat dort 16 Zeitabläufe. Die Warnungen sprechen für eine breitere Prüfung mit weiteren Ausrüstungen, begrenzten Vorräten und Rückzugszielen. Diese Zahlen sind keine Aussage zur Stärke gegenüber echten Menschen.

Der Datenweg aus dem Spiel wurde mit einer isolierten Welt und künstlichen Eingaben geprüft, einschließlich Ablehnung, Wechsel der Sprache, Neustart, Begrenzung, Widerruf und Löschung. Die Ergebnisse dieser Tabelle enthalten keine menschlichen Daten.

## Dritte Versuchsreihe

**29. Dezember 2026 · 1.3.115 in Entwicklung.** [Infrastruktur](lernarena-infrastruktur.svg) und [technische Details](LERNARENA-TECHNIK.md#7-drei-klassen-und-das-gpu-system). Die erste Magierprobe und die bisherige Zuschaueransicht bleiben als Vergleich erhalten.

### Gegner und Charaktere

Die Arena zieht aus sechs Gruppen mit 17 unterschiedlichen Arten. Wölfe, Bären und Wildschweine bilden eine Gruppe. Daneben gibt es Orks und ihren Häuptling, Skelette mit Geistern und Spinnen, drei Dunkelelfentypen, Golems mit Drachenwesen und Kultisten sowie Trolle mit Harpyien und Baumwesen. Ein Teil der Vierergruppen trifft auf einen Champion mit zwei Begleitern. Die Simulation nutzt ein gemeinsames Testgelände und wechselt zwischen Tag und Nacht.

Die sechs Ausgangsränge sind 10, 30, 50, 75, 90 und 100. Jede Figur variiert um bis zu 14 Ränge, begrenzt auf 5 bis 100. Attribute, Ausrüstung, Bücher mit Lücken, Vorrat und anfängliche Verletzung variieren. Im Team beginnt ein Nahkämpfer vorne. Dahinter stehen zwei Schadensrollen und eine Heilerin oder ein Heiler. Der zweite Schadensplatz wechselt zwischen Magie und Fernkampf. Die Rolle ist vorgegeben. Ein anderer Teilversuch muss noch klären, wie die Gruppe sie eigenständig neu verteilt.

### Ergebnis des abschließenden Laufs

5.000 Einzelkämpfe, 2.504 normale Teamkämpfe und 2.496 Championkämpfe für das Training. Weitere 5.000 taktische Aufträge üben Rückkehr, Teamportal und Verkleidung. In gewöhnlichen Gefechten sind diese drei strategischen Aktionen ausgeblendet. Alle 75 Buchfähigkeiten kommen im gesamten Trainingsmaterial vor. Ein Trainingsbeispiel belegt noch keine Beherrschung.

| Neue Starts je Steuerung | Lehrer gewinnt | Netz gewinnt | Todesfälle Lehrer / Netz |
| --- | ---: | ---: | ---: |
| Einzelkampf | 445/480 | 446/480 | 6 / 6 |
| Viererteam | 240/240 | 240/240 | 2 / 2 |
| Viererteam mit Champion als Gegner | 221/240 | 220/240 | 21 / 28 |

Gezählt werden gefallene Figuren, auch wenn der Rest des Teams gewinnt. Ein Kampf ohne Sieg endet spätestens nach 30 Sekunden. In den Championkämpfen setzte das Netz 842 Hilfsaktionen ein, der Lehrer 798. Die Zahl enthält auch Schutz und Gruppenfähigkeiten. Eine häufige Hilfe garantiert keine rechtzeitige Rettung. Das Netz erfüllte zudem 160 von 160 neuen Aufträgen je taktischem Ziel. Dabei war die Absicht vorgegeben. Die Wahl des richtigen Zeitpunkts für einen Rückzug war keine Prüfaufgabe.

**Entscheidung** · Kein Einsatz der gelernten Steuerung im Spiel. Die normalen Gruppen sind als Vergleich zu leicht. Die Folgeserien trennen Todesfälle nach Rolle und Stärke und messen die Wege und die Zeit bis zur Heilung. Weitere Karten stehen noch aus. Die Live-Regel-KI ist von dem hier verwendeten Lehrer zu unterscheiden.

### Wiederholung

**Serie 1 auf dem dauerhaft eingerichteten GPU-System.** Der Lauf mit neuen Startlagen erzeugte in 58 Sekunden 518.920 Entscheidungen. Das Netz trainierte über 24 Epochen in 11,841 Sekunden auf der L40S. Die anschließende Simulation zum Vergleich dauerte 15 Sekunden. Die Installation und alle 4.392 Gewichte blieben nach dem Trennen der Verbindung lesbar. Ein vollständiger Lauf belegte rund 351 MiB.

| Prüfung | Siege Lehrer / Netz | Todesfälle Lehrer / Netz |
| --- | ---: | ---: |
| 480 Einzelkämpfe | 443 / 442 | 12 / 12 |
| 240 Viererteams | 240 / 240 | 1 / 3 |
| 240 Championkämpfe | 220 / 221 | 25 / 25 |

Das Netz erreichte alle 480 vorgegebenen taktischen Ziele. Die unterschiedlichen Verlustzahlen der beiden Serien sprechen für weitere unabhängige Vergleiche. Die Folgeserien sind unten dokumentiert.

Der Dauerbetrieb ist unten unter [Automatischer Laborbetrieb](#automatischer-laborbetrieb) beschrieben. Die folgenden Einzelaufrufe dokumentieren den früheren Versuchsaufbau. Manuelle Wiederholungen in einer getrennten Kopie ohne Berichtsschlüssel durchführen, damit die Nummern des Dienstes frei bleiben. Dort startet `BATTLE_SERIES=1 ~/eichenwacht-lernarena/train` einen vollständigen Lauf. Für weitere unabhängige Startlagen die Seriennummer erhöhen. Ohne Angabe wird die ursprüngliche Serie 0 wiederholt. Pro Serie verschieben sich alle Startnummern um 1.000.032. Die Trainings- und Prüfbereiche bleiben getrennt. Jeder Lauf lernt frisch. Er überschreibt keine früheren Gewichte.

Der Einstieg ruft `bash tools/lernarena/run-batch.sh` mit der installierten Node-Laufzeit und der PyTorch-Umgebung auf. Im Standardlauf trainiert nur die GPU. Fehlendes CUDA stoppt den Lauf. `--compare-cpu` startet zusätzlich den Vergleich auf der CPU. `--cpu-only` ist für einen ausdrücklichen CPU-Test vorgesehen. Die Umgebungsvariablen `WORKERS` und `PYTHON` wählen Prozesszahl und Python-Laufzeit. Der Vergleich verwendete acht Prozesse, Node.js 24.21 und PyTorch 2.6.0 mit CUDA 12.4. Die erzeugten Dateien bleiben in einem neuen privaten Laborordner. `.private/lernarena/latest` verweist nach erfolgreicher Prüfung auf das jüngste Ergebnis. Dort liegen die Parameter des Versuchs in `run.info`, die GPU-Messung in `timing.log`, das Netz in `weights.json` und der Vergleich in `results.json`. Die Sperre verhindert gleichzeitige Läufe im selben Labor. Die Anlage eines neuen Laufs ist manuell. Ein Trainingslauf erzeugt auch Rohmatrizen. Vor längeren Versuchsreihen den freien Speicher prüfen. Mit eingerichtetem Berichtsschlüssel übermittelt der Starter eine signierte Zusammenfassung an die Homepage. Er braucht keinen Zugang zu Konten.

[Simulation](../tools/lernarena/party.mjs) · [Datenpakete](../tools/lernarena/batch.mjs) · [Training](../tools/lernarena/accelerator.py) · [Warnungen und Ergebnisse](../tools/lernarena/report.mjs)

Die Startnummern 210048 bis 215047 dienen dem Training. Beim Vergleich treten beide Steuerungen an den Starts 960000 bis 960479 an. Die getrennten Aufträge beginnen bei 310000 bzw. 980000. An früheren Durchläufen mit denselben Prüfstarts wurden die drei strategischen Aufgaben ergänzt. Für eine spätere Freigabe ist ein weiterer unabhängiger Test mit frischen Startnummern nötig.

### Serien 2 bis 6 · Heilung und Meditation

Alle Läufe bleiben auf dem GPU-System. Pro Trainingsserie entstehen 10.000 synthetische Kämpfe und 5.000 taktische Aufträge. Die L40S trainiert jedes Netz frisch über 24 Epochen. Alle drei Trainingsserien enthalten alle 75 Buchfähigkeiten. Die Startlagen unterscheiden sich zwischen Serien. Für einen direkten Vergleich brauchen wir dieselben Starts innerhalb einer Serie.

| Serie | Trainingsplan | Entscheidungen | CUDA | Champion-Siege Netz / Lehrer | Gefallene Netz / Lehrer |
| --- | --- | ---: | ---: | ---: | ---: |
| 2 | Bisherige Taktik | 521.159 | 11,948 s | 210 / 210 | 28 / 25 |
| 3 | Hilfe und Formation | 529.486 | 12,316 s | 220 / 218 | 14 / 17 |
| 4 | Zusätzlich Meditation | 539.548 | 12,273 s | 216 / 211 | 17 / 36 |

Je 240 Championkämpfe in dieser Tabelle. In Serie 2 fielen 19 Tanks und neun Schadensausteiler. 73 von 128 kritischen Phasen erhielten Heilung von einem anderen Teammitglied, 59 davon innerhalb von 1,5 Sekunden. Unter den Prüfzeitpunkten vor der ersten Hilfe lagen 347 außerhalb der Reichweite der Einzelheilung, aber innerhalb von 18 m ohne direkt verfügbare Gruppenheilung. An 268 Prüfzeitpunkten fehlte das Kraut für Einzelheilung. Das sind wiederholte Beobachtungen. Die Diagnose allein erklärt keinen Todesfall. Dieselben Gewichte lieferten mit und ohne Messung dieselben Kampfergebnisse.

Der neue Lehrer setzt früher Schutz und gezielte Hilfe ein. Ein zweiter Magier kann bei kritischen Verletzungen einspringen. Eine feste Formationsregel hilft dem Heiler, mit dem Tank Schritt zu halten. Der nächste Trainingsplan ergänzt Meditation als erlernbare Entscheidung mit echter Manarückgabe und 2,4 Sekunden Aktionspause. Die Gegner, Kosten und Vorratsregeln bleiben gleich. [Technische Details und Messgrenzen](LERNARENA-TECHNIK.md#8--hilfe-und-mana-in-der-synthetischen-arena).

**Vergleichsmethode.** Für Serie 5 und 6 bleiben die Gewichte aus Serie 4 eingefroren. Zusätzlich laufen das ältere Netz aus Serie 2 und der ursprüngliche synthetische Lehrer. Alle Steuerungen bekommen pro Start dieselben Profile einschließlich passiver Manaregeneration. Die niedrigen Startwerte in Serie 6 entsprechen 22 % der sonst ausgewürfelten Manamenge. Jeder Kampf dauert höchstens 30 Sekunden.

Die erste Kontrollmessung sperrte Meditation in Eingabe und Ausgabe. In einem Orkkampf der Stufe 10 (Start 5961509) endete die Zeit, obwohl niemand meditiert hatte. Bereits die andere Eingabe beeinflusste das Netz. Für die endgültige Messung sperrt der Vergleich nur die Aktion am Ausgang. Die Vorversuche bleiben zur Nachvollziehbarkeit separat gespeichert.

| Prüfung | Starts | Mit Meditation | Aktion gesperrt | Altes Netz | Lehrer |
| --- | ---: | ---: | ---: | ---: | ---: |
| 5 · Solo | 1.440 | 1.340 / 22 | 1.339 / 23 | 1.337 / 27 | 1.342 / 22 |
| 5 · Normale Gruppe | 720 | 719 / 2 | 719 / 2 | 720 / 3 | 720 / 3 |
| 5 · Champion | 720 | 659 / 42 | 652 / 64 | 641 / 90 | 639 / 84 |
| 6 · Solo | 960 | 884 / 17 | 884 / 19 | 882 / 18 | 882 / 21 |
| 6 · Normale Gruppe | 480 | 479 / 1 | 479 / 4 | 480 / 10 | 480 / 12 |
| 6 · Champion | 480 | 427 / 29 | 426 / 71 | 415 / 82 | 411 / 81 |

Die Zahlenpaare bedeuten Siege / gefallene Figuren. In 1.200 Championkämpfen verbessert Meditation die Gesamtzahl der Siege von 1.078 auf 1.086 und senkt die Todesfälle von 135 auf 71. Es gibt zwölf zusätzliche Siege und vier verlorene Siege. In 59 Starts sterben weniger Figuren, in fünf mehr. Bei den Tanks sinkt die Zahl der Todesfälle von 84 auf 42. Die niedrigen Grundstufen 10 und 30 stellen 68 der 71 verbliebenen Todesfälle. Bei den Solomagiern sind es 245 Siege und zwei Todesfälle gegenüber 244 und fünf in 300 Fällen. Die regulären Gruppenkämpfe enden mit beiden Varianten bei 1.198 Siegen, zwei unter dem alten Netz. Keine zurückgewiesene Aktion beim Kandidaten. Alle 2.400 zusätzlichen taktischen Prüfaufträge gelangen. Vorgegebene Ziele, keine freie Entscheidung zum Rückzug.

**Einordnung.** Die Verbesserung betrifft vor allem das Überleben in der Gruppe. Die Beobachtungen stammen aus einer künstlichen Arena mit denselben Gelände- und Zeitgrenzen. Die Standardgruppen und fortgeschrittenen Profile sind für Aussagen zur Spielstärke zu einfach. Kein Modell im Spiel einsetzen. Serie 7 ergänzt Seitenschritte und Deckung. Das Netz aus Serie 4 bleibt die Referenz. Die freiwillige Stabprobe aus der Spielwelt lässt sich getrennt mit dem früheren Stabmodell vergleichen. Sie enthält weder Teamrolle noch aktive Meditation und fließt nicht in diese GPU-Läufe ein.

Auf dem GPU-System für neue Trainingsläufe `BATTLE_PLAN=mana BATTLE_SERIES=7 ./train` wählen. Die Pläne `classic` und `rescue` bleiben zum Wiederholen verfügbar. Für reine Prüfungen im Labor die Pfade der eingefrorenen Netze aus Serie 4 und 2 als `KANDIDAT` und `REFERENZ` setzen.

```sh
ROUNDS=1440 bash tools/lernarena/check-mana.sh 5 "$KANDIDAT" "$REFERENZ"
LOW_MANA=1 ROUNDS=960 bash tools/lernarena/check-mana.sh 6 "$KANDIDAT" "$REFERENZ"
```

Die Prüfung sichert pro Vergleich einen eigenen Ordner mit Prüfsummen beider Modelle und dem Bericht. Sie verändert weder die Gewichte noch den Verweis auf den letzten Trainingslauf. `betterWins` und `worseWins` zählen bei jeder Vergleichssteuerung die Starts, in denen ausschließlich der Kandidat bzw. ausschließlich die Vergleichssteuerung gewinnt. `fewerLosses` und `moreLosses` zählen Starts mit weniger bzw. mehr Gefallenen beim Kandidaten. Die Teilgruppen der Magier und Stufen sind bereits in den Gesamtsummen enthalten.

## Serien 7 bis 9

[Ergebnisse auf der Homepage](https://eichenwacht.klue.de/#lernarena) · [Übermittlung und Datenformat](LERNARENA-TECHNIK.md#9--gemeinsame-beobachtung-für-spiel-und-geländeversuch)

**Serie 7 · Deckung.** 10.000 synthetische Kämpfe, 5.000 taktische Aufgaben, 518.899 Entscheidungen und 24 Epochen in 11,908 Sekunden auf der GPU. Seitliches Ausweichen bei versperrter Sicht und während der Erholung im Fernkampf. Auf den Karten mit Hindernis gewann der neue Kandidat 620 von 640 Kämpfen, das Netz aus Serie 4 gewann 556. Im Solotest stiegen die Siege von 411 auf 469, aber auch die Todesfälle von vier auf sechs.

**Serie 8 · Monsterbewegung.** Aus 1.000 künstlichen Verfolgungen lernte ein eigenes kleines Netz Richtungsentscheidungen. Bei gleicher Geschwindigkeit und identischen Fluchtwegen zählte das Erreichen von 1,52 m Abstand mit Sichtkontakt innerhalb von acht Sekunden. Je 300 neue Versuche pro Art. Der Wolf erreichte sein Ziel 248 statt 247 Mal, der Bär 226 statt 220 Mal und der Ork 235 statt 229 Mal. Die 709 gegenüber 696 Erfolgen sind ein erster Hinweis. Der Versuch misst weder Schaden noch Rudeltaktik.

**Serie 9 · Gegenprobe ohne Nachtraining.** Neue Startlagen, eingefrorene Netze aus den Serien 7 und 4. Keine abgewiesenen Befehle. Die Teilgruppen nach Gelände überschneiden sich mit den Rollen und werden nicht erneut addiert.

| Gruppe | Kämpfe | Siege neu / alt | Todesfälle neu / alt |
| --- | ---: | ---: | ---: |
| Solo | 1.440 | 1.388 / 1.223 | 36 / 34 |
| Team | 720 | 719 / 718 | 8 / 14 |
| Champions | 720 | 652 / 615 | 60 / 67 |
| Gesamt | 2.880 | 2.759 / 2.556 | 104 / 115 |
| Davon mit Hindernis | 1.920 | 1.830 / 1.652 | 79 / 92 |
| Davon im Freien | 960 | 929 / 904 | 25 / 23 |

Die Unterschiede gelten für die gesamten Kandidaten. Der Anteil der Bewegung allein ist damit nicht bestimmt. Vor einem Einsatz besonders die zusätzlichen Todesfälle im Solokampf und im Freien untersuchen. Ohne gesonderte Freigabe bleiben alle Modelle im Labor.

## Fester Vergleich auf der Homepage

Die [Verlaufsgrafik](https://eichenwacht.klue.de/#lernarena) berücksichtigt nur Reihen mit neuem Abenteurermodell. Serien 5, 6 und 9 prüften vorhandene Modelle. Serie 8 untersuchte die Monsterverfolgung. Alle Einzelberichte bleiben im Archiv sichtbar. `anchor.mjs` misst jedes Modell und die Kontrollgruppe mit `decide` aus dem Spiel auf demselben Parcours. Die früheren Netze 0 bis 4 und 7 wurden dafür erneut geladen. Die Zahlen in `client/arenaTrend.js` stammen aus dieser Messung. Die folgenden Ergebnisse kommen aus signierten Laborberichten.

| Parcours v1 | Prüfungen | Bedeutung |
| --- | ---: | --- |
| Solo | 384 | 240 Nahkampf, 96 Fernkampf, 48 Magie durch acht Waffenarten |
| Viererteam | 192 | Normale Monstergruppen |
| Champion | 192 | Team gegen Champion und Begleiter |
| Sieg ohne Verluste | 768 | Gewonnen und alle Beteiligten am Leben |
| Monster | 900 | Wolf, Bär und Ork verfolgen je 300 identische Fluchtwege in bis zu acht Sekunden |

Solo und Team verwenden je 384 Startlagen ab 720000. Der Gegner folgt unveränderten Regeln. Die Monsterstrecke verwendet die Fluchtwege aus Serie 8. Das Labor nutzt die Anzeige weder zum Trainieren noch zur Auswahl der Kandidaten. Bei geänderten Spielregeln vor der Fortsetzung der Kurven den Parcours neu validieren oder eine neue Messreihe beginnen. Die Messwerte im Archiv stammen aus anderen, wechselnden Kämpfen. Der Vergleich mit der Spiel-KI verwendet die Kampfentscheidungen in der Simulation mit synthetischen Profilen, ohne Gespräche, dauerhafte Aufträge und Wiederbelebung. Er ist keine Messung im Livebetrieb.

## Automatischer Laborbetrieb

Der Dienst auf dem GPU-System startet um Minute 17 in jeder durch sechs teilbaren Stunde der dortigen Systemzeit. Der Benutzereintrag ruft `bash "$HOME/eichenwacht-lernarena/tools/lernarena/watch.sh"` auf. Er übersteht einen Neustart über den vorhandenen Cron-Dienst. Ein Lauf ist auf 75 Minuten begrenzt. Die Sperren von `watch.sh` und `cycle.sh` verhindern parallele Läufe. Unter 5 GiB freiem Speicher oder ohne CUDA beginnt kein neues Training. Für den Dauerbetrieb sind weder ein angemeldeter Chat noch ein Dienst auf dem Spielserver nötig.

1. `.private/lernarena/continuous/state.json` nennt die nächste Nummer, die bisher beste Laborbasis und den Schwerpunkt. Einmalig mit `registry.mjs init` aus dem geprüften Netz der Serie 7 angelegt. Bei Serie 4000 vor der Fortsetzung den Berichtsbereich und die Startnummern überprüfen.
2. Je Lauf eigener Ordner mit Plan, Elterngewichten und Abschlussmarken. Ein abgebrochener Schritt wird beim nächsten Aufruf wiederholt. Die nachfolgenden Schritte lesen nur fertige Daten. Nach Abschluss werden ausschließlich die großen, reproduzierbaren Trainingsmatrizen des eigenen Zyklus entfernt. Gewichte, Prüfdaten und kurze synthetische Bewegungsfolgen bleiben privat.
3. Pro Serie 10.000 künstliche Kämpfe und 5.000 taktische Aufgaben für die Wiederholung. Zusätzlich 1.536 eigene Kämpfe mit dem Elternnetz, davon ein Viertel mit gezieltem Schwerpunkt. Die ersten beiden Pilotläufe 10 und 11 teilten Solo und Team ungünstig nach geraden und ungeraden Startnummern auf. Ab Serie 12 bleiben alle Waffen in beiden Übungsarten vertreten. Die unabhängigen Prüfungen enthielten in allen Serien alle Waffen.
4. Ab Serie 12 erlernt ein GRU-Netz aus 1.000 Fluchtwegen die voraussichtliche Bewegung. Nur in den Übungskämpfen erhalten Wolf, Ork und Bär teilweise diese Vorhersage. Ab Serie 13 fließen auch Bewegungsausschnitte der synthetischen Gegner aus dem vorherigen Durchlauf ein. Das ist der erste wechselseitige Lernversuch. Die Verfolgungsreihe bleibt experimentell. Ihr jeweils jüngstes Netz ist kein freigegebenes Modell.
5. Die Gegenprobe umfasst 3.072 neue, gepaarte Kämpfe und 1.536 taktische Aufgaben. Bei Schwerpunkt Champions üben ab Serie 13 zusätzlich innerhalb der 1.536 eigenen Kämpfe 48 Teams gegen Weltbosse. Getrennt davon testen alle acht Bosse je vier neue Viererteams auf Rang 75 oder 100 pro Strategie. Die Bossprüfung bewertet Siege, Verluste und ungültige Befehle. Bei einer Verschlechterung bleibt der Vorgänger erhalten.
6. Im Archiv steht `review.json` für die Auswahl im Labor. Ein Kandidat muss in den gepaarten Entscheidungen mehr zusätzliche Siege als Rückschritte haben. Die Differenz muss das 1,96-Fache der Quadratwurzel aus der Zahl abweichender Siege überschreiten. Ab Serie 14 müssen zudem mindestens 20 Kämpfe je nach Steuerung unterschiedlich ausgehen. Das ist eine Heuristik für die Laborwahl. Weitere Grenzen gelten für Verluste, Aufwand, Klassen, Gegnerfamilien, Gelände, Aufgaben, Rechenzeit und Stabilität. Hinweise gegenüber der Spiel-KI sind separat ausgewiesen. Manuelle Freigabe und unabhängige Bestätigung bleiben nötig.
7. Ein Bericht ohne Übertragungsbestätigung wird beim nächsten Aufruf erneut gesendet. Gleiche Inhalte haben dieselbe Nummer. Privat bleiben Gewichte, Bewegungen, Einzelergebnisse und vollständige Protokolle. `LAB_PREVIEW=1` prüft den Bericht ohne Senden, schreibt aber weiterhin den lokalen Trainingsstand fort.

**Betrieb prüfen.** Unter `.private/lernarena/continuous/` stehen `watch.tmp` während des Laufs, `watch.log` und `last-exit` nach dem Lauf. Eine Datei `PAUSE` im selben Ordner hält vor der nächsten Phase an. Zur Fortsetzung die Datei umbenennen. Bei unvollständiger Serie die bisherige Programmversion beibehalten, bis alle Phasen mit identischen Bedingungen beendet sind. Bei Änderungen des Modellformats eine getrennte, versionierte Reihe beginnen.

| Serie | Siege des Kandidaten | Siege des Elternnetzes | Siege der bisherigen Steuerung | Gefallene Kandidat / Elternnetz | Laborwahl |
|---|---:|---:|---:|---:|---|
| 10 | 2.975 | 2.971 | 2.862 | 80 / 83 | 7 bleibt |
| 11 | 2.954 | 2.960 | 2.831 | 96 / 92 | 7 bleibt |
| 12 | 2.982 | 2.979 | 2.861 | 68 / 74 | 7 bleibt |
| 13 | 2.958 | 2.957 | 2.814 | 93 / 96 | 7 bleibt |

In Serie 13 entschied der Kandidat drei zuvor verlorene Kämpfe für sich, verlor aber zwei zuvor gewonnene. Bei den Weltbossen gewann er zwei von 32 Kämpfen, das Elternnetz drei und die bisherige Steuerung keinen. Die Monster erreichten 709 der 900 Ziele.

**Nächste Gegenprobe für Weltbosse.** Bei den 16 Prüfungen der Serie 13 mit Rang 75 verloren alle vier Figuren des Kandidaten in jedem Kampf ihr Leben. Den Bossen blieben im Mittel 32 % ihrer Lebenspunkte. Bei Rang 100 gelangen zwei von 16 Siegen, im Mittel blieben den Bossen 19 %. Zuerst die Ausstattung der simulierten Gruppen mit üblichen Viererteams vergleichen. Dann auf identischen Startlagen den Zeitpunkt des ersten Ausfalls, Heilreserven, Abstand und Schutz des Tanks erfassen. Die Weltbosswerte im Spiel bleiben unverändert. Diese Serie wurde vom Trainingsdienst abgeschlossen und automatisch auf der Homepage angezeigt.

Die zusätzliche stumme Gegenprobe mit den Ständen 7 und 13 umfasste 728 Situationen in zwölf Kämpfen. Die Ergebnisse blieben identisch zur Ausführung ohne Beobachter. Die Rücknahme des neueren Modells funktionierte. Für 100 Figuren brauchte die Labor-CPU mit Wahrnehmung und Entscheidung im Median 9,31 ms, im 95. Perzentil 10,08 ms. Das schließt die übrige Spielsimulation aus.

Im nachträglichen Weltbosstest der Serie 12 gab es bei 32 Kämpfen je Steuerung nur einen Sieg des Kandidaten, drei Siege des Elternnetzes und keinen der bisherigen Steuerung. Diese Stichprobe ist klein. Die Ausrüstung, Grundwerte, Vorräte und die starre Rollenverteilung müssen vor Aussagen zur Spielbalance mit echten Teams verglichen werden. Die feste Monsterstrecke ergab 710 von 900 erreichten Zielen, gegenüber 709 beim einfachen Netz und 696 mit Regeln. Das belegt bisher keinen belastbaren Vorteil des Gedächtnisses.

## Private Spielprobe auf Basis von 1.3.117

**Stand 29. Dezember 2026.** Die Lernwelt ist eine separate Momentaufnahme für die Sichtprüfung. Seit 1.3.118 teilt die Lernwelt die freigegebene Kampfsteuerung mit der öffentlichen Welt. Der Versuch mit vier Figuren pro Weltboss aus Serie 13 lässt keine Aussage über mehrere unabhängige Teams nach dem Beuteupdate zu.

### Spielen und vergleichen

1. Im privaten Netz mit dem separaten Testkonto anmelden und die kopierte Figur auswählen. Im Spiel steht über der unteren Leiste **Testwelt · Lernmodell**.
2. **Übung starten** bringt die Figur auf eine freie Lichtung. Nach vier Sekunden verfolgen Wolf, Ork und Bär den Übungspartner Jorin. Die Verfolgung beginnt wie nach einem direkten Treffer, ohne Eröffnungsschaden. Die Blickrichtung bestimmt, wo die Gruppe erscheint. Zuschauen oder selbst eingreifen. In dieser Welt gelten Tod und Materialverbrauch.
3. **Bisherige KI nutzen** und **Lernmodell nutzen** wechseln die Steuerung für die ganze Kopie. Für einen Vergleich jeweils eine neue Übung starten. Jorin beginnt mit derselben Ausrüstung und vollen Werten. Kritische Treffer, Wetter und eigene Eingriffe können den Ausgang beeinflussen. Bei einem Wechsel während des Kampfs steht im Ergebnis „Gemischt“.
4. **Längere Übung** vervierfacht nur für diese drei Übungsgegner die Lebenspunkte. Sie erleichtert das Beobachten längerer Bewegungsfolgen. Für Balancingvergleiche die normale Übung verwenden. Nach Sieg, Niederlage oder spätestens 90 Sekunden endet die Szene. Das Menü nennt Ergebnis und Dauer. **Zum Ausgangsort** beendet auch eine laufende Übung und bringt die Figur zurück.

### Was tatsächlich entscheidet

- Die CPU berechnet mit festen Gewichten der Serie 7 Bewegungsrichtung und erlaubte Kampfaktion von KI-Figuren gegen Monster. Die reguläre Steuerung behält Zielwahl außerhalb der Übung, PvP, Wegfindung, Ausrüstung, Gefahrenreaktionen und Rollen. Das Netz kommt in geeigneten Kampfsituationen bis 18 m zum Zug. Aktionen laufen über die normale Prüfung im Spielserver.
- Die Bewegungsvorhersage aus Serie 13 beeinflusst die Verfolgung durch gewöhnliche Wölfe, Bären und Orks mit Sichtkontakt. Champions, Ereignisgegner und Weltbosse behalten ihre bisherige Verfolgung. Die Anzeige zählt Modellentscheidungen und Kurskorrekturen der ganzen Lernwelt seit dem letzten Wechsel. Das sind keine Treffer oder Siege.
- Fehler schalten auf die bisherige Steuerung zurück. Keine automatische Übernahme neuer Modelle, kein Lernen aus dieser Sitzung und kein Rückschreiben in die Hauptwelt.

### Getrennte Kopie betreiben

Unter `.private/lernarena/<Name>/combat-s7-s13/` liegen die privaten Gewichte `7.json` und `memory.json`. Nur einen neuen Ordner mit eingeschränkten Rechten verwenden. Die Skripte kopieren aus einem lokal vorliegenden Sicherungsstand die ausgewählte Figur, KI-Profile, Weltpunkte und Hausfassaden. Menschliche Konten, alte Anmeldedaten, Gespräche, Teams, Handelsangebote und laufende Aufträge bleiben draußen. Die Registrierung ist gesperrt. Die Kopie erhält neue Kennungen und ein eigenes Konto. Die Ausgabe von `Zugang.txt` bleibt privat.

```sh
node tools/lernarena/preview/prepare.mjs "$NAME" "$SICHERUNG" "$FIGUR"
node tools/lernarena/preview/wire.mjs "$NAME"
node tools/lernarena/preview/smoke.mjs "$NAME"
```

Die Kopie verwendet den in `revision` festgehaltenen Git-Stand. Nur in ihrem Unterordner `app` werden die Versuchsmodule eingefügt. `start.json` bleibt der Ausgangsstand. Zum Start aus dem privaten Ordner ausschließlich `world.json` verwenden. Umgebung ohne Produktionszugänge, Exportziele oder externe Sprachdienste. `HOST` muss eine konkrete private IPv4-Adresse sein. VPN oder vertrauenswürdiges lokales Netz verwenden, da die Verbindung zum Spielserver selbst über HTTP läuft. Keine öffentliche Weiterleitung einrichten. Die Anwendung prüft zusätzlich Zieladresse, Herkunft der Spielverbindung und Quellnetz.

```sh
cd ".private/lernarena/$NAME"
umask 077
env -i HOME="$HOME" PATH=/usr/bin:/bin HOST="$PRIVATE_IP" PORT="$PORT" SAVE_FILE="$PWD/world.json" /usr/bin/node app/server/main.js
```

Der Server pausiert die Simulation ohne menschliche Sitzung. Die kopierten aktiven KI-Figuren bleiben während der Spielprobe wach. Jorin wird beim Übungsstart separat erzeugt und aus dem gespeicherten Figurenbestand ausgeschlossen. Der Test ohne Schreibzugriff auf Spielstände prüft Netzwerkgrenzen, Abweisung eines fremden Speicherpfads, beide Übungsvarianten, Modellaufrufe, Umschalten, Ergebnis und Rückkehr.
