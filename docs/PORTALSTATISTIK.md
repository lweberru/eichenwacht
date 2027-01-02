# Zwei neue Spieleportale · Übergabe an die Entwicklung

Seit dem 2. Januar 2027 mit [Spielversion 1.3.174](https://github.com/lweberru/eichenwacht/commit/5b37805) und MCP 1.12.0 aktiv. Beide Verzeichniseinträge sind bereits eingereicht. Keine weitere Einreichung und keine sichtbaren Rücklinks vor der Freigabe.

## Gemeinsames Release

- Die Statistik zählt erkennbare Zugriffe aus den Verzeichnissen. Das umfasst Aufrufe der Startseite und der Spielseite, Registrierungen und Welteintritte. Der Spielserver erfasst die Ereignisse. Eine reine Aktualisierung der Homepage reicht dafür nicht aus.
- Der optionale Besuchertausch würde über einen eigenen Link Besucher zum Portal schicken und soll Eichenwacht im Gegenzug neue Besucher bringen. Dieser Link ist deaktiviert. Die Browserprüfung der laufenden Homepage zeigte weder den Tauschlink noch Rücklinks zu den beiden neuen Portalen.
- Der MCP wurde nach dem Spiel separat aktualisiert. Die Live-Abfrage bestätigte die neuen Verzeichnisse und `browsergamestop_exchange: null`. In `homepage_statistik` bekommen berechtigte Leser die Daten unter `daily[].values.directories` mit Schlüsseln `gameballot.com` und `browsergamestop.com`. Bei alten Daten ohne Erhebung steht dort `null`. Der bestehende Schlüssel `browsergames.top` bleibt erhalten. Der erste Messtag kann unvollständig sein.
- Ohne erkennbaren Referrer oder eindeutige Quellenkennung bleibt der Besuch unzugeordnet. Die beiden Betreiberkonten verweisen bisher auf die Startseite ohne Parameter. Falls der Anbieter separate Links erlaubt, lauten die optionalen Werte für `utm_source` genau `gameballot` bzw. `browsergamestopcom`. Keine Nutzer-IDs verwenden. Die übergebenen Werte sind Quellenhinweise, keine verifizierten Identitäten.

## Besuchertausch vorerst aus lassen

Keine der folgenden Einstellungen im gemeinsamen Release setzen. Die spätere Aktivierung braucht die Freischaltung, einen überprüften öffentlichen Tausch-Link und ein vereinbartes Startdatum. Keine Dashboard-, Anmelde- oder Verwaltungs-URL übernehmen. Die Linkform und der Verweis auf der Gegenseite sind noch nicht verifiziert.

1. `BGT_EXCHANGE_URL` akzeptiert ausschließlich einen öffentlichen HTTPS-Pfad unter browsergamestop.com ohne Parameter, Fragmente oder Zugangsdaten. Falls der spätere Link anders aussieht, den vollständigen Link vor einer Änderung prüfen. Kein Umbau der Adresse auf Verdacht. Die Zieladresse wäre öffentlich sichtbar.
2. `BGT_EXCHANGE_START` ist der erste Berliner Kalendertag im Format JJJJ-MM-TT. Der Server liefert den Link nur an den Tagen 1 bis 30 aus. Bereits geöffnete Seiten können danach bis zum Neuladen noch den alten Link zeigen. Der Server zählt außerhalb des Zeitfensters keine Klicks. Die Teilnahme im Portal und die Gültigkeit seiner Credits werden davon nicht gesteuert.
3. `BGT_EXCHANGE_TAGGED` bleibt aus, bis eine ausschließlich für den Tausch verwendete Zieladresse mit `utm_source=browsergamestop_exchange` bestätigt ist. Nur in diesem Fall auf `1` setzen. Der normale Referrer browsergamestop.com erlaubt keine Trennung. Ohne Markierung kann der reguläre Portalwert auch Tauschbesuche enthalten. Im MCP bleibt `daily[].values.browsergamestop_exchange.incoming` dann null. Außerhalb der Testtage ist der komplette Exchange-Block null.
4. Nur der einzelne Link erhält `referrerpolicy="origin"` und `rel="noopener"`. Ein gleichursprünglicher POST ohne Nutzlast zählt ausgehende Klicks als Tagessumme. Der Klickzähler misst weder Personen noch bestätigte Credits. Browser können die Herkunft unterdrücken. Nach Freischaltung die Anerkennung im Betreiberkonto prüfen.
5. Unter Statistik → Besucher die ersten 7 und 30 Kalendertage auswerten. Im MCP die Tageswerte nach `date` bis 7 bzw. 30 zusammenfassen. Vorrang haben Spielseiten, Registrierungen und Welteintritte, danach Homepage-Aufrufe und ausgehende Klicks. Ein Spielseitenaufruf ist kein Nachweis einer Spielsitzung. Nach Tag 30 die Teilnahme auch im Betreiberkonto prüfen und gegebenenfalls beenden. Kein Kauf und keine Ingame-Vergütung.

## Lokaler Zusatztest

Mit zwei Testkonten wurden für GameBallot und BrowserGamesTop.com jeweils eine erfolgreiche Registrierung und ein Welteintritt in den korrekten Zählern bestätigt. Der lokale Browser-Test verwendete ein abgefangenes Ziel. Die Gutschrift im Betreiberkonto ist noch offen.
