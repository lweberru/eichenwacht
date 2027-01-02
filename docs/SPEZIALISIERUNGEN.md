# Meisterschaften und Spezialisierungen in Eichenwacht

## Frostlanze ab 1.3.174

Mit dem Zauberstab und mindestens 25 wirksamen Frostpunkten friert die Frostlanze ein einzelnes Ziel ein, sobald der Treffer Leben abzieht. Eine Eishülle um den Körper zeigt den Stillstand und die Unterbrechung an. Nach dem Auftauen können Eiskristalle an den Beinen noch die Verlangsamung anzeigen. Unter 25 Punkten bleibt es bei der Verlangsamung.

Im PvP dauert die Betäubung bis zu einer Sekunde. Willenskraft befreit sofort. Die Lanze teilt sich den Schutz vor erneuter Betäubung mit anderen Betäubungsangriffen. Normale Monster erstarren bis zu 1,6 Sekunden, Elitegegner halb so lange. Bosse widerstehen der Betäubung. Die Unterrichtsvorführung zeigt den Treffer gegen einen normalen Gegner.

## Sichtbare Spezialisierungen ab 1.3.164

Auch bei einer fremden Figur soll ein Blick genügen, um ihren Schwerpunkt zu erahnen. Menschen und KI-Spieler tragen dieselben Zeichen. Die Darstellung folgt den **bereits vergebenen Punkten**. Ein Entwurf, ein Wechsel auf eine Ersatzwaffe oder ein kurzfristiger Kampfeffekt ändert das Zeichen nicht. Für die tatsächlichen Boni gelten weiterhin die Bedingungen der jeweiligen Aktion.

Unter 25 Punkten im stärksten Weg bleibt die Figur unverändert. Ab 25, 50, 75 und 100 Punkten nimmt die Intensität in vier Stufen zu. Bei 100 Punkten kommt in der Nähe ein zusätzlicher Akzent dazu. Bei Gleichstand teilen sich die stärksten Wege die Darstellung mit geringerer Intensität. So trägt eine Figur mit 60 Frost und 40 Licht nur Frostzeichen der zweiten Stufe. Bei 50 und 50 mischen sich Kristalle und goldene Funken.

| Weg | Zeichen am 3D-Modell |
| --- | --- |
| Feuer | Kleine Flammen und aufsteigende Glut an beiden Händen |
| Frost | Kühle Nebelfäden mit schwebenden Eiskristallen |
| Sturm | Kurze, unregelmäßig gezackte Lichtbögen zwischen den Händen |
| Blut | Pulsierende rote Bänder und Funken am Körper |
| Licht | Goldene Lichtpunkte um Schultern und Kopf |
| Angriff | Rot glühende Waffenkante mit wanderndem Reflex |
| Verteidigung | Stahlblaue Lichtfacetten über Schultern und Brust |
| Scharfschütze | Silberner Schimmer an der Waffe und am aufgelegten Pfeil |
| Fallensteller | Grüne Dunstschleier mit einzelnen Giftfunken |

In der Außenansicht kannst du außerhalb des Kampfes stehen bleiben und die Kamera um die Figur drehen. Beim ersten Angriff werden Zielhinweis, Zielring und Ausrichtung gemeinsam aus der Blickrichtung bestimmt. Im Kampf bleibt die Figur zur Kameraachse ausgerichtet. In der Ich-Perspektive ist das eigene Zeichen ausgeblendet.

### Sichtbarkeit und Aufwand

[Der Server](../server/masteries.js) überträgt für lebende, sichtbare Figuren bis 23 m nur die führenden Wege und die Stufe als `pathGlow`. Aus diesem Merkmal lassen sich weder der gesamte Plan noch der Rucksack ablesen. Getarnte Figuren erhalten kein Zeichen, auch bei Entdeckung. Die Zeichen beeinflussen weder Treffer noch Sichtweite und verwenden keine Bodenmarkierung.

[Der Client](../client/pathEffects.js) nutzt die animierten Knochen und die Waffenkonturen der Runen. Die Effekte teilen Geometrie und Zeichenaufrufe der Kampfmagie und kommen nach den Kampfhinweisen an die Reihe. Es entstehen keine eigenen Partikelsysteme je Figur. Maximal zwölf Figuren innerhalb von 21 m, bei reduzierter Grafik fünf innerhalb von 11 m, einschließlich der eigenen Figur. Ab 9 m sinkt die Detailtiefe. Am Rand blenden die Zeichen aus, beim Schwimmen verschwinden sie.

In einer isolierten WebGL-Szene mit neun spezialisierten Figuren und einer Frost-Licht-Mischung stieg die Zahl der Zeichenaufrufe von 30 auf 35. Hinzu kamen 3.892 Dreiecke bei voller und 1.660 bei reduzierter Darstellung. Das sind Szenenwerte für einen einzelnen Zeitpunkt. Die Bildrate auf dem iPad muss separat beobachtet werden.

### Feuer und Sturm ab 1.3.169

Bei der menschlichen Magierin mit Stab liegen zwischen Handgelenk und Griff rund 17,3 cm. Bisher saß der Feuereffekt am Gelenk und zusätzlich 6,5 cm tiefer in der Welt. Die breite Bodenflamme ergab aus der Nähe flache Kuppeln. [Die Figur](../client/realisticHero.js) rechnet jetzt beide gemessenen Handflächen beim Aufbau in die lokalen Koordinaten der Handknochen um. Nach dem Animieren übernimmt [der Effekt](../client/pathEffects.js) die aktuellen Weltpositionen. Auch die vereinfachte Figur hat eigene Handpunkte. Bei Sturm läuft die seitliche Auslenkung an beiden Handflächen auf null aus.

| Führender Feuerweg | Darstellung |
| --- | --- |
| Unter 25 | Kein Feuerzeichen |
| 25 bis 49 | Glut an jeder Hand mit einzelnen Funken |
| 50 bis 74 | Kurze Flammen mit hellem Kern |
| 75 bis 99 | Höhere, unterschiedlich lange Flammen rund um die Hände |
| 100 | Kräftige, pulsierende Glut und zusätzliche Funken |

[Die Feuerhände](../client/handFire.js) züngeln unabhängig von der Drehung der Hand nach oben. Der Lichtschein liegt direkt an den Händen und benötigt keine dynamischen Lichtquellen. Glut und Funken teilen sich einen Zeichenaufruf. Die Flammen aller Figuren benötigen ab Stufe zwei zusammen einen weiteren. Zwischen 7 und 9 m blenden zusätzliche Flammen und Funken weich aus. Die Grenzen für Entfernung, Figurenzahl und Gleichstände bleiben erhalten.

Im isolierten NVIDIA-WebGL-2-Test mit 14 nahen Figuren und je 100 Feuerpunkten kamen für zwölf sichtbare Feuerzeichen 29.184 Dreiecke hinzu, bei reduzierter Grafik für fünf Zeichen 6.040. Beide Einstellungen benötigten je zwei zusätzliche Zeichenaufrufe gegenüber derselben Szene ohne Zeichen. Das sind Messwerte der Testszene auf einer L40S. Die Bildrate auf mobilen Geräten wurde nicht gemessen.

## Laufende Boni ab 1.3.163

Die fünf Schwellen bleiben erhalten. Dazwischen bringt jeder weitere Fünferschritt 1,5 % mehr Wirkung für die Kernaktionen des gewählten Wegs. Eine fremde Schule behält ihren Grundwert. Zu den universellen Aktionen gehört weiterhin der Chor des Lebens. Die Spielwerte rechts in der Vorschau vergleichen die aktiven Punkte der gezogenen Waffe mit dem geplanten Ausbau bei ausreichendem Waffenrang.

| Weg | Wirkung bei 100 aktiven Punkten |
| --- | --- |
| Feuer und Frost | +30 % auf direkte Treffer und Flächenschaden der eigenen Schule |
| Sturm | +30 % auf Blitz- und Windschaden sowie auf die Grunddauer des Sturmschritts |
| Blut | +30 % auf den Schaden der Blutangriffe, Grunddauer des Blutmals und Schildstärke des Blutschleiers |
| Licht | +30 % auf Lichtlanze, Heilung, Lebensstrom, jede Welle des Lichtgebets und die Dauer des Mondschutzes |
| Angriff | +30 % auf die fünf Angriffsmanöver, einschließlich der Blutung des Blutigen Schnitts |
| Verteidigung | +25 % maximale Lebenspunkte und 16 % weniger erlittener Schaden bei gezogener Nahkampfwaffe |
| Scharfschütze | +30 % auf die drei Kernschüsse sowie die Grunddauer von Mal und Tarnung. Direkte Schüsse ab 12 m, aus Tarnung oder auf markierte Ziele erhalten einmalig pro Treffer einen zusätzlichen Zuschlag von 30 Prozentpunkten auf den Schussfaktor. |
| Fallensteller | +30 % auf Schaden und +20 % auf Fallen- und Wolkenradien. Direkte Schüsse auf Ziele unter dem eigenen Giftpfeil, auf verlangsamte, gefesselte oder betäubte Ziele und auf Ziele in Rauch, Seuchenwolke oder Krähenfüßen erhalten einmalig pro Treffer 30 Prozentpunkte auf den Schussfaktor. |

### Beispiel und Grenzen

Bei 60 Frost und 40 Licht steigen Frostschaden um 18 %, Lichtschaden und Lichtheilung um 12 %. Auf einer Testfigur mit Intelligenz 75, Magie 100 und ohne Ausrüstung wechselte die Frostlanze von 98 auf 116, die Lichtlanze von 86 auf 96 und Heilung von 70 auf 78,4. Rundungen, Rüstung und PvP-Grenzen beeinflussen den tatsächlichen Wert.

Der Verteidiger erhält bei 50 Punkten wie zuvor 8 % Schutz. Der Wert gehört zur ansteigenden Kurve und wird nur einmal gezählt. Der Anteil der verbleibenden Lebenspunkte bleibt bei Plan- und Waffenwechsel erhalten. Aus 60 von 100 werden 75 von 125 und beim Zurückwechseln wieder 60 von 100. Die bisherige Schutzgrenze im PvP bleibt bestehen. Selbstheilung im Duell skaliert einschließlich ihrer Obergrenze mit Licht. Ein erneuter Einsatz erneuert weiterhin nur einen Lebensstrom.

Die gemeinsamen Regeln stehen in [masteries.js](../client/masteries.js). [spellBalance.js](../client/spellBalance.js) übernimmt die Stärke bei der Anwendung auch für angepasste Zauber. Felder behalten sie bis zum Ablauf. Das Zauberbuch und das Meisterschaftsmenü verwenden dieselbe Zuordnung. Laufende Prüfungen, vorhandene Pläne und die Kosten einer Umschulung bleiben erhalten.


### Giftpfeil und Krähenfüße

Der erste Giftpfeil aktiviert den Bonus für anschließende direkte Schüsse, solange sein Gift auf dem Ziel wirkt. Er gilt in der Welt und in der Arena für Bogen und Armbrust. Bei 75 Punkten sind das 22,5 Prozentpunkte auf den Schussfaktor. Die Giftimpulse selbst bleiben unverändert. Mehrere Auslöser des Fallenstellerbonus zählen zusammen nur einmal. Bewegt sich das Ziel aus der Seuchenwolke, endet die verminderte Heilung wie bisher.

Im Übungsduell und in der Liga bevorzugt die KI ab zehn aktiven Fallenstellerpunkten gegen Zauberstäbe zusätzlich Giftpfeil und Krähenfüße. Sie spart die Krähenfüße, solange das Ziel festgehalten, verlangsamt oder betäubt ist. Das Unterbrechen einer laufenden Heilung hat Vorrang.

Für beide Jägerwege steigt der Faktor für direkte Buchschüsse gegen Zauberstäbe im Übungsduell und in der Liga von 0,71 auf 0,75. Das entspricht rund 5,6 % mehr vor Rundung und Schadensgrenzen. Gegen andere Waffen bleibt er bei 0,71. Der Faktor für offenes PvP bleibt bei 1,12. In der Lernarena lässt sich der neue Wert über `damage.rangedVsMagic` testen.

### Vergleich der neun Wege

Je 360 Duelle mit `node tools/masteryBalance.mjs 75 1` und `node tools/masteryBalance.mjs 100 1`. Das Werkzeug behält die Beta-75-Ausrüstung, setzt die Waffenfertigkeit sowie den gewählten Weg auf den jeweiligen Testwert und füllt die Lebenspunkte nach der Auswahl. Je Paarung gibt es vier Arenen und beide Startseiten. Die 72 Duelle identischer Wege sind in der folgenden Tabelle ausgeklammert. Pro Weg bleiben 64 Begegnungen. Auch Zeitentscheidungen zählen als Siege.

| Siege | Feuer | Frost | Sturm | Blut | Licht | Angriff | Verteidigung | Scharfschütze | Fallensteller |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 75 | 37 | 32 | 40 | 25 | 38 | 24 | 35 | 29 | 28 |
| 100 | 28 | 24 | 33 | 19 | 49 | 20 | 40 | 37 | 38 |

Bei Rang 75 erreichten 80 von 288 Begegnungen das Zeitlimit, bei 100 waren es 78. Die Tabelle zeigt den Stand nach der Jägeranpassung.

### Wie stark ändert sich der Jäger?

Für den Vergleich mit `dc59d50` kamen zwei weitere Startwerte hinzu. Pro Rang tritt jeder Jägerweg gegen fünf Magierwege auf vier Karten von beiden Seiten mit je drei Startwerten an. Die Pfeile zeigen die Siege vor und nach der Anpassung. Die letzte Spalte dient als Kontrolle gegen die zwei Kriegerwege.

| Rang | Scharfschütze (120) | Fallensteller (120) | Beide gegen Magier (240) | Beide gegen Krieger danach (96) |
| --- | ---: | ---: | ---: | ---: |
| 75 | 29 → 54 | 10 → 45 | 39 → 99 | 40 |
| 100 | 71 → 79 | 13 → 59 | 84 → 138 | 46 |

Jägersiege nach der Anpassung, jeweils aus 48 Duellen pro gegnerischem Weg. Alle 480 Duelle zwischen Jäger und Magier endeten vor dem Zeitlimit.

| Rang | Feuer | Frost | Sturm | Blut | Licht |
| --- | ---: | ---: | ---: | ---: | ---: |
| 75 | 25 | 23 | 15 | 27 | 9 |
| 100 | 34 | 30 | 29 | 28 | 17 |

Licht bleibt für den Jäger auf beiden Rängen der schwierigste Gegner. Auf Rang 100 setzt sich der Jäger am häufigsten gegen Feuer durch.

Zum Nachspielen im neuen Stand etwa `node tools/masteryBalance.mjs 75 1 1 100 174109`. Die Argumente bestimmen Rang, Teamgröße, Schrittweite, Selbstheilung in Prozent und den optionalen Startwert. Die drei Startwerte sind 82931 (Standard), 174109 und 298715. Beim alten Stand war der Startwert im Werkzeug fest eingetragen.

Das Ergebnis hängt von Ausrüstung, KI und Gegner ab. Auf Rang 75 liegt der Magier im direkten Vergleich noch vorn, auf Rang 100 der Jäger. Daraus lässt sich keine Rangfolge für menschliche Spieler oder Zweierteams ableiten.

## Punkte und Zauberbuch ab 1.3.148

Unter **Stern → Spezialisierung** siehst du die stärkste Kampffertigkeit, deinen Vorrat und den nächsten Zuwachs. Bei Magie 78 steht dort „Magie 78 → 80 Punkte · +5 ab Rang 81“. Der höchste freigeschaltete Vorrat bleibt erhalten. Die Gruppen zeigen zusätzlich ihre nächste Obergrenze. Ab Rang 96 sind 100 Punkte verfügbar. Der letzte Bonus braucht alle 100 Punkte auf einem Weg und eine passende Waffe mit mindestens Rang 96. Die Rundung verändert weder Grundwerte noch Lernkosten.

Im Zauberbuch und bei den Kampfkünsten steht der Weg in seiner Farbe unter dem Namen, auch bei ungelernten Aktionen. **Universell** bedeutet, dass die Aktion zu keinem der neun Wege gehört. Das ist bei acht Zaubern und 30 Kampfkünsten der Fall. Der Eintrag **Spezialisierung · Frost** öffnet beispielsweise den Frostweg mit der gewählten Aktion, ohne den Entwurf oder die aktiven Punkte zu ändern.

Die Zuordnung folgt den fünf Kernaktionen jedes Weges. Ein zusätzlicher Kombobonus kann aus einem anderen Weg kommen. So zählt Schnellschuss weiter zum Scharfschützen, auch wenn ein Fallensteller ihn nach einem Fallentreffer verstärkt. Ein goldener Umriss und der Bonustext zeigen die Verbesserungen für gelernte Aktionen mit passender Waffe und ausreichendem Rang.

## Spielbarer Stand

### Vom ersten Punkt zur Entscheidung

Ab Rang 10 einer Kampffertigkeit erscheint ein einmaliger Hinweis. Das gilt auch für bestehende Figuren mit freien Punkten. Die goldene Zahl am Stern zeigt die noch freien Punkte der aktiven Verteilung. Über **Stern → Spezialisierung** und **Charakter → Spezialisierung** gelangst du zum selben Entwurf. Die anderen Reiter am Stern heißen Zauber, Kampfkünste und Fertigkeiten. Unter Kampfkünste wechselst du zwischen Krieger und Jäger.

1. Wähle **Wege** für die freie Verteilung oder **Vorlagen** für einen Vorschlag. Die neun Karten zeigen Spielstil, gewählte Punkte und fünf Stufen. Tippe auf eine Stufe, um sie direkt zu wählen. Mit Plus beginnst du bei zehn und erhöhst danach um fünf. Minus nimmt die letzten zehn zusammen zurück.
2. Tippe auf ein Symbol, um gelernte Aktionen, Rang, Grundkosten und den jeweiligen Bonus zu vergleichen. Auf dem Telefon erscheinen Details unter der ausgewählten Karte, auf breiteren Geräten daneben. Die Vorschau zeigt das Potenzial mit passender Waffe. Im Kampf begrenzen Waffe und aufgerundeter aktueller Rang den wirksamen Bonus. Die Einträge im Buch und die Hinweise in der Leiste zeigen aktive Verbesserungen.
3. **Entwurf speichern** und **Entwurf laden** gelten für die Figur in diesem Browser. **Verwerfen** stellt den aktuellen Stand wieder her. Du kannst im Kampf planen. Die erste Wahl und zusätzliche Punkte übernimmst du außerhalb von Kampf, fortwirkenden Kampfeffekten und Warteschlange kostenlos, auch auf einem Reittier. Prüfe die Verteilung und bestätige ein zweites Mal. Dazu brauchst du keinen Lehrer.
4. Sobald du bereits vergebene Punkte zurücknimmst, gilt die Umschulung in Abschnitt 7. Du kannst sie in jeder Schutzzone beginnen, die drei Prüfungen dort aufrufen und nach Ablauf der Frist bestätigen. Die aktive Verteilung und der Prüfauftrag gehören zum Spielstand.

### Vorlagen und persönliche Beratung

| Gruppe | Reine Wege | Mischungen bei 100 Punkten |
| --- | --- | --- |
| Magier | Feuermeister, Frostmeister, Erzheiler, Blutmagier, Sturmrufer | Eisheiler mit Licht 75 und Frost 25, Frostwächter mit Frost 75 und Licht 25, Kampfmagier mit Feuer 50 und Frost 50 |
| Krieger | Berserker, Bollwerk | Vorhut mit Angriff 75 und Verteidigung 25, Schildwache mit umgekehrten Anteilen |
| Jäger | Scharfschütze, Fallensteller | Späher mit Scharfschütze 75 und Fallensteller 25, Waldläufer mit umgekehrten Anteilen |

Die 16 Vorlagen richten sich nach dem freigeschalteten Gruppenrang. Unter 20 Punkten beginnt eine Mischung nur mit dem Hauptweg. Auch danach gelten die Mindestkosten von zehn Punkten je Weg und die Fünferschritte. Die Spieler können jede Vorlage ändern oder bis zu drei Wege frei kombinieren. Die Anzeige im Charakterfenster folgt der Verteilung. Teammitglieder sehen kleine Wegsymbole. Bei freiwilligen Rollenabsprachen zählen Licht und Verteidigung mit, wenn mehrere geeignete KI-Figuren dieselbe Rolle anbieten.

**Alrik, Garrik und Elara** bieten in Lichtfurt neben dem Unterricht den Einstieg zur Spezialisierung, zum Ausprobieren und zur KI-Beratung. Beim Testen zu Fuß stehen Übungspuppe, Übungsduell und Leihfigur mit Rang 100 bereit. Die acht zusätzlichen Zauber lernst du bei Alrik. Die Verteilung verändert keine Favoriten oder Tasten.

Der Server erstellt zulässige Vorlagen für den jeweiligen Lehrer. Das Sprachmodell erhält die erlaubten Optionen, Spielsprache, Waffe, Ausrüstung, gelernte Aktionen, Favoriten der Wege, Ränge, Verteilung und die Rollen und Schwerpunkte anwesender Teammitglieder. Namen von Spielern, Konten und Chatverläufe fehlen in der Anfrage. Der Lehrer darf eine angebotene Kennung und eine kurze Begründung liefern. Bei Ausfall oder ungültiger Antwort erscheint eine gekennzeichnete Empfehlung aus Spielwerten. **Vorschlag übernehmen** füllt nur den Entwurf. Punkte, Gold und Prüfungen bleiben bis zur eigenen Bestätigung unverändert.

### Technische Aufteilung

- [Wege und Regeln](../client/masteries.js) definieren die Grenzen. [Vorlagen](../client/specializations.js) sind gemeinsame Daten für Server, Charakteransicht und Buch. [Bedienung](../client/masteryPanel.js) hält den Entwurf während der Sitzung. Die Einführung merkt sich die Figur über `mastery.seen`.
- [Beratung](../server/masteryAdvice.js) verwendet den Gesprächsdienst mit Zeitlimit und Anfragesperre. [Vergabe und Prüfungen](../server/masteries.js) prüfen Standort, Status, Revision, Verteilung, Frist und Kosten unabhängig vom Modell. [Tests](../tests/masteries.test.js) decken auch ungültige Antworten, Gruppenlimits, Freischaltung und die Wiederaufnahme einer Prüfung ab.
- Die eigenständige Lernarena leitet die Wegwahl der Vergleichsfigur aus dem Startwert des Versuchs ab. Eine zufällige Konto-ID konnte bisher identische Wiederholungen durch verschiedene Boni verfälschen. In der Spielwelt wählt die KI weiterhin pro Figur.

Die drei praktischen Prüfungen verwenden derzeit private Duellkopien mit Leihfähigkeiten. Auf ein ruhendes Ziel folgen ein bewegliches Ziel und ein kämpfender Gegner. Zum Bestehen muss man jeweils gewinnen und mindestens eine, zwei und zuletzt drei verschiedene Kernaktionen des neuen Schwerpunkts auslösen. Das Spielfenster zeigt den Weg, die Aufgabe und die Zahl der eingesetzten Kernaktionen. Gemeinsame Abklingzeiten zählen dabei nicht als Einsatz. Die persönlichen Szenen aus Abschnitt 7 und ihre angestrebte Spielzeit bleiben ein Ausbauschritt. Der Preis, die sechs Stunden Vorbereitung, der Aufschlag für raschen erneuten Wechsel und die Bestätigung gelten bereits.

### Vom Zielpunkt nach außen

| Zauber | Volle Ausdehnung ohne Meisterschaft | Ausbreitung | Dauer | Grundschaden je Sekunde |
| --- | --- | ---: | ---: | ---: |
| Feuerwand | 12 m lang und 3,2 m tief | 400 ms | 10 s | 9 |
| Eisfläche | 5,4 m Radius | 420 ms | 10 s | 4 |
| Eisregen | 6 m Radius | 450 ms | 8 s | 8 |
| Windwirbel | 4,2 m Radius | 350 ms | 6 s | 3 |
| Meteoritenschauer | 4,6 m Radius | 400 ms | 6 s | 19 |

Der erste Impuls beginnt bei 20 % der jeweiligen Länge und Breite. Die Front läuft schnell an und bremst zum Rand hin ab. Bei der Feuerwand wachsen beide Enden zugleich. Trifft die Front ein Ziel, merkt sich der Server dieses Ziel bis zum Ende der Ausbreitung. Bewegung, Wiedereintritt und mehrere Server-Takte lösen keinen zweiten Anfangstreffer aus. Ab der nächsten vollen Sekunde gilt der normale Rhythmus. Der Grundschaden pro Ziel bleibt bei voller Dauer gleich. Die größere Fläche kann mehr Gegner erreichen und länger festhalten. Fallen und Runenfelder behalten ihre bisherige Auslösung. Eissturm trifft einmalig in 6,5 m Radius.

[Geometrie und Zeitkurve](../client/elements.js), [Trefferprüfung](../server/fields.js) und [Darstellung](../client/fieldFX.js) nutzen die Startzeit des Servers. Die 3D-Effekte folgen der aktuellen Front. Die Bodenfläche behält ihr Geländegitter und ändert während der Ausbreitung einen Shader-Parameter. Der Test prüft beide Grafikstufen.

### Werte ohne neues Release ändern

Öffne **Admin → Weltregeln → Zauberwerte**, klappe einen Zauber auf und speichere seine Werte. Der Stern markiert Abweichungen. **Standardwerte** entfernt nur die Änderungen des gewählten Zaubers. Beispiel für eine 14 × 4 m große Feuerwand mit einer halben Sekunde Aufbau sind halbe Länge 7, halbe Tiefe 2 und Ausbreitung 500 ms. Flächen haben je einen Schadenswert pro Impuls. Bei direkten Angriffen lassen sich Monster-Grundwert und PvP-Spanne getrennt ändern.

[Zauberregeln](../client/spellBalance.js) beschreiben die verfügbaren Felder, Grenzen und Schritte. Änderungen gelten je Welt für den nächsten ausgelösten Zauber. Die laufende Fläche und bereits erstellte Duell- und Arenakopien behalten ihre Werte. Der Server verwirft ungültige Werte und veraltete Bearbeitungen anhand einer gemeinsamen Revision. Nach einem Konflikt die Regeln erneut öffnen. Die Welt speichert nur Abweichungen in `settings.spellBalance` und die Version in `settings.balanceRevision`. Manakosten, Erholung, vorhandene Zauberzeiten, Dauer, Schaden, Größe, Aufbau und Frostbremsen sind je nach Zauber verfügbar. Gemeinsame Mindestpausen, Schutzgrenzen, Meisterschaftsboni und die Formeln der Heilung bleiben Spielregeln im Code. Das Handbuch und der daraus erstellte MCP-Katalog zeigen die Standardwerte.

### KI und Versuchsgrenzen

KI-Figuren wählen zunächst einen erreichbaren Schwerpunkt aus ihren stärksten Gruppen, ihrer Waffe und bekannten Aktionen. Sie füllen ihn mit freien Punkten auf. Ein automatischer kostenpflichtiger Wechsel ist noch nicht aktiv. Die Duelltaktik bewertet gelernte Kernaktionen mit ihrer Meisterschaft. Gegen Monster kann eine passende gelernte Aktion einen vorgeschlagenen Basisangriff ergänzen. Das vorhandene Netz behält seine 132 Eingaben und 43 Ausgänge. Die getrennte Funktion `observeMastery` bietet 169 Eingaben und 51 Ausgänge für künftige Trainingsläufe. Das [erweiterte Feldnetz](LERNARENA.md#meisterschaften-ab-13146--labor) mit Meditation und Gelände hat zwei Trainingsserien absolviert. Die Gewichte bleiben zur Auswertung im Labor.

### Messreihe vom 30. Dezember

Die offline erzeugten Versuche verwenden die Ausrüstung und Nebenfertigkeiten einer Beta-75-Figur. Nur die aktive Waffenfertigkeit, der reine Weg und die erreichbaren Buchaktionen werden auf 50, 75 oder 100 gesetzt. Jedes Duell läuft auf allen vier Karten in Hin- und Rückrichtung. Eine Zufallsfolge pro Karte erlaubt wiederholbare Funktionsproben. Diese Zahlen sind keine Prognose für die Liga.

| Rang | Feuer gewinnt | Frost gewinnt | Magier gegen Krieger | Magier gegen Jäger | Krieger gegen Jäger |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 50 | 37/64 | 30/64 | 54/80 | 31/80 | 12/32 |
| 75 | 37/64 | 31/64 | 51/80 | 40/80 | 16/32 |
| 100 | 31/64 | 29/64 | 51/80 | 43/80 | 10/32 |

Die ersten beiden Spalten zählen alle Gegner außer dem eigenen Weg. Die übrigen Spalten nennen Siege der zuerst genannten Klasse. **Alle 360 Duelle zwischen zwei Magiern gingen über die volle Zeit.** Ihre Wertung folgt der Zeitentscheidung. Auf Rang 75 kam Licht auf 43, Verteidigung auf 21 Siege gegen die anderen acht Wege. Mit nur einer Zufallsfolge ist das ein Prüfhinweis. Gerade für die Verteidigung zählt zusätzlich der Nutzen im Team.

Als Gegenprobe wurden Heilung, Quellsegen und Lebensstrom bei Selbstanwendung auf Rang 75 versuchsweise auf 80 % reduziert. Wieder erreichten sämtliche 120 Magierduelle das Zeitlimit. Gleichzeitig fiel die Siegzahl gegen Jäger von 40 auf 17 aus 80. Deshalb bleibt der Wert bei 100 %. Der Admin kann die drei Prozentsätze für Duelle und Liga einzeln ändern. Heilung anderer Figuren und offene Welt bleiben davon unberührt. Als Nächstes lohnt ein Test, ob die KI ihre Angriffsspitzen besser mit dem Ende des gegnerischen Schilds abstimmen kann.

Im 2 gegen 2 traten alle 45 Kombinationen jeweils gegen zwei Referenzteams mit Seitenwechsel an. Vier der 180 Kämpfe erreichten das Zeitlimit. Die 4-gegen-4-Stichprobe umfasste 16 der 495 Aufstellungen, 64 Kämpfe und keine Zeitentscheidung. Die Befunde belegen die Spielbarkeit dieser Stichprobe. In einer weiteren 2-gegen-2-Reihe auf Stufe 100 traten 78 Aufstellungen einschließlich drei Frost-Licht-Mischungen an. 6.006 Vorrunden, 1.440 Finalkämpfe und 2.944 gezielte Wiederholungen ergaben 10.390 Kämpfe. Verteidigung mit 75 Licht und 25 Frost erreichte im erweiterten Finale 174 von 288 Siegen und in der Gegenprobe 614 von 1.152. Gegen Verteidigung und Scharfschütze gewann das Duo dabei 50 von 128. Die Ergebnisse sind von Gegner und Karte abhängig. Offen sind die übrigen Viererteams, die Wirtschaftsmessung, menschliche Spieler und die Geräteprüfung am iPad.

```sh
# Rang, Teamgröße, Schrittweite der Aufstellungen, Selbstheilung in Prozent
node tools/masteryBalance.mjs 75 1
node tools/masteryBalance.mjs 75 1 1 80
node tools/masteryBalance.mjs 75 2
node tools/masteryBalance.mjs 75 4 31
```

## 1. Die Entscheidung für den Spieler

Saline kann eine Feuermeisterin sein, die alles auf ein günstiges Angriffsfenster setzt. Sie kann auch 50 Punkte in Feuer, 25 in Frost und 25 in Licht investieren. Dann kann sie einen Gegner bremsen, einen Feuerring platzieren und ihrem Partner helfen. Welcher Weg besser ist, hängt von Gegner, Gelände und Spielweise ab.

| Frage | Vorschlag |
| --- | --- |
| Wie viele Wege gibt es? | Fünf für Magier, zwei für Krieger und zwei für Jäger. |
| Was bekomme ich pro Weg? | Fünf prägende Buchfähigkeiten, fünf Meisterschaftsstufen und eine erkennbare Spielweise. Alle fünf Fähigkeiten funktionieren auch allein. |
| Was bleibt frei? | Alle gelernten Fähigkeiten, Waffen, Schnellleisten, Teamrollen und Ausrüstung. Die normale Waffen- und Rangprüfung gilt weiter. |
| Wie weit kann ich mich spezialisieren? | Eine Figur verdient insgesamt bis zu 100 Meisterschaftspunkte und verteilt sie auf höchstens drei Wege. Eine volle Schule oder mehrere Teilmeisterschaften sind möglich. |
| Wie probiere ich etwas aus? | Kostenlose Vorschau inklusive Ausrüstung und Gegnern auf einem privaten Übungsplatz. Der echte Charakter bleibt unverändert. |
| Wie ändere ich meine Wahl? | Neuverteilung in jeder Schutzzone gegen Gold und eine persönliche Prüfung. Sechs Stunden Vorbereitung, bei erneutem Reset binnen 72 Stunden doppelter Preis. Die alte Verteilung gilt bis zur Bestätigung. |
| Was soll gleich stark sein? | Jede reine Ausrichtung muss solo, in der Gruppe und im PvP nützlich sein. Der Vergleich misst auch konkrete Ergebnisse wie Überleben, gewonnene Ziele und gerettete Mitspieler. |

Für den ersten Test empfehle ich, die neun Wege mit gleichwertiger Ausrüstung zu vergleichen. Sobald diese Grundlage trägt, kommen Mischungen, besondere Gegenstände und Runensynergien dazu. So lässt sich bei einem Ausreißer erkennen, welcher Teil ihn verursacht.

## 2. Ausgangslage und Umfang

Die drei Bücher enthalten heute jeweils 25 Einträge. Davon unabhängig besitzt jede Waffenart drei Spezialangriffe. Für Angriffe gegen Monster gibt es Feuer, Eis, Luft und Erde. Das [Elementarsystem](../client/affinity.js) ordnet Sternenfall dem Feuer, Donnerkeil der Luft und Blutpakt der Erde zu. Die Schule beschreibt, was eine Figur trainiert. Das Schadenselement beschreibt, wie das Ziel auf einen Treffer reagiert. Beide bleiben getrennt.

Die 25 Magierzauber verteilen sich auf sechs Feuerangriffe, vier Frostangriffe, drei Luftangriffe, Blutpakt sowie elf Hilfs-, Heil- und Schutzzauber. Ein Glutstein kann heute auch eine Frostlanze verstärken. Die bisherigen Werte für Magie, Magiekunde, Intelligenz, Meditation, Ausrüstung und Runen bleiben Grundlage.

**Die Zähleinheit ist eine eigenständig einsetzbare Buchfähigkeit.** Varianten, Ausrüstungseffekte, passive Boni und spontane Folgeaktionen zählen nicht als zusätzliche Zauber. Die fünf Kernaktionen jedes Weges sollen auch im Einzelduell sinnvoll sein. Eine Unterstützungsaktion muss dafür auch ein sinnvolles Eigenziel haben. Alle Kernaktionen sind auch ohne Meisterschaft erlernbar. Im ersten Test bleiben vorhandene Rang- und Fundvoraussetzungen bestehen. Eine Stufe mit noch fehlendem Buch zeigt vor der Vergabe den Lernweg. Falls einzelne Wege im normalen Spiel wegen seltener Rollen deutlich später funktionieren, soll der jeweilige Lehrer nach Erreichen des Ranges eine gleichwertige persönliche Lernaufgabe anbieten.

| Buch | Heute | Bestehende Kernaktionen | Neue Kernaktionen | Gemeinsam nutzbarer Rest | Ziel |
| --- | ---: | ---: | ---: | ---: | ---: |
| Magier | 25 | 17 | 8 | 8 | 33 |
| Krieger | 25 | 10 | 0 | 15 | 25 |
| Jäger | 25 | 10 | 0 | 15 | 25 |

Das Magierbuch wächst stärker, weil es fünf Richtungen trägt. Die fünf Kernaktionen pro Weg sind gleich verteilt. Die Gesamtzahl der Buchseiten bleibt verschieden. Damit daraus im Kampf kein Vorteil durch acht weitere Abklingzeiten entsteht, teilen sich verwandte neue und alte Zauber gezielt ihre Erholung. Die Oberfläche zeigt je Weg zunächst fünf Kernaktionen und passende Ergänzungen. Die bestehende Favoritenleiste bleibt bei 16 Plätzen.

Im 1 gegen 1 sind nach den heutigen [Ligabeschränkungen](../client/arenaRooms.js) mit den Ergänzungen grundsätzlich 27 Magier-, 23 Krieger- und 25 Jägeraktionen zulässig. Diese Differenz prüfen wir ausdrücklich auch bei freier Wahl aus dem ganzen Buch. Falls vor allem die zusätzlichen Optionen siegentscheidend werden, testen wir zuerst weitere gemeinsame Erholungszeiten oder ersetzen je einen neuen Zauber durch eine wählbare Variante. Die Buchgröße allein rechtfertigt keine pauschale Schadenssenkung.

## 3. Die neun Wege

Jede Kernaktion ist genau einem Weg zugeordnet. **Fett** gesetzte Magierzauber sind neu. Die Kürzel bei Kriegern und Jägern entsprechen den bestehenden Einträgen in [Kampfkünste](KAMPFKUENSTE.md).

### Magier

| Weg | Fünf Kernaktionen | Was den Weg ausmacht | Wie der Gegner antwortet |
| --- | --- | --- | --- |
| Feuer | Feuerkugel, Feuerwand, Feuerring, Meteoritenschauer, Sternenfall | Kurze Schadensspitzen. Die Position für den ersten Flächenimpuls zählt. | Flächen sofort verlassen, Schutz für die Salve aufheben, während der Vorbereitung Deckung suchen. |
| Frost | Frostlanze, Eisfläche, **Eissplitter**, Eisregen, Eissturm | Abstand gewinnen, Laufwege einengen und die Verlangsamung für einen gezielten Treffer nutzen. | Willenskraft, Befreiung, Blocken und seitliches Ausweichen für den richtigen Moment aufheben. |
| Sturm | **Funkenstoß**, Donnerkeil, Windwirbel, Kettenblitz, **Sturmschritt** | Kurze Angriffe, Richtungswechsel und Störung vorbereiteter Aktionen durch Verdrängung. | Mit Abstand zueinander stehen, Bewegung erzwingen und die Störmöglichkeit herauslocken. |
| Blut | **Aderstich**, **Blutmal**, **Blutschleier**, Blutpakt, **Bluternte** | Einen Gegner markieren, Leben riskieren und die Investition mit tatsächlichen Treffern zurückgewinnen. | Kontakt unterbrechen, das Mal auslaufen lassen, Heilung verringern oder nach dem Lebensopfer Druck aufbauen. |
| Licht | Heilung, **Lichtlanze**, Mondschutz, Lebensstrom, Lichtgebet | Schutz rechtzeitig einsetzen, aktiv angreifen und einen sicheren Platz zum Heilen finden. | Schild abwarten, echte Heilvorbereitungen unterbrechen, Heiler und Partner trennen. |

**Gemeinsam** bleiben Heimkehr, Laternenlicht, Teamportal, Verkleidung, Unsichtbarkeit, Sprengfalle, Chor des Lebens und Sternenwall. Die Sprengfalle behält Feuerschaden. Chor und Sternenwall bleiben wertvolle Teamwerkzeuge. Keine dieser drei Aktionen ist Voraussetzung für die fünf Kernaktionen einer Schule.

Sternlanze, Eisblüte und Supernova bleiben die drei Stabangriffe für alle Magier. Eisblüte behält ihre Frostwirkung, Sternlanze ihre Luftzuordnung und Supernova ihre bisherige Grundzuordnung. Eine Waffenrune kann das Element eines Stabangriffs weiterhin beeinflussen. Sie verschiebt keine Fähigkeit in eine andere Meisterschaft.

### Krieger

| Weg | Fünf Kernaktionen | Was den Weg ausmacht | Wie der Gegner antwortet |
| --- | --- | --- | --- |
| Angriff | N01 Blutiger Schnitt, N05 Finte, N06 Doppelschlag, N11 Verwunden, N23 Hinrichtung | Eine Öffnung erkennen, Abwehr schwächen und angeschlagene Gegner unter Druck setzen. | Ersten Kontakt abfangen, Abstand schaffen, Finte auslaufen lassen, bevor der zweite Treffer sitzt. |
| Verteidigung | N02 Eiserne Haut, N07 Schildstoß, N18 Schildfestung, N21 Letzter Widerstand, N24 Banner der Standhaftigkeit | Einen Ort halten, Gegner abdrängen und nach rechtzeitigem Schutz kontern. | Aus dem Bannerradius ziehen, den Konter abwarten und während der Schildfestung ein anderes Ziel wählen. |

Ansturm, Durchatmen und Befreiung bleiben beiden Wegen erhalten. Leibwache und Rettungssprung ergänzen die Verteidigung in Gruppen. N24 muss auch dem eigenen Kämpfer zugutekommen. Bei der Abnahme prüfen wir den Alleineinsatz ausdrücklich. Schildstoß bleibt mit und ohne Schild verwendbar. Eine Axt oder Ringen schließen Verteidigung nicht aus. Zusätzliche Schildboni werden bei der Messung gesondert ausgewiesen.

### Jäger

| Weg | Fünf Kernaktionen | Was den Weg ausmacht | Wie der Gegner antwortet |
| --- | --- | --- | --- |
| Scharfschütze | F01 Schnellschuss, F05 Jägermal, F12 Meisterschuss, F19 Schattenmantel, F20 Herzsucher | Position wählen, ungesehen zielen und ein kurzes freies Schussfeld nutzen. | Deckung, Querbewegung, Aufdecken und ein gezielter Konter während des Zielens. |
| Fallensteller | F04 Fangschlinge, F13 Erschütterungsschuss, F17 Rauchfalle, F21 Seuchenschuss, F22 Krähenfüße | Wege vorbereiten, Gegner umlenken und den Raum um einen Zugang kontrollieren. | Fallen aufdecken, über einen anderen Zugang gehen oder den Jäger aus dem vorbereiteten Bereich locken. |

Windlauf, Ausweichsprung und Störschuss bleiben für beide Richtungen verfügbar. Bogen und Armbrust funktionieren in beiden. Der Fallensteller kann mit dem Erschütterungsschuss einen Gegner zum Umweg zwingen. Erzwungene Bewegung verursacht keinen zusätzlichen metergestützten Schaden durch Krähenfüße. Der Scharfschütze muss beim Meisterschuss weiterhin stillstehen. Bewegung und gezielte Konter brechen ihn ab.

Ab 10 Punkten bleiben die Krähenfüße auf freiem Boden wie Fangschlinge und Rauchfalle bis zu 45 Sekunden verborgen. Beim Auslegen sieht der Gegner die Vorbereitung. Der Server sendet ihm keine Zielkoordinaten. Späherblick deckt die Fallen in Sichtweite bis 18 m auf. Sobald ein Feind in die Krähenfüße gerät, sehen alle das zehn Sekunden aktive Feld. Wer sie direkt unter einen Gegner legt, erzeugt sofort das normale Feld und verzichtet auf den zusätzlichen Treffer. Dieser trifft nur den ersten Gegner und kostet im PvP vor Abwehr höchstens 12 % seines maximalen Lebens. Der laufwegabhängige Schaden ist separat auf 10 % pro Ziel begrenzt.

Die trainierte Fangschlinge nutzt denselben achtsekündigen Schutz vor erneuter Betäubung wie Schockschlag und Bodenbrecher. Bei bestehendem Betäubungsschutz versucht sie die gewöhnliche Fessel. Willenskraft schützt vor beiden Wirkungen. Normale Monster sind vier Sekunden betäubt, Champions halb so lange. Bosse bleiben immun.

## 4. Acht gezielte Ergänzungen zum Magierbuch

Die Werte sind für die erste isolierte Probe vorgesehen. Schadensspannen sind PvP-Grundwerte vor Boni, Streuung, Entfernung und Abwehr. Die Spalte PvE nennt die Grundstärke vor Skalierung. Bei Unterstützung steht dort ein Strich. Werte aus der [PvP-Tabelle](../HANDBUCH.md#magier-im-pvp--arena-und-duelle) bleiben die Vergleichsgrundlage.

| Neuer Spruch | Rang in Magie | Mana | Vorbereitung / Pause | Reichweite | PvE / PvP | Funktion |
| --- | ---: | ---: | --- | ---: | --- | --- |
| Funkenstoß | 4 | 9 | sofort / 3 s | 16 m | 23 / 15–23 | Schneller Lufttreffer. Bei Bewegung einsetzbar, ohne Stille oder Betäubung. |
| Aderstich | 4 | 8 | sofort / 4 s | 16 m | 24 / 16–24 | Kostet zusätzlich 2 % des maximalen Lebens. Gegen ein eigenes Blutmal erhält man bei Schaden höchstens den eigenen Einsatz zurück. |
| Lichtlanze | 4 | 12 | 0,35 s / 4 s | 18 m | 28 / 20–29 | Neutraler Einzelangriff. Ein Treffer lädt einen Lichtfunken für die nächste wirksame Heilung auf. |
| Blutmal | 12 | 12 | sofort / 12 s | 18 m | – / – | Markiert sechs Sekunden lang ein sichtbares feindliches Ziel. Keine Aufdeckung durch Wände. |
| Eissplitter | 20 | 12 | sofort / 5 s | 18 m | 22 / 14–21 | Bis zu 15 % mehr Schaden gegen ein bereits verlangsamtes Ziel. Verlängert die Bremse nicht. |
| Blutschleier | 22 | 16 | sofort / 20 s | selbst | – / – | Tauscht 4 % maximales Leben gegen einen Schild von 10 % für vier Sekunden. |
| Sturmschritt | 35 | 18 | sofort / 16 s | selbst | – / – | Zwei Sekunden lang 20 % mehr Lauftempo. Keine Teleportation, keine Befreiung aus Fesseln. |
| Bluternte | 50 | 26 | 0,65 s / 14 s | 17 m | 38 / 24–34 | Verbraucht eigenes Blutmal am getroffenen Ziel. Heilt 30 % des dem Ziel tatsächlich entzogenen Lebens, maximal 6 % des eigenen Maximums. Ohne Mal nur Schaden. |

**Erwerb und Ressourcen.** Alrik bietet die neuen Zauber in der Lernansicht an. Für die Versuchsphase gilt normaler Unterricht nach Rang für alle acht, ohne seltenen Zufallsfund als Eintrittsbedingung. Die jeweils erste neue Fähigkeit einer Schule ist nach Erreichen des Ranges kostenlos. Weitere kosten als Startwert zweimal den benötigten Rang in Gold. Pro Einsatz draußen kostet Eissplitter ein Frostsalz, jeder andere neue Zauber ein Sternkraut. Im Ligakampf gelten die bisherigen kostenlosen Reagenzien. Mana, Lebensopfer und Erholungszeiten bleiben wirksam. Der [Kampfvorrat](KAMPFVORRAT.md) muss neue Kombinationen berücksichtigen. Ziel bleibt ungefähr drei Minuten Beschaffung für zehn Minuten aktiven Kampf.

**Gemeinsame Grenzen.** Funkenstoß, Aderstich, Lichtlanze, Eissplitter und Feuerkugel teilen eine Mindestpause von 1,6 Sekunden ab erfolgreicher Auslösung. Individuelle längere Pausen laufen zusätzlich. Mondschutz und Blutschleier ersetzen einander und sperren einander nach Einsatz für acht Sekunden. Blutpakt und Bluternte haben eine gemeinsame Mindestpause von sechs Sekunden. Alle normalen Aktionssperren gelten weiter.

**Schutz vor Endlosschleifen.** Ein Ziel trägt höchstens ein Blutmal pro Angreifer. Der Angreifer kann nur ein eigenes Mal gleichzeitig halten. Lebensopfer scheitern, wenn danach weniger als 15 % Eigenleben übrig wären. Sie zählen weder als Treffer noch für Unterbrechungen, Runen, Kampferfahrung oder Selbstheilung. Entzug zählt nur verlorenes Ziel-Leben nach Schutz, niemals Überschaden, Schildverlust, Attrappen oder weitere Entzugseffekte. Alle Heilungen unterliegen den geltenden Reduktionen einschließlich der Ligadämpfung. Ein Lichtfunke hält sechs Sekunden, ist nicht stapelbar und erhöht die nächste wirksame Heilung einmalig um 5 %. Bei Gruppenheilung gilt das nur für das am stärksten verletzte Ziel, bei Lebensstrom nur für den ersten wirksamen Impuls.

**Technik der Elemente.** Aderstich und Bluternte nutzen zunächst wie Blutpakt die bestehende Erdzuordnung für Monster. Lichtlanze ist neutral. Eine neue Monsterresistenz, neue Reagenzien und ein zusätzliches Element sind für den ersten Versuch entbehrlich. Die neuen Fähigkeiten fügen keine weitere Betäubung hinzu.

## 5. Fortschritt und Mischungen

Die Meisterschaft wächst aus den vorhandenen Fertigkeiten. Es gibt keine 48. Fertigkeit und keinen zweiten Erfahrungsbalken. Ab Rang 10 einer Kampffertigkeit winken die ersten zehn Punkte. Danach wird der höchste volle Rang auf das nächste Vielfache von fünf aufgerundet. Magie 78 ergibt 80 Punkte, Rang 81 bringt fünf weitere. Ab Rang 96 sind alle 100 Punkte verfügbar. In der Übersicht stehen der aktuelle Vorrat, die nächste Schwelle und je Gruppe das nächste Limit. Bestehende Verteilungen bleiben erhalten. Neue Punkte kannst du kostenlos ergänzen.

- **Magier** zählen den höchsten dauerhaft erreichten Rang in Magie.
- **Krieger** zählen den höchsten dauerhaft erreichten Rang aus Schwertkampf, Axtkampf, Keulenkampf, Fechten und Ringen.
- **Jäger** zählen den höheren dauerhaft erreichten Rang aus Bogenschießen und Armbrustschießen.

Das höchste dieser drei Ergebnisse ist der Vorrat der Figur. Die Summe der Punkte in einer Gruppe darf deren eigenen freigeschalteten Vorrat nicht überschreiten. Bei Magie 80 und Bogen 40 stehen insgesamt 80 Punkte zur Verfügung, davon höchstens 40 für beide Jägerwege zusammen. Weitere Waffenfertigkeiten vervielfachen den Vorrat also nicht. Leihwerte, Tränke und Gegenstände bringen keine Punkte.

Pro gewähltem Weg werden mindestens zehn Punkte, dann weitere in Fünferschritten vergeben. Die Schwellen bei 10, 25, 50, 75 und 100 schalten die untenstehenden Vorteile frei. Zwischenstufen sind als Fortschritt zur nächsten Schwelle gekennzeichnet und geben keinen versteckten Bonus. Die Vorschau zeigt gleichwertige Verteilungen und bietet an, überzählige Punkte vorerst frei zu lassen. Beispielsweise erreicht Saline mit 50/25/10 dieselben Stufen wie mit 55/30/15 und kann 15 Punkte zurückhalten.

| Beispiel | Spielweise | Bewusster Verzicht |
| --- | --- | --- |
| 100 Feuer | Einen offenen Gegner in einem kurzen Zeitfenster treffen | Kein spezialisierter Schutz und keine stärkere Bremse |
| 75 Frost / 25 Sturm | Abstand halten und nach dem Bremsen die Seite wechseln | Keine letzte Froststufe |
| 50 Blut / 50 Licht | Zwischen Lebensopfer und Schutz wechseln | Keine der beiden starken Abschlussstufen |
| 75 Verteidigung / 25 Angriff | Den Vorstoß abfangen und kontern | Weniger Druck bei der Verfolgung |
| 50 Fallensteller / 25 Scharfschütze / 25 Frost | Im Gelände jagen und bei Stabwechsel auf Magie ausweichen | Im reinen Bogenkampf bleiben die Frostpunkte ungenutzt |

Der erreichte Vorrat bleibt bei Tod und Verlernen erhalten. Beim Einsatz gilt für jede Stufe zusätzlich der nach derselben Regel aufgerundete aktuelle Grundrang der passenden Waffe bzw. Magie. Bei voller Verteilung auf einen Weg wirkt die letzte Stufe ab Rang 96. Die eigentliche Fertigkeit steigt weiterhin bis 100. Bei Schwert 100 und Axt 20 wirkt mit der Axt höchstens die Zehnerstufe. Geschwächte Stufen erscheinen grau mit Begründung und werden beim Wiedererlernen automatisch aktiv. Die normale Zulassung der einzelnen Fähigkeit bleibt maßgeblich. Eine andere Waffe verschiebt keine Punkte. In der Liga bleibt der Waffenwechsel auf die Startbox beschränkt.

## 6. Was die fünf Stufen konkret bringen

Jede Zeile baut von links nach rechts aufeinander auf. Alle Angaben sind Vorschläge für den ersten Test. Die letzte Stufe verändert eine vorhandene Aktion und braucht keine weitere Taste. Die Auslöser gelten nur für eigene erfolgreiche Aktionen gegen gültige Gegner oder für tatsächlich geleistete Hilfe.

| Weg | 10 | 25 | 50 | 75 | 100 |
| --- | --- | --- | --- | --- | --- |
| Feuer | Feuerkugel +3 % Schaden | Erster Impuls der Feuerwand +5 % | Feuerring kostet 2 Mana weniger | Sternenfall bereitet sich 0,1 s schneller vor | **Inferno** · Zwei verschiedene Feuerkernaktionen treffen dasselbe Ziel binnen 5 s. Der nächste direkte Feuerkernzauber trifft dieses Ziel um 10 % stärker. |
| Frost | Frostlanze bremst 0,1 s länger | Eisfläche +0,3 m Radius und Frostlanze friert ein | Eissplitter kostet 2 Mana weniger | Eisregen hält den letzten Bremseffekt 0,15 s länger | **Eiszeit** · Nach Eissplitter gegen ein gebremstes Ziel vergrößert sich der nächste Eissturm um 0,75 m. |
| Sturm | Funkenstoß +3 % Schaden | Windwirbel kostet 2 Mana weniger | Sturmschritt hält 0,25 s länger | Kettenblitz +5 % auf Folgezielen | **Gewitterlauf** · Nach mindestens 4 m Eigenbewegung im Sturmschritt trifft der nächste Donnerkeil um 8 % stärker und gibt bei Treffer 3 Mana zurück. |
| Blut | Aderstich +3 % Schaden | Blutmal hält 1 s länger | Blutschleier kostet 1 Prozentpunkt weniger Leben | Blutpakt gibt bei wirksamem Entzug 2 Mana zurück | **Blutbund** · Nach Lebensopfer und erfolgreicher Bluternte am markierten Ziel entsteht einmal ein Schild über 4 % des eigenen Maximallebens für 3 s. |
| Licht | Lichtlanze +3 % Schaden | Lebensstrom +4 % wirksame Heilung | Mondschutz kostet 2 Mana weniger | Heilung bereitet sich 0,08 s schneller vor | **Morgenlicht** · Wer mit einem Lichtfunken wirksam heilt, verstärkt die nächste Lichtlanze um 10 % und erhält bei Treffer 3 Mana zurück. |
| Angriff | Blutiger Schnitt +3 % beim ersten Hieb | Finte kostet 2 Ausdauer weniger | Zweiter Doppelschlag +5 % bei getroffenem ersten Hieb | Verwunden gibt bei Treffer 3 Ausdauer zurück | **Durchbruch** · Nach Finte und zwei Treffern mit Doppelschlag gegen dasselbe Ziel trifft der nächste Blutige Schnitt oder die nächste Hinrichtung dort um 10 % stärker. |
| Verteidigung | Eiserne Haut hält 0,3 s länger | Schildstoß kostet 2 Ausdauer weniger, Schockschlag und Bodenbrecher betäuben 0,4 s länger | Schildfestung gibt nach abgefangenem Schaden einmal 4 Ausdauer zurück, mit Nahkampfwaffe bei 50 Punkten insgesamt 8 % Schutz | Banner +0,5 m Radius, Betäubungsbonus insgesamt 0,6 s | **Gegenstoß** · Nach abgefangenem Schaden durch Eiserne Haut oder Schildfestung verursacht der nächste Schildstoß zusätzlich 60 % eines normalen Waffentreffers ohne zusätzlichen Rückstoß. |
| Scharfschütze | Schnellschuss +3 % Schaden | Jägermal hält 1 s länger | Meisterschuss benötigt 0,15 s weniger Zielen | Herzsucher gegen markierte Ziele kostet 3 Ausdauer weniger | **Ruhige Hand** · Nach 2 s Stillstand mit Sicht auf das eigene markierte Ziel treffen Meisterschuss oder Herzsucher dort einmal um 8 % stärker. Bewegung und Sichtverlust lösen die Vorbereitung. |
| Fallensteller | Fangschlinge kostet 2 Ausdauer weniger, verdeckte Krähenfüße | Erschütterungsschuss gibt bei Treffer 3 Ausdauer zurück, Fangschlinge betäubt im PvP 2 s | Rauchfalle +0,3 m Radius, vorbereitete Krähenfüße treffen einmal zusätzlich für 180 % Waffenschaden | Erster Impuls des Seuchenschusses +5 %, Fangschlinge betäubt im PvP 2,3 s | **Hinterhalt** · Löst ein Feind Schlinge, Rauchfalle oder Krähenfüße aus, trifft der nächste direkte Schuss auf ihn um 10 % stärker. |

### Grenzen und Gegenmittel

- Die letzte Stufe hat je Figur 45 Sekunden Erholung ab Verbrauch. Eine vorbereitete Verstärkung verfällt nach sechs Sekunden, ist einmalig und kann sich nicht selbst auslösen. Eine Fläche zählt einmal je Einsatz. Ein Mehrfachangriff verstärkt nur den ersten passenden Treffer. Gegenstoß zählt als Teil des Schildstoßes. Es gibt keinen zweiten Runenwurf.
- Die einzelnen Stufen- und Abschlussboni auf direkten Schaden sind zusammen auf 12 % begrenzt. Der laufende Bonus des Weges wird unabhängig davon berechnet. Für den Schildstoß gilt stattdessen der genannte feste Konterzuschlag. Alle bestehenden PvP-Grenzen werden danach angewandt. Insbesondere bleiben 35 % des maximalen Ziellebens bei direkten Buchzaubern vor Abwehr und die bestehende Grenze für Feldimpulse erhalten.
- Feuer gewinnt vor allem in den ersten Sekunden. Frost gewinnt Zeit zum Ausweichen oder Neuplatzieren. Eine Bremse verlängert sich höchstens um 0,2 s je Anwendung. Überlagerungen verwenden das späteste Ende, Willenskraft und Blocken greifen weiter. Gegen kontrollimmune Bosse darf Eissplitter für den Schadensbonus einen eigenen Frosttreffer der letzten zwei Sekunden anrechnen. Die Immunität bleibt erhalten.
- Sturm folgt den bestehenden Regeln für Unterbrechungen. Rückstoß allein bricht keine geschützte Zaubervorbereitung ab. Schild und Lebensstrom bleiben sofortig. Die Einzelheilung bleibt mindestens 0,5 s lang und die Gruppenheilung länger. Meisterschuss bleibt im Stand und durch Treffer unterbrechbar. Zeitboni gelten nur für tatsächlich vorhandene Vorbereitung.
- Manarückgabe und Ausdauererstattung zusammen bleiben unter den realen Kosten. Schilde aus Blutbund und Blutschleier können sich nicht addieren. Es gilt der größere Restschutz ohne Verlängerung des stärkeren Schildes. Schutz durch Überheilung und zusätzliche Kettenreaktionen entfallen.
- Jede Wirkung gehört zur auslösenden Aktion. Beim Waffenwechsel laufen bereits bezahlte Felder und Fallen mit ihren ursprünglichen Werten aus. Offene Verstärkungen für den nächsten Treffer erlöschen. Die Erholung läuft weiter. Ein Wechsel darf keine zusätzliche Auslösung ermöglichen.

## 7. Die Umschulung in der Schutzzone

**Die Entscheidung ist umkehrbar.** Der Aufwand entsteht beim Umschulen. Die Erstverteilung, das Ausprobieren und das Verteilen neu verdienter oder zurückgehaltener Punkte sind kostenlos. Wer auch nur fünf bereits vergebene Punkte zurücknimmt, braucht einen Reset. Ein Reset gibt sämtliche Punkte zur Neuverteilung frei. Fertigkeiten, freigeschaltete Bücher, Ausrüstung, Runen und Tastenbelegung bleiben erhalten.

### Erst ausprobieren, dann entscheiden

Alrik, Garrik und Elara bieten in Lichtfurt alle drei denselben Zugang zur Meisterschaft. Saline kann bei Alrik auch einen Wechsel von Feuer zu Fallensteller planen. Der Lehrer zeigt sofort, ob die bisher erreichten Ränge dafür genügen. Entwürfe lassen sich frei speichern und vergleichen. Ein gespeicherter Entwurf kann niemals per Taste oder Ausrüstungswechsel aktiviert werden.

Auf dem privaten Übungsplatz kämpft eine zeitweilige Kopie der Figur gegen eine Puppe, einen beweglichen Gegner oder einen Übungspartner. Zwei Einstellungen zeigen den Unterschied zwischen der heutigen Ausrüstung und einer voll ausgebildeten Figur mit gleichwertigen Leihwaffen. Die Vorschau kennzeichnet fehlende Fähigkeiten sowie geliehene Ränge. Es entstehen keine Kosten, Beute, Erfahrung, Statistik, Ligawertung oder Trainingsdaten. Beim Verlassen verfallen alle Leihwerte und Effekte. Eine erste echte Verteilung braucht eine Vorschau der Änderungen und eine ausdrückliche Bestätigung.

### Was ein Wechsel kostet

Der Server prüft zu Beginn den insgesamt freigeschalteten Vorrat der Figur. Der Grundpreis beträgt **20 Gold je freigeschaltetem Punkt, mindestens 200 Gold**. Beim zweiten und jedem weiteren Reset innerhalb von 72 realen Stunden seit der letzten erfolgreichen Umschulung verdoppelt sich der Grundpreis einmalig. Die erste kostenlose Wahl löst keinen Aufschlag aus. Die Ansicht zeigt den aktuell geltenden Preis.

| Freigeschaltet | Normaler Reset | Schneller erneuter Reset |
| ---: | ---: | ---: |
| 10 | 200 Gold | 400 Gold |
| 50 | 1.000 Gold | 2.000 Gold |
| 75 | 1.500 Gold | 3.000 Gold |
| 100 | 2.000 Gold | 4.000 Gold |

Dazu kommen pro Reset **eine persönliche Meisterprüfung und sechs Stunden Vorbereitung**. Beide laufen parallel. Auch wer viel Gold besitzt, muss die Prüfung selbst ablegen. Es gibt keine käufliche Abkürzung, keinen Verlust von Fertigkeitsrängen und keine dauerhafte Preisspirale. Als Richtwert soll der Grundpreis bei Rang 75 bis 100 etwa dem frei verfügbaren Gold aus 45 bis 90 Minuten üblicher Abenteuer entsprechen. Die Beträge sind vor Freigabe mit dem tatsächlichen Goldzufluss nach Verbrauchskosten abzugleichen.

### So läuft die Meisterprüfung ab

1. **Auftrag annehmen.** Die Ansicht zeigt vorher den vollständigen Entwurf, Preis, frühesten Zeitpunkt und Anforderungen. Mit Annahme starten sechs Stunden nach Serverzeit. Die alte Verteilung bleibt vollständig spielbar. Während ein Auftrag läuft, bleiben neu verdiente Punkte frei und können nach dem Abschluss vergeben werden.
2. **Den neuen Weg erproben.** Zwei persönliche Begegnungen und eine Abschlussprobe sollen zusammen etwa 20 bis 30 aktive Minuten dauern. Der Schwerpunkt mit den meisten neu zugeteilten Punkten bestimmt die Aufgabe. Bei Gleichstand wählt der Spieler einen der gleichauf liegenden Wege. Der Lehrer stellt die benötigten Übungsaktionen und die geplante Verteilung ausschließlich für diese Prüfung bereit.
3. **Zurückkehren.** Nach bestandener Prüfung und Ablauf der Zeit zeigt die Ansicht die endgültige Änderung. Die alte Verteilung bleibt bis zur Zustimmung bestehen, auch über Nacht und nach einem Neustart. Gold wird erst hier abgezogen. Der Grundpreis ist bei Annahme festgelegt, der Aufschlag richtet sich nach dem Zeitpunkt der Übernahme und kann während der Vorbereitung entfallen.
4. **Alles zusammen übernehmen.** Der Server prüft den Auftrag, die Verteilung und das Gold erneut und speichert Abbuchung, neuen Plan, Abschlusszeit und Verbrauch der Prüfung gemeinsam. Bei fehlendem Gold bleibt die bestandene Prüfung erhalten. Ein Doppelklick oder eine unterbrochene Verbindung darf niemals doppelt kosten.

| Zielrichtung | Beispiel für die letzte Probe |
| --- | --- |
| Feuer | In zwei kurzen Öffnungen die Schutzkristalle eines Wächters zerstören. |
| Frost | Zwei Verfolger durch Bremsen und Stellungswechsel vom Boten fernhalten. |
| Sturm | Zwischen Deckungen wechseln und mit Windwirbel einen Angreifer aus dem Zielbereich drängen. |
| Blut | Einen markierten Gegner überwinden und nach eigenem Lebensopfer wieder stabil stehen. |
| Licht | Einen Verwundeten retten und gleichzeitig selbst den Angreifer abwehren. |
| Angriff | Eine Deckung mit Finte öffnen und die Lücke mit einem Folgeangriff nutzen. |
| Verteidigung | Einen Durchgang halten und nach abgefangenem Schaden gezielt kontern. |
| Scharfschütze | Ein bewegliches Ziel aus zwei sicheren Positionen treffen, ohne beim Zielen getroffen zu werden. |
| Fallensteller | Zwei Angreifer über unterschiedliche Wege in vorbereitete Fallen lenken. |

Die Prüfungen sind solo lösbar, skalieren mit dem verfügbaren Rang und verlangen weder seltene Beute noch anwesende Mitspieler. Wiederholungen starten beim letzten bestandenen Teil. Eine Niederlage kostet keine weiteren Gebühren. Die neue Verteilung weist mindestens so viele Punkte zu wie die alte. Damit gilt die Prüfung für den tatsächlich gewählten Weg. Schon vorher freie oder später verdiente Punkte dürfen frei bleiben. Hat jemand etwa 100 Feuerpunkte, kann er alle 100 nach Belieben neu aufteilen. Er kann keinen leeren Plan für eine spontane Wahl nach Bekanntgabe der Gegner vorbereiten.

**Beispiel für Saline.** Montag um 18 Uhr beantragt sie bei 100 Punkten den Wechsel von Feuer zu Frost. Um 18.25 Uhr hat sie die Probe bestanden und kann bis Mitternacht mit Feuer spielen. Am Dienstag um 8 Uhr bestätigt sie für 2.000 Gold. Beantragt sie sofort den Rückweg, ist dieser nach einer neuen Prüfung frühestens um 14 Uhr für 4.000 Gold möglich. Wartet sie mit der Bestätigung bis Freitag 8 Uhr, kostet er wieder 2.000 Gold.

### Schutz vor Fehlbedienung und Umgehung

- Nur ein Auftrag je Figur. Abbruch ist kostenlos. Eine Änderung am beantragten Zielplan startet Zeit und Prüfung neu. Entwürfe lassen sich unabhängig davon bearbeiten. Ein Auftrag kann weder auf Vorrat abgeschlossen noch übertragen werden.
- Die Verteilung erfolgt ortsunabhängig, der Reset in einer Schutzzone. Beides geht nur lebend und außerhalb von Kampf, Arena-Anmeldung, laufendem Duell oder aktiver Prüfung. Laufende eigene Felder, Fallen und anhaltende Kampfeffekte müssen abgeklungen sein. Abklingzeiten bleiben erhalten. Die Oberfläche nennt den konkreten Hinderungsgrund.
- Ein Serverneustart, Ausloggen, Tod, Verlernen, Waffenwechsel, Teamwechsel oder Gildenwechsel ändert weder Preise noch Fristen. Die Prüfung speichert bestandene Abschnitte. Der Spieler kann eine unterbrochene Probe wieder aufnehmen.
- Wenn ein Update einen Weg grundlegend verändert, erhalten betroffene Figuren einmal eine kostenlose Neuverteilung ohne Prüfung und Wartezeit. Die Ausnahme ist an die Änderung und die bisherige Verteilung gebunden. Sie verfällt nach der ersten Nutzung und lässt sich nicht ansparen.

## 8. Darstellung, Ausrüstung und Gegenstände

Im Charakterfenster öffnet **Spezialisierung** eine Übersicht mit freien Punkten, aktiven Stufen und einem kurzen Satz zum Spielstil. Ein Klick zeigt die fünf Kernaktionen mit Lernort, Rang, Wirkung im PvE und PvP sowie den nächsten erreichbaren Vorteil. Die Vorschau vergleicht jetzige und geplante Werte bei identischer Ausrüstung. Sie zeigt auch genau, welche Stufen bei der aktuellen Waffe ruhen. Auf dem iPad funktionieren alle Erklärungen per Antippen. Eine zusätzliche dauerhafte Leiste im Kampf entfällt.

Eine kleine Markierung am betroffenen Symbol signalisiert den vorbereiteten Abschlussbonus. Ein heller Umriss und die verbleibende Zeit machen ihn auch ohne Farberkennung lesbar. Im Team kann man eine freiwillige Rollenempfehlung anzeigen. Licht legt niemanden auf die Rolle des Heilers fest. Gegner sehen ausgelöste Effekte, keine geheime Punkteverteilung.

**Ausrüstung folgt nach der Grundbalance.** Ein Gegenstand darf später eine bestehende Nebenwirkung gegen eine gleichwertige Spezialisierung tauschen, etwa einen kleinen Vorteil für den ersten Feuerimpuls. Es gilt höchstens ein aktiver solcher Gegenstandsbonus mit maximal 3 % für eine Kernaktion ab 25 investierten Punkten. Er zählt in die Schadensobergrenze der Meisterschaft hinein. Bestehende Ausrüstung bleibt nutzbar. Eine Glutrune auf dem Stab kann weiterhin einen Frostmagier unterstützen. Weder Ausrüstung noch Runen geben Meisterschaftspunkte oder umgehen den Reset.

Die Abschlussaktion erhält ein kurzes Erkennungszeichen am vorhandenen 3D-Effekt. Vorgesehen sind Glutbogen, Eiskristalle, Blitzfäden, dunkelroter Ring, Lichtkranz, Hiebspur, Schildkante, kurzer Lichtreflex am Pfeil und eine aufspringende Schlinge. Keine dauerhaften Partikelsysteme pro Figur. Effekte nutzen vorhandene Materialien und Entfernungsgrenzen, bleiben bei Tarnung verborgen und lassen sich auf schwächeren Geräten reduzieren. Akustische Hinweise verwenden den Effektregler. Deutsche, englische, französische und spanische Texte, Handbuch und MCP beziehen ihre Werte aus derselben Tabelle.

## 9. KI-Spieler und technische Umsetzung

### Die Figur entscheidet langfristig

KI-Spieler wählen nach persönlicher Vorliebe, gelernten Fähigkeiten, bisheriger Spielweise und wiederkehrenden Aufgaben. Eine Figur, die häufig andere schützt, erwägt Verteidigung oder Licht. Ein Jäger, der geduldig Deckung nutzt, neigt zum Scharfschützen. Mehrere Wege bleiben möglich. Neue Figuren bekommen unterschiedliche Neigungen. Bereits vorhandene KI-Figuren bewerten ihre bisherige Erfahrung und lernen fehlende Fähigkeiten beim Lehrer.

Ein einzelnes verlorenes Duell löst keine Umschulung aus. Frühestens nach zehn relevanten Begegnungen an mindestens drei Spieltagen bewertet die KI, wie oft ihr eine andere Spielweise geholfen hätte. Vor einem Auftrag prüft sie Alternativen, Goldreserve für die üblichen Verbrauchsmittel und die Erreichbarkeit der Prüfung. Auch sie zahlt, wartet und absolviert die Begegnungen mit den normalen Aktionen. Sie kann eine Teamrolle ablehnen oder sich ohne Umschulung mit dem Team abstimmen. Persönliche Ziele und Erfahrungen bleiben erhalten. Im Gespräch kann sie in eigenen Worten erklären, welchen Weg sie gewählt hat und warum.

### Daten und Kampfmodell

- Der Server speichert je Figur eine Versionsnummer, die erreichten Ränge, die neun Punktwerte, den letzten erfolgreichen Reset, höchstens einen Prüfauftrag mit Zielplan, Preisgrundlage, Zeitstempel und Fortschritt sowie gegebenenfalls eine einmalige Ausgleichsberechtigung. Freie Punkte werden berechnet. Veraltete Anfragen und wiederholte Bestätigungen werden über Revisionsnummer und Auftragskennung erkannt.
- Für bestehende Figuren zählen bei Einführung die nachweisbaren dauerhaften Ränge. Ältere, nicht belegbare Höchststände werden nicht geschätzt. Menschen beginnen mit freien Punkten und können ohne Zeitdruck wählen. Auf separaten Testfiguren stehen reproduzierbare Varianten für 50, 75 und 100 bereit. Temporäre Adminwerte werden nie als Fortschritt gespeichert.
- Ein gemeinsamer Katalog beschreibt IDs, Kosten, Schwellen, zulässige Ziele und Wirkungen. Der Server prüft jede Aktion inklusive Rang, Waffe, Blickrichtung, Sichtlinie, Bewegung, Schwimmen, Mana, Leben, Ausdauer, Vorrat und Erholung. Bei Feldern und Fallen speichert er die maßgeblichen Werte beim Auslösen. Boni werden bei Zustandsänderungen berechnet. Es gibt keine zusätzliche Suche über alle Spieler pro Bild.
- [Kampfbeobachtung](../server/battleObservation.js) verwendet derzeit 132 Eingaben und 43 Ausgaben. Die bisherigen Buchplätze 5–29 sind vollständig belegt. Acht weitere Zauber einfach anzuhängen würde mit Teamhilfe, Willenskraft, Sprung und Tränken kollidieren. Für Version 3 bleiben die Ausgaben 0–42 stabil. Neue Zauber erhalten explizit 43–50, insgesamt 51 Ausgaben. Die zusätzlichen Eingaben beschreiben aktive Stufen, eigene Male, Lichtfunken, Lebensopfergrenze, vorbereitete Boni und gemeinsame Erholungen.
- Alte Aufzeichnungen behalten ihre Versionskennung. Zulässige Aktionen werden vor der Auswahl gefiltert, verdeckte Gegnerinformationen bleiben verborgen. [Duelltaktik](../server/duelTactics.js), [Teamrollen](../server/teamRoles.js) und [Lernarena](LERNARENA.md) müssen dieselben Regeln kennen. Ein inkompatibles Modell löst den Wechsel zur getesteten regelbasierten Taktik aus. Ein Spielserver braucht weiterhin keine GPU. Übungskopien und Prüfungen sind vom Lernen aus echten Spielern ausgeschlossen.
- Vor der Freigabe müssen Simulation, Beobachtung, Aktionsauswahl, Modellimport und Wiederholung mit allen neun Wegen übereinstimmen. Bei Abschaltung des Systems ruhen Boni, Aufträge und neue Fähigkeiten gemeinsam. Punktestand und Zahlungen bleiben erhalten. Bereits gestartete Ligapartien enden mit ihrer ursprünglichen Regelversion.

## 10. Faire Stärke nachweisen

**Gleiche Chancen messen wir am Ergebnis einer Begegnung.** Feuer darf den höchsten Schaden in den ersten drei Sekunden erreichen und Frost den Gegner länger auf Abstand halten. Beide sollen unter vergleichbaren Bedingungen ähnlich häufig gewinnen können. In der Einzelprobe für 1.3.146 hat der Magier bereits einen Vorteil gegen den Jäger. Darum wird zuerst die Ausgangslage ohne Meisterschaften, dann mit den acht neuen Fähigkeiten und erst danach mit den Stufen gemessen.

### Vergleichsplan

| Versuch | Durchführung | Entscheidung |
| --- | --- | --- |
| Einzelduell | Alle neun reinen Wege, vier Arenen, beide Startseiten, gleiche Zufallsfolgen. Je Rang nur erreichbare Stufen. | Sieg, Unentschieden, Dauer, erste 3 s, Schaden nach 15 s, Zeit bis zur ersten wirksamen Antwort, Mana und Ausdauer |
| 2 gegen 2 | Alle 45 möglichen Paare einschließlich doppelter Wege. Gegner gleichmäßig über Klassen und Karten verteilen. Vorgefertigte und zufällige Teams getrennt auswerten. | Partner gerettet, Unterbrechungen, Druck auf den Heiler, Zeit bis zum ersten Ausfall, Erfolg ohne Licht |
| 4 gegen 4 | Alle 495 Zusammensetzungen mit Wiederholung mindestens einmal gegen jede von mehreren festen Referenzgruppen. Auffällige Paarungen mit Seitenwechsel wiederholen. | Rolle von Verteidigung und Heilung, Mehrfachkontrolle, gestapelte Flächen, erreichbare Gegenstrategien |
| Offene Welt | Duelle mit Gelände, Deckung, Wasser und verschiedenen Entfernungen. Zusätzlich Solo-Aufträge, Rudel, Fernkämpfer, Champions, Dungeons und Weltbosse in Gruppen. | Erfolg, Zeit, verbrauchte Mittel, Ruhepausen, Meditation, verhinderter Schaden, Beitrag bei immunen Gegnern |
| Mischungen | 75/25, 50/50 und 50/25/25 sowie freie Verteilungen mit mehreren Waffen. Mit und ohne Runen, anschließend mit seltenen und legendären Gegenständen. | Überstarke Kombinationen, Wechseltricks und wirkungslose Stufen erkennen |

Für die Einzelduelle ergeben sich 36 unterschiedliche Paarungen plus neun Spiegelduelle. Bei 32 Startwerten je Arena und Seitenverteilung sind das **45 × 4 × 2 × 32 = 11.520 Duelle pro Rangstufe**. Für 50, 75 und 100 sind es 34.560 pro vollständigem Durchlauf. Die Zahlen beschreiben den geplanten Umfang. Bei Rang 50 und 75 werden fehlende Fähigkeiten nicht künstlich freigeschaltet. Zusätzlich prüfen wir den Einstieg bei 10 und 25 mit normal erhältlicher Ausrüstung.

**Zielwerte für die Abnahme**

1. Bei gleicher Erfahrung und gleichwertiger Ausrüstung streben wir für jeden Weg im Mittel 47–53 % an. Unentschieden zählen halb und werden zusätzlich getrennt ausgewiesen. Spiegelduelle prüfen den Startvorteil und bleiben aus der Stärkewertung heraus. Je Weg werden die Ergebnisse zunächst nach gegnerischer Klasse und danach insgesamt gleich gewichtet, damit fünf Magierwege das Ergebnis nicht dominieren.
2. Einzelne Paarungen dürfen leichte Vorteile haben. 45–55 % sind eine gute Orientierung. Wiederholbare Ergebnisse jenseits von 40–60 % verlangen eine Korrektur oder eine verständliche, praktisch wirksame Gegenstrategie und eine erneute Messung. Bei auffälligen Ergebnissen folgen mindestens 1.000 Begegnungen der betreffenden Paarung mit neuen Startwerten. Unsicherheit wird mit einem 95-%-Intervall über zusammengehörige Seitenwechsel ausgewiesen. Eine kleine Stichprobe gilt nicht als Nachweis.
3. In Gruppen sollen gute Kombinationen belohnt werden. Wir untersuchen besonders, ob ein Weg in fast allen erfolgreichen Teams erforderlich ist, ob sich doppelte Heiler endlos am Leben halten oder ob mehrere Fallen jede Antwort verhindern. Spiegelduelle und überlange Kämpfe werden separat betrachtet. Auch erfahrene Menschen müssen gegen die KI eine erkennbare Antwortmöglichkeit haben.
4. Eine reine Ausrichtung muss normale Solo-Begegnungen bei passender Ausrüstung bewältigen können. Weicht die mittlere Zeit einschließlich Erholung um mehr als 20 % vom Median der Wege ab, vergleichen wir Verluste, Aufwand und Sicherheit. Ein sicherer Verteidiger darf langsamer sein. Bei Weltbossen zählt der Beitrag zur Gruppe.
5. Die Auswertung protokolliert wirksame Heilung ohne Überheilung, aufgenommenen Schildschaden, verhinderte Treffer, gewonnene Distanz, durch Fallen erzwungene Umwege sowie erfolgreiche und gescheiterte Vorbereitungen. Getrennte Berichte für Regel-KI, gelerntes Modell und freiwillige Spieltests helfen, fehlerhafte Taktik von einer zu schwachen Fähigkeit zu unterscheiden.

### Korrekturen in dieser Reihenfolge

Zuerst prüfen wir, ob Fähigkeiten erreichbar sind und korrekt eingesetzt werden. Danach ändern wir jeweils nur einen Faktor wie Kosten, Vorbereitung, Radius oder Dauer und spielen dieselben Situationen erneut. Erst am Schluss folgen Schaden oder Heilmenge. Jede Änderung bekommt einen Vergleich mit der Ausgangslage und einen unabhängigen Kontrolllauf. Ein Problem im PvP soll die Spielweise gegen Monster möglichst unberührt lassen.

## 11. Umsetzung und Freigabe

| Phase | Ergebnis und Bedingung für den nächsten Schritt |
| --- | --- |
| S01 · Bestandsaufnahme | Katalog, erreichbare Lernwege und heutige Kampfwerte prüfen. Eintrittskosten und Zeit der Meisterprüfung anhand des tatsächlichen Spielfortschritts kalibrieren. |
| S02 · Grundfähigkeiten | Acht Ergänzungen, gemeinsame Pausen und Gegenmittel in einer isolierten Welt. Jede Kernaktion hat einen sinnvollen Solo-Einsatz. |
| S03 · Meisterschaften | Neun Wege mit je fünf Stufen, Vorschau, freie Punkte und Übungsplatz. Vergleich mit dem unveränderten Grundspiel. |
| S04 · Umschulung | Schutzzone, persönliche Prüfungen, Gold, Zeit und Wiederaufnahme. Abbruch, Doppelklick, Geldmangel, gleichzeitige Anmeldungen, Neustart und Ausgleich nach Regeländerungen testen. |
| S05 · KI und Lernarena | KI-Wahl, Rollen, Nutzung, neues Beobachtungsformat und Modellsicherung. Duelle und Teamvergleiche nach Abschnitt 10. |
| S06 · Darstellung | Effekte, Audio, Bedienung per Tastatur und Touch, vier Sprachen, Handbuch und MCP. Prüfen, ob Einsatz, Rechenzeit und Bildrate im 4 gegen 4 auf dem iPad im bisherigen Rahmen bleiben. |
| S07 · Erprobung | Freiwilliger Test mit vorhandenen Figurenkopien und mehreren Erfahrungsstufen. Gegenstandsvarianten gesondert testen. Werte korrigieren, Bericht vorlegen und erst danach über den gemeinsamen Start entscheiden. |

Zum Start bleiben alle bisherigen Figuren spielbar. Ein kleiner Spielerkreis erlaubt frühe Korrekturen. Er ist zugleich ein Grund, Quoten aus wenigen Live-Kämpfen zurückhaltend zu bewerten. Kosten, Zeiten und Kampfwerte erhalten eine gemeinsame Regelversion. Die aktuelle Fassung ist ein Entwurf. Sie verändert weder Spielstände noch das laufende Spiel.
