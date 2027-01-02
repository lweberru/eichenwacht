# Kampfakademie von Eichenwacht

## Leitidee

Wie hält Saline einen Krieger auf Abstand? Lohnt sich Licht neben Frost? In Lichtfurt führt ein gemeinsamer Ausbildungsbereich vom ersten Schlag über frei wiederholbare Experimente zum Duell. Die Akademie nutzt die Kampfregeln der jeweiligen Welt. Die öffentliche 3D-Vorschau bleibt auch ohne Spielkonto zugänglich. Die Lernarena trainiert weiterhin getrennt die Kampfmodelle.

## T01 bis T09

1. **T01 · Einstieg.** Krone → Training bündelt die Übungen. Querverweise bei Lehrern, Zielen, im Buch, bei Charakter, Spezialisierung und Runen sparen die Suche. Der Teamzugang zu Duellen bleibt.
2. **T02 · Platz.** Die bestehenden Bahnen bei Garrik und Elara behalten Lage und Reichweite. Sand, Ausrüstung, Banner, Runen und Zuschauerplätze verbinden sie gestalterisch mit dem begehbaren privaten Übungshof. Alrik bleibt für die Magie zuständig. Die Kulisse wird gebündelt gerendert.
3. **T03 · Unterricht und freies Training.** Eine Vorführung erklärt Aktionen, auch vor dem Erlernen. Eine Leihfigur darf Kampffähigkeiten selbst ausprobieren. Zur Wahl stehen Holzpuppe, bewegtes und anlaufendes Ziel, Rüstung, Gruppen mit drei oder fünf Zielen, verwundete Verbündete, Angreifer und Bossattrappe. Außerhalb der Akademie bleibt der direkte Standardangriff auf die Holzpuppe erhalten.
4. **T04 · Auswertung.** Im Kampf kompakte Rückmeldung, danach Vergleich von Schaden, Heilung, Spitzenwert, ersten fünf Sekunden, Mana und Unterbrechungen sowie Aufschlüsselung nach Aktionen. Wiederholen und Zurücksetzen ohne Reise. Hilfen werden gekennzeichnet.
5. **T05 · Varianten.** A und B mit eigenen Waffen, Runen, Runenwort und Verteilung einschließlich Mischungen vergleichen. Die echte Meisterprüfung und ihre Fristen bleiben unabhängig. Die Runenpuppe erklärt weiterhin die isolierte Wirkung einzelner Steine.
6. **T06 · Sparring.** Die Duell-KI erhält eine einstellbare Waffe, Spezialisierung, Schwierigkeit, Ausrüstung und Haltung. Die vier Ligakarten stehen zusätzlich zum Hof bereit. Beide Seiten nutzen die regulären Kampfaktionen.
7. **T07 · Gemeinsam.** Übungsduelle mit Zustimmung für zwei bis acht Figuren, in Teams bis vier oder alle gegeneinander. Menschen und freie KI können zusammen antreten. Kartenwahl, Zuschauen nach dem Ausscheiden und Revanche ohne Ranglistenfolgen.
8. **T08 · Aufgaben.** Unterbrechen, Abstand, Verbündete schützen, Präzisionsschuss, Flächenschaden, Willenskraft und Kombinationen. Die Welt bestätigt die Leistung und vermerkt den ersten Erfolg. Keine wiederholbaren Wirtschaftsbelohnungen.
9. **T09 · Öffentlicher Unterricht.** Gelegentliche Übungen freier KI-Figuren an den bestehenden Bahnen. Laufende Aufgaben, Gruppen, Sicherheit und Vorräte haben Vorrang.

## Grenzen

Einstieg kampffrei, zu Fuß, im Freien. Der Server erzeugt eine isolierte Simulation mit Kopien und den aktuellen Regeln der Welt. Freies Üben kann Mana und Abklingzeiten erleichtern. Aufgaben und Mehrspielerduelle bleiben ohne diese Hilfen. Zeitlimit und Verbindungsabbruch räumen die Kopien auf. Echte Position, Inventar, Punkte, Fertigkeiten, Karma und Ligawertung bleiben erhalten. Training erzeugt weder Beute noch Lernbeispiele für die Kampfmodelle. Bei der Auswertung zählen wir tatsächlichen Schaden und effektive Heilung. Vergleiche sind am aussagekräftigsten bei gleicher Dauer, gleicher Zielwahl und denselben Hilfen.

## Bedienung und Regeln in 1.3.172

- Die Krone öffnet die Arena. Unter **Training** führen Unterricht, freies Üben, Sparring, Übungsduelle und Herausforderungen zur gemeinsamen Auswertung der Einzelübungen. Lehrer und Buch führen direkt zur Akademie. Am öffentlichen Ziel kannst du wie bisher die eigene Waffe trainieren.
- Eine Vorführung läuft auf Wunsch für kurze Zeit im Fenster. Zum Nachspielen wählst du die Aktion im Buch oder in deiner Leiste. Teleport, Portal, Licht und Tarnung bleiben Anschauungsbeispiele. Der private Kampf nutzt die normalen Spielgeräusche.
- **A/B** behält je Variante die letzte Einzelübung im offenen Tab für die aktuelle Figur. Waffe, Punkte und Hilfen stehen bei den Messwerten. Legendäre Testausrüstung aktiviert die Leihfigur mit Rang 100. Ohne Leihfigur gelten deine eigenen Lern- und Punktegrenzen. Bei Runen wählst du ein komplettes Wort oder eine einzelne Waffenrune.
- Nach drei Sekunden beginnt der Kampf. Er dauert maximal fünf Minuten. Der kleine Zähler öffnet den laufenden Versuch zum Neustart oder Beenden. Nach einer Entscheidung im Übungsduell kann die Leitung 90 Sekunden lang dieselbe Besetzung erneut einladen. Die Zustimmung wird neu eingeholt.
- Sparring bietet die neun Wege, einen zweiten passenden Weg, drei Schwierigkeitsgrade, drei Haltungen und drei Ausrüstungsstufen. Rudel und Weltboss sind Übungsgegner mit der Trefferberechnung des Duellraums. Besondere Weltbossphasen und Beuteregeln gehören zum echten Ereignis.
- Die Aufgaben sind ohne Freischaltung über einen Leihmagier oder Leihbogen spielbar. Die Wachen müssen beide Heilung erhalten und überleben. Für den Meisterschuss gilt die Entfernung beim Treffer. Beim Abstand beginnt die Messung mit dem ersten Treffer und startet unter vier Metern neu.

## Technik und Prüfung

`client/drills.js` definiert Ziele und Aufgaben. `client/drillPanel.js` verwaltet die Auswahl und A/B-Ergebnisse. Der 3D-Unterricht lädt die gemeinsame `practiceScene.js` bei Bedarf. Der Server erzeugt in `server/duels.js` einen eigenen Kampf pro Gruppe. `server/drills.js` stattet die Kopien aus, steuert die Ziele und wertet Treffer, Heilungen und Konter aus. Nur die bestätigten Aufgaben-IDs in `academyMedals` bleiben im Spielstand. Die reguläre Liga und Meisterprüfung behalten ihre eigenen Regeln.

`tests/drills.test.js` prüft unter anderem die Isolation, die Aufgaben mit regulären Aktionen, das Zuschauen und die Revanche. Ein Test durchläuft alle 35 Kombinationen aus fünf Plätzen und zwei bis acht Teilnehmenden für freie Duelle. Die Leihfigur und der öffentliche Unterricht benötigen keine eigene Homepage und keinen GPU-Trainingsdienst.

## T10 · Gast-KI im Übungsduell · 1.3.173

**Ziel.** Eine Person kann jederzeit eine Arena-Aufstellung ausprobieren. Freunde und bereits existierende KI-Figuren aus der Umgebung können einzelne Plätze übernehmen. Die Duellleitung entscheidet über die übrigen Plätze.

### Vom Übungsduell zur Runde

1. Krone → Training → Übungsduell, Kampfplatz wählen und „Zwei Seiten“ öffnen. Du spielst auf Blau.
2. Falls gewünscht zuerst echte Figuren einladen. Unter „Gast-KI“ die Stärke wählen und über „Teams auffüllen“ 1 vs 1, 2 vs 2 oder 4 vs 4 wählen. Bereits belegte Plätze bleiben erhalten. Bei einem 4 vs 4 allein kommen sieben Gäste hinzu.
3. Alternativ einen der neun Wege wählen und über „+ Blau“ oder „+ Rot“ einzeln hinzufügen. So kann beispielsweise ein Lichtmagier mit einem Scharfschützen gegen einen Verteidiger und einen Frostmagier antreten. „Entfernen“ gibt einen Gastplatz wieder frei. Auch „Jeder gegen jeden“ erlaubt einzelne Gäste.
4. Die Aufstellung prüfen und „Duell starten“ wählen. Gäste sind sofort bereit. Änderungen setzen die Zustimmung der eingeladenen Menschen zurück.
5. Die Revanche übernimmt Platz, Seiten, Wege und Stärke. Jeder Gast wird neu erstellt, jede echte Figur neu eingeladen.

### Stärke und Auswahl

| Stärke | Fertigkeiten und Punkte im Weg | Ausrüstungsstufe | Abstand der KI-Entscheidungen |
|---|---:|---:|---:|
| Anfänger | 40 | 1 | 650 ms |
| Fortgeschritten | 75 | 3 | 340 ms |
| Meister | 100 | 4 | 240 ms |

Die Stärke gilt für die jeweils neu hinzugefügten Gäste. Beim automatischen Auffüllen bevorzugt der Server für größere Teams zunächst Heilung und ergänzt möglichst unterschiedliche Waffenrollen. Die Auswahl der Angreifer wechselt. Im Einzelduell wird der automatische Gegner zufällig gewählt. Gezielte Konter oder ungewöhnliche Kombinationen lassen sich von Hand besetzen.

### Technik

`server/duelGuests.js` verwaltet ausschließlich Platzbeschreibungen, prüft Wege und Stärken und begrenzt die Aufstellung auf acht Figuren bzw. vier pro Seite. Die Leitung kann ausschließlich künstliche Gäste entfernen. Echte KI-Spieler aus der Welt behalten ihre bisherigen Einladungs- und Verfügbarkeitsregeln. In `server/drills.js` entsteht die Gastfigur beim Start direkt im isolierten Spiel des Duells. Sie bekommt eine eigene Ausrüstung, ein Aussehen und die reguläre Duell-KI. Sie hat kein Konto, kein öffentliches Profil, keine Weltaufgaben und keinen Rang. Sie übernimmt kein Inventar eines Mitspielers.

Die Runde endet mit der Entscheidung, dem Zeitlimit oder wenn keine menschliche Figur mehr anwesend ist. Eine abgelaufene Einladung hinterlässt keine Figuren. Die Revanche speichert für 90 Sekunden lediglich die Aufstellung. Die gewertete Arena verwendet keine Gast-KI aus der Akademie.

## T11 · Zugang und Wartezeiten · 1.3.174

- Beim Übungsduell, über den Teamzugang und in den übrigen Übungen nennt die Ansicht den nächsten Schritt. Wer noch reitet und im Kampf ist, sieht den Hinweis zum Absteigen zusammen mit der Restzeit. Ein neuer Treffer kann die Zeit verlängern.
- Wähle den Platz schon während der Wartezeit. Nach der Freigabe erscheinen die Aktionen von selbst. Der Unterricht lässt sich während der Sperre vorführen. Erst das praktische Ausprobieren braucht die Freigabe.
- Für die Liga gelten eigene Bedingungen, unter anderem eine passende Teamgröße und der Aufenthalt im Freien innerhalb einer Ortschaft. Allein im 2 gegen 2 bleibt die Partnersuche möglich. Die üblichen Sammelarbeiten sperren sie weiterhin nicht.
- [Duellprüfung](server/duels.js), [Liga](server/league.js) und [Übungen](server/drills.js) prüfen beim Eintritt erneut. Die [Anzeige](client/arenaAccess.js) aktualisiert die Sekunden ohne Neubau der Auswahl. Private Gründe anderer Figuren wie Testprofil oder blockierter Kontakt bleiben verborgen.

### Kamera am Rand der Kampfplätze

Bei flachem Blickwinkel kann die Kamera in den Bäumen hinter der Außenmauer stehen. Beim Zuschauen folgt sie außerdem der überlebenden Figur. [Die Ansicht](client/view.js) übergibt deshalb in jedem Bild dieselbe Fokusposition und Blickrichtung an das [Arenamaterial](client/arenaScene.js), die sie für die Kamera verwendet. Erhöhte Teile der Kulisse zwischen Kamera und Figur werden in einem zur Kamera breiter werdenden Bereich ausgeblendet. Ein festes Punktmuster glättet den Übergang. Der Boden reicht unter die äußere Kulisse, damit dort keine Lücken sichtbar werden.

Der Effekt nutzt den vorhandenen Zeichenaufruf. Die Ich-Perspektive, Hindernisse vor der Figur, die serverseitige Trefferprüfung und die Bewegung bleiben unverändert.

Für die Sichtprüfung in der Sonnengrube 0,7 m vor dem Rand und 9 m seitlich der Mitte aufstellen, bei 10° Neigung und einfachem Zoom in die Arena blicken. In Chromium mit WebGL und Software-Rendering diente ein Punkt auf Brusthöhe als Sichtprobe auf fünf Plätzen. In 200 gezielt gewählten Randansichten sank die Zahl der Verdeckungen von 168 auf null. Auch 240 weitere Prüfungen mit Startkammern und Neigungen von −22° bis 80° bestanden. In 20 Ansichten aus der Ich-Perspektive ergab der Vergleich mit identischer Geometrie und abgeschalteter Aussparung identische Bilder. Der [automatische Test](tests/league.test.js) prüft den Fokuswechsel, die Drehung und den Wechsel in die Ich-Perspektive.
