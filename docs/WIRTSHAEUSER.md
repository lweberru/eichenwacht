# Die sieben Schänken · Raum, Figuren und Musik

Lichtfurt wurde nach dem zweiten Licht- und Materialdurchgang am 25. Dezember 2026 als Vorlage für alle sieben Gaststätten freigegeben. Die Konzeptbilder und die gekennzeichneten Texturen sind KI-generiert. Die Räume verwenden 3D-Geometrie, animierte Spielfiguren und die Musik der jeweiligen Ortschaft.

![Lichtfurt, Blick vom Eingang](wirtshaus/Lichtfurt.png)

## Erster Eindruck

Unter geschnitzten Eichenbögen fällt kühles Tageslicht auf einen kupfernen Braukessel. Links biegt sich der Tresen um die Wirtin. Rechts spielt die Band auf einem niedrigen Podest vor hellem Leinen. Wer eintreten will, erkennt die freie Gasse schon von der Schwelle aus. Der warme Schein der Laternen bleibt auf einzelne Gruppen beschränkt. Seitliche Sitznischen und der Kamin bieten ruhigere Plätze. An Tisch fünf wartet ein zusätzliches Gedeck für „Ein Teller mehr“.

## Arbeitsfolge

- [x] W01 · Begehbare Halle mit Naturstein, Eichenrippen, Oberlicht, Bleiglas und getrennten Lichtinseln.
- [x] W02 · Rundtresen, Braukessel, Hirschzeichen, eingerichtete Tische, Hocker, Nischen und Herd.
- [x] W03 · Skelette und Requisiten der Gäste, Ausschank, Bedienung und Bewegung im Raum.
- [x] W04 · Fünfköpfige Band, Liedwechsel, Gesangsgeste, Takt, Strophen und Reaktionen.
- [x] W05 · Unabhängige 3D-Vorschau, freie Bewegung mit Kollision, Tastatur, Maus und Touch, Kameraplätze, Leistungsanzeige und Browserprüfung.
- [x] W05b · Licht, Materialien und Mimik in Lichtfurt überarbeiten.
- [x] W05 Abnahme · Lichtfurt gestalterisch freigegeben.
- [x] W06 · Sechs weitere, regional eingerichtete Schänken mit eigenem Grundriss, Fensterblick und Bewegung.
- [x] W07 · Gemeinsame Raumdaten für Server, Minikarte und 3D-Ansichten, Interaktionen und Wiedereinstieg.
- [ ] Auf dem iPad Air den ersten Eintritt, Tag und Nacht, Steuerung mit zwei Fingern und Bildzeiten mit Musik im Spiel prüfen.

## Sieben Schänken · 1.3.15

Seit 25. Dezember 2026 live. Lokal wurden alle sieben ersten Lieder und Räume in Chromium geprüft, Lichtfurt auch in WebKit mit automatischem Liedwechsel. Die englische Galerie und der Wechsel von Hochquell nach Weidenbrück funktionierten in Chromium. Eine Figur in der isolierten Testwelt lud in Dornhafen die detaillierte Stube mit allen 23 Figuren und konnte sie verlassen. Die öffentliche [Bühne in Dornhafen](https://eichenwacht.klue.de/hirsch.html#dornhafen) wurde mit Musik in Chromium geprüft.

[Sieben Eingangsansichten im Vergleich](wirtshaus/Rundgaenge.md) · [Alle Rundgänge](https://eichenwacht.klue.de/hirsch.html) · [Englische Fassung](https://eichenwacht.klue.de/hirsch.html?lang=en) · [Ortsgalerie mit Überblick](https://eichenwacht.klue.de/ortschaften.html#shop-inn)

Oben links wechselt man die Ortschaft. Pro Haus gibt es fünf Kameraplätze, freie Bewegung und die vier exklusiven Lieder mit CHiAKi. Der Rundgang bleibt ohne Anmeldung nutzbar. Im Spiel kommen die Spielerfiguren, Gespräche, Aufträge, Übernachtung, Essen, Sitzplätze und Hirschwurf hinzu. Die Bedienung macht der Sicht auf die eigene Figur Platz.

[room.js](../client/hirsch/room.js) baut die gemeinsame Szene auf. [houses.js](../client/hirsch/houses.js) ergänzt die lokalen Motive. Die Häuser teilen sich die Außenmaße und das Tragwerk. Die Lage von Tresen, Bühne, Tischen und Tanzfläche folgt dem Ortsplan. Die Ausblicke sind dekorativ. Im Spiel werden die der Kamera zugewandten Wände, das Dach und Säulen vor der Figur ausgeblendet. In der Egoansicht bleibt die Halle vollständig.

[view.js](../client/view.js) lädt die detaillierte Stube erst beim Betreten. Bis dahin und bei Ladefehlern zeigt [tavernHall.js](../client/tavernHall.js) eine einfache, bespielbare Einrichtung mit identischen Sitz- und Gesprächspositionen. Beim Verlassen verfallen ausstehende Raumwechsel. Die Szene gibt ihre Grafikspeicher frei. Der Server leitet bei der Anmeldung den Ort aus der gespeicherten Gebäudekennung ab und stellt die Figur im freien Gang auf.

## Rundgang W05 · verfügbar seit 1.3.13

Prüfstand vom 25. Dezember 2026. Lokal Chromium und WebKit mit 3D-Ausgabe, Kamera, Tastatur, Musikstart, Liedwechsel, Pause und Fortsetzen, dazu parallele Touchpunkte in Chromium. Den öffentlichen Rundgang mit Chromium einschließlich Musik geprüft. Die Renderzeiten des automatischen Tests mit Softwaregrafik lassen keine Aussage zur tatsächlichen Leistung auf dem iPad zu.

[Zum stillen Hirsch öffnen](https://eichenwacht.klue.de/hirsch.html) · [Überblick in der Ortsgalerie](https://eichenwacht.klue.de/ortschaften.html#shop-inn)

- Gehe mit dem Steuerkreis oder W A S D. Ziehe gleichzeitig im Bild zum Umsehen. Die fünf Sprungziele unten sind auch zu Fuß erreichbar. Sonne und Mond schalten zwischen beiden Lichtstimmungen um. Das Rautensymbol blendet die Bedienung aus. Mit **? → Leistungsanzeige** lassen sich Bildrate, längstes Bild im letzten Messintervall, Dreiecke und Zeichenaufrufe prüfen.
- Der deutsche Rundgang lädt die vier vorhandenen Lichtfurter Lieder auf Wunsch. Der automatische Wechsel und die Zeitsignale kommen aus [innMusic.js](../client/innMusic.js). Manuelles Weiterblättern löst wie ein Liedende Applaus aus. Die Sängerin öffnet den Mund nach Silbenstärke. Eine Modellierung einzelner Vokale und Konsonanten steht aus.
- Die fünf Musiker, zwölf Tisch- und Tresengäste, Wirtin, Bedienung, Tanzpaar und zwei anstoßende Gäste ergeben 23 Figuren. Die Würfel auf Tisch fünf sind eine Animation. Echte Würfelrunden, auftragsabhängige Szenen, wechselnde Sitzplätze, Sprachwahl und Kaufaktionen gehören erst in die Spielintegration.
- Die Bedienung geht auf einem festen Rundweg. Bei unmittelbarer Kameranähe wird sie ausgeblendet. Der Rundgang verwendet keine Konten oder Spielstände.

### W05b · Lichtfurt als Vorlage · 1.3.14

Seit 25. Dezember 2026 [online](https://eichenwacht.klue.de/hirsch.html). Die lokale Browserprüfung in Chromium und WebKit umfasste Bewegung, Tag und Nacht, Bedienung und die Musiksteuerung. Die öffentliche Fassung wurde in Chromium an Eingang, Tresen, Bühne und Tisch fünf geprüft.

- Vom Eingang aus auf die Lichtschächte, die unregelmäßigen Steinplatten und die Schatten der Bedienung achten. Am Tresen in beide Richtungen umsehen. Der Braukessel trägt gehämmertes Kupfer mit eigener UV-Abwicklung, der Hirsch eine Holzmaserung.
- Auf der Bühne liegen Teppich und Fransen vor dem Leinenvorhang. Die Hirschwappen greifen das Zeichen der Schänke auf. Beim Singen bewegt sich der Mund unabhängig von Wangen und Lidern. An Tisch fünf sind die Gesichter dem freien Platz zugewandt. Der Tageswechsel zeigt den Unterschied zwischen Fensterlicht und den warmen Lichtinseln.
- [Oberflächen](../client/hirsch/finishes.js) laden acht [KI-Texturen](wirtshaus/Bildvorgaben.md) nur für den Rundgang. Eine Schattenkarte für die feste Einrichtung wird beim Aufbau berechnet. Für die Bedienung und das Tanzpaar laufen weiche Kontaktschatten mit. Statische Schatten der Musiker sind auf die Bühnenpositionen abgestimmt.
- [Mimik](../client/hirsch/expressions.js) verwendet die vorhandenen Gesichter. Die Bezugspunkte richten sich nach Volk, Modell und Kapuze. Bewegte Mundwinkel, Blinzeln, Lichtreflexe und abgemilderte Spitzlichter sind auf den Rundgang beschränkt. Für eine spätere Änderung der Gesichtsprojektion die Bezugspunkte mit [avatarColors.js](../client/avatarColors.js) abgleichen.
- Die WebGL-Tests mit Softwaregrafik lassen keine Aussage zu den Bildzeiten auf dem iPad Air zu.

### Dateien und Reproduktion

| Aufgabe | Einstieg |
|---|---|
| Standorte, Sitze und Kollision | [floor.js](../client/hirsch/floor.js) berechnet aus den festen Sitz- und Gästeidentitäten in [tavern.js](../client/tavern.js) die lokalen Positionen. Spiel, Vorschau, Minikarte und Server verwenden dieselben Koordinaten. |
| Halle, Möbel, Hopfen, Kamin | [hall.js](../client/hirsch/hall.js), [furniture.js](../client/hirsch/furniture.js), [details.js](../client/hirsch/details.js) |
| Licht und Leistung | [workshop.js](../client/hirsch/workshop.js) fasst gleiche Grundkörper als Instanzen zusammen und zeichnet Licht- und Kontaktflächen einmal beim Aufbau. [atmosphere.js](../client/hirsch/atmosphere.js) ergänzt Tageslicht, acht lokale Lichter, bewegte Laternen, Funken und Dampf. Fernbewegungen werden seltener aktualisiert. |
| Figuren und Musik | [company.js](../client/hirsch/company.js) verwendet die Skelette, Instrumente und Armausrichtung des Spiels. [visit.js](../client/hirsch/visit.js) steuert Kamera, Eingaben, Liedwechsel und Diagnose. |
| Modelle | [brauerei.py](../tools/hirsch/brauerei.py) erzeugt beide GLBs mit Blender 4.5 aus Geometrie und Materialien. Die beiden Konzeptbilder dienen nur der Dokumentation. |

Im Projektstamm mit einem frischen Testspielstand starten. Die GLBs liegen fertig im Repository. Der Blender-Aufruf ist nur zum Neuerzeugen erforderlich.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 --python tools/hirsch/brauerei.py
node tests/hirsch.test.js
HOST=127.0.0.1 PORT=39787 SAVE_FILE="$(mktemp -d)/world.json" node server/main.js
```

Danach die [lokale Vorschau](http://127.0.0.1:39787/hirsch.html) aufrufen. Die [Wegeprüfung](../tests/hirsch.test.js) nutzt in Lichtfurt ein 10-cm-Raster und für alle sieben Häuser ein 25-cm-Raster. Sie prüft Ein- und Ausgänge, Kameraplätze, Gesprächsreichweiten sowie das Aufstehen an allen 105 freien Plätzen. Mit `node tests/provinces.test.js` zusätzlich Sitzbelegung, Gaststubenaufträge, Bühnenkontakt und Wiedereinstieg testen.

## Wiedererkennung

![Je Reihe von links nach rechts](wirtshaus/Sechs-Schaenken.png)

| Haus | Architektur und Material | Bewegter Akzent |
|---|---|---|
| [Frostwacht · Zur weißen Eule](https://eichenwacht.klue.de/hirsch.html#frostwacht) | Holzbohlen, Scheite und Felle am Herd, weiße Eule über der Theke | Schneefall am Fenster und Funkenflug |
| [Dornhafen · Zum goldenen Anker](https://eichenwacht.klue.de/hirsch.html#dornhafen) | Schiffstheke mit Steuerrad, Netz und Hafenblick | Schwebender Anker und Wasserbewegung |
| [Goldhain · Zum Kronenkelch](https://eichenwacht.klue.de/hirsch.html#goldhain) | Hohe Bögen, Krone, Buntglas und Musikergalerie | Kerzenlüster und wandernde Farbflächen |
| [Falkenfels · Zur Falkenfeder](https://eichenwacht.klue.de/hirsch.html#falkenfels) | Zinnen, Wappen, gekreuzte Piken, Sättel und Kartentisch | Schwingende Banner |
| [Weidenbrück · Zum Schilfboot](https://eichenwacht.klue.de/hirsch.html#weidenbrueck) | Holzstube mit Schilf, aufgehängten Booten und Flussblick | Wiegende Boote und Strömung |
| [Hochquell · Zum letzten Licht](https://eichenwacht.klue.de/hirsch.html#hochquell) | Dachstreben, Bergpanorama, Quellbecken und Laternenhimmel | Quellstrahl mit Wellenringen und pendelnde Weglichter |

## Leitplanken für die Umsetzung

- Dieselben Identitäten für sieben Tresenplätze und fünf Vierertische. Zwölf Gäste lassen 15 Plätze für Spieler. Mira, Tisch fünf, Hinweise, Gespräche, Hirschwurf, Eintopf, Übernachtung, Aufstehen, Ausgänge und Wiedereinstieg werden in W07 mit echten Figuren geprüft. Auch hinter Pfeilern muss die Spielkamera freie Sicht haben.
- Die Wirtin schenkt ein und poliert Krüge. Die Bedienung trägt ein Tablett. Gäste essen, trinken, unterhalten sich, stoßen an, würfeln und tanzen. Ausbaustufe nach dem Rundgang sind Platzwechsel und durch den Spielzustand gesteuerte Szenen. Bewegte Dekoration darf weder Aufträge noch Wege sperren.
- Laute, Fiedel, Trommel, Flöte und Sängerin mit Schellentrommel folgen den Zeitmarken der [vier Stücke je Ort](AUDIO.md). Ziel sind Mundbewegungen, ein Dank der Band und Applaus zum Liedende. Dialoge behalten im Spiel Vorrang.
- Lokale Werkzeuge vor kostenpflichtiger Bildproduktion. Blender für wiederverwendbare GLB-Objekte, Three.js für Raum, Instanzen, Skelettanimation und Licht. Statische Beleuchtung und Kontaktflächen vorberechnen, bewegte Lichter begrenzen. Sichtbare Nahdetails erhalten. Keine kostenpflichtigen Aufrufe für das Musterhaus. [Bildvorgaben](wirtshaus/Bildvorgaben.md).
