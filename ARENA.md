# Arenen der Krone

Die Krone lädt zur Saison über acht Wochen. Freies PvP bleibt ein Teil der Welt. Das Übungsduell bleibt die frei besetzbare Probe. Für die Liga wählt ausschließlich der Server die Gegenpartei. Die Lernarena für das Training der Kampfmodelle bleibt technisch unabhängig.

## PvP und Heilung im 4 gegen 4 · 1.3.174

Für direkte Waffenangriffe, Kampfkünste und Schadenszauber gilt vor Rundung und Schadensgrenzen ein Zuschlag von 4 %. Bei Waffenschüssen mit Bogen oder Armbrust beträgt er stattdessen 6 %, bei Feuerring, Kettenblitz, Sternenfall und Meteoritenschauer 8 %. Die Zuschläge werden nicht addiert. Das gilt auch im freien PvP. Heilwerte und PvE-Schaden bleiben gleich. Die [Frostlanze](docs/SPEZIALISIERUNGEN.md) kann ab 25 Frostpunkten eine Heilung unterbrechen.

### Vergleich mit 1.3.173

Je Stand 48 simulierte Kämpfe mit [leagueBalance](tools/leagueBalance.mjs), Rang 75, vier Plätzen, je zwei Startwerten und vertauschten Seiten. K steht für Krieger mit Angriff, J für Scharfschütze. Magier spielten je Seite in der Reihenfolge Licht, Frost und Feuer mit je 75 Punkten. Der Vergleich umfasst die neue Frostlanze und die Schadensanpassungen zusammen.

| Paarung | Kämpfe pro Stand | Mittlere Dauer vorher | Mittlere Dauer danach |
| --- | ---: | ---: | ---: |
| KJMM gegen KJMM | 16 | 148 s | 120 s |
| KKJM gegen KJMM | 16 | 99 s | 96 s |
| KJMM gegen KMMM | 16 | 206 s | 200 s |
| Insgesamt | 48 | 151 s | 138 s |

27 der 48 Vergleichspaare endeten schneller. Der Median aller Kämpfe sank von 126,5 auf 121 Sekunden, die Zahl der Zeitlimits von zwei auf eines. Die über die Unterstützungsfunktion gemessene Heilung entsprach vorher 79,7 % des erfassten Schadens, danach 78,2 %. Das misst nur die dort erfassten Heilungen. Mit drei Magiern auf einer Seite stieg der Median sogar von 195 auf 205 Sekunden. Diese kleine KI-Stichprobe erlaubt keine allgemeine Aussage über von Menschen gespielte Teams.

## A01 · Getrennte Kämpfe

Eine Partie gehört genau einem Spielserver. Pro Match gibt es eine abgeschlossene Simulation mit höchstens acht kurzlebigen Kopien. Gespeichert werden die Originale, die Saison und abgeschlossene Ergebnisse. Ein Neustart verwirft offene Suchen und laufende Kämpfe ohne Niederlage. Die Rückkehr erfolgt am bisherigen Standort. Keine Beute, Übung, Todesstrafe, Karmaänderung oder Abnutzung in der Außenwelt.

Eigene Fertigkeiten, freigeschaltete Bücher, Ausrüstung, Runen und Runenwörter zählen. Start mit vollen Lebenspunkten, Mana und Ausdauer, ohne externe Verstärkungen, Reittiere oder Begleiter. **Kein Verbrauch eigener Ressourcen.** Kräuter, Zauberreagenzien und Pfeile sind für Angriffe und Kampfkünste unbegrenzt, selbst mit leerem Rucksack. Mana, Ausdauer, Vorbereitungszeiten und Abklingzeiten gelten. Zwei temporäre Heiltränke pro Runde. Keine mitgebrachten Verbrauchsboni.

### Fähigkeiten in der Liga

Heimkehr, Teamportal, Verkleidung und Laternenlicht sind gesperrt. Verspotten, Musizieren und Alltagsaktionen entfallen. Meditation und Unsichtbarkeit bleiben einsetzbar. Heilung, Mondschutz und Lebensstrom erreichen ab dem Öffnen des Gitters die eigene Figur oder ein gewähltes lebendes Teammitglied bis 32 m bei freier Sicht. Wähle dafür den Lebensbalken oder die Figur. Chor des Lebens und Sternenwall wirken bis 36 m auch hinter Deckung. Das Lichtgebet funktioniert auch allein. Seine Glocke folgt der zaubernden Figur zehn Sekunden lang. Die eigene Seite erhält innerhalb von 14 m auch hinter Deckung 25 % Schutz und bis zu elf Heilwellen. Die Wellen heilen sofort und danach jede Sekunde. Wer die Glocke verlässt, verliert den Schutz. Mehrere Glocken stapeln sich nicht. Die Abklingzeit beträgt 120 Sekunden. Chor des Lebens, Sternenwall, Leibwache und Rettungssprung stehen im 2 gegen 2 und 4 gegen 4 bereit. Gildenzugehörigkeit hat in der Arena keine Wirkung. Ausgeschiedene bleiben draußen. Die sechs Flächenzauber nutzen die Wände und Hindernisse der jeweiligen Arena als Grenzen für ihre Zielwahl. In der Außenwelt gelten weiterhin die normalen Regeln.

**Zielwahl für Flächenzauber** · In Arena, Duell und Spielwelt hat deine Auswahl Vorrang. Ohne gültige Auswahl zählt zuerst der letzte erreichbare Angreifer, der dich in den vergangenen zwölf Sekunden verletzt hat. Danach folgen das Ziel des automatischen Angriffs und der nächste Gegner in der schmalen Blickrichtung. Eine ungültige Auswahl löst einen kurzen Hinweis aus. Verlierst du das Ziel während der Vorbereitung, bricht der Zauber ohne Verbrauch ab. Ein ausdrücklich gewählter Bodenpunkt bleibt erhalten.

## A02 · Königshof

Goldhains heller Steinboden mit vier Säulen und einem kleinen, zweistufigen Brunnen. Das runde Becken misst 3,10 m im Durchmesser. Der direkte Weg ist versperrt, der kurze Umfang ermöglicht es Verfolgern, die andere Seite abzuschneiden. Alle vier Hauptplätze messen 64 × 64 m. An zwei gegenüberliegenden Seiten sitzt je eine eigene quadratische Startkammer von 8 × 8 m außerhalb des Felds. Nur die beiden 8 m breiten Übergänge haben Gitter. Die Kammern bleiben nach dem Öffnen zugänglich. Die Minikarte zeichnet den Umriss und bis zur Freigabe die beiden Gitter. Symmetrische Startpunkte und freie Ausweichwege. Die Geometrie für Bewegung und Deckung ist auf Client und Server identisch. Zielwerte unter 30 Zeichenaufrufen und 60.000 Dreiecken für den Raum, 20 Simulationstakte pro Sekunde, möglichst stabile 60 Bilder pro Sekunde im 4 gegen 4 auf dem iPad. Das letzte Ziel benötigt eine Messung am Gerät. Vier statische Bäume in der Frostfeste dienen als Deckung. Die Räume verzichten auf Wetterpartikel, NPCs und animierte Landschaft. Die Gitter, Figuren und lesbare Kampfhinweise haben Vorrang.

## A03 · Ablauf

Nach der Annahme starten beide Seiten in getrennten Boxen. 15 Sekunden zum Betrachten der Gegner und zum Waffenwechsel. Ab Öffnung der Gitter bleibt der Kampfmodus bis zum Rundenende aktiv. Auch nach einer längeren Pause bleiben Schnellwechsel und Waffenausrüstung gesperrt. Ein akustischer Countdown begleitet die letzten Sekunden. Erst mit der Freigabe durch den Server öffnen sich die Gitter. Eine Runde dauert höchstens drei, vier oder fünf Minuten für 1 gegen 1, 2 gegen 2 oder 4 gegen 4. In der zweiten Hälfte sinkt die Heilwirkung linear bis auf die Hälfte.

Wer fällt, darf die eigene Seite weiter beobachten. Sind alle einer Seite ausgeschieden, endet die Runde. Bei Zeitablauf zählen zuerst die Überlebenden und danach die Summe der verbleibenden Lebensanteile bezogen auf die volle Anfangsbesetzung. Gleichstand ist ein Remis. Ein Verbindungsabbruch lässt die Kopie 30 Sekunden angreifbar. Eine Rückkehr ist während dieser Frist möglich. Aufgeben scheidet sofort aus.

### Rundenende ab 1.3.145

Nach dem letzten Treffer oder bei Zeitablauf bleibt die Arena acht Sekunden im Hintergrund stehen. Auf der Ergebnistafel steht deine Seite immer links. Sie zeigt Sieg, Niederlage oder Unentschieden, beide Aufstellungen, die Dauer und die Zahl der Überlebenden. Entscheidet bei Zeitablauf das Restleben, siehst du die verbleibenden Lebenspunkte beider Seiten in Prozent der jeweiligen vollen Teamstärke. Deine neue persönliche Wertung steht neben der Änderung. Dazu kommen im Doppel und Vierer die Änderung der Teamwertung sowie in allen Formaten deine verdienten Kronenmarken.

Nach drei Sekunden beginnt der sichtbare Fünf-Sekunden-Countdown. Alle kehren gemeinsam an ihren Ausgangsort zurück. Die [Liga](server/league.js) wertet jede Runde beim Kampfende genau einmal, sperrt weitere Aktionen und übermittelt jeder Figur nur ihre eigenen Wertungsänderungen und Marken. Bei kurzer Trennung zeigt die [Ergebnistafel](client/arenaResult.js) nach der Wiederanmeldung die verbleibende Zeit. Reine KI-Runden ohne Zuschauer kehren sofort zurück. Das freie Übungsduell bleibt unverändert.

## A04 · Suche

Die Krone im Spielmenü öffnet die Arena direkt. **Antreten** enthält Format, Besetzung und Spielersuche. **Rangliste** enthält die Saisonwerte, einzelne Aufstellungen, letzte Kämpfe und Vorsaison. **Belohnungen** zeigt die Kronenmarken und Titel. Die Wahl der Rangliste ändert das Format für den nächsten Kampf nicht. Eine laufende Suche oder Zusage bleibt in allen drei Ansichten bedienbar.

Im 1 vs 1 startet man allein. Im 4 vs 4 braucht man ein vollständiges Team. Im 2 vs 2 kann man als festes Paar antreten oder allein **Partner suchen** wählen. Die Leitung eröffnet die Anmeldung, jedes menschliche Mitglied bestätigt. Während der Suche bleibt das Spiel bedienbar. Eine geänderte Besetzung hebt die Anmeldung auf. Bei einem Treffer haben alle 20 Sekunden zur Annahme. Der Server kontrolliert Verfügbarkeit und Besetzung nochmals vor dem Wechsel. Eine abgewiesene Gegenseite soll ihren Platz behalten. Optional sind nur menschliche Gegner zulässig.

### Akustische Zusageaufforderung ab 1.3.160

Sobald die Arena deine Zusage braucht, hörst du einmal einen Doppelton. Die Teamabfrage und die gefundene Partie zählen getrennt. Der Regler **Effekte** bestimmt die Lautstärke. Auch im Hintergrund bleibt der Hinweis hörbar, solange der Browser die Spielseite und den Ton weiterlaufen lässt. Bei ausgeschaltetem Spielton bleibt er stumm.

Der Spielclient prüft jede eingehende Zustandsmeldung unabhängig vom Zeichnen der Szene. Die Kennung der Anfrage oder der Paarung verhindert Wiederholungen während des Countdowns. Hintergrundmusik und gewöhnliche Effekte bleiben im verdeckten Tab stumm. Nach Ablauf der Frist wird kein Ton nachgeholt.

### Sammeln während der Suche ab 1.3.153

Laufen, Kräuterpflücken, Holzfällen, Schürfen, Ernten und Angeln lassen das Ticket und die bisherige Wartezeit bestehen. Das gilt auch für jedes Mitglied eines angemeldeten Teams. Bei der Übernahme in die Arena endet ein angefangener Sammelvorgang ohne zusätzliche Beute. Fertige Erträge bleiben erhalten. Die Annahmefrist und der Abbruch bei Kampf, Handel, Vorratsherstellung, Reiten, Bootsfahrt, Instanzwechsel oder einer ungültig gewordenen Teamzusammensetzung gelten weiter. Die Prüfung liegt in `server/league.js` und der Wechsel in die Kampfsimulation in `server/duels.js`.

### Zufälliges Doppel ab 1.3.143

Die Einzelanmeldung zum Doppel bleibt in der Zweierwertung. Der Server bevorzugt passende Menschen und lost unter ähnlich guten Kandidaten. Dabei berücksichtigt er die persönliche Zweierwertung, Ausrüstung, Sperrliste und Kontozugehörigkeit. Wenn beide Menschen zusammen spielen, gilt die strengere KI-Einstellung. Bei „Mit KI“ darf standardmäßig nach zehn Sekunden auch eine freie KI einspringen. Das Duo kann auf andere Zufallsduos oder feste Teams treffen.

Beide Einzelanmeldungen bleiben bis zur Annahme getrennt. Bei der Zusage sieht jeder seinen Partner. Wer ablehnt, die Welt verlässt oder ein Team bildet, scheidet aus der Suche aus. Andere angemeldete Spieler behalten ihre Wartezeit. Das gemeinsame Team existiert nur im Kampf. Das Ergebnis zählt für die persönliche Zweierwertung und die konkrete Aufstellung. Die Weltgruppe ändert sich dadurch nicht.

Wertungsfenster ±100 Punkte, nach 30 Sekunden ±175, nach 60 Sekunden ±250, nach 120 Sekunden ±350. Ein großes Gefälle bei Waffenfertigkeiten und Ausstattung bleibt ein Ausschlussgrund. Unsicherheit, Erfahrung der Aufstellung und Wiederholungen fließen in die Auswahl ein. Keine freien Herausforderungen mit Ligapunkten.

## A05 · Wertung

Glicko-2 mit einer Wertungsperiode pro Begegnung. Persönliche Ergebnisse pro Modus und gemeinsame Wertung je fester Aufstellung. Zehn Platzierungsspiele, danach Holz unter 800, Bronze ab 800, Silber ab 1100, Gold ab 1400, Platin ab 1700, Diamant ab 2000, Meister ab 2300. Drei Unterstufen bis einschließlich Diamant. Die besten zehn platzierten Meister der jeweiligen Wertung sind Großmeister. Gesamtansicht, Menschen, gemischte Teams und KI lassen sich unterscheiden. Wechselnde Partner beginnen mit einer eigenen gemeinsamen Bilanz. Die persönliche Erfahrung bleibt erhalten.

## A06 · Drei weitere Räume

- Frostfeste in Nordlicht mit Waldboden, vier breiten Bäumen und einem 8 m breiten Bach quer zur Angriffsrichtung. Von jeder Startkammer aus liegen links und rechts je eine 12 m breite Holzbrücke. Wer direkt durch den Bach schwimmt, bewegt sich langsamer und kann erst am Ufer oder auf einer Brücke wieder angreifen. Die üblichen Heilzauber bleiben im Wasser verfügbar. Fernangriffe fliegen über das Wasser. Die runden Stämme mit 2,56 m Durchmesser geben Deckung.
- Sonnengrube in Südkap mit einer 48 × 48 m großen und 1,60 m tiefen Kampffläche. Mittig an jeder Seite verbindet eine 8 m breite, 4 m kurze Rampe beide Ebenen im Lauftempo. Auf dem 8 m breiten Umlauf bleiben hinter den Rampen 4 m frei. Vier 2,50 m breite Säulen an den Ecken bieten Deckung zwischen Grubenrand und Außenmauer. Der Rand hält Figuren auf ihrer Ebene und schützt direkt darunter vor flachen Schüssen.
- Gebrochenes Siegel in Falkenfels mit vier winkelförmigen Mauerresten und einem Runenkreis.

Die Räume werden vor dem Kampf vorbereitet. Sichtlinien und Laufwege müssen von beiden Seiten gleichwertig sein. Keine zufälligen Umwelteffekte.

## A07 und A08 · KI und Training

[Klassenvergleich vor und nach der Taktikänderung](ARENA-VERGLEICH.md) · Je 3.504 KI-Partien für 1.3.141, die erste Vorschau und die Feinabstimmung von 1.3.142. Der letzte Vergleich trennt Startkammern und Kampfwerte.

Freie KI-Abenteurer nehmen freiwillig teil. Sie suchen Partner, spielen in eigenen oder gemischten Teams und erinnern sich an Begegnungen, bevorzugte Partner und Rivalen. Keine Zwangszuweisung menschlicher Mitspieler. Gemeinsame Zielwahl, Schutz, Abstände und Heilung sollen erkennbar sein. Trainingspartien in isolierten Testwelten dienen der Prüfung von Rollen, Karten, Seitenvorteilen und Dauer. Kein automatischer Austausch des Produktionsmodells. Ein GPU-Server ist keine Voraussetzung.

### Eigenständige Ligaspiele ab 1.3.144

Eine Liga soll auch mit wenigen Menschen leben. KI-Figuren haben eigene sportliche Ziele, wiederkehrende Partner und Rivalen. Die Arena nutzt dieselben Figuren wie die offene Welt. Wer auf die Jagd geht, behält seine Ausrüstung, seine Beziehungen und seinen Tagesablauf. Es gibt keine zusätzlichen Kämpfer zum Auffüllen einer Runde.

**So findest du Mitspieler.** Ruf im Weltchat „Wer hat Lust auf 2 gegen 2?“ oder im Regionschat „Kommt in die Arena zum 4v4!“. Eine freie Figur kann im gleichen Kanal antworten. Willst du genau mit dieser Figur spielen, tippe im Chat auf **Name ＋ → Ins Team einladen**. Das funktioniert auch bei einer entfernten KI. Warte auf ihren Beitritt. Dann öffnest du die Krone und wählst **Antreten → 2 vs 2 → Mit KI → Suche starten**. Wenn du bereits einzeln suchst, beende zuerst die Suche. Für einen zufälligen Partner wählst du als Einzelspieler **Antreten → 2 vs 2 → Mit KI → Partner suchen**. Für ein festes Team meldet die Leitung die Gruppe an. Der Chat lässt dir die Wahl, ob du dich anmeldest. „Nur Menschen“ bleibt verbindlich. Bleibe bis zur Annahme zu Fuß und kampffrei im geschützten Ortsbereich unter freiem Himmel.

**Aufrufe.** [Die Erkennung](server/arenaCall.js) berücksichtigt vier Sprachen, auch gesprochene Zahlen als Text. Einladungen und Fragen nach Mitspielern zählen. Ergebnisse, Absagen und Fragen zu Regeln sollen keine Suche auslösen. Ohne Format gilt die aktuelle Anmeldung, sonst die Teamgröße oder für Einzelspieler das Doppel. Im Regionschat kommen nur lokale Leser infrage. Sperrlisten und Chatregeln bleiben aktiv. Im Weltchat entscheidet jede freie KI-Figur einmal anhand ihrer PvP-Neigung, ihres Ligaziels, des Formats und der verbleibenden Wachzeit, ob sie mitspielen möchte. Die Interessenten melden sich kurz mit dem Modus, etwa „2 vs 2 · Bin dabei!“ oder „2 vs 2 · Bin unterwegs!“. Die erste Antwort kann nach einer Sekunde kommen, weitere im Abstand von mindestens zwei Sekunden. Es antworten höchstens so viele Figuren, wie Plätze fehlen, und jede höchstens einmal. Nach 15 Sekunden endet das Antwortfenster. Im Regionschat genügt eine Rückmeldung. Beschäftigte Figuren und solche, die in weniger als einer Minute schlafen gehen, melden sich nicht. Wenn sich niemand findet, bleibt der Aufruf ohne KI-Antwort. Eine Welt verarbeitet jeweils einen Aufruf, mit mindestens 30 Sekunden Abstand. Pro Rufer und angeworbener Figur gelten 90 Sekunden Pause. Interessenten sind höchstens eine Minute vorgemerkt. Ohne Anmeldung kann nach 30 Sekunden eine erlaubte KI-Runde im gewünschten Format entstehen. Die Arena speichert keinen Chattext. Das Verfahren erkennt typische Formulierungen und benötigt keinen externen Sprachdienst.

**Persönlichkeit und Erinnerung.** [Die Auswahl](server/leagueAgents.js) berechnet die PvP-Neigung aus Ehrgeiz, Mut, Risikobereitschaft und Geselligkeit. Sie gilt auch für vorhandene Figuren. Je näher eine KI an zehn Platzierungsspielen oder der nächsten Ligastufe ist, desto mehr zählt ihr Ehrgeiz. Ab Meister ist die Top 10 das Ziel. Pro Format zählen die Begegnungen aus den letzten 100 Saisonergebnissen, ältere mit geringerem Gewicht. Siege erhöhen das Interesse an gemeinsamen Partnern, Niederlagen mindern es. Loyalität verstärkt diesen Effekt. Frühere Gegner werden als Rivalen interessanter, besonders nach einer Niederlage und bei nachtragenden Figuren. Die KI kennt ihre Ziele und ihre wichtigsten Kontakte aus dem Doppel auch im Gespräch.

**Von der Anfrage zur Runde.** Der Server prüft jede halbe Sekunde zuerst die Anmeldungen von Spielern. Menschen haben bei der Partnersuche Vorrang. Solange jemand mit erlaubter KI-Hilfe wartet, wird keine neue eigenständige KI-Runde gestartet. Laufende Kämpfe gehen zu Ende. Eine passende KI aus der Wildnis kann bis zu 90 Sekunden lang einen sicheren Ort ansteuern. Kampf, Eskorte, Gepäckbergung, Dungeon, Schlaf und bestehende Weltteams bleiben geschützt. Erst nach Ankunft ist die Anmeldung möglich. Zwei, vier oder acht geeignete KI-Figuren reichen für eine eigene Partie. Wenn ein Format ausfällt, versucht der Server ein anderes freigegebenes Format.

Für eigene Runden vergleichen die Anführer verfügbare Partner nach Neigung, bisherigen Ergebnissen und unterschiedlichen Waffen. Interne Anfragen mit Adressat und Antwort werden nach zwei Sekunden entschieden. Die Verwaltung zeigt den letzten Austausch an. Bei einer Absage, einer neuen Verpflichtung oder vorrangiger Spielersuche verfällt der Vorschlag. Die Suche prüft Mannschaftsstärke, Wertungsfenster und Wiederholungssperre. Sie erzeugt keine dauerhafte Weltgruppe. Freie KI-Figuren bleiben bei erfolgloser Spielersuche für andere Anmeldungen verfügbar.

### Weltverwaltung → Arena

| Einstellung | Standard | Wirkung |
| --- | --- | --- |
| Chance je Prüfung | 70 % | 0 bis 100 %. Null stoppt die selbstständige Suche. |
| Intervall | 60 s | 20 bis 600 Sekunden zwischen automatischen Versuchen. |
| Gewicht 1 vs 1 / 2 vs 2 / 4 vs 4 | 25 / 55 / 20 | Je 0 bis 100. Relativ zu den machbaren Formaten. Null schließt einen Modus aus der Automatik aus. |
| Gleichzeitige KI-Runden | 1 | Eine bis drei reine KI-Partien. |
| Pause je KI | 120 s | Nach einer Partie 0 bis 900 Sekunden bis zur nächsten automatischen Teilnahme. |
| Einspringen bei Spielersuche | 10 s | 1 bis 120 Sekunden Wartezeit. Null deaktiviert das automatische Einspringen und Chat-Aufrufe. |

„KI-Suche starten“ prüft das angeklickte Format einmalig unabhängig von Chance und Gewicht. Das ist eine gewertete Suche und kein erzwungener Sieg. Die Ligapause, Verfügbarkeit, Vorrang für Menschen, Parallelgrenze und alle sportlichen Prüfungen gelten weiter. Die Zahl freier Figuren ist eine Momentaufnahme. Für vier gegen vier müssen acht Figuren zusammenkommen. Wer schon im Team ist, kann sich mit diesem Team über dessen Leitung anmelden.

Die Einstellungen liegen in `world.json` unter `league.activity`. [Grenzen und Vorgaben](client/leagueSettings.js) gelten auch für alte Welten ohne diesen Eintrag. Der Server prüft alle Felder vor der Übernahme. Änderungen überstehen Neustarts und Saisonwechsel. Offene Anfragen, Laufziele und Wartezeiten sind flüchtig. Ranglisten und Begegnungen folgen dem Saisonwechsel. Die Vollständigkeit des Feldes und die Serverrechte werden in den Netzwerkprüfungen getestet.

## A09 · Saison und Händler

Eine Saison dauert 56 Tage. Ergebnis, Historie und Marken werden einmalig abgerechnet. 10 Kronenmarken für einen Sieg, 5 für ein Unentschieden, 3 für eine aktive Niederlage, 15 zusätzlich für den ersten Tagessieg. Kosmetische Belohnungen ohne Kampfwerte. Titel, Rahmen und optische Auszeichnungen bilden den Anfang. Weitere Ideen sind neue Modelle, besondere Runeneffekte, Reittier- und Begleitererscheinungen. Saisonwechsel archiviert Ranglisten und setzt die Wertung teilweise zurück.

### Himmelsdrache ab 1.3.159

Jede Nacht um 0 Uhr in der Zeitzone Europe/Berlin vergibt der Server einen Arena-Leihdrachen. Es zählt die höchste ungerundete persönliche Glicko-2-Wertung der laufenden Saison über alle drei Formate ab der ersten abgeschlossenen Partie. Bei Gleichstand entscheiden mehr Siege in der betreffenden Wertung, dann die bestehende Reihenfolge der Konten und Figuren. Die zehn Platzierungsspiele bleiben Voraussetzung für die Ligastufe. Eine feste Teamaufstellung kann den persönlichen Preis nicht gewinnen.

Parallel vergibt die Weltrangliste einen Drachen nach Gesamtpunkten und bei Gleichstand nach der dortigen Namensreihenfolge. Beide Auszeichnungen können dieselbe Figur treffen. Nur menschliche Figuren aktiver, ungesperrter Konten ohne Adminrechte nehmen teil, auch offline. Fehlt eine berechtigte Wertung, bleibt die jeweilige Leihgabe für diesen Tag frei. Dauerhafte Drachen bleiben erhalten.

Die Hauptwelt speichert das Vergabedatum in `dragonDay` und die Auszeichnung an der Figur in `dragonLoan`. Nach einem Ausfall wird die Prüfung beim ersten Welttakt nachgeholt. Am selben Tag erfolgt keine Neuberechnung. Bei Ernennung zum Admin oder Sperre endet eine Leihe sofort. Die nächste Vergabe findet um Mitternacht statt.

## A10 · Betrieb und Öffentlichkeit

Im Spiel und auf der Homepage sollen Ligen, Aufstellungen, Ergebnisse und Statistiken sichtbar sein. Öffentlich nur Spielnamen und sportliche Daten. Keine internen IDs, Kontodaten oder Koordinaten. Administration für Betrieb und Pausen, Schutz vor wiederholtem Absprechen von Ergebnissen, Doppelanmeldungen und Testprofilen. Eine öffentliche zeitversetzte Zuschauerübertragung ist eine spätere Erweiterung.

Die Phasen A01 bis A10 sind mit 1.3.140 am 30. Dezember 2026 gemeinsam live gegangen.

## Besichtigung und Gelände ab 1.3.141

Als Admin mit einer aktiven, kampffreien Figur zu Fuß im Freien starten. Unter Admin → Teleport stehen die vier Räume. Im Chat funktionieren auch die Nummern oder die Namen, etwa `/tp arena Frostfeste`. Der Befehl für einen anderen Raum wechselt direkt dorthin.

| Befehl | Ziel |
| --- | --- |
| `/tp arena 1` | Königshof |
| `/tp arena 2` | Frostfeste |
| `/tp arena 3` | Sonnengrube |
| `/tp arena 4` | Gebrochenes Siegel |
| `/tp arena aus` | Zurück zur eigenen Figur |

Die Besichtigung nutzt eine eigene, leere Instanz mit offenen Gittern. Laufen und Springen sind erlaubt. Die Originalfigur bleibt außerhalb. Die Besichtigung endet auch über Team, beim Trennen der Verbindung oder nach 15 Minuten. Es entstehen keine Einträge in Spielverlauf, Wertung oder Belohnungen. Eine bestehende Anmeldung oder Partie sperrt den Wechsel.

Die Laufwege der KI berücksichtigen Brücken, Rampen und die Rundungen von Bäumen und Brunnen. Die Kamera und die Figuren verwenden dasselbe Höhenprofil. Eine kleine Toleranz beim Erreichen der Angriffsposition vermeidet wiederholte Gehbefehle an der Reichweitengrenze. Das fertige Raummodell benötigt mit Gittern zwei Zeichenaufrufe und je nach Raum 30.180 bis 45.868 Dreiecke.

### Gestaltung ab 1.3.162

[Die Kulissen](client/courtDetails.js) verwenden die Textur der Spielwelt und dieselben Hindernisse wie zuvor. Außerhalb der Kampffläche stehen die hohen Silhouetten. Im Feld bleiben die Wege frei.

| Arena | Orientierung im Kampf | Dreiecke bei offenem Tor |
| --- | --- | ---: |
| Königshof | Blau-goldene Windrose um den Brunnen, Arkaden, Wappen und Türme | 29.772 |
| Frostfeste | Erdpfade zu beiden Brücken, helles Ufer, Wurzeln und dichter Waldrand | 45.460 |
| Sonnengrube | Sonnenmosaik im abgesenkten Tempelhof, helle Rampen, grün-goldene Säulen und Farn | 34.288 |
| Gebrochenes Siegel | Geborstene Kupferringe auf Basalt, Glutadern im Stein und Bernsteinkristalle | 30.186 |

Die Gitter fügen bis zur Öffnung zusammen 408 Dreiecke hinzu. Spielfiguren und Zaubereffekte sind separat gemessen. Die Eisfläche hat Risse und Randkristalle. Beim Eisregen laufen helle Wellen über den Boden. Eis an den Beinen bedeutet Verlangsamung. Erst wenn Frost und eine tatsächliche Betäubung oder Bewegungsblockade gleichzeitig wirken, umschließt der Kristall die Figur vollständig.

## Grundriss und technische Umsetzung

Draufsicht mit geschlossenen Gittern. Das Gelände innerhalb des großen Quadrats hängt vom Schauplatz ab.

```text
          ┌───────────────────────────────┐
          │                               │
          │                               │
          │                               │
  ┌───────┤                               ├───────┐
  │       ║                               ║       │
  │ Blau  ║          64 × 64 m            ║  Rot  │
  │ 8 × 8 ║                               ║ 8 × 8 │
  └───────┤                               ├───────┘
          │                               │
          │                               │
          │                               │
          └───────────────────────────────┘
```

- [Raumdaten](client/arenaRooms.js) liefern den Umriss, die Maße und die Hindernisse. [Darstellung](client/arenaScene.js) bündelt Boden, Mauern und Schmuck in einem statischen Objekt. Beide Gitter bilden ein zweites Objekt, das nach dem Öffnen verschwindet. Die Kamera blickt beim Eintritt zum eigenen Tor. Beim Verlassen kehrt sie auf den vorherigen Winkel zurück.
- [Warteschlange und Runden](server/league.js) prüfen alle 500 ms die Verfügbarkeit. Die erste Bestätigung im eigenen Team hat 45 Sekunden Zeit. Eine reine KI-Gegenpartei kann standardmäßig nach 10 Sekunden dazukommen, wenn die Suche KI zulässt und geeignete Figuren frei sind. Nach einer Begegnung warten dieselben Aufstellungen mindestens eine Minute. Ab drei gemeinsamen Ergebnissen in der letzten Stunde werden sie bei der Paarung übersprungen. Diese Prüfung nutzt die letzten 500 Ergebnisse der Saison.
- [Duellverwaltung](server/duels.js) trennt die Außenwelt von der Kampfsimulation. Alle Menschen und KI-Figuren nutzen dieselben Kampfregeln. [KI-Laufwege](server/courtPath.js) berechnen Umwege über sichtbare Ecken. Die Verbindungslinien zwischen den festen Ecken werden je Raum wiederverwendet.
- [Wertung](server/leagueRatings.js) speichert die Saison im Abschnitt `league` der Weltdatei. `ratings` enthält persönliche und gemeinsame Werte. `history` enthält bis zu 500 Ergebnisse, `played` zählt alle Partien der laufenden Saison. `wallet` enthält Marken, freigeschaltete Titel und die aktuelle Auswahl. `archives` behält die besten zehn platzierten Einträge pro Wertung der letzten zwölf Saisons. Beim Wechsel halbiert sich der Abstand zur Startwertung 1200, die Platzierung beginnt neu.
- [Arenamenü](client/leaguePanel.js) zeigt unter anderem die eigene Wertung, sofern vorhanden, und die letzten Ergebnisse. Für den ersten Sieg des UTC-Tages gibt es bei aktiver Teilnahme zusätzliche Marken. Bei Aufgabe, ausbleibender Aktivität oder Trennung bis zum Rundenende entfallen die Marken. Titel und farbige Rahmen werden gemeinsam ausgerüstet.
- Unter **Admin → Arena** lässt sich die Suche pausieren. Offene Anmeldungen werden aufgehoben. Bereits gestartete Runden laufen weiter. Das öffentliche Lesefenster `/api/league?n=2&teams=1` liefert beispielsweise die besten Zweieraufstellungen mit ihren Spielnamen. Die private Brieftasche erscheint ausschließlich im eigenen Spiel.
- `node --test tests/league.test.js` prüft die Regeln. `node tools/leaguePractice.mjs` spielt die zwölf Kombinationen aus Teamgröße und Arena mit echten Kampfaktionen und Testfiguren durch. Das dient der Funktionsprüfung. Für statistische Aussagen über Seitenvorteile oder Klassenbalance braucht es deutlich mehr Partien.

## Duelltaktik und Ausweichen

Seit 1.3.142 vergleicht die KI in Übungsduellen und in der Liga nur Aktionen, die zur Waffe, zum Buch, zum Rang und zur Situation der Figur passen. Alle Aktionen durchlaufen die normalen Serverprüfungen. Materialfreiheit gilt weiterhin in der Liga. Die KI entscheidet alle 300 Millisekunden. Für kurze Ausweichwege prüft sie höchstens 24 lokale Ziele, inklusive des Wegs dorthin.

- Magier vergleichen eigene und fremde Verletzungen. Lebensstrom läuft auf einem Ziel aus, bevor er erneuert wird. Bei mehreren Verwundeten kommen Gruppenheilung und Schutz zum Zug. Die KI kann in Deckung meditieren. Sie kann gegen Nahkämpfer Kälte und Rückzug verbinden und gegen Schützen ein Feld legen, seitlich laufen und Deckung suchen. Die besonderen Wege um Hindernisse gelten in den vier Ligakarten.
- Krieger nutzen unter anderem Ansturm, Unterbrechung, Heilungshemmung, Schutz für Teammitglieder und Hinrichtung. Jäger berücksichtigen Distanz, Fesseln, gegnerische Vorbereitungen, Gruppen und Heilung. Beide berücksichtigen freigeschaltete Folgeangriffe.
- Die [Lernarena](docs/LERNARENA.md#duelle-ab-13142--vorbereitet) prüft Varianten in isolierten Kämpfen. Die Duelle nutzen die gemeinsame Prüfung der verfügbaren Aktionen und eine eigene Situationsbewertung. Die Modellgewichte der Monsterkämpfe bleiben unangetastet.

### Vorbereitung und Unterbrechung

Die Zeiten gelten auch in der Welt mit aktivem Kampfbuch. Unter der Lebensleiste einer sichtbaren Figur erkennst du am Namen, am goldenen Balken und an der Restzeit, wie lange sie noch vorbereitet. Ein getarnter Schütze bleibt verborgen, bis du ihn entdeckst. Normale Treffer stoppen keine Vorbereitung. Schockschlag, Bodenbrecher und Störschuss können jede Vorbereitung abbrechen. Ansturm, Schildstoß, Schnellschuss, Erschütterungsschuss und Donnerkeil stören nur Aktionen mit ◆, etwa Heilung oder Meisterschuss. Die beiden Betäubungen wirken sofort. Beim Schockschlag liegen 16 Sekunden zwischen zwei Einsätzen, beim Bodenbrecher 32 Sekunden, beim Störschuss 9 Sekunden. Beim Störschuss startet der Pfeil sofort, muss aber rechtzeitig treffen. ◆ gilt für Heilung, Lichtgebet, Chor des Lebens, Durchatmen, Blutrausch, Banner der Standhaftigkeit, Dauerbeschuss, Meisterschuss und Deckungsfeuer. Die übrigen Vorbereitungen tragen ✦.

Für eine Störung der Konzentration muss der Treffer vor der Auslösung Leben kosten. Auch angekündigte Schockangriffe und Beben von Monstern können die Konzentration brechen. Willenskraft schützt zwei Sekunden vor diesen Störungen und Betäubung. Störschuss sperrt weiterhin zwei Sekunden lang Spezialfähigkeiten. Bewegung beendet den Meisterschuss. Ein normaler Treffer kann den Schattenmantel aufheben, ohne das Zielen abzubrechen. Beim Abbruch vor der Auslösung werden weder Material noch Mana bezahlt. Das Ziel muss bei Auslösung noch gültig sein. Die Erholung nach der Aktion und die Abklingzeit bleiben eigene Regeln.

Die Grundkosten betragen 10 Mana für Lebensstrom, 12 für Heilung, 20 für Lichtgebet und 24 für Chor des Lebens. Sternenfall kostet 48 Mana und erstattet bei einem direkten PvP-Treffer 22. Das dauerhafte Feld Meteoritenschauer kostet 52 Mana. Die Heilstärke sinkt im Verlauf des Kampfes nicht.

| Fähigkeit | Vorbereitung |
| --- | --- |
| Lebensstrom, Mondschutz, Sternenwall | sofort. Lebensstrom heilt ab der ersten Sekunde in Schritten |
| Heilung | 1,50 s, mit Licht ab 75 Punkten 1,42 s |
| Lichtgebet, Chor des Lebens | 1,85 bis 2,60 s bzw. 1,75 bis 2,50 s. Je fünf Punkte Heilkraft über 20 kommen gerundet 50 ms hinzu, höchstens 750 ms. Referenz ist die eigene Heilung des Zaubernden, beim Lichtgebet der vierfache Wert einer Welle |
| Blutpakt, Kettenblitz, Eisregen, Eissturm | 0,45 / 0,50 / 0,55 / 0,65 s |
| Meteoritenschauer, Sternenfall | 0,75 / 0,95 s |
| Meisterschuss | 2,80 s im Stand, mit Jägermal 2,50 s gegen Figuren und 2,30 s gegen Monster. Ein aktiver Schattenmantel kann das Zielen verdecken |

Nur im Duell und in der Liga endet der Ansturm gegen Figuren 0,85 m vor dem Ziel. Für Nahkampfmanöver aus dem Buch gelten vor Schadensgrenzen die Faktoren 0,94 gegen Nahkampf, 0,69 gegen Fernkampf und 1,52 gegen Zauberstäbe. Für Jägermanöver gilt 0,71. Schockschlag und Bodenbrecher bekommen im gesamten PvP zusätzlich 7 % direkten Schaden, Schnellschuss und Herzsucher 4 %. Gegen Monster gelten die eigenen Faktoren im Handbuch.

Im PvP hält Schockschlag bis zu 1,6 s, Bodenbrecher 1,2 s. Verteidigung verlängert diese Zeiten bei 25 Punkten um 0,4 s und ab 75 um insgesamt 0,6 s. Ab 50 Punkten senkt eine aktive Nahkampfwaffe den erlittenen Schaden um 8 % bis zur Schutzgrenze. Die Fangschlinge betäubt ab 25 Punkten im Fallenstellen 2 s und ab 75 Punkten 2,3 s. Alle drei teilen sich pro Opfer acht Sekunden Betäubungsschutz nach dem regulären Ende. [Verdeckte Fallen und Gegenmittel](docs/SPEZIALISIERUNGEN.md#jäger)

Der eigene Lebensstrom wirkt mit 75 % Heilstärke. Für Verbündete zählt die volle Heilstärke. Die übrige Spielwelt behält ihre bisherigen Schadens- und Heilwerte.

Willenskraft löst Betäubung, Fesseln und Verlangsamungen und schützt zwei Sekunden vor erneuter Bewegungskontrolle. Die Abklingzeit beträgt 90 Sekunden. Die KI setzt sie bei Betäubung oder bei Fesseln mit mehr als 0,8 Sekunden Restdauer ein. Eine bloße Verlangsamung reicht ihr dafür nicht. Direkter Schaden und die Zaubersperre des Störschusses bleiben wirksam.

### KI-Vergleich für 1.3.161

In 384 Einzelduellen der Beta-Stufe 75 gab es keine Unentschieden. Für jede Paarung liefen alle vier Arenen mit vertauschten Startseiten und 16 Startwerten. Die erste Serie nutzte in `match` aus `tools/leagueBalance.mjs` die Werte `98412 + 271 × i`, die Kontrollserie `134579 + 1163 × i`, jeweils für i von 0 bis 7. Der erste Entwurf ist Commit `3f688c2` vor der Anpassung für Krieger und Jäger.

| Paarung | Erster Entwurf | Nach Feinabstimmung | Mittlere Dauer jetzt |
| --- | --- | --- | --- |
| Krieger gegen Jäger | 52 zu 76 | 60 zu 68 | 48 s |
| Krieger gegen Magier | 49 zu 79 | 59 zu 69 | 101 s |
| Jäger gegen Magier | 58 zu 70 | 63 zu 65 | 81 s |

256 weitere Duelle mit 75 Punkten im jeweiligen Weg nutzten jeweils die ersten vier Startwerte beider Serien. Die Zeilen zeigen Siege in der Reihenfolge der Klassen.

| Paarung | Siege |
| --- | --- |
| Verteidiger gegen Fallensteller | 31 zu 33 |
| Verteidiger gegen Scharfschütze | 47 zu 17 |
| Angreifer gegen Fallensteller | 37 zu 27 |
| Angreifer gegen Scharfschütze | 30 zu 34 |

Die Fallensteller erzielten in 128 Kämpfen 362 Betäubungen durch Schlingen und 42 zusätzliche Treffer mit vorbereiteten Krähenfüßen. Der Verteidiger war besonders gegen Scharfschützen stark.

Im Zweierteam nutzt der Vergleich die ersten beiden Startwerte der ersten Serie, ebenfalls mit beiden Startseiten und allen vier Arenen. Jede Zeile umfasst je 16 Kämpfe.

| Paarung | 1.3.160 | Erster Entwurf | Nach Feinabstimmung |
| --- | --- | --- | --- |
| Krieger und Magier gegen Krieger und Jäger | 16 zu 0 | 16 zu 0 | 16 zu 0 |
| Jäger und Magier gegen Krieger und Jäger | 13 zu 3 | 10 zu 6 | 10 zu 6 |
| Krieger und Magier gegen Jäger und Magier | 13 zu 3 | 10 zu 6 | 14 zu 2 |

Die Dominanz von Krieger und Magier gegenüber Krieger und Jäger war schon vor der Änderung sichtbar. In der letzten Paarung liefen nach der Feinabstimmung zwei Kämpfe bis zum Zeitlimit. Die Ergebnisse beschreiben die getesteten KI-Taktiken und lassen sich nur eingeschränkt auf menschliche Spieler übertragen.

### Ausweichen in der Arena und in der Welt

Bei gezielten Einzelgeschossen prüft der Server neben Deckung auch den tatsächlichen Versatz quer zur ursprünglichen Schusslinie. Er misst die mittlere Quergeschwindigkeit vom Start des Angriffs bis zum vorgesehenen Einschlag. Aus Entfernung geteilt durch angenommene Geschossgeschwindigkeit ergibt sich eine geschätzte freie Flugzeit. Sie dient nur zur Berechnung der Ausweichchance. Die Dauer der Waffenanimation einschließlich Ausholen und die Anzeige des Einschlags bleiben synchron.

Für den Spielabgleich rechnen wir mit 45 m/s beim Pfeil, 60 beim Bolzen, 34 beim Feuerball, 40 bei Stab, Eis und Blutpakt sowie 100 beim Blitz. Das sind Spielwerte. Bis 2 m Abstand oder 18 cm Querweg gibt es keinen Bonus. Die Quergeschwindigkeit ist auf 9 m/s begrenzt. Von ihrem Produkt mit der geschätzten Flugzeit gehen 30 cm für den Körper ab. Jeder verbleibende Meter ergibt zehn Prozentpunkte zusätzliche Ausweichchance, maximal 20 %. Diese Probe gilt für sonst treffende Einzelgeschosse. Deckung kann den Treffer weiterhin ganz verhindern. Bodenfelder, Flächentechniken, Folgesprünge eines Kettenblitzes und Nahkampftreffer erhalten keine weitere Probe.

## PvP-Magie ab 1.3.146

Feuer eignet sich für ein kurzes Angriffsfenster. Frost verschafft Abstand oder hält mehrere Ziele kurz in der Gefahrenzone. Die Regeln gelten im freien PvP, im Übungsduell und in der Liga. Die Grundwerte gegen Monster bleiben gleich.

| Angriff | PvP bis 1.3.145 | PvP ab 1.3.146 |
| --- | --- | --- |
| Feuerkugel | 13–23 | 17–27 |
| Feuerring | 20–31 | 28–42 |
| Frostlanze | 15–24 und 1,5 s langsam | 12–19 und 1,9 s langsam |
| Eissturm | 22–32 und 2 s langsam, auf Nebenzielen fälschlich 6 s | 17–26 und 2,4 s langsam auf allen Zielen |
| Eisblüte | 1,3 s langsam | 1,6 s langsam |
| Eisfläche | 0,75 s langsam je Impuls | 0,95 s langsam je Impuls |
| Eisregen | 0,51 s langsam je Impuls | 0,7 s langsam je Impuls |

Die Spannen gelten vor Ausrüstungsboni, Distanz, Streuung und Abwehr. Feuerwand und Meteoritenschauer ziehen bei gleichbleibenden Werten je einen Schadenspunkt aus Folgeimpulsen in den ersten Impuls vor, höchstens bis zur Grenze von 34. Der Zeitpunkt gehört zur Fläche. Hineinlaufen löst keinen zweiten Anfangstreffer aus. Eisfläche und Eisregen verursachen pro Impuls 75 % ihres bisherigen PvP-Schadens, auf ganze Punkte gerundet. Bei mehreren Bremsen gilt der späteste Ablaufzeitpunkt. Willenskraft verhindert die Bremse, Blocken halbiert ihre Dauer. Die KI bevorzugt bei ausreichend Mana einen Feuerring, wenn mehrere Gegner eng stehen.

Im [Handbuch](HANDBUCH.md#magier-im-pvp--arena-und-duelle) und im MCP stehen die Trefferbeispiele für einen Magier mit Sternenast und 75 in den relevanten Fertigkeiten und Grundwerten. Die Werte für Stabangriffe verwenden die tatsächlich berechnete Aktionssperre. Die hohen Monsterprozente eignen sich nicht zum Vergleich mit Buchzaubern. Die Tabelle zeigt Treffer vor Abwehr und Lebensgrenze. Ein einzelner Treffer sagt wenig über die Erfolgsquote einer Kombination aus.

### Vergleich der Kampfvarianten

Nach vier Abstimmungsvarianten mit je 512 Runden und einem gleich großen Kontrolllauf folgten 992 zusätzliche Paarungen je Stand. Für die Vergleichsserie nutzte [die Simulation](tools/leagueBalance.mjs) Beta 75, alle vier Arenen und beide Startseiten. Pro Paarung und Raum beginnt der Durchlauf bei i = 0, der Startwert ist 928317 + 4951 × i + 379 × Raum-ID. Im Einzel gibt es 32 Durchläufe, im Doppel 8 und im Vierer 4. K steht für Krieger, J für Jäger und M für Magier. Angegeben ist der Anteil gewonnener Runden der linken Seite mit einem halben Punkt je Unentschieden.

| Begegnung | Runden je Stand | 1.3.145 | 1.3.146 |
| --- | ---: | ---: | ---: |
| M gegen J | 256 | 64,5 % | 60,5 % |
| M gegen K | 256 | 54,3 % | 54,7 % |
| KM gegen KJ | 64 | 68,8 % | 51,6 % |
| JM gegen KJ | 64 | 65,6 % | 62,5 % |
| JM gegen KM | 64 | 53,1 % | 43,8 % |
| MM gegen KJ | 64 | 53,1 % | 37,5 % |
| MM gegen KM | 64 | 42,2 % | 32,8 % |
| MM gegen JM | 64 | 28,1 % | 21,9 % |
| KJMM gegen KKJJ | 32 | 87,5 % | 87,5 % |
| KKJM gegen KJJM | 32 | 59,4 % | 53,1 % |
| KJMM gegen KJJM | 32 | 78,1 % | 50,0 % |

Gegen Jäger gewann der Magier 155 statt 165 von 256 Einzelrunden, gegen Krieger 140 statt 139. Zwei Magier im Doppel waren gegen gemischte Teams häufig im Nachteil. Im Vierer konnte eine Gruppe mit zwei Magiern stark abschneiden. Bei 32 Runden pro Viererpaarung entspricht ein Sieg bereits gut drei Prozentpunkten. Diese Stichproben gelten für die getestete KI und Ausrüstung, menschliche Spielweisen können deutlich abweichen.
