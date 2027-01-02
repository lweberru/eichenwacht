# Einen eigenen Eichenwacht-Server betreiben

Stand 1.3.170 · [Architektur und Modellquellen](KAMPFMODELLE.md) · [Konfiguration](../README.md#eigener-server) · [Automatisierter Betrieb](../infra/README.md)

Für eine eigene Welt genügen das Spiel, Node.js ab 22 und ein Browser mit WebGL 2. Eine eigene Homepage, ein Eintrag im Serververzeichnis und ein GPU-Rechner sind optional. Die CPU des Servers führt die drei mitgelieferten Kampfmodelle aus. Du kannst alle folgenden Optionen unabhängig wählen. Ein Entwicklungsrechner, ein GPU-Dienst und eine Verbindung zum Projekt sind für laufende Kämpfe entbehrlich. Beachte die [Lizenz](../LICENSE.md) und die [Hinweise zu Drittanbietern](../THIRD_PARTY.md).

| Ziel | Schritte |
| --- | --- |
| Zu Hause spielen | 1 und 2, regelmäßig sichern wie in 4 |
| Eigene öffentliche Welt | 1 bis 4, optionale Dienste in 8 |
| Geprüfte Modelle anderer Betreiber nutzen | Zusätzlich 5 |
| Eigene Modelle entwickeln | 5 und 6, freiwilliger Vergleich in 7 |

## 1. Erste Welt starten

Lade das [Projekt als ZIP](https://github.com/lweberru/eichenwacht/archive/refs/heads/main.zip) und entpacke es vollständig oder verwende einen passenden Git-Stand. Halte für spätere Wiederherstellung die genaue Version fest. Unter Windows kannst du `Start.cmd` verwenden, unter macOS oder Linux `sh Start.command`. Alternativ im Projektordner ohne Paketinstallation starten.

```sh
node --version
node server/main.js --game-only
```

Öffne [deine Welt](http://127.0.0.1:8080/), registriere ein Konto und erstelle eine Figur. Öffne [die Versionsanzeige](http://127.0.0.1:8080/version.json). Beende mit Strg+C, starte erneut und prüfe, ob die Figur wieder da ist. Der Standardspielstand liegt unter `data/world.json`. Der gesamte Datenordner gehört in den privaten Bereich.

### Welche Startseite brauchen meine Spieler?

| Gewünschter Betrieb | Start | Was passiert bei einem Besuch von `/`? |
| --- | --- | --- |
| Eigene Spielwelt ohne Homepage | `node server/main.js --game-only` oder dauerhaft `GAME_ONLY=1` | Weiterleitung zur Anmeldung unter `/spielen`. Sprache und Startoptionen bleiben erhalten. |
| Spiel mit eingebauter Homepage | `node server/main.js` im vollständigen Download | Die mitgelieferte Startseite öffnet sich. |
| Getrennt veröffentlichte Website | [Betriebsanleitung](../infra/README.md#homepage-separat-veröffentlichen) | Eine eigene Veröffentlichung liefert die öffentlichen Seiten und Medien. |

Für den ersten Weg genügt der vollständige Download mit der Startoption. Du musst weder eine Website einrichten noch Dateien löschen. Handbuch, Impressum, Datenschutz und Feedback bleiben direkt erreichbar. Die Spielwelt, die Anmeldung, `/welt`, die öffentliche Serverliste und die Verwaltung funktionieren unabhängig von den Vorschauseiten. Verwende für jede Variante dieselbe Einstellung für `SAVE_FILE`, wenn du deine Welt behalten willst. Für eine private Runde lasse `DIRECTORY_URL` leer.

**Kompaktes Paket für erfahrene Betreiber.** In einem sauberen Git-Checkout unter Linux kannst du aus den versionierten Spieldateien auch ein Archiv ganz ohne Website erzeugen. Das folgende Beispiel benötigt GNU tar und Node.js. Es nimmt keine Spielstände oder Konfigurationen mit.

```sh
node infra/site-files.mjs | tar -czf spiel.tar.gz --null -T - LICENSE.md THIRD_PARTY.md HANDBUCH.md
```

Entpacke es in ein neues Verzeichnis und starte dort `node server/main.js`. Fehlen die Homepage-Vorlagen, schaltet der Server automatisch auf Direktstart. Das Paket enthält die Hilfetexte in `HANDBUCH.md`. Online-Handbuch und Feedbackformular entfallen. Die kurzen Betreiber- und Lernhinweise ersetzen keine individuell gepflegten Betreiberinformationen. Verwende für die vollständigen mitgelieferten Hinweisseiten den vollständigen Download mit `--game-only`. Prüfe vor öffentlichem Betrieb die Angaben und Verweise deiner eigenen Instanz.

## 2. Verwaltung und getrennte Welten

Lies auf dem Server lokal die Datei `<SAVE_FILE>.admin-code`, im Standardfall `data/world.json.admin-code`. Wähle in der Figurenwahl **Serververwaltung einrichten**, gib den einmaligen Code ein und bestätige **Admin aktivieren**. Halte den Code geheim. Weitere Rechte verwaltest du mit dem ersten Admin. Siehe [Ersten Admin einrichten](../README.md#ersten-admin-einrichten).

Die folgenden Befehle verwenden eine Unix-Shell. Unter Windows kannst du die Variablen in PowerShell setzen, etwa mit `$env:PORT = '8081'`. Für einen Dauerbetrieb verwende ein eigenes Dienstkonto und trenne Daten und Software. Das folgende Beispiel legt eine **neue** Welt an. Für eine vorhandene Welt übernimm zuerst die zugehörigen Daten bei gestopptem Server.

```sh
umask 077
export SAVE_FILE="$HOME/eichenwacht-daten/meine-welt/world.json"
export HOST=127.0.0.1 PORT=8081
export LEARNING=off
node server/main.js
```

Verwende für jede weitere Welt einen eigenen Datenordner und Port. Zwei Prozesse dürfen nie denselben Spielstand schreiben. Nutze für alle Verwaltungsbefehle dasselbe `SAVE_FILE` wie beim Start. In der [Variablentabelle](../README.md#eigener-server) findest du unter anderem `PVP` und `HARVEST`. Prüfe gespeicherte Einstellungen anschließend unter **Weltverwaltung → Weltregeln**.

## 3. Im Netzwerk spielen

- Im Heimnetz den Server an die eigene LAN-Adresse binden und den Port nur für das gewünschte Netz öffnen. Andere Geräte verwenden die LAN-Adresse des Rechners. `127.0.0.1` bezeichnet auf jedem Gerät das Gerät selbst.
- Für den öffentlichen Betrieb richte einen Domainnamen und HTTPS ein. Entweder setzt du `TLS_CERT` und `TLS_KEY` gemeinsam auf die lesbaren PEM-Dateien oder du verwendest einen lokalen HTTPS-Proxy. Der Proxy leitet die gesamte Seite samt WebSocket-Upgrade für `/welt` an den lokalen Node-Port weiter. Nur bei einem lokalen Proxy auf 127.0.0.1, der die weitergegebenen Clientadressen selbst setzt, `TRUST_LOCAL_PROXY=1` verwenden. Den internen Port dabei nur lokal öffnen.
- Setze `PUBLIC_URL` auf die externe HTTPS-Adresse. Ergänze deine eigenen Betreiberdaten mit den `IMPRESSUM_*`-Variablen und prüfe die Seiten `/impressum` und `/datenschutz` einschließlich optionaler Dienste vor der Veröffentlichung.
- Richte den Prozess mit dem Projektordner als Arbeitsverzeichnis, absolutem Node-Pfad, `server/main.js`, privater Umgebung und Neustart bei Fehlern als Dienst ein. Die [Infrastrukturanleitung](../infra/README.md) beschreibt unsere optionale Installation mit OpenTofu. Prüfe von außen den Login mit zwei Browsern, sichtbare Bewegung in beiden Richtungen und die erneute Anmeldung.

## 4. Sicherung, Wiederherstellung und Updates

1. Beende die Welt kontrolliert. Bewahre die passende Programmversion, die private Konfiguration und den Spielstand mit benötigten Nebendateien getrennt und zugriffsgeschützt auf. Dazu gehört für eigene Modellpakete das ganze Verzeichnis `<SAVE_FILE>.models/` samt Vorgänger. Bei Altinstallationen auch `combat-s7-s13/` aufbewahren. Behandle freiwillige Lernbeispiele getrennt und vermeide Kopien dieser kurzlebigen Daten.
2. Prüfe die Wiederherstellung in einem anderen Ordner mit eigenem Port, lokalem Host, deaktivierter Erfassung und ohne externe Meldungen. Teste Anmeldung, Figuren, Weltregeln, Modellstatus und Speichern. Spiele keine widerrufenen Einwilligungen aus alten Sicherungen zurück.
3. Entpacke Updates in einen neuen Programmordner und verwende denselben absoluten Datenpfad. Prüfe Version, Anmeldung und Kämpfe. Bei einer fehlgeschlagenen Migration stelle die passende Programmversion und die vorab gesicherte Datenversion gemeinsam wieder her. Berücksichtige zwischenzeitliche Fortschritte, bevor du Daten ersetzt.
4. Für automatisierte Weltsicherungen gibt es die [S3-Anleitung](../infra/README.md#dienste-und-sicherungen). Sichere Modellpakete und Betriebskonfiguration zusätzlich. Prüfe regelmäßig freien Speicher und die Wiederherstellung.

## 5. Kampfmodelle auswählen

[Dateibaum und Architekturdiagramm](KAMPFMODELLE.md#wo-liegen-modelle-und-erfahrungen) zeigen, wie die Programmdateien, die Welt und das getrennte Trainingslabor zusammenhängen.

Unter **Admin → Weltregeln → Kampf-KI → Erfahrung der Welt** steuerst du ab 1.3.122 die [regionalen Gewohnheiten](KAMPFMODELLE.md#wie-die-spielwelt-eigene-erfahrungen-sammelt). Das funktioniert mit der eingebauten Modellbasis auf der CPU. Die Auswahl gilt sofort für diese Welt und wird im Spielstand gespeichert.

| Auswahl | Wirkung |
| --- | --- |
| Beobachten | Voreinstellung auch für bestehende Welten. Die Welt sammelt Erfahrungen und zeigt Tendenzen in der Verwaltung. Das bisherige Verhalten bleibt erhalten. |
| Anwenden | Die KI berücksichtigt die bisherigen Erfahrungen und sammelt weitere. Das Artverhalten muss für die geänderten Manöver der Monster aktiv sein. |
| Aus | Pausiert Sammeln und Wirkung. Vorhandene Erkenntnisse altern weiter. |

Für eine gezielte Erstaktivierung beim Start setzt du optional `WORLD_LEARNING_INIT=active`. Der Server übernimmt diese Vorgabe nur bei fehlender Wahl in der Welt und sichert sie mit dem nächsten Spielstand. Ein späterer Start überschreibt die Wahl der Verwaltung nicht.

Öffne „Regionale Tendenzen“ für die sechs zuletzt aktualisierten Einträge. Die Anzahl zählt berücksichtigte Begegnungen. Auch bei einer hohen Anzahl kann die Tendenz nach längerer Ruhe verschwinden. Der Hauptschalter für die bisherige Kampf-KI pausiert das System ebenfalls. Ein Wechsel zu „Beobachten“ nimmt den Einfluss sofort für neue Entscheidungen zurück. Beim Sichern und Kopieren der Welt gehören die Einträge in `worldExperience` zur jeweiligen `world.json`.

Die mitgelieferte Kombination S7, S13 und M2 ist sofort verfügbar. Eine vorhandene Installation mit passenden Dateien unter `combat-s7-s13/` neben dem Spielstand wird weiterhin berücksichtigt. Eine explizite Auswahl für die Welt hat Vorrang. Der Hauptschalter für die neue Kampf-KI und der Schalter für das Artverhalten in den Weltregeln bleiben unabhängig davon erhalten.

Ab 1.3.123 zeigt „Regionale Tendenzen“ die vergangenen sieben UTC-Tage an. Bei mehr als sechs Einträgen kannst du im Auswahlfeld auch ältere Regionen gezielt ansehen. Unter „Versorgungswege“ siehst du die sechs zuletzt betroffenen Abschnitte mit ungefährem Ort, erfolgreichen Geleiten und Verlusten. Das Umschalten zwischen Beobachten und Anwenden erhält beide Verläufe. [Berechnung und Grenzen](KAMPFMODELLE.md#w02--wandel-über-sieben-tage).

Im Projektverzeichnis mit dem Dienstkonto und dessen `SAVE_FILE` arbeiten. Wenn npm fehlt, ersetze `npm run models --` durch `node tools/models.mjs`.

```sh
npm run models -- status
npm run models -- check /pfad/zum/paket.json
```

Vergleiche den ausgegebenen SHA-256-Wert mit der über einen vertrauenswürdigen Weg erhaltenen Prüfsumme. Eine passende Prüfsumme bestätigt die Datei, die Spielqualität beurteilst du in einer getrennten Testwelt. Ersetze den Platzhalter durch die 64 Hexadezimalzeichen in Kleinschreibung.

```sh
npm run models -- install /pfad/zum/paket.json ERWARTETE_SHA256
npm run models -- status
```

Der laufende Server prüft die Auswahl etwa alle drei Sekunden. `status` zeigt die Auswahl auf der Festplatte. Kontrolliere die tatsächlich geladene Version zusätzlich im Serverprotokoll und in der Weltverwaltung. Bei fehlerhafter Datei kann weiterhin der bisherige Stand spielen. Ein Wechsel benötigt keinen Neustart.

- `npm run models -- rollback` wählt den gespeicherten Vorgänger, falls vorhanden.
- `npm run models -- default` wählt die mit der jeweiligen Spielversion gelieferte Kombination.
- `npm run models -- pack Fest-1 /privater/pfad/fest-1.json` erstellt eine feste Kopie der mitgelieferten Kombination. Wähle sie anschließend mit `install`, wenn du die Gewichte über kompatible Spielupdates hinweg beibehalten möchtest. Der Zielordner muss existieren und die Datei neu sein. Bei eigenen Paketen ergänzt der Befehl ausgelassene Komponenten oder `-` immer aus dem Basismodell.

### Modellpakete verwalten

Ab 1.3.124 gibt es unter **Admin → Weltregeln → Kampf-KI → Modellpakete** den ausgewählten Stand, bis zu fünf Vorgänger und die acht zuletzt bereitgestellten Pakete. Die Modellkennung oben zeigt den geladenen Stand. Eine Warnung weist auf Abweichungen hin. Das Paket wird mit **Freigeben** nach Bestätigung für die ganze Welt ausgewählt. **Zurückwechseln** ruft den Vorgänger auf. **Einfrieren** sperrt weitere Wechsel, auch über die Kommandozeile. Laufzeitfehler können weiterhin zur automatischen Rücknahme führen. Auch während der Sperre darfst du neue Pakete bereitstellen. Die örtlichen Gewohnheiten behalten ihren eigenen Schalter.

```sh
npm run models -- stage /pfad/zum/paket.json ERWARTETE_SHA256
npm run models -- freeze
npm run models -- unfreeze
```

`stage` kopiert und prüft das Paket. `install` wählt es zusätzlich sofort aus. Wer die mitgelieferte Version `default` einfriert, behält die Auswahl „mitgeliefert“. Für unveränderte Gewichte über mehrere Spielversionen hinweg zuerst ein eigenes Paket packen und auswählen. Ein offener Verwaltungsdialog kann veraltet sein. Dann neu öffnen, die aktuelle Fassung prüfen und die gewünschte Änderung erneut bestätigen.

### Signierte Quellen und Vergleich

Der Spielprozess braucht weder Netzwerkzugriff auf Modellquellen noch einen Schlüssel. Das getrennte Werkzeug akzeptiert ein lokales Verzeichnis oder eine HTTPS-Basisadresse. Beschaffe den **öffentlichen** Ed25519-Schlüssel im SPKI-PEM-Format auf einem unabhängigen, vertrauenswürdigen Weg. Trage die gewählte Quelle ein. Für eine GitHub-Veröffentlichung eignet sich der Ordner `https://github.com/OWNER/REPO/releases/download/TAG/` einer festen Version. Es ist keine Quelle voreingestellt.

```sh
export SAVE_FILE=/pfad/zur/world.json
npm run catalog -- stage experimental /pfad/zur/quelle /pfad/zum/anbieter.pub
npm run catalog -- stage stable /pfad/zur/quelle /pfad/zum/anbieter.pub
node tools/lernarena/packageTrial.mjs SHA256 64
```

Jeder Aufruf von `catalog stage` gilt einer Veröffentlichung. Wähle den gewünschten Kanal. Prüfe Kennung, Herkunft, Bezugsmodell und Prüfumfang in der Ausgabe. Eine alte, gültig signierte Veröffentlichung bleibt gültig. Nutze eine bekannte Version und prüfe vor dem Wechsel den Stand. Der Kanal ist eine Aussage des Herausgebers.

Der Vergleich braucht CPU-Zeit, keine GPU. Für den Vergleich auf einem separaten Rechner genügt eine Kopie von `<SAVE_FILE>.models/` samt ggf. bisherigem `combat-s7-s13/`. Die Weltdatei selbst bleibt auf dem Spielserver. Der Test bezieht sich auf die ausgewählte Modellkombination auf der Platte, ohne regionale Erfahrung und mit eingeschalteten Modellen. Kontrolliere vorab die geladene Fassung. Der Bericht zeigt je Gruppe Summen für beide Versionen. Rückgabewert 2 bedeutet auffällige Abweichungen. [Grenzen und Rücknahme](KAMPFMODELLE.md#prüfung-und-rücknahme).

Nur für die **ausdrücklich gewünschte automatische Freigabe** eines konkreten Pakets kann der Betreiber im Zielsystem `node tools/lernarena/packageTrial.mjs SHA256 64 --apply` ausführen. Der Befehl prüft selbst und wechselt bei bestandener Prüfung sofort. Das funktioniert ausschließlich bei einem als stabil bereitgestellten Paket, ab 64 Paaren pro Gruppe und unveränderter, entsperrter Auswahl. Die letzten Vorgänger und das zuletzt gescheiterte Paket benötigen eine manuelle Entscheidung. Ein Vergleich auf einer Kopie ändert nur die Kopie. Weder ein Zeitplan noch ein regelmäßiger Abruf wird eingerichtet.

### Eigenes Verzeichnis erzeugen

Als Herausgeber nutze einen eigenen privaten Ed25519-Schlüssel außerhalb des Projekts, getrennt vom Schlüssel für Trainingsberichte. Prüfe das Paket und seine Herkunft vorab. Der Prüfbericht enthält den Vorgänger (`default`, `legacy` oder SHA-256), die Datenherkunft (`synthetic`, `mixed` oder `human`), eine positive Testanzahl und null Fehler. Diese Angaben bestätigt der Herausgeber selbst. Das Werkzeug führt die angegebenen Tests beim Signieren nicht durch.

```json
{"parent":"default","source":"synthetic","tests":320,"failed":0}
```

```sh
npm run catalog -- make stable paket.json pruefung.json /privat/verteilung.pem ausgabe
```

Stelle ausschließlich `stable.json` oder `experimental.json` und die zugehörige Datei `<SHA256>.json` im selben Ordner bereit. Pro Veröffentlichung ein neues Verzeichnis verwenden. Nur freigegebene Gewichte weitergeben. Bei menschlichen Beispielen ist vor jeder Veröffentlichung die gesonderte Prüfung des Verwendungszwecks erforderlich.

## 6. Selbst trainieren, lokal oder auf einem anderen Rechner

Das optionale Labor verwendet eigene simulierte Welten. Richte eine getrennte Kopie derselben Projektversion ein. Ein frischer Klon enthält die nötige Basis. Für das synthetische Training brauchst du keine Konten, keinen Produktionszugang und keinen privaten Schlüssel. Auf einem kombinierten Rechner trennst du mindestens Arbeitsordner, Dienstkonto und Speicherplatz. Bei einem separaten GPU-Rechner überträgst du nach der Prüfung ausschließlich die Paketdatei und bestätigst die Prüfsumme getrennt.

### Voraussetzungen für den fortlaufenden GPU-Lauf

- Linux mit Bash, `flock`, `timeout`, `seq`, `xargs` und Node.js. Die Trainingsarbeiter nutzen `registerHooks`. Der eigenständige Durchlauf wurde mit Node.js 24.21.0 geprüft.
- Eine CUDA-fähige GPU und eine dazu passende Python-Umgebung mit PyTorch und NumPy. Verwende den [Installationsassistenten von PyTorch](https://pytorch.org/get-started/locally/) für deine Kombination. Die Spielwelt selbst benötigt diese Pakete nicht.
- Der Lauf startet acht Simulationsarbeiter und prüft auf mehr als 5 GiB freien Speicher. Plane Platz für die wachsende Historie ein. Der freie Platz beim Start ist keine Obergrenze.

```sh
cd /pfad/zur/laborkopie
umask 077
export PYTHON=/pfad/zur/umgebung/bin/python
export LAB_PREVIEW=1
node -e "require('node:assert').equal(typeof require('node:module').registerHooks, 'function')"
"$PYTHON" -c 'import numpy, torch; assert torch.cuda.is_available()'
node tools/lernarena/registry.mjs init
bash tools/lernarena/cycle.sh
```

Die Initialisierung ist einmalig. Sie lädt S7 aus dem mitgelieferten Paket und verweigert ein Überschreiben des bestehenden Index. Der erste eigene Versuch hat aus historischen Gründen die Nummer 10. Für die folgenden Versuche wiederholst du nur `cycle.sh` mit denselben Umgebungsvariablen. Ein unterbrochener Versuch kann abgeschlossene Stufen überspringen. Ohne Berichtsschlüssel bleibt die Ausgabe automatisch lokal. `LAB_PREVIEW=1` erzwingt das auch bei vorhandenem Schlüssel.

| Datei unter `.private/lernarena/continuous/` | Inhalt |
| --- | --- |
| `state.json` | Nächster Versuch, beste bisherige Spielersteuerung und Trainingsschwerpunkt |
| `10/plan.json` | Elternmodell und Ziel dieses Versuchs |
| `10/results.json`, `10/load.json` | Kampfergebnisse und Rechenzeit |
| `10/review.json` | Bewertung mit Gründen und Weltbossvergleich |
| `10/preview.json` | Lokale Zusammenfassung für den Bericht |
| `10/weights.json`, `10/memory.json` | Kandidaten für KI-Spieler und Vorhersage |

`advance: false` bedeutet, dass der Versuch die bisherige Spielersteuerung im Labor nicht ersetzt. Auch ein positives Ergebnis ändert keine Spielwelt. Die Laborentscheidung ersetzt keine Prüfung der gesamten Modellkombination. Beurteile insbesondere frühe Stufen, Verbrauch, Todesfälle, technische Fehler, Weltbosse und das Verhalten gegen Menschen. Teste in einer separaten Welt ohne echte Konten.

**Paket für eine Probe erstellen** mit dem tatsächlich zu prüfenden Serienordner. Das Beispiel lässt das Monsternetz auf dem mitgelieferten Stand.

```sh
D=.private/lernarena/continuous/10
npm run models -- pack Labor-10 .private/labor-10.json "$D/weights.json" "$D/memory.json" -
npm run models -- check .private/labor-10.json
```

Übertrage nur die fertige Datei. Auf dem Zielrechner führst du die Prüfung und Auswahl aus Abschnitt 5 zuerst mit dem Pfad der Testwelt aus. Ein getrennter Trainer braucht keinen Schreibzugriff auf die laufende Spielwelt.

### Zeitplan und gemeinsam genutzte GPU

Ein möglicher Eintrag in der persönlichen Crontab des Labordienstkontos ist unten dargestellt. Passe die absoluten Pfade und den Suchpfad für Node an. Starte zuerst den manuellen Lauf und prüfe sein Ergebnis.

```cron
0 */6 * * * cd /pfad/zur/laborkopie && PATH=/pfad/zu/node/bin:/usr/bin:/bin PYTHON=/pfad/zur/umgebung/bin/python LAB_PREVIEW=1 bash tools/lernarena/watch.sh
```

`watch.sh` begrenzt den Lauf auf 75 Minuten und protokolliert nach Abschluss in `watch.log` und `last-exit` unter dem Trainingsordner. Ein laufender Zyklus derselben Kopie wird durch eine Sperre geschützt. Andere Programme und andere Kopien beachten diese Sperre nicht automatisch.

Ab 1.3.124 teilen sich die GPU-Trainingsskripte und ein über `bash tools/lernarena/render.sh PROGRAMM ARGUMENTE` gestarteter Grafikauftrag die Sperre `.private/lernarena/gpu.lock`. Der Grafikauftrag muss im Vordergrund laufen. Er wartet auf einen laufenden Trainingszyklus. Bei belegter GPU vertagt `cycle.sh` den Versuch auf den nächsten Start. Andere Kopien auf demselben Rechner können über `LAB_GPU_LOCK` denselben absoluten Dateipfad nutzen. Die Absprache setzt voraus, dass alle beteiligten Programme diese Sperre beachten. Bei Bedarf pausiert die Datei `.private/lernarena/continuous/PAUSE` vor der nächsten Stufe. Die Prüfung vor jeder Stufe verlangt mehr als 5 GiB freien Speicher.

### Speicher des Labors

`node tools/lernarena/retention.mjs` listet geeignete Dateien und die Summe ihrer Größen in Bytes auf. Prüfe diese Vorschau. Lege zum dauerhaften Schutz einer Serie eine Datei `KEEP` im jeweiligen Serienordner ab. Nur wenn du anschließend `LAB_RETENTION=1` für den Trainingszyklus setzt, bereinigt er den Laborordner beim Start unter der Trainingssperre. Standardmäßig bleibt das aus.

- Berücksichtigt werden ausschließlich abgeschlossene Serien mit passendem Plan, Prüfung und fertigem Bericht oder lokaler Vorschau. Die letzten fünf Serien, das führende Modell und seine fünf direkten Vorgänger sind geschützt.
- Nach 14 Tagen kommen bekannte synthetische Rohdaten wie `paths`, `opponents` und `motion-0` bis `motion-7` infrage. Nach 90 Tagen zusätzlich `weights.json`, `memory.json`, `parent.json` und `inherited.json`. Es zählt jeweils der spätere Zeitpunkt aus Prüfung und letzter Dateiänderung.
- Berichte, unbekannte Dateien, symbolische Links, private Paarvergleiche und laufende Welten einschließlich installierter Pakete bleiben unberührt. Ein unvollständiger Stammbaum bricht die Bereinigung ab. Vorgaben für die Aufbewahrung freiwilliger Spielbeispiele gelten unabhängig davon.

### Separates Training der Monster

Die Serie für die neun Monsterfamilien läuft unabhängig von der oben beschriebenen Vorhersage. Nutze dafür einen weiteren, frischen Arbeitsordner. `bash tools/lernarena/run-beasts.sh` schreibt Zwischenstände direkt in dessen Projektwurzel. Führe diesen Versuch getrennt vom Zyklus aus. Er umfasst zwei Trainingsstufen, Gegenproben und die Messreihe für 39 Arten und Weltbosse. Er erzeugt unter anderem `m2.json` und `trialSummary.js`. Die geprüfte Referenz für Spieler und Vorhersage kommt aus dem Serverpaket.

```sh
mkdir -p .private
npm run models -- pack Monster-Probe .private/monster-probe.json - - m2.json
```

Mit den folgenden Befehlen lässt sich das **mitgelieferte** Modell ohne GPU auf Verhaltensunterschiede und Planungskosten prüfen. Sie prüfen ausschließlich die vorgegebenen Referenzgewichte. Für eigene Kandidaten nutze den getrennten Testserver.

```sh
node tools/lernarena/beastBehavior.mjs server/models/default
node tools/lernarena/beastLoad.mjs server/models/default
```

## 7. Freiwillige menschliche Spielbeispiele

Eine frische Installation sammelt standardmäßig keine Beispiele und fragt niemanden danach. Die Spieler-KI und Monster funktionieren trotzdem. Mit `LEARNING=on` in der Serverumgebung aktivierst du das freiwillige Programm nach einem Neustart. Erst nach individueller Zustimmung und Altersbestätigung können Beispiele erfasst werden. Das Spiel berücksichtigt das Datenschutzsignal des Browsers. Für bestehende Installationen mit vorhandenem Verzeichnis `<SAVE_FILE>.learning/` bleibt das bisherige Verhalten erhalten, wenn die Variable fehlt.

Mit `LEARNING=off` wird die Erfassung gestoppt. Bestehende Teilnehmer können weiterhin widerrufen. Die Einstellung entfernt vorhandene Datensätze nicht sofort. Das Spiel hält je Konto bis zu 512 Beispiele innerhalb von 14 Tagen getrennt vom Spielstand. Die regulären Trainingszyklen erhalten diese Daten nicht. Halte den Umgang mit gespeicherten Beispielen, Einwilligungen und Sicherungen in deiner eigenen Betreiberinformation fest.

Ein manueller, lokaler Vergleich erfolgt mit der bereits gefilterten Datenübergabe. Verwende den tatsächlichen Pfad deiner eigenen Welt. Leite den Datenstrom weder in eine Datei noch an ein Terminal oder einen fremden Dienst.

```sh
node tools/lernarena/samples.mjs /pfad/zur/world.json | node tools/lernarena/pairedRun.mjs
```

Der [Paarvergleich](KAMPFMODELLE.md#gemeinsames-lernen-im-privaten-labor) verwendet standardmäßig die mitgelieferte Spielersteuerung S7. Er gibt ausschließlich Summen und die Kennung der synthetischen Basis aus. Der Status `insufficient` bedeutet, dass weniger als 20 verschiedene Aktionsmuster beide Prüfungen bestanden haben. `compared` enthält zusätzlich die Ergebnisse für zwei trainierte Varianten. Der bisherige ungefilterte Aufruf über `trainParty.mjs --human` ist deaktiviert.

- Mit `pairedRun.mjs --best` liest das Werkzeug die beste Spielersteuerung des lokalen Laborindex aus Abschnitt 6.
- Bei getrennten Systemen kopierst du die geprüften synthetischen Spielergewichte zum Vergleichsrechner. Ersetze den letzten Befehl der Pipe beispielsweise durch `node tools/lernarena/pairedRun.mjs /pfad/zur/weights.json 10`. Verwende die tatsächliche Seriennummer. Die Vergleichsphase läuft auf der CPU. Der Trainingsrechner benötigt keinen Zugriff auf die Spieldaten.
- Wenn ein privates Labor und die autorisierte Datenquelle auf demselben System liegen, kannst du vor dem Lauf von `cycle.sh` freiwillig `LAB_PAIR_WORLD` auf den absoluten Pfad der lokalen Welt setzen. Der zusätzliche Vergleich folgt auf den synthetischen Abschluss. Nur seine Zusammenfassung landet als `paired.json` im privaten Serienordner. Beachte die zusätzliche Laufzeit beim Zeitlimit von `watch.sh`. Ein fehlgeschlagener Zusatzlauf ändert den bereits abgeschlossenen synthetischen Lauf nicht. Ohne Variable bleibt die Kopplung aus.

Keine der Varianten installiert ein Modell. Für das reguläre Spiel und für synthetisches Training kannst du diesen Abschnitt überspringen.

## 8. Weitere optionale Dienste

| Dienst | Einrichtung und Wirkung |
| --- | --- |
| Freie NPC-Gespräche, KI-Chat und Auftragsvarianten | Setze `OPENAI_BASE_URL` einschließlich `/v1`, `OPENAI_MODEL` und `OPENAI_API_KEY` ausschließlich in der privaten Umgebung. Der Dienst muss `/chat/completions` verstehen. Ein eigener lokaler Anbieter ist möglich. Der gewählte Anbieter erhält die jeweils verwendeten Gesprächsinhalte. Ohne Konfiguration bleiben die lokalen Spielregeln und die Kampfmodelle verfügbar. |
| Sprachausgabe | Ohne `TTS_HOME` stehen die Stimmen des Browsers zur Verfügung. Der optionale Piper-Dienst arbeitet auf der CPU. |
| Spracheingabe | Mit `STT_HOME` verwendet der Server einen lokalen mehrsprachigen Whisper-Dienst auf der CPU. Ohne ihn bleibt die Texteingabe verfügbar. |
| Serverliste | Setze `PUBLIC_URL`, `SERVER_NAME`, `SERVER_DESCRIPTION`, `SERVER_REGION`, optional `SERVER_LANGUAGE`. Erst eine konfigurierte `DIRECTORY_URL` zusammen mit der öffentlichen URL startet Meldungen an das gewählte Verzeichnis. Verwende bei Bedarf ein eigenes `DIRECTORY_TOKEN` mit mindestens 16 Zeichen. Mit `DIRECTORY_ACCEPT=0` akzeptiert deine Homepage keine externen Einträge. |
| Statistik und Feedback | Lokale Seiten und die [Beschreibung der Statistik](../README.md#homepage-statistik) funktionieren unabhängig vom Training. `OPS_PULSE` stellt optional einen Dateipfad für die Betriebsübersicht bereit. |
| MCP für Assistenten | Der separate [MCP-Dienst](../mcp/README.md#betrieb-und-eigene-releases) hat eigene Abhängigkeiten und Zugriffseinstellungen. `MCP_EXPORT` bezeichnet die private Übergabedatei. Allein diese Variable startet keinen MCP-Dienst. |
| Automatische Sicherungen | Abschnitt 4 und [S3-Anleitung](../infra/README.md#dienste-und-sicherungen). Für lokale Sicherung und Wiederherstellung ist kein Cloud-Anbieter erforderlich. |

### Lokale Sprachdienste einrichten

Die mitgelieferten Installationsskripte sind für ein Debian-artiges System mit `apt-get`, `curl`, Python und dem Zielpfad `/opt/eichenwacht` ausgelegt. Sie laden die benötigten Pakete und Stimmen beziehungsweise das Erkennungsmodell herunter. Prüfe vorab die Skripte und die jeweiligen Modellbedingungen. Führe die Einrichtung mit den benötigten Installationsrechten aus. Den Spielprozess startest du danach wieder mit dem normalen Dienstkonto.

```sh
bash server/voice/install.sh
bash server/stt/install.sh
```

Jedes Skript prüft seine Installation und gibt zum Schluss den erstellten Verzeichnispfad aus. Setze den ersten als `TTS_HOME`, den zweiten als `STT_HOME` in der Serverumgebung. Du kannst beide unabhängig voneinander installieren. Nach dem Neustart einen Auftrag vorlesen lassen und die Spracheingabe im Chat prüfen. Für die Mikrofonfunktion muss der Browser den Zugriff erlauben.

## 9. Schnelle Fehlersuche

| Beobachtung | Prüfen |
| --- | --- |
| Browser zeigt die Homepage, Anmeldung scheitert | WebSocket-Verbindung unter `/welt`, Proxy, HTTPS und Serverprotokoll |
| Nach dem Update ist die Welt leer | Aktives `SAVE_FILE`, Benutzerkonto des Dienstes und Arbeitsverzeichnis. Vor weiteren Änderungen den ursprünglichen Stand sichern. |
| Modellkennung bleibt unverändert | `SAVE_FILE` im Installationsbefehl und im Spielprozess vergleichen, Serverprotokoll lesen, Weltregeln neu öffnen. |
| Das Modell ist geladen, die KI spielt klassisch | Hauptschalter und Artverhalten in den gespeicherten Weltregeln kontrollieren. |
| Labor startet nicht | Python-Pfad, CUDA, freien Platz, `PAUSE`, Trainingssperre, `registry.mjs init` und `watch.log` prüfen. |
| Eigene Trainingszahlen erscheinen nicht auf der Homepage | Lokale Berichte bleiben im Labor. Die historische Messreihe ist kein Nachweis über die lokal gewählte Version. |
