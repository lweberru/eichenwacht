# Eichenwacht · 3D-Ausbauplan & Checkliste

Stückweiser Ausbau von **Eichenwacht** zu einer stimmigen, realistischen Mittelalter-Fantasy-3D-Welt über die automatisierte **Nano Banana 3 → GPU Multi-View-3D (`Hunyuan3D-2mv`) → Blender Auto-Rig → Web/iPad-`.glb`**-Pipeline.

Ab **0.83.0** lädt das Spiel alle verfügbaren neuen Modelle automatisch. Die bisherige Auswahl zwischen Klassisch und Neu entfällt auf Wunsch des Betreibers. Während des Ladens oder bei einem fehlenden Modell dient die bisherige Form als Rückfall. **Hoch und Sparsam** beeinflussen die Renderqualität. Unter **O → Grafik & Kamera → Aussehen der Figur** lässt sich der Helm unabhängig vom Schild am Zauberstab verbergen. Alle sehen die gewählte Darstellung.

---

**Öffentliche Vorschau und Umstellung nach Abschluss des Ausbaus**

- [x] [Homepage](https://eichenwacht.klue.de/#vorschau) mit 13 Aufnahmen und direkten Einstiegen in [Völker](https://eichenwacht.klue.de/voelker.html), [Tiere](https://eichenwacht.klue.de/tiere.html), [Gegner](https://eichenwacht.klue.de/gegner.html), [Ortschaften](https://eichenwacht.klue.de/ortschaften.html), [Kreaturengalerie](https://eichenwacht.klue.de/kreaturen.html?art=manticore) und [Sternwarte](https://eichenwacht.klue.de/ortschaften.html#observatory). Die 3D-Engine lädt erst beim Öffnen einer der Ansichten oder beim Spieleinstieg.
- [ ] Später die beiden Videodateien erneuern. Bis dahin bleibt der bisherige Film als gekennzeichnete Vorschau auf Abruf erhalten.

- [x] Die neuen Modelle automatisch verwenden, gespeicherte alte Moduswahl ignorieren und den Schalter entfernen (0.83.0).

## Phase 0 · 3D-Produktionspipeline

- [x] Der vorübergehende Modellschalter aus der Aufbauphase wurde in 0.83.0 entfernt.

- [x] **Nano Banana 3** (`gemini-nano-banana-3`) per lokalem Key (`~/.eichenwacht/gemini.key`) angebunden & getestet
- [x] **GPU-Server (`lukas-work-gpu`, NVIDIA L40S 48 GB VRAM)** per `ssh gpu` angebunden
- [x] **Hunyuan3D-2mv** (Multi-View Front/Seite/Rücken + `FaceReducer` + Textur-Pipeline) auf `gpu` installiert & verifiziert (~35 Sek. pro Texturierung, ~50 Sek. pro Multi-View-Form)
- [x] **Blender Auto-Rigging** (53-Knochen-Skelett, A-Pose → Weight-Transfer + Arm-/Gürteltaschen-Isolation + 2K-Gesichtsprojektion + WebP-Kompression) am ersten Charakter verifiziert
- [x] **End-to-End-Prototyp** (Waldläufer `931 KB` + Reisebogen `158 KB`) lokal geprüft & zum Testen live eingespielt (`0.71.0`–`0.72.2`)

### Festgehaltene Pipeline- & Animations-Prinzipien (verifiziert ab `0.72.2`)
- **Turnaround-Norm:** 3 orthografische Ansichten (`0° Front`, `90° Seite`, `180° Rücken`) in neutraler **A-Pose** (~30–35° Armwinkel, gestreckte Ellenbogen, offene Hände, parallele Füße), neutraler hellgrauer Hintergrund, ohne Umhang/Waffe am Grundkörper.
- **GPU-Aufbereitung (`tools/studio/run_mv3d.py`):** Immer `FloaterRemover` + `DegenerateFaceRemover` + **`FaceReducer(28.000–35.000)` VOR `Hunyuan3DPaintPipeline`** ausführen (verhindert UV-/Loch-Artefakte und verkürzt Paint auf ~30–40 Sek.); Einzelansichten je Job nach Ausgabename benennen (`<stem>_front.png`), damit parallele Jobs nichts überschreiben.
- **Blender Auto-Rig (`tools/studio/rig_character.py`):** 53-Knochen-`game_engine`-Skelett exakt auf die 35°-A-Pose ausrichten (`hand_l`/`hand_r` direkt in den Handflächen), strikte **Arm-/Gürteltaschen-Isolation** bei der Gewichtsübertragung (keine gezogenen Dreiecke beim Rennen), **kopf-zentrierte 2K-Gesichtsprojektion** (Ausrichtung exakt auf Kopf-Mitte & Kopf-Breite statt Gesamt-Armspannweite, damit Augen/Nase/Mund verzerrungsfrei sitzen!) + WebP- & `gltf-transform quantize`-Kompression (~800 KB–1,2 MB je Figur).
- **Proportionen & Ästhetik (Turnaround-Prompts):** Frauen klar und geschmackvoll weiblich (definierte Taille, etwas mehr natürliche Oberweite, weiche Gesichtszüge – realistisch-elegant, nicht übertrieben); Männer klar männlich-heroisch (breite Schultern, muskulöser Oberkörper & Arme, markante Gesichtszüge).
- **Gesichts-Qualität (Durchbruch `Mat_Face` ab `0.73.1`):** Ursache der früher matschigen/entstellten Gesichter war die 512-px-Ganzkörper-Texturierung + fragmentierte `xatlas`-UV-Inseln von Hunyuan3D (~40 px fürs ganze Gesicht), während die 3D-Kopfgeometrie selbst glatt und sauber ist. Lösung in `tools/studio/rig_character.py`: Alle vorderen Gesichtspolygone erhalten automatisch ein **eigenes, nahtfreies planares Material `Mat_Face`** mit direktem 2K-Kopf-Ausschnitt aus dem Nano-Banana-3-Frontbild → gestochen scharfe, lebensechte AAA-Gesichter (+~18 KB WebP) für alle bestehenden und kommenden Charaktere.
- **Waffen-, Schild- & Tätigkeits-Animationen (`client/realisticHero.js`):**
  - **Bogenschuss:** Oberkörper dreht beim Rechtshänder nach **rechts (`-yaw`)**, sodass linke Schulter, senkrechter 3D-Bogen, eingelegter Pfeil und `weaponTip()` exakt auf der Schusslinie **`+Z`** liegen (nicht nach links-vorne).
  - **Schildarm:** Eigene angewinkelte Deckungshaltung am linken Arm mit sauberem seitlichen Abstand, sodass weder Arm noch Finger den Schild durchdringen.
  - **Tätigkeiten immer flüssig & natürlich einhändig (rechter Arbeitsarm, linker Arm als lockerer Gewichtsausgleich):** seitlich-diagonaler Axthieb (`axe`), Schwung von oben-rechts bei Spitzhacke (`pick`), sanftes Bücken & Pflücken bei Blumen/Kräutern (`gather`), ruhiger Auswurf/Anhieb beim Angeln (`rod`) – mit `!work`-Schutz, damit Arbeitsbewegungen auch bei angelegtem Bogen sauber abgespielt werden.

---

## Phase 1 · Charaktere & modulare Ausrüstung (Stück für Stück)

### Dreiecke im Client ab 0.77.0

Die Werte stammen aus den fertig exportierten GLB-Dateien. Die Spanne umfasst die sechs Varianten pro Volk. In der [Völkeransicht](https://eichenwacht.klue.de/voelker.html) zeigt die Option **Dreiecke** den tatsächlichen Wert pro Ansicht einschließlich sichtbarer Ausrüstung.

| Volk | Körper mit Kleidung bzw. Rüstung | Ritter mit Schwert, Schild und Umhang (männlich) |
|---|---:|---:|
| Mensch | 27.992–27.998 | 40.696 |
| Waldelf | 29.962–29.982 | 42.662 |
| Bergzwerg | 29.986–30.000 | 42.698 |
| Flussork mit Hauern | 30.434–30.440 | 43.136 |

Der Umhang hat 3.200 Dreiecke, das Schwert 4.499, der Schild 4.999 und Bogen und Stab je 4.500. Die Ortsgebäude reichen von 3.200 am Brunnen bis zu 11.000 am Wirtshaus. Eine Straßenlaterne hat 2.400.

Bei zehn sichtbaren, animierten Orkrittern mit voller Ausrüstung meldete Three.js im isolierten Chromium-Test 431.360 Dreiecke in 60 Zeichenaufrufen. In einem Bild mit zusätzlichem Schattendurchlauf waren es 735.740 in 90 Aufrufen. Die Zählung erfolgte mit SwiftShader ohne Landschaft. Sie erlaubt keine Prognose zur Bildrate eines iPads. Das Spiel aktualisiert die Schatten bei hoher Qualität in Abständen von mindestens 75 ms. Mit [Leistungsanzeige](https://eichenwacht.klue.de/spielen?leistung=1) lassen sich die Bildrate und die Mittelwerte pro Bild direkt auf dem Zielgerät prüfen.

### Modelle und Bewegung

- [x] **1. Charakter-Prototyp: Männlicher Waldläufer** (Lederwams, Riemen, Taschen, Kapuze, Stiefel, AAA-`Mat_Face`-Gesicht) + **Reisebogen** (`client/art/avatars/hero-ranger.glb`, `client/art/weapons/bow-ranger.glb`) – live testbar über das generische Toggle **Einstellungen → Grafik & Kamera → `3D-Modelle · Neu (3D-Ausbau)`**
- [x] **2. Charakter: Weibliche Waldläuferin** (geschichtetes dunkelgrün-braunes Lederwams über heller Leinenbluse, lange offene Haare, abgesteppte Lederschultern, Gürtel/Taschen, geschlitzter Reitrock, Stulpenstiefel & AAA-`Mat_Face`-Gesicht – `client/art/avatars/hero-ranger-f.glb`, `0.73.0` / `0.74.0`)
- [x] **3. Charakter: Männlicher Nahkämpfer / Ritter** (geschmiedete Stahl-Plattenrüstung mit Bronze-Kanten, Kettenhemd, Schulterplatten, Hüft-Tassetten, Beinschienen & AAA-`Mat_Face`-Gesicht – `client/art/avatars/hero-knight.glb`, 930 KB, automatisch aktiv bei angelegter Rüstung, `0.74.0`)
- [x] **4. Charakter: Weibliche Kriegerin / Ritterin** (konturierte Stahl-Plattenrüstung mit Gold-Zierlinien, Kettenhemd, lange Haare, Schulterplatten, Beinschienen & AAA-`Mat_Face`-Gesicht – `client/art/avatars/hero-knight-f.glb`, 931 KB, automatisch aktiv für weibliche Figuren mit Rüstung, `0.74.0`)
- [x] **5. Charakter: Magier (männlich & weiblich)** (gestickte dunkelblaue/bordeauxfarbene Magiergewänder mit Gürtel, Zauberbuch-/Tranktaschen, Stiefeln & AAA-`Mat_Face`-Gesichtern – `client/art/avatars/hero-mage.glb` 904 KB, `hero-mage-f.glb` 881 KB, automatisch aktiv bei Zauberstab/Robe, `0.74.0`)
- [x] **An-/ablegbarer 3D-Umhang mit tiefen echten Falten** (`client/art/weapons/cloak.glb`, 202 KB, für alle 6 3D-Charakterklassen, farblich nach Umhang-Qualitätsstufe getönt, schwingt beim Laufen/Rennen/Reiten dynamisch mit & verschwindet sauber beim Ablegen, `0.76.0`)
- [x] **Vier spielbare Völker mit jeweils sechs Körpermodellen** (`0.77.0`). [Alle Völker nebeneinander ansehen](https://eichenwacht.klue.de/voelker.html). Jede Zeile umfasst Waldläufer, Ritter und Magier, jeweils männlich und weiblich.
  - [x] **Mensch** mit den sechs bisherigen Modellen (`hero-{ranger,knight,mage}[-f].glb`).
  - [x] **Waldelf** mit schmalem Körper, feinen Zügen und verlängerten, nach hinten zulaufenden Ohrspitzen (`hero-elf-…`).
  - [x] **Bergzwerg** mit niedrigem Schwerpunkt, kurzen Beinen, breiten Schultern, ausgeprägten Brauen und Flechtwerk (`hero-dwarf-…`).
  - [x] **Flussork** mit breitem Kiefer, olivgrüner Haut und zwei am Kopf befestigten, gebogenen Hauern (`hero-orc-…`).
  - [x] **Bewegung** mit Gelenkwinkeln aus den tatsächlichen Beinlängen, ruhigerem Oberkörper und nachschwingendem Umhang. Die Arme schwingen beim Absprung nach hinten, steigen gemeinsam auf und kehren beim Landen in den Schritt zurück. Geladene Fremdmodelle starten die eigene Figur nicht neu.
  - [x] **Wiederholbarer Export** über die archivierten Vorlagen in `tools/studio/sources/characters/` und `prompts.json`. Bei `batch_gpu.py` sichert `resume: true` die Zwischenstände im Auftragsordner. Für eine geänderte Vorlage einen neuen Ordner verwenden. `rig_character.py` erwartet nach dem Frontbild `elf`, `dwarf` oder `orc`. Die zweite UV-Ebene der neuen Gesichter enthält die Körpertexturkoordinaten, die dritte steuert den Übergang an Hals und Schläfen.
- [x] **Farbwahl für alle 24 Körper** (`0.78.0`). `avatarColors.js` erzeugt getrennte Masken für Haut, Haare und Bart, Stoff und Akzente. Die Figur übernimmt die gespeicherten Farben. [Völker und Farben vergleichen](https://eichenwacht.klue.de/voelker.html).
- [x] **Borten, Brusteinlage und Umhang** (`1.0.4`). `client/avatarColors.js` berechnet die Motive aus den Koordinaten der Grundpose. Sie bewegen sich mit dem Stoff. `client/realisticHero.js` verwendet dieselbe Akzentfarbe für Körper und Umhang einer Figur. Die Windrose und Borten benötigen keine zusätzliche Geometrie. [Vergleich an der Waldelfe mit Kronenornat und Rüstung](Akzente-1.0.4.png).
- [x] **Kopfschutz und Schmuck** (`0.78.0`). Fünf Ausrüstungsstufen mit Ringen und Amuletten, Runenglyphen und bewegtem Licht am Kronenhelm. Auch bei der Figurenauswahl sichtbar.
- [ ] **Frisuren, eigenständige Körper für „Divers“ und Feinschliff der Proportionen**. Die Farbmasken folgen der vorhandenen Textur, Übergänge an Haaransatz und Hals stichprobenartig prüfen.
- [x] **Waffen-Set** als modulare 3D-`.glb`-Anbauteile:
  - [x] **Reisebogen** (`bow-ranger.glb`, 158 KB), **Ritterschwert** (`sword-knight.glb`, 114 KB), **Eichen-/Stahl-Rundschild** (`shield-knight.glb`, 171 KB), **Kristall-Magierstab** (`staff-mage.glb`, 124 KB) (`0.74.0`)
  - [x] **Streitaxt** (5.300 Dreiecke), **Streitkolben** (4.700), **Rapier** (5.200) und **Armbrust** (6.299) als separate Modelle in `client/art/weapons/` (`0.79.0`).
  - [x] **Holzfälleraxt** (4.599), **Spitzhacke** (4.699) und **Angelrute** (4.799) als eigenständige Arbeitsgeräte (`0.79.0`). Bei der Arbeit bleibt die Körperklasse erhalten. Das Werkzeug ersetzt die Kampfwaffe nur für die Aktion.
  - [x] **Techniken, Schild und Runen** in der [Völkeransicht](https://eichenwacht.klue.de/voelker.html). Die zehn Gegenstände lassen sich auch mit Touch wählen und ihre Animationen wiederholen.
- [x] **Ausgangsbilder & Prompts im Repo archiviert** (`tools/studio/sources/` + `prompts.json`, kompakt als WebP außerhalb von `client/`, `0.74.0`)
- [x] **Kampf-, Schild- & Tätigkeits-Animationen (53-Knochen-Skelett)**
  - [x] **Schildarm-Haltung** ohne Arm-/Hand-Durchdringung + sauberer Schwert-/Waffenwinkel
  - [x] **Bogen-Schieß-Animation** (Seitwärtsdrehung, senkrecht gehobener Bogen, sichtbarer eingelegter Pfeil, Zug zur Wange & Pfeilstart direkt ab Bogenspitze via `weaponTip()`)
  - [x] **Grund-Tätigkeits-Animationen** integriert: Holzfällen (Axt-Schwung), Erz schürfen (Spitzhacke `pick`), Angeln (Angelrute `rod` + Schnurspitze), Kräutersammeln (`gather`), Schleichen & alle Handwerks-/Meditations-/Ess-/Trink-Posen (`activityPose`)
  - [x] Eigene Werkzeuge und Griffpositionen, Klingenausrichtung und Schnurspitze der Angelrute. `prep_weapon.py` schneidet mit `--center-grip` auf Griffhöhe durch das Modell. Die Tests in `tests/held_gear.test.js` prüfen die Ausrichtung und an allen 24 Körpern, dass die Hand beim Ausfall keine Gürteldreiecke mitzieht. `separateSleeves()` korrigiert die Gelenkgewichte beim Laden.

---

## Phase 2 · Ortschaften & passende mittelalterliche Gebäude

Gebäude teils **einstöckig**, teils **mehrstöckig** (Fachwerk, Stein, Schiefer-/Ziegel-/Strohdächer), jedes Gewerk auf den ersten Blick erkennbar (über das generische Toggle **`3D-Modelle · Neu (3D-Ausbau)`**):

- [x] **Bäckerei** (Fachwerk-Bäckerei mit rotem Biberschwanzdach, Steinbackofen-Schornstein, offenem Brot-Verkaufsladen & Mehlsäcken – `client/art/buildings/bakery.glb`, 512 KB, alle 7 Bäckereien, `0.75.0`)
- [x] **Mittelalterliche Wirtschaft / Taverne** (zweistöckiges Fachwerk über Naturstein-Erdgeschoss, Gaube, Holzfässer, Bank & Sprossenfenster – `client/art/buildings/tavern.glb`, 538 KB, alle Wirtshäuser, `0.75.0`)
- [x] **Schmiede** (einstöckige Stein-/Fachwerk-Dorfschmiede mit offenem Esse-Anbau, Amboss, Schornstein & Hufeisen-Schild – `client/art/buildings/smithy.glb`, 434 KB, alle 7 Schmieden, `0.75.0`)
- [x] **Schneiderei / Gewandhaus** (`client/art/buildings/tailor.glb`, 490 KB, alle 3 Schneidereien, `0.76.0`)
- [x] **Kräuterladen / Alchemist** (`client/art/buildings/herbalist.glb`, 455 KB, alle 7 Kräuterläden, `0.76.0`)
- [x] **Wohnhäuser (einstöckig & mehrstöckig)** (`client/art/buildings/house-small.glb` 461 KB & `house-tall.glb` 525 KB, alle 172 Orts-Wohnhäuser natürlich gemischt, `0.76.0`)
- [x] **Poststation und Juwelier** teilen sich `post.glb` (7 Poststationen und 6 Handelshäuser).
- [x] **Schreinerei, Fischhaus und Hafenmeisterei** teilen sich `woodshop.glb` (7 Schreinereien, 10 Fischhäuser und 4 Hafenmeistereien).
- [x] **Schloss Abendrot** (`client/art/buildings/palace.glb`, 374 KB, `0.77.0`)
- [x] **Marktstände** (`client/art/buildings/stall.glb`, 167 KB, 5×) & **Dorfbrunnen** (`client/art/buildings/well.glb`, 149 KB, 5×, `0.77.0`)
- [x] **Externe Weltgebäude im selben 3D-Stil**
  - [x] **Scheunen & Bauernhöfe** (`client/art/buildings/barn.glb`, 240 KB, `barn` 6× + `farm` 1×, `0.77.0`)
  - [x] **Wachtürme und Burgfried** mit `watchtower.glb` für `watch`, `tower` und `keep`.
  - [x] **Orklager** mit `orc-lodge.glb` für die acht Langhäuser.
  - [x] **Windmühlen** (`mill` 2×) mit separatem, wetterabhängig drehendem Flügelrad. 14.500 Dreiecke am Turm und 2.512 am Rotor (`0.79.0`).
  - [x] **Dunkelelfenhäuser** (`drowHouse` 4×) und **Runenruinen** (`ruin` 5×) mit je 14.500 Dreiecken.
  - [x] **Eichenbrücken** (11 über den Hauptfluss und 8 über Nebenläufe). `bridgeViews.js` passt Spannweite und Winkel an den jeweiligen Übergang an. Deckhöhe 0,204 m. Beim erneuten Export `prep_building.py` mit `1.85 14400 --mirror-left` verwenden. Das fertige Modell hat 15.404 Dreiecke.
  Die öffentlichen Innenräume und das Personal sind in Phase 6 erfasst.
- [x] **Kleinere Modelle für die Ortschaften** (`0.77.0`). Gebäude desselben Typs teilen sich Materialien. Die Wohnhäuser verwenden Kontaktschatten. Die Bildrate hängt vom Gerät und der Szene ab.

---

### Ortsgrundrisse und Plätze · 1.0.2

- [x] [Lichtfurt](https://eichenwacht.klue.de/ortschaften.html#town0) · Mühlenweg und Brückenviertel
- [x] [Frostwacht](https://eichenwacht.klue.de/ortschaften.html#town1) · Erzmarkt und Eisgärten
- [x] [Dornhafen](https://eichenwacht.klue.de/ortschaften.html#town2) · Kaigasse, Segelmacher und Salzhöfe
- [x] [Goldhain](https://eichenwacht.klue.de/ortschaften.html#town3) · Kronenfeld, Honigmarkt, Rosentor und [Schlosspark](https://eichenwacht.klue.de/ortschaften.html#gardens)
- [x] [Falkenfels](https://eichenwacht.klue.de/ortschaften.html#town4) · Falkenhorst und Passmarkt
- [x] [Weidenbrück](https://eichenwacht.klue.de/ortschaften.html#town5) · Dorfanger und Ilkas Stand
- [x] [Hochquell](https://eichenwacht.klue.de/ortschaften.html#town6) · Passweg und Bents Stand
- [x] Zugänge zu den Hafenämtern von Dornhafen, Eisbucht, Südkap und Nordlicht
- [x] Sieben Marktplätze und sieben [Rathäuser](https://eichenwacht.klue.de/ortschaften.html#council) mit eigenen Vorplätzen, Ortsfarben und funktionierender Uhr.
- [x] **1.0.3** · Sieben begehbare [Ratssäle](https://eichenwacht.klue.de/ortschaften.html#shop-council) mit Stadtfarben, Wanduhren, Archiv, Pergament, Feder und Siegel. Die sieben Bürgermeister verwenden die vorhandenen animierten Figurenmodelle mit eigenen Kombinationen aus Volk, Kleidung und Schmuck.
- [x] **1.0.3** · Beide Parkbänke in Goldhain unterstützen die Sitzpose aus dem Wirtshaus. Der Server reserviert jeden Platz einzeln und speichert die freie Standposition neben der Bank.

Die Wegpunkte in `client/streets.js` sind relative Weltmeter. Die Aufstellung erfolgt nach der bisherigen Objektvergabe und vor dem räumlichen Index, damit bestehende Kennungen gültig bleiben. Der Server verwendet dieselben Positionen wie die Darstellung. `client/pavement.js` schneidet die Pflastersteine an den Wegkanten zu und fasst sie pro Block zu einem Mesh zusammen. `client/civic.js` ergänzt die Fachwerkmodelle um Turm, Uhr und Parkausstattung. Nach einer Änderung der Grundrisse mit `node tools/chart.mjs` die Karte und mit `npm run handbuch` die Ortslisten neu erzeugen.

## Phase 3 · Straßenlaternen & Tag-/Nacht-Atmosphäre in den Ortschaften

- [x] **Mittelalterliche Straßenlaternen** (geschmiedete Hängelaterne an Eichenholzpfosten auf Steinsockel – `client/art/buildings/streetlamp.glb`, 263 KB, alle 63 Ortslaternen, `0.75.0`)
- [x] **Tag-/Nacht-Automatik**: Alle 63 Ortslaternen schalten sich **nachts automatisch ein** (warmes flackerndes Laternenlicht, leuchtender Kern + dynamische Punktlichter auf den nächsten Laternen) und **tagsüber automatisch aus** (`client/view.js`, `client/realisticWorld.js`, `0.75.0`)
- [x] **Warme beleuchtete Gebäudefenster** (`0.78.0`). 154 Fenster und zwei Feuerstellen an zwölf Gebäudetypen, mit stufenlosem Übergang und Flackern. [Tag und Nacht vergleichen](https://eichenwacht.klue.de/ortschaften.html).
- [x] **Mühlenfenster, violette Dunkelelfenfenster und Runen** (`0.79.0`). Jetzt insgesamt 173 Fenster an 14 Gebäudetypen, zwei Feuerstellen und sechs pulsierende Runeneinlagen.

---

## Phase 4 · Kreaturen, Reittiere & Bosse (Ausbau)

**Stand am 22. Dezember 2026 · 0.84.0**

Die **57 Prüfpunkte** umfassen 48 Grundarten, die gemeinsame Champion-Darstellung und acht Weltbossvarianten. Die [Kreaturengalerie](https://eichenwacht.klue.de/kreaturen.html?art=manticore) enthält alle Grundarten, Champions und acht Weltbosse. Über Rang und Vergleich lässt sich beispielsweise [Rauchnarbe](https://eichenwacht.klue.de/kreaturen.html?art=dragon&rang=boss) neben dem Glutdrachen ansehen. Die Haken gelten für die neuen Modelle aus der Multi-View- und Blender-Produktion. Die [Tierwelt](https://eichenwacht.klue.de/tiere.html) zeigt die Modelle aus dem Spiel in einer drehbaren Ansicht. Einzelne Tiere lassen sich direkt verlinken, etwa die [Auenschecke](https://eichenwacht.klue.de/tiere.html?tier=pinto) oder der [Waldwolf](https://eichenwacht.klue.de/tiere.html?tier=wolf). Die Vorschau verändert die Grafikeinstellung des Spiels nicht.

**Status pro Eintrag** · ☐ Offen → In Arbeit → Modell → Im Test → ☑ Live mit Version und Commit

| Arbeitspaket | Umfang | Einstieg |
| --- | ---: | --- |
| [Reittiere](#41--reittiere) | 3 | Auenschecke mit und ohne Reiter |
| [Vierbeiner und Hoftiere](#42--vierbeiner-und-hoftiere) | 8 | Waldwolf als Gegner und Begleiter |
| [Humanoide Gegner](#43--humanoide-gegner) | 7 | Orkkrieger mit geführter Waffe |
| [Flugwesen](#44--flugwesen) | 6 | Schnee-Eule mit Flügelschlag und Gleitflug |
| [Kleine und ungewöhnliche Körperformen](#45--kleine-und-ungewöhnliche-körperformen) | 8 | Glutspinne mit acht Beinen |
| [Gewässer](#46--gewässer) | 3 | Riffhai an der Wasserlinie |
| [Riesen, Untote und Dungeonwächter](#47--riesen-untote-und-dungeonwächter) | 8 | Weidenwächter mit beweglichen Ästen |
| [Großwesen](#48--großwesen) | 5 | Frostmammut mit Rüssel und Stoßzähnen |
| [Champions](#49--champions) | 1 gemeinsame Prüfung | Grundmodell und Champion nebeneinander |
| [Weltbosse](#410--weltbosse) | 8 Varianten | Jeweils nach dem zugehörigen Grundmodell |

Die ersten acht Pakete enthalten alle 46 Arten aus dem [Kreaturenkatalog](../client/depths.js) und beide [Hoftiere](../server/farms.js). Zu den 46 Arten gehören 39 kampffähige Kreaturen, vier friedliche Wildtiere und drei Reittiere. Die sieben Begleiter sind bei ihrer jeweiligen Art vermerkt. Dungeon-Endbosse zählen ebenfalls nur einmal.

### So arbeiten wir die Liste ab

1. **Eine Zeile auswählen.** Als erste Vorlagen bieten sich Auenschecke, Waldwolf und Orkkrieger an. Bei paralleler Arbeit die gewählte Zeile gleich mit `· **In Arbeit**` und einem Kürzel oder Branch markieren.
2. **Modell bauen.** Vorder-, Seiten- und Rückansicht abgleichen, Modell und Texturen erzeugen, in Blender bereinigen und als optimiertes `.glb` exportieren. Den Status durch `· **Modell**` mit Pfad oder Vorschau-Link ersetzen.
3. **Animieren und einbinden.** Skelett und Gewichtung an den Körperbau anpassen. Das 53-Knochen-Rig aus Phase 0 ist für Menschen ausgelegt. Ruhe, Fortbewegung, Richtungswechsel, Treffer und den jeweils passenden Angriff oder die Flucht prüfen. Wenn die neue Figur im Client läuft, den Zusatz durch `· **Im Test**` ersetzen.
4. **Im Spiel prüfen.** Die pro Art vorgeschlagene Bewegung oder Besonderheit ansehen. Größe, Bodenkontakt, Zielauswahl, Trefferzeitpunkt, Geräusche und Sicht auf die eigene Figur mit dem bisherigen Modell vergleichen. Bei Begleitern auch Folgen, Füttern und Wasserpassagen prüfen. Auf Desktop und iPad Bildrate und Ladezeit mit mehreren Exemplaren im Bild vergleichen. Fehlende Gerätetests kennzeichnen. Bei Ladefehlern muss das bisherige Modell einspringen.
5. **Abhaken.** Bis zur bestätigten Veröffentlichung bleibt `[ ]` stehen. Erst nach Test und Live-Prüfung auf `[x]` setzen und am Zeilenende `· **Live**` mit Spielversion und Link zum Umbau-Commit ergänzen. Ein Eintrag ohne Zusatz ist offen. Die Zeile bleibt an ihrem Platz.

**Fortschritt anzeigen.** Im Projektstamm gibt `node tools/studio/phase4.mjs` den Stand je Gruppe sowie alle begonnenen und abgeschlossenen Umbauten aus. Der Abgleich meldet fehlende oder doppelte Einträge. Die Haken in dieser Datei sind die maßgebliche Liste.

### Export für Phase 4.1 und 4.2

1. Die elf eigenen Referenzblätter liegen in `tools/studio/sources/animals/`. `prompts.json` enthält pro Tier die Spaltengrenzen `cuts` für die drei Ansichten und den Schlüssel `paint` für die Farbvorlage. Für die Textur wird die Seitenansicht verwendet. Der GPU-Auftrag in `batch_gpu.py` liest den Blattpfad unter `sheet` und das gewünschte Zwischenmodell unter `out`.
2. Der Export mit Blender 4.5 nutzt die Körpermaße aus `tools/studio/beast_profiles.json`. Beispiel für ein lokal vorbereitetes Rohmodell im Projektstamm

   ```sh
   blender -b --python-exit-code 1 --python tools/studio/rig_beast.py -- pinto raw.glb /tmp/pinto-rig.glb
   gltf-transform quantize /tmp/pinto-rig.glb client/art/animals/pinto.glb --quantize-position 15 --quantize-texcoord 14
   ```

3. Die 22 Knochen pro Tier zeigen in der Ruhepose nach oben. Lokale Achsen folgen den Weltachsen, die Schnauze zeigt nach +Z. `rig_beast.py` trennt zusammenhängende Flächen unter dem Bauch, damit Schweif und Hinterbein unabhängig bleiben. Bei neuen Rohformen Hufe, Beine, Ohren, Hals und Schweif erneut vermessen. Jedes Pferd hat 27.000 Dreiecke am Körper, jedes andere Tier 22.500. Geschirr und Reiter kommen separat hinzu.
4. `client/beasts.js` lädt nach Bedarf. Während des Ladens und bei fehlgeschlagenem Download bleibt das bewährte Modell nutzbar. Bewegung und Hufkontakt steuert `client/beastMotion.js`. Die tragbare Ausrüstung liegt in `client/tack.js`. Beim Austausch der Modelle `tests/beast_motion.test.js`, `tests/beasts.test.js` und die öffentliche Vorschau prüfen.

### 4.1 · Reittiere

Alle drei [Reittiere](../client/mounts.js) wild und gesattelt prüfen. Auf- und Absteigen, Schritt, Galopp, Sprung, Schwimmen und Angriffe aus dem Sattel mit beiden Avatarvarianten testen.

- [x] **Auenschecke** (`pinto`) · Prototyp für Pferderig, Scheckung, Sattel und Zaumzeug. Hände, Zügel und Füße des Reiters in der Seitenansicht kontrollieren. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).
- [x] **Steppenfalbe** (`dun`) · Falbfarbenes Fell, dunkle Mähne und längerer Galoppschritt. Auch das Zugpferd der Postkutsche prüfen. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).
- [x] **Frostschimmel** (`frostmare`) · Helles Winterfell und wehende Mähne. Hufkontakt bei höchstem Reittempo und Kontrast auf Schnee prüfen. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).

### 4.2 · Vierbeiner und Hoftiere

- [x] **Waldwolf** (`wolf`) · Begleiter. Sichtbare Schulterbewegung im Lauf, geducktes Anschleichen und Biss. Wildes und gezähmtes Exemplar nebeneinander testen. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).
- [x] **Rotfuchs** (`fox`) · Begleiter. Bewegliche Ohren, schlanke Schnauze und buschiger Schwanz im schnellen Richtungswechsel. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).
- [x] **Wildkeiler** (`boar`) · Begleiter. Borstenkamm, Hauer und tiefer Kopfstoß aus kurzem Anlauf. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).
- [x] **Zottelbär** (`bear`) · Schwerer Gang mit Schulterbewegung, dichtes Fell und weit ausholender Prankenhieb. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).
- [x] **Kronenhirsch** (`stag`) · Begleiter. Verzweigtes Geweih, federnder Lauf und angehobener Kopf beim Durchqueren von Wasser. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).
- [x] **Wiesenhase** (`hare`) · Begleiter. Abstoß mit beiden Hinterläufen, Landung und angelegte Ohren bei der Flucht. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).
- [x] **Kuh** (`cow`) · Hoftier. Wiederkäuen, Grasen, Schwanzschlag und langsames Wenden am Zaun. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).
- [x] **Schwein** (`pig`) · Hoftier. Bodennahe Schnauze beim Wühlen, kurze Schritte und Flucht im Gehege. · **Live** `0.81.0` · [c4e549f](https://github.com/lweberru/eichenwacht/commit/c4e549fac846f2b7201876f298a86b0370afc74b).

### 4.3 · Humanoide Gegner

- [x] **Orkkrieger** (`orc`) · Gedrungener Gang, Leder und Eisen, Ausholen und Durchziehen des Waffenhiebs. Auch in der Orkbande testen. · **Live** `0.82.0` · [9205874](https://github.com/lweberru/eichenwacht/commit/92058745b92f7b2b725e492d52fcc8f63fbfd3f6).
- [x] **Orkhäuptling** (`orcChief`) · Breite Schulterpanzer und schwere Waffe. Im gemischten Trupp schon an der Silhouette erkennbar. · **Live** `0.82.0` · [9205874](https://github.com/lweberru/eichenwacht/commit/92058745b92f7b2b725e492d52fcc8f63fbfd3f6).
- [x] **Schattenritter** (`dreadKnight`) · Dunkle Platten, geschlossener Helm und schwerer Schritt. Lesbarkeit in der Nebelfeste und im Sternenriss prüfen. · **Live** `0.82.0` · [9205874](https://github.com/lweberru/eichenwacht/commit/92058745b92f7b2b725e492d52fcc8f63fbfd3f6).
- [x] **Dunkelelfen-Späher** (`drowScout`) · Leichte Rüstung, geduckte Haltung und klarer Ablauf von Zielen und Schuss. · **Live** `0.82.0` · [9205874](https://github.com/lweberru/eichenwacht/commit/92058745b92f7b2b725e492d52fcc8f63fbfd3f6).
- [x] **Dunkelelfen-Klinge** (`drowBlade`) · Zwei getrennt geführte Klingen, Ausfallschritt und Rückkehr in Kampfhaltung. · **Live** `0.82.0` · [9205874](https://github.com/lweberru/eichenwacht/commit/92058745b92f7b2b725e492d52fcc8f63fbfd3f6).
- [x] **Dunkelelfen-Magierin** (`drowMage`) · Violette Robe, Stab und Zauberursprung an der Stabspitze. · **Live** `0.82.0` · [9205874](https://github.com/lweberru/eichenwacht/commit/92058745b92f7b2b725e492d52fcc8f63fbfd3f6).
- [x] **Aschenkultist** (`cultist`) · Ascherote Kapuze, Brandspuren und Glut am Stab. Im Dunkeln von der Magierin unterscheidbar. · **Live** `0.82.0` · [9205874](https://github.com/lweberru/eichenwacht/commit/92058745b92f7b2b725e492d52fcc8f63fbfd3f6).

#### Produktion und Prüfung der humanoiden Gegner

- Die [Gegnervorschau](https://eichenwacht.klue.de/gegner.html) lädt die Körper und Waffen des Spiels. Mit **Im Trupp** die Silhouetten vergleichen, mit **Kampf** die Bewegungen wiederholen. Als Einstieg eignen sich der [Orkhäuptling](https://eichenwacht.klue.de/gegner.html?art=orcChief) und der [Späher](https://eichenwacht.klue.de/gegner.html?art=drowScout).
- Referenzblätter unter `tools/studio/sources/foes`. Die sieben Einträge in `tools/studio/sources/prompts.json` enthalten die Produktionsdaten, die Körperhöhe in Metern und die Höhe des Schnitts unter den Achseln als Anteil der Körperhöhe. Bei jeder neuen Rohform `sleeveCut` prüfen. Unterhalb des Schnitts müssen beide Ärmel vom Rumpf getrennt sein. Bei Orks auch den Abstand der Hauer von der Gesichtsmitte und vom Scheitel prüfen.
- `batch_gpu.py` liefert die texturierte Rohform und die freigestellte Frontansicht. Beispiel mit Blender 4.5 und MPFB für den Orkkrieger

  ```sh
  blender -b --python-exit-code 1 --python tools/studio/rig_character.py -- orc.glb /tmp/orc-rig.glb foes/orc orc_front.png
  gltf-transform quantize /tmp/orc-rig.glb client/art/foes/orc.glb --quantize-position 15 --quantize-texcoord 14
  ```

- Die 53 Knochen des Spielerskeletts steuern den Körper. Waffen bleiben separate Modelle. Griffpunkte und Schrittfolgen in `client/foeMotion.js`, Waffen und Effekte in `client/foeGear.js`, Ersatzdarstellung und Flugzeit in `client/foes.js`. Die Serverregeln für Schaden, Treffer und Reichweite bleiben unverändert. Nach Änderungen `node --test tests/foes.test.js tests/foe_motion.test.js` ausführen und die Modelle in der Spielwelt prüfen.

#### Produktion und Prüfung der weiteren Arten

Für 4.4 bis 4.8 enthalten [die Profile](../tools/studio/monster_profiles.json) die Gelenkpunkte der 30 neuen Arten. [Das Blender-Skript](../tools/studio/rig_monster.py) baut das Skelett aus der jeweiligen Körperform und gewichtet das Netz. Beispiel für den Steppenmantikor im Projektstamm

```sh
blender -b --factory-startup --python-exit-code 1 --python tools/studio/rig_monster.py -- manticore in.glb /tmp/manticore-rig.glb
gltf-transform quantize /tmp/manticore-rig.glb client/art/monsters/manticore.glb --quantize-position 15 --quantize-texcoord 14
```

[Bewegungen und Angriffspunkte](../client/monsterMotion.js), [Rangdarstellung](../client/eliteModels.js) und [Bossmerkmale](../client/bossModels.js) werden in Spiel und Galerie gemeinsam verwendet. Das Bestiarium teilt denselben Lader. Die Modelle werden erst beim Anzeigen angefordert. Die Grundart bleibt von Materialänderungen einer Elitefigur unberührt. Für Weltbosse gilt ein hellblauer Ring ohne pauschale rote Tönung. Die farbigen Angriffsflächen bleiben erhalten.

Geprüft mit `node --test tests/beasts.test.js tests/foes.test.js`, gerenderten Posen, allen 48 Bestiariumskarten und einer lokalen Testszene mit acht Weltbossen und vier Champions. Die Haken dokumentieren den Modellumbau. Gruppenkämpfe unter realen Bedingungen und die Bildrate auf dem iPad bleiben Praxistests.

### 4.4 · Flugwesen

- [x] **Schnee-Eule** (`owl`) · Begleiter. Getrennte Schwungfedern, Kopfdrehung und Gleitflug auch über Wasser. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Frostflatterer** (`bat`) · Dünne Flughäute, schnelle Wendungen und erkennbarer Sturzangriff im Schwarm. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Klippenharpyie** (`harpy`) · Federflügel und Krallen. Körper beim Fernangriff ausrichten und die Fluglage halten. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Lindwurm** (`wyrm`) · Begleiter. Bewegliche Hals- und Schwanzkette, Flügelschlag und magischer Nahkampfangriff. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Eiswyvern** (`drake`) · Frostkämme und gespannte Flughäute. Ursprung des Frostangriffs beim Wenden prüfen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Glutdrache** (`dragon`) · Große Flügelspannweite, Schuppen und glühender Rachen. Beim Drachenüberfall zusammen mit den Eiswyvern testen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).

### 4.5 · Kleine und ungewöhnliche Körperformen

- [x] **Glutspinne** (`spider`) · Acht einzeln geführte Beine, Bodenkontakt bei Drehungen und vorschnellende Kiefer. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Scherenkrabbe** (`crab`) · Seitwärtsgang, gegeneinander arbeitende Scheren und deutlicher Zangenschluss. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Dornskorpion** (`scorpion`) · Segmentierter Schwanz mit gespanntem Stachel und schnellem Stich über den Rücken. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Kristallkäfer** (`beetle`) · Facettierter Panzer, klappbare Flügeldecken und kurzer Rammstoß. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Korallenschlange** (`cobra`) · Schlängelnder Körper, aufgerichteter Hals und Biss aus eingerollter Haltung. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Moorunke** (`toad`) · Aufgeblähte Kehle, Sprung und deutlich erkennbarer Fernangriff. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Aschenschleim** (`slime`) · Verformbare Masse mit sichtbarem Kern. Beim Kriechen und Zusammenziehen Bodenkontakt halten. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Truhenbeißer** (`mimic`) · Holz, Beschläge und Scharniere. Deckel als Maul öffnen und beim Zubeißen schließen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).

### 4.6 · Gewässer

- [x] **Riffhai** (`shark`) · Seitlicher Schwanzschlag und Rückenflosse an der Wasserlinie, Biss aus einer Kurve. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Seeschlange** (`serpent`) · Wellenbewegung mehrerer Körpersegmente, aufsteigender Hals und Angriff über die Wasserfläche. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Moorkrokodil** (`croc`) · Tiefer Schwimmgang, Übergang vom Wasser an Land und zuschnappendes Maul am Ufer. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).

### 4.7 · Riesen, Untote und Dungeonwächter

- [x] **Weidenwächter** (`treant`) · Rindenplatten, nachschwingende Zweige und Wurzeln, die sich beim Schritt vom Boden lösen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Frosttroll** (`troll`) · Eiskrusten, breite Schultern und langsamer, wuchtiger Armschwung. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Knochenknecht** (`skeleton`) · Sichtbare Gelenke und gegeneinander bewegliche Knochen. Waffe fest in der Hand halten. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Nebelgeist** (`wraith`) · Schwebender Körper mit auslaufenden Stoffbahnen. Magie und Umriss auch vor hellem Nebel prüfen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Eisengolem** (`golem`) · Gegeneinander bewegliche Metallplatten, schwere Schritte und Kolbenhieb. Auch im Kettenwerk des Eisenschlunds testen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Kronenwächter** (`warden`) · Krone, zeremonielle Rüstung und magischer Nahkampfschlag. Auf den verschiedenen Wächterebenen prüfen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Kristallkoloss** (`colossus`) · Endboss der Smaragdkaverne. Kristallschultern und wuchtige Schläge im Kristalldom prüfen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Astralweber** (`astralLord`) · Endboss des Sternenrisses. Schwebende Fragmente und Zauberbewegung im Sanktum der Sterne prüfen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).

### 4.8 · Großwesen

- [x] **Frostmammut** (`mammoth`) · Fellsträhnen, Rüssel und gebogene Stoßzähne. Gewicht beim Anlaufen und Abbremsen zeigen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Moorhydra** (`hydra`) · Drei unabhängig bewegliche Hälse. Den angreifenden Kopf vor dem Biss erkennbar zurückziehen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Steppenmantikor** (`manticore`) · Katzenartiger Sprung, Flügelansätze und nachschwingender Stachelschwanz. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Obsidiankoloss** (`obsidianGolem`) · Dunkles Vulkanglas, glühende Bruchkanten und schwere Fäuste. Vom Kristallkoloss abgrenzen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Erzlich** (`lich`) · Zerfallene Prunkrobe, knöcherne Hände und deutliches Ausholen für den Fernzauber. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).

### 4.9 · Champions

- [x] **Champion-Darstellung** (`champion`) · Für die gemeinsame Darstellung Größe, goldene Färbung und Bodenring prüfen. Je eine geeignete vierbeinige, humanoide und fliegende Art neben ihrer Normalform testen. Bei weiteren Umbauten die Champion-Variante der jeweiligen Art mitprüfen, sofern sie als Champion auftreten kann. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).

Der [Champion-Status](../server/hunts.js) kann bei mehreren Gegnerarten auftreten. Die bisherige [Skalierung](../client/combat.js) beträgt ×1,32 für Champions und ×1,65 für Weltbosse. Eine Variante darf die Materialien gleichzeitig sichtbarer Normalformen nicht verändern.

### 4.10 · Weltbosse

Jeder [Weltboss](../client/finds.js) nutzt den Typ seiner Grundart. Die folgenden Merkmale sind Gestaltungsziele. Erst die Grundart fertigstellen, dann die Bossvariante separat abhaken. Farbe, Größe, Silhouette, Warnflächen und Ankündigung der Angriffe im Gruppenkampf prüfen.

- [x] **Rauchnarbe** (`dragon`) · Glutdrache mit vernarbtem Flügel, rauchenden Schuppenfugen und weithin sichtbarem Glutrachen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Der Eisenschmied** (`golem`) · Eisengolem mit glühendem Brustofen und einem hammerförmigen Unterarm. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Der Torbrecher** (`troll`) · Frosttroll mit vereistem Rammbock auf der Schulter und weit ausgeholtem Schlag. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Nachtzahn** (`wyrm`) · Lindwurm mit dunklem Schuppenkamm, hellen Fangzähnen und kontrastreicher Flügelunterseite. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Grimmfaust** (`orcChief`) · Orkhäuptling mit gepanzerter Faust, Kerben im Schulterpanzer und eigenem Kriegszeichen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Frostklaue** (`drake`) · Eiswyvern mit ausgeprägter Eiskrone und durchscheinenden Krallen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Graurücken** (`bear`) · Zottelbär mit silbergrauer Rückenmähne, vernarbter Schnauze und kräftigen Pranken. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).
- [x] **Der Wurzelkönig** (`treant`) · Weidenwächter mit knorriger Astkrone, leuchtendem Stammkern und schweren Wurzelarmen. · **Live** `0.84.0` · [806cda8](https://github.com/lweberru/eichenwacht/commit/806cda8781cf9dd7b15f1ebb6aa38620b21d5860).

### Technische Prüfpunkte

- Der [Einstieg für Kreaturenmodelle](../client/models.js) ist `animal(type, saddled)`. Die bisherigen Formen liegen in [horse.js](../client/horse.js), [wildlife.js](../client/wildlife.js), [foes.js](../client/foes.js), [creatures.js](../client/creatures.js) und [livestock.js](../client/livestock.js). [view.js](../client/view.js) setzt unter anderem Elitefarben und die Wasserhöhe.
- Die Namen und Rollen stehen im [Handbuch](../HANDBUCH.md#kreaturen). Typkennungen, Kampfwerte, Beute und Spawnregeln bleiben beim Grafikumbau erhalten.
- Gezielt mit `node --test tests/graphics.test.js tests/fauna.test.js tests/animal.test.js` prüfen. Danach `npm test` und Sichtprüfung im Spiel. Versionsnummer und Teststand beim Release in [FEATURES.md](../FEATURES.md) nachtragen.

---

## Phase 5 · Spielerhäuser, Schiffe und Postkutsche

**Zwischenstand am 22. Dezember 2026 · 0.83.0**

Die Häuser und Fahrzeuge sind bereits spielbar. Die **28 Prüfpunkte** verfolgen den Umbau auf die neuen 3D-Modelle. Die Wohnhäuser der Ortschaften bleiben in Phase 2. Hier geht es um selbst gebaute Häuser, ihre begehbaren Innenräume und die Fahrzeuge der Spieler und der Reiselinien.

| Arbeitspaket | Prüfpunkte | Erste Probe im Spiel |
| --- | ---: | --- |
| [Außenansichten](#51--spielerhäuser-von-außen) | 5 | Waldhütte bauen und zum Landhaus erweitern |
| [Innenräume](#52--begehbare-innenräume) | 4 | Hütte betreten, umsehen und wieder verlassen |
| [Einrichtung](#53--möbel-und-gildenstein) | 8 | Bett verschieben, Ofen einbauen und übernachten |
| [Private Schiffe](#54--private-schiffe) | 6 | Segelkahn zu Wasser lassen und unter einer Brücke hindurchfahren |
| [Küstensegler](#55--küstensegler-im-linienverkehr) | 2 | Vom Anleger bis zum Zielhafen mitfahren |
| [Postkutsche](#56--postkutsche) | 3 | Fahrt mit Zugpferd durch eine enge Ortsdurchfahrt |

**0.83.0.** [Vorschau](https://eichenwacht.klue.de/ortschaften.html#house0) und Spiel nutzen dieselben Gebäudehüllen, Anbauten, Raumteile und Schiffe. Die Außenansichten kombinieren die vorhandenen GLBs mit eigenen Eingangsbauten. [Innenräume](../client/interiors.js) und [Schiffe](../client/vessels.js) entstehen direkt als Dreiecksnetze. Praxisproben mit Gästen, auf dem iPad und mit fünf Personen auf dem Wasser bleiben offen. Die Kutsche hat jetzt einen sitzenden Passagier, ihr eigener Umbau bleibt separat.

**Fortschritt.** Wie in [Phase 4](#so-arbeiten-wir-die-liste-ab) pro Zeile `Offen → In Arbeit → Modell → Im Test → Live` pflegen. Die Kennungen in Klammern ordnen die Prüfpunkte den Bauplänen, Möbeln und Fahrzeugen zu. Erst nach Sichtprüfung und Veröffentlichung `[x]` setzen und **Live** mit Version und Commit verlinken. `node tools/studio/phase5.mjs` zählt den Fortschritt und meldet fehlende oder doppelte Zeilen.

### 5.1 · Spielerhäuser von außen

- [x] **Waldhütte** (`house.0`) · Grobe Holzbalken, Schindeldach, Steinanschluss am Boden und eine gut erkennbare Eingangstür. Aus allen vier Richtungen auf ebenem und leicht geneigtem Bauland prüfen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Landhaus** (`house.1`) · Fachwerk, verputzte Gefache, Fensterläden und vorgelagerte Stufen. Nach dem Ausbau der Hütte müssen Tür und Weg zum Eingang benutzbar bleiben. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Gutshaus** (`house.2`) · Gemauerter Sockel, repräsentativer Giebel und überdachter Eingang. Die größere Silhouette muss vom Landhaus unterscheidbar bleiben, auch aus der Ferne. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [ ] **Bauvorschau und Ausbau** (`house.preview`) · Die gewählte Größe in Vorschau und gebautem Haus vergleichen. Auf demselben Grundstück zweimal erweitern. Eingang, Baugrenzen, Abstände zu Nachbarn und Sicht auf die Figur prüfen. · **Im Test**
- [ ] **Verfall und Reparatur** (`house.wear`) · Alle fünf Zustände von gepflegt bis unbewohnbar durchspielen. Lose Schindeln, verwittertes Holz und vernagelte Öffnungen je Stufe zeigen. Nach der Reparatur müssen Schäden wieder verschwinden. · **Im Test**

Im [Hausbau](../server/housing.js) entscheidet `size` über die Größe. Beim Erzeugen des Außenmodells in [models.js](../client/models.js) und beim Wiederverwenden geladener Modelle die Größe berücksichtigen. Die Größe bestimmt in [homes3d.js](../client/homes3d.js) die Hülle. Dachfarbe und Zustand werden unabhängig davon verarbeitet. Ein Ausbau muss die Außenansicht auch ohne Neuanmeldung aktualisieren.

### 5.2 · Begehbare Innenräume

- [x] **Waldhütte innen** (`room.0`) · Dielen, sichtbare Sparren und warmer Ofenschein. Ein Bett und den Ofen so aufstellen, dass der Ausgang erreichbar bleibt. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Landhaus innen** (`room.1`) · Heller Wohnraum mit Fachwerkwänden und Fenstern. Mit drei Betten und einem Esstisch den Weg von der Tür zu jedem Schlafplatz ablaufen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Gutshaus innen** (`room.2`) · Großzügige Halle mit tragenden Balken und Steindetails. Fünf Betten, Gäste und einen Gildenstein gleichzeitig prüfen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [ ] **Eingang und Kamera** (`room.entry`) · Mit Eigentümer, Gast und unberechtigter Figur testen. Bei Drehung und flacher Ansicht verdeckende Wände ausblenden. Ich-Perspektive, Ausgang und Rückkehr vor das eigene Haus prüfen. Benachbarte Innenräume bleiben getrennt. · **Im Test**

### 5.3 · Möbel und Gildenstein

- [x] **Steinofen** (`stove`) · Gemauerte Feuerstelle, Glut und warmes Licht mit begrenzter Reichweite. Die Lichtquelle folgt beim Verschieben dem Ofen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Bett** (`bed`) · Holzrahmen, Strohsack und gefaltete Decke. Freie und belegte Schlafplätze bei Übernachtungen mit Gästen prüfen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Esstisch mit Stühlen** (`table`) · Tisch und Stühle gemeinsam drehen und verschieben. Die sichtbaren Stühle müssen innerhalb der Stellfläche bleiben. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Gewebter Teppich** (`rug`) · Webmuster, Fransen und flacher Rand. Auf Dielen ohne Flimmern darstellen. Begehbarkeit und Platzierung unter Möbeln prüfen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Bücherregal** (`shelf`) · Unterschiedliche Buchrücken und geschnitzte Seiten. Wandabstand in allen vier Ausrichtungen prüfen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Blumenkübel** (`planter`) · Gebrannter Ton, Erde und einzelne Blätter. Aus der Nähe und mit Abstand auf saubere Blattkanten achten. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [ ] **Gildenstein** (`guildstone`) · Behauener Stein mit dem gewählten Wappen. Schildfarben und Zeichen nach einem Umzug der Gilde prüfen. Der Zugang bleibt frei.
- [ ] **Möbel verschieben** (`room.placement`) · Alle sechs Möbel mit Maus und Touch platzieren und drehen. Blockierte Wege testen. Mit einem Gast vergleichen und nach Hausausbau und Neuanmeldung die gespeicherten Positionen prüfen. · **Im Test**

Maße, Stellflächen und Drehungen kommen aus [estate.js](../client/estate.js). `houseInterior(room)` nutzt auch Räume von Händlern und das Schloss. Beim Umbau der Spielerhäuser einen Laden und den Thronsaal zur Kontrolle öffnen.

### 5.4 · Private Schiffe

- [x] **Segelkahn** (`boat.0`) · 3,4 m Länge, 1 Platz. Sichtbare Planken, Ruder und einfaches Segel. Von beiden Ufern einsteigen, wenden, anlegen und aussteigen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Flussjacht** (`boat.1`) · 4,6 m Länge, 3 Plätze. Sitzbänke, Taue und niedrige Reling. Mit voller Besatzung eine enge Flusskurve und eine Brücke passieren. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [x] **Hochseesegler** (`boat.2`) · 5,8 m Länge, 5 Plätze. Heckaufbau, Laterne und Vorsegel. Alle Sitzplätze bei Kurvenfahrt, Wellengang und Fernkampf prüfen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [ ] **Segelgestaltung** (`boat.sails`) · Acht Farben für Grund- und Akzentfarbe sowie alle sechs Muster auf beiden Segelseiten prüfen. Zwei verschieden gestaltete Schiffe nebeneinander vergleichen. · **Im Test**
- [ ] **Besatzung und Wasserlinie** (`boat.crew`) · Sitzpositionen bei Fahrt, Stillstand und Richtungswechsel aus Sicht des Steuermanns und eines Beobachters prüfen. Figuren folgen der Schiffsbewegung, Hände und Waffen bleiben sichtbar. · **Im Test**
- [ ] **Havarie und Reparatur** (`boat.wear`) · Alle fünf Zustände von seetüchtig bis fahruntüchtig zeigen. Beschädigtes Segel, Schlagseite, Feuer und Löschen mit Aktion oder Frost prüfen. Nach Reparatur und erneutem Laden vergleichen. · **Im Test**

[boats.js](../client/boats.js) liefert Baupläne, Segel, Sitzpositionen und die gemeinsame schmale Kollisionsbreite. `privateBoat()` baut das Schiff. [view.js](../client/view.js) steuert Wasserbewegung und Brandeffekte. Die neuen Modelle müssen auf den bestehenden Flüssen und unter den Brücken nutzbar bleiben.

### 5.5 · Küstensegler im Linienverkehr

- [x] **Küstensegler** (`port`) · Eigenes Passagierschiff mit Sitzbank, Fracht, Mast und gut erkennbarem Segel. Das bisher verwendete Fischerboot am Steg beim Austausch mitprüfen. · **Live** `0.83.0` · [fdf8104](https://github.com/lweberru/eichenwacht/commit/fdf8104447d71518e9c79378a6229b8a71314978)
- [ ] **Hafenfahrt** (`port.trip`) · Einsteigen, Ablegen, Kurvenfahrt, Ankunft und Aussteigen am Zielhafen ansehen. Sitzhaltung und Blick auf die Figur auch bei Schräglage und aus Sicht anderer Spieler prüfen. · **Im Test**

### 5.6 · Postkutsche

- [ ] **Postkutsche** (`post`) · Lackierter Wagenkasten, gepolsterte Bank, Gepäck, Messinglaternen und vier einzeln drehbare Speichenräder. Ein- und Ausstieg an der Poststelle prüfen.
- [ ] **Zugpferd und Geschirr** (`post.harness`) · Den [Steppenfalben aus Phase 4](#41--reittiere) mit Zaumzeug, Brustgeschirr, Zugsträngen und Deichsel verbinden. Hufe, Geschirr und Wagen dürfen sich in engen Kurven nicht durchdringen.
- [ ] **Kutschfahrt** (`post.trip`) · Raddrehung an den zurückgelegten Weg koppeln, Trab und Federung beim Anfahren, Bremsen und auf Steigungen prüfen. Bei Halt stehen die Räder still. Kamera und Sitzposition bleiben ruhig.

Für die Linienfahrten `transport(root, kind)` in [models.js](../client/models.js) sowie [Fahrwege](../client/routes.js) und [Reiseablauf](../server/visits.js) verwenden. Die Fahrpläne, Ziele und Preise bleiben erhalten.

### Abnahme für Phase 5

Je Baustein dieselbe Szene vor und nach dem Umbau bei Tag und Nacht vergleichen. Ladezeit und Bildrate am Desktop und auf dem iPad prüfen. Fehlende Gerätetests festhalten. Fällt ein Modell aus, muss die bisherige Darstellung weiter funktionieren. Vor der Veröffentlichung die passenden Tests aus `realm`, `guilds`, `seafaring`, `provinces` und `graphics` sowie `npm test` ausführen. Die Umstellung muss mit vorhandenen Häusern, Möbelpositionen, Schiffsfarben und Sitzplätzen funktionieren.

## Phase 6 · Öffentliche Räume, Bewohner und Landschaft

| Bereich | Umfang in 0.83.0 | Geprüft mit |
| --- | --- | --- |
| Kronensaal | Thron, Fenster, Teppich, Wappen, Aldren, Siva und Ruen | [Kronensaal](https://eichenwacht.klue.de/ortschaften.html#royal) |
| Betriebe | Bäckerei, Schmiede, Fischhandel, Poststation, Hafenamt, Gasthaus, Kräuterhandel, Zimmerei und Schleiferei, jeweils mit eigenem Personal | [Bäckerei](https://eichenwacht.klue.de/ortschaften.html#shop-baker), Raumtests |
| Bewohner | Mira, Jorik, Nele, Ida, Brann, Tilda, Arvo, Senn, Lene, Alrik, Kuno, Hanne, Oda, Tamo, Pera und Vale sowie Hof, Wache, Bauer und Ladenteams | [30 Kostüme und Gesprächsgesten](../client/residents3d.js) auf den Skeletten der Spieler |
| Landschaft | Neun Baumformen, zehn Kräuter, vier Erzvarianten vor und nach Abbau, Frachtkisten, Schatz- und Beutetruhe. Brunnen ohne schwebenden Kristall | Geometrietests und [Erzvorschau](https://eichenwacht.klue.de/ortschaften.html#rock) |
| Bestiarium | Alle 48 Einträge verwenden die Spielmodelle. Nur im sichtbaren Ausschnitt laufen Animationen, bei reduzierter Bewegung steht das Bild | Filter, GLB-Wechsel und Bewegung in Chromium |

### Entdeckungen, Landmarken und Nachtlager · 0.84.0

Die [Zuordnung](../client/landmarkModels.js) erfolgt über die Ortsnamen. Die [Tests](../tests/landmarks.test.js) gleichen sie mit den 14 Entdeckungen und allen 15 Landmarken der Spielwelt ab. Zwei Mühlen, Hof und Wachturm verwenden vorhandene Modelle. Von den 25 neuen Ortsmotiven sind 20 texturierte GLB-Dateien. Die fünf übrigen entstehen aus eigener Geometrie mit Stein- und Metalloberflächen.

| Gruppe | Motive |
| --- | --- |
| Entdeckungen | [Sternwarte](https://eichenwacht.klue.de/ortschaften.html#observatory) mit Astrolabium, Glocke im Eis, gläsernes Tor, Walknochen, Haus der Flößer, singende Esche, versunkene Kapelle, Furt der Laternen, Schwarzer Deich, Zöllnerstein, Krähenbrunnen, Sonnenbogen |
| Landmarken | Feuer von Dornhafen, Südwacht, Adlertor, Frosttor, Eisstatue der Nordwacht, Schiffswrack am Südkap, Schrein der alten Eiche, Klippenmonolith |
| Zusammengesetzte Motive | Bärenpfad, Steinkreis, Steinkreis von Silberhang, Sonnenuhr der Steppe, Sumpflaterne von Schilfgrund |
| [Nachtlager](https://eichenwacht.klue.de/ortschaften.html#bivouac) | Eigenes GLB für das Tuch mit Schlafplatz, dazu Steine, Holz, Glut, Flammen und Funken. Der Server bestimmt den Standort. Ohne Platz für die Plane oder an festen Feuerstellen bleibt der Feuerkreis sichtbar. |

### Die Gaststube · 0.85.0

**Live seit 22. Dezember 2026** · [3146704](https://github.com/lweberru/eichenwacht/commit/31467049bc17451b82b0a44a2cd28638f9b5c1a0)

[Die Band und die Gäste in der Ortsgalerie ansehen](https://eichenwacht.klue.de/ortschaften.html#shop-inn). Die Galerie und alle sieben Wirtshäuser im Spiel verwenden dieselben Figuren und denselben Raum.

- [x] [Grundriss](../client/tavern.js) mit Tresen, fünf Tischen, Bühne, Feuerstelle und Lagergut. Die Wege, die Sitzplätze und die Karte verwenden gemeinsame Koordinaten.
- [x] [Schankstube](../client/tavernHall.js) mit geflickten Fenstern, ungleichen Stühlen, alten Netzen, Schiffsrad, Kerzen, Spielkarten und Würfeln. Die Balkendecke verschwindet in der Aufsicht. Das Licht flackert in den einzelnen Sitzgruppen.
- [x] [Band und Gäste](../client/tavernPlayers.js) mit unterschiedlichen Körpermaßen. Die Hände führen Krug, Löffel und Instrumente. Die Band folgt den Takten der Musik und bewegt sich bei stummem Ton weiter.
- [x] [Sitzplatzvergabe und Gespräche](../server/tavern.js) mit 15 freien Plätzen je Gaststube und zwei Geschichten mit je vier Begegnungen.
- [x] **1.0.0** ergänzt an allen Tischen die Auswahl für Hirschwurf. Sechs animierte Würfel zeigen den vom Server bestimmten Wurf. CSS-3D im Spielfenster spart einen weiteren WebGL-Kontext.
- [x] **1.0.0** ergänzt persönliche Begegnungen und Ausstattungsvarianten in der zweiten Hauptgeschichte. Diese Szenen bleiben aus den frei zugänglichen Galerien heraus.
- [ ] Bildrate, Bedienung und Ton auf einem echten iPad in einer vollen Gaststube prüfen.

---

## Kampfeffekte und Vorschau · 1.0.1

- [x] Acht Standardangriffe und 24 Manöver. Pfeile und Bolzen haben dieselbe Spitze am angelegten und fliegenden Modell. Die Salve erzeugt fünf Flugbahnen. Die Spur einer Klinge entsteht aus ihren letzten Positionen zwischen Griff und Spitze.
- [x] 25 Zaubersprüche mit eigenen Farben und Formen. Gruppenzauber behalten den Spruch beim Empfänger. Schutz und Lebensstrom folgen der Figur. Bodenflächen, Wand und Wirbel folgen der Zeit und Ausrichtung des Servers.
- [x] [Waffenübungen](https://eichenwacht.klue.de/angriffe.html) mit beiden Kameras, Zeitlupe und direkter Auswahl über `?zauber=vortex` oder `?waffe=archery&angriff=3`.
- [x] Die zehn Modelle in `client/art/weapons/effects.glb` werden lokal mit `node tools/studio/effects.mjs` erzeugt. Die Formen entstehen aus Profilen, Flächen und Scheitelpunktfarben. Jede Instanz erhält ihre Lage und Größe zur Laufzeit. Shader bewegen die Oberfläche von Feuer und Wirbel. Lichtbahnen werden pro Bild aus den tatsächlichen Flugbahnen erzeugt. Ergänzende Halos, Schutzschalen und Bodensiegel bleiben dynamisch.
- [ ] Bildrate und Lesbarkeit bei überlappenden Gruppen-, Wetter- und Flächenzaubern auf einem echten iPad prüfen.

*Stand vom 23. Dezember 2026 · Wird nach jedem getesteten und eingespielten Baustein abgehakt.*
