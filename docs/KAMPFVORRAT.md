# Eichenwacht · Nachschub für zehn Minuten Kampf

**Stand 1.3.64 · 27. Dezember 2026** · [Handbuch](../HANDBUCH.md) · [Vergleichsrechnung als CSV](KAMPFVORRAT.csv)

Ziel sind im normalen Einsatz der Bücher 2½ bis 3½ Minuten Beschaffung pro zehn Minuten aktiver Kampfzeit. Drei Minuten entsprechen rund 23 % der gemeinsamen Zeit für Beschaffung und Kampf. Für Meister mit eingespielten Wegen darf es schneller gehen.

## 1 · Umsetzung und Bedienung

- [x] Seit 1.3.108 unterscheidet der Planer die geschätzte Kampfzeit in Minuten von der Herstellungsdauer in Sekunden. Der vierte Schalter „Eigene Mengen“ übernimmt die aktuellen Zielwerte und wird auch bei jeder manuellen Mengenänderung automatisch aktiv. Erneute Zeitwahl berechnet alle Ziele neu.
- [x] Die Kräuterwahl nennt die betroffenen Rezepte. Pro Ansatz verbrauchen Glutsalz und Mondtrank, Kraftsalbe und Kampfpulver sowie Giftessenz und Jagdschnur jeweils eine Silbernessel, ein Sonnenblatt oder eine Frostlilie. Übrige Zutaten und Ertrag bleiben gleich. Die Serie wechselt bei knappem Vorrat nicht selbstständig das Kraut.

- [x] In der Leiste und in den Schnellplätzen zeigen die Symbole die verbleibenden ganzen Anwendungen. Ein Beispiel sind sieben Glutsalze für drei Sternenfälle oder sieben Feuerkugeln. Die Rechnung nutzt gebundene Vorräte zuerst, dann den Rucksack. Jeder Spruch betrachtet den gesamten gemeinsamen Bestand separat. Mana, Ausdauer und Wartezeiten gelten zusätzlich.
- [x] Unter **C → Kampfvorrat auffüllen** Schule, 10 / 20 / 30 Minuten, Ersatzpflanze und einzelne Ziele wählen. Ein Klick auf eine fehlende Zutat markiert eine Fundstelle auf der Karte. Leder kommt von Wildtieren. Bereits verbrauchte Stellen werden ausgelassen. Bei Engpässen werden ganze Ansätze in Rezeptreihenfolge geplant. Die Vorschau kennzeichnet die Teilmenge ausdrücklich.
- [x] Pro Schule zählen die tatsächlich bezahlten herstellbaren Materialien in bis zu zehn Minutenblöcken im Arbeitsspeicher. Der Abstand zwischen zwei Zahlungen zählt höchstens 2,5 Sekunden. In der ersten Minute wird der Startvorschlag anteilig ersetzt. Nach einem Neustart beginnt die Schätzung neu. Die gewählte Dauer ist eine Verbrauchsschätzung.
- [x] Die Serie läuft auf dem Server. Ein Ansatz dauert mindestens 0,6 Sekunden, 90 Ansätze also rund 54 Sekunden. Der Server prüft Rang und Zutaten erneut, zahlt erst dann aus und lässt wie beim Einzelrezept üben. Rangaufstiege können die Serie verkürzen. Der Balken je Material wächst vom Ausgangsbestand zum erreichbaren Ziel. Darüber stehen Gesamtfortschritt, Restzeit und Übungsstand. Höchstens 1.200 Ansätze und 5.000 Stück Zielbestand je Material pro Auftrag.
- [x] Abbruch, Bewegung, Kampf und Abmeldung beenden die Serie. Kein Nachholen bei Verzögerung, keine Reservierung und kein Verlust bereits fertiger Ansätze. Der laufende Auftrag wird nicht gespeichert.
- [x] Neue und bestehende Figuren erhalten einmalig 35 Glutsalze, 24 Sturmsalze, 18 Frostsalze und 14 Lebensessenzen gebunden. Die Markierung bleibt auch nach Verbrauch erhalten. Bestehende Rohstoffe bleiben erhalten.

Vorher verlangten 52 von 75 Buchfähigkeiten mehrere Sorten Material. Jetzt braucht jede eine Sorte. Eine Dosis pro Einsatz ist der Normalfall. Große Fähigkeiten können zwei Dosen derselben Sorte kosten. Pfeilserien rechnen pro abgefeuertem Schuss ab. Mana, Ausdauer, Leben, Stärke, Abklingzeiten und Lernkosten bleiben gleich.

### Magie

Vier Rezepte sind ab Alchemie 0 verfügbar. Die Mengen geben die Ausbeute eines Ansatzes bei Alchemie 0 / 25 / 60 / 90 an. Der höhere Ertrag von Frostsalz berücksichtigt den Zeitbedarf des Angelns. Die drei einfachen Anwendungen Heilung, Mondschutz und Laternenlicht bleiben direkt mit ihrem bisherigen Rohstoff nutzbar.

| Reagenz | Zutaten | Dosen | Beispiele |
| --- | --- | --- | --- |
| Glutsalz | 1 × Glutharz + 1 × Silbernessel | 5 / 6 / 7 / 8 | Feuerkugel 1, Feuerwand 1, Sternenfall 2 |
| Sturmsalz | 1 × Mondsplitter + 1 × Blutwurz | 8 / 10 / 12 / 14 | Donnerkeil 1, Kettenblitz 1, Teamportal 2 |
| Frostsalz | 1 × Flusstau + 1 × Glockentau | 12 / 15 / 18 / 21 | Frostlanze, Eisregen und Eissturm je 1 |
| Lebensessenz | 1 × Sternkraut + 1 × Glockentau | 5 / 6 / 7 / 8 | Lebensstrom 1, Blutpakt 1, Chor des Lebens 2 |

Beispiel auf Rang 75 · Ein Glutharz und eine Silbernessel ergeben sieben Glutsalze. Das reicht für drei Sternenfälle und eine Feuerkugel. Aus einem Flusstau und einem Glockentau werden 18 Frostsalze. So versorgt ein einzelner erfolgreicher Angelvorgang im Mittel rund 102 einfache Frostzauber, sofern genug Glockentau vorhanden ist und der Tau komplett in Frostsalz geht. Manatränke benötigen ebenfalls Flusstau.

### Nah- und Fernkampf

Die bisherigen Berufe und Mindestwerte bleiben erhalten. Mengen unter dem erforderlichen Berufsrang sind rechnerische Werte. Das Rezept wird erst beim angegebenen Rang verfügbar. Die Ausbeute entspricht mindestens vier Stück pro Ansatz bei den elf Kampfmaterialien. Die Pfeilbündel folgen einer eigenen Staffel. Spezialspitzen enthalten den Schuss, ein zusätzlicher Standardpfeil entfällt. Die Brandspitze benötigt dafür zwei Erz. Wer Tödliche Serie abbricht, zahlt nur die wirklich abgegebenen Pfeile.

| Material | Beruf | Zutaten | Stück 0 / 25 / 60 / 90 | Gold je Stück¹ |
| --- | --- | --- | --- | --- |
| Pfeil | Bogenbau 0 | 1 × Holz + 1 × Eisenerz | 12 / 15 / 15 / 20 | 2 |
| Waffenöl | Alchemie 0 | 1 × Glutharz + 1 × Eisenerz | 4 / 5 / 6 / 7 | 5 |
| Lederwickel | Schneiderei 0 | 1 × Leder + 1 × Sternkraut | 4 / 5 / 6 / 7 | 5 |
| Blutessenz | Alchemie 20 | 1 × Blutwurz + 1 × Sternkraut | 4 / 4 / 4 / 5 | 8 |
| Kraftsalbe | Alchemie 0 | 1 × Silbernessel + 1 × Sternkraut | 4 / 5 / 6 / 7 | 6 |
| Kampfpulver | Alchemie 15 | 1 × Silbernessel + 1 × Eisenerz | 4 / 4 / 5 / 6 | 6 |
| Runenstahl | Schmiedekunst 40 | 1 × Mondsplitter + 1 × Eisenerz | 4 / 4 / 4 / 5 | 12 |
| Brandspitze | Bogenbau 0 | 1 × Glutharz + 2 × Eisenerz | 4 / 5 / 6 / 7 | 6 |
| Giftessenz | Alchemie 10 | 1 × Blutwurz + 1 × Silbernessel | 4 / 4 / 5 / 6 | 7 |
| Schattenpulver | Alchemie 25 | 1 × Nachtlotus + 1 × Salzrose | 4 / 4 / 4 / 5 | 14 |
| Jagdschnur | Schneiderei 0 | 1 × Leder + 1 × Silbernessel | 4 / 5 / 6 / 7 | 5 |
| Meisterspitze | Bogenbau 20 | 1 × Mondsplitter + 1 × Eisenerz | 4 / 4 / 4 / 5 | 10 |

¹ Richtpreise für Fertigware. Für Magie sind vier Gold je Dosis angesetzt. Händlerbestände sind begrenzt. Pfeile werden ab zwei Stück zum abgerundeten Bündelpreis von 0,75 Gold pro Stück zurückgekauft. Unbegrenzte Fertigware würde bei der heutigen Goldbeute das Sammeln weitgehend überflüssig machen. Beim Ankauf darf die ganze hergestellte Charge auch auf maximaler Handelsstufe höchstens den Einkauf der Zutaten einbringen. Vorräte aus Einführung und Championbonus sind vom Händlerankauf ausgeschlossen.

### Sammeln und regionale Wege

- Die Zusatzchance beträgt 10 % plus 0,3 Prozentpunkte je Fertigkeitspunkt, maximal 40 %. Ein Wurf pro abgeschlossener Aktion. Die Grundmenge bleibt sicher, sobald die Sammlung gelingt.
- **Angeln** gibt bisher zwei Flusstau. Neu sind es vier ab Rang 0, fünf ab 40 und sechs ab 80, mit Bonus zwei mehr. Bei 75 sind es 5,65 im Mittel. Die Forellenmenge bleibt unverändert.
- **Kräuter** geben bei Erfolg 7 / 8 / 9 Stück ab 0 / 40 / 80, mit Bonus zwei mehr. Die bestehende Erfolgschance bleibt. Für Silbernessel kann bei allen hier verwendeten Rezepten in Frostwacht und Hochquell Frostlilie, in Dornhafen Sonnenblatt einspringen. Die Auswahl im Vorratsmenü steht in allen Orten zur Verfügung und gilt auch für Manatränke. Die Ortsrechnung nutzt jeweils diese lokale Variante.
- **Holz und Eisenerz** erhalten einen Mindestgrundertrag von sieben Holz bzw. sechs Erz. Darüber gelten bisherige Steigerungen und Boni. Glutharz und Mondsplitter ergeben 2 / 3 / 4 Stück ab 0 / 50 / 100, mit Bonus eines mehr.
- **Bären** haben je Sieg eine Chance von 12 % auf eine Blutwurz. Damit brauchen Einsteiger seltener einen langen Umweg für eine einzelne Zutat. Der Effekt ist mitgerechnet. Andere Tiere sind noch zu testen.
- Bestehende Vorräte bleiben nutzbar. Seltene Pflanzen behalten ihren Wert für Lernrezepte und andere Handwerkszwecke, soweit vorhanden. Die Nachfrage je Pflanze bleibt zu beobachten. Als weitere Möglichkeit kämen besonders ergiebige Alternativrezepte infrage. Solche Extras und ein einmaliges Startpaket sind in der Rechnung nicht enthalten.

## 2 · Vergleich der Beschaffungszeit

Die folgenden Modellwerte basieren auf dem Messlauf mit 1.3.63 und den neu kalkulierten Rezepten, einschließlich 0,6 Sekunden Herstellungszeit je Ansatz. Sie sind keine Messungen aus der laufenden Welt mit 1.3.64.

Alle Zeitangaben sind Minuten und Sekunden je **600 Sekunden aktiver Kampfzeit**. Die erste Tabelle mittelt die sieben Ausgangsorte zu gleichen Teilen. Die drei Figuren kämpfen jeweils allein. Die Orkgruppe besteht aus einem Häuptling und drei Orks.

| Rang | Gegner | Klinge | Bogen | Magie |
| --- | --- | --- | --- | --- |
| 25 | Bär | 2:55 | 3:25 | 3:00 |
| 50 | Orkhäuptling | 3:23 | 2:57 | 3:14 |
| 75 | Orkhäuptling | 3:03 | 2:16 | 3:37 |
| 75 | Orkgruppe | 2:30 | 2:27 | 2:42 |
| 100 | Orkgruppe | 2:08 | 1:48 | 2:09 |
| 75 | Ork-Champion | 1:31 | 1:40 | 2:00 |

Im gleich gewichteten Mittel der vier Standardfälle bis einschließlich Rang 75 ergeben sich **2:58 für die Klinge, 2:46 für den Bogen und 3:08 für Magie**. Nimmt man Rang 100 hinzu, sind es 2:48, 2:34 und 2:56. Der Vergleich lässt Champions und besondere Spielweisen separat stehen. Die Gewichtung ist eine Annahme, keine Auswertung der Spielhäufigkeiten.

### Was die einzelnen Änderungen ab Lichtfurt bewirken

Die Spalten sind getrennte Versuche. „Rezepte“ enthält alle neuen Einsatzkosten, Herstellungsmengen und Zutaten mit bisherigen Sammelerträgen. „Gesamt“ enthält zusätzlich die Sammeländerungen und gegebenenfalls den Beutebonus. Der alte Bogenwert beim Champion benötigt zusätzlich Leder, dessen Jagdzeit fehlt. Unterschiede von wenigen Sekunden können durch Sammelwürfe und leicht veränderte Routen entstehen.

| Rang 75 | 1.3.63 | Nur Ertrag | Nur Magieumbau | Rezepte | Gesamt | Ø 7 Orte |
| --- | --- | --- | --- | --- | --- | --- |
| Klinge | 5:12 | 5:04 | – | 2:41 | 2:37 | 2:30 |
| Bogen | 4:16 | 4:17 | – | 2:33 | 2:35 | 2:27 |
| Magie | 8:12 | 7:24 | 2:33 | 2:33 | 2:16 | 2:42 |
| Feuerwand | 8:34 | 7:43 | 2:39 | 2:39 | 2:26 | 2:57 |
| Eis und Feuer | 22:58 | 13:37 | 3:25 | 3:25 | 2:35 | 3:11 |
| Flächenmix | 14:52 | 12:54 | 3:57 | 3:57 | 3:16 | 3:35 |
| Champion · Klinge | 5:00 | 4:32 | – | 2:25 | 1:44 | 1:31 |
| Champion · Bogen | 3:05 | 3:04 | – | 2:23 | 1:51 | 1:40 |
| Champion · Magie | 16:08 | 11:12 | 3:59 | 3:59 | 1:57 | 2:00 |

### Wo die Zeit bleibt · Rang 75, Orkgruppe ab Lichtfurt

| Spielweise | Wege | Sammlung | Bedienung und Herstellung | Gesamt | Sammeln 25, Handwerk 50 |
| --- | --- | --- | --- | --- | --- |
| Klinge | 1:12 | 0:22 | 1:03 | 2:37 | 3:30 |
| Bogen | 1:14 | 0:31 | 0:49 | 2:35 | 3:39 |
| Magie | 1:06 | 0:20 | 0:51 | 2:16 | 3:17 |
| Feuerwand | 1:06 | 0:25 | 0:55 | 2:26 | 3:30 |
| Eis und Feuer | 1:01 | 0:39 | 0:55 | 2:35 | 3:35 |
| Flächenmix | 1:28 | 0:40 | 1:08 | 3:16 | 4:34 |

Die Zeiten sind einzeln gerundet. Im Beispiel entstehen bei der Klinge etwa 95 Ansätze inklusive Tränken, beim Bogen 69 und bei der Magie 76. Deshalb gehört eine Mengenwahl zur Einführung. Bei 0,6 Sekunden je Ansatz kann eine Serie automatisch durchlaufen.

### Unterschiede zwischen den Orten

| Start und Rückkehr | Klinge | Bogen | Magie | Feuerwand | Eis und Feuer | Flächenmix |
| --- | --- | --- | --- | --- | --- | --- |
| Lichtfurt | 2:37 | 2:35 | 2:16 | 2:26 | 2:35 | 3:16 |
| Frostwacht | 1:59 | 2:02 | 2:15 | 2:31 | 2:44 | 3:06 |
| Dornhafen | 2:53 | 2:41 | 2:36 | 2:58 | 3:10 | 3:37 |
| Goldhain | 2:25 | 2:02 | 2:20 | 2:31 | 3:01 | 2:51 |
| Falkenfels | 2:22 | 2:30 | 3:28 | 3:39 | 3:48 | 4:26 |
| Weidenbrück | 2:59 | 3:03 | 3:00 | 3:14 | 3:19 | 3:57 |
| Hochquell | 2:18 | 2:15 | 3:03 | 3:22 | 3:41 | 3:50 |

Die größte Abweichung gibt es beim Flächenmix mit Meteoritenschauer, Kettenblitz, Eisregen und Windwirbel. In Falkenfels würde ich zuerst einen näheren Sammelplatz testen. Bei großen Märschen helfen zusätzliche Stücke pro Fundstelle nur begrenzt. Auf Rang 100 liegen alle drei Schulen unter dem Ziel. Ich würde diesen Vorteil vorerst als Fortschritt belassen.

**Ausnahme für sparsame Spielweisen.** Wer fast nur Grundangriffe einsetzt, braucht in Lichtfurt mit der Klinge 0:07, mit dem Bogen 0:43. Beim Magier mit Feuerkugel, Donnerkeil und Heilung steigt der Aufwand von 0:19 auf 1:51. Bisher decken Beutematerialien hier fast alles ab. Die einmalige Reserve und der Zugang zum Handwerk über die Leiste erleichtern den Einstieg. Die verbrauchsarmen Spielweisen sind kein Maßstab für den Zielwert.

## 3 · Champions und Gold

Bis 1.3.63 gab es pauschal 125 Gold für Champions und 900 für Weltbosse. In 1.3.64 beträgt der gemeinsame Goldpool ein Viertel der maximalen Lebenspunkte, aufgerundet. Champions geben 363–1.182 Gold, Weltbosse 4.063–6.563 Gold. Die Verteilung berücksichtigt weiterhin die Beteiligung. Erfahrung, Bossmarken, Relikte und Kerne bleiben erhalten. Der Orkhäuptling mit drei Orks bringt zusammen 174 Gold.

**Championpakete.** Das Gold entspricht einem Viertel der maximalen Lebenspunkte, aufgerundet. Bei 1.450 bis 4.725 Lebenspunkten sind das 363 bis 1.182 Gold pro Begegnung. Zusätzlich gibt es genau ein Versorgungspaket pro Sieg. Der Beutepool bleibt einmalig und wird nach dem bisherigen Beitrag geteilt. Für verschiedene Schulen im Team erhält jeder seinen Anteil als Punkte für die passende Paketvariante. Bruchteile werden für spätere Siege gutgeschrieben. Damit vervielfacht eine Gruppe die Beute nicht.

- Klinge · 1 Heiltrank, 2 Waffenöl und 1 Blutessenz
- Bogen · 1 Heiltrank, 6 Pfeile, 1 Meisterspitze und 2 Jagdschnüre
- Magie · 1 Heiltrank, 3 Glutsalze, 2 Sturmsalze, 1 Manatrank und 4 Sternkraut

Das sind Startwerte nach beobachtetem Verbrauch. Den Wert der Pakete für Mischklassen im Betrieb prüfen. Kerne, Runen und Ausrüstung bleiben zusätzlich erhalten. Die Berechnung setzt beim getesteten Champion 1.182 Gold an.

### Wirtschaftlicher Vergleich pro Begegnung und Minute

Die Fertigware für einen Sieg über die Orkgruppe kostet im Modell bei Rang 75 mit der Klinge bisher 40,4 und künftig 23,5 Gold, mit dem Bogen 48,3 und künftig 25,1 Gold, mit Magie 15,3 und künftig 13,6 Gold. Beim Magier gegen Bären auf Rang 25 steigt der Ersatzwert dagegen von rund 3 auf 10 Gold pro Sieg. Einen Teil dieses Unterschieds kann das einmalige Startpaket beim Einstieg auffangen.

Die Rechnung zieht vom Beutegold den Ersatzwert fehlender Fertigware und die Reparatur ab. Es ist eine Alternative zur Selbstversorgung. Wer selbst herstellt, zahlt den ausgewiesenen Ersatzwert nicht. Ein Kräuterstück ohne Händlerpreis wird mit 8 Gold angesetzt, ein fehlender Manatrank anteilig aus Silbernessel und Flusstau. Noch zu verarbeitende Rohstoffe sind beim Fertigwarenkauf nicht als Gold gutgeschrieben. Überschuss, Handel, Beutewert von Ausrüstung und Erfahrung bleiben außen vor.

| Rang 75 | Schule | Kampf s | Saldo bisher G | Ersatz neu G | Saldo neu G | Neu G/aktive Min. | Neu G/Min. mit 8 s Wechsel |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Orkgruppe | Klinge | 4,21 | 133,5 | 23,5 | 150,4 | 2143 | 739 |
| Orkgruppe | Bogen | 6,50 | 125,7 | 25,1 | 148,9 | 1375 | 616 |
| Orkgruppe | Magie | 3,47 | 158,7 | 13,6 | 160,4 | 2772 | 839 |
| Ork-Champion | Klinge | 20,04 | -27,1 | 61,0 | 1120,1 | 3353 | 2397 |
| Ork-Champion | Bogen | 24,96 | -41,6 | 69,7 | 1112,3 | 2674 | 2025 |
| Ork-Champion | Magie | 21,79 | -97,5 | 47,5 | 1134,5 | 3124 | 2285 |
| Orkhäuptling | Klinge | 1,81 | 57,8 | 11,2 | 63,8 | 2116 | 390 |
| Orkhäuptling | Bogen | 2,06 | 63,9 | 6,2 | 68,8 | 2005 | 411 |
| Orkhäuptling | Magie | 0,99 | 66,9 | 6,7 | 68,3 | 4123 | 456 |

Bei der Orkgruppe liegt der neue Champion in allen drei Schulen auch pro aktiver Minute vorn. Ein Magier, der einzelne Häuptlinge in knapp einer Sekunde erledigt, bleibt bei nahtlosem Nachschub effizienter. Mit acht Sekunden je Zielwechsel kehrt sich das um. Ein Champion ist selten. Die Minutenwerte beschreiben den Wert der Begegnung und lassen sich angesichts der Suchzeit und des Erscheinungsintervalls nicht als tatsächliches Stundeneinkommen hochrechnen.

**Nachkontrolle.** Goldzufluss und Gruppenanteile im Betrieb beobachten, insbesondere bei den stärksten Champions. Die neue Weltbossstaffel steht über allen Championbelohnungen.

## 4 · Vollständige Materialkosten

Je Tabellenzeile steht der Materialeinsatz einer vollständigen Anwendung. Pfeilserien mit mehreren Schüssen zeigen den Höchstverbrauch. Bei Abbruch entfallen noch nicht verschossene Pfeile. Für alle anderen Fähigkeiten gilt die Abbuchung zum bisherigen Zeitpunkt. Die Reihenfolge der Magie folgt dem Buchkatalog.

### Krieger

| Fähigkeit | 1.3.63 | 1.3.64 |
| --- | --- | --- |
| Blutiger Schnitt | 1 × Waffenöl | 1 × Waffenöl |
| Eiserne Haut | 1 × Lederwickel | 1 × Lederwickel |
| Ansturm | 1 × Kraftsalbe | 1 × Kraftsalbe |
| Durchatmen | 1 × Kraftsalbe | 1 × Kraftsalbe |
| Finte | 1 × Waffenöl | 1 × Waffenöl |
| Doppelschlag | 1 × Waffenöl | 1 × Waffenöl |
| Schildstoß | 1 × Lederwickel | 1 × Lederwickel |
| Leibwache | 1 × Lederwickel | 1 × Lederwickel |
| Befreiung | 1 × Kraftsalbe | 1 × Kraftsalbe |
| Schockschlag | 1 × Kampfpulver | 1 × Kampfpulver |
| Verwunden | 1 × Waffenöl + 1 × Blutessenz | 1 × Blutessenz |
| Blutrausch | 1 × Blutessenz + 1 × Waffenöl | 1 × Blutessenz |
| Schlachtruf | 1 × Kraftsalbe + 1 × Waffenöl | 1 × Kraftsalbe |
| Kampftanz | 1 × Lederwickel + 1 × Kraftsalbe | 1 × Lederwickel |
| Rettungssprung | 1 × Lederwickel + 1 × Kraftsalbe | 1 × Kraftsalbe |
| Klingensturm | 1 × Waffenöl + 1 × Kampfpulver | 1 × Kampfpulver |
| Kriegskette | 1 × Lederwickel + 1 × Kampfpulver | 1 × Lederwickel |
| Schildfestung | 1 × Lederwickel + 1 × Kampfpulver | 1 × Lederwickel |
| Furchtgebrüll | 1 × Kampfpulver + 1 × Blutessenz | 1 × Blutessenz |
| Lebensentzug | 1 × Blutessenz + 1 × Kraftsalbe | 1 × Blutessenz |
| Letzter Widerstand | 1 × Blutessenz + 1 × Kraftsalbe + 1 × Lederwickel | 2 × Kraftsalbe |
| Bodenbrecher | 1 × Kampfpulver + 1 × Runenstahl | 1 × Runenstahl |
| Hinrichtung | 1 × Blutessenz + 1 × Runenstahl | 1 × Runenstahl |
| Banner der Standhaftigkeit | 1 × Lederwickel + 1 × Kraftsalbe + 1 × Runenstahl | 1 × Runenstahl |
| Avatar des Krieges | 1 × Blutessenz + 1 × Kraftsalbe + 1 × Kampfpulver + 1 × Runenstahl | 2 × Runenstahl |

### Jäger

| Fähigkeit | 1.3.63 | 1.3.64 |
| --- | --- | --- |
| Schnellschuss | 1 × Pfeil | 1 × Pfeil |
| Windlauf | 1 × Jagdschnur | 1 × Jagdschnur |
| Brandpfeil | 1 × Pfeil + 1 × Brandspitze | 1 × Brandspitze |
| Fangschlinge | 1 × Jagdschnur | 1 × Jagdschnur |
| Jägermal | 1 × Jagdschnur | 1 × Jagdschnur |
| Doppelschuss | 2 × Pfeil | 2 × Pfeil |
| Giftpfeil | 1 × Pfeil + 1 × Giftessenz | 1 × Giftessenz |
| Festpinnen | 1 × Pfeil + 1 × Jagdschnur | 1 × Jagdschnur |
| Ausweichsprung | 1 × Jagdschnur | 1 × Jagdschnur |
| Dauerbeschuss | 5 × Pfeil | 5 × Pfeil |
| Rüstungsbrecher | 1 × Pfeil + 1 × Meisterspitze | 1 × Meisterspitze |
| Meisterschuss | 1 × Pfeil + 1 × Meisterspitze | 1 × Meisterspitze |
| Erschütterungsschuss | 1 × Pfeil + 1 × Brandspitze | 1 × Brandspitze |
| Störschuss | 1 × Pfeil + 1 × Jagdschnur | 1 × Jagdschnur |
| Späherblick | 1 × Schattenpulver | 1 × Schattenpulver |
| Explosivpfeil | 1 × Pfeil + 2 × Brandspitze | 1 × Brandspitze |
| Rauchfalle | 1 × Schattenpulver + 1 × Jagdschnur | 1 × Schattenpulver |
| Deckungsfeuer | 4 × Pfeil + 1 × Jagdschnur | 4 × Pfeil |
| Schattenmantel | 2 × Schattenpulver | 2 × Schattenpulver |
| Herzsucher | 1 × Pfeil + 1 × Meisterspitze | 1 × Meisterspitze |
| Seuchenschuss | 1 × Pfeil + 2 × Giftessenz | 1 × Giftessenz |
| Krähenfüße | 2 × Jagdschnur + 1 × Meisterspitze | 1 × Jagdschnur |
| Tödliche Serie | 3 × Pfeil + 1 × Meisterspitze | 3 × Pfeil |
| Feuerregen | 5 × Pfeil + 2 × Brandspitze + 1 × Meisterspitze | 2 × Brandspitze |
| Geist des Falken | 1 × Schattenpulver + 1 × Jagdschnur + 2 × Meisterspitze | 2 × Schattenpulver |

### Magier

| Fähigkeit | 1.3.63 | 1.3.64 |
| --- | --- | --- |
| Feuerkugel | 1 × Glutharz | 1 × Glutsalz |
| Heilung | 1 × Sternkraut | 1 × Sternkraut |
| Frostlanze | 1 × Flusstau + 1 × Mondsplitter | 1 × Frostsalz |
| Mondschutz | 1 × Mondsplitter | 1 × Mondsplitter |
| Donnerkeil | 1 × Glutharz + 1 × Mondsplitter | 1 × Sturmsalz |
| Quellsegen | 1 × Flusstau + 1 × Sternkraut | 1 × Lebensessenz |
| Heimkehr | 1 × Glutharz + 1 × Sternkraut + 1 × Flusstau | 1 × Sturmsalz |
| Lebensstrom | 1 × Sternkraut + 1 × Silbernessel | 1 × Lebensessenz |
| Laternenlicht | 1 × Glutharz | 1 × Glutharz |
| Teamportal | 1 × Mondsplitter + 1 × Sternkraut + 1 × Flusstau | 2 × Sturmsalz |
| Feuerwand | 1 × Glutharz + 1 × Sonnenblatt | 1 × Glutsalz |
| Eisfläche | 1 × Flusstau + 1 × Glockentau | 1 × Frostsalz |
| Windwirbel | 1 × Silbernessel + 1 × Sternkraut | 1 × Sturmsalz |
| Sprengfalle | 1 × Glutharz + 1 × Blutwurz | 1 × Glutsalz |
| Eisregen | 1 × Frostlilie + 1 × Glockentau | 1 × Frostsalz |
| Meteoritenschauer | 1 × Glutdistel + 1 × Sonnenblatt + 1 × Mondsplitter | 2 × Glutsalz |
| Unsichtbarkeit | 1 × Frostlilie + 1 × Flusstau | 1 × Lebensessenz |
| Verkleidung | 1 × Sternkraut + 1 × Salzrose | 1 × Lebensessenz |
| Chor des Lebens | 1 × Sternkraut + 1 × Flusstau | 2 × Lebensessenz |
| Sternenwall | 1 × Mondsplitter + 1 × Silbernessel | 2 × Lebensessenz |
| Feuerring | 1 × Glutdistel + 1 × Glutharz | 1 × Glutsalz |
| Blutpakt | 1 × Blutwurz + 1 × Nachtlotus | 1 × Lebensessenz |
| Kettenblitz | 1 × Glockentau + 1 × Salzrose + 1 × Mondsplitter | 1 × Sturmsalz |
| Eissturm | 1 × Frostlilie + 1 × Flusstau | 1 × Frostsalz |
| Sternenfall | 1 × Glutdistel + 1 × Sonnenblatt + 1 × Nachtlotus + 1 × Mondsplitter | 2 × Glutsalz |

## 5 · Grundlage und Grenzen

- Stand 1.3.63, Spielcode 5709ff7. 5.184 gewonnene Begegnungen in einer isolierten Serversimulation mit 50-ms-Schritten. 26 gewöhnliche Konfigurationen mit je 16 Serien à 12 Kämpfen und drei Championprofile mit je 64 frischen Versuchen. Normale Kämpfe haben acht Sekunden Abstand für Regeneration und Abklingzeiten. Diese Zeit zählt nicht zu den 600 aktiven Sekunden. Champions sind Einzelversuche. Die Rechnung unterstellt genug Vorrat für den Beginn der Kämpfe.
- Gemessen wurden Dauer, gelungene Anwendungen, abgebuchte Materialien und Beute. Alle bisherigen Kampfzeiten, Verbräuche und Beuteeinträge stimmen mit dem Ausgangslauf überein. 32 der 75 Buchfähigkeiten kamen tatsächlich vor. Die übrigen sind in der Kostentabelle enthalten, ohne gemessene Nutzung. Die neuen Preise und Mengen wurden auf die gemessenen Aktionen angewendet. Spielerverhalten und Kampfwerte sind unverändert angesetzt.
- Die Beschaffungszeiten sind Modellwerte. Verfügbare Beute wird abgezogen, der Rest in ganze Ansätze umgerechnet. Pro Konfiguration und Ort wurden 24 Stichproben mit Zurücklegen gezogen, jeweils acht normale Serien bzw. 32 Championversuche, mit neuen Sammelwürfen. Die Goldrechnung nutzt die gesamte Messreihe. Rohstofflisten in der CSV zeigen einen repräsentativen Bedarf aus der Gesamtserie, kein garantiertes Sammelergebnis.
- Die Rundwege beginnen und enden im selben Ort. Der Weg wählt nahe unbenutzte Fundstellen auf der Spielkarte, verkürzt die Runde und addiert 25 % Umweg zur Luftlinie. Angelstellen werden im 5-m-Raster gesucht und können mehrfach genutzt werden. Gerechnet wird zu Fuß bei gleich hohen Kampf-, Sammel- und Handwerkswerten, mit 0,4 s Bedienung je Fundstelle und 0,6 s je Ansatz. Keine Konkurrenz, keine erschöpften Quellen, kein zusätzliches Suchen, keine Kämpfe auf der Route, keine gesonderten Pausen zur Erholung. Der echte Zeitbedarf kann höher liegen.
- Die sieben Orte sind gleich gewichtet. Die CSV enthält alle 29 Konfigurationen, darunter auch Axt, Streitkolben, Faustkampf, Rapier und Armbrust. Beim bisherigen Bogenschützen gegen Champions ist die separate Lederjagd nicht in der Zeit enthalten. Das Jagdschnurpaket deckte den Bedarf in den neuen Versuchen.
- Codebezug im Projekt · client/martial.js, client/arcana.js, client/martialEconomy.js, client/equipment.js, client/progression.js, server/game.js, server/martial.js, server/hunts.js, server/teams.js und tools/arena.mjs.

### Weitere Praxistests

- [ ] Normale Wege mit echter Bedienung auf Tablet und PC testen, besonders Falkenfels und Weidenbrück. Verfügbare Pflanzen und Zeit bis zum nächsten Fund erfassen.
- [ ] Einstieg mit kleinem Vorrat, erschöpften Quellen und schwächerem Handwerk testen. Prüfen, wie sich höhere Basiserträge auf andere Handwerkszweige auswirken.
- [x] Rückverkauf bei maximaler Herstellung und Handelsrang 100 für alle aus käuflichen Zutaten herstellbaren Kampfmittel und Pfeile geprüft.
- [ ] Absatz seltener Pflanzen beobachten.
- [ ] Mehrere Championarten, gemischte Teams, Heilrollen, Weltbossabstand und täglichen Goldzufluss gesondert testen. Kein automatischer Eingriff in die laufende Welt.
