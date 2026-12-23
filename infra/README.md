# Eichenwacht betreiben

## Eigene Installation

Für einen lokalen Test genügt Node.js 22 mit `npm start` im Projektstamm. Die [Anleitung](../README.md) beschreibt den Server, die Konten und die Umgebungsvariablen. Nutze eine eigene Welt und ein separates Datenverzeichnis. Für einen öffentlichen Server sind HTTPS, Weiterleitung der WebSocket-Verbindung unter `/welt`, eine feste öffentliche URL und die eigenen Betreiberangaben erforderlich.

Die Dateien in diesem Ordner zeigen allgemeine Dienst- und Webserverkonfiguration. Sie setzen eine eingerichtete Umgebung voraus. Die Konfiguration des produktiven Servers, Zugangsdaten, Bereitstellungsskripte, Pläne und Infrastrukturzustand bleiben beim Betreiber. Ein öffentlicher Klon reicht zum Entwickeln und Testen des Spiels aus.

## Bestehende Installation

Der Betreiber verwaltet die laufende Welt im eingerichteten Checkout mit OpenTofu. Die lokalen Dateien in diesem Verzeichnis müssen dort erhalten bleiben. Vor einem Update den Veröffentlichungsstand, die privaten Konfigurationen und die Wiederherstellbarkeit des Spielstands prüfen. Ein Spielupdate umfasst nur die neue Anwendung und deren Aktivierung. Änderungen an Netz, Rechner oder Datenträger getrennt beurteilen.

1. `npm test` im Projektstamm ausführen. Die freigegebene Revision mit GitHub abgleichen.
2. Im eingerichteten Ordner mit `./run fmt -check`, `./run validate` und `./run plan -out=.private/release.tfplan` den Plan erstellen und prüfen.
3. Den aktuellen Spielstand privat sichern, seine Prüfsumme vergleichen und eine Kopie isoliert mit der neuen Version laden.
4. Den geprüften Plan mit `./run apply .private/release.tfplan` anwenden. Danach Datenträger, Dienst, Sicherungstimer, HTTPS, WebSocket, Versionskennung und Spielstand prüfen. Ein erneuter Plan sollte leer sein.

## Dienste und Sicherungen

Der optionale Sprachdienst nutzt eine OpenAI-kompatible Schnittstelle. Setze `OPENAI_BASE_URL`, `OPENAI_MODEL` und `OPENAI_API_KEY` ausschließlich in der privaten Serverumgebung. Die Sprachausgabe ist separat konfigurierbar.

Das [Sicherungsprogramm](../server/backup-s3.mjs) verschlüsselt die Welt vor der Übertragung an einen S3-kompatiblen Objektspeicher. Setze `BACKUP_ENDPOINT` auf die eigene HTTPS-Adresse, `BACKUP_REGION` auf die passende Signaturregion und `BACKUP_BUCKET` auf den eigenen Speicher. Zugangsschlüssel und Verschlüsselungsschlüssel (`BACKUP_ACCESS_KEY`, `BACKUP_SECRET_KEY`, `BACKUP_ENCRYPTION_KEY`) gehören nur in den Sicherungsdienst. Bewahre den Schlüssel zur Wiederherstellung getrennt von den Backups auf. Die Standardaufbewahrung beträgt 14 Tage. Prüfe Wiederherstellungen mit einer isolierten Kopie.
