# Zwei neue Spieleportale · Übergabe an die Entwicklung

Lokal vorbereitet am 2. Januar 2027, Basis `1a4a941`. Keine Änderung an der laufenden Version. Das aktuelle Spielrelease bestimmt der Entwicklungschat. Beide Verzeichniseinträge sind bereits eingereicht. Keine weitere Einreichung und keine sichtbaren Rücklinks vor der Freigabe.

## Gemeinsames Release

- Die Spieländerungen erfordern einen neuen Spielbuild. Ein reines Webrelease kann die ankommenden Anfragen und die Registrierungen und Welteintritte im Server nicht zählen. Die Schaltfläche für den Tausch liegt im Footer als inaktive Vorlage ohne Ziel. Die Sprache richtet sich nach der Homepage.
- Vor der Übernahme den parallelen Stand prüfen. Die Spielversion im gemeinsamen Release vergeben. Die Version der eigenständigen MCP-Erweiterung ist 1.12.0. Falls mittlerweile belegt, die nächste freie Version wählen. Nach Zusammenführung Spieltests und `npm test` im Ordner `mcp` wiederholen. Weltsicherung und Live-Freigabe im Entwicklungschat beachten. Keinen früheren OpenTofu-Plan übernehmen.
- Erst nach dem gemeinsamen Spielrelease den MCP separat aktualisieren. In `homepage_statistik` bekommen berechtigte Leser die Daten unter `daily[].values.directories` mit Schlüsseln `gameballot.com` und `browsergamestop.com`. Bei alten Daten ohne Erhebung steht dort `null`. Der bestehende Schlüssel `browsergames.top` bleibt erhalten. Der erste Messtag kann unvollständig sein.
- Ohne erkennbaren Referrer oder eindeutige Quellenkennung bleibt der Besuch unzugeordnet. Die beiden Betreiberkonten verweisen bisher auf die Startseite ohne Parameter. Falls der Anbieter separate Links erlaubt, lauten die optionalen Werte für `utm_source` genau `gameballot` bzw. `browsergamestopcom`. Keine Nutzer-IDs verwenden. Die übergebenen Werte sind Quellenhinweise, keine verifizierten Identitäten.

## Besuchertausch vorerst aus lassen

Keine der folgenden Einstellungen im gemeinsamen Release setzen. Die spätere Aktivierung braucht die Freischaltung, einen überprüften öffentlichen Tausch-Link und ein vereinbartes Startdatum. Keine Dashboard-, Anmelde- oder Verwaltungs-URL übernehmen. Die Linkform und der Verweis auf der Gegenseite sind noch nicht verifiziert.

1. `BGT_EXCHANGE_URL` akzeptiert ausschließlich einen öffentlichen HTTPS-Pfad unter browsergamestop.com ohne Parameter, Fragmente oder Zugangsdaten. Falls der spätere Link anders aussieht, den vollständigen Link vor einer Änderung prüfen. Kein Umbau der Adresse auf Verdacht. Die Zieladresse wäre öffentlich sichtbar.
2. `BGT_EXCHANGE_START` ist der erste Berliner Kalendertag im Format JJJJ-MM-TT. Der Server liefert den Link nur an den Tagen 1 bis 30 aus. Bereits geöffnete Seiten können danach bis zum Neuladen noch den alten Link zeigen. Der Server zählt außerhalb des Zeitfensters keine Klicks. Die Teilnahme im Portal und die Gültigkeit seiner Credits werden davon nicht gesteuert.
3. `BGT_EXCHANGE_TAGGED` bleibt aus, bis eine ausschließlich für den Tausch verwendete Zieladresse mit `utm_source=browsergamestop_exchange` bestätigt ist. Nur in diesem Fall auf `1` setzen. Der normale Referrer browsergamestop.com erlaubt keine Trennung. Ohne Markierung kann der reguläre Portalwert auch Tauschbesuche enthalten. Im MCP bleibt `daily[].values.browsergamestop_exchange.incoming` dann null. Außerhalb der Testtage ist der komplette Exchange-Block null.
4. Nur der einzelne Link erhält `referrerpolicy="origin"` und `rel="noopener"`. Ein gleichursprünglicher POST ohne Nutzlast zählt ausgehende Klicks als Tagessumme. Der Klickzähler misst weder Personen noch bestätigte Credits. Browser können die Herkunft unterdrücken. Nach Freischaltung die Anerkennung im Betreiberkonto prüfen.
5. Unter Statistik → Besucher die ersten 7 und 30 Kalendertage auswerten. Im MCP die Tageswerte nach `day` bis 7 bzw. 30 zusammenfassen. Vorrang haben Spielseiten, Registrierungen und Welteintritte, danach Homepage-Aufrufe und ausgehende Klicks. Ein Spielseitenaufruf ist kein Nachweis einer Spielsitzung. Nach Tag 30 die Teilnahme auch im Betreiberkonto prüfen und gegebenenfalls beenden. Kein Kauf und keine Ingame-Vergütung.

## Lokaler Zusatztest

Mit zwei Testkonten wurden für GameBallot und BrowserGamesTop.com jeweils eine erfolgreiche Registrierung und ein Welteintritt in den korrekten Zählern bestätigt. Der lokale Browser-Test verwendete ein abgefangenes Ziel. Die Gutschrift im Betreiberkonto ist noch offen.
