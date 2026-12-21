# Bei Eichenwacht mitwirken

Fehlerberichte, Vorschläge und Pull Requests sind willkommen. Die [Featureliste](FEATURES.md) zeigt den Stand und offene Ideen. Für eine größere Änderung kannst du vorab ein [Issue](https://github.com/lweberru/eichenwacht/issues) eröffnen.

## Lokale Entwicklungswelt

1. Erstelle auf GitHub einen Fork. Klone ihn und lege einen Branch für deine Änderung an.
2. Verwende Node.js ab Version 22. Das Spiel und die Tests laufen mit den mitgelieferten Bibliotheken.
3. Starte im Projektordner eine eigene Testwelt und öffne [Lichtfurt](http://127.0.0.1:8080/).

```sh
npm start
```

Der Server erzeugt die Testwelt in `data/`. Im [Handbuch zur Einrichtung](README.md) steht, wie du in deiner eigenen Welt Admin wirst. Verwende immer lokale Testkonten. Bewahre private Zugangsdaten außerhalb des Projektordners auf. Veröffentliche keine Spielstände, Kennwörter, Einrichtungscodes, Zugangsschlüssel oder privaten Serveradressen.

## Änderungen einreichen

- Beschreibe das Problem, deine Lösung und wie sich die Änderung prüfen lässt. Ergänze bei Spielregeln einen Test unter `tests/`. Bei Grafikänderungen hilft ein Screenshot aus deiner Testwelt.
- Pflege die [Featureliste](FEATURES.md) und die Bedienhinweise mit. Bei geänderten Tabellen erzeugt `npm run handbuch` das Nachschlagewerk neu.
- Führe `npm test` im Projektordner aus. Der Integrationstest verwendet einen eigenen temporären Spielstand auf einem freien lokalen Port.
- Öffne einen Pull Request aus deinem Fork gegen `lweberru/eichenwacht` auf dem Branch `main`.

## Landschaft bearbeiten

Die Positionen von Städten, Wasser, Felsketten und Wegen liegen in `client/land.js`. Die Verteilung der Gebäude, Ressourcen und Tiere entsteht in `client/world.js`. Der Server nutzt dieselben Daten für Bewegung, Angeln und Bauplätze. Die Geländetexturen und Kartengrafiken sind fertig enthalten.

Wenn du Geografie oder Objektverteilung änderst, erzeuge die Grafiken im Projektordner neu. Dafür ist lokal Playwright mit Chromium erforderlich. Anschließend sollten alle Wegtests bestehen.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run landschaft
npm run portraits
npm run handbuch
npm test
```

Der Generator lädt ausschließlich lokale Module. Prüfe bei weitreichenden Änderungen auch die Übernahme eines Testspielstands mit eigenen Spawnpunkten. `server/terrain-upgrade.js` zeigt den bisherigen Versionswechsel.

## Rechte an Beiträgen

Mit dem Einreichen stellst du deinen eigenen Beitrag unter die [Projektlizenz für nichtkommerzielle Nutzung](LICENSE.md). Du behältst deine Rechte daran. Reiche nur Inhalte ein, die du unter diesen Bedingungen beisteuern darfst. Gib für Drittbestandteile die Herkunft und die separat geltenden Lizenzbedingungen an.

Melde Sicherheitsprobleme dem Betreiber vertraulich. Bitte veröffentliche keine Zugangsdaten oder privaten Kontoinformationen in Issues.
