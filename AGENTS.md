# Eichenwacht · Einstieg für Agenten

Arbeite auf Deutsch. Der Spielname ist **Eichenwacht**, das Repository heißt **[lweberru/eichenwacht](https://github.com/lweberru/eichenwacht)**. Der Hauptzweig ist `main`.

## Am Anfang eines Auftrags

1. Lies die [Projektübergabe](docs/UEBERGABE.md). Dort stehen der letzte bestätigte Live-Stand, wichtige Entscheidungen, Einstiegsdateien, Tests und die Schritte für ein Release. `node tools/kontext.mjs` gibt eine Kurzfassung zum Kopieren aus.
2. Prüfe `git status -sb` und `git log -5 --oneline` im tatsächlichen Checkout. Bewahre laufende Änderungen anderer. Vergleiche bei Abweichungen die Dateien und die Historie mit der Übergabe.
3. Lies die zum Auftrag passenden Stellen in [FEATURES.md](FEATURES.md), [README.md](README.md) und den Tests. Die aktuelle Nutzeranfrage bestimmt das Ziel. Die offenen Punkte sind Vorschläge ohne feste Reihenfolge.

## Beim Entwickeln

- Die Spielregeln entscheidet der Server. Menschliche und KI-Figuren nutzen dieselben Aktionen, Kosten und Berechtigungen. Prüfe bei Änderungen auch bestehende Spielstände, Mehrspielerbetrieb und Verhalten nach einer erneuten Anmeldung.
- Decke geändertes Verhalten mit passenden Tests ab. `npm test` verwendet eine explizite Liste in `package.json`. Nimm neue Testdateien dort auf. Halte bei UI-Arbeit Maus, Tastatur und gleichzeitige Touchgesten auf dem iPad im Blick.
- Halte Spielstände, Kontodaten, Gesprächsinhalte, Schlüssel, Admin-Codes, private Adressen, OpenTofu-Zustand und Pläne aus Git und öffentlichen Ausgaben heraus. Nutze für Tests eine isolierte Welt.

## Beim Abschluss

- Aktualisiere [FEATURES.md](FEATURES.md) mit Datum, Spielumfang, offenen Punkten und dem tatsächlichen Prüfstand. Halte die Anleitung bei geänderter Bedienung aktuell. Erzeuge [HANDBUCH.md](HANDBUCH.md) bei geänderten Tabellen mit `npm run handbuch` aus den gemeinsamen Spieldaten. `npm test` prüft auch deren Stand.
- Pflege die [Übergabe](docs/UEBERGABE.md) bei neuen Grundentscheidungen, nach einem Release und bei unfertiger Arbeit. Trenne lokale Änderungen, veröffentlichten Commit und bestätigten Live-Stand. Halte bei einer Unterbrechung den nächsten konkreten Schritt fest.
- Der Betreiber wünscht zeitnahe Veröffentlichungen auf GitHub und Spielupdates per OpenTofu mit vorheriger Sicherung. Maßgeblich sind der aktuelle Auftrag und die verfügbaren Rechte. Für externe Beiträge gilt [CONTRIBUTING.md](CONTRIBUTING.md). Reine Dokuänderungen erfordern keinen Neustart.
