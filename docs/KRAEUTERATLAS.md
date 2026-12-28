# Kräuter aufspüren und persönlicher Kräuteratlas

Ziel ist, selbst eine erste Salzrose zu finden und sich später gute Sammelgebiete merken zu können. Alle zehn Arten sind von Anfang an suchbar. Handel, Beute, Garten, Geschenke und Suche allein erzeugen keine Wildfunde.

## K01 · Aktive Kräuterkunde
Über Skills → Kräuter aufspüren das Buch öffnen, eine Art wählen oder nach allen suchen. Zu Fuß drei Sekunden den Boden untersuchen und Ausschau halten. Fünf Ausdauer, 30 Sekunden Abklingzeit ab Beginn. Weglaufen bricht die Untersuchung ab. Wiederholungen im selben Gebiet geben keine zusätzliche Übung. Die Welt prüft zum Abschluss die noch vorhandenen Pflanzen.

| Rang | Radius | Hinweis |
| --- | ---: | --- |
| 0–19 | 20 m | Vorkommen |
| 20–39 | 35 m | Dazu Himmelsrichtung |
| 40–59 | 50 m | Dazu Art |
| 60–79 | 75 m | Dazu Entfernungsbereich und Häufung |
| 80–99 | 100 m | Dazu ein grobes Suchgebiet auf der Minikarte |
| 100 | 120 m | Bevorzugt besonders dichte Bestände |

## K02 · Buch und Erinnerungen
Blüte, Lebensraum und Verwendung auch für unbekannte Arten. Nach Entdeckung Fundgebiete, erfolgreiche Ernten und persönliche Pflückchance. Früher belegte Funde bleiben bekannt. Genaue Erntezahlen und Orte sind erst ab Einführung erfasst. Auf der Weltkarte eine freiwillige Ebene mit Artfilter. Gebiet statt Einzelpflanze. Kartografie 0–24 zeigt grobe Gebiete, 25–49 kleinere, 50–74 zusätzlich Erntehäufigkeit, 75–99 besonders ergiebige Gebiete. Ab 100 bleiben alle Erinnerungen. Die Karte kennt keine Nachwachszeiten.

## K03 · Wahrnehmung und KI
Ab Kräuterkunde 60 für 15 Sekunden etwas Wind und Lichtpunkte an passenden sichtbaren Pflanzen bis acht Meter. Häuser, Hügel und verbrauchte Pflanzen beachten. Keine leuchtende Route. KI-Figuren nutzen eigenes Wissen, dieselbe Suche und dieselben beiden Schritte zum Ernten. Eine KI darf eine Pflanze erst aus der Nähe sehen.

## K04 · Abnahme
Salzrose an der Küste auch ohne bekannte Funde suchen. Ranggrenzen, Abbruch, Übung, Konkurrenz, Kartografie, getrennte Figuren, erneute Anmeldung, KI, vier Sprachen und Darstellung prüfen. Gemeinsam veröffentlichen.

## Umsetzung 1.3.112

- [x] **K01** Die erste erfolgreiche Suche trainiert. Für neue Übung mindestens 30 m Abstand zu den letzten 32 geübten Suchgebieten halten. Auch beim Abbruch bleiben Kosten und Wartezeit bestehen. Ab Rang 80 zeigt ein Bogen am Rand der Minikarte die Richtung zu weiter entfernten Suchgebieten. Auf Rang 100 gilt eine Gruppe aus mindestens drei gleichen Pflanzen im Umkreis von 12 m als dicht.
- [x] **K02** Ab Kartografie 25 verkleinern sich die Gebiete von 48 auf 12 m. Ab 50 erscheint die Zahl erfolgreicher Ernten im Gebiet, ab 75 ein goldener Rand bei mindestens drei Ernten. Der Filter zentriert das nächste passende historische Fundgebiet. Andere Kartenreiter blenden die Ebene aus. Das Gedächtnis reicht je nach Kartografie 14 bis 56 Tage zurück. Rang 100 zeigt alle gespeicherten Gebiete. Frühere Funde ohne Ortsangabe zählen nur als bekannte Art.
- [x] **K03** Die KI nutzt allgemeine oder gezielte Suche, bei Bedarf Kartenerinnerungen und allgemein bekannte Wiesen mit passenden Lebensräumen. Direkter Blickkontakt bis 8 m, reguläres Prüfen und Pflücken. Lichtpunkte verwenden höchstens sieben wiederverwendete Objekte, in niedriger Qualität drei.
- [x] **K04** Automatische Proben mit Pflanzen am Rosenstrand und eigener KI-Figur. Touchprobe in Chromium mit Kräuterbuch, E zum Prüfen und Pflücken und Kartenfilter. Das ersetzt keine Messung auf einem iPad.

## Dekoration

106 Haselsträucher auf offenen Wiesen und im Obstland, 52 große Säulenkakteen in der Steppe und 49 Palmen an warmen Küsten im aktuellen Grundriss. Je nach Spielerhäusern können einzelne Pflanzen fehlen. Keine Aktion, Beute, Deckung oder Änderung von Laufwegen.

Seit 1.3.113 gibt es je drei Wuchsformen. Säulenkakteen in der Steppe tragen zwei, drei oder vier Arme auf unterschiedlichen Seiten. Bei feinen Dornen, Blüten, Palmwedeln und Haselblättern wechselt die Detailstufe unabhängig von der Grundform. Feigenkakteen folgen der Wiesenzelle. Die drei großen Arten wechseln auf hoher Grafikstufe beim Annähern unter 20 m ins Detail und beim Entfernen ab 23 m zurück. Nur die nahen Detailmodelle werfen eigene Schatten. Niedrige Grafikstufe verwendet durchgehend die vereinfachten Modelle.

**Lokaler Vergleich mit 1.3.112** an allen 207 Standorten ohne Spielerhäuser. Position, Drehung, Größe und Tönung der großen Pflanzen blieben gleich. Pro Standort wurden die Dreiecke aller eingeblendeten Gruppen dieser drei Arten vor dem Aussortieren durch die Kamera gezählt. Auf hoher Stufe sank der Spitzenwert von 90.400 auf 30.728, auf niedriger von 40.600 auf 26.393. Die Varianten brauchen dafür mehr Zeichenaufrufe, im Test maximal elf statt drei auf hoher Stufe und acht statt drei auf niedriger. Das sind keine Bildratenmessungen. Für eine Geräteprobe in der Steppe um X 188, Z 20 die Kamera um einen Kaktus drehen, zurücklaufen und anschließend bei Südkap die Palmen prüfen.
