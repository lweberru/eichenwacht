# Eichenwacht · Projektübergabe

Für einen neuen Chat reicht zum Einstieg dieser Auftrag, ergänzt um die gewünschte Änderung.

> Arbeite im Repository https://github.com/lweberru/eichenwacht auf Grundlage von main weiter. Lies zuerst AGENTS.md und docs/UEBERGABE.md. Prüfe den tatsächlichen Stand, die passenden Einträge in FEATURES.md und die zugehörigen Tests. Antworte auf Deutsch. Mein nächster Auftrag ist …

Ohne GitHub-Zugriff kann ein neuer Chat die Ausgabe von `node tools/kontext.mjs` als Briefing verwenden. Zum Bearbeiten braucht er zusätzlich Zugriff auf den Quellcode. Das Werkzeug liest die Übergabe, Paketversion und Featureliste. In einem Checkout vergleicht es die versionierten Spiel- und Betriebsdateien mit dem zuletzt bestätigten Commit. Es stellt keine Verbindung zur Spielwelt her.

## 1.3.174 · Arena, Frost und Portalstatistik · 2. Januar 2027 · live

- [Kampfakademie](../KAMPFAKADEMIE.md) · Automatische Freigabe mit Grund und Countdown. Die Wahl des Platzes bleibt erhalten. Liga und Teamansicht nutzen die passenden Hinweise.
- [Kamerasicht am Arenarand](../KAMPFAKADEMIE.md) · In den vier Arenen und auf dem Übungsplatz gibt die Kulisse den Blick zur eigenen oder beobachteten Figur frei. Deckung und Laufwege bleiben unverändert.
- [PvP](../ARENA.md) · 4 % mehr Rohschaden, für Waffenschüsse mit Bogen und Armbrust 6 %, für vier starke Magierangriffe 8 %. Heilung unverändert. [Frostlanze](../docs/SPEZIALISIERUNGEN.md) friert ab 25 Frostpunkten ein Ziel ein.
- [Portalstatistik](../docs/PORTALSTATISTIK.md) · GameBallot und BrowserGamesTop.com werden getrennt von browsergames.top erfasst. MCP 1.12.0 liefert die neuen Tageswerte. Der Besuchertausch bleibt deaktiviert. Freischaltungen und persönlicher Link stehen aus.
- [Release 5b37805](https://github.com/lweberru/eichenwacht/commit/5b37805) mit Spielbuild `192aeadba03d…` und Homepage `028a7261e80c…` bestätigt. HTTPS, WSS, alle drei Ligaformate, vier Sprachfassungen und die Kameramodule geprüft. Browserprobe der Akademie vor und nach dem Neuladen bestanden. OpenTofu meldet keine offenen Änderungen.
- MCP 1.12.0 nach der Spielaktivierung separat eingespielt. Wissensstand und Server melden 1.3.174. Die angemeldete Statistikabfrage enthält beide neuen Verzeichnisse. Der Tauschblock ist `null`, anonyme MCP-Anfragen erhalten HTTP 401.
- 2.144 Spieltests mit Kamerakorrektur bestanden. In 200 WebGL-Vergleichen am Rand blieb die Sicht auf den Prüfpunkt frei. Alle fünf MCP-Tests bestanden. Browserprobe mit Absteigen, Countdown, festgehaltenem Königshof, Gast-KI und 2 gegen 2. Eishülle und Verlangsamung in der WebGL-Vorführung geprüft. Weltsicherungen vor und nach dem Update mit Prüfsumme und Ladeprobe bestätigt. Alle Konten und Figuren erhalten, Spielstände der Menschen unverändert.

## Gast-KI in Übungsduellen · 1.3.173 · 2. Januar 2027 · live

[Release b9d6c90](https://github.com/lweberru/eichenwacht/commit/b9d6c90) mit Build `ba109f5d692a…` und Homepage `fbb3b18d3054…` bestätigt. 2.139 Tests bestanden. Vorher- und Nachhersicherungen mit Prüfsumme und Ladeprobe. Alle Konten und Figuren erhalten, keine Gastfiguren im Spielstand und keine Inventarverluste bei Menschen. HTTPS, WSS, drei Ligen, vier Sprachfassungen sowie die Gast-KI-Bedienung im ausgelieferten Client vor und nach dem Neuladen geprüft. OpenTofu meldet keine offenen Änderungen.

- [Kampfakademie T10](../KAMPFAKADEMIE.md) · `server/duelGuests.js` plant Gastplätze. Nur die Duellleitung darf sie bearbeiten. `createDuelGuest` in `server/drills.js` verwendet erst beim Start die private Arena. Die Welt registriert keine Gäste. Die Revanche speichert Konfigurationen statt Kämpferzuständen.
- `client/duels.js` und `client/ui.js` halten die Lobby nach der Platzwahl offen. `tests/drills.test.js` prüft alle Wege, Platzgrenzen, Zustimmung, erneute Einladungen und die Trennung von der Welt.

## Kampfakademie · 1.3.172 · 2. Januar 2027 · live

[Release e4b3ff2](https://github.com/lweberru/eichenwacht/commit/e4b3ff2) mit Build `4343efdc5c92…` und Homepage `35c9b7290e3f…` bestätigt. 2.136 Tests bestanden. Vorher- und Nachhersicherung mit Prüfsumme und Ladeprobe, alle Konten und Figuren erhalten. Menschliche Spielstände unverändert. OpenTofu meldet keine offenen Änderungen. HTTPS, WSS, drei Ligen, vier Sprachfassungen, gemeinsame Module, Unterricht, Spielstart und Neuladen im Browser geprüft.

- [T01–T09](../KAMPFAKADEMIE.md) mit Serverlogik in `server/drills.js` und `server/duels.js`, Einstieg über Arena → Training. Die öffentlichen Holzpuppen behalten den bisherigen Fertigkeitsfortschritt. Private Versuche speichern nur die ersten Aufgabenerfolge. Kein Export an die Lernarena.
- `practiceCatalog.js`, `practiceScene.js` und `practiceYard.js` werden nun vom Spiel ausgeliefert. Die Homepage bezieht diese gemeinsamen Module über die Spielpfade. Beim separaten Veröffentlichen der Homepage die Pfade aus `infra/site-files.json` beachten.
- Lokale Prüfung mit `tests/drills.test.js` und einer isolierten Browserwelt. Der Übungshof nutzt dasselbe Kampfsystem wie die Duelle. Für echte Weltbossphasen bleibt die Spielwelt zuständig.

## Homepage · Übungsplatz · 2. Januar 2027 · live

- `client/angriffe.html` bindet `practice.js`, `practiceCatalog.js`, `practiceScene.js`, `practiceYard.js` und `practice.css` über das Website-Paket ein. Spielmodule für Kampfregeln, Modelle, Effekte und Ton bleiben unter ihren bisherigen Adressen erreichbar. Kein Login und keine Verbindung zur Spielwelt erforderlich.
- Die alte `client/uebung.js` wird von der neuen Seite nicht geladen. Sie gehört noch zum Spielpaket 1.3.171. Beim nächsten Spielrelease nach Prüfung alter Verweise entfernen. Die Einordnung bestehender Spieldateien unverändert lassen, solange nur die Website wechselt.
- Die Homepage zeigt Referenzwerte ohne laufende Admin-Anpassungen, Skriptgegner und Verbündete. Bei Änderungen an serverseitigen Statusdauern auch `practiceCatalog.js` und die Vorschautests in `tests/homepage.test.js` prüfen.
- Stand `a38e7cf` als Homepage `376b481596e6…` veröffentlicht. 2.122 Tests bestanden. Die vier Sprachfassungen und der Wechsel bei offener WebSocket-Verbindung wurden geprüft. Spiel 1.3.171 (`1b094b5ae15b…`) lief unverändert weiter. Der OpenTofu-Abschlussplan war leer.

## Reddit · Spiel 1.3.171 und MCP 1.11.0 · 2. Januar 2027 · live

[Release 8e3f34d](https://github.com/lweberru/eichenwacht/commit/8e3f34d) mit Build `1b094b5ae15b…` live. Sicherungen vor und nach dem Update mit Prüfsumme und Ladeprobe bestätigt. Alle Konten und Figuren erhalten. Nur die Ausrüstung einer KI-Figur änderte sich in den verglichenen Feldern. HTTPS, WebSocket, Spielstart, Neuladen, Datenschutz in vier Sprachen, Reddit-Weiterleitung, MCP mit aktuellen und historischen Tageswerten und Regelwissen geprüft. OpenTofu-Abschlussplan leer.

Unter Statistik → Besucher → Spieleverzeichnisse und Reddit stehen Startseitenaufrufe, Spielseitenaufrufe, neue Konten und Welteintritte. Erkannt werden Reddit-Verweise und utm_source=reddit, auch über /reddit. Nur der direkte Wechsel ins Spiel übergibt die Quelle. Abmeldung verwirft sie. Keine neuen Cookies, keine Zuordnung im Konto und keine Einzelpersonen oder getrennten Beiträge. Der erste Messtag ist unvollständig. Die früheren Startseitenwerte bleiben erhalten.

Dot erhält die vier Tageswerte für berechtigte Leser über homepage_statistik in daily[].values.reddit. Vor Messbeginn bleibt dieses Feld null. Die drei Verzeichnisse in directories bleiben unverändert. 2119 Spieltests, fünf MCP-Tests und 22 ergänzende Sprach- und Webtests bestanden. Reddit-Karte in Chromium in vier Sprachen bei 390, 1024 und 1440 Pixeln geprüft.

## 1.3.170 · Zwei Veröffentlichungen · 2. Januar 2027 · live

- [Betriebsarten](SERVERBETRIEB.md#welche-startseite-brauchen-meine-spieler) und [Web-Veröffentlichung](../infra/README.md#homepage-separat-veröffentlichen). Die private Planung nutzt für die Trennung dieselbe Liste wie der Archivbau. `infra/knowledge.sh` prüft den Spielanteil des Commits und erzeugt das Spielwissen weiterhin mit dem Handbuch.
- Bei reinen Homepage-Änderungen den Plan auf ausschließlich `terraform_data.site` prüfen. Bei einem neuen Spielrelease wechselt die Website mit. Die folgenden älteren Angaben zur gemeinsamen Veröffentlichung gelten nur bis 1.3.169.

## 1.3.169 · Homepage und Handflächen · 2. Januar 2027 · live

- Basis ist 1.3.168 auf `91f8b66`. Die Grafik für Feuer und Sturm ist freigegeben. Keine Änderung an den Marketingvideos oder Spielregeln. Der bestätigte Live-Stand steht weiter unten.
- `client/home.html` zeigt unter `#klassen` drei Kampfbücher und neun Wege. `client/home.js` nutzt für das Beispiel mit 100 Punkten die Funktion `potency` aus `client/masteries.js`. Die statische Verteilung 60/40 bleibt ohne JavaScript sichtbar. Übersetzungen liegen in `server/siteWords.js` und `server/siteRomance.js`.
- Die sieben WebP-Bilder unter `client/home/` sind eigene NVIDIA-WebGL-Aufnahmen der Figuren und der vier aktuellen Räume aus `buildCourt`. Beim nächsten Umbau die Aufnahmen und die taktischen Hinweise unter `#pvp` prüfen. `tests/homepage.test.js` gleicht die Wege, Kampfbücher und Räume mit den Spieldaten ab.
- `client/realisticHero.js` und `client/models.js` liefern Handflächen für beide Figurentypen. `client/pathEffects.js` setzt Feuer und die Enden der Sturmbögen an diese Punkte. Bei einer Übernahme die neue Datei `client/handFire.js` mitnehmen. `client/view.js` animiert vor `client/sorcery.js`. Die Reihenfolge musste nicht geändert werden.
- `tests/held_gear.test.js` vergleicht Anker und Griff an den vermessenen Modellen. `tests/effects3d.test.js` prüft bewegte Handflächen vor dem Rendern, Abstufungen, reduzierte Grafik und beide Sturmzweige. [Darstellung und Messwerte](SPEZIALISIERUNGEN.md#feuer-und-sturm-ab-13169).

## 1.3.168 · Freie Tastenbelegung und Runenzugang · 2. Januar 2027 · live

- `client/abilityKeys.js` liest frühere Belegungen. Die erste Änderung in der Tastaturansicht trennt beide Profile pro Figur und Schule. Die Browserdaten enthalten neben den Fähigkeitstasten die Felder `$extra` und `$road`. Empfehlungen, Wiederherstellung und lokale Ausrüstungsvorlagen enthalten beide Profile.
- Die Tastaturansicht in `client/keyDesk.js` verwendet `client/bindings.js`. Die unteren Plätze und Favoriten verwenden die bestehenden Serveraktionen `bind` und `favorites`. Willenskraft nutzt den normalen Serverbefehl und bleibt auch bei Betäubung erreichbar. X bleibt bei aktiver Sprachsteuerung mit Sprechtaste reserviert.
- `client/runeDesk.js` verlinkt den exakten Gegenstand. `client/runeWorkshop.js` prüft Besitz, passende Fassungen und die vorhandene Preisbestätigung. Keine Änderung an Spielständen nötig.

## 1.3.167 · Neue Beute im Rucksack · 2. Januar 2027 · live

- `server/newLoot.js` verwaltet je menschlicher Figur und Stapel eine ungesehene Menge und eine laufende Kennung. `grant` in `server/rewards.js` und aufgenommene Bodenbeute in `server/game.js` markieren die Zugänge. Es gibt keinen nachträglichen Abgleich mit Altbeständen und keine zweite Ausschüttung. Ein verspätetes `lootSeen` gilt nur für die mitgesendete Kennung der eigenen Figur.
- Verbrauch und Anlegen räumen die Markierung auf. Vor dem Senden des eigenen Zustands prüft der Server nur markierte Stapel auf weitere Bestandsänderungen. `server/defeat.js` hält die Markierungen mit dem Gepäck zurück und führt beim Behalten zwischenzeitliche Belohnungen zusammen.
- `client/loadout.js`, `client/ui.js` und `client/character.js` unterscheiden die aktive Auswahl von der automatischen Vorschau. `tests/loot.test.js` deckt echte Beute, erneute Zugänge, veraltete Klicks, fremde Figuren, Neustart, Verbrauch, Niederlagen und den Lesefluss ab. Alle 2.110 Spieltests und fünf MCP-Tests bestanden.

## 1.3.166 · Rückkehr zum Kampf · 2. Januar 2027 · live

- `server/defeat.js` speichert mit dem Tod nur Art, Auftrittskennung und Zeitpunkt für die nahe Rückkehr. `server/game.js` meldet die Frist der eigenen Figur. `server/battleReturn.js` prüft beim Bestätigen vor der Gepäckentscheidung erneut den aktiven Kampf und sucht freien Boden außerhalb von Beben, Gefahrenflächen und lebenden Gegnern. Nach erfolgloser Platzsuche kann nach drei Sekunden erneut geprüft werden. Der normale Weg bleibt sofort verfügbar. Alte Todesfälle bleiben gültig.
- `client/cooperation.js` trennt Ort und Gepäck. Die Wahl wird bei Kampfende nicht automatisch umgeschaltet. `server/agentDefeat.js`, `server/agentHunts.js` und `server/decisions.js` erlauben eine begrenzte Rückkehr in einen laufenden Bosskampf. [KI-Regeln](KI-SPIELER.md#weltbossjagd-und-warnrufe--1350). Die Tests in `tests/worldboss.test.js` und `tests/agents.test.js` decken Wartezeit, Kosten, erneute Anmeldung, Wellenwechsel, blockierte Flächen, abgesagte Begegnungen, Beteiligung und Rückzug ab.

## 1.3.165 · Freie Kampfplätze für Weltbosse · 2. Januar 2027 · live

- `client/huntingGrounds.js` enthält zehn vermessene Lichtungen im Irrlichtermoor, Nachtforst, in der Kupfersteppe, auf der Silberwiese, im Glasland, an der Firnküste und in der Schneewüste. `client/world.js` versetzt bei der Erzeugung einmalig 92 Bäume und 75 Felsen im gleichen Biom. Objekte und Abbauzustände behalten ihre IDs. Die räumlichen Indizes für Bewegung, Sammeln und Deckung entstehen danach. Es gibt keine zusätzlichen Objekte oder Prüfungen pro Bild.
- `server/hunts.js` zieht zuerst wie bisher ein passendes Ursprungsgebiet. Der Server prüft die Lichtungen der Entfernung nach und berücksichtigt auch Häuser und laufende Ereignisse. Ist kein Platz frei, versucht es die Automatik nach einer Minute erneut. Der Admin erhält die bestehende Meldung. `server/game.js` sperrt neue Bauflächen nur während der Jagd im 42-m-Revier. Der PvP-Schutz, die Ausnahme Grimmfaust, die Stärkeberechnung anhand des tatsächlichen Ortes und die Bewegungsregeln bleiben bestehen.
- `tests/worldboss.test.js` prüft Gelände, Wasser, Schutzgebiete, Schusslinien, Durchgänge bis über die Bebenreichweite hinaus, Sperren und Ausweichwahl. Der Vergleich mit dem letzten Spielstand ergab keine Häuser im Umfeld und keine Kollision verschobener Ressourcen mit den gespeicherten Spawnpunkten. Keine Migration laufender Bosse.

## 1.3.164 · Freie Kamera, Spezialisierungen und Siege · 2. Januar 2027 · live

- Clientseitig trennt `travelYaw` in `client/facing.js` bei ruhender Figur die Außenkamera von der Körperausrichtung. `client/client.js` sendet bei Bedarf vor dem ersten Angriff aus dem Stand eine Bewegung mit Blickrichtung. Die Zielauswahl und der Zielring in `client/view.js` verwenden dieselbe Achse. Die serverseitige Prüfung des vorderen Halbkreises bleibt aktiv.
- `server/masteries.js` und `server/game.js` übertragen das Zeichen der stärksten Wege. `client/pathEffects.js` verwendet Knochen und die Konturen aus `client/runeEffects.js` mit dem gemeinsamen Effektpuffer. [Stufen, Varianten und Messwerte](SPEZIALISIERUNGEN.md#sichtbare-spezialisierungen-ab-13164).
- `server/victory.js` bündelt die bereits zugeteilten Funde je Empfänger. Weltereignisse behalten Summen über Wellen und Neustarts in `recap` am aktiven Ereignis. Ein alter Spielstand ohne Summen startet mit der nächsten Aktion. Bei Weltbossen zählt die bestehende Beteiligungsregel. Nur die verbundenen berechtigten Spieler erhalten die Anzeige. Die freiwillige ausführliche Teamauswertung bleibt unverändert.
- `client/loot.js` und `client/loot.css` zeigen Siege nacheinander für je fünf Sekunden an. Bei Figurenwechsel wird die Warteschlange geleert. Tests in facing, masteries, effects3d, events, bossProgress und runeMythic. Browserprobe in vier Sprachen erfolgreich. Offene Geräteprüfung auf iPadOS.

## 1.3.163 · Jäger gegen Magier · 2. Januar 2027 · live

- Jägerschüsse aus dem Buch gehen in Duell und Liga gegen Zauberstäbe mit 75 % statt 71 % in die Schadensrechnung ein. Der Faktor gegen andere Waffen und im offenen PvP bleibt gleich.
- Fallensteller erhalten den Bonus für direkte Folgeschüsse auch dann, wenn ihr eigener Giftpfeil wirkt. Das gilt ebenfalls gegen Monster. Gift und Fallen lösen den Bonus zusammen nur einmal pro Treffer aus. Die KI setzt gegen Magier häufiger Giftpfeil und Krähenfüße ein und bevorzugt bei einer Heilung weiterhin den Konter.
- In je 240 KI-Duellen gegen Magier stiegen die Jägersiege auf Rang 75 von 39 auf 99, auf Rang 100 von 84 auf 138. Auf Rang 100 liegt der Jäger vorn. Die Stärke im menschlichen Spiel und im Team bleibt zu beobachten.
- **Prüfstand** · 2.090 Spieltests und fünf MCP-Tests bestanden. [Auswertung und Startwerte](SPEZIALISIERUNGEN.md#wie-stark-ändert-sich-der-jäger).

Der vorherige Stand zu den Spezialisierungen liegt als `dc59d50` auf GitHub. Die [Testreihen](SPEZIALISIERUNGEN.md#vergleich-der-neun-wege) lassen sich mit einem optionalen Startwert als fünftem Argument wiederholen. In der Lernarena lässt sich `damage.rangedVsMagic` unabhängig von `damage.ranged` einstellen.

## 1.3.163 · Wirkung der neun Spezialisierungen · 2. Januar 2027 · live

- Unter **Stern → Spezialisierung** lassen sich aktive Boni und Entwurf vergleichen. Im Buch stehen die laufenden Vorteile bei den jeweiligen Aktionen. Die Zuordnung gilt für Spieler und KI.
- 60 Punkte Frost und 40 Punkte Licht geben 18 % mehr Frostschaden und 12 % mehr Lichtheilung und Lichtlanzenschaden. Alle neun Wege skalieren mit jedem Fünferschritt. Bei Verteidigung sind bis zu 25 % mehr Leben und 16 % Schutz möglich. Scharfschützen profitieren zusätzlich von Distanz, Tarnung und Markierung, Fallensteller von kontrollierten Zielen. [Werte und Grenzen](SPEZIALISIERUNGEN.md#laufende-boni-ab-13163).
- **Prüfstand** · 2.087 Spieltests und fünf MCP-Tests bestanden. Die Vorschau der neun Wege wurde in vier Sprachen geprüft.
- Vor der Jägeranpassung wurden mit festen Spezialisierungen je 360 KI-Duelle auf Rang 75 und 100 simuliert. Auf Rang 75 gewannen Magier 64 von 80 Duellen gegen Jäger, auf Rang 100 noch 47 von 80. Die Werte hängen von Ausrüstung, KI und Aufstellung ab. In diesen Durchläufen ist der Fallensteller der schwächste Weg.

Die beiden Vergleichsreihen haben unterschiedliche Voraussetzungen. Der erste Stand mit Mana und Ausdauer ist als `60c22b3` auf GitHub. Die separate Auswertung der neun Wege verwendet fest vorgegebene Pläne mit der jeweiligen Punktzahl. Im nächsten Durchgang insbesondere Fallensteller und Licht, Kämpfe auf Zeit und gemischte Teams prüfen.

## 1.3.163 · Mana und Ausdauer im Dauerkampf · 2. Januar 2027 · live

- Der Manavorrat steigt vor Rundung um 25 %. Ohne Ausrüstung reichen die Grundwerte von 125 bis 313 Mana. Die automatische Erholung läuft auch im Kampf. Bei Intelligenz und Meditation 75 steigt sie von 4,91 auf 8,03 Mana pro Sekunde.
- Meditation stellt sofort 30–40 % des Vorrats wieder her. Nach 2,4 Sekunden ist die nächste Aktion möglich, nach 40 Sekunden eine weitere Meditation. Die Restzeit erscheint im Skills-Menü und auf der Schnellleiste. Die KI berücksichtigt dieselbe Sperre.
- Normale Angriffe kosten mit Rapier und Fäusten 3 Ausdauer, mit der Klinge 4,5. Bogen und Armbrust bleiben bei 5. Die Kosten für Spezialangriffe bleiben erhalten. Musik gibt jeder Figur höchstens alle 15 Sekunden Ausdauer, auch wenn mehrere Musiker spielen.
- Im dreiminütigen Test mit Beta-Ausrüstung auf Rang 75 gelangen 258 statt 212 Stabangriffe ohne Meditation. Auch mit einer Feuerkugel bei jeder sechsten Aktion reichte das Mana durchgehend. Eine schnelle Folge teurer Zauber brauchte die Reserve nach rund neun Sekunden.
- **Prüfstand** · 2.083 Spieltests und fünf MCP-Tests bestanden. Dazu 288 KI-Duelle vor und 288 nach der Änderung.
- **Offen bleibt das Duell gegen Jäger.** In jeweils 96 simulierten Duellen je Klassenpaar über alle vier Arenen stiegen die Magiersiege gegen Jäger von 45 auf 78. Gegen Krieger sank die Zahl von 60 auf 56. Jäger gewannen gegen Krieger 49 statt 41 Duelle. Die Ergebnisse gelten für die getesteten KI-Taktiken auf Rang 75.

- `server/training.js` überträgt bei `vitalsVersion: 2` nur den Manaanteil auf Version 3. Ältere Stände erhalten zusätzlich die jeweils nötige Umrechnung. Ein erneutes Laden verändert die Balken nicht. `client/vitals.js` enthält die gemeinsamen Werte. `skill.meditation` und `musicRecovery` nutzen die vorhandenen Abklingzeiten.
- Vergleich mit `afcd20c` über `tools/leagueBalance.mjs`, Funktion `match`, je zwölf Startwerte (20270102 + i × 17839 für i von 3 bis 14), vier Räume und beide Startseiten. Magier meditierten gegen Krieger insgesamt 151 statt 806 Mal, gegen Jäger 15 statt 332 Mal. Mehr Ausdauer für alle oder geringere Erstattung bei PvP-Treffern hat das Ungleichgewicht gegen Jäger in separaten Proben kaum verringert.

## 1.3.162 · Lichtgebet und vier Arenakulissen · 2. Januar 2027 · live

- Im Zauberbuch erklären 33 Einträge zuerst Ziel und Wirkung. Danach folgen die Werte der eigenen Figur. Das gilt für Deutsch, Englisch, Französisch und Spanisch.
- **Chor des Lebens** heilt einmalig bis 36 m. **Lichtgebet** ersetzt Quellsegen auf derselben Taste und wirkt auch allein. Nach der Vorbereitung folgt die goldene Glocke zehn Sekunden lang. Bis 14 m erhalten Verbündete 25 % Schutz und bis zu elf Heilwellen. Der erste Impuls kommt sofort. Der Zauber kostet 20 Mana, hat 120 Sekunden Abklingzeit und füllt keine Ausdauer auf. In der Liga zählt nur die eigene Seite.
- **Eisregen** zeigt wandernde Wellen und Einschläge, **Eisfläche** eine aufgerissene Eisdecke. Die Eishülle macht eine zusätzliche Bewegungsblockade sichtbar. Die Frostzauber erhalten keine weitere Betäubung.
- Die vier [Arenen](../ARENA.md#gestaltung-ab-13162) haben eigene Bodenmuster, Materialien und Kulissen. Laufwege, Hindernisse und Deckung bleiben unverändert.
- Geprüft mit 2.079 Spieltests und fünf MCP-Tests. Chromium zeigte alle vier Räume und die Zaubereffekte ohne WebGL-Fehler. Bei 340 und 450 Pixeln Breite passten alle 33 Zaubereinträge in vier Sprachen. Die Leistung auf dem iPad und das Balancing im Livebetrieb sind noch offen. Im Live-Client wurden die vier Raummodelle und die Werte des Lichtgebets beim Start und nach dem Neuladen geprüft.

Die Kennung `spring` bleibt für Spielstände, Rollen, Tasten und Sprachbefehle erhalten. Der Server verwaltet aktive Glocken nur im Arbeitsspeicher. [Die Kampfregeln](../server/combat.js) prüfen die Zugehörigkeit und Entfernung bei jedem Impuls sowie bei der Schadensberechnung. Mehrere Glocken liefern höchstens eine Heilwelle pro Sekunde und Figur. Bei Schutz durch Sternenwall oder Abwehrhaltung gilt der stärkere Wert. Die KI berücksichtigt verletzte Verbündete innerhalb der Glocke. [Zaubertexte](../client/spellPurpose.js) und [persönliche Werte](../client/vitalText.js) sind getrennt. Zeit und Abklingzeit lassen sich über die bestehende Zauberbalance justieren.

## 1.3.161 · Gezielte Unterbrechungen · 1. Januar 2027

- Normale Treffer stoppen keine Vorbereitung. Schockschlag, Bodenbrecher und Störschuss können jede Vorbereitung abbrechen. Ansturm, Schildstoß, Schnellschuss, Erschütterungsschuss und Donnerkeil stören nur Aktionen mit ◆, etwa Heilung oder Meisterschuss.
- Lebensstrom kostet 10 Mana und wirkt sofort. Heilung kostet 12 Mana und dauert 1,50 s, bei 75 Lichtpunkten 1,42 s. Chor des Lebens braucht 1,75–2,50 s und 24 Mana, Quellsegen 1,85–2,60 s und 20 Mana. Sternenfall kostet 48, Meteoritenschauer 52 Mana. Die Heilstärke bleibt unverändert.
- Die Betäubungen lösen sofort aus. Störschuss verlässt sofort den Bogen und behält seine Flugzeit. Gewöhnlicher Schaden deckt Getarnte weiterhin auf. Bewegung bricht stationäres Zielen ab.
- Die Lebensanzeige zeigt Name, Balken und Restzeit für sichtbare Vorbereitungen. Der Balken endet vor den Folgeangriffen einer Serie. Die Duell-KI wählt geeignete Konter und berücksichtigt Tarnung und Immunitäten.
- Die [Konterregeln](../ARENA.md#vorbereitung-und-unterbrechung) gelten im freien Kampf, im Duell und in der Liga.
- Schockschlag und Bodenbrecher betäuben im PvP bis zu 1,6 und 1,2 Sekunden und erhalten 7 % direkten Schadensbonus. Schnellschuss und Herzsucher erhalten 4 %. In der Liga und im Übungsduell steigt der Nahkampffaktor gegen Stäbe von 1,44 auf 1,52.
- Verteidiger verlängern beide Betäubungen ab 25 Punkten um 0,4 s, ab 75 um insgesamt 0,6 s. Ab 50 Punkten senkt die aktive Nahkampfwaffe erlittenen Schaden um 8 % bis zur Schutzgrenze.
- Fallensteller verbergen Krähenfüße auf freiem Boden ab 10 Punkten bis zu 45 s. Ab 50 gibt es einen zusätzlichen Treffer für den ersten Gegner. Ab 25 betäubt die Fangschlinge im PvP 2 s, ab 75 für 2,3 s. Späherblick, Willenskraft und gemeinsamer Betäubungsschutz bleiben wirksam. Die Duell-KI legt ausgebildete Fallen auf den Weg des Verfolgers.
- 384 KI-Einzelduelle, 256 zusätzliche Duelle mit Spezialisierungen und 48 Zweierkämpfe. Krieger gewannen 60 von 128 gegen Jäger und 59 gegen Magier. Verteidiger gewannen 47 von 64 gegen Scharfschützen und 31 gegen Fallensteller. Krieger und Magier gewannen gegen Krieger und Jäger alle 16 Teamkämpfe. Die starken Konstellationen bei menschlichen Spielern weiter beobachten.
- 2.075 Spieltests und fünf MCP-Tests bestanden. Die Gegneranzeige wurde isoliert in Chromium mit Touch-Eingabe für Deutsch, Englisch, Französisch und Spanisch geprüft. Der Test auf einem echten iPad steht aus.

## 1.3.160 · Runenwörter, Zielwahl und Arena-Signal · 1. Januar 2027

- Bei Weltbossen berücksichtigen Anklicken und Zielhilfe für Flächenzauber die größere Körperbreite. Ein Treffer vorab ist nicht nötig. Bei fehlender Reichweite oder Deckung gibt es beim Ausweichen auf den Boden vor der Figur einen Hinweis.
- Für die neun offensiven Flächenzauber gilt in Spielwelt, Duell und Arena dieselbe Reihenfolge. Manuelle Auswahl, letzter gültiger Angreifer mit Schaden innerhalb von zwölf Sekunden, automatisches Angriffsziel, Gegner in Blickrichtung, zuletzt freie Fläche. Keine automatische Eröffnung von PvP durch die Blickrichtung. Bei einer ungültigen Auswahl gibt es einen Hinweis mit Grund und Ersatzziel. Eine laufende Vorbereitung wechselt keinen Gegner.
- Ein Doppelton über „Effekte“ meldet jede neue Arena-Zusageaufforderung einmal, auch im Hintergrund bei laufendem Browserton. Stummschaltung, bereits zugesagte und abgelaufene Anfragen bleiben berücksichtigt.
- Alle zwölf Wörter unterscheiden Besitz und angelegte Runen. Die Werkstatt zeigt Herkunft, mögliche Alternativen, fehlende Voraussetzungen und die erreichbare Güte.
- Vor der Bestätigung stehen bisherige und neue Boni, Wortwirkung und veränderte Bosskräfte nebeneinander. Einzelpreise und Summe berücksichtigen Entnahmen, Rabatte und einen freien Einsatz.
- Ein gemeinsamer Auftrag setzt alle gewählten Runen ein und aktiviert das Wort. Ersetzte Steine bleiben erhalten. Der Server berechnet das Angebot neu und lehnt veraltete Bestätigungen vor der Abbuchung ab. [Runenkunst](RUNENKUNST.md)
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

Nach Änderungen an Gebäudemodellen, Ausrichtung, Platzierung oder Skalierung mit Playwright `node tools/flight-roofs.mjs` ausführen und `server/roofData.js` mit einchecken. Mit `--check` lässt sich der Bestand prüfen. Das Werkzeug vermisst die fertigen 3D-Modelle im Weltraster von 25 cm. Der Server liest die Höhe in Dezimetern aus dem unmittelbaren Umfeld und rechnet 25 cm Abstand sowie den Höhenunterschied zwischen Gebäudefuß und Gelände am Flugort ein. `server/roofFlight.js` trennt vorausschauendes Steigen von der Landungsprüfung. Die Angaben zu pauschalen Höhen in früheren Versionen sind überholt.

## 1.3.156 · Freier Drachenflug und seltene Begleiter · 1. Januar 2027

- Der Himmelsdrache überfliegt Bodenhindernisse automatisch und kehrt zur gewählten Höhe zurück. Du kannst durch Laub und über niedrige Dächer fliegen, ohne abzubremsen. Die Höhenanzeige nennt den Grund beim Steigen oder bei gesperrter Landung und warnt am Kartenrand. Landen geht weiterhin nur auf freiem, trockenem Boden.
- Der Sternhirsch heilt pro Spezialtreffer 10–20 Leben. Der Nebelschweif verlangsamt bis zu drei Gegner für 3–4 Sekunden. Beide sind schwieriger aufzuspüren und zu zähmen. [Werte und Regeln](BEGLEITER.md)

Die Höhenprüfung in `client/flight.js` nutzt Gebäudehöhen der Ortsplanung und Schätzwerte je Objekttyp. Der Server prüft bis zu 16 m voraus entlang der Flugrichtung. Die Begrenzung auf 24 m über Grund bleibt. Browser und Server prüfen horizontal nur den Rand der Oberwelt. Die Höhenanzeige nutzt den vom Server ermittelten Hindernistyp. Die Werte unten zu 14 m und Begleitern beschreiben den alten Stand.

## 1.3.155 · Himmelsdrache · 1. Januar 2027

- `client/mounts.js` trennt zähmbare Tiere von der Liste der Reittiere. Nur der explizite Admin-Befehl `/reittier Himmelsdrache an` oder der Einzelschalter vergibt `skywing`. Eine automatische Belohnungsvergabe ist offen.
- `server/flight.js` prüft Besitz, Kampf, Start, Höhe und Landung. `client/flight.js` liefert die gemeinsamen Bewegungsregeln. Die Höhe bezieht sich auf den Boden. Hindernisse nutzen eine einheitliche Überflughöhe von 14 m. Eine genaue Dach- oder Baumkronenvermessung findet nicht statt.
- `client/flightControls.js` unterstützt Touch, Maus und Bild auf/ab. `client/skyDragon.js` nutzt zwischengespeicherte Teilgeometrien mit animierten Beinen, Flügeln und Schwanz. Das Flugmodell wird für andere Spieler ebenfalls dargestellt.
- Begleiterwerte bleiben unverändert. Lindwurm hat den höchsten Grundschaden, Sternhirsch heilt und Nebelschweif verlangsamt.

## 1.3.154 · Tierstimmen, Reittiere und Bestätigungen · 1. Januar 2027 · live

- `client/wildlifeVoices.js` lädt `client/foley/wildlife-v1.mp3` erst in Tiernähe und wertet die vorhandenen Weltdaten viermal pro Sekunde aus. Ein Stimmenkanal, getrennte Pausen je Tierfamilie, kein Abspielen aus einem veralteten Ladeauftrag. Die 20 eigens erzeugten und geschnittenen Tiergeräusche laufen über Natur. Signale bei Angriffen bleiben getrennt.
- `client/confirmDialog.js` stellt modale Bestätigungen für Spiel, Verwaltung, Feedback und Statistik bereit. Bei Verbindungsverlust oder Figurenwechsel wird abgebrochen. Beim Freilassen gleichen Client und Server zusätzlich zum Listenplatz Art und EP ab.
- Tempo und Sprintverbrauch der beiden seltenen Reittiere stehen in `client/mounts.js`. Die höheren Anforderungen an die Fährtensuche und die niedrigeren Chancen in `client/taming.js` gelten beim Erwerb. Die Voraussetzungen für den Sattel bleiben unverändert.

## 1.3.153 · Charakterprofile, Arenasuche, Zugbrücken und Tieransicht · 1. Januar 2027 · live

- `server/accounts.js` bindet `heroProfile` an die aktuelle Sitzung. `server/heroProfiles.js` liefert nur die erlaubten Felder. Ohne `p.sharing` gilt Stufe 0. Die höchste passende Gruppenstufe gewinnt, eine persönliche Ausnahme per Figuren-ID hat Vorrang. Maximal 128 Ausnahmen je Figur. Stufe 1 ergänzt die verteilten Punkte und das Budget, Stufe 2 die getragene Ausrüstung. Fremde Rucksäcke, Fertigkeiten und Zauberbücher bleiben Admins vorbehalten. Die Freigaben selbst fehlen in den regulären Snapshots. `client/heroProfile.js` prüft offene Fremdprofile alle fünf Sekunden erneut.
- `server/league.js` lässt beim Warten reine Sammelarbeit zu. Die bestehende Matchübernahme räumt `work` ab. Siehe [ARENA.md](../ARENA.md).
- `server/bridges.js` steuert Anfahrt, Warnzeit, Öffnung und Schließen auf Hauptfluss und Nebenarmen. `client/drawbridges.js` verknüpft den flüchtigen Zustand mit dem jeweiligen Wasserkontext für Bewegung und Vorhersage. Keine Brückentimer im Spielstand. `client/bridgeNotice.js` zeigt den Countdown in vier Sprachen.
- `client/guideModels.js` teilt den Renderer des Bestiariums mit dem Tiermenü. Die Sichtbarkeitsprüfung aktiviert nur sichtbare Modelle. Im Stall gelten 12 Bilder pro Sekunde und bei reduzierter Bewegung Standbilder.

## 1.3.152 · Wirtshausmusik, Teamzauber, Weltbosse und Wetter · 1. Januar 2027 · live

[Bühne und Hörraum](AUDIO.md) verwenden dieselben 112 Mischungen mit Zeitmarken und Text. Die 28 Kennungen bleiben für Musikwünsche und gespeicherte Gastspiele erhalten. `client/innPrograms.js` setzt für MP3 und JSON gemeinsam `mix=3`. `client/stage.js` bestimmt die Instrumente. `client/listeningStage.js` lädt erst nach dem Einschalten der 3D-Bühne. Anspielprobe über Frostwacht → Der Berg schlägt zurück → Refrain, dann Gesangssprache wechseln.

Die Reichweiten der sechs Heil- und Schutzzauber gelten spielweit. In 1.3.151 ließen sich nach dem Öffnen des Gitters beide Sofortzauber auf ein Teammitglied mit vollem Leben wirken. Bei 10,01 m scheiterten beide. Für die gemeldete Runde fehlt eine Aufzeichnung der Zielentfernung.

`client/arcana.js` definiert 32 m für ein Einzelziel und 36 m für die Gruppe. `supportProblem` in `server/combat.js` prüft Team, Sichtweite, Tarnung, Wetter und die Deckung über `clearShot`. Eine Auswahl über den Lebensbalken verlangt keine Drehung zum Verbündeten. `groupTargets` und `inGroupReach` lassen Gruppenmagie durch Deckung wirken. `sameArea` trennt Innenräume und Instanzen. Der Server prüft das Ziel bei der Freigabe erneut. Verlorene Teamziele führen zu keiner Selbstheilung. Auch KI-Heiler berücksichtigen Einzel- und Gruppenreichweite. Keine Änderung an gespeicherten Figuren oder Modellgewichten.

Das erste Weltenbeben in `server/worldboss.js` trifft frühestens nach 10 Sekunden. Die folgenden Einschläge liegen je nach Phase, Druck und Schaden 12 bis 16 Sekunden auseinander, einschließlich 2,2 Sekunden Warnzeit. `server/techniques.js` lässt zusätzliche kleine Beben rund um die große Welle aus. Phasenwechsel, Schaden, Lebenspunkte und Erholung bleiben unverändert.

Vergleich der beiden Zeitsteuerungen für den Wurzelkönig über 60 Sekunden mit 50-ms-Schritten und durchgehendem Ziel. Bei einem Treffer über 1 % des maximalen Lebens alle 1,5 Sekunden ab Zeit null gab es vorher acht große Beben und jetzt vier (10, 26, 41 und 55,5 Sekunden). Die kürzeste Pause bis zur nächsten Warnung war in dieser Simulation 12,3 statt 3,8 Sekunden. Die Messung erfasst ausschließlich das Weltenbeben.

`worldBossCall` in `server/agentChat.js` verarbeitet Hilferufe vor dem lokalen Mithören. [Regeln für KI-Spieler](KI-SPIELER.md) und Handbuch beschreiben die Rückmeldung und Einladung. Ein Bossruf erteilt keinen Angriffsbefehl.

[Nebel und Gewitter](REGIONALWETTER.md) ergänzen das regionale Wetter. `server/elements.js` markiert gemeinsame Baumtreffer mit `strike` im bestehenden Brandzustand. Sichtregeln und Wetterhäufigkeiten ändern sich nicht. `client/weatherScenery.js` hält den Einschlag bis zum Donner am selben Ort. Der Gewitterton folgt ausschließlich dem Wetterregler. Kein neuer Dienst und keine Migration erforderlich.

2.022 Spieltests und drei MCP-Wissenstests bestanden. 112 Audio-Prüfsummen mit der freigegebenen Hörprobe verglichen. 42 Auftritte mit den vorgesehenen Instrumenten in sieben 3D-Räumen bestätigt. Hörraum mit simuliertem Touch in Chromium in vier Sprachen geprüft. Nebel, Bodenblitz und Baumbrand im WebGL-Client in Chromium geprüft, Donner am Web-Audio-Ausgang bei stummen Kampfeffekten und stummem Wetter gemessen. Der Vergleich auf einem echten iPad steht aus. 32 Testzauber in allen vier Arenen auf beiden Seiten im Doppel und Viererteam erfolgreich. Zielkarte mit Maus und simuliertem Touch in Chromium sowie die Entfernungs- und Deckungshinweise in vier Sprachen geprüft.

## 1.3.151 · Teameinladungen im Chat · 31. Dezember 2026 · live

`sendChat` in `server/translation.js` merkt sich erst bei der Zustellung bis zu 100 unterschiedliche Absender-IDs in der Empfängersitzung. Keine Nachrichtentexte oder Positionen werden dafür gespeichert. `Teams.handle` erlaubt `chatInvite` für diese Kontakte ohne regionale Begrenzung. Verfügbarkeit, Sperrlisten, Leitung, Teamgröße und Einladungspausen werden geprüft. Die lokale Suche bleibt unverändert. `tests/league.test.js` verfolgt eine KI-Antwort aus 240 m Entfernung bis in dieselbe Arena-Mannschaft. Weitere Prüfungen in `translation` und `guilds`.

## 1.3.150 · Charakterbilder · 31. Dezember 2026 · live

In 1.3.149 lieferte ein simulierter Ausfall des separaten WebGL-Kontexts in Chromium zwei transparente Bilder. Beide blieben auch nach Wiederherstellung im Cache. `client/wardrobe.js` verwaltet jetzt die sichtbaren Bilder und übernimmt nur geprüfte Aufnahmen. Scheitert die normale Kopie, nutzt `recoverAvatar` beim nächsten Versuch die Pixel des kleinen Vorschaupuffers. Die Wiederholungen laufen bei anhaltenden Fehlern mit zunehmendem Abstand. Der Renderer für die Spielwelt bleibt unverändert.

`node tools/avatar-check.mjs portraits` prüft mit Playwright den Verlust und die Wiederherstellung, das erneute Öffnen des Fensters und die transparente Kopie. `tests/inspection.test.js` deckt die Zeilenrichtung, den Alphakanal und ungültige Bilder ab. Ein physisches iPad wurde nicht geprüft.

## 1.3.149 · Flächenzauber · 30. Dezember 2026 · live

`groundArea` in `client/elements.js` umfasst die sechs Bodenfelder und die drei einmaligen Flächentreffer. Ohne Auswahl überspringt `Game.cast` auch nach der Zauberzeit die automatische Zielsuche. `Fields.ahead` bestimmt den Punkt vor der Figur. `Fields.targets` prüft die Gegner am Boden, `Game.spellSplash` berechnet den Flächenschaden. Eine aktive KI-Aggression berechtigt zur Gegenwehr und verschiebt das Feld nicht. Tests in `facing`, `defense` und `duelTactics` prüfen die Steuerung, Selbstverteidigung und Arena.

## 1.3.148 · Spezialisierung und Zauberbuch · 30. Dezember 2026 · live

`rankPoints` in `client/masteries.js` rundet volle Fertigkeitsränge ab 10 auf das nächste Vielfache von fünf auf. `limits` berücksichtigt die gespeicherten Obergrenzen. `mastery` begrenzt Boni anhand der tatsächlich ausgerüsteten Waffe. `nextUnlock` liefert die nächste Schwelle für Gesamtvorrat und Gruppen. Vorhandene Pläne und laufende Prüfungen bleiben gültig. Tests decken die Grenzen 9/10 und 95/96 sowie eine freie Ergänzung bei Rang 78 über zwei Anmeldungen ab.

Die Buchansicht nutzt die Kernaktionen aus `client/masteries.js` über `pathForAction` in `client/specializations.js`. Die Zuordnung ist unabhängig von aktiven Komboboni. Der Link in den Details öffnet Weg und Aktion über `inspect` und behält den Entwurf. 75 Tests bestanden, Touch-Bedienung sowie Sprachwechsel in Chromium geprüft. Ein physisches iPad wurde nicht getestet.

Die acht neuen Zauber nutzen eigene Motive aus `client/art/meisterzauber.webp` über `client/itemArt.js`. Alle 83 Aktionen in Chromium bei 42 Pixeln geprüft. 73 Tests in martialIcons, masteries, martial und graphics bestanden. Der neue Test in `tests/martialIcons.test.js` erkennt mehrfach genutzte Bildzellen auch bei abweichenden Farbfiltern. Der Atlas gehört zum Spielbuild 1.3.148.

## 1.3.147 · 30. Dezember 2026 · live

[Spezialisierung](SPEZIALISIERUNGEN.md) über Stern oder Charakter. Nur freie Übung und Beratung brauchen einen Lehrer. Die Umschulung läuft in jeder Schutzzone. `client/specializations.js` liefert die 16 Vorlagen, `client/masteryPanel.js` verwaltet Entwurf, Vorschau und Bestätigung. `server/masteryAdvice.js` fragt das Dialogmodell ausschließlich nach einer zulässigen Vorlage und einer Begründung. Änderungen prüft `server/masteries.js`. Die Vergleichsfigur in `tools/lernarena/arena.mjs` erhält ihre Wegwahl aus dem Startwert.

## Spezialisierungen · 30. Dezember 2026 · live

[Spielbarer Stand und Messreihe](SPEZIALISIERUNGEN.md) für 1.3.146. Neun Wege, acht Zauber, freie Übung, Reset mit drei privaten Proben und wachsendes Gelände. Charakter → Meisterschaft bei Alrik, Garrik oder Elara. Regeln in `client/masteries.js`, Lehrer und Prüfungen in `server/masteries.js`, Kampf in `server/masteryEffects.js`. Die persönlichen Duellproben sind kürzer als die im Entwurf genannten Abenteuer. Es gibt noch keine automatischen kostenpflichtigen KI-Wechsel und keine neuen Live-Gewichte. Schema 3 ist vom aktiven v2-Modell getrennt.

Admin → Weltregeln → Zauberwerte speichert Änderungen je Welt. `client/spellBalance.js` verwaltet Grenzen und Revision. `server/fields.js` übernimmt die Geometrie beim Auslösen. Der Client verwendet denselben Fortschritt aus `client/elements.js`. Die Admin-Regeln wurden einschließlich Berechtigungen und Neustart im Netzwerktest geprüft. Der MCP-Test verwendet einen lokal erzeugten Katalog mit Standardwerten. Im Checkout bestanden 1.989 Spieltests und in der Arbeitskopie drei MCP-Wissenstests. Anschließend den Prüfungsstatus im HUD vom Ligamodus getrennt und mit den gezielten Prüfungs- und Duelltests sowie einem Browserdurchlauf von der Charakteransicht bis zur laufenden Prüfung kontrolliert.

1.080 Einzelduelle, 360 weitere mit 80 % Selbstheilung, 180 Teamkämpfe zu zweit und 64 zu viert. Alle Magierduelle liefen bis zum Ende. Die pauschale Kürzung verschlechterte die Bilanz gegen Jäger erheblich und wurde verworfen. Danach 10.390 Zweierkämpfe einschließlich Mischwegen. [Zwei GPU-Serien und Duelltaktik](LERNARENA.md#meisterschaften-ab-13146--labor) im separaten Labor mit Werkzeugstand `73a7ad6`. Der bestehende Sechs-Stunden-Dienst läuft mit seinem bisherigen Stand weiter. Die neuen Gewichte sind nicht freigegeben. Nächste Schritte sind die Überlebenszeit und der Abschluss bei Zweierteams, Angriffstiming gegen Schilde, die übrigen Viererteams und ein iPad-Test.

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
- Im 2 vs 2 können Einzelspieler einen Partner für eine Runde suchen. Nach zehn Sekunden kann eine KI aushelfen, sofern zugelassen. Abbruch und Zusagen erfolgen pro Einzelanmeldung. Auswertung und Kronenmarken folgen den Zweierregeln. [Arenaregeln](../ARENA.md)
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
- Die [Lernarena](LERNARENA.md#zauberzeiten-ohne-neustart-abstimmen) prüft Varianten ohne Neustart über eine lokale Datei. Die Gewichtung der Taktik stammt aus der ersten Versuchsrunde. Es gibt keinen zusätzlichen Verwaltungszugang in der Spielwelt.
- Die Feinabstimmung betrifft nur Übungsduelle und Liga. Der eigene Lebensstrom wirkt mit 75 % Heilstärke, auf Verbündete weiterhin mit 100 %. Die Testliga kann diesen Wert ändern und misst die erfolgreichen Einsätze von Willenskraft.
- [Klassenvergleich](../ARENA-VERGLEICH.md) mit 3.504 KI-Partien, 288 Kontrollen nur für die Startkammern und 576 weiteren Einzelduellen. Bei Beta 75 ohne Runen gewinnt der Krieger 137 von 288 gegen den Jäger, der Jäger 149 von 288 gegen den Magier und der Magier 150 von 288 gegen den Krieger. Alle sechs Zweier- und 15 Viererteams sind getestet. Die neuen Tabellen zu den Teamkombinationen bleiben intern.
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
- [Klassenvergleich und Magieprobe](../ARENA-VERGLEICH.md) mit allen 24 Aufstellungen. Der separate Versuch mit erweiterter Zauberwahl bleibt außerhalb der Produktion.
- `9e85d4e`, Build `843e1feed7da`. Sicherung vor dem Wechsel, Ladetest nach dem Neustart, unveränderte menschliche Charaktere, Aufträge und Rufwerte. HTTPS, WSS, drei Ranglisten, vier Sprachen und Browserstart mit Neuladen bestätigt. OpenTofu meldet keine offenen Änderungen.

## 1.3.140 · Arena der Krone · 30. Dezember 2026 · live

- [Arenakonzept](../ARENA.md) mit vier instanzierten Räumen, 1 gegen 1, 2 gegen 2 und 4 gegen 4. Anmeldung über Team. Wahlweise nur menschliche Gegner. Kein Verbrauch des eigenen Materials. Getrennte Saisonwertungen für Personen und Aufstellungen, Kronenmarken und kosmetische Titel.
- Admin → Weltereignisse pausiert neue Anmeldungen, laufende Kämpfe enden regulär. Öffentliche Rangliste über die Homepage und `/api/league`. Die Simulation `node tools/leaguePractice.mjs` läuft lokal und ändert weder die Welt noch die Kampfmodelle.
- Enthält die zurückgestellten Dungeonänderungen von 1.3.139. Die vier Plätze haben je zwei außen angesetzte, quadratische Startkammern mit eigenen Gittern. Bereichszauber können innerhalb der Arenageometrie platziert werden. Reisemagie bleibt gesperrt, die Gilde hat auf Heilung und Schutz keinen Einfluss.
- 1.933 Spieltests und vier MCP-Tests bestanden. Der erste Neustarttest erkannte während der laufenden Änderungen unterschiedliche Builds. Der vollständige Durchlauf auf dem fertigen Stand war grün. Zwölf KI-Partien, je eine pro Raum und Modus, und lokaler Browsertest mit Touchsimulation bei 1280 × 790 von Anmeldung bis Rückkehr. Pro leerem Raum 10.356 bis 10.656 Dreiecke und zwei Zeichenaufrufe einschließlich Gitter. Klassenbalance und Bildrate im 4 gegen 4 auf dem iPad im Betrieb prüfen.
- Produktionsstand `8a1d461`, Build `ce5d91267b92`. Die Sicherung vor dem Wechsel und der erneute Ladetest bestätigten den Erhalt der menschlichen Charaktere, Aufträge und Rufwerte. HTTPS, WSS, alle drei Ligagrößen, alle vier Sprachen und Browserstart mit Neuladen geprüft. OpenTofu meldet keine ausstehenden Änderungen.

## 1.3.139 · KI-Expeditionen und Dungeonbeute · 30. Dezember 2026 · mit 1.3.140 live

- [KI-Gefährten](KI-SPIELER.md#k26--dungeon-expeditionen-und-gemeinsame-truhen--13139) setzen eigene Dietriche und eigenes Erz ein. Kurz an einem Zellentor stehen bleiben, damit sie helfen können. Die KI kennt den Inhalt vorher nicht. Auch eigene Erkundungen und Ausflüge reiner KI-Gruppen sind möglich.
- Bei Dungeontruhen, Zellenschätzen und Kronenschätzen wird Gold geteilt. Gegenstände gehen reihum an lebende, verbundene Teammitglieder bis 18 m auf derselben Ebene der gemeinsamen Instanz. Der Inhalt wird einmal erzeugt. Monsterbeute, Rettungsaufträge und Rucksäcke behalten ihre Regeln.
- Kartographie überspringt geleerte Truhen der eigenen Instanz und beendet die Spur, wenn jemand die Truhe öffnet. Handbuch in allen vier Sprachen ergänzt.
- Lokale Simulation aller 72 Tore auf neun Ebenen mit einer Testfigur und zwei KI-Gefährten. Der feste Testwurf ergab 45 geteilte Zellenschätze, 18 Hinterhalte und neun Rettungszellen. Im separaten Kampftest besiegten die KI-Gefährten den Hinterhalt der ersten Ebene. Die Solo-Wegprobe ohne reguläre Monster führte in allen vier Dungeons zu beiden Eingangssiegeln und wieder hinaus. Der Praxistest in der Spielwelt steht aus.
- 1.922 Spieltests und vier MCP-Tests bestanden. Der Anmelde- und Neustarttest überschritt im ersten Durchlauf bei paralleler Last sein Zeitlimit. Im abschließenden vollständigen Lauf bestand er nach 42 Sekunden.
- Zunächst zurückgestellt, gemeinsam mit 1.3.140 in Produktion aktiviert.

## 1.3.138 · Kampfsteuerung und KI-Duelle · 30. Dezember 2026 · live

- Unter **Zahnrad → Steuerung & Konto → Kampfsteuerung** wechselt der Spieler sofort zwischen **Tastenblock** und **Daumenbogen**. Die Auswahl bleibt im Browser gespeichert. Der Tastenblock ist voreingestellt. Der Standardangriff ist in beiden Anordnungen die größte Taste, der Sprung liegt links daneben oder darüber. Willenskraft bleibt neben den Fertigkeiten und leuchtet bei Kontrolleffekten auf.
- Unter **Team → Übungsduell** bestätigen freie KI-Figuren direkt. Die Leitung startet den Kampf, sobald die Besetzung stimmt und alle zugesagt haben. Die Alltagssteuerung pausiert, im Ring agieren ausschließlich Kopien. [Ablauf und Grenzen der regelbasierten KI](KI-SPIELER.md#k25--übungsduelle--13138).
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

- [Regionales Wetter](REGIONALWETTER.md) mit sechs Klimaprofilen. Unter **Admin → Wetter** sind Zeitanteile, Ereigniskopplung, Dauer, Gewichtung, Sichtabzug und Windwirkung direkt veränderbar. Lokale, regionale und weltweite Tests haben eine eigene Laufzeit und eine Stopptaste.
- Gewitter, Schnee, Bodennebel, Steppenläufer und Staubwirbel in 3D. Serverprüfung für Sicht, Zielwahl und Wind bei der Annäherung. Lokales Wetter an Feuerstellen und Booten. KI-Abenteurer wählen situativ den Modus ihres aktiven Begleiters.
- Live mit [809c5cd](https://github.com/lweberru/eichenwacht/commit/809c5cd31fb46f9526b91fb7d25eac0317dc56f2), Build `7be492ba649b`. 1.903 Spieltests und vier MCP-Tests bestanden. Alle 16 geänderten Clientdateien, HTTPS, WSS, vier Sprachen, Spielstart und Neuladen geprüft. Der abschließende Infrastrukturplan ist leer.
- Sicherungen vor und nach dem Update ließen sich wiederholt laden. Alle Figuren vorhanden, Konten, Häuser, Spawnpunkte, Karten und geprüfte Felder menschlicher Figuren unverändert. Unterschiede bei KI-Figuren betreffen Tierfortschritt, Inventar, Fertigkeiten, Aufträge und Runenstaub.
- Die bisherige Einstellung von 10 % Niederschlag begrenzt die reguläre Niederschlagszeit. Sechs Minuten Dauer und 30 % Kopplung sind aktiv. 100 simulierte Stunden je Landschaft mit der gespeicherten Konfiguration ergaben rund 1–3 % starke Wetterzeit.
- Lokaler Vergleich mit zwölf Spielfiguren und 942 Wesen, je 300 Serverdurchläufe einschließlich der Zustandsmeldungen. Ohne Wetterprüfung lagen Median und 95. Perzentil bei 2,05 und 2,45 ms, bei dichtem Nebel und Starkwind bei 2,16 und 3,15 ms. Sichtprüfung in WebGL mit Touchsimulation. Der Vergleich auf einem echten iPad bleibt offen.

## 1.3.134 · Kampfgefährten und zweite Chance beim Zähmen · 30. Dezember 2026 · live

- [Neun Tierbegleiter](BEGLEITER.md) mit eigenen Fähigkeiten und sichtbarer Bewegung zum Ziel und zurück. Unter **Heim & Tiere → Tiere** lassen sich Defensiv (Standard, 6 m), Unterstützend (eigener Treffer, 18 m) und Friedlich einzeln speichern. Spezialangriffe frühestens alle zehn Sekunden, auch bei Tierwechsel.
- Pfote für tatsächlichen Schaden und Hilfe, räumliche Tierlaute und 3D-Effekte. Die Einstellungen und Erklärungen sind auf Deutsch, Englisch, Französisch und Spanisch verfügbar.
- Bei Flucht oder Wut nach einem misslungenen Zähmversuch verschonen der automatische Standardangriff und der eigene Begleiter das betreffende Tier zwölf Sekunden lang. Auch bei ausgewähltem Ziel, einem Gegentreffer oder erneutem Anvisieren bleibt die Schonfrist bestehen. Andere Gegner und andere Spieler sind davon unabhängig.
- Das Tier kann den Tierführer bis zu acht Sekunden lang angreifen. Die Meldung erklärt die automatische Zurückhaltung. Ein bewusster Angriff bleibt möglich, ebenso der nächste Zähmversuch, sobald sich das Tier beruhigt hat. Bereits liegende Angriffszauber wirken weiter.
- Der freilebende Sternhirsch ist ein Begleiter und hat jetzt 110 statt 54 Lebenspunkte. Die fünf Reittiere hatten jeweils 75. Jetzt hat der Auenschecke 100, der Steppenfalbe 115, der Frostschimmel 130, das Mondhorn 145 und die Glutmähne 155. Zähmchancen, Futter, Schaden und Reittempo bleiben gleich.
- 1.894 Spieltests und vier MCP-Tests bestanden. Nach Anpassung der Effektpositionen wurden 79 Tests zu Ton, Grafik und Tieren erneut erfolgreich ausgeführt. Lokale Browserprobe mit simuliertem Touch und Sternengeweih erfolgreich. Spielstart und Neuladen wurden vor und nach dem Wechsel bis zum Passwortfeld geprüft.
- Live mit [d520fc1](https://github.com/lweberru/eichenwacht/commit/d520fc1e109fb77943c6e8ea43e39d9b840e6dfc) und Build `ac654e179ac6…`. HTTPS, WSS, geänderte Clientdateien und die Texte des Handbuchs in vier Sprachen geprüft. Beide privaten Sicherungen bestanden die Prüfsummen- und Ladeprüfung. Alle Figuren, ihre Tierbestände und der Tierfortschritt blieben erhalten. Der Abgleich der ausgewählten Felder ergab nur bei einer KI-Figur eine Änderung im Gepäck. Der Folgeplan ist leer.
- Offen für die Spielprobe bleiben die Lautstärke auf dem iPad und das Balancing im länger dauernden Gruppenkampf.

Die gemeinsame Prüfung `spareAnimal` in `server/taming.js` gilt auch während des Zähmens und des Aufnahmeangebots. Bei einem Fehlschlag merkt sich das Tier die Figur über eine WeakMap bis zum Ende der Schonfrist. Beim Wiedererscheinen wird die Zuordnung geleert. Auch automatische Runeneffekte wie Dornen, Kettenblitz, überspringende Glut und mythisches Feuer oder Eis prüfen das Ziel. Der Spielstand benötigt keine Migration.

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
- [KI-Spieler ab K22](KI-SPIELER.md). Die Hausbesuche verwenden die normalen Eingänge und prüfen bei Ankunft erneut die Rechte. Für den Dialog nutzt der Spielserver das öffentliche Wissenspaket zum eigenen Build oder die lokal verfügbaren Handbücher. Ein Test mit dem produktiven Sprachmodell steht aus.
- Nach 60 Sekunden ohne Treffer erholen sich Weltbosse um 0,5 % des maximalen Lebens pro Sekunde, solange sie kein Ziel haben. Grüne Kreuze zeigen die Heilung am Boss und in der Weltbosskarte. Jeder Treffer startet die Wartezeit erneut. Champions, Ereigniswellen, Beute und Schaden bleiben unverändert.
- Alle 74 regionalen Betriebe und öffentlichen Gebäude haben bewegte Details. Neu sind unter anderem Brotdampf, schwingende Kräuter, Fischernetze, Stoffbahnen und Wimpel. Marktstände, Brunnen und der Palast haben eigene Aufsätze. Der Rauch folgt wechselndem Wind und steigt im Norden dichter und höher auf. Die Obergrenzen für Rauch, Dampf und Funken bleiben bei 70 und auf niedriger Grafikstufe bei 19 Partikeln.
- [Erholung der Weltbosse](WELTEREIGNISSE.md). Die gemeinsame Bedingung in `server/worldboss.js` steuert die Berechnung in `server/game.js` und das Merkmal `recovering` in `server/hunts.js`. Eine isolierte Speicher- und Ladeprobe mit identischen Testwerten für alle acht Bossarten bestätigte, dass angebrochene Lebenspunkte erhalten bleiben. Die beweglichen Fassaden nutzen die bestehenden Entfernungsstufen und den geteilten Wind in `client/townMotion.js`.
- Lokale Browserprüfung der Heilung mit einem simulierten Wurzelkönig vor und nach einem Treffer sowie 3D-Sichtprüfung von Läden, Hafen und Sondergebäuden. Die Spielhilfe und das Webhandbuch erklären die Erholung in vier Sprachen. Ein Gerätetest auf dem iPad steht aus.

- Die drei südlichen Wohnwege in Goldhain bleiben auf der Höhe des Stadtkerns. Auch die erhöhten Zugänge in Falkenfels und Hochquell sind geglättet.
- [Ortsplanung](ORTSCHAFTEN.md). Die Höhenberechnung in `client/relief.js` berücksichtigt beim Weltaufbau die erweiterten Grundstücke und Zufahrten. Die regionalen Plateaus und Bachläufe bleiben erhalten.
- 1.878 Tests im Gesamtlauf und vier separate MCP-Tests bestanden. Lokale 3D-Prüfung der Waldlichtung mit Spielfigur sowie von Froschsprung, Küste und Bergkämmen. Die 35 Landschaftstests prüfen unter anderem beide Grafikstufen. Der Kameraschwenk zeigt die vier Auslagen im lokalen WebGL-Spielrenderer. Prüfung aller 1.578 Wegeabschnitte in zehn Orten und lokaler 3D-Vergleich am Standort X −120, Z 251. Die Kopie aus 1.3.131 ließ sich zweimal laden. Alle 729 Spawnpunkte blieben unverändert und frei.

Am **30. Dezember 2026** ging **1.3.132** mit [b16948e](https://github.com/lweberru/eichenwacht/commit/b16948e8cc6621b34156b5ec77cc0957baba2852) und Build `de78811cd000` in Produktion. Geprüft wurden Mount, Dienste, Timer, HTTPS und WebSocket, 28 Clientdateien und vier Sprachfassungen. Der Folgeplan ist leer.

Die Sicherungen vor und nach dem Wechsel bestanden Prüfsummenvergleich und zweimaliges Laden. Alle Konten, Figuren, Häuser, Spawnpunkte und erkundeten Kartenfelder blieben erhalten. Ein Kartenfeld kam hinzu. Bei einer menschlichen Figur änderte sich der Rucksack zusammen mit Bewegung, Kampf und Fertigkeiteneinsatz. Bei zwei KI-Figuren änderten sich Rucksack und Aufträge. Die Ladeprobe mit jeder der beiden Sicherungen ließ sämtliche Rucksäcke unverändert.

## 1.3.131 · Kampfstatistik, Weltbosse, Tierfährten und Adminbefehle · 29. Dezember 2026 · live

Am **29. Dezember 2026** ging **1.3.131** mit [6f43fba](https://github.com/lweberru/eichenwacht/commit/6f43fba2f48e25b3fa85c71d3cac6c957e9b33df) und Build `cff4fd939b90` in Produktion. Sicherungen vor und nach dem Wechsel mit Prüfsummen und Ladeproben bestätigt. Alle Konten, Figuren, Häuser, Karten und bisherigen Spawnpunkte erhalten, sechs Weideplätze ergänzt. Geprüfte Werte menschlicher Figuren unverändert. Bei einer KI änderten sich Inventar, Ausrüstung, eine Fertigkeit und Staub. Mount, Dienste, Timer, HTTPS, WebSocket, 29 Clientdateien, vier Sprachen und MCP-Abfrage zur Spaltrune geprüft. Folgeplan leer. Die Erfassung beginnt mit der Aktivierung. Keine Hochrechnung aus früheren Sicherungen und keine Änderung am Balancing.

- Adminaktion `startBoss` in `server/accounts.js` nutzt `Hunts.startBoss`. Auswahl aus `client/finds.js` im Bereich **Weltereignisse & Weltbosse**. Die Pause der Automatik bleibt bestehen. Bossrufe werden protokolliert und als reguläre Kämpfe gewertet.
- `server/fauna.js` ergänzt in Standardwelten mit vorhandenen Herden einmalig sechs Tiere. `herdVersion: 2` schützt entfernte Gruppen. `server/spawns.js` und `server/herds.js` nutzen unbearbeitete Herdenpunkte als Bestandsplätze, individuelle Adminpositionen bleiben fest. `world.json` speichert unter `herdRest` nur die Wiederkehrzeiten der fehlenden Tiere. Die Weiden werden beim Start und Wiedererscheinen im passenden Lebensraum neu gewählt.
- `server/abilities.js` wählt bei gezielter Suche über die Aktion `track` eine Tierart. Die erste Fährte simuliert die Ankunft auf der Weide, danach folgen echte Schritte. Maximal 44 Punkte je Tier bleiben im Arbeitsspeicher. Nur die suchende Sitzung erhält nahe, lesbare Abdrücke, ohne Zielposition oder Kartenmarke. `client/footprints.js` bündelt sie in einem Zeichenaufruf. `client/rareBeasts.js` ergänzt die bestehenden Tiermodelle an Kopf oder Schweif. Die Fernansicht teilt sich die Grundgeometrie mit dem jeweiligen Tier.
- [Zählweise](WELTEREIGNISSE.md) und [Bedienung](../README.md#homepage-statistik). `server/combatStats.js` führt Tageswerte, Gesamtstände und die letzten 24 Bossabschlüsse innerhalb von `world.json`. `server/game.js`, `hunts.js`, `defeat.js` und `events.js` melden tatsächliche Treffer, Tode und Ausgänge. Die Auswertung zählt keine Beutevergaben.
- `server/accounts.js` liefert die Auswertung ausschließlich über die geschützte Adminabfrage. `client/statistik.js`, `traffic.js`, `combatPanel.js` und `statistik.css` zeigen die vier Gruppen und die Bosschronik in vier Sprachen. Die separate Besucherdatei bleibt unverändert.
- In **Chat → / Befehle** wechselt **←/→** am Eingabeende oder **↑/↓** durch die Vorschläge. **Tab** oder Antippen übernimmt die markierte Wahl. `/item Glutrune Legendär 1` setzt den Bestand auf eins. Auch die frühere Schreibweise mit Mittelpunkt bleibt gültig. [Waffenrunen](HANDBUCH.md#legendäre-waffenrunen-im-kampf) erklären die Unterschiede zwischen Monsterkampf und PvP sowie die Zutaten beim Umformen.
- Browserprüfung mit Tastatur und Touch für Auswahl, Nachladen der Namen, Übernahme, Bearbeiten der Menge und Versand bestanden.
- Statistik mit Spielstandkopie aus 1.3.130 zweimal geladen, vier Sprachen bei 390 und 1.024 Pixeln geprüft. 100.000 simulierte Abschüsse über 100 Tage ergeben rund 69 kB für 39 Arten.
- 1.861 Tests bestanden. Alle 266 deutschen und englischen Runenbezeichnungen in der Vervollständigung geprüft. Zusätzlicher Test der Weidewahl mit 960 Platzierungen in einer lokalen Spielstandkopie. Alle hatten eine Einstiegsfährte im passenden Lebensraum. Tierwahl, Bossruf und Abbruch lokal in Chromium mit Touch geprüft. Der Praxistest auf dem iPad steht aus.

## 1.3.130 · Freie Türen, Ortschaften und Wald · 29. Dezember 2026 · live

Am **29. Dezember 2026** ging **1.3.130** mit [d6e2071](https://github.com/lweberru/eichenwacht/commit/d6e2071bb19e85c91121cf0cecd738635ff433e5) und Build `604f8fae1339` in Produktion. Sicherungen vor und nach dem Wechsel mit Prüfsumme und Ladeproben bestätigt. Alle Konten, Figuren, Häuser und Spawnpunkte erhalten, kein Kartenverlust. Während des Spiels kamen Beute und erkundete Felder hinzu. Mount, Dienste, Timer, HTTPS, WebSocket, 15 Clientdateien und vier Sprachen geprüft. Folgeplan leer.

Die Änderungen für **1.3.130** betreffen ausschließlich die Darstellung und den Ton. Die Werkstatt- und Wirtshausschilder wurden nach Rückmeldung verkleinert und angehoben. Der bisherige Mindestabstand von 2,35 m über dem Boden übersah sowohl den 2,86 m hohen Türflügel als auch das erhöhte Podest in Eisbucht. Künftig zählt die Oberkante der fertigen Tür samt Rahmen.

- [Ortschaften](ORTSCHAFTEN.md) beschreibt Grenzen und Technik. `workshops.js`, `models.js`, `regionalBuildings.js` und `woodSigns.js` teilen sich die Befestigungspunkte. `townMotion.js`, `townAir.js`, `architectureKit.js`, `windowLights.js` und `harbourMotion.js` liefern die Bewegung in `view.js`. Die Ortsvorschau in `ortschaften.js` nutzt ebenfalls Wind und Fensterlicht.
- `songbirds.js` reicht die tatsächlichen Vögel über `view.js` und `client.js` an `sound.js` weiter. `birdCalls.js` erzeugt kurze Rufe über Web Audio mit Entfernung und optionaler Stereorichtung. Keine zusätzlichen Mediendownloads.
- 1.850 Tests bestanden. Neue Prüfungen in `tests/regionalBuildings.test.js` und `tests/graphics.test.js`. Lokale Chromium-Probe mit acht Fassaden in insgesamt vier Sprachen und isolierten Spielszenen in Lichtfurt, Königsforst und Dornhafen. Die Rufe wurden separat in einem Offline-Audiokontext gerendert. Die Leistung auf einem echten iPad bleibt offen.

## 1.3.129 · Tastenprofile, Holzschilder und Kampfdauer · 29. Dezember 2026 · live

Am **29. Dezember 2026** ging **1.3.129** mit [c6a7d19](https://github.com/lweberru/eichenwacht/commit/c6a7d194c3a62c9e89bd48fb1883dbf4fda6ed6c) und Build `9a8563840731` in Produktion. 1.847 Tests bestanden. Sicherung samt Prüfsumme, Migration, Datenträger, Dienste, HTTPS und WebSocket, neun Dateien und vier Sprachfassungen geprüft. Figuren, Rollen, menschliche Inventare und erkundete Karten erhalten. OpenTofu meldet keine ausstehenden Änderungen. Für die [Tastenprofile](TASTATUR.md) sind `client/keyProfiles.js`, `abilityKeys.js`, `keyDesk.js`, `client.js`, `ui.js` und `skillMenu.js` maßgeblich. Profilwahl und individuelle Belegung bleiben lokal je Figur. Beim Start einer neuen Belegung gilt Kampf, Tab wechselt von Hand. Die grafische Tastatur lässt sich über 0 oder die Einstellungen öffnen. Browserproben in Chromium prüften den Tausch, Rücknahme, Sprint, Eröffnung und das Abenteuerprofil.

[Ortsbild](ORTSCHAFTEN.md) mit Schildern in `client/woodSigns.js`, `workshops.js`, `regionalBuildings.js`, `frontages.js`, `lichtfurtStreet.js` und `view.js`. Die Ladenaufschriften teilen sich eine Textur und einen Zeichenaufruf. 3D-Proben der Modelle und Zufahrten liegen vor. Vorschläge für bewegte Details bleiben offen.

[Kampfvergleich und Regeln](WELTEREIGNISSE.md) in `client/progression.js`, `server/training.js` (vitalsVersion 2), `events.js`, `frontier.js`, `hunts.js`, `battleObservation.js`, `game.js`, `dungeons.js` und `worldboss.js`. Ereignisgegner werden erst bei ihrer Erzeugung angepasst. Die Begrenzung auf 75 % pro 1,5 Sekunden zählt nur tatsächliche Verluste durch denselben Weltboss im erweiterten Kampfsystem. Beim Sichern und Prüfen des Spielstands die anteilige Umrechnung der Leben berücksichtigen. Keine Modellgewichte geändert.

1.847 Tests bestanden. Die acht Weltbossarten behalten im Extremgebiet jeweils den bisherigen Maximalwert. Rückmeldung zu ganzen Wellen und Bosskämpfen mit mehreren Teams sowie iPad-Bedienung einholen.

## 1.3.128 · Holzwegweiser · 29. Dezember 2026 · live

Die Schilder in `client/models.js` richten ihre Bretter nach dem ersten Straßenabschnitt aus. `client/wayfinding.js` bestimmt die feste Vorderseite und prüft Klicks auf die Bretter. `client/signBoards.js` zeichnet alle Inschriften eines Wegweisers auf eine gemeinsame Textur. `client/view.js` gibt sie beim Entfernen frei und erneuert sie bei Sprachwechsel. Die Karte, das Lesen und die Routenwahl bleiben erhalten. Keine Änderung der Spielstände.

1.839 Tests bestanden. Der WebGL-Vergleich für alle 29 Schilder zeigt die Beschriftung nur von der Vorderseite. Die Prüfung auf echter iPad-Hardware steht aus.

## 1.3.127 · Runenwerkstatt · 29. Dezember 2026 · live

[Werkstatt](RUNENKUNST.md#runenwerkstatt--13127) mit fünf Plätzen, Suche, Gütefilter, animierter 3D-Ansicht und getrennten Bereichen für Runenwörter, mythische Rituale und Übungspuppe. Einstieg über `client/runeWorkshop.js`, `client/runeDesk.js`, `client/runePreview.js`, `client/runeBook.js` und `client/ui.js`. Die vorhandenen Serverprüfungen und Spielstände gelten unverändert.

1.838 Tests bestanden. Browserproben mit Beispielbestand für alle vier Bereiche, Maus, Tastatur, simulierte Touch-Eingaben, Animation, reduzierte Bewegung und Symbol bei fehlendem WebGL bestanden. Die Prüfung auf echter iPad-Hardware steht aus.

## 1.3.126 · K21, Wildnis und Orientierung · 29. Dezember 2026 · live

[Persönliches Gedächtnis](KI-SPIELER.md#k21--persönliches-gesprächsgedächtnis--13126). Nur bestätigte Kurznotizen pro Figurenpaar. Keine Übernahme aus alten Gesprächen. Direkte Ansprache erzeugt Vorschläge ohne zweiten Modellaufruf. Die bestehende Datensicherung umfasst die Notizen. Die Ergänzung der Wildnis in `server/wilderness.js` läuft einmal je Standardwelt und prüft auch vorhandene Lichtungen. Karteninfos nutzen die tatsächlich gezeichneten Positionen, einschließlich versetzter Auftrags- und Teamsymbole. Kampfstärken und Ausrüstung bleiben unverändert.

1.836 Tests bestanden. Modellprobe mit erfundenem Dialog, Touch-Probe für die Erinnerungen und Kartenprobe mit allen Ansichten bestanden. Gemeinsam mit 1.3.123 bis 1.3.125 veröffentlicht. Die früheren Angaben zur Produktion in den Abschnitten darunter beziehen sich auf den jeweiligen Entwicklungszeitpunkt.

Die private Sicherung vor und nach dem Wechsel wurde mit Prüfsumme und isolierter Ladeprobe geprüft. Konten, Häuser und Karten sind identisch. Alle Figuren sind vorhanden. Bei Menschen sind die geprüften Inventar-, Ausrüstungs- und Auftragsfelder gleich. Bei einer KI stieg der Zähler abgeschlossener Aufträge zusammen mit Änderungen an Aufträgen und Inventar. 684 bisherige Spawnpunkte unverändert, 39 neue Gruppen, 474 → 569 Landgegner, nach erneutem Laden kein weiterer Zuwachs. Der anschließende OpenTofu-Plan war leer.

## 1.3.125 · K20 · 29. Dezember 2026 · im Repository

[Gesprächsführung und Prüfung](KI-SPIELER.md#k20--freie-gespräche-in-der-rolle--13125). Produktion unverändert 1.3.122. `server/agentDialogue.js` gibt der Figur eine eigene Sprechweise. `server/freeConversation.js` trennt Gespräch und Handlungsfreigabe. Die tatsächlichen Zuhörer bestimmen den Gesprächsverlauf. Die direkte Anrede bleibt eine zusätzliche Bedingung für die Bestätigung eines Plans. `server/agentSocial.js` hält private und mitgehörte Nachrichten getrennt. Alte Gesprächsausschnitte werden weder gelöscht noch für neue Antworten verwendet.

Alle 1.831 Tests bestanden. Die Modellprobe nutzte ausschließlich erfundene Figuren in einer isolierten Welt. Verläufe und Beispiele stehen in K20. Nächste Praxisprobe mit einer gemischten Gruppe und Spracheingabe nach einem Spielupdate. 1.3.123 und 1.3.124 sind ebenfalls noch nicht produktiv bestätigt.

## 1.3.124 · P05 bis P08 · 29. Dezember 2026 · im Repository

Bestätigte Produktion bleibt 1.3.122 mit „Anwenden“. Keine Änderungen an Testwelt oder Trainingsrechner. Kein öffentlicher Modellschlüssel und kein Release-Paket veröffentlicht. [Technik und Kontrollserie](KAMPFMODELLE.md#freigabe-und-betrieb-ab-13124) und [Betriebsanleitung](SERVERBETRIEB.md#modellpakete-verwalten).

`server/modelStore.js` verwaltet Auswahl und Rücknahme. `tools/catalog.mjs` prüft signierte Veröffentlichungen. `tools/lernarena/packageTrial.mjs` vergleicht die ausgewählte Kombination mit einem bereitgestellten Paket. Nur explizites `--apply` erlaubt bei bestandener Prüfung eines stabilen Kandidaten einen Wechsel durch das Labor. Die Auswahl ist von der lokalen Erfahrung unabhängig. Die Speicherbereinigung bleibt zunächst aus.

1.826 Tests bestanden. Chromium mit Testdaten und Touch prüfte Freigabe und Sperre sowie die bisherige Regionalauswahl. Der Kontrolllauf mit neu verpackter Basis zeigte 320 gleiche Ergebnisse. Die gesonderte signierte Freigabeprobe wechselte nur in einer Wegwerfkopie. Das absichtlich untaugliche Spielernetz führte zu 19 Auffälligkeiten. `node tools/lernarena/roads.mjs` lieferte zweimal identische Planvergleiche.

Als Nächstes einen echten Kandidaten im Vergleich ohne Freigabe prüfen und Unterschiede nach Rollen und Erfahrungsstufen betrachten. Die 1.3.123-Wegwahl auf mehreren echten Abenden beobachten, sobald diese Version oder eine neuere eingespielt ist. Vor Laborbereinigung die Vorschau am Ziel prüfen. Bei Grafikaufträgen die gemeinsame Sperre verwenden.

## 1.3.123 · W02 und W03 · 29. Dezember 2026 · im Repository

Produktion bleibt auf 1.3.122 mit „Anwenden“. [Konzept](KAMPFMODELLE.md#w02--wandel-über-sieben-tage) und [Betriebsanleitung](SERVERBETRIEB.md#5-kampfmodelle-auswählen). `server/worldHistory.js` verwaltet Tagesstände und die letzten 48 Hinterhaltsorte öffentlicher Wagen. `server/regionalRecovery.js` meldet entschiedene Geleite, `server/navigation.js` berücksichtigt die Erfahrungen bei der freien Wegwahl. Keine neue Modellversion nötig. Die lokale Wahl bleibt beim Update erhalten. Alte Erfahrungswerte behalten ihr Gewicht. Die Tagesansicht beginnt mit den ersten neuen Beobachtungen.

1.821 Tests bestanden. Eine Kopie des Produktionsstands 1.3.122 ließ sich isoliert übernehmen und nach einem simulierten Wegereignis mit allen bisherigen regionalen Summen wieder laden. Der Touch-Test in Chromium bei 1.180 × 820 Pixeln mit fiktiven Daten prüfte die Regionsauswahl, Aktualisierung und Bedienung der Schalter. Der Fernkontertest verwendet eine reproduzierbare Straße, damit zufällige Deckung das Ergebnis nicht verfälscht. Beim nächsten Spielupdate die Beobachtungen mehrerer Abende und die tatsächliche Nutzung möglicher Umwege vergleichen.

## 1.3.122 · W01 Regionale Gewohnheiten · 29. Dezember 2026 · live

Produktion läuft mit [6a3a6fc](https://github.com/lweberru/eichenwacht/commit/6a3a6fc), Build 198d629db1ac… und gespeicherter Wahl „Anwenden“. Die temporäre Startvorgabe wurde nach der ersten Speicherung zurückgenommen. Die private Testwelt blieb unverändert. Kampfmodell und Artverhalten aktiv, erste Beobachtung gespeichert. [Modellpfade, Spielstand und Architektur](KAMPFMODELLE.md#wo-liegen-modelle-und-erfahrungen).

Sicherung vor dem Wechsel, Prüfsummen und isolierte Ladeproben erfolgreich. Alle Konten und Figuren erhalten. Nur KI-Figuren hatten zwischen den Sicherungen veränderte Fertigkeiten, Inventare, Bücher oder Aufträge. HTTPS, WebSocket, Sicherungstimer, Regelwissen 1.3.122 und leerer OpenTofu-Folgeplan bestätigt. Im Release-Lauf bestanden 1.817 von 1.818 Tests. Die Prüfung des Ork-Fernkonters auf zufälliger Straße bestand beim erneuten Lauf aller zwölf Tests der Datei.

[Konzept, Prozessgrafik und nächste Schritte](KAMPFMODELLE.md#wie-die-spielwelt-eigene-erfahrungen-sammelt) und [Betriebsarten](SERVERBETRIEB.md#5-kampfmodelle-auswählen). Ziel ist nachvollziehbarer Wandel, auch wenn die Siegquote gleich bleibt. Der lokale Kreislauf ergänzt die Modellpakete und den freiwilligen Paarvergleich im Labor.

`server/main.js` startet `server/worldExperience.js` unabhängig vom Laden und Wechseln der Modelle. Nur der Spielserver schreibt regionale Summen ins Feld `worldExperience` der Welt. Die Einstellung `worldLearning` beginnt ohne Vorgabe mit `observe`. Die Verwaltung kann auf `active` oder `off` wechseln. Änderungen der KI greifen in `server/decisions.js`, `server/agentTactics.js` und `server/monsterAI.js`. Die Netzgewichte und die GPU-Pipeline bleiben unverändert.

`npm test` mit 1.817 bestandenen Tests einschließlich Mehrspieler-Neustart, Adminrechten und fünf Tests in `tests/worldExperience.test.js`. Eine Stichprobe nach dem Produktionsstart ergab 28 berücksichtigte Begegnungen in zwölf Landschaften. Bei drei Begegnungen im Irrlichtermoor zeigte sich eine erste schwache Tendenz zu engeren Bögen bei Wasserwesen. Eine belastbare Aussage über das Balancing braucht einen längeren Vergleich.

## MCP 1.10.0 · Regelwissen zum Spielbuild · 29. Dezember 2026 · live

Bei der OpenTofu-Aktivierung erzeugt `infra/knowledge.sh` das öffentliche Regelwissen aus dem geprüften Spielbuild. `wissensstand` und die drei Suchwerkzeuge zeigen beiden Rollen die Versionen und `aktuell`. Bei einem fehlerhaften Wechsel bleibt der letzte gültige Stand mit Warnung lesbar. [Betrieb und Nachlieferung](../infra/README.md#mcp-dienst).

Geprüft mit 1.808 Spieltests, vier zusätzlichen Labortests und vier MCP-Tests. Der lokale Wechsel 1.3.120 → 1.3.121 → 1.3.120 gelang ohne MCP-Neustart.

Live bestätigt mit [f46067d](https://github.com/lweberru/eichenwacht/commit/f46067dc41b5f8aefc7ae4aa5cdaffed1454a255) ohne Spielneustart. Wissen und Spiel melden 1.3.120, 1.068 Einträge und 318 Gegenstände. Die Suche nach „Kräuterbuch“ liefert drei Treffer. Nach dem nächsten Spielrelease den automatischen Wechsel mit `wissensstand` prüfen.

## Privater Lernvergleich · 29. Dezember 2026 · Labor

[Konzept und Qualitätsschwellen](KAMPFMODELLE.md#gemeinsames-lernen-im-privaten-labor) und [Aufruf](SERVERBETRIEB.md#7-freiwillige-menschliche-spielbeispiele) ergänzen 1.3.121. Auf dem autorisierten Entwicklungsrechner startet `bash tools/lernarena/compare.sh` den Vergleich mit S7. Für eine andere synthetische Basis absolute Gewichtsdatei und Seriennummer anhängen. Der freigegebene Datenstrom bleibt im privaten Vergleich. Der alte Direktaufruf mit `--human` ist deaktiviert. Kein Zeitplan auf unserer Infrastruktur geändert.

Prüfstand mit 1.811 bestandenen Tests im Gesamtlauf und einem im Einzelaufruf bestandenen Mehrspieler-Neustarttest nach Zeitüberschreitung. Die erste echte Probe blieb unter der Mindestmenge. Bei `insufficient` keine Aussagen über einen Modellgewinn ableiten. Nächster Schritt ist eine erneute Auswertung mit mehr unterschiedlichen Kampfsituationen und mehreren Serien. Keine Gewichte, privaten Berichte oder Einzelfälle veröffentlichen. Die Spielversion und der letzte bestätigte Live-Stand bleiben unverändert.

## 1.3.121 · Eigenständiger Server und Kampfmodelle · 29. Dezember 2026 · im Repository

[Betreiberanleitung](SERVERBETRIEB.md) und [Konzept mit Datenwegen](KAMPFMODELLE.md) erklären den CPU-Betrieb mit S7, S13 und M2, die Verwaltung eigener Pakete, lokale und getrennte Trainingsrechner sowie optionale Dienste. Mit `npm run models -- status` die Auswahl für das jeweilige `SAVE_FILE` prüfen. Ein Betreiber kann eine vollständige Kombination ohne Neustart laden und zurückwechseln. Neue Welten starten ohne Erfassung menschlicher Beispiele. Bestehende Lernverzeichnisse bleiben berücksichtigt.

1.808 Tests bestanden. In einer frischen Installation blieben die Spielverbindung beim Paketwechsel und bei der Rücknahme erhalten. Die Prüfung wies eine falsche Prüfsumme ab. Ein isolierter GPU-Zyklus ohne private Beispiele und Berichtsschlüssel ergab in je 3.072 Kämpfen 2.973 Siege und 85 Todesfälle beim Kandidaten gegenüber 2.971 und 83 bei der Referenz. S7 blieb Trainingsbasis. Die bestehende GPU-Serie und die beiden Spielwelten blieben unverändert auf ihrem bisherigen Stand.

Weiter offen ist P05 für signierte, getrennt beziehbare Pakete. Zuletzt bestätigter Live-Stand ist 1.3.120.

## 1.3.120 · Monster mit Kurzzeitgedächtnis · 29. Dezember 2026 · live

[Monster-KI M13–M16](MONSTER-KI.md) ergänzt 39 Kampfarten um bis zu 20 Sekunden taktische Erfahrung je Ziel. Rückzüge, Finten, wiederholte Schadensflächen und entkommene Beute beeinflussen die nächsten Schritte. Bewegungsvorlieben bleiben für ein Manöver stabil. Die bisherige Steuerung steht unter Weltverwaltung → Weltregeln weiter zur Verfügung. Der Stand enthält auch die Lagerfeuer- und Grafikänderungen aus 1.3.119.

1.803 Tests und private Spielprobe bestanden. Spielcode `7b461a1`, öffentlicher Build `2234f5b541f9`, private Lernwelt `eeb724910e0c`. Beide Welten melden S7, S13 und M2+ aktiv. Öffentliche Verbindung und vier Sprachen geprüft.

Je 1.682 Spielersiege in 2.000 gepaarten Startlagen. Todesfälle insgesamt 667 → 670, bei Weltbossen 358 → 368. 73.008 Planungen in Bewegungsproben ohne Fehler. 0,61 ms im 95. Perzentil für 100 gleichzeitig aktive Monster. Weltbosse, Wassergegner und iPad-Teleports weiter beobachten.

## 1.3.119 · Private Lernwelt · 29. Dezember 2026

Spielcode `2371091` für die private Probe. Die öffentliche Welt blieb damals auf 1.3.118. [Monster-KI](MONSTER-KI.md) führt die Prüfergebnisse und die offenen Freigabeschritte.

- 39 Kampfarten teilen neun Verhaltensprofile mit Mischformen und individuellen Abweichungen. Zwei Vergleichsgruppen mit je 2.000 Kämpfen ergeben 1.682 Siege für S7 gegen S13 und 1.680 gegen M2. Bei Weltbossen sinkt die Zahl der Siege von 99 auf 96 aus 128. Den neuen Spielerstand wegen deutlich mehr Todesfällen zurückgestellt.
- Im Testmenü vier zusätzliche Übungsgruppen und ein eigener Wechsel für Artverhalten. In der Weltverwaltung unter Weltregeln lässt sich M2 separat schalten. Nur mit geprüftem Zusatzmodell verfügbar. Die Homepage enthält eine aufklappbare Tabelle für alle neun Familien und die Weltbosse in vier Sprachen. Diese Messwerte sind ein fester Prüfstand.
- Feuer machen bleibt draußen auf der ersten Skills-Seite mit Holzbedarf und Sperrgrund. Im Ort erklärt Schlafen, dass kein Feuer nötig ist. Die Serverregeln sind unverändert. Im Nordfrost-Test stieg die Figur vom Frostschimmel ab und entzündete ihr Lagerfeuer mit 717 → 715 Holz.
- Konstante Anzahl von Punktlichtern in der Außenwelt. Fackel und zwei lokale Lichtquellen, bei Konkurrenz die beiden nächstgelegenen. Flammen und Leuchtsprites bleiben sichtbar. Wiederholt langsame Schattenbilder halbieren für sechs Sekunden die Aktualisierungsrate der Schattenkarte. Die Bewegungsprognose verteilt größere Korrekturen unterhalb der Teleportschwelle. Die Leistungsanzeige ergänzt die Änderungen der Programm- und Texturzahl beim langsamsten Bild sowie die Häufigkeit langer Bilder und Timerpausen.
- Browserprobe mit simuliertem Ortswechsel von Nordfrost nach Lichtfurt bei Dämmerung. 39 → 13 Aufrufe von `linkProgram` in den ersten beiden Bildern, beim Lichtwechsel in Lichtfurt 39 → 6. Messung mit unterdrückten Zeichenaufrufen im lokalen Chromium. Keine Messung der tatsächlichen GPU-Dauer in Safari. Auf dem iPad stand zuvor bei einem Bild 4.087 ms im WebGL-Abschnitt. Persönliche Nachprüfung offen.
- 1.799 Tests bestanden. Private Spielprobe mit vier zusätzlichen Gruppen, Wechsel zwischen den Modi und Rückkehr bestanden. VPN-Stand `e84aff30fc61` mit bisherigem privaten Spielstand. Anmeldung und beide Schalter im Browser bestätigt.

## 1.3.118 · Kampfmodus, Teams und Kontoschutz · 29. Dezember 2026

Spielcode `ede6b36`, Produktionsbuild `b0b2752edb6b`. Alle 1.786 Tests, Modellvergleich und Spielprobe bestanden. Im isolierten Browser beide Modi, Wechsel im Kampf, Passwortfehler und erfolgreicher Passwortwechsel samt Rückwechsel geprüft. Beide Welten melden die freigegebenen Modelle als aktiv. HTTPS, WebSocket, acht Clientdateien, vier Sprachen und abschließender OpenTofu-Plan geprüft. Sicherungen vor und nach dem Wechsel geladen. Konten, Karten, Häuser, Spawnpunkte und die geprüften Ausrüstungs- und Fortschrittsfelder menschlicher Figuren unverändert. Zwischen den Sicherungen veränderte sich der Spielstand zweier KI-Figuren.

Nach der privaten Spielprobe für die öffentliche Welt freigegeben. Standard mit den geprüften Ständen S7 und S13. Sofortiger, dauerhafter Wechsel unter **Weltverwaltung → Weltregeln → Kampf-KI**. Bereitstellung, Grenzen und Rückfall in [LERNARENA.md](LERNARENA.md). Nur freigegebene Gewichte, kein automatisches Nachladen. Mehrteam-Balance im Spiel weiter beobachten.

Teamfarbe und gegenseitiger Schutz vor Angriff und Diebstahl haben Vorrang vor Karma. Nach Austritt oder Ausschluss noch zehn Sekunden Schutz für die betroffenen Paare. In der Figurenauswahl unter **Kontoschutz** das eigene Passwort ändern. Andere Sitzungen und gespeicherte Anmeldungen verfallen, der Wiederherstellungscode bleibt gültig.

## Private Lernwelt · 29. Dezember 2026

Aktuell 1.3.120 aus `7b461a1` unter `.private/lernarena/preview120/`. Dieselben Zugangsdaten und derselbe Dienst wie bisher. Die Modellauswahl ist im privaten Spielstand gespeichert. Nächster Schritt ist die persönliche Sichtprüfung einschließlich der Weltbosse sowie der Teleport- und Lagerfeuertest auf dem iPad. Die öffentliche Welt verwendet ebenfalls M2+. Die Vorschau enthält zusätzliche lokale Testfunktionen und darf nicht als öffentliches Paket verteilt werden.

### Vorgängerstand 1.3.118

Separate Spielprobe aus 1.3.117, aktualisiert auf 1.3.118 mit einer ausgewählten Figurenkopie, sieben KI-Profilen und 684 Spawnpunkten. Über **Testwelt** zwischen der bisherigen Steuerung und den festen Modellen für KI-Figuren (Serie 7) und Verfolgung (Serie 13) wechseln. Jorin kämpft auf einer Lichtung gegen Wolf, Bär und Ork. Die längere Übung vervierfacht ausschließlich die Lebenspunkte der drei Übungsgegner. [Bedienung, Grenzen und Betrieb](LERNARENA.md#private-spielprobe-auf-basis-von-13117).

Anmeldung, gerenderte Szene, Modellaufrufe, beide Übungen, Wechsel und Rückkehr am Workserver geprüft. Der Betreiber hat den persönlichen VPN-Test durchgeführt und die Umstellung mit Rückschalter freigegeben.

Der temporäre Benutzerdienst `eichenwacht-lernwelt` läuft bis zum Stoppen oder Neustart des Rechners. Vorheriger Stand unter `.private/lernarena/preview118/`. Bestehenden Spielstand übernommen und Anmeldung bis zur Figurenauswahl geprüft. Die Vorgängerkopie bleibt privat. Kein Export, keine Trainingsaufnahme. Nach einem Rechnerneustart den Dienst aus dieser Kopie mit leerer Umgebung und derselben privaten Netzbindung neu starten. Die nächsten Schritte sind Beobachtungen mit beiden Steuerungen unter gleichen Bedingungen und eine getrennte Bewertung der Weltbosskämpfe mit mehreren Teams.

## Weltbossjagd · 1.3.117 · 29. Dezember 2026 · live

Spielcode `6b91b12`, Build `93c48f6036f9`. 111 Nachprüfungen samt Sprachversionen, Start und Neuladen im Browser, HTTPS und WebSocket bestanden. Sicherungen vor und nach dem Wechsel mit Prüfsummen und Ladeprobe bestätigt. Konten, Karten und geprüfte menschliche Figuren unverändert. Unterschiede bei Rucksack und Aufträgen aktiver KI-Figuren. Dienste aktiv, abschließender OpenTofu-Plan ohne Änderungen.

Mehrere unabhängige Teams können dieselbe Jagd bestreiten. Die persönliche Beuteschwelle beträgt 80 % geteilt durch vier bis 16 aktive Überlebende mit je mindestens 2 % Beitrag. Für den Weltboss gilt ein Zeitfenster von 90 Sekunden, sonst bleiben es 60. Das Team des letzten Treffers erhält bei voller individueller Beteiligung je eine zweite gebundene Marke und 100 Gold. Voraussetzung sind 2 % Beitrag des Schützen oder Angreifers und die Teamzugehörigkeit beim letzten eigenen Beitrag und beim Sieg. Andere Teams behalten ihre regulären Chancen. Kein zweiter Ausrüstungswurf und kein doppeltes Training.

Sieben Reviere schützen bis 50 m um den Erscheinungsort gegen PvP und Diebstahl, einschließlich 15 Sekunden Nachschutz. Grimmfaust bleibt unter den normalen Weltregeln umkämpft. Hinweise in Ereignis, HUD, Karte, Beutehilfe und Handbuch in vier Sprachen. 1.782 Tests bestanden. Keine Modellgewichte und keine neue Kampfsteuerung im Spielrelease.

## Lernarena · 1.3.116 · 29. Dezember 2026 · live

Spielcode `fba3586` auf GitHub und live, Build `4eba69ca244b`. Sicherungen vor und nach dem Wechsel mit Prüfsumme und Ladeprobe bestätigt. Konten, Karten und geprüfte Spielerfiguren erhalten. Änderungen an Fertigkeiten, Taschen und Aufträgen nur bei aktiven KI-Figuren. Dienste, HTTPS und WebSocket geprüft, abschließender OpenTofu-Plan ohne Abweichung.

[Gesamtkonzept](LERNARENA.md#dauerhaftes-lernen-und-gemeinsame-freigabe) · Die Homepage vergleicht neue Abenteurermodelle auf 768 festgelegten Kämpfen mit identischen Gegnern. Drei Linien zeigen Solosiege, Siege ohne Verlust einer Figur und Siege gegen Champions. Weitere Reihen und einzelne Versuche lassen sich aufklappen. Die Monsterverfolgung hat eigene Testwege. Wechselnde Übungsgegner verändern diesen Maßstab nicht. Alle 1.777 Tests bestanden. Touch, Tastatur, schmale und große Bildschirme sowie alle vier Sprachen im Browser bis Serie 13 live geprüft.

Das GPU-Labor startet alle sechs Stunden und veröffentlicht nach Abschluss nur zusammengefasste Ergebnisse. Nach Serie 13 bleibt Serie 7 die Laborbasis. Nächster Schwerpunkt sind Champions und ihre Gruppen. In der Weltbossprüfung gewann der Kandidat zwei von 32 Kämpfen, die Laborbasis drei. Die stumme Gegenprobe im Labor ließ zwölf Kampfausgänge unverändert. Für den erweiterten Vergleich mit freiwilligen Beispielen fehlen noch Daten der aktuellen Fassung. Rudelentscheidungen und eigene Bossmodelle sind offen.

Neue Kampfsteuerung ausschließlich im Labor. Erst nach überlegenem Ergebnis gegen die heutige Spielsteuerung, bestandener Balanceprüfung und gemeinsamer Freigabe über einen Einsatz entscheiden.

## Lernarena · 1.3.115 · 29. Dezember 2026 · live

Spielcode auf GitHub und live mit `8ca2468`, Build `1823ecc2dbb2`. Vorherige und nachträgliche Sicherung samt Prüfsumme und Ladeprobe erfolgreich. Konten, geprüfte Spielerfelder und Karten erhalten. Unterschiede nur bei laufenden KI-Figuren. Dienste, Versionsabgleich über WebSocket und abschließender OpenTofu-Plan ohne Abweichung. Serien 8 und 9 nach der Aktivierung aus dem Labor übertragen. Die bereits geöffnete Homepage wechselte ohne Neuladen von Serie 7 auf 9. Serien 0 bis 9 und die Anzeige auf Deutsch, Englisch, Französisch und Spanisch auch mobil im Browser geprüft.

[Serien 7 bis 9](LERNARENA.md#serien-7-bis-9) · [Technik und Berichte](LERNARENA-TECHNIK.md#9--gemeinsame-beobachtung-für-spiel-und-geländeversuch)

Die [Homepage](https://eichenwacht.klue.de/#lernarena) zeigt signierte, zusammengefasste Laborergebnisse von Testfiguren mit Vergleich und Teilgruppen in vier Sprachen. Die ersten acht Serien sind mitgeliefert. Weitere abgeschlossene Läufe auf dem GPU-System veröffentlichen ihre Messwerte automatisch. Keine Spielerbeispiele oder Modelle auf der Homepage. Die Kampfsteuerung im Spiel bleibt unverändert.

Einmalige Frage in der Figurenauswahl und dauerhafte Einstellung unter „Lernarena“. Für das erweiterte Format ist nach der früheren Stabprobe eine neue Zustimmung nötig. Eine Ablehnung bleibt bestehen. Alle drei Schulen, Solo- und Teamaktionen, aktive Meditation, Deckung und Seitenschritte sind abgedeckt. Keine Übertragung echter Beispiele zum GPU-System.

1.772 Tests bestanden. Lokale Browserproben für die Auswahl und für die vier Sprachen auf der Homepage bestanden. Als Nächstes Solo-Risiken im offenen Gelände überprüfen und bei ausreichend freiwilligen v3-Beispielen den getrennten lokalen Vergleich durchführen.

## Dauerhaftes GPU-Training · 29. Dezember 2026

Alle synthetischen Trainingsläufe der erweiterten Lernarena auf dem dafür eingerichteten GPU-System ausführen. Die Installation bleibt dort erhalten. [Betrieb und Messwerte](LERNARENA.md#wiederholung). Die CPU desselben Systems simuliert und prüft, die GPU trainiert. Ab Serie 10 gilt der [automatische Laborbetrieb](LERNARENA.md#automatischer-laborbetrieb). Vor manuellen Arbeiten erst den laufenden Zyklus und den Zeitplan prüfen. Keine Gewichte in die Spielwelt kopieren.

[Serien 2 bis 6](LERNARENA.md#serien-2-bis-6--heilung-und-meditation) · Drei weitere Trainingsläufe mit je 10.000 Kämpfen und 5.000 Aufträgen. Der Plan `mana` erweitert die Formation und Nothilfe um aktive Meditation. In 1.200 neuen Championkämpfen sanken die Todesfälle von 135 bei gesperrter Aktion auf 71 mit Meditation. Das Netz aus Serie 4 bleibt der Kandidat für weitere Laborvergleiche. Erster rein statistischer Abgleich freiwilliger Stabbeispiele mit dem frühen Stabmodell im Arbeitsspeicher. Auffällig wenige Seitenschritte beim Modell. Keine Übernahme echter Daten ins GPU-Training. Nächster Vergleich mit Seitenschritten und Deckung auf weiteren Karten.

Elf Lernarena-Tests bestanden. Im Gesamtlauf bestanden 1.768 von 1.769 Tests, der Netzwerktest überschritt 60 Sekunden. Beide Netzwerktests bestanden im separaten Lauf. Keine Änderung an der Spielwelt oder der Erfassung. Live bleibt 1.3.114.

Serie 1 mit 10.000 Kämpfen und 5.000 Aufgaben abgeschlossen. 518.920 Entscheidungen, 24 Epochen, 11,841 Sekunden CUDA-Training. Alle 75 Buchfähigkeiten vertreten. Bei den normalen Viererteams gab es drei Todesfälle gegenüber einem beim Lehrer. Bei Champions lagen beide bei 25. Die neun Lernarena-Tests bestanden. Der Live-Stand bleibt 1.3.114.

## Vorversuch zur Lernarena · 29. Dezember 2026

[Messwerte](LERNARENA.md#dritte-versuchsreihe) · [Technik](LERNARENA-TECHNIK.md#7-drei-klassen-und-das-gpu-system) · [Infrastruktur](lernarena-infrastruktur.svg)

Drei vollständige Kampfbücher, acht Waffenarten, Teamunterstützung, Tränke, Sprung und Willenskraft. Der neue freiwillige Beobachter prüft bekannte und aktuell mögliche Aktionen. Die alte Zustimmung für die Stabprobe reicht dafür nicht aus. Eine Ablehnung bleibt bestehen. Zum Zeitpunkt des Vorversuchs lief noch 1.3.114.

Der GPU-Versuch mit 10.000 künstlichen Kämpfen und 5.000 taktischen Aufgaben erreichte alle 75 Buchfähigkeiten. Bei 240 Championprüfungen starben 28 Figuren gegenüber 21 beim Lehrer. Nächster Schritt ist die Auswertung nach Rolle und Zeitpunkt der Heilung. 1.767 Tests bestanden. Ablehnen, Zustimmen und Widerrufen im lokalen Touch-Browser geprüft, Sprachwechsel in vier Sprachen. Kein echter Lernbestand im GPU-Lauf. Die Gewichte und Messergebnisse liegen privat im Entwicklungslabor. Die für diesen Versuch freigegebene temporäre Kopie auf dem GPU-System wurde entfernt.

## Lernarena · 1.3.114 · 29. Dezember 2026 · Erfassung live, Training lokal

Ergänzung zur Dokumentation am 29. Dezember 2026. [Kampf-KI im Detail](LERNARENA-TECHNIK.md) enthält in Kapitel 5 die bevorzugte Architektur. Die [Netzgrafik](lernarena-netz.svg) zeigt den echten Laborfall 900000 mit RUN=3 bei 1.550 ms. Bei Änderungen am Beobachtungsformat oder Aktionsraum bitte Merkmaltabelle, Maske und Beispiel zusammen prüfen. Kein neues Release.

[Architektur und Versuche](LERNARENA.md). Die erste Figurenauswahl bietet einmalig freiwillige Teilnahme ab 18 für das Konto. Später dort einsehbar und widerrufbar. Nur manuelle Entscheidungen mit dem Zauberstab gegen Monster. Bis zu 512 Beispiele je Konto für höchstens 14 Tage, getrennt vom Spielstand. Training und Modelle bleiben auf dem Entwicklungsrechner. Kein geändertes Kampfverhalten.

Drei Läufe mit je 10.000 Trainingskämpfen. Auf 100 neuen Rudelstarts 99, 97 und 91 Siege gegenüber 50 der Regel-KI. Kein Sieg gegen den Champion. Zusätzlicher Versuch mit gemischtem Training. Warnschwellen im Labor. Nächster Schritt ist der manuelle Vergleich mit freiwilligen Beispielen nach mindestens 20 Aktionen. Keine Übernahme ins Spiel. Private Daten und Netze bleiben außerhalb von Git.

Lokal 1.762 Tests bestanden. Anmeldedialog mit Touch in Chromium, Sprachwechsel, Datenschutzseite in vier Sprachen und Offline-Wiedergabe geprüft. Reichweitentest für Ork-Gegenangriffe auf reale Abstände statt feste Wegpunkte umgestellt. Keine Änderung der Kampfregeln. Übernahme aus der Produktion über tools/lernarena/compare.sh nur zur autorisierten Auswertung, keine Rohdaten ablegen. Keine Live-Modelle.

## Pflanzenmodelle · 1.3.113 · 28. Dezember 2026 · live

client/plantForms.js baut die Geometrie für zwei Kakteenarten, Palmen und Hasel. client/undergrowth.js teilt die Modelle und wählt die Feigenkaktusform je Wiesenzelle. client/wildPlants.js bündelt die großen Pflanzen nach Art, Wuchsform und Detailstufe. Die dekorativen Pflanzen ändern keine Kollisionen, Ressourcen oder Spielstände. Tests in tests/meadowLod.test.js. [Messwerte und Prüforte](KRAEUTERATLAS.md#dekoration). Die Bildrate am iPad ist noch offen.

## Kräuteratlas und Vegetation · 1.3.112 · 28. Dezember 2026 · live

[Konzept, Grenzen und Testwege](KRAEUTERATLAS.md). server/herbSearch.js prüft die Suche, speichert je Figur p.botany bei Bedarf und liefert zusammengefasste Gebiete nur auf Anfrage. Ein erfolgreicher Abschluss in gathering.js zählt. Alte deeds.plants belegen nur die Art. server/agentHerbs.js ersetzt den direkten 105-m-Zugriff auf Pflanzen bei der KI. client/herbBook.js, herbLore.js, herbWords.js, skillMenu.js, ui.js und view.js verbinden Buch, Karten, Animation und Effekte. Tests in herbSearch, agents und meadowLod.

client/wildPlants.js setzt dekorative Arten aus undergrowth.js im Umkreis ein. Keine Änderungen an der Weltgenerierung, am Kollisionsmodell oder an den gespeicherten Ressourcen. Zum Testen am Rosenstrand eine Salzrose suchen und bei Südkap den Küstenstreifen erkunden. Geräteleistung auf einem echten iPad bleibt zu prüfen.

## Weltereignisse · 1.3.111 · 28. Dezember 2026 · live

[Konzept und Testwege](WELTEREIGNISSE.md). client/events.js und eventWords.js enthalten Auswahl, Werte und vier Sprachen. server/events.js verwaltet Beginn, Wellen, Verfolgung und Wiederanlauf. eventSites.js prüft Standorte, eventMissions.js verwaltet Ziele und Angriffe, eventRewards.js zahlt einmal pro beteiligter Figur. Aktive ältere Wellen behalten ihre Gegner. Neue Felder für Verlauf, Übung und KI-Erinnerung werden bei Bedarf angelegt. Im Spiel weiterhin echte Eingaben mit E oder Antippen verwenden. KI nutzt dieselben Aktionen. Tests in worldMissions, raids, agents, events und regionalRecovery.

Zum Nachtesten erst eine normale und eine Elite-Orkbande vergleichen, dann Sonnenhof, Ritualsteine, Tor und drei Drachen prüfen. Keine echten Einsätze als Teil der technischen Live-Prüfung starten.

## Rangliste · 1.3.110 · 28. Dezember 2026 · live

server/survival.js berechnet die bisherigen Weltränge vor dem Filtern. rankingPage liefert höchstens 20 öffentliche Zeilen plus standings mit Seitenzahl, Trefferzahl und eigenem Rang. Der Sprung zur eigenen Figur verwendet den Zeilenindex, auch bei geteilten Plätzen. Das echte Karma sieht nur die eigene Figur. client/ranking.js behält Eingaben bei Aktualisierungen und verwirft veraltete Antworten. Tests in company, network und justice. Keine Spielstandänderung.

## Weltverwaltung, KI-Figuren und Geleitschutz · 1.3.109 · 28. Dezember 2026 · live

client/gate.js öffnet aus der Figurenwahl und im Spiel dasselbe Dialogfenster. client/admin.js und admin.css liefern Übersicht und Navigation. gm.js wird für Figurenwerte darin eingebunden, auch bei /admin und /hilfe. Im Chat bleiben die privaten Befehle. In client/agents.js wird genau ein Profil gerendert. client/wardrobe.js hält Würfelergebnisse bis zum nächsten Wurf. server/autonomy.js prüft die Werte vor der Änderung. Fehlen sie im Paket, behalten bestehende Figuren ihr Aussehen.

server/regionalRecovery.js bindet das Geleit an die Sitzung. Bereits begleitete Strecke, Fahrerleben und Angreifer gehören zum gespeicherten Wagen. Keine Fahrt bei Abwesenheit und kein Nachholen ausgefallener Zeit. Ein Hinterhalt bei etwa 40 Prozent stoppt die Fahrt bis zum Sieg oder Verlust des Fuhrmanns. Bei Ablauf und Stadtfest verschwinden die zugehörigen Gegner. Bei einer Niederlage bleiben Lieferungen möglich. Die persönliche Begleitquest aus questEncounters bleibt ein eigener Ablauf.

server/navigation.js setzt geprüfte kurze Wegabschnitte zwischen den Entscheidungen fort. Keine neue Wegsuche pro Bewegungsschritt. Die normale Geschwindigkeitsberechnung bleibt die Obergrenze. Einzeltests in agents, gm und regionalRecovery. Der lokale Browsertest lief mit einem isolierten Konto in der Figurenwahl und im Spiel. Beim Test der Menüaktionen war das Zeichnen der Spielwelt ausgesetzt. Die 3D-Vorschau wurde separat mit WebGL geprüft.

## Gemeinsame Schnellleiste und rote KI-Angreifer · 1.3.108 · 28. Dezember 2026 · live

Beim Laden übernimmt unifyBar aus client/bindings.js für jede Figur und jede Ausrüstungsvorlage die Belegung der zuletzt aktiven Waffe. Ein leerer Eintrag für die Schule bedeutet Standardbelegung. Es bleibt nur quick. Die frühere Aufteilung unter artQuick entfällt. Belegte Kampfkünste einer anderen Schule bleiben sichtbar und verschiebbar. Nur mit passender Waffe kann man sie ausführen. Tests in martialRack und kits.

client/cooperation.js bestimmt die rote Kennzeichnung über das persönliche hostile aus dem Serverzustand oder das sichtbare negative Karma. Das gilt für Namensschild, Karte und einfache Darstellung. Im Duell entscheidet die Seite. Unveränderte Kampfregeln. Tests in defense.

client/supplyPanel.js zeigt die Rezepte mit austauschbarem Kraut aus dem Katalog. Der vierte Schalter „Eigene Mengen“ übernimmt die aktuellen Zielwerte und wird auch bei jeder manuellen Mengenänderung automatisch aktiv. Eine erneute Zeitwahl rechnet die Ziele neu. Verbrauch, Erträge und Herstellungszeit bleiben unverändert. Tests in provisions.

Die Chattaste zeigt Enter. Nur die klassische Belegung nutzt die drei Satzzeichen über classicAttack. Die Parkbank nutzt parkSeatTop aus client/civic.js und in der realistischen Ansicht die Oberschenkelposition im jeweiligen Skelett. Tests in controls und beasts. Der Hauptschalter im Anmeldebereich ruft audio.mute auf. rememberMute speichert die Wahl lokal nur für das Spiel, unabhängig von der Ortsvorschau. Test in audio.

## Freie KI-Gespräche und persönliche Kapitelaufträge · 1.3.107 · 28. Dezember 2026 · live

[K13–K19](KI-SPIELER.md) als ein Update. server/agentChat.js behält die direkten Wege und ruft server/freeConversation.js bei freien Beiträgen auf. server/agentAgreements.js bestimmt zulässige Schritte aus Spielobjekten. Entscheidung und Folgeprüfung gehen über agentTeamPlans und autonomy. Gebundene Kontexte nur im Arbeitsspeicher. Adminbericht enthält aggregierte Angaben zur letzten freien Entscheidung. Externe Modellzugriffe sind separat begrenzt. teamObjective in server/agentTeamPlans.js liefert den aktuellen Einsatz für direkte und freie Teamfragen. Eine aktive Absprache hat Vorrang vor einer Gelegenheit aus der eigenen Gruppensuche. Tests in tests/agents.test.js.

Waldwölfe rufen bei einem direkten Treffer bis zu zwei freie Wölfe desselben Rudels mit Sichtkontakt im Umkreis von 18 m, im Einstiegsgebiet einen. Zehn Sekunden Sperrzeit auch für die Helfer, kein Extrasprint. Beim Einschlafen einer Region werden alte Ziele verworfen. server/pursuit.js, server/game.js und tests/pursuit.test.js. Stichprobe in einer isolierten Standardwelt mit 56 Waldwölfen aus je bis zu zwölf Richtungen bei 20 m Entfernung. Von 420 möglichen Schüssen lösten 383 einen Hilferuf mit mindestens einem Helfer aus, der nach dem ersten Spieltakt noch das richtige Ziel hatte. Die Stichprobe misst die Reaktion, keinen Kampfausgang.

Bei Kapitelzielen vom Typ order war die bisherige Aufforderung zur Abgabe vor Annahme falsch. client/journeys.js, adventures.js, markers.js und questTracker.js unterscheiden Angebot, laufende Aufgabe und tatsächliche Abgabe. journal.js und regionalJournal.js zeigen den persönlichen Auftrag mit Ziel und Zählweise. ui.js springt zur zugehörigen Karte. Der Server bestätigt das Kapitel weiterhin erst nach der gesonderten Auftragsabgabe. Keine Änderung der Spielstände. Tests in tests/quest_tracker.test.js.

## Abgaben, Ortsziele und Teameinladungen · 1.3.106 · 28. Dezember 2026 · live

Brann als Empfänger des ersten Kapitels von Das gebrochene Siegel war im Tracker abgabebereit, das Namensschild prüfte nur Einzelaufträge. client/markers.js ermittelt die Abgaben je Servermeldung und für beide Karten. client/recoveryPanel.js zeigt die Aufgabe aus client/events.js, Weg, verbleibende Zeit und Festvorteil. server/agentRegionPlans.js unterscheidet den Wunsch nach Aufnahme vom Aufruf zum Mitkommen. Regulärer Einladungsweg mit erneuter Prüfung der Berechtigung und Reichweite. KI-Antworten im Test mit vorgegebenen Modellausgaben geprüft.

## Abenteuer nachtragen und Aufträge sortieren · 1.3.105 · 28. Dezember 2026 · live

Das private Werkzeug tools/deed-history.mjs liest Sicherungen derselben Welt bis unmittelbar vor 1.3.96. Es schreibt ausschließlich Figurenkennungen und erlaubte Nachweise in eine geschützte Datei neben dem Spielstand (Endung .deeds-v1.json). server/main.js übernimmt diese einmal vor der ersten Anmeldung. Erst nach atomarer Speicherung mit deedHistoryVersion 1 wird die Datei entfernt. Keine Sicherungen ins Repository übernehmen. Nachweise, Grenzen und Prüfungen in ABENTEUER.md.

## Rückkehr nach Serverneustarts · 1.3.104 · 28. Dezember 2026 · live

server/adventureStats.js hält db.returnWindows für neu erstellte menschliche Figuren. Bis zum ersten Eintritt nur ein leerer Vermerk, danach Kalenderdatum und gegebenenfalls das Merkmal für Tag 1. Rückkehr an Tag 7, Ablauf, Löschung sowie Eintritt mit DNT oder GPC entfernen die Zuordnung. server/accounts.js unterscheidet Auswahl, Übernahme und automatische Wiederverbindung. Rückkehr- und Startsummen in db.returnTotals werden mit dem Spielstand atomar gespeichert. server/traffic.js addiert diese Summen nur beim Lesen zu den bisherigen Tageswerten. Keine individuellen Daten im Bericht.

Die früheren Zuordnungen aus 1.3.103 waren flüchtig. Keine rückwirkende Schätzung aus Bestandsfiguren. Tests in tests/adventureStats.test.js, tests/contacts.test.js und tests/network.test.js.

## Marktgesuche und Spielverlauf · 1.3.103 · 28. Dezember 2026 · live

Marktstand → Gesuche. Regeln in server/contracts.js und server/agentMarket.js, Eingabe in client/contracts.js. Pro Figur drei gleichzeitige Aufträge. Reservierung in db.contracts, Ablaufprüfung einmal je Sekunde und vor Aktionen. Nur der Auftraggeber hinterlegt etwas. Beim Löschen fällt das eigene Gesuch mitsamt der Hinterlegung weg. Beim Löschen des Lieferanten vor Lieferung bleibt das Gesuch offen. Geprüft in tests/contracts.test.js.

Die Statistik nutzt Tagessummen. Kein Spielerprotokoll. In 1.3.103 blieben Vergleichsstichprobe und Rückkehrzuordnung im Arbeitsspeicher. Ab 1.3.104 gilt die oben beschriebene Änderung. Tests in tests/adventureStats.test.js. Den Einstieg auf einem echten iPad und das Verhältnis von Kampf zu Beschaffung über längere Zeit beobachten. Keine Rückkehrquote aus unvollständigen Tagen berechnen.

## Hausgalerie und Besuch · 1.3.102 · 28. Dezember 2026 · live

A10 über H am Haus oder im Raum. Hausbesitzer legen ein Stück in die Truhe und wählen Ausstellen. Abzeichen prüfen den eigenen Fortschritt. Der Raum lädt die Modelle bei Bedarf. Garten und Stall werden außen bedient. Gastbesuche enden nach 30 Minuten, Kontaktende oder Widerruf. Schlüssel behalten ihre Rechte. Tests in tests/houseLife.test.js.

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

[A05 und A06](ABENTEUER.md). server/contacts.js verwaltet Kontakte, bestehende KI-Beziehungen sowie Briefwünsche und Geschenke. Freigabe und Sichtbarkeit sind unabhängig von der Kampfallianz. server/battleNotes.js führt die Rückblicke pro Sitzung. Die Teamübersicht liest bestehende Beiträge nach der Belohnung aus. Ein geteiltes Ergebnis gilt nur für dieselbe Begegnung. Als Nächstes A07 mit den Abmeldewegen in server/accounts.js, server/game.js und server/survival.js.

## Erinnerungsstücke und Ausrüstung · 1.3.97 · 28. Dezember 2026 · live

[A03 und A04](ABENTEUER.md). Die Wache prüft Nähe, Sicht, Richtung und Tarnung beim Annähern sowie an der Truhe. Nur persönlich unentdeckt geborgene Bücher zählen bei Abgabe. client/keepsakes.js leitet die acht Freischaltungen aus vorhandenen Nachweisen ab. Nur die Auswahl wird auf p.keepsakes gespeichert. Server und Client teilen die Vorlagenprüfung aus client/kits.js. p.savedKits bleibt aus den laufenden Weltpaketen heraus. Tastenkürzel speichert der Browser nach Bestätigung für Figur, Platz und Version. Nächster Schritt A05, bestehende Kontakte und KI-Erinnerungen prüfen.

## Meine Abenteuer · 1.3.96 · 28. Dezember 2026 · live

[A03](ABENTEUER.md) erster Teil. server/deeds.js führt p.deeds mit Zeitpunkten und gedeckelten Zählern. Die persönliche Ansicht client/deeds.js fragt die Nachweise separat ab und nimmt für ältere Figuren nur belegte Entdeckungen hinzu. client/distinctions.js definiert die vier Titel und ihre Grenzen. Das Auftragsbuch verlinkt auf die Sammlung, bisherige Geschichtstitel bleiben gespeichert. Prüfungen in tests/deeds.test.js. Weiter mit den übrigen Freischaltungen in A03, danach A04 auf Basis des vorhandenen Vergleichs in client/character.js.

## Persönlicher Einstieg · 1.3.95 · 28. Dezember 2026 · live

[ABENTEUER.md](ABENTEUER.md) führt A01–A11 in der vereinbarten Reihenfolge. Neue menschliche Figuren im Abenteuerbetrieb starten mit der Lieferung. Das Kennzeichen onboarding.delivery trennt den Ablauf von den alten 18 Schritten. Die individuellen Szenen liegen in client/delivery.js und server/delivery.js. Der Sieg zählt auch beim ersten Treffer. Beim vollständigen Abschluss erhält die Figur einmal cloak1. Die freiwilligen Übungen blockieren keine Aufträge. Unter K speichert trainingPath die Wahl ohne Werteänderung. Tests in tests/onboarding_memory.test.js. Nächster Schritt ist A03 im Auftragsbuch. Die Dauer und den Einstieg mit verschiedenen Waffen auf echten Geräten noch prüfen.

## Modelle für Nebenquests · 1.3.94 · 28. Dezember 2026 · live

Das vorbereitete Update enthält zusätzlich die [3D-Modelle der Auftragsziele](NEBENQUESTS.md). client/encounterModels.js meldet das verfügbare Modell über encounterRevision. client/view.js prüft es bei vorhandenen Figuren weiter, damit ein spät geladener Rotfuchs oder Bewohner auch im laufenden Auftrag erscheint. Beim Entfernen werden die individuellen Skelett- und Kleidungsmaterialien freigegeben. client/beastMotion.js nutzt die Ruhepose nur für den verletzten Fuchs. Die Figuren der Verliesrettungen folgen dem Modellwechsel über client/realisticWorld.js. client/encounterProps.js teilt sich den Modellbau mit der Gegenstandsvorschau und speichert nur feste Vorlagen. Es gibt keine Änderung an Spielstand oder Questregeln.

Alle 1.613 Tests bestanden. In der isolierten Spielwelt mit Chromium wechselten beide Füchse nach einer künstlichen Verzögerung der Modelldatei bei laufenden Aufträgen auf das detaillierte Modell. Keine JavaScript-Fehler. Die Vorschau der vier Personenrollen und der Gegenstände wurde separat geprüft. Der Test auf einem echten iPad steht aus.

## Persönliches Waffentraining der KI · 1.3.94 · 28. Dezember 2026 · live

server/decisions.js unterscheidet die persönliche Trainingsjagd von Aufträgen und Gefahren. server/agentGear.js verwendet den regulären Waffenwechsel, der bei Bedarf eine passende Waffe aus der Tasche bereitmacht. Bei der Ausrüstungsprüfung nach sechs Sekunden hat die laufende Übung Vorrang. Keine Umbuchung, Migration oder Änderung am KI-Verzeichnis. Die Fortschrittsanzeige in Zehnteln entspricht client/progression.js.

tests/agents.test.js prüft die Wahl bei besserer Armbrust und noch unbenutzbarem höherem Bogen, den ersten Treffer, Kampfsperre, Gegenrichtung und Teamrolle. Kontrollierte Vergleichsprobe mit kopierter KI-Ausrüstung, garantierten Treffern und wiederhergestellter Ausdauer. Vorher 120 Treffer mit Armbrust und Bogenschießen 0/4. Danach 90 Treffer mit Bogen und Ziel erreicht. Bei der Schwertprobe stieg der Wert mit der Korrektur von 0,8 auf 4. Die Trefferproben erlauben keine Aussage zur tatsächlichen Spieldauer.

Alle 1.611 Tests der ersten Teilprüfung bestanden. Gemeinsam mit den Questmodellen als 1.3.94 veröffentlicht.

## Persönliche Abenteuer · 1.3.93 · 27. Dezember 2026 · live

Der Spielserver aktiviert adventures in server/main.js. Einzelangebote und Aufträge mit Ortsruf laufen gemeinsam über server/quests.js und server/regionalOrders.js. Frühere Einzelaufträge bleiben abgebbar. Aktuelle Zuständigkeit über giver oder ownerOf ermitteln, da q.npc für Ortsaufträge weiterhin local/Ort enthält. client/adventures.js stellt das Angebot zusammen. Die KI darf nur eine der erlaubten Kennungen vorschlagen. Bei einem abweichenden Wunsch landet der Vorschlag hinter „Etwas anderes?“.

server/questEncounters.js prüft die aktuelle Teamzugehörigkeit, auch bei späterem Beitritt oder Austritt. Punkte und Reisende bleiben im Auftrag der Figur gespeichert. Das Team erhält nur die aktuell sichtbaren Inhalte. Keine globale Beute oder zusätzlichen öffentlichen Monster. [Nebenquests](NEBENQUESTS.md) enthält Q01 bis Q08, Spielregeln und Testwege. tests/encounters.test.js deckt die persönlichen Begegnungen ab. N04 braucht künftig längere echte Spielzeiten.

## Persönliche Ortsaufträge und Schnellansicht · 1.3.92 · 27. Dezember 2026 · live

Siehe [Nebenquests](NEBENQUESTS.md). Die feste Zuweisung steht in client/reputation.js. Der interne Schlüssel local/Ort hält den Platz unabhängig vom Einzelauftrag derselben Figur. Neue Zusagen speichern giver. Bei älteren Aufgaben wird die Person aus Ort und Rolle ermittelt. Übergaben und Annahmen brauchen serverseitig die aktuelle Position der Person in 2,6 m Reichweite. KI geht ebenfalls zur Person.
client/questTracker.js zeigt den nächsten offenen Schritt und das passende Ziel. Die Logik für Rohstoffe und Rezeptzutaten teilt sich der Tracker mit client/markers.js. Nebenreihen verwenden ihre eigene Kapitelposition. Ein Tipp auf die Zeile öffnet weiterhin das Buch. Die Anzeige lässt sich mit tests/quest_tracker.test.js prüfen.

## Spieleverzeichnisse · 1.3.91 und MCP 1.9.0 · 27. Dezember 2026 · live

server/traffic.js erkennt Hostnamen einschließlich echter Subdomains und feste utm_source-Werte aus client/gameDirectories.js. Die Homepage gibt nur den Verzeichnisschlüssel beim direkten Wechsel auf /spielen weiter. Die Spielverbindung zählt erfolgreiche Registrierungen und Welteintritte für den jeweiligen Tag. Keine Kennung im Spielstand, kein neuer Cookie. Fehlt die Quelle, bleiben Besuche ohne Zuordnung. Kein Rückschluss auf Einzelpersonen oder frühere Besuche. Quellen sind Hinweise und lassen sich fälschen. Alle 1592 Tests bestanden. Chromium mit lokaler Testfigur bis zum Welteintritt und Auswertung in vier Sprachen geprüft. Spiel [0d5f596](https://github.com/lweberru/eichenwacht/commit/0d5f596eea08e01883cca9f2e0c802d5001efec3) mit Build `8eab6d6da2a7…` und MCP [5876e1d](https://github.com/lweberru/eichenwacht/commit/5876e1d4fcadd2372bc1e20763174cdbcffae619) live. Beide Sicherungen geprüft. Konten, Figuren und erkundete Kartenbereiche erhalten. Fortschritt während des Updates bei einer aktiven Figur und KI-Inventaren. OpenTofu-Plan leer. Spielstart, Neuladen und vier Sprachen live geprüft. MCP 1.9.0 liefert die vier Tagessummen je Portal in `homepage_statistik` unter `daily[].values.directories` für freigeschaltete Leser. Beide MCP-Tests und Live-Abruf erfolgreich. Vor dem 27.12.2026 keine Erhebung, erster Tag unvollständig.

## BrowserMMORPG · 1.3.90 · 27. Dezember 2026 · live

[75ba985](https://github.com/lweberru/eichenwacht/commit/75ba9858ec9f4976f1dfe8af4ef6e0a1217b9c85) ist live. HTTPS und WebSocket melden Build `4a3b611ddc94…`. Beide Weltsicherungen mit Prüfsumme und Ladeprobe erfolgreich. Alle Konten, Figuren und Karten erhalten. Unterschiede bei KI-Figuren und einer aktiv gespielten Figur mit Auftragsfortschritt. Abschließender OpenTofu-Plan leer.

Der öffentliche Abstimmungslink steht unter „Deine Meinung zählt“. Übersetzungen in server/siteWords.js und server/siteRomance.js. Keine neuen Datenflüsse beim Seitenaufruf. Die bestehende Klickzählung gilt nur internen Spielstarts. Verifizierung durch den Betreiber steht aus. Alle 1591 Tests bestanden. Chromium lokal und live in vier Sprachen bei 390, 1024 und 1440 px ohne Fremdanfragen oder Überlauf. Spielstart und Neuladen geprüft.

## Ortsgeschichten und freiwillige Zusatzaufgaben · 1.3.89 · 27. Dezember 2026 · live

Siehe [Nebenquests](NEBENQUESTS.md), N03 und N04. Die Wahl der Ortsgeschichte gilt ab der Übergabe je Figur und Ort. Annahme ab 750 Ruf im Freien. Handwerk und Erkundung haben freiwillige Zusatzbedingungen. KI berücksichtigt Profil, Mut, Risikobereitschaft und Waffenrang. Die Auswertung über `tools/ortsauftraege.mjs` benötigt eine lokale Sicherung. Echte Spielzeiten und iPad-Rückmeldungen bleiben offen.

## Ortsruf und regionale Aufträge · 1.3.88 · 27. Dezember 2026 · live

[Nebenaufträge](NEBENQUESTS.md). Die Namen in client/provinces.js sind die stabilen Schlüssel für p.localFame. server/regionalOrders.js rechnet bei der ersten Anmeldung alte Leistungen einmalig an. Die Obergrenze beträgt 1500 je Ort. Aufträge bleiben in p.quests, der Ortsauftrag benutzt q.region und kein physisches NPC-Objekt. Der Server bestätigt Annahme und Abgabe im Freien. Regionale Ausrüstung hat eine eigene Tabelle, persönliche Aufträge bleiben bei ihrer bisherigen Ausrüstungschance. Weiter mit N03 und der Erprobung der Zeitkorridore.

## Mühlbach und Schutzzonen · 1.3.87 · 27. Dezember 2026 · live

[Ortsplan](ORTSCHAFTEN.md). client/millRace.js nutzt die Strömung aus client/brooks.js und die Architekturbauteile für die steinerne Rinne. Die Geometrie liegt außerhalb des ausblendbaren Gebäudemodells. Beim Versetzen der Zimmerei den Verlauf im Westen von Lichtfurt mitprüfen. tests/millRace.test.js prüft die tatsächliche Schaufelposition, Strömungsrichtung, Pflaster, Schutzstatus und die beiden Windmühlen. In client/view.js entfällt nur die Markierung der Schutzzonen am Boden.

Offen für die Textpflege bleibt der Widerspruch zwischen den Windflügeln der West- und Goldmühle und einzelnen Erwähnungen von Wasserrädern in Miras Geschichte und „Der Klang der Tiefe“. Diese Änderung betrifft nur die Darstellung.

## Zehn regionale Ortsbilder · 1.3.86 · 27. Dezember 2026 · live

Alle zehn Stile sind vom Betreiber abgenommen. [Ortsliste und Messwerte](ORTSCHAFTEN.md). client/regionalPlans.js folgt der Reihenfolge von districts und ordnet jedem Ort einen animierten Betrieb zu. client/regionalBuildings.js erzeugt für die 246 Gebäude gemeinsame Profile über architectureKit.js und architectureStyles.js. Realistische Einzelbauten und Spielerhäuser behalten ihren bisherigen Aufbau. Die originale Ansicht bleibt unter #stil-… erhalten. #ort-… zeigt dasselbe Modell wie die Welt. Die Modellansicht und der Spaziergang durch Lichtfurt verwenden den gemeinsamen Fensterzyklus.

Der Juwelier in Goldhain öffnet den Säulengang. In client/world.js verwenden nearby und solid für ihn dieselbe Rückwand mit vier Säulen aus arcadeParts. Beim Verschieben oder Drehen der Parzelle müssen die Tests für Durchgang und Deckung mitlaufen. Das Handelsobjekt, seine Kennung und der Raum bleiben bestehen. tests/regionalBuildings.test.js prüft auch alle realen Eingangspunkte. Die früheren Messungen zur Ortsleistung beziehen sich auf die alten Fassaden. H05 bleibt für Messungen auf dem Gerät offen.

## Regionale Architektur · 1.3.85 · 27. Dezember 2026 · live

[Zweite Ausbauphase](ORTSCHAFTEN.md). client/architectureCatalogue.js ordnet die zehn Vorschauen mit stabilen Links und vier Sprachvarianten den Orten zu. client/ortschaften.js lädt client/architectureStyles.js und client/architectureKit.js nur bei Auswahl eines Entwurfs. Die Maße gelten für freistehende Beispiele. Die Ortspläne und die Modelle der Spielwelt bleiben auf dem vorherigen Stand.

Als Nächstes Rückmeldung zu den Entwürfen einholen. Für freigegebene Orte mit Goldhain beginnend passende Eckhäuser, Reihenhäuser und Handwerksvarianten planen. Vor einem Einbau insbesondere die Höhen der Laufwege und offenen Arkaden prüfen. Das Modul der Galerie mit seinem eigenen Material und Figurenvergleich gehört nicht in die Spielschleife.

## Ortskarten, Wege und Sichtweite · 1.3.84 · 27. Dezember 2026 · live

[H05 und H09](ORTSCHAFTEN.md) mit Bestandsvergleich gegen 1.3.80 und Messwerten für Kamera und Ortsdetails. tests/townAudit.test.js prüft zusätzlich die 29 Gartenwege und alle Ressourcen der offenen Welt. client/streetBatches.js trennt die Auswahl für Kamera und Schatten. client/townMap.js liefert gemeinsame Grundrisse für tools/chart.mjs und die 3D-Karte. Bei Kartenänderungen auch client/art/karte.webp und bei Änderungen an Übungsbahnen oder Toren das generierte HANDBUCH.md aktualisieren.

Offen ist die Messung der Bildzeiten auf einem echten iPad. Testergebnisse bis 1.3.83 und ab 1.3.84 getrennt notieren. Die gemessenen Dreieckszahlen betreffen ausschließlich die Ortsdetails im Farbdurchgang.

## Fassaden, Stadtmauern und Wetter · 1.3.83 · 27. Dezember 2026 · live

[Ortskonzept H02 und H03](ORTSCHAFTEN.md). Die Parzellen aus client/townPlans.js bestimmen Variante und Ort. client/frontages.js, client/workshops.js und client/harbourFacades.js erzeugen die zusätzlichen Details. Südkap ist Ort 8, Nordlicht Ort 9. Innenzeilen müssen hinten frei bleiben. tests/lichtfurt.test.js prüft alle 90 Rückseiten mit Kollision und Schusslinie. Bei Änderungen der Mauern Karten neu erzeugen.

client/climate.js enthält die Wetterfolge und die Schneegrenze für HUD, Ton und 3D. client/precipitation.js teilt sich pro Ansicht einen Partikelsatz. server/accounts.js validiert die Adminwerte und erhält bei älteren Clients die bisherigen Einstellungen. In der Testwelt wurden Lichtfurt bei Gewitter und Frostwacht bei Schneefall geprüft. Die Geräteprüfung wird ab 1.3.84 unter H05 weitergeführt.

## Sonderbauten und Spielerhäuser · 1.3.82 · 27. Dezember 2026 · live

[Ortskonzept H07 und H08](ORTSCHAFTEN.md). client/siteScale.js setzt die Standflächen nach der alten Weltgenerierung. client/realisticWorld.js teilt die Geometrie pro Grundriss und Breite. Spielerhäuser nutzen client/homes3d.js mit Tür und Treppe an derselben Schwelle. Keine Änderung der gespeicherten Grundstücke. Die Galerie übernimmt ein freistehendes Beispiel aus der Spielwelt. Die Vergleichsfigur existiert nur in der Galerie. server/events.js prüft zusätzlich zur bisherigen Wegbreite die tatsächliche Schutzzone für alle neuen Patrouillen.

H02 und H03 wurden mit 1.3.83 fortgeführt. Für H05 und H09 fehlen noch die Bildzeiten auf dem iPad. Bei Änderungen an Grundstücken die Tests für Deckung, Gruppenaufstellung, Schussbahnen und Kutschen wiederholen.

## Ortschaften und Übungsplätze · 1.3.81 · 27. Dezember 2026 · live

[Ortskonzept](ORTSCHAFTEN.md). Gebäudekennungen immer erhalten. Nach dem Aufbau der alten Welt setzt client/townPlans.js die Grundstücke aus client/lichtfurtPlan.js und client/townParcels.js, legt den Boden an und ergänzt Hindernisse. client/realisticWorld.js teilt die Geometrie gleicher Hausformen. client/lichtfurtStreet.js baut die Verzierungen je Ort bei Annäherung. Neue Übungsbahnen in client/martialGrounds.js, Schutzzonen in client/townPlans.js. Tests in tests/lichtfurt.test.js und tests/streets.test.js. Nächste Sichtprüfung auf einem echten iPad mit Kutsche, Gassen und beiden Bahnen. H07 und H08 bleiben eigene Vorhaben.

## Lichtfurt · 1.3.80 · 27. Dezember 2026 · live

[Ortskonzept](ORTSCHAFTEN.md) mit H01 bis H09. Eigener Rundgang unter /lichtfurt.html aus der Ortschaftengalerie. client/lichtfurtPlan.js enthält Grundstücke, Laufwege und Hindernisse. client/lichtfurtHouses.js passt private Kopien der Spielmodelle an. client/lichtfurtStreet.js baut Tore und Stadtmöbel. client/lichtfurtMauer.js erzeugt verwitterte Quader, abgebrochene Zinnen und Moos. tests/lichtfurt.test.js vergleicht den Plan mit den Straßen der Spielwelt und prüft die Erreichbarkeit auf einem Halbmeter-Raster. Der Rundgang wurde für die Übernahme in 1.3.81 abgenommen.

## Gemeinschaft · 1.3.79 · 27. Dezember 2026 · live

[d677fe0](https://github.com/lweberru/eichenwacht/commit/d677fe08679b685c1445e8c6d6f1bd61d526c7de) ist mit Spielbuild 7aed2520c2c4… und MCP 1.8.0 aktiv. Beide privaten Sicherungen bestanden Prüfsummen und Ladeprobe. Alle Konten und Figuren erhalten. Unterschiede der geprüften Felder betrafen nur KI-Inventare, Aufgaben und Fertigkeiten. Abschließender OpenTofu-Plan leer. Einladungsweiterleitung und Zugriffsschutz live geprüft. MCP-Rollenprobe am Zielsystem mit aktuellen Summen erfolgreich. Anonyme MCP-Anfragen erhalten 401. Die Browserprobe in einer isolierten Welt bestätigte auch die Zählung einer bewegten Figur.

Serverregeln in `server/community.js`, Fortschritt in `accounts[*].community`, anonyme Tageszahlen in `communityDays`. Die erste Kontobewertung wird beim Start aus noch vorhandenen Beiträgen übernommen. Löschung eines Beitrags setzt den Bonusstatus nicht zurück. Der Einladungslink führt ohne zusätzliches Cookie zur Registrierung. Aktivität zählt pro Konto höchstens einmal je Sekunde. Für den letzten Schritt zählen drei Berliner Tage mit je mindestens fünf aktiven Minuten.

Ab drei geworbenen Konten im selben einstündigen Netzwerkfenster oder sechs Einladungen durch dasselbe Konto binnen einer Stunde gibt es Prüfhinweise ohne automatische Sperre. Nur das Dashboard erhält die letzten 50 betroffenen Kontonamen. Die Zuordnung einer realen Person zu mehreren Konten ist nicht zuverlässig möglich. MCP 1.8.0 ergänzt `empfehlungen_uebersicht` für `mcp_reader`. 1.551 Spieltests und beide MCP-Tests bestanden. Browserablauf siehe FEATURES.md.

## Quellbäche · 1.3.78 live

client/springs.js erzeugt das Längsprofil und misst das Gefälle am fertigen Bodenraster. Die daraus geschätzte Geschwindigkeit bestimmt Breite und Laufzeit der Strömung. client/brooks.js führt zwei Teilflächen um die festen Steine. Textur und Schaum laufen auf der GPU. Die dekorativen Bäche bleiben begehbar. Tests in tests/highlands.test.js. Bei Falkenfels liegen ein Stein bei /tp -251 -1 und das Becken nahe /tp -255 16.

## Spielstart · 1.3.77

1.3.76 las actors vor der Initialisierung. Im Browser reproduziert. Ein Abruf einzelner Dateien und die Verbindung allein prüfen den Start der 3D-Ansicht nicht. Vor und nach einem Client-Release die vollständige Anmeldung bis zum sichtbaren Passwortfeld aufrufen und neu laden. Mit Playwright und Chromium beispielsweise über `node tools/spielstart.mjs https://eichenwacht.klue.de`.

## Kartenbedienung und Waten · 1.3.76

client/mapHints.js erklärt die Tasten bei Mausbewegung, Tastaturfokus und nach 450 ms Halten. Der anschließende Klick wird abgefangen. client/mapToolbar.js synchronisiert den Neigungsregler mit den Gesten aus client/mapCamera.js. Der Bereich bleibt bei 12° bis 62°. Der bisherige Doppelpfeil ist jetzt ein Bergsymbol für die unabhängige Höhenbetonung. Regressionsprüfungen in tests/highlands.test.js.

client/shorePose.js leitet die Haltung aus dem Uferabstand der dargestellten Figur ab. Aufrecht bis 1 m, volle Schwimmzüge ab 2,2 m. client/realisticHero.js bewegt das Modell um den Oberkörper. Die Weltposition bleibt auf der Wasseroberfläche. Keine Änderung an swimming(), Bewegungsregeln oder Fertigkeitsgewinn. Tests mit den tatsächlichen Skeletten in tests/held_gear.test.js.

## Karte und Bauernhöfe · 1.3.75 live

[Bedienung](../README.md) und Tests in tests/highlands.test.js sowie tests/gm.test.js. client/mapCamera.js rechnet zwischen Gelände und Kartenpixeln um. client/mapTerrain.js projiziert die Höhen mit einem Tiefenpuffer auf dieselbe Zeichenfläche wie die übrigen Markierungen. Kein zweiter WebGL-Kontext. client/mapModels.js zeichnet einfache Baukörper. Der Erkundungsstand kommt auch während einer Geste aus dem laufenden Spiel. Das Einlesen der Maske mit dem gesamten Spielzustand anstelle der Figur hatte die Karte kurz verdeckt.

Feldprobe bei Rotweide mit /tp -278 -6, Wasserfall mit /tp -255 13. client/fieldSoil.js folgt den Dreiecken des Bodens. Das Getreide verwendet ein gemeinsames Halmmodell. Die Gehege und die Positionen zum Ernten blieben gleich. Touchgesten im Browser geprüft, reales iPad noch offen.

## Vier Sprachen, Landschaft und Monster · 1.3.74

[Prüfplan](SPRACHEN.md) und [Liedtexte](WIRTSHAUS-FR-ES.md). Rückmeldungen zu Übersetzungen, freien KI-Dialogen und Aussprache sammeln. Die 56 neuen Gesangsfassungen sind technisch geprüft. Die Filme behalten die bisherigen Tonspuren. Weltweite Fundmeldungen für Runen ab Selten und Ausrüstung ab Episch ohne Änderung der Beutechancen.

[Hochland und Quellbäche](../client/springs.js) verändern die Höhe nach der Verteilung der Rohstoffe. Die Bäche folgen dem Boden ohne Einfluss auf Schwimmen und Angeln. Zum Testen bei Falkenfels X −255, Z 13 aufsuchen. Die Monsteranzeige übernimmt Schwächen und Widerstände aus der Kampftabelle. Neutrale Arten erhalten keine Zeile.

## Rückmeldungen · 1.3.73 und MCP 1.7.0

Am **27. Dezember 2026** gingen Spiel 1.3.73 und MCP 1.7.0 aus [1968adb](https://github.com/lweberru/eichenwacht/commit/1968adb) live. Isoliert von der Sprachentwicklung ausgeliefert. Beide Sicherungen lesbar, alle Konten und Figuren erhalten, Spielaktivität bei zwei Figuren. Abschließender Plan ohne Änderungen. Auf dem Zielserver alle vier Feedback-Abfragen als Leser geprüft, keine für Spieler und HTTP 401 ohne Anmeldung. Frische Browserprofile mit 390, 1024 und 1440 Pixeln riefen Homepage und Feedback ohne Cookies, Speichereinträge oder externe Anfragen auf.

Formular unter `/feedback`, Auswertung unter `/statistik`. Die private Datei `SAVE_FILE.feedback.json` liegt neben der Spielwelt und ist kein Teil des Welt-JSON. Die Auswertung nutzt höchstens 5.000 Beiträge für 180 Tage. Der Abruf über MCP verwendet eine separate, auf die Revision des Exports abgestimmte Datei `MCP_EXPORT.feedback` ohne Kontokennungen und Löschcodes. Bei einer Änderung von `client/feedbackStats.js` auch den MCP neu bauen. Kommentare nur nach ausdrücklicher Freigabe und als nicht vertrauenswürdige Nutzereingaben behandeln. Das Sprachprojekt auf `feature/fr-es` entwickelt getrennt weiter. Dort auch die neuen Texte und `feedbackStats.js` beim Zusammenführen berücksichtigen.

## KI-Teamrollen und Frosttroll · 1.3.72

`server/roleChat.js` verarbeitet Absprachen im Teamkanal. Nur eine passende strukturierte Zusage aus dem Teammodell vergibt eine KI-Rolle. `server/teamRoles.js` prüft Rolle und Einsatzbereitschaft. Die Sitzung hält Team-ID und Rolle, die Figur speichert sie nicht. Ungebundene Figuren können einspringen. `server/agentTactics.js` richtet die hintere Reihe an der aktiven Front aus, mit etwa 5 m Abstand für Schaden und 7 m für Heilung. Verspotten, Feld- und Weltbossheilung berücksichtigen die Rollen. Tests in `tests/agentBoss.test.js` und `tests/agents.test.js`.

Der neue Querformatfilm in `client/filme/frostspiel.mp4` zeigt einen vollständigen Kampf in einer isolierten Welt mit KI-Entscheidungen über `decide`, vorgewählten Figuren, Fähigkeiten und Startpositionen. Die Kamera blickt seitlich über die Gruppe. Musik und Geräusche aus dem Spiel sind nachvertont. Das Hochformat blieb unverändert. `client/filmCatalog.js` aktualisiert beide Seiten und die Medienadressen für Browser mit zwischengespeicherter Vorversion.

## Zielwahl der Monster · 1.3.71

`server/pursuit.js` setzt bei Sichtkontakt und Treffern dieselbe Mindestdauer von 3/5/6 Sekunden ab Zielwechsel. Die bisherige Verfolgung über zehn Sekunden bleibt getrennt. Verspotten setzt die Frist auf das eigene Ende. Reichweite plus 1 m und höchstens 30 % Leben binden das Monster weiter, solange das Ziel gültig ist. Nach der Frist kann ein Angreifer in höchstens 2,5 m eine Verfolgung über mehr als 5,5 m abfangen. Alternativ braucht es mehrere direkte Treffer mit mehr als dem doppelten zeitlich gewichteten Schaden. `server/contributions.js` nutzt dafür die vorhandenen Kampfbeiträge, fasst Salven unter 400 ms zusammen und verwirft den Druck nach fünf Sekunden Pause. Die Gewichtung der Beute bleibt gleich. Tests in `tests/raids.test.js`, `tests/pursuit.test.js`, `tests/worldboss.test.js` und `tests/activities.test.js`.

## Eingeschränkter Autoangriff · 1.3.70

`server/autoAttack.js` verwaltet die Geschwindigkeiten, Winkel, Reichweitenfaktoren und die Zielerfassung. Die Gegnerzuordnung liegt nur in der Sitzung. Bereits ein gültiger Angriffsversuch zählt, auch wenn er verfehlt. Gegner mit der Figur als aktuellem Angriffsziel sind ebenfalls zulässig. Keine Übernahme über eine neue Spielsitzung oder ein nachrückendes Monster gleicher ID. `server/combat.js` startet die gesonderte Erholung nach Standardangriffen. `server/game.js` berücksichtigt die tatsächliche Bewegung pro Spielschritt und prüft beim Auslösen erneut. Die 700 ms für den Wechsel dürfen sich mit der Waffenpause überschneiden. Der erste Gegner löst keine zusätzliche Wartezeit aus. Tests in `tests/facing.test.js` und `tests/cover.test.js`.

## Medien und Presse · 1.3.69

Am **27. Dezember 2026** ging **1.3.69** aus [be4d7a4](https://github.com/lweberru/eichenwacht/commit/be4d7a4) live. 1.498 Tests bestanden, Chromium in drei Breiten geprüft. Die 1.019 ausgelieferten Dateien stimmen mit dem Commit überein. Beide Weltsicherungen waren lesbar. Alle Konten und Figuren blieben erhalten, mit spieltypischen Inventaränderungen bei einer Figur. Beide Seitensprachen, alle 16 Mediendateien und die Spielverbindung wurden live geprüft. Der Folgeplan enthielt bereits parallel entwickelte Kampfänderungen und wurde nicht angewendet.

Die Homepage und die serverseitig gerenderte Presseseite verwenden gemeinsam `client/filmCatalog.js`. Die drei Querformat-Aufnahmen aus der Testwelt stehen unter `/medien#spielvideos`. Weitere Clips sind aufklappbar. Neue Filme mit Titelbild und Spieldauer ergänzen und das ZIP sowie den Nutzungshinweis prüfen.

## Videogalerie · 1.3.68

Am **27. Dezember 2026** ging **1.3.68** aus [e791cdd](https://github.com/lweberru/eichenwacht/commit/e791cdd) live. Alle 1.498 Tests bestanden. Beide Sicherungen waren lesbar, die geprüften Spielfelder identisch und alle Konten erhalten. HTTPS, beide Seitensprachen, alle 16 neuen Mediendateien und die Spielverbindung wurden geprüft. Der abschließende OpenTofu-Plan war leer.

Die Startseite bietet unter `/#filme` einen lokalen Player. `client/filmGallery.js` verwaltet auch die Einzellinks auf `/medien#spielvideos`. Neue Filme jeweils als MP4 und JPEG in `client/filme` mit zweisprachiger Bezeichnung und tatsächlicher Sprache ergänzen. Die Aufnahmen zeigen eine Testwelt mit gesteuerten Figuren. Die lange Frosttroll-Fassung zeigt den ungekürzten Kampf, der Kurzfilm ist inszeniert.

## Deckung im Kampf · 1.3.67

`client/cover.js` kombiniert `sight` für Gelände und Dungeons mit einem räumlichen Index für feste Hindernisse. `clearShot` prüft die Schusslinie in 1,4 m Höhe anhand vereinfachter Körper. Häuser nutzen den Kollisionsradius, Mauern ihr gedrehtes Rechteck. Spielerhäuser und der Zustand von Ressourcen kommen aus dem aktuellen Spielstand. Der Server prüft beim Einschlag erneut vom Abschussort aus. Die allgemeine Sicht für Interaktionen bleibt separat. Für einen gezielten Brandpfeil darf die Linie am Baum enden. Siehe `tests/cover.test.js`, `tests/agentMartial.test.js` und die Sonnenhof-Szenarien in `tests/raids.test.js`.

## Kampfrichtung und automatischer Standardangriff · 1.3.66

`client/facing.js` teilt Winkel und Bewegung zwischen Vorhersage und Server. Die Richtung kommt mit der Bewegung, Ziel-IDs drehen den Körper nicht. `server/game.js` prüft die Auswahl und ruft im Kampf bei aktiver Steuerung den normalen Waffenangriff auf. Die Freigabe erlischt nach 950 ms ohne Eingabeaktualisierung. Die letzte während der automatischen Waffenpause vorgemerkte Fähigkeit wird erneut geprüft. Die Einstellung gilt lokal. KI-Figuren wählen ihre Angriffe weiterhin taktisch in `server/decisions.js` und weichen mit `server/agentEvasion.js` zurück. Die Animation in `client/locomotion.js` nutzt die tatsächliche Bewegung ohne zusätzliche Netzwerkdaten für die Beine. Tests in `tests/facing.test.js`, Bewegungsmodell der Vergleichskämpfe in `tools/arena.mjs`.

## Fertigkeiten, Tasten und Wirtshausmusik · 1.3.65

[Messung und Regeln](FERTIGKEITEN.md) · Gewichte in `client/progression.js`, Vorschau in `client/practiceGuide.js`, Auslöser in `server/practice.js` und bei den Aktionen. `p.practice` erlaubt Bruchteile. Alte Ränge und Teilpunkte bleiben erhalten. `client/recovery.js` rechnet mit verbundener Spielzeit. Frühere Spielstände haben keinen solchen Gesamtzähler und bekommen beim ersten Start fünf Stunden Schutz. Für alte noch offene Todesentscheidungen gilt die neue Berechnung. Die vollständige Langzeitprobe mit realen Figuren steht aus.

`client/abilityKeys.js` und `client/martialTrial.js` regeln die Übernahme von Direkttasten pro Figur, Schule und Browser. [Wirtshausmusik](AUDIO.md) behält die Silbenzeiten und die gemeinsame Uhr. Bei erneuten Änderungen der Aufnahmen die Versionskennung in `innTrack` beachten. Öffentlich liegen nur fertige Mischungen.

## Kampfvorrat · 1.3.64

[Konzept und Modellwerte](KAMPFVORRAT.md) · Gemeinsame Planung in `client/provisions.js`, Ansicht in `client/supplyPanel.js`, serverseitiger Auftrag und Championanteile in `server/provisions.js`. Die normale Herstellung und die Serie teilen eine Abbuchung je Ansatz. `p.saltsGranted` verhindert eine zweite Startgutschrift, `p.artSupplies` enthält gebundene Ware und `p.kitCredit` den Anteil am nächsten Paket. Der Verbrauchsverlauf im Speicher und laufende Serien überstehen keinen Serverneustart. Regressionstests in `tests/provisions.test.js`. Nächste Probe mit echten Laufwegen und dem iPad, besonders Magie in Falkenfels. Gold je Gruppe nach Champion- und Weltbosskampf prüfen.

## Bandgespräche · 1.3.63

[Musik und Prüfpfad](AUDIO.md) · `server/band.js` führt freie, private Verhandlungen über den vorhandenen Modelldienst. `server/tavern.js` prüft und verbucht nur bestätigte Angebote. `client/band.js` teilt kurze Schnellbefehle und freie Fragen für Text und Sprache auf. `client/innPrograms.js` und `client/innMusic.js` begrenzen Gastlied und vereinbarte Gesangssprache auf eine Aufführung. Alte Spielstände brauchen keine Migration.

## Musikwünsche · 1.3.62

[Musik und Prüfpfad](AUDIO.md) · `client/band.js` betreut den zweisprachigen Dialog, `server/tavern.js` die einmalige Bestätigung. Neue Textzeilen je Stimme über dieselbe Liste in `server/voices.js` freigeben. `server/stt.js` leitet ausschließlich die örtlichen Titel als Erkennungshilfe weiter. `db.innShows` ist optional und enthält je Ort nur den letzten Start und Index. Keine Migration und keine neuen Aufnahmen. Auf echten Geräten die Spracheingabe bei laufender Musik prüfen.

## Regionsrufe · 1.3.61

`server/agentRegionPlans.js` erkennt Einladungen, wählt ein gemeinsames Ziel und prüft die Lage beim Antworten erneut. Die KI entscheidet je Figur mit eigenem Modellbudget. Nur ein ausgesprochenes `join` löst die Verabredung aus. `server/decisions.js` führt zum Lager, wartet auf den Rufer und prüft erreichbare Orks. Bei Fragen zu Reichweite, Überreden oder Grenzen siehe [KI-Spieler K05](KI-SPIELER.md). Kein Umbau des Spielstands.

## Natürlicher Teamchat · 1.3.60

`server/teamAddress.js` gleicht Namen mit dem ganzen Team ab. Mehrdeutige Anreden lösen eine private Rückfrage aus. In `server/agentTeamPlans.js` erlaubt `silent` eine freiwillige Pause ohne Stimme, Beitrag oder Jagd. Die aktuelle freie Teamnachricht kann auch ohne Anrede an den Dialogdienst gehen. Erkannte offene Planungsfragen bleiben auf Absicht und Spielsituation begrenzt. Direkte Anreden an Menschen überspringen den KI-Dialog. `client/hudChat.js` zeigt die KI-Präsenz an und schickt Diktate ohne zusätzliche Anrede. Auf dem iPad noch mit realen Namen und Stimmen erproben.

## Teamgespräche und Direkttasten · 1.3.59

[KI-Spieler K05](KI-SPIELER.md) beschreibt Auslöser und Grenzen. In `server/agentChat.js` verzweigt der Teamkanal nach `server/agentTeamPlans.js`. Die Erkennung ermittelt das Anliegen. Das Modell entscheidet je Figur und darf bei der Anschlussrunde umdenken. Der Server validiert den Vorschlag und die Ziele. `server/decisions.js` verwendet den normalen Kampfweg. Keine eigene Endlosschleife für KI-Chat und keine Migration von Figuren. Gesprochene Kanäle verarbeitet `client/hudChat.js`. Beim Diktieren sichert `client/stt.js` den Empfängerkreis. KI-Antworten mit `agent:`-Stimmkennung laufen über die private Sprachausgabe in `client/speech.js`.

`client/abilityKeys.js` verwaltet die lokalen Tasten pro Figur und Schule. Buch, Favoritenleiste und Tastatur nutzen dieselbe Belegung. Die acht serverseitigen Schnellplätze bleiben unabhängig. Regressionstests in `tests/agents.test.js` und `tests/martialRack.test.js`.

## Turmwache · Anbieterstatus vom 2. Januar 2027

`turmwache/provider.mjs` liest bei `STACKIT_MODEL_STATUS=1` alle zwei Minuten die öffentliche Statusseite. Nur bei bestätigtem STACKIT-Endpunkt für die Spiel-KI aktivieren. Bei Anbieterwechsel deaktivieren. Die Betriebsabfragen enthalten den Status und den letzten Modellfall im Tagesbericht. Ein alter Sensor liefert nur den gemeinsamen Zähler und erlaubt keine Anbieterzuordnung. Die Übergangsreihenfolge und Grenzen stehen in `turmwache/README.md`. Keine Änderung am Spiel, am MCP-Protokoll oder an den Freigaberechten.

Commit `c7df027` auf main und am 2. Januar 2027 auf Turmwache und Sensor in Betrieb genommen. Alle 46 Tests mit `node turmwache/test.mjs` sowie die Journalprüfung vor und nach dem Update waren erfolgreich. Über `betrieb_updates` wurden getrennte Zähler und über `server_status` die laufende STACKIT-Wartung im Tagesbericht bestätigt. Spiel und MCP liefen durch. Die Anzeige im persönlichen DOT-Chat wurde nicht getestet.

## Turmwache · Browserprüfung vom 27. Dezember 2026

[Browserprobe](../turmwache/README.md) mit Commit `f5269b6` veröffentlicht und auf der Turmwache aktiviert. `probe.mjs` läuft in einer eigenen Unit ohne Betriebszugang. `startup.mjs` übernimmt nur feste Fehlerklassen und Messzeiten. Die Fälle „Spielstart im Browser“ und „Browsermessung“ bleiben außerhalb der Diagnose- und Freigabeschleife. In DOT über `betrieb_updates.browser` prüfen. Störungs-Push benötigt ein eigenes Abo für `betrieb.stoerung`.

Geprüft mit 40 Turmwache-Tests und dem isolierten Vergleich 1.3.76 gegen 1.3.77. Der erste reguläre Browserlauf auf der Turmwache erreichte beide Male das Anmeldeformular. Keine Eingabe von Kontodaten. Die Prüfung deckt keine gerätespezifischen Grafikeinstellungen einzelner Spieler ab.

## Turmwache · Befehlspläne vom 26. Dezember 2026

[Stufe 6](../turmwache/README.md) verwendet `turmwache/commands.mjs` als gemeinsamen Katalog. Änderungen an den Befehlen immer zusammen mit dem Ausführungsdienst, der Polkit-Regel und dem Admin-Ablauf prüfen. MCP 1.6.0 signiert nur nach Admin-Anmeldung und Bestätigung. Bei geänderten Befehlen, Zeitablauf oder unbekanntem Ergebnis nie automatisch wiederholen. Die Backuplogik bleibt getrennt.

Commit `607c181` auf main veröffentlicht. Live geprüft sind MCP 1.6.0, die Anzeige von Befehlsfreigabe und verbundenem Ausführungsdienst über den DOT-Zugang, die Schlüsselzuordnung, das aktive Freigabeabo, die Journalsicherung und die Polkit-Grenzen. Spiel 1.3.59 lief durch.

Die Modellproben liefen mit synthetischen Daten. Im isolierten Chromium-Test waren alle sechs Befehle in der DOT-Antwort, im Admin-Formular und beim simulierten Ausführungsdienst identisch. Keine Freigabe für einen echten Eingriff im Rahmen der Tests.

## Turmwache · Planfreigabe vom 26. Dezember 2026

[Stufe 5](../turmwache/README.md) ergänzt die Diagnose. `turmwache/plans.mjs` prüft und speichert Vorschläge. Freigaben sind an Fall, Fassung und einzelne Anfrage gebunden. Die Tabelle `plans` ist vom Backup-Helfer getrennt. MCP 1.5.0 zeigt die Fassung nach Admin-Anmeldung und übermittelt `planentscheidung` über den DOT-Kanal. Die Umsetzung bleibt manuell. Spiel, Sensor und Backup-Helfer sind unverändert.

Getestet mit isoliertem Modellzugriff, signierter Testzustellung, Journal, beiden MCP-Rollen und Chromium. Commit `bbf6c97` auf main veröffentlicht. Live geprüft sind MCP 1.5.0, die aktivierte Planung mit `AI_PLANS=1`, das bestehende DOT-Abo für Freigaben, der Schutz vor anonymem Zugriff und die Journalsicherung. Der Spielprozess lief durch. Eine tatsächliche Plananzeige in DOT wurde ohne echten Vorfall noch nicht bestätigt.

## Turmwache · Selbstständige Diagnose vom 26. Dezember 2026

[Anleitung und Grenzen](../turmwache/README.md) · `turmwache/agent.mjs` führt die Werkzeugschleife aus. `evidence.mjs` begrenzt die Daten, `investigations.mjs` verwaltet Untersuchungen getrennt von Reparaturen. `log-summary.mjs` zählt lokal Fehlerklassen. Die Kompatibilität des konfigurierten STACKIT-Modells wurde mit nativen Aufrufen und synthetischen Ergebnissen geprüft. In den Proben konnte das Modell Ursachen überinterpretieren. Bei ungeklärten Backup-Ergebnissen, gestoppten Versuchen und enger zeitlicher Zuordnung von Starts zu Versionswechseln erhält DOT deshalb vorgegebene Befunde mit einem KI-Prüfvorschlag. Diagnose und Freigabe bleiben getrennt. Für neue Fehlerbilder die Messwerte und die Wirkung der Vorschläge fachlich prüfen.

## Monster, Teamreichweite und Runenprobe · 1.3.58

Nur das bestätigte Todessignal aus `server/game.js` übergibt das bisherige Modell an `client/monsterFalls.js`. Die normale Sichtweite kann über die Hörweite hinausgehen. Instanzen bleiben getrennt. Das Modell verlässt sofort die Zielliste. Maximal zehn Modelle, bei reduzierter Grafik fünf, teilen einen Partikelpuffer. `client/lastWords.js` liefert die Texte und den gemeinsamen Zeitpunkt für den Aufprall in `client/sound.js`. Keine Änderung am Spielstand. Tests in `tests/monsterFalls.test.js`.

`server/teams.js` nutzt für die Liste freier Figuren und die Einladung dieselbe Funktion `sameRegion` wie Chat und Beitrittsanfragen. Gruppen zeigen alle verfügbaren lokalen Namen. Über die Sichtweite hinaus liefert die Liste keine Standorte. Die Grenze bleibt bei 40 m im selben Raum und derselben Instanz. Reichweiten für Duelle, Zauber und Beute sind unverändert.

[Runenprobe](RUNENKUNST.md) bei Sivra und Tharion über `client/runePractice.js`, `client/runePreview.js` und `server/runePractice.js`. Die Puppe ist ein interaktives Werkstattmodell. Der Server prüft Reichweite und berechnet die isolierten Proben vor jeder Änderung am Spielcharakter. Tests in `tests/runePractice.test.js` und `tests/touchplay.test.js`.

## Durchlaufende Wirtshausmusik · 1.3.57

[Audio](AUDIO.md) · `client/client.js` übergibt die fortgeschriebene Serverzeit an `soundscape`. `client/innPrograms.js` enthält die zweisprachig identischen Laufzeiten. `client/innMusic.js` ermittelt die laufende Passage beim Eintritt und nach Unterbrechungen. Manuelles Weiterschalten gilt bis zum nächsten Musikwunsch oder bis zum Verlassen nur lokal. Keine neuen Audiodateien, Spielstandfelder oder Netzwerkpakete. Tests in `tests/innMusic.test.js`.

## Einzelfreigabe · 1.3.56 und MCP 1.4.0

[Bedienung und Installation](../turmwache/README.md) · [MCP](../mcp/README.md). Die erste DOT-Probe bestätigte den Empfang im Chat, die persönliche Entscheidung und den automatischen Abschluss nach zehn stabilen Minuten. Der Text im Chat löst nichts aus. DOT soll das Feld `bestaetigung` privat als klickbaren Link weitergeben. Der zuständige Admin meldet sich pro Entscheidung erneut an. Ausschließlich der getrennte Backup-Helfer darf einen dafür freigegebenen Auftrag verbrauchen. Alle bisherigen Probeentscheidungen bleiben ohne Wirkung. Bei unklarem Ausgang Objekt und Journal prüfen.

## KI-Web 03 bis 05 · 1.3.55

[KI-Web](KI-WEB.md) ergänzt heute und sieben UTC-Tage, persönliche Erfolge, Beziehungen zwischen KI-Figuren, Lernfortschritt und drehbare Spielmodelle. `client/adventurerAvatar.js` lädt erst im geöffneten Profil. `tests/agentDirectory.test.js` prüft alte Profile, Privatsphäre, Datumswechsel, Fortschritt, Cache sowie Ausrüstung und Beziehungen.

## KI-Web 01 und 02 · 1.3.54

[Konzept und Abnahme](KI-WEB.md). `GET /api/adventurers?lang=de|en` liefert eine eigene Positivliste aus der lokalen Welt. Je Sprache 60 Sekunden Cache. `server/agentChronicle.js` hält je KI-Profil sieben UTC-Tage, je 32 letzte Ereignisgruppen und Tageswerte. Die Erfassung beginnt ab Aktivierung der Version. `client/adventurers.js` hält Sterne im lokalen Browserspeicher. 3D-Profil, Lernchronik und Rückblick folgen in 1.3.55.

## Fließende Sprachausgabe · 1.3.53

`client/voiceStream.js` fordert über den angemeldeten Spielsocket höchstens eine Folgezeile voraus an. `client/sound.js` meldet die Einplanung der laufenden Aufnahme zurück und berechnet den Anschluss aus Audiouhr, Dauer und tatsächlicher Wiedergaberate. `client/speech.js` hält den Mikrofonschutz bis zur letzten Stimme aktiv. Lokale Ersatzstimmen warten auf ihre Reihe. Ein Abbruch verwirft beide Audioquellen sowie ausstehende Antworten. Keine Änderung an Piper, Berechtigungen, Servercache oder Kapitelzugriff. Regressionstests in `tests/audio.test.js` und `tests/voices.test.js`.

## KI und Stadtwachen · 1.3.52

[KI-Konzept](KI-SPIELER.md) · `server/agentTeams.js` fragt über die normalen Teamaktionen an. Alle Anfragen und Ruhezeiten sind flüchtig. `server/agentGoals.js`, `agentGear.js` und `agentRunes.js` ergänzen optionale Profilfelder für Weltboss- und Runenwortziele. Keine Migration. Gleiche Wachzuständigkeit bei Zielwahl, Bewegung und KI-Flucht in Kernort und angeschlossenen Vierteln. Karmaverlust beendet freies Geleit, dessen Restzeit im Ortsstatus und beim Antippen einer Wache steht.

## Teambeitritt in der Region · 1.3.51

`server/region.js` definiert die gemeinsame Reichweite für Regionschat und Teamliste inklusive Raum- und Instanzgrenzen. `server/teams.js` hält Anfragen für höchstens 45 Sekunden im Arbeitsspeicher, prüft Teamleitung, Nähe und Kapazität erneut und nutzt für Einladungen und Anfragen denselben Beitritt. Nur die Leitung erhält `party.requests`. Die KI entscheidet über dieselben Aktionen nach der Beziehung. `client/cooperation.js` zeigt `nearbyTeams` im Teammenü an. Tests in `tests/touchplay.test.js` und `tests/agents.test.js`. Keine Spielstandmigration.

## Weltboss-Entscheidungen und Warnrufe · 1.3.50

[KI-Abenteurer](KI-SPIELER.md) · `server/agentHunts.js` bewertet die KI-Gruppe und merkt sich je Bossart den letzten gescheiterten Auftritt. 1.384 Tests bestanden. `server/agentChat.js` verarbeitet Warnungen vor den positiven Bitten. Ein erneuter ausdrücklicher Ruf kann eine KI zum Mitkommen bewegen. In der Verwaltung ist der Grund für eine ausgelassene Jagd zu sehen. Bei Tests bitte neben der selbständigen Bosswahl auch auf den Rückweg bei gemischten Teams achten.

## Betriebsereignisse · MCP 1.3.0

Am 26. Dezember 2026 wurde [MCP 1.3.0](https://github.com/lweberru/eichenwacht/commit/d20fa94ea78181ab1af65c05de29459960135ffa) auf main veröffentlicht und live eingespielt. Journal vor und nach dem Wechsel gesichert und separat geprüft. Turmwache und MCP neu gestartet, Spielprozess 1.3.52 unverändert. Die private Verbindung meldete fünf Ereignisse, der authentisierte Serverstatus enthielt die Turmwache, anonymes `events/list` ergab HTTP 401. Vorab 1.399 Spieltests, acht Turmwache-Tests und beide MCP-Rollentests bestanden.

[Einrichtung und Test](../mcp/README.md#betriebsereignisse-ab-mcp-130) · [Zustellgrenzen](../turmwache/README.md#ereignisse-ab-mcp-130). Beim Live-Check gab es noch kein Abo. Dot mit der bestehenden Betriebsverbindung neu scannen lassen und zunächst `betrieb.freigabe_noetig` abonnieren. Die zulässigen Callback-Domains mit der tatsächlichen Verbindung abgleichen. Empfang im Chat separat bestätigen. Den Stundenabruf beibehalten. Keine Störung im Spiel provozieren und keine Entscheidung automatisch treffen.

## Turmwache · 1.3.49 und MCP 1.2.1

Am 26. Dezember 2026 wurde [1.3.49](https://github.com/lweberru/eichenwacht/commit/27cc480ed1cb5649e839c81aaa0a2f43307f9485) mit Build `229dc263d58a…` nach erneuter Planung und Sicherung aktiviert. Vor und nach Aktivierung Prüfsumme und Ladeprobe. Die geprüften Änderungen an Rucksäcken und Karten betrafen nur KI-Figuren. HTTPS und WebSocket bestätigt, Folgeplan leer. [MCP 1.2.1](https://github.com/lweberru/eichenwacht/commit/e1d6761) separat veröffentlicht. Serverstatus mit Tagesübersicht und Erholung der beiden Einrichtungsmeldungen über die gebundene Verbindung live geprüft. Einmalentscheidung mit Testdaten geprüft. Keine Live-Freigabe ausgelöst. Die Turmwache erfordert bei Archivinstallation lesbare Moduldateien für ihre Dienstgruppe.

[Betrieb und Grenzen](../turmwache/README.md). Beobachtung ohne Schreibzugriff auf Spiel oder GitHub. Eine Probeentscheidung ist niemals eine Freigabe für eine spätere Reparatur. Spieltests, MCP-Rollen und Journal gesondert prüfen. Auch den Widerruf, Erholung, Fristablauf und Doppelzustellung testen.

## KI-Verhalten nachvollziehen · 1.3.48

[K11](KI-SPIELER.md). Diagnose nur zur Laufzeit. Isolierter Test mit zwölf Figuren im Weltbetrieb über `node tools/ki-probe.mjs --welt --ausfall`. Messungen und offene Praxisprüfungen im Konzept.

## Berufe und Spielerhandel · 1.3.47

[K10](KI-SPIELER.md). Beschaffung für Rezepte und Aufträge über reguläre Marktaktionen. Maximal zwei gleichzeitige Angebote je Figur. 1.372 Tests bestanden.

## Geächtete · 1.3.46

[K09](KI-SPIELER.md). Sechs Ausprägungen verändern die Zielwahl. Die Zehn-Minuten-Sperre für neue KI-Überfälle ist jetzt figurengebunden. 1.369 Tests bestanden.

## Freundschaften · 1.3.45

[K08](KI-SPIELER.md). Positive Beziehungen zählen bei Gildeneinladungen. Briefe sind einmalige private Spielmeldungen auf Wunsch. Die Poststation bleibt für Reisen zuständig. 1.367 Tests bestanden.

## Dungeon-Expeditionen · 1.3.44

[K07](KI-SPIELER.md). Wegeplanung in `server/agentDepths.js`. Die Tests prüfen auch die vorhandene Portalreise.

## Persönliche Vorhaben · 1.3.43

[K06](KI-SPIELER.md). Vorhaben und sechs letzte Siege in `server/agentGoals.js`, Auswahl in `server/decisions.js`.

## Absprachen · 1.3.42

[K05](KI-SPIELER.md). Kurze befristete Aufträge in `server/agentChat.js`, Bewegung und Rückkehr in `server/decisions.js`.

## Gruppenkampf · 1.3.41

[K04](KI-SPIELER.md). Zielwahl und Rückzug in `server/agentTactics.js`. Die eigene Bosslogik in `agentMartial.js` bleibt aktiv.

## Unterwegs · 1.3.40

[K03](KI-SPIELER.md) in `server/agentDaily.js`. Die KI nutzt die regulären Gaststätten, bei der Rückkehr aus dem Schlaf wird ein unterbrochener Besuch beendet. Abstände und freie Ziele werden nur außerhalb eines Einsatzes neu berechnet.

## Beziehungen · 1.3.39

[K02](KI-SPIELER.md) in `server/agentBonds.js`. Die Ereignisse stammen aus der Kampfbeteiligung, dem Teamabschluss und tatsächlichem PvP-Schaden. Löschung über `server/deletion.js`. In der Adminansicht werden aktuelle Figurennamen aufgelöst. Tests in `tests/agents.test.js` und `tests/security_backup.test.js`.

## KI-Abenteurer · 1.3.38

[Phasen und Prüfstand](KI-SPIELER.md). Charakterzüge in `server/personality.js`, Profilvalidierung und gespeicherte Werte in `server/autonomy.js`. Die abgeleiteten Schwellen werden nur beim Start oder Bearbeiten eines Profils berechnet.

## Passform · 1.3.37

[3D-Ausrüstung](AUSRUESTUNG_3D.md) und [Völkervergleich](https://eichenwacht.klue.de/voelker.html?set=5). Bei geänderten GLB-Vorlagen oder Proportionen die Maße mit `node tools/avatar-fit.mjs` erneuern. Die Prüfung in `npm test` entdeckt veraltete Tabellen. Beim Ersetzen von `hero-dwarf-mage-f.glb` darauf achten, dass der linke Handschuh getrennt bleibt. Den Bogenschuss und den Umhang auf der Rückseite vergleichen. Die Gerätetests auf dem iPad Air stehen aus.

## Mythische Runen · 1.3.36

[Runenkunst R08–R12](RUNENKUNST.md). `client/mythic.js` hält die acht Rezepte und Wirkungen. `server/fragments.js` verwaltet Fragmente und Fehlversuche je Figur und Boss. `server/mythicCombat.js` steuert die eine zusätzliche Kraft. `server/agentRunes.js` beauftragt die Werkstatt über den gleichen Weg wie menschliche Spieler. Keine neuen Netzwerkbefehle für KI-Aufträge. Die Prüfung umfasst `tests/runeMythic.test.js` und `node tools/martial-pve.mjs --runen`.

Am iPad das Ritual anhand der kostenlosen Übung und im Adminprofil die mythischen Kräfte prüfen. Die Beta-Startstufen bleiben bei seltenen und epischen Steinen. Für den Langzeittest fehlen reale Erwerbszeiten, menschliche Bossgruppen und die Bildzeiten auf dem Gerät. Die Werkstatt zeigt die Verschmelzung am Steintisch, eine zusätzliche Inszenierung direkt am NPC bleibt ein möglicher Ausbau.

## MCP 1.1.3 · 26. Dezember 2026

[5242f1a](https://github.com/lweberru/eichenwacht/commit/5242f1a179eb2b6f5323a7251d7636824e1a1632) separat live ohne Spielneustart. Bei zwei Freigaben im gleichen Browserprofil ergab die erste unter 1.1.2 reproduzierbar 403. Unter 1.1.3 in Chromium mit beiden Rollen lokal 303. Live mit Testregistrierung das zweite Formular abgebrochen, Rückleitung geprüft und im ersten mit absichtlich ungültigem Code MCP-05 erreicht. Keine echte Dot-Verbindung geprüft. Bei weiteren Problemen nur Fehlerkennung erfragen. Spielwissen aus 1.3.36 mit 314 Gegenständen und 986 Einträgen.

## MCP 1.1.2 · 26. Dezember 2026

[44d6156](https://github.com/lweberru/eichenwacht/commit/44d6156703cc1fd2d3fa3bdd2fd94d036a024b0a) separat live ohne Spielneustart. In Chromium setzte no-referrer beim Formularversand Origin auf null. Nur die Freigabeseite verwendet jetzt strict-origin. Mit beiden Rollen lokal vor dem Update 403 und danach 303 geprüft. Tests für ungültige Herkunft und fehlendes Cookie bestanden. Live erreichte Chromium die Prüfung eines absichtlich ungültigen Codes. Für Dot die OAuth-Anmeldung neu beginnen.

## MCP 1.1.1 · 26. Dezember 2026

[7c378dd](https://github.com/lweberru/eichenwacht/commit/7c378dd46e703067ea245b91daca1eed9c441ed3) separat live ohne Neustart des Spiels. Technischer Name bleibt eichenwacht-info. Titel, Beschreibung, Homepage und fünf Icon-Größen in serverInfo mit beiden Rollen im SDK geprüft. Öffentliche PNGs und installierte service.js stimmen mit dem Checkout überein. Beide Discovery-Pfade und anonyme Ablehnung live geprüft. Anzeige im persönlichen Dot-Client offen.

## MCP 1.1.0 und Spiel 1.3.35

[Anleitung und Betrieb](../mcp/README.md). Der separate Dienst liest einen Export aus server/infoFeed.js. Spieler erhalten ausschließlich statisches Wissen aus mcp/build.js. Nur die zusätzliche Freigabe über /statistik erlaubt Auswertungen. Bei Änderungen an Rollen beide OAuth-Tests in mcp und die Netzwerk- und Exporttests des Spiels wiederholen. Kein persönlicher Dot-Zugang im Repository.

## Alle regulären Runeneffekte · 1.3.34

[Runenkunst R08](RUNENKUNST.md) umfasst nun 25 animierbare Runenarten. Die Platznummern aus `client/runeLore.js` verbinden Ausrüstungsansicht, Werkstatt und Homepage. `client/runeMotifs.js` definiert die Formen, `client/runeEffects.js` die gemeinsamen Geometrien und den Shader. `client/runeMount.js` setzt Steine in der Einzelansicht ein. Die Befestigung an der Figur liegt in `realisticHero.js`, `models.js` und `gauntlets.js`. Die Tests für den Wechsel, die Beschriftung und die Entfernung stehen in `tests/runeEffects.test.js`.

Beim nächsten iPad-Test mehrere Plätze auf Legendär tragen, laufen und kämpfen, dann auf niedrige Grafik wechseln. Besonders auf Armschienen in der Ichperspektive und alte Effekte nach dem Ablegen achten. Werkstattanimation, Regler und mythische Runen folgten mit 1.3.36.

## Stadtwachen und Speicherverwaltung · 1.3.33

`server/watch.js` belässt die acht alten Posten an ihren Indizes, damit gespeicherte Rückkehrzeiten stimmen. Sieben Marktstreifen kommen hinzu. Erkennung bis zwölf Meter, Verfolgung bis 30 Meter innerhalb derselben Ortszone, 2,5 Sekunden Antritt, 3.600 Leben und 48 Grundschaden. Die Regeln gelten auch für KI-Figuren. Tests in `tests/justice.test.js` und `tests/agents.test.js`. Beim persönlichen Test auf freies Geleit nach einer Haft achten.

Die Wache entdeckt Schleichende auf zwei Meter. `canHide` in `client/survival.js` gilt für Menü und Server. `avoidWatch` in `server/agentMartial.js` lässt einen Versuch pro Minute zu, mit 50 % vor und 25 % nach Entdeckung. `jumpStream` in `server/navigation.js` nutzt die normale Sprungaktion mit 65 % Chance, bei Licht 90 %. `server/game.js` lässt der Fackel beim Landen 150 ms für den Schritt ans Ufer. Bauern haben 1.000 Leben und regenerieren nach Kampfpause entsprechend schneller.

Die [automatische Speicherbereinigung](../infra/README.md#speicher-bei-versionswechseln) verwendet `infra/release-store.mjs`, den privaten OpenTofu-Ablauf und `infra/activate.sh`. Das Modul muss vor dem Empfang installiert und die erwartete Kennung auch an die Aktivierung übergeben werden. `tests/releaseStore.test.js` prüft die Auswahl und Abbrüche in temporären Ordnern. Historische Platzangaben unten beziehen sich auf die damaligen Installationen.

## Waffenrunen, Teamchat und deutsche Stimmen · 1.3.32

Der Verlauf in `client/hudChat.js` folgt Größenänderungen auch nach einem zunächst ausgeblendeten HUD. Bei manuellem Hochscrollen pausiert das Nachführen bis zum eigenen Senden oder bis zur Rückkehr ans Ende. `server/teams.js` markiert KI-Teammitglieder für den Hinweis im Eingabefeld. `server/agentChat.js` beantwortet kurze Teamfragen lokal. Ab 1.3.60 sind auch freie Teamgespräche ohne Anrede möglich. Getestet mit `tests/translation.test.js`, `tests/agents.test.js` und in isolierten Touch-Sitzungen mit simuliertem Modelldienst.

R07 ist für Glut, Frost und Sturm umgesetzt. `client/runeEffects.js` animiert gemeinsame Geometrien am lokalen Waffenmodell. `client/view.js` setzt Entfernung und Grafikstufe, `client/itemViewer.js` spielt die kurze Vorschau ab. `client/runeViewer.js` nutzt dieselben Geometrien auf der Homepage. Reduzierte Bewegung respektieren, pro Träger nur die Phase setzen und den geteilten Puffer beim Wechsel der Ichperspektive erhalten. Tests in `tests/runeEffects.test.js` und `tests/weaponGrades.test.js`. Die Kampfwerte und die Speicherstruktur bleiben unverändert.

Der [Gerätevergleich](RUNENKUNST.md) gilt jetzt für alle fünf Plätze. Für die Vollansicht die Güte der Rune auf Legendär setzen. Auf dem iPad besonders die vielen gleichzeitig sichtbaren Waffen sowie den Wechsel zwischen nah, zwölf und 25 Metern prüfen.

**Sprechprobe C.** `server/voices.js` wählt das Profil nur für serverseitig zugelassene Rollen. Im Deutschen erhalten Chronist und Tharion Piper Thorsten High, Mira erhält MLS 26 mit eigener Abstimmung. Bestehende Sprecherplätze für Alrik, Ida, eigene Figuren und sämtliche englischen Rollen beibehalten. `server/voice/install.sh` prüft die heruntergeladenen Dateien, `worker.py` lädt die zusätzlichen Modelle bei Bedarf. Der Cache unterscheidet Sprache, Stimme und Profil. Bei Änderungen `tests/voices.test.js`, `tests/voice_english.test.js` und die echten CPU-Modelle mit `check.py` prüfen.

## Homepage-Statistik · 1.3.31

Die Homepage verlinkt `/statistik` im Fußbereich. `client/statistik.js` verwendet dieselbe Anmeldung wie das Spiel über `client/accountRequest.js`. Die Sitzung mit `dashboard: true` liefert bei erfolgreicher Adminanmeldung die Statistik und akzeptiert danach nur noch `op: 'traffic'` mit erneuter Rollenprüfung. Die bisherige Adminaktion ist entfernt. Bei Änderungen der Anmeldung den Dialog im Spiel sowie die eigenständige Statistikseite prüfen.

## Statistik & Marketing · 1.3.30

Live seit 26. Dezember 2026. Lokal geprüft mit 1.304 Tests, Handbuchprüfung und Chromium.

Die Zähler in `server/traffic.js` sind von der Spielwelt getrennt. Seit 1.3.31 erfolgt der Abruf über eine eigene Statistiksitzung. Kein öffentlicher Leseendpunkt. Der Startseitenklick nutzt ein leeres Beacon an `/api/home-play`. Quellen und Kampagnen werden nur beim Startseitenaufruf gruppiert. Die Vorperiode braucht vollständige Tage. Nach einer Änderung der festen Kategorien auch die Kurzanleitung im README prüfen. Tests in `tests/traffic.test.js` und `tests/network.test.js`. Die vorhandene Sicherung der Spielwelt enthält die getrennten Zähler nicht.

## Runenwörter und Einführung · 1.3.29

R06 ist umgesetzt. `client/runeLore.js` enthält die stabilen Wortkennungen, Werte und Dialoge für beide Sprachen. `client/runeWords.js` bestimmt die aktiven Kombinationen anhand der getragenen Ausrüstung. `server/runeWords.js` verwaltet Entdeckungen, Zeitfenster und Auslösepausen. `knownWords` und `preferredWord` gehören zur Figur. `trialWord` ist nur für das Adminprofil. Bei Änderungen an den Ausrüstungsplätzen auch Ablegen, Waffenwechsel, Tod und Testende prüfen.

`client/runeBook.js` enthält Buch und Einführung. Die fünf Sprechertexte sind für Tharion in `server/voices.js` freigegeben. Unter `/test 100` im Runenbuch Wort und Güte antippen, dann „Dieses Wort testen“. Regressionen in `tests/runeWords.test.js` und `tests/voices.test.js`.

## Aktive Runen · 1.3.28

Im Spiel mit aktivierter Runenkunst stellt `server/runeMigration.js` jede Figur beim Laden einmalig auf `runeVersion: 1` um. Niemals die alte Datenbank nach einer erfolgreichen Umstellung importieren. Das alte Gravieren bleibt nur für getrennte Welten mit altem Regelsatz verfügbar. Vor und nach Änderungen den Besitz auf einer Kopie einschließlich eines zweiten Ladevorgangs vergleichen.

`client/gear.js` registriert gültige Kombinationen außerhalb der aufzählbaren Grundgegenstände. Bei Auflistungen den tatsächlichen Besitz durchlaufen. `client/runeSockets.js` und `server/runeForge.js` teilen sich das Angebot, der Server entscheidet beim Bestätigen. `server/gearTransfer.js` hält Zusatzdaten pro Exemplar. `client/skillCatalog.js` trennt die Stammdaten von den angepassten Höchstwerten. Kampffälle in `server/runeCombat.js` und `tests/runeLive.test.js`. Nächste Schritte und Zahlen in [Runenkunst](RUNENKUNST.md).

Für Tests im eigenen Adminprofil `/test 100` verwenden. `p.runeTrial` überschreibt ausschließlich die ausgewählten Plätze und wird mit dem Profil verworfen. Bei `/beta 50` und `/beta 75` regelt `p.betaRuneClaims` die einmalige Wahl je Platz und erreichter Stufe. Die regulären Aufträge bleiben kostenpflichtig. Die Vergabe erfolgt erst nach der Wahl beim Schmied.

## Werkstattzugang · 1.3.27

Tharion und Sivra können mit leerem Rucksack helfen. In `client/runeWorkshop.js` arbeitet die Übung mit einem isolierten Rezept und ausgeliehenen Steinen. Für Besitzänderungen gilt ausschließlich `server/runeForge.js`. Die Werkstatt lässt sich während der Aktionspause öffnen, ohne diese zu verkürzen. `client/visits.js` und `client/ui.js` zeigen die Route und übernehmen die konkrete Auswahl aus dem Rucksack. Die weiteren Schritte zur Einzelstückzuordnung und zur gemeinsamen Umstellung stehen in [Runenkunst](RUNENKUNST.md).

## Anprobe und KI-Kampf · 1.3.26

`client/wardrobe.js` ersetzt das komplette Bild bei jeder Drehung. `client/itemViewer.js` verwendet eine lokale Kopie der Ausrüstungsansicht für die Anprobe. Verzierungen, Entfernungsstufen und Messwerte stehen in [3D-Ausrüstung](AUSRUESTUNG_3D.md). Die [Sockelvorschau](RUNENKUNST.md) bleibt ohne Schreibzugriff. Als Nächstes Einzelstücke bei Handel, Lagerung, Tod und Wiederanmeldung prüfen.

`Game.incoming` merkt sich tatsächliche KI-Angriffe nur für die beteiligten Sitzungen. `Game.aggressor` prüft die Gegenwehr bei fehlendem Ziel. `client/client.js` sendet Einzelunterstützung nur bei Teamwahl mit Ziel. `server/agentEvasion.js` prüft aktive Schadensflächen vor der Angriffspause, wählt einen begehbaren Ausweg und berücksichtigt die Flächen bei erneuter Annäherung. Regressionen in `tests/defense.test.js` und `tests/inspection.test.js` prüfen.

## Runenwerkstatt und Ausrüstung · 1.3.25

[Runenkunst](RUNENKUNST.md) und [3D-Ausrüstung](AUSRUESTUNG_3D.md) führen die parallelen Arbeitspakete. Werkstatt und Beute nutzen `server/runeForge.js`, `client/runeLore.js` und `client/runeWorkshop.js`. Die 3D-Ansicht im Spiel lädt `client/itemViewer.js` bei Bedarf. Grafiken bei Katalogänderungen über `tools/waffen-icons.mjs` erneuern. Nächste Schritte sind die visuelle Abnahme der drei Runen, die eindeutige Zuordnung von Sockeln zu einzelnen Exemplaren und ein Bildzeitvergleich mit vielen Figuren. Die Konvertierung in `server/runeMigration.js` bleibt eine Probe auf einer Kopie.

## Übungsziele, Weltverwaltung, Teamstatus und Musik · 1.3.24

Bei `dummy` hält `client/strikepad.js` den Grundangriff frei. In `client/client.js` wählt der erste Tipp das Ziel, ein weiterer greift an. Andere Interaktionen bleiben über E oder direktes Antippen möglich. Serverregeln, Übungsfortschritt und Kosten bleiben unverändert.

`client/gate.js` verwendet dieselben Formulare in der Figurenwahl und im Dialog `#world-admin`. Der Dialog lässt die Sitzung aktiv. `server/accounts.js` prüft die Rolle bei jeder Aktion. Die Figurenliste zur Vervollständigung liefert `server/gm.js` ausschließlich an Admins. `client/completion.js` wertet die Eingabe lokal aus. Erst Enter oder die Sendetaste führt den Befehl aus.

`server/teams.js` begrenzt die Effektliste auf die eigene Figur und verbundene Teammitglieder. `client/effectBadges.js` aktualisiert die Restzeiten ohne Austausch der Zielknöpfe. Für die Musikwechsel siehe [Audio](AUDIO.md) und `tests/innMusic.test.js`.

## KI-Gruppen, Teamportal und Touchsteuerung · 1.3.23

`server/agentChat.js` behandelt Team, Region und Gilde nach der Chatprüfung. Kanalrechte vor der Zustellung erneut prüfen, auch bei Modell- und Übersetzungsantworten. In der Region kommen seit 1.3.61 auch strukturierte Rufe und Anreden am Satzende beim Modell an. In der Gilde bleibt es bei der Anrede am Anfang. Die Rufe selbst funktionieren lokal. `server/decisions.js` priorisiert aktive Aufträge vor der automatischen Auswahl, wahrt Selbstschutz und reist über die normale Teamaktion. Die KI akzeptiert neue Gildeneinladungen aus ihrem eigenen Team als einfaches Mitglied.

`server/teams.js` sendet den Portalanker nur ans Team auf derselben Ebene und in derselben Instanz im Umkreis von 60 m. `client/sorcery.js` verwendet die vorhandenen Instanzen für Linse, Rand und Sterne. `client/cooperation.js` aktualisiert die feste Taste und prüft das Tor über seine ID. Im Dungeon begleitet die KI Verbündete und sucht ohne menschliche Gruppe den regulären Ausgang.

`client/touch.js` prüft den Startpunkt einer Berührung. `client/performanceMeter.js` hält im Tab einen letzten Vorfall ab 500 ms oder einen Bild- bzw. WebGL-Fehler ohne Übertragung fest. Unter Einstellungen → Grafik & Kamera nachsehen. Die detaillierte Leistungsanzeige bleibt optional. Ein einmaliger Bildfehler beendet die Zeichenschleife nicht mehr.

## Tiersteuerung und Bildschirmtastatur · 1.3.22

`#animals` steht bei `#stick` im HUD. `animalDock` in `client/windows.js` platziert Pferd und Pfote beim linken Steuerkreis und berücksichtigt die Schnellleiste. Bei wenig Platz weicht das Paar nach oben aus. `client/stickPosition.js` meldet Verschiebungen per `stickmove`, damit auch das Ende der linken Auftragsspalte nachgeführt wird. Ohne Steuerkreis liegt die Gruppe links an der Schnellleiste.

Der Chat in `client/hudChat.js` setzt den Fokus auf Touchgeräten erst bei der Kanalwahl oder beim Antippen des Textfelds. Bei der Positionierung das skalierte HUD mit `visualViewport.offsetTop` und `visualViewport.height` schneiden. Nur die Fenstermaße zu ändern simuliert eine iPad-Tastatur unzureichend. Für den gemeldeten Fall im Querformat bleibt das Layout 1.280 × 809 Pixel groß und der sichtbare Bereich schrumpft auf 358 Pixel Höhe. Die Geometrie prüft `tests/touchplay.test.js`.

## Spieloberfläche und Chat · 1.3.21

`client/hud.css` ordnet die linke Spalte und die Chattaste an. `client/windows.js` reserviert Platz zwischen der Leiste unterm Porträt und dem Steuerkreis. `client/skillMenu.js` berechnet die Position für Skills und Chat gemeinsam. Die Willenskraft ist Teil des Kampfblocks in `client/strikepad.js`. Die rechte Favoritenleiste öffnet kein zweites Buch mehr. Den Stern an der Minikarte und **B** beibehalten.

`client/hudChat.js` verwaltet Entwürfe und Kanalwechsel. In `server/game.js` prüft `scopedChat` bei Region 40 Meter, Raum und Instanz und bei Team die mitgesendete Teamkennung. `sendChat` prüft die Berechtigung vor der Auslieferung erneut. Gilde und Flüstern behalten eigene Wege. Die Kanaltests liegen in `tests/translation.test.js`. Im Browser bei der nächsten Touchprüfung auch mit Bildschirmtastatur testen.

## Lagerfeuer und Spieloberfläche · 1.3.20

In `client/records.js` liegen Feuerstatus und Schlafaktion in getrennten Spalten. Vorher wanderte „Figur wechseln“ beim Entzünden an die Tippstelle des Feuerknopfs. `client/ui.js` zeigt Holzmangel und Rückfragen beim unsicheren Trennen in einem Spielerdialog. Die letzte Fehlermeldung zum Feuer liegt zehn Sekunden in der Serversitzung und wird weder gespeichert noch an andere Figuren verteilt.

`client/style.css` lässt Hauptaufträge in der linken Liste umbrechen. `client/windows.js` berücksichtigt die Favoritenleiste samt Griff bei der Platzierung von Karte und Kameratasten und prüft das Layout bei Rückkehr zum Spiel. Gespeicherte Positionen bleiben unverändert. Zurücksetzen unter Einstellungen → Grafik & Kamera.

## Startpfad und Sitzplätze · 1.3.19

`Game.guiding(p)` in `server/game.js` setzt pro Figur das Feld `guided` im Weltzustand. Die aktive Übung erhält Vorrang in HUD, Auftragsbuch, Karte und NPC-Gesprächen. Der Server sperrt währenddessen Auftragsannahme und Abgabe, auch per Sprache. Vorhandene Aufträge bleiben gespeichert. Nach der letzten Übung oder bei Abbruch stehen die Aufträge wieder zur Verfügung, auch wenn noch Prämien abholbar sind. Für Tests normaler Aufträge zuerst den Startpfad beenden. `tests/onboarding_memory.test.js` prüft Wechsel, Wiederanmeldung und Auftragsfortschritt.

`standInInn` in `server/tavern.js` löst die Sitzposition beim erneuten Antippen und bei Bewegung in `server/game.js`. Die Tests in `tests/provinces.test.js` prüfen für jeden Sitz beide Wege und laufen mit der echten Kollision bis zur Tür. Bei Änderungen am Mobiliar alle sieben Grundrisse prüfen.

## Löschwege · 1.3.18

Zugang in der Figurenauswahl unter „Figur oder Konto löschen“ in `client/gate.js`. Die Bestätigung läuft über die bestehende geschützte Passwortübertragung. `server/accounts.js` bindet die Auswahl an die Verbindung und prüft nach der Passwortprüfung den aktuellen Kontostand erneut. `server/deletion.js` entfernt Besitz und Verweise, gibt fremdes Gepäck zurück und nimmt Änderungen bei Schreibfehlern zurück. Die Kontolöschung beendet Sitzungen und entwertet Geräteanmeldungen und Update-Übergaben. Gildenleitungen vorher übergeben oder die Gilde auflösen. Beim ersten Adminkonto muss ein anderer aktiver Admin die Serverleitung übernehmen. Alte Sicherungen bleiben im normalen Sicherungszyklus. Löschtests ausschließlich mit eigenen Testkonten in einer isolierten Welt durchführen, siehe `tests/security_backup.test.js`.

## Startpfad · 1.3.17

Die Reihenfolge und bisherigen sechs Prämien stehen in `client/onboarding.js`. `client/startTrail.js` wählt das aktuelle Ziel und hebt Tasten hervor, `client/startLanguage.js` enthält die englischen Texte. Der Server bestätigt echte Spielaktionen. `steps`, `claimed` und `skipped` gelten pro Figur. Alte abgeschlossene oder ausgeblendete Pfade bleiben bis zur freiwilligen Fortsetzung unter Aufträge → Startpfad verborgen. Neue Übungen haben keine zusätzlichen Prämien. Überspringen akzeptiert nur die aktuelle Aufgaben-ID. Kampfziele stammen aus der sichtbaren Umgebung, das Wolfsrevier aus den beim Weltaufbau oder im Editor gesetzten Spawnpunkten. Bei Änderungen an Lichtfurt den freien Angelplatz und den Lagerplatz mit `tests/onboarding_memory.test.js` prüfen. `tests/network.test.js` prüft Schlaf über den echten Verbindungsweg.

## Homepage und Spielton · 1.3.16

[Handbuchsuche](https://eichenwacht.klue.de/handbuch#nachschlagen) aus `server/reference.js`, `server/martialGuide.js` und dem aktiven Rezeptkatalog. Nach geänderten Tabellen auch `npm run handbuch` ausführen. Übersetzungen der öffentlichen Seiten stehen in `server/siteWords.js`. Die per CSS angezeigten Spieltexte der Angriffstasten werden in `client/strikepad.js` übersetzt.

Für neue Tag- und Nachtpaare den lokalen Server starten und mit Playwright `node tools/vergleich.mjs` ausführen. Optional einzelne Szenen wie `gardens` oder `dornhafen` angeben. Die alten Bilder unter `client/vergleich` bleiben für bestehende Direktlinks erhalten. Der 27-Sekunden-Film zeigt 1.1.0. Vor dem nächsten Geräuschpaket die [Spezialangriffe](AUDIO.md) auf dem iPad mit Raumklang prüfen.

## Wirtshäuser · Sieben begehbare Schänken

[Öffentlicher Bildvergleich mit Direktlinks](wirtshaus/Rundgaenge.md) · [Konzept und Prüfwege W01–W07](WIRTSHAEUSER.md) · [Rundgang mit Ortswahl](https://eichenwacht.klue.de/hirsch.html). Die freigegebene Lichtfurter Gestaltung ist auf alle Gaststätten übertragen. Bei Änderungen zuerst `client/hirsch/floor.js` und `client/tavern.js` prüfen. Die Ortsnummer ordnet Raum, Musik, Sitze und Gesprächspartner einander zu. `client/hirsch/room.js` ist der gemeinsame Szenenaufbau. `client/view.js` lädt ihn beim Eintritt und verwendet bis dahin `client/tavernHall.js`.

Nächster Praxistest auf dem iPad Air mit hoher Grafikstufe. Erstes Betreten, Rückkehr, Wechsel der Kamera, Sicht hinter Säulen und Bildzeiten bei laufender Musik prüfen. Aufträge, Plätze und alte Spielstände werden durch `tests/provinces.test.js` abgedeckt. Die zusätzlichen Wegeprüfungen stehen in `tests/hirsch.test.js`.

## Weltbossmusik · 1.3.12

[H07 mit Taktarten und Export](AUDIO.md) · `client/bossScores.js` ordnet jedem Titel aus `client/finds.js` eine Partitur zu. Spiel und Hörraum nutzen `client/rootMusic.js`. Die vier Schleifen laufen gemeinsam ab derselben Audiouhr. Der bestätigte Sieg aus `server/hunts.js` startet den passenden Abschluss. Bei neuen Bossen die Zuordnung, fünf Aufnahmen und `tests/rootMusic.test.js` mitpflegen. Das separate Wurzelkönig-Stück in der Anmeldung bleibt unverändert. Geräteprüfung mit Flächenzaubern und Weltenbeben auf dem iPad Air offen.

## Regionale Kampfmusik · 1.3.11

[H06 mit Titeln und Prüfstand](AUDIO.md) · `client/music.js` wählt die Kampfregion. `client/sound.js` gibt dem Wurzelkönig Vorrang und übergibt die Region an `client/innMusic.js`. Die sechs Aufnahmen aus `client/recordings.js` sind im [Hörraum](https://eichenwacht.klue.de/#hoerraum) unter **Kampf** einzeln verfügbar. `client/battle.js` bleibt für die Gebietsauswahl und die sechs bisherigen Arrangements bei Ladeproblemen erforderlich. Tests in `tests/music.test.js` und `tests/innMusic.test.js`. Die Hörabnahme auf dem iPad Air steht aus.

## Aussetzer untersuchen · 1.3.10

[Messlink und Lesebeispiele](../README.md#die-grafik-vergleichen) · Ein iPad Air zeigte bei hoher Grafikstufe in 30 Sekunden Höchstwerte von 3.484 ms Bildabstand, 3.486 ms RTT und 3.489 ms Paketabstand bei höchstens 3,5 ms Serverarbeit und 52 ms Takt. Das spricht für eine Pause in der Verarbeitung des Spieltabs. Die alten Spitzen sind unabhängig und belegen keine Ursache. In einer isolierten Welt dauerten 1.200 Kampfschritte mit vier Testfiguren und acht Wölfen jeweils höchstens 6,56 ms einschließlich der Erstellung der Weltupdates. Netzwerk, Datenträger und das echte Tablet waren nicht Teil dieser Messung.

`client/performanceMeter.js`, `client/client.js`, `client/view.js` und `client/sound.js` trennen den Aufwand bei langen Bildwechseln. In Chromium mit ausgespartem WebGL-Zeichnen wurden drei Störungen einzeln erzeugt. Verzögerte Zustellung ergab 687 ms Paketabstand bei höchstens 18 ms Bildabstand. Bei 854 ms ausbleibendem Bild liefen der Timer mit 26 ms maximaler Lücke und 17 Weltupdates weiter. Bei absichtlich blockierter JavaScript-Ausführung lagen Bild und Timer bei je 3.490 ms, der Paketabstand bei 3.527 ms und der zugehörige Abstand der Weltstände bei 50 ms.

Ein Vergleich im Nachtforst mit Regen nutzte eine lokale Testfigur und nachgestellte Flächenzauber. Frostfeld und Feuerwand erhöhten die Zahl der Dreiecke von rund 698.000 auf 722.000. Im ersten Durchlauf kamen vier WebGL-Programme hinzu, beim erneuten Einsatz blieb deren Zahl gleich. Wegen der Softwarerasterung des Testrechners sind die Bildzeiten nicht auf das iPad übertragbar. Bei dieser niedrigen Bildrate kam es im Touchtest zu Zeitüberschreitungen. Die Schritte ließen sich mit WebGL sowohl ein- als auch ausschalten. Der gesamte Bedienweg einschließlich Raumklangwechsel wurde zusätzlich bei 60 FPS mit ausgespartem Zeichnen geprüft.

Nächster Schritt ist ein Bildschirmfoto mit den Zusatzzeilen innerhalb von 30 Sekunden nach einem natürlichen Aussetzer. Bei hohem GL-Wert auch auf den Schattenhinweis achten. GL misst nur die Dauer der Aufrufe im Browser. Rest lässt keine direkte Aussage über die GPU zu. Die Grafikqualität wurde nicht verändert.

## In Arbeit · Musik und Sounddesign

[Hörproben und Arbeitsplan](AUDIO.md) · 1.3.7 ergänzt den Hörraum unter `/#hoerraum`, die gemeinsame Musik von Anmeldung und Figurenwahl sowie den adaptiven Wurzelkönig. Einstieg über `client/listening.js`, `client/innMusic.js`, `client/rootMusic.js` und `client/sound.js`. Die sieben Wirtshäuser spielen je vier eigene Lieder mit CHiAKi (DiffSinger) auf Deutsch und Englisch. Gesangsbibliotheken und Gesangsprojekte bleiben privat.

Version 1.3.9 enthält seit dem Zwischenstand 1.3.8 die räumlichen Effekte. Einstieg über `client/acoustics.js`, `client/foley.js`, `client/sound.js`, `tests/foley.test.js`. Die kurze Variante für das Spiel und der Hörraum entstehen mit `tools/audio/foley.py`. Als Nächstes [H05](AUDIO.md) auf dem iPad Air prüfen. Unter **O → Ton & Stimme → Raumklang** lassen sich die beiden Mischungen vergleichen. Der Leistungsmodus ergänzt die Anzeige um aktive Geräuschgruppen, Höchstwert und dekodierten Speicher der Effektbibliothek. 1.3.9 ergänzt sechs Themen für die Erkundung. Die Zuordnung steht in `client/music.js`, die Titel in `client/recordings.js`. Beim Wechsel auf das Orchester signalisiert `client/orchestra.js` das Ende eines Stücks an `client/innMusic.js`. Die Tests stehen in `tests/music.test.js` und `tests/innMusic.test.js`.

## Ortseingänge und Tablet-Bedienung · 1.3.5

In `client/streets.js` setzt `townEntrances` die alten Grundstücke nach der Weltgenerierung zurück und richtet Adlertor und Frosttor an der Poststraße aus. Die Torobjekte behalten ihre IDs als Questziele mit Radius null. Die vier kollidierenden Pfeiler werden in `client/world.js` erst nach den Zellen angehängt. Die 124 zusätzlichen Laternen vor den Dungeontruhen sind für die bisherigen IDs relevant. `tests/streets.test.js` prüft Straßenabstände, beide Fahrtrichtungen und stabile Kennungen, `tests/landmarks.test.js` den Lichtraum in beiden Modellvarianten. Nach Ortsänderungen `npm run handbuch` ausführen.

`client/skillMenu.js` prüft die verfügbaren Schlafplätze aus dem aktuellen Spielzustand und sendet die bestehende Schlafaktion. Der Server entscheidet weiterhin über die Abmeldung. `client/skills.css` ordnet das Angriffsfeld auf Touchgeräten ab 621 CSS-Pixeln Breite in zwei Reihen an. `client/rackPosition.js` hält das tatsächlich gemessene Angriffsfeld auch bei gespeicherten Positionen frei, ohne die gespeicherte Präferenz zu überschreiben. `client/spellRack.js` wählt bei Bedarf vier Spalten. Die Touchknöpfe für Zielwechsel und Stopp sowie die manuelle Geländewahl für Magier entfallen. `client/bindings.js` liest alte `field.*`-Plätze als direkte Zauber. Tests in `tests/activities.test.js`, `tests/controls.test.js`, `tests/frontier.test.js` und `tests/touchplay.test.js`.

## Gemeinsames Buch · 1.3.4

Alle Schulen verwenden die Auswahl und Bedienung in `client/martialTrial.js`, die Favoriten in `client/martialRack.js` und die Seitenleiste in `client/spellRack.js`. Die spezifischen Daten für Zauberdetails und Alriks Unterricht liefert `client/grimoire.js`. Der Server prüft auch für Magie die Aktion `favorites`. Ältere Befehle in `client/bindings.js` nutzen dieselbe Prüfung.

Beim Laden bleiben die gespeicherten Listen unverändert. `spellRack` bleibt ein flaches Array. Ungelernte Einträge sind unsichtbar und belegen keinen Platz. Beim Bearbeiten wird die sichtbare Auswahl gespeichert. Nur abweichende Gruppenzuordnungen stehen zusätzlich in `spellGroups`. Beim Zurücksetzen wird die Standardbelegung wieder dynamisch berechnet. Die acht Schnellplätze bleiben unabhängig. Tests in `tests/martialRack.test.js`, `tests/magic_instances.test.js`, `tests/frontier.test.js` und `tests/touchplay.test.js`.

## Favoriten · 1.3.3

In `client/martialRack.js` verteilt `artLayout` die 16 Plätze reihum auf die vier Kapitel der jeweiligen Kampfschule. Die frühere Belegung füllte die ersten Kapitel vollständig und ließ Kriegskunst und Jagdtechnik leer. Gespeicherte Belegungen einschließlich absichtlich leerer Gruppen bleiben erhalten. Nur **Ordnen → ↺** lädt wieder die Standardbelegung der aktiven Schule. Die Aktion `favorites/replace` tauscht bei voller Leiste in einem Schritt und ordnet die neue Fähigkeit dem passenden Kapitel zu. `client/spellRack.js` öffnet mit + das Kapitel in `client/martialTrial.js`. Tests in `tests/martialRack.test.js`.

## Kampfbuch und Dungeonwege · 1.3.2

`client/ui.js` verwaltet ein gemeinsames Fenster für alle Schulen. `client/martialTrial.js` liefert die Seiten für Krieger und Jäger. Die direkte Aktivierung aus der Leiste funktioniert unabhängig vom geöffneten Buch. `client/martialRack.js` fasst Effekte zusammen. Willenskraft wird in `client/skillMenu.js` neben dem Angriffsrad positioniert. Die Speicherung von Favoriten und Tastenbelegungen bleibt gleich.

`client/depths.js` vereinigt die Räume je Ebene zu einem Raster mit denselben Meterkacheln wie `client/vault.js`. Die Standfläche einer Figur darf auf mehreren benachbarten Kacheln liegen. Sichtproben schließen die Kanten ein. Raumgrenzen auf ganze Meter legen. Regressionstest in `tests/overhaul.test.js` bei X 520 von Z 10 bis 15 und zurück sowie an allen Kanten und Ecken der neun Ebenen.

## Verlieszellen · 1.3.1

Die Schwellen in `client/cells.js` erweitern die neun Grundrisse vor dem Aufbau des Raumrasters. Die neuen Objekte stehen in `client/world.js` hinter den alten IDs. `server/cells.js` prüft Kosten und verteilt die Beute. Die Torzustände und geplünderten Truhen liegen je Instanz in `spent`. Die persönliche Rettung steht in `p.rescues` je Ebenen-X als `active` oder `done`. Beim Ablauf einer leeren Instanz nach fünf Minuten bleibt der Auftrag erhalten. Rückkehrer in einer inzwischen verschlossenen Zelle landen vor dem Gitter.

Prüfwege in der Aschengruft mit E oder Aktionstaste. Aushang bei 503 / 22, Schatz bei Tor 473 / 5, Hinterhalt bei 522 / −24, Rettung bei 508 / −66. Automatische Prüfungen in `tests/company.test.js` und `tests/overhaul.test.js`.

## Dungeons · 1.3.0

[Spielerhinweise](../README.md#reisen-und-überleben) · Neue Wege, Hallen und Höhen in `client/deepWings.js`, Kollisionsraster und Sicht in `client/depths.js`, Höhenabfrage in `client/relief.js`. Die 3D-Abschnitte in `client/vault.js` werden beim Ebenenwechsel freigegeben. Außentore in `client/gatehouse.js`. In `client/world.js` neue Objekte erst nach den historischen Kennungen anhängen. Die Wege um die Tore werden nach der bisherigen Weltgenerierung angepasst.

Die Atlasgröße beträgt 160 × 160. Alte Entdeckungen und Besuchsblöcke werden beim ersten Besuch übernommen. Die Siegel behalten ihre Bitposition. Die einmalige Erweiterung der Standardbelegung in `server/spawns.js` verwendet `labyrinthVersion` 3. Die alten Gruppen stehen vor den neuen in `packs`. Für Änderungen zuerst `tests/company.test.js`, `tests/overhaul.test.js`, `tests/provinces.test.js` und `tests/landscape.test.js` ausführen. Auf dem iPad Übergänge zwischen Abschnitten und die Kampfleistung mit mehreren Gegnern prüfen.

## Kampfkünste im Onlinetest · 24.12.2026

[Konzept und Checkliste](KAMPFKUENSTE.md) · Für die Übergabe zuerst nur die ersten 15 Zeilen und die betroffenen IDs lesen. Die lokale Studioanleitung liegt im eingerichteten Checkout im privaten Projektordner. Vor Grafikaufträgen dort die Kostenhinweise lesen. Für das begrenzte Tokenbudget umfangreiche Ergebnisse lokal auswerten und nur Kennzahlen, Abweichungen und ausgewählte Belege in den Chat übernehmen. D1–D6 sind bestätigt.

**Korrektur 1.2.1** · Ohne Auswahl greifen beide Bücher in Blickrichtung an. Für den nächsten Praxistest auf dem iPad erst ohne Gegner einen Schlag und eine Salve auslösen, dann Klingensturm vor dem ersten Kontakt starten. Im Kriegerbuch bei einer Teamfähigkeit „Ohne Ziel“ und anschließend ein echtes Teammitglied prüfen. [Regeln](KAMPFKUENSTE.md#duelle-und-gemeinsame-regeln)

**Stand P09 · 1.2.0 für den Onlinetest** · [Belohnungen und Beta-Start](KAMPFKUENSTE.md#belohnungen-und-beta-start). Beide Bücher sind beim regulären Serverstart aktiv. Dauerhafte Beta-Stufen 50 und 75 nur auf gezielte Adminvergabe. Bestehende Figuren erhalten die vier Einstiegsfähigkeiten und einmalige persönliche Vorräte. Taron am Schloss in Goldhain bietet 54 Prämien.

**Vergleichsstand P08c** · [Lokale Kampfprobe](KAMPFKUENSTE.md#lokale-kampfprobe) mit beiden Büchern, Leisten, Unterricht, Handel, Beute und Kombinationen. Für Rang 65 und Ausrüstung `npm run kampfprobe -- --ausstattung` verwenden. 1.080 Tests und Handbuchprüfung bestanden. [P08c](KAMPFKUENSTE-P08C.md) legt die acht Weltbosse mit Weltenbeben und Schutz durch Nahkämpfer auf vier Figuren aus. Jede Gruppengröße bleibt zugelassen. 448 Soloversuche ohne Sieg, 384 Gruppenpaare mit sechs Besetzungen. [P08b](KAMPFKUENSTE-P08B.md) mit Gegenmanövern aller acht Weltbosse. 800 Einzel- und 96 Gruppenpaare gegen P08. Keine schadensfreien Siege auf einfachen Kreisbahnen am Weltboss. [100.224 Duelle](KAMPFKUENSTE-PVP.md) mit neuen Faktoren ausschließlich für PvP-Buchtreffer. [16.128 Monsterkämpfe](KAMPFKUENSTE-PVE.md) in der Hauptmessung. **Weiter in P08** mit einer gespielten Vierergruppe gegen Nachtzahn, Rangunterschieden, fünf zu schnellen Jagdprofilen, Materialkosten und [T08 auf dem iPad Air](KAMPFKUENSTE-LEISTUNG.md). Für den tatsächlichen Live-Stand siehe unten.

## Letzter bestätigter Stand

Am **2. Januar 2027** ging **1.3.170** mit [Spielcommit 5b18295](https://github.com/lweberru/eichenwacht/commit/5b182955a1f704c7a5974ed187c3f2773a2d5d7b) und Build `8e557d4495ab` live. 2.118 Spieltests und fünf MCP-Tests bestanden. Die privaten Sicherungen vor und nach der Umstellung ließen sich laden. Alle Konten und Figuren blieben vorhanden. Die geprüften Werte menschlicher Figuren waren gleich. Bei den KI-Figuren änderten sich unter anderem Inventar und Fertigkeiten. Der Kartenvergleich verzeichnete 72 hinzugekommene und keine verlorenen Einträge. HTTPS, WebSocket und MCP bestätigten den Spielstand.

Am selben Tag folgte [Homepage 1572757](https://github.com/lweberru/eichenwacht/commit/1572757a377ff33409355d861bfcf9f19f08d82d) mit Webkennung `f7f92d1e5f92`. Die 24 Seiten- und Sprachtests bestanden. Der Plan änderte ausschließlich `terraform_data.site`. Chromium blieb während des Wechsels auf der Anmeldeseite mit einem einzigen Seitenaufruf und einer durchgehend offenen Verbindung zu `/welt`. Es war keine Figur angemeldet. Die vorherige Medienadresse, die vier neuen Arenaansichten, Abrufe von Videoausschnitten, die vier Sprachfassungen und der Einstieg ins Spiel wurden geprüft. Der abschließende Plan war leer.

## Frühere Veröffentlichung 1.3.169

Am **2. Januar 2027** ging **1.3.169** mit [Spielcommit 3ecfb7e](https://github.com/lweberru/eichenwacht/commit/3ecfb7e2446482fb4c7c853f5cac0f12c55f4b69) und Build `ee1ab2718717` live. HTTPS, WebSocket, vier Sprachfassungen und die neuen Arenaaufnahmen mit zuvor gefülltem Browsercache wurden geprüft. Der abschließende Plan war leer.

## Frühere Veröffentlichung 1.3.168

Am **2. Januar 2027** ging **1.3.168** mit [Spielcommit da04b9a](https://github.com/lweberru/eichenwacht/commit/da04b9af221e5413ef743861738654d6b2603fbe) und Build d6b63469b0a5 in Produktion. Von 2.112 Spieltests bestanden 2.111 direkt. Der Neustarttest überschritt parallel das Zeitlimit und bestand einzeln mit unverändertem Limit in 44 Sekunden. Fünf MCP-Tests bestanden. Chromium prüfte die beiden Profile, Willenskraft, beide Leisten und den Werkstattzugang mit Testdaten. Die Touch-Prüfungen liefen in vier Sprachen bei Breiten von 390 bis 1.270 Pixeln.

HTTPS, WebSocket und MCP bestätigten 1.3.168. Die 15 geänderten Clientdateien entsprachen dem lokalen Stand. Spielstart und Neuladen in Chromium gelangen. Die privaten Sicherungen vor und nach dem Update ließen sich laden. Konten und Figuren blieben erhalten. Bei den geprüften menschlichen Spielständen gab es keine Abweichungen. Bei einer KI unterschied sich der Rucksack. Der abschließende OpenTofu-Plan war leer.

## Frühere Veröffentlichung 1.3.167

Am **2. Januar 2027** ging **1.3.167** mit [Spielcommit c691158](https://github.com/lweberru/eichenwacht/commit/c69115886be992666fefc42a42814b4eb60f6541) und Build b8a2840b1400 in Produktion. 2.110 Spieltests und fünf MCP-Tests bestanden. Die isolierte Testwelt bestätigte die Markierungen für alle 317 Gegenstandsarten außer Gold. Die Rucksackansicht wurde in Chromium in vier Sprachen geprüft.

HTTPS, WebSocket und MCP bestätigten 1.3.167. Die sechs geänderten Clientdateien entsprachen dem geprüften Stand. Chromium bestätigte das Zählerelement am Rucksack und die Sortierung der neuen Beute mit Testdaten beim Start und nach dem Neuladen ohne Anmeldung. Die privaten Sicherungen vor und nach dem Update ließen sich laden. Konten, Figuren, Gilden, Häuser, Spawnpunkte und Karten blieben erhalten. Die geprüften Daten menschlicher Figuren waren unverändert. Bei KI-Figuren änderten sich Begleiterfortschritt, Inventar, Fertigkeiten, Aufträge und Runenstaub. Dienste und Sicherungstimer waren aktiv, der abschließende OpenTofu-Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.166

Am **2. Januar 2027** ging **1.3.166** mit [Spielcommit 7f13ffa](https://github.com/lweberru/eichenwacht/commit/7f13ffaf1e923dfe6d1d1eaa67bbf78de8502a55) und Build 11edad4f4dc7 in Produktion. 2.106 Spieltests und fünf MCP-Tests bestanden. Bei allen acht Bossarten kehrten in der isolierten Welt je fünf gleichzeitig gefallene Figuren getrennt außerhalb der Bebenreichweite zurück. Bei den Testfiguren mit 1.250 Gold wurden jeweils 20 Gold fällig.

HTTPS, WebSocket und MCP bestätigten 1.3.166. Chromium prüfte beim Start und nach dem Neuladen mit den ausgelieferten Dateien die Ortswahl und die Wartezeit an einem simulierten Todesfall ohne Anmeldung. Die private Vor- und Nachsicherung bestand die Lade- und Prüfsummentests. Keine verlorenen Konten, Figuren, Gilden, Häuser, Spawnpunkte oder Karten. Die geprüften Daten menschlicher Figuren waren unverändert. Bei den KI-Figuren änderten sich Begleiterfortschritt, Inventar und Fertigkeiten. Dienste und Sicherungstimer waren aktiv, der abschließende OpenTofu-Plan ohne Änderungen. Ein echter Gruppenversuch in Produktion steht aus.

## Frühere Veröffentlichung 1.3.165

Am **2. Januar 2027** ging **1.3.165** mit [Spielcommit 58e11b2](https://github.com/lweberru/eichenwacht/commit/58e11b26e8352a95cd11f53fca3fc65ada584d57) und Build 38bd63dbd0a0 in Produktion. Der Gesamtlauf bestätigte 2.099 Spieltests und fünf MCP-Tests. In 800 isolierten Starts kamen alle acht Weltbosse und alle zehn Lichtungen vor.

HTTPS, WebSocket und MCP bestätigten 1.3.165, alle vier geänderten Clientdateien entsprachen dem geprüften Stand. Chromium bestätigte alle zehn Kampfflächen, 720 Schusslinien und 60 Ausweichwege beim Start und nach dem Neuladen. Private Vor- und Nachsicherung bestanden Prüfsummen- und Ladeprüfung. Konten, Figuren, Gilden, Häuser, Spawnpunkte und Karten blieben erhalten. Die geprüften Daten menschlicher Figuren waren unverändert. Bei der KI änderten sich Inventar, Ausrüstung und Runenstaub. Dienste und Sicherungstimer waren aktiv, der abschließende OpenTofu-Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.164

Am **2. Januar 2027** ging **1.3.164** mit [Spielcommit 8517dbd](https://github.com/lweberru/eichenwacht/commit/8517dbdaadc6864a1c0388fe0ed08c6ef617e97f) und Build 5ec19267e058 in Produktion. Der Gesamtlauf bestätigte 2.097 Spieltests und fünf MCP-Tests. Der erste Lauf hatte eine zwischenzeitliche Buildänderung im Neustarttest und eine fehlende Beitragsliste bei der simulierten Bossbeute aufgedeckt. Beide Fälle bestanden im zweiten Lauf.

HTTPS, WebSocket und MCP bestätigten die neue Version. Alle neun geänderten Clientdateien entsprachen dem geprüften Stand. Vier Sprachen, die drei Ligaabfragen, der Browserstart und das Neuladen mit Kamera- und Siegesmodul waren erfolgreich. Beide privaten Sicherungen bestanden die Prüfsummen- und Ladeprüfung. Alle Konten, Figuren, Gilden, Häuser und Karten blieben erhalten. Bei den geprüften Daten menschlicher Figuren gab es keine Abweichungen. Bei der KI änderten sich Inventar, Aufträge und Runenstaub. Spiel, Webserver und Sicherungstimer waren aktiv. Der abschließende OpenTofu-Plan enthielt keine Änderungen.

## Frühere Veröffentlichung 1.3.163

Am **2. Januar 2027** ging **1.3.163** mit [Spielcommit 57cfe10](https://github.com/lweberru/eichenwacht/commit/57cfe101d66f1e56f941b68422f11b979668bd9f) und Build `1f39c403c1f1` in Produktion. 2.090 Spieltests und fünf MCP-Tests bestanden. HTTPS und WSS meldeten denselben Build. Alle 19 geänderten Clientdateien entsprachen dem geprüften Stand. Vier Sprachen, drei Ligaabfragen und das aktuelle MCP-Regelwissen wurden bestätigt. Chromium prüfte beim Start und nach dem Neuladen den Manavorrat, die Abklingzeit der Meditation, die Spezialisierungsboni und die Jägerwerte.

Die privaten Sicherungen vor und nach dem Wechsel bestanden Prüfsummenvergleich und zweimaliges Laden. Konten, Figuren, Gilden, Häuser und Karten blieben erhalten. Die geprüften Daten menschlicher Figuren einschließlich Spezialisierung, Fertigkeiten, Inventar und Aufträgen waren unverändert. Bei KI-Figuren änderten sich Begleiterfortschritt, Inventar und Ortsruf. Mount, Dienste und Sicherungstimer waren aktiv. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

## Frühere Veröffentlichung 1.3.162

Am **2. Januar 2027** ging **1.3.162** mit [Spielcommit fa8f2b8](https://github.com/lweberru/eichenwacht/commit/fa8f2b87bff91a72bbe09225e3f6ed3f5069a1a2) und Build `fa07e0f66438` in Produktion. 2.079 Spieltests und fünf MCP-Tests bestanden. HTTPS und WSS meldeten denselben Build. Alle 24 geänderten Clientdateien entsprachen dem geprüften Stand. Alle vier Sprachfassungen und die drei Ligaabfragen waren erreichbar. Chromium bestätigte beim Start und nach dem Neuladen die vier Raummodelle sowie Radius, Schutz, Dauer und Abklingzeit des Lichtgebets.

Die Sicherungen vor und nach dem Wechsel wurden per Prüfsumme geprüft und jeweils zweimal isoliert geladen. Konten, Figuren, Gilden, Häuser und Karten blieben erhalten. Bei den geprüften Ausrüstungs- und Fortschrittsdaten der menschlichen Figuren gab es keine Abweichungen. Bei der KI änderten sich Inventar und Fertigkeiten. Die Dienste waren aktiv und der abschließende OpenTofu-Plan zeigte keine Änderungen.

## Frühere Veröffentlichung 1.3.161

Am **1. Januar 2027** ging **1.3.161** mit [Spielcommit 591b297](https://github.com/lweberru/eichenwacht/commit/591b297e83efca979d0e6a79663641b147b4de2b) und Build `710102b36316` in Produktion. 2.075 Spieltests und fünf MCP-Tests bestanden. Die Kampfvergleiche liefen in isolierten Welten. Live geprüft wurden HTTPS, WSS, Serverauskunft, alle vier Sprachen und drei Ligagrößen. Chromium bestätigte beim Start und nach dem Neuladen die Konter, Zauberzeiten, Manakosten, Angriffswerte und Spezialisierungsangaben. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

Die Sicherungen vor und nach dem Wechsel ließen sich jeweils zweimal stabil laden. Alle Konten und Figuren blieben erhalten. Bei den geprüften Fortschritts- und Ausrüstungsdaten der menschlichen Figuren gab es keine Abweichungen. Bei einer KI-Figur änderten sich Inventar, Fertigkeiten, Aufträge und Runenstaub.

## Frühere Veröffentlichung 1.3.160

Am **1. Januar 2027** ging **1.3.160** mit [Spielcommit a6c55ba](https://github.com/lweberru/eichenwacht/commit/a6c55bacf26c0319d86a1c5ba7c0ede06cf8e184) und Build `7370e02cc153` in Produktion. 2.067 Spieltests und fünf MCP-Tests bestanden. Die Kampftests liefen in einer isolierten Welt. HTTPS, WSS, Serverauskunft, alle vier Sprachen und drei Ligagrößen wurden live geprüft. Chromium lud Zielhilfe, Arena-Ton und Runenplanung beim Browserstart und Neuladen ohne Fehler. OpenTofu meldet keine ausstehenden Änderungen.

Die Sicherungen vor und nach dem Wechsel ließen sich jeweils zweimal stabil laden. Alle Konten und Figuren blieben erhalten. Bei den geprüften Fortschritts- und Ausrüstungsdaten der menschlichen Figuren gab es keine Abweichungen.

## Frühere Veröffentlichung 1.3.159

Am **1. Januar 2027** ging **1.3.159** mit [Spielcommit 4bae7e6](https://github.com/lweberru/eichenwacht/commit/4bae7e6df90b6d41abd79023340af77ebe86f794) und Build `17a4d718006b` in Produktion. 2.050 Spieltests und fünf MCP-Tests bestanden. HTTPS und WSS melden den erwarteten Build. Browserstart, Neuladen, Flugneigung, Rangabzeichen, Leihgabe, vier Sprachen und drei Ligagrößen geprüft. OpenTofu meldet keine ausstehenden Änderungen.

Die Sicherungen vor und nach dem Wechsel ließen sich jeweils zweimal stabil laden. Alle Konten, Figuren und dauerhaft vergebenen Drachen blieben erhalten. Die erste Leihgabe stimmt mit der berechtigten Spitze der Weltrangliste überein. Für die Arena gab es bei der Vergabe in keinem Format eine berechtigte persönliche Saisonwertung. Die nächste Prüfung erfolgt um Mitternacht in Europe/Berlin.

## Frühere Veröffentlichung 1.3.158

Am **1. Januar 2027** ging **1.3.158** mit [Spielcommit ea7b0ea](https://github.com/lweberru/eichenwacht/commit/ea7b0eae926f649c05aca09bc79ba8277bf58938) und Build `b027f1593a00` in Produktion. 2.046 Spieltests und drei MCP-Tests bestanden. Im lokalen Chromium-Test funktionierten Sprungstart, freier Blick beim Schweben, Steigen und Sinken im Vorwärtsflug, automatische Landung und Wiederherstellung der Kameraneigung. Die Eingabetests liefen mit simulierten Touchgesten und Tastatur. Die Außenansicht bei −22° wurde mit WebGL geprüft.

Beide Sicherungen ließen sich zweimal stabil laden. Alle Konten und Figuren blieben erhalten. HTTPS und WSS melden den erwarteten Build. Browserstart, Neuladen, Blicksteuerung, Landeschwelle, vier Sprachen und drei Ligagrößen geprüft. OpenTofu meldet keine ausstehenden Änderungen.

## Frühere Veröffentlichung 1.3.157

Am **1. Januar 2027** ging **1.3.157** mit [Spielcommit f7138af](https://github.com/lweberru/eichenwacht/commit/f7138af948c4dd665ac03f02e876cd6c430f266f) und Build `b9ffe51d4b5b` in Produktion. 2.042 Spieltests und drei MCP-Tests bestanden. Alle 279 Höhenprofile ließen sich reproduzieren. Beim öffentlichen Spielstart und Neuladen ergab die Messung der 3D-Zimmerei in Weidenbrück 6,78 m in der Mitte und 4,40 m am Rand. Die Flugprüfung ergibt an diesen Stellen 7,05 m und 4,75 m.

Beide Sicherungen ließen sich zweimal stabil laden. Alle Konten und Figuren blieben erhalten. Karten, Häuser, Spawns und Wetterkonfiguration unverändert. HTTPS und WSS melden den erwarteten Build. Browserstart, Neuladen, vier Sprachen und drei Ligagrößen geprüft. OpenTofu meldet keine ausstehenden Änderungen.

## Frühere Veröffentlichung 1.3.156

Am **1. Januar 2027** ging **1.3.156** mit [Spielcommit c9cd6c0](https://github.com/lweberru/eichenwacht/commit/c9cd6c04011f0cc855f93df5b8e070ca32c282e0) und Build `8e7691e001be` in Produktion. 2.040 Spieltests und drei MCP-Tests bestanden. 64 simulierte Flüge mit 8.320 Schritten über acht Gebiete liefen ohne unerwarteten Stopp. Lokal Abheben und Landen im Browser mit 3D-Darstellung und Tastatur getestet. Touchsteuerung separat mit deaktivierten Zeichenaufrufen geprüft.

Die Sicherungen vor und nach dem Wechsel ließen sich jeweils zweimal stabil laden. Alle Konten, Figuren und Karten blieben erhalten. Häuser und Spawns blieben unverändert. HTTPS und WSS melden den erwarteten Build. Spielstart und Neuladen, Überflug, Landeschutz, Kartenrand, neue Tierwerte und Texte in vier Sprachen sowie alle drei Ligagrößen geprüft. OpenTofu meldet keine ausstehenden Änderungen.

## Frühere Veröffentlichung 1.3.155

Am **1. Januar 2027** ging **1.3.155** mit [Spielcommit 98e9202](https://github.com/lweberru/eichenwacht/commit/98e92023ae5fc01994c58f169dba26ef1f18e3ad) und Build `596e801e847c` in Produktion. 2.035 Spieltests und drei MCP-Tests bestanden. In der lokalen Testwelt wurden Admin-Zuweisung und Flug mit Reiter geprüft. Die Touch-Eingabe wurde separat ohne WebGL-Zeichenaufrufe geprüft. Ein echter iPad-Test steht aus.

HTTPS und WSS melden denselben Build. Browserstart und Neuladen mit 3D-Modell, Flugsteuerung und Prüfung der getrennten Tierlisten, vier Sprachen und drei Ligagrößen erfolgreich. Beide Sicherungen geprüft und je zweimal geladen. Konten, Figuren und Kartenbestand erhalten. Häuser und Spawns unverändert. OpenTofu meldet keine ausstehenden Änderungen.

## Frühere Veröffentlichung 1.3.154

Am **1. Januar 2027** ging **1.3.154** mit [Spielcommit c4b1dcd](https://github.com/lweberru/eichenwacht/commit/c4b1dcd28b9f9c69286a8fff38a462ca1f351db5) und Build `7f1cdee1e049` in Produktion. 2.032 Spieltests und drei MCP-Tests bestanden. Der lokale Browsertest deckt die Bestätigung mit einem simulierten Tierbestand ab. Ein Test auf einem echten iPad steht aus.

HTTPS und WSS melden denselben Build. Alle vier Sprachen und drei Ligagrößen geprüft. Der Live-Browser hat bei Start und Neuladen die Tierstimmen dekodiert, den Dialog geöffnet und abgebrochen sowie Tempo, Sprintkosten und Zähmchancen beider Fantasiereittiere bestätigt. Spielstände vor und nach dem Wechsel gesichert und jeweils zweimal geladen. Alle Figuren und Konten vorhanden. Die geprüften Spielfelder menschlicher Figuren blieben unverändert. OpenTofu meldet keine ausstehenden Änderungen.

## Frühere Veröffentlichung 1.3.153

Am **1. Januar 2027** ging **1.3.153** mit [Spielcommit dd8029a](https://github.com/lweberru/eichenwacht/commit/dd8029aedf9394991d1e69f421ccbb5569e6a24b) und Build `f03a45c78d24` in Produktion. 2.028 Spieltests und drei MCP-Wissenstests bestanden. In Chromium mit lokalem Testkonto eine Profilfreigabe gespeichert. Für alle fünf Reittiere und neun Begleiter die GLB-Darstellung und sichtbare Pixel geprüft. Der Test auf echter iPad-Hardware steht aus.

HTTPS und WSS melden denselben Build. Spielstart, Neuladen, alle vier Sprachen und drei Ligagrößen geprüft. Beide Sicherungen bestanden die Prüfsummen- und Ladeprüfungen. Alle bisherigen Figuren und Konten sind vorhanden. Karten, Häuser, Spawnpunkte und Wetterkonfiguration blieben identisch. Bei den geprüften Fortschrittsfeldern menschlicher Figuren gab es keine Abweichungen. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

## Frühere Veröffentlichung 1.3.152

Am **1. Januar 2027** ging **1.3.152** mit [Spielcommit 63e67e0](https://github.com/lweberru/eichenwacht/commit/63e67e0b4b4955ba47c9244cd1cda9c2dc6f1a89) und Build `925b96a48167` in Produktion. 2.022 Spieltests und drei MCP-Wissenstests bestanden. HTTPS und WSS bestätigen den Build. Spielstart, Neuladen, alle Ligagrößen und vier Sprachen geprüft. Im öffentlichen Hörraum gelangen Refrainsprung, Sprachwechsel, Titelwechsel und 3D-Auftritte in Frostwacht und Hochquell. Alle 112 Zeitdateien und die angeforderten Bytebereiche aller 112 MP3s stimmten mit den lokalen Dateien überein. Das deutsche Rockstück wurde vollständig verglichen.

Die Sicherungen vor und nach dem Wechsel bestanden Prüfsummenvergleich und zweimaliges Laden. Alle bisherigen Konten und Figuren sind vorhanden. Erkundete Karten, Häuser, Spawnpunkte und Wetterkonfiguration blieben identisch. Bei menschlichen Figuren entfiel nur ein temporärer Fesselstatus. Anmeldekennungen sowie Inventar und Tierfortschritt einer KI-Figur änderten sich. Dienst, Datenträger und Sicherungstimer geprüft. Der abschließende OpenTofu-Plan war leer.

## Frühere Veröffentlichung 1.3.151

Am **31. Dezember 2026** ging **1.3.151** mit [Spielcommit d996e07](https://github.com/lweberru/eichenwacht/commit/d996e079b697d15a34d5446b7f341ae88d05655c) und Build `91f19045f112` in Produktion. 2.007 Spieltests und drei MCP-Wissenstests bestanden. In Chromium mit simuliertem Touch und Maus wurden Einladen, Abbrechen und übersetzte Texte geprüft. Die privaten Sicherungen ließen sich vor und nach dem Wechsel laden. Alle Konten und Figuren blieben erhalten. HTTPS, WebSocket, Client-Dateien, Spielstart und Neuladen geprüft. Abschließender OpenTofu-Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.150

Am **31. Dezember 2026** ging **1.3.150** mit [Spielcommit 90c5852](https://github.com/lweberru/eichenwacht/commit/90c5852900958f10bdb39fb048e6c0b7ef561af5) und Build `a63567d840da` in Produktion. 2.004 Spieltests und drei MCP-Wissenstests bestanden. Porträt und große Ansicht für alle 24 Körpervorlagen in Chromium geprüft. Die privaten Sicherungen vor und nach dem Wechsel ließen sich laden. Alle Konten und Figuren blieben erhalten. HTTPS, WebSocket, Client-Dateien, Spielstart und Neuladen geprüft. Abschließender OpenTofu-Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.149

Am **30. Dezember 2026** ging **1.3.149** mit [Spielcommit 533543e](https://github.com/lweberru/eichenwacht/commit/533543e848cc27cbee54eff152249ad335278e74) und Build `1ca4121c093a` in Produktion. 2.003 Spieltests und drei MCP-Wissenstests bestanden. Die freie Platzierung der neun Flächenzauber wurde zusätzlich mit Servernachrichten und 3D-Effekten in beiden Grafikstufen geprüft. Die privaten Sicherungen vor und nach dem Wechsel ließen sich laden. Alle Konten und Figuren erhalten. HTTPS, WebSocket, Client-Dateien, Spielstart und Neuladen geprüft. Abschließender OpenTofu-Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.148

Am **30. Dezember 2026** ging **1.3.148** mit [Spielcommit 7eaa622](https://github.com/lweberru/eichenwacht/commit/7eaa622afa5878340ac0edcceea34bea9028c36c) und Build `f6492ceed0a5` in Produktion. 1.998 Spieltests und drei MCP-Wissenstests bestanden. Die Punkteanzeige und die kostenlose Vergabe wurden in vier Sprachen mit Touch-Eingaben in Chromium geprüft. Die privaten Sicherungen vor und nach dem Wechsel ließen sich laden. Die vorhandenen Verteilungen und Prüfaufträge waren mit den neuen Regeln gültig. Alle Konten und Figuren erhalten. HTTPS, WebSocket, Client-Dateien, Spielstart und Neuladen geprüft. Abschließender OpenTofu-Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.147

Am **30. Dezember 2026** ging **1.3.147** mit [Spielcommit 3f7dd49](https://github.com/lweberru/eichenwacht/commit/3f7dd49fc608688f0b659462762b0bb135c59e1a) und Build `5b42b3eb0b13` in Produktion. 1.993 Spieltests und drei MCP-Wissenstests bestanden. 28 Wiederholungen mit demselben Startwert verwenden denselben Weg. Chromium mit Touch-Eingaben, Lehrerantwort mit Testmodell, Rückfall, Entwurf und Bestätigung geprüft. Qualitative Rückmeldung zum produktiven Lehrer und ein echter iPad-Test stehen aus. Die privaten Sicherungen vor und nach dem Wechsel ließen sich laden. Alle Konten und Figuren erhalten, menschliche Spielstände, Häuser, Karten und Gegnerstandorte unverändert. Spielstart, Neuladen, HTTP über TLS, WSS, vier Sprachen, drei Ligen, Sicherungstimer und Dienste geprüft. Der MCP meldet das aktuelle Regelwissen. Der abschließende OpenTofu-Plan enthält keine Änderungen.

## Frühere Veröffentlichung 1.3.146

Am **30. Dezember 2026** ging **1.3.146** mit [Spielcommit ff5872d](https://github.com/lweberru/eichenwacht/commit/ff5872d6a337e8756bd4b249da5e975b9cccbaa6) und Build `df751101a467` in Produktion. 1.989 Spieltests und fünf MCP-Tests bestanden. Nach den reinen Laboränderungen bestanden 90 gezielte Tests. Beide privaten Sicherungen sind per Prüfsumme geprüft und stabil geladen. Menschliche Spielfelder unverändert, alle Konten und Figuren erhalten. Häuser, Karten und Gegnerstandorte identisch. Bei KI-Figuren lief der Fortschritt weiter. Lernmodus aktiv. Dienst, Sicherungstimer, Datenträger, Spielmodule, HTTPS, WSS, drei Ligen, vier Sprachen und Browserstart mit Neuladen geprüft. MCP meldet 1.144 Einträge und 318 Gegenstände für 1.3.146. Der abschließende OpenTofu-Plan enthält keine Änderungen.

## Frühere Veröffentlichung 1.3.142

Am **30. Dezember 2026** ging **1.3.142** mit dem lokalen Commit `1e26300fa5d22a133e84079ec65b89826b82be11` und Build `2a8bceadac66` in Produktion. 1.956 Spieltests und vier MCP-Tests bestanden. Das neue Duellmodell samt Gewichtung ist Teil des Releases. Die Freigabe der Spielversion ändert die Paketauswahl für die offene Welt nicht.

Private Sicherungen mit Prüfsumme und Ladeprobe vor und nach dem Wechsel. Alle menschlichen Figuren, Häuser, Karten und Gegnerstandorte identisch. Konten vollständig, Änderung an einem Anmeldetoken. Bei einer KI änderte sich der Spielfortschritt. Dienst, Sicherungstimer, Datenträger, Modellstatus, Serverdateien, HTTPS, WSS, alle drei Ligatabellen, vier Sprachen und Browserstart mit Neuladen geprüft. Der anschließende OpenTofu-Plan ist leer.

## Frühere Veröffentlichung 1.3.129

Am **29. Dezember 2026** ging **1.3.129** mit [c6a7d19](https://github.com/lweberru/eichenwacht/commit/c6a7d194c3a62c9e89bd48fb1883dbf4fda6ed6c) und Build `9a8563840731` in Produktion. 1.847 Tests bestanden. Sicherung samt Prüfsumme, Migration, Datenträger, Dienste, HTTPS und WebSocket, neun Dateien und vier Sprachfassungen geprüft. Figuren, Rollen, menschliche Inventare und erkundete Karten erhalten. OpenTofu meldet keine ausstehenden Änderungen.

Private Sicherungen vor und nach dem Wechsel mit Ladeprobe. Alle Figuren vorhanden, Konten, Häuser, Karten und Gegnerstandorte identisch. Nur ein KI-Inventar hat sich zwischen den Sicherungen geändert. Beim isolierten Laden blieben Auftragsstand und Ruf erhalten.

## Frühere Veröffentlichung 1.3.127

Am **29. Dezember 2026** ging **1.3.127** mit [fb152f2](https://github.com/lweberru/eichenwacht/commit/fb152f29a857736b22fae519395456a47a5ad5e7) und Build `cf1d7b71181e` in Produktion. 1.838 Tests bestanden. HTTPS, WebSocket, sieben Werkstattdateien und die Spiel- und Handbuchseiten in vier Sprachen geprüft. OpenTofu meldet nach dem Wechsel keine ausstehenden Änderungen. Lernmodus „Anwenden“ blieb erhalten.

Private Sicherungen mit Prüfsumme und Ladeprobe vor und nach dem Wechsel. Alle Figuren vorhanden, Konten, Häuser, Karten und Gegnerstandorte identisch. Keine Unterschiede bei Runen, Ausrüstung, Fragmenten und Runenwörtern. Zwischen den Sicherungen änderten sich Gold und Verbrauchsmaterialien in einem Inventar. Das isolierte Laden der vorherigen Sicherung veränderte keinen Rucksack.

## Frühere Veröffentlichung 1.3.126

Am **29. Dezember 2026** ging **1.3.126** mit [8165ee1](https://github.com/lweberru/eichenwacht/commit/8165ee122615c89976cd300694603f40d475124e) und Build `77b4e5b03a19` in Produktion. Lernmodus „Anwenden“ blieb erhalten. Spieldienst, Sicherungstimer, HTTPS, WebSocket, ausgelieferte Dateien und vier Sprachfassungen einschließlich der neuen Datenschutzhinweise bestätigt. Die Runenwerkstatt ist ein separater Bedienentwurf und kein Teil des Releases.

## Frühere Veröffentlichung 1.3.120

Am **29. Dezember 2026** ging **1.3.120** aus [7b461a1](https://github.com/lweberru/eichenwacht/commit/7b461a14d387214b1ef8622778e02d69822afefc) mit Build `2234f5b541f9` live. M2+ für Monster, S7 und S13 aktiv. 1.803 Tests bestanden. Vor und nach dem Update Sicherung, Prüfsummen und Ladeprobe erfolgreich. Alle Konten und Figuren vorhanden, geprüfte Werte der menschlichen Figuren unverändert. Änderungen an Gepäck, Fertigkeiten und Aufträgen bei KI-Figuren. Keine verlorenen Erkundungsdaten. Zehn Clientdateien, vier Sprachen, HTTPS und WebSocket geprüft. OpenTofu meldet keine ausstehenden Änderungen. Bei einem Serverumzug alle drei geprüften Modelldateien separat übernehmen. Die private Vorschau hat zusätzliche Testfunktionen.

## Frühere Veröffentlichung 1.3.114

Am **29. Dezember 2026** ging **1.3.114** aus [91d19fc](https://github.com/lweberru/eichenwacht/commit/91d19fc9a54df3f8cd52b63643298c98250800a1) mit Build ca57ff85f949 live. Nur die freiwillige Erfassung und der Dialog für die Lernarena. 1.762 Tests bestanden. OpenTofu vor und nach dem Update geprüft. Private Sicherungen mit stabilen Ladeproben. Konten und Figuren vollständig erhalten. Keine Änderungen an den geprüften menschlichen Spielfeldern, der Karte, Häusern oder den 684 Spawnpunkten. Zwischen den Sicherungen änderten sich ein Anmeldevermerk und ein KI-Inventar. Spielstart und Neuladen im Browser, öffentliche Dateien, HTTPS, WSS, Serverstatus sowie Datenschutz in vier Sprachen bestätigt. Keine Trainingsdaten aus der Live-Welt abgerufen. Kein Modell in Produktion.

## Frühere Veröffentlichung 1.3.113

Am **28. Dezember 2026** ging **1.3.113** aus [bf5dd3a](https://github.com/lweberru/eichenwacht/commit/bf5dd3aa99a30470d24647bdfa24c171306dedde) mit Build bcaf604cf651 live. Alle 1.755 Tests bestanden. Lokale WebGL-Proben aus drei Richtungen, beide Detailstufen und Steppe bei X 189, Z 20 geprüft. Alle 207 Standorte mit 1.3.112 verglichen. Kein Gerätetest am iPad. Alle Konten und Figuren erhalten, geprüfte Inventare, Ausrüstung, Fertigkeiten, Aufträge und Karten unverändert. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.112

Am **28. Dezember 2026** ging **1.3.112** aus [5043ede](https://github.com/lweberru/eichenwacht/commit/5043edef1538c47c62c844c1062fc93cce729460) mit Build 052862599c8c live. Alle 1.753 Tests bestanden. Salzrose mit Rang 52, gezielte KI-Suche, Ernte aller zehn Arten, Touchbedienung und Kartenfilter in isolierten Proben geprüft. Neue 3D-Pflanzen im WebGL-Modellvergleich geprüft. Kein realer iPad-Test. Alle Konten und Figuren erhalten. Im Vergleich beider Sicherungen änderten sich bei einer KI Inventar und Fertigkeiten. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.111

Am **28. Dezember 2026** ging **1.3.111** aus [3826bc4](https://github.com/lweberru/eichenwacht/commit/3826bc4a22e0c7af71d4e82777bf418fa812eaa0) mit Build 705e0ed2603e live. Alle 1.744 Tests bestanden. Zehn neue Ereignisse und sieben Elitevarianten gemeinsam aktiviert. Alle Konten und Figuren erhalten. Menschliche Spielfiguren, Häuser, Karten und 684 Spawnpunkte im Vergleich unverändert. Bei KI-Figuren gab es Fortschritt während des Betriebs. Keine Testereignisse in der Live-Welt ausgelöst. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.110

Am **28. Dezember 2026** ging **1.3.110** aus [575c9fd](https://github.com/lweberru/eichenwacht/commit/575c9fd4045fa168b91aca0512db6eb1be016189) mit Build 3a643f5c667b live. Alle 1.714 Tests bestanden. In der lokalen Testwelt funktionierten F2, Namenssuche, kombinierte Filter, Seitenwahl und der Sprung zur eigenen Figur mit 207 Figuren. Layout in vier Sprachen und Serverantworten mit 10.000 Testfiguren separat geprüft. Beim Neustart blieben alle Konten und Figuren erhalten. Zwischen den Sicherungen gab es Spielaktivität und Fortschritt. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.109

Am **28. Dezember 2026** ging **1.3.109** aus [a9b1e93](https://github.com/lweberru/eichenwacht/commit/a9b1e935091d1d3ab657a80ab777e0cc2b90fcb7) mit Build e3d4626f72f0 live. Alle 1.713 Tests bestanden. Die lokale Testwelt bestätigte die gemeinsame Verwaltung aus Figurenwahl und Spiel, inklusive KI-Profil und Ereignissteuerung. 60 simulierte Überfälle mit und ohne Schutz und die Bewegungen von KI, Wagen und Fuhrmann separat geprüft. Beim Neustart blieben alle Konten und Figuren erhalten. Nur bei einer KI-Figur änderte sich der Spielfortschritt. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.108

Am **28. Dezember 2026** ging **1.3.108** aus [eb156e2](https://github.com/lweberru/eichenwacht/commit/eb156e2e8c0a8153d57b36e8482ab34e793eddfa) mit Build 0fbd88c49607 live. Alle 1.707 Tests bestanden. 27 aktive Leisten einschließlich Vorlagen stimmten nach dem Neustart mit der vorherigen Auswahl überein. Alle Konten und Häuser blieben erhalten. Browserproben für die vier Sprachen beim Kampfvorrat, für Waffenwechsel und Angreiferfarbe, Chat und den Tonschalter mit Neuladen bestanden. Sitzpose mit 24 Körpervorlagen geprüft. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.107

Am **28. Dezember 2026** ging **1.3.107** aus [0952e87](https://github.com/lweberru/eichenwacht/commit/0952e8723b9dc386e8b06318583821d717cd5fed) mit Build 945d4ee853d2 live. Alle 1.698 Tests bestanden. Zusätzliche Proben mit erfundenen Nachrichten in vier Sprachen am eingerichteten Modell sowie eine Simulation mit zwölf Figuren. Branns Angebot, laufender Auftrag und Abgabestatus in isolierten Browserproben geprüft. Der Test zur Orkbande verwendet vorgegebene Modellantworten. 420 simulierte Fernangriffe auf Waldwölfe. Beim Sicherungsvergleich änderte sich nur der Rucksack einer KI-Figur in den geprüften Feldern. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.106

Am **28. Dezember 2026** ging **1.3.106** aus [db2e2e5](https://github.com/lweberru/eichenwacht/commit/db2e2e505816663df61513cc8a741c28ace50bef) mit Build 15db69cb2f15 live. Alle 1.679 Tests bestanden. Alle Kapitelzweige und sieben Ortsereignisse geprüft. Test der Bitte um Aufnahme mit simulierten Modellantworten, darunter Annahme der echten Einladung, Absage, volle Gruppe und Ortswechsel. Die früheren Einträge der 20 menschlichen Figuren blieben über den zweiten Neustart erhalten. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.105

Am **28. Dezember 2026** ging **1.3.105** aus [dccf304](https://github.com/lweberru/eichenwacht/commit/dccf304970ca2ee8e04f73a9dd8675d6853f0a22) mit Build c4886458856b live. Alle 1.672 Tests bestanden. 248 Sicherungen bis unmittelbar vor 1.3.96 ausgewertet, alle 20 damaligen menschlichen Figuren geprüft. Bei fünf Figuren zusammen 26 zusätzliche Sammlungseinträge sowie zwei Titel nachgetragen. Der erste Abzug lag vor dem ersten Speichertakt. Alle Nachweise und Revisionen anschließend gegen die erneut geladene Sicherung geprüft, temporäre Importdatei entfernt. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.104

Am **28. Dezember 2026** ging **1.3.104** aus [76dfe79](https://github.com/lweberru/eichenwacht/commit/76dfe798dd99f1f7076b73235eebc5b0ed2fa5c0) mit Build e5c913d87b63 live. Alle 1.668 Tests bestanden. Rückkehr nach mehreren Neustarts, Tageswechsel, Sommerzeit, automatische Wiederverbindung, Datenschutzsignale und Löschung getestet. Menschliche Spielstände unverändert. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.103

Am **28. Dezember 2026** ging **1.3.103** aus [d0b1bd7](https://github.com/lweberru/eichenwacht/commit/d0b1bd7b77f2cf64adfd6fcb6f72fa42adb06ca2) mit Build c908d5ec5cb2 live. Alle 1.665 Tests bestanden. Markt per Touch im lokalen Browser geprüft. Alle 72 Ausrüstungsrezepte zwischen zwei Städten geliefert. Die gemeinsame Goldsumme blieb gleich. Datenschutzseite in vier Sprachen geprüft. Menschliche Spielstände, Häuser, Konten, Karten und 684 Startpunkte unverändert. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.102

Am **28. Dezember 2026** ging **1.3.102** aus [3230800](https://github.com/lweberru/eichenwacht/commit/323080009b9886a3b6f13991a220c5db806777b6) mit Build 1d0fd1b16f90 live. Alle 1.658 Tests bestanden. Lokale 3D-Probe in einer Waldhütte. Vier Ausstellungsstücke ohne verdeckende Wandlampen. Rechte, Rücknahme, Ablauf, Garten und Stall getestet. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.101

Am **28. Dezember 2026** ging **1.3.101** aus [ae6fa4e](https://github.com/lweberru/eichenwacht/commit/ae6fa4e898b3516caf3771b7049ab808c7743a8e) mit Build 2f43eb13b558 live. Alle 1.655 Tests bestanden. Lokale 3D-Probe der Meisterprobe und Schatten auf der Rampe im Sanktum. Alle neun Ebenen, Phasenwechsel, Rettung und Höhenausgleich getestet. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.100

Am **28. Dezember 2026** ging **1.3.100** aus [0ded8b1](https://github.com/lweberru/eichenwacht/commit/0ded8b161edfc150293fd2e4191999bd00624b90) mit Build 4072b7a0dde3 live. Alle 1.641 Tests bestanden. Lokale Touchprobe vom Materialbeitrag bis zum Stadtfest, Prüfung des tatsächlichen Bäckereipreises und einer Eskorte mit Neustart. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.99

Am **28. Dezember 2026** ging **1.3.99** aus [f4a3c41](https://github.com/lweberru/eichenwacht/commit/f4a3c414e543a0c029a9799041b6efa2f3d5c7d5) mit Build 7c8b9e0d0ef3 live. Alle 1.637 Tests bestanden. Lokale Touchprobe für Rückblick und Schlafen am Feuer. Zwischen den Sicherungen änderten sich nur drei KI-Rucksäcke. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.98

Am **28. Dezember 2026** ging **1.3.98** aus [efbb9dc](https://github.com/lweberru/eichenwacht/commit/efbb9dc26873d7d3e65645a4962dc717bd873f1b) mit Build 4211060a3831 live. Alle 1.632 Tests bestanden. Lokale Touchprobe mit Kontaktanfrage, Kampfbericht, Rückblick und Wiederbelebung. Beim Wechsel blieben menschliche Spielstände, Konten, Häuser, Karten und 684 Spawnpunkte unverändert. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.97

Am **28. Dezember 2026** ging **1.3.97** aus [caaa5b1](https://github.com/lweberru/eichenwacht/commit/caaa5b13c2b82f4e03201f76a4211f004292159c) mit Build f16f692b1794 live. Alle 1.627 Tests bestanden. Lokale Touchprobe mit Nachtseide, Festlaute und Vorlagen. Beim Wechsel blieben menschliche Spielstände, Konten, Häuser, Karten und 684 Spawnpunkte unverändert. Ladeprobe vor und nach dem Update, vier Sprachen, Handbuch, öffentliche Spielmodule, WebSocket, Browserstart und Neuladen geprüft. Abschließender Plan ohne Änderungen.

## Frühere Veröffentlichung 1.3.96

Am **28. Dezember 2026** ging **1.3.96** aus [bb62f8a](https://github.com/lweberru/eichenwacht/commit/bb62f8a6ffe52c4d0d9c8a107e47ed7fa999fce4) mit Build 7f6f24f197fc live. Alle 1.621 Tests im getrennten Durchlauf bestanden. Parallele CPU-Grafiklast hatte zuvor die Zeitgrenze des Netzwerktests überschritten. Anschließend die Begrüßung und den französischen Namen des Bestiariums korrigiert und alle 57 gezielten Nachtests bestanden. Touchprobe in Chromium mit französischer 3D-Ansicht und Wechsel zwischen Auftragsbuch und Sammlungen. Sicherungen vor und nach dem Wechsel erfolgreich geladen. Konten, Häuser, Spawnpunkte und die verglichenen menschlichen Figurenwerte unverändert. Ein KI-Rucksack geändert, 17 Karteneinträge dazugekommen, keiner verloren. Spieldateien, Handbuch und Website in vier Sprachen sowie WebSocket, Browserstart und Neuladen geprüft. OpenTofu meldet keine offenen Änderungen.

## Frühere Veröffentlichung 1.3.95

Am **28. Dezember 2026** ging **1.3.95** aus [bb0a052](https://github.com/lweberru/eichenwacht/commit/bb0a052c499e645e5945bc69dcab5a03a1f3cbb0) mit Build b047d3c8d996 live. 1.616 Tests bestanden. Isolierter Touchtest mit 3D-Grafik in Chromium inklusive Überspringen, freiwilligen Übungen und Elementarmagier. Vorher und nachher Sicherung und Ladeprobe. Konten, Häuser, Spawnpunkte und die verglichenen menschlichen Figurenwerte unverändert. Ein KI-Rucksack geändert, ein Karteneintrag hinzugekommen, keiner verloren. WebSocket, Spieldateien, Handbuch und Website in vier Sprachen sowie Browserstart und Neuladen geprüft. OpenTofu meldet keine offenen Änderungen.

## Frühere Veröffentlichung 1.3.94

Am **28. Dezember 2026** ging **1.3.94** aus [1c11723](https://github.com/lweberru/eichenwacht/commit/1c117239d67ec8338f383b2e24ec19d3d68b932d) mit Build de639c3cca92… live. Die Paketkennung stimmte mit den 1.195 versionierten Spieldateien überein. Alle 1.613 Tests bestanden. Beide Sicherungen mit Prüfsumme und Ladeprobe bestätigt. Konten, Figuren, Karten, Häuser und Spawnpunkte waren vor und nach dem Neustart identisch. Datenträger eingebunden, Spiel, Webserver und Sicherungstimer aktiv. HTTPS und Spielverbindung melden denselben Build. Die öffentlichen Clientdateien einschließlich des Fuchsmodells stimmen mit dem Release überein. Homepage, Handbuch und Spielzugang in vier Sprachen sowie Spielstart und Neuladen in Chromium geprüft. OpenTofu meldet keine weiteren Änderungen.

## Frühere Veröffentlichung 1.3.93

Am **27. Dezember 2026** ging **1.3.93** aus [508e6f7](https://github.com/lweberru/eichenwacht/commit/508e6f7e4059dd7176666d335a5e21b0550402fa) mit Build f15b6e992185… live. Die Paketkennung stimmte mit den 1.194 versionierten Spieldateien überein. Alle 1.609 Tests und die lokale Touchprobe mit Chromium bestanden. Beide Sicherungen mit Prüfsumme und Ladeprobe geprüft. Konten, Figuren, Ausrüstung, Ortsruf und bestehende Aufträge menschlicher Figuren erhalten. Eine Karte gewann 22 Felder hinzu, keine verlor erkundete Felder. Im laufenden Spiel änderten sich vier KI-Inventare, bei einer KI Fertigkeiten und bei zweien Aufträge. Mount, Dienste und Sicherungstimer aktiv. HTTPS und WebSocket melden denselben Build. Neue Clientdateien, vier Sprachfassungen der Homepage und des Handbuchs, Spielstart und Neuladen geprüft. OpenTofu meldet keine weiteren Änderungen. Für N04 stehen eine echte iPad-Runde und der Vergleich des Fortschritts je Spielminute aus.

## Frühere Veröffentlichung 1.3.92

Am **27. Dezember 2026** ging **1.3.92** aus [7705848](https://github.com/lweberru/eichenwacht/commit/7705848efebb60680defbdd60f2f2d8fad6e6e18) mit Build 4976c32e2b35… live. Alle 1.600 Tests bestanden. Im Touch-Test waren vier Auftragsziele samt Richtung bei 1180 × 740 und 786 × 510 lesbar. Ein Altauftrag ließ sich bei Mira abgeben und die Geschichte der Westmühle annehmen. Die öffentlichen Dateien stimmen mit dem Release überein. Vor dem ersten Aktivierungsversuch stoppte die Paketprüfung wegen einer lokalen .DS_Store. Die lokale, nicht versionierte OpenTofu-Konfiguration schließt diese Finder-Dateien nun aus. Vor der Aktivierung stimmte die Paketkennung mit der Berechnung aus den von Git verfolgten Dateien überein. Konten, Ortsruf und bestehende Aufträge blieben erhalten. Ein KI-Inventar und ein neuer KI-Auftrag änderten sich im laufenden Spiel. Beide Spielstandsicherungen ließen sich laden. Die Dienste laufen, Spielstart und Neuladen über HTTPS funktionieren und der anschließende OpenTofu-Plan enthält keine Änderungen.

## Frühere Veröffentlichung 1.3.89 (1.3.90 und 1.3.91 siehe oben)

Am **27. Dezember 2026** ging **1.3.89** aus [dad412a](https://github.com/lweberru/eichenwacht/commit/dad412a99cbe67053a9ab1cc6325da6e3066c735) mit Build 8c7e0b125c63… live. Alle 1.590 Tests bestanden. Die Annahme der Lichtfurter Ortsgeschichte wurde mit einer isolierten Figur per Touch geprüft. Alle 220 Angebote wurden in einer Testwelt verglichen, beide Wege in allen zehn Orten bis zur Abgabe geprüft. Im Vergleich mit einer voll ausgebildeten Figur sank die längste direkte Strecke der einfachen Stufe von 1107 auf 238 Meter. Das sind die Verbindungen der Ziele mit Rückweg ohne Umwege und Beschaffungswege. Langzeitwerte und Gerätefeedback stehen noch aus. Die öffentlichen Dateien stimmen mit dem Release überein. Beide Spielstandsicherungen ließen sich laden. Die Dienste laufen, Spielstart und Neuladen über HTTPS funktionieren und der OpenTofu-Plan mit den von Git verfolgten Spieldateien enthält keine Änderungen. Im Arbeitsordner zählt die lokale, ignorierte client/.DS_Store zum Hash von release.tf. deploy.sh liefert sie nicht aus. Vor einem erneuten Rollout die Dateiliste beachten.

## Vorherige Veröffentlichung 1.3.88

Am **27. Dezember 2026** ging **1.3.88** aus [7d58f07](https://github.com/lweberru/eichenwacht/commit/7d58f070edd3ddb2911d561f4b55d98c7c37068c) mit Build 14c5469cf0f1… live. Alle 1.586 Tests bestanden. Im Touch-Test wurden Auftragsbuch und regionale Annahme mit einer isolierten Figur geprüft. Zehn Orte, alte Spielstände und die heroische Prämiengrenze sind abgedeckt. Die öffentlichen Dateien stimmen mit dem Release überein. Beide Spielstandsicherungen ließen sich laden. Die Dienste laufen, Spielstart und Neuladen über HTTPS funktionieren und der anschließende OpenTofu-Plan enthält keine Änderungen.

## Vorherige Veröffentlichung 1.3.87

Am **27. Dezember 2026** ging **1.3.87** aus [941cb44](https://github.com/lweberru/eichenwacht/commit/941cb448e2126e4f52bb5a0d6fe9b424ac7d4c79) mit Build 68d4bdd183a1… live. Alle 1.579 Tests bestanden. Der Mühlbach an der Zimmerei wurde in einer isolierten Spielwelt, im Rundgang und in der Galerie geprüft. Die Schutzzonen funktionieren weiter ohne Bodenkreise. Die öffentlichen Dateien stimmen mit dem Release überein. Beide Spielstandsicherungen ließen sich laden. Die Dienste laufen, Spielstart und Neuladen über HTTPS funktionieren und der anschließende OpenTofu-Plan enthält keine Änderungen.

## Vorherige Veröffentlichung 1.3.86

Am **27. Dezember 2026** ging **1.3.86** aus [4cd5f25](https://github.com/lweberru/eichenwacht/commit/4cd5f255e3109ecd5d9240b29da8004e8f6113fa) mit Build 9c9b660f5652… live. Alle 1.577 Tests bestanden. Alle zehn Ortsstile sind gemeinsam in der Welt aktiviert. Die Grundstücke, der Gang beim Juwelier und die Darstellung im Browser wurden geprüft. In der Live-Galerie funktionieren auch Touch und Größenvergleich. Die Messung auf dem iPad steht aus. Die öffentlichen Dateien stimmen mit dem Release überein. Beide Spielstandsicherungen ließen sich laden. Die Dienste laufen, Spielstart und Neuladen über HTTPS funktionieren und der anschließende OpenTofu-Plan enthält keine Änderungen.

## Vorherige Veröffentlichung 1.3.85

Am **27. Dezember 2026** ging **1.3.85** aus [3e1f760](https://github.com/lweberru/eichenwacht/commit/3e1f760acbfeb92858a91c4f509b486cffb46609) mit Build f4a361702782… live. Alle 1.574 Tests bestanden. Alle zehn Entwürfe wurden in der lokalen Galerie geprüft, vier davon zusätzlich bei Nacht. Größenvergleich und Wechsel zu bisherigen Modellen funktionieren. Öffentlicher Direktlink, Blättern und Vergleich wurden zusätzlich im Browser mit simulierter Touch-Eingabe geprüft. Eine Messung auf dem iPad steht aus. Die öffentlichen Dateien stimmen mit dem Release überein. Beide Spielstandsicherungen ließen sich laden. Die Dienste laufen, Spielstart und Neuladen über HTTPS funktionieren und der anschließende OpenTofu-Plan enthält keine Änderungen.

## Vorherige Veröffentlichung 1.3.84

Am **27. Dezember 2026** ging **1.3.84** aus [a395cf0](https://github.com/lweberru/eichenwacht/commit/a395cf0a8d55fbac206dfe7146709f08ce3d96f0) mit Build 7fd8b1754acf… live. Alle 1.572 Tests bestanden. Die Darstellung am Nordtor, die Ortskarte, die Wege und die Sammelstellen wurden lokal geprüft. Die öffentlichen Dateien stimmen mit dem Release überein. Beide Spielstandsicherungen ließen sich laden. Keine erkundete Kartenfläche ging verloren. Spielerhäuser und alle 684 Monsterstartpunkte blieben unverändert. Die Dienste laufen, Spielstart und Neuladen über HTTPS funktionieren und der anschließende OpenTofu-Plan enthält keine Änderungen.

## Vorherige Veröffentlichung 1.3.83

Am **27. Dezember 2026** ging **1.3.83** aus [732f3b5](https://github.com/lweberru/eichenwacht/commit/732f3b5a9ac282a48d27bb3bfe5fcf5222d4f83d) mit Build ba25f784182e… live. Alle 1.567 Tests bestanden. Die neue Galerie, das Speichern der Wetterregeln, der Weg am nordöstlichen Fußtor und der Weltstart wurden lokal geprüft. Die öffentlichen Dateien stimmen mit dem Release überein. Beide Spielstandsicherungen ließen sich laden. Die Dienste laufen, Spielstart und Neuladen über HTTPS funktionieren und der anschließende OpenTofu-Plan enthält keine Änderungen.

## Vorherige Veröffentlichung 1.3.82

Am **27. Dezember 2026** ging **1.3.82** aus [206f89c](https://github.com/lweberru/eichenwacht/commit/206f89c02375fca56c5c0c6a955e6de65f50682c) mit Build 779ef018aeed… live. 1.562 Tests bestanden, darunter die Wegprüfung der Patrouillen auf 29 Straßen in beiden Richtungen. In der Testwelt wurden die Scheune von Lindenacker und die Galerie mit Größenvergleich im Browser geprüft. Auf dem öffentlichen Server sind Spielstart, Neuladen, Spielverbindung, geänderte Clientdateien und alle vier Sprachfassungen der Galerie geprüft. Beide Sicherungen ließen sich laden. Konten, geprüfte menschliche Figuren, Karten, Häuser und die 684 Monsterstartpunkte blieben erhalten. Geänderte Inventare, Fertigkeiten und Aufträge betrafen nur aktive KI-Figuren. Der abschließende Betriebsplan ist leer.

## Vorherige Veröffentlichung 1.3.81

Am **27. Dezember 2026** ging **1.3.81** aus [501fb33](https://github.com/lweberru/eichenwacht/commit/501fb333f105c9f7981d83dc36eb80a7e3970775) mit Build 2cb24fa1369f… live. 1.558 Tests bestanden. Beide Plätze und die westliche Gasse mit einer Testfigur in Chromium mit Touchsimulation geprüft. Öffentlicher Spielstart, Neuladen, Spielverbindung, 24 geänderte Clientdateien einschließlich Bodenschatten und Karte sowie die Verweise in vier Sprachen geprüft.

Sicherungen vor und nach der Umstellung ließen sich laden. Konten, Häuser, Erkundung und die geprüften Felder menschlicher Figuren sind erhalten. Änderungen an Inventar und Aufträgen bei KI-Figuren. Von 684 Spawnpunkten wurden genau die beiden vorher ermittelten Pferdestandorte verschoben. Keine weitere Verschiebung beim zweiten Laden. Drei Dienste aktiv. OpenTofu meldet keine ausstehenden Änderungen.

## Vorherige Veröffentlichung 1.3.80

Am **27. Dezember 2026** ging **1.3.80** aus [b7153f9](https://github.com/lweberru/eichenwacht/commit/b7153f98854bcdd0af825d057c5bcd86c1e0f81e) mit Build bb026bc6cfac… live. Der separate [Rundgang durch Lichtfurt](https://eichenwacht.klue.de/lichtfurt.html) ist über Ortschaften erreichbar. Die Spielwelt nutzt weiterhin den bisherigen Grundriss.

Alle 1.555 Tests bestanden. Die simulierten Modellladefehler aus weaponGrades.test.js betreffen den Testaufbau. Chromium mit Touchsimulation zeigte lokal alle sechs Stationen und öffentlich Gasse, Garten, Mauer, Übersicht und Abend. Prüfung bei 390 Pixel Breite eingeschlossen. Das echte iPad steht noch aus. Spielstart und Neuladen vor und nach der Aktivierung erfolgreich. Alle sieben Dateien des Rundgangs stimmen mit Git überein. Galerie und Spielseite in vier Sprachen geprüft. HTTPS und WebSocket melden denselben Build. Dienste aktiv, Sicherungen vor und nach dem Neustart mit Prüfsumme und Ladeprobe bestätigt. Alle Konten erhalten, geprüfte Figurenfelder identisch. Der Bitvergleich der Atlanten ergab ein zusätzlich erkundetes Feld und keinen Verlust. Abschlussplan leer.

## Vorherige Veröffentlichung 1.3.79

Die Gemeinschaftsfunktionen und MCP 1.8.0 gingen am 27. Dezember mit [d677fe0](https://github.com/lweberru/eichenwacht/commit/d677fe08679b685c1445e8c6d6f1bd61d526c7de) live. Prüfungen im Abschnitt Gemeinschaft.

## Vorherige Veröffentlichung 1.3.78

Am **27. Dezember 2026** ging **1.3.78** aus [4d0df75](https://github.com/lweberru/eichenwacht/commit/4d0df756b9208e983300e5780d4a232430be4cd8) mit Build 78cea29df6dc… live. Alle 1.548 Tests bestanden. In einer temporären Spielwelt Anmelden, Figur anlegen und Eintritt in die 3D-Welt geprüft. In der Browserprobe Wasserfall, ruhigeres Becken und Umströmung am Stein bei Falkenfels angesehen. Nach Aktivierung Spielstart und Neuladen bis zum Passwortfeld in Chromium, HTTPS in vier Sprachen, Spielverbindung und die geänderten Clientdateien geprüft. Beide Sicherungen bestanden Prüfsummen- und Ladeprobe. Konten und Erkundungskarten blieben erhalten. Ein KI-Inventar hatte sich verändert. Abschließender OpenTofu-Plan ohne Änderungen.

## Vorherige Veröffentlichung 1.3.77

Am **27. Dezember 2026** ging **1.3.77** aus [33b5d85](https://github.com/lweberru/eichenwacht/commit/33b5d859371ce087ea54edd3e7cec7a4372c3b38) mit Build aa5c46bfdbd1… live. 60 gezielte Grafik-, Sprach- und Geländetests bestanden. Nach Aktivierung Spielstart und Neuladen bis zum Passwortfeld in Chromium, HTTPS in vier Sprachen, Spielverbindung und die geänderten Clientdateien geprüft. Beide Sicherungen bestanden Prüfsummen- und Ladeprobe. Konten und Erkundungskarten blieben erhalten. Abweichungen nur bei KI-Fertigkeiten und KI-Inventar. Abschließender OpenTofu-Plan ohne Änderungen.

## Vorherige Veröffentlichung 1.3.76

Am **27. Dezember 2026** ging **1.3.76** aus [e809c92](https://github.com/lweberru/eichenwacht/commit/e809c929cbfbbfc94ff87eb7b5616a19bf927bf4) mit Build 9c95f0a5664b… live. Alle 1.546 Spieltests bestanden. Kartenhilfe in vier Sprachen und Neigung mit simulierten Touchgesten im Browser geprüft. Ein echtes iPad Air steht noch aus. In der Testwelt legten Figuren beim Waten und Schwimmen dieselbe Strecke mit identischem Training zurück. Bewegungsprobe mit vier Völkern und drei Körpervarianten. Nach Aktivierung HTTPS in vier Sprachen, Spielverbindung und die 15 geänderten Clientdateien bytegenau geprüft. Beide Sicherungen bestanden Prüfsummen- und Ladeprobe. Konten, Figuren und Erkundungskarten erhalten. Unterschiede nur bei KI-Fertigkeiten und KI-Inventaren. Abschließender OpenTofu-Plan ohne Änderungen.

## Vorherige Veröffentlichung 1.3.75

Am **27. Dezember 2026** ging **1.3.75** aus [a82028e](https://github.com/lweberru/eichenwacht/commit/a82028e4e0676ac4b3c6496f11598702f7d59313) mit Build 47fbfd38fb30… live. Alle 1.541 Spieltests bestanden. Zwei-Finger-Gesten, Drehung, Zoomen und Adminformular im isolierten Browser getestet. Alle 54 Äcker und die Positionen aller 6.480 Halme geprüft. Nach Aktivierung HTTPS in vier Sprachen, Spielverbindung und die 16 geänderten Clientdateien bytegenau geprüft. Beide Sicherungen bestanden Prüfsummen- und Ladeprobe. Konten, Figuren und Erkundungskarten erhalten. Unterschiede beim Inventar und der Ausrüstung einer Figur. Abschließender OpenTofu-Plan ohne Änderungen. Die Bedienung auf einem echten iPad Air steht noch aus.

## Vorherige Veröffentlichung 1.3.74

Am **27. Dezember 2026** ging **1.3.74** aus [1ee87f6](https://github.com/lweberru/eichenwacht/commit/1ee87f6488619de6a49749807f1c8e904e8d8561) mit Build 9e374396a8d8… live. 1.536 Tests bestanden. HTTPS, WebSocket, Spielmodule, Stichproben der Gesangsdateien und beide neuen Sprachen im Browser geprüft. Beide Sicherungen bestanden Prüfsummen- und Ladeprobe. Alle Konten, Figuren und Karten erhalten. Unterschiede bei Rucksack und Buch einer Figur sowie KI-Fertigkeiten, Rucksack und Ausrüstung. Abschließender OpenTofu-Plan ohne Änderungen. Zu 1.3.73 siehe den Abschnitt Rückmeldungen.

## Vorherige Veröffentlichung 1.3.72

Am **27. Dezember 2026** ging **1.3.72** aus [9d822d7](https://github.com/lweberru/eichenwacht/commit/9d822d7467855cac5a1e741eb988896e292c97de) mit Build `f5ef2226abd9…` live. 1.525 Tests bestanden. HTTPS, WebSocket, ausgelieferte Spielmodule und das Handbuch in beiden Sprachen geprüft. OpenTofu ersetzte Release und Aktivierung, der abschließende Plan ist leer. Beide Sicherungen bestanden die Prüfsumme und Ladeprobe. Alle Konten und Karten erhalten, Änderungen nur bei KI-Fertigkeiten und KI-Inventaren. Film und Titelbild stimmen bytegenau mit Git überein. Teilabrufe, Wiedergabe und Sprung zu Sekunde 16 bei 1280 und 390 Pixel Breite live in Chromium geprüft. Die Teamrollen wurden mit simulierten Modellantworten getestet. Eine gesprochene Absprache mit dem Live-Modell steht noch aus.

## Vorherige Veröffentlichung 1.3.71

Am **27. Dezember 2026** ging **1.3.71** aus [10144cf](https://github.com/lweberru/eichenwacht/commit/10144cfd9180f1ed358a90d4dc9efd00636a9bc3) mit Build `e5b1aca89af2…` live. 1.521 Tests bestanden. HTTPS, WebSocket, ausgelieferte Spielmodule und das Handbuch in beiden Sprachen geprüft. OpenTofu ersetzte Release und Aktivierung, der abschließende Plan ist leer. Beide Sicherungen bestanden die Prüfsumme und Ladeprobe. Konten und Karten blieben erhalten. Im Vergleich änderten sich nur Fertigkeiten, Inventar und Aufträge von KI-Figuren. In einer isolierten 20-Sekunden-Probe mit vier abwechselnden Angreifern und 40 gleich starken Treffern sank die Zahl der Zielwechsel beim Champion Frosttroll von 39 auf 0. Der Film „Vier gegen den Frosttroll“ zeigt weiter den früheren Stand.

## Vorherige Veröffentlichung 1.3.70

Am **27. Dezember 2026** ging **1.3.70** aus [13f0049](https://github.com/lweberru/eichenwacht/commit/13f0049ff32278adc55a07c10e321369cec39bd7) mit Build `597b53a26960…` live. 1.518 Tests bestanden. HTTPS, WebSocket, ausgelieferte Spielmodule und das Handbuch in beiden Sprachen geprüft. OpenTofu ersetzte Release und Aktivierung, der abschließende Plan ist leer. Beide Sicherungen bestanden die Prüfsumme und Ladeprobe. Die geprüften Spielfelder und Karten waren identisch, alle Konten blieben erhalten. Die Zwischenstände 1.3.68 und 1.3.69 sind oben unter Videogalerie und Medien und Presse dokumentiert. Im isolierten Test auf Rang 75 mit konstanten Ressourcen über 30 Sekunden lag der Bogen bei 38 manuellen, 29 automatischen und 19 automatischen Angriffen in Bewegung. Beim Magier waren es 34, 25 und 18. Die Praxisprobe auf dem iPad steht noch aus.

## Vorherige Veröffentlichung 1.3.67

Am **27. Dezember 2026** ging **1.3.67** aus [ba49783](https://github.com/lweberru/eichenwacht/commit/ba49783ae97bfb508ca91a3e689cc8c30ad96384) mit Build `f7618fb8f55e…` live. 1.498 Tests bestanden. HTTPS, WebSocket, neue Spielmodule und das Handbuch in beiden Sprachen geprüft. OpenTofu ersetzte Release und Aktivierung, der abschließende Plan ist leer. Beide Sicherungen bestanden die Prüfsumme und Ladeprobe. Konten und Karten erhalten. Im Vergleich änderten sich ausschließlich die Inventare zweier KI-Figuren. Tests mit simulierter Touchsteuerung in Chromium bestanden. Sonnenhof als Testort für die Schusslinie von X −90, Z 152 auf X −90, Z 164 (Scheune) oder X −82, Z 164 (frei).

## Vorherige Veröffentlichung 1.3.66

Am **27. Dezember 2026** ging **1.3.66** aus [980810e](https://github.com/lweberru/eichenwacht/commit/980810e9bf9e3949e9dd4dd92219b90d35d95a4a) mit Build `20b8ec3d8c97…` live. 1.489 Tests bestanden. HTTPS, WebSocket, neue Spielmodule und das Handbuch in beiden Sprachen geprüft. OpenTofu ersetzte Release und Aktivierung, der abschließende Plan ist leer. Beide Sicherungen bestanden die Prüfsumme und Ladeprobe. Konten und Karten erhalten. Bei den KI-Figuren änderten sich Inventare, Fertigkeiten und ein Auftrag. Chromium mit simulierter Touchsteuerung und beide Figurenmodelle geprüft. Im Vergleich auf Rang 100 gewann der Nahkämpfer 15 von 20 Testduellen gegen den Bogenschützen. Eine Probe auf einem echten iPad steht aus.

## Vorherige Veröffentlichung 1.3.65

Am **27. Dezember 2026** ging **1.3.65** aus [24bf747](https://github.com/lweberru/eichenwacht/commit/24bf7476a91f7266e8752acefd665a7739ab959c) mit Build `0f88c3d0cdcd…` live. 1.475 Tests bestanden. Nach dem letzten Textzusatz im Webhandbuch wurden 54 Tests erneut ausgeführt. Lokale Browserproben auf Deutsch und Englisch prüften Direkttasten, Wiedereinüben und Todesdialog. Online stimmen HTTPS, WebSocket, zweisprachige Anleitung, alle 56 Zeitdateien und die geprüften MP3-Teilstücke und Dateilängen.

OpenTofu hat nur Release und Aktivierung ersetzt. Der abschließende Plan ist leer. Mount, Dienste und Sicherungstimer aktiv. Beide privaten Sicherungen bestanden die Prüfsumme und die Ladeprobe. Konten, Rollen, Ränge, Grundwerte, ausgerüstete Gegenstände, Bücher und Aufträge blieben erhalten. Ein bisheriger Todesdialog verlor nur die alte Rangverlustberechnung. Während des Spiels kamen Sammelerträge und Lernfortschritte hinzu, zwei KI-Inventare änderten sich. Über alle gespeicherten Karten sind 27 Felder hinzugekommen und keine verloren gegangen.

## Vorherige Veröffentlichung 1.3.64

Am **27. Dezember 2026** ging **1.3.64** aus [fd35dd4](https://github.com/lweberru/eichenwacht/commit/fd35dd44235a80e8183256ebfe9c74c4d18a0c53) mit Build `b2c6914615de…` live. Alle 1.462 Tests bestanden. Isolierte Touch-Browserprobe auf Deutsch und Englisch mit Handwerk, Teilserie, Übungsstand und Zauberleiste. Die Testwege auf dem iPad stehen aus.

OpenTofu ersetzte nur Release und Aktivierung. Vorher und nachher stimmten Prüfsummen und isolierte Ladeproben. Konten, menschliche Figuren und ihre Karten blieben erhalten. Ein KI-Inventar änderte sich um genau einen Ansatz Brandspitzen. Zwei KI-Karten änderten sich. Alle Figuren tragen die Markierung für die Startgutschrift. Dienste, Sicherungstimer, HTTPS, WebSocket, beide Sprachen der Homepage und des Handbuchs sowie die neuen Clientmodule geprüft. Der Nachplan war leer.

## Vorherige Veröffentlichung 1.3.63

Am **27. Dezember 2026** ging **1.3.63** aus [5709ff7](https://github.com/lweberru/eichenwacht/commit/5709ff76aa92d3b14d56998a2ee03a0db9c00bc2) mit Build `3e4cbe77a9f9…` live. Alle 1.452 Tests bestanden. Isolierte Browserprobe mit Spielmodell auf Deutsch und Englisch samt nachträglichem Sprachwunsch und bestätigter Buchung. Echte Audiodateien und Bewegungsdaten, separate Spracherkennung mit synthetischen Stimmen. Der iPad-Test mit Musik bleibt offen.

OpenTofu ersetzte nur Release und Aktivierung. Prüfsummen, Dienste und beide Ladeproben waren in Ordnung. Konten und Karten erhalten. Bei den geprüften Feldern änderten sich nur ein KI-Inventar und die Aufträge einer KI-Figur. HTTPS, WebSocket, ausgelieferte Dateien und das zweisprachige Handbuch unter `/handbuch` geprüft. Abschlussplan leer.

## Vorherige Veröffentlichung 1.3.62

Am **27. Dezember 2026** ging **1.3.62** aus [cd60402](https://github.com/lweberru/eichenwacht/commit/cd60402c57f3392d0d96552f5be12c9bc2916aa9) mit Build `5959d040dee7…` live. Alle 1.446 Tests bestanden. In der isolierten Browserprobe mit Touch und eingespeisten Transkripten wurden beide Zahlungswege und der Abbruch bei allen fünf Bandmitgliedern auf Deutsch und Englisch geprüft. Separat geprüft wurden der Musikwechsel mit echten Audiodateien sowie die Spracherkennung mit synthetischen Stimmen. „Ja, spielt los“ und „Nein danke“ wurden zuverlässiger erkannt als die kurzen Formen. Der Test mit echtem iPad-Mikrofon und laufender Musik steht aus.

OpenTofu ersetzte nur Release und Aktivierung. Dienste, Prüfsummen und beide Ladeproben waren in Ordnung. Konten und Karten erhalten. Bei den geprüften Feldern änderten sich nur ein KI-Inventar und die Fertigkeiten einer KI-Figur. HTTPS und WebSocket funktionieren. Die ausgelieferten Dateien für Band, Abspieler und Oberfläche stimmen mit dem Commit überein. Abschlussplan leer.

## Vorherige Veröffentlichung 1.3.61

Am **27. Dezember 2026** ging **1.3.61** aus [0dc3fdf](https://github.com/lweberru/eichenwacht/commit/0dc3fdff3a36f8b60d0eb73d0d69ae2b87f55829) mit Build `d61661ebc742…` live. Die Teamänderungen aus [1.3.60](https://github.com/lweberru/eichenwacht/commit/24c9f287cd16dd7eea0770253b2e1f1df7f4a5e6) gingen im selben Neustart online. Alle 1.440 Tests bestanden. Isolierte Modellprobe mit zwei erfundenen Figuren, natürlicher Anrede, Schweigen, freiwilliger Teilnahme und Ablehnung trotz angebotener Heilung. Touch und simulierte Diktate in Chromium auf Deutsch und Englisch geprüft. Physisches iPad und echte Mikrofonnamen bleiben für den Spieltest offen.

OpenTofu ersetzte nur Release und Aktivierung. Mount, Dienste, Sicherungstimer, Prüfsummen und beide Ladeproben waren in Ordnung. Konten und Karten erhalten. Bei den geprüften Feldern änderten sich nur drei KI-Inventare und die Aufträge einer KI-Figur. HTTPS, WebSocket und die ausgelieferten Chatdateien wurden geprüft. Abschlussplan leer.

## Vorherige Veröffentlichung 1.3.59

Am **26. Dezember 2026** ging **1.3.59** aus [816b899](https://github.com/lweberru/eichenwacht/commit/816b89908f91da09ca252194c64ed70e6bdfa53c) mit Build `25d3ed27b3d3…` live. Alle 1.433 Tests bestanden. Chromium prüfte den Teamchat mit Touch, die Sprachkanäle und die Direkttasten aller drei Bücher in DE/EN. Im isolierten Modelltest reagierten zwei erfundene Figuren unterschiedlich auf einen Jagdvorschlag und nahmen aufeinander Bezug. Die synthetische Sprachprobe erkannte alle vier Wechsel mit „Kanal …“. Bei kurzen Vorsätzen kamen Verwechslungen vor. Physische Geräte und echte Gruppengespräche bleiben für die Spielprobe offen.

OpenTofu ersetzte nur Release und Aktivierung. Mount, Dienste, Prüfsummen und beide Ladeproben waren in Ordnung. Unterschiede unter den geprüften Feldern gab es nur bei KI-Gepäck, KI-Fertigkeiten und KI-Aufträgen. Konten und Karten blieben erhalten. HTTPS, Handbuch in beiden Sprachen, fünf Clientdateien und WebSocket-Build wurden bestätigt. Der abschließende Plan war leer.

## Vorherige Veröffentlichung 1.3.58

Am **26. Dezember 2026** ging **1.3.58** aus [fd16800](https://github.com/lweberru/eichenwacht/commit/fd16800380c3bab52faf50b3b778e7ef175bf955) mit Build `1580c26d8680…` live. 1.422 Tests bestanden. Chromium mit Touch-Eingabe für Teamgründung, Anfrage und Annahme bei 40 m Abstand und 12 m Sichtweite. [Runenprobe](RUNENKUNST.md) auf Deutsch und Englisch bei 390 und 1180 Pixeln Breite. Acht Fallbewegungen, Aufprallzeiten und die Freigabe des Modells nach einem echten Treffer in einer isolierten Spielwelt geprüft. Der Test am physischen iPad steht aus.

OpenTofu ersetzte nur Release und Aktivierung. Die Sicherungen vor und nach dem Update bestanden Prüfsummen und Ladeproben. Unterschiede unter den geprüften Feldern gab es nur bei KI-Gepäck und KI-Aufträgen. Konten, Karten und geprüfte menschliche Spielfelder blieben erhalten. Dienste, HTTPS und WebSocket bestätigt. Neun ausgelieferte JavaScript-Dateien stimmen mit dem Release überein. Folgeplan ohne Änderungen.

## Vorherige Veröffentlichung 1.3.57

Am **26. Dezember 2026** ging **1.3.57** aus [2eb0516](https://github.com/lweberru/eichenwacht/commit/2eb0516bd8dbfff8e346f223047f9161c7804f93) mit Build `a27fd4655578…` live. 1.413 Spieltests bestanden. [Wirtshausmusik](AUDIO.md) in Chromium mit allen sieben Orten und beiden Sprachen in der Testwelt geprüft. Die vier ausgelieferten Skripte waren bytegleich. Die Probe mit dem öffentlichen Abspieler und zwei zeitversetzten Einstiegen bei vorgegebener gemeinsamer Uhr ergab rund 19 ms Abstand der Abspielpositionen. Kein physischer iPad-Test.

OpenTofu ersetzte nur Release und Aktivierung. Vorher und nachher Sicherung, Prüfsummen und Ladeprobe erfolgreich. Abweichung unter den geprüften Spielfeldern nur beim Gepäck einer laufenden KI-Figur. Konten, Karten und geprüfte menschliche Spielfelder erhalten. HTTPS und WSS bestätigt, Folgeplan ohne Änderungen.

## Vorherige Veröffentlichung 1.3.56

Am **26. Dezember 2026** gingen [1.3.56 und MCP 1.4.0](https://github.com/lweberru/eichenwacht/commit/02c7a5047bf5df0a7a56e16b3f10fab9265eddc1) mit [Einzelfreigabe](../turmwache/README.md) live. 1.409 Spieltests, elf Turmwache-Tests und zwei MCP-Rollentests bestanden. Chromium mit isoliertem Admin und simuliertem Auftrag geprüft. Live lieferte die Seite ohne Ticket 403, der anonyme MCP 401. Die gebundene Verbindung meldete Einzelfreigabe. Der Helfer war erreichbar und ohne Auftrag. Der erste echte Wiederholungsupload bleibt im Ereignisfall zu prüfen.

OpenTofu ersetzte nur Release und Aktivierung. Vor und nach dem Wechsel Prüfsummen und isolierte Ladeprobe erfolgreich. Abweichungen bei den geprüften Feldern nur bei KI-Gepäck und KI-Aufträgen. Konten und Karten erhalten. Build `9bdf1cbd8ccf…` über HTTPS und WSS bestätigt, Folgeplan leer. Hinweise zu Spielschritt und Neustarts bei mehreren aufeinanderfolgenden Releases stabilisierten sich ohne Reparatur.

## Vorherige Veröffentlichung 1.3.55

Am **26. Dezember 2026** ging **1.3.55** aus [649f189](https://github.com/lweberru/eichenwacht/commit/649f189b196e89fb0bccd89035c35959ac998b20) mit Build `58fc7b864142…` live. [KI-Web](KI-WEB.md) ist in fünf Etappen abgeschlossen. 1.409 Tests bestanden. Beide Sprachfassungen der [Homepage](https://eichenwacht.klue.de/#abenteurer) zeigten beim Live-Test sieben KI-Profile mit zehn Charakterzügen und persönlichem Ziel. Favorit, Filter, Wochenbilanz und 3D-Dialog in Chromium geprüft. Lokal außerdem Touch-Drehung, reduzierte Bewegung, fehlendes WebGL und die sieben Ausrüstungsmodelle getestet. Kein physisches iPad in dieser Prüfung.

OpenTofu hat nur Release und Aktivierung ersetzt. Sicherungen vor und nach dem Update mit Prüfsummen und Ladeprobe bestätigt. Alle 17 vorherigen Chronikeinträge erhalten. Abweichungen bei den verglichenen Spielfeldern nur bei KI-Gepäck und KI-Aufträgen. Konten, Karten und geprüfte menschliche Spielfelder erhalten. HTTPS, ausgelieferte Dateien, WSS und Folgeplan ohne Änderungen bestätigt.

## Vorherige Veröffentlichung 1.3.54

Am **26. Dezember 2026** ging **1.3.54** aus [3ef958a](https://github.com/lweberru/eichenwacht/commit/3ef958af443a1b845dbde2b6dfd7d5d12429143f) mit Build `3707e3cc8f6f…` live. 1.407 Tests bestanden. HTTPS und WSS bestätigt, sieben aktive KI-Profile in beiden Sprachen. Vorher und danach Sicherung und Ladeprobe erfolgreich. Abweichungen nur bei Gepäck, Aufträgen und Fertigkeiten laufender KI-Figuren. Konten, Karten und geprüfte menschliche Spielfelder erhalten. Folgeplan ohne Änderungen.

## Vorherige Veröffentlichung 1.3.53

Am **26. Dezember 2026** ging **1.3.53** aus [e3c0bdd](https://github.com/lweberru/eichenwacht/commit/e3c0bdd8717fefd6c733107c7582b06de1290626) mit Build `03b2bda82ced…` live. Die [Sprachausgabe](../README.md#sprachausgabe) lädt einen Folgeabschnitt voraus. 1.403 Tests bestanden. Chromium mit drei öffentlichen Piper-MP3s, simulierter Antwortzeit von 200 ms und 1,15-fachem Tempo plante beide Übergänge ohne Zusatzpause ein. Stopp bei der Wiederholung geprüft. Hörprobe auf einem echten iPad mit frisch berechneten Zeilen steht aus.

OpenTofu hat nur Release und Aktivierung ersetzt. Sicherungen vor und nach dem Update mit Prüfsummen und Ladeprobe bestätigt. Alle Konten, Karten und geprüften Felder menschlicher Figuren erhalten, Unterschiede nur bei KI-Gepäck und KI-Aufträgen. Dienste, HTTPS, WSS, drei geänderte Clientdateien und Folgeplan ohne Änderungen geprüft.

## Vorherige Veröffentlichung 1.3.52

Am **26. Dezember 2026** ging **1.3.52** aus [0993a91](https://github.com/lweberru/eichenwacht/commit/0993a9125db3f3dbd3462e99730264911d20f70e) mit Build `c90b571eed24…` live. [K12 und K13](KI-SPIELER.md) und Stadtwachen gemeinsam aktiviert. 1.399 Tests bestanden. Zusätzliche isolierte Proben an 15 Wachposten und bei der KI-Teamsuche mit Graurücken auf Deutsch und Englisch in Chromium. Zehn simulierte Minuten mit zwölf KI-Figuren und Planausfällen ohne Takt über 50 ms.

Nur Release und Aktivierung ersetzt. Private Sicherungen mit Prüfsummen und Ladeprobe vor und nach dem Update. Konten, Karten und geprüfte Felder menschlicher Figuren erhalten. Änderungen in den verglichenen Feldern ausschließlich bei KI-Fertigkeiten und KI-Gepäck. Dienste, HTTPS, WSS und alle fünf geänderten Clientdateien bestätigt. Folgeplan ohne Änderungen.

## Vorherige Veröffentlichung 1.3.51

Am **26. Dezember 2026** ging **1.3.51** aus [5fd7bbb](https://github.com/lweberru/eichenwacht/commit/5fd7bbbd8f7228487ddbb198ba1c252d4c4d937a) mit Build `5bf588a22c4a…` live. [Beitrittsanfragen](../README.md#teams-und-heilung) für Teams im Umkreis des Regionschats. 1.389 Tests bestanden. In einer isolierten Welt bestätigten zwei WebSockets die Aufnahme. Touchprobe in Chromium mit 1180 × 820 und 375 × 670 bestanden, die Probe auf einem echten iPad steht aus.

OpenTofu hat nur Release und Aktivierung ersetzt. Private Sicherungen vor und nach dem Update mit Prüfsummen und Ladeprobe bestätigt. Alle Konten, Karten und geprüften Felder menschlicher Figuren erhalten. Nur der Auftragsstand einer KI-Figur unterschied sich. Dienste, HTTPS, WSS, alle drei geänderten Clientdateien und abschließender Plan ohne Änderungen geprüft.

## Vorherige Veröffentlichung 1.3.50

Am **26. Dezember 2026** ging **1.3.50** aus [4392f76](https://github.com/lweberru/eichenwacht/commit/4392f764243711ff0a9b96a196c418b33f8a017f) mit Build `b1c84f941535…` live. [KI-Abenteurer](https://github.com/lweberru/eichenwacht/blob/main/docs/KI-SPIELER.md) lernen aus Bossniederlagen und verstehen Warnungen wie „Greift Graurücken nicht an!“ in Region, Team und Gilde. 1.384 Tests bestanden. Sicherungen vor und nach dem Update mit Prüfsumme und Ladeprobe. Konten und Atlanten erhalten. Bei den geprüften menschlichen Figurenfeldern gab es einen gestiegenen Rucksackbestand, keinen Rückgang. Außerdem änderten sich KI-Fertigkeiten und KI-Rucksäcke. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Nächste Beobachtung im gemischten Team und im Regionschat mit zwei KI-Figuren. Unter **Welt verwalten → KI-Abenteurer → Aktualisieren** den Grund für die ausgelassene Jagd ansehen.

## Vorheriger KI-Ausbau

Am **26. Dezember 2026** ging **1.3.48** aus [f0d1e93](https://github.com/lweberru/eichenwacht/commit/f0d1e93777b6ce6741fb40bd03d27bf05890d38d) mit Build `afbdb2e7f784…` live. K01 bis K11 sind in [KI-Spieler](https://github.com/lweberru/eichenwacht/blob/main/docs/KI-SPIELER.md) beschrieben. 1.374 Tests bestanden. Vor und nach Aktivierung Sicherungen mit Prüfsumme und Ladeprobe. Geprüfte menschliche Figurenfelder und Atlanten unverändert, Konten erhalten. Je eine Änderung bei KI-Fertigkeiten und KI-Inventar. Datenträger, Dienste, HTTPS, WebSocket und geänderte Clientdatei bestätigt. Folgeplan leer.

Nächste Beobachtungen im gemischten Team am Torbrecher und im Dungeon, bei PvP und auf dem iPad. Marktentwicklung über mehrere Tage prüfen. Diagnose unter **Welt verwalten → KI-Abenteurer → Aktualisieren**.

## Frühere Veröffentlichungen

Am **26. Dezember 2026** ging **1.3.47** aus [7118e25](https://github.com/lweberru/eichenwacht/commit/7118e251f617749a159663f66ecb4e191bb7c125) mit Build `b3b88522f3b7…` live. K10, 1.372 Tests. Sicherungen mit Prüfsumme und Ladeprobe. Ein KI-Rucksack änderte sich. Geprüfte menschliche Figurenfelder und Atlanten unverändert. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.46** aus [099ae64](https://github.com/lweberru/eichenwacht/commit/099ae64cf2be21412945c1d136231b5b275c833d) mit Build `6bb69927a7fb…` live. K09, 1.369 Tests. Sicherungen mit Prüfsumme und Ladeprobe. Erste Übertragung vor Aktivierung unterbrochen, neu geplant und erfolgreich wiederholt. Ein KI-Rucksack änderte sich. Geprüfte menschliche Figurenfelder und Atlanten unverändert. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.45** aus [612156c](https://github.com/lweberru/eichenwacht/commit/612156cf625bb45d8f618ab645c93e02933c0c88) mit Build `0a2010edc4cb…` live. K08, 1.367 Tests. Sicherungen mit Prüfsumme und Ladeprobe. Bei zwei KI-Figuren änderte sich der Rucksack. Geprüfte menschliche Figurenfelder und Atlanten unverändert. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.44** aus [56608be](https://github.com/lweberru/eichenwacht/commit/56608be729f206a461908628a5dfcd0af0cb910f) mit Build `c0041ba9dd7b…` live. K07, 1.364 Tests. Sicherungen mit Prüfsumme und Ladeprobe. Geprüfte menschliche Figurenfelder und Atlanten unverändert. Änderungen bei KI-Fertigkeiten und Inventar. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.43** aus [681b7bc](https://github.com/lweberru/eichenwacht/commit/681b7bce252162405cfee44d3d569f3ee9d7c5b3) mit Build `e708535491da…` live. K06, 1.362 Tests. Sicherungen mit Prüfsumme und Ladeprobe. Geprüfte menschliche Figurenfelder und Atlanten unverändert. Änderungen bei KI-Fertigkeiten und Inventar. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.42** aus [802b6ec](https://github.com/lweberru/eichenwacht/commit/802b6ecccb26e446d1a46492b2f1ef265a75f934) mit Build `aa3b74252a87…` live. K05, 1.360 Tests. Sicherungen mit Prüfsumme und Ladeprobe. Geprüfte menschliche Figurenfelder und Atlanten unverändert. Änderungen bei KI-Fertigkeiten und Inventar. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.41** aus [6601697](https://github.com/lweberru/eichenwacht/commit/6601697da47251bdeaa48b1519516d7015acab4f) mit Build `07c90a2dc0d2…` live. K04, 1.357 Tests. Sicherungen mit Prüfsumme und Ladeprobe. Geprüfte menschliche Figurenfelder und Atlanten unverändert. Änderungen an KI-Inventar und KI-Aufträgen. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.40** aus [1680d35](https://github.com/lweberru/eichenwacht/commit/1680d35bdc0c21c0999ed6a1214a2cbb32053569) mit Build `98254e903c78…` live. K03, 1.354 Tests. Sicherungen mit Prüfsumme und Ladeprobe. Änderungen an Inventar und Fertigkeiten der KI. Geprüfte menschliche Figurenfelder und Atlanten unverändert. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.39** aus [01ec758](https://github.com/lweberru/eichenwacht/commit/01ec75892573869bdb7f28d0c62c44a82886bed3) mit Build `33b149591639…` live. K02, 1.352 Tests. Sicherungen mit Prüfsumme und Ladeprobe. Geprüfte Figurenfelder und Atlanten bis auf Inventaränderungen bei zwei KI-Figuren unverändert. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.38** aus [3a3c187](https://github.com/lweberru/eichenwacht/commit/3a3c187a3c124bb9ac5d6c788c7effd1a095b346) mit Build `267d9a9cd432…` live. K01, 1.349 Tests, Touch-Formular in Chromium. Sicherung samt Prüfsumme und Ladeprobe vor und nach dem Update. Alle geprüften Felder der menschlichen Figuren und die Atlanten unverändert. Eine bewegte KI verbrauchte Munition und erhielt Beute. Dienste, HTTPS und WebSocket bestätigt. Folgeplan leer.

Am **26. Dezember 2026** ging **1.3.37** aus [8ec0ae8](https://github.com/lweberru/eichenwacht/commit/8ec0ae879d65ed6f87627d72da7a7ca851336e52) mit Build `0bb3ed56dbbd…` live. [Passform A04](AUSRUESTUNG_3D.md) für 24 Körpervorlagen und zwölf abgeleitete Formen, neuer [Setvergleich](https://eichenwacht.klue.de/voelker.html?set=5), korrigierter Handschuh und Umhang beim Reiten. Alle 1.346 Tests bestanden. Bei zehn Figuren blieben die Bildzeiten im lokalen Rendervergleich ähnlich. Nach 40 Wechseln blieben 43 Geometrien registriert. Die Messung auf dem iPad Air steht aus.

Prüfsummen der beiden Sicherungen vor und nach dem Update bestätigt. Isolierte Ladeprobe, Vergleich der geprüften Spielstandfelder, Dienste, HTTPS und WebSocket, Clientdateien, Setvergleich und Handbuch auf Deutsch und Englisch erfolgreich geprüft. Live in WebKit Set V und Bogenschuss auf der Völkerseite geprüft. Die Prüfsummen der aktiven Version und ihrer zwei Vorgänger stimmen. Abschließender OpenTofu-Plan leer.

### Vorherige Veröffentlichung 1.3.36

Am **26. Dezember 2026** ging **1.3.36** aus [8cc7495](https://github.com/lweberru/eichenwacht/commit/8cc749554a967f7beb4f1460342c74f0c731e92e) mit Build `755900d5fdbf…` live. [Runenkunst R08–R12](RUNENKUNST.md) umfasst acht mythische Runen, Bossfragmente, Werkstattanimation, eigene Grafikoption und Werkstattaufträge der KI. Alle 1.343 Tests bestanden. 128 simulierte Bosskämpfe und 576 Duelle sind dokumentiert. Auf Rang 50 den Bogen gegen Magie in menschlichen Duellen nachprüfen. Die Klassen- und Bosswerte blieben unverändert.

Spielstände vor und nach dem Update mit Prüfsummen gesichert. Isolierte Ladeprobe, Vergleich der geprüften Spielstandfelder, Dienste, HTTPS und WebSocket, Clientdateien, 3D-Vergleich und Handbuch auf Deutsch und Englisch erfolgreich geprüft. Die Prüfsummen des aktiven Pakets und der zwei Vorgänger stimmen. Auf dem Systemlaufwerk sind rund 10,9 GiB frei. Abschließender OpenTofu-Plan leer. Ausstehend sind der Test am iPad Air, menschliche Gruppen und die tatsächliche Zeit bis zur ersten mythischen Rune.

### Vorherige Veröffentlichung 1.3.35

Am **26. Dezember 2026** gingen **1.3.35** mit Build `cf2756dd6635…` und der unabhängige MCP-Dienst **1.1.0** aus [8163932](https://github.com/lweberru/eichenwacht/commit/8163932252d5478b5c4de1c33b2e8ef0ab1b9deb) live. Der Stand enthält die Runeneffekte aus 1.3.34. Alle 1.333 Spieltests und die Handbuchprüfung bestanden. Beide OAuth-Rollen lokal mit dem SDK einschließlich Widerruf, Tokenwechsel und direkter Ablehnung aller fünf erweiterten Werkzeuge für Spieler geprüft. Browserprobe mit isolierter Welt für persönliche und benannte Freigabe. Der Wissensstand enthält 306 Gegenstände und 976 Einträge.

Spielstand vor und nach dem Wechsel gesichert, Prüfsummen, Ladeprobe, geprüfte Konten- und Figurenfelder sowie bisherige Statistikzähler erfolgreich verglichen. Live geprüft wurden Dienste, Datenträger, WebSocket, Webseiten, MCP-Link in beiden Sprachen, OAuth-Metadaten, Ablehnung anonymer Anfragen sowie der aktuelle schreibgeschützte Export. Der MCP-Systembenutzer hat keinen Lesezugriff auf die Weltdatei. Abschließender OpenTofu-Plan leer. Ein persönlicher OAuth-Durchlauf mit Dot steht aus. [Anleitung](../mcp/README.md)

### Vorherige Veröffentlichung 1.3.34

Am **26. Dezember 2026** ging **1.3.34** aus [363ecdd](https://github.com/lweberru/eichenwacht/commit/363ecdddc3a6dda8562e18106bc69e417f61e033) mit Build `deb2ac2a78e8…` live. 1.330 von 1.331 Tests bestanden im Gesamtlauf. Der Netzwerk- und Neustarttest erreichte bei paralleler Last sein Zeitlimit und bestand im separaten Lauf ohne Änderung. Chromium und WebKit zeigten alle 25 legendären Effekte. Anprobe, Einzelansicht, bewegliche Figur sowie die Touch-Bedienung bei reduzierter Bewegung wurden lokal geprüft. Die isolierte Messung der Effektkosten steht in [RUNENKUNST.md](RUNENKUNST.md).

Spielstand vor und nach dem Wechsel gesichert und Prüfsummen verglichen. Ladeprobe und Vergleich der geprüften Felder bestanden. Dienste, Datenträger, 16 Clientdateien, HTTP über TLS, WebSocket, deutscher und englischer Runenvergleich und die Anleitungen geprüft. Alle drei aufbewahrten Builds bestätigt. Abschließender OpenTofu-Plan leer.

### Stadtwachen und Speicherverwaltung · 1.3.33

Am **26. Dezember 2026** ging **1.3.33** aus [1b02e37](https://github.com/lweberru/eichenwacht/commit/1b02e376d0c7ca8a445d7b7ac9e50720ccdbe0c2) mit Build `e6f9633da9fb…` live. Alle 1.327 Tests einschließlich Handbuchprüfung bestanden. Die isolierte Spielwelt prüfte unter anderem die Verfolgung über 27 Meter, Freigang nach Haft, Schleichen und Aufdeckung, den Verbrauch von Zauberzutaten und Schattenstaub, zwei Bachquerungen mit unterschiedlicher Wegwahl, Landungen mit Fackel und die Festnahme durch den Bauern. Der persönliche Spieltest mit negativem Karma steht noch aus.

Die Bereinigung entfernte vor der Übertragung 23 alte Installationen und nach erfolgreichem Start eine weitere. Die Build-Kennungen aller drei verbliebenen Versionen (1.3.33, 1.3.32, 1.3.31) wurden auf dem Server aus den Dateien neu berechnet und stimmten überein. Freier Platz auf der Systemplatte von rund 4.387 auf 11.283 MiB gestiegen, Belegung von 77 auf 40 Prozent gesunken. Bei einem fehlgeschlagenen Wechsel erfolgt keine automatische Rücksetzung der Welt. Die Fehlerfälle wurden in isolierten Testverzeichnissen geprüft.

Spielstand vor und nach dem Neustart separat gesichert, Prüfsummen verglichen, Ladeprobe und Vergleich der geprüften Felder bestanden. Dienste, Datenträger, HTTPS, WebSocket, fünf Clientdateien, deutsche und englische Anleitung einschließlich Wachhinweisen und Audioabruf geprüft. Abschließender OpenTofu-Plan leer.

### Waffenrunen, Teamchat und deutsche Stimmen · 1.3.32

Am **26. Dezember 2026** ging **1.3.32** aus [3f74197](https://github.com/lweberru/eichenwacht/commit/3f74197305c6a7184a90d80fb3f6aaccb50c01aa) mit Build `b3419dab9b5e…` live. 1.312 Tests bestanden. Chromium und WebKit zeigten alle drei R07-Prototypen und die Einzelansicht. Im Test mit 32 Effekten liefen dank Zeitversatz in 24 Stichproben höchstens acht gleichzeitig. Die Abnahme auf einem echten iPad steht aus.

**Teamchat.** In der isolierten Testwelt mit einem KI-Mitglied kamen die Zeilen vorher bis zu 209 Pixel unterhalb des sichtbaren Verlaufs an. Nach der Korrektur zeigten Chromium und WebKit beim Senden von fünf Teamnachrichten jeweils den neuesten Eintrag, einschließlich der Antwort. Freie Antworten wurden mit einem simulierten Gesprächsmodell getestet. Die Kurzfragen beantwortet der Spielserver selbst.

**Betrieb.** Sicherungen mit Prüfsummen, Ladeprobe, Vergleich der geprüften Spielstandsfelder, HTTPS und WebSocket, 13 Clientressourcen, zweisprachiges Handbuch und drei Dienste geprüft. Der abschließende OpenTofu-Plan war leer. Bytegleiche Medien älterer inaktiver Releases bis 1.3.26 teilen sich bei übereinstimmenden Rechten und Zeitstempeln Hardlinks. Medien weiterhin nur als neue Dateien ausrollen. Nach dem Update waren 4.387 MiB auf der Systemplatte frei.

**Deutsche Stimmen.** In der Hörprobe für NPCs und Aufträge wurde Variante C bevorzugt. Für Chronist und Tharion verwendete C lokal Piper de_DE-thorsten-high mit Sprechdauer 1,03 und den Rauschparametern 0,55 und 0,56. Bei Mira war es die MLS-Stimme 26 mit 1,08 und den Parametern 0,49 und 0,4 sowie 275 ms Satzpause. A und B blieben unter der gewünschten Qualität. Beide C-Profile sind jetzt aktiv. Sechs Modellprüfungen und 19 Tests zu Sprache und Zuordnung bestanden. Die Sprechtexte des Chronisten, von Tharion und Mira wurden lokal und auf dem Spielserver erzeugt, einschließlich Rückwechsel aus dem Englischen und erneutem Abruf aus dem Cache. Die ersten vier Erzähltexte und Tharions fünf Lektionen liegen im normalen Cache. Ihr gemeinsamer erneuter Abruf auf dem Server dauerte 3 ms ohne Netzwerk und Wiedergabe. Andere Rollen behalten ihre bisherige Zuordnung.

### Homepage-Statistik · 1.3.31

Am **26. Dezember 2026** ging **1.3.31** aus [47d43a4](https://github.com/lweberru/eichenwacht/commit/47d43a4be8214908eac6fbdb69491ac4aeab3db5) mit Build `b20ff0f9d566…` live. Die Statistik ist jetzt ausschließlich über die [Homepage-Statistik](https://eichenwacht.klue.de/statistik) erreichbar. Alle 1.304 Tests bestanden. Chromium prüfte Anmeldung, Zeitraumwechsel und Abmeldung lokal und den Fußlink bis zur aktiven Anmeldemaske live. Der Live-Server lehnte anonymen Datenabruf ab.

Vorher- und Nachher-Sicherungen mit Prüfsummen, Ladeprobe, Spielstandvergleich und Erhalt der bisherigen Tageszähler geprüft. Beide Sprachfassungen, sieben Clientdateien, Kampagnenlink, WebSocket und Dienste geprüft. Der abschließende OpenTofu-Plan war leer. Nach dem Update waren 5,4 GiB auf dem Systemlaufwerk frei.

### Statistik & Marketing · 1.3.30

Am **26. Dezember 2026** ging **1.3.30** aus [c00e9e5](https://github.com/lweberru/eichenwacht/commit/c00e9e5d78006e9e8903ed053c76475af89ddf47) mit Build `70c5b6e88385…` live. HTTPS, vier Clientdateien, deutsche und englische Datenschutzhinweise, Kampagnenweiterleitung, WebSocket und die Ablehnung der anonymen Statistikanfrage wurden geprüft. Alle drei Dienste aktiv, abschließender OpenTofu-Plan leer.

Sicherungen mit Prüfsummen vor und nach dem Neustart sowie Ladeprobe bestanden. Die verglichenen Rollen, Fertigkeiten, Ausrüstungs- und Kartendaten blieben erhalten. Ein Rucksack wich bei gleichzeitiger Spielaktivität ab. Beide Stände blieben erhalten.

**Früherer Speicherengpass.** Beim ersten Entpacken war die Systemplatte voll. Die unvollständige Kopie wurde entfernt. Identische Pressemedien in den sechs ältesten inaktiven Releases teilen sich nun Hardlinks. Alle Medienprüfsummen blieben gleich. Alte Mediendateien nur durch neue Dateien ersetzen, nie direkt überschreiben. Nach dem Update waren noch rund 961 MiB frei.

### Runenwörter und Einführung · 1.3.29

Am **26. Dezember 2026** ging **1.3.29** aus [baa8204](https://github.com/lweberru/eichenwacht/commit/baa82048c374baf3ada5f14e75a93937b68f45cd) mit Build `f4d92ea770a1…` live. Alle 1.303 Tests bestanden. In einer isolierten Welt führte Tharion in Chromium durch alle fünf Abschnitte und das Runenbuch aktivierte probeweise Winterjäger in epischer Güte. Die Darstellung der Werkstatt wurde mit Chromium und WebKit bei 310 und 400 Pixel Fensterbreite geprüft. Piper erzeugte alle zehn Lehrtexte auf Deutsch und Englisch. Die Abnahme auf einem echten iPad und längere Balancetests sind offen.

Beide Sicherungen bestanden den Prüfsummenvergleich mit dem Server. Die Ladeprobe und der Vergleich der Spielstände vor und nach dem Neustart waren erfolgreich. HTTPS, WebSocket, 13 Clientressourcen, die zwölf Wörter im Handbuch in beiden Sprachen und alle drei Dienste wurden geprüft. Der abschließende OpenTofu-Plan war leer.

### Aktive Runen · 1.3.28

Am **26. Dezember 2026** ging **1.3.28** aus [628d7ea](https://github.com/lweberru/eichenwacht/commit/628d7eac5bf5947c1cc3fd035edc6c9498aa5e71) mit Build `5aaed1f9d1f6…` live. Alle 1.291 Tests bestanden. Chromium prüfte das Adminprofil mit zwei kombinierten Test-Runen und bei Tharion das Einsetzen und Entnehmen am Bogen. WebKit prüfte bei Sivra per Touch eine seltene Wahlrune aus Beta 50 samt Einsetzen, 3D-Ansicht und Entnahme am Sternenast. Die Browserprüfungen liefen in isolierten Testwelten. Die Darstellung der Auswahl wurde in beiden Browsern bei 310 und 400 Pixel Fensterbreite geprüft. Die Abnahme auf einem echten iPad steht noch aus.

Die Sicherungen vor und nach dem Neustart wurden jeweils mit der Prüfsumme auf dem Server verglichen. Die Gravurumstellung, das erneute Laden und der Vergleich der Spielstände bestanden. HTTPS, WebSocket, 27 Clientressourcen, Anleitungen in beiden Sprachen und alle drei Dienste wurden geprüft. Der abschließende OpenTofu-Plan war leer.

### Werkstattzugang · 1.3.27

Am **26. Dezember 2026** ging **1.3.27** aus [94325a3](https://github.com/lweberru/eichenwacht/commit/94325a3b4d33825771f9ce22536624187c769114) mit Build `1ac577538c09…` live. Alle 1.279 Tests bestanden. In isolierten Welten öffnete Chromium die Werkstatt über Tharions Namen, WebKit über die Aktion bei Sivra ohne eigene Runen. Beide zeigten die Übung mit der Frostrune in 3D. In Chromium wurde eine eigene Glutrune aus drei Steinen verschmolzen und anschließend zu Staub zerlegt.

Vor und nach dem Neustart wurden Sicherungen mit SHA-256 abgeglichen. Der Spielstandvergleich, die Ladeprobe und die wiederholte Gravurumstellung auf Kopien bestanden. HTTPS, WebSocket, zehn Clientressourcen, Anleitungen in beiden Sprachen und alle drei Dienste wurden geprüft. Der abschließende OpenTofu-Plan war leer.

### Anprobe und KI-Kampf · 1.3.26

Am **26. Dezember 2026** ging **1.3.26** aus [2460ed5](https://github.com/lweberru/eichenwacht/commit/2460ed5fe6905c4f81b20f1758092108e0c80c37) mit Build `d460656ceb0b…` live. Alle 1.276 Tests bestanden. Chromium und WebKit zeigten nach 34 Drehbewegungen und Zurücksetzen wieder dieselbe belegte Bildfläche. Anprobe, Sockelvorschau und Zielwahl bei Heilung, Lebensstrom, Mondschutz und anschließendem Feuerzauber wurden in einer isolierten Welt geprüft. Die Abnahme am iPad steht aus.

Vor und nach dem Neustart wurden Sicherungen mit SHA-256 abgeglichen. Der Spielstandvergleich, die Ladeprobe und die wiederholte Gravurumstellung auf Kopien bestanden. Die alten Gravuren gelten weiter. HTTPS, WebSocket, 20 Clientressourcen, Anleitungen in beiden Sprachen und alle drei Dienste wurden geprüft. Der abschließende OpenTofu-Plan war leer.

### Runenwerkstatt und Ausrüstung · 1.3.25

Am **26. Dezember 2026** ging **1.3.25** aus [c32379e](https://github.com/lweberru/eichenwacht/commit/c32379e28f3e22a24b01bdfe36f1859b16dbe2f0) mit Build `14fe10868686…` live. Alle 1.263 Tests bestanden. Chromium und WebKit zeigten die Werkstatt und die drehbare Ansicht in einer isolierten Spielwelt. Die alte Gravur bleibt aktiv. Die spätere Staubumstellung wurde auf Kopien mit wiederholtem Aufruf geprüft.

Sicherungen mit Prüfsummen vor und nach dem Neustart, Spielstandvergleich, Dienste, HTTPS und WebSocket, 36 geänderte Clientdateien, deutsche und englische Homepage und Anleitung sowie der abschließende leere OpenTofu-Plan sind bestätigt. Auf dem iPad sind die Bildzeiten noch zu vergleichen.

### Übungsziele, Weltverwaltung und Teamstatus · 1.3.24

Am **26. Dezember 2026** ging **1.3.24** aus [79ee5c1](https://github.com/lweberru/eichenwacht/commit/79ee5c151c0670517641e46e94482ca0106f7533) mit Build `ed303957acd3…` live. Alle 1.251 Tests bestanden. Chromium und WebKit prüften in einer lokalen Welt Musikwechsel, Effekte, Vorschläge und Ereignisstart mit aktiver Figur. In Chromium neben Elara die Zielauswahl simuliert und drei registrierte Treffer mit Bogen und Armbrust geprüft. Hör- und Touchprüfung am physischen iPad bleiben offen.

Sicherungen vor und nach dem Neustart per Prüfsumme bestätigt, vorherigen Spielstand isoliert geladen und geprüfte Felder verglichen. Dienste, HTTPS und WebSocket, 22 Clientressourcen, Handbücher auf Deutsch und Englisch samt Trainingsanleitung, 107 Übungslinks, zehn Szenen und Audiostreaming geprüft. Abschließender OpenTofu-Plan leer.

### KI und Teamportal · 1.3.23

Am **26. Dezember 2026** ging **1.3.23** aus [bc04283](https://github.com/lweberru/eichenwacht/commit/bc042834a4b800bf67555d83d4a50263d3a3dfec) mit Build `86a126e97e35…` live. 1.244 Tests bestanden. Sicherungen vor und nach dem Neustart per Prüfsumme bestätigt, vorherigen Spielstand isoliert geladen und geprüfte Felder verglichen. Dienste, geänderte Dateien, HTTPS, WebSocket, beide Sprachen, Handbücher und Startseiten geprüft. Abschließender OpenTofu-Plan leer.

### Tiersteuerung und Chat · 1.3.22

Am **26. Dezember 2026** ging **1.3.22** aus [564b366](https://github.com/lweberru/eichenwacht/commit/564b366fd714b7c0e9548d52b5ac5c1dc2a2e0db) mit Build `f50b669f48b2…` live. 1.234 Tests bestanden. In WebKit und Chromium mit simuliertem Tastaturbereich und verschobenem Bildausschnitt Kanalauswahl, Entwürfe und Versand geprüft. Im gemeldeten Querformat endete das Fenster bei 348 von 358 sichtbaren Pixeln. In der Testwelt auch mit versetztem Steuerkreis geritten und den Begleiter gerufen und eingestallt. Die Prüfung mit echter iPad-Bildschirmtastatur bleibt offen.

Sicherungen vor und nach dem Neustart per Prüfsumme bestätigt und den vorherigen Spielstand isoliert geladen. Der Vergleich der geprüften Spielstandsfelder einschließlich Rollen, Inventar, Fähigkeiten, Favoriten und Karten nach dem Neustart war erfolgreich. Dienste, HTTPS, WebSocket, geänderte Clientdateien und Hilfetexte auf Deutsch und Englisch geprüft. Anschließender OpenTofu-Plan ohne Änderungen.

### Kompakte Oberfläche und Chat · 1.3.21

Am **26. Dezember 2026** ging **1.3.21** aus [a30a59c](https://github.com/lweberru/eichenwacht/commit/a30a59c976862e21974caf1b267951abd79bf162) mit Build `e7e785a064ca…` live. Alle 1.231 Tests bestanden. In isolierten Welten die Bedienung mit Touch in Chromium und WebKit bei fünf Fenstergrößen geprüft, außerdem Maus und Tastatur in Chromium. Die Bildschirmtastatur am echten iPad und das Verhalten bei Mehrfingergesten im Kampf sind noch offen.

Sicherungen vor und nach dem Neustart per Prüfsumme geprüft und den vorherigen Spielstand isoliert geladen. Der Vergleich der geprüften Spielstandsfelder einschließlich Rollen, Inventar, Fähigkeiten, Favoriten und Karten nach dem Neustart war erfolgreich. Die Dienste, HTTPS, WebSocket, geänderten Clientdateien und die deutschen und englischen Hilfetexte sind geprüft. Der abschließende OpenTofu-Plan war leer.

### Lagerfeuer und Minikarte · 1.3.20

Am **25. Dezember 2026** ging **1.3.20** aus [4643825](https://github.com/lweberru/eichenwacht/commit/4643825c5563384647b06e98b1443b7ea9b424f0) mit Build `363f5f8ec193…` live. 1.226 Tests und Handbuchprüfung bestanden. Lagerfeuer, Doppeltipp und Schlafen in Chromium (DE und EN) und WebKit (DE) per Touch geprüft. Das lange Ziel im Sanktum der Sterne war auf 1.280, 1.024 und 690 Pixel Breite vollständig lesbar. Die Karte blieb im Hoch- und Querformat mit gespeicherter Leiste erreichbar. In WebKit wurden Fokus, Sichtbarkeit und Seitenrückkehr simuliert. Der Test auf einem echten iPad Air bleibt offen.

Sicherungen vor und nach dem Neustart per Prüfsumme geprüft und den alten Stand isoliert geladen. Die einzige Inventardifferenz im laufenden Spiel passt vollständig zu den geänderten Zauberabklingzeiten und einem weiteren Lebensstrom bei zwei Heilübungen. Spiel, Webserver und Sicherungstimer aktiv. HTTPS und WebSocket melden denselben Build, Handbuch in beiden Sprachen geprüft, abschließender OpenTofu-Plan ohne Änderungen.

### Startpfad und Sitzplätze · 1.3.19

Am **25. Dezember 2026** ging **1.3.19** aus [ece138a](https://github.com/lweberru/eichenwacht/commit/ece138af6ffd7a0b2a59225d0fe957d4ab09b4c6) mit Build `13bf2addc909…` live. Bis zum Abschluss oder Abbruch des Startpfads pausieren die anderen Aufträge. Aufstehen führt vom Sitzplatz in den freien Gang.

1.224 Tests und Handbuchprüfung bestanden. Die Wege aller 105 Spielerplätze wurden für beide Arten des Aufstehens bis zur Tür durchlaufen. Alle 72 Zellentore und der Schutz vor Dietrichverbrauch an der Rettungszelle im Startpfad sind geprüft. Zusatzprüfungen in allen sieben Ratssälen und mit einem Wirtshaushinweis. Chromium mit Touchsimulation auf Deutsch und Englisch für Mira, Karte, Abbruch und Fortsetzung. In Lichtfurt an Tisch fünf per Touch aufgestanden und per Tastatur losgelaufen. Einen echten iPad-Test mit Stick gibt es noch nicht.

Sicherungen vor und nach dem Neustart mit Prüfsumme geprüft. Im isolierten Spielstand stimmte die Verfügbarkeit der Aufträge für alle Figuren mit der aktuellen Übung überein. Nach Neustart wurden Konten, Figuren, Aufträge und Startpfad abgeglichen. Spielserver, Webserver und Sicherungstimer aktiv. HTTPS, WebSocket, 15 geänderte Clientdateien und beide Handbuchfassungen geprüft. Abschließender OpenTofu-Plan ohne Änderungen.

### Eigene Figuren und Konto löschen · 1.3.18

Am **25. Dezember 2026** ging **1.3.18** aus [c9f4c63](https://github.com/lweberru/eichenwacht/commit/c9f4c6311fb8c58a2763ba768d031ab019dd3c36) mit Build `0dacdb68228f…` live. Die Figurenauswahl bietet getrennte Löschwege für eigene Figuren und das ganze Konto.

1.220 Tests bestanden. In der isolierten Testwelt wurden beide Wege mit Chromium auf Deutsch per Touchsimulation und auf Englisch per Maus geprüft, einschließlich Abbruch, falscher Eingaben und Konten ohne Figuren. Auf einem echten iPad Air steht der Test noch aus.

Die Sicherungen vor und nach dem Neustart wurden per Prüfsumme bestätigt. Der Abgleich von Konten, Figuren und Spielfortschritt war erfolgreich. Spiel, Webserver und Sicherungstimer sind aktiv. HTTPS, WebSocket, die fünf geänderten Clientdateien und die Hinweise in Handbuch und Datenschutz auf Deutsch und Englisch wurden geprüft. Der abschließende OpenTofu-Plan zeigte keine Änderungen. Keine Löschtests in der Live-Welt.

### Startpfad · 1.3.17

Am **25. Dezember 2026** ging **1.3.17** aus [f388ba8](https://github.com/lweberru/eichenwacht/commit/f388ba8c11e9c1622491e2363c3ded92bb4645dc) mit Build `09be8568e3a7…` live. Der Startpfad umfasst 18 freiwillige Übungen. Auch das normale Auftragsangebot über Miras Sprechtaste zählt. Die Anleitung ist im Auftragsbuch unter Startpfad erreichbar.

1.218 Tests und Handbuchprüfung bestanden. Der zusätzliche Test für die direkte Interaktion mit Mira, Wirtshaus und Poststation lief anschließend in der Startpfad-Suite. Chromium mit Touchsimulation auf Deutsch und Englisch geprüft. Beim schnellen Tippen blieb einmal die Dietrichübung offen. Bei der Wiederholung und im gezielten Test mit 150 ms Abstand wurden beide Rezepte erfolgreich hergestellt. Beim Praxistest auf dem iPad Air auf diesen Wechsel achten.

Sicherungen vor und nach dem Update mit Prüfsumme geprüft. Der bestehende Spielstand wurde isoliert geladen und nach Neustart einschließlich Einführungsfortschritt verglichen. Dienste, HTTPS, WebSocket, acht geänderte Clientdateien und beide Handbücher geprüft. Der abschließende OpenTofu-Plan war leer.

### Homepage und Spielton · 1.3.16

Am **25. Dezember 2026** ging **1.3.16** aus [d8ae6b0](https://github.com/lweberru/eichenwacht/commit/d8ae6b0ee7cd24c41c5d203845a3e2193d85bf46) mit überarbeiteter Homepage, durchsuchbarem Handbuch, neuen Übungsansichten, Klang für 24 Spezialangriffe und englischen Aktionsbeschriftungen live. HTTPS und WebSocket bestätigten Build `e4113abf67a9…`.

1.215 Tests und Handbuchprüfung bestanden. Weltsicherung mit Prüfsumme geprüft und isoliert geladen. Die einzige Inventardifferenz entsprach vollständig den Kosten eines inzwischen abgeschlossenen Questschritts. Die übrigen geprüften Felder und Karten blieben erhalten. Mount, Dienste und Sicherungszeitplan aktiv. Abschließender OpenTofu-Plan ohne Änderungen. 40 Clientressourcen, beide Sprachfassungen und Audiostreaming geprüft. Öffentlicher Touchtest in Chromium von der Handbuchsuche zur Hörprobe der Eisblüte sowie vom Vergleich zum Rundgang durch Dornhafen bestanden.

### Sieben Gaststätten · 1.3.15

Am **25. Dezember 2026** ging **1.3.15** aus [147904c](https://github.com/lweberru/eichenwacht/commit/147904c9c60dc6848d778bf523feded43f764445) mit allen sieben Gaststätten im Spiel und im [Rundgang](https://eichenwacht.klue.de/hirsch.html) live. Die Ortschaft ist oben links wählbar. Das [Konzept](WIRTSHAEUSER.md) hält W06 und W07 fest.

1.211 Tests und Handbuchprüfung bestanden. Die Weltsicherung vor dem Neustart wurde per Prüfsumme geprüft und isoliert geladen. Nach dem Neustart wurden die Spielstände und erkundeten Felder verglichen. HTTPS und WebSocket meldeten Build `641ca3bbdcf3`. Spiel, Webserver und Sicherungstimer waren aktiv. Die Kontrolle per OpenTofu ergab keine offenen Änderungen.

### Lichtfurt · 1.3.14

Am **25. Dezember 2026** ging **1.3.14** aus [362a3ce](https://github.com/lweberru/eichenwacht/commit/362a3ce49839c715d550461a309fd2c858320f4a) mit W05b für den [Stillen Hirsch](https://eichenwacht.klue.de/hirsch.html) live. Geändert wurden Materialien, Licht, Schatten, Mimik und einzelne Posen im Rundgang. Die Abnahme auf dem iPad Air steht vor dem Ausbau weiterer Orte an. Die Gaststuben im Spiel sind unverändert.

Alle 1.209 Tests und die Handbuchprüfung bestanden. Die Weltsicherung vor dem Neustart wurde per Prüfsumme geprüft und isoliert geladen. Die anschließende Kontrolle der Spielstände und erkundeten Felder war erfolgreich. HTTPS und WebSocket bestätigten Build `018c396dd572…`. Alle 20 geänderten Clientdateien entsprachen dem lokalen Stand. Der abschließende OpenTofu-Plan zeigte keine Änderungen. Die öffentliche Vorschau wurde mit Musik in Chromium geprüft.

### Erste begehbare Vorschau · 1.3.13

Am **25. Dezember 2026** ging **1.3.13** aus [129fbad](https://github.com/lweberru/eichenwacht/commit/129fbad34713caad2ae01010e7f5b15fc538adb9) mit dem eigenständigen [Rundgang durch den Stillen Hirsch](https://eichenwacht.klue.de/hirsch.html) live. Die bisherige Gaststube im Spiel ist weiterhin aktiv. Alle 1.207 Tests einschließlich Handbuchprüfung bestanden. W01 bis W05 sind im [Konzept](WIRTSHAEUSER.md) dokumentiert. Die Geräteabnahme auf dem iPad Air steht aus.

Die Weltsicherung vor dem Neustart wurde per Prüfsumme geprüft und isoliert geladen. Danach waren die geprüften Spielstände und erkundeten Felder erhalten. HTTPS und WebSocket bestätigten Build `d8ee4471030a…`. Alle 14 geänderten Clientdateien entsprachen dem lokalen Stand. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Weltbossmusik · 1.3.12

Am **25. Dezember 2026** ging **1.3.12** aus [ef887bf](https://github.com/lweberru/eichenwacht/commit/ef887bff6a6be6e84bd4f018b520710950a52708) mit eigener vierstufiger Musik und Siegesstücken für alle acht Weltbosse live. Alle 1.204 Tests einschließlich Handbuchprüfung bestanden. Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) ist die Auswahl unter **Weltboss** auf Deutsch und Englisch verfügbar. Der Hörtest auf einem echten iPad Air steht noch aus.

Die Weltsicherung wurde vor dem Neustart mit Prüfsumme geprüft und isoliert geladen. Danach waren die geprüften Spielstände und erkundeten Felder erhalten. HTTPS und WebSocket bestätigten Build `d1aa62b78c4c…`. Alle 35 neuen MP3s und die geänderten Skript- und Stildateien stimmten mit der lokalen Fassung überein. Hörraum, mobile Darstellung und Wiedergabe in Chromium und WebKit geprüft. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Regionale Kampfmusik · 1.3.11

Am **25. Dezember 2026** ging **1.3.11** aus [99c44f1](https://github.com/lweberru/eichenwacht/commit/99c44f11294030d7dde956a2b689febec09d8925) mit sechs neuen Orchesteraufnahmen für Kämpfe live. Alle 1.201 Tests einschließlich Handbuchprüfung bestanden. Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) ist der Bereich **Kampf** auf Deutsch und Englisch verfügbar. Der Hörtest auf einem echten iPad Air steht noch aus.

Die Weltsicherung wurde vor dem Neustart mit Prüfsumme geprüft und isoliert geladen. Danach waren die geprüften Spielstände und erkundeten Felder erhalten. HTTPS und WebSocket bestätigten Build `864202e01c8e…`. Alle sechs neuen MP3s und die geänderten Skript- und Stildateien stimmten mit der lokalen Fassung überein. Hörraum, mobile Darstellung und Wiedergabe in Chromium und WebKit geprüft. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Bewegungsgeräusche und Leistungsanzeige · 1.3.10

Am **25. Dezember 2026** ging **1.3.10** aus [29ccaae](https://github.com/lweberru/eichenwacht/commit/29ccaae76f4d6acccdc1a76d9ed2cb54bb1c6d7f) mit sanfteren, abschaltbaren Bewegungsgeräuschen und erweiterter Leistungsanzeige live. 1.197 Tests einschließlich Handbuchprüfung bestanden. Die neue Einstellung unter **O → Ton & Stimme → Schritte & Hufe** gilt jeweils für diesen Browser. Die [Geräteprüfung](AUDIO.md) und die Auswertung eines natürlichen Aussetzers mit den neuen Messwerten stehen noch aus.

Die Weltsicherung wurde über die Prüfsumme geprüft und isoliert geladen. Nach dem Neustart waren die geprüften Spielstände und erkundeten Felder erhalten. HTTPS und WebSocket bestätigten Build `ea79f299f70c…`. Deutsche und englische Seiten, Handbuch, Leistungslink, die acht geänderten Skript- und Stildateien und Teilabrufe der Effekte geprüft. Der [Hörraum](https://eichenwacht.klue.de/#hoerraum) lief per Touch in Chromium und WebKit. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Ortsmusik und Raumklang · 1.3.9

Am **25. Dezember 2026** ging **1.3.9** aus [58bbc2b](https://github.com/lweberru/eichenwacht/commit/58bbc2bdbff1b5331cedb9213a41b38a9a036a94) live. 1.3.8 war der Zwischenstand auf GitHub. Die sechs Themen für die Erkundung und der Raumklang gingen gemeinsam online. Der neue Raumklang ist standardmäßig aktiv. Die A/B-Hörprobe wurde abgenommen. 1.191 Tests einschließlich Handbuchprüfung bestanden.

Private Weltsicherung mit Prüfsumme geprüft und isoliert geladen. Nach dem Update waren die geprüften Spielstände und erkundeten Felder erhalten. HTTPS und WebSocket bestätigten Build `4817202eae15…`. Deutsche und englische Seiten, Audiodateien, Teilabruf, Handbuch und Leistungsanzeige geprüft. Der [Hörraum](https://eichenwacht.klue.de/#hoerraum) lief auch per Touch in Chromium und WebKit. Der abschließende OpenTofu-Plan zeigte keine Änderungen. Vor dem nächsten Release den freien Platz für die Installation prüfen und ausreichend Reserve für ein Rollback einplanen.

### Hörraum und Wurzelkönig · 1.3.7

Am **25. Dezember 2026** ging **1.3.7** aus [be34280](https://github.com/lweberru/eichenwacht/commit/be342801b31160167a249b79bea67ac92feb88ee) live. [Hörraum](https://eichenwacht.klue.de/#hoerraum), Titelmusik mit Weiterschalten und dynamische Bossmusik für den Wurzelkönig. 1.182 Tests im regulären Projektlauf bestanden. Die neue Geräuschbibliothek ist zunächst eine Hörprobe.

Private Sicherung samt Prüfsumme und isoliertem Laden geprüft. Nach dem Neustart stimmten die geprüften Figuren, Rollen, Ausrüstung, Fähigkeiten, Favoriten und Aufträge überein. Alle vorher bekannten Kartenfelder blieben erhalten. Während der Übertragung wurden zusätzliche Felder erkundet. HTTPS und WebSocket bestätigten Build `ea06b1e9e1a3…`. 29 Clientdateien, deutsche und englische Homepage, Handbuch, Diagnose und MP3-Teilabruf geprüft. Touchtest des veröffentlichten Hörraums in Chromium und WebKit bestanden. Dienste aktiv, abschließender OpenTofu-Plan ohne Änderungen.

### Die sieben Schänken · 1.3.6

Am **25. Dezember 2026** ging **1.3.6** aus [96970b7](https://github.com/lweberru/eichenwacht/commit/96970b7419eb2b3cacb2a228a8daa1865263bb42) live. Vier exklusive Lieder pro Wirtshaus mit CHiAKi, 68:48 Minuten je Sprache. 1.176 automatisierte Tests bestanden. Private Sicherung mit Prüfsumme und isoliertem Laden geprüft. Spielstände nach dem Neustart verglichen. 119 Dateien einschließlich aller 56 Aufnahmen und ihrer Zeitmarken stimmten bytegenau überein. HTTPS und WebSocket bestätigten Build `1bf9fadecfad…`, Dienste aktiv, abschließender OpenTofu-Plan ohne Änderungen.

### Ortseingänge und Tablet-Bedienung · 1.3.5

Am **25. Dezember 2026** ging **1.3.5** aus [83d67dd](https://github.com/lweberru/eichenwacht/commit/83d67dd30a488160dc6441f955680f2035434c5b) live. Die Poststraße führt in Falkenfels und Frostwacht durch die Tore. Bäckerei und Wirtshaus in Falkenfels säumen die Zufahrt. Alle 18.938 bisherigen Weltobjekte behielten ihre Kennungen. Beide Fahrtrichtungen und die freie Durchfahrt in beiden Modellvarianten sind getestet. Der Vergleich der Ortskerne mit ihren Außenvierteln zeigt unverändert viele Wohnhäuser je Ort.

Alle 1.171 Tests bestanden. Chromium prüfte beide Einfahrten in 3D und mit simulierten Touch-Eingaben 18 Tablet-Konfigurationen, die Feuerwand in Blickrichtung bei gehaltener Umschalttaste und Schlafen am eigenen Feuer bis zur Figurenauswahl. Auf dem echten iPad stehen diese Tests noch aus.

Die private Sicherung wurde per Prüfsumme geprüft und isoliert geladen. Beim Neustart stimmten die geprüften Spielstände einschließlich Fähigkeiten, Favoriten, Schnellplätzen und Aufträgen überein. HTTPS und WebSocket meldeten Build `358bd3675419…`. 22 Clientdateien, Spielseite mit Diagnose und Handbuch auf Deutsch und Englisch geprüft. Der abschließende OpenTofu-Plan zeigte keine weiteren Änderungen.

### Gemeinsames Buch · 1.3.4

Am **25. Dezember 2026** ging **1.3.4** aus [f610b26](https://github.com/lweberru/eichenwacht/commit/f610b260a32fbabd4ac71c2352990b49abf918aa) mit gemeinsamer Buchansicht und 16 frei verteilbaren Favoriten pro Schule live. Alle 1.165 Tests bestanden. Chromium mit Touch-Eingaben prüfte auf Deutsch und Englisch die drei Bücher, den Tausch bei voller Leiste, sieben Kampfzauber, freie Gruppierung, Waffenwechsel und die Bodenzielwahl. Zusätzlich wurden Goldzahlung, Schriftrollen, Kriegerlehrbuch und Unterricht geprüft. Ein Test auf einem echten iPad steht noch aus.

Die private Sicherung wurde per Prüfsumme geprüft und isoliert geladen. Beim Neustart stimmten unter anderem die geprüften Figuren, erlernten Fähigkeiten, gespeicherten Favoriten, Schnellplätze, Gegenstände und Aufträge überein. Vor und nach dem Neustart enthielten die Leisten der Spielerfiguren nur erlernte Fähigkeiten der jeweiligen Schule und höchstens 16 Einträge. HTTPS und WebSocket meldeten Build `4814dbeefa2d…`. 13 Clientdateien, Spielseite mit Diagnose und Handbuch auf Deutsch und Englisch wurden live geprüft. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Favoriten · 1.3.3

Am **24. Dezember 2026** ging **1.3.3** aus [e5900ed](https://github.com/lweberru/eichenwacht/commit/e5900ed59106b73f502003a3ab9a42cde06d6baa) mit gleichmäßig verteilten Favoriten und direktem Tausch im Buch live. Alle 1.163 Tests bestanden. Chromium mit Touch-Eingaben prüfte für beide Schulen den Tausch bei voller Leiste, das Wiederbefüllen einer leeren Gruppe über + und das Zurücksetzen. Die Prüfung auf einem echten iPad steht noch aus.

Die private Sicherung wurde per Prüfsumme geprüft und isoliert geladen. Beim Neustart stimmten unter anderem die geprüften Figuren, erlernten Fähigkeiten, gespeicherten Favoriten, Schnellplätze, Gegenstände und Aufträge überein. HTTPS und WebSocket meldeten Build `6c575abf066a…`. Sechs Clientdateien, Spielseite mit Diagnose und Handbuch auf Deutsch und Englisch wurden live geprüft. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Kampfbuch und Dungeonwege · 1.3.2

Am **24. Dezember 2026** ging **1.3.2** aus [9a9ddb1](https://github.com/lweberru/eichenwacht/commit/9a9ddb16666ebaca1801ea25bfbad87bad224dbb) mit einem gemeinsamen Kampfbuch, direkter Bedienung und begehbaren Übergängen zwischen angrenzenden Räumen live. Alle 1.158 Tests bestanden. In Chromium mit Touch-Eingaben wurden unter anderem alle drei Schulen, Bodenziele, Angriff und Willenskraft bei gedrücktem Joystick, Lehrbücher und Unterricht geprüft. Der Weg bei X 520 / Z 12 war in beiden Richtungen frei. Auf einem echten iPad stehen diese Tests noch aus.

Die private Sicherung wurde per Prüfsumme geprüft und isoliert geladen. Beim Neustart stimmten die geprüften Konten, Figuren, Fähigkeiten, Schnellplätze, Gegenstände, Aufträge, Siegel, Atlanten und Monsterpositionen überein. HTTPS und WebSocket meldeten Build `e830b65728ff…`. Zehn Clientdateien, Spielseite mit Diagnose und Handbuch auf Deutsch und Englisch wurden live geprüft. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Verlieszellen · 1.3.1

Am **24. Dezember 2026** ging **1.3.1** aus [722f4e1](https://github.com/lweberru/eichenwacht/commit/722f4e154eaab1155c2928e33615ffffc7bf8aa3) mit 72 begehbaren Verlieszellen und neun Rettungsaufträgen live. 1.155 Tests bestanden. In Chromium wurde der Weg vom Aushang zur Truhe und zur Rettung geprüft. In allen 45 möglichen regulären Hinterhalten gelangte mindestens eine Wache bis zur Figur. Der Test auf einem echten iPad steht noch aus.

Die private Sicherung wurde per Prüfsumme geprüft und isoliert geladen. Die kontrollierten Konten, Figuren, Gegenstände, Aufträge, Siegel, Atlanten und Monsterpositionen stimmten beim Neustart überein. HTTPS und WebSocket meldeten Build `31ce9dad6065…`. 14 geänderte Clientskripte, Spielseite mit Diagnose und Handbuch auf Deutsch und Englisch wurden live geprüft. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Dungeons · 1.3.0

Am **24. Dezember 2026** wurde **1.3.0** aus [574d877](https://github.com/lweberru/eichenwacht/commit/574d87774cec42e50cce30d94fae7365b532560c) veröffentlicht. Alle **1.152 Tests** und die Handbuchprüfung sind bestanden. Die vier Eingänge und Innenräume wurden mit Testfigur und Gegnern in einer isolierten Chromium-Sitzung geprüft. Leistung auf dem iPad und Schwierigkeit der neuen Gegnergruppen bleiben offen für die Praxisprüfung.

Sicherung mit Prüfsumme, isoliertes Laden und Vergleich beim Neustart waren erfolgreich. Die geprüften Figuren, Siegel, Atlanten und vorhandenen Monstergruppen wurden übernommen. Genau 159 neue Positionen kamen hinzu. HTTPS und WebSocket meldeten Build `425ecb0301bd…`. Alle 14 geänderten Clientdateien entsprachen dem getesteten Stand. Beide Handbücher und die Spielseite mit Diagnose waren erreichbar. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Kampfkünste ohne Ziel

Am **24. Dezember 2026** wurde **1.2.1** aus [7809b61](https://github.com/lweberru/eichenwacht/commit/7809b6192cfcbfc62c6089023ab95bf606f2adfa) veröffentlicht. Alle **1.149 Tests** und die Handbuchprüfung sind bestanden. Die lokale Browserprobe mit simuliertem Touch und Tastatur umfasste N01 und N08 im Buch, F01 in der Leiste und F12 über die Tastatur. Der Gerätetest auf dem iPad steht aus.

Die private Sicherung wurde per Prüfsumme geprüft und isoliert geladen. Nach dem Neustart stimmten die geprüften Konten, Figuren, Bücher, Vorräte, Bossmarken und Gilden mit dem letzten Speicherstand überein. HTTPS und WebSocket meldeten Build `5ece8c63eba3…`. Die vier geänderten Clientdateien, die Spielseite mit Diagnose und beide Handbücher wurden live geprüft. Der abschließende OpenTofu-Plan zeigte keine Änderungen.

### Veröffentlichung der Kampfbücher

Am **24. Dezember 2026** wurde **1.2.0** aus [6564052](https://github.com/lweberru/eichenwacht/commit/6564052b2481c3b4aa291807ec3f29bf4a5ff082) veröffentlicht. Alle **1.096 Tests** und die Handbuchprüfung sind bestanden. Die Spielwelt wurde vor dem Update privat gesichert, die Prüfsumme verglichen und die Übernahme im Speicher mit aktiven Kampfkünsten geprüft. OpenTofu ersetzte nur die Spielversion und ihre Aktivierung. Der anschließende Plan war leer.

HTTPS und WebSocket meldeten denselben Build `4920941750a9…`. 41 geänderte Skripte und Stylesheets entsprachen dem getesteten Stand. Die Spielseite mit Leistungsdiagnose und die Anleitungen auf Deutsch und Englisch waren erreichbar. Datenvolume, Spielserver, Webserver und Sicherungstimer waren aktiv. Die letzte Speicherung beim Neustart und der anschließende Spielstand stimmten bei bestehenden Konten, Rollen, Figuren und Gilden sowie Werten, Zauberbüchern, Ausrüstung, Inventaren, Bank, Aufträgen und erkundeten Karten der menschlichen Figuren überein. Persönliche Vorräte, Einstiegsfähigkeiten und Markenstand wurden geprüft. Es wurde keine Beta-Stufe vergeben.

**Nächste Schritte.** In der [Figurenverwaltung](../README.md#figuren-bearbeiten-und-teleportieren) eine Testfigur auswählen und bewusst Beta 50 oder 75 bestätigen. Nachtzahn mit vier Spielern und die Warnung auf dem iPad Air prüfen. Die simulierten Tests ersetzen diese Praxisprobe nicht.

### Vorherige Veröffentlichung

Am **23. Dezember 2026** wurde **1.1.9** aus [70d0702](https://github.com/lweberru/eichenwacht/commit/70d070275a4e35de7558c2cc35730ede43a23dc9) veröffentlicht. Alle **703 Tests** und die Handbuchprüfung sind bestanden. Die Spielwelt wurde unmittelbar vor dem Update privat gesichert. Prüfsumme und Probeladen mit der neuen Version waren erfolgreich. OpenTofu ersetzte nur die beiden Release-Schritte. Der anschließende Plan war leer.

HTTPS und WebSocket meldeten denselben Build `c1678aa198da…`. Alle fünf geänderten Clientdateien entsprachen dem getesteten Stand. Datenvolume, Dienste und Sicherungszeitplan waren aktiv. Der Vergleich des letzten Speicherstands beim Neustart mit der laufenden Spielwelt bestätigte die bestehenden Konten, Figuren, Rechte und Gilden sowie Inventare, Ausrüstung, Bank, Fähigkeiten, Auftragsfortschritt und Karten der menschlichen Spielfiguren.

**Prüfung von 1.1.9.** Die 7.586 Bäume haben eine mittlere Höhe von 14,71 Spielmetern (Median). Die zehn benannten Wälder enthalten je zwei alte Bäume. Chromium zeigte in einer isolierten Welt Lichtfurt, Königsforst, Frostforst und Bernsteinwald bei Kameraneigungen zwischen 12° und 45°. Die Prüfung auf dem iPad Air im dichten Wald steht noch aus.

**Prüfung von 1.1.6 und 1.1.7.** In Chromium mit simuliertem Touch und einer isolierten Welt erschienen der Fortschrittsbalken beim Rotfuchs und nach fünf Sekunden die Entscheidung. Die Aufnahme per Antippen gelang. Bei gehaltenem Steuerknüppel kamen mit 7, 10 und 13 Pixeln Bewegung auf der Zauberrune je ein Tipp an, bei 28 Pixeln keiner. Einzelner Touch, Maus und Tastatur lösten je einen Spruch aus. WebGL zeigte Brunnen, Tiere und höhere Eingänge in Goldhain und Lichtfurt. Bei sechs Bewohnern und Wachen blieb die Verschiebung des Standfußes beim geraden Gehen unter sechs Millimetern in Laufrichtung. Auf einem echten iPad Air stehen die Prüfungen im Sprint und in engen Gassen noch aus.

**Prüfung von 1.1.5.** Im Chromium-Test mit simuliertem Touch und fünf Wölfen, Feuerwand, Frostfeld und Wirbelsturm in einem dichten Erzgebiet ergaben sich bei Schattenaktualisierungen 113–123 statt 375–382 Zeichenaufrufe. Die Geometrie blieb bei rund 1,74 Millionen Dreiecken. Die isolierten Vorher-nachher-Vergleiche für Erz und Wald zeigten identische Dreieckszahlen mit und ohne Schatten. Lokale Koordinaten verringern Rundungsabweichungen an den Blättern. Fünf Vergleichsbilder der Zauber waren pixelgleich. In den 120 Folgebildern nach dem Aufbau aller sechs Felder auf Hoch sank die Zahl der direkten Geländeabfragen in `fieldFX.js` von 24.000 auf 9.368. Als das erste Feld endete, entfielen fünf Positionsuploads mit zusammen 37.500 Byte. Für das iPad Air bleibt der Vergleich der Bildpausen in Nordfrost auf Hoch offen. Die WebGL-Tests mit Software-Rendering liefern keine Messung der Bildrate auf dem Tablet.

**Prüfung von 1.1.4.** In einer isolierten Welt mit Chromium und WebGL blieben die Dreieckszahlen der acht nahen Wölfe, Orks und Knochenknechte pro Art unverändert. Bei 37 m außerhalb des Bildes entfielen für die acht Knochenknechte sämtliche Zeichenaufrufe. Ein Knochenknecht in 20 m Entfernung wechselte beim Anvisieren auf die vollständige Geometrie. Der Touch-Test prüfte den Diagnoseschalter in beiden Ausrichtungen und erfasste eine absichtliche Browserpause. Der Netzwerktest überschritt parallel zum Software-Rendering sein Zeitlimit. Im vollständigen Lauf ohne diese Zusatzlast bestand er mit unverändertem Zeitlimit. Zwei Aufnahmen auf dem iPad Air auf Hoch zeigten in der Firnküste 59 FPS und 118 Zeichenaufrufe sowie in Nordfrost bei vielen Eisenadern und überlappenden Zaubern 43,9 FPS und 293 Zeichenaufrufe. Die Kämpfe liefen laut Rückmeldung flüssig.

**Prüfung von 1.1.3.** Die neun Tests in `tests/pursuit.test.js` und 90 ergänzende Durchläufe auf gerader, freier Strecke liefen in isolierten Welten. Unter fortgesetztem Beschuss erreichte der Stufe-4-Wolf den normal laufenden Angreifer bei allen drei Fernwaffen. Ein Sprint nach dem letzten Schuss ermöglichte die Flucht vor einem Stufe-2-Wolf. Chromium bestätigte den orangefarbenen Warnring vor dem Antritt und sein Verschwinden danach. Für die weitere Abstimmung sind Rudel an Engstellen und Richtungswechsel im Gelände interessant.

**Prüfung von 1.1.2.** Chromium mit den ausgelieferten Dateien prüfte 28 Layoutfälle in sieben Fenstergrößen sowie fünf WebGL-Szenen mit Bewuchs und Vogelflug. In einer isolierten Spielwelt mit drei Teammitgliedern bei 1024 × 768 standen Team und Aufträge links bündig. Vier Routen über drei Seen führten um die Seeflächen. Bei einem erschöpften Schwimmer in der Seemitte konnte eine Seeschlange mit normalem Schaden die Flucht tödlich beenden. Im Regressionstest mit reduziertem Schaden schwamm die Figur bis zum Ufer weiter.

**Sprachprüfung.** Zwei lokale Chromium-Sitzungen in einer isolierten Welt prüften Chat, Originalanzeige und Flüstern. Die Prüfung umfasst auch die Sprachwahl für ein zweites Gerät, englische Adminbefehle und die Freigabe von 495 Sprecherzeilen aus beiden Kampagnen. Die Modelle Piper und Whisper wurden mit synthetischen Sprachproben geprüft. In Produktion wurden Anmeldung, Sprachwechsel, Neuladen und Handbuch mit Chromium bei 1024 und 1470 Pixeln geprüft. Zwei frei formulierte Testsätze wurden vom produktiven Sprachmodell in beiden Richtungen korrekt übersetzt. Die Sätze gingen an simulierte Empfänger außerhalb des Spielbetriebs.

**Gerätetests.** Für eine längere Runde auf einem echten iPad mit überlappenden Zaubern und mehreren Menschen im Wirtshaus liegt noch kein Messprotokoll vor.

**Prüfhinweise.** Zu 1.0.4 wurden alle 24 Körper in WebGL aus zwei Richtungen und die fünf Umhangfarben gerendert. In einer lokalen Spielwelt wurde eine Waldelfe in Lichtfurt per simuliertem Touch von Türkis auf Zinnober umgestellt. Die öffentliche [Völkeransicht](https://eichenwacht.klue.de/voelker.html) zeigte die neuen Farben auf Rüstung und Umhang. Farbwechsel und Zurücksetzen auf „Original“ wurden bei 1024 × 768 geprüft. Auf einem echten iPad ist eine Prüfung bei Nacht noch offen.

Bei 1.0.3 reproduzierte in Chromium mit WebGL ein langsamer Klick bei laufendem Kuno die Unterbrechung bei Alrik. Mit 1.0.3 funktionierten Unterricht, Lernen der Frostlanze und das Öffnen des Gesprächs per simuliertem Touch. Auch Adelheids erster Auftrag einschließlich Abgabe und das Hinsetzen und Aufstehen im Park liefen durch. Die öffentliche [Ortsgalerie](https://eichenwacht.klue.de/ortschaften.html#shop-council) zeigte 78 Ansichten zur Auswahl. Ratssaal, Rathaus und Park wurden bei 1024 × 768 geladen. Die Zuordnung der Stimmen wurde automatisiert geprüft. Eine Hörprobe aller sieben Stimmen und ein reales iPad bleiben offen.

Bei 1.0.2 wurde der folgende Wegtest eingeführt. Der Wegtest prüft alle 172 Wohnhäuser und 62 Betriebe vom jeweiligen Markt oder Hafen aus. Zusätzlich sind die Portalrückwege, die acht Patrouillen, die elf Spazierwege, die 22 Schutzpunkte und die 24 Fahrtrichtungen geprüft. In einer isolierten Welt lief Chromium mit WebGL bei Tag und Nacht. Öffentlich wurden Lichtfurt, Schlosspark und Rathaus in der Galerie mit simuliertem Touchgerät bei 1024 × 768 geprüft. Bei Änderungen am Markt sind die Farben der Händler und die Laufwege zu prüfen. Der Server behält alte Positionen bei, sofern die neue Bebauung sie frei lässt.

Bei 1.0.1 zeigte Chromium mit WebGL die Kampfvorschau aus beiden Perspektiven. Auf der öffentlichen Seite wurden der Windwirbel, der Wechsel der Kamera und die Salve mit simuliertem Touch geprüft. Zwei isolierte Browser öffneten die Hauptgeschichten und prüften den Gerätewechsel mit Abbruch, Bestätigung und Weiterspielen nach dem Schließen des ersten Fensters. Die frühere Prüfung der 96 Wege durch die zweite Geschichte nutzt simulierte Wege und Siege. Für Sprachausgabe verwenden die Tests eine Teststimme.

## Was zuletzt geändert wurde

- **1.1.9** legt die Kronenmaße und die Auswahl der alten Bäume in `client/treeGrowth.js` fest. Die Darstellung verwendet die vorhandenen Objekt-IDs. In `client/woodland.js` teilen sich gleichartige Bäume die Geometrie, auch bei den alten Varianten. Kamera, Wind, Fällen und Brand berücksichtigen die Größe. Die Spielregeln für Holz bleiben gleich.
- **1.1.8** passt die Eingänge der Orklager, Bastionen und weiterer Bauwerke über `client/facades.js` und `client/realisticWorld.js` an. Die Vorderwände der Hütten folgen der jeweiligen Standfläche. `tests/landmarks.test.js` prüft die Lage der Hütten und der Mühlenachse.
- **1.1.7** führt einen fünfsekündigen Zähmversuch in `server/taming.js` ein. Die Sitzung hält das Tier nur bis zum Abbruch oder zur Entscheidung fest. Futter wird beim Start bezahlt, zwei Übungen gibt es beim Abschluss. Die gemeinsame Chance aus `client/taming.js` gilt für Bestiarium, Handbuch und Server. Nach Erfolg bleiben 20 Sekunden zur Aufnahme.
- **1.1.6** passt die Erdgeschosse in `client/facades.js` unabhängig von der Grundstücksbreite an und zeichnet gleiche Holztüren gemeinsam. Fensterlicht und Dachfarben verwenden die ursprünglichen Modellkoordinaten. `client/royalFountain.js` bewegt das Wasser des Kronenbrunnens. Die rein örtlich gezeichneten Tiere haben keine Spielaktionen. Bei langsamen Bewohnern bestimmen Wegstrecke und Wiedergabezeit die Schritte.
- **1.1.6** setzt Lebensstrom bei erneutem Wirken auf 20 Sekunden zurück. Ein Effekt pro Figur, 12 Mana, drei Sekunden Abklingzeit. Für bereite Zauber kann die Sitzung in den letzten 250 ms der gemeinsamen Aktionspause genau eine Eingabe behalten. Beim Auslösen gelten erneut alle normalen Prüfungen. Die Berührungsgrenze in `client/touch.js` und `client/kitDrag.js` ist für Zaubersymbole aufeinander abgestimmt.
- **1.1.5** gruppiert Eisenadern, Baumstämme und Kronen in `client/resourceInstances.js`. Die Kamera und die Sonne erhalten eigene Sichtprüfungen. Für die Schattenliste setzen `onBeforeShadow` und `onAfterShadow` die Instanzzahl nur während der Schattenberechnung. Nach einem Wechsel der Grafikbibliothek beide Durchläufe im Browser vergleichen. Durchsichtige und fallende Bäume bleiben Einzelobjekte. `client/fieldFX.js` verwendet die Bodenpunkte laufender Zauber erneut und behält die Zeichenreihenfolge beim Auslaufen benachbarter Felder bei. Die zugehörigen Tests heißen `tests/resourceInstances.test.js` und `tests/fieldPerf.test.js`.
- **1.1.4** ergänzt Entfernungsstufen in `client/creatureDetail.js`, `client/meadowLod.js` und `client/undergrowth.js`. Die optionalen Dateien unter `client/art/lod/` enthalten pro Körper eine Dreiecksliste, die auf die unveränderten Punkte des jeweiligen Modells verweist. Bei Modellwechseln die Zuordnung mit `tests/creatureDetail.test.js` prüfen. Im Nahbereich bleiben Modelle, Bewuchs, Animationen und Renderauflösung erhalten. `client/performanceMeter.js` und `server/diagnostics.js` messen nur nach Aktivierung über [den Messlink](https://eichenwacht.klue.de/spielen?leistung=1) oder die Grafikeinstellungen. Die Steuerung der Jagd aus 1.1.3 bleibt unverändert.

- **1.1.3** ergänzt die Verfolgung nach direkten Treffern. `server/pursuit.js` verwaltet Angreifer und Zielpriorität. `server/chase.js` regelt Tempo, kurze Suche bei Sichtverlust und Rückweg. `server/game.js` hält die Rückkehr auch ohne nahe Spieler aktiv. `client/view.js` zeigt den Antritt unabhängig von Angriffen an. Die Zehn-Sekunden-Priorität bleibt von der kürzeren Beschleunigung getrennt. Schaden und Lebenspunkte bleiben unverändert.

- **1.1.2** verankert die Aufträge unter dem Team am linken Rand. Die Wegsuche um Seen und die Flucht ans Ufer liegen in `server/navigation.js`, die Priorität vor Angriff, Erschöpfung und Aktionssperren in `server/decisions.js`. Die neuen 3D-Pflanzen und Vögel werden im Client gezeichnet. Spielstände, Ressourcen und Kollisionen bleiben unverändert.

- **1.1.1** ergänzt die zweisprachige [Presseseite](https://eichenwacht.klue.de/medien) mit lokaler Wiedergabe, MP4-Downloads und Bildpaket. Aktualisiere bei neuen Filmen auch die Titelbilder, Sprachfassungen und den Kurztext im ZIP. Die Völkeransicht nutzt dieselben Frisuren und Körperformen wie das Spiel. Die [Postkutsche](https://eichenwacht.klue.de/ortschaften.html#coach) und private Schiffe folgen Strecke bzw. Wellengang. Prüfe bei Änderungen `tests/graphics.test.js`, `tests/homepage.test.js` und `node tools/studio/phase5.mjs`.

- **Spielvideos zu 1.1.0** vom 23. Dezember 2026 ersetzen die ältere Homepage-Aufnahme durch inszenierte Szenen aus dem aktuellen 3D-Client. Die sprachneutrale Vorschau liegt unter `client/art/vorschau.mp4` und `client/art/vorschau.webm` mit 1280 × 720, 24 Bildern pro Sekunde und Stereoton. Bei einem Austausch auch die Versionsparameter, die Videometadaten in `client/home.html`, die Übersetzung in `server/siteWords.js` und die Bereichstests aktualisieren. Die neuen Filme stehen ab 1.1.1 im Verzeichnis `client/presse`.

- **1.1.0** bringt Englisch in dieselbe Welt. [Deutsch](https://eichenwacht.klue.de/spielen?lang=de) und [English](https://eichenwacht.klue.de/spielen?lang=en) sind beim Anmelden, in der Figurenauswahl und unter **O → Spiel & Figur** umschaltbar. `server/accounts.js` setzt `lang` und `translateChat` bei Anmeldung, Geräteübernahme und Sitzungsfortsetzung. Der Server verwendet weiterhin die bestehenden Objekt-IDs.
- Für neue Spieltexte den deutschen Text und die englische Fassung in `client/english.js` gemeinsam pflegen. `client/i18n.js` setzt Textknoten und beschreibende Attribute um. Private Texte, Spielernamen und Chat bleiben davon ausgenommen. Texte der zweiten Hauptgeschichte gehören ausschließlich nach `server/english.js`. `server/language.js` lokalisiert nur die freigegebenen Abschnitte. Webseiten nutzen `server/siteWords.js`, `server/siteEnglish.js` und `server/pages.js`. Galeriebegriffe greifen über `client/galleryLanguage.js` auf die Spieltexte zurück.
- `server/translation.js` liefert nach der Empfängerprüfung häufige Zurufe lokal aus und nutzt sonst das konfigurierte Modell. Bei ausstehender Antwort werden Sichtbarkeit und Zugehörigkeit erneut geprüft. Gilden- und Flüsternachrichten nutzen keinen gemeinsamen Übersetzungscache. Zur Qualitätssicherung beide Richtungen mit privaten Testkonten prüfen. Die Tests stehen in `tests/language.test.js`, `tests/translation.test.js`, `tests/site_english.test.js` und `tests/voice_english.test.js`.

- **1.0.4** verstärkt die Akzentfarbe auf Kleidung, Rüstung und Umhang. [Vorher und nachher](Akzente-1.0.4.png) zeigt dieselbe Waldelfe in beiden Versionen. `client/avatarColors.js` zeichnet die Borten mit den Koordinaten der Grundpose. `client/realisticHero.js` verbindet Umhang und Körper mit derselben Farbwahl. `tests/avatar_colors.test.js` prüft die Farbmasken, getrennte Programme für Kleidung und Rüstung sowie den Wechsel der fünf Farbtöne. Keine Änderung des Spielstands nötig.

- **1.0.3** öffnet sieben Rathäuser mit eigenen Gesprächspartnern und insgesamt 14 [Ortsaufträgen](../HANDBUCH.md#rathäuser-und-ortsaufträge). Die Rathäuser stehen am Ende von `venues`, damit alle bisherigen Innenraumkoordinaten gleich bleiben. `p.council` speichert Auftrag und nächste Station je Ort. Die Parkbank ist nur für die Sitzung belegt. Gespeichert wird der freie Standplatz daneben. `client/tales.js` trennt die Richtungsangabe für bewegte Ziele von der Anzeige der Schaltflächen im Auftragsbuch. Das Online-Kurzhandbuch ist eine eigene HTML-Seite. Die neuen Ortslisten stehen im generierten Handbuch im Repository.

- **1.0.2** ergänzt [Gassen und Plätze](../README.md#gassen-und-plätze) in sieben Orten, elf Vierteln und vier Hafenbereichen. Bestehende Objekte behalten ihre Kennungen. Die Straßen und die Parkanlage entstehen nach der Weltgenerierung, vor dem Aufbau des räumlichen Index. Nach Änderungen an den Grundrissen mit `node tools/chart.mjs` und `npm run handbuch` Karte und Ortslisten aktualisieren. Die [Ortsgalerie](https://eichenwacht.klue.de/ortschaften.html#town0) zeigt Ausschnitte derselben 3D-Welt.

- **1.0.1** ergänzt [3D-Kampfeffekte](3D-AUSBAU.md#kampfeffekte-und-vorschau--101) für 25 Sprüche und 32 Waffenaktionen. `client/sorcery.js` verteilt Ereignisse an die Darstellung. Die zehn neuen Modelle lassen sich mit `node tools/studio/effects.mjs` reproduzieren. `client/questTracker.js` zeigt Hauptgeschichte I und nach dem Finale II einschließlich noch offener Geschenke. `server/accounts.js` bindet bei der expliziten Übernahme durch dasselbe Konto die laufende Sitzung an die neue Verbindung. Die alte Verbindung darf später keinen Spielaustritt auslösen. Tests in `tests/effects3d.test.js`, `tests/quest_tracker.test.js` und `tests/security_backup.test.js`.

- **1.0.0** ergänzt eine zweite, verzweigte Hauptgeschichte und das freiwillige Würfelspiel Hirschwurf für Gäste und Spieler. Spoiler vermeiden. Der Text und die Entscheidungen stehen nur im Serverquellcode. Keine Kapitel oder Lösungswege auf die Homepage, in die Galerie oder ins öffentliche Handbuch schreiben. Der Client bekommt beim Öffnen die aktuelle Seite und kann bereits gelesene Seiten abrufen. Das erste Finale samt Königsgabe ist unabhängig. Für Hirschwurf liegen begonnene Runden mit beiden Einsätzen in `db.cups`. Einladungen verfallen ohne Zahlung. Regeln und Bedienung stehen in [Hirschwurf](../README.md#hirschwurf), Tests in `tests/release1.test.js`.

- **0.85.0** bringt [sieben Wirtshäuser](../README.md#ein-abend-im-stillen-hirsch) mit einer Band, zwölf Gästen, fünf Tischen und 15 freien Plätzen je Gaststube. `client/tavern.js` enthält die gemeinsamen Positionen und die Geschichten. `client/tavernHall.js` und `client/tavernPlayers.js` bauen die Räume und animieren die Figuren. `server/tavern.js` prüft die Belegung und die Gespräche. Der Fortschritt steht in `p.innTales`. Plätze gelten nur für die Sitzung. Die zwei neuen Stücke liegen in `client/songbook.js`.

- **0.84.0** schließt [Phase 4](3D-AUSBAU.md#phase-4--kreaturen-reittiere--bosse-ausbau) ab. Die letzten 30 Körper und die Bewegungen in `client/monsterMotion.js` sind auch in der [Kreaturengalerie](https://eichenwacht.klue.de/kreaturen.html?art=dragon&rang=boss) sichtbar. Weltbosse behalten ihren eigenen Farbton, der Ring ist hellblau. `client/landmarkModels.js` ordnet 25 Ortsmotive zu. `server/survival.js` platziert den Unterstand neben dem Feuer, `client/campsite.js` animiert die Flammen.

- **0.83.0** bringt 30 NPC-Rollen, neue öffentliche und private Innenräume, Hausvarianten, Segler, Pflanzen, Erz und Truhen. Die öffentliche Ortsgalerie enthält 42 Ansichten. Die Spielmodelle sind automatisch aktiv. Die pro Figur gespeicherte Sichtbarkeit von Helm und Magierschild gilt für alle Betrachter. Die KI-Verwaltung kann Figuren umbenennen. Verschiebbare Zauberleiste mit Anpassung an die Minikarte und maximal 16 belegten Plätzen, getestet im emulierten 1024 × 768-Touchfenster samt Wechsel ins Hochformat. Ruhigere Bewegung im Sattel.

- **0.82.0** umfasst die sieben Gegner in Phase 4.3. [Gegnergalerie](https://eichenwacht.klue.de/gegner.html?art=orcChief) und [Prüfhinweise](3D-AUSBAU.md#prüfung-der-humanoiden-gegner). `client/foes.js` lädt erst nach Aktivierung der neuen Grafik Körper und Waffen für die sichtbaren Gegner. `foeMotion.js` und `foeGear.js` setzen die Waffen an die Hand und führen die Bewegungen aus. Für Flugzeiten und Warnungen sind `client/client.js`, `view.js` und `sorcery.js` zuständig. Normale Fernangriffe folgen der vom Server gemeldeten Dauer. Der Pfeilfächer ist ein einzelner Angriff im markierten Sektor. `client/galleryViewport.js` wird auch von der Tiergalerie genutzt. Beide Galerien nach Änderungen testen. Die Aufnahme in Aschenzähne stammt aus einer isolierten Spielwelt mit gestellter Orkgruppe.

- **0.81.0** enthält die drei Pferde, sechs Wildtiere und zwei Hoftiere aus Phase 4.1 und 4.2. `client/beasts.js` lädt die Körper und hält die klassische Darstellung als Ersatz bereit.

- **0.80.0** zeigt auf der [Homepage](https://eichenwacht.klue.de/#vorschau) neun aktuelle Spielszenen aus dem WebGL-Client, einschließlich der beiden verlinkten Galerien. Die Aufnahmen stammen aus einer isolierten Spielwelt mit gestellten Szenen ohne HUD. Die Videos wurden in 1.1.0 aktualisiert.

- **0.79.0** ergänzt sieben Waffen und Werkzeuge, eine interaktive Technikvorschau, Mühlen mit separatem Rotor, Dunkelelfenhäuser, Runenruinen und die 19 Flussübergänge.
- **0.78.0** bringt Farbmasken und Zubehör für alle 24 Körper sowie beleuchtete Fenster und Feuerstellen. Die interaktiven Ansichten `/voelker.html` und `/ortschaften.html` verwenden dieselben Modelle wie das Spiel. Oberflächenpositionen der Fenster nach jedem Modellwechsel mit `tests/window_lights.test.js` prüfen.

- **0.77.0** enthält 24 spielbare 3D-Körper. `client/realisticHero.js` wählt das Modell nach Volk, Körper, Rüstung und Waffe. `client/voelker.html` zeigt alle vier Völker in gleicher Perspektive mit optionalem Dreieckszähler. `client/locomotion.js` berechnet die Schritte und die gemeinsame Sprungbewegung. Figuren und Gebäude sind in [Phase 1 und 2](3D-AUSBAU.md) dokumentiert. Der vorübergehende 3D-Schalter entfiel in 0.83.0. Die in der begonnenen Version enthaltene Geräteanmeldung ist bei Registrierung und Anmeldung standardmäßig aus.

- **0.76.0** bringt den ablegbaren 3D-Umhang und neue Fachwerkhäuser für die Ortschaften.
- **0.75.0** startet **Phase 2 (mittelalterliche Ortschaftsgebäude) & Phase 3 (Tag-/Nacht-Straßenlaternen)** über das generische Toggle **`3D-Modelle · Neu (3D-Ausbau)`** (`client/realisticWorld.js`, `client/view.js`, `client/art/buildings/{bakery,tavern,smithy,streetlamp}.glb`, `docs/3D-AUSBAU.md`, `tests/graphics.test.js`):
  - **Fachwerk-Bäckerei** (`512 KB`, Steinbackofen, rotes Biberschwanzdach & Brot-Auslage), **zweistöckige Wirtschaft / Taverne** (`538 KB`, Naturstein-Erdgeschoss, vorkragendes Fachwerk, Fässer & Bank) und **Dorfschmiede** (`434 KB`, offene Esse, Amboss, Schornstein & Hufeisen-Schild) ersetzen automatisch alle Bäckereien, Wirtshäuser & Schmieden in allen Orten.
  - **63 mittelalterliche 3D-Straßenlaternen** (`263 KB`) mit **automatischer Tag-/Nacht-Schaltung**: tagsüber komplett aus, nachts warm flackernd an samt leuchtendem Kern & dynamischen Punktlichtern auf den nächsten Laternen.
- **0.74.0** ergänzt sechs Körpermodelle mit detaillierten Gesichtern sowie Schwert, Schild, Bogen und Stab.
  - **Automatische Archetypen-Wahl** bei aktiviertem **`3D-Modelle · Neu (3D-Ausbau)`**: **Ritter / Kriegerin** bei angelegter Rüstung, **Magier / Magierin** bei Zauberstab/Robe, **Waldläufer / Waldläuferin** sonst – inkl. echtem 3D-Schwert, 3D-Schild, 3D-Kristallstab und 3D-Bogen.
- **0.73.0** ergänzt die Waldläuferin mit eigenem Gesicht und angepasster Ausrüstung.
- **0.72.2** korrigiert am 3D-Avatar (`client/realisticHero.js`) die **Bogen-Ausrichtung exakt auf die Schusslinie (`+Z`)** (Oberkörper dreht sauber nach rechts, sodass linke Schulter, 3D-Bogen & eingelegter Pfeil exakt geradeaus zielen statt nach links-vorne) und ersetzt die einheitliche ruckhafte Arbeitsbewegung durch **vier flüssige, klar unterscheidbare einhändige Tätigkeits-Animationen** (mit freiem linkem Arm zum natürlichen Gewichtsausgleich): seitlich-diagonaler einhändiger Axthieb beim Holzfällen (`axe`), einhändiger Schwung von oben-rechts beim Erzschürfen (`pick`), geschmeidiges einhändiges Bücken & Pflücken beim Blumen-/Kräutersammeln (`gather`) sowie einhändiger Auswurf/Anhieb beim Angeln (`rod`).
- **0.72.1** verallgemeinert das Feature-Toggle in **Einstellungen (`O`) → Grafik & Kamera** auf **`3D-Modelle · Neu (3D-Ausbau)` / `Klassisch`** (für alle künftigen 3D-Phasen 1–5 zentral dokumentiert in [docs/3D-AUSBAU.md](3D-AUSBAU.md)) und ergänzt für die neuen 3D-Avatare (`client/realisticHero.js`):
  - **Schildarm-Deckungshaltung** am linken Arm mit sauberem Abstand, sodass weder Arm noch Finger durch den Schild ragen.
  - **Echte Bogen-Schieß-Animation** (Seitwärtsdrehung, senkrecht erhobener 3D-Recurve-Bogen mit Sehne zur Wange, sichtbarer eingelegter Pfeil, Rückstoß beim Abschuss & exakter Pfeilstart direkt ab der Bogenspitze über `weaponTip()`).
  - **Tätigkeits-Animationen & Werkzeuge** für Holzfällen (Axt-Schwung), Erz schürfen (Spitzhacke `pick`), Angeln (Angelrute `rod` + Schnurspitze), Kräutersammeln (`gather`), Schleichen & alle 39 Handwerks-/Meditations-/Ess-/Trink-Posen (`activityPose`).
- **0.72.0** bindet mit Verspotten (`skill.tactics`) bis zu sechs Gegner und schützt die Zielwahl vor fremden Treffern, Heilung und Besänftigen. `server/abilities.js` prüft Ziele, Kosten und Instanzen, `server/pursuit.js` die erzwungene Zielwahl. In `server/game.js` zählt nur tatsächlich wirksamer Missklang-Schaden für den Musiker. Waffenwechsel, Anlegen und Ablegen aller drei Waffenplätze sind an `combatTime` gebunden. Die nächsten Spieltests betreffen aufeinanderfolgende Rufe und Beute in gemischten Gruppen.

- **0.71.0** führt den ersten animierten Waldläufer als Prototyp ein.
  - Männlicher **Waldläufer** (olivgrüne Kapuze & Schulterkragen, genähtes Lederwams mit Schnallen/Riemen/Gürteltaschen, geschlitzter Unterrock, Stulpenstiefel) + echter 3D-Recurve-Reisebogen direkt an `hand_l`.
  - Saubere Vor-/Rückwärts-Lauf-, Renn-, Sprung-, Schwimm- & Reit-Animation auf dem 53-Knochen-Skelett ohne Arm-/Gürteltaschen-Verzerrung; Standard bleibt sicher auf **Klassisch**, live zuschaltbar zum Testen unter **Einstellungen (`O`) → Grafik & Kamera → `Avatare · 3D-Test (Waldläufer)`**.
- **0.70.0** bewertet Angriffe, erlittenen Schaden und wirksame Heilung getrennt pro Monster, auch über Teamgrenzen hinweg. `server/contributions.js` verwaltet die Beiträge nur während der laufenden Sitzung des Servers. Die volle Beutechance gilt ab 20 % Beitrag, nach 60 Sekunden ohne weiteren Beitrag verfällt der Anspruch. `server/teams.js` teilt die festen Gegenstände, `server/rewards.js` würfelt je Figur. `server/pursuit.js` nutzt die Heilmenge bei freier Zielwahl. Die bisherige Reaktion auf einen direkten Treffer hat weiter Vorrang. Quests, Karma und Ereignisabschluss bleiben getrennt. Geprüft mit 524 automatisierten Tests. Nächste Spielprüfung mit gemischten Teams am Weltboss.
- **0.69.1** stellt den Standard-Avatar im Live-Betrieb bis zur Fertigstellung der neuen 3D-Charaktere sauber zurück auf das klassische Modell (`0.68.0`), ergänzt die Garderobe-Vorschau um `change`-Events, legt die Ausbau-Checkliste [docs/3D-AUSBAU.md](3D-AUSBAU.md) an und fügt die Studio-Skripte unter `tools/studio/` hinzu (`client/realisticHero.js`, `client/ui.js`, `client/wardrobe.js`, `tests/graphics.test.js`, `docs/3D-AUSBAU.md`, `tools/studio/*`).
- **0.69.0** ermöglicht modulare Kleidung und Ausrüstung mit gemeinsamem Skelett.
  - Alle 16 modularen Körper-, Haar-, Kleidungs- & Rüstungsschichten sowie knochengebundene Helme, Schultern, Amulette, Ringe (direkt auf `ring_01_l`), Waffen, Schilde, leuchtende Runenschrift und periodisch tanzende Legendär-Lichter fügen sich live am echten Skelett zusammen (780 KB / 645 KB Standard-glTF 2.0, ohne externes CDN oder WASM).
  - Der bewährte **klassische Avatar** bleibt 100 % erhalten und lässt sich unter **Einstellungen (`O`) → Grafik & Kamera → Avatare · Realistisch (3D) / Klassisch** jederzeit sofort umschalten.
- **0.68.0** wertet den **3D-Avatar deutlich lebensechter & individueller** auf (`client/surfaces.js`, `client/models.js`, `client/view.js`, `client/wardrobe.js`, `server/game.js`, `tests/graphics.test.js`):
  - **Echte PBR-Materialtrennung:** Geschmiedetes Metall (Stahl, Gold, Silber, Bronze, Klingen, Brustplatten, Helme, Schnallen, Ringe) glänzt jetzt metallisch mit spekularen Reflexen (`metalness 0,72`, `roughness 0,24`), während Stoff/Leder/Haut weich-matt bleiben und Edelsteine/Runen selbst leuchten.
  - **Rüstung & Schmuck klar sichtbar statt von Roben verdeckt:** Angelegte Rüstung zeigt geschmiedete 3D-Brustplatte, Gürtelschnalle, Hüft-Tassetten, Beinschienen & Stiefel offen über der Kleidung; das **Amulett** hängt gut sichtbar vor der Brust und der **Ring** glänzt samt Edelstein direkt am Finger.
  - **Echte leuchtende Runenschrift** (`ᚲ ᚱ ᚲ`, `ᛁ ᛇ ᛁ`, `ᛉ ᛟ ᛉ`, `ᚨ ᛜ ᚨ`) direkt auf **Waffen, Rüstung & Schild** (ohne kleine Ringe zu überladen).
  - **Periodisch tanzendes Legendär- & Mythisch-Licht:** Alle ~4,5–5,4 s erwacht ein schimmernder Lichtfunke mit Funkenschweif, der elegant um getragene Legendär-/Mythisch-Waffen bzw. Rüstung/Siegelring kreist und sanft wieder ausblendet.
- **0.67.0** bringt dieselbe sichtbare Qualitäts-Steigerung für **alle 10 weiteren tragbaren Ausrüstungsplätze** (*Oberkörper, Helm, Schultern, Umhang, Beinschutz, Stiefel, Kragen, Armschutz, Ring, Amulett*) in 3D direkt am Charakter (`client/models.js`) sowie im neu gerenderten **50-Stufen-Icon-Atlas** `client/art/ruestung.webp` (`client/itemArt.js`, `tests/graphics.test.js`): u. a. *Eisenkappe → Helm der Wache → geflügelter Frostwacht-Helm → gehörntes Aschenvisier → goldener 5-Zacken-Kronenhelm*, *Adlerflügel*-Schultern, *Windschritt*-Flügelstiefel, *Kronenpanzer* mit Sonnenkranz und *Sternenschleier*-Umhang.
- **0.66.1** macht alle **5 Qualitätsstufen der 7 Waffenarten & Schilde** jetzt aus der Spielkamera wie auch im Rucksack unverwechselbar (`client/models.js`, `client/art/waffen.webp`, `client/itemArt.js`, `tests/graphics.test.js`): Jeder Zauberstab besitzt eine völlig eigene 3D-Silhouette (*Eschenstab* = gegabelter Holzast, *Runenstab* = Bronze-Kreuzstab mit smaragdgrünem Kristall-Obelisk, *Sternenast* = weite silberblaue Mondsichelkrone mit schwebendem Saphir-Stern, *Stab der Gezeiten* = Gold-Dreizack mit Amethyst-Kern, *Erstes Licht* = 8-strahliger Sonnengold-Kranz mit animiertem Glimmring), alle weiteren Waffen & Schilde steigern sich ebenso deutlich, und alle 40 Stufen erhielten eigene, direkt aus den echten 3D-Modellen gerenderte 2D-Icons (`client/art/waffen.webp`).
- **0.66.0** unterscheidet alle **5 Waffen- und Schild-Qualitätsstufen** (*Gewöhnlich → Ungewöhnlich → Selten → Episch → Legendär*) sichtbar in **3D (Außen- & Ich-Perspektive)** sowie bei den **2D-Icons** (`client/models.js`, `client/gauntlets.js`, `client/itemArt.js`, `client/shortcuts.css`, `tests/graphics.test.js`): Höhere Stufen erhalten zunehmend wertigere Silhouetten, Verzierungen, Edelsteine und Materialien (z. B. *Eschenstab → Runenstab → Sternenast → Stab der Gezeiten → Erstes Licht*; Doppelaxt ab *Selten*; 6-/8-Flügel-Streitkolben; geschwungene Flügel-Parierstangen); ab **Legendär** erhalten Waffen zusätzlich einen **animierten goldenen 3D-Glimmring mit kreisenden Funken** sowie einen goldenen Glanzlauf + `✦`-Funken auf dem Icon.
- **0.65.1** ergänzt in `server/defeat.js` den Elite-Rang bei Todesmeldungen und auf dem Todesbildschirm (*„Champion Erzlich“*, *„Weltboss Glutkrone (Glutdrache)“* statt nur Basisart).
- **0.65.0** ergänzt **Schadensspanne (±14 %) & Kritische Treffer (`Krit`)**, **wählbare Charakterstimmen** und **Mini-Icons für fehlende Zauberzutaten** (`client/combat.js`, `server/combat.js`, `server/game.js`, `server/main.js`, `client/client.js`, `client/style.css`, `client/sound.js`, `client/character.js`, `client/loadout.js`, `client/grimoire.js`, `client/voicePresets.js`, `client/speech.js`, `server/voices.js`, `client/spellRack.js`, `client/kit.css`):
  - Alle Waffenangriffe und Schadenszauber variieren live um **±14 %** und können **kritisch treffen** (**5–35 % Krit-Chance** je nach Geschick/Anatomie bzw. Intelligenz/Weisheit, Waffengattung & Waffen-Güte; **×1,6 im PvE / ×1,35 im PvP**, mit goldenem `✦ KRIT`-Treffertext, eigenem Krit-Sound sowie Anzeige im Charakterbogen, Rucksack & Zauberbuch).
  - Unter **Einstellungen → Ton & Stimme → Eigene Stimme** stehen jetzt **10 deutsche Charakterstimmen (5 weiblich, 5 männlich)** plus *Automatisch* mit sofortiger Hörprobe bereit (dauerhaft je Figur in `p.voice` gespeichert).
  - Fehlende Zauberzutaten erscheinen in der Zauberleiste direkt als **Mini-Icon der fehlenden Zutat** (kein abgeschnittener Text wie *„Sonne“* mehr) und im Mouseover mit vollem Namen.
- **0.64.0** macht **eingravierte Runen** direkt auf allen 2D-Gegenstandsbildern (`client/itemArt.js`, `client/shortcuts.css`, `client/loadout.js`, `client/character.js`, `client/shortcuts.js`) und als leuchtende **3D-Gravuren direkt auf Waffen & Schilden** sichtbar (`client/models.js`, `client/view.js`, `client/wardrobe.js`), verlängert **Pferdesprünge** auf `960 ms` Flugzeit (~13–16 m) für breite Wildnisflüsse, ermöglicht direktes Ansprechen aller **Markthändler** wie *„Hallo Pera“* aus bis zu 9 m Entfernung (`server/dialogue.js`) und behebt die Sprachbefehle **Meditation** & **Reiserune schreiben** (`client/voiceCommands.js`, `server/abilities.js`).
- **0.63.1** behebt einen `else`-Fallthrough in `client/creatures.js`, durch den 15 Kreaturen (*Schattenritter, Dunkelelfen-Späher/-Klinge/-Magierin, Aschenkultist, Riffhai, Seeschlange, Moorkrokodil, Kristallkoloss, Astralweber, Frostmammut, Moorhydra, Steppenmantikor, Obsidiankoloss, Erzlich*) zusätzlich die orangefarbene Schleim-Kürbis-Geometrie erhielten, rendert `client/art/wesen.webp` komplett sauber neu (46 echte 3D-Porträts, visuell geprüft) und zeigt im Handwerk (`C`) in allen Kategorie-Tabs zusätzlich auch in jeder Rezeptzeile wieder die trainierte Fertigkeit samt Nachkomma-Fortschritt an.
- **0.63.0** ermöglicht **Springen auf Reittieren inkl. Flusssprüngen** (`server/game.js`, `client/relief.js`, `client/world.js`, `client/strikepad.js`, `client/horse.js`, `client/models.js`), bringt eine echte **Renn-Animation** für Figuren (Vorlage, 95°-Armschwung, höherer Kniehub & Flugphase) sowie echten **Pferde-Galopp & Reitersprung** (Wipp-Rücken, gepaarte Vorder-/Hinterbeine, wehender Schweif, Vorwärtssitz) und gliedert das **Handwerk (`C`)** einheitlich nach **8 Handwerks-Tabs** samt *Herstellbar / Freigeschaltet*-Filter.
- **0.62.0** überarbeitet Oberfläche, Karte, Bestiarium, Spracheingabe und SEO (`client/ui.js`, `client/grimoire.js`, `client/spellRack.js`, `client/kit.css`, `client/gate.css`, `client/fieldguide.js`, `client/art/wesen.webp`, `server/stt/worker.py`, `client/stt.js`):
  - **Weltkarte (`M`):** nahtlos zoom- & verschiebbar wie Google Maps (Mausrad am Cursor, Ziehen, 2-Finger-Pinch auf iPad, schwebende `+`/`−`/`◎`/`⟲`-Buttons, automatische Detailstufe ab 2,2×); Städte sind direkt auf der Karte anklickbar und öffnen ein Bestätigungsfenster für die Reiserune; rechte Seitenleiste kompakt in 3 Kapitel-Tabs (*Übersicht / Orte / Reisen*) gegliedert.
  - **Einheitliches UI-Konzept (`.panel-tabs` & aufklappbare `.ui-fold`-Erklärungen):** in **Fertigkeiten (`K`)** (anklickbare Grundwerte, 6 Kategorie-Tabs, kompakte 1-Zeilen-Einträge mit `ⓘ`-Aufklapper), **Zauberbuch (`B`)** (5 Kategorie-Tabs, aufklappbare Sprucherklärungen & Regel-Faltbox) und **Einstellungen (`O`)** (4 Kapitel: *Spiel & Figur*, *Ton & Stimme*, *Grafik & Kamera*, *Steuerung & Konto*, kompakte Texte).
  - **Zauberleiste rechts (iPad-Fix):** `Gelände` und `Ordnen` passen sauber in den Rahmen, kein Abschneiden mehr unten, Touch-Scroll innerhalb der Leiste, einzeilige auf-/zuklappbare Kategorien (*Kampf / Heil & Schutz / Rest*).
  - **Bestiarium-Fix:** `client/art/wesen.webp` komplett für alle **46 Wesen** (6×8-Raster, `864×1152`) neu gerendert und `background-size` dynamisch berechnet (keine geteilten Monster mehr).
  - **Spracheingabe-Fix (`server/stt/worker.py`, `client/stt.js`):** fehlerhaften akustischen DTW-Cache (`SESSION_CACHE`) entfernt, der bei kurzen Befehlen wie *„Fackel“ / „Fackel an“* alte Phrasen (*„Bye and“ / „Hallo Ida“*) zurückgab; weiche Anlaute (F/S/Sch) besser erhalten, `Fackel an/aus` im Prompt ergänzt und englische Stille-Halluzinationen gefiltert.
  - **Google Search Console Sitemap:** `PUBLIC_URL` auf dem Server von `eisenwacht.klue.de` auf `https://eichenwacht.klue.de` umgestellt, sodass `https://eichenwacht.klue.de/sitemap.xml` und `robots.txt` sauber auf die Hauptdomain verweisen.
- **0.61.0** ergänzt **Taschenspielertricks** (`server/abilities.js`, `client/progression.js`, `client/bindings.js`, `client/skillMenu.js`, `client/voiceCommands.js`, `server/handbookKnowledge.js`, `tests/activities.test.js`), mit denen sich **Diebeskunst** (`steal`) jetzt überall außerhalb des Kampfs, auch in Städten und ohne PvP, vollständig von 0 bis 100 üben lässt (4 s Abklingzeit, rangabhängige Gaukler-Texte, keine Beute, kein Karma- oder Kopfgeldverlust; erreichbar über `K → Fertigkeiten`, das `Skills`-Menü, Schnelltasten/Hotbar sowie per Spracheingabe).
- **0.60.0** schließt alle gefundenen Lücken bei **Verbrauchsgegenständen & Handwerks-Exploits** (`server/game.js`, `server/magic.js`, `server/shops.js`, `client/equipment.js`, `client/world.js`, `client/ui.js`, `tests/social_economy.test.js`): Essen (`Brot`, `Landbrot`, `Braten`) nur noch außerhalb des Kampfs mit **15 s Abklingzeit**, **12 s Abklingzeit** für Verbände sowie **Mond- & Ausdauertränke**, **Feuerherzen (`ruby`)** nicht mehr bei Händlern kaufbar (reine Monster-/Boss-/Schatzbeute gegen den Ruinen-Altar-Exploit), strikte Trennung zwischen dem Zauber *Laternenlicht* (`lightSpellUntil`) und gespeicherter Fackel-Brenndauer (`torchLeft`) sowie ein sanfter **`×3`-Deckel** für Handwerks-Mengenboni (`craftingQuantity`) und 5er-Pfeilbündel.
- **0.59.0** schwächt **Reiserunen** deutlich ab (`server/game.js`, `client/world.js`, `client/combat.js`, `client/ui.js`, `server/shops.js`, `tests/social_economy.test.js`): Schnellreisen funktionieren nur noch in **bereits selbst entdeckte Städte** (`p.visitedTowns`, bei Bestandsspielern aus ihrer Erkundungskarte migriert), haben **25 Minuten Abklingzeit** (`travelCooldownSeconds = 1500`), sind erst ab **Inschriftenkunde 25** als Einzelstück herstellbar (`single: true`, 3 Mondsplitter + 2 Sternkraut + 2 Glutharz, Händlerpreis 45 Gold & selten vorrätig). Zum Trainieren von **Inschriftenkunde ab Rang 0** wurde das reine Übungs-Rezept **Pergament** (`parchment`, 1 Holz + 1 Sternkraut) ergänzt.
- **0.58.0** überarbeitet die gesamte **Händler-Wirtschaft** an allen Marktständen und Stadtläden (`client/world.js`, `client/progression.js`, `client/ui.js`, `client/visits.js`, `server/shops.js`, `server/game.js`, `tests/social_economy.test.js`): Einheitlicher Ankaufspreis **`sellPrice`** von **25 %** (Handel 0) bis **40 %** (Handel 100), angehobene Rohstoff-Kaufpreise (gegen Buy-Craft-Sell-Exploits wie Reiserunen) und `single: true` für Bögen; echte **Lagerbestände pro Laden/Marktstand (`ShopInventory`)** mit periodischer Nachlieferung, reichlich Grundvorrat beim Bäcker (40 Brot) & Fischhändler (35 Fisch), rotierend knappen/ausverkauften Sonderwaren an Marktständen und Vorrats-Auffüllung durch Spieler-Verkäufe; sowie bequemes **Mehrfach-Kaufen (`×1`, `×5`, `×10`) und -Verkaufen (`×1`, `×5`, `Alle`)** für alle stapelbaren Waren.
- **0.57.1** behebt die HUD-Überlagerung zwischen `#quest-tracker` und `#world-event` (`client/index.html`, `client/style.css` – DOM-Reihenfolge & `#hud:has(#world-event:not([hidden])) #quest-tracker` schieben den Auftrags-Tracker auf Desktop und Mobilgeräten sauber unter die Weltereignis-Anzeige).
- **0.57.0** hebt die **Monster- & Dungeon-Herausforderung ab Gebiet 2** sauber an (`server/frontier.js`, `client/labyrinth.js`, `server/game.js` – Gebiet 1 um Lichtfurt bleibt 100 % einsteigerfreundlich unverändert; Gebiet 2–4 skalieren auf LP ×1,3/×1,95/×2,75, Schaden ×1,22/×1,65/×2,15 + 10–30 % Rüstungsdurchschlag; tiefere Dungeons und Endbosse *Kristallkoloss* & *Astralweber* skalieren ebenfalls spürbar härter) und macht **STT auch über Gerätelautsprecher ohne Kopfhörer** nutzbar (`client/stt.js`, `client/sound.js`, `client/client.js` – 220–3400-Hz-Stimmfilter, adaptiver Hintergrund-Rauschboden `noiseFloor`, automatischer **Lautsprecher-Schutz** mit Spielton-Ducking bei aktivem Mikrofon sowie optionaler **Push-to-Talk-Modus** über Taste `X` oder Halten von 🎙).
- **0.56.0** erweitert die **Sprachsteuerung** massiv (`client/voiceCommands.js`, `client/client.js`, `server/stt/worker.py`, `tests/speech.test.js`): Alle **85 Handwerks-, Brau-, Koch-, Schmiede-, Bogenbau-, Feinwerk-, Schneiderei- und Inschriften-Rezepte** lassen sich per Stimme auslösen (*„Brot backen / herstellen“*, *„Dietrich herstellen“*, *„Heiltrank brauen“*, *„Mondtrank brauen“*, *„Bausatz bauen“*, *„Pfeile schnitzen“*, *„Stahlklinge schmieden“* …), dazu alle Elixiere & Speisen (*„Mondtrank trinken“*, *„Bärenkraft“*, *„Braten essen“*), Sammel-/Angel-/Zähm-Fertigkeiten (*„Holz fällen“*, *„Erz abbauen“*, *„Kräuter pflücken“*, *„Angeln“*, *„Zähmen“*), Waffenwechsel (*„Schwert ziehen“*, *„Bogen anlegen“*) und Menüs (*„Handwerk öffnen“*, *„Rucksack öffnen“*). Der lokale Whisper-Worker (`server/stt/worker.py`) erhält das erweiterte Spielvokabular im `PROMPT`, und der Befehls-Matcher toleriert jetzt Worttrennungsfehler wie *„Heil trankbrauen“* oder *„Die trich herstellen“* ohne Fehlalarme im normalen Gespräch.
- **0.55.0** formt die **Landschafts-Ökologie** natürlich um (`client/land.js`, `client/world.js`, `client/ui.js`): **10 benannte Wälder** bündeln dichte Baumbestände mit vereinzelten Einzelbäumen dazwischen, **Erzadern** (~76 %) konzentrieren sich an **benannten Gebirgszügen & Hügeln** (*Weißgrat, Kupferkamm, Zinnen der Nacht, Rabenklamm, Eiskrone, Hirschrücken, Sichelberge, Roter Wall, Westkamm, Nordmauer*), und **12 benannte Blumenwiesen** (~76 % aller Kräuter, alle 10 Arten erhalten) blühen zwischen Wäldern und Bergen – alle Namen erscheinen im HUD, auf der Weltkarte (`M`) und im KI-Wissen, ohne bestehende Objekt-IDs oder Quests zu gefährden. Zusätzlich zeigt die **Minimap (`#radar`)** jetzt alle 4 Himmelsrichtungen (**N, O, S, W**) live mitdrehend, **Kämpfe im Dunkeln ohne Licht** (`client/exploration.js`, `server/combat.js`, `server/game.js`) schwächen Angriff (−18 %), Trefferchance (−10) und Verteidigung (+18 % erlittener Schaden) mit klarem HUD-Hinweis, und das **`#quest-done`-Banner** verschwindet nach Timeout und sofort nach Auftragsabgabe zuverlässig (`#quest-done[hidden]`).
- **0.54.0** ergänzt den kompakten **Live-Auftrags-Tracker links oben** (`#quest-tracker`, `client/questTracker.js`) unter „Aufträge“ für bis zu **4 aktive Aufträge** (3 auf schmalen Bildschirmen, einklappbar, mit Überlauf-Hinweis aufs Auftragsbuch `J`) samt **Titel, Fortschritt, 8-Wege-Kompasspfeil, Himmelsrichtung und Live-Entfernung**. **Erfüllte Aufträge** rücken automatisch grün-golden hervorgehoben nach oben, markieren `#journal` mit `(✓ N)` und lösen beim Erfüllen sofort ein **klickbares „✓ Auftrag erfüllt“-Banner im Hauptbildschirm** (`#quest-done`) samt kurzem Erfolgs-Klang (`quest-ready`) aus.
- **0.53.0** vereinheitlicht Domain, GitHub-Repository, Dokumentation und Web-App-Icons auf **Eichenwacht**: neue Hauptadresse `https://eichenwacht.klue.de/` mit automatischer, dauerhafter `301`-Weiterleitung von `https://eisenwacht.klue.de/` (`infra/tls.sh`, `infra/web.sh` – gemeinsames Let's-Encrypt-Zertifikat für beide Domains), GitHub-Repository umbenannt auf `lweberru/eichenwacht`, Icons umbenannt auf `client/art/eichenwacht-*.png` und alle internen Links/Fallbacks aktualisiert.
- **0.52.2** verteilt das **Bestiarium-Wissen** (alle 46 Monster inkl. Elementar-Stärken, -Schwächen, Lebensraum & Kampftaktik) über **9 überlappende Wissensgebiete** auf die 19 Bewohner und KI-Abenteurer (`server/handbookKnowledge.js`, `server/dialogue.js`, `server/agentSocial.js`, `tests/elements_affinity.test.js`): Kein einzelner NPC kennt alle Kreaturen, aber jede Kreatur wird von mindestens 2–8 passenden Bewohnern gekannt. Wird ein NPC nach einem ihm unbekannten Monster gefragt, rät er keine Schwächen, sondern verweist den Reisenden gezielt an die kundigen Bewohner (Name, Beruf, Stadt).
- **0.52.1** behebt das Mikrofon-Problem beim Unmute (`client/stt.js`, `client/sound.js`, `tests/speech.test.js` – schaltet WebKit/iPad/Safari `navigator.audioSession` beim Aktivieren auf `play-and-record` und verhindert ein Überschreiben zurück auf `playback`, legt den `AudioContext` synchron in der Nutzer-Geste an, entfernt starres `channelCount: 1`, fällt bei restriktiven Headsets/Browsern automatisch auf `{ audio: true }` zurück und liefert präzise Fehlermeldungen) und härtet `server/main.js` gegen übergroße Static-File-Anfragen (`ENAMETOOLONG` → sauber `404` statt Prozess-Neustart).
- **0.52.0** ergänzt ein ausgewogenes **Vier-Elemente-System (Feuer, Eis, Erde, Luft)** (`client/affinity.js`, `server/combat.js`, `server/game.js`, `server/fields.js`, `client/fieldguide.js`, `client/sound.js`, `server/handbookKnowledge.js`, `tests/elements_affinity.test.js`): Feuer- & Eiswesen schützen sich gegen ihr eigenes Element (−20 %) und sind gegen das Gegenelement empfindlich (+20 %); Nahkampf hat leichte Erd-Affinität (+10 % gegen Erdwesen), Bogen/Armbrust leichte Luft-Affinität (+10 % gegen Luftwesen), und Glut-/Frostrunen verleihen jeder Waffe vollen Feuer-/Eisschaden. Vier PvE-Statuseffekte mit eigenen Sounds: **Feuer → Brennen** (4 s DoT), **Eis → Verlangsamung** (2,5 s), **Erde → Bluten** (4 s DoT) und **Luft → Taumeln/Windstoß** (+650 ms Gegner-Angriffsverzögerung & 3 s lang +8 Trefferchance).
- **0.51.0** baut das **Monster-Ökosystem** um drei Kategorien + kombinierte Rudel aus (`server/encounters.js`, `server/spawns.js`, `client/bestiary.js`, `client/creatures.js`, `client/finds.js` – 28 neue Schwärme kleiner Monster für Flächenzauber, 16 mittlere Gruppen, **5 neue große Einzelwesen** mit eigenen 3D-Modellen & Telegraphen: *Frostmammut, Moorhydra, Steppenmantikor, Obsidiankoloss, Erzlich* sowie 8 kombinierte Anführer+Gefolge-Rudel), verleiht **allen 19 Bewohnern und allen KI-Abenteurern aktuelles Spiel- & Handbuchwissen** (`server/handbookKnowledge.js`, `server/dialogue.js`, `server/agentSocial.js`) und macht den **Wiederherstellungscode für Bestandskonten** sowohl automatisch aufgeklappt in der Figurenauswahl als auch direkt **im laufenden Spiel unter Optionen (`O`) → Kontoschutz** per Passwort abruf-/erstellbar (`server/accounts.js`, `client/gate.js`, `client/ui.js`).
- **0.50.0** rahmt den gesamten Weltrand natürlich ein (`client/land.js`, `client/relief.js`, `client/world.js`, `client/worldBorder.js`, `client/view.js`, `client/chart.js`, `tests/landscape.test.js`): Im **Osten und Süden** setzt ein nahtloser, animierter **Ozean-Horizont** das Meer ohne sichtbare Kante bis in den Nebel fort; im **Westen und Norden** umschließt ein **unpassierbares, geschwungenes Hochgebirge** (`westWall`/`northWall`, 48–62 m steiles Fels-Relief + 85–155 m hohe, schneebedeckte 3D-Alpengipfel) die Welt und fällt an den Küstenecken im Nordosten und Südwesten als steile Klippen direkt ins Meer ab. Bewegung, Bauen, Monster, Teleports und 2D-Weltkarte (`M`) respektieren die Gebirgsgrenze durchgängig.
- **0.49.1** ergänzt mehrschichtige, prozedurale **Kampf- & Telegraphen-Soundeffekte** (`client/sound.js`, `client/client.js`, `server/techniques.js`, `server/dungeons.js`, `server/combat.js`, `server/game.js`, `tests/audio.test.js`) mit Frequenz-Sweeps, Sub-Bass-Einschlägen und Distanzabnahme für alle neuen Animationen: 4 Auflade-Sounds (`windup-charge`, `windup-cleave`, `windup-slam`, `windup-cast`), 4 Einschlag-Sounds (`impact-*`), Ausweich-Konter-Klang (`dodge`), Unterbrechen-Bruch (`interrupt`), Konter-Treffer-Akzent (`counter`), Schild-Geschoss-Abpraller (`shield-block`) sowie eigene Stahl-/Schild-Ebenen für **Wuchthieb** und **Klingenwall**.
- **0.49.0** verbessert die **Kampfmechaniken mittlerer & großer Monster** und balanciert **Standardangriff vs. Zauber/Techniken** neu aus (`server/techniques.js`, `server/dungeons.js`, `server/combat.js`, `server/fields.js`, `server/game.js`, `client/hazards.js`, `client/view.js`, `client/progression.js`, `client/equipment.js`, `client/combat.js`, `client/vitals.js`, `tests/tactical_combat.test.js`): Kleine Gegner (`slime`, `spider`, `bat`, `crab`, `cobra`, `toad`, `wolf`, `orc`, `wraith`) bleiben bei flotten Grundangriffen, während mittlere und große Monster ihre Großangriffe **1,4–2,0 s lang sichtbar am 3D-Modell ankündigen** (Aufbäumen/Ducken, Energie-Zittern, Lade-Bodenring, wuchtiger Einschlag, Stillstand während des Ausholens) und in drei echten Angriffsformen zuschlagen (**Ansturm-Linien** mit Vorpreschen, **Front-Kegel**, **Rundum-Schockwellen / Flächenzonen**). Sauberes Ausweichen oder aktives Unterbrechen normaler Monster öffnet ein **3-s-Konterfenster** (goldener Ring, +25 % Grundschaden / +35 % Spezial- & Zauberschaden). Zudem wurde der **Stab-Standardangriff** als Lückenfüller eingeordnet (`d: 14`, `delay: 940 ms`), während alle Kampf- und Flächenzauber sowie Stab-Spezialtechniken im PvE deutlich stärker und flüssiger auslösen (bei stabiler PvP-Balance).
- **0.48.0** gleicht den Schwertkämpfer gegenüber Fernkämpfern fair aus (`client/combat.js`, `server/combat.js`, `server/game.js`, `tests/blade_balance.test.js`): **Wuchthieb** führt einen sicheren **Ausfallschritt** bis 4,6 m auf das Ziel aus (bis 2,5 m Schrittweite, beachtet Hindernisse, Wasser und Schutzzonen), **Klingenwall** löst bestehende Verlangsamungen sofort auf und halbiert neue Bremsen während der 4-Sekunden-Blockdauer, und ein **Schild in Kombination mit einer Nahkampfwaffe** schwächt eingehende Fernkampf-Geschosse (Pfeile, Bolzen, Stabgeschosse, Fernkampf-Monster und Projektilzauber) im PvE um **15 %** und im PvP um **4 %** ab (simulationsgeprüft über alle Ränge 0–100).
- **0.47.0 (Block 4)** ergänzt **signierte Meisterstücke** beim Herstellen von Ausrüstung ab Rang 25 (inkl. Übernahme beim Spielertausch), vier balancierte **Elementar-Runen** (`client/enchanting.js` – Glutrune, Frostrune, Schutzrune, Fokusrune ab Inschriftenkunde/Alchemie 15 direkt im Rucksack gravierbar), verbesserte **Gegner-Wegfindung** (`server/pursuit.js` – seitliches Umflanken für alle Nahkampf-Rudel und konsistente Ecken-Umrundung), **angekündigte 2-Wellen-Boss-Phasen** bei 65 % und 30 % Leben für Weltbosse, Kristallkoloss und Astralweber (`server/techniques.js`) sowie einen aktuellen 2-vCPU-Kapazitätstest auf der Live-VM (`FEATURES.md`).
- **0.46.0 (Block 3)** ergänzt den **5-Minuten-Startpfad** (`client/onboarding.js`, `#onboarding` im HUD – automatisch für neue und kaum fortgeschrittene Figuren, automatisch unsichtbar für erfahrene Spieler, jederzeit dauerhaft ausblendbar, mit 5 Schritten und einzeln abholbaren Startbelohnungen) sowie ein **sitzungsübergreifendes Erinnerungsgedächtnis** (`server/memories.js`, persistent in `world.json`, bis zu 5 kompakte Stichpunkte pro Spieler & Gegenüber) für alle 19 Bewohner und KI-Abenteurer (Aufträge, Gesprächsthemen, Begleitung, Team und Heilung fließen natürlich in künftige Gespräche und Begrüßungen ein).
- **0.45.0 (Block 2)** ergänzt direkten **Spielertausch** (`server/trading.js`, `client/tradePanel.js`, `client/tradeRules.js` – bis 6 m Sichtweite, Gold & handelbare Gegenstände, Schutz für Weltboss-Reliktringe, beidseitige Bestätigung mit automatischem Reset bei jeder Änderung, atomare Übergabe & Abbruch bei Kampf/Entfernung), **privates Flüstern** (`/w Name Nachricht`, `/f Name Nachricht`, `/r Antwort` und direkter Button an Spielerkarten, respektiert Mute/Spam-Schutz) sowie die **gemeinsame Gildentruhe & Gildenkasse** im Gildenhaus (`F3 → Gilden → Truhe & Kasse`, 40 Fächer + Gold, Einlagern ab Rang 1, Entnehmen ab Rang 2, Buchungsprotokoll der letzten 30 Bewegungen und sichere Rückerstattung bei Gildenauflösung).
- **0.44.0 (Block 1)** ergänzt Kontoschutz per einmaligem **Wiederherstellungscode** (`EW-XXXX-…`, 80 Bit, nur als `scrypt`-Hash gespeichert, bei Registrierung ausgegeben, in der Figurenauswahl erneuerbar und zum Zurücksetzen vergessener Passwörter ohne E-Mail-Zwang nutzbar), Registrierungs-Rate-Limit pro IP, serverseitigen Chat-Spam-/Duplikatschutz, **Admin-Stummschaltung (`mute`/`unmute`)** in Welt- und Gildenchat sowie tägliche **AES-256-GCM-verschlüsselte Offsite-Backups** in den per OpenTofu angelegten externen Objektspeicher (`server/backup-s3.mjs`, `eichenwacht-backup.timer`, 14-Tage-Rotation).
- **0.43.2** ersetzt das Startseiten-Video durch einen bildgenau in **exakt 1,00× Echtzeit bei 24 FPS** aufgenommenen Action-Trailer (`client/art/vorschau.webm` 3,1 MB VP9 & `client/art/vorschau.mp4` 3,6 MB H.264, 960×540, 15 s, stumm) mit vier nahtlosen Spielszenen (Schwertkampf & Wirbel im Orklager Dornenwacht, Glutdrache & Eiswyvern im Elementarmagie-Feuerwerk mit Feuerwand/Eissturm/Windwirbel/Sternenfall, Galopp im Sattel durch Lichtfurt am Mondbrunnen vorbei sowie Dungeon-Kampf in der Smaragdkaverne mit Eisfläche & Feuerring) und ergänzt auf der Homepage die Highlight-Sektion **„Sprich mit der Welt – Stimme & KI in beide Richtungen“** aus Spielersicht (Zauber auf Zuruf, freie Gespräche mit allen 19 Bewohnern, KI-Abenteurer mit eigener Geschichte und Stimme).
- **0.43.1** bereinigte den öffentlichen Impressums-Fallback in `server/pages.js` (ohne interne Variablennamen oder Dateipfade).
- **0.43.0** gestaltet `https://eisenwacht.klue.de/` zu einer spielerorientierten offiziellen Homepage für **Eichenwacht** um (`client/home.html`, `home.css`, `home.js`, `server/pages.js`), verlegt Anmeldung und Spielclient auf die Unterseite `/spielen` (inkl. 308-Weiterleitung von `/spielen/`, PWA-`start_url: /spielen` und strenger Tonlosigkeit auf der Startseite – Musik und Sprache starten erst im Spiel), bettet ein tonloses 3D-Gameplay-Vorschauvideo (`client/art/vorschau.webm` + `vorschau.mp4` mit HTTP-`206`-Range-Streaming) samt kompakten Kernfunktionen ein, ergänzt ein eigenes Spieler-Benutzerhandbuch (`/handbuch`), deutsche Rechtsseiten (`/impressum` mit privater `IMPRESSUM_*`-Konfiguration über `/etc/eichenwacht/site.env`, `/datenschutz`), vollständiges SEO (`VideoGame`-JSON-LD, Open Graph, `/robots.txt`, `/sitemap.xml`) sowie das zentrale Spielserver-Verzeichnis (`server/directory.js`, `GET /api/servers`, `POST /api/servers/heartbeat` samt automatischem Heartbeat-Reporter für Community-Server).
- **0.42.1** ergänzt einen einmaligen Vorstellungsdialog für neue Nutzer zum Kennenlernen und direkten Aktivieren der Freihand-Spracheingabe (STT) sowie die Sprachbefehle *„Schlafen“*, *„Rasten“*, *„Ausloggen“* und *„Abmelden“* (im Ort sofort, in der Wildnis am brennenden Lagerfeuer innerhalb von 3 m).
- **0.42.0** lässt alle 19 normalen NPCs auf direkte Sprachansprache (*„Hallo Tilda“* bis 6 m) reagieren, führt einen privaten Gesprächsmodus mit Banner, KI-Erkennung für Auftragsannahme/-abgabe/-abbruch/Auftragsreihen/Markt und Abschied (*„Tschüss“*, Weglaufen) ein, behebt *„Absteigen“/„Abstieg“* im Sprachbefehls-Matcher und ergänzt im lokalen Whisper-Worker Stille-Trimming sowie einen privaten RAM-Kurzbefehl-Cache (Log-Mel + DTW) für wiederholte Zauberbefehle.
- **0.41.0** stellt die Spracheingabe (STT) von der instabilen Browser-Web-Speech-API auf browserunabhängige **Client-VAD**
- **0.40.0** baut die Zauberleiste in drei 2×3-Kategorien um (**Kampf**, **Heilung & Schutz**, **Rest**; max. 16 Sprüche gleichzeitig; Drag & Drop / Entfernen aus dem Zauberbuch nur außerhalb des Kampfes), ergänzt **Laternenlicht** (3 Min.) und **Teamportal** (90 s Teamreise inkl. Dungeon-Instanz), verdoppelt **Lebensstrom** auf 20 s bei 3 s Abklingzeit, vereinheitlicht Heil-/Schutzzauber in Gruppen- (Team + nahe Gilde) und Einzelzauber (Selbst oder sichtbar hervorgehobenes Teammitglied ohne `+`-Knopf, mit Auto-Deselektion bei Angriff/Selbstwahl), platziert freie Flächenzauber direkt vor der Figur, führt **instanziierte Team-Dungeons** ein und behebt die STT-Probleme auf Mac Safari (sichtbarer Status + Interim-Commit) und iPadOS (Single-Shot-Modus ohne Einfrieren durch Endlos-Restart).
- **0.39.0** überarbeitet Aschengruft und Eisenschlund mit verschlungeneren Nebenkammern, Heilquellen/Schreinen, lesbaren Inschriften, Säulen und neuen 3D-Portalen, führt zwei nicht-klassische Dungeons ein (**Smaragdkaverne** als Höhlenlandschaft mit **Kristallkoloss**, **Sternenriss** als Parallelwelt mit **Astralweber**), ergänzt acht neue Oberflächen-Landmarken, abwechslungsreichere Einzelauftrags-Rotation sowie zwei neue Auftragsreihen (**Kristall und Sternenlicht**, **Schatten über den Bastionen**), baut drei feindliche Bastionen (**Nebelfeste** Geisterschloss, **Nachtschatten** Dunkelelfen-Dorf ohne nutzbare Läden, **Aschenzirkel** Kultistenfeste) samt Bestiarium-Atlas (`wesen.webp`, 41 Arten), entfernt die feste Team-Sperre bei Weltbossen und gewichtet das Karma-System neu (langsamerer positiver Zuwachs, neue negative Handlungen wie friedliche Wildtiere töten, Waldbrand, Boot anzünden, fremdes Gepäck plündern und Stadtwache töten).
- **0.38.3** gibt KI-Abenteurern eigene deutsche Server-TTS-Stimmen, lässt sie lokalen Chat in 12 m Sichtweite auch ohne Anklicken oder `@Name` aufgreifen und anhand ihrer Geschichte und Lage frei über Bitten entscheiden, ergänzt optionale browserseitige Spracheingabe (STT) mit geringer Latenz, Echo-Schutz und direkter Ausführung erkannter Zauber und Fähigkeiten und halbiert Anzahl und Größe der animierten Fische.
- **0.38.2** verbindet Seen, Hauptfluss und Ost-/Südmeer über schiffbare Nebenflüsse, verbreiterte Flussmündungen und automatische Nebenflussbrücken, erzeugt die Weltkarte und Wassertexturen (`karte.webp`, `land.webp`, `outlands.webp`, `water.png`) neu und ergänzt anklickbare Boot-Symbole samt Navigationshilfe auf Welt- und Minikarte.
- **0.38.1** setzt Figuren im privaten Boot hin (ohne Laufanimation), macht die animierten Fische an der Wasseroberfläche in Flüssen, Seen und im Meer sichtbar und erweitert die Verbreitung von Seeschlangen, Riffhaien und Moorkrokodilen auf alle gefährlichen Seen sowie die Saphirküste.
- **0.38.0** erweitert Häuser auf höchstens zwei je Figur (mit Prozentanzeige, sichtbarem Verfall und Abriss samt sicherer Gildenstein-Einlagerung), führt bis zu zwei persistente private Boote in drei Größen mit Segelgestaltung, Team-Mitfahrt, Verfall, Holzreparatur, Brand und Löschung ein, ergänzt animierte Fische sowie Riffhai, Seeschlange und Moorkrokodil mit neuen Schwimm- und Boot-Kampfregeln, zeigt Lebensbalken über Spielern (inkl. PvP) und Monstern, verlängert die Sprengfalle auf 60 s (max. 3 aktiv) und versetzt Dornenwacht auf `24 / 116` weg von Bauer Tammes Hof Goldhalm.
- **0.37.2** ergänzt die Erinnerung an bis zu sechs Niederlagen. Die Figur behält normalerweise ihr Gepäck. In günstigen Fällen schützt sie ihre Fertigkeiten und holt den Beutel selbst zurück. Im Admin-Menü zeigt **Welt verwalten → KI-Abenteurer → Aktualisieren** die letzte Entscheidung.
- **0.37.1** ergänzte eine Vorschau für Biografien mit 47 editierbaren Neigungen, Teamsuche bei Weltgefahren, lokale Gespräche, Ausrüstungswahl und Nachschub.
- **0.37.0** führte KI-Abenteurer mit Spiel- und Schlafzeiten sowie bewirtschaftete Höfe ein. Grafikqualität und Touchsteuerung wurden überarbeitet.

**Konkreter nächster Test für die KI.** In einer lokalen Welt mit zwei Spielern die Bergung nahe einem bewachten Beutel ausprobieren. Einmal hilft ein Verbündeter, einmal nimmt ein Fremder den Beutel. Dann einen Neustart zwischen Tod und Rückkehr prüfen. In `tests/agents.test.js` gibt es dafür die Testfiguren `setup()` und `veteran()`. Die zusätzliche Wegsimulation erreichte 24 von 24 **unbewachten** Orten. Ein längerer Einsatz mit menschlichen Spielern unter Kampfbedingungen steht aus.

Weitere wichtige Prüfungen sind der seltene Zoomfehler auf einem physischen iPad, gemischte Teams auf dem Weg zum Weltboss, die Balance hoher Ränge und die aktuelle Serverkapazität. Die [ältere Lastmessung](../FEATURES.md#lasttest) stammt von der kleineren VM. Die Reihenfolge ergibt sich aus dem nächsten Auftrag.

## Leitlinien für das Spiel

- Eichenwacht ist ein eigenständiges 3D-Sandboxrollenspiel auf Deutsch und Englisch. Freie Bewegung ohne Raster, natürliche Formen, warmes Licht und eine gut sichtbare Figur prägen die Welt. Die [Projektlizenz](../LICENSE.md) erlaubt nichtkommerzielle Nutzung. Beachte die [Rechte an Drittbestandteilen](../THIRD_PARTY.md).
- PC und iPad sind gleichwertige Ziele. Auch während des Laufens müssen Kampf und Karte funktionieren. WASD bewegt die Figur, die Pfeile drehen und neigen die Kamera. Tippe Shift kurz zum Springen oder halte die Taste zum Sprinten. Leertaste greift an, 1 bis 3 lösen Spezialangriffe aus, M öffnet die Karte und V dient zum Auf- und Absteigen. Auf Touch dreht und neigt ein Finger stufenlos, zwei Finger zoomen. Antippen des Bodens startet dort keinen Lauf.
- Fertigkeiten wachsen durch passende Tätigkeiten. Eine Fertigkeit braucht bis Rang 100 rund 100.000 Übungen, davon 5.500 für den letzten Rang. Vergleiche Änderungen über mehrere Ränge, Waffen, bewegte Ziele und Gruppengrößen. [BALANCING.md](../BALANCING.md) enthält reproduzierbare Versuche mit Versionsangaben.
- Charaktere eines Kontos haben eigene Fortschritte und Karten. Nach Verbindungsabbruch gilt die Figur als offline und verlässt nach 60 Sekunden das Team. In der Wildnis bleibt sie angreifbar. Beim Abmelden oder Figurenwechsel verlässt die Figur das Team sofort.
- Die Teamgrenze beträgt fünf. Team und Gilde schützen vor gegenseitigem PvP. Ortschaften sind Schutzzonen. Übungsduelle verwenden getrennte Kopien. Die erkundete Karte bleibt nach der erneuten Anmeldung erhalten. Lange unbesuchte Gebiete werden allmählich dunkler.
- Die erste Adminrolle ist einmalig. Nur der erste Admin kann weitere Admins ernennen oder abberufen. Die Rechte prüft der Server.
- Die Hauptgeschichte führt zum König. Nebenaufträge und NPC-Gespräche sind eigene Systeme. Das Modell liefert Text oder begrenzte Vorschläge. Der Server prüft Ziele, Kosten, Treffer, Freischaltungen und Belohnungen.
- KI-Abenteurer sind als KI erkennbar. Sie dürfen weder Häuser bauen noch Gilden gründen. Böse Figuren dürfen außerhalb von Schutzzonen unter den normalen PvP-Regeln angreifen. Die KI erhält bei direkter Ansprache mit `@Figurenname` die Frage. Andere Chatnachrichten bleiben aus ihrem Modellkontext heraus.

## Wo im Code anfangen

`server/main.js` startet HTTP und WebSocket unter `/welt`. Alle 50 ms aktualisiert `Game.tick` die Welt und der Server sendet Zustandsbilder. `server/game.js` enthält `Game.handle` für Aktionen. Mehrere Spieldatenmodule unter `client/` werden auch vom Server importiert. Halte diese Module im Node-Prozess ohne Browser-Umgebung nutzbar.

| Thema | Einstieg im Repository | Geeignete Tests unter `tests/` |
| --- | --- | --- |
| Verbindung, Konten, Admin, Updates | `server/main.js`, `server/accounts.js`, `server/gm.js`, `client/gate.js`, beidseitig `updates.js` | `network.test.js`, `gm.test.js` |
| Anzeige, Kamera, Eingabe, Animation | `client/client.js`, `ui.js`, `view.js`, `keyboard.js`, `touch.js`, `gestures.js`, `activityPose.js` | `controls.test.js`, `touchplay.test.js`, `activities.test.js` |
| Ratstisch, Ortsaufträge, Parkbänke, Auftragsbuch | `client/council.js`, `server/council.js`, `client/visits.js`, `server/visits.js`, `client/interiors.js`, `client/tales.js`, `client/ui.js` | `council.test.js`, `dialogue.test.js`, `voices.test.js` |
| Ortsgrundrisse, Pflaster, Rathaus, Schlosspark | `client/streets.js`, `client/pavement.js`, `client/civic.js`, `client/ortschaften.js`, `server/visits.js` | `streets.test.js`, `justice.test.js`, `quests.test.js`, `provinces.test.js` |
| Ortsleben, Brunnen und Türen | `client/royalFountain.js`, `streetLife.js`, `streetPets.js`, `facades.js`, `locomotion.js` | `royalFountain.test.js`, `streetPets.test.js`, `townLife.test.js`, `window_lights.test.js` |
| Tierzähmung | `server/taming.js`, `client/taming.js`, `client/fieldguide.js`, `client/ui.js` | `animal.test.js`, `fauna.test.js`, `expansion.test.js` |
| Lebensstrom und Zauberleiste | `server/game.js`, `server/magic.js`, `client/arcana.js`, `client/spellRack.js`, `client/kitDrag.js` | `vitals.test.js`, `controls.test.js`, `touchplay.test.js` |
| Baumhöhen, Sicht und Fällen | `client/treeGrowth.js`, `client/woodland.js`, `client/models.js`, `client/view.js`, `client/weatherMagic.js` | `graphics.test.js`, `resourceInstances.test.js` |
| Welt, Karte, Bewegung, Wohnen | `client/land.js`, `client/world.js`, `server/exploration.js`, `server/housing.js`, `server/terrain-upgrade.js` | `landscape.test.js`, `provinces.test.js`, `heights.test.js` |
| Fertigkeiten, Gegenstände, Kampf | `client/progression.js`, `client/gear.js`, `server/combat.js`, `server/projectiles.js`, `server/magic.js`, `server/rewards.js` | `progression.test.js`, `equipment.test.js`, `arsenal.test.js`, `loot.test.js` |
| Team, Gilde, Karma, Duell | `server/teams.js`, `guilds.js`, `karma.js`, `duels.js` | `company.test.js`, `guilds.test.js`, `justice.test.js` |
| KI-Spieler und Bergung | `client/agents.js`, `server/autonomy.js`, `decisions.js`, `navigation.js`, `agentGear.js`, `agentSocial.js`, `agentDefeat.js`, `defeat.js` | `agents.test.js`, `settlers.test.js`, `company.test.js` |
| NPCs, Aufgaben, Sprache | `server/model.js`, `biography.js`, `dialogue.js`, `story.js`, `quests.js`, `crown.js`, `voices.js` | `dialogue.test.js`, `quests.test.js`, `saga.test.js`, `voices.test.js` |
| Gegner und Weltgefahren | `server/events.js`, `assaults.js`, `hunts.js`, `pursuit.js`, `farms.js` | `events.test.js`, `raids.test.js`, `settlers.test.js` |

**Wichtig bei der KI.** `game.db.agents` speichert Profile und Erinnerungen, `game.agents.active` hält Laufzeitdaten. `server/decisions.js` führt reguläre Spielaktionen aus. `server/defeat.js` verwaltet den echten Verlust, `server/agentDefeat.js` entscheidet über die Wahl und sucht ausschließlich den zugehörigen Beutel. `server/teams.js` verwaltet für andere gerettetes Gepäck. Kopiere keine Gegenstände aus Erinnerungen zurück.

## Lokal weiterarbeiten

Node.js ab 22 genügt für Spiel und Tests. Die Laufzeitbibliotheken sind eingecheckt. Starte im Projektstamm. Der folgende Start legt auf Linux und macOS eine eigene temporäre Welt an und schaltet externe Modellaufrufe für diesen Prozess aus.

```sh
git status -sb
git log -5 --oneline
node --version
node --test tests/agents.test.js tests/company.test.js
npm test
```

```sh
testwelt="$(mktemp -d)" && HOST=127.0.0.1 PORT=8080 OPENAI_API_KEY='' SAVE_FILE="$testwelt/world.json" npm start
```

Öffne [die lokale Testwelt](http://127.0.0.1:8080/). Ein normales `npm start` verwendet dauerhaft `data/world.json`. Der Server speichert alle fünf Sekunden per temporärer Datei und Umbenennung sowie beim regulären Beenden. Prüfe Schemaänderungen beim Laden in `new Game(...)` und beim wiederholten Laden derselben Testwelt. Frühere Migrationen finden sich im Konstruktor von `server/game.js`.

Für Gelände und Grafikerzeugung siehe [CONTRIBUTING.md](../CONTRIBUTING.md). `npm run lasttest` startet eine eigene Testwelt. Browserprüfungen in Chromium und WebKit helfen bei Touchfehlern. Kennzeichne gesondert, was auf realer Hardware geprüft wurde.

## GitHub und laufende Welt

**Quellcode.** Das Repository ist öffentlich. Nutze `git diff --cached --check` und prüfe die Dateiliste vor dem Commit. Spieländerungen erhalten eine Version in `package.json`. Der Betreiber arbeitet auf `main` und wünscht zeitnahe Pushes. Für externe Mitwirkende gilt der [Beitragsweg](../CONTRIBUTING.md). Ein neuer Klon reicht für die lokale Entwicklung.

**Betrieb.** Nur der eingerichtete Verwaltungs-Checkout enthält die privaten OpenTofu-Dateien, den Zustand und `infra/run`. Nutze für die laufende Welt diese Installation und die [Betriebshinweise](../infra/README.md#bestehende-installation). Bewahre die ignorierten Dateien beim Aktualisieren. Ein frischer Klon eignet sich für die lokale Entwicklung und die Tests. Die lokale Modellproduktion und ihre Eingaben bleiben privat. Fertige Modelle und Prüfskripte gehören zum öffentlichen Projekt.

Bei einem beauftragten Spielrelease hat sich diese Reihenfolge bewährt.

1. Tests, Dokumentation und Commit prüfen, auf GitHub veröffentlichen und die Revision auf `origin/main` vergleichen. `infra/deploy.sh` überträgt den Spielanteil der von Git erfassten Dateien aus `client/`, `server/` und `package.json`. Die öffentliche Website erhält ein separates Paket. Halte den Stand von der Planung bis zur Anwendung unverändert.
2. Im eingerichteten `infra/` mit `./run fmt -check`, `./run validate` und `./run plan -out=.private/release.tfplan` prüfen. Bei einer neuen Spielversion sind `terraform_data.release`, `terraform_data.site` und `terraform_data.live[0]` zu erwarten. Bei reinen Websiteänderungen gilt der [eigene Ablauf](../infra/README.md#homepage-separat-veröffentlichen). Änderungen an VM, Datenplatte oder Netzwerk separat bewerten.
3. Mount von `/var/lib/eichenwacht` prüfen. Die aktuelle `world.json` vor dem Neustart privat sichern, Prüfsumme und Lesbarkeit kontrollieren. Die Sicherung testweise mit dem neuen Code im Speicher laden. `.private/import.json` ist für eine erstmalige Übernahme vorgesehen. Sie gehört bei normalen Updates nicht in den Ablauf.
4. Den geprüften Plan im eingerichteten Checkout mit `./run apply .private/release.tfplan` anwenden. `infra/activate.sh` startet den Dienst neu. Prüfe Mount, `eichenwacht` und `nginx`, [HTTPS ohne IP-Umleitung](https://eichenwacht.klue.de/), [Version und Build](https://eichenwacht.klue.de/version.json) sowie die erste Nachricht über `wss://eichenwacht.klue.de/welt`. Der Build ist ein Inhaltswert und unterscheidet sich von der Git-Revision.
5. Prüfe die bestehenden Figuren, Rollen, Gegenstände, Fähigkeiten und erkundeten Karten sowie einen anschließenden OpenTofu-Plan. Bei Abweichungen beide Spielstände erhalten und die Ursache prüfen. Reine Änderungen an den hier verlinkten Dokumenten und am lokalen Kontextwerkzeug ändern das Spielrelease nicht.

**Vertraulichkeit.** Veröffentliche nur den Projektstand. Spielstände, Kennwörter, Konten, private Gesprächsverläufe, Schlüssel, Admin-Codes, interne Adressen, lokale Konfigurationen, Sicherungen und OpenTofu-Zustand samt Plänen bleiben privat. Das gilt auch für Logs, Screenshots und Chatübergaben.

## Übergabe fortführen

Nach einer bestätigten Veröffentlichung oben Datum, Version, Spielcommit und tatsächlich ausgeführte Prüfungen nachtragen. Für das Kurzbriefing die Überschrift `Letzter bestätigter Stand`, die fett gesetzte Versionsnummer und einen Link zum vollständigen GitHub-Commit beibehalten. Bei unterbrochener Arbeit den Übergabepunkt durch das offene Ziel, die bereits geänderten Dateien, den ersten reproduzierbaren Fehler und den nächsten Schritt ersetzen. Die vollständige Funktionsliste und die langfristigen Aufgaben bleiben in [FEATURES.md](../FEATURES.md). [AGENTS.md](../AGENTS.md) fasst die Arbeitsweise zusammen.
