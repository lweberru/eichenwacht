# Regionales Wetter und Wahrnehmung

Stand 1.3.152 · 31. Dezember 2026 · vorbereitet. Startwerte für den Spieltest. Die Wetterverwaltung ist über die Figurenwahl und im Spiel erreichbar.

## Das Spielerlebnis

Wer morgens durchs Irrlichtermoor zieht, sieht Nebel zwischen den Binsen. Auf dem Weg nach oben liegen die Baumkronen schon in der Sonne. Zur gleichen Zeit kann in Nordlicht Schnee fallen und ein trockener Wirbel über die Kupfersteppe ziehen. Zwei Spieler am selben Wegweiser erleben dieselbe Böe. Wer den Wald kennt, kann das Wetter bei der Annäherung an ein Rudel nutzen.

Die Automatik teilt die Welt in sechs Landschaftstypen mit einer gemeinsamen Schneegrenze für Nordlicht und Eisbucht ein. Zwei Orte im gleichen Klima teilen sich Wetterfronten mit einem kleinen zeitlichen Versatz. Weder der Name eines Stadtviertels noch das Betreten eines Hofes startet einen Wetterwechsel.

## Nebelschwaden und Gewitter · 1.3.152

Bodennahe Nebelschwaden ziehen unterschiedlich schnell mit dem Wind. Sie verformen sich und lassen Lücken frei. Der entfernte Dunst setzt bei Nebel später ein. Die spielerischen Sichtgrenzen für Menschen, KI-Spieler und Monster bleiben gleich. Eine optische Lücke erweitert die Zielreichweite nicht.

Starkregen bringt alle 8 bis 14 Sekunden einen verzweigten Blitz mit kurzem Lichtschein in der Landschaft. Der Donner folgt je nach Entfernung nach etwa 0,4 bis 2,6 Sekunden. Unter **Zahnrad → Ton & Stimme → Wetter** regelst du ihn zusammen mit dem Regen. Die Geräteeinstellung für reduzierte Bewegung unterdrückt Blitz und Aufleuchten. Schneesturm und leichter Regen bleiben ohne Gewitter.

Bei jedem vierten Blitz sucht der Server draußen bei anwesenden Spielern in 8 bis 26 Metern Entfernung einen passenden Baum. Am Baum muss es ebenfalls stark regnen. Geschützte Ereignisbäume, bereits gefällte oder brennende Bäume und Ortschaften bleiben verschont. Wenn kein Baum infrage kommt, bleibt es beim Licht- und Toneffekt.

Alle in der Nähe sehen dasselbe Feuer. Du kannst es am Baum für acht Ausdauer oder mit geeigneter Eismagie löschen. Nach neun Sekunden erlischt es von selbst. Der Baum bleibt erhalten. Der Einschlag verletzt niemanden, löst keinen Flächenbrand aus und verändert kein Karma.

Zum Ausprobieren unter **Admin → Wetter** am Waldrand erst dichten Nebel mit leichtem Wind starten, dann mindestens eine Minute lang starken Regen. Beobachte die Abstände zwischen Blitz und Donner, das Erlöschen eines Baumbrands sowie die Wirkung des Wetterreglers.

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

Die Wintergrenze aus `winter(x,z)` einschließlich Eisbucht hat Vorrang. Offene Höhen und die Nordküste erhalten bei Wetter häufiger begleitenden Wind. Innenräume, Höhlen und Duellarenen behalten ihre eigenen Sichtregeln. Lokale Details wie zusätzlicher Dunst im Nachtforst und Tropfen an einzelnen Zweigen bleiben Gestaltungsideen.

**Rhythmus** · Die Automatik verwendet standardmäßig zwei echte Minuten pro Wetterphase. Aus 20 % Wetterzeit ergeben sich damit acht ruhige Minuten vor der nächsten Phase. Der starke Anteil ist darin enthalten. Bei kleinen Anteilen bündelt die Automatik starke Sekunden über mehrere Phasen. Der Beginn und das Ende natürlicher Wetterlagen haben zwölf Sekunden Übergang. Nächtliche Phasen gewichten Nebel höher. Die Startwerte sind bewusst zurückhaltend. Bei explizit hohen Einstellungen kann auch dauernd Wetter herrschen.

**Vier getrennte Stufenregler.** Regen, Schnee, Nebel und Wind kennen jeweils aus, leicht und stark. Regen und Schnee schließen sich aus. Starkregen bedeutet immer Gewitter mit sichtbarem Blitz und entfernungsabhängig verzögertem Donner. Starker Schnee erscheint als Schneesturm. Keine zufälligen Blitztode. Die Automatik kombiniert höchstens ein vorherrschendes Phänomen mit Wind oder leichtem Dunst. Ein Schneesturm ist eine gemeinsame Spitze. Nebel und Niederschlag stapeln keine Sichtabzüge.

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

Öffne **Admin → Wetter**. Die sechs Kacheln zeigen Wetter, Richtung, Herkunft, Restzeit und maximale Tagessicht für einen Referenzpunkt pro Landschaft. Ein Klick wählt die Landschaft in beiden Formularen. **Aktualisieren** holt den neuen Stand.

1. **Wetter direkt steuern** gilt für eine Landschaft, die ganze Welt oder 55 m um die beim Auslösen gespeicherte Position der eigenen Figur im Freien. Wähle je Wetterart Aus, Leicht oder Stark, Windrichtung und 10 bis 3.600 Sekunden. Die Vorschau zeigt die Kombination und die Sicht am Tag. Eine weltweite Regenphase wird im Norden zu Schnee. Regional und lokal lassen sich auch ungewöhnliche Kombinationen testen. Start und Stopp wirken sofort.
2. **Wetter stoppen** unterbricht das Wetter im ausgewählten Gebiet für ein Automatikintervall. Weltweit beendet es auch bestehende lokale Tests. **Alle Eingriffe beenden** entfernt Tests, Pausen, aktive Ereignisphasen und alte Dauerwettervorgaben. Die gespeicherten Werte der Automatik bleiben erhalten. Für dauerhaft ruhiges Wetter zusätzlich die Automatik deaktivieren und speichern.
3. **Automatik für die Welt** bestimmt, ob automatisch Wetter entsteht, wie lange eine Phase dauert (1 bis 10 Minuten) und wie oft Weltereignisse ohne eigenen Prozentwert Wetter auslösen (0 bis 100 %, Startwert 30 %). Unter **Wahrnehmung** ändern Admins Windwirkung (0 bis 50 %, stark mindestens so viel wie leicht) und den Anteil des Sichtabzugs (0 bis 100 %). Bei 50 % Sichtabzug begrenzt dichter Nebel die Sicht auf 32 m. Bei 0 % bleiben die Wettereffekte sichtbar.
4. **Regionales Klima** setzt die Wetterzeit und ihren starken Anteil jeweils in Prozent der Gesamtzeit. Beispiel Wald mit 20 % und 3 % ergibt pro Stunde im Mittel 12 Minuten Wetter, darunter 1,8 Minuten stark. Die Gewichte sind relativ. 60 und 30 machen die erste Art doppelt so wahrscheinlich wie die zweite. Null schaltet diese Art in der normalen Auswahl ab. **Speichern** übernimmt die Weltwerte und die ausgewählte Landschaft. **Region zurücksetzen** stellt deren Startwerte wieder her.
5. Die Reihenfolge ist lokal, regional, weltweit, bisheriges Dauerwetter, Ereignis, Automatik. Die erste passende Vorgabe gewinnt. Alte manuelle Vorgaben enden auch beim Speichern der neuen Automatik. Die Migration übernimmt die bisherige Dauer. Ein reduzierter Niederschlagswert begrenzt die reguläre Regen- und Schneezeit je Landschaft nach oben. Null bleibt trocken. Erhöhte Werte führen zu zusätzlicher Niederschlagszeit. Das Verhältnis von Nebel zu Wind bleibt regional erhalten. Der frühere Standardwert 20 erhält die sechs unveränderten Profile.

## Weltereignisse

Unter **Admin → Wetter → Wetter je Weltereignis** oder über den gleichnamigen Knopf unter **Weltereignisse & Weltbosse** lassen sich alle 17 Ereignisarten einzeln einstellen. Eine Zeile gilt für alle Schwierigkeitsgrade und Elitevarianten. Änderungen bleiben markiert, bis du **Wetterregeln speichern** drückst.

- **Chance (%)** leer lassen oder löschen, um dem Weltstandard zu folgen. Die grau angezeigte Zahl ist dieser Standard. Eine eingegebene ganze Zahl von 0 bis 100 gilt unabhängig von späteren Änderungen am Weltstandard. 0 % beendet auch einen laufenden Wetterbeitrag dieses Ereignisses. Die natürliche Wetterlage kann weiterhin Regen, Nebel oder Wind bringen.
- **Wetterstärke** wird unabhängig von der Chance gespeichert. Bei 70 % und dichtem Nebel entscheidet ein einzelner Wurf beim Start des Geisterzugs über den Nebel. Weitere Wellen würfeln nicht erneut. Stärke und Änderungen zwischen positiven Wahrscheinlichkeiten gelten ab dem nächsten Ereignisstart. Als Ausgangswert gilt überall die erste Stufe.
- **Weltweit abschalten** über die Wetterautomatik. Ein Weltstandard von 0 % erlaubt weiterhin ausdrücklich eingestellte Ausnahmen. Bei ausgeschalteter Automatik ruhen auch diese. Manuelle Tests haben weiterhin Vorrang.
- **Voraussetzungen** sind eine aktive Region, eine passende Wetterart und eine abgelaufene Kopplungspause. Im Norden wird Regen zu Schnee. Beide Eisereignisse dürfen auch in einer Regenregion Schnee bringen. Bei einer Kopplung beginnt die zusätzliche Phase frühestens zwölf Sekunden vor der angekündigten Ankunft und dauert ab Ankunft höchstens 90 Sekunden. Im Anschluss sind vier Minuten Pause für weitere Kopplungen in derselben Landschaft vorgesehen. Die Phase endet spätestens mit dem Ereignis. Wetterpausen und manuelle Eingriffe überdecken das Ereigniswetter.
- Der Server speichert nur Abweichungen unter `regionalSky.config.eventRules`. Bestehende Welten ohne diese Einträge erben den aktuellen Weltstandard. Die Einstellungen verändern weder die Häufigkeit der Weltereignisse selbst noch die gespeicherten regionalen Wetteranteile.

| Weltereignis | Erste Stufe | Zweite Stufe |
| --- | --- | --- |
| Der eisige Marsch, Der ewige Winter | Schneefall | Schneesturm |
| Geisterzug, Die Nacht der Wölfe, Die Brut der Spinnenkönigin, Die Seuche von Eichenwacht, Die Blutmondnacht | Nebel | Dichter Nebel |
| Orkbande, Sturm auf den Sonnenhof, Brandstifter im Hain, Der Riss zur Unterwelt, Die Belagerung | Windig | Starkwind |
| Drachenüberfall, Der Schatz der Räuber, Die schwarzen Segel, Das Erwachen der drei Drachen | Regen | Gewitter |
| Sternenregen | Aufklaren im Umkreis von 65 m | Aufklaren im Umkreis von 100 m |

Feste Wegpunkte bleiben für einen Angriffstrupp erreichbar. Das Wissen um das Stadttor gibt ihm keine Kenntnis über versteckte Spieler. Starke Wetterwechsel mitten in Boss-Spezialangriffen werden von der Ereigniskopplung nie erzwungen.

## Umsetzung und Messung

- **W01** · In `client/climate.js` liegen die Profile, Sichtweiten und die Schneegrenze. `server/regionalWeather.js` berechnet die örtliche Lage und verwaltet `regionalSky` im Weltspielstand. Die Konfiguration, laufende Vorgaben mit absoluter Endzeit und der Ereigniszustand bleiben beim Neustart erhalten. `server/accounts.js` prüft die Berechtigung. `client/climateAdmin.js` zeigt Vorschau und Formulare.
- **W02** · Je 4-m-Zelle und halber Sekunde wird das Wetter wiederverwendet. Eine Sichtlinie benötigt höchstens acht Stichproben. Spielwelt, Zielwahl, Wachen, Begleiter und KI verwenden die Wetterprüfung. Jagdgebiete bleiben ansteuerbar. Die Kampfbeobachtungen werden gefiltert, die Modellgewichte bleiben unverändert. Isolierte Trainingsläufe ohne regionales Wetter bleiben als Vergleich möglich.
- **W03** · `client/precipitation.js`, `client/horizon.js` und `client/weatherScenery.js` teilen sich die Arbeit. Maximal ein naher Wirbel mit 82 Schmutzpartikeln und drei rollenden Pflanzen aus verzweigter Geometrie, auf niedriger Stufe 32 Partikel und eine Pflanze. Wege, Wasser, Stadtgrenzen und feste Hindernisse werden beim Suchen freier Bahnen berücksichtigt. Bodennahe Schwaden nutzen je nach Dichte 14 oder 22 Instanzen, bei niedriger Qualität 6 oder 9, in einem Zeichenaufruf. Das Material nutzt die vorhandene Rauschtextur der Oberflächen. Verästelte Blitze und verzögerter Donner teilen einen Zeit- und Ortsbezug. Reduzierte Bewegung unterdrückt die Blitze. Die Dekoration erzeugt keine Netzwerkobjekte.
- **Blitze** · `client/climate.js` gibt den gemeinsamen Zeitpunkt vor. Reine Landschaftsblitze wählen einmalig einen Punkt im Sichtfeld des jeweiligen Spielers. Der Baumtreffer hat Vorrang und kommt als Eintrag in `blazes` mit der Nummer des Einschlags vom Server. `server/elements.js` prüft pro möglichem Baumtreffer einmal die Umgebung anwesender Spieler. Das Feuer nutzt die bereits vorhandenen Flammen, Funken, Rauch und Löschaktionen. Es entstehen keine neuen Lichtquellen und keine zusätzliche Nachricht pro Bild.
- **W04** · Lokale Wetterabfragen steuern die bestehenden Effekte auf Lagerfeuer, brennende Bäume und Boote. Gespräche erhalten die Wetterlage der Figur. Für ältere Abfragen mit einem einzelnen Wetterfeld dient Lichtfurt als Bezugspunkt. Die Spielanzeige, Verwaltung und das Handbuch sind in vier Sprachen verfügbar.
- **W05** · `tests/regionalWeather.test.js` simuliert je Profil 100 Stunden, prüft Speicherung, ungültige Werte, Sicht, Wind, Kopplung, Moduswahl und die Anzahl wiederverwendeter 3D-Objekte. `tests/network.test.js` prüft Adminrechte, Auslösen und Stoppen. Zum Praxistest die gleiche Strecke bei klarem Wetter, starkem Schneefall und dichtem Nebel auf dem iPad wiederholen. Messziel sind höchstens 5 % mehr Bildzeit im 95. Perzentil. Ein echter iPad-Vergleich steht noch aus.

## Bezug zu KI-Begleitern

Die KI wählt für das aktive Tier je nach Rolle und Situation Friedlich, Defensiv oder Unterstützend. Details stehen in [BEGLEITER.md](BEGLEITER.md). Die Auswahl des Stallbewohners bleibt davon unabhängig.
