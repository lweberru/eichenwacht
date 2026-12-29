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
| Stabil, geplant | Freigegebener öffentlicher Kanal | Nur signierte, passende und geprüfte Veröffentlichungen |
| Experimentell, geplant | Private Testwelt | Kandidaten nach technischer Prüfung |
| Eigene Quelle, geplant | Frei konfigurierter Kanal mit eigenem Vertrauensschlüssel | Gleiche Prüfung wie beim Projektkanal |

Die Modellauswahl legt die Gewichte fest. Die Schalter für Kampf-KI und Artverhalten in den Weltregeln bleiben davon unabhängig. Die Trainingsart ist eine dritte Entscheidung. Niemand muss Trainingsdaten bereitstellen, um Modelle zu beziehen.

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
3. Erst nach der Prüfung ersetzt das Werkzeug die kleine Datei `active.json` per Umbenennung. Sie nennt die aktuelle und die vorherige Auswahl. Mehrere Welten dürfen sich einen Elternordner teilen.
4. Der Spielprozess überwacht nur die lokale Auswahldatei. Er prüft das Paket erneut, baut beide Steuerungen vollständig auf und tauscht sie zwischen zwei Simulationstakten gemeinsam aus. Offene Verbindungen bleiben erhalten.
5. Scheitert das Nachladen, läuft die bisherige Kombination weiter. Beim Kaltstart versucht der Server den gespeicherten Vorgänger und anschließend das Basismodell. Bei Ausfall aller geeigneten Modelle bleiben die klassischen Regeln verfügbar. Laufzeitfehler der Steuerung lösen den bestehenden Rückfall auf die einfachere Steuerung aus.
6. Ein manueller Rückwechsel ist sofort möglich. Das Verfahren ändert keine Figur und trainiert kein Modell. Ein übergangsweise genutzter Rückfall überschreibt die Auswahl auf der Platte nicht.

## Wo kommen die Lernergebnisse zusammen?

**Heute gibt es eine aktive Kombination je Welt.** Die Gewichte bleiben während des Spielens fest. Die drei Netze erfüllen unterschiedliche Aufgaben. Der Spielserver speichert bei Einwilligung Beispiele für einen späteren Vergleich. Das Kurzzeitgedächtnis kann schon im aktuellen Kampf auf eine Finte reagieren. Mit dem Ende der Erinnerung ist dieser Effekt weg. Dabei entsteht keine neue Version des Netzes.

```mermaid
flowchart TD
  A["Freiwillige PvE-Aktionen im Spiel"] --> B["Private Beispiele auf dem Spielserver"]
  B --> C["Manuell gestarteter Vergleich"]
  D["Eigene synthetische Beispiele im Vergleich"] --> C
  C --> E["Auswertung mit und ohne Nachahmung endet hier"]
  F["Bester bisheriger KI-Spieler im Labor"] --> G["Simulierte Kämpfe und Training auf der GPU"]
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
| Manueller Versuch | [Vergleich](../tools/lernarena/trainParty.mjs) trainiert zuerst mit synthetischen Beispielen und übt dann mit der Kopie dieses Netzes an freigegebenen Aktionen. Ab 20 geeigneten Aktionen lässt sich die Wirkung vergleichen. Nur die Auswertung bleibt übrig. |
| Regelmäßiger Laborlauf | [Zyklus](../tools/lernarena/cycle.sh) verwendet simulierte Kämpfe. Der [Index](../tools/lernarena/registry.mjs) wählt die Spielersteuerung für den nächsten Lauf. Die Bewegungsprognose kann auf dem vorherigen Prognosestand und simulierten Bewegungen aufbauen. Das Training der Monsterfamilien erfolgt separat. |
| Freigabe | [Paketbau](../tools/models.mjs) fasst genau eine Spielersteuerung, eine Prognose und ein Monsternetz zusammen. Die öffentliche Verlaufsgrafik zeigt Messungen. Ein Laborbericht ändert keine Auswahl auf einem Server. |

Beispiel mit einer Magierin, die während einer Kampfpause meditiert. Mit Zustimmung kann die Aktion ein Beispiel für den manuellen Vergleich liefern. Der folgende GPU-Lauf kann Meditation unabhängig davon in eigenen Kämpfen erproben. Auch wenn anschließend besseres Manamanagement messbar ist, lässt sich daraus kein Einfluss dieser Spielerin ableiten.

### Geplanter gemeinsamer Kandidat

Beide Varianten starten beim gleichen geprüften Spielernetz. Eine Variante lernt nur aus Simulationen, die zweite übt zusätzlich an einem begrenzten Anteil freigegebener menschlicher Entscheidungen. Beide treten mit derselben Gegnersteuerung und denselben unabhängigen Prüfstarts an. Das macht sichtbar, ob das zusätzliche Lernen hilft und ob andere Fähigkeiten leiden. Die Bewertung muss auch Verhalten, Verbrauch und Spielbalance berücksichtigen. Die Gewichte beider Varianten werden dabei nicht gemittelt. Ohne geeignete Freigaben bleibt der rein synthetische Weg vollständig nutzbar. Neue Prüfungen zur zulässigen Datennutzung, zum Widerruf und zur Weitergabe gehen einer solchen Integration voraus.

## Lernen und Freigabe

- **Synthetisches Training** deckt unterschiedliche Stufen, Klassen, Zauber, Ausrüstung, Gelände, Mana, Teams und Gegner in wiederholbaren Kämpfen ab.
- **Selbstspiel** nutzt im fortlaufenden Labor das Zusammenspiel aus trainierter Spielersteuerung und Bewegungsprognose. Das Netz für die neun Monsterfamilien wird in einer eigenen Versuchsreihe trainiert. Nicht jede Serie verändert alle drei Modellfamilien.
- **Nachahmung** wird separat mit freiwillig freigegebenen Beispielen verglichen. Die lokale Standardserie benötigt keine menschlichen Daten. Spielstände, Konten, Einzelbeispiele und Schlüssel sind kein Teil des Modellpakets. Für eine Veröffentlichung künftig aus menschlichen Beispielen trainierter Gewichte ist eine separate Prüfung des vorgesehenen Verwendungszwecks eingeplant.

Unser Labor sieht einen Versuch alle sechs Stunden vor. Ein Kandidat muss sich am Vorgänger, den festen Prüfstarts und der Regelsteuerung messen. Erfolg umfasst erreichbare Fluchtwege, typische Artmerkmale, Verbrauch, Todesfälle, Dauer, korrekte Befehle und CPU-Aufwand. Die gesamte Kombination muss der Betreiber auch dann prüfen, wenn nur ein Netz gewechselt hat. Eigene Prüfungen für Anfänger, Champions, Wasser, Weltbosse und mehrere Teams bleiben wichtig. Eine höhere Siegquote der Monster ist kein Freigabeziel.

## Geplanter Lebenszyklus

Rohdaten synthetischer Versuche nach Möglichkeit nach 14 Tagen entfernen, geprüfte Kandidaten 90 Tage behalten, laufende Version, fünf Vorgänger und manuell gesperrte Stände vor Bereinigung schützen. Anonyme Messreihen langfristig erhalten. Verfallsfristen freiwilliger Beispiele gelten unabhängig davon. Erst nach Prüfung des Speicherbestands automatisch bereinigen. Im ersten Stand bleiben manuell installierte Pakete lokal erhalten.

Bei einer stabilen Verbesserung höchstens wöchentlich ein eigenständig beziehbares Paket auf GitHub Releases veröffentlichen. Ein signiertes Verzeichnis soll Prüfsummen, Modellabstammung, Komponentenstände, Format, Kompatibilität, Datenherkunft und Testergebnisse enthalten. Das mitgelieferte Basismodell bleibt Bestandteil der Spielversion. Auch im automatischen Modus ist kein Kontakt zu einer Modellquelle während eines Kampftakts vorgesehen.

## Umsetzung

- [x] P01 Synthetisches Basismodell mitliefern und bisherige Installation unterstützen.
- [x] P02 Paketbau, Prüfung, manuelle Auswahl je Welt, Wechsel ohne Neustart und Rücknahme.
- [x] P03 Eigenständigen Trainingsstart und lokale Berichte ohne Projektzugang ermöglichen.
- [x] P04 Betreiberanleitung für lokale und öffentliche Welten, optionale Dienste und eigene Trainingsrechner.
- [ ] P05 Signiertes Veröffentlichungsverzeichnis, getrennte stabile und experimentelle Kanäle, GitHub Releases und eigene Quelle.
- [ ] P06 Modellauswahl, Paketverlauf, manuelle Freigabe und Einfrieren vollständig im Adminbereich.
- [ ] P07 Neue Kombinationen gegen die aktuelle Weltsteuerung im Labor prüfen, automatische Freigabe nur nach ausdrücklicher Aktivierung. Leistungsüberwachung und automatische Rücknahme nach Fehlerschwellen.
- [ ] P08 Automatische Aufbewahrung, Platzüberwachung und Abstimmung von Grafikaufträgen mit Training auf geteilten GPUs.
