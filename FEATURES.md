# Eichenwacht · Funktionsstand

**Version 1.3.174 · Live vom 2. Januar 2027** · [Einstieg und Verwaltung](README.md) · [Alle Fertigkeiten und Spielwerte](HANDBUCH.md)

## 1.3.174 · Arena, Frost und Portalstatistik · 2. Januar 2027 · live

- [Kampfakademie](KAMPFAKADEMIE.md) · Automatische Freigabe mit Grund und Countdown. Die Wahl des Platzes bleibt erhalten. Liga und Teamansicht nutzen die passenden Hinweise.
- [Kamerasicht am Arenarand](KAMPFAKADEMIE.md) · In den vier Arenen und auf dem Übungsplatz gibt die Kulisse den Blick zur eigenen oder beobachteten Figur frei. Deckung und Laufwege bleiben unverändert.
- [PvP](ARENA.md) · 4 % mehr Rohschaden, für Waffenschüsse mit Bogen und Armbrust 6 %, für vier starke Magierangriffe 8 %. Heilung unverändert. [Frostlanze](docs/SPEZIALISIERUNGEN.md) friert ab 25 Frostpunkten ein Ziel ein.
- [Portalstatistik](docs/PORTALSTATISTIK.md) · GameBallot und BrowserGamesTop.com werden getrennt von browsergames.top erfasst. MCP 1.12.0 liefert die neuen Tageswerte. Der Besuchertausch bleibt deaktiviert. Freischaltungen und persönlicher Link stehen aus.
- 2.144 Spieltests mit Kamerakorrektur bestanden. In 200 WebGL-Vergleichen am Rand blieb die Sicht auf den Prüfpunkt frei. Alle fünf MCP-Tests bestanden. Browserprobe mit Absteigen, Countdown, festgehaltenem Königshof, Gast-KI und 2 gegen 2. Eishülle und Verlangsamung in der WebGL-Vorführung geprüft. Weltsicherungen vor und nach dem Update mit Prüfsumme und Ladeprobe bestätigt. Alle Konten und Figuren erhalten, Spielstände der Menschen unverändert.

## Gast-KI für Übungsduelle · 1.3.173 · 2. Januar 2027

- [Kampfakademie T10](KAMPFAKADEMIE.md) · Plätze mit temporären Figuren einzeln oder automatisch besetzen. Drei Stärken, neun Wege, beide Seiten, jeder gegen jeden und gemeinsame Runden mit eingeladenen Personen oder Welt-KI. Die Revanche erzeugt frische Gäste.
- Die Aufstellung bleibt nach dem Erstellen der Lobby geöffnet. Nur die Leitung legt Gastplätze fest. Änderungen erfordern eine erneute Zustimmung. Keine zusätzlichen Konten, Welteinträge, Ligapunkte oder dauerhaften Kosten.
- 2.139 Tests bestanden. Alle Formate auf fünf Plätzen in isolierten Kämpfen geprüft. Browserprobe mit Frost-Gast und aufgefülltem 2 vs 2 auch bei 390 Pixel Breite. Spielstart und Neuladen mit veröffentlichtem Gast-KI-Dialog geprüft. Ein physisches iPad wurde nicht getestet.

## [Kampfakademie](KAMPFAKADEMIE.md) · 1.3.172 · 2. Januar 2027

- T01–T09 verbinden die Übungsbahnen bei Lichtfurt, den 3D-Unterricht im Spiel, private Kampfversuche, KI-Sparring, Herausforderungen und Übungsduelle. Einstieg über Krone → Training, Lehrer, Charakter, Zauberbuch und Runenwerkstatt.
- Eigene Werte oder Leihfigur, A/B-Vergleich samt Waffe, Spezialisierung, Schaden, Heilung, Mana und Unterbrechungen. Die letzten beiden Ergebnisse bleiben im Spieltab. Sieben Abzeichen werden pro Figur gespeichert.
- Zwei bis acht Figuren, fünf Plätze, Zuschauer nach dem Ausscheiden und erneute Einladung. Freie KI-Figuren üben gelegentlich auf den öffentlichen Bahnen.
- 2.136 Tests bestanden, davon 14 für die Akademie. Spielstart und Neuladen, 3D-Unterricht auf der Homepage, WebSocket, alle vier Sprachen und drei Ligaformate live geprüft.
- Lokal mit isolierter Welt und Desktop- sowie schmaler Browseransicht geprüft. Offener Praxistest auf einem physischen iPad. Einige ergänzende Erklärungstexte sind noch deutsch.

## Homepage · Kampfaktionen in 3D · 2. Januar 2027 · live

- Vier Reiter erschließen die 33 Zauber, 50 Kampfkünste und 32 Waffenaktionen. Die Punkte eines Weges ändern die angezeigten Boni und die Vorschau. Die Bewegungsauswahl und Direktlinks aus dem Handbuch bleiben erhalten.
- Der Übungsplatz zeigt Angriffe gegen einen Ork, Unterstützung für Verbündete, Zeitlupe, Nahansicht und einmalige Wiedergabe mit Kampfgeräuschen. Die Kamera lässt den Schutzkreis beim Lichtgebet frei.
- Referenzfigur mit Waffenrang 100 und Grundwerten aus Spielversion 1.3.171. Die Vorschau berechnet keinen echten Kampf. Lange Hilfswirkungen werden auszugsweise gezeigt.
- 2.122 Tests bestanden. In Chromium auf der öffentlichen Seite die Tonwiedergabe der Feuerkugel und die mobile Ansicht mit Meisterschuss und Lichtgebet geprüft. Der geöffnete Spieltab blieb ohne Neuladen verbunden.

## Reddit · Spiel 1.3.171 und MCP 1.11.0 · 2. Januar 2027 · live

Unter Statistik → Besucher → Spieleverzeichnisse und Reddit stehen Startseitenaufrufe, Spielseitenaufrufe, neue Konten und Welteintritte. Erkannt werden Reddit-Verweise und utm_source=reddit, auch über /reddit. Nur der direkte Wechsel ins Spiel übergibt die Quelle. Abmeldung verwirft sie. Keine neuen Cookies, keine Zuordnung im Konto und keine Einzelpersonen oder getrennten Beiträge. Der erste Messtag ist unvollständig. Die früheren Startseitenwerte bleiben erhalten.

Dot erhält die vier Tageswerte für berechtigte Leser über homepage_statistik in daily[].values.reddit. Vor Messbeginn bleibt dieses Feld null. Die drei Verzeichnisse in directories bleiben unverändert. 2119 Spieltests, fünf MCP-Tests und 22 ergänzende Sprach- und Webtests bestanden. Reddit-Karte in Chromium in vier Sprachen bei 390, 1024 und 1440 Pixeln geprüft.

## 1.3.170 · Getrennte Homepage und reine Spielserver · 2. Januar 2027 · live

- Eine eigene Spielwelt braucht keine Homepage. [Direktstart und Serverpaket](docs/SERVERBETRIEB.md#welche-startseite-brauchen-meine-spieler).
- Auf der Homepage erklären drei Kampfschulen die Wahl der Waffe und neun Spezialisierungen die eigenen Schwerpunkte. Fertigkeiten stehen allen Figuren offen. Vorschau, Handbuch und Hauptseite lesen Zahlen aus dem Spielkatalog.
- Die offizielle Homepage bekommt eine separate Veröffentlichung mit versionierten Medien, vier Sprachen und Zugriff auf die bisherigen Live-Daten. Spielstände, Kampfwerte und Kontoanmeldung bleiben unverändert.
- Geprüft mit 2.118 erfolgreichen Spieltests und fünf MCP-Tests. Für den anschließenden Webseitenwechsel bestanden alle 24 Seiten- und Sprachtests. Ein offener Chromium-Spieltab blieb bei der Umstellung verbunden. Die Spielkennung änderte sich dabei nicht.

## 1.3.169 · Klassen, Arena und Feuerhände · 2. Januar 2027 · live

- Unter **Klassen** erklärt die Homepage die drei Kampfbücher und alle neun Wege. Mit dem Regler lässt sich eine Mischung aus Frost und Licht ausprobieren. Das Beispiel zeigt die Grundboni für 100 Punkte bei voller Magie und ändert keinen Spielstand.
- **PvP und Arena** zeigt die vier aktuellen Räume mit großen Ansichten, Wegen und Deckung. Die Homepage erklärt die Partnersuche, KI-Teilnahme, Zusage, Rundenzeiten, Wertung, Kronenmarken und den Leihdrachen in vier Sprachen.

- Feuer folgt beiden Handflächen beim Laufen, Zaubern, Reiten und Fliegen. Ab 25 Punkten glimmen die Hände, ab 50 steigen kleine Flammen auf. Bei 75 und 100 nehmen Höhe, Leuchten und Funken zu. Die Enden der Sturmlichtbögen sitzen ebenfalls an den Handflächen.
- [Technik und Grafikstufen](docs/SPEZIALISIERUNGEN.md#feuer-und-sturm-ab-13169). Punkte, Gleichstände und Spielregeln bleiben unverändert.
- Geprüft mit 2.114 bestandenen Tests in `npm test` und auf einer NVIDIA L40S in WebGL 2 mit allen vier Völkern, drei Körpervarianten, mehreren Ausrüstungen und beiden Grafikstufen. Die Feuerhände und Sturmkorrekturen sind visuell freigegeben.
- Mit der Homepage bestanden alle 2.115 Tests und fünf MCP-Tests. Chromium prüfte Deutsch, Englisch, Französisch und Spanisch in fünf Fensterbreiten von 320 bis 1.360 Pixeln. Der Regler funktioniert mit Tastatur und Touch.

## 1.3.168 · Freie Tastenbelegung und Runenzugang · 2. Januar 2027 · live

- **0 → Tastenbelegung** zeigt Fenster, Fähigkeiten, Kampfaktionen, Ausrüstung, Gepäck, Materialien und Rezepte mit Symbolen und eigenen Farben. Beide Profile lassen sich pro Buch unabhängig belegen. Antippen, Ziehen, Tauschen und Leeren funktionieren in derselben Ansicht.
- Gelernte Fähigkeiten lassen sich auf die Favoriten des Buchs ziehen, Aktionen und Gegenstände auf die acht unteren Plätze. Die Favoriten und die gemeinsame untere Leiste bleiben beim Wechsel mit Tab erhalten.
- **X** aktiviert standardmäßig Willenskraft. Eigene Belegungen und Push-to-Talk haben Vorrang. In der Kategorie **Kampf** findest du Willenskraft zum Umlegen.
- Charakteransicht und Rucksack öffnen die Runenwerkstatt für das ausgewählte Ausrüstungsteil mit passender Rune oder Entnahme. Die Änderungen brauchen weiterhin einen Runenschmied und deine Bestätigung.

- Alle 2.112 Spieltests und fünf MCP-Tests bestanden. Der Neustarttest lief nach einem Zeitlimit separat erfolgreich durch. Chromium prüfte Tasten, Leisten, Touch und Werkstatt. Eine Prüfung am echten iPad steht aus.

## 1.3.167 · Neue Beute im Rucksack · 2. Januar 2027 · live

- Das Rucksacksymbol zählt ungesehene Gegenstandsarten. Unter **Rucksack → Neu** steht die jüngste Beute zuerst. **Neu +3** bedeutet drei hinzugekommene Exemplare, die bisherige Mengenanzeige zeigt den Bestand. Die Markierung erscheint auch im Ausrüstungsvorrat.
- Beute aus Kämpfen, Truhen, Teamverteilung und Weltereignissen sowie Gegenstandsbelohnungen aus Aufträgen zählen pro Figur. Gold, bisheriger Besitz, gewöhnliches Sammeln, Handel und das Bergen des eigenen Beutels erzeugen keine neuen Hinweise.
- Erst bewusstes Ansehen, Anlegen, Verbrauch oder Abgabe entfernt den Hinweis. Die gewählten Details bleiben im Reiter offen. Erneute Funde werden wieder markiert, auch nach Abmeldung oder Neustart.
- 2.110 Spieltests und fünf MCP-Tests bestanden. Alle 317 Gegenstandsarten außer Gold ließen sich in der Testwelt einzeln markieren und bestätigen. Chromium prüfte Touch, Maus, Tastatur und die Zähler in vier Sprachen. Kein Test auf einem physischen iPad.

## 1.3.166 · Rückkehr zum Kampf · 2. Januar 2027 · live

- Bei Tod durch einen Weltboss oder einen Gegner eines laufenden Weltereignisses kannst du zwischen dem bisherigen Schutzpunkt und einer Rückkehr nach acht Sekunden am Kampfrand wählen. Beide Gepäckoptionen bleiben gleich. Die Zeit läuft ab dem Tod, auch nach erneutem Anmelden.
- Die KI kann in einen aussichtsreichen Weltbosskampf zurückkehren. Bereits beteiligte Kämpfer und Heiler anderer Teams zählen mit. Fällt die ganze Gruppe und niemand kämpft weiter, bleibt die bisherige Vorsicht bestehen.
- 2.106 Spieltests und fünf MCP-Tests bestanden. In einer isolierten Welt fand die Platzsuche für 360 Bosspositionen auf allen zehn Lichtungen und 240 Todesorte bei Orküberfällen einen Rückweg. Der Dialog wurde mit Touch in Chromium in vier Sprachen bis hinunter zu 342 Pixeln Breite geprüft. Die Einschätzung der Siegchancen ist ein erster Richtwert für die Praxis.

## 1.3.165 · Freie Kampfplätze für Weltbosse · 2. Januar 2027 · live

- Für alle acht Weltbosse wählt der Server beim automatischen und manuellen Start eine passende der zehn Lichtungen. Er berücksichtigt bestehende Häuser, anwesende Spieler, aktive Jagden und Ereigniswege.
- Auf jeder Lichtung sind 48 m Durchmesser frei von Baumstämmen und Erzfelsen. Sechs 5 m breite Durchgänge führen bis 38 m nach außen. Im aktiven Revier bleibt der Hausbau vorübergehend gesperrt. Bestehende Jagden behalten ihren Standort.
- **Prüfstand** · 2.099 Spieltests und fünf MCP-Tests bestanden. Bei 800 simulierten Starts kamen alle zehn Plätze zum Einsatz. Pro Platz wurden 72 Schussrichtungen, sechs Fluchtwege und das Gelände im Meterraster geprüft. Eine Gruppenprobe im laufenden Spiel steht noch aus.

## 1.3.164 · Freie Kamera, Spezialisierungen und Siege · 2. Januar 2027 · live

- Bleib außerhalb des Kampfes stehen und drehe die Kamera mit Maus, Pfeiltasten oder Finger bis vor deine Figur. Beim ersten Angriff aus dem Stand übernimmt die Figur die Blickrichtung. Im Kampf bleibt die bisherige Steuerung erhalten.
- [Alle neun Spezialisierungen](docs/SPEZIALISIERUNGEN.md#sichtbare-spezialisierungen-ab-13164) zeigen ab 25 Punkten ein eigenes 3D-Zeichen bei Menschen und KI. Bei Gleichstand mischen sich die Zeichen. Die Darstellung berücksichtigt Entfernung, Tarnung und Grafikstufe.
- Nach einem Sieg über einen Weltboss oder bei einem Weltereignis zeigt ein kleines Fenster für fünf Sekunden die eigenen Funde, Schaden, erlittenen Schaden, Heilung von Mitstreitern und bei Bedarf erledigte Ziele. Bis zu fünf Namen, zuerst die eigene Figur und ihr Team. Weitere Mitwirkende werden gezählt.
- **Prüfstand** · 2.097 Spieltests und fünf MCP-Tests bestanden. Lokale Browserproben mit zehn 3D-Figuren, vier Sprachen, schmaler Anzeige, Zeitablauf und Angriff nach einer halben Kameradrehung. Die Bildrate auf einem echten iPad bleibt offen.

## 1.3.163 · Jäger gegen Magier · 2. Januar 2027 · live

- Jägerschüsse aus dem Buch gehen in Duell und Liga gegen Zauberstäbe mit 75 % statt 71 % in die Schadensrechnung ein. Der Faktor gegen andere Waffen und im offenen PvP bleibt gleich.
- Fallensteller erhalten den Bonus für direkte Folgeschüsse auch dann, wenn ihr eigener Giftpfeil wirkt. Das gilt ebenfalls gegen Monster. Gift und Fallen lösen den Bonus zusammen nur einmal pro Treffer aus. Die KI setzt gegen Magier häufiger Giftpfeil und Krähenfüße ein und bevorzugt bei einer Heilung weiterhin den Konter.
- In je 240 KI-Duellen gegen Magier stiegen die Jägersiege auf Rang 75 von 39 auf 99, auf Rang 100 von 84 auf 138. Auf Rang 100 liegt der Jäger vorn. Die Stärke im menschlichen Spiel und im Team bleibt zu beobachten.
- **Prüfstand** · 2.090 Spieltests und fünf MCP-Tests bestanden. [Auswertung und Startwerte](docs/SPEZIALISIERUNGEN.md#wie-stark-ändert-sich-der-jäger).

## 1.3.163 · Wirkung der neun Spezialisierungen · 2. Januar 2027 · live

- Unter **Stern → Spezialisierung** lassen sich aktive Boni und Entwurf vergleichen. Im Buch stehen die laufenden Vorteile bei den jeweiligen Aktionen. Die Zuordnung gilt für Spieler und KI.
- 60 Punkte Frost und 40 Punkte Licht geben 18 % mehr Frostschaden und 12 % mehr Lichtheilung und Lichtlanzenschaden. Alle neun Wege skalieren mit jedem Fünferschritt. Bei Verteidigung sind bis zu 25 % mehr Leben und 16 % Schutz möglich. Scharfschützen profitieren zusätzlich von Distanz, Tarnung und Markierung, Fallensteller von kontrollierten Zielen. [Werte und Grenzen](docs/SPEZIALISIERUNGEN.md#laufende-boni-ab-13163).
- **Prüfstand** · 2.087 Spieltests und fünf MCP-Tests bestanden. Die Vorschau der neun Wege wurde in vier Sprachen geprüft.
- Vor der Jägeranpassung wurden mit festen Spezialisierungen je 360 KI-Duelle auf Rang 75 und 100 simuliert. Auf Rang 75 gewannen Magier 64 von 80 Duellen gegen Jäger, auf Rang 100 noch 47 von 80. Die Werte hängen von Ausrüstung, KI und Aufstellung ab. In diesen Durchläufen ist der Fallensteller der schwächste Weg.

## 1.3.163 · Mana und Ausdauer im Dauerkampf · 2. Januar 2027 · live

- Der Manavorrat steigt vor Rundung um 25 %. Ohne Ausrüstung reichen die Grundwerte von 125 bis 313 Mana. Die automatische Erholung läuft auch im Kampf. Bei Intelligenz und Meditation 75 steigt sie von 4,91 auf 8,03 Mana pro Sekunde.
- Meditation stellt sofort 30–40 % des Vorrats wieder her. Nach 2,4 Sekunden ist die nächste Aktion möglich, nach 40 Sekunden eine weitere Meditation. Die Restzeit erscheint im Skills-Menü und auf der Schnellleiste. Die KI berücksichtigt dieselbe Sperre.
- Normale Angriffe kosten mit Rapier und Fäusten 3 Ausdauer, mit der Klinge 4,5. Bogen und Armbrust bleiben bei 5. Die Kosten für Spezialangriffe bleiben erhalten. Musik gibt jeder Figur höchstens alle 15 Sekunden Ausdauer, auch wenn mehrere Musiker spielen.
- Im dreiminütigen Test mit Beta-Ausrüstung auf Rang 75 gelangen 258 statt 212 Stabangriffe ohne Meditation. Auch mit einer Feuerkugel bei jeder sechsten Aktion reichte das Mana durchgehend. Eine schnelle Folge teurer Zauber brauchte die Reserve nach rund neun Sekunden.
- **Prüfstand** · 2.083 Spieltests und fünf MCP-Tests bestanden. Dazu 288 KI-Duelle vor und 288 nach der Änderung.
- **Offen bleibt das Duell gegen Jäger.** In jeweils 96 simulierten Duellen je Klassenpaar über alle vier Arenen stiegen die Magiersiege gegen Jäger von 45 auf 78. Gegen Krieger sank die Zahl von 60 auf 56. Jäger gewannen gegen Krieger 49 statt 41 Duelle. Die Ergebnisse gelten für die getesteten KI-Taktiken auf Rang 75.

## 1.3.162 · Lichtgebet und vier Arenakulissen · 2. Januar 2027 · live

- Im Zauberbuch erklären 33 Einträge zuerst Ziel und Wirkung. Danach folgen die Werte der eigenen Figur. Das gilt für Deutsch, Englisch, Französisch und Spanisch.
- **Chor des Lebens** heilt einmalig bis 36 m. **Lichtgebet** ersetzt Quellsegen auf derselben Taste und wirkt auch allein. Nach der Vorbereitung folgt die goldene Glocke zehn Sekunden lang. Bis 14 m erhalten Verbündete 25 % Schutz und bis zu elf Heilwellen. Der erste Impuls kommt sofort. Der Zauber kostet 20 Mana, hat 120 Sekunden Abklingzeit und füllt keine Ausdauer auf. In der Liga zählt nur die eigene Seite.
- **Eisregen** zeigt wandernde Wellen und Einschläge, **Eisfläche** eine aufgerissene Eisdecke. Die Eishülle macht eine zusätzliche Bewegungsblockade sichtbar. Die Frostzauber erhalten keine weitere Betäubung.
- Die vier [Arenen](ARENA.md#gestaltung-ab-13162) haben eigene Bodenmuster, Materialien und Kulissen. Laufwege, Hindernisse und Deckung bleiben unverändert.
- Geprüft mit 2.079 Spieltests und fünf MCP-Tests. Chromium zeigte alle vier Räume und die Zaubereffekte ohne WebGL-Fehler. Bei 340 und 450 Pixeln Breite passten alle 33 Zaubereinträge in vier Sprachen. Die Leistung auf dem iPad und das Balancing im Livebetrieb sind noch offen. Im Live-Client wurden die vier Raummodelle und die Werte des Lichtgebets beim Start und nach dem Neuladen geprüft.

## 1.3.161 · Gezielte Unterbrechungen · 1. Januar 2027

- Normale Treffer stoppen keine Vorbereitung. Schockschlag, Bodenbrecher und Störschuss können jede Vorbereitung abbrechen. Ansturm, Schildstoß, Schnellschuss, Erschütterungsschuss und Donnerkeil stören nur Aktionen mit ◆, etwa Heilung oder Meisterschuss.
- Lebensstrom kostet 10 Mana und wirkt sofort. Heilung kostet 12 Mana und dauert 1,50 s, bei 75 Lichtpunkten 1,42 s. Chor des Lebens braucht 1,75–2,50 s und 24 Mana, Quellsegen 1,85–2,60 s und 20 Mana. Sternenfall kostet 48, Meteoritenschauer 52 Mana. Die Heilstärke bleibt unverändert.
- Die Betäubungen lösen sofort aus. Störschuss verlässt sofort den Bogen und behält seine Flugzeit. Gewöhnlicher Schaden deckt Getarnte weiterhin auf. Bewegung bricht stationäres Zielen ab.
- Die Lebensanzeige zeigt Name, Balken und Restzeit für sichtbare Vorbereitungen. Der Balken endet vor den Folgeangriffen einer Serie. Die Duell-KI wählt geeignete Konter und berücksichtigt Tarnung und Immunitäten.
- Die [Konterregeln](ARENA.md#vorbereitung-und-unterbrechung) gelten im freien Kampf, im Duell und in der Liga.
- Schockschlag und Bodenbrecher betäuben im PvP bis zu 1,6 und 1,2 Sekunden und erhalten 7 % direkten Schadensbonus. Schnellschuss und Herzsucher erhalten 4 %. In der Liga und im Übungsduell steigt der Nahkampffaktor gegen Stäbe von 1,44 auf 1,52.
- Verteidiger verlängern beide Betäubungen ab 25 Punkten um 0,4 s, ab 75 um insgesamt 0,6 s. Ab 50 Punkten senkt die aktive Nahkampfwaffe erlittenen Schaden um 8 % bis zur Schutzgrenze.
- Fallensteller verbergen Krähenfüße auf freiem Boden ab 10 Punkten bis zu 45 s. Ab 50 gibt es einen zusätzlichen Treffer für den ersten Gegner. Ab 25 betäubt die Fangschlinge im PvP 2 s, ab 75 für 2,3 s. Späherblick, Willenskraft und gemeinsamer Betäubungsschutz bleiben wirksam. Die Duell-KI legt ausgebildete Fallen auf den Weg des Verfolgers.
- 384 KI-Einzelduelle, 256 zusätzliche Duelle mit Spezialisierungen und 48 Zweierkämpfe. Krieger gewannen 60 von 128 gegen Jäger und 59 gegen Magier. Verteidiger gewannen 47 von 64 gegen Scharfschützen und 31 gegen Fallensteller. Krieger und Magier gewannen gegen Krieger und Jäger alle 16 Teamkämpfe. Die starken Konstellationen bei menschlichen Spielern weiter beobachten.
- 2.075 Spieltests und fünf MCP-Tests bestanden. Die Gegneranzeige wurde isoliert in Chromium mit Touch-Eingabe für Deutsch, Englisch, Französisch und Spanisch geprüft. Der Test auf einem echten iPad steht aus.
- Build `710102b36316` ist live. Chromium bestätigte Kampfwerte, Konter und Spezialisierungsangaben beim Start und nach dem Neuladen. Alle Konten und Figuren blieben erhalten.

## 1.3.160 · Runenwörter, Zielwahl und Arena-Signal · 1. Januar 2027

- Bei Weltbossen berücksichtigen Anklicken und Zielhilfe für Flächenzauber die größere Körperbreite. Ein Treffer vorab ist nicht nötig. Bei fehlender Reichweite oder Deckung gibt es beim Ausweichen auf den Boden vor der Figur einen Hinweis.
- Für die neun offensiven Flächenzauber gilt in Spielwelt, Duell und Arena dieselbe Reihenfolge. Manuelle Auswahl, letzter gültiger Angreifer mit Schaden innerhalb von zwölf Sekunden, automatisches Angriffsziel, Gegner in Blickrichtung, zuletzt freie Fläche. Keine automatische Eröffnung von PvP durch die Blickrichtung. Bei einer ungültigen Auswahl gibt es einen Hinweis mit Grund und Ersatzziel. Eine laufende Vorbereitung wechselt keinen Gegner.
- Ein Doppelton über „Effekte“ meldet jede neue Arena-Zusageaufforderung einmal, auch im Hintergrund bei laufendem Browserton. Stummschaltung, bereits zugesagte und abgelaufene Anfragen bleiben berücksichtigt.
- Alle zwölf Wörter unterscheiden Besitz und angelegte Runen. Die Werkstatt zeigt Herkunft, mögliche Alternativen, fehlende Voraussetzungen und die erreichbare Güte.
- Vor der Bestätigung stehen bisherige und neue Boni, Wortwirkung und veränderte Bosskräfte nebeneinander. Einzelpreise und Summe berücksichtigen Entnahmen, Rabatte und einen freien Einsatz.
- Ein gemeinsamer Auftrag setzt alle gewählten Runen ein und aktiviert das Wort. Ersetzte Steine bleiben erhalten. Der Server berechnet das Angebot neu und lehnt veraltete Bestätigungen vor der Abbuchung ab. [Runenkunst](docs/RUNENKUNST.md)
- Prüfung am 1. Januar 2027 mit 2.067 bestandenen Spieltests und 5 MCP-Tests. Sternenfall und Meteoritenschauer erfassten alle acht ruhenden Weltbosse aus zehn und 21 Metern sowie leicht seitlich versetzt. Bei 22 Metern oder einem Hügel im Weg griff die Bodenplatzierung mit Hinweis. Alle neun Flächenzauber zielten in einer lokalen Arena mit und ohne manuelle Auswahl auf den Gegner in zehn Metern Entfernung. Der Doppelton war im verdeckten Chromium-Tab messbar. Wiederholungen derselben Anfrage, bestehende Zusagen und Stummschaltung blieben still. Für die Runenwerkstatt wurden zwölf Touch-Abläufe mit drei Fenstergrößen und vier Sprachen geprüft. Ein Test auf einem echten iPad steht aus.
- Der Live-Build `7370e02cc153` ist über HTTPS und WSS bestätigt. Die neuen Module wurden beim Start und beim Neuladen im Browser geprüft.

## 1.3.159 · Kurvenflug und Leihdrachen · 1. Januar 2027

- Steigen, Sinken und Kurven neigen Drache und Reiter zusammen. Die Kamera und der Bodenschatten bleiben unabhängig. Die Animation nutzt die dargestellte Bewegung der eigenen und der anderen Figuren.
- Erste Vergabe beim Start des Updates, danach täglich um 0 Uhr in Europe/Berlin. Die führende berechtigte Figur im Weltrang und die höchste persönliche Arena-Saisonwertung über 1v1, 2v2 und 4v4 erhalten den Himmelsdrachen bis zur nächsten Vergabe. Ein Doppelsieg zählt für beide Auszeichnungen. Offline-Figuren sind dabei, KI, Admins und gesperrte Konten sind ausgeschlossen.
- Admins und KI sind in den Ranglisten markiert. Der Stall nennt den Leihgrund. Dauerhafte Zuweisungen bleiben unabhängig. Endet die Leihe im Flug, kehrt die Figur an den letzten sicheren Bodenpunkt zurück.
- 2.050 Spieltests und fünf MCP-Tests bestanden. Lokaler Serverstart und Neustart mit vier Testkonten, WebGL mit 3D-Reiter und Anzeigen in vier Sprachen geprüft.

## 1.3.158 · Drachenflug mit Blicksteuerung · 1. Januar 2027

- Auf dem Himmelsdrachen löst die Sprungtaste das zweisekündige Abheben aus. Im Vorwärtsflug bestimmt der Blick die Höhe. Beim Schweben und seitlichen oder rückwärtigen Fliegen bleibt der Blick frei. Die manuellen Höhentasten haben Vorrang.
- Beim Sinken auf 65 cm landet der Drache auf freiem, trockenem Boden. Der Start stellt einen flachen Blickwinkel ein, die Landung stellt die vorige Neigung wieder her.
- Auch zu Fuß kannst du in der Außenansicht bis zu 22° über den Horizont schauen.
- Geprüft mit 2.046 Spieltests, drei MCP-Tests sowie lokalen Browserflügen mit simulierten Touchgesten und Tastatur.

## 1.3.157 · Flug über Dächer · 1. Januar 2027

- Die Flugsteuerung richtet sich über Häusern nach dem 3D-Dach. Die Meldung „Landung gesperrt“ bezieht sich nur auf die aktuelle Position. „↑ Dach“ zeigt das automatische Steigen an.
- Die Kamera lässt bereits überflogene Dächer sichtbar. Die Deckung im Kampf bleibt unverändert.
- Geprüft mit 2.042 Spieltests, drei MCP-Tests und 64 simulierten Flugstrecken. Im lokalen Browserflug über die Zimmerei in Weidenbrück stieg der Drache von 4 auf 7,05 m. Das Dach blieb sichtbar. Die vorherige Grenze betrug 12 m.

## 1.3.156 · Freier Drachenflug und seltene Begleiter · 1. Januar 2027

- Der Himmelsdrache überfliegt Bodenhindernisse automatisch und kehrt zur gewählten Höhe zurück. Du kannst durch Laub und über niedrige Dächer fliegen, ohne abzubremsen. Die Höhenanzeige nennt den Grund beim Steigen oder bei gesperrter Landung und warnt am Kartenrand. Landen geht weiterhin nur auf freiem, trockenem Boden.
- Der Sternhirsch heilt pro Spezialtreffer 10–20 Leben. Der Nebelschweif verlangsamt bis zu drei Gegner für 3–4 Sekunden. Beide sind schwieriger aufzuspüren und zu zähmen. [Werte und Regeln](docs/BEGLEITER.md)
- Geprüft mit 2.040 Spieltests, drei MCP-Tests, 64 simulierten Flugstrecken, lokaler Tastatur- und Touchsteuerung sowie dem öffentlichen Spielstart und Neuladen.

## 1.3.155 · Himmelsdrache · 1. Januar 2027

- Der Himmelsdrache ist eine besondere Belohnung. Admins können ihn einzeln vergeben. Er erscheint weder in der Wildnis noch bei der Fährtensuche.
- Auf dem Boden läuft der Drache mit angelegten Flügeln. **Abheben** startet eine zweisekündige Vorbereitung. Im Flug zeigen die Tasten rechts unten die Höhe und ersetzen die Angriffe. Flügelrauschen ersetzt die Schritte.
- Landung nur auf freiem, trockenem Boden. Angriffe, Zauber und automatische Treffer bleiben im Flug gesperrt. Bei Verbindungsverlust kehrt die Figur zum letzten freien Boden zurück.

**Geprüft** · 2.035 Spieltests und drei MCP-Tests bestanden. Flug und Landung in der 3D-Testwelt mit Tastatur geprüft. Simulierte Touch-Eingaben für Abheben, Steigen und Landen separat mit deaktivierten WebGL-Zeichenaufrufen geprüft, nachdem der vollständige Touch-Durchlauf beim Software-Rendering das Zeitlimit überschritten hatte. Ein Test auf einem echten iPad steht aus.

## 1.3.154 · Tierstimmen, Reittiere und Bestätigungen · 1. Januar 2027 · live

- Hirsche röhren, Pferde wiehern und Hasen rascheln im Gras. Insgesamt 20 Varianten für friedliche Wildtiere, wilde Reittiere, Kühe und Schweine. **Ton & Stimme → Natur** regelt die Lautstärke. Entfernung, Blickrichtung und Hindernisse beeinflussen den Klang.
- Im Stall hat die Glutmähne das höchste Tempo. Das Mondhorn hat die größte Reichweite im Sprint. Fährten und Zähmung beider Arten verlangen mehr Können und Futter. Bereits gezähmte Tiere erhalten die Vorteile sofort.
- Das Spiel zeigt Bestätigungen im eigenen Fenster, auch auf den Feedback- und Statistikseiten. Beim Freilassen sind Tierart und Erfahrung vor der Entscheidung sichtbar.

**Geprüft** · 2.032 Tests und drei MCP-Tests bestanden. Lokaler Chromium-Test mit Web-Audio-Wiedergabe, simuliertem Tierbestand, Abbrechen, Escape und einmaliger Freigabe. Der Server-Test prüft veraltete Anfragen und das letzte aktive Tier. Ein Praxistest auf dem iPad steht aus.

## 1.3.153 · Charakterprofile, Arenasuche, Zugbrücken und Tieransicht · 1. Januar 2027 · live

- **Profil & Freigaben** im Charakterfenster mit drehbarer Vorschau. Namen in Chat, Team, Gilde, Kontakten, Duellen, Ranglisten und der Zielkarte öffnen das Profil. Alle sehen mindestens die Basis. Freigaben können Spezialisierungen und getragene Ausrüstung ergänzen. Admins sehen auch die Spezialisierung in der Figurenverwaltung.
- **Arenasuche** bleibt beim Laufen, Pflücken, Angeln, Ernten und Abbauen erhalten. Der Kampf beendet die Suche weiterhin.
- **Zugbrücken** warnen vier Sekunden lang und öffnen in einer Sekunde. Das Boot wartet bis zur Durchfahrt. Auf dem geöffneten Teil gelten die Wasserregeln. Neue Fußgänger setzen die Frist nicht zurück.
- **Heim & Tiere** zeigt die fünf Reittierarten und alle neun Begleiterarten mit ihren animierten 3D-Modellen. Nur sichtbare Modelle werden mit höchstens zwölf Bildern pro Sekunde gezeichnet. Der Stall zählt die verfügbaren Rassen dynamisch.
- 2.028 Spieltests und drei MCP-Wissenstests bestanden. In Chromium alle 14 Tierarten mit sichtbaren GLB-Modellen geprüft. Profilansicht bei 320, 390, 768 und 1.280 Pixel Breite ohne horizontalen Überlauf. Die Leistung auf einem echten iPad ist noch offen.

## 1.3.152 · Wirtshausmusik, Teamzauber, Weltbosse und Wetter · 1. Januar 2027 · live

- **[Sieben Schänken](docs/AUDIO.md)** spielen 28 Lieder in vier Sprachen. Die fünf Bandmitglieder wechseln passend zum Lied ihre Instrumente. In Frostwacht gibt es Hardrock mit „Der Berg schlägt zurück“.
- **[Hörraum](https://eichenwacht.klue.de/#hoerraum)** mit 3D-Bühne auf Wunsch, Auswahl nach Ort oder Stil, mitlaufendem Liedtext und direktem Sprung zu Strophe und Refrain.

- **Heilung, Mondschutz und Lebensstrom** erreichen ein gewähltes Teammitglied bei freier Sicht bis 32 m. Die Zielkarte zeigt mit ausgerüstetem Zauberstab die Entfernung und warnt vor Deckung. Die Rückmeldung nennt das Ziel oder erklärt, was den Zauber verhindert.
- **Quellsegen, Chor des Lebens und Sternenwall** wirken bis 36 m auch hinter Deckung. Außerhalb der Arena profitieren auch Gildenmitglieder. Räume und Dungeoninstanzen bleiben getrennt. Für KI und Menschen gelten dieselben Regeln.
- **Weltenbeben** trifft beim Wurzelkönig und allen weiteren Weltbossen erstmals nach frühestens 10 Sekunden. Zwischen den Einschlägen liegen 12 bis 16 Sekunden. Der Boss streut direkt davor und danach kein kleines Zusatzbeben mehr ein.
- **Bossrufe im Weltchat** erreichen auch entfernte KI-Spieler. Ein vorbereitetes Team meldet sich oder ein einzelner Helfer bietet sich zum Einladen an. Wenn niemand helfen kann, siehst du einen persönlichen Hinweis.
- **[Regionales Wetter](docs/REGIONALWETTER.md)** zeigt windbewegte Nebelschwaden und bei Starkregen verzweigte Blitze mit verzögertem Donner. Gelegentlich brennt ein Baum. Man kann ihn löschen oder neun Sekunden warten, bis der Regen ihn löscht. Spieler und Holzvorräte bleiben unbeschädigt.
- 2.022 Spieltests und drei MCP-Wissenstests bestanden. 112 Audio-Prüfsummen mit der freigegebenen Hörprobe verglichen. 42 Auftritte mit den vorgesehenen Instrumenten in sieben 3D-Räumen bestätigt. Hörraum mit simuliertem Touch in Chromium in vier Sprachen geprüft. Nebel, Bodenblitz und Baumbrand im WebGL-Client in Chromium geprüft, Donner am Web-Audio-Ausgang bei stummen Kampfeffekten und stummem Wetter gemessen. Der Vergleich auf einem echten iPad steht aus. 32 Testzauber in allen vier Arenen auf beiden Seiten im Doppel und Viererteam erfolgreich. Zielkarte mit Maus und simuliertem Touch in Chromium sowie die Entfernungs- und Deckungshinweise in vier Sprachen geprüft.

## 1.3.151 · Teameinladungen im Chat · 31. Dezember 2026 · live

- Im Chat öffnet der Name mit **＋** eine Teameinladung. Welt, Region, Gilde, empfangene Flüsternachrichten und lokale KI-Antworten unterstützen den Einstieg. Die Einladung funktioniert auch außerhalb der Region. Die Suche nach Figuren in der Umgebung bleibt auf 40 m begrenzt.
- Eine KI, die dem Arena-Ruf folgt, kann so zum festen Partner werden. Nach dem Beitritt startet die Leitung die Suche. Das Gespräch allein startet keine Arena.
- 2.007 Spieltests und drei Tests für das Spielwissen bestanden. Die Namensauswahl wurde mit Touch und Maus in Chromium über vier Sprachen und vier Chatkanäle geprüft.

## 1.3.150 · Charakterbilder · 31. Dezember 2026 · live

- Das Porträt links oben, die Charakterauswahl, die Garderobe und die Ausrüstungsansicht behalten bei Grafikaussetzern ihr letztes gültiges Bild. Beim erneuten Öffnen des Tabs oder nach Wiederherstellung der Grafik werden die sichtbaren Figuren neu gezeichnet. Vor dem ersten erfolgreichen Bild dient in der Ausrüstungsansicht das allgemeine Porträt als Platzhalter.
- 2.004 Spieltests und drei MCP-Wissenstests bestanden. Chromium mit simuliertem WebGL-Verlust, Öffnen der Ausrüstung während der Störung und leerer Bildkopie geprüft. Bei allen 24 Körpervorlagen wurden Porträt und große Ansicht sichtbar aktualisiert. Der genaue Auslöser auf dem gemeldeten iPad ist offen.

## 1.3.149 · Flächenzauber · 30. Dezember 2026 · live

- Ohne Ziel bleiben alle neun offensiven Flächenzauber vor der Figur, auch wenn ein Gegner während der Vorbereitung durch die Blickrichtung läuft. Gewählte Ziele und Geländepunkte haben Vorrang. Kettenblitz und Einzelgeschosse behalten ihre Zielhilfe.
- Eissturm, Feuerring und Sternenfall treffen beim freien Wirken am sichtbaren Einschlagpunkt mit dem üblichen Flächenschaden. Unbeteiligte Spieler bleiben in der offenen Welt geschützt. Die Selbstverteidigung gegen angreifende KI-Figuren bleibt möglich.
- 2.003 Spieltests und drei Tests für das Spielwissen bestanden. Die Positionen der neun Effekte wurden in beiden Grafikstufen anhand der Servernachrichten und der 3D-Geometrie geprüft. Ein Test auf einem echten iPad steht aus.

## 1.3.148 · Spezialisierung und Zauberbuch · 30. Dezember 2026 · live

- Ab Rang 10 zählt der höchste Kampfrang aufgerundet in Fünferschritten. Ab 96 sind alle 100 Punkte erreichbar. Die Boni folgen derselben Rundung mit der ausgerüsteten Waffe.
- Die Spezialisierung zeigt die Berechnung, den nächsten Punktegewinn und die Grenzen jeder Gruppe. Bestehende Verteilungen bleiben erhalten. Kostenlose Ergänzung und erneute Anmeldung mit einem alten Spielstand im Test geprüft.

- Zauberbuch und Kampfkünste zeigen den Weg unter jedem Namen. Der Weg in den Details öffnet die passende Vorschau und erhält den Entwurf. Universelle Aktionen sind gekennzeichnet.
- Lichtlanze und Eissplitter haben eigene Motive. Heilung und Frostlanze behalten ihre vertrauten Bilder. Auch Funkenstoß, Sturmschritt, Aderstich, Blutmal, Bluternte und Blutschleier erhalten eigene Symbole in Buch, Leiste und Spezialisierung.
- 33 Zauber und 50 Kampfkünste in Chromium bei 42 Pixeln verglichen. 73 Tests bestanden. Ein neuer Test prüft die Bildzuordnung auch ohne Farbfilter. Die ähnliche Gruppensilhouette von Chor des Lebens und Sternenwall bleibt vorerst erhalten.
- 1.998 Spieltests und drei Wissenstests bestanden. In Chromium wurde der Weg von 75 auf 80 Punkte per Touch in vier Sprachen geprüft, einschließlich der Ansicht bei 390, 1.024 und 1.366 Pixeln Breite. Ein Test auf einem echten iPad steht aus.

## 1.3.147 · Spezialisierung und Lehrerberatung · 30. Dezember 2026 · live

- [Spezialisierung](docs/SPEZIALISIERUNGEN.md) am Stern und im Charakterfenster mit freien Punkten, neun Wegen, 16 anpassbaren Vorlagen und direktem Vergleich. Freie Vergabe ohne Lehrer, Umschulung in jeder Schutzzone.
- KI-Beratung und Probekämpfe bei Alrik, Garrik und Elara. Vorschläge bleiben Entwürfe. Aktive Boni im Buch, Wegsymbole im Team und Berücksichtigung bei freiwilligen KI-Rollen.
- Der Startwert der Lernarena bestimmt nun auch die Spezialisierung der Vergleichsfigur. Die Kampfwerte und produktiven Modellgewichte bleiben unverändert.
- 1.993 Spieltests und drei Tests für das Spielwissen bestanden. Einstieg, Entwurf, Lehreraktion und Bestätigung in Chromium mit Touch-Eingaben geprüft. Offen bleibt die Beurteilung der individuellen Antworten mit dem echten Sprachmodell und auf dem iPad.

## Spezialisierungen · 30. Dezember 2026 · live

- [Neun Meisterschaften](docs/SPEZIALISIERUNGEN.md) mit 45 Kernaktionen, fünf Schwellen pro Weg, acht neuen Zaubern und bis zu 100 Punkten je Figur. Charakter → Spezialisierung zeigt Entwurf und aktive Verteilung. Übung und Erstvergabe sind kostenlos. Zur Neuverteilung gehören Gold, drei praktische Prüfungen und sechs Stunden Vorbereitung.
- Feuerwand, Eisfläche, Eisregen, Meteoritenschauer und Windwirbel wachsen in 350–450 ms. Admin → Weltregeln → Zauberwerte steuert die Buchzauber zur Laufzeit. Bestehende Felder und Duellkopien behalten ihre Werte.
- Geprüft mit 1.989 bestandenen Spieltests, drei MCP-Wissenstests, WebGL und dem Übergang in die Meisterprüfung in Chromium und 1.684 simulierten Kämpfen einschließlich Gegenprobe zur Selbstheilung. Magierduelle endeten am Zeitlimit. Anschließend 10.390 Zweierkämpfe und fünf MCP-Tests. Weiter offen sind Geräteprüfung, vollständiger Vierervergleich, individuelle Prüfungsabenteuer und Wirtschaftstest.
- [Lernarena](docs/LERNARENA.md#meisterschaften-ab-13146--labor) mit 21.600 synthetischen Trainingskämpfen, 7.680 Kontrollkämpfen gegen Monster und 2.520 Ligakämpfen zur Abstimmung der Duellprioritäten. 90 gezielte Tests bestanden. Neue Gewichte verbleiben im Labor. Die bisherigen Modelle und die lokalen Erfahrungen sind weiter aktiv.

## 1.3.146 · PvP-Magie · 30. Dezember 2026 · live

- [Feuer und Frost](ARENA.md#pvp-magie-ab-13146) mit mehr Anfangsschaden für Feuer, längerer Kontrolle für Frost und gleicher Eissturmdauer auf Haupt- und Nebenzielen. Angepasste Arena-Hinweise und Feuerring-Auswahl der Magier-KI.
- [Magiervergleich](HANDBUCH.md#magier-im-pvp--arena-und-duelle) mit generierten PvP-Beispielen für Buch, Stab und Felder. Das öffentliche MCP-Wissen wechselt zusammen mit dem Spielrelease.
- Vier Abstimmungsvarianten und ein Kontrolllauf mit je 512 Runden, anschließend je 992 weitere Runden pro Vergleichsstand. In der Einzelprobe bleibt der Magier gegen den Jäger im Vorteil. Mehr Spielerdaten für Doppel und Vierer abwarten.
- 1.982 Spieltests und fünf MCP-Tests bestanden. Arena-Beschreibungen aller 25 Buchzauber und drei Stabangriffe in vier Sprachen geprüft. Mit dem Meisterschaftsupdate eingespielt.

## 1.3.145 · Arena-Ergebnisse und Weltchat · 30. Dezember 2026 · live

- [Rundenende](ARENA.md#rundenende-ab-13145) in allen drei Ligaformaten mit Krone, Aufstellungen, Dauer, entscheidendem Vergleich, Wertungsänderungen und Kronenmarken. Die Arena bleibt drei Sekunden im Hintergrund stehen, dann folgt der gemeinsame Fünf-Sekunden-Countdown. Auch bei einer Wiederanmeldung bleibt der Rückkehrzeitpunkt gleich.
- „Arena 2v2?“ genügt als Aufruf. Verfügbare KI-Figuren entscheiden einmal pro Aufruf anhand von Neigung, Ligaziel, Format und Wachzeit. Sie antworten zeitversetzt mit dem Modus. Bei fehlendem Interesse oder einer neuen Verpflichtung bleibt eine Antwort aus. Für erkannte Aufrufe entfällt die allgemeine Gesprächsantwort.
- 38 Arenatests bestanden. Lokaler Touch-Browser mit Sieg und Rückkehr sowie Vierer-Remis bei 1.280, 844 und 390 Pixel Breite geprüft.
- 1.979 Spieltests und vier MCP-Tests bestanden. Produktion mit Quellstand `a6b0d37` einschließlich Weltchat `d07e6b7` und Build `02f387cf17dd` bestätigt. Spielstände vor und nach dem Wechsel auf Ladbarkeit geprüft. Vier Sprachfassungen, Spielstart, Neuladen und Dateivergleich erfolgreich. Abschließender OpenTofu-Plan ohne Änderungen.

## 1.3.144 · KI in der Arena · 30. Dezember 2026 · live

- [Arenakonzept](ARENA.md) und [KI-Auswahl](server/leagueAgents.js) mit persönlichen Ligazielen, privaten Partneranfragen, erfolgreichen Duos und Rivalitäten. Laufwege in die Schutzzone nutzen die normale Navigation. Menschen haben Vorrang bei der Suche mit KI.
- Welt- und Regionschat können Interessenten für 1 vs 1, 2 vs 2 und 4 vs 4 gewinnen. Die Anmeldung bleibt freiwillig. Im Reiter **Admin → Arena** sind Intervall, Chance, Gewichte, Pause, Parallelgrenze, Aushilfe und eine einmalige Suche je Format verfügbar.
- 32 Arena-Tests bestanden. Touch-Verwaltung bei 1.280, 1.024, 768 und 390 Pixel Breite geprüft. Lokale Spielsimulation mit Aufruf, Anreise, Zusage und Start in allen drei Formaten erfolgreich. Die Zahl freier Figuren und die Verteilung der Runden im laufenden Betrieb beobachten.
- 1.973 Spieltests und vier MCP-Tests bestanden. Nach der Handbuchänderung zusätzlich 47 Prüfungen für Arena, Sprache und Homepage sowie den Touch-Test wiederholt.
- Live bestätigt mit Commit `b74b88e3f7646b91b517c3044b3ef53135101c19` und Build `3e189b963f44`. Vorher- und Nachhersicherung stabil geladen, Konten und Figuren vollständig. Menschliche Spielstände unverändert. HTTPS, WebSocket, alle drei Ligaformate, vier Sprachen, Spielstart, Neuladen und Dateiabgleich geprüft. Dienste und Sicherungszeitgeber aktiv, abschließender OpenTofu-Plan leer.

## 1.3.143 · Arena und PvP · 30. Dezember 2026 · live

- Acht Knöpfe im Spielmenü. Die Krone führt zu Antreten, Rangliste und Belohnungen. Über das Gruppensymbol sind Team und Gilden erreichbar, mit **9** und **F3** direkt. Team, Gilden und Rangliste entfallen im Zahnradmenü.
- Im 2 vs 2 können Einzelspieler einen Partner für eine Runde suchen. Nach zehn Sekunden kann eine KI aushelfen, sofern zugelassen. Abbruch und Zusagen erfolgen pro Einzelanmeldung. Auswertung und Kronenmarken folgen den Zweierregeln. [Arenaregeln](ARENA.md)
- Gewöhnliche Treffer mit Lebenspunktverlust unterbrechen Heilung, Quellsegen, Chor des Lebens und Meisterschuss. Angriffszauber brauchen einen gezielten Konter wie Störschuss oder Betäubung. Das Zauberbuch nennt die Anfälligkeit. Im Vergleich über 96 Duelle je Paarung gewannen Magier gegen Jäger 56 statt 41 und gegen Krieger 48 statt 52. Die Stichprobe gilt für die getesteten KI-Aufstellungen.
- Die Homepage erklärt freies PvP, Übungsduelle und Liga in vier Sprachen. Sie zeigt die Grundrisse aus dem Spiel und die Saisonwertung. Die Charakterauswahl erzeugt Passwortfelder erst beim Öffnen des Kontoschutzes oder der Servereinrichtung. Wegweiser innerhalb einer Ortschaft nennen das eigene Ziel „Zentrum“. Ankommende sehen weiterhin den Ortsnamen.
- Lokale Prüfungen umfassen die Suche mit Menschen und KI, vorzeitigen Abbruch, Fristablauf, Sperrliste, Teamwechsel, Touchbedienung und die Charakterauswahl mit und ohne Wiederherstellungscode. 1.965 Spieltests und vier MCP-Tests bestanden. Nach dem letzten Textabgleich bestanden alle 90 gezielt wiederholten Tests einschließlich Neustart.
- Produktion am 30. Dezember 2026 mit Commit `dde9c0be2c1ce1a0269f659d1ce27ad32a17684c` und Build `04c51e110e67` bestätigt. Sicherungen vor und nach dem Wechsel stabil geladen, alle Konten und Figuren vorhanden. HTTPS, Spielverbindung, Liga in allen drei Formaten, alle vier Sprachen sowie Browserstart und Neuladen geprüft. Abschließender OpenTofu-Plan ohne Änderungen.

## 1.3.142 · Duelltaktik und Ausweichen · 30. Dezember 2026 · live

- Seit 30. Dezember 2026 läuft 1.3.142 mit den neuen Taktiken und den trainierten Prioritäten aus `server/duelWeights.js` in Übungsduellen und Liga. Die drei Netze S7, S13 und M2 für die offene Welt bleiben aktiv. Das lokale Lernen steht auf „Anwenden“.
- Magier vergleichen Angriff, Schutz, Selbst- und Gruppenheilung, Flächen, Verlangsamung und Meditation. Krieger und Jäger nutzen ihre Kampfbücher, Folgeangriffe und passende Gegenmaßnahmen. Die Liga berücksichtigt Deckung, Abstände und Rückzugswege.
- Die vier Ligaplätze messen 64 × 64 m mit jeweils zwei außenliegenden Startkammern von 8 × 8 m. Nach 15 Sekunden endet die Waffenwahl. Ab dem Öffnen der Gitter bleibt die Figur bis zum Ende im Kampf. In der Frostfeste ist der Bach durchquerbar. Aus dem Wasser sind Angriffe gesperrt. Vier Säulen am oberen Rand der Sonnengrube geben Deckung.
- Seitliche Bewegung kann gezielte Einzelgeschosse in Liga, Übungsduell und Welt verfehlen lassen. Der Server berücksichtigt den echten Querweg, den Abstand und die Geschossart. Manöverschaden und Ansturmdistanz sind speziell für Übungsduell und Liga abgestimmt.
- Im Kampfbuch stehen die Zauberzeiten. Schilde und Lebensstrom starten sofort. Heilung dauert eine Sekunde, Gruppenheilung je nach Heilstärke 1,05 bis 1,80 Sekunden. Lebenspunktverlust unterbricht die Vorbereitung. Der Meisterschuss verlangt Stillstand. Ein aktiver Schattenmantel kann das Zielen verdecken.
- Die [Lernarena](docs/LERNARENA.md#zauberzeiten-ohne-neustart-abstimmen) prüft Varianten ohne Neustart über eine lokale Datei. Die Gewichtung der Taktik stammt aus der ersten Versuchsrunde. Es gibt keinen zusätzlichen Verwaltungszugang in der Spielwelt.
- Die Feinabstimmung betrifft nur Übungsduelle und Liga. Der eigene Lebensstrom wirkt mit 75 % Heilstärke, auf Verbündete weiterhin mit 100 %. Die Testliga kann diesen Wert ändern und misst die erfolgreichen Einsätze von Willenskraft.
- [Klassenvergleich](ARENA-VERGLEICH.md) mit 3.504 KI-Partien, 288 Kontrollen nur für die Startkammern und 576 weiteren Einzelduellen. Bei Beta 75 ohne Runen gewinnt der Krieger 137 von 288 gegen den Jäger, der Jäger 149 von 288 gegen den Magier und der Magier 150 von 288 gegen den Krieger. Alle sechs Zweier- und 15 Viererteams sind getestet. Die neuen Tabellen zu den Teamkombinationen bleiben intern.
- Offen bleiben der Karteneinfluss im Königshof und die 96 Magierduelle untereinander, die sämtlich das Zeitlimit erreichen.
- In 576 Wiederholungen mit einseitig gesperrter Willenskraft gewannen Krieger häufiger gegen Jäger. Als Nächstes bei Fesseln die erlernte Befreiung vor Willenskraft testen. Die Priorität ist unverändert.
- Abschlusstest am 30. Dezember 2026 mit 1.956 Spieltests und vier MCP-Tests bestanden. Chromium prüfte alle 15 Ansichten des Vergleichs und die vier 3D-Plätze erneut. Pro Platz zwei Zeichenaufrufe und 11.652 bis 32.000 Dreiecke einschließlich Gittern. Die Bildrate auf dem iPad steht noch aus.
- Produktion mit `1e26300`, Build `2a8bceadac66`. Sicherung vor und nach dem Wechsel, Ladeprobe, Serverdateien, HTTPS, WSS, drei Ligen, vier Sprachen und Browserstart einschließlich Neuladen geprüft. OpenTofu meldet keine offenen Änderungen.

## 1.3.141 · Individuelle Arenen · 30. Dezember 2026 · live

- Der Königshof erhält einen runden Brunnen. In der Frostfeste führen zwei breite Brücken über einen Bach zwischen vier Bäumen. Vier kurze Rampen verbinden die große abgesenkte Mitte der Sonnengrube mit dem äußeren Weg. Das Gebrochene Siegel behält die vier Mauerwinkel.
- Admins können mit `/tp arena 1` bis `/tp arena 4` oder über Teleport eine leere Arena betreten und mit `/tp arena aus` zurückkehren. Die Besichtigung ist von laufenden Partien und der Wertung getrennt.
- Die KI findet Wege um die neuen Hindernisse und kann an der Reichweitengrenze zuverlässig vom Laufen zum Angriff wechseln.
- 1.938 Spieltests und vier MCP-Tests bestanden. Nach dem Wechsel von Pfeilern auf Bäume in der Frostfeste erneut alle 31 Arena- und Admin-Tests, zwölf KI-Partien und die 3D-Ansicht im Browser geprüft. Messung auf echter iPad-Hardware steht aus.
- `node tools/leagueBalance.mjs 0 1 2` simuliert alle Klassenaufstellungen auf Beta 75 in 3.504 isolierten Partien. Diese Ergebnisse beschreiben die aktuelle Duell-KI und ihre Waffenwahl. Keine Änderung der Klassenwerte.
- [Klassenvergleich und Magieprobe](ARENA-VERGLEICH.md) mit allen 24 Aufstellungen. Der separate Versuch mit erweiterter Zauberwahl bleibt außerhalb der Produktion.
- `9e85d4e`, Build `843e1feed7da`. Sicherung vor dem Wechsel, Ladetest nach dem Neustart, unveränderte menschliche Charaktere, Aufträge und Rufwerte. HTTPS, WSS, drei Ranglisten, vier Sprachen und Browserstart mit Neuladen bestätigt. OpenTofu meldet keine offenen Änderungen.

## 1.3.140 · Arena der Krone · 30. Dezember 2026 · live

- [Arenakonzept](ARENA.md) mit vier instanzierten Räumen, 1 gegen 1, 2 gegen 2 und 4 gegen 4. Anmeldung über Team. Wahlweise nur menschliche Gegner. Kein Verbrauch des eigenen Materials. Getrennte Saisonwertungen für Personen und Aufstellungen, Kronenmarken und kosmetische Titel.
- Admin → Weltereignisse pausiert neue Anmeldungen, laufende Kämpfe enden regulär. Öffentliche Rangliste über die Homepage und `/api/league`. Die Simulation `node tools/leaguePractice.mjs` läuft lokal und ändert weder die Welt noch die Kampfmodelle.
- Enthält die zurückgestellten Dungeonänderungen von 1.3.139. Die vier Plätze haben je zwei außen angesetzte, quadratische Startkammern mit eigenen Gittern. Bereichszauber können innerhalb der Arenageometrie platziert werden. Reisemagie bleibt gesperrt, die Gilde hat auf Heilung und Schutz keinen Einfluss.
- 1.933 Spieltests und vier MCP-Tests bestanden. Der erste Neustarttest erkannte während der laufenden Änderungen unterschiedliche Builds. Der vollständige Durchlauf auf dem fertigen Stand war grün. Zwölf KI-Partien, je eine pro Raum und Modus, und lokaler Browsertest mit Touchsimulation bei 1280 × 790 von Anmeldung bis Rückkehr. Pro leerem Raum 10.356 bis 10.656 Dreiecke und zwei Zeichenaufrufe einschließlich Gitter. Klassenbalance und Bildrate im 4 gegen 4 auf dem iPad im Betrieb prüfen.
- Produktionsstand `8a1d461`, Build `ce5d91267b92`. Die Sicherung vor dem Wechsel und der erneute Ladetest bestätigten den Erhalt der menschlichen Charaktere, Aufträge und Rufwerte. HTTPS, WSS, alle drei Ligagrößen, alle vier Sprachen und Browserstart mit Neuladen geprüft. OpenTofu meldet keine ausstehenden Änderungen.

## 1.3.139 · KI-Expeditionen und Dungeonbeute · 30. Dezember 2026 · mit 1.3.140 live

- [KI-Gefährten](docs/KI-SPIELER.md#k26--dungeon-expeditionen-und-gemeinsame-truhen--13139) setzen eigene Dietriche und eigenes Erz ein. Kurz an einem Zellentor stehen bleiben, damit sie helfen können. Die KI kennt den Inhalt vorher nicht. Auch eigene Erkundungen und Ausflüge reiner KI-Gruppen sind möglich.
- Bei Dungeontruhen, Zellenschätzen und Kronenschätzen wird Gold geteilt. Gegenstände gehen reihum an lebende, verbundene Teammitglieder bis 18 m auf derselben Ebene der gemeinsamen Instanz. Der Inhalt wird einmal erzeugt. Monsterbeute, Rettungsaufträge und Rucksäcke behalten ihre Regeln.
- Kartographie überspringt geleerte Truhen der eigenen Instanz und beendet die Spur, wenn jemand die Truhe öffnet. Handbuch in allen vier Sprachen ergänzt.
- Lokale Simulation aller 72 Tore auf neun Ebenen mit einer Testfigur und zwei KI-Gefährten. Der feste Testwurf ergab 45 geteilte Zellenschätze, 18 Hinterhalte und neun Rettungszellen. Im separaten Kampftest besiegten die KI-Gefährten den Hinterhalt der ersten Ebene. Die Solo-Wegprobe ohne reguläre Monster führte in allen vier Dungeons zu beiden Eingangssiegeln und wieder hinaus. Der Praxistest in der Spielwelt steht aus.
- 1.922 Spieltests und vier MCP-Tests bestanden. Der Anmelde- und Neustarttest überschritt im ersten Durchlauf bei paralleler Last sein Zeitlimit. Im abschließenden vollständigen Lauf bestand er nach 42 Sekunden.
- Zunächst zurückgestellt, gemeinsam mit 1.3.140 in Produktion aktiviert.

## 1.3.138 · Kampfsteuerung und KI-Duelle · 30. Dezember 2026 · live

- Unter **Zahnrad → Steuerung & Konto → Kampfsteuerung** wechselt der Spieler sofort zwischen **Tastenblock** und **Daumenbogen**. Die Auswahl bleibt im Browser gespeichert. Der Tastenblock ist voreingestellt. Der Standardangriff ist in beiden Anordnungen die größte Taste, der Sprung liegt links daneben oder darüber. Willenskraft bleibt neben den Fertigkeiten und leuchtet bei Kontrolleffekten auf.
- Unter **Team → Übungsduell** bestätigen freie KI-Figuren direkt. Die Leitung startet den Kampf, sobald die Besetzung stimmt und alle zugesagt haben. Die Alltagssteuerung pausiert, im Ring agieren ausschließlich Kopien. [Ablauf und Grenzen der regelbasierten KI](docs/KI-SPIELER.md#k25--übungsduelle--13138).
- Lokale Browserproben mit simuliertem Touch bei 1280 × 790, 1024 × 720, 844 × 390 und 390 × 844. Die Prüfung am physischen iPad steht aus.
- 1.915 Spieltests und vier MCP-Tests bestanden. Im lokalen Browser wurde die Einladung einer KI bis zum Einzug in den Ring geprüft. Beide Duellmodi liefen in der Simulation mit je sieben KI-Figuren und einer Testfigur bis zur Rückkehr aus dem Ring. Alle KI-Figuren wählten Ziele der Gegenseite.
- Live mit [92491ef](https://github.com/lweberru/eichenwacht/commit/92491efb6f2188a1992c45591ed761362aaa2857), Build `e6b90a811689`. Sicherung vor dem Wechsel, Spielstände nach dem Wechsel, Spielstart und Neuladen, ausgelieferte Skripte und CSS, Handbuch in vier Sprachen, HTTPS und WSS geprüft. Abschließender Produktionsplan leer.

## 1.3.137 · Lautstärke für Natur, Wasser und Wetter · 30. Dezember 2026 · live

- Unter **Zahnrad → Ton & Stimme** haben Vogelrufe und Frösche, Wassergeräusche und Wetter jeweils einen eigenen Regler mit Prozentanzeige. Der Donner folgt auch bei stummen Effekten dem Wetterregler. **Schankraum** regelt Gäste und Krüge unabhängig von der Musik der Band.
- Der Browser übernimmt für jeden neuen Regler ohne eigenen Wert den bisherigen Umgebungspegel, auch 0 %. **Standardpegel** stellt alle vier auf jeweils 48 %. Die Einstellungen bleiben lokal im Browser.
- 1.910 Spieltests einschließlich 17 Audiotests und vier zusätzliche MCP-Tests bestanden. Web-Audio-Messung am Browserausgang bestätigte das Donnersignal bei stummen Effekten und Stille bei stummem Wetter. Im Browser mit simuliertem Touch und Tastatur wurden Übernahme, getrennte Änderungen, erneutes Öffnen, gespeicherte Werte und Standardpegel geprüft. Kein Hörtest am physischen iPad.
- Live mit [c0917ed](https://github.com/lweberru/eichenwacht/commit/c0917edc89990e090d4158149cd9eba917113fac), Build `8da47cbeaa0f`. Spielstart und Neuladen, ausgelieferte Skripte und CSS, Handbuch in vier Sprachen, HTTPS und WSS geprüft. Abschließender Produktionsplan leer.
- Sicherungen vor und nach dem Wechsel erfolgreich geladen. Alle bisherigen Konten und Figuren vorhanden, geprüfte Spielfelder menschlicher Figuren unverändert. Karten, Häuser, Spawnpunkte und Wetterkonfiguration identisch.

## 1.3.136 · Wetter je Weltereignis · 30. Dezember 2026 · live

- Unter **Admin → Wetter → Wetter je Weltereignis** lassen sich Chance und Stärke für alle 17 Ereignisarten getrennt speichern. Ein Direkteinstieg führt von **Weltereignisse & Weltbosse** dorthin. Ein leerer Prozentwert folgt dem Weltstandard, 0 % schaltet das Ereigniswetter aus.
- Die Zuordnungen gelten für alle Wellen und Schwierigkeitsgrade. Beim Sternenregen entscheidet die Stärke über die Größe der Aufklarung. Die bisherigen Werte für die sechs Landschaften bleiben erhalten.
- Live mit [e82f277](https://github.com/lweberru/eichenwacht/commit/e82f2774cf524997e041a0dde28c621165420a4a), Build `66aa2e963187`. 1.907 Spieltests und vier MCP-Tests bestanden. Lokale Browserprobe mit Touchsimulation, Tastatur, mehreren Änderungen und Rückkehr zum Weltstandard. Alle sieben geänderten Clientdateien, vier Sprachen, HTTPS, WSS, Spielstart und Neuladen geprüft. Abschließender Produktionsplan leer.
- Sicherungen vor und nach dem Wechsel erfolgreich geladen. Die Wetterkonfiguration blieb bei 30 % Weltstandard ohne individuelle Ausnahmen. Alle Konten, Figuren, Häuser und Spawnpunkte erhalten. Bei Konten änderten sich nur Anmeldetoken. Keine Änderungen an den geprüften Spielfeldern menschlicher Figuren. 43 Kartenfelder kamen hinzu, keine gingen verloren.

## 1.3.135 · Regionales Wetter und KI-Begleiter · 30. Dezember 2026 · live

- [Regionales Wetter](docs/REGIONALWETTER.md) mit sechs Klimaprofilen. Unter **Admin → Wetter** sind Zeitanteile, Ereigniskopplung, Dauer, Gewichtung, Sichtabzug und Windwirkung direkt veränderbar. Lokale, regionale und weltweite Tests haben eine eigene Laufzeit und eine Stopptaste.
- Gewitter, Schnee, Bodennebel, Steppenläufer und Staubwirbel in 3D. Serverprüfung für Sicht, Zielwahl und Wind bei der Annäherung. Lokales Wetter an Feuerstellen und Booten. KI-Abenteurer wählen situativ den Modus ihres aktiven Begleiters.
- Live mit [809c5cd](https://github.com/lweberru/eichenwacht/commit/809c5cd31fb46f9526b91fb7d25eac0317dc56f2), Build `7be492ba649b`. 1.903 Spieltests und vier MCP-Tests bestanden. Alle 16 geänderten Clientdateien, HTTPS, WSS, vier Sprachen, Spielstart und Neuladen geprüft. Der abschließende Infrastrukturplan ist leer.
- Sicherungen vor und nach dem Update ließen sich wiederholt laden. Alle Figuren vorhanden, Konten, Häuser, Spawnpunkte, Karten und geprüfte Felder menschlicher Figuren unverändert. Unterschiede bei KI-Figuren betreffen Tierfortschritt, Inventar, Fertigkeiten, Aufträge und Runenstaub.
- Die bisherige Einstellung von 10 % Niederschlag begrenzt die reguläre Niederschlagszeit. Sechs Minuten Dauer und 30 % Kopplung sind aktiv. 100 simulierte Stunden je Landschaft mit der gespeicherten Konfiguration ergaben rund 1–3 % starke Wetterzeit.
- Lokaler Vergleich mit zwölf Spielfiguren und 942 Wesen, je 300 Serverdurchläufe einschließlich der Zustandsmeldungen. Ohne Wetterprüfung lagen Median und 95. Perzentil bei 2,05 und 2,45 ms, bei dichtem Nebel und Starkwind bei 2,16 und 3,15 ms. Sichtprüfung in WebGL mit Touchsimulation. Der Vergleich auf einem echten iPad bleibt offen.

## 1.3.134 · Kampfgefährten und zweite Chance beim Zähmen · 30. Dezember 2026 · live

- [Neun Tierbegleiter](docs/BEGLEITER.md) mit eigenen Fähigkeiten und sichtbarer Bewegung zum Ziel und zurück. Unter **Heim & Tiere → Tiere** lassen sich Defensiv (Standard, 6 m), Unterstützend (eigener Treffer, 18 m) und Friedlich einzeln speichern. Spezialangriffe frühestens alle zehn Sekunden, auch bei Tierwechsel.
- Pfote für tatsächlichen Schaden und Hilfe, räumliche Tierlaute und 3D-Effekte. Die Einstellungen und Erklärungen sind auf Deutsch, Englisch, Französisch und Spanisch verfügbar.
- Bei Flucht oder Wut nach einem misslungenen Zähmversuch verschonen der automatische Standardangriff und der eigene Begleiter das betreffende Tier zwölf Sekunden lang. Auch bei ausgewähltem Ziel, einem Gegentreffer oder erneutem Anvisieren bleibt die Schonfrist bestehen. Andere Gegner und andere Spieler sind davon unabhängig.
- Das Tier kann den Tierführer bis zu acht Sekunden lang angreifen. Die Meldung erklärt die automatische Zurückhaltung. Ein bewusster Angriff bleibt möglich, ebenso der nächste Zähmversuch, sobald sich das Tier beruhigt hat. Bereits liegende Angriffszauber wirken weiter.
- Der freilebende Sternhirsch ist ein Begleiter und hat jetzt 110 statt 54 Lebenspunkte. Die fünf Reittiere hatten jeweils 75. Jetzt hat der Auenschecke 100, der Steppenfalbe 115, der Frostschimmel 130, das Mondhorn 145 und die Glutmähne 155. Zähmchancen, Futter, Schaden und Reittempo bleiben gleich.
- 1.894 Spieltests und vier MCP-Tests bestanden. Nach Anpassung der Effektpositionen wurden 79 Tests zu Ton, Grafik und Tieren erneut erfolgreich ausgeführt. Lokale Browserprobe mit simuliertem Touch und Sternengeweih erfolgreich. Spielstart und Neuladen wurden vor und nach dem Wechsel bis zum Passwortfeld geprüft.
- Live mit [d520fc1](https://github.com/lweberru/eichenwacht/commit/d520fc1e109fb77943c6e8ea43e39d9b840e6dfc) und Build `ac654e179ac6…`. HTTPS, WSS, geänderte Clientdateien und die Texte des Handbuchs in vier Sprachen geprüft. Beide privaten Sicherungen bestanden die Prüfsummen- und Ladeprüfung. Alle Figuren, ihre Tierbestände und der Tierfortschritt blieben erhalten. Der Abgleich der ausgewählten Felder ergab nur bei einer KI-Figur eine Änderung im Gepäck. Der Folgeplan ist leer.
- Offen für die Spielprobe bleiben die Lautstärke auf dem iPad und das Balancing im länger dauernden Gruppenkampf.

## 1.3.133 · Belagerung, Heim, Bootsfahrt und Zugbrücken · 30. Dezember 2026 · live

- Bei der Belagerung rücken vier Wellen von außerhalb auf ein Tor Lichtfurts vor. Zwei Wachen verteidigen den Durchgang. Die Abwehr passt sich der Torbreite an.
- **Heim & Tiere** hat eigene Reiter für Haus, Boote und Tiere. An Bord öffnet sich die Bootsverwaltung. In Gebäuden entfällt dieser Reiter.
- Boote gleiten zwischen den Positionsmeldungen weiter. Die Besatzung folgt auch in Kurven gemeinsam dem Rumpf.
- Die 11 Brücken über den Hauptfluss und die 14 Nebenarmbrücken haben gewölbte Fahrbahnen. Bei Anfahrt heben sich beide Hälften automatisch. Die Wasserstände bleiben erhalten. Die Animation lässt den Landweg frei, bei einer gleichzeitigen Überquerung können Figuren kurz über der Öffnung erscheinen.
- Die Minimap zeigt keine Schutzkreise mehr. Der Gebietshinweis und die große Karte bleiben erhalten. Im lokalen Browser wurden 0 Kreise auf der Minimap und 22 auf der großen Karte gezählt. Hausmenü, Tor und Brücken wurden ebenfalls im Browser geprüft. Eine Fahrt auf einem echten iPad steht noch aus.
- Spielcode `d1b6ee5` ist auf GitHub und in Produktion, Build `882c6ed6fa9b`. Alle 1.883 Spieltests und vier MCP-Tests bestanden. Die 17 geänderten Clientdateien, alle vier Sprachen, HTTPS und die Spielverbindung wurden live geprüft.
- Beide privaten Sicherungen bestanden die Prüfsummen- und Ladeprüfung. Alle Figuren sind vorhanden. Konten, Häuser, Karten, Spawnpunkte und die geprüften Felder menschlicher Figuren blieben unverändert. Änderungen an Beute, Aufträgen und Runenstaub betrafen nur KI-Figuren. Der abschließende OpenTofu-Plan enthält keine Änderungen.

## 1.3.132 · Waldtümpel, Brandung, Berge, Weltbosse und belebte Orte · 30. Dezember 2026 · live

- An zehn Waldlichtungen wachsen Schilf und Seerosen am Wasser. Eine Libelle fliegt über den Tümpel, ein Frosch springt mit einem leisen Platschen hinein und hinterlässt Wasserringe.
- An Süd- und Ostküste brechen Wellen mit Schaumkronen. Bei Sturm steigt die Brandung, an Stegen bleibt sie ruhiger. Felsgrate zeigen Schichten, Risse, Geröll und unregelmäßige Schneekappen. Wege, Schwimmgrenzen und Kollisionen bleiben unverändert.

- Unter **Admin → KI-Abenteurer** startet „Aufwecken“ die eingestellte Spielzeit und „Schlafen legen“ die Ruhezeit. Der Zeitplan läuft danach selbstständig weiter.
- Wer schon in einem Haus oder Wirtshaus steht, kann eine KI über Team, Gilde oder persönlich an der Tür hereinbitten. Bei einer Zusage geht sie zum Eingang. Der Server prüft den Zutritt erneut. Im Gildenhaus genügt die Mitgliedschaft.
- KI-Abenteurer ziehen passende Stellen aus dem öffentlichen Handbuch heran. Das Spiel prüft selbst, ob der Gast einen Schlüssel hat und ob er das aktuelle Gildenhaus bereits besucht hat.
- Brote mit eingeschnittener Kruste, geschliffene Edelsteine in Goldfassungen, Fische mit Flossen und hängende Blattbüschel sind Teil der 3D-Fassaden. Die Zahl der Zeichenvorgänge bleibt gleich.
- Nach 60 Sekunden ohne Treffer erholen sich Weltbosse um 0,5 % des maximalen Lebens pro Sekunde, solange sie kein Ziel haben. Grüne Kreuze zeigen die Heilung am Boss und in der Weltbosskarte. Jeder Treffer startet die Wartezeit erneut. Champions, Ereigniswellen, Beute und Schaden bleiben unverändert.
- Alle 74 regionalen Betriebe und öffentlichen Gebäude haben bewegte Details. Neu sind unter anderem Brotdampf, schwingende Kräuter, Fischernetze, Stoffbahnen und Wimpel. Marktstände, Brunnen und der Palast haben eigene Aufsätze. Der Rauch folgt wechselndem Wind und steigt im Norden dichter und höher auf. Die Obergrenzen für Rauch, Dampf und Funken bleiben bei 70 und auf niedriger Grafikstufe bei 19 Partikeln.
- Lokale Browserprüfung der Heilung mit einem simulierten Wurzelkönig vor und nach einem Treffer sowie 3D-Sichtprüfung von Läden, Hafen und Sondergebäuden. Die Spielhilfe und das Webhandbuch erklären die Erholung in vier Sprachen. Ein Gerätetest auf dem iPad steht aus.

- Die drei südlichen Wohnwege in Goldhain bleiben auf der Höhe des Stadtkerns. Auch die erhöhten Zugänge in Falkenfels und Hochquell sind geglättet.
- Die Höhenberechnung berücksichtigt beim Weltaufbau die erweiterten Grundstücke und Zufahrten. Die regionalen Plateaus und Bachläufe bleiben erhalten.
- 1.878 Tests im Gesamtlauf und vier separate MCP-Tests bestanden. Lokale 3D-Prüfung der Waldlichtung mit Spielfigur sowie von Froschsprung, Küste und Bergkämmen. Die 35 Landschaftstests prüfen unter anderem beide Grafikstufen. Der Kameraschwenk zeigt die vier Auslagen im lokalen WebGL-Spielrenderer. Prüfung aller 1.578 Wegeabschnitte in zehn Orten und lokaler 3D-Vergleich am Standort X −120, Z 251. Die Kopie aus 1.3.131 ließ sich zweimal laden. Alle 729 Spawnpunkte blieben unverändert und frei.

- Produktion mit Build `de78811cd000` bestätigt. Alle 28 geänderten Clientdateien, vier Sprachfassungen und die Spielverbindung geprüft.

## 1.3.131 · Kampfstatistik, Weltbosse, Tierfährten und Adminbefehle · 29. Dezember 2026 · live

- Build `cff4fd939b90` in Produktion bestätigt. Spielstände, alle 29 geänderten Clientdateien, vier Sprachen und MCP-Wissen geprüft.
- [Weltverwaltung](README.md#weltereignisse-verwalten) mit gezieltem Ruf aller acht Weltbosse. Eine Bestätigung, ein aktiver Boss, reguläre Beute, Reviersuche und PvP-Regeln. Ein Weltereignis kann parallel laufen.
- **Skills → Tierfährte lesen** erlaubt die Suche nach fünf Reittieren und zwei seltenen Begleitern. Die natürlichen Weiden wechseln. Fährtenlesen bestimmt Reichweite, Erfolg, Dichte und Sichtbarkeit der Huf- oder Pfotenabdrücke. Auf den letzten Metern zählt der Blick ins Gelände.
- Mondhorn und Glutmähne als Reittiere, Nebelschweif und Sternhirsch als Begleiter. Bewegliche 3D-Merkmale, [Tierwelt](client/tiere.js), Bestiarium und [Handbuch](HANDBUCH.md#reittiere).
- [Admin-Statistik](README.md#homepage-statistik) für besiegte Monster, Champions und Weltbosse sowie für Weltereignisse. Auswertung pro Art, für heute, sieben oder 30 Tage und als dauerhafter Gesamtstand.
- [Bosschronik und Zählweise](docs/WELTEREIGNISSE.md) mit laufendem Kampf, letzten 24 Abschlüssen, niedrigstem Restleben, Toden und letzten Treffern. Weltereignisse unterscheiden Schwierigkeitsgrad, Elitevariante, Beteiligung und Ausgang.
- In **Chat → / Befehle** wechselt **←/→** am Eingabeende oder **↑/↓** durch die Vorschläge. **Tab** oder Antippen übernimmt die markierte Wahl. `/item Glutrune Legendär 1` setzt den Bestand auf eins. Auch die frühere Schreibweise mit Mittelpunkt bleibt gültig. [Waffenrunen](HANDBUCH.md#legendäre-waffenrunen-im-kampf) erklären die Unterschiede zwischen Monsterkampf und PvP sowie die Zutaten beim Umformen.
- Browserprüfung mit Tastatur und Touch für Auswahl, Nachladen der Namen, Übernahme, Bearbeiten der Menge und Versand bestanden.
- Statistik mit Spielstandkopie aus 1.3.130 zweimal geladen, vier Sprachen bei 390 und 1.024 Pixeln geprüft. 100.000 simulierte Abschüsse über 100 Tage ergeben rund 69 kB für 39 Arten.
- 1.861 Tests bestanden. Alle 266 deutschen und englischen Runenbezeichnungen in der Vervollständigung geprüft. Zusätzlicher Test der Weidewahl mit 960 Platzierungen in einer lokalen Spielstandkopie. Alle hatten eine Einstiegsfährte im passenden Lebensraum. Tierwahl, Bossruf und Abbruch lokal in Chromium mit Touch geprüft. Der Praxistest auf dem iPad steht aus.

## 1.3.130 · Lebendige Ortschaften und Waldrufe · 29. Dezember 2026 · live

- [Geschäfte und Wirtshäuser](docs/ORTSCHAFTEN.md) tragen kleinere, höher montierte Schilder. Türen und Treppen bleiben frei. Markisen und Wirtshaustafeln bewegen sich im Wind.
- Rauch über Kaminen, Funken beim Schmieden und abends einzelne beleuchtete Zimmer. An vier Anlegern schaukeln vertäute Boote und Bojen. Die sparsame Grafikstufe begrenzt Sichtweite und Anzahl der Effekte.
- Eichelhäher, Finken und Meisen rufen aus der Richtung ihrer Flugbahn. Die Umgebungslautstärke regelt die Rufe mit.
- 1.850 Tests bestanden. Lokale 3D-Proben mit acht Fassaden, vier Sprachen und Touch-Bedienung in Stadt, Wald und Hafen. Die Leistungsprüfung auf einem echten iPad steht aus.

## 1.3.129 · Tastenprofile, Holzschilder und Kampfdauer · 29. Dezember 2026 · live

- [Tastenbelegung](docs/TASTATUR.md) mit 25 Plätzen je Kampfschule. Tab wechselt zwischen Kampf und Abenteuer. Neun Tasten bleiben für die Eröffnung und Heilung in beiden Profilen gleich. Auch noch gesperrte Fähigkeiten lassen sich einplanen. Die persönliche Belegung bleibt erhalten.
- [Holzschilder](docs/ORTSCHAFTEN.md) an Werkstätten, Geschäften, den sieben Wirtshäusern und 19 Zufahrten der zehn Orte. Die Schrift gehört zur Vorderseite. Kaminrauch, Markisen und Schmiedefunken sind Vorschläge.
- [Kampfdauer](docs/WELTEREIGNISSE.md) mit 30 bis 40 % mehr Leben für neue Ereignisgegner. Gewöhnliche Gegner auf der Oberfläche ab Mittel erhalten rund 8 % mehr Leben. Figuren kommen bei Stärke 100 ohne Runen auf 380 Leben. Der bisherige Füllstand wird anteilig übernommen. Weltbosse behalten ihre Lebenspunkte. Das Beben und schnelle Trefferfolgen lassen mehr Zeit zum Reagieren.
- 1.847 Tests bestanden. Zusätzlich lokale Browserproben in Chromium, Kampfvergleiche und ein Abgleich der bisherigen Lebenspunkte für alle acht Weltbossarten im Extremgebiet. Build `9a8563840731` ist über HTTPS und WebSocket bestätigt. Offen bleiben echte iPad-Hardware, vollständige Ereignisgruppen und mehrere Teams am Weltboss.

## 1.3.128 · Holzwegweiser · 29. Dezember 2026 · live

An den 29 Wegweisern stehen Ziele und Weglängen direkt auf der Vorderseite der Holzbretter. Jede Spitze zeigt entlang des ersten Straßenabschnitts. Ein Anker kennzeichnet Häfen. Die schwebende Zielanzeige entfällt. Ein Tipp auf Pfosten oder Brett öffnet wie „Lesen“ die vollständige Routenwahl. Die Karte behält ihre Richtungsangaben.

Alle 1.839 Tests bestanden. Die 29 Modelle wurden im Browser von vorn und hinten mit und ohne Schrift gerendert. Auf der Rückseite waren die Bilder jeweils pixelgleich. Der Geometrietest prüft jede Straßenrichtung, die Beschriftungsseite und die antippbaren Spitzen. In Produktion sind der Build `1fe824cd3475`, sechs geänderte Dateien, vier Sprachfassungen, HTTPS und WebSocket bestätigt.

## 1.3.127 · Runenwerkstatt · 29. Dezember 2026 · live

[Werkstatt und Bedienung](docs/RUNENKUNST.md#runenwerkstatt--13127) mit fünf Ausrüstungsplätzen, kombinierter Suche und Gütefilter. Die drehbare Ansicht zeigt die gewählte Rune. Beim Einsetzen und Entnehmen werden auch Änderungen des aktiven Runenworts und der Bosskraft sichtbar. Eigene Bereiche führen zu den zwölf Wörtern, acht Ritualen und der magischen Übungspuppe. Kosten, Beute und Kampfregeln bleiben gleich.

Alle 1.838 Tests bestanden. Browserproben mit simulierten Fingertipps, Maus und Tastatur decken sechs Breiten von 375 bis 1.450 Pixeln, kombinierte Filter, alle vier Bereiche, die Bestätigung der Werkstattaufträge und die 3D-Vorschau mit reduzierter Bewegung ab. Die Werkstatt zeigt bei fehlendem WebGL das Symbol an. In Produktion sind der Build `cf1d7b71181e`, die ausgelieferten Werkstattdateien, vier Sprachfassungen, HTTPS und WebSocket bestätigt. Die Sicherungen vor und nach dem Update ließen sich isoliert laden. Die Runenbestände blieben erhalten.

## 1.3.126 · Erinnerungen und Orientierung · 29. Dezember 2026 · live

[Persönliche Erinnerungen K21](docs/KI-SPIELER.md#k21--persönliches-gesprächsgedächtnis--13126) mit Zustimmung je Notiz, Ersetzen und Vergessen. Vorschläge bleiben 90 Sekunden verfügbar. Fünf Themen je Figurenpaar, 30 Tage ab Bestätigung. Auf der Weltkarte erklären Infokarten sichtbare Symbole, Namen, erkundetes Gelände und 3D-Modelle. Wegweiser zeigen im Vorbeigehen die jeweils nächste Station pro Richtung.

Einmalige Ergänzung freier Gebiete in sechs Landschaftstypen mit rund 20 % mehr Landgegnern. In der Standardwelt 475 → 570. Weltlimit, Straßenabstand, Siedlungen, Portale, bestehende Gruppen und manuelle Änderungen bleiben berücksichtigt. Keine zusätzlichen Dungeon-, Wasser- oder Eventgegner.

Gemeinsam mit 1.3.123 bis 1.3.125 in Produktion. Der Vergleich der beiden Sicherungen bestätigt 474 → 569 Landgegner an 39 zusätzlichen Stellen, unveränderte bisherige Spawnpunkte und keine Änderungen an den geprüften Auftrags- und Inventarfeldern menschlicher Spieler. Build `77b4e5b03a19`, HTTPS, Spielverbindung und die vier Sprachfassungen geprüft.

Prüfung vor dem Einspielen mit 1.836 bestandenen Tests, isolierter Modellprobe und lokalem Browser mit Touch-Bedienung für die Notizen sowie Kartendetails in Flachkarte, Relief, 3D und Dungeon.

## 1.3.125 · Gespräche mit KI-Abenteurern · 29. Dezember 2026 · im Repository

[Freie Gespräche K20](docs/KI-SPIELER.md#k20--freie-gespräche-in-der-rolle--13125) behalten bei Nachfragen das Thema, auch wenn der Name entfällt. Persönliche Geschichte und Charaktereigenschaften prägen die Antwort. Eine fehlerhafte Auswertung erlaubt weiterhin ein Gespräch ohne Spielaktion. Private Antworten fließen nicht in den Weltchat ein.

Alle 1.831 Tests bestanden, darunter 133 in der Testsuite für KI-Abenteurer. Zusätzliche Modellproben mit fiktiven Figuren in allen vier Spielsprachen, Gegenfragen im Team und privaten Gesprächen. Produktion bleibt bei 1.3.122.

## 1.3.124 · Modellwahl und Vergleich · 29. Dezember 2026 · im Repository

Unter **Admin → Weltregeln → Kampf-KI → Modellpakete** können Betreiber Pakete freigeben, die Auswahl einfrieren und zu einem der fünf Vorgänger zurückkehren. Die automatische Rücknahme reagiert auf Fehler und wiederholt langsame Entscheidungen. Die örtlichen Erfahrungen bleiben erhalten.

[Signierte Kanäle, optionale Freigabe und Laborspeicher](docs/SERVERBETRIEB.md#modellpakete-verwalten) und [Architektur mit Messergebnissen](docs/KAMPFMODELLE.md#freigabe-und-betrieb-ab-13124). Die GPU-Sperre koordiniert beteiligte Trainings- und Grafikaufträge.

1.826 Tests bestanden. Isolierter Touch-Test in Chromium, wiederholbare Wegprobe, Kontrolle mit 320 identischen Kampfpaaren und Gegenprobe mit 19 Auffälligkeiten. Produktion und private Spielwelt unverändert.

## 1.3.123 · Wochenverlauf und Versorgungswege · 29. Dezember 2026 · im Repository

Unter **Admin → Weltregeln → Kampf-KI** zeigt „Regionale Tendenzen“ bis zu sieben UTC-Tage pro Landschaft und Monsterfamilie. Die sechs jüngsten Kombinationen erscheinen zuerst. Ältere sind einzeln auswählbar. Tage ohne Beobachtung bleiben erkennbar. „Versorgungswege“ zeigt erfolgreiche Geleite, Verluste und die Einschätzung der letzten sechs Abschnitte.

Nach einem verlorenen Versorgungswagen können allein reisende KI-Figuren bei freier Wegwahl einen Umweg machen. Mut, Zeit und erfolgreiche Geleite ändern die Einschätzung der Strecke. Teamwege und Aufträge bleiben vorrangig. [Funktionsweise und Datenhaltung](docs/KAMPFMODELLE.md#w02--wandel-über-sieben-tage).

1.821 Tests bestanden. Eine Kopie des Produktionsstands 1.3.122 ließ sich isoliert übernehmen und nach einem simulierten Wegereignis mit allen bisherigen regionalen Summen wieder laden. Der Touch-Test in Chromium bei 1.180 × 820 Pixeln mit fiktiven Daten prüfte die Regionsauswahl, Aktualisierung und Bedienung der Schalter. Der Fernkontertest verwendet eine reproduzierbare Straße, damit zufällige Deckung das Ergebnis nicht verfälscht.

## 1.3.122 · Erfahrungen der Spielwelt · 29. Dezember 2026 · live

[Regionale Gewohnheiten](docs/KAMPFMODELLE.md#wie-die-spielwelt-eigene-erfahrungen-sammelt) entstehen aus gewöhnlichen Begegnungen von KI-Figuren mit Monstern, auch in gemischten Teams. Die Welt merkt sich je Landschaft und Monsterfamilie, wie gefährlich Begegnungen verliefen, ob Hilfe ankam und aus welcher Entfernung KI-Figuren angriffen. Die Erfahrungen können Vorsicht, Zusammenhalt und die Bögen beim Umkreisen verändern. Ihre Wirkung lässt nach und kann sich umkehren.

[Admin → Weltregeln → Kampf-KI](docs/SERVERBETRIEB.md#5-kampfmodelle-auswählen) startet mit „Beobachten“. „Anwenden“ aktiviert die Wirkung und „Aus“ pausiert auch das Sammeln. Der Spielstand überlebt einen Modellwechsel. 1.817 Tests bestanden, darunter fünf neue Tests zur regionalen Entwicklung sowie die Prüfung der Adminrechte. Für den Start in Produktion kam ein sechster Test zur einmaligen Vorgabe hinzu. Der Release-Lauf bestand 1.817 von 1.818 Tests. Der zufallsabhängige Test zum Fernkonter der Orkbande bestand beim erneuten Lauf der gesamten Datei mit allen zwölf Tests.

Produktion läuft seit dem 29. Dezember mit [6a3a6fc](https://github.com/lweberru/eichenwacht/commit/6a3a6fc), Build 198d629db1ac… und „Anwenden“. Die erste regionale Beobachtung wurde gespeichert. [Dateibaum und Architektur](docs/KAMPFMODELLE.md#wo-liegen-modelle-und-erfahrungen).

## MCP 1.10.0 · Regelwissen zum Spielbuild · 29. Dezember 2026 · live

Bei der OpenTofu-Aktivierung erzeugt `infra/knowledge.sh` das öffentliche Regelwissen aus dem geprüften Spielbuild. `wissensstand` und die drei Suchwerkzeuge zeigen beiden Rollen die Versionen und `aktuell`. Bei einem fehlerhaften Wechsel bleibt der letzte gültige Stand mit Warnung lesbar. [Betrieb und Nachlieferung](infra/README.md#mcp-dienst).

Geprüft mit 1.808 Spieltests, vier zusätzlichen Labortests und vier MCP-Tests. Der lokale Wechsel 1.3.120 → 1.3.121 → 1.3.120 gelang ohne MCP-Neustart.

Live bestätigt mit [f46067d](https://github.com/lweberru/eichenwacht/commit/f46067dc41b5f8aefc7ae4aa5cdaffed1454a255) ohne Spielneustart. Wissen und Spiel melden 1.3.120, 1.068 Einträge und 318 Gegenstände. Die Suche nach „Kräuterbuch“ liefert drei Treffer. Nach dem nächsten Spielrelease den automatischen Wechsel mit `wissensstand` prüfen.

## Private Lernarena · 29. Dezember 2026 · Labor

Der [Paarvergleich](docs/KAMPFMODELLE.md#gemeinsames-lernen-im-privaten-labor) prüft Handlungsvorschläge aus freigegebenen Beispielen einzeln gegen das synthetische Elternmodell. Erst nach zwei erfolgreichen Wiederholungen und ab 20 verschiedenen bestätigten Mustern beginnt der Vergleich mit und ohne Nachahmung auf 384 unabhängigen Startlagen. Die optionale Kopplung an das eigene GPU-Labor bleibt standardmäßig aus. Keine Änderungen an Spielwelt, veröffentlichten Modellen oder Einwilligung.

Prüfstand mit vier neuen Tests. Im Gesamtlauf bestanden 1.811 Tests. Der Mehrspieler-Neustarttest erreichte bei parallelen Simulationen das Zeitlimit und bestand einzeln in 40 Sekunden. Ein vollständiger Versuch mit künstlichen Vorschlägen hat beide Trainingszweige und die Auswertung geprüft. Für die erste echte Stichprobe reichte die Zahl bestätigter Muster noch nicht aus.

## 1.3.121 · Eigenständiger Server und Kampfmodelle · 29. Dezember 2026 · im Repository

[Betreiberanleitung](docs/SERVERBETRIEB.md) und [Konzept mit Datenwegen](docs/KAMPFMODELLE.md) erklären den CPU-Betrieb mit S7, S13 und M2, die Verwaltung eigener Pakete, lokale und getrennte Trainingsrechner sowie optionale Dienste. Mit `npm run models -- status` die Auswahl für das jeweilige `SAVE_FILE` prüfen. Ein Betreiber kann eine vollständige Kombination ohne Neustart laden und zurückwechseln. Neue Welten starten ohne Erfassung menschlicher Beispiele. Bestehende Lernverzeichnisse bleiben berücksichtigt.

1.808 Tests bestanden. In einer frischen Installation blieben die Spielverbindung beim Paketwechsel und bei der Rücknahme erhalten. Die Prüfung wies eine falsche Prüfsumme ab. Ein isolierter GPU-Zyklus ohne private Beispiele und Berichtsschlüssel ergab in je 3.072 Kämpfen 2.973 Siege und 85 Todesfälle beim Kandidaten gegenüber 2.971 und 83 bei der Referenz. S7 blieb Trainingsbasis. Die bestehende GPU-Serie und die beiden Spielwelten blieben unverändert auf ihrem bisherigen Stand.

Der damalige nächste Schritt P05 ist in 1.3.124 umgesetzt. Menschliche Aktionen sind nur im separaten Vergleich enthalten. Die Integration in gemeinsame Kandidaten bleibt ein eigener Schritt. Zuletzt bestätigter Live-Stand ist 1.3.120.

## 1.3.120 · Monster mit Kurzzeitgedächtnis · 29. Dezember 2026 · live

[Monster-KI M13–M16](docs/MONSTER-KI.md) ergänzt 39 Kampfarten um bis zu 20 Sekunden taktische Erfahrung je Ziel. Rückzüge, Finten, wiederholte Schadensflächen und entkommene Beute beeinflussen die nächsten Schritte. Bewegungsvorlieben bleiben für ein Manöver stabil. Die bisherige Steuerung steht unter Weltverwaltung → Weltregeln weiter zur Verfügung. Der Stand enthält auch die Lagerfeuer- und Grafikänderungen aus 1.3.119.

1.803 Tests und private Spielprobe bestanden. Spielcode `7b461a1`, öffentlicher Build `2234f5b541f9`, private Lernwelt `eeb724910e0c`. Beide Welten melden S7, S13 und M2+ aktiv. Öffentliche Verbindung und vier Sprachen geprüft.

Je 1.682 Spielersiege in 2.000 gepaarten Startlagen. Todesfälle insgesamt 667 → 670, bei Weltbossen 358 → 368. 73.008 Planungen in Bewegungsproben ohne Fehler. 0,61 ms im 95. Perzentil für 100 gleichzeitig aktive Monster. Weltbosse, Wassergegner und iPad-Teleports weiter beobachten.

## 1.3.119 · Private Lernwelt · 29. Dezember 2026

Spielcode `2371091` für die private Probe. Die öffentliche Welt blieb damals auf 1.3.118. [Monster-KI](docs/MONSTER-KI.md) führt die Prüfergebnisse und die offenen Freigabeschritte.

- 39 Kampfarten teilen neun Verhaltensprofile mit Mischformen und individuellen Abweichungen. Zwei Vergleichsgruppen mit je 2.000 Kämpfen ergeben 1.682 Siege für S7 gegen S13 und 1.680 gegen M2. Bei Weltbossen sinkt die Zahl der Siege von 99 auf 96 aus 128. Den neuen Spielerstand wegen deutlich mehr Todesfällen zurückgestellt.
- Im Testmenü vier zusätzliche Übungsgruppen und ein eigener Wechsel für Artverhalten. In der Weltverwaltung unter Weltregeln lässt sich M2 separat schalten. Nur mit geprüftem Zusatzmodell verfügbar. Die Homepage enthält eine aufklappbare Tabelle für alle neun Familien und die Weltbosse in vier Sprachen. Diese Messwerte sind ein fester Prüfstand.
- Feuer machen bleibt draußen auf der ersten Skills-Seite mit Holzbedarf und Sperrgrund. Im Ort erklärt Schlafen, dass kein Feuer nötig ist. Die Serverregeln sind unverändert. Im Nordfrost-Test stieg die Figur vom Frostschimmel ab und entzündete ihr Lagerfeuer mit 717 → 715 Holz.
- Konstante Anzahl von Punktlichtern in der Außenwelt. Fackel und zwei lokale Lichtquellen, bei Konkurrenz die beiden nächstgelegenen. Flammen und Leuchtsprites bleiben sichtbar. Wiederholt langsame Schattenbilder halbieren für sechs Sekunden die Aktualisierungsrate der Schattenkarte. Die Bewegungsprognose verteilt größere Korrekturen unterhalb der Teleportschwelle. Die Leistungsanzeige ergänzt die Änderungen der Programm- und Texturzahl beim langsamsten Bild sowie die Häufigkeit langer Bilder und Timerpausen.
- Browserprobe mit simuliertem Ortswechsel von Nordfrost nach Lichtfurt bei Dämmerung. 39 → 13 Aufrufe von `linkProgram` in den ersten beiden Bildern, beim Lichtwechsel in Lichtfurt 39 → 6. Messung mit unterdrückten Zeichenaufrufen im lokalen Chromium. Keine Messung der tatsächlichen GPU-Dauer in Safari. Auf dem iPad stand zuvor bei einem Bild 4.087 ms im WebGL-Abschnitt. Persönliche Nachprüfung offen.
- 1.799 Tests bestanden. Private Spielprobe mit vier zusätzlichen Gruppen, Wechsel zwischen den Modi und Rückkehr bestanden. VPN-Stand `e84aff30fc61` mit bisherigem privaten Spielstand. Anmeldung und beide Schalter im Browser bestätigt.

## 1.3.118 · Kampfmodus, Teams und Kontoschutz · 29. Dezember 2026

Spielcode `ede6b36`, Produktionsbuild `b0b2752edb6b`. Alle 1.786 Tests, Modellvergleich und Spielprobe bestanden. Im isolierten Browser beide Modi, Wechsel im Kampf, Passwortfehler und erfolgreicher Passwortwechsel samt Rückwechsel geprüft. Beide Welten melden die freigegebenen Modelle als aktiv. HTTPS, WebSocket, acht Clientdateien, vier Sprachen und abschließender OpenTofu-Plan geprüft. Sicherungen vor und nach dem Wechsel geladen. Konten, Karten, Häuser, Spawnpunkte und die geprüften Ausrüstungs- und Fortschrittsfelder menschlicher Figuren unverändert. Zwischen den Sicherungen veränderte sich der Spielstand zweier KI-Figuren.

Nach der privaten Spielprobe für die öffentliche Welt freigegeben. Standard mit den geprüften Ständen S7 und S13. Sofortiger, dauerhafter Wechsel unter **Weltverwaltung → Weltregeln → Kampf-KI**. Bereitstellung, Grenzen und Rückfall in [LERNARENA.md](docs/LERNARENA.md). Nur freigegebene Gewichte, kein automatisches Nachladen. Mehrteam-Balance im Spiel weiter beobachten.

Teamfarbe und gegenseitiger Schutz vor Angriff und Diebstahl haben Vorrang vor Karma. Nach Austritt oder Ausschluss noch zehn Sekunden Schutz für die betroffenen Paare. In der Figurenauswahl unter **Kontoschutz** das eigene Passwort ändern. Andere Sitzungen und gespeicherte Anmeldungen verfallen, der Wiederherstellungscode bleibt gültig.

## Private Lernwelt · 29. Dezember 2026

Separate Spielprobe aus 1.3.117, aktualisiert auf 1.3.118 mit einer ausgewählten Figurenkopie, sieben KI-Profilen und 684 Spawnpunkten. Über **Testwelt** zwischen der bisherigen Steuerung und den festen Modellen für KI-Figuren (Serie 7) und Verfolgung (Serie 13) wechseln. Jorin kämpft auf einer Lichtung gegen Wolf, Bär und Ork. Die längere Übung vervierfacht ausschließlich die Lebenspunkte der drei Übungsgegner. [Bedienung, Grenzen und Betrieb](docs/LERNARENA.md#private-spielprobe-auf-basis-von-13117).

Anmeldung, gerenderte Szene, Modellaufrufe, beide Übungen, Wechsel und Rückkehr am Workserver geprüft. Der Betreiber hat den persönlichen VPN-Test durchgeführt und die Umstellung mit Rückschalter freigegeben.

## Weltbossjagd · 1.3.117 · 29. Dezember 2026 · live

Spielcode `6b91b12`, Build `93c48f6036f9`. 111 Nachprüfungen samt Sprachversionen, Start und Neuladen im Browser, HTTPS und WebSocket bestanden. Sicherungen vor und nach dem Wechsel mit Prüfsummen und Ladeprobe bestätigt. Konten, Karten und geprüfte menschliche Figuren unverändert. Unterschiede bei Rucksack und Aufträgen aktiver KI-Figuren. Dienste aktiv, abschließender OpenTofu-Plan ohne Änderungen.

Mehrere unabhängige Teams können dieselbe Jagd bestreiten. Die persönliche Beuteschwelle beträgt 80 % geteilt durch vier bis 16 aktive Überlebende mit je mindestens 2 % Beitrag. Für den Weltboss gilt ein Zeitfenster von 90 Sekunden, sonst bleiben es 60. Das Team des letzten Treffers erhält bei voller individueller Beteiligung je eine zweite gebundene Marke und 100 Gold. Voraussetzung sind 2 % Beitrag des Schützen oder Angreifers und die Teamzugehörigkeit beim letzten eigenen Beitrag und beim Sieg. Andere Teams behalten ihre regulären Chancen. Kein zweiter Ausrüstungswurf und kein doppeltes Training.

Sieben Reviere schützen bis 50 m um den Erscheinungsort gegen PvP und Diebstahl, einschließlich 15 Sekunden Nachschutz. Grimmfaust bleibt unter den normalen Weltregeln umkämpft. Hinweise in Ereignis, HUD, Karte, Beutehilfe und Handbuch in vier Sprachen. 1.782 Tests bestanden. Keine Modellgewichte und keine neue Kampfsteuerung im Spielrelease.

## Lernarena · 1.3.116 · 29. Dezember 2026 · live

Spielcode `fba3586` auf GitHub und live, Build `4eba69ca244b`. Sicherungen vor und nach dem Wechsel mit Prüfsumme und Ladeprobe bestätigt. Konten, Karten und geprüfte Spielerfiguren erhalten. Änderungen an Fertigkeiten, Taschen und Aufträgen nur bei aktiven KI-Figuren. Dienste, HTTPS und WebSocket geprüft, abschließender OpenTofu-Plan ohne Abweichung.

[Gesamtkonzept](docs/LERNARENA.md#dauerhaftes-lernen-und-gemeinsame-freigabe) · Die Homepage vergleicht neue Abenteurermodelle auf 768 festgelegten Kämpfen mit identischen Gegnern. Drei Linien zeigen Solosiege, Siege ohne Verlust einer Figur und Siege gegen Champions. Weitere Reihen und einzelne Versuche lassen sich aufklappen. Die Monsterverfolgung hat eigene Testwege. Wechselnde Übungsgegner verändern diesen Maßstab nicht. Alle 1.777 Tests bestanden. Touch, Tastatur, schmale und große Bildschirme sowie alle vier Sprachen im Browser bis Serie 13 live geprüft.

Das GPU-Labor startet alle sechs Stunden und veröffentlicht nach Abschluss nur zusammengefasste Ergebnisse. Nach Serie 13 bleibt Serie 7 die Laborbasis. Nächster Schwerpunkt sind Champions und ihre Gruppen. In der Weltbossprüfung gewann der Kandidat zwei von 32 Kämpfen, die Laborbasis drei. Die stumme Gegenprobe im Labor ließ zwölf Kampfausgänge unverändert. Für den erweiterten Vergleich mit freiwilligen Beispielen fehlen noch Daten der aktuellen Fassung. Rudelentscheidungen und eigene Bossmodelle sind offen.

Neue Kampfsteuerung ausschließlich im Labor. Erst nach überlegenem Ergebnis gegen die heutige Spielsteuerung, bestandener Balanceprüfung und gemeinsamer Freigabe über einen Einsatz entscheiden.

## Lernarena · 1.3.115 · 29. Dezember 2026 · live

Spielcode auf GitHub und live mit `8ca2468`, Build `1823ecc2dbb2`. Vorherige und nachträgliche Sicherung samt Prüfsumme und Ladeprobe erfolgreich. Konten, geprüfte Spielerfelder und Karten erhalten. Unterschiede nur bei laufenden KI-Figuren. Dienste, Versionsabgleich über WebSocket und abschließender OpenTofu-Plan ohne Abweichung. Serien 8 und 9 nach der Aktivierung aus dem Labor übertragen. Die bereits geöffnete Homepage wechselte ohne Neuladen von Serie 7 auf 9. Serien 0 bis 9 und die Anzeige auf Deutsch, Englisch, Französisch und Spanisch auch mobil im Browser geprüft.

[Serien 7 bis 9](docs/LERNARENA.md#serien-7-bis-9) · [Technik und Berichte](docs/LERNARENA-TECHNIK.md#9--gemeinsame-beobachtung-für-spiel-und-geländeversuch)

Die [Homepage](https://eichenwacht.klue.de/#lernarena) zeigt signierte, zusammengefasste Laborergebnisse von Testfiguren mit Vergleich und Teilgruppen in vier Sprachen. Die ersten acht Serien sind mitgeliefert. Weitere abgeschlossene Läufe auf dem GPU-System veröffentlichen ihre Messwerte automatisch. Keine Spielerbeispiele oder Modelle auf der Homepage. Die Kampfsteuerung im Spiel bleibt unverändert.

Einmalige Frage in der Figurenauswahl und dauerhafte Einstellung unter „Lernarena“. Für das erweiterte Format ist nach der früheren Stabprobe eine neue Zustimmung nötig. Eine Ablehnung bleibt bestehen. Alle drei Schulen, Solo- und Teamaktionen, aktive Meditation, Deckung und Seitenschritte sind abgedeckt. Keine Übertragung echter Beispiele zum GPU-System.

1.772 Tests bestanden. Lokale Browserproben für die Auswahl und für die vier Sprachen auf der Homepage bestanden. Als Nächstes Solo-Risiken im offenen Gelände überprüfen und bei ausreichend freiwilligen v3-Beispielen den getrennten lokalen Vergleich durchführen.

## Dauerhaftes GPU-Training · 29. Dezember 2026

Alle synthetischen Trainingsläufe der erweiterten Lernarena auf dem dafür eingerichteten GPU-System ausführen. Die Installation bleibt dort erhalten. [Betrieb und Messwerte](docs/LERNARENA.md#wiederholung). Ab Serie 10 neue Startlagen verwenden. Die CPU desselben Systems simuliert und prüft, die GPU trainiert. Der zusätzliche CPU-Vergleich ist optional. Kein automatischer Zeitplan oder Live-Einsatz.

[Serien 2 bis 6](docs/LERNARENA.md#serien-2-bis-6--heilung-und-meditation) · Drei weitere Trainingsläufe mit je 10.000 Kämpfen und 5.000 Aufträgen. Der Plan `mana` erweitert die Formation und Nothilfe um aktive Meditation. In 1.200 neuen Championkämpfen sanken die Todesfälle von 135 bei gesperrter Aktion auf 71 mit Meditation. Das Netz aus Serie 4 bleibt der Kandidat für weitere Laborvergleiche. Erster rein statistischer Abgleich freiwilliger Stabbeispiele mit dem frühen Stabmodell im Arbeitsspeicher. Auffällig wenige Seitenschritte beim Modell. Keine Übernahme echter Daten ins GPU-Training. Nächster Vergleich mit Seitenschritten und Deckung auf weiteren Karten.

Elf Lernarena-Tests bestanden. Im Gesamtlauf bestanden 1.768 von 1.769 Tests, der Netzwerktest überschritt 60 Sekunden. Beide Netzwerktests bestanden im separaten Lauf. Keine Änderung an der Spielwelt oder der Erfassung. Live bleibt 1.3.114.

Serie 1 mit 10.000 Kämpfen und 5.000 Aufgaben abgeschlossen. 518.920 Entscheidungen, 24 Epochen, 11,841 Sekunden CUDA-Training. Alle 75 Buchfähigkeiten vertreten. Bei den normalen Viererteams gab es drei Todesfälle gegenüber einem beim Lehrer. Bei Champions lagen beide bei 25. Die neun Lernarena-Tests bestanden. Der Live-Stand bleibt 1.3.114.

## Vorversuch zur Lernarena · 29. Dezember 2026

[Messwerte](docs/LERNARENA.md#dritte-versuchsreihe) · [Technik](docs/LERNARENA-TECHNIK.md#7-drei-klassen-und-das-gpu-system) · [Infrastruktur](docs/lernarena-infrastruktur.svg)

Drei vollständige Kampfbücher, acht Waffenarten, Teamunterstützung, Tränke, Sprung und Willenskraft. Der neue freiwillige Beobachter prüft bekannte und aktuell mögliche Aktionen. Die alte Zustimmung für die Stabprobe reicht dafür nicht aus. Eine Ablehnung bleibt bestehen. Zum Zeitpunkt des Vorversuchs lief noch 1.3.114.

Der GPU-Versuch mit 10.000 künstlichen Kämpfen und 5.000 taktischen Aufgaben erreichte alle 75 Buchfähigkeiten. Bei 240 Championprüfungen starben 28 Figuren gegenüber 21 beim Lehrer. Nächster Schritt ist die Auswertung nach Rolle und Zeitpunkt der Heilung. 1.767 Tests bestanden. Ablehnen, Zustimmen und Widerrufen im lokalen Touch-Browser geprüft, Sprachwechsel in vier Sprachen. Kein echter Lernbestand im GPU-Lauf. Die Gewichte und Messergebnisse liegen privat im Entwicklungslabor. Die für diesen Versuch freigegebene temporäre Kopie auf dem GPU-System wurde entfernt.

## Lernarena · 1.3.114 · 29. Dezember 2026 · Erfassung live, Training lokal

[Technischer Hintergrund der Kampf-KI](docs/LERNARENA-TECHNIK.md) mit OpenAI Five als Forschungsvorbild, aktuellem JavaScript-Netz, [Entscheidungsdiagramm](docs/lernarena-netz.svg) und geplantem Zusammenspiel von Sprache, Taktik und Reflexen. Das Beispiel lässt sich mit dem Simulationsnetz aus Lauf 4 nachprüfen.

[Architektur und Versuche](docs/LERNARENA.md). Die erste Figurenauswahl bietet einmalig freiwillige Teilnahme ab 18 für das Konto. Später dort einsehbar und widerrufbar. Nur manuelle Entscheidungen mit dem Zauberstab gegen Monster. Bis zu 512 Beispiele je Konto für höchstens 14 Tage, getrennt vom Spielstand. Training und Modelle bleiben auf dem Entwicklungsrechner. Kein geändertes Kampfverhalten.

Drei Läufe mit je 10.000 Trainingskämpfen. Auf 100 neuen Rudelstarts 99, 97 und 91 Siege gegenüber 50 der Regel-KI. Kein Sieg gegen den Champion. Zusätzlicher Versuch mit gemischtem Training. Warnschwellen im Labor. Nächster Schritt ist der manuelle Vergleich mit freiwilligen Beispielen nach mindestens 20 Aktionen. Keine Übernahme ins Spiel. Private Daten und Netze bleiben außerhalb von Git. 1.762 Tests bestanden. Spielstart, Neuladen, WebSocket und Datenschutz in vier Sprachen live geprüft.

## Pflanzenmodelle · 1.3.113 · 28. Dezember 2026 · live

Säulenkakteen wachsen mit zwei bis vier seitlich versetzten Armen, gerippten Stämmen, Dornen und Blüten. Feigenkakteen, Küstenpalmen und Haselsträucher haben ebenfalls je drei Wuchsformen. In der Ferne bleibt die Wuchsform beim Wechsel zum einfacheren Modell erhalten. [Standorte, Darstellung und Messung](docs/KRAEUTERATLAS.md#dekoration).

## Kräuteratlas und Vegetation · 1.3.112 · 28. Dezember 2026 · live

[Konzept und Spielprobe](docs/KRAEUTERATLAS.md). Unter Skills → Kräuter aufspüren oder K → Kräuterkunde → Kräuterbuch findest du die zehn Arten samt Blüte, Lebensraum und Tränken. Gezielte und allgemeine Suche für Menschen und KI. Die Weltkarte zeigt auf Wunsch eigene historische Fundgebiete. In Wiesen, Steppe und an warmen Küsten stehen vereinzelte Sträucher, Säulenkakteen und Palmen als reine Dekoration.

## Weltereignisse · 1.3.111 · 28. Dezember 2026 · live

- [x] [Zehn neue Einsätze](docs/WELTEREIGNISSE.md) mit fünf Schwierigkeitsgraden, wechselnden Zielen und lokalen 3D-Objekten. Von der Wolfsnacht über Belagerung und Unterweltriss bis zu Blutmond und drei Drachen.
- [x] Alle sieben bisherigen Ereignisse haben eine Elitevariante. Gemeinsame Gegenwehr, begrenzte Verfolgung, kurze Sprints und zusätzliche Lebenspunkte ausgewählter Gegner. KI kann etwa Geschütze bedienen oder ein Ritual halten.
- [x] Richtung und Aufgabe im Spiel, Gruppengröße und Belohnung auf der Karte. Wahl von Typ, Schwierigkeit und Elite in der Weltverwaltung. Ruf, Übung, Gold, Runensteine, Titel und Umhang. Anleitung in vier Sprachen.
- [x] Alle 1.744 Tests bestanden. Zwölf Objekte separat in WebGL gerendert. Zusätzliche Stichprobe mit 32 Fernangriffen und anschließendem Rückzug im Konzept dokumentiert.
- [ ] Kampfdauer, Schwierigkeit mit menschlichen Gruppen und Darstellung auf einem echten iPad nach dem Release prüfen.

## Rangliste · 1.3.110 · 28. Dezember 2026 · live

- [x] Über F2 oder Team die Rangliste öffnen. Mein Platz zeigt den persönlichen Weltrang und die Gesamtpunkte und springt zur eigenen Zeile. Namenssuche, Alle, Ohne KI, Nur KI und Nur online lassen sich kombinieren. Die Weltwertung und geteilte Plätze bleiben erhalten.
- [x] Bis zu 20 Figuren pro Seite, direkte Seitenwahl, feste Spaltenüberschriften, kompakte Aufschlüsselung auf schmalen Geräten und ausklappbare Punkteberechnung. An- und Abmeldungen lösen gebündelte Aktualisierungen aus.
- [x] Im Testspiel mit 207 Figuren Suche, Seitenwahl und Touch geprüft. Separate Serverprobe mit 10.000 Testfiguren und 500 Seiten. Alle 1.714 Tests bestanden.
- [ ] Bedienung auf einem echten iPad prüfen.

## Weltverwaltung, KI-Figuren und Geleitschutz · 1.3.109 · 28. Dezember 2026 · live

- [x] Dieselbe Weltverwaltung über die Figurenwahl und **Admin** im Spielmenü. Die Übersicht zeigt Konten, Figuren, aktive KI, Wetter und Ereignisse. Kontensuche mit Sprung zur Figur, Figurendaten und KI-Profil im selben Fenster. Private Befehle bleiben im Chat.
- [x] 3D-Vorschau, freie Wahl oder Zufall je Merkmal und Akzentfarbe bei neuen und bestehenden KI-Figuren. Die Vorschau bestimmt die gespeicherten Werte. Vorschau und Verwaltung mit Touch in einem lokalen Browser geprüft. Ein echter iPad-Test steht aus.
- [x] Versorgungswagen fahren erst nach ausdrücklicher Zusage. Bei einem Hinterhalt halten sie an. Zwei Gegner greifen den Fuhrmann an, wenn sie niemand abfängt. Bei Niederlage bleibt die Materialhilfe offen. Anteile am Weg bleiben beim Wiederanmelden erhalten, das Geleit muss neu übernommen werden.
- [x] Kleine Bewegungsschritte und drehende Räder. KI-Figuren gehen auf geplanten Wegen zwischen Entscheidungen weiter. Ehrgeiz, Geduld, Ort, Ziel, Team und Ausdauer beeinflussen das Tempo ohne Kampfbonus.
- [x] 1.713 Tests bestanden. In 60 simulierten Überfällen konnten Verteidiger abfangen und unbewachte Angreifer den Fuhrmann erreichen. Menüaktionen im lokalen Testspiel und 3D-Modelle separat geprüft.
- [ ] In der Spielwelt auf dem iPad nachprüfen, insbesondere bei vielen Figuren und Richtungswechseln.

## Gemeinsame Schnellleiste und rote KI-Angreifer · 1.3.108 · 28. Dezember 2026 · live

- [x] Die acht Schnellplätze bleiben für Schwert, Bogen und Stab gleich. Wechsel und erneute Anmeldung bewahren die Belegung. Ein erneuter Tipp auf die aktive Waffe hat keine Wirkung. Die rechte Leiste und die drei Spezialangriffe wechseln weiter.
- [x] Bei einem KI-Angriff werden Name und Lebensbalken für den Angegriffenen zwölf Sekunden rot. Auch bei Verkleidung. Für andere Spieler gelten weiterhin ihre eigenen Beziehungen und das sichtbare Karma.
- [x] Beim Kampfvorrat sind Kampfzeit, eigene Zielmengen und Herstellungsdauer unterscheidbar. „Eigene Mengen“ wird bei manuellen Änderungen automatisch aktiv. Die Kräuterwahl nennt die betroffenen Rezepte jeder Schule.
- [x] Enter steht an der Chattaste bei Tastatursteuerung. Komma, Punkt und Minus lösen nur mit klassischer Belegung Spezialangriffe aus.
- [x] Die Sitzhöhe auf Parkbänken folgt den Brettern und den Oberschenkeln der Figur. Für die Wirtshausstühle und Boote gilt weiter die bisherige Sitzhöhe.
- [x] „Ton an“ bei Anmeldung und Figurenwahl steuert den gesamten Spielton und merkt sich die Einstellung in diesem Browser. Die einzelnen Lautstärken bleiben erhalten.
- [ ] Waffenwechsel und Lesbarkeit im echten Teamkampf auf dem iPad beobachten.

## Freie KI-Gespräche und persönliche Kapitelaufträge · 1.3.107 · 28. Dezember 2026 · live

- [x] [K13 bis K19](docs/KI-SPIELER.md) ergänzen Team, Region und Gilde. Eine freie Bitte kann zur Rückfrage, Zusage, Absage oder einem eigenen Vorschlag führen. Gemeinsame Pläne haben höchstens drei Schritte. Die Spielsituation wird vor jedem Schritt geprüft.
- [x] Auf Fragen nach dem Plan beziehen sich Teammitglieder auf den laufenden Einsatz. Sie unterscheiden eigene Vorschläge von vereinbarten Zielen.
- [x] Spielleitung sieht bei aktiven Figuren Ergebnis, Dauer und Zahl der freien Entscheidungen ohne Gesprächsinhalte. Handbuch und Hinweise zum Gesprächskontext in vier Sprachen aktualisiert.
- [x] Persönliche Voraussetzungen bei Brann, Nele, Ida, Tilda und Arvo tragen eine violette Raute zur Annahme. Der Haken steht für eine echte Abgabe. Schnellansicht und Karte führen nach Annahme zum aktuellen Ziel. Im Kapitel stehen Auftrag, Wegpunkte, noch zu sammelnde Menge und ein direkter Verweis auf den Auftrag.
- [x] Getroffene Waldwölfe können im Umkreis von 18 m bis zu zwei freie Rudelmitglieder zu Hilfe rufen, im Startgebiet eines. Deckung und Rückzug bleiben wirksam.
- [ ] Im Alltag auf natürliches Umdenken, unnötige Rückfragen und Last bei vielen gleichzeitigen Gesprächen achten.

## Abgaben, Ortsziele und Teameinladungen · 1.3.106 · 28. Dezember 2026 · live

- [x] Über Brann und anderen Abgabepersonen hat ein grüner Haken Vorrang vor Angeboten. Abgabebereite Kapitel stehen im Gespräch vor neuen Aufträgen. Auch bei Ratsaufträgen sind Rathaus und Ratstisch gekennzeichnet. Die Kartenlegende ordnet alle sieben Zeichen zu.
- [x] Für alle sieben Ortsziele stehen die Aufgabe im zugehörigen Weltereignis, Richtung, erlaubte Beiträge und Festbelohnung im Buch und auf der Karte. Nach einer Lieferung werden die verbleibenden Möglichkeiten angezeigt. Französische und spanische Begriffe für Ziele und Abgaben überarbeitet.
- [x] KI-Teamleitungen oder freie KI-Figuren in der Nähe können auf eine Bitte im Regionschat eine reguläre Einladung aussprechen. Die Annahme bleibt beim Spieler. Bei ausbleibender Antwort gibt es eine persönliche Rückmeldung.

## Abenteuer nachtragen und Aufträge sortieren · 1.3.105 · 28. Dezember 2026 · live

- [x] Nachweise aus älteren Spielständen werden einmal je Figur berücksichtigt. Neue Funde behalten ihr Datum.\n- [x] Bezahlte Geschichten im eingeklappten Verlauf, offene Gaben bei den Aufgaben. Beim Fest sind Ware, Rabatt, Ort und Restzeit direkt zu sehen.

## Rückkehr nach Serverneustarts · 1.3.104 · 28. Dezember 2026 · live

- [x] Für neue Figuren ab 1.3.104 zählt der erste eigene Eintritt nach einem und sieben Berliner Kalendertagen je einmal. Automatische Wiederverbindungen nach Updates und Geräteübernahmen zählen als Fortsetzung. Vorhandene Summen bleiben erhalten.
- [x] Kurzlebige Zuordnung im Spielstand, automatische Bereinigung auch ohne erneutes Anmelden. Tagessummen bleiben 60 Kalendertage abrufbar. Hinweise in der Statistik und im Datenschutz in vier Sprachen.

## Marktgesuche und Spielverlauf · 1.3.103 · 28. Dezember 2026 · live

- [x] [A11](docs/ABENTEUER.md) am Marktstand unter **Gesuche**. Material und Lohn liegen beim Markt. Handwerker liefern die gewählte Güte. Vorräte wirken sich auf sechs Rohstoffpreise aus.
- [x] Admin-Statistik für Einführung, Aktivität und Fertigkeiten. In 1.3.103 war die Rückkehrzählung noch auf eine Serverlaufzeit begrenzt. Langzeitbalance und echte Geräte bleiben offen.

## Hausgalerie und Besuch · 1.3.102 · 28. Dezember 2026 · live

- [x] [A10](docs/ABENTEUER.md) mit vier Ausstellungsplätzen, Anzeige des eingestallten Begleiters, Hausgarten und bis zu drei Besuchern auf Zeit. Der Hausladen bleibt separat verfügbar.

## Verliesregeln und Meisterprobe · 1.3.101 · 28. Dezember 2026 · live

- [x] [A09](docs/ABENTEUER.md) mit neun Ebenenregeln, Hinweisen auf der Karte, Gefahren auf Rampen, Rettungsring, Schatten und neuen Phasen für zwei Kronenwächter. Jede Mechanik erlaubt eine Reaktion ohne Gruppe.
- [x] Eigene Meisterprobe am sicheren Eingang nach dem Kronenschatz. Bei Tod, Trennung oder Ebenenwechsel endet sie. Weltbosse bleiben unverändert.

## Hilfe für die Region · 1.3.100 · 28. Dezember 2026 · live

- [x] [A08](docs/ABENTEUER.md) mit 45 Sekunden Vorwarnung bei der Orkbande, Lager und Folgen für die Versorgung der sieben Marktorte. Aufträge und Karte zeigen die Aufgabe. Ein Sieg, eine Lieferung und die Eskorte eines Versorgungswagens zählen je zwei Punkte.
- [x] Vier Punkte führen nach dem Ereignis zu einem Stadtfest mit Geschenk für Helfer und fünf Minuten Rabatt auf die betroffene Ware. Ein Warenpreis ändert sich um höchstens zehn Prozent. Ohne Hilfe klingen die Folgen nach sechs Minuten ab. Der Startpfad bleibt ausgenommen.

## Pause und Rückkehr · 1.3.99 · 28. Dezember 2026 · live

- [x] A07 bietet beim Wechseln und Abmelden am Feuer oder im geeigneten Haus Schlafen an. Sichere Orte erlauben sofortiges Verlassen. Draußen verschwindet die Figur nach 60 gefahrlosen Sekunden. Kampf und Verfolgung setzen die Frist zurück, die Rückkehr übernimmt dieselbe Figur.
- [x] Aufträge → Deine Rückkehr zeigt auf Wunsch Ranggewinne, Entdeckungen, Fortschritte, offene Ziele, neue Briefe von Bekannten und Änderungen bei Ereignis und Weltboss. Der Rückblick bleibt privat und ist auf die letzte Sitzung begrenzt.

## Kontakte und Kampfberichte · 1.3.98 · 28. Dezember 2026 · live

- [x] [A05](docs/ABENTEUER.md) unter Team → Kontakte mit gegenseitiger Bestätigung, Blockieren und Entfernen. KI-Beziehungen aus gemeinsamen Erlebnissen, Briefwunsch und freiwilliger Hilfe aus dem eigenen Vorrat.
- [x] A06 mit aufklappbarem Rückblick auf die letzten zwölf Sekunden bei einer Niederlage. Unter Team → Kampfbericht den letzten Sieg im Verlies oder über einen Weltboss ansehen und bei Bedarf mit den beteiligten Teammitgliedern teilen.

## Erinnerungsstücke und Ausrüstung · 1.3.97 · 28. Dezember 2026 · live

- [x] [A03](docs/ABENTEUER.md) mit einem Diebesauftrag im normalen NPC-Angebot. Wer das Schmugglerbuch selbst unbemerkt holt und zurückbringt, verdient „Schatten der Gassen“ und Nachtseide. Acht optische Erinnerungsstücke für Rücken, Umhang und Reittier.
- [x] A04 vergleicht im Rucksack und an der Figur Schaden, Tempo, Reichweite, Schutz und Setwechsel. Drei benannte Vorlagen mit Favoriten und Schnellplätzen je Figur. Tastenkürzel je Gerät. Fehlende Teile und verlorene Ränge verhindern einen Teilwechsel.

## Meine Abenteuer · 1.3.96 · 28. Dezember 2026 · live

- [x] [A03](docs/ABENTEUER.md) im Auftragsbuch mit zwölf persönlichen Sammlungen und vier frei an- und ablegbaren Ehrentiteln. Die bisherigen Titel der Hauptgeschichte bleiben erhalten. Neue Nachweise mit Datum, ältere nur aus vorhandenen Spielständen. Der Server bestätigt Funde und Fortschritt. Die Sammlung wird getrennt von den laufenden Positionsmeldungen geladen.
- [x] Alle 1.621 Tests bestanden. Automatische Prüfungen für frühere Spielstände, Beuteanteile, Titelwahl, Sammeln, Herstellung, Gastlieder, erneute Anmeldung, Privatsphäre und Löschung. Touchprobe in einer isolierten Spielwelt. Nach Korrektur von Begrüßung und französischer Bezeichnung des Bestiariums 57 Sprach-, Dialog-, Einstiegs- und Abenteuerbuchtests erneut bestanden sowie beide Texte in der französischen 3D-Ansicht geprüft.
- [ ] Weitere kosmetische Belohnungen und Erfolge für unentdeckte Diebesaufträge. Praxistest auf dem iPad.

## Die verschwundene Lieferung und Entwicklungswege · 1.3.95 · 28. Dezember 2026 · live

- [x] [A01 und A02](docs/ABENTEUER.md) für neue Figuren in sieben Schritten ab Mira. Persönliche Begegnungen, erster Kampf, Schlüssel oder Dietrich, Händlerrettung und einmaliger Nebelumhang im Stillen Hirsch bei vollständigem Abschluss. Laufende ältere Einführungen behalten die bisherige Reihenfolge.
- [x] Vertiefungen im Auftragsbuch und neun frei wechselbare Entwicklungswege unter Fertigkeiten mit eigenem Fortschritt und Übungstipps in vier Sprachen. Alle 1.616 Tests bestanden, darunter Prüfungen für beide Kistenwege, Wiedereinstieg, Überspringen und Profilwechsel.
- [ ] Zeit und Verständlichkeit mit echten Einsteigern auf dem iPad prüfen.

## 3D-Modelle für Nebenquests · 1.3.94 · 28. Dezember 2026 · live

- [x] Beide Fuchsaufträge mit animiertem Rotfuchs und eigener Haltung für das verletzte Tier. Detaillierte Bewohner für vier Questrollen und die neun Verliesrettungen. Überarbeitete Gegenstände für alle zwölf Begegnungsarten. [Details und Testfälle](docs/NEBENQUESTS.md). Alle 1.613 Tests bestanden. Beide Füchse in der lokalen Spielwelt mit verzögertem Laden der Modelldatei geprüft. Live wurden die Auslieferung des Fuchsmodells, die Spielverbindung, der Spielstart und das Neuladen geprüft.

## Persönliches Waffentraining der KI · 1.3.94 · 28. Dezember 2026 · live

- [x] KI-Figuren wählen bei ihrer persönlichen Trainingsjagd die passende Waffenart auch aus dem Rucksack. Der gemeinsame Platz für Bogen und Armbrust blockiert den Lernfortschritt damit nicht mehr. Die Kampfregeln für die Spielenden bleiben unverändert.
- [x] [K06](docs/KI-SPIELER.md) mit Gegenprobe für Waffenwahl, Treffer, Übung, Ausrüstung, Kampfsperre und Teamrolle. Alle 1.611 Tests bestanden.

## Persönliche Abenteuer · 1.3.93 · 27. Dezember 2026 · live

- [x] Nach dem Startpfad vergeben die 16 Bewohner persönliche Abenteuer. Das Buch führt direkt zur richtigen Person. „Etwas anderes?“ wechselt den Vorschlag. Die KI kann das Gespräch und die Alternative gestalten.
- [x] Zwölf individuelle Begegnungen mit Teamhilfe, dazu Jagd, Erkundung, Fachaufträge und zehn verzweigte Ortsgeschichten. Die jüngste Auswahl und besuchte Gebiete beeinflussen neue Angebote. Alle Aufgaben sind allein lösbar.
- [x] Fünf Stufen, regionaler Ruf, Übung in der passenden Fertigkeit, persönliche Lohnentscheidungen und Folgeaufträge. Aktive Altaufträge bleiben erhalten. [Konzept, Spielregeln und Prüfstand](docs/NEBENQUESTS.md).
- [x] 1.609 Tests, Touchprobe in Chromium, Übernahme der bestehenden Welt, Spielstart und Neuladen geprüft. Homepage und Handbuch zeigen die neuen Texte in allen vier Sprachen.
- [ ] N04 · Dauer, tatsächlichen Lernvorteil und Abwechslung im längeren Spielbetrieb auswerten.

## Persönliche Ortsaufträge und Schnellansicht · 1.3.92 · 27. Dezember 2026 · live

- [x] 16 Auftraggeber in zehn Orten. Silja, Levin, Yrsa, Samir und Ivar haben eigene Kleidung, Dialoge und Stimmenprofile. Auch Ortsaufträge und Ortsgeschichten nimmt man direkt bei der jeweiligen Person an und gibt sie dort ab.
- [x] Direkt im Spiel stehen Handlung, Ziel und Fortschritt neben der Richtung. Die Zeile bleibt rahmenlos und lange Ziele dürfen umbrechen. Bei mehreren Aufträgen gehört der Pfeil zur angezeigten Aufgabe.
- [x] Alle 1.600 Tests bestanden. Beide Sicherungen, öffentliche Dateien, Spielstart, Neuladen und Sprachvarianten geprüft.

## Spieleverzeichnisse · 1.3.91 und MCP 1.9.0 · 27. Dezember 2026 · live

Adminbereich Statistik → Besucher → Spieleverzeichnisse zeigt für browsergames.top, Browsergame Index und BrowserMMORPG die Aufrufe von Start- und Spielseite, neue Konten und Welteintritte heute oder über 7 bzw. 30 Tage. Keine personenbezogenen Berichte. Alle 1592 Tests bestanden. Chromium mit lokaler Testfigur bis zum Welteintritt und Auswertung in vier Sprachen geprüft. MCP 1.9.0 liefert die vier Tagessummen je Portal in `homepage_statistik` unter `daily[].values.directories` für freigeschaltete Leser. Beide MCP-Tests und Live-Abruf erfolgreich. Vor dem 27.12.2026 keine Erhebung, erster Tag unvollständig.

## BrowserMMORPG · 1.3.90 · 27. Dezember 2026 · live

Der Footer verlinkt die Abstimmung in DE, EN, FR und ES. Reiner HTML-Link ohne Tracking, Widget, externes Bild oder Spielerkennung. Freischaltung durch das Verzeichnis offen. Alle 1591 Tests bestanden. Chromium lokal und live in vier Sprachen bei 390, 1024 und 1440 px ohne Fremdanfragen oder Überlauf. Spielstart und Neuladen geprüft.

## Ortsgeschichten und freiwillige Zusatzaufgaben · 1.3.89 · 27. Dezember 2026 · live

- [x] Zehn einmalige Ortsgeschichten ab 750 Ruf mit Wahl zwischen Versorgung und Kampf sowie Andenken, vier Sprachen und Ehrensiegel bei 1500.
- [x] Freiwillige Eil- und Schleichboni, KI-Wahl nach Profil und anonyme Auswertung für die Balance.
- [x] Alle 1.590 Tests bestanden. Beide Sicherungen, öffentliche Dateien, Spielstart, Neuladen und Sprachvarianten geprüft.

## Ortsruf und regionale Aufträge · 1.3.88 · 27. Dezember 2026 · live

- [x] [Ortsruf](docs/NEBENQUESTS.md) für zehn Orte. Einwohner, Nebenreihen, Rathäuser und Wirtshausgeschichten geben persönlichen Ruf. Nachweisbare alte Leistungen zählen beim ersten Einstieg.
- [x] Fünf Stufen im Auftragsbuch mit Sammlung, Handwerk, Jagd und Erkundung. Eigene Karte und Rückkehrhinweise, begrenzte Wiederholungen und Einkaufsvorteile. KI-Figuren können regionale Lieferungen erledigen.
- [ ] Ortsgeschichten und weitere Auftragsarten ausarbeiten.
- [x] Alle 1.586 Tests bestanden. Beide Sicherungen, öffentliche Dateien, Spielstart, Neuladen und Sprachvarianten geprüft.

## Mühlbach und Schutzzonen · 1.3.87 · 27. Dezember 2026 · live

- [x] [Mühlbach in Lichtfurt](docs/ORTSCHAFTEN.md) mit gemauertem Zulauf, animierter Strömung am Rad, Straßendurchlass und Ablauf. Die Kutschenwege und die Wasserregeln bleiben gleich.
- [x] Bodenkreise der Schutzzonen in der gesamten Spielwelt entfernt. Schutzstatus, Anzeige unter dem Ortsnamen und Duellringe bleiben erhalten.
- [x] Alle 1.579 Tests bestanden. Beide Sicherungen, öffentliche Dateien, Spielstart, Neuladen und Sprachvarianten geprüft.

## Zehn regionale Ortsbilder · 1.3.86 · 27. Dezember 2026 · live

- [x] [Alle zehn Orte](docs/ORTSCHAFTEN.md) verwenden die freigegebenen Stile. 172 Wohnhäuser und 74 weitere Ortsgebäude, darunter Läden, Herbergen und Rathäuser. Eines pro Ort trägt die Animation aus der Vorschau.
- [x] Die [Ortsgalerie](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-goldhain) bietet die Spielmodelle und die ursprünglichen Entwürfe getrennt an. Auch Eisbucht, Südkap und Nordlicht haben eine eigene Ortsansicht.
- [x] Zugänge, Laufwege, Ausmaße, Uhrtürme, gedeckte und offene Schusslinien am Juwelier in Goldhain sowie Pflaster auf unterschiedlicher Höhe geprüft.
- [x] Alle 1.577 Tests bestanden. Beide Sicherungen, öffentliche Dateien, Spielstart, Neuladen und Sprachvarianten geprüft.
- [ ] Bildzeiten auf dem iPad in der neuen Bebauung nachmessen.

## Regionale Architektur · 1.3.85 · 27. Dezember 2026 · live

- [x] [Zehn drehbare Entwürfe](https://eichenwacht.klue.de/ortschaften.html?lang=de#stil-goldhain) in vier Sprachen. Je Ort ein Leitgebäude mit eigenem Umriss und bewegtem Detail. Tageszeit und Größenvergleich sind verfügbar.
- [x] [Zweite Ausbauphase](docs/ORTSCHAFTEN.md) mit Abnahmeliste. Die Entwürfe werden nur für die Galerie geladen. Spielwelt und Spielstände bleiben unverändert.
- [x] Alle 1.574 Tests bestanden. Beide Sicherungen, öffentliche Dateien, Spielstart, Neuladen und Sprachvarianten geprüft.
- [ ] Nach Sichtfreigabe je Ort die Wohnhäuser und Betriebe für reale Grundstücke ableiten und prüfen.

## Ortskarten, Wege und Sichtweite · 1.3.84 · 27. Dezember 2026 · live

- [x] [Ortskonzept H05 und H09](docs/ORTSCHAFTEN.md). 249 Bauplätze, 29 Gartentore und die Sammelstellen der offenen Welt geprüft. Bestände und Kennungen seit 1.3.80 erhalten.
- [x] Mauern und Gartendetails nur im Sichtbereich von Kamera oder Licht zeichnen. Sichtbare Steine und Pflanzen behalten ihre Geometrie.
- [x] Karte mit Hausgrundrissen, Stadtmauern, Gartenzäunen, Kai und Übungsbahnen. Das [Handbuch](HANDBUCH.md#stadttore-in-lichtfurt) zeigt die Tore und den Weg zu den Lehrkräften.
- [x] Alle 1.572 Tests bestanden. Beide Sicherungen, öffentliche Dateien, Spielstart, Neuladen und Sprachvarianten geprüft.
- [ ] H05 Bildzeiten und Aussetzer auf dem iPad bei hoher Grafikstufe mit Versionsangabe nachtragen.

## Fassaden, Stadtmauern und Wetter · 1.3.83 · 27. Dezember 2026 · live

- [x] [Ortskonzept H02 und H03](docs/ORTSCHAFTEN.md). Zwölf Wohnhausvarianten, Handel und Handwerk, mediterranes Südkap und nordisches Nordlicht. Größenvergleich beider Hafenstile in der Galerie.
- [x] Stadtmauern nur an den Außenzeilen. Neue Karten und Prüfungen für Bewegung und Deckung hinter jeder Häuserreihe.
- [x] 3D-Regen, Schnee im Norden und Schneeränder an Straßen. Admins können Anteil und Dauer der automatischen Wetterphasen speichern. Bisherige Werte bleiben voreingestellt.
- [x] Alle 1.567 Tests bestanden. Beide Sicherungen, öffentliche Dateien, Spielstart, Neuladen und Sprachvarianten geprüft.
- [x] Die noch ausstehende Gerätemessung wird ab 1.3.84 unter H05 geführt.

## Sonderbauten und Spielerhäuser · 1.3.82 · 27. Dezember 2026 · live

- [x] [Ortskonzept H07 und H08](docs/ORTSCHAFTEN.md). Angepasste Höfe, Mühlen, Lager, Schloss, Türme, Leuchtfeuer, Tore und Fundorte. Scheunen und Ruinen geben bis zur Wandecke Deckung.
- [x] Orkpatrouillen umgehen die erweiterten Schutzzonen, auch am Stadtrand von Goldhain.
- [x] Die drei Spielerhäuser behalten Grundstück und Einrichtung. Ein Größenvergleich in der Galerie zeigt die Häuser neben einer Spielfigur.
- [x] Die lokale Ladeprobe erhält alle 684 Monsterstartpunkte und sämtliche Spielerhäuser. Spielstart und Neuladen sowie die Galerie in vier Sprachen geprüft.
- [x] 1.562 Tests bestanden. Spielstart, Neuladen und Sprachwechsel öffentlich geprüft. Beide Sicherungen ließen sich laden.
- [ ] Bildzeiten auf dem iPad und weitere Fassadenvarianten stehen noch aus.

## Ortschaften und Übungsplätze · 1.3.81 · 27. Dezember 2026 · live

- [x] [Ortskonzept](docs/ORTSCHAFTEN.md) in der Spielwelt. 249 Bauplätze in sieben Ortschaften und drei weiteren Häfen. Fachwerkzeilen, Zugänge zu den Vorgärten, Mauerreste und vier große Einfahrten in Lichtfurt. Gelände, Straßen, Deckung und 3D-Karte folgen den neuen Grundrissen.
- [x] Vor Lichtfurts Nordtor übst du bei Garrik mit 12 m Anlauf und bei Elara auf einer 30 m langen Bahn. Abstandsmarken und Strohwände, Schutz vor Spielerangriffen. Deine Waffenreichweite bleibt unverändert. Sivras magische Puppe steht östlich des Tores.
- [x] 1.558 Tests bestanden. Automatische Prüfung der Hauszugänge, Kutschen, Schussbahnen und Rückkehr in umgebaute Straßen.
- [x] Spielstart, Neuladen und alle vier Sprachen öffentlich geprüft. Sicherungen vor und nach der Umstellung erfolgreich geladen.
- [ ] Spielrunde auf einem echten iPad, besonders beim Reiten durch die neuen Stadttore. Weitere Fassaden und Sonderbauten siehe Ortskonzept.

## Lichtfurt · 1.3.80 · 27. Dezember 2026 · live

- [x] [Begehbare Baustudie](https://eichenwacht.klue.de/lichtfurt.html) über die Ortschaftengalerie. Sechs Stationen, Übersicht, zwei Lichtstimmungen, vier Sprachen. Vier geschlossene Häuserzeilen mit zwei Gassen, zwei in Mauerabschnitte eingebaute Zeilen, vier umzäunte Gärten, vier große Tore und sieben Pforten.
- [x] Vier Tests prüfen das verwitterte 3D-Mauerwerk mit Moos, die Gebäude, die Kutschenwege und die Verbindung vom Markt zu allen Grundstücken und Toren.
- [x] 1.555 Tests bestanden. Rundgang mit sechs Stationen lokal geprüft, öffentlich Gasse, Garten, Mauer, Übersicht und Abend. Spielstart und Neuladen vor und nach der Veröffentlichung bestanden. Touch im Browser simuliert.
- [x] Der Rundgang ist abgenommen. Übernahme mit 1.3.81.

## Gemeinschaft · 1.3.79 · 27. Dezember 2026 · live

- [x] Einmaliger kontoweiter Feedbackbonus, Einladung per Link oder lokalem QR-Code, Startpaket und drei Stufen für aktive Spielzeit. Titel in Figurenwahl und Rangliste. Vier Sprachen.
- [x] Adminbereich Empfehlungen mit Tageswerten und Prüfhinweisen. MCP 1.8.0 liefert freigegebenen Lesern nur Summen und Tageswerte.
- [x] 1.551 Spieltests, zwei MCP-Tests, 390-Pixel-Browserprobe mit Ein-Stern-Bewertung, Auszahlung, Titel, Einladung, Startpaket und Statistik. Zeitstufen mit simulierter Uhr.
- [ ] Spätere Ausbaustufe für kosmetische 3D-Belohnungen offen.

## Quellbäche · 1.3.78 live

- [x] Zehn Bäche mit flacheren und steileren Abschnitten, engeren Stromschnellen und breiteren Becken. Das Gefälle bestimmt die Fließgeschwindigkeit.
- [x] Die Wasserfläche teilt sich an einzelnen Steinen im Bach, mit Schaum an den Flanken und einer kurzen Spur stromabwärts. Kies und Ufersteine werden gemeinsam gezeichnet.
- [x] 1.548 Tests bestanden, alle zehn Bachläufe und 56 Teilungen der Wasserfläche geprüft. Browserstart und Neuladen lokal und live bestätigt.

## Spielstart · 1.3.77

- [x] Figurenliste vor den Schutzeffekten anlegen. Ein allgemeiner Startfehler löst keinen Hinweis auf Hardwarebeschleunigung mehr aus.

- [x] 60 gezielte Tests, Spielstart und Neuladen in Chromium lokal und live geprüft.

## Kartenbedienung und Waten · 1.3.76

- [x] Sichtbarer Neigungsregler mit Gradzahl in 3D, synchron mit Maus und Zwei-Finger-Gesten. Das eigene Bergsymbol verändert nur die Höhenbetonung.
- [x] Bedienhinweise in allen vier Sprachen per Maus, Tastaturfokus oder längerem Drücken. Die Zoomtasten erhalten auch im Dungeon Hinweise.
- [x] Menschen und KI-Figuren waten am Ufer. Zwischen einem und 2,2 Metern Uferabstand geht der Schritt in Schwimmzüge über. Augenhöhe, Namensschild und Schutzeffekte folgen der Bewegung. Schwimmtempo und Lernfortschritt bleiben unverändert.
- [x] 1.546 Spieltests, Browserproben in vier Sprachen und Vergleich des Schwimmtrainings in der Testwelt bestanden. Live-Dateien mit Git abgeglichen.
- [ ] Neigungsregler und langes Drücken auf einem echten iPad Air prüfen.

## Gelände und Karte · 1.3.75 live

- [x] Umschalten zwischen Karte, Relief und 3D, Zoom bis 10×, Höhenmessung, Höhenlinien, Wasserfälle und dauerhaft sichtbare erkundete Flächen während der Bedienung. Minikarte mit dezenter Schattierung.
- [x] Geländeangepasste Ackerfurchen und Weizen auf allen sechs Bauernhöfen. Tiergehege unverändert.
- [x] Admin-Teleport mit kopiertem Minuszeichen, Kartenkoordinaten und Dezimalwerten.
- [x] 1.541 Spieltests, 6.480 Halmpositionen und Zoom bei gedrückten Fingern im Browser geprüft. Ausgelieferte Clientdateien stimmen mit Git überein.
- [ ] Flüssigkeit und Leserlichkeit auf einem echten iPad Air prüfen.

## Vier Sprachen, Hochland und Kampfhinweise · 1.3.74 live

- [x] [Vier Spielsprachen](docs/SPRACHEN.md) mit öffentlichem Handbuch, Spracheingabe, KI-Gesprächen und getrennten Übersetzungen für gemischte Teams.
- [x] Runenfunde ab Selten und Ausrüstung ab Episch erscheinen weltweit. Die Chancen auf Beute bleiben gleich. Monsternamen zeigen bekannte Schwächen und Widerstände unter der Lebensleiste.
- [x] Hochland bei Falkenfels, Hochquell, Weidenbrück und Goldhain. Zehn animierte, flache Quellbäche mit kleinen Wasserfällen und Geräuschen in der Nähe. Die Schwimmgrenzen bleiben gleich.
- [x] 56 zusätzliche Gesangsfassungen. 1.536 Spieltests bestanden. Beide Sicherungen, Spielverbindung und Browseransichten auf Französisch und Spanisch geprüft.

## Spielerfeedback · 1.3.73 und MCP 1.7.0 live

- [x] 1.526 Spieltests im Gesamtlauf bestanden. Der dort nach 60 Sekunden abgebrochene Netzwerktest bestand einzeln ohne Änderung. Beide MCP-Rollentests bestanden.
- [x] Deutsch und Englisch, Gäste mit Löschcode, Kontoänderung pro Version, neun Sternkategorien, separate Schwierigkeit und zwei optionale Texte.
- [x] Geschützter Posteingang mit Status und CSV, Verteilungen, Verlauf und Versionsvergleich. Browserprüfung mit isolierter Testwelt, mobil und am Desktop.
- [x] Vier lesende MCP-Werkzeuge nur für erweiterte Lesezugänge, Textfreigabe standardmäßig aus. Keine Analysekennung im Browser.
- [ ] Bei künftigen Änderungen an Tracking, Embeds oder KI-Anbietern die Informations- und Einwilligungspflichten neu prüfen.

## KI-Teamrollen und Frosttroll · 1.3.72 live

- [x] 1.525 Tests bestanden. Spielverbindung, Anleitung in beiden Sprachen und beide Sicherungen geprüft.
- [x] Im Teamchat per Sprache und Text Rollen vorschlagen, selbst übernehmen und abfragen. Die KI kann ablehnen. Zusagen gelten bis zum Wechsel, Austritt oder Sitzungsende.
- [x] KI-Fernkämpfer fächern sich hinter dem Nahkämpfer auf. Heilung und Verspotten berücksichtigen die abgesprochenen Rollen. Sonderangriffe beachten ihre Reichweite.
- [x] „Vier gegen den Frosttroll“ mit vier KI-Figuren neu aufgenommen. 27 Sekunden ungeschnittener Kampf mit neuem Titelbild und synchronisiertem Spielton auf Start- und Presseseite.
- [ ] Rollenabsprachen im gemischten Team mit echter Spracheingabe ausprobieren.

## Zielwahl der Monster · 1.3.71 live

- [x] 1.521 Tests bestanden. Spielverbindung, Anleitung in beiden Sprachen und beide Sicherungen geprüft.
- [x] Normale Gegner bleiben zunächst drei Sekunden beim selben Ziel, Champions und Dungeonbosse fünf, Weltbosse sechs. Neue Treffer verlängern diese Frist nicht.
- [x] Bei höchstens 30 % Leben und in Reichweite bleiben Gegner am Opfer. Verspotten, Deckung, Flucht und die aktive Nahkampffront am Weltboss bleiben wichtig.
- [x] Nach der Frist können Nahkämpfer abfangen oder mehrere deutlich stärkere Angriffe das Ziel wechseln lassen. Laufender Flächenschaden, Brand und Blutung drehen Monster mit gültigem Ziel nicht mehr um.
- [x] Im Testkampf gegen den Frosttroll hielten vier KI-Figuren die Aufstellung mit fünf Heilungen und einmal Verspotten.

## Eingeschränkter Autoangriff · 1.3.70 live

- [x] 1.518 Tests bestanden. Spielverbindung, Anleitung in beiden Sprachen und beide Sicherungen geprüft.
- [x] Nur aktuelle Angreifer oder persönliche Gegner aus den letzten zwölf Sekunden. Auswahl, bloße Nähe oder die Kämpfe anderer Gruppenmitglieder reichen nicht aus.
- [x] Nahkampf automatisch mit 160°, voller Reichweite und 90 % Tempo. Stab, Bogen und Armbrust automatisch mit 90°, 75 % Reichweite, 75 % Tempo im Stand und 50 % in Bewegung. Beim Gegnerwechsel 0,7 Sekunden zum Zielen.
- [x] Manuelle Standardangriffe und Fähigkeiten gehen vor. Volles manuelles Tempo und volle Reichweite bleiben erhalten. Schaden und Kosten pro Einsatz bleiben gleich.
- [ ] Spielgefühl beim Rückwärtslaufen und Gegnerwechsel auf dem iPad prüfen.

## Medien und Presse · 1.3.69 live

- [x] Alle 1.498 Tests mit unverändertem Stand bestanden, einschließlich Neustart und Downloads in beiden Sprachfassungen.
- [x] Drei Spielszenen, fünf weitere Filme zum Aufklappen, acht MP4- und acht Titelbild-Downloads. Der gemeinsame Katalog enthält Anzeigezeiten, Sprache und Bildformat.
- [x] Wiedergabewechsel und Layout für 390, 768 und 1440 Pixel geprüft. Keine MP4-Anforderung vor dem Abspielen.
- [ ] Neue Aufnahmen mit der tatsächlichen Sprache, dem Format und der gerundeten Dauer im Katalog ergänzen.

## Videogalerie · 1.3.68 live

- [x] Alle 1.498 Tests bestanden, einschließlich Bereichsabrufen für alle acht Filme und deren Titelbilder.
- [x] Ein Player für 15 Filme pro Seitensprache, acht neue Filme mit Originalsprache und Einzelzugriff auf der Medienseite. Instagram und YouTube sind externe Links.
- [x] Lokaler Chromium-Test bei 375 und 1400 Pixeln Breite mit Bildwechsel, reduzierter Bewegung und Wiedergabe im Hochformat.
- [ ] Bei weiteren Aufnahmen den Katalog und die Titelbilder ergänzen.

## Deckung im Kampf · 1.3.67 live

- [x] 1.498 Tests bestanden. Spielverbindung, Anleitung in beiden Sprachen und beide Sicherungen geprüft.
- [x] Massive Gebäude einschließlich Spielerhäusern, gedrehte Mauern, Torpfeiler, Baumstämme und hohe Erzfelsen schützen in beiden Richtungen. Freie Durchfahrten, Kronen und andere Figuren bleiben durchlässig. Abbau und Nachwachsen ändern die Deckung.
- [x] Zielring, automatische und manuelle Angriffe, Flugzeit und Flächenschaden berücksichtigen Deckung. Die große Weltboss-Schockwelle bleibt eine Gefahr für die ganze Gruppe. KI-Figuren suchen einen Weg um das Hindernis.
- [ ] Im freien Spiel die Deckung an Gebäudeecken und Felsen aus verschiedenen Kamerawinkeln beurteilen.

## Kampfrichtung und automatischer Standardangriff · 1.3.66 live

- [x] 1.489 Tests bestanden. Spielverbindung, Anleitung in beiden Sprachen und beide Sicherungen geprüft.
- [x] Die vordere Hälfte einschließlich beider Seiten ist für gerichtete Angriffe offen. Die Auswahl bleibt beim Wegdrehen erhalten. Der Ring wird grau. Angriffe ins Leere, Rundumschläge, Hilfe und bereits liegende Felder bleiben möglich.
- [x] Im Kampf dreht die Kamera die Figur. Rückwärts 70 %, seitwärts 85 %, vorwärts 100 % mit Sprintoption. Die Beine beider Figurenmodelle folgen der Bewegung, der Oberkörper dem Angriff. KI-Schützen können zurückweichen und die Front im Blick behalten.
- [x] Standardangriff im Kampf mit regulären Kosten, Sichtprüfung und Waffenpause. Manuelle Fähigkeiten lassen sich vormerken. Unter **Einstellungen → Spiel & Figur** pro Browser abschaltbar.
- [ ] Praxistest auf dem iPad mit gleichzeitigem Drehen, Zurückweichen und Zaubern.

## Fertigkeiten, Tasten und Wirtshausmusik · 1.3.65

- [x] [Alle 47 Fertigkeiten samt Zeitvergleich](docs/FERTIGKEITEN.md). Gewichtete Punkte mit Restfortschritt, Vorschau unter K und Schutz vor mehrfacher Gutschrift. Die acht Waffen behalten bis 50 das bisherige Tempo. Die vier Grundwerte, Runen und Bossboni behalten ihre Regeln.
- [x] Dauerhafte Ränge. Wiedereinüben ab 40 aktiven Stunden ohne Einsatz. Bei einer Niederlage bleibt die Wahl zwischen Bergen und Zurücklassen. Neue und bestehende Figuren erhalten fünf aktive Stunden Schutz. Verbindungsabbruch und Neustart verlängern keine Lernabzüge.
- [x] Direkttasten aller drei Bücher nach frei, belegt und gesperrt geordnet. Besitzwechsel nach Bestätigung, automatische Rückkehr der Standardaktion und angepasste Hinweise.
- [x] [22 Arrangements](docs/AUDIO.md) in beiden Sprachen in den sieben Wirtshäusern und im Hörraum. Die übrigen sechs behalten die Originalbegleitung. Sprache, Reihenfolge, Dauer und Silbenzeiten bleiben gleich.
- [x] Alle 1.475 Tests bestanden. Nach Ergänzung des Webhandbuchs 54 gezielte Tests erneut bestanden. Chromium mit Maus und simuliertem Touch, beide Sprachen, Umbelegen in drei Büchern, Lernanzeige und Wiederbelebung. HTTPS, WebSocket, Sicherungen und Zeitmarken sowie je ein Bereich aller 56 Aufnahmen im Livebetrieb geprüft.
- [ ] Langzeitwerte mit neuen Figuren vergleichen. Kombination mit Umschalt auf einer physischen Mac-Tastatur und Gesangsverständlichkeit auf iPad-Lautsprechern prüfen.

## Kampfvorrat und Alchemie · 1.3.64

- [x] [Konzept mit Kosten aller 75 Buchfähigkeiten und Vergleichsrechnung](docs/KAMPFVORRAT.md). Je eine Materialsorte, vier Alchemierezepte ab Rang 0, berechnete Anwendungen im Buch für Magie sowie auf Favoriten und Schnellplätzen aller Schulen.
- [x] Handwerk mit Verbrauchsschätzung, anpassbaren Zielmengen, Ersatzpflanzen, Fundorten und abbrechbarer Serie mit Bestandsbalken und Übungsanzeige. Mehr Ertrag beim Sammeln abhängig von Fertigkeit und Glück.
- [x] Einmaliger gebundener Startvorrat. Championpakete mit gespeicherten Anteilen und Gold nach Lebenspunkten für Champions und Weltbosse.
- [x] Alle 1.462 Tests bestanden. Isolierte Touch-Browserprobe auf Deutsch und Englisch mit Mengenänderung, Teilserie, Abbruch und Restzählern. Tests für Migration, geteilte Belohnung, Übung, Rangwechsel und Unterbrechungen.
- [ ] Auf dem iPad echte Sammelwege und den Goldzufluss in Gruppen prüfen. Die Zielzeiten beruhen auf Modellrechnungen.

## Gespräche mit der Band · 1.3.63 live

- [x] Freie Gespräche per Text oder Sprache mit allen fünf Musikern. Jede Rolle hat eigene Vorlieben, die letzten vier Gesprächsrunden bleiben vorübergehend in der Sitzung.
- [x] Alle 28 Titel können als Gastlied angeboten werden. Regulärer Preis, Gegenangebot und Freirunde werden erst nach ausdrücklicher Bestätigung wirksam.
- [x] Eine vereinbarte Gesangssprache gilt für alle im Raum für genau ein Lied, anschließend kehren Ortsprogramm und persönliche Sprache zurück.
- [x] Browserprobe mit Spielmodell und isolierter Welt in beiden Sprachen. Nachträgliche Sprachwahl bei gleichbleibendem Titel und Goldpreis, Gegenangebote, Abbruch, geschützte Sprachausgabe und echte Audiodateien geprüft. Separate Mikrofonprobe mit synthetischen Stimmen, einzelne Wörter wurden falsch erkannt.
- [x] Alle 1.452 Tests bestanden, Sicherungen und Live-Stand mit Build `3e4cbe77a9f9…` geprüft.
- [ ] Freihandprobe auf einem echten iPad mit Musik und verschiedenen menschlichen Stimmen.

## Musikwünsche im Wirtshaus · 1.3.62 live

- [x] An allen sieben Orten das örtliche Repertoire hören, per Titel oder Nummer wählen und per Sprache oder Schaltfläche bestätigen. Alle fünf Bandmitglieder können antworten.
- [x] Fünf Gold oder ein Getreide für einen Krug von der Wirtin. Einmalige Bestätigung, keine Abbuchung bei konkurrierenden Wünschen, Abbruch oder schon laufendem Lied.
- [x] Gemeinsame Liedfolge mit sanftem Wechsel, geschütztem Wunschlied, lokaler Sprachfassung und synchroner Bühnenbewegung.
- [x] Browserprobe in beiden Sprachen in Lichtfurt mit Touch und eingespeisten Transkripten. Kauf mit beiden Zahlungsmitteln, Abbruch bei allen fünf Bandmitgliedern, Musikwechsel mit echten Audiodateien. Separate Spracherkennung mit synthetischen Stimmen.
- [x] Alle 1.446 Tests bestanden, Sicherungen und Live-Stand mit Build `5959d040dee7…` geprüft.
- [ ] Auf dem iPad mit echten Stimmen, Wirtshausmusik und Freihand-Mikrofon testen.

## Einladungen im Regionschat · 1.3.61

- [x] Nahe KI-Gefährten wägen offene und namentliche Rufe individuell ab. Bis zu vier gleichzeitig, mit Sprachausgabe im Regionschat und erneuter Prüfung der Reichweite.
- [x] Ein gemeinsames Orklager, getrennt von der Orkbande. Nach einer Zusage begleitet die Figur den Rufer, wartet bei Bedarf und kämpft vor Ort. Eine Nachfrage bei Absage ist innerhalb von 90 Sekunden möglich.
- [x] Belegte Figuren behalten ihre Aufgabe. Bereits gebildete Teams bleiben bestehen. Ohne gültige Zusage entsteht kein Auftrag.
- [x] Live mit den Teamänderungen aus 1.3.60. HTTPS und WebSocket bestätigt. 1.440 Tests bestanden. Isolierte Modellprobe mit Zusage und Absage, Laufprobe bis zum Orklager und Touch-Browsertest mit simulierter Spracheingabe in DE und EN.
- [ ] Im Spiel mit mehreren Menschen die Lautstärke der Regionsgespräche und den gemeinsamen Weg zum Lager prüfen.

## Natürlicher Teamchat · 1.3.60

- [x] Schreiben und Diktieren im gewählten Teamkanal ohne zusätzliche Empfängerauswahl. Eindeutige Vor- und vollständige Namen, Rückfrage bei Namensgleichheit.
- [x] Freie KI-Beiträge einschließlich Schweigen. Nur tatsächliche Antworten laufen über die NPC-Stimmen. Bei eindeutig an Menschen gerichteten Nachrichten bleibt die KI außen vor.
- [x] Hinweis bei aktiven KI-Mitgliedern sowie Handbuch und Datenschutzhinweise auf Deutsch und Englisch.
- [x] 1.436 Tests bestanden. Chromium mit Touch auf Deutsch und Englisch, einschließlich simulierter Diktate. Isolierte Modellprobe mit zwei erfundenen Figuren, Erwähnung, gezielter Frage und unterschiedlicher Entscheidung über dieselbe Jagd.
- [ ] Auf dem iPad echte diktierte Figurennamen und den Gesprächsfluss in gemischten Teams prüfen.

## Teamgespräche und Direkttasten · 1.3.59

- [x] Nach dem Kampf nach dem nächsten Ziel fragen oder zwischen Wellen eine kurze Jagd vorschlagen. KI-Mitglieder entscheiden einzeln, begründen ihren Standpunkt und können sich gegenseitig oder von Menschen überzeugen lassen.
- [x] KI-Antworten im Team werden mit den NPC-Stimmen vorgelesen. Per Sprache eine Nachricht an Team, Region, Gilde oder Welt richten oder den Kanal wechseln.
- [x] Kurze Rückfragen für 90 Sekunden im selben Team. Erneute Prüfung der erreichbaren Ziele vor einer Jagd, Vorrang für Gefahren und bestehende Einsätze. Rückmeldung auch bei ausgefallenem Dialogdienst.
- [x] Eigene Direkttasten für alle 25 Zauber und 50 Kampfkünste. Auswahl im Buch und Anzeige rechts. Pro Figur, Kampfschule und Browser gespeichert.
- [x] 1.433 Tests bestanden. Live über HTTPS und WebSocket bestätigt. Isolierte Tests mit Zustimmung, Ablehnung, Mehrheitswechsel und Ausfall. Modellprobe mit zwei erfundenen Figuren und gegensätzlichen Entscheidungen. Browserprobe mit Touch im Teamchat und DE/EN in allen drei Büchern.
- [ ] Gesprächslänge und Spieltempo mit echten Gruppen beobachten. Physische Mac- und iPad-Tastaturen im Spiel prüfen.

## Turmwache · Modellaufrufe und Anbieterstatus vom 2. Januar 2027

Die Turmwache unterscheidet Fehler bei KI-Modellaufrufen von Sprachmeldungen. DOT erhält bei zeitlicher Übereinstimmung die betroffene STACKIT-Komponente, die Wartung oder Störung und den Quellenlink. Die Zuordnung bleibt eine Vermutung. Eine Wartung allein erzeugt keinen Fall. Die Turmwache fordert für diese Meldungen keine lokale Reparatur an.

Geprüft mit `node turmwache/test.mjs` und einer isolierten Auswertung der öffentlichen STACKIT-Meldung. Offen bleibt die genaue Ursache eines einzelnen Fehlers, da das Spiel Verbindungsfehler, Zeitüberschreitungen und fehlerhafte Modellantworten zusammenfasst.

## Turmwache · Browserprüfung vom 27. Dezember 2026

- [x] [Spielstart bis zur Anmeldung](turmwache/README.md) mit Erstaufruf und Neuladen regelmäßig sowie nach Versionswechsel prüfen. Wiederholte Fehler als möglichen Client-Bug melden. Keine Reparatur oder Freigabe.
- [x] 40 Turmwache-Tests. Der Vergleich in isolierten Welten erkannte den JavaScript-Referenzfehler in 1.3.76. Erstaufruf und Neuladen mit 1.3.77 lokal und auf der Turmwache erfolgreich.

## Turmwache · Befehlspläne · MCP 1.6.0 · 26. Dezember 2026

- [x] [Stufe 6](turmwache/README.md) mit einzeln signierten Befehlslisten, separatem Ausführungsdienst und Protokoll je Schritt. KI-Auswahl für TLS-Zeitgeber, Zertifikatserneuerung, nginx und MCP. Andere Eingriffe bleiben manuell.
- [x] Live aktiviert. 1.433 Spieltests auf Basis 1.3.59, 35 Turmwache-Tests, zwei MCP-Rollentests, Modellproben und Browserprüfung mit sechs simulierten Befehlen.
- [ ] Erste echte Plananzeige und Wirkung nach ausdrücklicher Admin-Freigabe in DOT prüfen.

## Turmwache · Planfreigabe · MCP 1.5.0 · 26. Dezember 2026

- [x] [Stufe 5](turmwache/README.md) erstellt fallbezogene Reparaturpläne für manuelle Umsetzung und legt sie dem Betreiber über DOT vor. Eigene Fassungen und Entscheidungen im Journal, keine zusätzlichen Ausführungsrechte.
- [x] Live aktiviert. 28 Turmwache-Tests, zwei MCP-Rollentests, 1.422 Spieltests auf Basis 1.3.58, Browserprüfung des Admin-Ablaufs sowie isolierte Modellproben mit unbekanntem Fehlerbild und unklarem Backup.
- [ ] Qualität der Vorschläge bei realen Störungen und Darstellung der ersten Plananfrage im privaten DOT-Chat prüfen.

## Turmwache · Diagnoseagent · 26. Dezember 2026

- [x] [Stufe 4](turmwache/README.md) mit neun begrenzten Werkzeugen, zusätzlicher Fehlerzählung, Diagnose bei Rückfall, ausbleibender Erholung und unklarem oder gestopptem Reparaturversuch. Verlauf und gekennzeichnete KI-Einschätzung über die gebundene DOT-Verbindung.
- [x] Native Werkzeugaufrufe und Antworten mit dem konfigurierten Llama 3.3 70B in isolierten Fällen geprüft. 22 Turmwache-Tests, zwei MCP-Rollentests und 1.422 Spieltests bestanden. Keine Änderung der Spielversion oder Reparaturrechte.
- [ ] Trefferqualität und die Schwelle für OS-Fehler bei echten Vorfällen prüfen.

## Monster, Teams im Regionschat und magische Übungspuppen · 1.3.58

- [x] Besiegte Monster kippen um und zerfallen. Räumlicher Todesschrei und Aufprall, kurze Texte für Champions und acht individuelle letzte Botschaften für Weltbosse. Beute und Zielwechsel bleiben sofort verfügbar.

- [x] Einladungen und Beitrittsanfragen bis 40 m in derselben Region, auch bei Dunkelheit. Lokale Mitglieder machen die Gruppe erkennbar. Verborgene Figuren bleiben geschützt.
- [x] [Runenkunst](docs/RUNENKUNST.md) mit verständlicheren Aktionen und animierten Übungspuppen bei Tharion und Sivra. Kostenloser Vergleich aller 133 Steine und zwölf Wörter auf Deutsch und Englisch.
- [x] 1.422 Tests bestanden. In Chromium geprüft wurden Touch-Einladungen und Beitritte bei 12 m Sichtweite, Runenproben in beiden Sprachen, Fallbewegungen von acht 3D-Modellen und das Timing der Aufprallgeräusche. Praxistest auf dem physischen iPad offen.

## Durchlaufende Wirtshausmusik · 1.3.57

- [x] [Sieben Wirtshausprogramme](docs/AUDIO.md) mit je vier Liedern laufen nach der gemeinsamen Serverzeit. Auch bei kurzen Besuchen hört man wechselnde Passagen. Manuelles Weiterschalten bleibt auf den eigenen Besuch beschränkt.
- [x] 1.413 Spieltests bestanden, darunter 43 gezielte Audiotests. Chromium-Probe mit echten Streams, zwei zeitversetzten Gästen, Deutsch und Englisch, allen sieben Orten und Rückkehr nach einer Pause. Hörprobe auf dem physischen iPad Air steht aus.

## Turmwache · Adminfreigabe · 1.3.56 und MCP 1.4.0

- [x] [Adminanmeldung und Einzelfreigabe](turmwache/README.md) für genau einen zusätzlichen verschlüsselten Backup-Upload nach einem vorübergehenden HTTP-Fehler. Separate Bestätigung, Protokoll und Größenkontrolle. Kein Löschlauf und kein Zugriff des Modells auf Befehle.
- [x] Chromium mit isoliertem Admin, abgelaufene Anmeldung, Widerruf, Neustart, Doppelabruf und simulierte Speicherantworten geprüft. Keine echten Störungen für den Test erzeugt.
- [x] 1.409 Spieltests, elf Turmwache-Tests und beide MCP-Rollentests bestanden. Live sind Einzelfreigabe, anonyme Ablehnung und der separate Helferkanal geprüft.
- [ ] Die Wirkung beim nächsten echten, freigegebenen Backup-Vorfall im Journal nachprüfen.

## Abenteuerchronik und 3D-Profile · 1.3.55

- [x] [KI-Web 03 bis 05](docs/KI-WEB.md). Drehbare Spielmodelle, Kampfkünste, Runen, Lernfortschritt, Ziele und Beziehungen zwischen KI-Figuren. Tages- und Siebentagesbilanz mit Favoritenfilter. Keine freien Biografien, Chattexte oder genauen Orte in der öffentlichen Antwort.
- [x] 1.409 Tests bestanden. Chromium mit Touch, Maus und Tastatur auf Deutsch und Englisch, auch ohne WebGL und mit reduzierter Bewegung. Alle sieben Ausrüstungsansichten aus der gesicherten Welt im lokalen Renderer geprüft. Ein physisches iPad wurde nicht geprüft.

## Die Abenteurer von Eichenwacht · 1.3.54

- [x] [KI-Web 01 und 02](docs/KI-WEB.md). Öffentliche KI-Karten mit Porträts, Tätigkeit, Zielen, lokalen Favoriten und UTC-Tageszahlen auf der deutschen und englischen Homepage. Die Chronik erfasst neue Ereignisse ab diesem Stand.
- [x] Chromium-Touchprobe mit sieben Testfiguren, Breiten 390/820/1180, Favoriten nach Neuladen und Sprachwechsel. Gesamtprüfung siehe Übergabe.
- [x] 3D-Porträt, Lernchronik und Rückblick in 1.3.55 ergänzt.

## Fließende Sprachausgabe · 1.3.53

- [x] [Aufträge und Dialoge](README.md#sprachausgabe) laden jeweils einen Folgeabschnitt voraus. Web Audio plant die Stimme direkt nach der vorigen ein und berücksichtigt das gewählte Tempo. Stopp, Fensterwechsel im Spiel und Sprachwechsel verwerfen vorbereitete Abschnitte.
- [x] 1.403 Tests bestanden. Chromium-Touchprobe mit drei Piper-MP3s, 200 ms simulierter Antwortzeit je Abschnitt, Tempo 1,15 und Abbruch der Wiederholung. Beide Folgeaufnahmen rechtzeitig dekodiert und ohne zusätzliche Pause eingeplant.
- [ ] Hörprobe einer mehrstimmigen Szene auf dem iPad bei noch nicht gespeicherten Serverstimmen.

## KI-Teamsuche, persönliche Ziele und Stadtwachen · 1.3.52

- [x] [KI-Figuren](docs/KI-SPIELER.md) fragen bei bestehenden Teams im Regionsradius an. Anlass, Prüfung bei Annahme und Pausen schützen vor überholten oder wiederholten Anfragen.
- [x] Weltbossziel mit Vorratsplanung und Sieg durch eigenen Beitrag. Runenwortziel mit passenden Gegnern, Werkstatt, echten Kosten und geschützten Sockeln.
- [x] [Freies Geleit](README.md#karma-und-stadtwachen) mit Countdown und Erklärung an der Wache. Erneuter Karmaverlust beendet es. Wachen verfolgen über Viertelgrenzen des eigenen Orts hinweg.
- [x] 1.399 Tests bestanden. Zusätzlich alle 15 Posten mit und ohne Geleit, Touchprobe in Chromium mit KI-Anfrage auf Deutsch und Englisch und zehn simulierte Minuten mit zwölf KI-Figuren geprüft.
- [ ] Im Live-Spiel gemischte Gruppe bei Graurücken, echtes iPad und langfristige Entwicklung des Markts beobachten.

## Beitrittsanfragen in der Region · 1.3.51

- [x] [Teammenü](README.md#teams-und-heilung) mit lokalen Gruppen, einer offenen Anfrage pro Person, Rücknahme und Entscheidung durch die Leitung. Ein sichtbares Mitglied in Regionsreichweite (40 m) genügt. KI-Leitungen berücksichtigen ihre Beziehung zur anfragenden Figur.
- [x] 1.389 Tests bestanden. Zusätzliche Beitrittsprobe über zwei WebSocket-Verbindungen in einer isolierten Welt bestanden. Fünf neue Tests für Nähe, Berechtigungen, Ablauf, erneute Anmeldung, letzten Platz und KI. Touchprobe in Chromium mit 1180 × 820 auf Deutsch und 375 × 670 auf Englisch. Offen bleibt die Bedienprobe auf einem echten iPad.

## Weltboss-Entscheidungen und Warnrufe · 1.3.50

- [x] 1.384 Tests bestanden, einschließlich Regionsreichweite, Rückzug, gezielter Ansprache und Bossgedächtnis nach Neustart.

- [x] [KI-Abenteurer](docs/KI-SPIELER.md) wägen vor einem Weltbosszug Besetzung, Vorräte und frühere Niederlagen ab. Ein ungeeigneter Boss verdrängt andere Weltereignisse nicht mehr. Die Verwaltung zeigt den Grund.
- [x] „Greift Graurücken nicht an!“ im Regionschat, Team oder in der Gilde veranlasst den Rückzug bei den angesprochenen Figuren. Eine antwortet im selben Kanal. Eine fremde Gruppe mit menschlichen Spielern behält die Entscheidung.
- [ ] In der Live-Welt die Häufigkeit erfolgreicher KI-Expeditionen und das Ausweichen im Gelände beobachten.

## Push-Meldungen der Turmwache · MCP 1.3.0 · 26. Dezember 2026

- [x] [Betriebsereignisse](mcp/README.md#betriebsereignisse-ab-mcp-130) für die gebundene Verbindung. Signierte Meldungen über neue Störungen, offene Probeentscheidungen, Erholung, Rückfall und Abschluss. Keine automatische Entscheidung. Spielversion 1.3.52 unverändert.
- [x] 1.399 Spieltests, acht Turmwache-Tests und beide MCP-Rollentests bestanden. Live hat der MCP über den privaten Kanal fünf Ereignisse erkannt. Authentisierter Serverstatus und anonyme Ablehnung geprüft.
- [ ] Plugin neu scannen und Abo mit Dot testen. Der Stundenabruf bleibt bis zur bestätigten Zustellung im Chat aktiv.

## Turmwache · 1.3.49 und MCP 1.2.1

- [x] Stündlich aktualisierte Tagesübersicht und befristete Links für Probeentscheidungen über den bestehenden Serverstatus. Vier Tests des Operators und beide MCP-Rollentests bestanden.
- [x] Optionaler Betriebsbericht getrennt von Freigaben und Spielstand. [Turmwache](turmwache/README.md) mit Betriebsjournal, DOT-Lesezugang und Probeentscheidungen ohne Reparaturfunktion. 1.375 Spieltests sowie getrennte MCP- und Operator-Tests bestanden.
- [ ] Schwellen im Probebetrieb prüfen, zweiten Alarmweg und unabhängigen Zugang einrichten.

## KI-Verhalten nachvollziehen · 1.3.48

[K11](docs/KI-SPIELER.md). Unter **Welt verwalten → KI-Abenteurer → Aktualisieren** siehst du die aktuelle Aufgabe, die Bewaffnung als Kampfrolle und je nach Situation den Grund für die Entscheidung. Freie Abenteurer bringen Überschüsse auch gezielt zum nahen Markt. 1.374 Tests bestanden.

## Berufe und Spielerhandel · 1.3.47

[K10](docs/KI-SPIELER.md). KI-Figuren können am Markt überschüssige Waren aus ihrem Beruf anbieten und fehlende Zutaten für die eigene Herstellung von Menschen kaufen. Jede Figur bezahlt mit ihrem eigenen Gold. 1.372 Tests bestanden.

## Geächtete · 1.3.46

[K09](docs/KI-SPIELER.md). Je nach Persönlichkeit wählen Geächtete ihre Ziele unterschiedlich. Nach einer Wiederbelebung meiden sie dich zwei Minuten. Gute KI-Gefährten helfen gegen einen beobachteten Überfall durch eine rote KI. 1.369 Tests bestanden.

## Freundschaften · 1.3.45

[K08](docs/KI-SPIELER.md). Bekannte KI-Figuren treffen sich im Wirtshaus. Bitte im Team eine befreundete Figur mit „Merle, schreib mir“ um einen privaten Brief beim nächsten Login. Verwende den tatsächlichen Namen. „Merle, keine Post“ widerruft die Bitte. 1.367 Tests bestanden.

## Dungeon-Expeditionen · 1.3.44

[K07](docs/KI-SPIELER.md). In der Nähe eines Eingangs kann dir dein KI-Team in dieselbe Dungeoninstanz folgen. Halte an einem Siegel und gehe nach der Freischaltung zur Treppe. 1.364 Tests bestanden.

## Persönliche Vorhaben · 1.3.43

[K06](docs/KI-SPIELER.md). Unter **KI-Abenteurer** siehst du das aktuelle Vorhaben einer Figur. Sie kann über mehrere Spielphasen auf ein Trainingsziel, Reittier oder einen Begleiter hinarbeiten. 1.362 Tests bestanden.

## Absprachen · 1.3.42

[K05](docs/KI-SPIELER.md). Im Teamchat verstehen KI-Spieler „Warte hier 2 Minuten“, „Treffpunkt hier“, „Heile mich bitte“, „Bereit?“ und „Abbrechen“. Bei einem Treffpunkt zählt deine Position beim Absenden. Vorangestellte Namen sprechen einzelne Mitglieder an. 1.360 Tests bestanden.

## Gruppenkampf · 1.3.41

[K04](docs/KI-SPIELER.md). KI-Mitglieder schützen bedrängte Magier und Schützen, helfen bei der Heilung und ziehen sich bei Gefahr hinter die Front zurück. 1.357 Tests bestanden.

## Unterwegs · 1.3.40

[K03](docs/KI-SPIELER.md). Versetzte Gruppenplätze, kurze Wartezeiten, Straßenwahl und Wirtshausrast. Sitzplatz und Rückweg in allen sieben Gaststuben geprüft. 1.354 Tests bestanden.

## Beziehungen · 1.3.39

[K02](docs/KI-SPIELER.md). KI-Abenteurer berücksichtigen frühere gemeinsame Erlebnisse bei Einladungen, Teamgrüßen, Überfällen und privaten Gesprächen. Bis zu 32 Beziehungen je Profil. 1.352 Tests bestanden.

## KI-Abenteurer · 1.3.38

[Entwicklungsplan K01–K11](docs/KI-SPIELER.md). Die zehn Charakterzüge verändern die lokalen Entscheidungen und ergänzen den Kontext bestehender Modellaufrufe. Keine zusätzlichen Anfragen. 1.349 Tests bestanden, Profiländerung mit Touch in Chromium geprüft.

## Projekt und Mitarbeit

[GitHub](https://github.com/lweberru/eichenwacht) · [Beiträge einreichen](CONTRIBUTING.md) · [Nichtkommerzielle Lizenz](LICENSE.md) · [Drittbestandteile](THIRD_PARTY.md)

Seit dem 19. Dezember 2026 führt die [Projektübergabe](docs/UEBERGABE.md) neue Mitwirkende und Agenten zum letzten bestätigten Live-Stand, den zuständigen Modulen und den nächsten Prüfungen. Die folgenden Abschnitte bleiben die vollständige Übersicht über Spielumfang, Grenzen und offene Aufgaben.

## 3D-Ausrüstung · 1.3.37 · 26. Dezember 2026

- [x] [Passform A04](docs/AUSRUESTUNG_3D.md) für 24 Vorlagen und zwölf abgeleitete Körperformen. Griffe, Umhang, Helm, Ring, Kette und Runen folgen den gemessenen Stellen am Körper. Sechs Rüstungsbereiche verwenden die gemeinsame animierte Oberfläche. Der linke Handschuh der Bergzwerg-Magierin ist vom Gürtel getrennt.
- [x] [Fünf Sets in der Vorschau](https://eichenwacht.klue.de/voelker.html?set=5) in beiden Sprachen. Rollen, Körperformen, Wechsel und Zurücksetzen in Chromium und WebKit geprüft.
- [x] Zehn Figuren im lokalen Rendervergleich. 43 registrierte Geometrien auch nach 40 Wechseln, vorher 337. Bildzeiten und Zeichenaufrufe vergleichbar. Einzelwerte stehen im Konzept.
- [x] 1.3.37 mit Build `0bb3ed56dbbd…` live. Alle 1.346 Tests bestanden. Sicherungen, Spielstände, Dienste, Clientdateien, beide Sprachfassungen und Spielverbindung geprüft. Abschließender OpenTofu-Plan leer.
- [ ] Auf dem iPad Air längere Kämpfe mit Reittieren und aktiven Runen messen.

## Mythische Runen · 1.3.36 · 26. Dezember 2026

- [x] [Runenkunst R08–R12](docs/RUNENKUNST.md) mit acht Bosskräften, sechs Güten, Fragmenten pro Figur, Pechschutz, Taron, Ritual bei Tharion, Adminvorschau und KI-Werkstattbesuchen. Die Wurfchancen für Ringe bleiben gleich.
- [x] [3D-Vergleich](https://eichenwacht.klue.de/#runen), einstellbare Leuchteffekte, überspringbare Verschmelzung und zweisprachige Erklärung. 128 simulierte Bosskämpfe und 576 Duelle. Die Vergleichstabelle steht im Konzept.
- [x] 1.3.36 mit Build `755900d5fdbf…` live. Alle 1.343 Tests bestanden. Lokale Vorschau in Chromium und WebKit, Sicherungen und Spielstandvergleich, Dienste, HTTPS, WebSocket, Clientdateien und beide Sprachfassungen geprüft. Abschließender OpenTofu-Plan leer.
- [ ] Wirkung und Bildzeiten auf dem iPad Air prüfen. Bei Duellen auf Rang 50 mit menschlichen Spielern besonders Bogen gegen Magie beobachten.

## MCP 1.1.3 · 26. Dezember 2026

- [x] Getrennte Sitzungscookies für parallele Freigaben. Fehlerkennungen MCP-01 bis MCP-06 für abgelaufene Formulare, Herkunft, Cookies, Eingabe, Codewahl und erneute Einlösung.
- [x] Beide Rollen lokal mit einem und zwei Formularen geprüft. Live blieb nach Abbruch im zweiten Fenster das erste gültig.
- [ ] Persönliche Dot-Freigabe bestätigen.

## MCP 1.1.2 · 26. Dezember 2026

- [x] OAuth-Freigabe in Chromium korrigiert. Beide Rollen lokal geprüft, öffentlicher Formularversand mit ungültigem Testcode bis zur Codeprüfung bestätigt.
- [ ] Persönliche Dot-Verbindung nach neuem Anmeldestart bestätigen.

## MCP 1.1.1 · 26. Dezember 2026

- [x] Anzeigename, Beschreibung, Homepage und fünf PNG-Größen beim Verbindungsaufbau. Mit beiden Rollen im SDK getestet und Bilddateien live verglichen.
- [ ] Darstellung im persönlichen Dot-Client prüfen.

## KI über MCP · Spiel 1.3.35 und MCP 1.1.0 · 26. Dezember 2026

- [x] [Spielwissen für angemeldete Konten](mcp/README.md), OAuth mit Einmalcode und Widerruf. Eigene Freigabe für Admin-Auswertungen über die Statistikseite. Ausschließlich Lesezugriff.
- [x] Spielerzahlen alle fünf Sekunden, Tageshöchststände, Mittelwert und maximal 60 Tage Verlauf. Eigener Dienst mit separatem Release.
- [x] Beide Rollen lokal mit dem MCP-Client geprüft, einschließlich verbotener Direktaufrufe. Beide Freigaben im Browser erstellt und widerrufen.
- [x] 1.333 Spieltests und Handbuchprüfung bestanden. Beide Dienste live, Export und anonyme Ablehnung geprüft. Das Spielwissen umfasst 306 Gegenstände und 976 Einträge.
- [ ] Verbindung im persönlichen Dot-Client prüfen. Spielwissen bei neuen Regeln mit dem nächsten MCP-Release aktualisieren.

## Alle regulären Runen in 3D · 1.3.34 · 26. Dezember 2026

- [R08](docs/RUNENKUNST.md) ergänzt Blut und Spalt auf allen sieben Waffen sowie 20 Motive auf Brustschutz, Armschienen, Stiefeln und Amuletten. Auch die Anprobe, die Hände in der Ichperspektive und der [öffentliche Vergleich](https://eichenwacht.klue.de/#runen) zeigen die jeweils sichtbaren Plätze. Die Kampfwerte bleiben gleich.
- Erhabene Zeichen auf den Steinen und Gravuren am Avatar teilen sich alle 25 Konturen. Die Animation folgt den Gelenken. Fünf Plätze starten versetzt im Abstand von 2,4 Sekunden.
- Live mit Build `deb2ac2a78e8…`. 1.331 Tests bestanden, davon der Neustarttest im zweiten Lauf. Spielstand, Versionswechsel, HTTPS und WebSocket geprüft.
- Lokal in Chromium und WebKit geprüft. Im isolierten WebKit-Test mit 32 vollständig bestückten Figuren und 24 Stichproben blieben bei niedriger Grafik maximal 936 zusätzliche Dreiecke pro Bild. Die Sichtprüfung und eine Messung im laufenden Spiel auf dem iPad stehen aus.

## Stadtwachen und automatische Bereinigung · 1.3.33 · 26. Dezember 2026

- Alle sieben Ortszentren erhalten eine weitere Patrouille. Die 15 Wachen haben je 3.600 Leben und 48 Grundschaden. Sie erkennen Geächtete bis zwölf Meter im selben Ort, sprinten kurz und behalten das Ziel bis 30 Meter Abstand. Verkleidung, Unsichtbarkeit und freies Geleit bleiben wirksam.
- Geächtete können sich vor Entdeckung zu Fuß verbergen. Wachen erkennen Schleichende auf zwei Meter. Rote KI-Figuren versuchen gelegentlich zu schleichen oder mit den regulären Kosten Unsichtbarkeit oder Schattenmantel zu nutzen.
- Die Fackel bleibt bei knapper Landung am Ufer an. KI-Figuren springen gelegentlich über schmale Bäche, wenn ein sicherer Landeplatz erreichbar ist. Bauern haben 1.000 Leben bei unverändertem Schaden.
- Der [Releasewechsel](infra/README.md) hält nach erfolgreichem Start zwei vorherige Versionen für die Wiederherstellung vor. Vor dem Entpacken wird Speicher freigegeben und eine Reserve von 1 GiB eingeplant. Spielstände, Sicherungen und Sprachmodelle sind ausgenommen.
- Live mit Build `e6f9633da9fb…`. 1.327 Tests bestanden. 24 alte Installationen entfernt, Prüfsummen aller drei verbliebenen Versionen bestätigt, rund 11 GiB frei. Spielstandvergleich, Dienste, HTTPS und WebSocket geprüft. Persönlicher Test mit einer geächteten Figur noch offen.

## Waffenrunen, Teamchat und deutsche Stimmen · 1.3.32 · 26. Dezember 2026

- Der Chronist und Tharion sprechen auf Deutsch mit Thorsten High. Mira erhält eine ruhigere MLS-Stimme mit eigenen Satzpausen. Die englischen Rollen und die Stimmen der Spieler bleiben unverändert.
- Nach dem Einblenden oder Umbruch des HUD folgt der Verlauf der neuesten Zeile. Wer ältere Nachrichten liest, behält die Position bis zum eigenen Senden. KI-Teammitglieder lassen sich über **@Name** direkt ansprechen. Kurze Rückfragen nach einer Begrüßung funktionieren ohne Wartezeit des Gesprächsmodells.

- [R07](docs/RUNENKUNST.md) gibt Glut, Frost und Sturm eigene Bewegungen auf Schwert, Bogen, Stab, Axt, Streitkolben, Rapier und Armbrust. Sie sind an der Figur, aus der Ichperspektive, beim Anprobieren und in der Werkstattvorschau sichtbar. Die Homepage zeigt drei Beispielwaffen.
- Die Güte des Steins bestimmt die Darstellung. Auf niedriger Grafik oder ab zwölf Metern bleibt ein vereinfachtes Leuchten, ab 25 Metern die Gravur. Die Leuchtfolge beeinflusst weder Treffer noch Kampfboni.
- Live mit Build `b3419dab9b5e…`. 1.312 Tests bestanden. Chromium und WebKit prüften die Vorschau, 32 parallele Runeneffekte und den Teamchat mit einer KI-Figur.
- Die übrigen regulären Runenarten folgten mit 1.3.34. Der Lasttest auf dem iPad bleibt offen.

## Homepage-Statistik · 1.3.31 · 26. Dezember 2026

- [x] Eigene Seite unter `/statistik`, verlinkt im Fußbereich der deutschen und englischen Homepage. Die Weltverwaltung enthält keine Statistik mehr.
- [x] Der Zugang benötigt ein aktives Admin-Konto und liefert ausschließlich die Tageswerte. Die Statistikverbindung kann weder Figuren auswählen noch die Welt verwalten. Die bisherigen Zähler und Kampagnenlinks bleiben erhalten.
- [x] Alle 1.304 Tests und die Handbuchprüfung bestanden. Chromium prüfte den Link, die Adminanmeldung, den Zeitraumwechsel und das Abmelden mit Testdaten. Kein seitlicher Überlauf bei 390 Pixel Breite.

## Statistik & Marketing · 1.3.30 · 26. Dezember 2026

- [x] Alle Admins öffnen die Statistik in der Weltverwaltung. Der Server prüft jede Anfrage. Die Ansicht zeigt die Startseite pro Tag, Quellen, Kampagnen, Seitenaufrufe, Spielklicks, neue Konten und Welteintritte für einen, sieben oder 30 Tage mit Vorperiodenvergleich.
- [x] Feste Kategorien und Tagessummen über 60 Kalendertage. Kein Nutzerprofil, keine Zuordnung von Konten zu Kampagnen. Deutsche und englische Datenschutzhinweise aktualisiert.
- [x] Alle 1.304 Tests und die Handbuchprüfung bestanden. Chromium mit isolierter Welt und Touch prüfte den Weg von der markierten Startseite zur Registrierung und zur Adminstatistik. Auf 390 Pixel Breite kein horizontaler Überlauf. Offen bleibt die Prüfung am echten iPad.

## Runenwörter und Tharions Einführung · 1.3.29

- [Alle zwölf Wörter](docs/RUNENKUNST.md) wirken ab drei passenden angelegten Runen mindestens seltener Güte. Die schwächste legt die Stärke fest. Das Buch merkt sich Entdeckungen pro Figur. Bei mehreren Treffern ist genau ein Wort aktiv. Wechsel außerhalb des Kampfes.
- Die Figur und die Werkstatt führen zum Runenbuch. Es zeigt passende und fehlende Runen, deren Plätze und die Wirkung. Inschriften, Schriftrollen und Gespräche geben Hinweise. Im Adminprofil sind drei Testgüten für jedes Wort verfügbar. Der Test lässt das echte Buch und Gepäck unverändert.
- Tharion erklärt in fünf freiwilligen Abschnitten das Sammeln, die Plätze, die Kosten, das Verschmelzen und Winterjäger. Die Einführung lässt sich auf Deutsch und Englisch lesen und anhören. Das letzte Blatt führt zum Buch oder zum Üben mit Leihsteinen.
- Live mit Build `f4d92ea770a1…`. 1.303 Tests bestanden. Alle zwölf Wörter, das Adminprofil und Tharions fünf zweisprachige Sprechtexte geprüft.
- Offen bleiben der Vergleich der Rollen in längeren PvE- und PvP-Kämpfen, die Abnahme auf dem iPad sowie eigene 3D-Effekte und mythische Steine.

## Einsetzen, Entnehmen und Kampfboni · 1.3.28

- Die [Runenwerkstatt](docs/RUNENKUNST.md) bearbeitet ein Stück pro bestätigtem Auftrag. Rune, Zustand und Signatur folgen dem Stück durch Handel, Hauslager, Beutel und Bergung. Das angelegte Stück bleibt bei der Bearbeitung angelegt. Schnelltasten folgen dem Stück beim Einsetzen und Entnehmen.
- Alle 25 regulären Runen wirken in fünf Güten. Waffe, Brust, Armschienen, Stiefel und Amulett haben je einen aktiven Platz. Nur die gezogene Waffe zählt. Direkte Treffer, Folgeschaden und Flächen haben getrennte Regeln.
- 50 Staub pro gültiger Gravur, einmalige Wahl einer seltenen Rune und einmaliges gratis Einsetzen dieser Rune pro betroffener Figur. Tharions Brief steht in beiden Werkstätten. Alte Gravuren geben keinen Bonus mehr.
- Im Admin-Testprofil sind 125 Varianten in fünf Plätzen frei kombinierbar. Beta 50 und 75 erhalten je Stufe und Platz eine echte Wahlrune mit Werkstattkosten, auch bei bereits vergebenem Beta-Start.
- Live mit Build `5aaed1f9d1f6…`. 1.291 Tests bestanden. Adminprofil, Beta-Auswahl und beide Werkstätten in isolierten Testwelten geprüft.
- Offen bleiben Runenwörter, mythische Steine, individuelle Animationen und Balanceprüfungen in längeren Kämpfen auf echten Geräten.

## Einstieg in die Runenwerkstatt · 1.3.27

- Tharion und Sivra öffnen die Werkstatt per Namensschild, Aktionstaste oder E auch während der kurzen Pause nach einer Aktion. Erst die Arbeit mit eigenen Runen erfordert Kampfende. Die Werkstatt im Rucksack kann beide Wege auf der Karte markieren.
- Eine freiwillige Übung zeigt die Verschmelzung aller 25 Arten mit Leihsteinen und drehbarem Ergebnis. Sie verbraucht und verschenkt nichts. Reiserunen und Gravuren werden separat erklärt.
- Für echte Aufträge öffnet der Rucksack die gewählte Rune. Ohne Auswahl schlägt die Werkstatt eine bezahlbare Verschmelzung vor, sofern eine möglich ist. Fehlende Beträge, Staubertrag und die zweite Bestätigung sind sichtbar.
- Live mit Build `1ac577538c09…`. 1.279 Tests bestanden. Beide Werkstätten mit Chromium und WebKit in getrennten Testwelten geprüft.
- Das Einsetzen und Entnehmen bleibt eine Vorschau. Die alten Gravuren gelten bis zur gemeinsamen Umstellung weiter. Gerätetest am iPad offen.

## 3D-Anprobe, Gegenwehr und Ausweichen · 1.3.26

- Die drehbare Ansicht löscht jede alte Pose vollständig. In der Einzelansicht und auf den 98 neu gerenderten Ausrüstungsbildern unterscheiden sich die Stufen durch zusätzliche Bauteile wie Zacken, Schuppen und Fassungen. Die Symbole haben einen neutralen Hintergrund. **Anprobieren** zeigt das Stück an der eigenen Figur, ohne etwas anzulegen. In der Welt behalten nahe Waffen und Schilde ihre Verzierungen. Feine Rüstungsdetails sind für die Einzelansicht und Symbole ausgearbeitet.
- Die **Sockelvorschau** zeigt geeignete Kombinationen und geplante Preise für Einsetzen und Entnahme. Das eigentliche Binden und die Umstellung alter Gravuren bleiben offen.
- Zwölf Sekunden nach einem KI-Angriff kann man ohne eigenes Ziel den nächsten erreichbaren Angreifer bekämpfen. Reichweite, Sicht und Schutzregeln gelten weiterhin. Bei einem ausgewählten Gegner wirken Heilung, Lebensstrom und Mondschutz auf die eigene Figur. Ein gewähltes Teammitglied bleibt Empfänger.
- KI-Figuren suchen auch in Angriffspausen einen Ausweg aus gefährlichen Zauber- und Jägerflächen. Fesseln und Betäubung gelten weiterhin. Sie kennen keine versteckten Fallen im Voraus.
- Live mit Build `d460656ceb0b…`. 1.276 Tests bestanden. Drehung, Anprobe, Sockelvorschau und Zielwahl in Chromium und WebKit geprüft. Geräteabnahme und Messung der Bildrate auf dem iPad stehen aus.

## Runenwerkstatt und Ausrüstung in 3D · 1.3.25

**Live geprüft am 26. Dezember 2026** · 1.263 Tests bestanden. Werkstatt, Einzelansicht und Qualitätsvergleich in isolierter Welt mit Chromium und WebKit geprüft. Sicherungen, Spielstände, HTTPS, WebSocket, beide Sprachfassungen und abschließender OpenTofu-Plan in Ordnung.

- [x] [Runenkunst](docs/RUNENKUNST.md) mit 25 Zeichen in fünf regulären Güten, persönlicher Beute, Handel, Runenstaub, Schutz vor Verarbeitung und bestätigten Aufträgen bei Sivra und Tharion. Die [Homepage](https://eichenwacht.klue.de/#runen) zeigt Glut, Frost, Sturm und die geplanten Runenwörter. Anleitung und Tabellen unterscheiden Vorschau und Spiel.
- [x] [Ausrüstung in 3D](docs/AUSRUESTUNG_3D.md) für alle 306 Gegenstände. Im Rucksack oder Charakterfenster über **3D** drehen, zoomen und reguläre Güten vergleichen. Neue Inventarbilder, gestufte Waffen und Schilde, sichtbare Rüstungsbereiche auf der Figur.
- [x] Reguläre Runen einsetzen und entnehmen, Kampfboni anwenden und die früheren Gravuren ablösen.
- [ ] Runenwörter und mythische Beute freischalten.
- [ ] Sichtprüfung und Bildzeitvergleich auf dem iPad im Mehrspielerkampf. Detaillierte Platten bisher in der Einzelansicht, am Körper vereinfachte Formen und Verzierungen.

## Übungsziele, Weltverwaltung, Teamstatus und Musik · 1.3.24

- [x] In Lichtfurt schießt der große Angriffsknopf auf die gewählte Zielscheibe, auch direkt bei Elara. Erneutes Antippen greift ebenfalls an. Die Übungspuppe bei Garrik funktioniert genauso. Hinweise erklären Waffenwahl, Reichweite und Absitzen.
- [x] Gemeinsame Weltverwaltung in Figurenwahl und Spiel. Admins starten und beenden Ereignisse, ohne die Figur abzumelden. Vorschläge für Befehle, Gegenstände und Namen per Tab, Pfeiltasten oder Antippen.
- [x] Persönliche Effekte rechts am Porträt und am jeweiligen Teambalken mit Restzeit. Schwächungen tragen ein rotes Minus.
- [x] Sanfter Musikwechsel zwischen Regionen und vor und nach Gefechten. Kurze Kampfpausen lassen das Stück weiterlaufen.
- [x] 1.251 Tests bestanden. Chromium und WebKit lokal geprüft, Bogen und Armbrust neben Elara in Chromium. Live-Build `ed303957acd3…`, Sicherungen, Dienste, WebSocket und öffentliche Seiten bestätigt.
- [ ] Auf einem echten iPad das Klangbild und die Erreichbarkeit von Zielscheibe und Teamzeilen prüfen.

## KI-Gruppen, Teamportal und Touchsteuerung · 1.3.23

- [x] KI-Gefährten antworten in Team, Gilde oder Region. Ein ausdrücklicher Ruf zur Orkbande hat Vorrang vor der automatischen Bosswahl. Gemeinsame Rufe bekommen eine Rückmeldung. Für neue Aufrufe wählt die KI den passenden Kanal mit menschlichen Zuhörern.
- [x] Das Teamportal bleibt 90 Sekunden am Zauberort sichtbar. Die Reisetaste zeigt die Restzeit. KI-Mitglieder nutzen jedes Tor einmal, warten den Kampf ab und kommen auch in die passende Dungeoninstanz.
- [x] Die Ereigniskarte hält Richtung und Meterzahl zusammen. Der Steuerkreis erfasst auch den Rand, gleichzeitige Zaubertipps vertragen leichtes Verrutschen. Grafik & Kamera zeigt den letzten langen Aussetzer auch bei ausgeblendeter Leistungsanzeige.
- [x] 1.244 Tests bestanden. Live-Build `86a126e97e35…`, Sicherungen, Dienste, WebSocket und öffentliche Seiten geprüft.
- [ ] Auf einem echten iPad am Torbrecher prüfen. Die Ursache des einmaligen vollständigen Hängers ist offen.

## Tiersteuerung und Chat über der Bildschirmtastatur · 1.3.22

- [x] Pferd und Pfote sind beim linken Steuerkreis mit je einem Tipp erreichbar. Die Position berücksichtigt verschobene Steuerkreise, Hochformat und Schnellleiste.

- [x] Auf Touchgeräten öffnet Chat zuerst die Auswahl. Ein Tipp auf Kanal oder Textfeld aktiviert die Eingabe. Das Fenster berücksichtigt die sichtbare Höhe, die Verschiebung des Bildausschnitts und die Skalierung der Oberfläche.
- [x] 1.234 Tests bestanden. In WebKit und Chromium mit simulierter Bildschirmtastatur den Kanalwechsel und den Versand geprüft. Beide Tiertasten auch nach Verschieben des Steuerkreises bedient. Spielstände, Dienste, HTTPS und WebSocket nach dem Neustart geprüft.
- [ ] Auf dem iPad in Safari mit eingeblendeter Bildschirmtastatur im Querformat zwischen Welt und Region wechseln, schreiben und senden.

## Kompakte Spieloberfläche und Chat · 1.3.21

- [x] Links stehen Weltereignis und Weltboss als Karten. Farbige Zeilen zeigen Einstieg und Aufträge mit eigener Richtungsangabe. Ein Tipp öffnet die Details. Oben bleiben manuelle Ziele und Reisen.
- [x] Der transparente Verlauf unter den Aufträgen zeigt farbige Nachrichten. Über Chat bei den Skills öffnet sich die Eingabe mit eigenen Entwürfen für Welt, Region, Team, Gilde und private Adminbefehle. Region reicht 40 Meter und respektiert Räume und Instanzen. Auch vor der Zustellung einer Übersetzung prüft der Server die Empfänger.
- [x] Tiersteuerung direkt unter dem Porträt, Willenskraft im Kampfblock, kompakte Favoriten für alle drei Kampfschulen. Der Stern öffnet das Buch. Die vollständige Aktionsliste ist auf Touchgeräten in den Einstellungen erreichbar.
- [x] 1.231 Tests bestanden. In isolierten Testwelten Chat, Tiersteuerung, Willenskraft und Buch per Touch in Chromium und WebKit geprüft. Zusätzlich in Chromium per Maus und Tastatur getestet. Die Live-Prüfung umfasste auch Spielstände, Dienste, HTTPS und WebSocket.
- [ ] Auf dem physischen iPad das Zusammenspiel von Bildschirmtastatur, Chat, Bewegung und laufendem Kampf prüfen.

## Lagerfeuer, Auftragsanzeige und Minikarte · 1.3.20

- [x] Der Startpfad zeigt bei Holzmangel einen Baum und nennt die Menge. Beim Antippen erklärt das Spiel den Bedarf. Fehlversuche bleiben zehn Sekunden am Lager sichtbar. Kosten, Wetter und Erfolgschancen bleiben gleich.
- [x] Nach dem Entzünden erscheint an der Tippstelle der Feuerstatus. Schlafen hat eine eigene Fläche. Beim unsicheren Verlassen fragt das Spiel selbst nach. Die Welt läuft dabei weiter.
- [x] Lange Ziele der Hauptgeschichte brechen in der Auftragsliste um. Bei Platzkonflikten mit den Favoriten weichen Minikarte und Kameratasten zusammen aus. Nach einem Fensterwechsel wird die Anordnung erneut geprüft.
- [x] 1.226 Tests und Handbuchprüfung bestanden. Touchabläufe in Chromium und WebKit, Auftragsziel auf drei Breiten und Kartenposition mit gespeicherten Favoriten geprüft. 1.3.20 ist live.
- [ ] Auf dem iPad Air mit Safari das Entzünden und einen Fensterwechsel mit voller Favoritenleiste nachprüfen.

## Startpfad im Auftragsbuch und freie Wege im Wirtshaus · 1.3.19

- [x] Während der Einführung steht die aktuelle Übung offen im Auftragsbuch. Die Geschichte, normale Aufträge, Reihen, Ortsaufträge, Gildenaufträge, Wirtshausgeschichten und Rettungen warten bis zum Abschluss oder Abbruch. „Überspringen“ wechselt nur die Übung. Die übrigen Aufträge erscheinen auch bei noch offenen Prämien. Gefahrensignale in der Nähe bleiben erhalten.
- [x] Beim Aufstehen per Taste oder Loslaufen wechselt die Figur vom Hocker auf eine freie Stelle am Platz. Wege zur Tür von allen 105 Spielerplätzen in den sieben Wirtshäusern geprüft.
- [x] 1.224 Tests und Handbuchprüfung bestanden. Touchsimulation in Chromium auf Deutsch und Englisch. Alle sieben Ratssäle, Rückkehr zu den Aufträgen und das Aufstehen an Tisch fünf geprüft. Version 1.3.19 mit Build `13bf2addc909…` live bestätigt.
- [ ] Auf dem iPad Air Miras Gespräch und das Aufstehen an Tisch fünf mit dem Stick testen.

## Eigene Figuren und Konto löschen · 1.3.18

- [x] Getrennte Löschwege unter Figurenauswahl → Figur oder Konto löschen. Namenseingabe, aktuelles Passwort und abschließende Rückfrage. Vor der Kontolöschung sind alle betroffenen Figuren sichtbar.
- [x] Der Server prüft Besitz, Auswahl und aktive Sitzungen. Fremdes geborgenes Gepäck geht zurück, die Gildentruhe bleibt erhalten. Vorher Gildenleitung abgeben oder Gilde auflösen. Für das erste Adminkonto ist eine explizite Nachfolge nötig.
- [x] Abbruch, falsche Eingaben und Bestätigung in Chromium mit deutscher Touchbedienung und englischer Mausbedienung in einer isolierten Welt geprüft.
- [x] 1.220 Tests bestanden. Version 1.3.18 ist live. Sicherungen vor und nach dem Update per Prüfsumme bestätigt, Konten und Figuren nach dem Neustart abgeglichen. Die Löschtests liefen ausschließlich in der Testwelt.
- [ ] Bedienung auf einem echten iPad Air prüfen.

## Startpfad · 1.3.17

- [x] Mira, Wirtshaus und Fahrplan, Kraut, Baum, Erz, Fackeln und Dietriche herstellen, Angeln, Mondbrunnen, Standardangriff, Sonderangriff, Sieg, erster Zauber, Licht, Dungeon, Lagerfeuer und Schlaf. Der Besuch der Poststation kostet nichts. Das Schlafen beendet die Sitzung.
- [x] Türkise Zielmarkierung in Spielwelt und Karten sowie Tastenhilfe für Touch und Maus. Die goldene Geschichte bleibt unabhängig. Eigener Fortschritt je Figur mit Überspringen und Nachholen im Auftragsbuch. Die bisherigen sechs Belohnungen bleiben einmalig.
- [x] 1.218 Tests und Handbuchprüfung bestanden. Zusätzlich direkte Interaktion mit Mira und den Gebäuden getestet. Touchsimulation in Chromium auf Deutsch und Englisch. [Spiel](https://eichenwacht.klue.de/spielen) und [Handbuch](https://eichenwacht.klue.de/handbuch) mit Build `09be8568e3a7…` live geprüft.
- [ ] Praxistest auf dem iPad Air mit einer neuen Figur, besonders beim raschen Wechsel von Fackel zu Dietrich. Einmal blieb die zweite Übung im Touchtest offen, weitere Versuche einschließlich eines Abstands von 150 ms funktionierten.

## Homepage, Spezialangriffe und englische Aktionsleiste · 1.3.16

- [x] Neun Vorschaukarten. [Tag und Nacht](https://eichenwacht.klue.de/vergleich.html) an zehn Orten mit Sprung zur 3D-Ansicht. Der historische Film trägt die Versionsangabe. Bei fehlerhafter Serverabfrage verschwinden veraltete Spielerzahlen.
- [x] [Handbuch](https://eichenwacht.klue.de/handbuch#nachschlagen) auf Deutsch und Englisch mit Suche, 47 Fertigkeiten, 103 Rezepten und 107 direkten Übungslinks. Aktualisierte Bedienung, Wiederherstellungscode, Verliese, Zähmen, Heilung und Schänken. Elf Kampfmittelrezepte auch in [HANDBUCH.md](HANDBUCH.md).
- [x] [Übungen](https://eichenwacht.klue.de/angriffe.html) mit 50 Kampfkünsten, 25 Zaubern, 32 Waffenaktionen und vier Bewegungen. Die 24 Spezialangriffe haben eigene [Klänge](docs/AUDIO.md) im Raumklang und eine Hörprobe auf Abruf.
- [x] Hauptaktion, Hinweise und Ressourcen der Spezialangriffe folgen der Sprache. Auch am selben Ziel wechselt die sichtbare Beschriftung zwischen „Zähmen“ und „Tame“.
- [x] 1.215 Tests und Handbuchprüfung bestanden. Chromium und WebKit haben die öffentlichen Seiten bei 375 und 1.180 Pixeln Breite, den Sprachwechsel am Fuchs und alle 24 Tonmischungen geprüft. In Chromium liefen auch die 3D-Galerien und alle 50 Kampfkunstanimationen.
- [x] Live-Prüfung mit Build `e4113abf67a9…` über HTTPS und WebSocket. In Chromium von der Handbuchsuche zur Eisblüte mit Ton und vom Bildvergleich in die begehbare Gaststätte von Dornhafen gewechselt.
- [ ] Hörvergleich und Bedienung auf einem echten iPad Air.

## Sieben regionale Gaststätten · 1.3.15

- [x] [W06 und W07](docs/WIRTSHAEUSER.md) bringen den freigegebenen Lichtfurter Stil in alle sieben Gaststätten. [Sieben Eingangsansichten im Vergleich](docs/wirtshaus/Rundgaenge.md), [Ortswahl im Rundgang](https://eichenwacht.klue.de/hirsch.html), fünf Kameraplätze und vier eigene Lieder pro Ort auf Deutsch und Englisch.
- [x] Gemeinsame Geometrie und Wege für Spiel und Rundgang, passende Minikarte, freie Sicht vor der eigenen Figur, einfache Einrichtung während des Ladens. Die Platzkennungen und die Fortschritte der beiden Gaststubenaufträge bleiben erhalten.
- [x] 1.211 Tests und Handbuchprüfung bestanden. Alle sieben Räume mit passendem ersten Lied in Chromium, Lichtfurt auch in WebKit, englischer Ortswechsel von Hochquell nach Weidenbrück und Anmeldung in Dornhafen in einer isolierten Spielwelt geprüft. Weltsicherung und Live-Prüfung abgeschlossen.
- [ ] Auf dem iPad Air die Bildzeiten beim ersten Betreten und mit laufender Musik messen.

### Rundgang in Lichtfurt · 1.3.14

- [x] W05b mit strukturierten Materialien, eingearbeiteten Hirschmotiven, Schatten der Einrichtung, bewegten Kontaktschatten und abgestimmtem Fenster- und Kerzenlicht. Die Gäste blinzeln und bewegen Wangen und Mundwinkel. Der Gesang behält seine eigenen Zeitmarken.
- [x] 1.209 Tests und Handbuchprüfung bestanden. Rundgang, Tageswechsel, Musik, Pause, manueller und automatischer Liedwechsel in WebKit und Chromium geprüft. Gleichzeitige Touchpunkte in Chromium getestet. Die Abnahme auf einem echten iPad Air steht aus.

### Erste begehbare Fassung · 1.3.13

- [x] [W01 bis W05](docs/WIRTSHAEUSER.md) als [begehbare 3D-Vorschau](https://eichenwacht.klue.de/hirsch.html). Eichenbögen, Rundtresen, Braukessel, Herd, fünf Tische, 23 Figuren und die vier Lieder mit Gesang. Wechsel zwischen Tag und Nacht, fünf Blickpunkte, freie Bewegung und Leistungsanzeige.
- [x] 1.207 Tests einschließlich Handbuchprüfung bestanden. Rundgang, Bildschirmtasten, Musik und Liedwechsel in Chromium und WebKit, Zweifingersteuerung in Chromium geprüft. Die zusätzliche Wegeprüfung bis zum hinteren Fenster ist bestanden.

## Musik der acht Weltbosse · 1.3.12

- [x] Sieben neue [Partituren](docs/AUDIO.md) ergänzen den Wurzelkönig. Pro Gegner vier synchron laufende Stufen und ein eigener Siegesabschluss. Auswahl von Gegner und Phase im deutschen und englischen [Hörraum](https://eichenwacht.klue.de/#hoerraum).
- [x] Das Spiel lädt nur die fünf Spuren der aktuellen Begegnung. Warnsignale bleiben von der Musik getrennt. Unveränderte Kampfregeln, Belohnungen und Spielstände.
- [x] 1.204 Tests einschließlich Handbuchprüfung bestanden. Alle acht Begegnungen und der Hörraum in Chromium und WebKit mit Touchbedienung geprüft.
- [ ] Auf dem iPad Air im längeren Gruppenkampf Übergänge, Warnsignale und Bildzeiten prüfen.

## Kampfmusik · 1.3.11

- [x] Sechs KI-generierte Orchesteraufnahmen mit zusammen 8 Minuten und 58 Sekunden Musik. Zwei pro Kampfregion, im [Hörraum](https://eichenwacht.klue.de/#hoerraum) einzeln unter **Kampf** anhörbar.
- [x] Stückwechsel, Fortsetzung bei kurzen Kämpfen, Vorrang für den Wurzelkönig und Rückkehr zur vorherigen Musik. Bei Ladeproblemen stehen die sechs bisherigen Kampfarrangements zur Verfügung.
- [x] 1.201 Tests einschließlich Handbuchprüfung bestanden. Touchbedienung, Wiedereinstieg, verspätete Lieferung und fehlende Audiodatei in Chromium und WebKit geprüft.
- [ ] Auf dem iPad Air Musikwechsel, Lautstärke der Warnungen und Bildzeiten in einer Folge kurzer Kämpfe vergleichen.

## Bewegungsgeräusche und Aussetzer · 1.3.10

- [x] Schritte auf allen Untergründen, Schwimmen, Klettern und Hufe klingen sanfter. Ein eigener Regler mit Schalter speichert die Wahl im Browser. Kampf und Warnungen bleiben unabhängig davon hörbar.
- [x] Die [Leistungsanzeige](README.md#die-grafik-vergleichen) zeigt beim langsamsten Bild die Zeitanteile, die längste Timerpause und die Anzahl der verarbeiteten Weltupdates. Empfang und Weltzeit sind paarweise vergleichbar. Die größte Positionskorrektur steht in Metern daneben.
- [x] Die Umgebungssuche läuft bei der Zusammenstellung der sichtbaren Aktionen im Freien nur einmal pro Bild. Grafikstufen und Sichtweiten bleiben gleich.
- [x] 1.197 Tests einschließlich Handbuchprüfung bestanden. Verzögerte Paketzustellung, pausierte Bildausgabe und blockierte JavaScript-Ausführung in Chromium getrennt nachgestellt.
- [ ] Auf dem iPad Air den nächsten Aussetzer bei hoher Grafikstufe erfassen und die auffällige Phase gezielt nachstellen.

## Musik für Orte und Landschaften · 1.3.9

- [x] Sechs Themen für sieben Orte und ihre Umgebung. „Lichtfurt“ spielt jetzt auch beim Erkunden. Fünf neue Aufnahmen von je 90 Sekunden stehen im [Hörraum](https://eichenwacht.klue.de/#hoerraum) unter Orchester bereit.
- [x] Aufnahmen wechseln sich mit den regionalen Arrangements ab. Die Wiedergabeposition bleibt nach einem Kampf erhalten. Ein einziger Abspieler versorgt auch das Titelmenü und die sieben Schänken.
- [x] 1.191 Tests mit Handbuchprüfung bestanden. Übergang von „Segel vor Dornhafen“ zu „Salz im Wind“ in Chromium und WebKit geprüft.
- [ ] Hörtest auf dem iPad Air mit Hintergrundwechsel, Mikrofon und längerer Reise.

## Raumklang · 1.3.8

- [x] 25. Dezember 2026 · [H04](docs/AUDIO.md) mit 80 Geräuschvarianten, fünf Untergründen, räumlichen Angriffen und Hall in Innenräumen. Im Hörraum 16 Geräusche einzeln abspielbar. Tests in Chromium und WebKit, Umschalten per Touch in der isolierten Spielwelt geprüft. A/B-Hörprobe abgenommen. 1.188 automatisierte Tests mit Handbuchprüfung bestanden.
- [ ] Abnahme auf dem iPad Air mit Lautsprechern und Kopfhörern.

## Verfügbar und spielbar

### Hörraum und Wurzelkönig · 1.3.7

- [x] [Live seit 25. Dezember 2026](https://eichenwacht.klue.de/#hoerraum). Sicherung und Spielstandsvergleich erfolgreich. Hörraum in beiden Sprachen nach dem Update geprüft.
- [x] Anmeldung und Figurenwahl teilen sich „Der Eid unter der Eiche“, „Lichtfurt“ und „Der Wurzelkönig“. „Nächstes Stück“ wechselt den Titel.
- [x] [Hörraum](docs/AUDIO.md) auf der Homepage mit vier Hörproben, allen sieben Schänken in beiden Sprachen, steuerbaren Bossphasen und 40 Geräuschvarianten. Start nur auf Wunsch.
- [x] Im Spiel folgen vier synchronisierte Spuren dem Wurzelkönig. Eine eigene Tonfolge warnt vor dem Weltenbeben. Die Kampfregeln bleiben unverändert.
- [x] 1.182 Tests mit npm test und Handbuchprüfung bestanden. Touchvorschau in Chromium und WebKit, Kontoanmeldung und Titelwechsel bis zur Figurenwahl in Chromium geprüft.
- [x] Die erste Vorschau der Geräusche wurde für die Testfassung 1.3.8 den Spielaktionen zugeordnet.

### Die sieben Schänken · 1.3.6

- [x] 25. Dezember 2026 · 28 exklusive Wirtshauslieder in zwei Sprachen mit CHiAKi. Je vier Titel pro Ort und 68:48 Minuten pro Sprache. [Programm und Prüfstand](docs/AUDIO.md).
- [x] 1.176 automatisierte Tests in drei Blöcken bestanden. Wiedergabe in der isolierten Testwelt mit Chromium und WebKit geprüft. Mit Sicherung und anschließendem Spielstandsvergleich am 25. Dezember veröffentlicht.

### Ortseingänge und Tablet-Bedienung · 1.3.5

- Adlertor und Frosttor überspannen die Poststraße. Durch beide Bögen passen die Kutschen in beiden Richtungen. Die Pfeiler blockieren seitlich, die Mitte bleibt frei. Die bemalten und vereinfachten Modelle lassen auf vier Metern Breite mindestens vier Meter Höhe frei.
- In Falkenfels stehen Bäckerei und Wirtshaus seitlich der Zufahrt. Auch in den übrigen Orten halten die Grundstücke der Läden, Wohnhäuser, Rathäuser, Marktstände und Brunnen die Fahrbahnen und Gassen frei. Die Wege zu den Türen, Kutschenfahrten und im Handbuch angegebenen Positionen folgen den neuen Standorten.
- Die erste Seite der dynamischen Skills bietet **Schlafen & Figur wechseln** am eigenen aktiven Feuer in höchstens drei Metern Abstand, in Ortschaften, im Schloss, in Lokalen und in zugänglichen Häusern mit Ofen und freiem Bett. Die bisherigen Schlafregeln gelten weiter.
- Auf Tablets stehen die drei Spezialangriffe über Sprung und Hauptangriff. Der Bereich ist 146 statt 228 UI-Pixel hoch. Die Favoriten verwenden bei Bedarf vier Spalten und halten auch bei gespeicherten Positionen den Angriff frei. Das Skills-Menü öffnet sich links davon.
- Gegner direkt antippen oder kurz gedrückt halten. Die Touchknöpfe Ziel und Stopp entfallen. Magier wirken Zauber direkt, auch über bisherige Geländeplätze und bei gehaltener Umschalttaste.
- 1.171 Tests bestanden. Die Prüfung umfasst die 3D-Durchfahrt, Postrouten, Grundstücksabstände und die Erreichbarkeit der Geschäfte. Alle 18.938 bisherigen Objektkennungen blieben erhalten. In 18 Chromium-Konfigurationen mit Touch-Eingaben blieben alle fünf Angriffstasten erreichbar. Zusätzlich wurden die Feuerwand ohne Ziel und Schlafen am eigenen Feuer bis zur Figurenauswahl geprüft. Auf einem echten iPad steht die Prüfung noch aus.

### Gemeinsames Buch und Favoritenleiste · 1.3.4

- Ein Aufbau für alle drei Schulen mit Kapiteln, Symbolen, Beschreibung, Kosten, Abklingzeit, Lernort und Schnellplatz. **✓** steht für erlernt, **★** für Favorit, **R** für den erforderlichen Rang.
- Bis zu 16 erlernte Favoriten je Schule sind frei auf die Gruppen verteilbar. Die rechte Leiste bietet **Buch** und **Ordnen**. Individuelle Reihenfolgen und Schnellplätze bleiben erhalten.
- 1.165 automatisierte Tests bestanden. Chromium mit Touch-Eingaben prüfte alle drei Bücher auf Deutsch und Englisch, sieben Kampfzauber, freie Gruppierung, Waffenwechsel, Bodenziele, Alriks Unterricht, Schriftrollen und Kriegerunterricht. Die Prüfung am echten iPad steht noch aus.

### Favoriten in beiden Kampfbüchern · 1.3.3

- Die Standardbelegung verteilt die 16 Plätze gleichmäßig auf alle vier Gruppen. Freie Plätze gehen an Gruppen mit weiteren erlernten Fähigkeiten. Eigene Sortierungen bleiben unverändert.
- ✓ bedeutet erlernt. ★ markiert Favoriten in der rechten Leiste. Ein + in einer leeren Gruppe öffnet das zugehörige Kapitel. Bei voller Leiste wählst du im Buch unter „Favorit ersetzen“ einen Platz zum Tauschen.
- 1.163 Tests bestanden. Chromium mit Touch-Eingaben prüfte beide Schulen, volle Leisten, den Tausch zwischen Gruppen, das Wiederbefüllen über + sowie das Zurücksetzen. Die Prüfung am echten iPad steht noch aus.

### Kampfbedienung und Dungeonwege · 1.3.2

- Ein gemeinsames Fenster mit den Reitern Magier, Krieger und Jäger und einer festen Schließtaste. Ein Tipp rechts löst die Fähigkeit aus. Die zweite Bedienfläche links entfällt. Lehrbücher im Rucksack öffnen den passenden Eintrag zur Bestätigung.
- Willenskraft ist neben den Angriffen erreichbar. Warnungen, aktive Effekte und verbleibende Zeit stehen beim Figurenprofil. Die vorhandenen Favoriten und Schnellplätze bleiben erhalten.
- In der Halle der Urnen bei X 520 / Z 12 und an weiteren Übergängen auf sechs Ebenen ist der sichtbare Boden jetzt durchgehend begehbar. Die Grenzen zu Wänden und Abgründen bleiben bestehen.
- 1.158 Tests bestanden. In Chromium mit Touch-Eingaben im Querformat wurden alle Schulen, Zielwahl, Angriff und Willenskraft bei gedrücktem Joystick, Unterricht, Lehrbücher und der Durchgang bei X 520 geprüft. Im Hochformat wurden die Reiter gewechselt und das Fenster geschlossen. Offen bleibt der Test auf einem echten iPad.

### Verlieszellen · 1.3.1

- 72 begehbare Zellen mit animierten Gittern. Ein Dietrich pro Tor genügt für die ganze Instanz. Ein geschlossenes Gitter blockiert Bewegung und Sicht. Auf der Karte wechseln geöffnete Tore von Orange zu Grün.
- Pro Ebene zwei garantierte Schatztruhen, zwei Hinterhalte, ein Rettungsauftrag und drei zufällig belegte Zellen. Eine Truhe zahlt einmal pro Instanz aus. Die Gefangenen belohnen jede Figur mit aktivem Auftrag in acht Metern Entfernung einmal je Ebene.
- [Bedienung und Belohnungen](HANDBUCH.md#verlieszellen). 1.155 Tests bestanden. In Chromium wurden der Aushang, das Öffnen, Plündern und Befreien geprüft. Offen bleibt der Praxistest auf dem iPad.

### Dungeons · 1.3.0

- Vier neue Eingangsmodelle mit Felsflanken, Stufen und animierten Zeichen. Zwei Poststraßen verlaufen um die Felsen. Die Fahrt zwischen Lichtfurt und Frostwacht dauert 31 Sekunden, der Preis bleibt gleich.
- Neun Ebenen mit 83 zusätzlichen Kammern, 18 weiteren Truhen und 258 statt 99 regulären Gegnerplätzen. Der Grundriss umfasst 48.969 statt 15.661 m² vor Abzug der Hindernisse. Das jeweils letzte Siegel liegt im neuen Flügel. Die Kennungen der Objekte und die bereits erreichten Freischaltungen bleiben gleich.
- Eigene 3D-Kulissen für Urnengruft und Drachenhort, vereiste Stollen und Thronsaal, smaragdgrüne Grotten und schwebende Sternenbrücken. Geneigte Wege verbinden Höhenstufen. Die Detailgeometrie entsteht abschnittsweise um die Figur. Licht, Partikel, Lava und Kristalle bewegen sich.
- Die Karte jeder Ebene wächst von 80 auf 160 Meter Kantenlänge. Entdeckungen und Besuchstage werden beim Betreten übertragen. Solo- und Teaminstanzen bleiben getrennt. Bestehende Monsterarten erhalten neue Standorte mit den bisherigen Gefahrenstufen. Adminänderungen an alten Positionen bleiben erhalten.

### Kampfkünste ohne Ziel · 1.2.1

- Beide Kampfbücher, die Leisten und die Tastatur erlauben Angriffe in Blickrichtung. Ohne Gegner bleiben Schlag und Schuss sichtbar. Sie verbrauchen regulär Material und Ausdauer und lösen die Abklingzeit aus. Ein Leerschlag bringt keinen Trainingsfortschritt.
- Der Klingensturm kann schon vor dem Eintreffen der Gegner beginnen. Für Bodenwirkungen wählst du weiterhin einen Ort. Bei Schutzfähigkeiten für Teammitglieder gibt es die Auswahl „Ohne Ziel“. Ansturm und Rettungssprung bewegen dich nur mit gültigem Ziel.

### Drei Kampfschulen und Weltbossbelohnungen · 1.2.0

- **[Kampfkünste](docs/KAMPFKUENSTE.md)** · Krieger und Jäger erhalten je 25 Fähigkeiten, Lehrer, Übungen, Lehrbücher und eigene Leisten. Vier Fähigkeiten sind sofort bekannt. Beide Schulen verwenden Ausdauer und herstellbare Kampfmittel. Willenskraft, zwölf persönliche Kombinationen und sechs Gruppenaktionen ergänzen den Kampf.
- **[Weltbosse](docs/KAMPFKUENSTE-P08C.md)** · Acht Gegner mit eigenen Manövern, Weltenbeben und einer Empfehlung für vier Spieler. Ab 20 % Beitrag ein persönlicher Fund, Übungspunkte und eine Bossmarke. Taron am Schloss in Goldhain bietet 54 Prämien.
- **[Verwaltung](README.md#figuren-bearbeiten-und-teleportieren)** · Dauerhafte Beta-Stufen 50 und 75 für ausgewählte Figuren mit Büchern, Ausrüstung, Vorräten und normalen Spielkosten. Die bisherige eigene Testfunktion bleibt separat.

### Höhere Bäume und alte Waldriesen · 1.1.9

- Bei gleicher individueller Größe sind Obstbäume 1,4-mal, Weiden 1,7-mal, Eichen 1,9-mal, Birken 2-mal und Tannen mit und ohne Schnee 2,2-mal so hoch wie zuvor. Der Kronendurchmesser wächst je nach Form um 10 bis 20 Prozent.
- In jedem der zehn benannten Wälder stehen zwei besonders alte Bäume. Man erkennt sie an den kräftigeren Wurzeln, der gefurchten Rinde und den abgebrochenen Ästen. Sie wachsen nach dem Fällen am selben Platz wieder nach. Standorte, Laufwege, Holzmenge, Arbeitsaufwand und Nachwachszeit bleiben gleich.
- Die Kamera lässt den Blick unter hohen Kronen frei. Beim Fällen kippen hohe Bäume langsamer. Wind, Flammen und Rauch folgen der neuen Baumgröße.

### Gebäude außerhalb der Ortschaften · 1.1.8

- Orkhütten haben höhere Eingänge. Ihre Vorderwände richten sich nach dem Platz, den sie im Lager belegen. So bleiben die Truhe und der Weg zur Feuerstelle sichtbar. Die Orte der Kämpfe, Schätze und Hindernisse bleiben gleich.
- Die Proportionen der Dunkelelfenhäuser, Wachtürme, Windmühlen, Leuchtfeuer und der Sternwarte sind auf die Figuren abgestimmt. Auch das Haus der Flößer, die Versunkene Kapelle, das Adlertor und der Sonnenbogen wurden angepasst. Die Mühlenflügel drehen sich mit der angehobenen Achse.
- Die Kamera berücksichtigt die Höhe der Bauwerke, wenn sie die Spielfigur verdecken. Die größeren Eingänge ändern die verfügbaren Innenräume nicht.

### Tiere zähmen · 1.1.7

- Beim Zähmen zeigt ein Balken fünf Sekunden lang den Fortschritt. Das Tier nimmt das Futter sofort an. Bis zum Abschluss bleibt es für die zähmende Figur reserviert. Entfernung über vier Meter, Sichtverlust, eine andere Tätigkeit oder ein Treffer auf das Tier unterbrechen den Versuch.
- Jeder abgeschlossene Versuch bringt zwei Übungen in Tierzähmung. Das gilt auch bei Misserfolg und vollem Stall. Das Aufnehmen bleibt freiwillig. Du hast dafür nach dem Erfolg weiterhin 20 Sekunden Zeit.
- Der Rotfuchs startet bei 38 %, der Waldwolf bei 21 %. Auf Rang 100 liegen ihre Chancen bei 90 % und 84 %. Das Bestiarium zeigt deine aktuelle Chance für jede Art.

### Lebensstrom und Zauberleiste · 1.1.6

- Lebensstrom kostet 12 Mana. Auch bei vollem Leben oder laufender Wirkung kannst du ihn auf dich oder ein Teammitglied wirken. Die 20 Sekunden beginnen von vorn. Pro Figur bleibt ein einziger Lebensstrom aktiv.
- Beim Laufen verträgt die Zauberleiste etwas mehr Fingerbewegung. Die letzte Viertelsekunde der gemeinsamen Aktionspause kann einen bereiten Spruch vormerken. Zu frühe Versuche erhalten eine Rückmeldung. Die Fokusrune senkt auch die angezeigten Manakosten.
- Die eigene Abklingzeit von Lebensstrom beträgt weiterhin drei Sekunden. Für jede Anwendung brauchst du ein Sternkraut und eine Silbernessel.

### Häuser, Kronenbrunnen und Straßenleben · 1.1.6

- Wohnhäuser, Läden und Gasthäuser haben höhere Erdgeschosse und gerahmte Holztüren. Auch an Rathaus, Scheunen und Schloss sind die Eingänge höher. Grundstücke, Wege und betretbare Innenräume bleiben gleich.
- Vor Schloss Abendrot fließt das Wasser des Kronenbrunnens in zwei Stufen. Wo die Wasserbögen auf die Oberfläche treffen, breiten sich kleine Wellen aus. Auf der Grafikstufe Sparsam entfallen die einzelnen Spritzer.
- Katzen und Hunde streifen durch die sieben Ortschaften und die Hafenbereiche. Die Tiere bleiben gelegentlich stehen. Sie blockieren keine Wege und bieten keine Aktionen an.
- Beim Spaziergang und auf Patrouille richtet sich die Schrittlänge nach der Bewegung auf dem Boden. Beim Anhalten ruhen die Füße. Die bisherigen Wege, Wartezeiten und Geschwindigkeiten bleiben erhalten.

### Eisenadern, Bäume und Flächenzauber · 1.1.5

- Das Spiel zeichnet gleiche Eisenadern, Stämme und Baumkronen gemeinsam. Jeder Baum bewegt sich weiter einzeln im Wind und im Wirbelsturm. Bäume zwischen Spielfigur und Kamera bleiben durchsichtig. Beim Fällen kippt jeder Baum um seinen eigenen Stammfuß.
- Sichtfeld und Schatten werden getrennt geprüft. Auch Bäume hinter der Kamera können Schatten ins Bild werfen. Die Modelle und ihre Detailstufen bleiben erhalten.
- Flächenzauber verwenden bereits berechnete Bodenhöhen erneut. Läuft ein Zauber aus, behalten die übrigen Felder ihre Geländegitter. Bei runden Flächen spart das Spiel die Berechnung von Mustern in den unsichtbaren Ecken. Reichweite, Wirkung, Dauer und Partikelzahl bleiben gleich.

### Grafik im Kampf und Leistungsanzeige · 1.1.4

- **Nahbereich.** Alle 48 Kreaturen behalten in der Nähe und als ausgewähltes Ziel das vollständige Modell. Für die Ferne gibt es eigene Dreieckslisten mit denselben Texturen und Gelenken. Das Spiel aktualisiert entfernte Ruhe- und Laufposen seltener. Treffer, Geschosse und Warnungen bleiben zeitlich unabhängig davon.
- **Umgebung.** Die Kamera blendet entfernte Kreaturen außerhalb des Bildes mit einer Reserve für große Körper und Schatten aus. Die äußeren Wiesen laden schrittweise nach. Entfernte Pflanzen werden vereinfacht, entfernte dynamische Schatten entfallen. Die Wahl zwischen Hoch und Sparsam bleibt erhalten.
- **[Leistungsanzeige](README.md#die-grafik-vergleichen).** Unter Grafik & Kamera oder über [den Messlink](https://eichenwacht.klue.de/spielen?leistung=1) lassen sich Bildrate, Dreiecke, Zeichenaufrufe, Bildpause, Antwortzeit, Abstände der Weltupdates, Rechenzeit und Takt des Servers prüfen. Die Anzeige hält Spitzenwerte 30 Sekunden lang vor. Bei ausgeschalteter Anzeige entfallen die Messanfragen.

### Verfolgung im Kampf · 1.1.3

- **Antritt nach einem direkten Treffer.** Landgegner kündigen ihren Spurt 0,55 bis 0,85 Sekunden mit einem orangefarbenen Ring an. Sie halten kurz auf den erwarteten Laufweg zu. Waldwölfe erreichen dabei bis zu 12 m/s. Schwere Gegner und Gegner der ersten Stufe spurten kürzer und langsamer. Weltbosse, Dungeonbosse, Ereignisgruppen und Wassertiere behalten ihre bisherigen Regeln. Schaden, Angriffstakt, Reichweite, Rüstung und Lebenspunkte bleiben gleich.
- **Flucht.** Verlangsamung unterbricht den Spurt. Ohne neuen direkten Treffer endet die Beschleunigung nach spätestens 2,7 Sekunden. Brennen, Blutung und anhaltende Zauberfelder verlängern sie nicht. Die Erholung nach einem Spurt dauert fünf bis neun Sekunden und bleibt beim Zielwechsel erhalten.
- **Rückweg.** Die Entfernung des Monsters zum Ausgangspunkt begrenzt die Jagd. Die Grenze liegt bei 46 m auf Stufe 1, 78 m in höheren Regionen und 40 m in Instanzen. Auch unter weiterem Beschuss folgt das Monster dann seinen Wegpunkten zurück. Der Rückweg läuft weiter, wenn alle Figuren außer Sicht sind oder sich abmelden.

### Landschaft, Teams und Schwimmen · 1.1.2

- **Freie Sicht im Team.** Aufträge bleiben links unter der Teamliste und dem Weltereignis. Die Spalte berücksichtigt den Chat und den Steuerknüppel. Bei geringer Höhe lassen sich die Einträge durchscrollen.
- **KI am Wasser.** Bei längeren Wegen planen die Figuren Uferwege um Seen und können der Teamleitung auch hinter Hügeln folgen. Kurze Gewässer lassen sich weiter durchschwimmen. Bei Gefahr brechen sie das ufernahe Schwimmtraining ab, schwimmen auch erschöpft weiter und können unterwegs einen Heiltrank trinken. Vom Ufer greifen sie nur erreichbare Ziele im Wasser an.
- **Pflanzen und Waldvögel.** Gebogene 3D-Halme reagieren auf Wind. Farne, Blüten, Uferpflanzen, Beerensträucher und Feigenkakteen wachsen passend zur Landschaft. In den benannten Wäldern fliegen tagsüber kleine Vögel. Die Dekoration belegt keine Bauplätze und ist von sammelbaren Pflanzen und jagdbaren Tieren getrennt.

### Medien und 3D · 1.1.1

Die [Medien- und Presseseite](https://eichenwacht.klue.de/medien) ist aus Hauptnavigation, Videobereich und Fußzeile erreichbar. Sie enthält einen Trailer und fünf Kurzfilme in jeweils zwei Sprachen, die neutrale Vorschau, Titelbilder sowie ein Pressepaket mit 14 Spielbildern, Logo und Kurztext. Die Filme starten erst auf Abruf.

Die [Völker](https://eichenwacht.klue.de/voelker.html) zeigen die vier Frisuroptionen und zwölf aus den vorhandenen Figuren abgeleitete Körpervarianten für „Divers“. Die [Postkutsche](https://eichenwacht.klue.de/ortschaften.html#coach) trägt Gepäck, Messinglampen und eine gepolsterte Sitzbank. Räder, Trab und Federung folgen dem Weg. Die Besatzung privater Schiffe folgt der Neigung des Decks. Der [3D-Plan](docs/3D-AUSBAU.md) führt Modelle und Gerätetests getrennt auf.

### Spielvideos vom 23. Dezember 2026

Die [Homepage](https://eichenwacht.klue.de/#vorschau) zeigt in beiden Sprachen dieselbe 27-sekündige Vorschau aus dem 3D-Client von 1.1.0. Die Aufnahmen stammen aus einer inszenierten lokalen Spielwelt mit freier Kamera und ausgeblendeter Bedienoberfläche. Musik und Effekte lassen sich am Player zuschalten. Die Spielregeln bleiben unverändert.

Geprüft sind 642 Tests einschließlich der HTTP-Bereichsanfragen für beide Formate sowie das Handbuch. In Chromium liefen die deutsche und englische Seite mit freiwilligem Wiedergabestart, Ton und Zeitsprung. MP4 und WebM wurden vollständig dekodiert und auf je 648 Bilder bei 24 Bildern pro Sekunde und Stereoton geprüft. Ein Test auf einem echten iPad bleibt offen.

### Deutsch und Englisch in 1.1.0

- Beide Sprachen teilen sich die Spielwelt. Die Auswahl bei Anmeldung, Figurenauswahl und unter **O → Spiel & Figur** gilt fürs gesamte Konto. Bei der ersten Anmeldung wählt der Browser die Sprache vor.
- [Englische Startseite](https://eichenwacht.klue.de/?lang=en), [Spieleinstieg](https://eichenwacht.klue.de/spielen?lang=en), Handbuch, Galerien, Bedienung, Gegenstände, beide Geschichten, Nebenaufträge und NPC-Gespräche. Die zweite Geschichte bleibt kapitelweise auf dem Server. Spielregeln, IDs und Fortschritt bleiben sprachunabhängig.
- Weltchat, Gilde und Flüstern übersetzen automatisch für die jeweilige Empfängersprache. **Original** zeigt den Wortlaut. Die Option schützt beim Ausschalten beide Richtungen. Private Übersetzungen werden nicht mit anderen Nachrichten zwischengespeichert. Befehle bleiben von der Übersetzung ausgeschlossen.
- Piper spricht beide Sprachen, die lokale Spracherkennung und die Sprachbefehle richten sich nach der Auswahl. Die Rucksacksuche und Adminbefehle verstehen englische Bezeichnungen. Die deutschen Befehle gelten weiter.

### Akzentfarben in 1.0.4

- Alle 24 Körpermodelle zeigen kräftigere Akzente. Bei Hemden und Roben heben sich die Borten an Ausschnitt, Ärmeln und Saum ab. Rüstungen tragen eine farbige Einlage auf der Brust. Umhänge bekommen einen passenden Rand und eine Windrose auf dem Rücken. Die Grundfarbe des Umhangs richtet sich weiter nach der Ausrüstungsstufe.
- Die fünf bisherigen Farben bleiben pro Figur gespeichert. Die [Gegenüberstellung](docs/Akzente-1.0.4.png) zeigt dieselbe Waldelfe mit Türkis in beiden Versionen. Im [Völkervergleich](https://eichenwacht.klue.de/voelker.html) kannst du alle Farben ausprobieren. „Original“ bleibt dort der Vergleich ohne Einfärbung.

### Ratssäle und Ortsaufträge in 1.0.3

- Alle sieben Rathäuser sind begehbar. Im [Ratssaal](https://eichenwacht.klue.de/ortschaften.html#shop-council) stehen die Bürgermeisterinnen und Bürgermeister am Schreibtisch. Sie haben eigene Stimmen, Erinnerungen, Gesprächsrollen und Ortskenntnisse.
- Jeder Ort hat zwei aufeinanderfolgende [Ortsaufträge](HANDBUCH.md#rathäuser-und-ortsaufträge). Besuche zählen draußen in der vorgegebenen Reihenfolge. Beim zweiten Auftrag kommen Waren hinzu. Karte, Auftragsanzeige und Buch führen zum nächsten Ziel. Die Abgabe im eigenen Rathaus bringt je Figur einmalig 25 bis 78 Gold und drei Karma. Der Fortschritt wird gespeichert.
- Auf beiden Bänken am Kronenbrunnen kann jeweils eine Figur Platz nehmen. Andere sehen die Sitzhaltung. Bewegung, erneute Benutzung oder Abmeldung geben die Bank frei.
- Bewegliche Ziele der zweiten Hauptgeschichte ersetzen beim Gehen keine Schaltflächen im Auftragsbuch mehr. Bei Alrik führt der Unterricht direkt zum Reiter **Bei Alrik**.

### Gassen und Plätze in 1.0.2

- Sieben Ortskerne, elf zusätzliche Viertel und vier Hafenbereiche haben eigene Straßenverläufe. 172 Wohnhäuser und 62 Betriebe liegen an Gassen oder Plätzen. 187 Straßenlaternen leuchten bei Nacht. Hauszugänge, Pflaster, Schrittgeräusche, Karte und Minikarte folgen demselben Grundriss.
- Jeder Ort hat einen Markt mit Brunnen und einen eigenen Rathausplatz. Die Turmuhren zeigen die Spielzeit. Ilka handelt in Weidenbrück und Bent in Hochquell. [Koordinaten der Plätze](HANDBUCH.md#plätze-und-marktstände)
- Vor Schloss Abendrot führen drei Wege durch einen Park mit Rosenbeeten, Bänken und Kronenbrunnen. Die [3D-Galerie](https://eichenwacht.klue.de/ortschaften.html#gardens) zeigt alle sieben Ortskerne, den Park und das Rathaus auch bei Nacht.
- Wenn ein Haus auf der gespeicherten Position steht, sucht der Server beim Anmelden einen freien Platz in der Nähe. Nach einem Besuch in einem verlegten Laden kehrt die Figur vor dessen neue Tür zurück.

### Kampfeffekte, Aufträge und Gerätewechsel in 1.0.1

- In den [Waffenübungen](https://eichenwacht.klue.de/angriffe.html) sind alle 25 Zaubersprüche sowie die acht Standardangriffe und 24 Spezialangriffe mit Zeitregler und beiden Kameras verfügbar. Dieselben 3D-Modelle und Lichtspuren erscheinen im Kampf. Die sechs anhaltenden Zauberflächen richten sich nach dem Boden und der Uhr des Servers. Die Einstellung **Sparsam** verringert unter anderem die Anzahl der Funken und Eissplitter.
- Links oben führt eine goldene Zeile direkt in die aktive Hauptgeschichte. Der Eintrag bleibt auch bei voller Liste sichtbar. Die zweite Reihe steht nach dem ersten Finale als neuer Auftrag bereit, auch wenn die Königsgabe noch aussteht. Abholbare Geschenke bleiben bis zur Wahl sichtbar.
- Auf dem zweiten Gerät mit demselben Konto anmelden, bei der online angezeigten Figur **Übernehmen** auswählen und bestätigen. Das bisherige Gerät wird abgemeldet. Position, Team, Duell und Abklingzeiten gehören weiter zur laufenden Sitzung. Die Figur hält an, der Kampf pausiert dabei nicht.

### Hauptgeschichte II und Hirschwurf in 1.0.0

- Mira weist neue Figuren zum Stillen Hirsch in Lichtfurt. Schon der Besuch zählt im Startpfad. Tisch fünf bietet eine kleine Begegnung. Der Einsatz von Gold ist freiwillig.
- In allen sieben Wirtshäusern können zwei Personen am selben Tisch oder eine Person und ein Gast um 5, 15 oder 30 Spielgold würfeln oder kostenlos üben. Der Server verwaltet beide Einsätze, verdeckte Entscheidungen, die tägliche Spielkasse pro Haus und die Abrechnung nach 45 Sekunden. Ein Neustart erhält laufende Würfe.
- Nach dem ersten Finale schaltet **J** eine zweite Hauptgeschichte mit 16 Kapiteln, zwei Einstiegen, verzweigten Wegen und drei Abschlüssen frei. Erfüllte Etappen, Entscheidungen, Aufnahmen mit festen Stimmen und Belohnungen bleiben den freigespielten Szenen zugeordnet. Zu Beginn wird kein vollständiges Manuskript ausgeliefert.
- Weitere Aufgaben verbinden regionale Jagden, Erkundung, Materialeinsatz, Rätsel und Dungeonwächter. Einige Begegnungen laufen als taktische Entscheidungen im Auftragsbuch. Gruppen in derselben Instanz teilen passende Siege in der Nähe. Entscheidungen und die einmalige Wahl eines legendären Stücks bleiben persönlich.
- Zwei weitere Musikfassungen und persönliche 3D-Szenen ergänzen das Spiel. Die öffentliche Ortsgalerie zeigt das Wirtshaus ohne die neuen Handlungsverläufe.

### Gaststuben und Wirtshausgeschichten in 0.85.0

- Alle sieben Wirtshäuser haben eine begehbare Gaststube mit 26,2 × 20 Metern Grundfläche. Hinter dem Schanktisch bedient die Wirtin. In der dunklen Schankstube stehen fünf Tische mit schiefen Stühlen. Zwischen alten Fässern, geflickten Fenstern, Spielkarten und verschüttetem Bier spielt die Band unter einem alten Steuerrad.
- Zwölf Gäste essen und trinken. Drei weitere Figuren spielen Laute, Trommel und Flöte. Menschen, Elfen, Zwerge und Orks haben örtliche Namen, kurze Dialoge und feste Stimmen. Zwei neue Stücke ergänzen „Der tanzende Krug“. Musik und die Geräusche im Raum lassen sich getrennt regeln.
- 15 Plätze pro Haus stehen Spielern zur Verfügung. Tippen, Anklicken oder **E** am freien Stuhl setzt die Figur hin. Wer aufsteht, geht, die Gaststube verlässt oder sich abmeldet, gibt den Platz frei. Die Belegung ist für andere sichtbar. Beim Wiedereinloggen steht die Figur im Eingangsbereich.
- **J → Wirtshausgeschichten** führt zu den Personen und ihrem Tisch oder der Bühne. Zwei vierteilige Geschichten beginnen in Lichtfurt. „Der verlorene Takt“ bringt einmalig 38 Gold. „Ein Licht für die Heimkehr“ führt über Dornhafen und Frostwacht zurück und bringt einmalig 132 Gold. Der Server prüft Ort, Gesprächspartner, Entfernung und Reihenfolge. Die Hinweise bleiben pro Figur gespeichert.
- Die [Ortsgalerie](https://eichenwacht.klue.de/ortschaften.html#shop-inn) ist direkt von der Startseite erreichbar. Sie bietet fünf Perspektiven und eine zuschaltbare Hörprobe.

### Kreaturen, Weltbosse und Entdeckungen in 0.84.0

- Spiel, Bestiarium und [Kreaturengalerie](https://eichenwacht.klue.de/kreaturen.html?art=manticore) verwenden dieselben 48 animierten Modelle. Die 30 neuen Arten umfassen unter anderem Steppenmantikor, Frostmammut, Flieger, Wasserwesen und Dungeonbosse. Sichtbare Karten des Bestiariums werden einzeln zugeschnitten.
- Acht Weltbosse erhalten Merkmale ihrer Art. [Rauchnarbe](https://eichenwacht.klue.de/kreaturen.html?art=dragon&rang=boss) trägt eine Flügelnarbe und stößt Glut und Rauch aus. Weltbosse behalten ihre individuellen Farben. Ein hellblauer Ring, Namensschild und Kartenzeichen markieren den Rang. Gefahrenflächen bleiben als Warnung erkennbar. Champions tragen Gold. Die Galerie bietet den direkten Größenvergleich mit der Grundart und speichert den gewählten Rang im Link.
- Die Ortsgalerie zeigt 68 Ansichten. Alle 14 Entdeckungen der Provinzen und elf weitere Orte haben eigene Modelle, darunter die [Sternwarte](https://eichenwacht.klue.de/ortschaften.html#observatory), beide Leuchtfeuer und die versunkene Kapelle. Positionen und Questziele bleiben gleich.
- Steine, Glut, bewegte Flammen und Funken an den Feuerstellen. Der Server platziert beim Lagern auf freier, trockener Fläche einen Unterstand mit Schlafplatz. Andere sehen dasselbe [Nachtlager](https://eichenwacht.klue.de/ortschaften.html#bivouac). Bei Platzmangel bleibt die Feuerstelle benutzbar. Kosten und Dauer ändern sich nicht.

### Modelle, Bewegung und Bedienung in 0.83.0

- Die Zauberleiste berücksichtigt die tatsächliche Kartenposition und hat einen eigenen Griff. In der Verwaltung lassen sich bestehende KI-Figuren über das Namensfeld ihres Profils umbenennen. Doppelte Namen werden abgewiesen, Marktangebote folgen der Figur.

- Das Spiel lädt die neuen Modelle automatisch. Die Qualitätsstufen Hoch und Sparsam bleiben erhalten. Der Schalter für die klassische Darstellung entfällt.
- Die 21 benannten Bewohner, neun Ladenrollen, Wache und Bauer nutzen animierte Körper, eigene Farben und Zubehör. Verkaufstheken und Auslagen passen zum jeweiligen Beruf. Die nahen Wände öffnen sich mit der Kamera.
- Waldhütte, Landhaus und Gutshaus nutzen unterschiedliche Gebäudevorlagen, Eingänge und Innenräume. Die sechs Möbel behalten ihre gespeicherten Plätze und Drehungen. Vorschau im Baumenü. Private Segler mit geschwungenem Rumpf, Bänken, zweifarbigen Tuchsegeln und Schäden. Küstensegler mit Passagierbank und Fracht.
- Weniger vertikale Bewegung im Sattel und ruhigerer Galopp. Neun Baumvarianten, zehn Kräuter, Frachtkisten, Truhen und Eisenerz mit abbaubaren Adern. Die Kristalle der Ereignisse bleiben erhalten, die über den Dorfbrunnen entfallen.
- Das Bestiarium zeigt 48 bewegte Spielmodelle inklusive Hoftieren. Es lädt nur sichtbare Einträge. Von den 48 Arten verwenden in diesem Zwischenstand 18 die neuen GLB-Körper, 30 die vorhandenen Spielmodelle. Reduzierte Bewegung wird berücksichtigt.

| Bereich | Umgesetzt | Wo zu finden |
| --- | --- | --- |
| Reiserunen-Balance & Pergament | **Reiserunen deutlich abgeschwächt (`server/game.js`, `client/world.js`, `client/ui.js`, `server/shops.js`):** Schnellreisen führen nur noch in **bereits selbst entdeckte Städte** (`p.visitedTowns`, bei Bestandsspielern automatisch aus der Erkundungskarte übernommen), haben **25 Minuten Abklingzeit**, sind erst ab **Inschriftenkunde 25** herstellbar (`single: true`, 3 Mondsplitter + 2 Sternkraut + 2 Glutharz, Händlerpreis 45 Gold & selten vorrätig). Zum Trainieren von **Inschriftenkunde ab Rang 0** gibt es das reine Übungs-Rezept **Pergament** (`1 Holz + 1 Sternkraut`). Dadurch bleiben Kutschen, Schiffe, Boote und Reittiere wertvoll. | Weltkarte (`M` → Orte & Reiserunen), Handwerk (`C` → Pergament / Reiserune) |
| Händler-Wirtschaft, Lagerbestände & Mengenhandel | Realistische **Händler-Margen (`sellPrice`)** an allen Marktständen und Stadtläden (Ankauf bei 25 % ab Handel 0 bis 40 % bei Handel 100, angehobene Rohstoff-Kaufpreise gegen Buy-Craft-Sell-Exploits wie Reiserunen, `single: true` für Bögen). **Lebendige Lagerbestände mit Nachlieferung (`server/shops.js`):** Bäcker und Fischhändler halten reichlich Grundvorrat (*Brot* 40, *Fisch* 35, schnelle Nachlieferung), während Marktstände und Schmieden begrenzte Bestände führen, einzelne seltene Waren zeitweise vergriffen sind und Spieler-Verkäufe den Händler-Vorrat auffüllen. **Mehrfach-Kaufen & -Verkaufen:** Stapelbare Waren lassen sich direkt mit **`×1`, `×5`, `×10`** kaufen bzw. **`×1`, `×5`, `Alle`** verkaufen (`client/ui.js`, `client/visits.js`). | Alle Marktstände und Stadtläden (Bäckerei, Fischhandel, Schmiede) |
| Monster- & Dungeon-Skalierung (Gebiet 2–4) & Lautsprecher-STT | **Herausforderndere Monster ab Gebiet 2 & tiefere Dungeons (`server/frontier.js`, `client/labyrinth.js`, `server/game.js`):** Gebiet 1 (Einsteiger um Lichtfurt) bleibt 100 % unverändert, während Gebiet 2–4 (LP ×1,3 / ×1,95 / ×2,75, Schaden ×1,22 / ×1,65 / ×2,15 + 10–30 % Rüstungsdurchschlag) sowie die tieferen Dungeons (*Eisenschlund, Smaragdkaverne, Sternenriss* inkl. Kristallkoloss & Astralweber) spürbar härter skalieren, sodass Ausweichen, Konter, Element-Schwächen und Teams wirklich zählen. **Lautsprecher-taugliche Spracheingabe ohne Kopfhörer (`client/stt.js`, `client/sound.js`):** Stimm-Bandpassfilter (220–3400 Hz), adaptiver Hintergrund-Rauschboden (`noiseFloor`), automatischer **Lautsprecher-Schutz** (senkt Spielmusik/Umgebung bei aktivem Mikrofon automatisch ab – für Kopfhörer abschaltbar) sowie optionaler **Push-to-Talk-Modus** (Taste `X` oder 🎙 gedrückt halten, schaltet Spielton während des Sprechens fast stumm). | Wildnis (Gebiet 2–4), Dungeons, O → Spracheingabe & Taste `X` |
| Natürliche Wälder, Erz-Berge, Blumenwiesen, Minimap-Kompass & Kampf im Dunkeln | Natürliche Landschafts-Ökologie (`client/land.js`, `client/world.js`, `client/ui.js`) unter Beibehaltung aller Biome, Straßen, Städte, Objekt-IDs und Quests: **10 benannte Wälder** (*Königsforst, Bernsteinwald, Nebeltannen, Farnhain, Frostforst, Eisbirkenhain, Nordforst, Mooswald, Abendwald, Dornenholz*), **Erzadern** (~76 %) konzentriert entlang der **benannten Gebirgszüge & Hügel** (*Zinnen der Nacht, Weißgrat, Eiskrone, Rabenklamm, Kupferkamm, Hirschrücken, Sichelberge, Roter Wall, Westkamm, Nordmauer*) und **12 benannte Blumenwiesen** (*Sonnenwiese, Sternenanger, Honigmatte, Lindenanger, Kleeaue, Glutwiese, Schleierwiese, Tauwiese, Eisblütenmatte, Silberwiese, Dünenwiese, Rosenstrand*, ~76 % aller Kräuter) – alle Namen im HUD, auf der Weltkarte (`M`) und im KI-Wissen. **Minimap-Kompass:** Zeigt neben **N** jetzt auch **O, S und W** sauber mitdrehend an (`client/index.html`, `client/style.css`). **Kampf im Dunkeln (`client/exploration.js`, `server/combat.js`, `server/game.js`):** Wer nachts oder in Dungeons ohne Fackel, *Laternenlicht* oder nahes Lagerfeuer kämpft, verliert 18 % Angriffs-/Zauberkraft sowie 10 Punkte Trefferchance und erleidet 18 % mehr Schaden (mit klarem HUD-Hinweis). | Gesamte Oberwelt & Dungeons, Minimap (`#radar`), HUD-Warnzeile & Weltkarte (`M`) |
| Live-Auftrags-Tracker & Erfüllt-Banner im HUD | Kompakter **Live-Auftrags-Tracker links oben** (`#quest-tracker`, `client/questTracker.js`) direkt unter „Aufträge“, der bis zu **4 aktive Aufträge** (auf kleinen Bildschirmen 3, inkl. Hinweis auf weitere im Auftragsbuch `J`, einklappbar) mit **Titel, aktuellem Fortschritt, 8-Wege-Kompasspfeil, Himmelsrichtung und Live-Entfernung** anzeigt. **Abgabebereite Aufträge** stehen automatisch grün-golden hervorgehoben ganz oben (und markieren auch den „Aufträge“-Knopf mit `(✓ N)`). Sobald ein Einzelauftrag oder ein Kapitel einer Auftragsreihe erfüllt ist, erscheint zusätzlich **direkt im Hauptbildschirm ein klickbares „✓ Auftrag erfüllt“-Banner** (`#quest-done`) samt kurzem Erfolgs-Klang (`quest-ready`) und Richtung zum Auftraggeber. | HUD links oben (`#quest-tracker` & `#journal`) und oben mittig im Hauptbildschirm (`#quest-done`) |
| Vier-Elemente-System (Feuer, Eis, Erde, Luft) | Ausgewogene **Elementar-Resistenzen & -Schwächen** für alle thematischen Monster (`client/affinity.js`, `server/combat.js`, `server/game.js`, `server/fields.js`): **Feuerwesen** (Drache, Obsidiankoloss, Glutspinne, Kultist) haben Feuerschutz (−20 %) und Eisschwäche (+20 %); **Eiswesen** (Eiswyvern, Frosttroll, Frostmammut, Erzlich) Eisschutz und Feuerschwäche; **Erdwesen** (Golem, Kristallkoloss, Bär, Moorhydra) Luftschutz und Erd-/Nahkampf-Schwäche (+10 %/+20 %); **Luftwesen** (Harpyie, Steppenmantikor, Astralweber, Fledermaus) Erdschutz und Luft-/Fernkampf-Schwäche (+10 %/+20 %). **Vier PvE-Statuseffekte:** **Feuer → Brennen** (4 s Schaden über Zeit), **Eis → Verlangsamung** (2,5 s), **Erde → Bluten** (4 s Schaden über Zeit) und **Luft → Taumeln/Windstoß** (verzögert den nächsten Monsterangriff um +0,65 s und gewährt 3 s lang +8 Trefferchance) – jeweils mit eigenen Soundeffekten, Bestiarium-Anzeige (`client/fieldguide.js`) und KI-Handbuchwissen; Glut- und Frostrunen verleihen jeder Waffe vollen Feuer-/Eisschaden. | Alle Kämpfe gegen Monster, Bestiarium (F1 / Handbuch), I → Rune gravieren |
| Monster-Ökosystem, KI-Handbuchwissen & Kontoschutz im Spiel | **Drei Monster-Kategorien + kombinierte Rudel (`server/encounters.js`, `client/bestiary.js`, `client/creatures.js`):** 28 neue **Schwärme kleiner Monster** (4–5 Spinnen, Fledermäuse, Schleime, Krabben, Wölfe, Schlangen, Moorunken, Orks – ideal für Flächenzauber & Rundumschläge), 16 neue **mittlere Gruppen** (2–3 Stück), **5 neue mächtige Einzelwesen** mit eigenen 3D-Modellen, Stimmen, Telegraphen & seltener Beute (**Frostmammut**, **Moorhydra**, **Steppenmantikor**, **Obsidiankoloss**, **Erzlich** – 46 Arten im Bestiarium) sowie **8 kombinierte Begegnungen („Großer Anführer + Gefolge“)** über alle Land-Biome (Land-Population dezent auf ~518 Kreaturen belebt). **KI-NPCs & KI-Abenteurer kennen das Handbuch (`server/handbookKnowledge.js`, `server/dialogue.js`, `server/agentSocial.js`):** Alle 28 Bewohner und alle KI-Abenteurer beantworten im Gespräch oder per Stimme gezielt Fragen zu Steuerung, Tasten, Kampf/Kontern, Magie, Zaubern, Handwerk, Runen, Spielertausch, Gilden, Häusern, Booten, Dungeons, Weltbossen und einzelnen Kreaturen direkt aus den aktuellen Spieldaten. **Wiederherstellungscode für Bestandsspieler (`client/gate.js`, `client/ui.js`, `server/accounts.js`):** Konten ohne Code bekommen den Kontoschutz in der Figurenauswahl automatisch aufgeklappt angezeigt und können ihren Wiederherstellungscode jetzt auch **direkt im laufenden Spiel unter Optionen (`O`) → Kontoschutz** per aktuellem Passwort verschlüsselt erstellen oder erneuern. | Wildnis aller Biome, Gespräche mit allen 28 Bewohnern & KI-Abenteurern, Figurenauswahl & O → Kontoschutz |
| Natürlicher Weltrand (Meer & Hochgebirge) | Die gesamte Spielwelt endet nicht mehr an einer abgeschnittenen Kante, sondern wird organisch umschlossen: im **Osten und Süden** von einem nahtlos bis in den Horizont weiterlaufenden **animierten Ozean** (`client/worldBorder.js`), im **Westen und Norden** von einem **unpassierbaren, mehrstufigen Hochgebirge** (`westWall`/`northWall` in `client/land.js`, bis 48–62 m steiles Fels-Relief in `client/relief.js` + 85–155 m hohe, schneebedeckte 3D-Alpengipfel in `client/worldBorder.js`), das an den Küstenecken im Nordosten und Südwesten als steile Klippen direkt ins Meer abtaucht. Bewegung, Bauen, Monster und Truhen respektieren die geschwungene Gebirgswand server- und clientseitig identisch; auch die 2D-Welt- und Minikarte (`client/chart.js`) zeigt den Gebirgskamm. | Gesamter Weltrand (West- & Nordgebirge, Ost- & Südmeer), M (Weltkarte) |
| Taktischer Monsterkampf, Telegraphen & Magie-Balance | **1,2–2,0 s sichtbare Aushol-Animationen** direkt an mittleren und großen 3D-Monstern (`client/view.js` – Aufbäumen/Ducken, Energie-Zittern, Boden-Ladekreis und wuchtiger Einschlag; ganz kleine Monster wie Schleime, Spinnen, Fledermäuse, Wölfe, Krabben oder kleine Orks bleiben bei flotten Grundangriffen). Drei **taktische Angriffsformen** mit geformten Bodenmarkierungen (`client/hazards.js`, `server/techniques.js`, `server/dungeons.js`): **Ansturm-Linien** (Bär, Wildkeiler, Schattenritter, Dunkelelfen-Klinge u. a. preschen nach vorn), **Front-Kegel** (Orkhäuptling, Drache, Eiswyvern, Skelett u. a.) und **Rundum-Schockwellen / Flächenzauber** (Troll, Golem, Kristallkoloss, Astralweber, Kultisten). **Ausweich-Konterfenster & Unterbrechen:** Wer sauber ausweicht oder ein ausholendes normales Monster mit wuchtigen Spezialtechniken bzw. Frost-/Blitzzaubern unterbricht, öffnet ein **3-s-Konterfenster** (goldener Bodenring, **+25 %** Grundschaden / **+35 %** Spezial- & Zauberschaden). **Stab-Standardangriff vs. Zauber neu balanciert:** Der Zauberstab-Grundangriff ist als zuverlässiger Lückenfüller eingeordnet (`d: 14`, `delay: 940 ms`), während echte Kampf- und Flächenzauber sowie Stab-Spezialtechniken im PvE deutlich stärker skalieren und flüssiger auslösen (bei stabiler PvP-Balance). | Spielwelt & Dungeons (alle mittleren/großen Monster & Bosse), Zauberbuch (B) & Zauberstab |
| Schwert- & Schild-Ausgleich | **Wuchthieb** führt jetzt einen sicheren **Ausfallschritt** bis 4,6 m (maximal 2,5 m Schrittweite, beachtet Hindernisse, Wasser und Schutzzonen) direkt auf das Ziel aus, um Lücken zu Fernkämpfern und Bossen zu schließen. **Klingenwall** löst bestehende Verlangsamungen sofort auf und halbiert neue Verlangsamungen während der 4-Sekunden-Blockdauer. Ein ausgerüsteter **Schild mit Nahkampfwaffe** schwächt eingehende Fernkampf-Geschosse (Pfeile, Bolzen, Stabgeschosse, Fernkampf-Monster und Projektilzauber) im PvE um **15 %** und im PvP um **4 %** ab – simulationsgeprüft über alle Ränge (0–100) gegen Bogen, Stab und Drachenbosse. | Taste 1 (Klinge: Wuchthieb & Klingenwall), Schild + Nahkampfwaffe |
| Meisterstücke, Elementar-Runen, Wegfindung & Boss-Phasen | **Signierte Meisterstücke** beim Herstellen von Ausrüstung ab Handwerksrang 25 (*„Meisterstück von …“*, bleibt beim Spielertausch erhalten). Vier balancierte **Elementar-Runen** (`client/enchanting.js`) über Inschriftenkunde oder Alchemie ab Rang 15 direkt im Rucksack gravierbar: **Glutrune** (+6 % Schaden, 25 % +4 Feuerschaden), **Frostrune** (+4 % Schaden, 1,5 s Verlangsamung auf Monster), **Schutzrune** (+2 Rüstung, −3 % erlittener Schaden) und **Fokusrune** (+6 % Zauberkraft, −1 Mana). **Verbesserte Gegner-Wegfindung** (`server/pursuit.js`) mit seitlichem Umflanken für alle Nahkampf-Rudel und konsistenter Kurvenführung um Ecken/Säulen. **Angekündigte Boss-Phasenmechaniken** (`server/techniques.js`) bei 65 % und 30 % Leben für Weltbosse, **Kristallkoloss** und **Astralweber** mit 2-Sekunden-Vorwarnzonen. | I → Rucksack (Rune gravieren), C → Handwerk, Weltbosse & Dungeon-Endbosse |
| Startpfad & Langzeitgedächtnis (NPCs & KI) | **18 freiwillige Übungen** mit Wegweisung und Tastenhilfe. Neue Figuren starten automatisch. Im Auftragsbuch lassen sich ausgeblendete und übersprungene Übungen wieder aufnehmen. **Sitzungsübergreifendes Erinnerungsgedächtnis** (`server/memories.js`, persistent in `world.json`, bis zu 5 kompakte Stichpunkte pro Spieler & Gegenüber) für alle 28 Bewohner und KI-Abenteurer – Aufträge, Gesprächsthemen, Begleitung, Team und Heilung fließen natürlich in künftige Begegnungen und Begrüßungen ein (und werden bei „Vergessen“ sauber gelöscht). | HUD links (Startpfad), Gespräche mit allen 28 Bewohnern & KI-Abenteurern |
| Spielertausch, Flüstern & Gildentruhe | Direkter **Spielertausch** bis 6 m Sichtweite (Gold, Rohstoffe, Tränke & reguläre Ausrüstung; Weltboss-Reliktringe bleiben geschützt; beidseitige Bestätigung wird bei jeder Änderung automatisch zurückgesetzt; atomare Übergabe & Abbruch bei Kampf/Entfernung). **Privates Flüstern** über `/w Name Nachricht`, `/f Name Nachricht`, `/r Antwort` oder Klick auf eine Figur (bleibt strikt privat und respektiert Stummschaltung/Spam-Schutz). **Gemeinsame Gildentruhe & Gildenkasse** (40 Fächer + Gold) im Gildenhaus mit Rangrechten (Einlagern ab Rang 1, Entnehmen ab Rang 2), Buchungsprotokoll der letzten 30 Bewegungen und sicherer Rückerstattung bei Auflösung. | Figur anklicken → Handeln / Flüstern, Chat (`/w`, `/r`), F3 → Gilden → Truhe & Kasse |
| Kontoschutz, Missbrauchsschutz & Offsite-Backup | Einmaliger **Wiederherstellungscode** (`EW-XXXX-…`, 80 Bit Entropie, serverseitig nur als `scrypt`-Hash gespeichert) ohne E-Mail-Zwang bei Registrierung, erneuerbar in der Figurenauswahl (**Kontoschutz**) und nutzbar zum Zurücksetzen vergessener Passwörter auf `/spielen` (verschlüsselt via TweetNaCl, inkl. automatischer Code-Rotation). Registrierungs-Rate-Limit pro IP, serverseitiger Chat-Spam- & Duplikat-Schutz für Welt- und Gildenchat sowie **Admin-Stummschaltung (`Stumm (1 Std.)` / `Ton frei`)** im Verwaltungsmenü. Automatisches tägliches **AES-256-GCM-verschlüsseltes Offsite-Backup** von `world.json` in einen externen Objektspeicher (`server/backup-s3.mjs`, `eichenwacht-backup.timer`, 14-Tage-Rotation). | `/spielen` → Passwort vergessen / Kontoschutz, Weltverwaltung, [Betrieb](infra/README.md) |
| Spieler-Homepage, Serververzeichnis & Rechtliches | Eigenständige, spielerorientierte Startseite unter `/` mit direktem Spieleinstieg nach `/spielen` (Anmeldung & Spielwelt als Unterseite; Spielmusik und Sprachausgabe starten erst dort), elf aktuellen Aufnahmen aus dem Spiel, direkt verlinkten Vorschauen für [Völker und Techniken](https://eichenwacht.klue.de/voelker.html), [Tiere](https://eichenwacht.klue.de/tiere.html), [Gegner](https://eichenwacht.klue.de/gegner.html) und [Ortschaften](https://eichenwacht.klue.de/ortschaften.html), einer 27-sekündigen 3D-Vorschau mit zuschaltbarer Tonspur (`/art/vorschau.webm` + `/art/vorschau.mp4` mit HTTP-Range-Streaming), kompakten Kernfunktionen mit aktuellen Spielszenen, eigenem Benutzerhandbuch (`/handbuch`), deutschem **Impressum** (`/impressum`, privat per `IMPRESSUM_*`-Umgebungsvariablen befüllbar), **Datenschutzerklärung** (`/datenschutz`), vollständiger SEO-Ausstattung (`VideoGame`-JSON-LD, Open Graph, `robots.txt`, `sitemap.xml`) sowie **zentralem Spielserver-Verzeichnis** (`/api/servers` & Heartbeat `/api/servers/heartbeat` mit URL-/Token-Schutz und automatischem Ablauf) für externe Community-Server. | `/`, `/spielen`, `/handbuch`, `/impressum`, `/datenschutz`, `/api/servers` |
| Zauberleiste & neue Sprüche | 3-Kategorien-Zauberleiste (von oben **Kampf**, **Heilung & Schutz**, **Rest** – in zwei oder drei Spalten, bis zu **16 erlernte Sprüche** frei aufteilbar). Außerhalb des Kampfes lassen sich Sprüche aus dem Zauberbuch hineinziehen, ordnen oder ganz entfernen. Zwei neue Nutzzauber: **Laternenlicht** (3 Min. Licht) und **Teamportal** (90 s Portal, durch das Teammitglieder auch in deine Dungeon-Instanz reisen). **Lebensstrom** wirkt 20 s bei 3 s Abklingzeit. Freie Flächenzauber ohne Gegner entstehen direkt vor der Figur. | Zauberleiste rechts (Zauberstab), B |
| Heil- & Schutz-Zielsystem | Einheitliche Aufteilung: Gruppenzauber (**Quellsegen**, **Chor des Lebens**, **Sternenwall**) wirken auf Team und nahe Gildenmitglieder; Einzelzauber (**Heilung**, **Lebensstrom**, **Mondschutz**) wirken auf dich selbst oder ein gewähltes Teammitglied (deutlich hervorgehoben links oben/auf Karte, ohne extra `+`-Knopf, automatische Abwahl bei Angriff/Selbstwahl; reine Gildenmitglieder sind nicht einzeln wählbar). | Teamleiste links oben, B, M |
| Instanziierte Team-Dungeons | Teams landen beim Betreten eines Dungeons automatisch in derselben Team-Instanz (sobald Leitung oder Mitglied eintritt); andere Spieler und Teams erhalten eigene getrennte Instanzen mit eigenen Monstern, Truhen und Fallen. Einmalige Quest- und Entdeckungsstände (Siegel, Inschriften, Hauptgeschichte, Erkundung) bleiben stabil erhalten. | Dungeon-Portale, Teamportal |
| Spracheingabe (STT) & NPC-Gespräche | Browserunabhängige Freihand-Spracheingabe für Mac, PC und iPad: Pegelerkennung (VAD) mit Live-Pegelbalken, einstellbarer Sprachschwelle, 🎙 als Mute-Schalter, lokalem **faster-whisper (`small`, `int8`, Deutsch)** und einem **privaten akustischen Kurzbefehl-Cache pro Sitzung (DTW auf Log-Mel-Fingerabdrücken im RAM)** für blitzschnelle wiederholte Zauber/Befehle (~5 ms). Normale NPCs (alle 28 Bewohner) lassen sich per Namen ansprechen (*„Hallo Tilda“*), führen ein freies Sprachgespräch außerhalb des Weltchats, erkennen Zustimmung/Abgabe/Ablehnung/Auftragsreihen per KI mit Serverprüfung und beenden das Gespräch bei Abschied (*„Tschüss“*, *„Auf Wiedersehen“* …) oder Weglaufen. | O → Spracheingabe, 🎙 am Chat, nahe NPCs |
| Dungeons & Entdeckungen | Aschengruft und Eisenschlund mit verschlungeneren Nebenkammern, Heilquellen/Schreinen (50 % Heilung + 20 s Schutz, 180 s Abklingzeit), lesbaren Inschriften (Erstentdeckung +18 Gold & Kartografie), Deckungssäulen und überarbeiteten 3D-Eingängen. Zwei neue, nicht klassische Dungeons mit je zwei Ebenen: die Höhlenlandschaft **Smaragdkaverne** (236 / −30, Endboss **Kristallkoloss**, 6.200 LP) und die Parallelwelt **Sternenriss** (−480 / −308, Endboss **Astralweber**, 7.400 LP) – jeweils klar stärker als Champions, aber weit unter Weltbossen. | M, Portale, E |
| Feindliche Bastionen | Drei thematische Monster-Siedlungen/Stützpunkte mit eigener Architektur und Besatzung: **Nebelfeste** (Geisterschloss, −400 / −160, Schattenritter & Untote), **Nachtschatten** (ungeschütztes Dunkelelfen-Dorf ohne nutzbare Läden, −430 / 220, Dunkelelfen-Späher, -Klingen & -Magierinnen) und **Aschenzirkel** (Kultistenfeste, −240 / 160, Aschenkultisten). | M (entdeckte Bastionen), Bestiarium (41 Arten) |
| Landmarken & Quest-Vielfalt | Acht neue entdeckbare Landmarken (Steinkreis von Silberhang, Sonnenuhr der Steppe, Alte Wetterwarte, Eisstatue der Nordwacht, Schiffswrack am Südkap, Schrein der alten Eiche, Klippenmonolith, Sumpflaterne von Schilfgrund), vielfältigere Einzelauftrags-Rotation (merkt sich die letzten 7 besuchten Orte) sowie zwei neue mehrteilige Auftragsreihen (**Kristall und Sternenlicht** und **Schatten über den Bastionen**). | M, J, NPCs in allen Städten |
| Weltbosse ohne Teamzwang | Weltbosse sind nicht mehr für Einzelkämpfer oder überlebende Teammitglieder gesperrt. Teams bleiben taktisch sinnvoll, aber jeder aktive Kämpfer im Revier (42 m, außerhalb von Schutzzonen) kann Schaden verursachen. | M, Weltboss-Ankündigung |
| Karma-Neugewichtung | Positives Karma wächst merklich langsamer (+1 bis +5 bei stärkeren Gegnern, 0 bei schwachen, +4 für Aufträge/Rückgabe, +10/+15/+20 für Champions/Dungeon-Endbosse/Weltbosse). Neue negative Karma-Handlungen: friedliche zähmbare Wildtiere töten (−6), Waldbrand legen (−4), fremdes Gepäck plündern (−15), fremdes Boot anzünden (−18), Stadtwache töten (−60). | F2, Porträt, [Karma](README.md#karma-und-stadtwachen) |
| KI-Gespräche & TTS | KI-Abenteurer sprechen Antworten und Grüße mit eigener TTS-Stimme in der gewählten Sprache (privater Session-Cache). Sie hören normale Chatnachrichten in 12 m Sichtweite auch ohne Anklicken oder `@Name` mit und entscheiden anhand ihrer Geschichte, Gesinnung und Lage frei, ob sie Bitten nachkommen (z. B. begleiten, Team, Heilen, Sammeln, Jagen, Musizieren, Rasten) oder ablehnen. | Chat in 12 m Nähe, `@Name`, O → Sprachausgabe |
| Private Boote | Bis zu zwei persistente Boote je Figur in drei Größen (Segelkahn, Flussjacht, Hochseesegler) mit gleicher schmaler Breite für Flüsse und Brücken, Sitzhaltung an Bord, steigendem Tempo und Haltbarkeit, Team-Mitfahrt in größeren Booten, acht Segelfarben und sechs Mustern, langsamem Verfall in Prozent (10 %/Woche), Holzreparatur, Entfernen, eigenem Boot-Symbol samt Navigationshilfe auf Welt- und Minikarte sowie Brand durch Feuerangriffe auf bemannte Boote und Löschen per E oder Frostzauber. | H → Private Boote, M, E, V |
| Wasserfauna & Schwimmen | Animierte Fischschwärme in Flüssen, Seen und an der Küste. Riffhai, Seeschlange und das amphibische Moorkrokodil in passenden Gefahrengebieten (nicht zähmbar). Landmonster bleiben an Land, Wasserwesen im Wasser. Schwimmer können nicht kämpfen (nur heilen); auf Booten ist nur Nahkampf gesperrt. Wasserwesen greifen Boote nur nach Gegenwehr an. | Bestiarium (41 Arten), Küste, Seen, Moor |
| Lebensbalken | Sichtbare Lebensbalken samt exakten Lebenspunkten über allen Spielern (auch im PvP) sowie über Monstern, Wachen, Bauern und Vieh. | Spielwelt |
| Sprengfalle | Bleibt 60 Sekunden lang scharf. Bis zu drei gleichzeitige Fallen pro Figur; beim Legen einer vierten erlischt die älteste aktive Falle. | B → Sprengfalle |
| Eigenheime | Bis zu zwei Häuser je Figur, drei ausbaubare Größen, Prozentanzeige und sichtbarer Verfall, Entfernen leerer Häuser (mit sicherer Einlagerung eines Gildensteins), private Innenräume, Schlüssel für bis zu 20 Gäste, ein bis fünf Betten, Ofen, verschiebbare Möbel und Reparatur. | H am Bauplatz und im Haus |
| Grafik und PWA | Hoch als Voreinstellung, Auswahl pro Browser oder Web-App gespeichert. Der Steuerknüppel erkennt verlorene Kontakte und prüft nach Browserzoom die sichtbare Breite beim nächsten Drücken erneut. | Einstellungen → Grafik, Spielansicht |
| Höfe | Sechs Bauern mit Scheunen, 54 erntbare Parzellen, zwölf Kühe und zwölf Schweine in umzäunten Weiden. Getreide, Rohfleisch, Landbrot, Braten. Karmaabzug bei Diebstahl und Viehtötung, Verfolgung und Haft bei Niederlage. | Goldene Kartenpunkte, z. B. Lindenacker bei 79 / −17 |
| KI-Entwürfe | Die KI erstellt eine Biografie und alle 47 Neigungen zusammen. Optionale Stichworte, Vorschau, Verwerfen, Übernehmen und manuelle Korrektur bei neuen und bestehenden Figuren. | Welt verwalten → KI-Abenteurer → KI-Entwurf erstellen |
| KI im Team | Häufigere Teamsuche bei Weltbossen und Ereignissen. Die Einladung nennt den Anlass. Folgen, gemeinsamer Angriff, Verteidigung und Heilung der Leitung. Rast mit gelegentlicher Begrüßung und privaten Antworten in 12 m Sichtweite. | Team, Figur → Ansprechen oder im Weltchat `@Figurenname Frage` |
| KI nach Niederlagen | Bevorzugt Gepäck behalten, Kosten des Rangverlusts abwägen, gefährliche Ziele meiden und erneut Unterstützung suchen. Kehrt zu ihrem eigenen Beutel zurück, prüft die Umgebung und rüstet geborgene Gegenstände wieder aus. Die letzten sechs Niederlagen und eine offene Bergung bleiben im Spielstand. | Welt verwalten → KI-Abenteurer → Aktualisieren |
| KI und Vorräte | Tragbare Beute und Set-Teile prüfen, Ausrüstung zusammenstellen, Waffen situationsabhängig wechseln, Materialien sammeln und einkaufen, Vorräte herstellen, Waffen reparieren. Geschichte und aktueller Spielzustand fließen in Zielwahl und Gespräche ein. | Welt verwalten → KI-Abenteurer → Aktualisieren |
| KI-Abenteurer | Freie Biografie, drei Gesinnungen, fünf Vorlagen und Gewichte für alle 47 Fertigkeiten. Bis zu zwölf aktive Zeitpläne, Abmelden, wiederkehrende Spiel- und Schlafphasen, Modellimpulse und lokale Steuerung. Nebenaufträge, Sammeln, Handwerk, Tierhaltung, Teamspiel, PvE und bei bösen Figuren auch eigenständiges PvP. | Welt verwalten → KI-Abenteurer |
| Browser und Server | 3D mit Zoom, Vollbild, Drehung und Neigung der Kamera, dynamischer Auflösung, sparsamer Grafikoption, flüssiger Bewegung ohne Raster, serverseitiger Simulation und Speicherung | WASD, Maus, O |
| Bewegung der Figuren | Zwischenbilder für Position und Blickrichtung von Mitspielern, NPCs und Kreaturen. Sofortige eigene Steuerung. Gleitender Wechsel zwischen Stand, Gang und Sprint. Bewegliche Fußgelenke, Knie, Hüfte, Schultern und Ellbogen sowie abgestimmte Schritte der Zwei- und Vierbeiner. | [Drehbare Vorschau mit Zeitlupe](https://eichenwacht.klue.de/angriffe.html?bewegung) |
| Spielupdates | Versionsprüfung bei Verbindungsaufbau, Rückkehr und minütlich im Vordergrund. Automatisches Neuladen bei geändertem Stand. Einmalige Rückkehr zur aktiven Figur im selben Tab bis zu 90 Sekunden nach geplantem Serverstopp. | Browser und Web-App ab 0.26.0 |
| Wappen | Goldene Eiche auf einem Schild. Eigene Bildgrößen für Browser, iPad und Web-App einschließlich einer Variante für runde App-Symbole. | Anmeldung, Browser-Tab und Home-Bildschirm |
| Berge und Bewegung | Begehbare Gebirgszüge und Hügel, Höhenanzeige, Felsflächen, Steigungen, Sichtlinien und automatische Kletterbewegung. Zu Fuß je drei Höhenmeter eine Übung. Sprung für sieben Ausdauer, eine Sekunde Abklingzeit. Ebener Baugrund wird geprüft. | Sprung links vom Angriff, Shift kurz, # oder Bild ↑ |
| Landschaft und Licht | Neun Varianten von Bäumen mit bewegten Zweigen und Blattwerk, Stauden, differenzierte Holz- und Steinoberflächen, wärmere Sonne, weiche Bodenschatten in beiden Grafikstufen und animiertes Wasser mit tageszeitabhängiger Helligkeit | O → Grafik |
| Orte und Figuren | Gewölbte Ziegel, beleuchtete Fenster, Blumentröge, höhere Eingänge, Schlossportal, fließender Kronenbrunnen, Katzen und Hunde auf dem Pflaster. Abgerundete Gesichter, geschwungene Haarsträhnen, bestickte Kleidung, bewegte Umhänge, geschwungener Langbogen und aktualisierte Miniaturen im Bestiarium | Lichtfurt, Goldhain, Figurenerstellung |
| Grafikvergleich | Tag und Nacht aus demselben Blickwinkel an drei Außenorten und in sieben Gaststätten. Touch, Maus, Pfeiltasten und direkter Übergang zur 3D-Ansicht. | [Vergleich](client/vergleich.html) |
| Freie Sicht | Außenkamera von 3° bis 80°, Horizont, Dunst und Ansicht auf Augenhöhe mit freier Blickrichtung. Die eigene Figur bleibt in der Außenansicht vor Hindernissen sichtbar. Verdeckende Baumkronen blenden aus. | Auge, F4, O → Kamera |
| Ich-Perspektive | Bewegliche Hände mit Handschuhen, Ärmeln, Waffen und Schild. Eigene Haltungen für alle 32 Waffenangriffe, gespannte Bogensehne, Licht und Gesten beim Zaubern, Schwimmbewegungen. Zeitlupe und Wechsel der Perspektive in der Vorschau. | Auge, F4, /angriffe.html?blick=ich |
| Vollbild am Tablet | Zweifingergeste zum Spielzoom, Rückweg aus bereits vergrößerter Browseransicht, Wischschutz auf Spielwelt und Steuerknüppel, dauerhafte Rückkehrtaste nach unerwartetem Ausstieg und Start über den Home-Bildschirm als Web-App | Vollbildsymbol, Safari → Teilen |
| Verschiebbares Menü | Sechs Symbole links neben der Minimap, auf schmalen Telefonen unter den Kameratasten. Der Block lässt sich mit Maus oder Finger ziehen. Das Gerät merkt sich die Position für Hoch- und Querformat getrennt. | Griff oder Symbol ziehen, Rücksetzen unter O |
| Spielhinweise | Ort, Questziel und Bossanzeige passen sich an Menü und Zauberleiste an. Kurzmeldungen und Ankündigungen erscheinen am Chat, auch eingeklappt. Höchstens zwei Hinweise, bei wenig Platz einer. Wiederholungen erneuern den Hinweis. Auf flachen Touch-Bildschirmen nutzt der offene Chat seine oberen Zeilen. | Chat, System |
| PC und Web-App | Breite Anmeldung und Figurenwahl, Vollbild schon beim Anmelden und optional beim Klick auf Spielen. Titelleisten und Minimap lassen sich ziehen. Positionen werden je Gerät gespeichert und bei Größenwechsel angepasst. Das Buch öffnet neben der Minimap, in schmalen Fenstern auch darunter. | Alt + Enter, J, O |
| Tastatur | WASD zum Laufen, Shift kurz zum Springen und halten zum Sprinten. 1–3 für Spezialangriffe, Alt + 1–3 und 4–8 für die Aktionsleiste. Klassische Belegung wählbar. Pfeiltasten drehen und neigen die Kamera in beiden Perspektiven, auch beim Laufen. Im Chat, in Eingabefeldern und an Reglern bleiben sie zur Bedienung frei. | [Steuerung](README.md) und Hilfe im Spiel |
| Touchbedienung | Gehen und Sprinten mit dem Steuerknüppel. Der Steuerkreis lässt sich unter Einstellungen verschieben und für Hoch- und Querformat getrennt speichern. Fingertipps starten keinen Lauf, auch bei entfernten Zielen. Mausklicks können weiterhin Laufziele setzen. Waagerechtes Wischen dreht Sicht und Laufrichtung, senkrechtes Wischen neigt die Kamera. Die Minikarte folgt der Ansicht, die Weltkarte bleibt nach Norden ausgerichtet. Tippen zum Angreifen, langes Drücken zum Anvisieren. Freier Richtungswechsel ohne Absetzen, diagonales Wischen für beide Achsen zugleich, zwei Finger nur zum Zoomen | [Tablet](README.md#auf-dem-tablet-spielen) |
| Aktionsmenü | Alle zwölf Tastaturfenster, Weltchat, Gildenchat für Mitglieder und neun direkte Aktionen. Bleibt unabhängig von den acht Schnellplätzen nutzbar. | Touch → Aktionen unten mittig |
| Figurenauswahl | Figuren und sichtbare Namen antippen, direkte Einladung im Regionschat-Radius von 40 m, Gründung bei erster gültiger Einladung, 45 Sekunden zum Antworten. Heilung und Gepäckrückgabe bei Teammitgliedern. Angriff und Diebstahl in eigener PvP-Auswahl. | Name oder Figur, Team → In der Nähe |
| Aktionen im Laufen | Mit Steuerknüppel oder Bewegungstasten weiterlaufen, angreifen, Zauber wirken, ein Teammitglied auswählen und Karte oder Menüs öffnen. Die Weltkarte lässt den Steuerknüppel und die Angriffstasten frei. | Zweiter Finger oder Tastatur, M |
| Heimweg und Teamkarte | Türkises Haussymbol, farbige Nummern für das Team auf Welt- und Minikarte und am Lebensbalken. Entfernung und Richtung folgen dem Ziel, auch mit Hinweisen für Gebäude und Dungeons. Bei Ankunft oder Abbruch kehrt die Auftragsanzeige zurück. | M, H → Heimweg anzeigen, 9 → Finden |
| Anwesenheit | Verbundene Spielende zählen für Onlinezahlen und Listen. Bei Abbruch offline, 60 Sekunden Rückkehrfrist für den Teamplatz, in der Wildnis bleibt die Figur angreifbar. Abmelden, Schlaf und Figurenwechsel lösen den Platz sofort. | Team, Rangliste, Gilde, Verwaltung |
| Übungsduelle | Zwei bis acht Personen, jeder gegen jeden oder zwei Seiten mit bis zu vier Personen. Zustimmung aller, Start außerhalb des Kampfes, getrennter Ring mit Kopien, kein Tod, Verbrauch oder Übungsgewinn in der echten Welt. | 9 → Übungsduell |
| Teams | Bis zu fünf Figuren einschließlich Leitung, Einladung, Leitungswechsel, gemeinsame Siegel, Schutz vor Angriff und Diebstahl im Team, Lebensbalken, gezielte Heilung, automatische Goldteilung, versiegelte Bergung und Rückgabe von Teamgepäck | Team, 9, Kreuz am Lebensbalken |
| [Gilden](README.md#gilden) | Öffentliches Verzeichnis, vier Ränge, Übergabe, Einladungen mit Zustimmung, Bewerbungen, interner Chat und Anschlagbrett. Keine gegenseitigen Angriffe oder Diebstähle, Einzelheilung und Gepäckbergung. | Aktionen → Gilden, F3, Rangliste |
| Gildeneinladungen | Bis zu fünf passende Figurennamen beim Tippen, auch offline. Berücksichtigt Umlaute und Teilnamen. Bereits gebundene Figuren und offene Anfragen dieser Gilde werden ausgeblendet. | F3 → Meine Gilde → Einladen, Klick, Touch oder ↑ / ↓ und Enter |
| [Gildenaufträge](README.md#gildenaufträge-und-stufen) | Acht gemeinsame Aufträge, fünf Gildenstufen, Fortschritt über Neustarts, 25 % mehr Ruhm ab zwei beteiligten Figuren, bis 20 % mehr Auftragsgold, anteilige Auszahlung auch offline und Chronik der letzten acht Abschlüsse | Aktionen → Gilden → Aufträge, F3 |
| Gildenhaus | Im eigenen Haus einen Gildenstein mit einer von 36 Wappenvarianten einbauen. Wegweiser und Kartenwappen für Mitglieder, Zugang und Übernachtung, Reparatur ab Rang 2. Die Truhe bleibt privat. | H, F3 → Meine Gilde |
| Rangliste | Namenssuche, Filter, eigener Platz, 20 Figuren pro Seite, Karma, Online-Status, geteilte Plätze, Aufschlüsselung nach Fertigkeiten, aktiver Ausrüstung und bekannten Sprüchen | F2, Team, Einstellungen |
| Rasten | Im Dorf sofort, in der Wildnis nach wetterabhängigem Feuermachen. Ohne Rast bleibt eine getrennte Figur außerhalb der Dörfer in der Welt. Die Warnung erscheint beim Abmelden oder Figurenwechsel. Gebietswechsel lösen keinen Lagerhinweis aus. | O, K |
| Wiederbelebung | Beide Todesoptionen führen zum nächsten von 22 Schutzpunkten nach Luftlinie oder in den Vorraum der aktuellen Dungeon-Ebene. Die Vorschau zeigt das Ziel auch nach der Wiederanmeldung | Fenster beim Tod |
| Todeswahl | Gepäck zehn Minuten frei zugänglich ablegen oder mit zeitweiligem Lernabzug und möglicher Gebühr behalten. Vorschau vor der Wahl | Fenster beim Tod |
| Ressourcen | Bäume kippen in Schlagrichtung, Stümpfe bleiben bis zum Nachwachsen. Gespeicherte Fristen für Bäume, Erz, Kräuter und Truhen | 4, 5, E |
| Sprachausgabe | Standardmäßig aktiv für NPCs und eigene Texte. Feste deutsche und englische Serverstimmen für die Bewohner, den Erzähler und den Tresen. Die Stimme bleibt bei Folgeauftrag und Wiederholung beim Auftraggeber. Bei der Abgabe antwortet die angesprochene Person. Kurze Grüße mit stummem Sprachkontext. Musik und Wetter treten während der Wiedergabe zurück. Versionsabhängiger MP3-Cache, Tempo und Wiederholung. Vorlesen am Hof, im freien Gespräch, bei Aufträgen, beim Öffnen des aktuellen Hauptziels und am Tresen. Frühere Kapitel und Gesprächszeilen erneut anhören | [Sprachausgabe](README.md#sprachausgabe), Porträt, O |
| Konten | Registrieren, Anmelden, Abmelden, bis zu sechs getrennte Figuren je Konto, fünf Akzentfarben, Figurenwechsel, Umbenennen, eigene Figuren oder Konto löschen, Übernahme alter Browserfiguren | Start, O |
| Karma | Start bei +10. Deutlich langsamerer Aufbau über starke Gegner, Aufträge, Ereignisse und Gepäckrückgabe. Negative Handlungen wie PvP gegen Gute (−100), Wachen töten (−60), Bauern/Vieh/friedliche Wildtiere töten (−45/−24/−18/−6), Diebstahl (−12), fremdes Gepäck plündern (−15), fremde Boote anzünden (−18) und Waldbrand (−4) senken den Ruf. Unter null sind Figur, Name und Kartenmarkierung für andere rot. | [Karma und Stadtwachen](README.md#karma-und-stadtwachen), F2 |
| Stadtwachen | Zwei Patrouillen pro Ort und die Schlosswache in Goldhain. Wachen verfolgen Geächtete und kehren drei Minuten nach ihrem Tod zurück. In allen Orten bleiben alle Figuren vor PvP und Diebstahl geschützt, auch über die Ortsgrenze und bei unbesetztem Posten. | Siedlungen |
| Haft | Festnahme ohne Tod und Verlust. Drei Minuten einschließlich Offlinezeit oder 60 Gold. Anschließend zwei Minuten Schutz vor Wachen. Haft und Rückkehrzeiten überdauern Neustarts. | Kerker, Freikaufen |
| Tarnzauber | Unsichtbarkeit für zwölf Sekunden gegenüber Spielern, Wachen und Monstern. Verkleidung täuscht Wachen und Mitspieler 90 Sekunden lang, auch in der Rangliste. | Alrik, B, 0 |
| Gemeinsames Spiel | Echtzeitbewegung, Weltchat, gemeinsame Ressourcen, Handel und Monster, gegenseitige Heilung, Schutzgebiete, optionales PvP, Diebstahl und Kopfgeld | Enter, E, T, B |
| Weltereignisse | Bis zu 20 Minuten. Stärkere Wellen mit Rüstungsdurchdringung, Gegenangriffen auf Fernkämpfer und Gruppenempfehlungen. Hofangriff und Brandstifter mit drei Wellen, vier Straßenpatrouillen mit zwei Wellen und Sternenregen. Serverweite Ankündigung mit Signal, Beitrittsmeldung, Minutenwarnung, Ausgang, Kartenmarkern, gemeinsamer Fortschrittsanzeige und automatischer Belohnung. | [Ereignisse](README.md#weltereignisse), M, E |
| Verteidigung | Am Sonnenhof fängt beim Sturmangriff ein Ork die Verteidiger ab. Getroffene Orks laufen um die Scheune und schießen aus der Ferne zurück. Versetzte Hiebe alle 2,5 Sekunden. Hof reparieren, Waldbrände löschen, Sieg und Niederlage. Unterstützer erhalten den Abschlussbonus auch für wirksame Heilung in der Nähe beteiligter Kämpfer, Reparatur und Löschen. | M, E, B |
| Gegnerverhalten | Monster, Champions, Bosse und Ereignisgruppen wenden sich dem letzten sichtbaren Angreifer zu und bevorzugen ihn bis zu zehn Sekunden lang. Lokaler Alarm, Ausweichen und Abstand im Fernkampf. Die KI kann für jede Welle am Hof und im Hain Sturmangriff, Zange oder Jagd wählen. Der Server übernimmt bei Ausfällen. | [Weltereignisse](README.md#weltereignisse) |
| Geschosstreffer | Pfeile, Bolzen, Stabgeschosse und fliegende Zauber treffen nach der Flugzeit. Der Server prüft das Ziel beim Einschlag erneut. Durchschüsse erreichen nähere Gegner zuerst. Kettenblitze springen erst nach dem Treffer weiter. | Angriffsfeld, Zauberbuch |
| Freie Angriffe | Standardangriffe, 24 Manöver und offensive Sprüche auch ohne Gegner mit Verbrauch und Abklingzeit. Trefferchance durch Geschick und Rang, bis zu fünf Prozentpunkte zusätzlich durch Höhenvorsprung. Bei Fehlschlag keine Schadens- oder Kontrolleffekte. | I, B, Angriffsfeld |
| Fernkampf | Grundangriffe mit Zauberstab bis 20 m, Bogen bis 22 m, Armbrust bis 24 m. Sternlanze bis 26 m, Durchschuss bis 28 m und Adlerauge bis 33 m. Die Zieltaste berücksichtigt Spezialangriffe. 14 offensive Sprüche erreichen 16–21 m. Getroffene Monster können auf Distanz reagieren. | Ziel, I, B, Schnelltasten |
| Standardangriffe | Alle acht Waffenarten mit Gewichtsverlagerung und Nachbewegung. Die Spur folgt der Klinge. Pfeile und Bolzen zeigen unterschiedliche Flugbahnen, der Zauberstab sendet ein Lichtgeschoss mit zwei Spiralen. Effekte für die Außen- und die Ich-Perspektive. | [Vorschau](https://eichenwacht.klue.de/angriffe.html?waffe=blade&angriff=0) |
| Tätigkeiten | 39 zusätzliche Bewegungsabläufe mit Handgriffen, Blickwechsel, Beugen und Knien in der Außenansicht sowie Werkzeugen und Händen aus der Ich-Perspektive. Sichtbare Mitspieler führen dieselben Aktionen aus. Kampfangriffe haben Vorrang. | [Videovorschau](docs/Aktionen.mp4), [Bedienung](README.md#fertigkeiten-im-alltag) |
| Fertigkeitsbewegungen | Spurensuche, Vermessen mit Karte und Kompass, Verbergen und geducktes Schleichen, Meditation, Gesang, Flöte, Laute, Zähmen, Rufen, Einstallen und Füttern mit Reaktion des Begleiters. | Skills, K, H |
| Handarbeit und Interaktionen | Acht Handwerksbereiche mit Werkzeugen, darunter Teig kneten und Brot herausheben, Tränke anrühren, Pfeile bearbeiten und mit Feder schreiben. Dazu Feuer, Löschen, Reparieren, Möbel, Schlösser, Stehlen, Beute aufheben, Handel, Gespräche, Übergabe, Lesen, Umkleiden, Essen, Trinken und Verbinden. | C, H, I, Aktionen |
| Kampfbewegungen | Waffenspezifische Haltungen und Bewegungen, Drehung beim Wirbel, Ausholen, Ausfallschritt, Bogenspannen und Zaubergesten. Gemeinsame Anzeige für umstehende Spieler. Drehbare Vorschau mit Zeitlupe auf dem Spielserver. | /angriffe.html |
| Kampfstatus | Warnung, Sperre für Lager, Schlaf und alle drei Waffenplätze bis zwölf Sekunden nach der Gefahr. Auch Anlegen, Ablegen, Schnellwahl und KI-Spieler beachten den Kampfstatus. Sechs regionale Kampfstücke, Wechsel während langer Kämpfe. | O |
| Anhaltende Zauber | Feuerwand, Eisfläche, Windwirbel, Meteoritenschauer, Eisregen (bis zu 10 s) sowie Sprengfalle (60 s, bis zu drei Fallen gleichzeitig). Serverseitige Treffer, Rückstoß, Kälte, einmalige Explosion, Brand, Eis und beschädigte Kräuter. Eigene Klänge und Bodenmarkierungen. | Buch, Favoriten oder Schnellplatz, auch ohne Ziel |
| Feuer und Eis | Fünf Sofortzauber sowie das Stabmanöver Eisblüte wirken auf Gelände und bei Treffern. Bäume brennen abhängig vom Wetter und wachsen nach. Löschbare Brände, vorübergehend begehbares und schmelzbares Eis für alle Figuren | Direkt zaubern, E zum Löschen |
| Rollen | Einmalige Einrichtung genau eines ersten Admins. Nur dieses Konto kann weitere Admins ernennen und abberufen. Die Rechte gelten auf Kontoebene. | Figurenwahl |
| Figurenverwaltung | Rollenprüfung je Befehl, private Antworten, Online- und Offlinefiguren. Name, Erscheinung, alle 47 Fertigkeiten, vier Grundwerte, Leben, Mana, Ausdauer, 23 Zauber, Inventar, Ausrüstung, Tiere, Karma, Kopfgeld. Bis zu 24 private Befehle auf einmal einfügen. Temporäres Testprofil nur für die eigene aktive Figur mit aufgedeckter Karte und wahlweise ohne Verbrauch von Kampfmaterial. | Welt verwalten, Admin am Chat, /admin, /hilfe |
| Adminreisen | Eigene Figur zum freien Platz am Ort, NPC, Dungeoneingang, zu Koordinaten oder einer aktiven Figur bringen. Private Häuser erfordern Zutritt. | Teleport, /tp |
| Verwaltung | Konten und Onlinefiguren, Trennen, Sperren, Freigeben, Weltmeldung, Ereignis starten und beenden, Automatik pausieren, PvP, Ertrag, Registrierung, Wetter, manuelle Sicherung und interne Liste der letzten 100 Verwaltungsänderungen | Welt verwalten |
| Weltgestaltung | Standardpunkte und eigene Spawnpunkte anlegen, bewegen, ändern und löschen. Auswahl von Kreatur, Anzahl und Wartezeit. Änderungen wirken sofort und werden gesichert. | Spawnpunkte bearbeiten |
| Oberfläche | 1.080 × 1.080 m, sieben geschützte Orte vom Dorf bis zur Königsstadt, elf Brücken, fünf Ruinenorte, Reiserunen und Truhen | M, E |
| Landschaft | 29 geschwungene Wege, zwölf Felsketten, zusammenhängendes Fluss- und Seennetz mit Flussmündungen ins Ost- und Südmeer sowie Nebenflussbrücken, Küstenbuchten, Moor, schneebedeckte Nadelbäume, Kopfweiden, Getreidefelder und regionale Baumgruppen | M, Minikarte und Spawn-Editor |
| Schwimmen | Automatischer Wechsel in Flüssen, Seen und im Meer, eigener Brustschwimmstil, Wassertreten, Spritzer, Wellen und Geräusche. Training alle vier Meter, mehr Tempo und geringerer Ausdauerverbrauch. | Bewegung, K |
| Neue Viertel | Elf Viertel, zwei zusätzliche Dörfer und 62 begehbare Geschäfte, Poststellen, Hafenämter und Wirtshäuser. Eigene Sortimente, Ankauf, Reparaturen, Eintopf und Übernachtung | E, Eintreten, Tresen |
| Reisen | Neun Kutschlinien und drei Schiffsverbindungen jeweils in beiden Richtungen. Vier geschützte Häfen, versetzte Fahrpläne, bezahlter Einstieg, animierte Fahrt und Wiederaufnahme nach Verbindungsabbruch | Poststation, Hafenamt |
| Linienkarte | Interaktive Karte im Fahrplan aller sieben Poststationen und vier Häfen. Standort, direkte Ziele, Strecke, Himmelsrichtung, Länge, Fahrzeit, Preis und Countdown. Auswahl auch ohne Gold und außerhalb der Einstiegszeit. Die Vorschau verändert die Erkundung nicht. | Ortsname oder Fahrplanzeile, dann Einsteigen |
| Wegweiser und Fundorte | 29 einseitig beschriftete Holzwegweiser mit Weglänge und Abzweigung. Wegführung auf der Karte, 14 Geschichten mit einmalig je 12 Gold pro Figur | E, Lesen, M |
| Reviere | Weniger Oberflächengegner, nach Lebensraum gruppiert. Gewöhnliche Wildnisgruppen kehren nach 180 bis 360 Sekunden zurück und meiden die Straße. Angekündigte Überfälle bleiben möglich | Wald, Küste, Moor, Steppe, Obstwiesen, Schneefelder |
| Orientierung und Fischfang | Größere Karte mit Zielkoordinaten, zwei Mühlen, Leuchttürme, Steinbögen, Seerosen und ein begehbarer Angelsteg in Dornhafen. Angeln am Fluss, an Seen und am Meer | M, Auswerfen oder E |
| Angeln | Angelrute in beiden Perspektiven, Pose, Wartezeit, Biss mit Ton und goldenem Zeitring. Rang verkürzt die Wartezeit, verlängert das Zeitfenster und erhöht den Ertrag. Abbruch bei Kampf und Ortswechsel. | Auswerfen und Einholen, E |
| Kräuterkunde | Alle zehn Kräuter aufspüren, prüfen und pflücken. Eigene Fundgebiete unter M → Kräutervorkommen. Kräuterkunde erhöht die Erfolgschance von 60 auf 100 % und die Menge. Verwechslungen trainieren ebenfalls, bringen aber keine Ware oder Auftragsfortschritte. | Skills, K, Blumentaste, E |
| Dungeons | Aschengruft und Eisenschlund mit zwei bzw. drei verzweigten Ebenen, steigender Gefahr, Siegeln, Druckplatten, Bossangriffen mit Vorwarnung, Kronenschätzen und Aufstiegen | Portale bei 0 / 30 und −64 / −236 |
| Gefahr und Lager | Vier Gefahrenstufen, schwächere Gegner rund um Lichtfurt, Städte mit PvP-Schutz. Drei Orklager mit Wachturm, Hütten, Palisaden, Truhe, Häuptling und Wachen. | [Standorte](README.md#gefahrenstufen-und-orklager) |
| Erkundung und Licht | Gemeinsamer Erkundungsstand für Weltkarte und Minikarte. Server und Browser speichern ihn getrennt pro Figur und Ebene. Bei überlasteter Verbindung wiederholt der Server die Übertragung. Nahansicht, Wegbeschreibung zu den Portalen, Tag und Nacht, Fackel mit Restzeit | M, L, I |
| Bestiarium | 34 Arten mit Bildern, Lebensräumen, Schadenswerten und Futter. 19 erweiterte Arten mit eigenen Lauten, Bewegungen und regionalen Gruppen, darunter vier Arten in Dungeons sowie Riffhai, Seeschlange und Moorkrokodil. | H → Bestiarium |
| Monster | Orkkrieger, Orkhäuptling, Glutspinne, Knochenknecht, Nebelgeist, Frostflatterer, Eisengolem und Kronenwächter mit unterschiedlich starken Angriffen, Bewegungen und Stimmen. Zusätzlich Fuchs, Wolf und Lindwurm. | Wildnis, Dungeons und Editor |
| [Grundwerte und Heilung](HANDBUCH.md#wirkung-der-grundwerte) | Je nach Rang bis zu 350 Leben, 225 Ausdauer, 250 Mana und 20 % mehr Tempo an Land. Stärkere Waffen, Zauber, Trefferchance und Erholung. Vorschau für Tränke und Zauber, Teamheilung je nach Ziel und Obergrenzen auch im Adminmenü. Die einmalige Umstellung erhält den anteiligen Füllstand aller drei Balken. | K, I, B |
| Charakterentwicklung | 47 klassenlose Fertigkeiten mit konkreten Übungen und Vorteilen, vier Grundwerte bis 100 mit Tempo, Geschick, Intelligenz und Stärke, aktive Fertigkeiten, 100.000 Punkte je Wert mit 5.500 für den letzten Rang, einmalige Umrechnung älterer Figuren, Zehntel in der Anzeige und der Rangliste, Wiedereinüben nach 40 aktiven Stunden ohne Übung, sichtbarer Fortschritt | K |
| Kampf | Nahkampf mit Klinge, Rapier, Streitaxt, Streitkolben und Fäusten, Fernkampf mit Bogen und Armbrust, Magie mit Zauberstab, sichtbarer Waffenwechsel für Mitspieler, Rüstung, Schild, Verbände, Tränke, Tod und zeitlich begrenzte Beute | I, Leertaste, 4 |
| [Rucksack](docs/Rucksack.jpg) | Raster mit Mengen, Güte und angelegten Stücken. Wortsuche, Kategorien und Sortierung nach Gruppe, Name, Menge oder Seltenheit. Aktionsvorschau und direkter Zugang zum Vergleich im Charakterfenster. | I |
| [Zauberleiste](docs/Zauberleiste.jpg) | Der Stab öffnet bis zu 16 Zauber. Pfeil und Kategorien klappen separat ein. Am Griff frei verschiebbar, automatische Anpassung an die Minikarte, gespeicherte Position je Ausrichtung. Verschieben oder zwei Plätze im Ordnungsmodus antippen. Reihenfolge je Figur gespeichert. | Stab, Buch, Ordnen |
| Schnelltasten | Acht gespeicherte Plätze je Figur für alle 25 Zauber, 24 Waffenmanöver, Ausrüstung, Verbrauchsgüter, Materialien, Rezepte, aktive Fertigkeiten, Aktionen und Fenster. Drei Plätze folgen der ausgerüsteten Nahkampfwaffe, Fernwaffe und dem Stab, danach fünf Vorräte. Alle acht bleiben belegbar. Symbole mit Maus oder Finger direkt auf Plätze ziehen, Belegungen tauschen oder aus acht Kategorien auswählen. | 0, Aktionen → Schnelltasten oder Belegen |
| Symbole | Bilder für alle 144 Gegenstände und 23 Zauber. Schriftrollen zeigen den Spruch, Ausrüstung ab der zweiten Güte trägt Randfarbe und römische Zahl. | I, B, C und Schnelltasten |
| [Charakter](docs/Charakter.jpg) | Drehbare 3D-Figur mit 15 Plätzen für drei Waffen, Kleidung, Schild, Helm, Schulter, Oberkörper, Hose, Schuhe, Armschutz, Halsschutz, Umhang, Ring und Kette. Vorrat filtern, Werte vergleichen, ziehen oder antippen, an- und ablegen. | Porträt, F1, Aktionen, I → Charakter & Ausrüstung |
| [Ausrüstung](HANDBUCH.md#ausrüstung) | 98 Stücke in sechs Güten. Ränge 0/10/25/45/70/85. Rüstungskunde durch Treffer in Rüstung und beste Waffenfertigkeit für Rüstung, Parieren für Schilde, Magieresistenz für Schmuck und Umhang. Herstellung, Beute und Handel. Legendäre und mythische Stücke nur aus Beute oder Spielerbesitz. | F1, I, C |
| [Setboni](HANDBUCH.md#setboni) | 15 konkrete Kombinationen. Bis zu drei gleichzeitig für Schutz, Waffenschaden und direkten Zauberschaden. Anzeige getragener und fehlender Teile, sofortige Neuberechnung bei Wechsel, Verlust und Rangabstieg. | F1 → Stück auswählen |
| Magie | 25 Zauber mit eigenen Abklingzeiten, 3D-Effekten, Rangprüfung, Flächenschaden, Kettenblitz und Lebensentzug. Zaubermeister Alrik in Lichtfurt mit elf Goldlektionen und zehn Schriftrollenlektionen | B, E |
| Stab und Zauberbuch | Direkte Buchzauber profitieren gegen Monster stärker von Magie, Magiekunde und Stabqualität. Flächentreffer aus dem Buch und Supernova treffen weitere Monster mit 75 %, Eisblüte mit 50 %. Manakosten und Aktionspausen stehen im [Vergleich](docs/Zaubervergleich-0.32.0.md). | B, 1–3 |
| Kräuter und Alchemie | Zehn Pflanzenarten mit eigenen Farben und regionalen Fundorten, acht Tränke, fünf zeitlich begrenzte Effekte und Verbrauchsanzeige | E, C, I |
| Königreich | Falkenfels, Lichtfurt, Frostwacht, Dornhafen und Goldhain mit unterschiedlichen Ortsgrößen und Plätzen. Schloss Abendrot mit begehbarem Kronensaal, König Aldren, Hofarchivarin Siva und Hauptmann Ruen | Goldhain −140 / 194, E |
| Hauptgeschichte II | Der leere Stuhl mit 16 Kapiteln, individuellen Entscheidungen, 3 Abschlüssen und persönlichem Lesebuch. Einmalig 1.200 Gold und ein legendärer Gegenstand nach Wahl. | J nach dem ersten Finale |
| Hirschwurf | Zwei Plätze am selben Tisch oder gegen einen Gast. Kostenlose Übung, 5, 15 oder 30 Spielgold. 30 Sekunden für die Zusage, 45 Sekunden für den Wurf. | Freier Stuhl → Hirschwurf |
| Hauptgeschichte I | Die achte Glocke mit 54 Kapiteln, zwei Wegen ab Weidenbrück, 7 regionalen Jagden, 5 Dungeonprüfungen, 2 Rätseln und 2 Enden mit Titel und Kronenornat. Startauftrag mit Freifahrt und goldener Wegmarke. Eigenständiger Fortschritt je Figur | J, E |
| Erscheinungsbild | Vier Völker mit je sechs 3D-Körpermodellen, wählbaren Haut-, Haar-, Stoff- und Akzentfarben sowie sichtbarem Kopfschutz und Schmuck. Vier Frisuroptionen im Spiel und in der Völkeransicht. Die Grundfrisur und der Grundbart des jeweiligen Modells bleiben erhalten. 3D-Vorschau und Porträts, drei Schneidereien, acht Outfits inklusive Starthemd und Abschlussbelohnung | Neue Figur, I, O |
| Verspotten | Im Nahkampf bis zu sechs sichtbare Gegner in 8 m trotz weiterer Angriffe und Heilung für 6 s binden, Champions und Bosse für 4 s. 15 Ausdauer, 24 s Abklingzeit, 12 s Schutz pro Ziel. Geste, Horn, Leuchtringe und Zielanzeige | Fähigkeiten neben Sprung, K → Taktik, Schnellleiste, Sprache |
| Kampflieder | Besänftigen schützt die Zielbindung des Kriegers. Missklang rechnet dem Musiker den wirksamen Zusatzschaden einmalig für die Beute an. Beide wirken nur auf gewöhnliche Gegner. Alle Lieder bleiben in der eigenen Instanz. | K, Fähigkeiten, Schnellleiste |
| Waffenangriffe | 24 Manöver für acht Waffenarten ab Rang 0, 10 und 25. Standardangriff, Sprung und drei Spezialangriffe bilden fünf einzeln antippbare Felder in zwei Reihen auf Tablets und im Viertelkreis auf anderen Geräten. Schwungspuren, Fächer, Durchschüsse, Druckwellen, Klang, Schadenszahlen, Kosten und gesonderte PvP-Werte | Rechts unten, Leertaste, 1, 2, 3 |
| Verbrauch | Standard nur 5 Ausdauer oder Mana. Pro Spezialschuss ein Pfeil, je Stabtechnik ein Sternkraut. Buchzauber setzen einen Stab voraus und kosten je eine Einheit ihrer Zutaten. Nahkampfwaffen haben 60 Punkte Schärfe. Reparatur in der Schmiede oder am Marktstand. | I, B, E |
| Aktionen in der Nähe | Die große Taste zeigt außerhalb des Kampfes passende Symbole für Gespräche, Teamaktionen, Handel, Beutel, Übergabe, Arbeiten und weitere Objekte. Beschriftete Werkzeuge und Bodenmarkierung für Rohstoffe. Im Kampf bleibt der Angriff verfügbar. | Rechts unten, E |
| Ausdauer | Sprint zu Fuß für 7 Ausdauer pro Sekunde, im Sattel je nach Reitkunst für 6 bis 3. Mit 100 Ausdauer auf ebenem Boden rund 14 Sekunden zu Fuß. Beim Arbeiten pausiert die Erholung für die Dauer des Hiebs. | Umschalt oder Steuerknüppel am Rand |
| Holz und Erz | 5, 4, 3 oder 2 Hiebe je nach Rang. Axt und Spitzhacke kosten je Hieb 6 bzw. 7 Ausdauer. Axt und Spitzhacke in beiden Ansichten, Zähler pro Figur und Quelle, ansteigender Grund- und Zufallsertrag, Übung beim Abschluss | 4, 5, E |
| [Beutechancen](HANDBUCH.md#beutechancen) | 23 Tabellen nach Region, Dungeon, Gegner, Truhe und Auftrag. Persönliche Würfe für aktive Kämpfer, Tanks und Heiler aller Teams und Einzelspieler. Volle Tabellenchance ab 20 % Beitrag, darunter anteilig. Nach 60 Sekunden ohne Beitrag verfällt der Anspruch. Heilmenge beeinflusst die freie Zielwahl des jeweiligen Monsters für bis zu sechs Sekunden. | [I → Beutechancen](docs/Beutechancen.jpg), Bestiarium |
| [Weltbossringe](HANDBUCH.md#mythische-siegelringe) | Acht Weltbosse mit jeweils einem eigenen mythischen Siegelring, besonderer Wirkung und farbigem Leuchten. Chance bei vollem Beitrag 1 %. Freie Wahl für 100 Bossmarken bei Taron. Tragbar ab Magieresistenz 85. | F1, I |
| [Fundanzeigen](docs/Beutefund.jpg) | Eigene automatische Funde mit Bildern und Mengen für 2,9 Sekunden über dem Chat. Epische, legendäre und mythische Funde laufen für alle für je 4,7 Sekunden mit Name, Gegenstand und Quelle durchs Bild. | Automatisch, Systemchat |
| Königsgabe und Auftragsbeute | Zusätzliche Ausrüstung bei Einzelaufträgen, vergüteten Gildenbeiträgen und Kapiteln. Am Ende einer Nebenreihe mindestens ein seltenes Stück. Das Finale der ersten Hauptgeschichte gewährt pro Figur einmalig eines von 18 epischen Stücken nach Wahl, auch nach einem früheren Abschluss. | J → Die achte Glocke → Königsgabe wählen |
| Beute | Monsterbeute auch aus der Ferne direkt in den Rucksack. Gold, Materialien, Schriftrollen und feste Gegenstände werden einmalig nach Beitrag verteilt. Im Systemprotokoll steht bei gemeinsamen Siegen der Anteil der Tabellenchance. Spielerbeutel und Ereigniskristalle bleiben manuell. Geborgenes Team- oder Gildengepäck ist getrennt gespeichert. Übergabe bis 3 m, automatische Rückgabe nach zehn Minuten oder bei Verlust der letzten gemeinsamen Zugehörigkeit. | Große Aktionstaste, 9 |
| Vorbereitung | Heilung, Lebensstrom, Quellsegen und Chor des Lebens auch bei vollem Leben. Kosten und Abklingzeit bleiben gleich. Lebensstrom heilt nur in den noch verbleibenden Sekunden. | Zauberleiste, Zielauswahl, Team |
| Lebensstrom | Ab Magie 14 bei Alrik für 45 Gold. Heilt dich oder ein Teammitglied in Sichtweite bis 10 m für 20 Sekunden um 3–10 Leben pro Sekunde. Kostet 12 Mana, ein Sternkraut und eine Silbernessel. Erneuerbar, ein Effekt pro Ziel, 3 s Abklingzeit | Figur oder Lebensbalken, Zauberleiste, B |
| Sichtbare Zauber | Mondschutz, Sternenwall und Lebensstrom begleiten die Figur bis zum Ablauf. Jedes Symbol über dem eigenen Porträt zählt die Sekunden getrennt herunter, auch in der Ich-Perspektive. Das Heilziel zeigt seine Restzeit. | Porträt und Zielanzeige |
| Gruppenmagie | Chor des Lebens heilt verletzte Teammitglieder, Sternenwall schützt für zwölf Sekunden. Sichtkontakt bis 18 m, kein erneutes Auftragen eines aktiven Walls | B bei Alrik, 0 |
| PvP | Waffenschaden nach Angriffsdauer, Bonus für offensive Manöver, höchstens 35 % des maximalen Lebens je Waffentreffer vor Abwehr. Bogen und Armbrust treffen aus dem Stand härter und bremsen beim Schuss auf Spieler kurz ab | Waffendetails, 1–3 |
| Magie im PvP | Eigene Werte je direktem Buchzauber, maximal 35 % des Lebens vor Abwehr. Direkte Magie einschließlich der Stabangriffe verliert zwischen 5 und 11 m bis zu 9 % Schaden. Nur direkte Buchzauber geben bei Spielertreffern Mana zurück. Für 8 Sekunden nach einem Spielertreffer heilt **Heilung** auf sich selbst höchstens 21 plus 12 % des maximalen Lebens und löst dann 9 s Abklingzeit aus. | B |
| Champions und Weltbosse | Bis zu drei Champions und ein seltener Weltboss mit Weltmeldung. Auch allein angreifbar. Größere Modelle mit eigener Färbung, Beute, Warnkreise, Feuer, Frost, Brüllen, Erschütterungen und bis zu zwei Warnflächen unter 33 % Leben bei Champions bzw. drei unter 60 % bei Weltbossen. Champions haben 1.450–4.725 Leben, Bosse 16.250–26.250 | Wildnis, M |
| Handwerk und Wirtschaft | 91 Rezepte einschließlich Gütestufen, sieben Marktstände, An- und Verkauf, Spielerangebote, Hausläden, Lager und Hausbau mit farbiger Platzvorschau und Gründen für blockierte Plätze | C, H, E |
| Reiten | Drei seltene Pferdearten mit eigenen Plätzen und Anforderungen für Zähmung, Futter und Reitpraxis. Fährtenlesen, Galopp, automatisches Absteigen und Pferdetaste mit 1,2 Sekunden Auf- oder Absteigen. Kämpfen im Sattel und Sammeln zu Fuß | Pferdetaste, 7, H, K, V |
| Tierzähmung | Fünf Sekunden pro Versuch. 20 Punkte bei Abschluss, beim selben Tier binnen einer Minute 2, auch bei vollem Stall und Misserfolg. Art und Fertigkeit bestimmen die Chance. Flucht oder kurzzeitiger Angriff außerhalb der Schutzzonen. Nach Erfolg 20 Sekunden für die Entscheidung über die Aufnahme | Pfote, 7, Aktionen, Bestiarium |
| Tiere | Sieben Arten, bis zu sechs Begleiter je Figur. Rufen, Einstallen, Füttern, Freilassen und Zucht. Einzeltierwerte, Stufe 1–11, dauerhaft bis zu fünf zusätzliche Schadenspunkte durch Treffer und Pflege. Sättigung dauert eine Minute. | 7, H, K |
| Fertigkeitsauswahl | Situationsabhängige Auswahl neben Sprung mit fünf Aktionen je Seite. Übersicht mit aktivem und begleitendem Training, erklärten Wirkungen, Instrumentenwahl und direkter Herstellung von Reiserunen. | Skills, K, [Prüfung aller 47 Fertigkeiten](docs/Fertigkeiten.md) |
| Fertigkeiten unterwegs | Flöte für Reichweite, Laute für Wirkung, Gesang ohne Instrument. Verbergen und Schleichen, Dietrichübung am Markt, Kochen am Feuer oder Ofen. Nur Gold, Holz und Eisenerz bei Diebstahl, mit persönlichen Sperrzeiten. | Skills, C, K |
| Spuren und Kartografie | Leuchtende Pfotenspuren in der Welt und Richtung auf der Karte. Vermessung kann zu einer Truhe führen. Besuchszeiten pro Gebiet, langsame Abdunklung ab 14 bis 56 Tagen je nach Kartografie. Erkundung bleibt gespeichert. | Skills, M |
| Zauberbereitschaft | Kreisförmige Abklinganzeige auf Zauberbuchaktionen, Spruchleiste, Schnellplätzen und Angriffsrad | B, Leisten |
| Musik | Je sechs Orchesteraufnahmen für Erkundung und Kampf. Das lokale Orchester spielt sechzehn Orts- und Reisestücke sowie sechs Kampfarrangements. Melodie, Gegenstimme, Bass, Begleitung und Schlagwerk aus 86 aufgenommenen Tönen in Stereo mit Raumhall. Titelanzeige, Stückwechsel und Fortsetzung nach einem Kampf | [Musik](README.md#musik), O → Lautstärke |
| Wetter und Tageslicht | Sechs Klimaprofile mit 14–24 % Wetterzeit und darin 1–3 % der Gesamtzeit stark. Ein voller Tag umfasst 18 helle Minuten, je eine Minute Dämmerung und vier dunkle Minuten | Uhr unter der Minikarte |
| Schwimmende Begleiter | Fünf Bodentiere paddeln mit eigener Wasserlage und Wellen. Auf Brücken und Eis laufen sie. Schnee-Eule und Lindwurm bleiben in der Luft. Auf- und Absteigen bleibt auf V | H, V |
| Klang und Wetter | Schritte auf verschiedenen Böden, Wind, Wasser, Regen, Donner, Magie, Kampf, Handwerk und entfernungsabhängige Kreaturenlaute bis 18 m. Eigene Laute für Angriff, Spezialangriff und Treffer. Gleichzeitige Rufe werden nach Art des Lautes begrenzt. Drei Lautstärkeregler, Tonprobe auf der Startseite, erneute Freigabe nach Unterbrechungen, manueller Neustart und Standardpegel. | Startseite, O → Lautstärke |
| Gespräche | 21 KI-Rollen rund um den Fährbund mit persönlichen Erinnerungen, Beziehungen und eigener Sprechweise. Wetter, laufendes Ereignis und Spielfortschritt fließen ein. Alle 21 reagieren mit Gesten und begrüßen nahe Figuren persönlich mit Sprechblase und optionaler Stimme. Hinweise zu Aufträgen und Belohnungen. Sechs Runden je Figur und Person mit Löschfunktion. | [Mit … reden](README.md#gespräche-am-stadtplatz-und-am-markt) |
| Auftragskarte | Eigene Markierungen für Aufträge, Reihen, Jagdreviere und Abgabe auf Weltkarte und Minikarte. Größerer, leuchtender Spielerpfeil. | M, [Beispiel](docs/Auftragskarte.jpg) |
| Aufträge | Elf umhergehende Auftraggeber in fünf Orten, darunter Tilda, Arvo, Senn, Lene und Kuno. Gespräch, Annahme, Sammeln, Angeln, Handwerk, wechselnde Erkundung, regionale Jagd auf ein bis drei Monster mit Zusatzbelohnung, Rückkehr zur selben Person und Abgabe gegen Gold und Gegenstand. Fortschritt und Abschlusszahl pro Figur. | E, J, M, [Handbuch](HANDBUCH.md#aufträge-unter-j) |
| Auftragsreihen | Zwei Geschichten mit je vier Kapiteln, dauerhaft gespeicherter Wegentscheidung und wechselnden Kontaktpersonen. Rückweg zur Abgabe mit Name und Richtung, Schwimmstrecke, Erkundung, Lieferungen, Einzelaufträge, Dungeonziele, optionale Kampfauszahlung und Belohnungen je Kapitel. | E bei Mira oder Jorik, J → Auftragsreihen, M |
| KI-Aufträge | OpenAI-kompatibler Modellzugang auf dem Server. Auswahl aus überprüfbaren Aufgaben, deutsche und englische Texte, Zeitlimit, Anfragelimit und lokale Ersatzaufträge. | Kennzeichnung KI oder Lokal im Auftragsbuch |
| HTTPS | Nginx mit HTTPS und WSS für eine eigene Domain und die öffentliche IP mit getrennten Zertifikaten, HTTP-Weiterleitung, Let’s-Encrypt-Zertifikat und automatischer Erneuerung über systemd. Der Spielprozess ist nur lokal erreichbar. | [HTTPS-Betrieb](infra/README.md#https-und-zertifikat) |
| Serverbetrieb | Private Bereitstellung mit OpenTofu, separater Datenträger, gesicherte Aktualisierungen, tägliche verschlüsselte Sicherungen | [Betrieb](infra/README.md) |
| Speicherung | Automatisches Speichern alle fünf Sekunden, Speicherung beim Serverstopp, manuelle Sicherung und Übernahme früherer Spielstände | Datenordner |

## Teilweise umgesetzt und bekannte Grenzen

- **1.0.0** hält den Ausgang der zweiten Reihe pro Figur fest. Persönliche Szenen verändern die gemeinsame Welt für andere Spieler nicht. Ausführliche Tests auf einem physischen iPad und Spielrunden mit echten Gruppen stehen aus.

| Bereich | Grenze |
| --- | --- |
| Sprachen | Kurze Zurufe werden lokal erkannt. Für freie Übersetzungen braucht der Server den konfigurierten Modellzugang. Unklare Sprache, Wortspiele oder Schreibfehler können zu Fehlübersetzungen führen. Bei Ausfall und bei deaktivierter Übersetzung bleibt der Originaltext. Gespeicherte Gespräche, eigene Namen und frühere Chatzeilen werden nicht nachträglich umgeschrieben. |
| KI-Figuren | Die Figuren spielen auf der Oberfläche mit ausgewählten Rezepten, Kampf- und Zauberfolgen. Die Wegfindung über weite Entfernungen kann scheitern. Dialoge können unzutreffende Aussagen enthalten. Sie lösen keine Spielaktionen aus. Die Gewichte für passive Fertigkeiten beeinflussen die zugehörigen Tätigkeiten. Keine eigenständige Hauptgeschichte, Innenraum- oder Dungeonplanung. Hausbau und Gildengründung sind absichtlich gesperrt. |
| Höfe | Kein Landbesitz oder Aussäen durch Spieler. Das Vieh wird nur durch gezielte Treffer verletzt. Die Sichtprüfung des Bauern berücksichtigt die eigene Scheune und Tarnung. |
| Bewegungen | Verwandte Aktionen und Rezepte teilen sich Handgriffe. Die Figur arbeitet vor dem Körper. Hände und Werkzeug sind auf unebenem Gelände oder bei bewegten Tieren nicht immer exakt am Ziel. Beim Schlafen blendet die Figurenauswahl ein. Es bleibt keine schlafende Figur in der Welt. |
| Gegner in 3D | [Sieben Gegner](https://eichenwacht.klue.de/gegner.html) mit eigenen Kampfbewegungen und 53 Knochen pro Körper. Orkkrieger mit Axt, Orkhäuptling mit Streitkolben, Schattenritter mit Schwert und Schild, Späher mit Pfeilfächer, Dunkelelfen-Klinge mit zwei Waffen, Magierin und Aschenkultist mit unterschiedlichen Stabeffekten. Vorschau mit Trupps, Lichtwechsel und Vergleich zum klassischen Modell. |
| Tierwelt | [Elf Tiere vergleichen](https://eichenwacht.klue.de/tiere.html) mit je 22 Knochen für Schritt, Lauf, Schwimmen und eigene Bewegungen. Auenschecke, Steppenfalbe, Frostschimmel, Waldwolf, Rotfuchs, Wildkeiler, Zottelbär, Kronenhirsch, Wiesenhase, Kuh und Schwein. Bei Pferden auch Sattel und Reiter, beim Falben zusätzlich Kutschgeschirr. |
| Sichtbare Ausrüstung | Unter **Grafik & Kamera → Aussehen der Figur** lassen sich der Helm und bei aktivem Zauberstab der Schild getrennt ausblenden. Die Einstellungen gelten pro Figur in beiden Qualitätsstufen. Andere Spieler sehen dieselbe Änderung. Belegte Plätze, Schutz, Runen und Setboni bleiben erhalten. |
| 3D-Vorschau | Vier Völker in [Die vier Völker](https://eichenwacht.klue.de/voelker.html). Gebäude und Fahrzeuge in [Ortschaften](https://eichenwacht.klue.de/ortschaften.html), darunter drei Spielerhäuser innen und außen, neun Betriebe mit Personal, der Königshof, vier Schiffstypen, die Postkutsche, zwei Truhen und Eisenerz. |
| Grafik | Stilisierte 3D-Modelle. GPU-Instancing für Eisenadern, Stämme, Baumkronen und Zauberpartikel. Blattgruppen verwenden gebogene Flächen mit ausgeschnittenen Blättern. Manche Tiere, Bauwerke und Ausrüstungsstücke haben weiterhin markante Kanten. Im sparsamen Modus entfallen gerichtete Schatten. Die Bewegung des Wassers ist ein visueller Effekt. |
| iPad | Systemgesten am Rand können das native Vollbild beenden. Der Wiedereinstieg im Browser erfordert einen Fingertipp. Alternativ lässt sich Eichenwacht als Web-App vom Home-Bildschirm starten. |
| Anmeldung | Neue Anmeldung nach gewöhnlichem Verbindungsabbruch, Serverabsturz, abgelaufener Übergabe oder ohne Sitzungsspeicher. Bereits offene ältere Clients einmal von Hand neu laden. Übernahme alter Figuren benötigt den bisherigen Browser-Schlüssel. Kontoname und Passwort lassen sich im Spiel noch nicht ändern. |
| Internetbetrieb | Die Domain braucht einen passenden DNS-Eintrag. Bei der alten HTTP-Adresse ist der erste Aufruf bis zur Umleitung unverschlüsselt. Bei direktem lokalem Start bleibt TLS optional. |
| Navigation | Die Anzeige weist die Richtung und misst die Luftlinie. Hindernisse umläufst du selbst. Teammitglieder teilen keine Erkundungsdaten. Versteckte, unsichtbare, abwesende, inhaftierte und gefallene Figuren erhalten keine Markierung. |
| Flugzeit | Zielgebundene Geschosse folgen der Figur. Es gibt keine freie Flugbahnsimulation mit Kollisionen. Server-Takt (50 ms) und Netzlaufzeit können den sichtbaren Treffer verschieben. Offene Schüsse verfallen beim Neustart. |
| Befehlslisten | Der erste Fehler stoppt die Liste. Bereits ausgeführte Befehle bleiben wirksam. Die restlichen Zeilen erscheinen wieder im privaten Eingabefeld. |
| Figurentests | Die Welt läuft normal weiter. Die vorübergehend sichtbare Karte wird nicht als erkundet gespeichert. Nach dem Test gilt wieder die normale Sicht an der aktuellen Position. Mana, Ausdauer, Abklingzeiten, Bau- und Handwerkskosten gelten auch im Test. Rückgängig werden nur Grundwerte, Übungsstände und Zauber. Ausrüstungspakete, verbrauchte Güter, Quests und Konsequenzen im Spiel bleiben bestehen. Kein Editor für einzelne Queststände, Kontogeheimnisse oder fremde Hausrechte. |
| Weltgestaltung | Der Admin-Editor bearbeitet Kreaturengruppen. Räume, Gelände, Häuser der Städte, Portale und Rohstoffvorkommen sind in den Weltdaten definiert. |
| Gelände | Brände springen nicht selbst auf andere Bäume oder Häuser über. Eis trägt Figuren, eignet sich aber nicht zum Bauen oder Lagern. Pro Punkt gibt es eine begehbare Bodenhöhe. Überhänge, Sturzschaden und freies Fliegen fehlen. Gebäude und Bäume bleiben Hindernisse. Das kleine Fischerboot am Steg bleibt dort. Der Küstensegler fährt nach Fahrplan. |
| Schnelltasten | Eigene Belegungen bleiben erhalten. Die neuen Vorgaben gelten für Plätze ohne eigene Wahl. Auswahl vor dem Erwerb ist möglich. Für die Benutzung gelten alle normalen Voraussetzungen. Rohstoffe zeigen ihre Verwendung an. Passive Fertigkeiten haben keine ausführbare Aktion. |
| Linienverkehr | Buchbar sind Direktfahrten. Umstiege wählst du am nächsten Schalter selbst. Es gibt keine freie Steuerung, Sitzplatzwahl oder Zwischenstopps. Durchreisende sehen die Fahrzeuge der Mitspieler. Leerfahrten ohne Fahrgäste werden nicht simuliert. |
| Ortsleben | Die Wohnhäuser der Stadtviertel bleiben Kulisse. Der Verkauf am Ladentresen hat feste Dialoge und Waren. Die 14 Ortsaufträge sind einmalig. Weitere Auftragsreihen und wechselnde Anliegen des Rates sind offen. |
| Erkundung | Die Städte teilen sich einige Modelle. Dungeons laufen für Spieler und Teams in getrennten Instanzen mit getrennt gespeicherten Karten. Die genaue Erkundung beginnt mit Version 0.9. Ältere Spielstände enthalten keine vollständigen Laufwege. |
| Weltereignisse | Eine reguläre Begegnung gleichzeitig, dazu seltene Champions und ein Weltboss. Feste Gruppengrößen je Welle. Die KI bestimmt höchstens die Taktik der Gruppe. Es gibt keine freie Planung einzelner Monster oder dauerhafte Schäden an der Scheune. |
| Eigenheime | Drehung in 90-Grad-Schritten. Eingang, Figuren und Platz für den Gildenstein müssen frei bleiben. Der Schlüssel ist ein Recht der Figur. Bestehende Häuser samt Lager aus Versionen vor 0.12.0 werden einmalig entfernt. Ab 0.12.0 bleiben unbewohnbare Häuser reparierbar. |
| Material und Gepäck | Identische Waffen gleicher Güte teilen die Schärfe je Figur. Beim Sammeln zählt nur der Abschluss, Teilarbeit läuft nach 20 Sekunden ab und wird beim Ausloggen verworfen. Bergung ist auf Teams beschränkt. Außerhalb des Teams können Spielerbeutel wie bisher geplündert werden. |
| Balance | Reichweite erfordert freie Sicht. Dunkelheit und Dungeons begrenzen sichtbare Ziele. Weltbosse sind ohne Teamzwang im Revier (42 m) bekämpfbar. Erste Werte für PvE und PvP, automatisiert auf Kosten, Reichweiten, Teamgrenzen und vergleichbaren Nahkampfschaden geprüft. Langzeiterfahrungen mit unterschiedlichen Teamzusammensetzungen fehlen noch. |
| Gegner | Schutzgebiete und Tarnung beenden die Verfolgung. Bei unterbrochener Sicht suchen angegriffene Landgegner bis zu 1,8 Sekunden an der letzten sichtbaren Position. Gruppen bleiben an ihre Einsatzorte gebunden. Bei Gedränge erreicht die hintere Reihe nicht immer den Nahkampf. Keine komplexe Wegsuche um mehrere Ecken. Das Zusammenspiel mehrerer Jäger in engen Durchgängen bleibt im Spielbetrieb zu prüfen. Nach Serverneustart werden reguläre Gruppen aus ihren gespeicherten Punkten neu erzeugt. |
| Fähigkeiten und Ausrüstung | Das Handbuch beschreibt den vollständigen aktuellen Umfang. Einige Vorteile steigen in Rangstufen, andere kontinuierlich. Keine Klassen, keine gemeinsame Obergrenze für die Summe aller Fertigkeiten. Eigenschaften hängen von der jeweiligen Qualitätsstufe ab. Es gibt keine zufällig gewürfelten Zusätze. |
| Fischfang und Kräuter | Ein erfolgreich eingezogener Fang besteht überall aus Forellen und Flusstau. Ein Fehlgriff bei Pflanzen gibt keinen verwertbaren Gegenstand. Begonnene Sammelversuche enden beim Abmelden. |
| Recht und Ruf | Die Patrouillen haben feste Strecken. Der Kerker ist ein Dialog mit Restzeit und Freikauf. Beim Monstertod zählt der letzte Treffer für Karma. Die Rangliste zeigt den Ruf zum Zeitpunkt der Abfrage. Unsichtbarkeit schützt nicht vor Flächenangriffen. |
| Gruppen und Rangliste | Pro Figur ein Team. Keine Teamkasse und keine Würfelverteilung. Die Rangliste aktualisiert sich auch beim Eintreffen neuer Anwesenheitsdaten. Keine Saisonhistorie. |
| Schlafen | Eigenes Feuer an Land, außerhalb von Dungeons. Kein gemeinsames Zelt und keine Wachen. Die Welt läuft für ungeschützte Figuren weiter. |
| iPad | Der Browser kann vor der ersten Eingabe stumm bleiben. Das Betriebssystem behält die Kontrolle über Systemgesten, Lautstärke und Ausgabegerät. Die Web-App benötigt eine Verbindung zum Server. |
| Kampfansicht | Die Kamera bestimmt die Blickrichtung. Der Server prüft direkte Treffer beim Angriff und anhaltende Felder bei jedem Impuls. Die sichtbare Flugbahn eines Pfeils ist keine physikalische Kollisionssimulation. In der Ich-Perspektive sind Hände und Unterarme sichtbar. Bei einem Wirbel schwingt die Klinge durchs Bild, die Kamera bleibt ruhig. |
| Optik und Ton | Gemeinsames Grundmodell der Figuren, farbige Umhänge, wiederverwendete Symbole. Die Kreaturenstimmen sind synthetisch. Bei fehlenden Instrumentenaufnahmen spielt der Browser die Partituren mit einfachen synthetischen Tönen. Die Serverstimmen benötigen eine Verbindung. Aussprache und Betonung einzelner Eigennamen und Dialekte bleiben zu prüfen. Ohne Piper weichen lokale Browserstimmen je nach Gerät ab. Vollbild und die Freigabe des Spieltons hängen vom Browser ab. |
| Aufträge und KI | Sieben Waren, wechselnde Ausflugsziele, Jagdgebiete an vorhandenen Spawns und eine aktive Aufgabe je Ansprechperson. Einzelaufträge sind wiederholbar und haben keinen festen Tageswechsel. Die KI wählt innerhalb der Spielregeln. Die Reihen haben je eine Verzweigung und ein gemeinsames Finale pro Reihe. Ein Editor für Auftragsreihen fehlt. Angebote ohne Annahme gelten für die Sitzung. |
| Freie Gespräche | Geschriebene Begrüßungen, generierte Antworten. Bei Ausfall des KI-Dienstes pausieren die Gespräche. Aussagen können falsch sein. Die Personen tauschen keine Gesprächsverläufe aus und verändern im Chat weder Gegenstände noch Aufträge. |
| Gaststuben | Alle sieben Gaststuben nutzen denselben Grundriss und dieselben Rollen. Die beiden Geschichten sind fest geschrieben. |
| Betrieb | Eine Welt in einer privaten JSON-Datei. Einzelner Server für kleine Gruppen. [Kurzer Lasttest](#lasttest) mit lokalen Testspielern. Keine garantierte Kapazitätsgrenze. |

## Offen

- Die neue Werkstatt auf einem echten iPad mit großem Runenbestand und eingeblendeter Tastatur prüfen. Die automatisierten Touch-Tests laufen im Browser.

- [ ] Persönliche Erinnerungen bei späteren Begegnungen und die Lesbarkeit der Holzschrift bei schrägem Blickwinkel auf dem iPad im Alltag beurteilen. Rückmeldungen zur Gegnerdichte je Region sammeln.

- [ ] K20 in einer gemischten Gruppe mit diktierten Beiträgen prüfen. Besonders auf Themenwechsel, unpassende Zusagen, Wiederholungen und die Rolle stiller Mitglieder achten.

- [ ] W02 und W03 nach der synthetischen Wegprobe über mehrere echte Abende mit den Beobachtungen aus W01 vergleichen. Wie oft führen Geleite über dieselben Abschnitte? Bleiben Umwege im freien Spiel sinnvoll, Fluchtwege offen und der Schwierigkeitsgrad fair?

- [ ] Privaten Paarvergleich mit ausreichender Vielfalt wiederholen, Ergebnisse über mehrere Startserien und Rollen vergleichen. Bewegungsentscheidungen brauchen eine eigene Prüfung.
- [ ] Erste [signierte Veröffentlichung](docs/KAMPFMODELLE.md) mit eigenem Vertrauensschlüssel vorbereiten. Schwellen mit unterschiedlichen, tatsächlich trainierten Paketen prüfen. GPU-Sperre und Speichervorschau im geteilten Labor abnehmen.
- [ ] M2+ im Spiel beobachten, besonders Fluchtchancen, Todesfälle bei Wassergegnern und Weltbossen sowie die Lesbarkeit der Manöver. Auf dem iPad den Teleport nach Lichtfurt und das Lagerfeuer nach dem Absteigen erneut prüfen.

- [ ] [Praxisprüfung der Kampfkünste](docs/KAMPFKUENSTE.md) · 24.12.2026 · Vierergruppe gegen Nachtzahn, Rangunterschiede im PvP, Jagddauer, Materialverbrauch und T08 auf dem iPad Air.
- [ ] Auf dem iPad Air im Frostforst mit flacher Kamera und in der Draufsicht zwischen den hohen Tannen kämpfen. Bildpausen und die Sicht beim Anvisieren und Fällen einer alten Tanne prüfen.
- [ ] Beim Kampf im Orklager mit flacher Kamera die Sicht auf die eigene Figur, die Truhe und Gegner an den Palisaden prüfen.
- [ ] Die Zähmchancen bei Rotfüchsen, Wölfen und seltenen Reittieren in längeren Spielrunden mit unterschiedlichen Rängen vergleichen.
- [ ] Auf dem iPad Air im Sprint zwischen zwei Heilzielen wechseln und den Lebensstrom während eines Kampfes mehrfach erneuern.
- [ ] Auf dem iPad Air in Goldhain bei Hoch und Sparsam um den Brunnen laufen. Die Sicht auf die eigene Figur in engen Gassen und die Schritte der Bewohner beim Anhalten prüfen.
- [ ] Auf dem iPad Air mit Grafikstufe Hoch die Zeichenaufrufe und Bildpausen in Nordfrost bei gleicher Blickrichtung mit und ohne überlappende Flächenzauber vergleichen. Bei einem Aussetzer innerhalb von 30 Sekunden Bildpause, RTT, Paketabstand, Serverzeit und Takt festhalten.
- [ ] Auf einem echten iPad längere Gaststubenbesuche mit vielen Gästen, die Tonwiedergabe und überlappende Zaubereffekte auf Lesbarkeit und Bildrate prüfen. Bei einer gemeinsamen Fahrt die Sicht von Passagieren und Steuermann vergleichen.

- [ ] Alle Körpergrößen mit Umhang, Schild und Reittier auf einem echten iPad prüfen. Die Browseransicht ersetzt keine Bildratenmessung am Gerät.

- [ ] Verspotten mit zwei Kriegern und Heilern am Weltboss erproben. Bei gewöhnlichen Gegnern auch die Beuteanteile von Musikern mit Missklang beobachten. Kleine Beiträge und wirksame Heilung mit den simulierten Werten vergleichen.

- [ ] Die neuen Flug-, Wasser- und Großwesen sowie alle acht Weltbossvarianten im Gruppenbetrieb auf einem echten iPad testen. Die Modellabdeckung ist in [Phase 4 des 3D-Ausbauplans](docs/3D-AUSBAU.md#phase-4--kreaturen-reittiere--bosse-ausbau) dokumentiert.
- [ ] Bergungen in umkämpften Gebieten mit menschlichen Spielern beobachten. Nach längeren Umwegen oder bei dauerhafter Bewachung kann der Beutel vor der Rückkehr verfallen.
- [ ] Neue Teamsuche auf langen Wegen zu Weltbossen mit menschlicher Teamleitung erproben. Begrüßungen in belebten Orten und Materialverbrauch bei langen Einsätzen beobachten.

- [ ] Seltenen Browserzoom unter echter iPadOS-Web-App mit mehreren Fingern im Kampf und nach App-Wechsel über längere Zeit prüfen.
- [ ] [KI-Abenteurer](docs/KI-SPIELER.md) im gemischten Team am Torbrecher und bei Dungeon-Rückwegen erproben. PvP-Schutz, Marktbestände und Serverlast über mehrere Tage beobachten. Bedienung und Bildzeiten auf dem iPad prüfen.
- [ ] Ausbeute und Karma auf Höfen mit mehreren gleichzeitigen Spielern abstimmen.

- [ ] Hände bei wechselnden Abständen zu Öfen, Feuerstellen und Tieren genauer am jeweiligen Objekt ausrichten. Überdeckungen mit großen Schulterteilen und langen Umhängen auf physischen Tablets prüfen.

- [ ] Die tatsächliche Übungsdauer je Spielstunde besonders für Reiten, Schlösser, Schutzzauber und Handwerk messen. Die gemeinsame Rangkurve berücksichtigt weder Material noch Wegzeiten.
- [ ] Die Spur zeigt eine direkte Richtung. Eine Wegführung um Hindernisse fehlt noch.
- [ ] Die neue Fertigkeitenauswahl und das Duellfenster mit mehreren Fingern auf einem physischen iPad prüfen.

- [ ] Waffenbalance mit gemischten Sets und menschlichen Gegnern vergleichen. Starker Klingenvorteil gegen Bogen auf Rang 25, Stabvorteil gegen Klinge auf Rang 100. Voll ausgestattete Fünfergruppen siegen ab Rang 75 in der Stichprobe immer gegen den Drachenboss.
- [ ] Die neuen Ausrüstungsplätze und das Verschieben im Hoch- und Querformat auf einem physischen iPad prüfen.

- [ ] Auf einem echten iPad schnelle Richtungswechsel mit dem rechten Daumen beim Laufen sowie die Treffsicherheit an den Grenzen der fünf Kampftasten prüfen.
- [ ] Magierduelle auf Rang 100 weiter prüfen. Bei 20 Einheiten je Zutat gewann die Kombination aus Buch und Stab alle 100 Duelle gegen Stabangriffe mit Heilung, bei 50 Einheiten noch 84. Große Rangunterschiede, Spielergruppen mit gemischten Fertigkeiten und das Solospiel gegen den Orkchampion brauchen weitere Praxistests.
- [ ] Kapazität für die neue VM mit zwei vCPUs und separater Datenplatte unter vergleichbarer Last neu messen.
- [ ] Auf einem echten iPad die Gildensuche bei eingeblendeter Tastatur sowie die Lesbarkeit und Bildrate mehrerer gleichzeitiger Schutz- und Heilzauber prüfen.
- [ ] Mit Spielergruppen untersuchen, warum bei Rauchnarbe auf Rang 75 die vierte Figur die Siegquote von 7 auf 97 % hebt. Weitere [Kampfsimulationen](BALANCING.md) mit anderer Rollenverteilung, gezielter Deckung sowie Bogen gegen Magie auf hohen Rängen durchführen.

- [ ] Regeneration, Gruppenheilung und Duelllänge bei hohen Grundwerten mit echten Spielergruppen prüfen. Dabei gemischte Teams, Bosse und lange Kämpfe mit Tränken vergleichen.

- [ ] Bildrate, Fußkontakt an steilen Hängen und Übergang nach einem Update auf echten iPads bei wechselnder Netzqualität prüfen. Der Bewegungstest simuliert unterschiedliche Bildraten auf ebenem Boden.

- [ ] Fahrpreise und Reisezeiten sowie die Dichte der neuen Reviere mit mehreren aktiven Gruppen über längere Zeit abstimmen.
- [ ] Weitere begehbare Wohnhäuser und eigene freie Gesprächsrollen in Weidenbrück und Hochquell.

- [ ] Lernzeiten seltener Berufe, Erholung nach dem Tod und Wiedereinüben bei hohen Rängen im Langzeitspiel prüfen. Weltereignisse mit echten Gruppen, Fernkämpfern und Heilern ausbalancieren.
Die folgenden Punkte sind mögliche Erweiterungen. Es gibt dafür noch keine festgelegte Reihenfolge oder Termine.

- [ ] Ziehen von Symbolen, Questanzeige bei verschobenem Menü, Touchbedienung mit vollem Team, Spielton, Sprachwiedergabe über Lautsprecher mit den Serverstimmen, Rückkehr nach Hintergrundbetrieb, Vollbildgesten und Bildrate an einem echten iPad in Safari und Chrome prüfen. Langzeittest am Mac.
- [ ] Balance der Wartezeit beim Angeln und der Kräutererträge bei niedrigen Rängen mit Spielergruppen prüfen.
- [ ] Karmagewinne, Wachenstärke, Haftzeit und Kosten mit mehreren aktiven Spielergruppen über längere Zeit abstimmen.
- [ ] Weitere Details für Tiermodelle und Rüstungen. Trefferquoten mit realen Teams auswerten.
- [ ] Weitere Lagertypen, unterschiedliche Grundrisse und eroberbare oder ausbaubare Lager.
- [ ] Weitere wechselbare Profile für die untere Leiste und frei wählbare Buchstabentasten.
- [ ] Längerfristige Beziehungen zu Einwohnern und Reaktionen auf gemeinsam erlebte Ereignisse über das Gespräch hinaus.
- [ ] Passwortwiederherstellung, zusätzliche Anmeldebestätigung und Wiederherstellung der ersten Adminrolle.
- [ ] Automatischer Modellschlüsselwechsel, externe Sicherungshistorie und längere Lasttests mit Loginspitzen und großen Kämpfen.
- [ ] Funde pro Spielstunde und Teamgröße im Livebetrieb auswerten. Mehrere gleichzeitige Funde nach Flächenangriffen auf einem physischen iPad prüfen.
- [ ] Weitere Bossmechaniken und zusätzliche Enden für Auftragsreihen.
- [ ] Bearbeiten von Gelände, Gebäuden, Rohstoffpunkten und Portalen im Spiel.
- [ ] Größe der Angriffswellen an die Zahl der Verteidiger anpassen und weitere Ereignistypen gestalten.
- [ ] Private Direktnachrichten und direkter Tausch zwischen Spielern.
- [ ] Ideen für den weiteren Gildenausbau prüfen. Werkstattprojekte, eine Gildenkasse mit Buchungsprotokoll und eine Nachfolgeregelung bei langer Abwesenheit der Leitung.
- [ ] Zusätzliche Schlossräume.
- [x] 25. Dezember 2026 · [Musik und Sounddesign H02](docs/AUDIO.md) im Entwicklungsstand. H01 bestätigt, eigener Hornruf, Siegesfassung, Fiedler und Sängerin mit Schellentrommel auf allen sieben Bühnen. 1.172 Spieltests bestanden. Liedblatt in Chromium und WebKit geprüft. Die Wirtshauslieder folgten mit 1.3.6.
- [x] 25. Dezember 2026 · Wirtshausgesang, Variante B. Getrennte Gesangsnoten und erster Refrain für eine lokale Stimmprobe vorbereitet. 15 Musik- und Audiotests bestanden. Die drei bisherigen MIDI-Exporte bleiben bytegleich.
- [x] 25. Dezember 2026 · [Private Gesangsproben](docs/AUDIO.md) für „Der siebte Krug“ mit Theresa Vintage und CHiAKi. Bedingungen für die Singstimmen geprüft. Vier Refrains mit Band auf gleiche Lautheit abgestimmt, Stimmenwechsel und Zeilensprünge in Chromium und WebKit getestet. Auswahl und lange Fassungen sind im Entwicklungsstand 1.3.7 enthalten. Live bleibt 1.3.5.
- [ ] Die neuen Programme auf dem iPad Air vor dem Live-Update anhören und bei Unterbrechungen prüfen.
- [ ] Die Musik bei langen Spielrunden und im Zusammenspiel mit den Sprecherstimmen auf unterschiedlichen Lautsprechern und Kopfhörern beurteilen.
- [ ] Größere Serververbünde, Datenbankbetrieb und umfassendere Maßnahmen gegen Missbrauch.

## Kampfsimulation

Der [Ausrüstungsvergleich 0.32.1 und 0.33.0](docs/Ausruestungsbalance.md) umfasst 1.520 Kämpfe mit beweglichen Gegnern. Auf Rang 100 gewann die Klinge 21 von 40 Duellen gegen den Bogen statt zuvor 40. Auf Rang 75 besiegte sie den Drachenchampion allein 10 statt 5 Mal. Das Dreierteam gewann dort 16 statt 8 Bosskämpfe.

Der [Vergleich von 0.31.2 und 0.32.0](docs/Magiekaempfe.md) umfasst 12.600 Kämpfe mit wechselnder Bewegung, Angriffsfolgen, Vorräten, unterschiedlichen Rängen, Champions und Bossen. Zu den 43 Begegnungen mit je 100 Kämpfen pro Stand kommen 20 Kontrollreihen je Stand. [90 Einzelmessreihen](docs/Zaubervergleich-0.32.0.md) erfassen Treffer gegen ein und vier Monster, Duellschaden und jeweils 20 Sekunden mit Grundangriffen zwischen den Einsätzen. Die [Ausgangswerte](docs/Magiebalance.md) bleiben dokumentiert.

Am 18. Dezember 2026 liefen mit den Regeln von 0.29.0 und 0.30.0 jeweils 17.100 Kämpfe. Das [lokale Werkzeug](BALANCING.md) prüft den Einstieg, unterschiedliche Ränge und Waffen, normale Wildtiere, zwei Championarten und drei Weltbosse. Der [Vergleich aller 171 Begegnungen](docs/Kampfvergleich.md) zeigt Siege und Dauer. Die Einzelwerte für [0.29.0](docs/Kampfergebnisse-0.29.0.md) und [0.30.0](docs/Kampfergebnisse.md) enthalten auch Niederlagen, Bossschutz, Remis und Zeitlimits.

## Lasttest

**Aktueller Messwert für den Spielserver (2 vCPUs, 7,7 GiB RAM, 6,5 GiB frei) vom 21. Dezember 2026 (Version 0.47.0)** · **60 bis 80 gleichzeitig aktive Spieler** bei verteilter Nutzung (bzw. **40 bis 50 Spieler** dicht gedrängt auf demselben Marktplatz) inkl. Reserve für den residenten `faster-whisper`-STT-Worker (~554 MiB RSS) und den Node.js-Prozess (~172 MiB RSS). Gemessen in einer isolierten Loopback-Welt (`nice -n 15`) direkt auf der laufenden Produktions-VM neben dem Live-Betrieb:

| Verteilung | Spieler | Updates/s je Spieler | Tick p95 | Eingabe→Antwort p95 | Node-CPU | Nutzdaten gesamt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 5 Orte | 40 | 19,8 | 9 ms | 62 ms | 27 % | 32,9 Mbit/s |
| 5 Orte | 60 | 20,0 | 12 ms | 66 ms | 35 % | 63,0 Mbit/s |
| 5 Orte | 80 | 20,0 | 18 ms | 26 ms | 53 % | 102,1 Mbit/s |
| 5 Orte | 100 | 19,8 | 26 ms | 83 ms | 81 % | 147,9 Mbit/s |
| Marktplatz | 30 | 19,7 | 9 ms | 63 ms | 25 % | 59,6 Mbit/s |
| Marktplatz | 50 | 19,9 | 16 ms | 74 ms | 51 % | 153,5 Mbit/s |
| Marktplatz | 70 | 19,8 | 32 ms | 95 ms | 94 % | 287,6 Mbit/s |

**Früherer Planungswert für den Spielserver mit einer vCPU** · 40 bis 60 gleichzeitig aktive Spieler bei gemischter Nutzung. Bei Veranstaltungen mit vielen Figuren am selben Ort zunächst 30 bis 40 vorsehen. Das Spiel erzwingt diese Schätzung nicht als Obergrenze.

Am 17. Dezember 2026 lief eine getrennte Welt mit niedriger Priorität auf der Spiel-VM. Jede Figur schickte fünf Bewegungen je Sekunde und alle zwei Sekunden einen Angriff. Pro Stufe kamen zwei neue Piper-Sprachzeilen für die gesamte Gruppe hinzu. Die Tabelle zeigt ausgewählte Stufen mit je zwölf Sekunden Messzeit nach 1,8 Sekunden Aufwärmzeit.

| Verteilung | Spieler | Updates je Sekunde und Spieler | Eingabe bis Antwort p95 | Node-CPU | Nutzdaten gesamt | Sprachzeilen im Messfenster |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 5 Orte | 40 | 19,7 | 62 ms | 18 % | 31 Mbit/s | 2 von 2 |
| 5 Orte | 60 | 19,8 | 64 ms | 33 % | 60 Mbit/s | 2 von 2 |
| 5 Orte | 80 | 19,7 | 68 ms | 44 % | 98 Mbit/s | 2 von 2 |
| 5 Orte | 100 | 19,6 | 80 ms | 63 % | 145 Mbit/s | 2 von 2 |
| 5 Orte | 120 | 18,6 | 98 ms | 83 % | 191 Mbit/s | 1 von 2 |
| Marktplatz | 30 | 19,8 | 62 ms | 20 % | 60 Mbit/s | 2 von 2 |
| Marktplatz | 40 | 19,9 | 68 ms | 30 % | 102 Mbit/s | 2 von 2 |
| Marktplatz | 60 | 19,9 | 82 ms | 59 % | 218 Mbit/s | 2 von 2 |
| Marktplatz | 80 | 15,4 | 157 ms | 86 % | 295 Mbit/s | 0 von 2 |

95 % der gemessenen Bewegungseingaben erhielten im lokalen Test spätestens nach dem angegebenen Wert ein Weltupdate. Server und Testclients liefen im selben Node-Prozess. Die CPU-Angabe enthält beide und lässt den separaten Piper-Prozess außen vor. Die Datenmenge ist die Summe der JSON-Nutzdaten. Auf dem Marktplatz sehen die Figuren einander, wodurch die Menge stark ansteigt. Große Kämpfe, gleichzeitig startende KI-Gespräche, Kontenanmeldungen, Spielstandspeicherung, TLS, reale Netzwege und die Bildrate auf Endgeräten wurden nicht gemessen. Die Kurztests liefern eine Größenordnung. Siehe [Testbefehle](infra/README.md#serverstimmen-auf-der-spiel-vm).

## Prüfstand und Pflege

- **1.3.0** hat alle 1.152 Tests und die Handbuchprüfung bestanden. Geprüft sind unter anderem die Erreichbarkeit auf allen Ebenen, der Kartenumzug, Adminänderungen an Monstergruppen, die Trennung der Instanzen und alle Poststraßen. Der Vergleich mit 1.2.1 ergab unveränderte Objektkennungen und neun versetzte Siegel. In Chromium wurden die vier Eingänge und Innenräume mit Testfigur und Gegnern geprüft. Die Kampfleistung auf dem iPad und das Balancing der neuen Gruppen stehen zur Praxisprüfung aus.
- **1.2.1** hat alle 1.149 Tests und die Handbuchprüfung bestanden. Alle 50 Kampfkünste wurden ohne Gegner und ohne Teammitglied geprüft, zusätzlich die Zielbindung vorbereiteter Angriffe, spätere Treffer im Klingensturm und der Schutz Unbeteiligter. Chromium mit simuliertem Touch und Tastatur deckte Buch, Teamwahl, Leiste und Meisterschuss ab. Der Praxistest am iPad steht aus.
- **1.2.0** hat alle 1.096 Tests und die Handbuchprüfung bestanden. Geprüft sind unter anderem die Übernahme älterer Figuren, die dauerhafte Beta-Vergabe über den Adminzugang, Neustart, Bossbeiträge, Kampfstile und alle 54 Prämien. In Chromium mit simulierten Touchgesten gelang der Kauf von Lehrbuch II und Siegelring bei Taron. Die Praxisprüfung am iPad Air ist offen.
- **1.1.9** hat alle 703 Tests und die Handbuchprüfung bestanden. Geprüft wurden die neun Grundformen und ihre gemeinsam genutzten Geometrien, die 20 festen alten Bäume, Kamerasicht, Rauchhöhe und der Übergang vom fallenden Baum zum Stumpf. In einer isolierten Spielwelt zeigte Chromium die Bäume in Lichtfurt, Königsforst, Frostforst und Bernsteinwald. Bei allen 7.586 Bäumen zusammen stieg der Median der Höhe von 7,45 auf 14,71 Spielmeter. Die höchste Tanne in den Nebeltannen misst rund 29,7 Spielmeter.
- **1.1.8** hat alle 699 Tests und die Handbuchprüfung bestanden. Die Tests prüfen die Positionen der Eingänge an den Orkhütten in drei Höhen, den Bodenkontakt, die Bauhöhen und den Anschluss der Mühlenflügel an die angehobene Achse. In WebGL wurden die Gebäude mit Orkhäuptling, Dunkelelfe, Ritter und Mira sowie das Lager von Dornenwacht mit Truhe und Feuerstelle verglichen.
- **1.1.7** hat alle 696 Tests und die Handbuchprüfung bestanden. Die Tests prüfen den Zeitpunkt des Wurfs nach 5.000 ms, Futter, Übungsfortschritt, Doppeltipps, zwei Personen am selben Tier, Abbrüche sowie die Chancen beim Einstieg und auf Rang 100. In Chromium mit simuliertem Touch und einer isolierten Spielwelt zeigte der Balken am Rotfuchs die Restzeit bis zur Entscheidung. Anschließend ließ sich der Fuchs per Antippen aufnehmen.
- **1.1.6** hat alle 694 Tests und die Handbuchprüfung bestanden. Geprüft wurden volle Lebensbalken, erneutes Wirken durch dieselbe und eine zweite Figur, Kosten mit und ohne Fokusrune, Abklingzeit und die erneute Zielprüfung nach der Aktionspause. Im Chromium-Vergleich mit gehaltenem Steuerknüppel zählten 7, 10 und 13 Pixel Bewegung auf der Rune jeweils als ein Tipp. Bei 28 Pixeln wurde gezogen. Einzelne Berührung, Maus und Eingabetaste lösten jeweils genau einmal aus.
- In einer isolierten Spielwelt zeigte Chromium Goldhain bei Tag und Nacht, den Markt auf Sparsam und Lichtfurt auf Hoch. Geprüft wurden 28 Tierwege, beide Wasserbecken, elf Gebäudemodelle sowie das Rathaus. Bei sechs Bewohnern und Wachen bewegte sich der aufgesetzte Fuß beim geraden Gehen in Laufrichtung um rund 4–6 mm. Der Test auf einem echten iPad Air steht aus.
- **1.1.5** hat alle 678 Tests und die Handbuchprüfung bestanden. Die neuen Tests prüfen die Instanzen, den Wechsel beim Abbau und Fällen, bewegte Kronen, Schatten außerhalb des Bildes sowie die Wiederverwendung von Geländegittern und Partikeldaten. In einer isolierten Spielwelt mit fünf Wölfen, Feuerwand, Frostfeld und Wirbelsturm bei vielen Eisenadern erfasste Chromium mit WebGL in Bildern mit Schattenaktualisierung 113–123 statt 375–382 Zeichenaufrufe. Das entspricht rund 69 % weniger Aufrufen bei jeweils etwa 1,74 Millionen Dreiecken. In separaten Vergleichsszenen blieb die Dreieckszahl für Wald und Erz exakt gleich. Der Pixelvergleich zeigte kleine Rundungsabweichungen. Fünf Vergleichsbilder der Zauber waren pixelgleich. Der Test mit Software-Rendering erlaubt keine Vorhersage der Bildrate auf dem iPad.
- **1.1.4** hat alle 673 Tests und die Handbuchprüfung bestanden. Die neuen Tests prüfen die Nah- und Fernmodelle aller 48 Arten, Sichtfeld, Schatten, Wiesen und Messwerte. Chromium mit WebGL und simulierten Touch-Eingaben prüfte den Schalter, Hoch- und Querformat und eine absichtlich ausgelöste Bildpause. Bei 1024 × 768 und doppelter Auflösung sank die Zahl gezeichneter Dreiecke in Bildern mit Schattenaktualisierung und acht nahen Wölfen von rund 1,62 auf 1,48 Millionen. Die Wölfe selbst behielten zusammen 381.520 Dreiecke. Acht entfernte Knochenknechte außerhalb des Bildes verursachten in der Vergleichsszene keine Zeichenaufrufe mehr. Die Bildrate auf einem physischen iPad Air ist noch offen.
- **1.1.3** hat alle 660 Tests und die Handbuchprüfung bestanden. Neun neue Tests prüfen unter anderem Fernkampf mit Flugzeit, Verlangsamung, Flucht, Nachbrennen, Deckung, Zielwechsel und Rückkehr ohne Spieler in der Nähe. In 90 zusätzlichen Läufen auf freier Strecke erreichte ein Stufe-4-Wolf bei anhaltendem Beschuss aus normaler Maximalreichweite den laufenden Angreifer mit Zauberstab, Bogen oder Armbrust. Die Angriffe trafen in dieser Simulation immer. Chromium prüfte das Ein- und Ausblenden des orangefarbenen Warnrings in einer isolierten Spielwelt.
- **1.1.2** hat alle 651 Tests und die Handbuchprüfung bestanden. Lokale Spielsimulationen prüfen Uferwege um Drachensee, Glasfjord und Nachtspiegel, eine Verfolgung mit reduzierter Trefferstärke bei leerer Ausdauer sowie den Abbruch des Schwimmtrainings. Die Browserprüfung umfasst 28 Kombinationen auf sieben Bildschirmgrößen und eine Spielrunde im Königsforst mit drei Testmitgliedern bei 1024 × 768. WebGL-Prüfszenen zeigen Wald, Frostwald, Steppe und Vogelflug. Ein physisches iPad war nicht Teil des Tests.

- **1.1.1** hat alle 645 Tests und die Handbuchprüfung bestanden. Nach Überschreiten des Zeitlimits im ersten Lauf wurde der lokale Neustart von den großen Pressedateien entkoppelt. Der Mehrspielertest bestand einzeln und anschließend im Gesamtlauf. Die Presseseite wurde auf 320, 390, 1024 und 1440 Pixel Breite geprüft, dazu die Wiedergabe beider Sprachfassungen und der Paketdownload. Die lokale WebGL-Prüfung umfasst die drei Hausgrößen, den eingerichteten Innenraum, Schiffe, Tag- und Nachtansicht der Kutsche, Frisuren, Gaststubenmusik und die Auswahl der 25 Zauber.

- **1.1.0** hat alle 642 Tests und die Handbuchprüfung bestanden. Zwei lokale Chromium-Sitzungen prüften Chat, Flüstern und Originalansicht in derselben Spielwelt. Sprachwechsel und 16 Spielmenüs, beide Kampagnen, elf öffentliche Seiten, WebGL-Galerien und beide lokalen Sprachmodelle wurden geprüft. Für die Mikrofonprüfung dienten synthetische Sprachproben. Die Live-Prüfung bestätigte alle zwölf HTML-Routen auf Deutsch und Englisch, das Speichern der Sprachauswahl im Browser und zwei freie Übersetzungen über den eingerichteten Modelldienst. Ein echter deutsch-englischer Gruppentest auf dem iPad steht aus.

- **1.0.4** hat alle 617 Tests und die Handbuchprüfung bestanden. Lokale WebGL-Vergleiche zeigen alle 24 Modelle aus beiden Richtungen und alle fünf Farben am Umhang. Die Garderobe einer gerüsteten Waldelfe wurde in Chromium per simuliertem Touch von Türkis auf Zinnober umgestellt. Vorschau, Speicherung in Lichtfurt und Darstellung an der Spielfigur wurden geprüft.
- **1.0.3** hat alle 615 automatisierten Tests und die Handbuchprüfung bestanden. Im lokalen Chromium-Spiel mit WebGL funktionierten ein verzögerter Klick bei bewegtem Questziel, die Frostlanze für zwölf Gold, das Gesprächsfenster per simuliertem Touch, ein vollständiger Auftrag bei Adelheid und das Sitzen im Park. Automatisierte Tests prüfen alle 14 Aufträge, Wiederanmeldung, Abgabe, Stimmenzuordnung und gegenseitig gesperrte Bankplätze. Ein echter iPad-Test und die Hörprobe der neuen Stimmen stehen aus.
- **1.0.2** hat alle 610 automatisierten Tests und die Handbuchprüfung bestanden. Die Wegprüfung geht vom Markt oder Hafen aus und folgt ausschließlich Pflaster und Straßen. Sie erreicht alle 172 Wohnhäuser und 62 Betriebe, die Rathäuser, die Brunnen und das Schloss. Zusätzlich geprüft wurden alle acht Wachrouten, elf Spazierwege, Portalrückwege, 22 Schutzpunkte, 24 Fahrtrichtungen und die Rückkehr aus versetzten Läden. In Chromium mit WebGL wurden die sieben Orte, die Eingänge, der Schlosspark und die Uhren angesehen. Eine isolierte Welt lief mit Anmeldung und Ortswechsel bei Tag und Nacht. Ein Test auf einem echten iPad steht aus.
- **1.0.1** hat alle 606 automatisierten Tests und die Handbuchprüfung bestanden. Die Grafiktests decken 25 Zauber, beide Qualitätsstufen, 32 Waffenaktionen, die Flugzeit bis zum bewegten Ziel und den späten Beitritt in ein Zauberfeld ab. Chromium zeigte die Effekte in Außen- und Ich-Perspektive. Zwei getrennte Browser-Sitzungen prüften Abbruch, Übernahme, Abmeldung am ersten Gerät und Weiterspielen mit simuliertem Touch. Die beiden Hauptgeschichten öffneten sich über ihre Zeilen. Eine längere Runde auf einem echten iPad mit vielen gleichzeitigen Effekten steht aus.

- **1.0.0** hat 598 automatisierte Tests einschließlich Handbuchprüfung bestanden. Für die zweite Reihe wurden alle 96 Kombinationen aus den beiden Vorgeschichten, vier Wegentscheidungen und drei Enden mit Testfiguren und simulierten Siegen durchlaufen. Tests prüfen auch gesperrte Seiten, Rückzüge, Doppelaktionen, Hausrechte, Gegenstandswahl und die Freigabe der Texte für die Sprachausgabe. Für Hirschwurf wurden Rangfolge, abgelehnte Einsätze, verdeckte Auswahl, Unentschieden, Wiederanlauf und Tageskasse geprüft. Chromium mit Maus und simuliertem Touch deckte die Einführung, eine Übung und einzelne Buchseiten ab. Die HTTP-Tests prüfen die öffentlichen Seiten auf ungewollte Vorschauen.

- **0.85.0** hat 591 automatisierte Tests bestanden. Geprüft sind die Erreichbarkeit aller Plätze und Gäste, die Belegung durch zwei Spieler, Freigabe und Wiederanmeldung, beide Geschichten mit ihren Ortswechseln, Belohnungen, Stimmenzuordnung und Sprachcache sowie Geometrie, Kerzenlicht und Musik. In Chromium wurden in einer isolierten Spielwelt Sitzen, Aufstehen, Auftragsannahme und Bandtakt geprüft. Die Ortsgalerie wurde aus fünf Perspektiven geprüft. Ein Test auf einem echten iPad steht aus.

- **0.84.0** hat 587 automatisierte Tests bestanden. Geprüft sind Modelle und Bewegungen, voneinander unabhängige Materialien der Ränge, die Zuordnung aller Entdeckungen, Feuer und Unterstand sowie die Übertragung des Lagerplatzes. In Chromium liefen alle 48 Einträge im Bestiarium, die acht Weltbossvarianten in einer lokalen Testszene, der Rangvergleich und die 26 neuen Ortsansichten. Die Homepage wurde in Chromium und WebKit von 320 bis 1440 Pixeln geprüft. Die 3D-Tests liefen ohne physisches iPad.

- **0.83.0** hat 582 automatisierte Tests bestanden. Geprüft sind unter anderem alle 30 Bewohnerrollen, Raumvarianten und Möbelpositionen, Sitzhaltungen, Sattelbewegung, Pflanzen, Erz, Bestiariumsfilter, Umbenennen von KI-Figuren, Zauberleistenposition sowie die Darstellung für die eigene und eine zweite Figur, getrennte Schalter, Waffenwechsel, Runen, Setboni, erneute Anmeldung und das Zurücksetzen der Sichtbarkeit.
- **0.82.0** hat 573 automatisierte Tests bestanden. Alle sieben Gegner wurden mit den ausgelieferten Körpern und Waffen auf Stand, Lauf, Angriff, Zielauswahl und Rückfall auf die klassische Grafik geprüft. Zusätzlich in Chromium in der Orkbande, in Nachtschatten, in der Nebelfeste und im Sternenriss kontrolliert. Gegnergalerie bei fünf Fenstergrößen mit Tastatur und simulierten Touchgesten, Homepage bei neun Breiten von 320 bis 1440 Pixeln in Chromium und WebKit geprüft. Ein Test auf einem echten iPad steht aus.
- **0.81.0** hat 560 automatisierte Tests bestanden. Darunter sind Tiermodelle, Bewegungen, Bodenkontakt, Reiterposition und der Wechsel der Grafikansicht. Die Tiergalerie wurde mit allen elf Tieren bei fünf Fenstergrößen in Chromium geprüft, die Homepage bei sieben Breiten in Chromium und WebKit. Ein Test auf einem echten iPad steht aus.
- **0.80.0** hat 549 automatisierte Tests bestanden. Die Homepage ist bei sieben Breiten von 320 bis 1440 Pixeln in Chromium und WebKit geprüft. Der HTTP-Test lädt alle neun neuen Bilder, beide Galerien und Ausschnitte der unveränderten Videos.
- **0.79.0** hat 549 automatisierte Tests bestanden. Darunter sind die Ausrichtung der Waffen, Ärmel und Gürtel aller 24 Körper beim Ausfall, der Freigang der Windmühlenflügel und die tatsächliche Lauffläche an allen 19 Brücken. Die Völkeransicht wurde in Chromium von 320 bis 1366 Pixel Breite geprüft.
- **0.78.0** hat 543 automatisierte Tests bestanden. Dazu kommen Chromium-Prüfungen der 24 Figuren und der Gebäudeansicht bei Tag und Nacht.
- **0.77.0** hat 535 automatisierte Tests bestanden.
  - Der Vergleich bietet einen Dreieckszähler pro Figur. Der [optionale Leistungsmodus](https://eichenwacht.klue.de/spielen?leistung=1) misst Bildrate, Dreiecke und Zeichenaufrufe für die Spielwelt auf dem eigenen Gerät.
  - 18 neue Körpermodelle für Waldelfen, Bergzwerge und Flussorke. Mit den sechs Menschen sind es 24. [Die Völkeransicht](https://eichenwacht.klue.de/voelker.html) zeigt die echten Spielmodelle in Bewegung und im Porträt. Die Auswahl folgt Volk, Geschlecht und Ausrüstung, auch in der Figurenliste.
  - Gehen und Sprinten nutzen die tatsächlichen Beinlängen und eine ruhigere Hüftbewegung. Der Umhang folgt den Schultern. Beim Sprung holen beide Hände aus und bewegen sich nach oben, auch in der klassischen und der Ich-Ansicht.
  - Acht zusätzliche Gebäudemodelle für Schloss, Marktstand, Brunnen, Scheune, Post, Schreinerei, Wachturm und Orklager. Bereits vorhandene Gebäude und Umhang haben weniger Dreiecke. Gebäude desselben Typs teilen sich Materialien.
  - Die optionale Geräteanmeldung bleibt bis zu 30 Tage nach der letzten Nutzung gültig. Abmelden widerruft das Gerät, eine Sperre oder ein zurückgesetztes Passwort widerruft alle Geräte des Kontos.
- **0.76.0** hat 530 Tests bestanden und bringt den ablegbaren 3D-Umhang und neue Fachwerkhäuser für die Ortschaften.
- **0.75.0** hat 530 automatisierte Tests bestanden: **Erste mittelalterliche 3D-Ortschaftsgebäude (Phase 2) & automatische Tag-/Nacht-Straßenlaternen (Phase 3)** über das generische Toggle **`3D-Modelle · Neu (3D-Ausbau)`** (`client/realisticWorld.js`, `client/view.js`, `client/art/buildings/{bakery,tavern,smithy,streetlamp}.glb`, `docs/3D-AUSBAU.md`, `tests/graphics.test.js`):
  - **Fachwerk-Bäckerei** (`bakery.glb`, 512 KB, mit Steinbackofen, rotem Biberschwanzdach & offenem Brotladen), **zweistöckige Wirtschaft/Taverne** (`tavern.glb`, 538 KB, Naturstein-Erdgeschoss, vorkragendes Fachwerk, Fässer & Bank) und **Dorfschmiede** (`smithy.glb`, 434 KB, offene Esse, Amboss, Schornstein & Hufeisenschild) ersetzen bei aktiviertem 3D-Ausbau automatisch alle Bäckereien, Wirtshäuser & Schmieden in allen Ortschaften.
  - **Mittelalterliche 3D-Straßenlaternen** (`streetlamp.glb`, 263 KB) an allen 63 Ortslaternen inkl. **Tag-/Nacht-Automatik**: tagsüber vollständig aus, ab Dämmerung & nachts warm flackernd eingeschaltet samt leuchtendem Laternenkern und dynamischen Punktlichtern auf den nächsten Laternen.
- **0.74.0** hat 530 Tests bestanden und ergänzt sechs Körpermodelle mit detaillierten Gesichtern sowie Schwert, Schild, Bogen und Stab.
  - **Automatische Archetypen-Wahl** bei aktiviertem **`3D-Modelle · Neu (3D-Ausbau)`**: **Ritter / Kriegerin** bei angelegter Rüstung, **Magier / Magierin** bei Zauberstab oder Robe, **Waldläufer / Waldläuferin** bei leichter Kleidung/Bogen – inkl. echtem **3D-Ritterschwert**, **3D-Eichen-/Stahl-Rundschild**, **3D-Kristall-Magierstab** und **3D-Reisebogen**.
- **0.73.0** hat 530 Tests bestanden und ergänzt die Waldläuferin mit eigenem Gesicht und angepasster Ausrüstung.
- **0.72.2** hat 530 automatisierte Tests bestanden: Korrigiert die **Bogen-Ausrichtung exakt auf die Schusslinie (`+Z`)** (Oberkörper dreht sauber nach rechts, sodass linke Schulter, Bogen & eingelegter Pfeil exakt geradeaus zielen statt nach links-vorne) sowie **flüssige, klar unterscheidbare einhändige Tätigkeits-Animationen** (`client/realisticHero.js`): seitlich-diagonaler einhändiger Axthieb beim Holzfällen (`axe`), einhändiger Schwung von oben-rechts beim Erzschürfen (`pick`), geschmeidiges einhändiges Bücken & Pflücken beim Kräuter-/Blumensammeln (`gather`) und einhändiger Auswurf/Anhieb beim Angeln (`rod`) – jeweils mit freiem linkem Arm zum natürlichen Gewichtsausgleich.
- **0.72.1** hat 530 automatisierte Tests bestanden: **Schildarm-Haltung, echte Bogen-Schieß-Animation & Tätigkeits-Animationen** für die neuen 3D-Avatare (`client/realisticHero.js`, `docs/3D-AUSBAU.md`): dedizierte Schild-Deckungshaltung am linken Arm ohne Arm-/Finger-Durchdringung; vollständige Bogen-Schieß-Animation (Seitwärtsdrehung, senkrecht erhobener 3D-Recurve-Bogen, sichtbarer eingelegter Pfeil, Zug zur Wange & Pfeilabschuss direkt von der Bogenspitze via `weaponTip()`); Tätigkeits-Animationen & Werkzeuge für Holzfällen, Erzschürfen (`pick`), Angeln (`rod`), Kräutersammeln (`gather`), Schleichen & alle 39 Handwerks-/Meditations-/Ess-/Trink-Posen (`activityPose`).
- **0.72.0** vom 22. Dezember 2026 hat 530 automatisierte Tests bestanden. Dazu zählen die Zielbindung bei Angriffen und Heilung, Reichweite, Champions und Bosse, Abklingzeiten, Missklang beim letzten Treffer, getrennte Dungeoninstanzen sowie die Waffenplätze im Kampf und danach. Ein isolierter Chromium-Test mit Touchsimulation prüfte das Aktivieren über das Fähigkeitenmenü, die kreisförmige Abklinganzeige und die Sperre und Freigabe der Stabtaste. Der Test auf einem echten iPad steht aus.
- **0.71.0** hat 524 Tests bestanden und führt den ersten animierten Waldläufer als Prototyp ein.
- **0.70.0** vom 22. Dezember 2026 hat 524 automatisierte Tests bestanden. Geprüft wurden persönliche Ausrüstungswürfe über Teamgrenzen hinweg, halbe und volle Beutechancen aller Güten, einmalige Verteilung von Gold und Materialien, wirksame Einzel- und Gruppenheilung, Lebensstrom, Zielwechsel bei Heilung und Treffern sowie der getrennte Abschlussbonus bei Weltereignissen. Die Langzeitbalance mit menschlichen Spielern ist offen.
- **0.69.1** hat 514 automatisierte Tests bestanden: Standard-Avatar im Live-Betrieb bis zur Fertigstellung der neuen 3D-Charaktere (`docs/3D-AUSBAU.md`) sauber zurück auf das bewährte klassische Modell (`0.68.0`) gestellt (weiterhin umschaltbar unter **Einstellungen → Grafik & Kamera**) sowie Garderobe-Vorschau auf `change`-Events ergänzt.
- **0.69.0** hat 514 Tests bestanden und ermöglicht modulare Kleidung und Ausrüstung mit gemeinsamem Skelett.
- **0.68.0** hat 513 automatisierte Tests bestanden (inkl. neuem PBR-/Runenschrift-/Tanzlicht-Avatar-Test in `tests/graphics.test.js`): Echte **PBR-Materialtrennung** in `client/surfaces.js` (poliertes Metall glänzt metallisch statt matt wie Stoff, Edelsteine/Runen glühen selbst); angelegte **Rüstung** wird nicht mehr von langen Roben verdeckt, sondern zeigt geschmiedete 3D-Brustplatte, Gürtelschnalle, Hüft-Tassetten, Beinschienen, Stiefel, **Amulett vor der Brust** und **Ring am Finger**; eingravierte **Runenschrift** (`ᚲ ᚱ ᚲ`, `ᛁ ᛇ ᛁ`, `ᛉ ᛟ ᛉ`, `ᚨ ᛜ ᚨ`) leuchtet direkt auf **Waffen, Rüstung & Schild** (ohne kleine Ringe zu überladen); **legendäre und mythische Gegenstände** lösen alle paar Sekunden ein **tanzendes Licht** mit Funkenschweif aus, das sanft um Waffe bzw. Avatar kreist.
- **0.67.0** hat 512 automatisierte Tests bestanden (inkl. neuem 10-Plätze-Rüstungs- & Schmuck-Stufen-Test in `tests/graphics.test.js`): Auch alle **10 weiteren tragbaren Ausrüstungsplätze** (*Oberkörper, Helm, Schultern, Umhang, Beinschutz, Stiefel, Kragen, Armschutz, Ring, Amulett*) besitzen jetzt progressiv wertigere **3D-Modelle direkt am Charakter** (z. B. *Eisenkappe → Helm der Wache → geflügelter Frostwacht-Helm → gehörntes Aschenvisier → goldener 5-Zacken-Kronenhelm*; *Adlerflügel*-Schultern; *Windschritt*-Flügelstiefel; *Kronenpanzer* mit Sonnenkranz) sowie einen eigenen **50-Stufen-Ausrüstungs-Icon-Atlas** (`client/art/ruestung.webp`) samt mythischer Siegelring-Optik.
- **0.66.1** hat 511 automatisierte Tests bestanden: Alle 5 Qualitätsstufen der 7 Waffenarten & Schilde erhalten jetzt radikal unterscheidbare 3D-Silhouetten (z. B. *Eschenstab* = gegabelter Holzast, *Runenstab* = Bronze-Kreuzstab mit Smaragd-Obelisk, *Sternenast* = weite Saphir-Mondsichelkrone mit schwebendem Stern, *Stab der Gezeiten* = Gold-Dreizack mit Amethyst-Kern, *Erstes Licht* = 8-strahliger Sonnengold-Kranz mit Glimmring) sowie einen eigenen aus den 3D-Modellen gerenderten **40-Stufen-Waffen-Icon-Atlas** (`client/art/waffen.webp`), sodass jede Stufe auch im Rucksack, Charakterbogen und Handwerk ihr eigenes unverwechselbares Icon besitzt.
- **0.66.0** hat 511 automatisierte Tests bestanden (inkl. neuem Waffen-Qualitätsstufen- & Legendär-Glimmen-Test in `tests/graphics.test.js`): Jede der 5 Waffen- und Schild-Qualitätsstufen (*Gewöhnlich → Ungewöhnlich → Selten → Episch → Legendär*, z. B. *Eschenstab → Runenstab → Sternenast → Stab der Gezeiten → Erstes Licht*) besitzt jetzt eigene, mit dem Rang immer edler und aufwendiger gestaltete **3D-Modelle** (in Außen- und Ich-Perspektive) sowie abgestufte **2D-Icons** (`tier-0` bis `tier-5`); ab **Legendär** erhalten Waffen zusätzlich einen sanft pulsierenden **goldenen Schimmer & 3D-Glimmeffekt** (animierter goldener Lichtring + kreisende Funken sowie goldener Glanzlauf auf dem Icon).
- **0.65.1** hat 510 automatisierte Tests bestanden: Todesmeldungen und Todesbildschirm nennen bei Champions und Weltbossen jetzt korrekt den Elite-Rang (z. B. *„Champion Erzlich“* bzw. *„Weltboss …“* statt nur *„Erzlich“*).
- **0.65.0** hat 509 automatisierte Tests bestanden (inkl. neuem Schadensspannen- & Krit-Test in `tests/tactical_combat.test.js`, Stimmauswahl-Test in `tests/voices.test.js` & Zauber-Zutaten-Icon-Test in `tests/touchplay.test.js`): Alle Waffenangriffe und Schadenszauber variieren jetzt natürlich in einer **±14 %-Schadensspanne** und können **kritisch treffen** (**5–35 % Krit-Chance** je nach Geschick/Anatomie bzw. Intelligenz/Weisheit, Waffengattung & Waffen-Güte, **×1,6 im PvE / ×1,35 im PvP**, mit goldenem `✦ KRIT`-Treffertext, Krit-Sound sowie Anzeige im Charakterbogen, Rucksack & Zauberbuch); unter **Einstellungen → Ton & Stimme → Eigene Stimme** lassen sich jetzt **10 deutsche Charakterstimmen (5 weiblich, 5 männlich)** samt Hörprobe dauerhaft für die eigene Figur wählen; fehlende Zauberzutaten erscheinen in der Zauberleiste direkt als **Mini-Icon der fehlenden Zutat** (kein abgeschnittener Text wie *„Sonne“* mehr) und im Mouseover mit vollem Namen.
- **0.64.0** hat 507 automatisierte Tests bestanden (inkl. Runen-Icon-/3D-Waffen-Test, Wildnis-Flusssprung-Test, *„Hallo Pera“*-Händler-Test, Voice-Meditation-Fix & Zauber-Ressourcenanzeige): Eingravierte **Runen** (*Glutrune, Frostrune, Schutzrune, Fokusrune*) leuchten jetzt direkt sichtbar auf den **2D-Gegenstandsbildern** (Rucksack, Charakterbogen, Hotbar) sowie als selbstleuchtende **3D-Gravuren direkt auf allen Waffen & Schilden** (in der Welt und in der Charaktervorschau); **Pferde springen deutlich weiter** (`960 ms` Flugzeit, bis ~15,8 m im Galopp) und überqueren damit auch breite Wildnisflüsse zuverlässig; **Markthändler** wie **Pera** (*Hanne, Oda, Tamo, Pera, Vale*) lassen sich jetzt direkt aus bis zu 9 m um ihren Stand mit *„Hallo Pera“* (inkl. Spracherkennungs-Varianten & *„Hallo Händlerin“*) ansprechen; **Meditation** und **Reiserune schreiben** per Spracheingabe werden serverseitig korrekt ausgeführt; bei fehlenden Zauber-Zutaten oder Mana zeigt die **Zauberleiste** jetzt direkt die konkrete fehlende Ressource (z. B. `Harz`, `Kraut`, `MP` statt nur `!`) sowie genaue Meldungen beim Wirken.
- **0.63.1** hat 504 automatisierte Tests bestanden (inkl. neuem 3D-Kreaturen-Fallthrough-Test in `tests/graphics.test.js`): Behebt den `else`-Fallthrough in `client/creatures.js`, durch den 15 Monster (*Schattenritter, Dunkelelfen, Aschenkultist, Riffhai, Seeschlange, Moorkrokodil, Kristallkoloss, Astralweber, Frostmammut, Moorhydra, Steppenmantikor, Obsidiankoloss, Erzlich*) zusätzlich die orangefarbene Schleim-Geometrie erhielten, rendert den Bestiarium-Atlas (`client/art/wesen.webp`) komplett neu und zeigt im **Handwerk (`C`)** in allen Kategorie-Tabs wieder dauerhaft die trainierte Fertigkeit samt Nachkomma-Fortschritt je Rezept an.
- **0.63.0** hat 503 automatisierte Tests bestanden (inkl. neuem Reittier-Flusssprung-Test in `tests/heights.test.js` sowie Lauf-, Galopp- & Pferdesprung-Animations-Test in `tests/graphics.test.js`): Reittiere können jetzt springen und im Galopp über Flüsse setzen ohne abzusteigen (höhere Flugkurve, aufbäumende/abfangende 3D-Sprungpose), Figuren haben eine echte **Renn-Animation** (Vorlage, 95°-Armschwung, höherer Kniehub & Flugphase statt schnellem Gehen), Pferde wechseln fließend von **Trab zu echtem Galopp** (Wipp-Rücken, gepaarte Vorder-/Hinterbeine, wehender Schweif, leichter Vorwärtssitz), und das **Handwerk (`C`)** nutzt dieselben Kategorie-Tabs (*Schmied, Schreinerei, Alchemie, Kochen, Schneiderei, Bogenbau, Feinwerk, Inschriften*) samt *Herstellbar / Freigeschaltet*-Filter.
- **0.62.0** hat 501 automatisierte Tests bestanden (inkl. Bestiarium-Atlas-Prüfung für alle 46 Wesen, Zauberbuch-Kategorie-Tabs & aufklappbaren Erklärungen sowie STT-Worker-Prüfung ohne fehlerhaften Akustik-Cache): nahtlos zoom- & verschiebbare Weltkarte (Mausrad, Ziehen, 2-Finger-Pinch, `+`/`−`/`◎`/`⟲`) mit direkt anklickbaren Städten samt Reiserunen-Bestätigung und kompakter 3-Tab-Seitenleiste, vereinheitlichte Kapitel-Tabs & aufklappbare Details in Fertigkeiten (`K`), Zauberbuch (`B`) und Einstellungen (`O`), iPad-Fix für die Zauberleiste rechts (kein Überstehen von `Ordnen`, kein Abschneiden unten, einklappbare Gruppen & Touch-Scroll), neu gerenderter 46-Wesen-Bestiarium-Atlas (`wesen.webp`, 6×8-Raster), STT-Fix gegen falsche Cache-Treffer (*„Fackel an“* statt *„Bye and“* / *„Hallo Ida“*) sowie korrigierte `PUBLIC_URL` für `https://eichenwacht.klue.de/sitemap.xml`.
- **0.61.0** hat 499 automatisierte Tests bestanden (inkl. neuem **Taschenspielertricks**-Test in `tests/activities.test.js`: Diebeskunst lässt sich jetzt jederzeit außerhalb des Kampfs ohne PvP, Beute, Karma- oder Kopfgeldverlust mit 4 s Abklingzeit üben – über `K → Fertigkeiten`, das `Skills`-Menü, Schnelltasten/Hotbar sowie per Spracheingabe).
- **0.60.0** hat 498 automatisierte Tests bestanden (inkl. neuem Balance- & Exploit-Test in `tests/social_economy.test.js`: Essen nur außerhalb des Kampfs mit 15 s Pause, 12 s Abklingzeit für Verbände sowie Mond- & Ausdauertränke, kein Händler-Verkauf von Feuerherzen, Trennung von *Laternenlicht* und Fackel-Restdauer `torchLeft`, sanfter `×3`-Deckel bei Handwerks-Boni & 5er-Pfeilbündel).
- **0.59.0** hat 497 automatisierte Tests bestanden (inkl. neuem Reiserunen- & Pergament-Test in `tests/social_economy.test.js`: Pergament ab Inschriftenkunde 0, Reiserunen ab 25 mit `single: true`, Sperre für unentdeckte Städte, automatische Entdeckung beim Betreten sowie 25-Minuten-Abklingzeit).
- **0.58.0** hat 496 automatisierte Tests bestanden (inkl. zweier neuer Tests in `tests/social_economy.test.js` für realistische 25–40 % Händler-Margen, angehobene Rohstoffpreise, echte Lagerbestände pro Marktstand/Laden mit zeitlicher Nachlieferung & rotierenden Mangelwaren, Bäcker-Grundvorrat sowie Mehrfach-Kaufen `×1/×5/×10` und Mehrfach-Verkaufen `×1/×5/Alle`).
- **0.57.1** behebt die HUD-Überlagerung zwischen `#quest-tracker` und `#world-event` (`#hud:has(#world-event:not([hidden])) #quest-tracker` + DOM-Reihenfolge in `client/index.html`) – alle 494 Tests bestanden.
- **0.57.0** hat 494 automatisierte Tests bestanden (inkl. aktualisierter Gefahrenstufen-Prüfung in `tests/frontier.test.js` und neuem Lautsprecher-Schutz-, Rauschboden- & Push-to-Talk-Test in `tests/speech.test.js`).
- **0.56.0** hat 493 automatisierte Tests bestanden (inkl. erweitertem Sprachsteuerungs-Test in `tests/speech.test.js` für alle 85 Handwerks-/Brau-/Koch-/Schmiede-Rezepte, Elixiere, Sammel-/Angel-/Zähm-Fertigkeiten, Waffenwechsel, Menüs, erweitertes Whisper-Vokabular in `server/stt/worker.py` und Worttrennungs-Toleranz wie *„Heil trankbrauen“*).
- **0.55.0** hat 492 automatisierte Tests bestanden (inkl. Ökologie-Test in `tests/landscape.test.js`, Dunkelheits-Kampftest in `tests/tactical_combat.test.js`, Minimap-Himmelsrichtungen N/O/S/W sowie Fix für das `#quest-done[hidden]`-Banner nach Auftragsabgabe).
- **0.54.0** hat 490 automatisierte Tests bestanden (inkl. zweier neuer Tests in `tests/quest_tracker.test.js` für 8-Wege-Kompasspfeil, Auftrags-Sortierung mit Vorrang für erfüllte Aufträge, Anzeigelimit mit Überlaufhinweis sowie einklappbarem HUD-Markup).
- **0.53.0** vereinheitlicht Domain, GitHub-Repository und Web-App-Icons auf **Eichenwacht** (`https://eichenwacht.klue.de/` mit dauerhafter `301`-Weiterleitung von `https://eisenwacht.klue.de/`, `github.com/lweberru/eichenwacht`, `client/art/eichenwacht-*.png`, OpenTofu-Variable `redirect_domain` + Multi-Domain-Let's-Encrypt-Zertifikat) – alle 488 automatisierten Tests bestanden.
- **0.52.2** hat 488 automatisierte Tests bestanden (inkl. Bestiarium-Netzwerktest in `tests/elements_affinity.test.js`: alle 46 Arten sind über 9 überlappende Wissensgebiete auf die 19 Bewohner und KI-Abenteurer verteilt, kein NPC kennt alle Kreaturen, jede Kreatur hat mindestens 2 kundige Ansprechpartner, und bei unbekannten Monstern verweisen NPCs konkret an die passenden Bewohner anderer Orte).
- **0.52.1** hat 487 automatisierte Tests bestanden (inkl. neuem Mikrofon-Fallback- & `audioSession`-Test in `tests/speech.test.js` – schaltet WebKit/iPad/Safari `navigator.audioSession` beim Unmute auf `play-and-record`, legt den `AudioContext` synchron in der Nutzer-Geste an, fällt bei restriktiven Mikrofonen automatisch auf `{ audio: true }` zurück und fängt übergroße Static-File-Anfragen `ENAMETOOLONG` in `server/main.js` sicher als 404 ab).
- **0.52.0** hat 486 automatisierte Tests bestanden (inkl. Handbuchprüfung, Kampfsimulation und drei neuer Testgruppen in `tests/elements_affinity.test.js` für alle vier Elemente Feuer/Eis/Erde/Luft, symmetrische Waffen-/Zauber-Multiplikatoren, die Statuseffekte Brennen/Verlangsamung/Bluten/Windstoß sowie Bestiarium- und KI-Wissensanzeige).
- **0.51.0** hat 483 automatisierte Tests bestanden (inkl. Handbuchprüfung und drei neuer Testgruppen in `tests/encounters_knowledge_recovery.test.js` für Monster-Schwärme, mittlere Gruppen, alle 5 neuen Großwesen samt 3D-Animation & Telegraphen, kombinierte Anführer+Gefolge-Rudel, `lookupHandbook`-Spielwissen für NPCs & KI-Abenteurer sowie In-Game-Wiederherstellungscode-Erstellung für Bestandskonten).
- **0.50.0** hat 480 automatisierte Tests bestanden (inkl. neuem Weltrand-Test in `tests/landscape.test.js` für das unpassierbare West-/Nord-Hochgebirge, die Küstenklippen, den nahtlosen Relief-Übergang und das 3D-Rand-Panorama aus Ozean & Alpengipfeln).
- **0.49.1** hat 479 automatisierte Tests bestanden (inkl. neuem Synthese-Test in `tests/audio.test.js` für alle 12 neuen Kampf- & Telegraphen-Soundeffekte: 4 Monster-Auflade-Sounds `windup-charge`/`cleave`/`slam`/`cast`, 4 wuchtige Einschlag-Sounds `impact-*`, Ausweich-Konter-Klang `dodge`, Unterbrechen-Bruch `interrupt`, Konter-Treffer-Akzent `counter`, Schild-Abpraller `shield-block` sowie extra Stahl-/Schild-Ebenen für *Wuchthieb* und *Klingenwall*).
- **0.49.0** hat 478 automatisierte Tests bestanden (inkl. Handbuchprüfung, `tools/magic-balance.mjs` und voller PvP-/PvE-Kampfsimulation `tools/gear-balance.mjs`). Drei neue Testgruppen in `tests/tactical_combat.test.js` prüfen Monster-Größenklassen (kleine Monster ohne Telegraphen, echte Dungeon-Bosse `colossus`/`astralLord`, `windup`-Snapshot), Kegel-/Linien-Trefferprüfung (`zoneHits`), Ansturm-Bewegung, 3-s-Konterfenster beim Ausweichen, aktives Unterbrechen normaler Monster (und Boss-Resistenz) sowie die klare Überlegenheit echter Zauber über den Stab-Grundangriff im PvE.
- **0.48.0** hat 475 automatisierte Tests bestanden (inkl. Handbuchprüfung und voller PvP-/PvE-Kampfsimulation). Zwei neue Tests in `tests/blade_balance.test.js` prüfen den 4,6-m-Ausfallschritt von **Wuchthieb**, das Aufheben und Halbieren von Verlangsamungen durch **Klingenwall** sowie den Geschoss-Schildschutz (−15 % im PvE, −4 % im PvP ausschließlich mit Nahkampfwaffe + Schild).
- **0.47.0** hat 473 automatisierte Tests bestanden (inkl. Handbuchprüfung). Drei neue Testgruppen in `tests/craft_boss_path.test.js` prüfen signierte Meisterstücke (ab Rang 25, Weitergabe im Handel), alle vier Elementar-Runen (`ember`, `frost`, `ward`, `focus` über Inschriftenkunde/Alchemie ab Rang 15 inkl. Schadens-, Schutz- und Mana-Wirkung), das verbesserte seitliche Umflanken von Nahkampf-Gegnern sowie die klar angekündigten 2-Wellen-Boss-Phasen bei 65 % und 30 % Leben für Weltbosse, Kristallkoloss und Astralweber.

- **0.46.0** hat 470 automatisierte Tests bestanden (inkl. Handbuchprüfung). Drei neue Testgruppen in `tests/onboarding_memory.test.js` prüfen die automatische Einblendung des 5-Minuten-Startpfads für neue und kaum fortgeschrittene Figuren (bei automatischer Ausblendung für Veteranen), einmalige Belohnungsabholung, dauerhaftes Wegklicken, Auslösung durch echte Spielaktionen (Mira, Sammeln, Kampf, Zauber, Dungeon-Portal) sowie das persistente Erinnerungsgedächtnis (`server/memories.js`) inkl. Prompt-Einbindung, Neustart-Persistenz und sauberem Löschen bei „Vergessen“.

- **0.45.0** hat 467 automatisierte Tests bestanden (inkl. Handbuchprüfung). Vier neue Testgruppen in `tests/social_economy.test.js` prüfen den atomaren Spielertausch (inkl. Relikt-Schutz, Bestätigungs-Reset bei Angebotsänderung und automatischem Abbruch bei Entfernung/Trennung), privates Flüstern (`/w`, `/f`, `/r` ohne Leck in Weltchat oder Spielstand) sowie die gemeinsame Gildentruhe & Gildenkasse (Gildenhaus-Zwang, Rangrechte 1 vs. 2, Buchungsprotokoll und Rückerstattung bei Auflösung).

- **0.44.0** hat 463 automatisierte Tests bestanden (inkl. Handbuchprüfung). Drei neue Testgruppen in `tests/security_backup.test.js` prüfen den einmaligen Wiederherstellungscode bei Registrierung, Code-Rotation, Passwort-Reset ohne E-Mail-Zwang, Registrierungs-Rate-Limit pro IP, Chat-Spam-/Duplikatschutz, Admin-Stummschaltung (`mute`/`unmute`) sowie das verschlüsselte Offsite-Backup (`server/backup-s3.mjs`: AES-256-GCM + gzip Round-Trip, Manipulationserkennung, S3-SigV4-Signatur und 14-Tage-Rotation).

- **0.43.2** hat 460 automatisierte Tests bestanden (inkl. Handbuchprüfung). Ersetzt das Startseiten-Video durch einen bildgenau in **exakt 1,00× Echtzeit bei 24 FPS** aufgenommenen Action-Trailer (`client/art/vorschau.webm` 3,1 MB VP9 & `client/art/vorschau.mp4` 3,6 MB H.264, 960×540, 15 s, stumm) mit vier nahtlosen Spielszenen (Schwertkampf & Wirbel im Orklager Dornenwacht, Glutdrache & Eiswyvern im Elementarmagie-Feuerwerk mit Feuerwand/Eissturm/Windwirbel/Sternenfall, Galopp im Sattel durch Lichtfurt am Mondbrunnen vorbei sowie Dungeon-Kampf in der Smaragdkaverne mit Eisfläche & Feuerring) und ergänzt auf der Homepage eine prominente Highlight-Sektion **„Sprich mit der Welt – Stimme & KI in beide Richtungen“** aus Spielersicht (Zauber auf Zuruf, freie Gespräche mit allen 19 Bewohnern und eigenständige KI-Abenteurer mit eigener Geschichte und Stimme).

- **0.43.1** hat 460 automatisierte Tests bestanden (inkl. Handbuchprüfung). Ersetzt das Startseiten-Vorschauvideo durch einen neu aufgenommenen, flüssigen 18-FPS-Action-Trailer (`client/art/vorschau.webm` 2,2 MB & `client/art/vorschau.mp4` 3,3 MB, stumm) mit vier geschnittenen Spielszenen (Schwertkampf gegen Orks in Dornenwacht, Drachenkampf gegen Glutdrache & Eiswyvern im Bernsteinhain, Lichtfurt sowie Dungeon-Kampf gegen Eisengolem & Skelette in der Smaragdkaverne) und bereinigt den öffentlichen Impressums-Fallback in `server/pages.js` (ohne technische Konfigurationshinweise).

- **0.43.0** hat 460 automatisierte Tests bestanden (inkl. Handbuchprüfung). Vier neue Testgruppen in `tests/homepage.test.js` sowie aktualisierte Prüfungen in `tests/network.test.js` decken die neue spielerorientierte Startseite unter `/` (ohne Spiel-/Audio-Skripte), die ausgelagerte Spiel- und Anmelde-Unterseite `/spielen` (inkl. 308-Weiterleitung von `/spielen/` und PWA-`start_url`), das Benutzerhandbuch `/handbuch`, deutsche Rechtsseiten (`/impressum` mit sicher escapten `IMPRESSUM_*`-Umgebungsvariablen, `/datenschutz`), SEO-Endpunkte (`/robots.txt`, `/sitemap.xml`, `VideoGame`-JSON-LD), HTTP-Range-Streaming (`206 Partial Content`) für `/art/vorschau.webm` und `/art/vorschau.mp4` sowie das zentrale Spielserver-Verzeichnis (`/api/servers` & Heartbeat `/api/servers/heartbeat` mit URL-/Same-Origin-/Token-Schutz, TTL-Ablauf und ausgehendem Heartbeat-Reporter) ab. Eine lokale Chromium-Prüfung (Desktop 1440×900 & Mobil 390×844) bestätigte Darstellung, stumme Videowiedergabe, Live-Serverliste, Handbuch und den Login auf `/spielen` mit 0 Konsolen- oder HTTP-Fehlern.

- **0.42.1** hat 456 automatisierte Tests bestanden (inkl. Handbuchprüfung). Ergänzt einen einmaligen Vorstellungsdialog beim ersten Spielstart, über den neue Spieler die Freihand-Spracheingabe kennenlernen und direkt aktivieren können, sowie die Sprachbefehle *„Schlafen“*, *„Rasten“*, *„Ausloggen“* und *„Abmelden“* (mit regulärer Stadt-/Lagerfeuer-Prüfung).

- **0.42.0** hat 455 automatisierte Tests bestanden (inkl. Handbuchprüfung). Normale NPCs (alle 19 Bewohner) reagieren nun auf direkte Ansprache (*„Hallo Tilda“* bis 6 m), halten ein privates Sprachgespräch außerhalb des Weltchats mit sichtbarem Banner, erkennen Zustimmung (*„übernehm ich“*, *„mach ich“*), Abgabe, Abbruch, Markt, Auftragsreihen und Abschied (*„Tschüss“*, *„Auf Wiedersehen“*) per KI (mit serverseitiger Regelprüfung und Regel-Fallback) und schließen automatisch beim Weglaufen oder im Kampf. `Absteigen`/`Abstieg` werden zuverlässig erkannt, und `server/stt/worker.py` ergänzt Stille-Trimming, verkürzte Kurz-Dekodierung sowie einen privaten Session-Kurzbefehl-Cache (Log-Mel + Band-DTW im RAM) für wiederholte Zauber.

- **0.41.0** hat 454 automatisierte Tests bestanden (inkl. Handbuchprüfung). Die Spracheingabe (STT) wurde komplett auf browserunabhängige **Client-VAD (Pegelerkennung, Live-Pegelbalken, einstellbare Sprachschwelle, 300 ms Vorlauf, 450 ms Stille-Ende, 🎙 als echter Mute-/Unmute-Schalter)** plus lokales **faster-whisper (`small`, `int8`, Deutsch)** auf der Spiel-VM umgestellt (`server/stt/`, `server/stt.js`, `client/stt.js`). Neue Tests prüfen 48→16-kHz-Resampling, Pegelerkennung, Echo-Block, Track-Freigabe beim Stummschalten sowie serverseitige Validierung und Limits ohne Festplattenspeicherung.

- **0.40.0** hat 454 automatisierte Tests bestanden (inkl. Handbuchprüfung). Vier neue Testgruppen in `tests/magic_instances.test.js` prüfen die neue 3-Kategorien-Zauberleiste (2 × 3 je Bereich, max. 16 Sprüche gesamt, Hinzufügen/Entfernen/Ersetzen und Kampf-Sperre), **Laternenlicht** (180 s), **Teamportal** (90 s inkl. Dungeon-Instanz-Reise und Kampf-Sperre), **Lebensstrom** (20 s / 3 s Abklingzeit), **Mondschutz** auf Teammitglieder, Nahplatzierung freier Flächenzauber direkt vor der Figur, die Trennung zwischen Gruppen- (Team + Gilde) und Einzelzaubern (nur Team), instanziierte Team-Dungeons samt Truhen- und Sicht-Isolation sowie den Safari-/iPadOS-sicheren Einzelaufnahme-Modus der Spracheingabe (STT) mit Interim-Commit bei `onend` ohne Endlos-Restart.

- **0.39.0** hat 450 automatisierte Tests bestanden (inkl. Handbuchprüfung). Fünf neue Testgruppen in `tests/overhaul.test.js` sowie erweiterte Bestandsprüfungen decken die komplexeren Layouts, Heilquellen/Schreine, Inschriften, Säulen und überarbeiteten 3D-Eingänge von Aschengruft und Eisenschlund, die beiden neuen nicht-klassischen Dungeons (**Smaragdkaverne** mit **Kristallkoloss** und **Sternenriss** mit **Astralweber** samt `labyrinthVersion: 2`-Migration), acht neue Oberflächen-Landmarken mit rotierenden Einzelaufträgen und zwei neuen Auftragsreihen (**Kristall und Sternenlicht**, **Schatten über den Bastionen**), drei feindliche Bastionen (**Nebelfeste**, **Nachtschatten** ohne nutzbare Läden, **Aschenzirkel** samt `bastionVersion: 1`-Migration), uneingeschränkte Weltboss-Kämpfe für Solo-Spieler und überlebende Teammitglieder sowie die Neugewichtung positiver und neuer negativer Karma-Handlungen ab. Der Bestiarium-Atlas (`client/art/wesen.webp`) wurde mit allen 41 3D-Modellen neu gerendert; ein Probelauf mit einer Sicherung des Live-Spielstands bestätigte die saubere Übernahme aller Konten, Figuren, Häuser, Boote und Spawns.

- **0.38.3** hat 441 automatisierte Tests bestanden (inkl. Handbuchprüfung). Neue Tests decken private Session-TTS mit fester deutscher Stimme für KI-Abenteurer (ohne Festplattencache), lokales Mithören innerhalb von 12 m Sichtweite (bei strengem Ausschluss entfernter Chatnachrichten), freie KI-Entscheidungen über Bitten samt Server-Prüfung erlaubter Aktionen, die Spracherkennung für alle 23 Zauber, aktiven Fertigkeiten, Manöver und Aktionen sowie das optionale STT-Modul mit Frühauslösung, Deduplizierung und Echo-Schutz ab. Anzahl und Größe der animierten Fische wurden halbiert.

- **0.38.2** hat 438 automatisierte Tests bestanden (inkl. Handbuchprüfung). Das Wasserwegenetz verbindet alle großen Seen über Nebenflüsse und Nebenflussbrücken schiffbar mit dem Hauptfluss sowie dem Ost- und Südmeer (mit verbreiterter Hauptflussmündung), die Landschafts- und Kartenbilder (`land.webp`, `water.png`, `outlands.webp`, `karte.webp`) wurden neu erzeugt, und eigene Boote erhalten auf Weltkarte und Minikarte ein anklickbares Segelboot-Symbol samt gestrichelter Navigationslinie und Richtungsanzeige.

- **0.38.1** hat 437 automatisierte Tests bestanden (inkl. Handbuchprüfung). Figuren sitzen im privaten Boot nun mit angewinkelten Beinen ohne Laufbewegung (Fernkampfwaffe/Stab bleibt sichtbar), animierte Fische schwimmen sichtbar an der Wasseroberfläche mit Wasserringen und gelegentlichen Sprüngen in Flüssen, Seen und im Meer, und Riffhai, Seeschlange sowie Moorkrokodil bevölkern über eine einmalige Migration (`waterFaunaVersion: 2`) sowohl Seen (inkl. Spiegelsee, Drachensee, Blausee, Korallenweiher, Glasfjord, Nachtspiegel, Schilfmeer, Wolfsträne, Silberauge) als auch Küste und Meer ab Gefahr 2.

- **0.38.0** hat 437 automatisierte Tests bestanden (inkl. Handbuchprüfung). Acht neue Tests in `tests/seafaring.test.js` prüfen das Limit von zwei Häusern mit Prozentanzeige und sicherem Abriss (inkl. Gildenstein-Einlagerung), drei private Bootgrößen mit Limit von zwei, Segelfarben/-mustern, langsamem Verfall, Holzreparatur, Team-Mitfahrt, Brückendurchfahrt, Brand/Löschen und Schutz geparkter Boote, Kampfregeln auf Booten und beim Schwimmen, Lebenspunkte im PvP-Snapshot, Wasserfauna/Amphibien samt Geländegrenzen und Gegenwehr, die 60-Sekunden-Sprengfalle mit maximal drei aktiven Fallen sowie den neuen Standort des Orklagers Dornenwacht (24 / 116) samt einmaliger Spawn-Migration. Der Bestiarium-Atlas (`client/art/wesen.webp`) wurde mit allen 34 3D-Modellen neu gerendert. Eine lokale Chromium-Prüfung mit zwei Spielern bestätigte sichtbare Lebensbalken, Haus-/Boot-UI, Bestiarium und 0 Konsolenfehler. Ein physisches iPad wurde noch nicht getestet.

- **Projektübergabe vom 19. Dezember 2026** · Das lokale Briefing wurde im Git-Checkout, im Archiv ohne Git und mit abweichenden Versionsständen geprüft. In einer getrennten Kopie ohne private Konfiguration bestanden alle 429 Spieltests sowie der lokale Start mit Speichern beim Beenden. Die Spielversion bleibt 0.37.2.

- **0.37.2** hat 429 automatisierte Tests bestanden. Neun neue Fälle prüfen unter anderem Verlust und Erhalt von Rängen, wertvolles Gepäck, Wiederanmeldung, Bewachung, Plünderung, Rückgabe durch Verbündete und erneuten Tod bei der Bergung. Eine zusätzliche lokale Simulation erreichte an 24 von 24 begehbaren, unbewachten Todesorten mit höchstens 95 m Luftlinie den eigenen Beutel binnen zwei Spielminuten. Das ist keine Erfolgsquote für Kämpfe auf dem Live-Server.

- **0.37.1** hat 420 automatisierte Tests bestanden. Dazu gehören die Rechte für Entwürfe, vollständige Neigungen, Zielwahl, Gruppenbildung, Weltbossschutz, private Gespräche, veraltete Antworten, Waffenwechsel und Beschaffung mit und ohne Gold. Das KI-Menü wurde in Chromium und WebKit mit einer aufgezeichneten Modellantwort und simulierten Fehlern geprüft. Separate Anfragen an das eingerichtete Sprachmodell prüften erfundene Biografien, Zielwahl und Gespräch. Eine lokale Simulation mit sechs KI-Figuren erprobte die Reaktion auf eine Orkbande und einen Weltboss. Ein längerer Gruppeneinsatz mit menschlichen Spielern steht noch aus.

- **0.37.0** hat 405 automatisierte Tests bestanden. Neue Fälle umfassen verlorene Berührungen, fehlendes Zoomende, Grafik, Ernte, Vieh, Festnahme, Berechtigungen, Zeitpläne, Modellgrenzen, Teams, PvP und einen vollständig gespielten Nebenauftrag. Chromium und WebKit wurden lokal mit Touchkonfiguration geprüft. Fehlende Zoomereignisse und veraltete Maßstäbe wurden simuliert. Sechs Testfiguren absolvierten in 650 simulierten Sekunden jeweils mindestens einen Auftrag. Das konfigurierte Sprachmodell lieferte für ein erfundenes Profil ein gültiges Sammelziel. Ein echter iPad-Langzeittest und ein Lasttest mit KI stehen aus.

- **0.36.0** hat 390 automatisierte Tests bestanden. Darunter sind die Zuordnung aller 25 aktiven Fertigkeiten und 89 Rezepte, die 39 neuen Bewegungen aus beiden Perspektiven, das Wiederherstellen von Waffen und Schild, die Sichtbarkeit im Mehrspielermodus, Feuermachen mit und ohne Erfolg und die Reaktion des Begleiters. Chromium und WebKit zeigten in einer isolierten Spielwelt die Laute, Gesang eines zweiten Spielers, Füttern, Spurensuche, Vermessen, Backen und Runenschreiben. Die stumme MP4-Vorschau zeigt neun Abläufe mit den Spielmodellen in einer separaten Szene. Ein physisches iPad wurde nicht geprüft.

- **0.35.0** hat 383 automatisierte Tests bestanden. Darunter sind Übungen für alle 47 Fertigkeiten, die Rückkehrfrist, sichere Duellkopien in beiden Modi, geschütztes Inventar, Tierfortschritt, Jagdaufträge und Kartenalterung. Isolierte Browserdurchläufe in Chromium und WebKit prüften Skills, Instrumentenwahl, Begleiter, Karte, Abklinganzeige und ein Duell mit zwei Personen. Bei 390, 844 und 1440 Pixeln Breite überlagerten sich die geprüften Bedienelemente nicht. Kein Test auf einem physischen iPad.

- **0.34.0** hat 368 automatisierte Tests bestanden. Alle 10.000 Ergebnisse jeder der 23 Beutetabellen wurden einzeln geprüft. Die neuen Tests decken unter anderem Teambeute, private Meldungen, alle acht Weltbosse mit ihren Ringen sowie die einmalige Wahl der Königsgabe für neue und ältere Spielstände ab. In Chromium und WebKit wurden Fundanzeigen, Bannerfolge, Beuteübersicht, Ringdetails und die Wahl der Königsgabe auf einer lokalen Testwelt geprüft. Der Test auf einem physischen iPad steht aus.
- **0.33.0** hat 360 automatisierte Tests bestanden. Neun neue Tests prüfen unter anderem die Übernahme älterer Figuren, gemeinsame Rangvoraussetzungen, Waffenwechsel, Übungswaffen, Ausrüstungsverlust, Verfügbarkeit, Setboni und Werteobergrenzen. Chromium und WebKit wurden mit lokalen Figuren geprüft, einschließlich Ablegen, gesperrtem Helm, Ziehen der Armbrust, Kleidung und Wechseln über die drei Leistenplätze. Geprüfte Breiten von 320 bis 1.440 Pixeln. Ein echtes iPad steht noch aus.
- **0.32.1** hat 351 automatisierte Tests bestanden. Dazu zählen Achsenwechsel und diagonales Wischen bei gehaltenem Steuerknüppel sowie der getrennte Zweifingerzoom. In Chromium und WebKit wurden in einer lokalen Spielwelt bei sechs Fenstergrößen die Trefferflächen geprüft und bei 1024 × 768 alle fünf Aktionen per simuliertem Touch ausgelöst. Bei voller Größe zeigte die pixelweise Prüfung in beiden Browsern keine Lücke zwischen den Tasten.
- **0.32.0** hat 350 automatisierte Tests bestanden. Darunter sind die neuen Schadenswerte, Mana beim Einschlag und Fehlschuss, die Abwehrgrenze, Selbst- und Teamheilung, flächige Treffer und bewegliche Testfiguren. Chromium und WebKit haben die echten Reichweitenmeldungen und die Werte im Zauberbuch in der lokalen Testwelt angezeigt. Die Prüfung umfasst offenen und gefalteten Chat, Desktop sowie simulierte Touch-Ansichten in Hoch- und Querformat. Ein Test auf einem physischen iPad steht aus.

- **0.31.2** hat 345 automatisierte Tests bestanden. Chromium und WebKit wechselten in der lokalen Testwelt von der Schutzzone durch alle vier Gefahrenstufen und zurück. Die Gebietsanzeige wechselte ohne Lagerhinweis. Die Rückfrage beim Abmelden in der Wildnis blieb erhalten. Je 450 isolierte Messungen mit den aktuellen Kampfregeln und einer Versuchsvariante lieferten bei Wiederholung dieselben Werte.

- **0.31.1** hat 345 automatisierte Tests bestanden. Bei vollem Leben werden Heilzauber zum normalen Preis ausgelöst, ohne über das Maximum zu heilen. In Chromium und WebKit wirkte eine Testfigur Lebensstrom auf ein gesundes Teammitglied mit 350 Leben. Nach 2,3 Sekunden und einem Treffer für 150 Schaden erreichte es mit den verbleibenden acht Heilungen 280 Leben.

- **0.31.0** hat 343 automatisierte Tests bestanden. Neue Prüfungen decken Suchrechte, Umlaute, offene Einladungen, Zielwahl, Heilgrenze, zu spät ausgeführte Spielschritte, doppelte Zauber, Tod, Neustart und das unabhängige Ende der Effekte ab. In lokalen Testwelten mit Chromium und WebKit wurden Namensvorschläge, Einladungen und die drei gleichzeitig aktiven Zauber geprüft. Eine verletzte Testfigur erhielt in zehn Sekunden 100 Leben. Die Effekte verschwanden einzeln beim Ablauf.

- **0.30.0** hat 335 automatisierte Tests bestanden. Geprüft sind unter anderem die Umstellung laufender Jagden, PvP-Schaden, ein vollständiger Wetter- und Tageszyklus, alle Schutzpunkte, beide Todesoptionen, die Wiederanmeldung und die Schwimmbewegung. Chromium zeigte in einer lokalen Testszene alle sieben Begleiter im Fluss, am Ufer, auf Eis und auf einer Brücke. Zwei Tastendrücke auf V sendeten jeweils einen Reitbefehl. Die 100 Duelle gegen den beweglichen Bogen auf Rang 100 ließen sich mit identischen Ergebnissen wiederholen. Die neuen Bewegungen wurden noch auf keinem echten iPad geprüft.

- **Kampfsimulation vom 18. Dezember 2026** · 325 automatisierte Tests bestanden. Vier zusätzliche Tests prüfen Seitenwechsel, Wiederholbarkeit, Heilung und Verbrauch, Bossschutz und die Behandlung von Zeitlimits. Je zwei Kämpfe aus jeder Begegnung sowie alle 100 Versuche eines Duells und eines Bosskampfs wurden mit denselben Zufallswerten wiederholt. Die Ergebnisse stimmten überein. Das Werkzeug läuft getrennt vom Spielbetrieb.

- **0.29.0** hat 321 automatisierte Tests bestanden. Geprüft sind alle 76 Grundwertränge, die einmalige Umrechnung einschließlich gefallener Figuren und unterbrochener Admin-Tests, Erholung im Kampf und in Ruhe, Tränke, Heilung bei unterschiedlichen Lebensbalken sowie die Wirkung von Waffen, Zaubern und Feldern. In Chromium und WebKit wurden mit einer Testfigur die Anzeigen unter K, I und B, die Admin-Grenzen, der Wechsel zu Rang 100 und die Rückkehr zu den ursprünglichen Werten geprüft. Der Test für den Waldüberfall setzt einen Angreifer mit freier Sicht voraus. 350 zufällig gewählte Anmarschwege wurden zusätzlich auf die Reaktion nach einem Treffer geprüft. Tests mit echten Spielergruppen stehen aus.

- **0.28.0** hat 312 automatisierte Tests bestanden. Darunter sind die Belegung und Speicherung der Leisten, Suche und Sortierung im Rucksack, der Platz für Questtexte bei verschobenem Menü und der Verlauf der Waffenbewegungen.
- In lokalen Spielwelten mit Chromium und WebKit wurden Rucksack, Waffenwechsel, Ziehen und Ablegen, Reihenfolge und Auslösen der Sprüche sowie das Verschieben und Zurücksetzen des Menüs geprüft. Die acht Standardangriffe wurden in beiden Perspektiven mit Chromium dargestellt. Layoutprüfungen in 15 Fenstergrößen mit und ohne Stab ergaben in beiden Browsern keine Kollision der Questtexte und Meldungen mit dem Menü. Ein Test am physischen iPad steht aus.

- **0.27.2** hat 302 automatisierte Tests bestanden. Geprüft wurden unter anderem der Trefferzeitpunkt bei Schüssen zwischen zwei Server-Takten, Zielwechsel, Kosten und Nebel im Testprofil, private Befehlslisten, Möbelpositionen, Steuerkreis, Kartenmarkierungen und Raumwechsel im Team.
- In einer eigenen Spielwelt wurden in Chromium und WebKit mit zwei Figuren die Suche über 243 Meter, das Verlassen des Teams und der Heimweg über 329 Meter geprüft. Weitere Durchläufe prüften Befehlslisten, Testprofil, Bau, Einrichtung und Anpassung der Touchsteuerung. Die Touchprüfung erfolgte ohne physisches iPad.

- **0.27.1** hat 286 automatisierte Tests bestanden. Alle 24 feindlichen Arten wechseln nach einem Treffer das Ziel. Weitere Tests prüfen Champions und Bosse, Rückzug, Tarnung, Straßen, Brandstifter, Gegenfeuer, Heilprioritäten und den Weg um die Scheune.
- In einer lokalen Simulation am Sonnenhof erreichten einzelne Angreifer in 1.899 von 1.899 Fällen den Nahkampf. Mit vollständigen Wellen erreichte in 1.470 von 1.470 Fällen mindestens ein Ork die feststehende Testfigur. In 124 Fällen kam der getroffene Ork selbst nicht bis in die erste Reihe. Die Figur blieb für die Wegprüfung am Leben. Das ist keine Messung der Siegeschancen.

- **0.27.0** hat 275 automatisierte Tests bestanden. Zwei Konten prüfen den Zugriff auf fremde Figuren, die Trennung von Befehlen und öffentlichen Nachrichten sowie den Entzug der Rolle im laufenden Spiel. Weitere Tests decken die Rückkehr aus dem Testprofil bei Tod, Abmeldung und Neustart ab. Die benannten Teleportziele wurden auf freie Landepunkte geprüft.
- In einer eigenen Testwelt wurden mit Chromium und WebKit Anmeldung, Figurenauswahl, Adminfenster, Zauber, Ausrüstung, Teleport, Testprofil, Sprint, Sprung, beide Tastenbelegungen und das Verschieben von Auftragsbuch und Minimap geprüft. In Chromium wurde der Desktop-App-Modus simuliert und der Wechsel ins Vollbild beim Spielen geprüft. Die Fenstergrößen umfassten 1200 × 1268, 3440 × 1352 und 390 × 844. Die Prüfung erfolgte ohne physischen Mac.

- **0.26.2** hat 266 automatisierte Tests bestanden. In Chromium und WebKit wurden Drehen und Neigen im Stand, der Wechsel in die Ich-Perspektive, Kurven mit W und →, das Anhalten beim Fensterwechsel und die Cursorbewegung im Chat geprüft. Die Kamerasteuerung wurde bei 30, 60 und 120 Bildern pro Sekunde sowie mit kurzen und gegenläufigen Tastendrücken getestet.

- **0.26.1** hat 264 automatisierte Tests bestanden. In der Testwelt meldete der bisherige Client trotz Klick bei Nele keinen Abschluss. In Chromium mit Maus und WebKit mit Touch wechselte „Ein Floß für den Hafen“ nach der Korrektur zu „Das Schweigen der Hüterin“. Ein Bausatz wurde abgezogen, 80 Gold und drei Verbände wurden einmal gutgeschrieben. Geprüft wurden auch die Entfernungsanzeige, beide Wege bei Mira und die Zielwahl an Post und Hafen.

- **0.26.0** hat 262 automatisierte Tests bestanden. Darunter sind unregelmäßige 20-Hz-Positionsdaten bei simulierten 60 und 120 Bildern pro Sekunde, Richtungswechsel, Unterbrechungen, Fußkontakt, Gelenke und einmalige Rückkehr nach einer Aktualisierung. In Chromium und WebKit wurden die Tastenwinkel und Abstände in acht Bildschirmgrößen von 320 × 568 bis 1180 × 820, die Bewegungsvorschau, die direkte Rückkehr zur selben Figur nach einem Versionswechsel und der Neustart mit gleicher Version ohne Seitenwechsel geprüft. Die Tests liefen lokal ohne physisches iPad.

- **0.25.1** hat 257 automatisierte Spieltests bestanden. Für Grundangriffe und alle Manöver mit Zauberstab, Bogen und Armbrust sowie alle 14 offensiven Sprüche wurden die genaue Reichweite und ein Zentimeter darüber geprüft. Weitere Tests prüfen Hügel, Team- und Ortsschutz, die Reaktion eines Wolfs auf einen Fernschuss und Unsichtbarkeit.
- Mit simulierten Fingertipps in WebKit und Chromium wurden in einer lokalen Spielwelt die Zieltaste und Treffer auf 33 m (Adlerauge), 22 m (Bogen), 24 m (Armbrust), 20 m (Zauberstab), 26 m (Sternlanze) und 18 m (Feuerkugel) geprüft. Ein echter iPad-Test und die Langzeitbalance bleiben offen.
- **0.25.0** hat 252 automatisierte Spieltests bestanden. Die neuen Prüfungen umfassen alle belegbaren Gegenstände, Rezepte und Zauber, gesperrte Belegungen, gemeinsame Abklingzeiten und die Zielwahl für alle 24 Fahrtrichtungen.
- In einer lokalen Spielwelt mit simulierten Touch-Eingaben in Chromium und WebKit wurden Belegung, Rücksetzen, Zauber, Geländewahl, Ausrüstung, Verbrauch und Materialanzeige geprüft. Im Fahrplan wurden Ziele in Lichtfurt und Dornhafen per Karte und Liste gewechselt und eine Fahrt ab Lichtfurt gebucht. Für 24 Richtungen bei acht Breiten zwischen 320 und 1.180 Pixeln wurden alle Ortsbeschriftungen in beiden Browsern auf Überlappungen und abgeschnittene Namen geprüft. Der Test auf echter iPad-Hardware bleibt offen.
- **0.24.1** hat 249 automatisierte Spieltests und vier Prüfungen am echten Piper-Modell bestanden. Getestet wurden unter anderem der Sprint über 14 Sekunden, die Lautausgabe für alle 31 Arten, der Beginn eines Spezialangriffs, die 19 benannten Stimmen und die Sprecherwechsel in beiden Zweigen der Auftragsreihen.
- In Chromium und WebKit mit simuliertem Touch blieben lange Questziele, Weltmeldungen, Bossanzeige und Kurzmeldungen bei neun Bildschirmgrößen getrennt. Questziel und Schließen waren auch mit Maus in Chromium bei vier Größen erreichbar. In beiden Browsern wurden die Audiosignale von Wolf, Drache, Bär und Golem gemessen. Bei Miras Übergabe bis zum Folgeauftrag für Nele wurden vier Sprachaufträge mit Miras Kennung und echte MP3-Antworten geprüft. Ein Hörtest auf einem echten iPad steht aus.

- **0.24.0** hat 244 automatisierte Tests bestanden. Neue Prüfungen erfassen Feldgrenzen, Abklingzeit, Naturfolgen, Fallen, PvP, Rückstoß, Sprünge, Kletterübung, Höhenbonus, Sichtlinie, Kamera, Bodenmesh, Bauland und Klangereignisse. Im Zehn-Meter-Raster erfüllten 1.617 Positionen die statische Bauprüfung vor der Belegung durch Spieler, Beute und Spawnpunkte. Auf dem Spielserver lag beim Abgleich kein bestehendes Haus an einem zu steilen Hang.
- Mit Touch in Chromium und WebKit wurden der Sprung, das Platzieren der Feuerwand auf einem Hang sowie die Erreichbarkeit aller fünf Tasten bei 1180 × 820, 844 × 390, 390 × 844 und 375 × 800 geprüft. Das sind simulierte Eingaben. Ein Test auf einem echten iPad und das Balancing mit großen Gruppen stehen aus.

- **0.23.0** hat 233 automatisierte Spieltests bestanden. Die fünf zusätzlichen Gildentests prüfen alle acht Aufträge, Stufen, Rechte, Fortschritt, Neustart, Ausschluss von fremden Beiträgen, Abbruch, Vergütung, Offline-Anteile und Chronik. In Chromium und WebKit mit simulierten Touch-Eingaben haben zwei Testkonten je ein Teilziel von „Die Nacht der Laternen“ erfüllt. Die Gilde erhielt 60 Ruhm und beide Figuren jeweils 30 Gold. Die langfristige Abstimmung der Belohnungen bleibt offen.

- **0.22.0** hat 228 automatisierte Tests bestanden. Geprüft sind unter anderem die Noten und Instrumentenumfänge der 18 Partituren, die Gebietsauswahl, Stückwechsel, Fortsetzung nach Kämpfen, ein fehlgeschlagener Download und das erneute Verwenden der Instrumentenbank. In Chromium wurden aus jedem Stück 21 Sekunden Stereo ausgegeben und gemessen, in WebKit Ausschnitte aus Titel- und Kampfmusik. Beide Browser luden die MP3 im Spiel und spielten die Aufnahmen nach simulierter Touch-Eingabe. Titelanzeige, Weiterschalten, Unterbrechung, Stummschalten, Neustart und Standardpegel wurden geprüft. Die Hörprobe auf einem physischen iPad steht aus.

- **0.21.0** hat 222 automatisierte Spieltests bestanden. Neun Gildentests prüfen Gründung, Mitgliederrechte, Neustart, Anfragen, Chat zwischen getrennten Gilden, PvP-Schutz, Heilung, Beute, Schlafplätze, Reparatur, Leitungswechsel und Auflösung. In einer getrennten Welt mit zwei Testkonten liefen Gründung mit Wappenwahl, Bewerbung, Aufnahme, Rangvergabe, Gildenchat, Entwürfe und Hauszutritt in Chromium und WebKit mit simulierten Touch-Eingaben. Zusätzlich wurden in WebKit die Einladung per Namen, die Zusage, die Hausmarkierung auf der Karte und die Übergabe der Leitung geprüft. Ein echtes iPad wurde dabei nicht getestet.
- **0.20.2** hat 213 Spieltests und vier Prüfungen mit dem deutschen Sprachmodell bestanden. Im Servertest reichten 100 Ausdauer zu Fuß für 11 Sekunden Sprint. Geprüft sind auch fünf direkt aufeinanderfolgende Hiebe, der Erholungsbeginn nach dem letzten Schlag und der Verbrauch bei gleichzeitigem Rennen und Arbeiten.
- Chromium und WebKit spielten die neuen Serveraufnahmen mit simulierten Touch-Eingaben im Auftragsbuch und im Dialog ab. Lokal verglich eine automatische deutsche Transkription (Vosk small DE 0.15) die alte und neue Synthese. Bei 38 Begrüßungen und Zurufen sowie vier Zeilen aus der Hauptgeschichte sank die Zahl der Wortfehler von 455 auf 122 bei 481 Referenzwörtern. Bei vier Prüftexten pro Rolle für 19 Figuren und den Erzähler sank sie von 933 auf 184 bei 1.660 Wörtern. Gezählt werden Auslassungen, Ersetzungen und eingefügte Wörter. Auch Eigennamen führen zu Fehlern. Die Werte schwanken je Aufnahme und messen keine subjektive Hörqualität.
- **0.20.1** hat 209 automatisierte Tests bestanden. Beide Wege der Hauptgeschichte sind auf die Ausgabe der Ziele vor der Begegnung und die Wiedergabe beim Eintreffen geprüft. Chromium und WebKit haben mit simulierten Touch-Eingaben das Signal der vom Testserver empfangenen MP3 am Audioausgang des Spiels gemessen. Getestet wurden das Auftragsbuch im Schloss, der Auftrag zu Siva, Wiederholung, Rückblick, Sivas Dialog, der Wechsel zur Westmühle und die Annahme eines Einzelauftrags. Lautsprecher und Geräteeinstellungen eines echten iPads bleiben offen.

- **0.20.0** hat 206 automatisierte Tests bestanden. Beide Wege der 54 Kapitel, erreichbare Ziele, Gegnerbestände, Teamfortschritt, Rätsel, bestehende Abschlüsse, Freifahrt und Wiedereinstieg wurden geprüft. Für die Sprachfunktion sind unter anderem die Rollenzuordnung, der gemeinsame und der private Cache, Fehlerfälle und Stopp abgedeckt.
- Chromium und WebKit mit simulierten Touch-Eingaben und deaktivierten Systemstimmen haben MP3 aus dem echten Piper-Prozess über Web Audio dekodiert und abgespielt. Beim König waren Original, Wiederholung und Rückblick bytegleich. Die tatsächliche Lautsprecherwiedergabe am iPad steht aus. Der Einstieg mit Kunos Brief, der Fahrplan, die Jagdanzeige und die Karte wurden in WebKit geprüft.

- **0.19.1** hat 196 automatisierte Tests bestanden. Sieben neue Tests prüfen die Voreinstellungen, Zuordnungen pro Figur, Geräte mit unterschiedlichem Stimmenangebot, Audienzen, beide Enden, Aufträge und zeitgesteuerte Anzeigen am Tresen.
- Chromium und WebKit mit simulierten Touch-Eingaben und Teststimmen prüften die Rede des Königs, Stopp, Wiederholung nach dem Treueschwur, das freie Gespräch, Siva, Miras Aufträge und die Poststation. Die hörbare Qualität auf echten Geräten bleibt offen.
- **0.19.0** hat 189 automatisierte Tests bestanden. Zehn neue Tests prüfen die Übernahme der alten Kartenfelder, die Gebäudezugänge, Wegweiser, 24 Fahrtrichtungen, Buchung und Neustart während der Fahrt, Handel, Entdeckungen, Reviere und Fahrzeugmodelle. Acht weitere prüfen Tiertraining, Flucht, Angriffe, Stallgrenzen, gleichzeitige Anfragen, Ablauf und die Freigabe der Browsergesten.
- In einer eigenen Testwelt in Chromium und WebKit mit simuliertem Touch wurden Einstieg, Fahrt, Ankunft, Brotkauf, Wirtshaus, Wegweiser und ein Fundort ausprobiert. Beide Browser prüften außerdem Zähmen, Freilassen, erneutes Zähmen und die freiwillige Aufnahme. Chromium prüfte die Trennung von Spiel- und Seitenzoom, das Zurückzoomen von 155 auf 100 Prozent, Wischen im Vollbild, den Rückkehrknopf und das bewusste Beenden. Ein physisches iPad und Lasttests mit vielen Fahrgästen stehen aus.

- **0.18.0** hat 171 automatisierte Tests bestanden. Darunter sind die vollständigen Trainingskurven, die einmalige Umrechnung mit Restfortschritt und offener Todeswahl, alle 19 Begrüßungen, Gegenangriffe, Reitanimationen und Sammelsperren. In einer kontrollierten ersten Orkwelle unterlag eine einzelne Figur auf Schwertkampfrang 28. Drei gleich ausgerüstete Figuren gewannen im selben Nahkampfszenario mit Standardangriffen.
- Chromium und WebKit mit simuliertem Touch prüften die Begrüßung am Marktplatz, Zehntel und Übungszähler, den Pferdewechsel zwischen Stall und Sattel, die Werkzeugtaste, die Ich-Ansicht und die Hochformatdarstellung. Auf- und Absteigen per Mausklick und V waren ebenfalls Teil des Tests. Ein Test auf einem echten iPad steht noch aus.

- **0.17.1** hat 157 automatisierte Tests bestanden. Geprüft sind Werkzeugwahl, Kampfwechsel, Ausdauer, Fangfenster, verfrühtes und verspätetes Einholen, Unterbrechungen, Fertigkeitsränge, Verwechslungen, gleichzeitiges Sammeln, Auftragsfortschritt und die Ernte aller zehn Kräuterarten.
- In Chromium und WebKit mit simuliertem Touch wurden die große Taste am Baum und am Erz, der Wechsel bei Kampfbeginn und nach Kampfende, eine absichtlich fehlgeschlagene Kräuterernte sowie der Fang am Steg geprüft. WebKit prüfte zusätzlich die Angel auf Augenhöhe und einen frühen Tipp. Ein echtes iPad steht noch aus.
- **0.17.0** hat 153 automatisierte Tests bestanden. Geprüft sind unter anderem Karma nach Quests, Weltereignissen, Gegnerstärke und Rückgaben, PvP mit und ohne Verkleidung, Unsichtbarkeit, Festnahme und Freikauf. Die Tests decken alle fünf Ortsgrenzen in beide Richtungen ab, auch bei besiegter Wache, und prüfen die Rückkehr nach Neustart.
- In einer lokalen Testwelt mit simuliertem Touch wurden in Chromium und WebKit beide Wischrichtungen, Zoomen, Rangliste, Verkleidung, Unsichtbarkeit, Kerker und Freikauf geprüft. Chromium prüfte auch den senkrechten Wisch bei gehaltenem Laufstick. In WebKit verschwand die besiegte Stadtwache, kehrte nach beschleunigter Wartezeit mit 560 Leben zurück und nahm die geächtete Figur fest. Ein echtes iPad und längere Gruppenpartien stehen noch aus.
- **0.16.1** hat 141 automatisierte Tests bestanden. Neue Tests prüfen Einladungen mit und ohne bestehendes Team, Ablehnung, Ablauf, Entfernung, Teamleitung, Gruppengröße, PvP-Schutz sowie den Zugriff auf die Tastaturfenster, Standardaktionen und alle 14 Sprüche.
- In einer lokalen Testwelt mit zwei Konten wurden unter anderem Auswahl per Namen, Ablehnen, erneutes Einladen aus der Liste und Annehmen in Chromium und WebKit mit simuliertem Touch geprüft. Dazu kamen Fackel, Aufsteigen, Weltchat und alle elf Fenster über das Aktionsmenü. Die Bedienelemente wurden in beiden Browsern mit einem vollen Testteam bei 360 × 720, 390 × 844, 844 × 390, 820 × 1180 und 1024 × 768 geprüft. Ein physisches iPad stand nicht zur Verfügung.

- **0.16.0** hat 136 automatisierte Tests bestanden. Sie prüfen alle 24 Manöver einschließlich Kosten, Trefferflächen, Abklingzeiten und Schaden mit legendären Waffen. Weitere Tests decken den Stabzwang, Reparatur, Erntegrenzen, Mehrertrag, Konkurrenz am Baum, automatische Verteilung und die genau einmalige Rückgabe nach einem Neustart ab.
- Die Waffenübungen liefen in Chromium und WebKit bis 390 Pixel Breite in beiden Ansichten. In einer isolierten Spielwelt mit Touchsimulation wurden unter anderem der Waffenwechsel, die zwei Blickachsen, die Minikarte, Angriffe während des Laufens sowie das Öffnen der Karte geprüft. In beiden Browsern wurden außerdem fünf Baumhiebe, zwei Schläge auf Erz, der Schmied, ein Gespräch und eine Übergabe über die Aktionstaste geprüft. Der Test auf echter iPad-Hardware und die langfristige Balance mit mehreren Teams sind offen.

- **0.15.2** hat 120 automatisierte Tests bestanden. In einer Testwelt blieben bei Fingertipps auf freien Boden und eine entfernte Erzader die Position und die Bewegungsbefehle unverändert. Ein Tipp auf die Schneiderei in Reichweite öffnete den Laden. In Chromium und WebKit mit simuliertem Touch drehte ein kurzer Wisch von neun Pixeln die Kamera. Chromium prüfte mit der Maus Linksklick, Folgen bis zum Loslassen und Drehen mit der rechten Taste. Ein physisches iPad wurde nicht geprüft.

- **0.15.1** hat 118 automatisierte Tests bestanden. Geprüft sind auch die Eingabe mit dem zweiten Finger, das Verhindern doppelter Aktionen und die gleichzeitige Bewegung beim Angriff und Zaubern. In Chromium ließ sich das zuvor fehlende Klickereignis mit zwei simulierten Berührungen reproduzieren. In WebKit blieb die Weltkarte in zehn Fenstergrößen frei von Überschneidungen mit Steuerknüppel, Aktionsleiste und Angriffstasten. In beiden Browsern kamen beim Sprinten mit simulierten Eingaben Standardangriff, Wuchthieb und Feuerkugel einzeln an. Karte und Rucksack ließen sich ohne Stopp öffnen.

- **0.15.0** hat 116 automatisierte Tests bestanden. Neue Prüfungen decken alle 20 Bewegungen aus der Ich-Perspektive, Zaubergesten, die Drehrichtung, die Wiederholung ausgelassener Karten und den getrennten Speicher für Figuren und Ebenen ab.
- In einer eigenen Testwelt blieben in WebKit nach zwei Neuanmeldungen alle erkundeten Felder, der Prozentwert und Stichproben auf der gezeichneten Karte gleich. Ein Durchlauf erfolgte mit geleertem Browserspeicher, einer mit unterdrückten Kartendaten. Ein dauerhafter Verlust war nicht reproduzierbar.
- Chromium mit simuliertem Touch prüfte das Drehen links, rechts, oberhalb und unterhalb der Figur, beim Sprinten und auf Augenhöhe sowie die Zweifingergeste. Bei 13 Fenstergrößen von 320 bis 1366 Pixel Breite wurden die Abstände der unteren Steuerelemente geprüft. WebKit mit simuliertem Touch prüfte im Spiel die Ich-Ansicht mit Schwert und Feuerkugel. Ein Gerätetest am iPad steht aus.

- **0.14.0** hat 111 automatisierte Tests einschließlich Handbuch und Netzwerkrunde bestanden. Geprüft sind unter anderem die Trefferprobe bei unterschiedlichem Geschick, leere Angriffe mit Kosten, alle 20 Waffenbewegungen, Projektion und Bodenauswahl sowie Wiederanlauf und Lautstärke der Klangausgabe.
- Chromium und WebKit mit Touchsimulation haben die sieben Bildpaare und die Waffenübungen bis 390 Pixel Breite durchlaufen. Der separate WebGL-Test `npm run sicht` vergleicht die sichtbaren Pixel der Figur vor und hinter einer Wand bei vier Kamerawinkeln.
- In beiden Browser-Engines wurde der Spielton vor der Ausgabe für Startseite, Spiel, Unterbrechen, Stummschalten und Wiederanlauf gemessen. Der Vollbildwechsel wurde mit simulierten Browserereignissen geprüft. Ein echter Lautsprecher und native iPad-Gesten sind dadurch nicht getestet.

- **0.13.0** hat 101 automatisierte Tests mit Handbuchprüfung und Netzwerkspiel bestanden. Die vier neuen Grafiktests prüfen die Baumvarianten, Texturkanäle, Figuren und Bodenvegetation. Der Netzwerktest ruft die Vergleichsseite und ein JPEG ab.
- Die Spielwelt wurde in Chromium mit hoher Grafik aufgenommen. WebKit mit simuliertem Touch hat in einer getrennten Testwelt Figurenerstellung, Kleiderkauf, Schloss, Hausbau und Kampf durchlaufen. Alle fünf Bildpaare und die Bedienung der Vergleichsseite wurden bei 1440, 1024 und 390 Pixeln Breite geprüft. Ein Test auf einem physischen iPad oder Mac steht aus.

- **0.12.0** besteht 97 automatisierte Tests mit Handbuchprüfung und Netzwerkspiel. Die elf neuen Tests decken unter anderem beide Enden inklusive Neustart, erreichbare Ortsziele, Kleidung, Schlüsselentzug, Betten, Verfall, die 15 Manöver, Teamzauber, Angriffsmuster und seltene Gegner ab.
- In einer eigenen Testwelt in Chromium und WebKit mit simuliertem Touch geprüft wurden Figurenerstellung, Kleiderkauf, Schloss, erste Kapitel, Hausbau und Einrichtung, Spezialangriff, Zauberbuch und Journal. Der Browsertest verwendet vorbereitete Figuren und Positionen. Ein physisches iPad und Langzeitsitzungen mit fünf Menschen wurden nicht getestet.
- Ein Probelauf mit einer Kopie der bestehenden Welt ergab sechs versetzte Spawnpunkte von 836. Konten, vier Figurenpositionen, Erkundungskarten, Beute und Handel blieben erhalten. Ein altes Haus mit leerem Lager entfällt.

- **0.11.0** hat 86 automatisierte Tests bestanden. Neu geprüft sind die fünfte und sechste Teamposition bei offenen Einladungen, die Lagersperre bei Verfolgung und Heilung, alle sechs Kampfstücke, Feuer, Eis, Nachwachsen, beide Verteidigungsziele, Wellen, Verlust, Hilfe und Auszahlung über einen Neustart sowie die Prüfung von Modellantworten.
- Chromium und WebKit mit simuliertem Touch haben in einer getrennten Testwelt einen Baum angezündet, mit Frost gelöscht, Wasser gefroren und am Sonnenhof die Scheune repariert. Während des Angriffs fehlte im Lagermenü wie vorgesehen die Aktion zum Feuermachen. Chromium prüfte auch Umschalt + 2, Abbrechen und den Lauf auf Eis. Der Browser hat alle sechs Stücke mit Web Audio gerendert. Ein physisches iPad und das Balancing mit großen Gruppen wurden nicht geprüft.

- **0.10.0** umfasst 74 bestandene automatisierte Tests. Zwei WebSocket-Konten prüfen unter anderem Einladungen, Figurenwechsel und gespeicherte Kartenausschnitte. Der Test trennt zudem die Verbindung im Freien, startet den Server neu und lässt die Figur nach der Rückkehr schlafen. Weitere Tests prüfen alle fünf Grundrisse, Siegel, Fallen, Beute, Heilung, Todeswahl, Rangliste, Fertigkeitsverlauf, Wetter, Rohstofffristen, Kamerageometrie und die Ansteuerung einer simulierten Sprachausgabe.
- Tests mit vorbereiteten Figuren in Chromium sowie in WebKit mit simuliertem Touch prüfen Teamgründung, Lebensbalken, Heilung, Rangliste, Kamera, Dungeonkarte, Feuer, Holzfällen und Wiederkehr. Der Vollbildwechsel wurde in Chromium geprüft. Beide Browser übergaben eigene Chattexte und NPC-Texte an die simulierte Sprachausgabe. Die hörbare Qualität auf echten Geräten und ein physisches iPad stehen aus.

- **0.9.0** umfasst 62 bestandene automatisierte Tests einschließlich Handbuchprüfung und Integrationstest mit zwei Konten. 15 neue Tests prüfen Qualitätsstufen, Handel, Beute, Pferde, Training, Kartennebel, Fackeln, Kräutersuche, Alchemie, Unterricht, Kampfzauber, Gefahrenstufen, Lager, Ereignisse und gespeicherte Schnelltasten.
- In lokalen Testwelten mit vorbereiteten Figuren wurden Waffenwahl, Reiten, Fackeln, Nebel, Dungeonkarte und die neue Aktionsleiste geprüft. In Chromium und WebKit wurden Bogen und Schwert über neu belegte Plätze gewechselt. Nach erneuter Figurenwahl funktionierten Mondschutz, Kettenblitz und Sternenfall im Orklager. Chromium zeigte den Drachenüberfall, WebKit die Benachrichtigung in Lichtfurt. In WebKit wurden Alriks Unterricht, der Windtrank und die Sperre eines zu starken Bogens geprüft. Touchtests verwenden simulierte Berührungen, ein Test auf einem physischen iPad steht aus.
- Die folgenden Einträge dokumentieren frühere Prüfungen und die weiterhin abgedeckten Bereiche.

- Chromium hat die Anmeldeaufforderung direkt und über die bisherige Adresse mit TLS 1.3 und WSS erreicht. Certbot hat die Erneuerung einschließlich Nginx-Reload erfolgreich simuliert. Der Spielstand stimmte beim Vergleich nach dem Update mit der vorherigen Sicherung überein. OpenTofu meldete keine Abweichungen.
- In 0.8.0 bestanden 47 automatisierte Tests. Sechs davon prüfen die Rollen, Spielkontext, getrennte Verläufe, Löschen, Neustart, Abstand, Sitzung, Anfragelimit, Modellausfälle und die Auswahl der Aktion bei vorbeilaufenden Tieren. Alle damals verfügbaren 15 Rollen beantworteten Testfragen mit dem echten Sprachmodell in einer isolierten Welt. In Chromium und mit simulierten Berührungen in WebKit wurden Gespräche mit Mira, Tilda und Hanne, Auftrags- und Handelsmenüs sowie das Löschen geprüft. Mira erinnerte sich nach der Figurenwahl an den erfundenen Namen einer Schwester.
- Drei Tests prüfen Lebensräume, einmalige Übernahme, Modellanimation, Lauteinstellungen, Futter, Begleiter und Beute. Tabletansichten und Menüs wurden in Chromium und WebKit mit simulierten Touch-Eingaben geprüft. Chromium prüfte auch Sprint, Abbruch und Zwei-Finger-Zoom. Kein Test auf physischer iPad-Hardware.
- Die vorherigen 38 Tests bleiben aktiv. Fünf Tests prüfen Ereignisplanung und Meldungen, Patrouillen, Beiträge, Beute, Ablauf und Spielstand. Zwei weitere prüfen Bogenwechsel, Schussweite, Munition und Bauplatzprüfung. Der Netzwerktest prüft auch Adminrechte und die gespeicherte Automatik.
- Eine lokale Chromium-Testwelt prüft die Bedienung mit Adminstart und Abbruch, Meldung bei eingeklapptem Chat, Karte, Bogenwahl, Schuss per Klick, Pfeilzähler, Einsammeln eines Sternensplitters, Herstellen des Bausatzes und Hausbau.
- Zwei Tests prüfen Wasser, Ausdauer, Brücken, Grenzen und den Wiedereinstieg im Wasser. Vier weitere spielen beide Entscheidungen beider Reihen durch, einschließlich Speichern nach jedem Kapitel, Abgabebedingungen und Schutz vor mehrfacher Auszahlung.
- Im isolierten Chromium-Test wurden der Beginn bei Mira, der Weg über den Fluss mit Wassertreten und der Fortschritt im Auftragsbuch geprüft. Die vorhandenen Einzelaufträge wurden erneut geprüft.
- Fünf Tests prüfen die Einzelaufträge einschließlich aller Waren, erreichbarer Ziele, Trennung der Spielerdaten, gefälschter Fortschrittsmeldungen, doppelter Abgabe, Neustart und Modellfehlern.
- In Chromium wurde der Weg von der Annahme über das Backen bis zur Belohnung mit kontrollierter Modellantwort geprüft. Eine isolierte Welt auf dem Spielserver erhielt über den echten Modellzugang einen Sternkrautauftrag mit Erkundung und zahlte die Belohnung aus.
- Bei der Übernahme wurden Konten, Rollen, Figuren, Einstellungen, Häuser, Handel, Beute und Spawnpunkte mit der Sicherung verglichen. Chromium lud direkt und über die Weiterleitung das Anmeldeformular und erhielt die WebSocket-Anmeldeaufforderung. OpenTofu meldete nach der Installation keine Änderungen.
- Weitere 19 Spielregel- und Landschaftstests sowie ein Integrationstest mit zwei Konten und Serverneustart prüfen unter anderem die Fertigkeiten und Zauber, Zugriffsrechte, Figurenübernahme, Rollenwechsel, Spawnpunkte, Dungeonwege, Monsterbeute und Respawns.
- Die Landschaftstests prüfen die begehbaren Mittellinien aller Wege, alle elf Brücken, das Angeln, trockene Bauplätze und die einmalige Übernahme gespeicherter Positionen.
- In Chromium geprüft wurden Registrierung, Ersteinrichtung, Figurenwahl, Spawn-Editor, Weltkarte, Landschaften, Reise nach Frostwacht, Eintritt in die Aschengruft, Kampf, Lautereignisse und messbare Web-Audio-Ausgabe. Diese Prüfung ersetzt keinen Hörtest auf dem Mac.
- Für jede Änderung Datum und betroffene Zeilen anpassen, abgeschlossene offene Punkte verschieben und die tatsächlich ausgeführten Prüfungen festhalten. `npm test` erkennt Abweichungen zwischen Spieldaten und Handbuch.

## Verlauf

- **1.3.128** vom 29. Dezember 2026 ersetzt die schwebenden Ziele durch einseitige Holzbeschriftungen mit echten Straßenrichtungen.

- **1.3.127** vom 29. Dezember 2026 ordnet die Werkstatt nach Ausrüstungsplatz und zeigt Runen in 3D, Wirkungsänderungen, Rituale und kostenlose Proben.

- **1.3.126** vom 29. Dezember 2026 ergänzt persönliche Erinnerungen, Wegweiser, interaktive Kartendetails und neue Gegnergruppen in der Oberwelt.

- **1.3.125** vom 29. Dezember 2026 ergänzt persönliche Gesprächsantworten und trennt private und mitgehörte Gesprächsverläufe.

- **1.3.124** vom 29. Dezember 2026 ergänzt signierte Modellquellen, Auswahl und Rücknahme in der Verwaltung, Paarvergleich und optionale Laborbereinigung.

- **1.3.123** vom 29. Dezember 2026 ergänzt Tagesstände und regionale Erfahrungen mit Versorgungswagen im Repository.
- **1.3.122** vom 29. Dezember 2026 ergänzt regionale, mit der Zeit verblassende Erfahrungen im Spielstand und drei Betriebsarten in der Verwaltung. Produktion läuft mit „Anwenden“.
- **29. Dezember 2026** · Separater Lernvergleich mit zweimal geprüften Aktionsvorschlägen, unveränderte Spielversion.
- **1.3.121** vom 29. Dezember 2026 liefert eine feste Modellbasis, lokalen Paketwechsel und ein eigenständiges Trainingslabor im Repository.
- **1.3.120** vom 29. Dezember 2026 aktiviert M2+ in beiden Welten. 39 Kampfarten reagieren auf wiederholte Taktiken. Der öffentliche Stand enthält auch die Lagerfeuer- und Grafikkorrekturen.
- **1.3.119** vom 29. Dezember 2026 brachte den ersten privaten Vergleich der neun Verhaltensprofile mit der Standardverfolgung.
- **1.3.118** vom 29. Dezember 2026 aktivierte S7 und S13 und ergänzte Teamschutz und Passwortwechsel.

- **1.3.107** vom 28. Dezember 2026 ergänzt freie Gespräche mit KI-Spielern und erklärt persönliche Aufträge in Kapitelketten.
- **1.3.106** vom 28. Dezember 2026 kennzeichnet Abgaben bei Auftragsreihen, nennt zu jedem Ortsziel das Weltereignis und ermöglicht Bitten um Teameinladung im Regionschat.
- **1.3.105** vom 28. Dezember 2026 ergänzt nachweisbare frühere Erfolge, trennt erledigte Geschichten von offenen Aufgaben und erklärt den Einkaufsrabatt beim Stadtfest.
- **1.3.104** vom 28. Dezember 2026 erhält die Rückkehrzählung über Neustarts und schließt automatische Wiederverbindungen aus.
- **1.3.103** vom 28. Dezember 2026 bringt Kaufgesuche, Handwerksaufträge und eine anonyme Spielauswertung.
- **1.3.102** vom 28. Dezember 2026 ergänzt Hausgalerie, Besuch auf Zeit, Garten und Stall.
- **1.3.101** vom 28. Dezember 2026 gibt allen neun Verliesebenen eigene Gefahren und eine freiwillige Meisterprobe.
- **1.3.100** vom 28. Dezember 2026 verbindet Weltereignisse mit regionaler Hilfe, Versorgungswagen und Stadtfesten.
- **1.3.99** vom 28. Dezember 2026 ergänzt die Abmeldefrist und den freiwilligen Rückblick.
- **1.3.98** vom 28. Dezember 2026 bringt Kontakte, KI-Beziehungen, Rückblick bei Niederlagen und freiwillige Kampfberichte.
- **1.3.97** vom 28. Dezember 2026 ergänzt den Diebesauftrag, acht Erinnerungsstücke und drei Ausrüstungsvorlagen.
- **1.3.96** vom 28. Dezember 2026 bringt zwölf Sammlungen und vier Ehrentitel ins Auftragsbuch.
- **1.3.95** vom 28. Dezember 2026 bringt die verschwundene Lieferung, freiwillige Übungen und neun persönliche Entwicklungswege.
- **1.3.94** vom 28. Dezember 2026 bringt animierte Füchse und Bewohner für Nebenquests, detaillierte Auftragsobjekte und die passende Waffenwahl beim persönlichen KI-Training.
- **1.3.78** vom 27. Dezember 2026 passt die Quellbäche an Gefälle und Steine im Bachbett an.
- **1.3.77** vom 27. Dezember 2026 behebt den Startfehler und trennt Fehler der 3D-Ansicht von WebGL-Problemen.
- **1.3.76** vom 27. Dezember 2026 ergänzt Kartenhinweise und einen Neigungsregler mit Gradangabe. Figuren waten ins Wasser.

- **1.3.75** vom 27. Dezember 2026 bringt die Geländekarte, korrigiert Felder am Hang und akzeptiert kopierte Koordinaten beim Teleport.

- **1.3.74** vom 27. Dezember 2026 ergänzt Französisch und Spanisch einschließlich 56 neuer Gesangsfassungen, zehn Quellbäche mit Wasserfällen, höher gelegene Orte, Elementarhinweise und weltweite Runenmeldungen ab Selten.

- **1.3.38 bis 1.3.48** vom 26. Dezember 2026 erweitern die [KI-Abenteurer](docs/KI-SPIELER.md) um Charakterzüge, persönliche Beziehungen, Absprachen, Gruppenreisen, Berufe und eine Diagnose in der Verwaltung.

- **0.38.3** vom 20. Dezember 2026 gibt KI-Charakteren eigene deutsche TTS-Stimmen, lässt sie lokalen Chat in 12 m Nähe direkt aufgreifen und frei über Bitten entscheiden, führt optionale Spracheingabe (STT) mit direkter Ausführung erkannter Zauber und Fähigkeiten ein und halbiert Anzahl und Größe der animierten Fische.

- **0.38.2** vom 19. Dezember 2026 verbindet Seen, Hauptfluss und Meer über ein zusammenhängendes, schiffbares Flusssystem mit Flussmündungen und Nebenflussbrücken, erzeugt die Weltkarte und Wassertexturen neu und ergänzt eigene Boot-Symbole samt Navigationshilfe auf Welt- und Minikarte.

- **0.38.1** vom 19. Dezember 2026 setzt Figuren im privaten Boot hin (ohne Laufanimation), macht die animierten Fische an der Wasseroberfläche in Flüssen, Seen und im Meer sichtbar und erweitert die Verbreitung von Seeschlangen, Riffhaien und Moorkrokodilen auf alle gefährlichen Seen sowie die Saphirküste.

- **0.38.0** vom 19. Dezember 2026 erweitert Häuser auf höchstens zwei je Figur mit Prozentanzeige und Abriss, führt drei Größen privater Boote mit Segelgestaltung, Team-Mitfahrt, Verfall, Brand und Löschung ein, ergänzt animierte Fische sowie Riffhai, Seeschlange und Moorkrokodil mit eigenen Schwimm- und Boot-Kampfregeln, zeigt Lebensbalken über Spielern und Monstern, erweitert die Sprengfalle auf 60 Sekunden und bis zu drei gleichzeitige Fallen und versetzt das Orklager Dornenwacht weiter nach Nordwesten (24 / 116), weg von Bauer Tammes Hof Goldhalm.

- **0.37.2** vom 19. Dezember 2026 ergänzt Entscheidungen nach dem Tod, Gefahrenerinnerungen und die Bergung eigener Ausrüstung für KI-Abenteurer.

- **0.37.1** vom 19. Dezember 2026 ergänzt KI-Entwürfe mit 47 Neigungen, Teamsuche bei Weltgefahren, Pausen, Gespräche, Ausrüstungswahl und Nachschub.

- **0.37.0** vom 19. Dezember 2026 ergänzt Höfe, KI-Abenteurer mit Zeitplänen, Zoom-Wiederherstellung und gespeicherte Grafikqualität.

- **0.36.0** vom 19. Dezember 2026 ergänzt Bewegungen für Fertigkeiten und alltägliche Handlungen mit Werkzeugen, sichtbaren Handgriffen und Reaktionen der Begleiter. Die Vorschau zeigt neun Abläufe aus beiden Kameras.

- **0.35.0** vom 19. Dezember 2026 ergänzt Onlineprüfung und Teamfristen, Übungsduelle, situative Fertigkeiten, Instrumente, dauerhafte Tierentwicklung, Spuren, Jagdaufträge, Kartenmarkierungen, altersabhängigen Nebel und kreisförmige Abklinganzeigen.

- **0.34.0** vom 18. Dezember 2026 führt persönliche Ausrüstungswürfe im Team, regionale Fundchancen, acht mythische Siegelringe, Auftragsbeute, die Königsgabe, private Fundanzeigen und weltweite Banner ein.
- **0.33.0** vom 18. Dezember 2026 führt die zentrale Charakteransicht, drei vorbereitete Waffen, 45 neue Ausrüstungsstücke, 15 Sets und Rüstungskunde ein. Alte Figuren erhalten einmalig den für ihren besten Brustschutz nötigen Rang bis zur Höhe ihrer besten Waffenfertigkeit. Zu hohe Stücke bleiben im Gepäck. Maximal 30 Schutz aus Ausrüstung und Parieren, maximal 225 Ausrüstungspunkte für die Rangliste.
- **0.32.1** vom 18. Dezember 2026 erlaubt freie Richtungswechsel und diagonale Kamerabewegungen mit einem Finger. Größere, direkt aneinandergrenzende Tasten füllen den Viertelkreis rechts unten aus.
- **0.32.0** vom 18. Dezember 2026 stimmt Stab und Zauberbuch für Monster und PvP ab, erweitert die Kampfsimulation und platziert Kurzmeldungen und Ankündigungen beim Chat.

- **0.31.2** vom 18. Dezember 2026 entfernt die wiederkehrende Lagerwarnung beim Erkunden. Der Magievergleich ergänzt die lokale Kampfsimulation.

- **0.31.1** vom 18. Dezember 2026 erlaubt vorbereitende Heilzauber und erweitert die Serverkonfiguration um eine größere VM und ein eigenes Datenvolume der Leistungsklasse 4.

- **0.31.0** vom 18. Dezember 2026 ergänzt Namensvorschläge für Gildeneinladungen und Lebensstrom für die gezielte Heilung über Zeit. Mondschutz, Sternenwall und Lebensstrom bleiben während ihrer gesamten Wirkung sichtbar.

- **0.30.0** vom 18. Dezember 2026 macht Champions und Weltbosse widerstandsfähiger und stärkt Spezialangriffe im PvP. Die Simulation umfasst jetzt auch die ersten Fertigkeitsränge. Mehr Sonne, längere Tage, schwimmende Begleiter und Wiederbelebung in der nächsten Schutzzone verkürzen und erleichtern den Rückweg.

- **18. Dezember 2026** ergänzt die Kampfsimulation und eine erste Vergleichsreihe für 0.29.0. Die Spielregeln bleiben unverändert.

- **0.29.0** vom 18. Dezember 2026 verstärkt die Wirkung hoher Grundwerte und passt Erholung, Heilzauber und alle acht Tränke an. Wirbel und Donnerfaust bleiben auch bei hohem Angriffstempo stärker als Standardangriffe. Trefferchance und Schaden gegen andere Spieler behalten ihre bisherigen Obergrenzen.
- **0.28.0** vom 18. Dezember 2026 ergänzt die Zauberleiste, einen durchsuchbaren Rucksack, frei verschiebbare Symbole, automatische Platzierung der Questhinweise und neue Animationen für die Standardangriffe.
- **0.27.2** vom 18. Dezember 2026 ergänzt Heimweg und Teampositionen, verschiebbare Möbel und Touchsteuerung, private Befehlslisten, neue Testoptionen und Schaden beim Einschlag von Geschossen.

- **0.27.1** vom 18. Dezember 2026 verbessert die Gegenwehr aller Monster, die Verfolgung am Sonnenhof und die sichtbaren Angriffe auf die Scheune.

- **0.27.0** vom 18. Dezember 2026 ergänzt Figurenverwaltung, private Befehle, Testprofile und Teleport, PC-Vollbild beim Start, verschiebbare Fenster und Minimap sowie die neue Kampfbelegung.

- **0.26.2** vom 18. Dezember 2026 legt die Kamerasteuerung auf die Pfeiltasten. Die Bewegung mit WASD folgt der Blickrichtung.

- **0.26.1** vom 18. Dezember 2026 trennt die Auswahl von Fahrzielen und Questwegen. Start, Wegwahl und Abschluss beider Auftragsreihen funktionieren wieder im Gespräch und im Buch. Bereits erfüllte Ziele bleiben erhalten.

- **0.26.0** vom 18. Dezember 2026 ergänzt flüssigere Bewegungen, eine interaktive Gangvorschau, die größere Haupttaste mit vier Tasten im Viertelkreis, automatische Versionswechsel und das neue App-Wappen.

- **0.25.1** vom 18. Dezember 2026 vergrößert die Reichweiten von Stab, Bogen, Armbrust und Angriffszaubern. Die Zielwahl schließt lange Spezialschüsse ein. Schaden, Wirkflächen, Kosten, Heilung und Abklingzeiten bleiben gleich.
- **0.25.0** vom 18. Dezember 2026 ergänzt Linienkarten an Post und Hafen, erweitert die acht Schnelltasten und bebildert Zauber, Ausrüstung und Vorräte.
- **0.24.1** vom 18. Dezember 2026 trennt die Hinweise oben im Spiel, unterscheidet Angriffsrufe und Trefferlaute, senkt die Sprintkosten und korrigiert die Stimmen bei Questwechseln und Abgaben.

- **0.24.0** vom 18. Dezember 2026 ergänzt sechs anhaltende Flächenzauber, begehbare Berge, Klettern, Höhenvorteil und Sprung. Bestehende Figuren starten mit Klettern auf Rang 0. Ihre bisherigen Übungen und Gebietskenntnisse bleiben erhalten.

- **0.23.0** vom 18. Dezember 2026 führt Gildenaufträge, Ruhm, Gildenstufen und eine private Auftragschronik ein. Bestehende Gilden beginnen auf Stufe 1. Persönliche Ränge bleiben bestehen.

- **0.22.0** vom 18. Dezember 2026 ergänzt mehrstimmige Musik für Orte, Tageszeit und Reisen. Die sechs Kampfmelodien haben neue Arrangements. Die Instrumente kommen als gemeinsame Aufnahme vom Spielserver. Im Porträt lassen sich Titel ablesen und wechseln.

- **0.21.0** vom 17. Dezember 2026 führt Gilden mit Wappenstein, Hauszugang, Verzeichnis, vier Rängen, Chat, Anschlagbrett und gegenseitiger Hilfe ein. Teams behalten die bisherigen Gruppengrößen und Kampfregeln.
- **0.20.2** vom 17. Dezember 2026 verbessert die Aussprache kurzer Dialoge, besetzt Mira und Siva neu und senkt während der Sprache Musik und Wetter ab. Sprinten kostet weniger Ausdauer. Holzfällen und Erzabbau kosten mehr und zeigen den Verbrauch direkt am Vorkommen.
- **0.20.1** vom 17. Dezember 2026 vertont die Zielanweisungen aller Kapitel auch unterwegs. Eine ausgeschaltete NPC-Stimme lässt sich im Auftragsbuch aktivieren. Bei Annahme eines Einzelauftrags bleibt das Fenster zum Zuhören geöffnet.
- **0.20.0** vom 17. Dezember 2026 führt deutsche Serverstimmen und einen MP3-Cache ein, erweitert die Hauptgeschichte von 9 auf 54 Kapitel und ergänzt eine Einladung mit kostenloser Kutschfahrt zum König sowie einen lokalen Lasttest.
- **0.19.1** vom 17. Dezember 2026 schaltet die Sprachausgabe für neue Browserprofile ein und beachtet gespeicherte Einstellungen. Auch die Hauptgeschichte spricht. „Ins Freie“ verdeckt die Gesprächstaste in Innenräumen nicht mehr.
- **0.19.0** vom 17. Dezember 2026 vergrößert die Oberfläche auf die 2,25-fache Fläche. Neue Viertel, Geschäfte, Kutschen, Küstenschiffe, Wegweiser und ruhige Landstriche ergänzen die Welt. Tierzähmung übt schon beim Versuch, die Aufnahme bleibt freiwillig. Touchgesten für Spielzoom und Vollbild wurden überarbeitet. Die gespeicherten Oberflächenkarten werden nach Weltkoordinaten übertragen. Die Umstellung der unveränderten Standardgruppen lässt bearbeitete und eigene Spawnpunkte bestehen.

- **0.18.0** führt die neue Lernkurve mit Übernahme der bestehenden Figuren, härtere Weltereignisse, persönliche Zurufe und animiertes Auf- und Absteigen per Pferdetaste ein.
- **0.17.1** vom 17. Dezember 2026 verbessert die Werkzeugwahl der großen Aktionstaste. Angeln erfordert einen rechtzeitig eingeholten Biss. Beim Pflücken entscheidet Kräuterkunde über Verwechslungen und Ertrag.
- **0.17.0** vom 17. Dezember 2026 führt Karma, Patrouillen, Haft und zwei Tarnzauber ein. Pro Wischbewegung wird nur eine Kameraachse bewegt. Zwei Finger auf der freien Spielfläche ändern ausschließlich den Zoom.
- **0.16.1** vom 17. Dezember 2026 ergänzt das beschriftete Touchmenü, direkte Spieleraktionen und Einladung mit Antwort im Spielfeld. Hinweise für Touch nennen die Aktionen und Menüs.
- **0.16.0** vom 17. Dezember 2026 führt drei Kampfstile, 24 Spezialangriffe, Stäbe, Armbrüste, Äxte und den Schmied ein. Minikarte und Touchsteuerung folgen dem Blick. Holz und Erz brauchen mehrere Hiebe. Monsterbeute wird sofort verteilt. Spieler können Teamgepäck bergen und über die große Aktionstaste zurückgeben.

- **0.15.2** vom 17. Dezember 2026 trennt Fingertipps und Mausklicks beim Laufen. Kurze Wischbewegungen drehen die Kamera. Ziele in Reichweite lassen sich mit einem Tipp benutzen oder angreifen.
- **0.15.1** vom 17. Dezember 2026 ermöglicht Angriffe, Zauber und Menüs bei gehaltenem Steuerknüppel und trennt Sprint von der Geländewahl.
- **0.15.0** vom 17. Dezember 2026 ergänzt animierte Hände und Waffen auf Augenhöhe, eine umschaltbare Vorschau mit Zaubern, die Einfinger-Drehung um die Figur, den größeren Steuerknüppel und die Absicherung des Kartenspeichers.
- **0.14.0** vom 17. Dezember 2026 ergänzt neue Figuren und Kreaturen, freie Sicht, flache Kamera und Ich-Perspektive, Spielton auf Touchgeräten, Start als Web-App, freie Angriffe, Trefferproben und waffenspezifische Animationen. Das Speicherformat bleibt gleich.

- **0.13.0** vom 17. Dezember 2026 überarbeitet Modelle, Vegetation, Materialien, Beleuchtung und Wasser und ergänzt einen interaktiven Bildvergleich. Spielregeln, Kollisionen und Speicherformat bleiben gleich.

- **0.12.0** erweitert die Orte bis zur Königsstadt Goldhain und führt die Hauptgeschichte, drei Hofrollen, private Wohnräume, Gastschlüssel, Kleidung, Manöver, Teamzauber, Champions und Weltbosse ein.

- **0.11.0** bringt Kampfstatus und regionale Kampfmusik, zwei Verteidigungsereignisse, längere Fristen, taktische Angreifer, brennende Bäume und überquerbares Eis.
- **0.10.0** ergänzt fünf Dungeon-Ebenen in zwei Verliesen, Teams, Todeswahl, Sprachausgabe, Rangliste, Feuermachen und Rasten. Der Stand erweitert die dauerhafte Erkundung und ändert Übung, Ressourcen, Baumfall, Vollbild und Kamera.
- **0.9.0** ergänzt Alrik, lernbare Sprüche, neue Zaubereffekte, Kräuter, Tränke, Ausrüstungsstufen, Reiten, Tempo, Fackeln, Erkundungsnebel, Schnelltasten, Gefahrenstufen, drei Orklager und die Ereignisse Drachenüberfall und eisiger Marsch.
- **0.8.0** ergänzt fünf umhergehende Personen, fünf benannte Händler, individuelle Kleidung und freie KI-Gespräche mit allen 15 Bewohnern. Die Aktionstaste zeigt den Namen und bevorzugt die Person vor vorbeilaufenden Tieren.
- **0.7.0 · Betrieb** ergänzt optionale Domains und ein separates Zertifikat für den DNS-Namen.
- **0.7.0** ergänzt Tabletsteuerung, ein bebildertes Bestiarium und 16 neue Arten.
- **0.6.0** ergänzt zufällige Weltereignisse mit wandernden Gegnern und Sammelzielen, sichtbare Waffen, Bogenkampf per Klick und Bauplatzvorschau.
- **0.5.0** führt Schwimmen als 41. Fertigkeit, zwei verzweigte Auftragsreihen und den automatisierten HTTPS-Betrieb ein.
- **0.4.0** ergänzt das Auftragsbuch und KI-gestützte Aufgaben in allen fünf Städten. Die Spielwelt läuft auf einem mit OpenTofu bereitgestellten Spielserver.
- **0.3.0** ersetzt die symmetrische Verteilung durch regionale Landschaften und unterschiedliche Stadtgrundrisse. Weltkarte, Editor, Spielansicht und Server verwenden die gemeinsame Geografie. Die Projektlizenz und der Leitfaden für Beiträge sind auf GitHub verfügbar.
- **0.2.0** erweitert die Welt, führt Konten, Verwaltung und bearbeitbare Spawnpunkte ein und ergänzt Dungeons, Monster, Klänge, Magie und Fortschritt.
- **0.1** brachte die erste gemeinsame 136 × 136 m große Welt mit freier Bewegung, Kampf, Sammeln, Handel, Häusern und Tieren.
