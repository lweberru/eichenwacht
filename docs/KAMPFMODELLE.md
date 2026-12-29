# Eigenständige Spielwelten und austauschbare Kampfmodelle

Stand 29. Dezember 2026 · [Server betreiben](SERVERBETRIEB.md) · [Lernarena](LERNARENA.md) · [Monster-KI](MONSTER-KI.md)

## Ziel

Eine entpackte Spielversion enthält die Spielregeln, die CPU-Auswertung und eine vollständige geprüfte Kombination aus drei neuronalen Netzen. Ein Betreiber kann seine Welt damit dauerhaft ohne Verbindung zu uns betreiben. Der Ausfall eines Trainingsrechners, einer Entwicklungsumgebung oder einer Bezugsquelle hat keine Auswirkung auf laufende Kämpfe. Der Spielserver benötigt weder ein GPU-System noch PyTorch, ein Sprachmodell oder ein GitHub-Konto.

```mermaid
flowchart TB
  subgraph Lokal["Eigenständiger Spielserver"]
    W["Spielstand und Weltregeln"] --> S["Simulation auf der CPU"]
    B["Mitgelieferte Modelle"] --> M["Lokale Modellauswahl und Prüfung"]
    P["Eigene geprüfte Pakete und Vorgänger"] --> M
    M --> S
    S --> A["Erlaubte Bewegungen und Aktionen"]
  end
  subgraph Optional["Frei wählbare Quellen"]
    R["GitHub oder eigener Anbieter"]
    T["Training auf eigener oder separater GPU"]
    K["Synthetische Kämpfe und Selbstspiel"] --> T
    H["Freiwillige Beispiele"] --> V["Lokaler Vergleich mit und ohne Nachahmung"]
    U["Eigene simulierte Beispiele"] --> V
    V --> D["Nur Messwerte, kein Modellpaket"]
  end
  R -. "durch Betreiber" .-> P
  T -. "nach Prüfung" .-> P
```

Der Entwicklungsrechner dient dem Erstellen und Testen von Versionen. Auf unserer GPU teilen sich Grafikproduktion, synthetisches Training und Selbstspiel die Kapazität. Andere Betreiber können auf einem Rechner mit eigener GPU beide Rollen technisch zusammenfassen. Spiel und Training bleiben getrennte Prozesse. Ein externer Trainer braucht für synthetische Kämpfe lediglich eine Kopie des passenden Spielcodes. Er erhält keinen Zugang zur laufenden Welt.

## Betriebsarten

| Wahl | Spielbetrieb | Aktualisierung |
| --- | --- | --- |
| Klassische Regeln | Schalter im Adminbereich aus | Kein trainierter Entscheidungsweg |
| Mitgeliefert | Standard nach dem Entpacken | Mit der Spielversion |
| Festes Paket | Kopie pro Welt, anhand ihrer Prüfsumme ausgewählt | Nur durch explizite Auswahl |
| Manuell | Paket aus eigener Quelle oder vom Projekt | Prüfen, installieren, bei Bedarf zurückwechseln |
| Stabil | Vom Betreiber gewählte signierte Quelle | Nur signierte, passende und geprüfte Veröffentlichungen |
| Experimentell | Private Testwelt | Kandidaten nach technischer Prüfung |
| Eigene Quelle | Frei konfigurierter Kanal mit eigenem Vertrauensschlüssel | Gleiche Prüfung wie beim Projektkanal |

Die Modellauswahl legt die Gewichte fest. Die Schalter für Kampf-KI und Artverhalten in den Weltregeln bleiben davon unabhängig. Die Trainingsart ist eine dritte Entscheidung. Niemand muss Trainingsdaten bereitstellen, um Modelle zu beziehen.

## Wo liegen Modelle und Erfahrungen?

Der Spielserver lädt die drei neuronalen Netze in den Arbeitsspeicher. Beim Entscheiden verbindet er deren Vorschläge mit den Regeln, der Persönlichkeit, der kurzen Erinnerung an den Gegner und den örtlichen Gewohnheiten. Der Rückweg vom laufenden Spiel führt direkt in den Spielstand. Die GPU ist für diesen Kreislauf entbehrlich.

```mermaid
flowchart TB
  subgraph Labor["Optionales Trainingssystem"]
    SIM["Simulation und Selbstspiel"] --> GPU["Training und Vergleich"]
    GPU --> TEST["Kandidat prüfen und freigeben"]
  end
  subgraph Disk["Dateien auf dem Spielserver"]
    B["server/models/default/"] --> PICK["Eine Quelle auswählen"]
    L["combat-s7-s13/"] --> PICK
    TEST -. "Paket installieren" .-> PACK["world.json.models/"]
    PACK --> PICK
    SAVE[("world.json")]
    PRIVATE["world.json.learning/"]
  end
  subgraph Run["Laufende Welt auf der CPU"]
    PICK --> AI["S7, S13, M2 im Speicher"]
    AI --> ACT["Entscheidung und Spielregeln"]
    SHORT["Kurze Erinnerung pro Gegner"] <--> ACT
    ACT --> OUT["Begegnung und ihre Folgen"]
    OUT --> HISTORY["Gewichtete lokale Erfahrungen"]
    HISTORY -->|Anwenden| ACT
    HISTORY -->|Sichern| SAVE
    SAVE -->|Start| HISTORY
  end
  OUT -. "Freiwillige Beispiele separat" .-> PRIVATE
  PRIVATE -. "Privater Paarvergleich" .-> REPORT["Auswertung im Labor"]
```

Beispiel mit `SAVE_FILE=/var/lib/eichenwacht/world.json`. Bei einem lokalen Start ist die Vorgabe `data/world.json`. Der Pfad zum Programm kann sich bei jedem Release ändern, der Datenpfad bleibt erhalten.

```text
/opt/eichenwacht/current/                 aktive Programmversion
└── server/
    ├── models/default/                    mitgelieferte Basis
    │   ├── 7.json                         S7 für KI-Figuren
    │   ├── memory.json                    S13 für Bewegungsvorhersage
    │   └── monster-2.json                 M2 für Monster
    ├── modelStore.js                      Auswahl und Wechsel
    ├── monsterMemory.js                   kurzfristige Reaktionen
    ├── worldExperience.js                 örtliche Erfahrungen
    └── worldHistory.js                    Tagesstände und Wege ab 1.3.123

/var/lib/eichenwacht/                     private Daten dieser Welt
├── world.json
│   ├── settings.worldLearning             off, observe oder active
│   ├── worldExperience.rows               regionale Erfahrungswerte
│   │   └── [Eintrag].days                 Tagesstände ab 1.3.123
│   └── worldExperience.roads              Versorgungswege ab 1.3.123
├── combat-s7-s13/                         bisherige Installation, falls vorhanden
├── world.json.models/                     optionaler Paketspeicher
│   ├── active.json                        Auswahl, Verlauf, Sperre und bereitgestellte Pakete
│   └── <Prüfsumme>.json                   geprüfte Kombination aller drei Netze
└── world.json.learning/                   freiwillige Beispiele, falls aktiviert

.private/lernarena/continuous/             nur in der separaten Laborkopie
├── state.json                             aktueller Versuchsstand
└── <Serie>/                               Kandidat, Messwerte und Bewertung
```

Die eingerückten Einträge unter `world.json` sind JSON-Felder. Die Datei enthält auch Konten und Spielfortschritt und bleibt privat. Der Server sichert sie alle fünf Sekunden und beim geregelten Herunterfahren über eine temporäre Datei und anschließendes Umbenennen. Bei einem abrupten Ausfall kann die jüngste Änderung seit dem letzten Speichern fehlen. Laufende Gegnerkontakte werden beim nächsten Start neu aufgebaut. `memory.json` enthält die trainierten Gewichte zur Vorhersage, keine Erinnerungen an einzelne Spieler.

**Welche Quelle gewinnt?** Eine ausdrückliche Auswahl in `active.json` hat Vorrang. Fehlt sie, prüft der Server das bisherige Verzeichnis `combat-s7-s13/` neben der Weltdatei. Ohne dieses Verzeichnis greift die mitgelieferte Basis. In der bestehenden Produktionsinstallation ist beim Wechsel auf 1.3.122 das bisherige Verzeichnis mit allen drei Netzen vorhanden. Ein eigener frischer Server kommt mit der mitgelieferten Basis aus. Der Server prüft die Auswahldatei alle drei Sekunden. Eine neue Trainingsserie im Labor schaltet keine Spielwelt um.

**Was muss mit umziehen?** Für dieselbe Geschichte braucht man den Spielstand. Für dasselbe Kampfverhalten gehören die passende Spielversion und gegebenenfalls das bisherige Modellverzeichnis oder der ausgewählte Paketspeicher dazu. Wer nur das Modell weitergibt, gibt keine lokalen Erfahrungen weiter. Die privaten Aktionsbeispiele sind für den Spielbetrieb entbehrlich und unterliegen eigener Einwilligung und Aufbewahrung. Weitere Betriebsdaten und Sicherungen beschreibt die [Betreiberanleitung](SERVERBETRIEB.md#4-sicherung-wiederherstellung-und-updates).

## Was ein Paket enthält

Das Basismodell liegt unter [server/models/default](../server/models/default) und wird mit dem vorhandenen Serverpaket ausgeliefert. Die drei freigegebenen Dateien enthalten ausschließlich Zahlenfelder. Die Entwicklerinstallation mit bisherigen Modellen neben dem Spielstand bleibt kompatibel.

| Komponente | Datei im Basismodell | Paketfeld | Vertrag |
| --- | --- | --- | --- |
| KI-Abenteurer S7 | `7.json` | `players` | 140 Eingaben, 24 verdeckte Einheiten, fünf Bewegungen und 44 Aktionen, 4.609 Zahlen |
| Vorhersage S13 | `memory.json` | `prediction` | GRU mit vier Eingaben, zwölf Zustandswerten, zwei Ausgaben, 674 Zahlen |
| Monster M2 | `monster-2.json` | `monsters` | 24 Eingaben, 32 verdeckte Einheiten, neun Vorschläge, 1.097 Zahlen |

M2+ kombiniert M2 mit der Kurzzeiterinnerung und den Artprofilen im Servercode. Die Auswahl erlaubter Ziele, Reichweite, Kosten, Lebenspunkte und Schadensregeln bleiben beim Spielserver. Auch das kurzfristige Gegnergedächtnis verbleibt im Arbeitsspeicher. Ein Modellwechsel beginnt mit leerem Gedächtnis.

Das Transportformat ist **eine JSON-Datei** mit genau fünf Feldern. `format` ist `eichenwacht-combat-1`, `version` eine vom Betreiber vergebene Kennung, dazu kommen die drei Zahlenfelder. Die Formatnummer muss sich ändern, wenn sich Bedeutung oder Reihenfolge von Eingaben und Aktionen ändern. Eine neue Trainingsserie allein ändert das Format nicht. Der Trainer kann einzelne Netze ersetzen, der Betreiber installiert immer eine vollständige Kombination.

[Modellverwaltung](../server/modelStore.js) und [Bedienprogramm](../tools/models.mjs) prüfen die Größe bis 512 KiB, Kennung, Struktur, Dimensionen und endliche Gewichte mit Betrag kleiner als 100. Die Dateien des Basismodells haben im Code hinterlegte SHA-256-Prüfsummen. Für fremde Pakete muss der Betreiber die erwartete Prüfsumme aus einer vertrauenswürdigen Quelle angeben. Eine selbst berechnete Prüfsumme beweist weder Herkunft noch Spielbalance.

## Wechsel und Fehlerfälle

1. Der Betreiber prüft ein Paket in einer eigenen Testwelt. Die Trainingsausgabe allein bewirkt keine Freigabe.
2. Die Installation schreibt unter `<SAVE_FILE>.models/` eine vollständige Kopie mit Prüfsumme als Dateinamen. Eine lokale Sperre verhindert zwei gleichzeitige Schreibvorgänge.
3. Erst nach der Prüfung ersetzt das Werkzeug die kleine Datei `active.json` per Umbenennung. Sie enthält die aktuelle Auswahl, den Verlauf und die bereitgestellten Pakete. Mehrere Welten dürfen sich einen Elternordner teilen.
4. Der Spielprozess überwacht nur die lokale Auswahldatei. Er prüft das Paket erneut, baut beide Steuerungen vollständig auf und tauscht sie zwischen zwei Simulationstakten gemeinsam aus. Offene Verbindungen bleiben erhalten.
5. Scheitert das Nachladen, läuft die bisherige Kombination weiter. Beim Kaltstart versucht der Server den gespeicherten Vorgänger und anschließend das Basismodell. Bei Ausfall aller geeigneten Modelle bleiben die klassischen Regeln verfügbar. Laufzeitfehler der Steuerung lösen den bestehenden Rückfall auf die einfachere Steuerung aus.
6. Ein manueller Rückwechsel ist sofort möglich. Das Verfahren ändert keine Figur und trainiert kein Modell. Ein Rückfall beim Laden lässt die Auswahl auf der Platte bestehen. Bei einem Laufzeitfehler eines Wechselpakets greift die gesonderte Rücknahme.

## Wie die Spielwelt eigene Erfahrungen sammelt

**W01 · Regionale Gewohnheiten, ab 1.3.122 im Repository.** Zwei Welten können mit exakt denselben drei Netzen beginnen und nach einigen Abenden unterschiedlich wirken. Ein Rudel kann seine Bögen weiter ziehen, eine Gruppe Reisender enger zusammenbleiben. Wenn sich die Verhältnisse ändern, kann beides wieder verschwinden. Eine gelungene Veränderung muss sich aus der Geschichte der Welt erklären lassen. Eine höhere Siegquote ist dafür kein Kriterium.

```mermaid
flowchart LR
  A["Kampf in der Wildnis mit KI-Beteiligung"] --> B["Folgen für KI und Monster"]
  B --> C["Erfahrungswerte pro Landschaft und Monsterfamilie"]
  C --> D["Spielstand der eigenen Welt"]
  D --> C
  C --> E["Regionale Tendenzen in der Verwaltung"]
  C -->|Anwenden| F["Teamverhalten, freie Jagd und Manöver"]
  G["Persönlichkeit, Art und Kampfmodell"] --> F
  F --> A
  H["Zeit und neue Beobachtungen"] -->|Altes verliert Gewicht| C
```

Der Server führt auf der CPU fortlaufend drei gewichtete Schätzungen. [worldExperience.js](../server/worldExperience.js) verbindet die Folgen aus [game.js](../server/game.js) mit den späteren Entscheidungen. Der lokale Kreislauf funktioniert auch, wenn niemand spielt und ausschließlich KI-Figuren unterwegs sind, sofern die Welt weiter simuliert wird. Die Welt verändert keine Netzgewichte. Ein Modellwechsel lässt ihre Erfahrungen bestehen. Kopiert man den Spielstand, übernimmt die Kopie die bisherige Geschichte und entwickelt sich danach eigenständig.

| Beobachtung | Mögliche Folge im Modus „Anwenden“ |
| --- | --- |
| Eine KI fällt, überlebt mit zwischenzeitlich höchstens 45 % Leben oder bleibt über dieser Grenze. | Nach Verlusten wählen KI-Figuren bei freier Jagd vorsichtiger und können sich früher hinter eine andere Frontfigur zurückziehen. Nach weniger gefährlichen Begegnungen kann die Vorsicht wieder sinken. |
| Eine verwundete KI bekommt binnen acht Sekunden aus dem eigenen Team Heilung. | Wiederholte Hilfe kann den Abstand zur Teamleitung verkürzen und KI-Heiler früher reagieren lassen. Auch ein Mensch kann diese Erfahrung ermöglichen. Ausbleibende Hilfe kann den Zusammenhalt wieder lockern. |
| KI-Figuren treffen ein Monster direkt aus höchstens fünf Metern Entfernung oder von weiter weg. | Häufiger Fernkampf begünstigt weitere Bögen, Nahkampf engere. Die Beweglichkeit der Art bestimmt die Stärke. Die eigentliche Wahl bleibt bei den verfügbaren Manövern der Monster-KI. |

**Beispiel.** Ein Mensch heilt in einem gemischten Team immer wieder eine KI nach Wolfsangriffen. Später können auch andere Teams in dieser Gegend etwas enger reisen. Das ist eine regionale Gewohnheit. Ob eine bestimmte Figur dem Menschen persönlich vertraut, ist eine andere Frage. Bei reinen Menschenkämpfen entsteht hier kein Eintrag. Der letzte Treffer darf von einem Menschen stammen, wenn die KI kurz zuvor beteiligt war.

### Grenzen und Nachvollziehbarkeit

- Die Begegnung endet mit dem Tod des Monsters oder einer beteiligten KI. Nach 15 Sekunden ohne weiteren KI-Kontakt verfällt die Zuordnung. Pro Landschaft und Familie zählt höchstens eine Begegnung in zehn Sekunden. Damit prägt eine einzige Salve gegen ein Rudel die Gegend kaum. Die Landschaft des Heimatpunkts zählt auch bei einer Verfolgung über eine Grenze.
- Für jede Größe verlieren alte Beobachtungen nach 36 Stunden die Hälfte ihres Gewichts. Jede neue Beobachtung derselben Größe multipliziert das bisherige Gewicht zusätzlich mit 0,86. Die gewichtete Summe wird durch das Gewicht plus zwei neutrale Stimmen geteilt. Erst über zwei wirksamen Stimmen wächst der Einfluss bis zur dritten an. Jede Größe kann für sich verblassen.
- Die Grenzen liegen bei 1,2 Metern für den Abstand beim freien Folgen, 16 % für die Auswahl der Beute, zwölf Prozentpunkten beim Rückzug und acht Prozentpunkten für frühere Fremdheilung. Beim Umkreisen sind es höchstens 22 Zentimeter, beim Flankieren 16 %. Angriffswerte, Kosten, Lebenspunkte, Beute und vorgegebene Jagdziele bleiben gleich. Weltbosse, Champions, Ereignismonster, Dungeons und PvP liefern keine eigenen Erfahrungen.
- Der Spielstand enthält unter `worldExperience` höchstens 256 regionale Einträge mit Familienkennung, Anzahl, Zeit und gewichteten Summen. Kontakte während des Kampfes bleiben flüchtig. Es gibt hier weder einen Verlauf einzelner Spieler noch einen Export zum Trainingssystem. Das freiwillige Sammeln menschlicher Aktionsbeispiele bleibt separat.
- [Verwaltung und Betriebsarten](SERVERBETRIEB.md#5-kampfmodelle-auswählen) zeigen die zuletzt berührten Kombinationen. [Tests](../tests/worldExperience.test.js) vergleichen dieselbe Wolfsart in zwei Gebieten mit vorgegebenem Manöver, kehren die Erfahrung um und prüfen Neustart, Verblassen und Abschalten. Ein weiterer Vergleich lässt M2 in beiden Modi in denselben 1.000 Ausgangslagen mit abklingendem Angriff frei entscheiden. Nach sechs Fernkampfbegegnungen verlängerte sich der mittlere Schritt bei gewähltem Umkreisen von 1,50 auf rund 1,63 Meter. Das sind einzelne Manöver, keine 1.000 vollständigen Kämpfe. Damit ist die Richtung der Änderung geprüft. Wie auffällig sie im freien Spiel ist, bleibt zu beobachten.

### W02 · Wandel über sieben Tage

Ab 1.3.123 zeichnet [worldHistory.js](../server/worldHistory.js) pro Kombination aus Landschaft und Familie mit jeder berücksichtigten Begegnung den jüngsten Stand des UTC-Tages auf. Pro Eintrag gibt es höchstens sieben Tagesstände. Der Server zeigt nur die letzten sieben Kalendertage. Jede Zeile in `worldExperience.rows[].days` enthält den UTC-Tag seit 1970 sowie die gerundeten Indizes für Vorsicht, Teamhilfe und Umkreisen. Die Skala von −100 bis +100 beschreibt die Richtung und Stärke der Erfahrung. Sie ist weder eine Siegquote noch ein prozentualer Kampfbonus.

Ein Punkt lässt den Tag ohne Beobachtung frei. Eine Null bedeutet eine neutrale Tendenz, etwa bei geringer Datenmenge. Die Textzeile beschreibt die aktuelle, zeitlich abgeschwächte Wirkung. Die Tabelle zeigt den damaligen Stand. Beim Update von 1.3.122 bleiben die Summen erhalten. Die erste neue Begegnung beginnt die Zeitreihe. Eine ältere Tagesgeschichte lässt sich aus den Summen nicht rekonstruieren.

### W03 · Umwege nach Überfällen

Ab 1.3.123 meldet [regionalRecovery.js](../server/regionalRecovery.js) den Verlust des Fuhrmanns oder die Ankunft eines Versorgungswagens nach einem Hinterhalt. Abgelaufene oder abgebrochene Geleite liefern kein Ergebnis. Pro Abschnitt merkt sich die Welt den auf acht Meter gerundeten Ort des Hinterhalts, Ankünfte, Verluste, Zeit und die aktuelle Risikoeinschätzung. Die letzten 48 Abschnitte stehen in `worldExperience.roads`. Es gibt keine Aufzeichnung der Reisenden oder ihrer Wege.

```mermaid
flowchart LR
  A["Öffentlicher Versorgungswagen"] --> B{"Geleit entschieden?"}
  B -->|"Fuhrmann fällt"| C["Risiko steigt"]
  B -->|"Wagen kommt nach Überfall an"| D["Risiko sinkt"]
  C --> E["Abschnitt in world.json"]
  D --> E
  E --> F["Mut und Nähe zum Ziel berücksichtigen"]
  F --> G["Freie Reise einer einzelnen KI"]
  G --> H["Wegkosten vergleichen"]
  H --> I["Direktweg oder Umweg"]
```

Der Verlust eines Fahrers erhöht den Wert um 0,70 bis höchstens 1. Eine sichere Ankunft senkt ihn um 0,36 bis mindestens 0. Ohne weitere Beobachtungen halbiert er sich alle 72 Stunden. Bei einem Verlust lässt eine erste erfolgreiche Eskorte mutige Figuren schon zurückkehren. Eine zweite kann auch die vorsichtigen überzeugen. Auf einer schmalen Brücke darf die Wegsuche den direkten Weg weiter wählen.

Die [Wegsuche](../server/navigation.js) berücksichtigt diese Kosten nur beim Planen freier Reisen einzelner KI-Figuren. Laufende Kämpfe, Flucht, Teams, feste Missionen, Geleite und Ziele innerhalb von zwölf Metern um die Gefahrenstelle bleiben ausgenommen. Der Versorgungswagen selbst folgt weiter seiner geprüften Strecke. Die Auswertung nutzt dieselben drei Betriebsarten wie W01. Sie ändert keine Kollisionen, Wegrechte oder Belohnungen.

**Prüfmaßstab für die weitere Entwicklung.** Beobachte bei gleicher Ausgangslage Unterschiede zwischen Gebieten, die Rückkehr zu früheren Gewohnheiten und die Vielfalt der Manöver. Siege, Todesfälle und Rückzugsmöglichkeiten bleiben Kontrollen für das Balancing. Neue Handlungen und soziale Traditionen entstehen aus diesen drei Schritten noch nicht.

## Wo kommen die Lernergebnisse zusammen?

**Heute gibt es eine aktive Kombination je Welt.** Die Gewichte bleiben während des Spielens fest. Die drei Netze erfüllen unterschiedliche Aufgaben. Der Spielserver speichert bei Einwilligung Beispiele für einen späteren Vergleich. Das Kurzzeitgedächtnis kann schon im aktuellen Kampf auf eine Finte reagieren. Mit dem Ende der Erinnerung ist dieser Effekt weg. Der regionale Erfahrungsspeicher wirkt unabhängig davon über viele Kämpfe hinweg, sobald die Verwaltung „Anwenden“ wählt. Dabei entsteht keine neue Version des Netzes.

```mermaid
flowchart TD
  A["Freiwillige PvE-Aktionen im Spiel"] --> B["Private Beispiele auf dem Spielserver"]
  B --> C["Privater Vergleich"]
  D["Eigene synthetische Beispiele im Vergleich"] --> C
  C --> E["Auswertung mit und ohne Nachahmung endet hier"]
  F["Bester bisheriger KI-Spieler im Labor"] --> G["Simulierte Kämpfe und Training auf der GPU"]
  F --> C
  G --> I["Bewertung des Kandidaten"]
  I -->|bestanden| F
  I --> J["Laborbericht"]
  G --> K["Spieler und Bewegungsprognose zur Auswahl"]
  L["Getrennte Serie für Monsterfamilien"] --> M["Monsternetz zur Auswahl"]
  K --> N["Gezielt zusammengestelltes Testpaket"]
  M --> N
  N --> O["Betreiber prüft im Zusammenspiel"]
  O -->|Freigabe| P["Ein aktives Paket je Welt"]
```

| Vorgang | Datenweg und Ergebnis |
| --- | --- |
| Spielbetrieb | [Erfassung](../server/learning.js) speichert erlaubte Zustände, Bewegungen und Aktionen getrennt von den Gewichten. Die Auswahl der Modelle bleibt unverändert. |
| Privater Vergleich | [Paarversuch](../tools/lernarena/pairedRun.mjs) trainiert zwei Kopien derselben synthetischen Spielersteuerung mit und ohne geprüfte menschliche Ideen. Nur die Auswertung bleibt übrig. |
| Regelmäßiger Laborlauf | [Zyklus](../tools/lernarena/cycle.sh) verwendet simulierte Kämpfe. Der [Index](../tools/lernarena/registry.mjs) wählt die Spielersteuerung für den nächsten Lauf. Die Bewegungsprognose kann auf dem vorherigen Prognosestand und simulierten Bewegungen aufbauen. Das Training der Monsterfamilien erfolgt separat. |
| Freigabe | [Paketbau](../tools/models.mjs) fasst genau eine Spielersteuerung, eine Prognose und ein Monsternetz zusammen. Die öffentliche Verlaufsgrafik zeigt Messungen. Ein Laborbericht ändert keine Auswahl auf einem Server. |

Beispiel mit einer Magierin, die während einer Kampfpause meditiert. Mit Zustimmung kann die Aktion ein Beispiel für den manuellen Vergleich liefern. Der folgende GPU-Lauf kann Meditation unabhängig davon in eigenen Kämpfen erproben. Auch wenn anschließend besseres Manamanagement messbar ist, lässt sich daraus kein Einfluss dieser Spielerin ableiten.

### Gemeinsames Lernen im privaten Labor

Die KI soll gute Ideen von Menschen übernehmen und sie gegen das beste bisherige synthetische Modell prüfen. Die vorhandenen Aufzeichnungen enthalten den Zustand vor einer erlaubten Handlung. Sie verraten weder deren tatsächlich verursachten Schaden noch den Ausgang des ursprünglichen Kampfs. Darum ist jede beobachtete Aktion zunächst ein Vorschlag. Das Verfahren bewertet ihre Übertragbarkeit in der Simulation. Es vergibt keine Noten an Menschen.

```mermaid
flowchart TD
  H["Freiwillige Aktionen"] --> K["Gleiche Muster zusammenfassen"]
  S["Synthetische Spielersteuerung aus dem GPU-Labor"] --> P["Paarweise Wiederholung"]
  K --> P
  P -->|Zweimal besser| G["Aktion in simulierter Situation"]
  P -->|Unklar oder schlechter| X["Keine Übernahme"]
  G -->|Ab 20 Mustern| B["B · 60 % Simulation, 25 % eigenes Spiel, 15 % geprüfte Vorschläge"]
  S --> A["A · gleiche Situationen, 15 % bisherige Aktionen"]
  S --> B
  A --> T["384 gemeinsame Prüfstarts"]
  B --> T
  T --> R["Privater Vergleich der Summen"]
```

**1. Vorschläge prüfen.** Die [Übergabe](../tools/lernarena/samples.mjs) prüft Konto, Sperre, aktuelle Freigabe und Alter. Der [Vergleich](../tools/lernarena/paired.mjs) verwirft ungültige Masken und überspringt reine Bewegungen, Warten, laufende Abklingzeit des Angriffs und künstliche Übungsaufträge. Er fasst gleiche Aktionen nach Waffenart, Team, Rolle, Sichtlinie, Einschränkungen, Entfernung, Gegnerzahl und groben Bereichen für Leben, Hilfsbedarf, Mana und Ausdauer zusammen. Häufiges Drücken derselben Taste gibt einer Idee im gleichen Kontext kein zusätzliches Gewicht.

**2. Den Unterschied einer einzelnen Aktion messen.** In den ersten beiden passenden, unterschiedlichen Startlagen muss die Aktion verfügbar sein und sich von der Wahl des Elternmodells unterscheiden. Wir wiederholen den Kampf mit demselben Zufallsstart. Nur an dieser Stelle ändern wir die gewählte Aktion, die Bewegungsentscheidung bleibt gleich. Danach handelt dasselbe Elternmodell in der veränderten Lage. Die normalen Spielregeln gelten weiterhin.

- Der Simulator muss die Aktion bestätigen. Beide Läufe müssen ohne abgewiesene Befehle bleiben.
- Die Variante muss gewinnen und darf keine zusätzlichen Todesfälle verursachen. Der Mehrverbrauch darf höchstens eine Einheit pro Gruppenmitglied im Mittel betragen.
- Der [Kampfwert](../tools/lernarena/experience.mjs) muss sich je Versuch um mindestens 0,005 verbessern. Er gewichtet Sieg, Todesfälle, verbleibende Gesundheit, Verbrauch und Dauer. Das ist eine erste Versuchsschwelle, keine statistische Signifikanz.
- Schon ein Fehlversuch beendet die Prüfung dieses Musters. Es gibt keine Suche nach zwei günstigen Ausnahmen. Ohne zwei Belege lernt das Netz nichts daraus. Die Suche ist auf 192 Solo- und 192 Teamstarts sowie insgesamt 2.048 Wiederholungen begrenzt.

**3. Kontrolliert nachtrainieren.** Ab 20 verschiedenen bestätigten Mustern erhalten zwei Kopien derselben Spielergewichte gleich viele Lernschritte in gleicher Reihenfolge. Je Block dienen zwölf Aktionen des simulierten Lehrers und fünf aus eigenen erfolgreichen Kämpfen ohne Todesfälle als gemeinsame Übung. Für drei weitere identische simulierte Beobachtungen nutzt A die ursprüngliche Entscheidung und B die geprüfte Alternative. Pro Muster wird nur die erste bestätigte Simulation verwendet. Ganze Blöcke, maximal 64, zwei Durchgänge mit anfänglicher Lernrate 0,001. Das Verhältnis 60/25/15 gilt für diese zusätzliche Lernphase. Es beschreibt weder das gesamte GPU-Training noch Anteile an den Modellgewichten.

Der Versuch trainiert nur die Aktionsauswahl. Er verwendet simulierte Eingaben und übernimmt weder die originalen Merkmale eines Menschen noch dessen Bewegungsrichtung als Trainingsziel. Wegen der gemeinsamen inneren Schicht können sich Bewegungen trotzdem indirekt ändern. Die Prognose und das separate Monsternetz werden hier nicht trainiert.

**4. Vergleich lesen.** Die Prüfstarts überschneiden sich weder mit den Vorauswahlen noch mit der Übung. Es gibt 192 Solokämpfe, 96 normale Teamkämpfe und 96 Championkämpfe je Variante. Gemessen werden Siege, Todesfälle, Materialverbrauch, abgewiesene Befehle und Dauer in Spieltakten. `onlyA` und `onlyB` zählen Startlagen, in denen ausschließlich die jeweilige Variante gewinnt. `interventions` beschreibt die Prüfung einzelner Vorschläge einschließlich verworfener Ideen. Erst `results` vergleicht zwei trainierte Netze. Bei `insufficient` fehlt dieser Teil bewusst.

**5. Grenzen der Freigabe.** Beide Versuchsnetze bleiben im Arbeitsspeicher. Weder der synthetische Modellindex noch das Spiel, die Homepage oder ein öffentliches Paket erhalten die Daten oder Gewichte. Jeder neue Versuch liest die aktuellen Freigaben neu ein. Die [Betreiberanleitung](SERVERBETRIEB.md#7-freiwillige-menschliche-spielbeispiele) beschreibt den Einzelaufruf und die optionale lokale Kopplung. Bei getrennten Rechnern wird nur das synthetische Elternmodell zum privaten Vergleich gebracht.

Als Nächstes sollen mehrere unabhängige Serien, die Abdeckung verschiedener Spielweisen und die Auswirkungen auf seltene Situationen geprüft werden. Derzeit werden die ersten passenden Fälle verwendet. Eine breite, nach Rollen und Erfahrungsstufen ausgewogene Stichprobe ist damit noch nicht garantiert. Eine dauerhafte Übernahme setzt zusätzlich eine gesonderte Prüfung von Verwendungszweck und Widerruf sowie eine Freigabe der Spielbalance voraus.


### Technische Probe mit künstlichen Vorschlägen

Der Test am 29. Dezember 2026 ersetzte die menschliche Eingabe vollständig durch künstliche Beispiele. Ausgangspunkt war S7 über den lokalen Laborindex. 31 von 1.474 Mustern bestanden beide Prüfungen. Zehn vollständige Blöcke enthielten insgesamt 120 Lehreraktionen, 50 eigene Aktionen und 30 Vergleichsfälle.

| Kontrollgröße | A mit bisherigen Aktionen | B mit künstlichen Alternativen |
| --- | ---: | ---: |
| Siege solo | 186 / 192 | 186 / 192 |
| Siege Team | 96 / 96 | 96 / 96 |
| Siege Champion | 86 / 96 | 88 / 96 |
| Todesfälle | 5 | 4 |
| Verbrauch | 4.304 | 4.178 |
| Abgewiesene Befehle | 0 | 0 |

Dieser Lauf prüft ausschließlich den technischen Weg durch beide Trainingszweige. Er erlaubt keine Aussage zum Nutzen menschlicher Erfahrung. Bei der ersten privaten Stichprobe fehlten ausreichend bestätigte Muster. Es gab daher keinen entsprechenden Modellvergleich mit echten Entscheidungen.

## Lernen und Freigabe

- **Synthetisches Training** deckt unterschiedliche Stufen, Klassen, Zauber, Ausrüstung, Gelände, Mana, Teams und Gegner in wiederholbaren Kämpfen ab.
- **Selbstspiel** nutzt im fortlaufenden Labor das Zusammenspiel aus trainierter Spielersteuerung und Bewegungsprognose. Das Netz für die neun Monsterfamilien wird in einer eigenen Versuchsreihe trainiert. Nicht jede Serie verändert alle drei Modellfamilien.
- **Nachahmung** wird separat mit freiwillig freigegebenen Beispielen verglichen. Die lokale Standardserie benötigt keine menschlichen Daten. Spielstände, Konten, Einzelbeispiele und Schlüssel sind kein Teil des Modellpakets. Für eine Veröffentlichung künftig aus menschlichen Beispielen trainierter Gewichte ist eine separate Prüfung des vorgesehenen Verwendungszwecks eingeplant.

Unser Labor sieht einen Versuch alle sechs Stunden vor. Ein Kandidat muss sich am Vorgänger, den festen Prüfstarts und der Regelsteuerung messen. Erfolg umfasst erreichbare Fluchtwege, typische Artmerkmale, Verbrauch, Todesfälle, Dauer, korrekte Befehle und CPU-Aufwand. Die gesamte Kombination muss der Betreiber auch dann prüfen, wenn nur ein Netz gewechselt hat. Eigene Prüfungen für Anfänger, Champions, Wasser, Weltbosse und mehrere Teams bleiben wichtig. Eine höhere Siegquote der Monster ist kein Freigabeziel.

## Freigabe und Betrieb ab 1.3.124

```mermaid
flowchart LR
  A["GPU-Labor oder Basismodell"] --> B["Paket mit drei Netzen"]
  B --> C["Herausgeber signiert Kanal und Prüfangaben"]
  C --> D["Dateiordner oder HTTPS"]
  D --> E["Betreiber prüft Signatur und Paket"]
  B --> F["Lokale Prüfung mit bekannter Prüfsumme"]
  E --> G["Bereitgestellt je Welt"]
  F --> G
  G --> H["Vergleich mit gewähltem Paket auf der CPU"]
  G --> I["Manuelle Entscheidung im Adminbereich"]
  H --> I
  H --> J["Optional bei expliziter Freigabe und stabiler Quelle"]
  I --> K["active.json"]
  J --> K
  K --> L["Spielserver tauscht drei Netze zusammen aus"]
  L --> M["Fehler oder wiederholt zu langsam"]
  M --> N["Vorgänger wählen und Auswahl sperren"]
  N --> K
  W["world.json mit örtlichen Erfahrungen"] --> L
```

Der [Katalog](../tools/catalog.mjs) erzeugt je Veröffentlichung einen signierten Eintrag pro Kanal. Der Ed25519-Schlüssel des Herausgebers bestätigt die exakten UTF-8-Bytes des Felds `body`. Die Signatur liegt separat in `signature` als Base64. Der Inhalt nennt Format, Version, Kanal, SHA-256 der Datei und ihrer drei JSON-Zahlenfelder, Vorgänger, Herkunft und Prüfzahlen. Die Formatnummer bestimmt die Kompatibilität. Die Signatur bietet keinen Schutz gegen das erneute Anbieten einer älteren gültigen Veröffentlichung. Deshalb ist die Quelle eine ausdrückliche Betreiberwahl mit separatem Vertrauensschlüssel. Der Server selbst fragt keine Quelle ab.

In `<SAVE_FILE>.models/active.json` stehen `generation`, `current`, `previous`, bis zu fünf verschiedene Vorgänger unter `history`, bis zu acht zuletzt bereitgestellte Pakete samt Kanal unter `staged`, `frozen` und ggf. `failed`. Die alten zwei Felder reichen zum Einlesen. Die Auswahl ist je Welt gesperrt, solange ein Schreibvorgang läuft. Die Verwaltung prüft beim Bestätigen, ob sich die Ansicht zwischenzeitlich geändert hat. Die eigentlichen Pakete bleiben als `<SHA256>.json` erhalten. Nur die Auswahlliste ist begrenzt.

### Prüfung und Rücknahme

[Der Vergleich](../tools/lernarena/packageTrial.mjs) setzt beide vollständigen Pakete auf dieselben synthetischen Starts an. Er verwendet Solo-, Team-, Champion-, Boots- und Weltbosskämpfe mit zwei Teams beim Boss. Die Abweichungen werden je Gruppe beurteilt. Die folgenden Grenzen sind erste technische Leitplanken für die optionale automatische Freigabe.

| Messwert | Auffällig bei |
| --- | --- |
| Siege oder verbleibender Boss-Lebensanteil | mehr als 8 Prozentpunkten Unterschied in beide Richtungen |
| Todesfälle | mehr als 0,15 Unterschied pro Kampf |
| Kampfdauer | über 20 % Unterschied |
| Verbrauch | über 120 % des Vergleichswerts plus eine Einheit pro Kampf |
| Zurückgewiesene Aktionen | über 0,05 zusätzlichen Fällen pro Kampf |
| Ausgeführte Aktionen | unter 80 % des Vergleichswerts |

Seitenschritte und Meditationen stehen im Bericht, haben aber keine Sollzahl. Andere Entscheidungen bei vergleichbarer Schwierigkeit sind erwünscht. Fehler brechen die Prüfung ab. Bei einer geänderten Auswahl während des Laufs verfällt die Freigabe. Die Prüfung deckt weder PvP noch alle seltenen Situationen ab. Ein gleichwertiger Messwert belegt keine höhere Spielqualität.

Bei einem geladenen Wechselpaket zählt der Spielprozess die Aufrufe des Spieler- und Monsternetzes und misst die Dauer der beiden Funktionen. Die Zahl schließt Wegsuche, Vorhersage und den übrigen Spieltakt aus. Ein Modellfehler oder fünf aufeinanderfolgende Aufrufe über je 5 ms lösen bei der nächsten Kontrolle nach höchstens ungefähr drei Sekunden eine Rücknahme aus. Der Server versucht den Vorgänger und bei fehlerhafter Datei die mitgelieferte Basis. Er speichert die Sperre und die fehlerhafte Kennung. Das gilt auch bei eingefrorener Auswahl. Bei Basis und Altbestand bleibt der bestehende Rückfall auf die Regelsteuerung bestehen.

[Bedienung, Dateipfade und Laborspeicher](SERVERBETRIEB.md#modellpakete-verwalten)

### Kontrollserie vom 29. Dezember 2026

Je 64 Paare pro Gruppe mit demselben Startwert auf beiden Seiten. Die Kontrolle nutzte die mitgelieferte Kombination und ihre neu verpackte Kopie. Alle berichteten Zahlen waren identisch. Eine zweite, separat signierte Testkopie bestand die Freigabe mit `--apply` in einem isolierten Verzeichnis. In der Gegenprobe enthielt das Spielernetz ausschließlich Nullen. Das gezielt defekte Modell löste in jeder Gruppe Warnungen aus.

| Gruppe | Siege Referenz | Siege Kontrolle | Siege Gegenprobe |
| --- | ---: | ---: | ---: |
| Solo | 61 | 61 | 0 |
| Team | 64 | 64 | 0 |
| Champions | 39 | 39 | 0 |
| Boote | 30 | 30 | 0 |
| Weltbosse | 48 | 48 | 0 |

Die Gegenprobe lieferte 19 Auffälligkeiten, obwohl sie keine einzige unerlaubte Aktion versuchte. Das erklärt den Wert der zusätzlichen Messungen. Ein neu trainiertes Modell oder die Spielbalance in Produktion lässt sich aus dieser Kontrolle noch nicht beurteilen.

### Wegprobe über sieben simulierte Abende

`node tools/lernarena/roads.mjs` erzeugt 56 Versorgungsstrecken in einer isolierten Welt. 32 verschiedene Rasterorte beim ausgewählten Streckenpunkt ergeben 24 Wiederholungen. Pro Strecke werden drei Mutwerte verglichen. Nach dem simulierten Verlust eines Wagens änderten sich 161 von 168 Plänen. In 138 Fällen stieg der kleinste Abstand der geplanten Wegpunkte zur Gefahrenstelle um mehr als einen Meter. Kein vorhandener Plan verschwand. Nach zwei sicheren Lieferungen entsprachen alle 168 wieder den ursprünglichen Wegen. Das ist eine kontrollierte Probe der Planung mit beschleunigter Uhr. Ob die Reisenden auch ankommen und freie Fluchtwege behalten, bleibt in der laufenden Welt zu beobachten.

## Umsetzung

- [x] P01 Synthetisches Basismodell mitliefern und bisherige Installation unterstützen.
- [x] P02 Paketbau, Prüfung, manuelle Auswahl je Welt, Wechsel ohne Neustart und Rücknahme.
- [x] P03 Eigenständigen Trainingsstart und lokale Berichte ohne Projektzugang ermöglichen.
- [x] P04 Betreiberanleitung für lokale und öffentliche Welten, optionale Dienste und eigene Trainingsrechner.
- [x] P05 Signierte Verzeichnisse mit zwei Kanälen für lokale Ordner, eigene HTTPS-Server oder GitHub-Release-Dateien. Die erste offizielle Veröffentlichung steht aus.
- [x] P06 Auswahl, Verlauf, Freigabe und Sperre in der Verwaltung.
- [x] P07 Paarvergleich und optionale automatische Freigabe für ein bestimmtes stabiles Paket. Messung und automatische Rücknahme bei Laufzeitproblemen.
- [x] P08 Optionale Aufbewahrungsregeln, Platzkontrolle und gemeinsame GPU-Sperre. Die Einrichtung auf einem konkreten Trainingssystem bleibt eine Betriebsentscheidung.
