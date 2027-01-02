# Tastenprofile in Eichenwacht

Stand 2. Januar 2027 · 1.3.168

## Schnellstart

Mit **0 → Tastenbelegung** oder über das Zahnrad öffnest du die Tastatur. Oben wählst du ein Buch und siehst auch die später erlernbaren Fähigkeiten. Eine Raute kennzeichnet noch gesperrte Fähigkeiten. Ein Wechsel des Buchreiters dient nur der Vorschau. Die ausgerüstete Waffe entscheidet im Spiel über die aktive Belegung.

**Tab** wechselt im freien Spiel zwischen Kampf und Abenteuer. Das Profil bleibt beim ersten Treffer, beim Ende des Kampfes und beim Waffenwechsel unverändert. In geöffneten Fenstern und Eingabefeldern bleibt Tab für die Bedienung frei. Chat öffnest du mit Enter. Der kleine Schalter an der unteren Leiste zeigt das Profil am Computer an.

## Empfohlene Grundbelegung

WASD bewegt die Figur. Shift halten sprintet, kurzes Antippen springt. Die Empfehlung braucht keine Kombination mit Shift. Du kannst im Sprint zaubern. E interagiert, V wechselt zwischen Auf- und Absteigen, X löst Willenskraft aus, sofern du dort keine andere Belegung hast. Bei eingeschaltetem Push-to-Talk hat das Mikrofon Vorrang. Wähle dann unter **Kampf → Willenskraft** eine andere freie Taste oder einen Platz in der unteren Leiste. Leertaste greift an. 1 bis 3 lösen Spezialangriffe aus. In der klassischen Zahlenbelegung sind es Komma, Punkt und Minus. Die acht Schnellplätze bleiben unabhängig vom Profil belegt. Am Anfang liegt der Heiltrank auf Platz 4.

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

**Abenteuer** übernimmt in der Empfehlung die neun Plätze aus der Tabelle. U öffnet die Kräutersuche, N entzündet ein Lagerfeuer, P lässt dich schleichen. Ü vermisst das Gelände, Ö musiziert, Ä angelt oder holt die Leine ein, + meditiert, ß verbindet und < sucht Spuren. Die gleichen Voraussetzungen wie im Skills-Menü gelten. I, K, B, J, M, O und L öffnen Rucksack, Fertigkeiten, Buch, Aufträge, Karte, Einstellungen oder schalten die Fackel um. Handwerk und Heim erreichst du über ihre Symbole oder über selbst gewählte Tasten.

## Tasten und Leisten anpassen

1. Wähle das Buch deiner Waffe und **Abenteuer**. Tippe auf **C** und unter **Fenster** auf **Handwerk**. Jetzt öffnet C beim Erkunden das Handwerk. Im Kampfprofil bleibt der bisherige Zauber auf C. Für einzelne Rezepte gibt es eine eigene Kategorie **Handwerk**.
2. Suche nach einer Aktion oder wähle eine farbige Kategorie. Ziehe den Eintrag auf eine Taste oder tippe nacheinander auf Aktion und Taste. Zwei Tasten tauschen ihre Inhalte. **Taste leeren**, **Entf** oder **Rücktaste** entfernt die ausgewählte Zuordnung. **⇧ Shift** zeigt die zweite Ebene. Im Sprint gelten bei freien Shift-Kombinationen weiter die Grundtasten.
3. Ziehe eine gelernte Fähigkeit auf die Favoriten des gewählten Buchs. Ein freier Platz ordnet sie ihrem Kapitel zu. Bei 16 Favoriten kannst du einen belegten Platz gezielt ersetzen. Zum Entfernen den Favoriten und dann **Favorit entfernen** antippen. Änderungen an Favoriten sind außerhalb des Kampfes möglich.
4. Ziehe eine Aktion oder einen Gegenstand auf einen der acht unteren Plätze. Die Leiste gilt in beiden Profilen. Für Krieger- und Jägertechniken muss die passende Waffenart aktiv sein. Die Leisten bleiben beim Leeren einer Buchstabentaste erhalten.

Beim ersten Bearbeiten in der Tastaturansicht wird die Belegung beider Profile getrennt gespeichert. Die Direkttasten im Buch bearbeiten weiter die Kampfbelegung. In älteren Belegungen bleiben die bisher gemeinsam genutzten Tasten bis zur ersten eigenen Änderung in der Tastaturansicht gekoppelt.

Eigene Belegungen bleiben pro Figur, Schule und Browser erhalten. **Empfehlung übernehmen** gilt nach Bestätigung für beide Profile des gewählten Buchs. **Vorherige Belegung** stellt den Stand vor der letzten Übernahme wieder her. Auch früher gewählte Shift-Kombinationen bleiben in persönlichen Belegungen gültig. Für eine Belegung ohne Shift kannst du die Empfehlung laden. Die Darstellung orientiert sich an einer deutschen QWERTZ-Tastatur.

## Technische Aufteilung

- `client/keyProfiles.js` enthält die Zuordnung aller 75 Fähigkeiten und die Abenteueraktionen.
- `client/abilityKeys.js` verwaltet Direkttasten, Rücksicherung und die vorhandenen Ausrüstungsvorlagen. Ein Wechsel des Profils verändert keine Spielstände.
- `client/keyDesk.js` stellt das ausgewählte Buch dar. `client/client.js` verwendet für Fenster, Gegenstände und Aktionen denselben Katalog wie die untere Leiste in `client/bindings.js`. `client/skillMenu.js` prüft die aktuellen Möglichkeiten am Standort.
- Die Spiellogik und Bestandsprüfung bleiben auf dem Server. Das Handbuch liest die Vorschläge aus derselben Tabelle wie das Spiel.
