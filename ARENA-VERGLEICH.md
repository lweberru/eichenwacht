# Arena der Krone · Klassenvergleich 1.3.141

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
