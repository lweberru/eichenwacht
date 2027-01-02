# Eichenwacht betreiben

## Eigene Installation

Für einen einzelnen Server ohne Infrastrukturautomatisierung siehe [Serverbetrieb und optionale Dienste](../docs/SERVERBETRIEB.md).

Für einen lokalen Test genügt Node.js 22 mit `npm start` im Projektstamm. Die [Anleitung](../README.md) beschreibt den Server, die Konten und die Umgebungsvariablen. Nutze eine eigene Welt und ein separates Datenverzeichnis. Für einen öffentlichen Server sind HTTPS, Weiterleitung der WebSocket-Verbindung unter `/welt`, eine feste öffentliche URL und die eigenen Betreiberangaben erforderlich.

Die Dateien in diesem Ordner zeigen allgemeine Dienst- und Webserverkonfiguration. Sie setzen eine eingerichtete Umgebung voraus. Die Konfiguration des produktiven Servers, Zugangsdaten, Bereitstellungsskripte, Pläne und Infrastrukturzustand bleiben beim Betreiber. Ein öffentlicher Klon reicht zum Entwickeln und Testen des Spiels aus.

## Homepage separat veröffentlichen

Ein reiner Spielserver funktioniert mit `node server/main.js --game-only`. Die folgenden Schritte betreffen die getrennte Veröffentlichung auf der offiziellen Installation.

- [site-files.json](site-files.json) trennt exakte Pfade und Verzeichnisse mit abschließendem Schrägstrich vom Spiel. Neue reine Webdateien hier eintragen. Im privaten OpenTofu-Modul ist der Spielbestand die Differenz aus den Laufzeitdateien und dieser Liste. [site-files.mjs](site-files.mjs) erzeugt dieselbe Dateiliste für das Spielarchiv. Gemeinsame Spielmodule bleiben im Spielpaket.
- [build-site.mjs](build-site.mjs) erzeugt aus den Spielkatalogen und Übersetzungen die HTML-Vorlagen für vier Sprachen. Die Webkennung enthält Spielbuild, Webquellen und Buildwerkzeuge. Eine Spieländerung aktualisiert somit auch das Webpaket. In der Gegenrichtung bleibt der Spielbuild gleich.
- [site.sh](site.sh) überträgt mit rsync und SSH unter der OpenTofu-Sperre. Der Skriptaufruf benötigt die IDs aus dem geprüften Plan. Das Ziel muss zum Spielbuild passen. Unveränderte Medien teilen sich dank Hardlinks Speicherplatz. Nach Prüfung der SHA-256-Summen wechselt der Link `/var/www/eichenwacht/current` atomar zum neuen Verzeichnis unter `releases/`. Frühere Ausgaben bleiben für offene Seiten und Rücknahmen erhalten. Freien Platz bei großen Medienänderungen prüfen.
- Der Spieldienst liest über `SITE_ROOT=/var/www/eichenwacht/current/pages` pro Seitenaufruf genau eine Vorlage. Sprache, Betreiberangaben und Herkunftszählung bleiben am bestehenden Router. [site.conf](site.conf) liefert über Nginx ausschließlich öffentliche Assets unter `/site/<Webkennung>/` und die aktuelle Kennung unter `/site-version.json`. Während eines Spielneustarts gibt es für die Startseite eine statische Fassung. Live-Daten benötigen den Spielserver. Geänderte Nginx-Regeln lösen einen sanften Reload aus.
- Vor der Freigabe `node --test tests/homepage.test.js tests/site_english.test.js tests/fourLanguages.test.js tests/martialLanguage.test.js` und den Plan wie unten prüfen. Bei einer reinen Webänderung darf nur `terraform_data.site` wechseln. Anschließend die Kennung im Meta-Tag `eichenwacht-site` mit `/site-version.json` vergleichen. `/version.json` und eine offene Verbindung zu `/welt` müssen unverändert bleiben. Für eine Rückkehr eine frühere Webrevision mit demselben Spielbuild erneut planen und anwenden. Keine Spielaktivierung anfordern.

## Bestehende Installation

Der Betreiber verwaltet die laufende Welt im eingerichteten Checkout mit OpenTofu. Die lokalen Dateien in diesem Verzeichnis müssen dort erhalten bleiben. Vor einem Update den Veröffentlichungsstand, die privaten Konfigurationen und die Wiederherstellbarkeit des Spielstands prüfen. Ein Spielupdate umfasst nur die neue Anwendung und deren Aktivierung. Änderungen an Netz, Rechner oder Datenträger getrennt beurteilen.

1. `npm test` im Projektstamm ausführen. Die freigegebene Revision mit GitHub abgleichen.
2. Im eingerichteten Ordner mit `./run fmt -check`, `./run validate` und `./run plan -out=.private/release.tfplan` den Plan erstellen und prüfen.
3. Den aktuellen Spielstand privat sichern, seine Prüfsumme vergleichen und eine Kopie isoliert mit der neuen Version laden.
4. Den geprüften Plan mit `./run apply .private/release.tfplan` anwenden. Danach Datenträger, Dienst, Sicherungstimer, HTTPS, WebSocket, Versionskennung und Spielstand prüfen. Ein erneuter Plan sollte leer sein.

## Speicher bei Versionswechseln

Der eingerichtete OpenTofu-Ablauf verwendet [release-store.mjs](release-store.mjs) unter einer exklusiven Sperre auf dem Installationsordner. Die private Bereitstellung installiert dieses Modul vor der Übertragung, übergibt beim Empfang (`receive`) die Build-Kennung und die Summe der unkomprimierten Dateigrößen und reicht die Kennung zur Aktivierung weiter. Die Prüfsumme des Moduls gehört in die Auslöser des Releaseplans.

- Vor dem Entpacken bleiben die drei zuletzt bestätigten Versionen geschützt. Beim ersten Durchlauf zählen die aktuelle Version und die beiden neuesten anderen Installationen. Zusätzlich geschützt sind das Übertragungsziel, der Verweis `current` und die Arbeitsverzeichnisse laufender Spiel- und Sicherungsdienste.
- Die Bereinigung erkennt ausschließlich direkte Build-Ordner mit 64-stelliger Hex-Kennung, dem Paketnamen `eichenwacht` und der erwarteten Spielstruktur. Bei unklarer Zuordnung, ungültiger Historie oder eingehängten Datenträgern innerhalb eines Löschziels bricht sie ab. Spielstand, Sicherungen und separate Sprachinstallationen bleiben erhalten.
- Erst nach der Bereinigung muss Platz für die entpackte Version zuzüglich 1 GiB Reserve sein. Die Übertragung landet unter `.release-incoming`. Vor dem Umbenennen wird die Build-Kennung aus allen Dateien nachgerechnet. Eine unterbrochene Kopie wird spätestens beim nächsten Empfang entfernt. Bestehende Builds werden nie überschrieben.
- Nach dem Start gleicht `confirm` den laufenden Prozess, `current` und `/version.json` mit der erwarteten Kennung ab. Erst dann rückt die Version in `.release-history` vor und der älteste Vorgänger entfällt. Bei fehlgeschlagener Aktivierung bleiben die bisherigen Stände für eine manuelle Wiederherstellung verfügbar. Eine Sicherung der Welt ist weiterhin erforderlich.

Die Auswahl vor einer Übertragung lässt sich auf dem eingerichteten Server mit `sudo flock -n /opt/eichenwacht /opt/eichenwacht/node /opt/eichenwacht/release-store.mjs preview <Build-Kennung>` ohne Änderungen prüfen. Die Ausgabe zählt veraltete Versionen. Einen Rollback wie ein neues Release mit der gewünschten Revision vorbereiten und die Kompatibilität der Welt vorher auf einer Kopie prüfen.

## Dienste und Sicherungen

Der optionale Sprachdienst nutzt eine OpenAI-kompatible Schnittstelle. Setze `OPENAI_BASE_URL`, `OPENAI_MODEL` und `OPENAI_API_KEY` ausschließlich in der privaten Serverumgebung. Die Sprachausgabe ist separat konfigurierbar.

Das [Sicherungsprogramm](../server/backup-s3.mjs) verschlüsselt die Welt vor der Übertragung an einen S3-kompatiblen Objektspeicher. Setze `BACKUP_ENDPOINT` auf die eigene HTTPS-Adresse, `BACKUP_REGION` auf die passende Signaturregion und `BACKUP_BUCKET` auf den eigenen Speicher. Zugangsschlüssel und Verschlüsselungsschlüssel (`BACKUP_ACCESS_KEY`, `BACKUP_SECRET_KEY`, `BACKUP_ENCRYPTION_KEY`) gehören nur in den Sicherungsdienst. Bewahre den Schlüssel zur Wiederherstellung getrennt von den Backups auf. Die Standardaufbewahrung beträgt 14 Tage. Prüfe Wiederherstellungen mit einer isolierten Kopie.

## MCP-Dienst

`activate.sh` ruft vor dem Spielneustart `knowledge.sh` auf. Die Spielversion muss in Git vorliegen und zum OpenTofu-Build passen. Der Prüfwert umfasst genau die installierten Spielquellen. Die öffentliche Wissensdatei wird außerhalb des Spielverzeichnisses abgelegt. Alte Dateien entfallen, sobald ihr Spielbuild aus dem Release-Speicher entfernt wurde.

Für die erstmalige Bereitstellung oder eine Reparatur ohne Spielneustart in `infra/` die aktive Build-Kennung als `RELEASE_ID` und die Zieladresse als `GAME_IP` exportieren. Dann `bash knowledge.sh <Spielcommit>` ausführen. Ein abweichender Build wird abgewiesen. Mit einem zweiten Argument als lokalem Ausgabepfad lässt sich das Paket ohne Serverzugriff prüfen. Details im [MCP-Handbuch](../mcp/README.md).

[Installation und eigene Releases](../mcp/README.md) erfolgen über mcp/deploy.sh. Das Spiel liefert den Export über ein systemd-Drop-in. web.sh bindet die separaten Nginx-Routen ein. Nach einem Serverwechsel den Dienst und die Freigaben ebenfalls einrichten.
