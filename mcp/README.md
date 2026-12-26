# Eichenwacht für KI-Assistenten

Ab MCP 1.1.1 erhalten Clients bei der Verbindung den Anzeigenamen Eichenwacht, eine Beschreibung, den Homepage-Link und das offizielle Icon in fünf PNG-Größen. Der technische Name bleibt `eichenwacht-info`. Ob und wann das Icon erscheint, entscheidet der Client.

## Verbinden

1. Im KI-Client einen entfernten MCP-Server mit Streamable HTTP und OAuth unter `https://eichenwacht.klue.de/mcp` hinzufügen. Der Client muss die dynamische Registrierung und PKCE mit S256 unterstützen. Rücksprungadressen dürfen HTTPS oder lokales HTTP auf der Loopback-Adresse verwenden.
2. Unter [Spielen](https://eichenwacht.klue.de/spielen) anmelden. In der Figurenwahl **KI verbinden · MCP** öffnen und einen Einmalcode erzeugen. Das gilt auch für Admins, die nur Spielwissen teilen möchten.
3. Auf der Freigabeseite von Eichenwacht die angezeigte Rücksprungadresse prüfen, dort den Code binnen zehn Minuten eingeben und **Lesen erlauben** wählen. Passwort und Code gehören in keinen Chat. Der KI-Anbieter kann die angefragten Ergebnisse verarbeiten.
4. Zum Trennen die Freigabe am selben Ort widerrufen. Ein neuer persönlicher Code ersetzt die bisherige Verbindung dieses Kontos.

## Spielwissen

Jede persönliche Freigabe hat die Rolle `mcp_player`. Die KI kann mit `spielregeln` deutsche Stichwörter suchen, mit `gegenstaende` den deutsch-englischen Katalog durchblättern und mit `gegenstand_details` passende Handbuchstellen zu Ausrüstung und Rezepten abrufen. Frage etwa „Wie braue ich einen Heiltrank?“ oder „Welche Voraussetzungen hat die Bartaxt?“. Die KI erhält Suchergebnisse mit Spielversion. Der Wissensstand wird mit dem MCP-Release aktualisiert. Suche und Katalog enthalten keine privaten Inventare oder Live-Daten.

## Erweiterter Zugang für Dot

Als Admin auf [Statistik](https://eichenwacht.klue.de/statistik) unter **MCP · Lesezugänge** einen Namen wie Dot wählen und den Code erstellen. In der OAuth-Freigabe **Erweiterter Lesezugang für Admins** öffnen und die zusätzlichen Daten ausdrücklich auswählen. Diese Rolle `mcp_reader` ist ein eigener Lesezugang ohne Spielanmeldung oder Schreibbefehle. Es gibt bis zu 20 benannte Zugänge. Ein neuer Code für denselben Namen ersetzt die vorige Verbindung. Widerruf, Kontosperre oder Entzug der Adminrechte beenden die Freigabe mit dem nächsten erfolgreichen Export. Bei mehr als 30 Sekunden alten Daten sperrt der Dienst alle Abfragen.

- `spieler_online` unterscheidet registrierte Konten, angemeldete Konten einschließlich Figurenwahl, Konten in der Welt und davon in fünf Minuten aktive Konten. Aktivität ist eine Näherung über Welteintritt und Spieleingaben. Mehrere Verbindungen eines Kontos zählen einmal. Statistik-Anmeldungen und automatische Figuren erhöhen die Onlinezahlen nicht.
- `spieler_verlauf` liefert Tageshöchststände und den Mittelwert gleichzeitig spielender Konten aus Stichproben alle fünf Sekunden. Kurze Spitzen können fehlen. Frühere Tage ohne Stichproben bleiben bei diesen Werten leer.
- `homepage_statistik` zeigt Seitenaufrufe, Spielklicks, Quellen und Kampagnen. Beide Verläufe unterstützen 1 bis 60 Berliner Kalendertage über `days`, standardmäßig sieben.
- `server_status` zeigt den lokalen Server und Verzeichniseinträge. `welt_status` liefert Wetter, Spielmodi und das aktuelle Ereignis.

## Betrieb und eigene Releases

Der Spielprozess erstellt mit `MCP_EXPORT` eine atomar ersetzte Übersicht im Laufzeitverzeichnis. Sie enthält aggregierte Werte, zufällige Freigabe-IDs, Rollen und temporäre Codeprüfwerte. Die Zuordnung zu Konten bleibt in `SAVE_FILE.mcp-readers` beim Spiel. Der separate Systemdienst eichenwacht-mcp liest nur den Export und sein eigenes Wissen. Seine private SQLite-Datenbank in /var/lib/eichenwacht-mcp verwaltet OAuth-Clients und Tokenprüfwerte. Zugriffstoken gelten 15 Minuten, rotierende Aktualisierungstoken 30 Tage und Clientregistrierungen 90 Tage. Danach bei Bedarf neu verbinden. Die Spielweltsicherung allein stellt OAuth-Verbindungen nicht wieder her. Nach Verlust der Freigabedaten Zugänge neu erstellen.

Für lokale Tests Node 22.13 oder neuer verwenden. Im Verzeichnis mcp erst `npm ci --ignore-scripts`, dann `npm test` ausführen. Der Test erzeugt das Wissen aus den versionierten Spieldateien und nutzt eine isolierte OAuth-Umgebung.

Auf dem bestehenden Zielsystem einmalig den Dienst installieren und dann die Spielversion mit Export und Nginx-Include nach Weltsicherung über OpenTofu aktivieren. Für spätere MCP-Releases Version in package.json und package-lock.json im Unterverzeichnis mcp erhöhen, testen, committen und vom konfigurierten Betreiber-Checkout aus `bash mcp/deploy.sh` aufrufen. Das Skript baut aus HEAD, installiert unter /opt/eichenwacht-mcp und startet nur den MCP-Dienst neu. Bei Fehlern während der Aktivierung versucht es die vorige Version wieder zu aktivieren. Danach OAuth-Metadaten, anonyme Ablehnung und Exportalter prüfen. Bei Änderungen des Exportformats beide Versionen auf Kompatibilität prüfen.

## Optionale Betriebsansicht ab 1.2.0

Die [Turmwache](../turmwache/README.md) erweitert ausschließlich die privat konfigurierte Kombination aus Lesezugang und OAuth-Client. Der Client muss gegebenenfalls seine Werkzeugliste aktualisieren. Bei widerrufener Freigabe bleibt auch der Bestätigungslink gesperrt. Die Betriebsansicht bietet keine Reparaturfunktion.
