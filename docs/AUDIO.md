# Eichenwacht · Musik und Sounddesign

**25. Dezember 2026 · H01 bestätigt · H02 veröffentlicht · H03 live mit 1.3.7 · H04 abgenommen · H05 Geräteabnahme offen · H06 Kampfmusik live mit 1.3.11 · H07 Weltbosse live mit 1.3.12**

## Bühne und Hörraum · 1.3.152

Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) wählst du einen Ort oder eine Musikrichtung. Starte mit dem Pfeil, einer Liedzeile in der Liste oder direkt mit „Refrain“. Die Gesangssprache lässt sich während der Wiedergabe wechseln. Nach dem letzten Lied der Auswahl endet die Wiedergabe.

[stage.js](../client/stage.js) ordnet jeder Liednummer fünf Bühnenrollen zu. Die Figuren und ihre Gesprächsziele bleiben beim Liedwechsel erhalten. [tavernPlayers.js](../client/tavernPlayers.js) wechselt die 3D-Instrumente und steuert Hände, Bogen und Schlagzeugstöcke. Mundbewegungen, Bühnentakt und Text im Hörraum folgen der laufenden Aufnahme. Bei stummgeschalteter Musik verwendet das Spiel für die Instrumente und den Takt die gemeinsame Uhr der Gaststube.

Die Homepage zeigt zunächst ein Bühnenfoto. Erst „3D-Bühne“ lädt den Raum und die Figuren. Die Vorschau läuft mit höchstens 25 Bildern pro Sekunde und pausiert außerhalb des sichtbaren Bereichs. Der Audioplayer funktioniert auch ohne WebGL. Bei einem neuen Mix die Versionsnummer in `innTrack` für Ton und Zeitdatei gemeinsam erhöhen.

## Vier Gesangssprachen und Wasser im Hochland

Die Band spielt 28 ortsgebundene Lieder. Deutsch, Englisch, Französisch und Spanisch teilen sich je Lied Arrangement, Takt, Länge und Strophenfolge. Für jede Fassung gibt es eine eigene CHiAKi-Gesangsspur im fertigen Mix und eigene Mundbewegungen. [Neue Liedtexte](WIRTSHAUS-FR-ES.md). Der Browser lädt nur die aktuelle Fassung. Solostimmen und private Produktionsdateien bleiben außerhalb des Repositories.

Bachläufe und Wasserfälle nutzen die Geräuschkulisse der Spielwelt. Leise Resonanzen und Rauschen blenden bis fünf Meter aus, an Kaskaden bis neun Meter. In Innenräumen und im Untergrund verstummen sie.

## Verhandeln mit der Band · 1.3.63

- Die Schnellwahl bleibt für die vier örtlichen Titel erhalten. Freie Eingaben gelangen über `bandIntent` und `converse` an das Spielmodell. Nur die fragende Sitzung darf die dynamische Antwort vorlesen. Die letzten vier Runden verfallen nach fünf Minuten Inaktivität, beim Schließen oder Verlassen.
- Die KI wählt eine der 28 Aufnahmen und kann nachfragen, ablehnen oder ein Angebot machen. Der Server legt Preise, Frist und Gesangssprache fest. Ein auswärtiges Lied kostet fünf Bier oder 25 Gold, ermäßigt zwei Bier oder zehn Gold. Ein Bier entspricht einem Getreide. Ein Geschenk sperrt weitere Geschenke im selben Haus für 15 Minuten.
- `innShows[station]` speichert neben Start und Index bei Bedarf `guest` als Titelkennung, `sing` als Gesangssprache und `giftUntil` für die Freirunde. Bei einem Gastspiel bezeichnet der Index das folgende lokale Lied. Der Abspieler lädt zu jeder Sprachfassung auch die passenden Mundbewegungen. Die nächste Nummer verwendet wieder die persönliche Sprache.
- Zum Prüfen in Lichtfurt ein fremdes Lied verhandeln, dann die Sprache wechseln und zwei Gäste mit verschiedenen Spielsprachen vergleichen. Auch verspäteten Eintritt, erneute Anmeldung, den ersten regulären Titel danach und persönlichen Titelsprung prüfen.

## Musikwünsche · 1.3.62

- Die Band nennt die vier bestehenden Titel. `client/band.js` enthält den geführten Dialog und die deutschen und englischen Sätze, die `server/voices.js` für die jeweiligen Bühnenstimmen zulässt. Während des Gesprächs bleiben Diktate im Dialog. Whisper erhält im Wirtshaus die vier Titel als Erkennungshilfe.
- `server/tavern.js` bindet das Angebot an die Sitzung und den Raum, Titel und Zahlungsmittel. Erst die Bestätigung innerhalb von 45 Sekunden kostet fünf Gold oder ein Getreide für ein Bier. Während des bezahlten Lieds sind weitere Aufträge gesperrt.
- `db.innShows[station]` speichert nur den letzten Startzeitpunkt und Titelindex. Vor dem ersten Wunsch gilt die bisherige Uhr. Ein neuer Wunsch synchronisiert auch Gäste nach lokalem Weiterschalten. `innMusic` blendet nach dem Laden über und nutzt weiterhin höchstens zwei Wiedergabequellen. Die Bühnenanimation folgt den Zeitmarken der gewählten Sprachfassung.

## Durchlaufende Wirtshausmusik · 1.3.57

Jede Band hat ihre eigene Schleife aus vier Liedern. Das Spiel berechnet Titel und Position aus dem Zeitstempel des letzten Weltpakets und der seitdem verstrichenen Zeit. Die eigenständige 3D-Vorschau nutzt die Gerätezeit. Ohne Gäste braucht die Band weder Audiostream noch Server-Timer. Ein Neustart ändert das Programm nicht.

- `innPosition` in [innPrograms.js](../client/innPrograms.js) verwendet die Dauer in Sekunden. Bei Austausch eines Lieds beide Sprachfassungen samt Zeitdateien und Dauer gemeinsam prüfen. Gesang und Bewegung folgen der tatsächlichen Abspielposition.
- Beim Eintritt, nach dem Laden, nach Unterbrechungen und bei Sprachwechsel wird die laufende Passage gewählt. Alle fünf Sekunden prüft der Spielclient auf einen Titelwechsel oder mehr als 1,5 Sekunden Abweichung. Das fängt auch eine verspätete Weltzeit nach dem Aufwecken eines Tablets ab.
- **Nächstes Stück** startet für diesen Gast das nächste Lied von vorn. Bis zum nächsten Musikwunsch oder zum Verlassen bleibt die Folge persönlich. Beim nächsten Eintritt gilt wieder die gemeinsame Uhr. Der Hörraum behält die freie Titelauswahl.
- Geprüft mit den 56 Zeitdateien und in Chromium mit echten MP3s in beiden Sprachen an sieben Orten. Zwei zeitversetzte Einstiege in Lichtfurt, Sprachauswahl, persönlicher Wechsel, leere Gaststube, Hintergrundpause und Schleifenwechsel geprüft. Ein Hörtest auf dem iPad Air bleibt offen.

## Spezialangriffe · 1.3.16

Pro Waffe haben die drei Spezialangriffe einen eigenen Klang. [Sternlanze](https://eichenwacht.klue.de/angriffe.html?waffe=magic&angriff=1), [Eisblüte](https://eichenwacht.klue.de/angriffe.html?waffe=magic&angriff=2) und [Supernova](https://eichenwacht.klue.de/angriffe.html?waffe=magic&angriff=3) lassen sich über **Mit Ton** in Echtzeit vergleichen. Die Übung spielt einmal am Standort der Figur. Für Fernschüsse meldet erst der Spielserver einen Treffer. Bei deaktiviertem Raumklang bleibt im Spiel der bisherige Klang aktiv.

- `python3 tools/audio/techniques.py` aus dem Projektstamm erzeugt mit NumPy und FFmpeg die 24 trockenen Bewegungsgeräusche und ihren Index. Pro Aufnahme 1,2 s, Hauptimpuls bei 440 ms. Die Bank umfasst 424 kB und belegt nach dem Dekodieren bei 48 kHz etwa 5,8 MB.
- `client/foley.js` kombiniert sie mit wechselnden Varianten aus der Kampfbank. Bei Schüssen sitzt der Impuls am Abschuss, im Nahkampf am Kontakt. Die Ebenen einer Aktion teilen sich die räumliche Quelle und das bestehende Stimmenlimit. Fehlende Bänke blockieren den Kampf nicht.
- Chromium und WebKit haben die 24 Mischungen bei 48 kHz gerendert. Auf dem iPad stehen Lautstärke und Unterscheidbarkeit im Kampf noch zur Hörabnahme aus.

## Neue Arrangements · 1.3.65

22 Lieder haben eine neue Begleitung in beiden Sprachen. Die sechs mit „Folk“ markierten Titel behalten ihre Originalfassung. Gesang mit CHiAKi (DiffSinger), Texte, Melodien, Dauer, Takt, Gesangseinsätze und gemeinsame Spieluhr bleiben erhalten. Sieben Orte mit je vier exklusiven Titeln, insgesamt 68 Minuten und 48 Sekunden je Sprache. Der Hörraum nennt die Stile. Im Spiel werden weiterhin nur die jeweils benötigten Dateien geladen.

| Ort | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Lichtfurt | Folk | Bluegrass | Stride-Walzer | Klavierpop |
| Frostwacht | Folk | Hardrock | Jazzwalzer mit Vibraphon | Dream Pop |
| Dornhafen | Keltischer Folkrock | Countrywalzer | Folk | Kneipenswing |
| Goldhain | Folk | Akustikpop | Rockabilly | Jazzwalzer |
| Falkenfels | Folk | Country | Blues | Folk-Punk |
| Weidenbrück | Americana | Swing | Trip-Hop | Funkrock |
| Hochquell | Folk | Synthpop | Honky-Tonk | Rockballade |

Abgemischte MP3s und aktualisierte Pegel in den Begleitdateien. Die neuen Aufnahmen liegen zwischen −17,1 und −17,0 LUFS, höchste Spitze −2,1 dBTP. Keine isolierten Stimmspuren im Projekt. Die Musikeranimation nutzt unverändert die Takte und Silbenzeiten. Die sichtbaren Instrumente der Band bleiben gleich.

## Die sieben Schänken · 1.3.152

**Gesang mit CHiAKi (DiffSinger)**. Die 28 Lieder dauern je Sprache zusammen 67:22 Minuten. 26 Stücke wurden neu komponiert. „Der siebte Krug“ und „Ruf der weißen Eule“ behalten die deutschen und englischen Aufnahmen. Alle 28 haben neue französische und spanische Gesangsfassungen. In Frostwacht spielt die Band als zweites Lied „Der Berg schlägt zurück“.

| Wirtshaus | Dauer | Titel in Spielreihenfolge |
| --- | ---: | --- |
| Lichtfurt · Zum stillen Hirsch | 8:47 | Der siebte Krug / The Seventh Mug (2:02)<br>Die Mühle lacht / The Miller's Reel (2:18)<br>Fünf Augen aus Holz / Five Wooden Eyes (2:01)<br>Unter der Brücke / Under the Bridge (2:26) |
| Frostwacht · Zur weißen Eule | 8:48 | Ruf der weißen Eule / White Owl Calling (2:23)<br>Der Berg schlägt zurück / The Mountain Hits Back (2:00)<br>Äpfel im Eis / Apples on Ice (2:02)<br>Nordlicht über Glas / A Ribbon in the Sky (2:23) |
| Dornhafen · Zum goldenen Anker | 9:08 | Salz auf dem Ärmel / Salt on My Sleeve (2:10)<br>Der König der Möwen / King of the Gulls (2:03)<br>In der Tiefe schlägt die Uhr / The Bell Below (2:48)<br>Das Fass mit den Beinen / A Barrel on the Run (2:07) |
| Goldhain · Zum Kronenkelch | 10:01 | Der Imker und die Krone / Honey for a Crown (2:05)<br>Rosen vor dem Tor / Roses at the Gate (2:50)<br>Des Bäckers List / The Baker's Bargain (2:11)<br>Wenn die Kerzen kürzer sind / When the Candles Burn Low (2:55) |
| Falkenfels · Zur Falkenfeder | 9:40 | Feder im Wind / Feather on the Wind (2:11)<br>Hufschlag am Pass / Hooves on the Pass (2:13)<br>Zwei Schatten am Seil / Two on the Rope (3:13)<br>Pfeif auf den Zoll / Whistle at the Toll (2:03) |
| Weidenbrück · Zum Schilfboot | 11:05 | Der Brückenbauer / Oak and Willow (2:54)<br>Tanz der Frösche / The Frogs' Wedding (2:01)<br>Schilfmeer / The Reed Sea (3:46)<br>Der Wald gibt Antwort / Answer in the Wood (2:24) |
| Hochquell · Zum letzten Licht | 9:53 | Wo die Quelle singt / Where the Spring Sings (2:20)<br>Der letzte Docht / The Last Wick (2:35)<br>Die Ziege auf dem Dach / The Goat on the Roof (2:07)<br>Bis die Pässe offen sind / Till the Pass Is Clear (2:51) |

- [x] [Vier Titel je Ort](../client/innPrograms.js), [Abspieler](../client/innMusic.js), [Mischungen und Zeitmarken](../client/innSongs/) und [Tests](../tests/innMusic.test.js). Der Client lädt pro aktivem Titel einen Stereomix und die passende kleine Zeitdatei. Seit 1.3.57 folgt die Wiedergabe beim Eintreten der gemeinsamen Uhr. Der Wechsel der Spielsprache behält die Position bei. „Nächstes Stück“ springt zum nächsten Lied. Nach dem vierten beginnt die örtliche Folge erneut.
- [x] Die Lautstärke bleibt am Musikregler. Dialoge und Spracherkennung senken die Musik wie bisher. Bei Ladeproblemen stehen die bisherigen Instrumentalprogramme einschließlich der Varianten der Hafenquest bereit. Der Bühnentakt folgt der Wiedergabeposition. Die Sängerin singt je nach Stück mit Schellentrommel oder am Mikrofon, beim Sprechen pausiert die Gesangsgeste.
- [x] Für alle 112 Mischungen sind Gesangseinsätze und Textzeilen hinterlegt. Die Sprachfassungen jedes Titels teilen sich Takt, Länge und Versatz.
- [ ] Auf dem iPad Air Sprachwechsel, Wechsel in den Hintergrund und Rückkehr in eine laufende Darbietung prüfen. Synthetischer Gesang kann insbesondere bei der französischen Aussprache abweichen.

## H01 · So vergleichen wir

1. Für einen schnellen Eindruck `Direktvergleich.mp3` abspielen. Pro Block zuerst zehn Sekunden **A** aus Eichenwacht 1.3.5, anschließend zehn Sekunden **B** aus der neuen Produktion. Die Ausschnitte sind separat auf gleiche Lautheit gebracht.
2. In `Hoerraum.html` eine Szene wählen, abspielen und mit A und B an derselben Zeitposition wechseln. Die Sprungmarken beschreiben den Ablauf von B. Der Hörraum ist eine eigenständige lokale Datei mit acht eingebetteten MP3s. Die beiden Fassungen haben unterschiedliche Kompositionen und Abläufe. Der Vergleich bewertet das Gesamtergebnis. Einen reinen Instrumentenvergleich mit identischer Partitur enthält H02.
3. Am iPad mit normalen Lautsprechern und anschließend mit Kopfhörern hören. In jedem Paar die Lautstärke unverändert lassen. Je Szene A, B, Mischung oder Offen auswählen und eine kurze Notiz hinterlassen. „Feedback anzeigen“ stellt den Text zum Kopieren bereit. Notizen bleiben lokal, soweit der Browser lokalen Speicher zulässt. Nichts wird verschickt.
4. Bei einer Dateivorschau ohne JavaScript die MP3s nutzen. Für die endgültige Klangbeurteilung gibt es auch die ursprünglichen Stereo-WAVs ohne Lautheitsanpassung.

| Start im Kurzvergleich | Szene | A · Referenz aus dem Spiel | B · Entwurf | Worauf achten? |
|---|---|---|---|---|
| 0:00 | Anmeldung | Am Mondbrunnen | Der Eid unter der Eiche · 90 s | Bleibt das Hornmotiv im Ohr? Trägt die Steigerung ab 0:45? |
| 0:20 | Lichtfurt | Frühmarkt in Lichtfurt | Lichtfurt · 60 s | Hat die Flöte genug Raum? Ermüdet der gezupfte Puls beim Wiederholen? |
| 0:40 | Wurzelkönig | Beginn des Kampfprogramms mit Jagd im Farn | Der Wurzelkönig · 90 s | Werden die Stufen bei 0:12, 0:32 und 0:56 deutlich? Wirkt die Auflösung ab 1:18? |
| 1:00 | Drachenhort | Inszenierung mit Schritten, Lindwurm, Feuer und Schwert aus dem Spiel | Geräuschszene · 60 s | Bleiben Atmen, Klinge, Brüllen und Feuerstoß unterscheidbar? Ist der Nachhall zu lang? |

Die vier B-Fassungen entstanden mit Sound. Die Musik ist instrumental, mit orchestralen Klangfarben und im Bossfinale einem chorartigen Klang. Der Drachenhort ist eine zusammenhängende Geräuschszene ohne Musik. Für einen spielbaren Kampf brauchen wir getrennte Ereignisse. Aus dem fertigen Stereomix stehen weder unabhängige Orchestergruppen noch einzeln auslösbare Effekte zur Verfügung.

### Entscheidung des Betreibers

| Szene | Wahl | Unbedingt behalten | Ändern | Gerät |
|---|---|---|---|---|
| Hauptthema | B | Klangrichtung | keine Vorgabe | unbekannt |
| Lichtfurt | B | Klangrichtung | keine Vorgabe | unbekannt |
| Wurzelkönig | B | Klangrichtung | keine Vorgabe | unbekannt |
| Drachenhort | B | Klangrichtung | keine Vorgabe | unbekannt |

- [x] D als musikalische Richtung bestätigt.
- [x] Vier Entwürfe mit zusammen fünf Minuten Spielzeit erstellt und durchgehört.
- [x] Vergleich aus der vorhandenen Instrumentenbank und den Spieleffekten offline gerendert. Keine Aufnahme privater Spielsitzungen.
- [x] Lautheitsabgleich, Sprungmarken, lokales Feedback, Kurzvergleich und Einzeldateien.
- [x] Alle vier Paare in Chromium und WebKit mit simulierten Touch-Eingaben an gleicher Zeitposition umgeschaltet und Notizen nach dem Neuladen geprüft. Alle 13 Musik- und Audiotests bestanden. Die exportierten WAV-Originale stimmen bytegenau mit den Quellen überein.
- [ ] Auf einem physischen iPad Air prüfen, ob Wiedergabe, Umschalten und Notizen in der gewählten Dateiansicht funktionieren.
- [x] Gesamtfreigabe der vier Entwürfe als Produktionsrichtung eingetragen. Keine getrennten Gerätebewertungen gemeldet.
- [x] Der Betreiber wünscht die Produktion nach Variante D für alle vier Szenen.

## Klangbild D

Klassisches Fantasy-Orchester bildet die gemeinsame Sprache. Nordische Klangfarben prägen den Norden. Bei großen Kämpfen steigern wir Rhythmus und Besetzung bis zum cineastischen Höhepunkt. Ruhe und hörbare Umgebung geben diesem Höhepunkt Gewicht. Ein eigenes, wiederkehrendes Eichenwacht-Motiv verbindet Anmeldung, Schloss und Sieg. H02 enthält die bearbeitbare Partitur.

| Schauplatz | Klang und Instrumente |
|---|---|
| Anmeldung, Goldhain, Schloss | Warmes Horn, Streicher und Harfe. Feierliche Fanfaren und Chor für Feste und Audienzen. Platz für Aldrens Stimme. |
| Lichtfurt, Wirtshäuser | Gezupfte Saiten und Holzflöte, in der Schänke bewegtere Tänze passend zur sichtbaren Band. |
| Dornhafen und Schiff | Tanzender Sechserpuls, Fiedel, Holzbläser, Wind, Tauwerk und knarrender Rumpf. |
| Frostwacht und Eisland | Gestrichene Leier, tiefe Streicher, weite Pausen, nordische Vokalfarben. |
| Wald, Moor und Nacht | Einzelne Motivfragmente, Holzbläser, feine Naturgeräusche, längere musikfreie Abschnitte. |
| Orklager | Unregelmäßige Hauttrommeln, raue Hörner, Metall und schwere Schritte. |
| Verliese | Je Verlies eigene Akustik. Urnenhalle mit Steinreflexionen, Eistiefen mit Rissen im Eis, Drachenhort mit Lava und langen Echos. |
| Weltbosse | Eigene Erkennung je Boss. Rhythmus, Register und Gegenstimmen entwickeln sich mit dem Kampf. |

## H02 · Produktion und Wirtshaus

**Stand 25. Dezember 2026.** Der Betreiber hat das Klangbild aller vier H01-Entwürfe bestätigt. Das Hauptthema bleibt orchestral, ein stärkerer Chor ist vorerst keine Vorgabe. Die H01-Aufnahmen sind die Referenz für die Produktion. Das kompakte Studioarrangement in H02 ist ein Technikversuch.

- [x] Den Hornruf aus dem eigenen H01-Entwurf als bearbeitbare Phrase in D-Dorisch arrangiert. Für „Heimkehr der Wacht“ dieselben Melodienoten mit Flöte, Pauken, Glocken und kurzen Streicherakzenten bei höherem Tempo verwendet.
- [x] A und B mit identischer Partitur, 80 Vierteln pro Minute und denselben Anschlagstärken gerendert. Zufällige Abweichungen im Spiel für diese Messung abgeschaltet. Beide Fassungen nutzen die VSCO-CE-Instrumente aus [dem Quellenverzeichnis](../THIRD_PARTY.md#instrumente-und-musik), Revision `440300901dfe9275fd84e0b7763af1f8443ae62e`, CC0. A nutzt die komprimierte Monobank mit Spielhall, B die lokalen Ausgangsdateien mit eigenen Hüllkurven, Panorama und Stereohall. Der Vergleich umfasst die gesamte Wiedergabekette. Die Spielbank ließ sich bytegleich neu bauen.
- [x] [Partitur](../tools/audio/score.mjs), [MIDI-Dateien](../tools/audio/midi), Instrumentenkarte und [Mischung](../tools/audio/mix.json) versioniert. Die vier Mixwerte sind Pegel in dB, Panorama, Anschwell- und Ausklangzeit in Sekunden. [Offline-Sampler](../tools/audio/render.py) liest die benötigten SFZ-Regionen der eigenen Exporte. REAPER ist auf dem Arbeitsrechner nicht installiert. Als optionale Schnittstelle dienen MIDI und WAV. Ein Import in REAPER wurde nicht praktisch geprüft.
- [x] Einen Zinnkrug auf Holz lokal auf der A100 mit dem [CUDA-Modell](../tools/audio/tankard.cu) und separat mit Sound produziert. Die GPU erzeugt reproduzierbare Varianten mit einstellbaren Resonanzen. Der externe Versuch klingt kürzer und holziger. Für einen einzelnen Schlag genügt eine Offline-Berechnung. Im Browser wird keine GPU-Synthese benötigt.
- [x] Produktionsdaten mit SHA-256 privat im Arbeitsbereich abgelegt. Die eigenen Noten, Text und Programme gehören zum Projekt. H01 und der externe Effekt sind KI-Entwürfe. Die vier ausgewählten H01-Mischungen und die Herkunft der Gesangsstimme sind im Quellenverzeichnis erfasst. Keine Aufnahme, Stimmkopie, private Studioadresse oder Zugangsdaten ins Repo.
- [ ] H02-Klangvergleich besprechen. Vor der Übernahme Pegel auf kleinen Lautsprechern, Gesangsspur und gewünschte Chorintensität klären. Der Gerätetest auf dem iPad Air ist offen.

### Hörvergleich H02

| Zeit | Fassung | Messung im Vergleich |
|---|---|---|
| 0:00 | A · Spielbank | −20,00 LUFS |
| 0:20 | B · lokales Orchester | −19,99 LUFS |
| 0:40 | Siegesfassung | −20,00 LUFS |
| 0:56 | Krug · CUDA | −24,95 LUFS |
| 0:58 | Krug · Sound | −25,02 LUFS |

### Vorstudie zum Wirtshauslied „Der siebte Krug“

Das Lied knüpft an Elva Sturm und „Ein Licht für die Heimkehr“ an. Ihr Vater ist auf der Morgenstern ausgelaufen. Das silberne Segel und die Laterne über der Bühne verbinden die Verse mit der Geschichte. Der Ausgang der Quest bleibt offen. Die Schänke „Zum stillen Hirsch“ in Lichtfurt ist die erste Spielstätte.

| Strophe 1 | Refrain | Strophe 2 |
|---|---|---|
| Silbern war der Segelsaum, | Leuchte, kleines Fensterlicht, | Sechs am Tisch im Stillen Hirsch, |
| blau die offne See. | weit ins Land hinein. | sieben Krüge voll. |
| Hoch am Mast ein grüner Zweig, | Findet er den Heimweg nicht, | Frag mich nicht, für wen der Krug |
| hier im Tal schon Schnee. | sollst du Leitstern sein. | drüben warten soll. |

- [x] Alle sieben Bühnen von drei auf fünf Musiker erweitert. Laute, Trommel und Flöte erhalten Gesellschaft von Fiedler und Sängerin mit Schellentrommel. Neue Dialoge und Armbewegungen am bestehenden Musiktakt. Originale Gastkennungen, Hinweisgeber, Sprecher und 15 freie Plätze je Haus bleiben erhalten. Die Sängerin begleitet derzeit rhythmisch. In der Spielwelt läuft weiterhin die bisherige Titelauswahl.
- [x] 36 Takte in 6/8 mit 72 punktierten Vierteln pro Minute. Vier Takte Vorspiel, dann Strophe 1, Refrain, Strophe 2, Refrain zu je acht Takten. Die Gesangsstimme umfasst C4 bis C5. Eine Silbe je Note. Aus der Partitur entstehen MIDI mit separater Gesangsspur, MusicXML zum Ausdrucken und eine Tabelle mit 96 Silben und Zeitmarken. Harfe und Conga dienen in der Arbeitsmischung als Platzhalter für Laute und Handtrommel.
- [x] Offline-Liedblatt mit stummer Silbenprobe, Sprung zu jeder Zeit und gemeinsamer Wiedergabe einer lokalen Gesangsaufnahme mit der Band. Eine einzige Web-Audio-Uhr steuert Start, Pause, Wiedereinstieg und Text. Das Blatt lädt keine Daten hoch.
- [x] **Variante B am 25. Dezember 2026 gewählt.** Nur für das Wirtshaus wird eine kostenlose, lokal ausführbare Gesangsstimme erprobt. Eine eigene Lizenz der Stimme ist zulässig. Dateien der Stimmbibliothek und Rohspuren bleiben außerhalb von Git und Spielclient. Kein kostenpflichtiger Dienst und keine Änderung der bisherigen Musik.
- [x] **Vorbereitung der Stimmprobe.** Der Export liefert zusätzlich `refrain.json`, `refrain.mid`, `refrain.tsv` und je eine reine Melodiespur mit Text als `refrain-gesang.mid` und `krug-gesang.mid`. Für die Probe dienen vier Begleittakte ohne Gesang und der erste Refrain aus Takt 13 bis 20. Die 24 Silben und die Tonhöhen C4 bis C5 bleiben erhalten. Die Testspur beginnt bei 0 s, der erste Gesang bei 6,67 s. 20 s trockene Stimme, 2 s zusätzlicher Nachhall im Mix. Der volle Titel hat 60 s plus Ausklang.
- [x] **Theresa geprüft.** [Vintage German b.2.2 von zimtroeschen](https://germancvcv.weebly.com/voicebanks.html). Originalarchiv mit 1.198.326.206 Bytes und SHA-256 `19f79db38923e4bbdb17dfae421f0f896ef07c13d9118483e16b85f0cf596208` verifiziert. Maßgeblich ist `ReadMe.txt`, Terms of Use 1–7. Eigene nichtkommerzielle Lieder sind mit Nennung von Theresa erlaubt. Credit „Gesang mit Theresa – Vintage German, Stimme von zimtroeschen“. Vor kommerzieller Verwendung Kontakt aufnehmen und Projekt beschreiben. Bibliothek und geänderte Fassungen nur mit ausdrücklicher Erlaubnis weitergeben. Vor einer offenen Weiterlizenzierung des Mixes in Forks den Umfang klären.
- [x] **CHiAKi geprüft.** [CHiAKi v1.8.3 und Nutzungsbedingungen](https://chiaki.ch/en/character/chiaki), mitgelieferte `Singers/Chiaki/terms.txt` im [CLI-Paket v1.4.0](https://github.com/chiakich/OpenUtau-chiaki/releases/tag/v1.4.0). Eigene Lieder inklusive Spielmusik und Werbung auch kommerziell kostenfrei. Bei Veröffentlichung die Singstimme nennen, etwa „Gesang mit CHiAKi (DiffSinger)“. Keine eigenständige Weitergabe der Bibliothek. Für das Einbetten des Modells gelten weitere Bedingungen. Für die Schänken ist nur der Mix vorgesehen.
- [x] **Privater Stimmenvergleich am 25. Dezember 2026.** `H02/Stimmenvergleich.html` bietet vier Refrains mit gleichbleibender Studioband, 24 Gesangsnoten und je 22 s bei −14,9 LUFS. In `work/h02/vocal/theresa` liegen die mit WORLD gerenderten Varianten A (Normal, sing2.py mit leerem TINT) und B (Normal mit Dark bei „hinein“ und „Leitstern“, sing.py). In `work/h02/vocal/chiaki` liegen die angepassten DiffSinger-Projekte `fifth.ustx` und `english.ustx` mit eigenen Lautangaben für Deutsch und einer singbaren englischen Textfassung. WAV und MP3 auf Pegel und Länge geprüft. Wechsel und Zeilensprünge mit Touch in Chromium und WebKit getestet. Originalstimmen, Modelle, Arbeitsdateien und Hörproben bleiben privat.
- [x] **Auswahl am 25. Dezember 2026.** CHiAKi für beide Sprachen. Die Refrain-Aufnahmen der Hörprobe bleiben in den zwei langen Fassungen erhalten. Die Dialogstimme der Figur bleibt unabhängig. Aktueller Stand im Abschnitt „Die sieben Schänken“.

### H02 erneut produzieren

Im Arbeitsbereich liegen die privaten Ergebnisse unter `H02/` und `work/h02/takes/`. Die Prüfsummen der Instrumente stehen in den jeweiligen `sources.json`, die der Hörprobe in `H02.json`. Für die Reproduktion Node 22, Playwright mit Chromium, Python mit NumPy und Miniaudio wie in `tools/orchestra.py`, FFmpeg und den lokalen VSCO-Bestand verwenden. Neue leere Ausgabeordner wählen. Die MIDI-Exporte nach Partituränderungen mit `tools/audio/midi/` abgleichen.

```sh
d=.private/audio/h02
node tools/audio/export.mjs "$d"
node tools/audio-reference.mjs "$d" score "$d/eid.json"
for part in eid sieg krug
do
  python3 tools/audio/render.py "$d/$part.json" "$VSCO"
done
node tools/audio/rehearsal.mjs "$BUEHNENFOTO" "$d/krug.studio/backing.wav" "$d/Liedblatt.html"
python3 tools/audio/compare.py "$d" "$KRUG_CUDA" "$KRUG_SOUND" "$d/vergleich"
# Separate Stimmprobe mit 20 s trockener Gesangsspur ab Takt eins
python3 tools/audio/render.py "$d/refrain.json" "$VSCO" --vocal "$REFRAIN"
# Erst nach der Gesangsaufnahme
python3 tools/audio/render.py "$d/krug.json" "$VSCO" --vocal "$GESANG"
```

Der kurze GPU-Effekt entsteht gemäß Kommentar in `tankard.cu` als Mono-Rohdaten. Mit `ffmpeg -f s16le -ar 48000 -ac 1 -i knock.s16le krug.wav` in WAV umwandeln. Für die Quellen der Vergleichsaufnahme dieselben privaten Takes behalten. Technische Abnahme mit 1.172 Spieltests einschließlich Handbuchprüfung, isolierter 3D-Ansicht und Liedblatt in Chromium und WebKit. Impulse dienten ausschließlich zum Test des Imports. Die Mischsoftware verwirft Stille, fehlende Zeilen, falsche Länge, übersteuerte Spitzen und lauten Einsatz im Vorspiel. Tonhöhe, Text und Interpretation müssen nach Gehör bewertet werden.

## H03 · Spielbarer Wurzelkönig und Hörraum

[Hörraum öffnen](https://eichenwacht.klue.de/#hoerraum) · [English](https://eichenwacht.klue.de/?lang=en#hoerraum). Beide Sprachfassungen am 25. Dezember nach dem Update in Chromium und WebKit geprüft.

- [x] [Anmeldung](../client/gate.js) und [Figurenwahl](../client/innMusic.js) teilen einen Stream. Die H01-Aufnahmen „Der Eid unter der Eiche“ (90 s), „Lichtfurt“ (60 s) und „Der Wurzelkönig“ (90 s) wechseln automatisch oder per Knopf. Die bisherige Instrumentenbank bleibt bei fehlendem Stream verfügbar.
- [x] [Hörraum](../client/listening.js) unter `/#hoerraum` auf Deutsch und Englisch, mit zusätzlicher Drachenhort-Szene. Alle 28 Wirtshauslieder stehen in beiden Sprachen zur Verfügung. Beim Wechsel der Rubrik oder Start des Trailers stoppt der Player. Kein Audioladen beim Seitenaufruf.
- [x] [Partitur](../tools/audio/roots.mjs) und [Export](../tools/audio/root_mix.py) in D-Dorisch, 120 Viertel pro Minute, 4/4-Takt, 24 Takte pro Schleife. Eine Viertelsekunde Überhang und eine gemeinsame Zeitmarke vor dem Einstieg gleichen MP3-Vorlauf aus. Der Nachhall am Schleifenende ist in den Anfang eingemischt. Alle vier Schleifen sind exakt 48 Sekunden lang. Die größte Sprungweite am Schnitt der dekodierten Spuren lag unter 0,003 bei Vollaussteuerung 1.
- [x] [Abspieler](../client/rootMusic.js) für Spiel und Hörraum. Bis 48 m ist die Grundstimmung hörbar. Bis 38 m kommen bei angeschlagenem Boss die Streicher dazu, ab 65 und 30 Prozent Schlagwerk und volle Besetzung. Die Übergänge nutzen die nächste Taktgrenze. Der Sieg folgt der bestätigten Weltbossmeldung. Die zwölf Sekunden lange „Heimkehr der Wacht“ greift den Hornruf wieder auf. Die zusätzliche Warnung vor dem Weltenbeben aller Weltbosse liegt am Effektregler und erklingt sofort. Keine Änderungen an der Simulation.
- [x] [Tests](../tests/rootMusic.test.js) mit vier Figuren und ihren Serverzuständen, zehn Minuten simulierter Audiouhr, Phasensprung, Abbruch, Wiedereinstieg, schneller Sieg und Ladefehler. Hörraum mit simuliertem Touch in Chromium und WebKit, Anmeldung bis zur Figurenwahl mit lokalem Testkonto in Chromium geprüft.
- [ ] Zehn Minuten auf dem echten iPad gegen den Boss spielen. Insbesondere Lautstärke der Warnung, Rückkehr zur Gebietsmusik und Speicher prüfen. Die fünf Aufnahmen laden gemeinsam rund 3,3 MiB. Bei 48 kHz sind es rechnerisch rund 59 MiB dekodierter Audiodaten. Die Daten werden beim Verlassen freigegeben.

Für einen neuen lokalen Export einen leeren Ausgabeordner und die H02-Bibliothek verwenden. Die Skripte benötigen FFmpeg, NumPy und miniaudio.

```sh
mkdir -p "$d"
node tools/audio/roots.mjs "$d"
python3 tools/audio/root_mix.py "$d" "$VSCO" client/rootKing
python3 tools/audio/foley.py client/foley
```

## H04 · Effektbibliothek und Raum · 1.3.8

- [x] [16 Klänge](../tools/audio/foley.py) mit je fünf Varianten. Die ersten acht Hörproben bleiben unverändert. Neu sind Rüstung, Zauberaufladung, Eis, Blitz und Schritte auf Holz, Schnee, Gras und Wasser. Im Hörraum lassen sich alle 80 Aufnahmen ohne Anmeldung vergleichen. Wiederholungen eines Geräuschs wählen immer eine andere Variante.
- [x] [Spielton](../client/foley.js) mit getrennten trockenen Aufnahmen und [Raumantwort](../client/acoustics.js). Wind, Sehne und Flug sind vom Einschlag getrennt. Der Schwertkontakt folgt der Kampfanimation. Erst eine positive Treffermeldung löst bei Geschossen das Treffergeräusch aus. Drachen atmen beim Angriff, brüllen bei Alarm und schlagen in Ruhe mit den Flügeln. Eigene Schritte berücksichtigen fünf Untergründe, Brücken, Stege und zeitweise gefrorene Gewässer. Reiten und Klettern behalten ihren eigenen Klang.
- [x] Richtung relativ zur Kamera und Entfernung bis 18 m beim Einsatz. Gelände, nahe Gebäude sowie Wände und für das eigene Team verschlossene Zellentore dämpfen Stimmen und Effekte. Eine gemeinsame Hallantwort pro Raum, sechs akustische Profile. Im Freien bleiben Geräusche trocken. Kein Hall auf Dialogen, Musik oder den Warntönen vor dem Weltenbeben.
- [x] Bis zu 14 räumliche Geräuschgruppen. Jede Gruppe kann mehrere kurze Töne enthalten. Ab zehn Gruppen entfallen entfernte Quellen und Umgebung zuerst. Ausholbewegungen, Treffer an der eigenen Figur, eigene Aktionen und Teammitglieder haben Vorrang. Die Weltenbebenwarnung liegt außerhalb der Begrenzung.
- [x] [Tests](../tests/foley.test.js) zu Richtungswechsel, abgeschlossenen Zellen, Kontaktzeiten, Untergründen, Varianten, Ladelücken und Prioritäten. In Chromium und WebKit mit 60 Angriffen, Kreaturenrufen und Weltenbeben gleichzeitig maximal 14 Gruppen, nach dem Ausklang wieder null. Aufnahmen aus dem Spielmischer als A/B-Vergleich angehört. Den Schrittpegel gesenkt und das Glockenmotiv des Eiszaubers wieder aufgenommen.
- [x] A/B-Hörprobe am 25. Dezember abgenommen. Die separate Prüfung auf Lautsprechern und Kopfhörern folgt in H05. Der private [Vergleich](#h05--integration-geräte-und-freigabe) im Arbeitsbereich liegt unter `H04/Klangvergleich.html` und `H04/Vergleich.mp3`. Die MP3 spielt den bisherigen Ton 18 Sekunden, nach einer Sekunde Pause folgt die neue Mischung mit denselben Ereignissen. Die Einzeldateien messen −23,3 und −23,2 LUFS.

## Übergänge zwischen Regionen und Kämpfen · 1.3.24

- [x] Kurze Gebietswechsel unter 2,4 Sekunden bleiben ohne Wechsel des regionalen Stücks. Nach Gefechten hält `musicTransition` die Kampfmusik noch bis zu 2,5 Sekunden.
- [x] `client/innMusic.js` verwendet höchstens zwei Medienelemente für die Überblendung. Das bisherige Stück läuft während des Ladens weiter. Beim Start des neuen Stücks blenden beide auf derselben Audiouhr. Dauert das Laden beim Wechsel länger als 1,8 Sekunden, übernimmt vorübergehend das Orchester.
- [x] Chromium und WebKit mit echten Aufnahmen auf überlappende Wiedergabe geprüft. Zusätzlich Tests für langsames Laden, schnelle Wechsel und Freigabe des alten Streams.
- [ ] Hörprüfung auf dem iPad bei Gebietswechsel und mehreren Gegnergruppen.

## Orts- und Landschaftsmusik · 1.3.9

| Aufnahme | Dauer | Einsatz |
|---|---|---|
| Lichtfurt | 60 s | Lichtfurt, Falkenfels und weiterhin im Titelmenü |
| Die Tore von Goldhain | 90 s | Goldhain und große Hallen |
| Unter den alten Eichen | 90 s | Weidenbrück, Wald, offenes Land und Kutsche |
| Segel vor Dornhafen | 90 s | Dornhafen, Hafenanlagen, Küsten und Seereisen |
| Die Wacht am Eispass | 90 s | Frostwacht, Hochquell und Eisland |
| Lichter im Moor | 90 s | Moor sowie Wald und offenes Land bei Nacht |

- [x] Fünf neue instrumentale Aufnahmen in [der Titelliste](../client/recordings.js) mit deutschen und englischen Namen. In der Reihenfolge der Tabelle nach Lichtfurt gelten feste Pegelkorrekturen von +3, +2,9, +2,5, +4,2 und +12,3 dB. Die letzten fünf Sekunden klingen aus. Im MP3-Export −18,4 bis −19,1 LUFS, im ruhigeren Moor −21,9 LUFS. Der höchste gemessene Spitzenpegel liegt bei −1,9 dBTP.
- [x] [Ortsauswahl](../client/music.js) für alle sieben Orte samt Vierteln. [Abspieler](../client/innMusic.js) damals mit einem gemeinsamen Medienelement für Anmeldung, Ortsmusik und Schänken. Beim Wechsel zwischen zwei Themen wartet das Spiel 1,6 Sekunden, blendet dann aus und wechselt ab 2,4 Sekunden. Bei einer Rückkehr nimmt es die gespeicherte Position wieder auf. Kampf, Wirtshaus und Verlies warten nicht auf diese Frist.
- [x] Aufnahme und [arrangiertes Stück](../client/orchestra.js) wechseln sich ab. Bei Ladeproblemen übernimmt das lokale Programm. Wirtshäuser, Boss und Verlies behalten eigene Musik. Der Hörraum lädt beim Öffnen noch keine Aufnahmen.
- [ ] Für die Geräteprüfung in Lichtfurt beginnen, die Stadtgrenze kurz queren und wieder umdrehen. Danach in Wald und Moor reisen. Kampf beginnen, zurückkehren, Titel wechseln, Wirtshaus besuchen, Sprache wechseln. Dabei besonders auf Lautstärke und Aussetzer achten.

## H05 · Integration, Geräte und Freigabe

- [x] 1.3.10 ergänzt **O → Ton & Stimme → Schritte & Hufe**. Ein gemeinsamer Tiefpass bei 3,2 kHz und ein Regler vor dem Effektbus wirken auf Aufnahmen und synthetische Geräusche einschließlich Hall. Standardwert 25 % (rund −12 dB Verstärkung). Abschalten und letzter Wert bleiben pro Browser erhalten. Bei stummem Start entfällt der Abruf der Schrittdaten.
- [x] In Chromium mit 48 kHz Gras, Schnee, Stein, Wasser, Holz, Klettern und Hufe jeweils mit und ohne Raumklang gerendert. Bei 25 % etwa ein Viertel der Signalamplitude, bei 0 % alle sieben still. Der Pegel der Bebenwarnung war in allen sechs Durchläufen gleich.

- [x] Seit 1.3.9 im Spiel unter **O → Ton & Stimme → Raumklang** umschaltbar, Einstellung bleibt im Browser erhalten. Das Abschalten wechselt auf die vorhandenen Effekte und gibt die Effektbibliothek frei. Der bisherige Klang springt auch bei langsamen oder fehlgeschlagenen Abrufen ein. Nach 30 Sekunden darf eine fehlgeschlagene Bank erneut laden. Musik, Mikrofon und Dialoge behalten ihre eigenen Regler.
- [x] Die drei kompakten Monodateien für Schritte (124 kB), Kampf (324 kB) und Drachen (317 kB) laden erst mit aktiver Figur und hörbaren Effekten. Drachenaufnahmen laden erst in der Nähe entsprechender Kreaturen. Die langen Hörraumproben sind davon unabhängig. Die Effektdiagnose zeigt aktive und maximale Gruppen sowie den dekodierten Speicher der drei Dateien. Mit allen Gruppen in Chromium bei 48 kHz 11,6 MiB, in WebKit bei 44,1 kHz 10,7 MiB. Diese Werte betreffen ausschließlich die Effektdaten. Test der Touchbedienung und der Anzeige mit hoher Grafikstufe im Chromium-Testkonto.
- [x] In Chromium und WebKit einen Abruf um 3,2 Sekunden verzögert. Vor Eintreffen der Aufnahme war das örtliche Orchester am Mischerausgang messbar. Dann übernahm die Aufnahme. Bei einem fehlenden Titel (HTTP 404) spielte das Orchester des nächsten Ortes. Das prüft den Rückfall, ein lückenloser Höreindruck auf dem Tablet bleibt zu prüfen.
- [x] Direktvergleich mit 1.3.9 bei gleichem Effektpegel und identischer Schrittfolge in Chromium mit Raumklang und 48 kHz. Die mittlere Signalamplitude (RMS) sank auf Schnee um 12,2 dB, auf Gras um 12,5 dB, auf Stein um 12,6 dB und beim Reiten um 12,0 dB.
- [x] Automatischer Tontest in Chromium und WebKit im Entwicklungsstand von 1.3.10. Über zehn Minuten Wurzelkönig mit 300 Gruppen zu 20 Effektanforderungen, 30 Bebenereignissen, zwischenzeitlich stummen Schritten und anschließender Siegesmusik. Höchstens 14 gleichzeitige Effektgruppen. Die Prüfschleife lief alle 100 ms, kein gemessener Abstand über 160 ms. Das ist eine Zeitmessung des Abspielers ohne 3D-Szene.
- [x] 30 Minuten mit der Audioversion aus 1.3.9 in Chromium und WebKit. Ortswechsel, Wirtshausband, je 20 Sprachausgaben, simulierte Mikrofonabsenkung und vier simulierte Hintergrundwechsel. Je ein Streaming-Element, keine Seitenfehler und kein Stillstand der Wiedergabezeit über 20 aufeinanderfolgende Messungen bei abspielbereitem, laufendem Medium. Kurze hörbare Lücken oder Probleme mit einem echten Mikrofon erfasst dieser Test nicht.
- [ ] Vorher und nachher auf dem iPad Air in hoher Grafikstufe messen. Startzeit, Datenmenge, dekodierter Speicher, maximale Bildzeit, hörbare Aussetzer, Unterbrechung durch Hintergrundwechsel, Mikrofon und Gespräche mit NPCs prüfen. Bei schwacher Verbindung ohne Tonlücke zur bisherigen Musik zurückkehren.
- [ ] Hörtest mit mehreren Gegnern, Flächenzaubern und Bosswarnung. Dazu ein ruhiger 30-Minuten-Lauf mit Gebietswechseln, Wirtshausband und Erzählstimme. Ergebnis für Lautsprecher und Kopfhörer getrennt festhalten.
- [x] Nach Hörabnahme mit Regressionstests und aktualisiertem Quellenverzeichnis in 1.3.9 integriert.

Die langfristige Größenordnung von 40 bis 60 Stücken, 2 bis 3 Stunden Musik, 500 bis 1.000 Effektvarianten und 20 bis 30 Klanglandschaften ist eine Planungshilfe.

## H06 · Regionale Kampfmusik · 1.3.11

| Kampfgebiet | Erstes Stück | Zweites Stück |
|---|---|---|
| Offenes Land | Die Dornengarde · 90 s | Überfall an der Furt · 90 s |
| Eisland | Frostspeere · 88 s | Wolfsbanner · 90 s |
| Verliese | Die Gruftwache · 90 s | Aschenschwur · 90 s |

- [x] Die [Titelliste](../client/recordings.js) versorgt Spiel und Hörraum auf Deutsch und Englisch. Sechs KI-generierte Instrumentalstücke mit Sound. Die leisen Abschnitte von „Die Dornengarde“ und „Aschenschwur“ wurden angehoben, die Pause in „Frostspeere“ gekürzt und alle Enden ausgeblendet. Stereo mit 48 kHz, MP3 mit variabler Bitrate, 11,76 MiB insgesamt. Gemessen −19,33 bis −18,76 LUFS und höchstens −3,40 dBTP.
- [x] [Spielton](../client/sound.js) nutzt die bisherigen drei Kampfregionen. [Abspieler](../client/innMusic.js) verwendete damals ein gemeinsames Medienelement, keine zusätzliche dekodierte Musikbank. Erst bei Kampfbeginn lädt das benötigte Stück. Ein Wechsel über die Schneegrenze innerhalb desselben Kampfes lässt es weiterlaufen. Der Wurzelkönig behält Vorrang. Beim Laden seiner Spuren startet kein zusätzlicher Abruf einer Kampfaufnahme.
- [x] Automatischer Wechsel am Stückende, beim nächsten Kampf und über „Nächstes Stück“. Getrennte Abspielpositionen pro Titel im Arbeitsspeicher. Weniger als sechs Sekunden Restzeit führen beim nächsten Einsatz zum Neustart. Keine Änderung an Spielständen. Der Rückfall auf die bisherigen Arrangements ist nach 200 ms Ladefrist oder bei einem Fehler möglich.
- [x] Mit Chromium und WebKit alle sechs Titel einzeln angespielt und den Weg von der Ortsmusik über Kampf, Verlies und Wurzelkönig zurück geprüft. Bei verzögertem Abruf der „Dornengarde“ war „Jagd im Farn“ am Ausgang messbar. Bei HTTP 404 für „Überfall an der Furt“ spielte „Hufschlag“. Der Hörraum lädt beim Öffnen keine MP3s.
- [ ] Geräteprüfung bei hoher Grafikstufe. Mehrere kurze Gefechte, ein längerer Kampf mit Flächenzaubern und eine Bosswarnung auf Lautsprechern und Kopfhörern. Bei Aussetzern die Leistungsanzeige innerhalb von 30 Sekunden festhalten.
- [x] Mehrstufige Musik für die sieben übrigen Gegner in H07.

## H07 · Acht Weltboss-Partituren · 1.3.12

Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) unter **Weltboss** den Gegner und dann die gewünschte Phase wählen. Die Taktangaben verwenden Viertel pro Minute. Die vier Stimmen jedes Gegners laufen mit identischem Schleifenanfang und gleicher Länge.

| Gegner | Kennzeichen | Takt · Tempo | Schleife | Siegesstück |
|---|---|---|---|---|
| Der Wurzelkönig | Tiefe Streicher, Hornruf | 4/4 · 120 | 48 s | Heimkehr der Wacht |
| Rauchnarbe | Galoppierende Streicher und Hörner | 6/8 · 144 | 40 s | Glut über dem Grat |
| Der Eisenschmied | Glocken, Doppelschläge und Gong | 4/4 · 100 | 48 s | Der letzte Hammerschlag |
| Der Torbrecher | Schwerer Marsch mit Cello | 5/4 · 120 | 45 s | Das Tor hält stand |
| Nachtzahn | Flöte, Harfe und gezupfte Streicher | 6/8 · 90 | 48 s | Ende der Finsternis |
| Grimmfaust | Gebrochener Hornruf und kleine Trommel | 7/8 · 126 | 40 s | Das gefallene Banner |
| Frostklaue | Hohe Streicher, Glocken und Harfe | 3/4 · 120 | 48 s | Sonne auf dem Firn |
| Graurücken | Tiefer Celloruf und breite Hornmelodie | 4/4 · 96 | 40 s | Frieden im Tal |

- [x] [Zuordnung](../client/bossScores.js) über den deutschen Bossnamen aus dem Serverzustand. Beim Annähern bis 48 m beginnt das Motiv. Bis 38 m folgen bei Schaden die Begleitung, bei höchstens 65 Prozent Leben das Schlagwerk und bei höchstens 30 Prozent die volle Besetzung. Im Kampf mit anderen Gegnern hat deren Kampfmusik Vorrang vor der reinen Annäherung.
- [x] [Abspieler](../client/rootMusic.js) wechselt am nächsten Takt und startet das Siegesstück nur bei der passenden Weltmeldung. Danach kehrt die Musik der aktuellen Szene zurück. Raumwechsel, Tod und Stummschalten brechen die Wiedergabe ab. Fehler lassen die bisherige Musik verfügbar. Die Warnung vor Weltenbeben bleibt unabhängig.
- [x] Die 35 neuen MP3s belegen rund 21,1 MiB. Bei 48 kHz umfassen die fünf dekodierten Spuren eines Gegners etwa 50 bis 59 MiB. Gemessen nach MP3-Dekodierung mit miniaudio über die vier summierten Stimmen liegen die Spitzen unter 0,56 und der Unterschied der beiden Schnittpunkte pro Spur unter 0,007 bei Vollaussteuerung 1. In der letzten Stufe liegt der Mittelwert (RMS) je Boss zwischen −21,4 und −20,7 dBFS.
- [x] [Tests](../tests/rootMusic.test.js) mit vier Figuren pro Gegner, Taktwechseln, Phasensprüngen, vertauschten Siegesmeldungen und Abbruch beim Laden. In Chromium und WebKit alle acht Begegnungen mit simulierten Bosszuständen und den ausgelieferten MP3s durchgespielt. Beim letzten Sieg die vollständige Rückkehr zur Ortsmusik geprüft. Im Hörraum alle fünf Stufen pro Gegner, englische Anzeige und Touchbedienung bis 375 px Breite geprüft.
- [ ] Auf dem iPad Air einen längeren Kampf mit mehreren Figuren testen. Auf die Warnung vor dem Weltenbeben, Übergänge und mögliche Aussetzer beim Annähern achten.

### Export der sieben neuen Partituren

Mit der freien H02-Instrumentenbibliothek, Python mit NumPy und miniaudio, Node und FFmpeg mit libmp3lame im Repository arbeiten. `VSCO` zeigt auf das lokale Instrumentenverzeichnis. Für den Export ein frisches Arbeitsverzeichnis verwenden. Nur die fertigen MP3s liegen im Client.

```sh
node tools/audio/bosses.mjs .private/audio/h07
python3 tools/audio/root_mix.py .private/audio/h07 "$VSCO" client/bossMusic
```

Der [Export](../tools/audio/root_mix.py) passt den Pegel an die H03-Referenz an, legt den Hall über den Schleifenschnitt und setzt die unhörbar übersprungene Zeitmarke vor den Einstieg. Der Einzelordner-Export des [Wurzelkönigs](../tools/audio/roots.mjs) behält die ursprüngliche Mischung. Für Hörproben die Wiedergabe im Hörraum nutzen, da beim direkten Öffnen einer einzelnen Spur die Zeitmarke hörbar ist.

## Technische Übergabe

Das bestehende System nutzt [music.js](../client/music.js) für die Szenen, [orchestra.js](../client/orchestra.js) für Instrumente, Raum und Taktplanung sowie [sound.js](../client/sound.js) für Effekte, Monster, Mischung und Wiederanlauf. Die 16 Ortsstücke und sechs Kampfstücke bleiben erhalten. Siehe [Quellen](../THIRD_PARTY.md#instrumente-und-musik), [Musiktests](../tests/music.test.js) und [Audiotests](../tests/audio.test.js).

Für einen neuen Vergleich im Repository mit Node 22, Playwright samt Chromium, Python 3 und FFmpeg mit libmp3lame ausführen. Die Verzeichnisse für Referenz und Export müssen neu oder leer sein. Bei separat installiertem Playwright kann `PLAYWRIGHT_MODULE` auf dessen ESM-Einstieg zeigen.

```sh
node tools/audio-reference.mjs .private/audio/ref-01
python3 tools/audio-preview.py .private/audio/quellen-01 .private/audio/ref-01 .private/audio/hoerraum-01
```

Der Quellenordner enthält die privaten Dateien `take1.wav` bis `take4.wav` in Tabellenreihenfolge mit 90, 60, 90 und 60 Sekunden. Die Originale und der Hörraum liegen beim ersten Durchlauf im Arbeitsbereich außerhalb des Repos unter `work/listen/originals` und `Hoerproben`. Nur die vier WAVs werden für den erneuten Export benötigt. Ohne diese Dateien kann ein anderer Rechner nur A selbst erzeugen. Keine neuen Fassungen als Ersatz für die bewerteten Aufnahmen erzeugen.

Der Export kopiert die WAVs unverändert und erzeugt MP3s, eine eigenständige HTML-Datei sowie einen Kurzvergleich als WAV und MP3. Für die eingebetteten Aufnahmen wird pro Datei eine feste Verstärkung berechnet. Musik zielt auf −20 LUFS und die Geräuschszene auf −23,5 LUFS, bei Bedarf mit zusätzlicher Spitzenreserve. Jeder Zehnsekundenausschnitt wird separat gemessen und auf −20 bzw. −22 LUFS gebracht. `Messwerte.json` enthält Lautheit, Spitzen und SHA-256 für Exporte und Zwischenfassungen. Der Hörraum lädt keine externen Ressourcen.
