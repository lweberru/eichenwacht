# Bei Eichenwacht mitwirken

Fehlerberichte, Vorschläge und Pull Requests sind willkommen. Die [Featureliste](FEATURES.md) zeigt den Stand und offene Ideen. Für eine größere Änderung kannst du vorab ein [Issue](https://github.com/lweberru/eisenwacht/issues) eröffnen.

## Lokale Entwicklungswelt

1. Erstelle auf GitHub einen Fork. Klone ihn und lege einen Branch für deine Änderung an.
2. Verwende Node.js ab Version 22. Das Spiel und die Tests laufen mit den mitgelieferten Bibliotheken.
3. Starte im Projektordner eine eigene Testwelt und öffne [Lichtfurt](http://127.0.0.1:8080/).

```sh
npm start
```

Der Server erzeugt die Testwelt in `data/`. Im [Handbuch zur Einrichtung](README.md) steht, wie du in deiner eigenen Welt Admin wirst. Verwende immer lokale Testkonten. Veröffentliche keine Spielstände, Kennwörter, Einrichtungscodes, Zugangsschlüssel oder privaten Serveradressen.

## Änderungen einreichen

- Beschreibe das Problem, deine Lösung und wie sich die Änderung prüfen lässt. Ergänze bei Spielregeln einen Test unter `tests/`. Bei Grafikänderungen hilft ein Screenshot aus deiner Testwelt.
- Pflege die [Featureliste](FEATURES.md) und die Bedienhinweise mit. Bei geänderten Tabellen erzeugt `npm run handbuch` das Nachschlagewerk neu.
- Führe `npm test` im Projektordner aus. Der Integrationstest verwendet einen eigenen temporären Spielstand auf einem freien lokalen Port.
- Öffne einen Pull Request aus deinem Fork gegen `lweberru/eisenwacht` auf dem Branch `main`.

## Rechte an Beiträgen

Mit dem Einreichen stellst du deinen eigenen Beitrag unter die [Projektlizenz für nichtkommerzielle Nutzung](LICENSE.md). Du behältst deine Rechte daran. Reiche nur Inhalte ein, die du unter diesen Bedingungen beisteuern darfst. Gib für Drittbestandteile die Herkunft und die separat geltenden Lizenzbedingungen an.

Melde Sicherheitsprobleme dem Betreiber vertraulich. Bitte veröffentliche keine Zugangsdaten oder privaten Kontoinformationen in Issues.
