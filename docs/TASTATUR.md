# Tastenprofile in Eichenwacht

Stand 29. Dezember 2026 · 1.3.129

## Schnellstart

Mit **0 → Tastenbelegung** oder über das Zahnrad öffnest du die Tastatur. Oben wählst du ein Buch und siehst auch die später erlernbaren Fähigkeiten. Eine Raute kennzeichnet noch gesperrte Fähigkeiten. Ein Wechsel des Buchreiters dient nur der Vorschau. Die ausgerüstete Waffe entscheidet im Spiel über die aktive Belegung.

**Tab** wechselt im freien Spiel zwischen Kampf und Abenteuer. Das Profil bleibt beim ersten Treffer, beim Ende des Kampfes und beim Waffenwechsel unverändert. In geöffneten Fenstern und Eingabefeldern bleibt Tab für die Bedienung frei. Chat öffnest du mit Enter. Der kleine Schalter an der unteren Leiste zeigt das Profil am Computer an.

## Was in beiden Profilen gleich bleibt

WASD bewegt die Figur. Shift halten sprintet, kurzes Antippen springt. Die Empfehlung braucht keine Kombination mit Shift. Du kannst im Sprint zaubern. E interagiert, V wechselt zwischen Auf- und Absteigen, X bleibt für Push-to-Talk frei. Leertaste greift an. 1 bis 3 lösen Spezialangriffe aus. In der klassischen Zahlenbelegung sind es Komma, Punkt und Minus. Die acht Schnellplätze bleiben unabhängig vom Profil belegt. Am Anfang liegt der Heiltrank auf Platz 4.

| Taste | Magie | Nahkampf | Fernkampf |
|---|---|---|---|
| Q | Mondschutz | Eiserne Haut | Windlauf |
| R | Heilung | Durchatmen | Ausweichsprung |
| F | Feuerkugel | Blutiger Schnitt | Schnellschuss |
| C | Frostlanze | Schildstoß | Festpinnen |
| G | Feuerwand | Klingensturm | Explosivpfeil |
| H | Lichtgebet | Leibwache | Deckungsfeuer |
| T | Donnerkeil | Ansturm | Brandpfeil |
| Y | Sternenfall | Hinrichtung | Meisterschuss |
| Z | Eissturm | Avatar des Krieges | Feuerregen |

R hilft je nach Waffe unterschiedlich. Durchatmen stellt Ausdauer wieder her und erfordert Stillstehen. Mit dem Ausweichsprung gewinnst du Abstand. Zum Stehlen nutzt du die Aktion am Ziel oder die dynamischen Skills. Eine noch gesperrte T-Fähigkeit löst keinen Diebstahl aus.

## Die weiteren Tasten

**Kampf** ist die Startansicht. Jede Schule hat 25 Plätze. [Die Tabellen im Handbuch](../HANDBUCH.md) zeigen die jeweilige Empfehlung. Neue Fähigkeiten schalten ihren Platz frei, ohne dass bereits erlernte Fähigkeiten verrutschen. Rang, Ziel, Vorräte und Abklingzeit gelten wie bei einem Klick auf das Symbol. Für die Zuweisung ist kein Favoritenplatz nötig.

**Abenteuer** behält die neun goldenen Plätze. U öffnet die Kräutersuche, N entzündet ein Lagerfeuer, P lässt dich schleichen. Ü vermisst das Gelände, Ö musiziert, Ä angelt oder holt die Leine ein, + meditiert, ß verbindet und < sucht Spuren. Die gleichen Voraussetzungen wie im Skills-Menü gelten. I, K, B, J, M, O und L öffnen Rucksack, Fertigkeiten, Buch, Aufträge, Karte, Einstellungen oder schalten die Fackel um. Handwerk und Heim erreichst du über ihre Symbole.

## Ein eigener starker Eröffnungszauber

Im Kampfprofil etwa **G und P** anklicken oder die Symbole aufeinander ziehen. So landet der Meteoritenschauer auf G und die Feuerwand auf P. Auch vor dem ersten Treffer kannst du nun im Abenteuerprofil G drücken. Die goldenen Tasten teilen sich ihre Belegung in beiden Profilen. Einzelne Direkttasten verwaltest du weiterhin im Buch. Die Auswahl im Buch bearbeitet die Kampfbelegung. In der Abenteueransicht haben die dortigen Aktionen auf den übrigen Plätzen Vorrang.

Eigene Belegungen bleiben pro Figur, Schule und Browser erhalten. **Empfehlung übernehmen** gilt nach Bestätigung für das gewählte Buch. **Vorherige Belegung** stellt den Stand vor der letzten Übernahme wieder her. Auch früher gewählte Shift-Kombinationen bleiben in persönlichen Belegungen gültig. Für eine Belegung ohne Shift kannst du die Empfehlung laden. Die Darstellung orientiert sich an einer deutschen QWERTZ-Tastatur.

## Technische Aufteilung

- `client/keyProfiles.js` enthält die Zuordnung aller 75 Fähigkeiten und die Abenteueraktionen.
- `client/abilityKeys.js` verwaltet Direkttasten, Rücksicherung und die vorhandenen Ausrüstungsvorlagen. Ein Wechsel des Profils verändert keine Spielstände.
- `client/keyDesk.js` stellt das ausgewählte Buch dar. `client/client.js` leitet die Eingabe an die vorhandenen Kampfaktionen oder das Skills-Menü weiter. `client/skillMenu.js` prüft die aktuellen Möglichkeiten am Standort.
- Die Spiellogik und Bestandsprüfung bleiben auf dem Server. Das Handbuch liest die Vorschläge aus derselben Tabelle wie das Spiel.
