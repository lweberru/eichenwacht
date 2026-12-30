# Arena der Krone · Klassenvergleich

## Feinabstimmung für 1.3.142 · 30. Dezember 2026 · vorbereitet

Die Hauptserie verwendet dieselben 3.504 Partien wie die erste Vorschau. Ein separater Durchgang mit 288 Duellen trennt die kürzeren Wege am Start von der Änderung an Manövern und eigenem Lebensstrom. Zur Kontrolle kamen 576 weitere Duelle mit unabhängigen Startwerten hinzu. Jede Paarung ist gleichmäßig über die vier Karten und beide Seiten verteilt. Die Zahlen zeigen Siege der zuerst genannten Klasse.

| Paarung | Erste Vorschau | Nur kleinere Kammern | Neue Werte | Neue Kontrollserie | Neue Werte und Kontrolle |
| --- | ---: | ---: | ---: | ---: | ---: |
| Krieger gegen Jäger | 59/96 | 50/96 | 45/96 | 92/192 | 137/288 · 47,6 % |
| Jäger gegen Magier | 79/96 | 81/96 | 55/96 | 94/192 | 149/288 · 51,7 % |
| Magier gegen Krieger | 75/96 | 81/96 | 52/96 | 98/192 | 150/288 · 52,1 % |

Die engen Gesamtwerte belegen keine gesicherte Rangfolge. Je Karte schwankt die Bilanz teils deutlich. Im Königshof gewann der Jäger 13 von 72 Duellen gegen Magier, im Gebrochenen Siegel 51 von 72. Alle 96 Magierduelle gegeneinander in der Hauptserie erreichten das Zeitlimit. Beide Fälle bleiben für Spielertests interessant. In der Kontrollserie setzte die KI Willenskraft 562-mal erfolgreich ein. Die Laborstatistik zählt ab diesem Stand die tatsächlich ausgelöste Abklingzeit.

Eine weitere Probe sperrte Willenskraft jeweils auf einer Seite. In denselben 192 Duellen je Vergleich gewann der Jäger gegen Krieger mit Willenskraft 100-mal und ohne 83-mal. Für Krieger gegen Jäger stand es mit und ohne eigene Willenskraft 92 zu 113, für Magier gegen Krieger 98 zu 100. Ohne Willenskraft nutzte der Krieger 261-mal die Befreiung statt 213-mal. Der Versuch misst die Folgen der heutigen KI-Entscheidung einschließlich veränderter Folgeaktionen. Ob eine andere Priorität für Befreiung hilft, ist offen.

Die interne Teamauswertung umfasst alle sechs Zweier- und 15 Viereraufstellungen. Es gibt keine Sonderwerte für einzelne Teamkombinationen. Die folgenden Tabellen dokumentieren den früheren Versuch mit größeren Startkammern.

## Erste Vorschau für 1.3.142 · vor der Feinabstimmung

Der Vergleich verwendet die gleichen 3.504 Startwerte und Seiten wie 1.3.141, darunter 1.008 Partien mit identischer Klassenmischung auf beiden Seiten. Es sind 1.752 Paare aus Hin- und Rückspiel. Die Aufstellung beider Seiten, Startwert und Platzreihenfolge wurden für jede Zeile abgeglichen. In die Quoten gehen nur Vergleiche unterschiedlicher Aufstellungen ein. Ein Sieg ergibt einen Punkt, ein Remis einen halben. Die vier Kartenspalten zeigen die neue Taktik.

Alle 24 Aufstellungen spielen mit Beta-75-Figuren, Schwert (K), Bogen (J) und Zauberstab (M), ohne Runen. Die Arena stellt Material bereit. Mana, Ausdauer, Abklingzeiten, Sicht, Deckung und die normalen Spielregeln bleiben aktiv. Die Reihenfolge der Mitglieder variiert. Gegenüber 1.3.141 ändern sich Geometrie, Taktik, Zauberzeiten, Manöverschaden und Ausweichregel gemeinsam. Nur die separaten Gegenproben isolieren einzelne Änderungen. Die Ergebnisse sind kein Maß für die Stärke menschlicher Spieler oder anderer Ausrüstungen. Bei Viererteams gibt es pro Paar und Karte nur vier Spiele.


### Einordnung

- **Einzelduell.** K gewinnt 59 von 96 gegen J, M gewinnt 75 von 96 gegen K und J gewinnt 79 von 96 gegen M. Das ergibt starke Gegenklassen. Die gemittelte Magierquote von 47,9 % verdeckt diesen Unterschied.
- **Zweierteam.** Jäger und Magier kommen auf 74,6 %, zwei Jäger auf 22,5 %. Krieger und Jäger schlagen mit 64,2 % weiterhin viele andere Paare.
- **Viererteam.** Zwei Jäger und zwei Magier führen mit 75,9 %. KJMM und KKJM folgen mit je 73,7 %. Vier Jäger gewinnen nur 6 von 224. Die gemischten Teams liegen eng genug beieinander, dass der Test keinen verlässlichen Gesamtsieger beweist.
- **Zeitlimit.** 96 Einzelduelle, 61 Zweier- und 12 Viererpartien erreichen das Zeitlimit. Alle 96 Einzelduelle am Limit sind Magier gegen Magier. Es gibt keine Unentschieden. Bei Ablauf entscheiden Überlebende und verbleibende Lebensanteile.
- **Nächster Versuch.** Lebensstrom ist für die Taktik zentral. Ohne ihn gewinnt der Magier nur 2 von 192 klassenübergreifenden Duellen. Direkte Heilung braucht besonders gegen Jäger Deckung. Die reine Feuerstrategie gewinnt nur einmal gegen Jäger, obwohl sie kaum unter 9 MP fällt. Zunächst sollte man prüfen, ob der Magier nach dem Platzieren einer Feuerfläche den Sichtkontakt rechtzeitig abbricht. Mehr Mana allein dürfte hier wenig helfen.

### Krieger gegen Jäger

| Arena | Siege Krieger | Siege Jäger | Kriegerquote | Dauer im Median |
|---|---:|---:|---:|---:|
| Königshof | 18 | 6 | 75,0 % | 39,5 s |
| Frostfeste | 14 | 10 | 58,3 % | 39 s |
| Sonnengrube | 15 | 9 | 62,5 % | 38 s |
| Gebrochenes Siegel | 12 | 12 | 50,0 % | 38 s |
| Gesamt | 59 | 37 | 61,5 % | 38 s |

Die beiden Figuren stehen während 56,2 % der gemessenen Kampftakte in Schwertreichweite. Auf 147 Anstürme folgen 52 Kontrollmanöver innerhalb von drei Sekunden. Die Jäger beginnen trotz 91 Einsätzen des Schattenmantels nur vier Meisterschüsse. Das spricht dafür, bei der Jäger-KI die Wahl eines sicheren Schussfensters gegen Nahkämpfer zu prüfen. Aus den Messwerten allein lässt sich keine einzelne Ursache ableiten.

### Welchen Unterschied macht die Größe?

Alle drei Messungen verwenden die gleichen Startwerte und Aufstellungen. Die Zwischenmessung verwendet bereits die neue Kampftaktik und die neuen Zauberzeiten. Der letzte Schritt umfasst auch den durchquerbaren Bach, die angepasste Deckung und die vier neuen Säulen. Die Zahl der Sekunden ist der Median aller Spiele des jeweiligen Modus.

| Stand | K schlägt J | M schlägt K | J schlägt M | 1 gegen 1 | 2 gegen 2 | 4 gegen 4 |
|---|---:|---:|---:|---:|---:|---:|
| 1.3.141 | 22 / 96 | 1 / 96 | 96 / 96 | 26,0 s | 29,0 s | 34,0 s |
| Neue Regeln auf 32 × 32 m | 45 / 96 | 84 / 96 | 54 / 96 | 45,5 s | 54,0 s | 58,5 s |
| Neue Regeln auf 64 × 64 m | 59 / 96 | 75 / 96 | 79 / 96 | 44,5 s | 56,0 s | 60,0 s |

### Was bringt Heilung im Einzelduell?

Je Zeitstufe spielen Magier 96 Begegnungen gegen jede andere Klasse. Die Startwerte sind gleich. Erfolgreich bedeutet, dass die direkte Heilung Leben wiederherstellt. Die Unterbrechungen zählen Treffer während des Zauberns. Andere Abbrüche oder ein inzwischen volles Ziel sind möglich.

| Heilung | Siege gegen K | Siege gegen J | Begonnen | Wirksam | Durch Treffer abgebrochen |
|---|---:|---:|---:|---:|---:|
| 500 ms | 82 | 40 | 702 | 418 | 284 |
| 650 ms | 82 | 23 | 766 | 335 | 431 |
| 750 ms | 83 | 18 | 815 | 307 | 508 |
| 850 ms | 83 | 15 | 833 | 281 | 552 |
| 1000 ms | 75 | 17 | 876 | 200 | 676 |

Die vorbereitete Fassung nutzt eine Sekunde. Hier ist die Summe der Magiersiege über beide Gegner mit 92 von 192 nahe der Hälfte. Die Gegenklassen bleiben sehr unterschiedlich. Gegen Jäger unterbrechen Treffer 582 von 694 direkten Heilungen. Gegen Krieger sind es 94 von 182. Für die Hälfte der Zauberzeit steigen die Siege gegen Jäger von 17 auf 40, gegen Krieger aber auch von 75 auf 82.

### Kontrollversuche auf den großen Plätzen

Jede Zeile verändert genau eine Regel oder das Buch der temporären Magierfigur. Tränke, natürliche Erholung und Waffenmanöver bleiben erhalten.

| Versuch | Magiersiege gegen K von 96 | Magiersiege gegen J von 96 |
|---|---:|---:|
| Alle Zauber | 75 | 17 |
| Ohne Ausweichbonus | 76 | 14 |
| Ohne Lebensstrom | 2 | 0 |
| Ohne direkte Heilung | 79 | 15 |
| Ohne Lebensstrom, Heilung, Quellsegen und Blutpakt | 1 | 1 |
| Ohne Frostlanze, Eissturm, Eisregen und Eisfläche | 80 | 15 |

Bei identischen Startwerten ändert die zusätzliche Ausweichprobe in 50 von 288 klassenübergreifenden Einzelduellen den Sieger und in 196 die Dauer.

### Was die Figuren tatsächlich tun

In der Liga werden alle 21 verwendbaren Zauber sowie alle 50 Nah- und Fernkampfmanöver mindestens einmal angewählt. Ein Start ist noch kein erfolgreicher Treffer. Die Magier beginnen 27.464 direkte Heilungen. 9.944 ausgelöste Heilungen gelten einem Teammitglied. Sie setzen 35.148 Mal Lebensstrom und 50.971 Mal Meditation ein.

Im Duell gegen Magier beginnen Jäger 117 Meisterschüsse, davon 94 mit dem Bonus aus dem Schattenmantel. 104 Geschosse gehen in die Flugberechnung ein und 102 ziehen Leben ab. Gegen Krieger beginnen Jäger nur vier Meisterschüsse. Krieger setzen gegen Magier 493 Mal Ansturm ein. Darauf folgt 143 Mal innerhalb von drei Sekunden Schockschlag oder ein weiteres Kontrollmanöver. Das zählt die Kombination, unabhängig von einem erfolgreichen Abbruch.

Die Schadensfaktoren für Manöver im Duell, die genaue Berechnung der Zauberzeiten und die Abweichungen zur offenen Welt stehen in [ARENA.md](ARENA.md#vorbereitung-und-unterbrechung). Die [Lernarena](docs/LERNARENA.md#zauberzeiten-ohne-neustart-abstimmen) beschreibt die lokalen Testläufe.

### Feuermagier und Mana

In dieser Zusatzprobe behält der Feuermagier Feuerkugel, Feuerwand, Feuerring, Sprengfalle, Meteoritenschauer und Sternenfall. Neutrale Grundangriffe, Schutz, Unsichtbarkeit, Regeneration und Tränke bleiben verfügbar. Die drei besonderen Stabangriffe sind für die Feuerprobe gesperrt. In der letzten Variante entfallen zusätzlich Heilung, Lebensstrom und Quellsegen. Jede Variante spielt 96 Partien je Gegner. Der Kontrolllauf mit dem ganzen Buch reproduziert alle 192 Einzelpartien des Hauptvergleichs.

| Zauberbuch | Gegner | Siege | Meditationen je Kampf | Zeit unter 9 MP | Stärkste 3 Sekunden |
|---|---|---:|---:|---:|---:|
| Gesamtes Zauberbuch | K | 75 | 7,2 | 7,4 % | 52,8 LP |
| Gesamtes Zauberbuch | J | 17 | 1,8 | 0,8 % | 55,0 LP |
| Feuer mit Heilzaubern | K | 40 | 4,4 | 4,4 % | 49,0 LP |
| Feuer mit Heilzaubern | J | 1 | 2,0 | 0,4 % | 58,0 LP |
| Feuer ohne Heilzauber | K | 0 | 1,5 | 3,2 % | 47,0 LP |
| Feuer ohne Heilzauber | J | 0 | 1,0 | 0,1 % | 51,0 LP |

Die Schwelle von 9 MP entspricht den Grundkosten einer Feuerkugel. Der Zeitanteil enthält auch laufende Aktionspausen. Die letzte Spalte zeigt pro Partie den größten Nettoverlust gegnerischer Lebenspunkte innerhalb von höchstens drei Sekunden und daraus den Median. Heilung und Schilde des Gegners wirken hier mit. Der Wert misst den kurzfristigen Druck der gesamten Figur, keinen isolierten Schadenswert eines Zaubers.

### 1 gegen 1

| Team | Punkte | 1.3.141 | 1.3.142 | Königshof | Frostfeste | Sonnengrube | Gebrochenes Siegel |
|---|---:|---:|---:|---:|---:|---:|---:|
| J | 116 / 192 | 88,5 % | 60,4 % | 39,6 % | 64,6 % | 64,6 % | 72,9 % |
| M | 92 / 192 | 0,5 % | 47,9 % | 58,3 % | 43,8 % | 50,0 % | 39,6 % |
| K | 80 / 192 | 60,9 % | 41,7 % | 52,1 % | 41,7 % | 35,4 % | 37,5 % |

### 2 gegen 2

| Team | Punkte | 1.3.141 | 1.3.142 | Königshof | Frostfeste | Sonnengrube | Gebrochenes Siegel |
|---|---:|---:|---:|---:|---:|---:|---:|
| JM | 179 / 240 | 52,1 % | 74,6 % | 73,3 % | 66,7 % | 85,0 % | 73,3 % |
| KJ | 154 / 240 | 85,0 % | 64,2 % | 51,7 % | 80,0 % | 58,3 % | 66,7 % |
| KM | 130 / 240 | 30,0 % | 54,2 % | 53,3 % | 53,3 % | 60,0 % | 50,0 % |
| KK | 109 / 240 | 33,3 % | 45,4 % | 50,0 % | 36,7 % | 43,3 % | 51,7 % |
| MM | 94 / 240 | 16,7 % | 39,2 % | 46,7 % | 38,3 % | 33,3 % | 38,3 % |
| JJ | 54 / 240 | 82,9 % | 22,5 % | 25,0 % | 25,0 % | 20,0 % | 20,0 % |

### 4 gegen 4

| Team | Punkte | 1.3.141 | 1.3.142 | Königshof | Frostfeste | Sonnengrube | Gebrochenes Siegel |
|---|---:|---:|---:|---:|---:|---:|---:|
| JJMM | 170 / 224 | 63,4 % | 75,9 % | 78,6 % | 73,2 % | 89,3 % | 62,5 % |
| KJMM | 165 / 224 | 67,4 % | 73,7 % | 67,9 % | 76,8 % | 67,9 % | 82,1 % |
| KKJM | 165 / 224 | 56,2 % | 73,7 % | 60,7 % | 71,4 % | 78,6 % | 83,9 % |
| JMMM | 158 / 224 | 48,2 % | 70,5 % | 73,2 % | 67,9 % | 69,6 % | 71,4 % |
| KJJM | 153 / 224 | 72,8 % | 68,3 % | 69,6 % | 66,1 % | 69,6 % | 67,9 % |
| KKKM | 141 / 224 | 14,7 % | 62,9 % | 71,4 % | 57,1 % | 58,9 % | 64,3 % |
| KKMM | 132 / 224 | 34,4 % | 58,9 % | 53,6 % | 64,3 % | 64,3 % | 53,6 % |
| KMMM | 115 / 224 | 42,4 % | 51,3 % | 50,0 % | 55,4 % | 50,0 % | 50,0 % |
| JJJM | 103 / 224 | 59,8 % | 46,0 % | 53,6 % | 41,1 % | 48,2 % | 41,1 % |
| MMMM | 96 / 224 | 30,8 % | 42,9 % | 41,1 % | 50,0 % | 39,3 % | 41,1 % |
| KKJJ | 92 / 224 | 70,5 % | 41,1 % | 42,9 % | 44,6 % | 33,9 % | 42,9 % |
| KKKJ | 77 / 224 | 47,3 % | 34,4 % | 33,9 % | 33,9 % | 32,1 % | 37,5 % |
| KJJJ | 57 / 224 | 69,6 % | 25,4 % | 21,4 % | 23,2 % | 25,0 % | 32,1 % |
| KKKK | 50 / 224 | 12,9 % | 22,3 % | 28,6 % | 21,4 % | 19,6 % | 19,6 % |
| JJJJ | 6 / 224 | 59,4 % | 2,7 % | 3,6 % | 3,6 % | 3,6 % | 0,0 % |

## Ausgangsstand 1.3.141

Am 30. Dezember 2026 liefen 3.504 isolierte KI-Partien mit dem Stand `9e85d4e`. Alle vier Arenen und alle 24 möglichen Aufstellungen aus Krieger (K), Jäger (J) und Magier (M) sind vertreten. Alle Partien hatten Treffer und endeten vor dem Zeitlimit. Die Ergebnisse beschreiben die aktuelle Duell-KI auf Beta-Stufe 75. Sie erlauben keine direkte Aussage über erfahrene menschliche Spieler.

## Was zusammenpasst

- **1 gegen 1.** Der Jäger gewinnt 74 von 96 Kämpfen gegen den Krieger und alle 96 gegen den Magier. Der Krieger gewinnt 95 von 96 gegen den Magier.
- **2 gegen 2.** Krieger und Jäger gewinnen im direkten Vergleich 28 von 48 Partien gegen zwei Jäger. In der Gesamtwertung trennen beide Teams nur fünf Siege.
- **4 gegen 4.** Ein Krieger, zwei Jäger und ein Magier gewinnen 163 von 224 Partien. Gegen zwei Krieger und zwei Jäger gewinnen sie 11 von 16, gegen einen Krieger und drei Jäger 8 von 16. Die Spitzengruppe liegt dicht zusammen.
- **Karten.** In der Frostfeste erreichen drei Krieger und ein Jäger 67,9 %, im Königshof 39,3 %. Zwei Jäger und zwei Magier kommen auf 75 % in der Sonnengrube und 41,1 % in der Frostfeste. Pro Viererpaarung und Karte gibt es nur vier Kämpfe. Solche Unterschiede verdienen weitere Tests.
- **Magie.** Als einziger Magier in KJJM ist die Klasse Teil der stärksten gemessenen Vierergruppe. Für direkte Duelle nutzt die aktuelle KI nur einen Teil ihres Zauberbuchs. Zuerst Zauberwahl, Distanz und Unterbrechungen prüfen, bevor sich die Werte der ganzen Klasse ändern.

## Methode

`node tools/leagueBalance.mjs 0 1 2` erzeugt die Serie als JSON-Zeilen. Für die Parallelisierung kann man den ersten Parameter von 0 bis 5 variieren und den zweiten auf 6 setzen. Der letzte Parameter steht für zwei vollständige Durchläufe. Der Test nutzt die Spielsimulation in Schritten zu 50 ms, die automatische Steuerung der Arena und reguläre Beta-75-Figuren mit Schwert, Bogen oder Zauberstab, ohne Runen. Plätze werden gemischt, in der Rückrunde dreht sich die Aufstellung mit dem Seitenwechsel. Ein Paar teilt sich den Zufallsstartwert. Die Hin- und Rückspiele sind daher keine unabhängigen Stichproben.

Die Prozentwerte sind Siege gegen andere Aufstellungen gleicher Größe. Von den 3.504 Partien haben 1.008 auf beiden Seiten die gleiche Klassenmischung. Sie dienen nur als Kontrollspiele. Die 2.496 übrigen Begegnungen gehen für jede beteiligte Aufstellung einmal in die Tabellen ein. Der Median der Kampfdauer liegt bei 26, 29 und 34 Sekunden für die drei Modi. Kleine Abstände in der Rangliste sind keine gesicherte Reihenfolge.

## 1 gegen 1

| Team | Siege | Gesamt | Königshof | Frostfeste | Sonnengrube | Gebrochenes Siegel |
|---|---:|---:|---:|---:|---:|---:|
| J | 170 / 192 | 88,5 % | 95,8 % | 81,3 % | 85,4 % | 91,7 % |
| K | 117 / 192 | 60,9 % | 52,1 % | 68,8 % | 64,6 % | 58,3 % |
| M | 1 / 192 | 0,5 % | 2,1 % | 0,0 % | 0,0 % | 0,0 % |

## 2 gegen 2

| Team | Siege | Gesamt | Königshof | Frostfeste | Sonnengrube | Gebrochenes Siegel |
|---|---:|---:|---:|---:|---:|---:|
| KJ | 204 / 240 | 85,0 % | 86,7 % | 83,3 % | 83,3 % | 86,7 % |
| JJ | 199 / 240 | 82,9 % | 75,0 % | 85,0 % | 85,0 % | 86,7 % |
| JM | 125 / 240 | 52,1 % | 51,7 % | 41,7 % | 56,7 % | 58,3 % |
| KK | 80 / 240 | 33,3 % | 45,0 % | 30,0 % | 30,0 % | 28,3 % |
| KM | 72 / 240 | 30,0 % | 38,3 % | 40,0 % | 23,3 % | 18,3 % |
| MM | 40 / 240 | 16,7 % | 3,3 % | 20,0 % | 21,7 % | 21,7 % |

## 4 gegen 4

| Team | Siege | Gesamt | Königshof | Frostfeste | Sonnengrube | Gebrochenes Siegel |
|---|---:|---:|---:|---:|---:|---:|
| KJJM | 163 / 224 | 72,8 % | 73,2 % | 66,1 % | 76,8 % | 75,0 % |
| KKJJ | 158 / 224 | 70,5 % | 67,9 % | 73,2 % | 60,7 % | 80,4 % |
| KJJJ | 156 / 224 | 69,6 % | 78,6 % | 75,0 % | 57,1 % | 67,9 % |
| KJMM | 151 / 224 | 67,4 % | 58,9 % | 62,5 % | 73,2 % | 75,0 % |
| JJMM | 142 / 224 | 63,4 % | 62,5 % | 41,1 % | 75,0 % | 75,0 % |
| JJJM | 134 / 224 | 59,8 % | 62,5 % | 46,4 % | 67,9 % | 62,5 % |
| JJJJ | 133 / 224 | 59,4 % | 73,2 % | 50,0 % | 64,3 % | 50,0 % |
| KKJM | 126 / 224 | 56,3 % | 48,2 % | 67,9 % | 58,9 % | 50,0 % |
| JMMM | 108 / 224 | 48,2 % | 46,4 % | 33,9 % | 51,8 % | 60,7 % |
| KKKJ | 106 / 224 | 47,3 % | 39,3 % | 67,9 % | 39,3 % | 42,9 % |
| KMMM | 95 / 224 | 42,4 % | 50,0 % | 44,6 % | 39,3 % | 35,7 % |
| KKMM | 77 / 224 | 34,4 % | 33,9 % | 41,1 % | 32,1 % | 30,4 % |
| MMMM | 69 / 224 | 30,8 % | 30,4 % | 28,6 % | 35,7 % | 28,6 % |
| KKKM | 33 / 224 | 14,7 % | 10,7 % | 25,0 % | 10,7 % | 12,5 % |
| KKKK | 29 / 224 | 12,9 % | 14,3 % | 26,8 % | 7,1 % | 3,6 % |

## Zusätzliche Magieprobe

In 192 separaten 1-gegen-1-Partien wurden vor einem geplanten Standardangriff oder einer Feuerkugel des Magiers zusätzlich Mondschutz, Donnerkeil und Frostlanze in dieser Reihenfolge versucht. Die Spielregeln für Reichweite, Kosten und Abklingzeiten blieben aktiv. Bei gleichem Gegner, Startwert und gleicher Karte stiegen die Siege gegen Krieger von 1 auf 7 aus 96. Gegen Jäger blieben es 0 aus 96. Die Probe ändert mehrere Entscheidungen gleichzeitig und erlaubt keine Zuordnung zu einem einzelnen Zauber. Sie ist ausschließlich ein lokaler Versuch. Die Produktions-KI und die Klassenwerte bleiben davon unberührt.
