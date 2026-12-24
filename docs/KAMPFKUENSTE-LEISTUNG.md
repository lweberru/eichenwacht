# Kampfkunst · Last und Grafik

Stand 24.12.2026 · P08 · [Abnahmekriterien](KAMPFKUENSTE.md#abnahmekriterien)

**Der lokale Server bleibt im definierten Lastfall unter dem 3-ms-Ziel für die zusätzlichen Kampfeffekte.** Bei zehn gleichzeitigen Effekten braucht WebGL drei weitere Zeichenaufrufe. Die Prüfung von Bildpausen und Bildrate auf dem echten iPad Air bleibt offen. Der lokale Chromium-Lauf nutzt Software für die 3D-Ausgabe. Auf Hoch überschritten dort schon ohne Kampfkünste alle gemessenen Bildabstände 100 ms.

## Reproduzieren

Die Werkzeuge laufen aus dem Projektordner. Sie lesen keine Spielstände und benötigen weder Konten noch API-Schlüssel. Für den Vergleich stehen in diesem Lauf die vollständigen Arbeitskopien 1.1.9 und P05 neben dem aktuellen Projekt. Andere Verzeichnisse über `--basis=PFAD` und `--p05=PFAD` angeben. Ohne `--vergleich` genügt der aktuelle Stand.

```sh
node tests/martialLoad.test.js
node tests/martialEffects.test.js
node tools/kampflast.mjs --vergleich --runden=20
node tools/kampflast.mjs --sockets
node tools/kampfleistung.mjs --vergleich --bilder=24
node tools/kampfleistung.mjs --sparsam --bilder=24
```

Der Browserlauf verwendet eine lokale Playwright-Installation mit Chromium. Bei getrennt installiertem Playwright kann `PLAYWRIGHT_MODULE` auf dessen absolute `index.mjs` zeigen. Der Server lauscht nur auf 127.0.0.1 und beendet sich nach dem Messlauf. Der Test blockiert externe Seitenaufrufe. Die Ausgaben sind JSON-Zeilen. Die Zeitwerte in den Tabellen sind Millisekunden. p95 ist der kleinste Wert, den mindestens 95 % der Stichprobe erreichen oder unterschreiten.

Ein separater Test des statischen Exports über HTTP in Chromium auf Sparsam mit zwölf Bildern pro Szene bestätigte, dass alle Dateien geladen werden. Die drei Szenen benötigten null, zwei und drei zusätzliche Zeichenaufrufe und nach dem Abbruch jeweils null. Dieser Kurzlauf prüft den Export. Die Geräteabnahme bleibt offen.

## Server

Node 22.22.1, Linux. Der Rechner führte parallel weitere Prüfungen einschließlich Kampfvergleichen und Browserlast aus. Die Messwerte schließen Wartezeiten durch diese Last ein. Einzelne Spitzen lassen sich deshalb keiner bestimmten Änderung zuordnen.

Je Durchgang kämpfen zehn lokal angemeldete Figuren auf engem Raum gegen vier Orks und einen Häuptling. Alle zehn bekommen im selben Takt eine Aktion über den regulären Nachrichteneingang. Nahkämpfer verwenden N01, N05, N02, N24 und N25, Schützen F07, F11, F05, F17 und F24. Sie beginnen nahe 60/60 bzw. 60/54, ihre Ziele bei 60/62. Hohe Lebenspunkte und verzögerte Gegenangriffe halten alle fünf Messziele vier Sekunden lang verfügbar. Die Probe ermittelt ausdrücklich keine Kampfbalance.

Zwei Durchgänge zum Aufwärmen, danach 20 neue Welten mit je 80 simulierten 50-ms-Takten. Für die Vollmessung laufen Spieltakt und danach für jeden Spieler der Aufbau und die JSON-Kodierung des Zustands. Der Nutzinhalt umfasst weder Transport noch Kompression. Die Ruhemessung hat dieselbe Besetzung ohne Aktionsbefehle. In 1.1.9 gibt es die Kampfschulen noch nicht. P05 und P08 vergleichen die gleichen zehn Aktionen.

| Stand und Modus | Takte | Takt p50 | Takt p95 | Takt max. | Zehn Zustände p95 | Byte je Figur und Takt |
|---|---:|---:|---:|---:|---:|---:|
| 1.1.9 Ruhe | 1.600 | 0,135 | 0,206 | 5,536 | 0,838 | 4.700 |
| P05 Ruhe | 1.600 | 0,138 | 0,203 | 2,918 | 0,791 | 5.564 |
| P05 Kampf | 1.600 | 0,202 | 0,365 | 2,235 | 1,165 | 6.885 |
| P08 Ruhe | 1.600 | 0,136 | 0,201 | 3,025 | 0,789 | 5.579 |
| P08 Kampf | 1.600 | 0,208 | 0,438 | 6,203 | 1,315 | 6.928 |

**Isolierte Gegenprobe.** Dieselbe Besetzung durchläuft zusätzlich nur die neuen Aktionen, Kämpferzustände, Geschosse, Fallen und Felder einschließlich der zehn Effektansichten und ihrer JSON-Kodierung. Alle Beteiligten sind in Sichtweite. Die Figuren haben exakt passende gebundene Vorräte. In diesem Durchgang entfallen Weltfortschritt, allgemeine Gegner-KI, Transport und sonstige Felder des Spielzustands. Die Zeiten überlappen mit Arbeit aus der Vollmessung und werden getrennt ausgewiesen.

| Stand | Spitze gleichzeitiger Wirkungen ohne Trefferblitze | p50 | p95 | Maximum | Takte über 3 ms |
|---|---:|---:|---:|---:|---:|
| P05 | 10 | 0,094 | 0,158 | 1,302 | 0/1.600 |
| P08 | 10 | 0,104 | 0,160 | 0,998 | 0/1.600 |

**Zehn WebSocket-Verbindungen auf 127.0.0.1.** Ein weiterer Lauf mit `--sockets` transportierte die Befehle und vollständigen Zustände über zehn lokale Verbindungen. Nach einem Aufwärmdurchgang kamen in drei Durchgängen alle 2.400 Zustände bei den Clients an. Der Taktabstand lag bei p95 53,141 ms. Vom Beginn des Spieltakts bis zur Dekodierung des letzten der zehn Zustände vergingen im Median 3,638 ms, bei p95 9,757 ms und maximal 13,364 ms. Diese Zeit enthält den Spieltakt, alle Zustände, Übertragung und Verarbeitung im selben Prozess. Sie ist getrennt vom 3-ms-Ziel der Kampfeffekte zu bewerten. WLAN und Internet waren nicht beteiligt.

Der Test `tests/martialLoad.test.js` prüft zehn wirkliche Auslösungen, die Effektzahl und die Statistik. Er lässt die Hardwaregeschwindigkeit aus den Bestehensbedingungen heraus. Der gezielte T08-Lauf mit dieser Datei und `martialEffects`, `effects3d`, `tactical_combat`, `blade_balance` und `touchplay` bestand in allen sechs Testdateien.

## WebGL

Chromium 156.0.8078.4 ohne sichtbares Fenster, ANGLE/Vulkan SwiftShader, Geräteskalierung 1. Hoch zeichnet mit 1.180 × 800 Pixeln, Sparsam mit 1.024 × 694 Pixeln. Kamera und Bildausschnitt bleiben fest. Die Szene verwendet fünf animierte Figuren mit Bogen oder Klinge, vier Orks, einen Häuptling, fünf Bäume und fünf Erzvorkommen auf einem ebenen Boden. Figuren und Ausrüstung stammen aus den jeweiligen GLB-Dateien. Die Qualitätsschalter übernehmen Pixeldichte und Kantenglättung des Spiels. Die isolierte Szene verzichtet auf dynamische Schatten, übrige Welt, Netzwerk und Spieloberfläche. Sie prüft ausschließlich die Beiträge aus `martialFX.js`, einschließlich der Pfeile im Feuerregen. Einzelne fliegende Geschosse und deren Treffer werden separat in `tests/martialEffects.test.js` geprüft.

Für jede Szene laufen acht Aufwärmbilder und 24 gemessene Bilder. Die gleichen Posen und Effektphasen werden pro Bildindex gesetzt. Damit bleiben auch bei niedriger Bildrate alle Phasen vergleichbar. Die Piloten sind N03 und F12. Die Mischprobe kombiniert N06, N18, N17, N24, N25, F04, F17, F22, F24 und F25. Die Phasen sind für den Grafikvergleich auf eine gemeinsame Zeitachse gelegt. Die echten Aktionszeiten gelten in der Spielprobe.

| Stand und Szene | Aufrufe max. | Dreiecke max. | FPS | Bildabstand p95 | Abstände über 100 ms | JS-Zeichenzeit p95 |
|---|---:|---:|---:|---:|---:|---:|
| 1.1.9 Hoch, Grundszene | 59 | 379.435 | 0,77 | 1.387,6 | 24/24 | 7,9 |
| P05 Hoch, Grundszene | 59 | 379.435 | 2,96 | 393,6 | 24/24 | 3,2 |
| P05 Hoch, Piloten | 61 | 379.741 | 2,51 | 521,6 | 24/24 | 4,9 |
| P05 Hoch, zehn Effekte | 62 | 382.337 | 2,52 | 478,9 | 24/24 | 3,9 |
| P08 Hoch, Grundszene | 59 | 379.435 | 3,46 | 306,4 | 24/24 | 2,4 |
| P08 Hoch, Piloten | 61 | 379.741 | 1,73 | 978,4 | 24/24 | 3,8 |
| P08 Hoch, zehn Effekte | 62 | 382.365 | 1,76 | 948,3 | 24/24 | 5,4 |
| P08 Sparsam, Grundszene | 59 | 379.435 | 10,84 | 103,4 | 2/24 | 2,2 |
| P08 Sparsam, Piloten | 61 | 379.741 | 8,60 | 131,0 | 23/24 | 2,2 |
| P08 Sparsam, zehn Effekte | 62 | 382.365 | 2,69 | 563,0 | 24/24 | 5,7 |

Der Grafikvergleich nutzt pro Szene den maximalen Zählerstand von `renderer.info.render`. Die Grundszene braucht je nach eingelegtem Pfeil 57 bis 59 Aufrufe. Im ersten Lauf auf Hoch wurde für die zusätzlichen Aufrufe die Differenz der Maxima verwendet. Seit der Korrektur der Auswertung vergleicht das Werkzeug jede Pose mit dem gleichen Bild der Grundszene. Auf Sparsam bestätigte das zwei zusätzliche Aufrufe für die Piloten und drei für zehn Effekte. Gegenüber P05 hat P08 bei zehn Effekten 28 weitere Dreiecke am Maximum und gleich viele Zeichenaufrufe. Beim Leeren der Aktionsliste kehrten alle Aufrufe bereits im nächsten Bild zum Ruhewert zurück. Der Test bricht ab, falls eine Effektgruppe sichtbar bleibt. Zu den beiden neuen Schulen gehört ein gemeinsamer Satz von höchstens drei Instanzgruppen für Ringe, Licht und feste Formen. Die Grenze von 35 weiteren Zeichenaufrufen für zehn gleichzeitige Fähigkeiten wird damit in dieser Szene eingehalten.

Die vier Grafikmodule `view.js`, `realisticHero.js`, `weaponFX.js` und, soweit vorhanden, `martialFX.js` umfassen zusammen 121.522 Byte in 1.1.9, 147.347 Byte in P05 und 154.363 Byte in P08. Davon entfallen zuletzt 24.429 Byte auf `martialFX.js`. Die Zahlen beschreiben unkomprimierten Quelltext.

Die gemessene JS-Zeichenzeit umfasst Aufbau und Übergabe an WebGL. Nur wenn der Browser gültige GPU-Zeitabfragen liefert, gibt das Werkzeug zusätzlich `gpuP95` und `gpuSamples` aus. Hier gab es keine gültige GPU-Stichprobe. Auf Sparsam stieg die Zahl der Bildpausen mit den Effekten deutlich an. Das ist ein Anlass für den direkten Gerätevergleich. Die stark schwankende Bildrate der identischen Grundszene lässt keine belastbare Zuordnung der Ursache zu. Das 100-ms-Kriterium und der Einfluss der Effekte auf echte Hardware bleiben offen.

## Echte Geräteprüfung

- [ ] Modellgeneration, iPadOS, Safari, Akkuzustand und Stromsparmodus festhalten. Andere Anwendungen schließen. Querformat, normale Seitenskalierung und gleichbleibende Helligkeit verwenden.
- [ ] Mit `node tools/kampfleistung.mjs --export=PFAD` ein neues privates Verzeichnis erzeugen und auf das iPad übertragen. Nur diesen Ordner als Wurzel eines lokalen statischen HTTP-Servers auf dem iPad verwenden. Bei installiertem Node auf dem Testgerät genügt alternativ `node tools/kampfleistung.mjs --ipad` und die angezeigte Adresse. Die Loopback-Adresse eines anderen Rechners ist vom iPad aus nicht erreichbar.
- [ ] In Safari auf dem iPad die lokale Startseite öffnen. „Hoch“ wählen, „Probe starten“ antippen und die Seite sichtbar lassen. Jede Szene hat 240 Messbilder. Den Ergebnistext nach dem Lauf kopieren. Dann „Sparsam“ wählen und wiederholen. Pro Stufe dreimal messen, dabei die Reihenfolge wechseln. Auflösung, FPS, p95, Spitzengeometrie, zusätzliche Aufrufe, Bildabstände über 100 ms und verfügbare GPU-Zeitwerte dokumentieren.
- [ ] In der isolierten Spielprobe T02–T05 zusätzlich mit der Leistungsanzeige spielen. Einzelkampf, fünf Gegner und größere Gruppe getrennt erfassen. Gleicher Kamerawinkel, Abstand und Grafikmodus, danach Gegenprobe in der anderen Stufe. Warnringe, Waffen, Schatten und die Nahumgebung bei Schnee, Wald und Nacht prüfen. Bewegung beim Meisterschuss, Zielverlust und Waffenwechsel müssen die Vorbereitung beenden. Nach einem Aussetzer den Wert „Bild“ zusammen mit RTT, Paketabstand, Serverzeit und Takt sichern.
- [ ] Zielwerte mit dem echten Gerät abgleichen. Einzelkampf möglichst 60 FPS, fünf Gegner mindestens 45 FPS, größere Gruppe möglichst mindestens 35 FPS. Wiederholte Bildpausen über 100 ms in identischen Szenen mit und ohne Effekte vergleichen. Bei Abweichungen die Einzelprotokolle aufbewahren und die Freigabe offenlassen.
