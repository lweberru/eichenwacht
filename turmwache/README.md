# Turmwache · Beobachtungsmodus

Die Turmwache überwacht Eichenwacht auf einer eigenen Maschine. Sie kann weder das Spiel steuern noch GitHub verändern. Probeentscheidungen werden nur im Betriebsjournal gespeichert. Ein Umschalter für echte Reparaturen existiert nicht.

## Datenfluss

- Der Spielprozess schreibt nach dem regulären Speichern alle fünf Sekunden mit `OPS_PULSE` einen getrennten, atomar ersetzten Bericht. Tickabstände, Spitzenzeit, abgeschlossene Speichervorgänge, technische Anmeldefehler, Abbrüche und Anzahl der Zustandsbilder sind aggregiert. Der Bericht enthält weder Freigaben noch Namen. Ohne konfigurierte Ausgabedatei bleibt das Spiel unabhängig.
- Der Messdienst auf der Spiel-VM prüft alle zehn Sekunden System, Dienste, Speicher und Statusbericht. Er zählt im Journal passende Fehlermeldungen und sucht nach der letzten Bestätigung des Backup-Uploads. Das ersetzt keine Wiederherstellungsprobe. Der Systembenutzer braucht Lesezugriff aufs Journal. Die Weltdatei liest er nicht.
- Der zweite Server prüft alle 30 Sekunden HTTPS, Zertifikat, die erste Nachricht auf /welt und die MCP-Metadaten. Eine Anmeldung am Spiel ist dafür unnötig. Er liest öffentliche Issues und Kommentare alle zwei Minuten. Meldungstexte werden nur lokal kategorisiert. Ein GitHub-Hinweis reicht nie für eine Probeentscheidung.
- Die KI wählt bei einem neuen Vorfall anhand fester Befunde einen Diagnosehinweis aus einem Katalog. Sie erhält keine Texte von GitHub, Rohlogs, Spielerdaten oder Werkzeuge. Das Modell hat einen eigenen befristeten Zugang. Die Regeln laufen bei Modellfehlern weiter.
- Messwerte liegen 30 Tage in SQLite, abgeschlossene Vorfälle und Ereignisse 180 Tage. Die Turmwache erkennt Dienststarts und neue Spielversionen. Sie kann den Anlass eines manuellen Starts nicht aus dem Prozesszustand ableiten.

## DOT

Nur die Kombination aus explizit eingerichtetem Admin-Lesezugang und gebundenem OAuth-Client sieht die Erweiterung. Der reguläre Serverstatus enthält für diese Verbindung den Stand der Turmwache. Ab MCP 1.2.1 enthält er bei einer offenen Anfrage auch den privaten Bestätigungslink und eine stündlich erneuerte Übersicht über die letzten 24 Stunden. Sie zeigt die Zahl der erfolgreichen Proben und der Messungen seit Beginn der jeweiligen Beobachtungszeit. Aus Lücken wird keine Verfügbarkeit abgeleitet. Für eine vollständige Abfrage verwendet DOT zusätzlich die folgenden Werkzeuge.

1. `betrieb_updates` mit der zuletzt verarbeiteten Ereignisnummer in `seit`. Solange `weitere` gilt, mit `stand` fortsetzen. Bei einer Lücke die offenen Fälle mit dem Verlauf abgleichen. Messzeiten prüfen. Fehlende Daten bedeuten „unbekannt“.
2. `betrieb_vorfall` mit der numerischen Fallnummer zeigt Befund, Maßnahmen, Entscheidungen und frühere Fälle. `betrieb_verlauf` liefert die Chronik rückwärts mit `vor` als exklusiver Grenze.
3. `betrieb_entscheiden` gibt für einen offenen Vorschlag einen privaten, befristeten Link aus. DOT darf ihn nur dem Betreiber zeigen. Der Aufruf und das Öffnen des Links haben keine Entscheidungswirkung. Erst der Klick auf der Bestätigungsseite sendet die Probeentscheidung. Den persönlichen Link vertraulich halten. Er ist bis zum Ablauf übertragbar und reicht ausdrücklich nicht zur Autorisierung echter Maßnahmen.
4. DOT meldet neue Fälle, Erholung, Wiederholung und Abschluss. Der Betreiber erhält einen Hinweis bei fehlendem Kontakt. Die Anbindung teilt die Verfügbarkeit des Spiel-MCP und dessen Widerrufskontrolle. Eine unabhängige Verbindung und Alarmierung bleiben separat einzurichten.

## Betrieb und Tests

Node.js 22 mit node:sqlite. Die beiden systemd-Units laufen unter eigenen Konten auf getrennten Maschinen. Ein privater Kanal mit gegenseitiger TLS-Authentisierung trennt Messdienst und MCP. Schlüssel und Bindung über systemd-Credentials bereitstellen. Auf dem Spielserver erhält nur der Messdienst Zugriff auf die Betriebsdatei. Der MCP-Dienst benötigt eine separate ausgehende Freigabe zur Turmwache. Die privaten Bereitstellungsdaten gehören nicht ins Repository.

Mit `node --test turmwache/test.mjs`, `npm test` im Projekt und `npm test` im eingerichteten MCP-Verzeichnis prüfen. Zum Abschalten die beiden Turmwache-Units beenden, die optionale MCP-Anbindung entfernen und den MCP-Dienst neu starten. Die Spielwelt hat keine Abhängigkeit von der Turmwache.
