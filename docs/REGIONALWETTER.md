# Regionales Wetter und Wahrnehmung

Konzept vom 30. Dezember 2026 auf Basis von 1.3.134. Die Zahlen sind Startwerte für den Spieltest. Diese Planung ändert die Live-Welt noch nicht.

## Das Spielerlebnis

Wer morgens durchs Irrlichtermoor zieht, sieht Nebel zwischen den Binsen. Auf dem Weg nach oben liegen die Baumkronen schon in der Sonne. Zur gleichen Zeit kann in Nordlicht Schnee fallen und ein trockener Wirbel über die Kupfersteppe ziehen. Zwei Spieler am selben Wegweiser erleben dieselbe Böe. Wer den Wald kennt, kann das Wetter bei der Annäherung an ein Rudel nutzen.

Heute erzeugt `client/climate.js` eine gemeinsame Folge mit 65 % Sonne, 15 % Wind, 15 % Regen und 5 % Gewitter. Im Norden erscheinen die Niederschläge als Schnee. Admins können das Wetter festlegen, den Niederschlagsanteil und das Intervall ändern. Die neue Automatik nutzt die sechs vorhandenen Landschaftstypen, ergänzt um Küsten-, Höhen- und Ortsmerkmale. Weder der Name eines Stadtviertels noch das Betreten eines Hofes startet einen Wetterwechsel.

## Landschaften und Häufigkeit

Die Werte bezeichnen den ungefähren Zeitanteil an einem festen Punkt bei normaler Automatik. Die Spalte „stark“ enthält die gesamte Zeit mit mindestens einer starken Wetterart. Die restliche Zeit ist klar oder leicht bewölkt, ohne Einschränkung. Manuelle Eingriffe zählen separat.

| Landschaft | Ruhig | Leicht | Stark | Was auffällt |
| --- | ---: | ---: | ---: | --- |
| Irrlichtermoor und Versunkene Mark | 76 % | 21 % | 3 % | Flache Nebelbänke am Wasser, besonders vor Sonnenaufgang. Selten dichter Nebel, gelegentlich Nieselregen. |
| Wald, Bernsteinhain und Nachtforst | 80 % | 17 % | 3 % | Kurze Schauer, Tropfen von Zweigen und nachlassendes Blätterrauschen. Im Nachtforst mehr Dunst. |
| Nordfrost, Glasland und Schneewüste | 77 % | 20 % | 3 % | Flocken, bodennaher Flugschnee, selten ein Schneesturm. In geschützten Gassen weniger Verwehungen. |
| Kupfersteppe | 82 % | 15 % | 3 % | Trockene Böen, rollende Steppenläufer und kleine Staubteufel über freier Erde. Sehr selten ein Gewitter. |
| Honigauen und Obstwiesen | 86 % | 13 % | 1 % | Morgendunst auf Wiesen, kleine Schauer, Blüten und Samen im Wind. Ruhige Einstiegsregion. |
| Saphirküste und Südkap | 80 % | 17 % | 3 % | Seewind, Gischt an Felsen, kurze Seenebelfelder und ferne Gewitter über dem Meer. |

Die Wintergrenze aus `winter(x,z)` einschließlich Eisbucht hat Vorrang. Nordlicht und Firnküste kombinieren Seewind mit Schnee. Auf offenen Bergrücken wird aus einem Teil der leichten Phasen Wind, an steilen Hängen ziehen Wolkenfetzen vorbei. In Tälern hält sich Dunst länger. Diese Varianten verschieben die Anteile innerhalb des Budgets. Innenräume, Höhlen und Duellarenen behalten ihre eigenen Sichtregeln.

**Rhythmus.** Als erster Richtwert dauern leichte Phasen 90 bis 240 Sekunden, starke Abschnitte darin 25 bis 60 Sekunden. Nach einer Wetterphase folgen mindestens vier ruhige Minuten vor Ort, nach einer starken Spitze mindestens zwölf Minuten ohne weitere starke Spitze. Die Automatik verteilt die Zeit über viele Stunden und holt ausgefallene Spitzen nie in einer Serie nach. Wetter baut sich in 10 bis 20 Sekunden auf und klingt wieder ab. Wind und Wolken kündigen eine Verschlechterung an.

**Vier getrennte Stufenregler.** Regen, Schnee, Nebel und Wind kennen jeweils aus, leicht und stark. Regen und Schnee schließen sich aus. Starkregen bedeutet immer Gewitter mit sichtbarem Blitz und entfernungsabhängig verzögertem Donner. Starker Schnee mit Wind ergibt einen Schneesturm. Keine zufälligen Blitztode. Die Automatik kombiniert höchstens ein vorherrschendes Phänomen mit Wind oder leichtem Dunst. Ein Schneesturm ist eine gemeinsame Spitze. Nebel und Niederschlag stapeln keine Sichtabzüge.

## Faire Wahrnehmung

Der Server bestimmt das Wetter an jeder Position und prüft, welche Ziele ein Beobachter wahrnimmt. Der Client bildet die Grenze mit atmosphärischer Trübung ab. Auch bei niedriger Grafik bleiben die Regeln identisch.

| Wirkung im Freien | Leicht | Stark |
| --- | ---: | ---: |
| Regen, maximale Sicht bei Tag | 42 m | 30 m |
| Schnee | 38 m | 22 m |
| Nebel | 32 m | 16 m |
| Staub in einer trockenen Windphase | 42 m | 28 m |

- Die freie Tagessicht einer Figur beträgt derzeit 48 m. Der stärkste zutreffende Abzug begrenzt diese Sicht. Bei Nacht gilt die engere Grenze aus Licht und Wetter. Eine Fackel hilft im Dunkeln, durchdringt aber keine Nebelbank. Tageslicht, Lagerfeuer, Deckung, Tarnung und Sichtlinien bleiben wirksam.
- Für Menschen und KI-Abenteurer gelten dieselben Grenzen. Monster, Wachen und Begleiter behalten ihre artspezifischen Basisreichweiten. Bei der ersten Entdeckung wird die Basis mit dem Wetterfaktor aus der Tabelle relativ zu 48 m skaliert. Ein gewöhnliches Monster mit 13 m Basis erkennt im leichten Nebel ein offen stehendes Ziel auf rund 8,7 m. Die Sichtobergrenze gilt auch beim Verfolgen. Der Wetterabzug wird nur einmal berechnet.
- Bei unterschiedlichem Wetter an beiden Enden zählt der tatsächlich durchquerte Abschnitt. Dafür wenige vorberechnete Zellen entlang der Sichtlinie auswerten, in beiden Richtungen gleich. Eine dichte Nebelbank zwischen zwei klaren Punkten wirkt, ein einzelner Schritt über eine Grenze führt zu keinem abrupten Sichtwechsel. Deckung bleibt eine eigene harte Prüfung.
- **Wind nach der gewünschten Spielregel.** Wer sich gegen den Wind auf ein Wesen zubewegt, fällt früher auf. Bei Rückenwind gelingt die Annäherung leichter. Leichter Wind verändert die Entdeckungsdistanz um höchstens ±8 %, starker um ±18 %. Aus Bewegungsrichtung und lokaler Windrichtung wird ein stufenloser Wert berechnet. Querwind, Stillstand und Windstille sind neutral. Die Regel betrifft Aufmerksamkeit und Bewegung, keine Geruchssimulation. Für 13 m Basis ergeben sich bei starkem Wind und klarer Sicht rund 15,3 m gegen den Wind und 10,7 m mit Rückenwind. Die Sichtobergrenze bleibt bestehen. Ein kleiner Pfeil bei der Wetteranzeige zeigt, wohin der Wind weht. Beim Schleichen erklärt ein kurzer Hinweis den Vor- oder Nachteil.
- Bei Sichtverlust endet die präzise Zielverfolgung. Zwei bis vier Sekunden Suche am letzten bekannten Ort erhalten einen natürlichen Übergang. Treffergeräusche oder Warnrufe dürfen zum Nachsehen bewegen. Sie liefern keine laufenden Koordinaten. Ein bereits abgefeuertes Geschoss fliegt weiter. Freies Wirken, Flächenschaden und Bodeneffekte bleiben möglich. Verdeckte Ziele können weder automatisch ausgewählt noch von der KI punktgenau anvisiert werden.
- Dieselbe Prüfung gilt für übermittelte Gegner, Namensschilder, Minikarte, Autoangriff, gezielte Fähigkeiten, Begleiter, Rudelrufe, Wachen, KI-Entscheidungen und die Eingaben der Kampfmodelle. Auch Ereignisgegner und Gegenwehr dürfen sie nicht umgehen. Erkundete Wege, Gruppenstatus und bekannte Ereignisorte bleiben erhalten. Sie verraten keine unsichtbaren Gegner. Gefahrenflächen und Warnungen vor Bossangriffen bleiben lesbar, auch wenn der Angreifer außerhalb der Sicht steht.

## Wetterverwaltung an einem Ort

Der bestehende Bereich **Admin → Weltregeln → Wetter** wird für beide Admin-Einstiege erweitert.

1. **Überblick** zeigt je Region aktuelles Wetter, Stärke, Windpfeil, Sicht bei Tag, Restzeit und Quelle. Die eigene Region ist zuerst sichtbar.
2. **Automatik** bietet Aus, Selten, Regional und Häufiger sowie Dauer und eine Obergrenze für starke Phasen. Regional verwendet die Tabelle. Unter Details lassen sich je Region Regen, Schnee, Nebel und Wind getrennt gewichten oder sperren. Eine Vorschau nennt erwartete Minuten pro Stunde. Ein Zurücksetzen stellt die Regionalwerte wieder her.
3. **Jetzt auslösen** bietet eigene Umgebung, gewählte Region oder ganze Welt, vier Stufenregler, Windrichtung, Dauer und eine Vorschau der Sicht. Beispiele sind 60 Sekunden dichter Nebel am eigenen Ort oder drei Minuten Schneefall in Nordlicht. Unvereinbare Kombinationen werden vorab erklärt. Ein weltweiter Niederschlag respektiert die Schneegrenze. Ein ausdrücklich regionaler Test darf vom normalen Klima abweichen. „Beenden“ führt sanft zur laufenden Automatik zurück.
4. **Berechtigung und Erhalt.** Der Server prüft Adminrechte, Kombinationen, Gültigkeitsbereich, Ablauf und Werte. Zeitlich begrenzte Eingriffe überstehen einen Neustart mit ihrer ursprünglichen Endzeit. Ein lokaler Test überschreibt keine gespeicherten Standardwerte. Bestehende erzwungene Wetterlagen bleiben sichtbar und manuell aufhebbar. Bestehende abweichende Niederschlagswerte und Intervalle werden übernommen, ein bisheriger Wert von null bleibt null. Die ursprüngliche Standardkonfiguration erhält das regionale Profil. Vorschau und Migrationshinweis machen die Änderung nachvollziehbar.

## Weltereignisse

Die Kopplung ist optional. Ein Ereignis kann beim Start einmalig mit 30 % Wahrscheinlichkeit eine passende leichte Wetterphase anregen. Sie bleibt im Gebiet des Ereignisses und klingt außerhalb weich ab. Regelmäßige Wetterpausen und das regionale Zeitbudget gelten weiter. Ein manueller Eingriff hat Vorrang. Ein Ereignis startet und endet auch ohne Wetter.

| Ereignis | Passendes Wetter |
| --- | --- |
| Der eisige Marsch | Schneetreiben kündigt die nächste Welle an. |
| Geisterzug | Bodennahe Nebelschwaden ziehen auf die Straße. |
| Brandstifter im Hain | Trockener Wind trägt Funken. Das Wetter entscheidet die Löschaufgabe nicht automatisch. |
| Die Belagerung | Wind treibt vor den Angreifern Staub oder Blätter über den Weg. |
| Sternenregen | Eine Wolkenlücke gibt den Himmel frei. Die Fundstücke bleiben auffindbar. |

Feste Wegpunkte bleiben für einen Angriffstrupp erreichbar. Das Wissen um das Stadttor gibt ihm keine Kenntnis über versteckte Spieler. Starke Wetterwechsel mitten in Boss-Spezialangriffen werden von der Ereigniskopplung nie erzwungen.

## Umsetzung und Messung

- **W01 – Klima und Verwaltung.** `client/climate.js` um gemeinsame Ortsprofile und zeitabhängige Wetterfelder erweitern. Der Server verwaltet wenige Zellen mit Start, Ende, Windvektor und Stärke. Große zusammenhängende Gebiete teilen sich ziehende Fronten. Fester Weltwert und Zeitfenster erlauben Neustarts ohne Neuwürfeln. In `server/accounts.js` Einstellungen validieren, in `client/admin.js` Vorschau und Befehle bereitstellen. Alle Oberflächentexte und das Handbuch in Deutsch, Englisch, Französisch und Spanisch pflegen.
- **W02 – Wahrnehmung.** Eine gemeinsame Prüfung für Sicht, Aufmerksamkeit und Verfolgung ergänzen. `server/game.js` mit Sichtweite, Zielwahl und übertragenen Figuren, `server/decisions.js`, `server/companionCombat.js`, Wachen und Kampflogik einbeziehen. Die Lernarena bekommt dieselben gefilterten Beobachtungen. Erst Entfernung und Region prüfen, dann bei Bedarf die Sichtlinie. Wetterwerte kurz je Zelle wiederverwenden. Zielgültigkeit beim Auslösen unmittelbar prüfen.
- **W03 – Atmosphäre.** Den bestehenden 3D-Niederschlag wiederverwenden. Nebel über die vorhandene Szenentrübung und wenige bodennahe Schwaden erzeugen. Höchstens ein naher Staubteufel und drei wiederverwendete, rollende 3D-Steppenläufer je Ansicht. Auf niedriger Stufe eine Pflanze und vereinfachter Wirbel. Stadtwege, Wasser und Gebäude aussparen. Kein Physikkörper oder Netzwerkobjekt pro Blatt. Wind steuert auch Rauch, Bäume, Schilder, Wellen und Geräusche. Blitze ohne zusätzliche Schattenberechnung und mit reduzierbarer Helligkeit. Keine schnellen Blitzfolgen.
- **W04 – Spielwelt.** Wetter am Lagerfeuer, am brennenden Baum und am Boot abfragen. Die bestehenden Auswirkungen auf Feuer erhalten, Nebel allein löscht kein Feuer. Wetter in Gesprächen und Aufträgen am Ort des Sprechers bestimmen. Die Ereigniskopplung und ihre Prioritäten prüfen. Nur die nächste Umgebung und Änderungen an die Clients senden.
- **W05 – Abnahme.** 100 simulierte Stunden pro Profil auf Anteile, Pausen und Neustarts prüfen. Grenzwege in beide Richtungen, Gegenwind, Schleichen, Nacht, Sichtverlust, Teamkämpfe und Ereignisse vergleichen. Gleichen Weg bei klarem und starkem Wetter auf dem iPad wiederholen. Zielwerte sind höchstens 5 % zusätzliche Bildzeit im 95. Perzentil, unter 1 ms zusätzliche Serverzeit je Takt bei gleicher Last und keine neuen Hänger beim Übergang. Bei Überschreitung zuerst Dekoration und Partikeldichte reduzieren. Anschließend die kleinsten und größten Sichtweiten im echten Spiel beurteilen.

## Bezug zu KI-Begleitern

Die KI kann heute selbst zähmen, aufnehmen und füttern. Ohne eigene Moduswahl gilt Defensiv. Ein späterer Ausbau könnte beim Zähmen Friedlich, bei einem bewusst eröffneten Fernkampf Unterstützend und bei Rückzug oder Heilerrolle Defensiv wählen. Die Figur würde nur tatsächlich wahrgenommene Ziele berücksichtigen und bei kurzen Böen nicht ständig umschalten. Eigenständige Moduswahl ist ein separater Vorschlag.
