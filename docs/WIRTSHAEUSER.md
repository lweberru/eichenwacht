# Die sieben Schänken · Raum, Figuren und Musik

Entwurf vom 25. Dezember 2026. Abnahme in zwei Schritten. Zuerst wird **Zum stillen Hirsch** in Lichtfurt begehbar. Nach der Abnahme auf dem iPad Air folgen die sechs weiteren Schänken und der Einbau ins Spiel. W01 bis W05 betreffen ausschließlich die Vorschau. Die Bilder sind KI-Entwürfe. Der Rundgang verwendet eigene Geometrie, Materialien und die animierten Spielfiguren.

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
- [ ] W05 Abnahme · Auf echtem iPad Air Licht, Lesbarkeit, Gangbreiten, Klang und Bildzeiten prüfen. Mit der bisherigen [Ortsgalerie](https://eichenwacht.klue.de/ortschaften.html#shop-inn) vergleichen. Erst danach die weiteren Orte ausarbeiten.
- [ ] W06 · Sechs eigene Grundrisse samt regionaler Einrichtung, Tageslicht, Außenblick und Bewegung nach der Tabelle unten.
- [ ] W07 · Gemeinsame Raumdaten für Server, Minikarte und beide 3D-Ansichten einbinden. Spielstände, Interaktionen und Wege in beiden Sprachen an allen Orten prüfen, sichern und veröffentlichen.

## Rundgang W05 · verfügbar seit 1.3.13

Prüfstand vom 25. Dezember 2026. Lokal Chromium und WebKit mit 3D-Ausgabe, Kamera, Tastatur, Musikstart, Liedwechsel, Pause und Fortsetzen, dazu parallele Touchpunkte in Chromium. Den öffentlichen Rundgang mit Chromium einschließlich Musik geprüft. Die Renderzeiten des automatischen Tests mit Softwaregrafik lassen keine Aussage zur tatsächlichen Leistung auf dem iPad zu.

[Zum stillen Hirsch öffnen](https://eichenwacht.klue.de/hirsch.html) · [Frühere Gaststube vergleichen](https://eichenwacht.klue.de/ortschaften.html#shop-inn)

- Gehe mit dem Steuerkreis oder W A S D. Ziehe gleichzeitig im Bild zum Umsehen. Die fünf Sprungziele unten sind auch zu Fuß erreichbar. Sonne und Mond schalten zwischen beiden Lichtstimmungen um. Das Rautensymbol blendet die Bedienung aus. Mit **? → Leistungsanzeige** lassen sich Bildrate, längstes Bild im letzten Messintervall, Dreiecke und Zeichenaufrufe prüfen.
- Der deutsche Rundgang lädt die vier vorhandenen Lichtfurter Lieder auf Wunsch. Der automatische Wechsel und die Zeitsignale kommen aus [innMusic.js](../client/innMusic.js). Manuelles Weiterblättern löst wie ein Liedende Applaus aus. Die Sängerin öffnet den Mund nach Silbenstärke. Eine Modellierung einzelner Vokale und Konsonanten steht aus.
- Die fünf Musiker, zwölf Tisch- und Tresengäste, Wirtin, Bedienung, Tanzpaar und zwei anstoßende Gäste ergeben 23 Figuren. Die Würfel auf Tisch fünf sind eine Animation. Echte Würfelrunden, auftragsabhängige Szenen, wechselnde Sitzplätze, Sprachwahl und Kaufaktionen gehören erst in die Spielintegration.
- Die Bedienung geht auf einem festen Rundweg. Bei unmittelbarer Kameranähe wird sie ausgeblendet. In W07 den Weg auf die tatsächlichen Spieler abstimmen. Noch kein serverseitiger Umbau, keine Konten und kein Speichern im Rundgang.

### W05b · Lichtfurt vor der Abnahme · 1.3.14

Seit 25. Dezember 2026 [online](https://eichenwacht.klue.de/hirsch.html). Die lokale Browserprüfung in Chromium und WebKit umfasste Bewegung, Tag und Nacht, Bedienung und die Musiksteuerung. Die öffentliche Fassung wurde in Chromium an Eingang, Tresen, Bühne und Tisch fünf geprüft.

- Vom Eingang aus auf die Lichtschächte, die unregelmäßigen Steinplatten und die Schatten der Bedienung achten. Am Tresen in beide Richtungen umsehen. Der Braukessel trägt gehämmertes Kupfer mit eigener UV-Abwicklung, der Hirsch eine Holzmaserung.
- Auf der Bühne liegen Teppich und Fransen vor dem Leinenvorhang. Die Hirschwappen greifen das Zeichen der Schänke auf. Beim Singen bewegt sich der Mund unabhängig von Wangen und Lidern. An Tisch fünf sind die Gesichter dem freien Platz zugewandt. Der Tageswechsel zeigt den Unterschied zwischen Fensterlicht und den warmen Lichtinseln.
- [Oberflächen](../client/hirsch/finishes.js) laden acht [KI-Texturen](wirtshaus/Bildvorgaben.md) nur für den Rundgang. Eine Schattenkarte für die feste Einrichtung wird beim Aufbau berechnet. Für die Bedienung und das Tanzpaar laufen weiche Kontaktschatten mit. Statische Schatten der Musiker sind auf die Bühnenpositionen abgestimmt.
- [Mimik](../client/hirsch/expressions.js) verwendet die vorhandenen Gesichter. Die Bezugspunkte richten sich nach Volk, Modell und Kapuze. Bewegte Mundwinkel, Blinzeln, Lichtreflexe und abgemilderte Spitzlichter sind auf den Rundgang beschränkt. Für eine spätere Änderung der Gesichtsprojektion die Bezugspunkte mit [avatarColors.js](../client/avatarColors.js) abgleichen.
- Vor W06 an einem echten iPad Air Helligkeit bei Tag und Nacht, erste Ladezeit, Bildzeiten mit Musik und den Rundgang mit zwei Fingern prüfen. Die WebGL-Tests mit Softwaregrafik ersetzen diese Abnahme nicht.

### Dateien und Reproduktion

| Aufgabe | Einstieg |
|---|---|
| Standorte, Sitze und Kollision | [plan.js](../client/hirsch/plan.js) übernimmt Sitz- und Gästeidentitäten aus [tavern.js](../client/tavern.js). Die Raumkoordinaten der Vorschau sind separat. |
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

Danach [lokale Vorschau](http://127.0.0.1:39787/hirsch.html) aufrufen. Die [Wegeprüfung](../tests/hirsch.test.js) nutzt ein 10-cm-Raster ab dem Eingang, prüft alle 15 freien Plätze und die fünf Blickpunkte. Zusätzlich werden große Bewegungsschritte, Gleitbewegung vor der Bühne und die GLB-Dateien geprüft.

## Wiedererkennung

![Je Reihe von links nach rechts](wirtshaus/Sechs-Schaenken.png)

| Haus | Architektur und Material | Bewegter Akzent |
|---|---|---|
| Frostwacht · Zur weißen Eule | Gedrungene Feuerhalle, Felle und vereistes Glas, geschnitzte Eule am Feldsteinkamin | Holzscheite, Funken und Schnee |
| Dornhafen · Zum goldenen Anker | Offenes Schiffszimmer, Tresen aus einem Rumpf, Netze und Hafenblick | Spiegelndes Wasser, Takelage und Tanz |
| Goldhain · Zum Kronenkelch | Hohe Bögen, Samt, Buntglas und Musikergalerie | Kerzenlüster und wandernde Farbflächen |
| Falkenfels · Zur Falkenfeder | Wehrhafte Torhalle mit Wappen, Sätteln und Kartentisch | Banner im Luftzug, ankommende Reisende |
| Weidenbrück · Zum Schilfboot | Holzfällerstube auf Pfählen, offene Flussterrasse, Weiden und Flechtwerk | Wiegende Zweige, Schilf und Strömung |
| Hochquell · Zum letzten Licht | Steiler Dachstuhl, Quellbecken, Bergpanorama und großes Weglicht | Wasser aus der Wand und flackernder Docht |

## Leitplanken für die Umsetzung

- Dieselben Identitäten für sieben Tresenplätze und fünf Vierertische. Zwölf Gäste lassen 15 Plätze für Spieler. Mira, Tisch fünf, Hinweise, Gespräche, Hirschwurf, Eintopf, Übernachtung, Aufstehen, Ausgänge und Wiedereinstieg werden in W07 mit echten Figuren geprüft. Auch hinter Pfeilern muss die Spielkamera freie Sicht haben.
- Die Wirtin schenkt ein und poliert Krüge. Die Bedienung trägt ein Tablett. Gäste essen, trinken, unterhalten sich, stoßen an, würfeln und tanzen. Ausbaustufe nach dem Rundgang sind Platzwechsel und durch den Spielzustand gesteuerte Szenen. Bewegte Dekoration darf weder Aufträge noch Wege sperren.
- Laute, Fiedel, Trommel, Flöte und Sängerin mit Schellentrommel folgen den Zeitmarken der [vier Stücke je Ort](AUDIO.md). Ziel sind Mundbewegungen, ein Dank der Band und Applaus zum Liedende. Dialoge behalten im Spiel Vorrang.
- Lokale Werkzeuge vor kostenpflichtiger Bildproduktion. Blender für wiederverwendbare GLB-Objekte, Three.js für Raum, Instanzen, Skelettanimation und Licht. Statische Beleuchtung und Kontaktflächen vorberechnen, bewegte Lichter begrenzen. Sichtbare Nahdetails erhalten. Keine kostenpflichtigen Aufrufe für das Musterhaus. [Bildvorgaben](wirtshaus/Bildvorgaben.md).
