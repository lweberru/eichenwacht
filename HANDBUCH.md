# Eichenwacht · Nachschlagewerk

Diese Übersicht entsteht direkt aus den Spieldaten. Die [Anleitung](README.md) beschreibt den Einstieg. Den Stand der Entwicklung findest du in der [Featureliste](FEATURES.md).

## Spielstart und Updates

Am Wappen mit der goldenen Eiche erkennst du Eichenwacht im Browser und auf dem Home-Bildschirm. Ab Version 0.26.0 lädt das Spiel bei einem Versionswechsel die Seite selbst neu. Nach einem geplanten Update kann der aktive Tab die gleiche Figur innerhalb von 90 Sekunden einmalig wieder anmelden. Andernfalls erscheint die Anmeldung.

Am PC schaltest du mit **Alt + Enter** ins Vollbild. **J** öffnet das Auftragsbuch neben der Minimap. Ziehe an der Titelleiste oder direkt an der Minimap. Die sechs Symbole links neben der Minimap kannst du am Griff oder an einem Symbol zusammen verschieben. **O** setzt die Positionen auf Wunsch zurück.

## Grundwerte und Fortschritt

Unter **K** siehst du alle 47 Fertigkeiten mit ihrem Trainingsfortschritt. Die Anzeige zeigt Zehntel und die nötigen Punkte und die ungefähre Zahl der Einsätze bis zum nächsten Rang. Für Boni und Freischaltungen zählen volle Ränge. Nach 40 aktiven Stunden ohne Einsatz gelten Fertigkeiten auf Rang 25–99 als eingerostet. Ab dem ersten Einsatz bringen die ersten fünf Übungen höchstens fünf aktive Minuten lang halbe Punkte. Unter K stehen Zeit und Restübungen. Die Sondergutschrift eines Weltbosses zählt voll und beendet das Aufwärmen für die belohnten Fertigkeiten. Grundwerte beginnen bei 25 und steigen ebenfalls immer langsamer bis 100. Ein Nahkampftreffer kann gleichzeitig die Waffe, Taktik und Anatomie trainieren. Dabei wird jeder betroffene Grundwert einmal geübt. Auch auf Rang 100 zählt weiteres Üben für den Grundwert.

- Stärke erhöht die Lebenspunkte und den Schaden physischer Waffen.
- Geschick erhöht Ausdauer und Trefferchance. Es verkürzt die Grundpause der Waffe um bis zu 20 %.
- Intelligenz erhöht Mana, die Heilwirkung und den Schaden von Stab und Zaubern. Felder verteilen den Schadensbonus über ihre Laufzeit.
- Tempo erhöht die Lauf- und Reitgeschwindigkeit an Land um bis zu 20 %. Reiten, Sprinten, Schwimmen, Fährtenlesen, Schleichen und Fechten trainieren Tempo.

Alle drei Balken starten mit 100 Punkten. Jeder Rang darüber gibt einen Punkt und einen mit dem Rang quadratisch wachsenden Zuschlag. Die Spalten zeigen die Grundwerte einzeln. Der Waffenbonus fließt vor dem Faktor der jeweiligen Waffe in den Schaden ein. Der Zauberbonus gilt für direkte Treffer. Die Prozentangabe für Tempo gilt auch für die verkürzte Grundpause durch Geschick.

## Wirkung der Grundwerte

| Rang | Leben | Ausdauer | Mana | Tempobonus | Waffenbonus | Zauberbonus | Leben/s in Ruhe | Mana/s bei Meditation 0 | Mana/s bei Meditation 100 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 25 | 100 | 100 | 125 | 0 % | 0 | 0 | 1,6 | 5,85 | 7,65 |
| 38 | 123 | 115 | 144 | 2,8 % | 2 | 2 | 1,876 | 6,002 | 7,802 |
| 50 | 154 | 131 | 166 | 5,6 % | 6 | 5 | 2,248 | 6,178 | 7,978 |
| 75 | 248 | 172 | 229 | 12,2 % | 14 | 11 | 3,376 | 6,682 | 8,482 |
| 90 | 322 | 203 | 276 | 16,8 % | 19 | 16 | 4,264 | 7,058 | 8,858 |
| 100 | 380 | 225 | 313 | 20 % | 24 | 20 | 4,96 | 7,354 | 9,154 |

Mana erholt sich auch im Kampf. Meditation stellt je nach Rang sofort 30–40 % des maximalen Manas wieder her. Sie belegt 2,4 Sekunden die nächste Aktion und ist nach 40 Sekunden wieder bereit. Musik kann die Ausdauer jeder Figur einmal in 15 Sekunden auffüllen, auch wenn mehrere Musiker spielen.

Die natürliche Heilung beginnt nach acht Sekunden ohne Treffer. Konzentration und Meditation verstärken die Erholung von Ausdauer und Mana. Unter **K** siehst du die Werte deiner Figur. **B** zeigt die Wirkung deiner Zauber, **I** die Wirkung der Tränke.

Für die folgenden Beispiele haben Zaubernde und Empfänger die angegebenen Grundwerte. Magie, Geistkunde, Heilkunde und Alchemie stehen jeweils auf 100. Bei Gruppenheilung wird das maximale Leben jedes einzelnen Ziels berücksichtigt. Die tatsächliche Heilung ist durch die fehlenden Punkte begrenzt.

## Heilung und Tränke bei voll ausgebildeten Fertigkeiten

| Grundwert | Heilung | Lebensstrom je Sekunde | Lichtgebet je Welle | Chor des Lebens | Heiltrank | Mondtrank | Ausdauertrank |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 25 | 48 | 7 | 17 | 52 | 70 | 88 | 95 |
| 38 | 51 | 7 | 17 | 54 | 75 | 93 | 100 |
| 50 | 55 | 8 | 19 | 58 | 81 | 98 | 104 |
| 75 | 70 | 9 | 21 | 71 | 100 | 113 | 117 |
| 90 | 83 | 10 | 23 | 82 | 114 | 124 | 126 |
| 100 | 92 | 10 | 23 | 90 | 126 | 133 | 133 |

## Übungen pro Rang

| Rang | Fertigkeitspunkte ab 0 | Punkte bis zum nächsten Rang | Grundwert ab 25 | Bis zum nächsten Grundwert |
| --- | --- | --- | --- | --- |
| 0 | 0 | 21 | – | – |
| 1 | 21 | 22 | – | – |
| 10 | 271 | 36 | – | – |
| 20 | 747 | 64 | – | – |
| 25 | 1.107 | 85 | 0 | 89 |
| 30 | 1.583 | 113 | 501 | 118 |
| 40 | 3.053 | 198 | 2.036 | 206 |
| 50 | 5.635 | 348 | 4.716 | 359 |
| 60 | 10.172 | 611 | 9.392 | 627 |
| 70 | 18.144 | 1.072 | 17.552 | 1.094 |
| 75 | 24.166 | 1.422 | 23.687 | 1.446 |
| 80 | 32.150 | 1.885 | 31.791 | 1.910 |
| 90 | 56.760 | 3.312 | 56.639 | 3.333 |
| 95 | 75.353 | 4.390 | 75.321 | 4.402 |
| 99 | 94.500 | 5.500 | 94.500 | 5.500 |
| 100 | 100.000 | – | 100.000 | – |

## Gemeinsam unterwegs

Am Markt, bei Auftraggebern und am Hof erscheinen persönliche Zurufe in einer Sprechblase. Aktiviere die NPC-Stimmen unter **O → Sprachausgabe**, um sie auch zu hören. Zum Antworten sprich die Figur an.

Mit eigenem Pferd erscheint die Pferdetaste zum Auf- und Absteigen. Alternativ drücke **V**. Der Wechsel dauert 1,2 Sekunden. Im Sattel kannst du kämpfen und erhältst Monsterbeute. Für Rohstoffe, Angeln, Truhen und manuelle Beute steigst du ab.

**Auf dem Touchscreen** findest du unten die dynamischen Skills und den Chat. In der Nähe eines Ziels wechselt die große Aktionstaste zur passenden Handlung. Unter **Schnelltasten** (Tastatur **0**) wählst du Platz und Kategorie. Auch **Belegen** direkt am Gegenstand, Rezept, Spruch oder der aktiven Fertigkeit führt zu den acht Plätzen.

Im Rucksack **I** kannst du Namen und Wirkungen suchen und nach Kategorie, Seltenheit oder Menge filtern und sortieren. Ziehe ein Bild auf die untere Leiste. Ziehe zwei Plätze aufeinander, um sie zu tauschen. Ab Werk belegen Nahkampf, Fernkampf, Zauberstab, Heiltrank, Mondtrank, Verband, Brot und Fackel die acht Plätze.

Der Zauberstab öffnet die Leiste rechts. Ein Tipp wirkt den Spruch. Ziehe die Symbole zum Umsortieren oder verwende **Ordnen** und tippe nacheinander den Spruch und den neuen Platz an. Über **↺** stellst du die ursprüngliche Reihenfolge her. Der Server speichert die Anordnung für jede Figur.

Alle 33 Sprüche lassen sich vormerken. Alle Schnellplätze wirken Zauber direkt. Das gilt auch für früher gespeicherte Geländevarianten. Zum Wirken musst du den Spruch gelernt und den nötigen Rang erreicht haben. Trage den Zauberstab und achte auf Mana und Zutaten. Eine Materialtaste zeigt den Vorrat und passende Rezepte oder Zauber.

Wische auf freier Spielfläche nach oben oder unten, um die Kamera zu neigen, und nach links oder rechts, um sie zu drehen. Wechsle die Richtung ohne Absetzen oder wische diagonal für beides zugleich. Zwei Finger auf der Spielwelt zoomen. Der Steuerknüppel zählt dabei separat.

Frag im Teamchat „Wer übernimmt die Heilung?“ oder „Wer tankt?“. Auch „Merle, machst du bitte Schaden?“ und „Ich tanke“ funktionieren per Text und Sprache. Die KI kann ablehnen. Mit „Rollen?“ hörst oder liest du die Zusagen. Eine Person hält die Front, eine heilt, mehrere können Schaden machen. Bei mehreren Zusagen für dieselbe Einzelrolle entscheidet der Waffenrang. Du kannst gezielt um einen Wechsel bitten oder mit „Ich gebe meine Rolle ab“ selbst Platz machen. Die Absprachen gelten für die aktuelle Teamsitzung.

Im Chat öffnet **Name ＋** die Aktion **Ins Team einladen**. Wer dir im Weltchat, in der Region, in der Gilde oder per Flüstern schreibt, kann die Einladung auch von außerhalb der Region erhalten. Das gilt auch für KI-Antworten. Für ein festes Doppel wartest du auf den Beitritt und wählst **Krone → Antreten → 2 vs 2 → Mit KI → Suche starten**. Eine laufende Einzelsuche musst du vorher beenden.

Tippe auf eine Figur oder ihren Namen und wähle **Ins Team einladen**. Alternativ findest du unter **Team** (Taste **9**) freie Figuren und offene Teams im Umkreis des Regionschats (40 m), auch bei Dunkelheit und ohne Sichtkontakt. Bei einem Team genügt ein Mitglied in der Region. Wähle **Beitritt anfragen** und bleibe bis zur Entscheidung in der Nähe. Die erste Einladung erstellt das Team. **Annehmen** oder **Ablehnen** erscheint für 45 Sekunden. Ein Team umfasst bis zu fünf Figuren. Ein Klick auf den Balken in der Teamliste links oben oder auf der Karte wählt das Teammitglied sichtbar als Ziel für Einzelzauber (**Heilung**, **Lebensstrom** oder **Mondschutz** bis 32 m bei freier Sicht). Das **Lichtgebet** reicht 14 m. **Chor des Lebens** und **Sternenwall** erreichen dein Team und Gildenmitglieder bis 36 m auch hinter Deckung. Räume und Dungeoninstanzen bleiben getrennt. In der Arena zählt nur deine Seite. Sobald du ein Monster angreifst oder dich selbst wählst, wird das Teammitglied wieder abgewählt. In Dungeons landet dein Team automatisch in derselben Team-Instanz. Über dem Porträt siehst du die Restzeiten von Mondschutz, Sternenwall und Lebensstrom. **Aktionen → Rangliste** oder **F2** zeigt die Rangliste aus Fertigkeitsrängen, Sprüchen und Ausrüstung.

Die zusätzliche Spalte **Karma** zeigt den Ruf. Unter null sehen andere dich rot. In allen sieben Orten patrouillieren zwei Stadtwachen, in Goldhain zusätzlich die Schlosswache. Sie erkennen Geächtete im selben Ort auf zwölf Meter, sprinten auf sie zu und können sie verhaften. Das gilt auch für KI-Figuren. Bevor die Wache dich entdeckt, kannst du dich zu Fuß verbergen und mit mehr als zwei Metern Abstand vorbeischleichen. Nach einer Festnahme kannst du drei Minuten warten oder 60 Gold zahlen. Danach hast du zwei Minuten freies Geleit. Besiegte Wachen kehren nach drei Minuten zurück. PvP und Diebstahl setzen voraus, dass beide Figuren außerhalb der Schutzzonen stehen. [Karma und Stadtwachen](README.md#karma-und-stadtwachen).

**O** oder **Porträt → Einstellungen** öffnet Kamera, Sprachausgabe und Lager. Im Dorf ist die Unterbrechung sicher. Im Freien brauchst du zwei Holz je Feuerversuch und nach dem Entzünden den Knopf zum Schlafen. Ohne Schlaf bleibt deine Figur in der Welt. Beim Tod bleiben alle Ränge erhalten. Du kannst dein Gepäck zehn Minuten frei zugänglich am Todesort lassen oder es behalten. Bei Bergung erhältst du 20 aktive Minuten lang 25 % weniger Fertigkeitspunkte. Während des Aufwärmens greift allein der stärkere Abzug. Die Bergung kostet 2 % des mitgeführten Goldes über 250, abgerundet bis höchstens 150 Gold. Eine weitere Bergung während der Erholung setzt nur die Zeit zurück. In den ersten fünf aktiven Spielstunden ist die Bergung kostenlos und ohne Abzug.

Unter **O → Sprachausgabe** kannst du dir die festen Serverstimmen anhören und das Tempo einstellen. NPCs und deine Figur sprechen anfangs beide. **Aufträge** liest das aktuelle Hauptziel vor. Nach dem Treueschwur erklärt dir Aldren selbst den Weg zu Siva. Bei einer Abgabe hörst du die Person vor dir. Auch unterwegs kannst du es über die goldene Weganzeige und **Anhören** wiederholen. Sind die Stimmen ausgeschaltet, kannst du sie direkt im Auftragsbuch einschalten. Frühere Reden wie die von König Aldren findest du über **Aufträge → Die achte Glocke → Der versiegelte Brief → Anhören**. [Stimmen und Wiederholung](README.md#sprachausgabe).

Unter **O → Lautstärke** zeigt das Notensymbol den Titel. Der Regler **Effekte** bestimmt auch die Lautstärke der Angriffs- und Trefferlaute von Monstern bis 18 m Entfernung. **Nächstes Stück** wechselt innerhalb der Musik für deinen Aufenthaltsort. Die Musik hat einen eigenen Regler. Nach einem Kampf im gleichen Gebiet geht das unterbrochene Stück weiter. [Musik und Orte](README.md#musik).

Wer angreift, getroffen oder verfolgt wird oder einen Kämpfer heilt, kann außerhalb der Dörfer weder lagern noch schlafen. Nach zwölf ruhigen Sekunden endet der Kampfstatus. Die Musik wechselt je nach Region.

**Verspotten** unter **K → Taktik** oder neben dem Sprung bindet im Nahkampf bis zu sechs sichtbare Gegner in 8 m für 6 Sekunden, Champions und Bosse für 4 Sekunden. Auch wenn andere angreifen oder heilen, bleibst du ihr Ziel. Bleib sichtbar und in 14 m Nähe. Der Ruf kostet 15 Ausdauer und hat 24 Sekunden Abklingzeit. Ein Gegner kann frühestens 12 Sekunden nach einem Ruf erneut verspottet werden.

**Musizieren** füllt Ausdauer auf. **Besänftigen** lässt verspottete Gegner in Ruhe. **Missklang** erhöht jeden Treffer um 4 bis 20 Schaden für 11 Sekunden, mit Laute für 14 Sekunden. Die beiden Kampflieder wirken nur auf gewöhnliche Gegner und kosten jeweils 12 Ausdauer. Jeder tatsächlich abgezogene Zusatzpunkt zählt bei der Beute für den Musiker. Der Grundschaden bleibt beim Angreifer.

Unter dem Lebensbalken eines Monsters zeigt „Schwach“, welches Element mehr Schaden verursacht. „Resistent“ bedeutet weniger Schaden. Neutrale Gegner haben keine Zusatzzeile. Alle sehen neue Runenfunde ab Selten und Ausrüstungsfunde ab Episch.

Monsterbeute geht direkt in den Rucksack. Du kannst durch Angriff, erlittenen Schaden oder wirksame Heilung anderer eine [persönliche Beutechance](#beutechancen) verdienen. Auch mehrere Teams und Einzelspieler können am selben Kampf teilnehmen. Spielerbeutel bleiben manuell. Nimm Team- oder Gildengepäck über die große Taste auf und gib es in bis zu 3 m Entfernung mit der Übergabetaste oder über **Team** zurück. Nach zehn Minuten oder wenn die letzte gemeinsame Team- oder Gildenzugehörigkeit endet, erfolgt die Rückgabe automatisch.

Sprinten kostet zu Fuß 7 Ausdauer je Sekunde. Auf gewöhnlichen Reittieren sind es anfangs 6 und bei Reiten 100 noch 3. Mit 100 Ausdauer sprintest du zu Fuß auf ebenem Boden rund 14 Sekunden.

Am Baum und an der Eisenader brauchst du bei Rang 0, 25, 50 und 75 jeweils 5, 4, 3 und 2 Hiebe. Holzfällen kostet 6, Bergbau 7 Ausdauer pro Hieb. Während der 0,8 Sekunden pro Schlag erholst du dich nicht. Wiederhole die große Aktionstaste oder **E**. Nach 20 Sekunden ohne Hieb verfällt der Fortschritt. Der letzte Hieb bringt 4 Holz oder 3 Erz, dazu ein Stück je 20 Ränge. Die Chance auf zusätzliche Stücke wächst je Rang um 0,8 Prozentpunkte. Der Bonus umfasst ab Rang 1, 40 und 80 jeweils 1, 2 und 3 Stücke.

Am Ufer zeigt die große Taste **Auswerfen**. Tippe einmal für 5 Ausdauer. Warte auf Ton und goldenen Ring und wähle **Einholen**. Auch **E** funktioniert am freien Ufer für beide Schritte. Ein höherer Angelrang verkürzt die Wartezeit von 3,5–5 auf 1,5–3 Sekunden und verlängert das Zeitfenster von 5 auf 8 Sekunden. Der Fang bringt mindestens vier Flusstau und pro 20 Ränge eine Forelle mehr. Kampf oder mehr als 1,5 m Abstand vom Angelplatz unterbrechen den Versuch.

Über Skills → Kräuter aufspüren öffnest du das Kräuterbuch. Wähle alle Arten oder zum Beispiel die Salzrose an der Küste. Bleib zu Fuß drei Sekunden stehen. Die Suche kostet fünf Ausdauer und ist nach 30 Sekunden wieder bereit. Prüfe und pflücke mit E oder Antippen. Auf der Weltkarte zeigt Kräutervorkommen deine früheren Fundgebiete.

Kräuterkunde erweitert den Radius auf Rang 0, 20, 40, 60, 80 und 100 auf 20, 35, 50, 75, 100 und 120 Meter. Ab 20 erfährst du die Richtung, ab 40 die Art, ab 60 die ungefähre Entfernung. Dann bewegen sich passende sichtbare Pflanzen bis acht Meter Entfernung 15 Sekunden lang und schimmern. Ab 80 zeigt die Minikarte ein Suchgebiet. Auf Rang 100 erkennst du besonders dichte Bestände. Nur erfolgreiche Suchen in neuen Gebieten trainieren die Fertigkeit.

Kartografie verkleinert die Fundgebiete ab 25 von 48 auf 12 Meter. Ab 50 siehst du die Zahl der erfolgreichen Ernten und ab 75 einen Goldrand ab drei Ernten. Nach 14 bis 56 Tagen verblassen alte Fundgebiete. Auf Rang 100 bleiben alle erhalten. Frühere belegte Arten zählen im Buch, Gebiete und Erntezahlen erst ab Version 1.3.112.

Prüfe eine Pflanze mit der Blumentaste und pflücke sie innerhalb von 20 Sekunden mit derselben Taste. Jeder Schritt kostet eine Ausdauer. Kräuterkunde steigt auch durch Fehlversuche. Die Erfolgschance beginnt bei 60 % und erreicht bei Rang 80 volle 100 %. Du bekommst sieben Kräuter und eines je 40 Ränge, mit etwas Glück zwei weitere. Nur brauchbare Funde zählen für Aufträge.

Bäume erneuern sich in 15 Minuten, Erz in 25, Kräuter in sechs und Truhen in zwölf. Die Fristen überdauern einen Serverneustart.

## Waffen & Abwehr

| Fertigkeit | Training | Grundwert | Punkte je Einsatz | Übung und Wirkung | Schaltfläche unter K |
| --- | --- | --- | --- | --- | --- |
| Axtkampf | Begleitend | Stärke | 1 → 1,35 ab 50 | Mit der Axt treffen. Stärkere Hiebe und kürzere Pausen. | Begleitend |
| Armbrustschießen | Begleitend | Geschick | 1 → 1,15 ab 50 | Mit der Armbrust treffen. Stärkere Schüsse und schnelleres Nachladen. | Begleitend |
| Schwertkampf | Begleitend | Stärke | 1 → 1,4 ab 50 | Mit der Klinge treffen. Stärkere Hiebe und kürzere Pausen. | Begleitend |
| Bogenschießen | Begleitend | Geschick | 1 → 1,15 ab 50 | Mit dem Bogen treffen. Stärkere Schüsse und kürzere Pausen. | Begleitend |
| Fechten | Begleitend | Geschick + Tempo | 1 → 1,35 ab 50 | Mit dem Rapier treffen. Stärkere Stiche und kürzere Pausen. | Begleitend |
| Keulenkampf | Begleitend | Stärke | 1 → 1,35 ab 50 | Mit dem Streitkolben treffen. Stärkere Schläge und kürzere Pausen. | Begleitend |
| Ringen | Begleitend | Stärke | 1 → 1,2 ab 50 | Unbewaffnet treffen. Stärkere Schläge und kürzere Pausen. | Begleitend |
| Taktik | Aktiv | Intelligenz | 1,15 | Waffentreffer und Verspotten. Schadensbonus alle zehn Ränge. Verspotten bindet im Nahkampf bis zu 6 Gegner auf 8 m für 6 s, Champions und Bosse für 4 s. 15 Ausdauer, 24 s Abklingzeit. Verspotten mit Gegnerkontakt gibt 4. | Verspotten |
| Anatomie | Begleitend | Intelligenz | 1,3 | Nahkampf. Schadensbonus alle zwölf Ränge, abhängig von der Waffe. | Begleitend |
| Parieren | Begleitend | Geschick | 1 | Mit Schild getroffen werden. −1 Schaden je 15 Ränge. | Begleitend |
| Rüstungskunde | Begleitend | Stärke | 1 | Treffer in Rüstung einstecken. Zusammen mit deiner besten Waffenfertigkeit schaltest du bessere Rüstung frei. | Begleitend |
| Konzentration | Begleitend | Geschick + Tempo | 3 | Beim Sprinten Ausdauer verbrauchen. Alle 24 m eine Übung. Schnellere Erholung und Training für Tempo. | Begleitend |

## Magie & Heilung

| Fertigkeit | Training | Grundwert | Punkte je Einsatz | Übung und Wirkung | Schaltfläche unter K |
| --- | --- | --- | --- | --- | --- |
| Magie | Begleitend | Intelligenz | 1 → 1,2 ab 50 | Mit dem Zauberstab treffen oder zaubern. +1 direkter Zauberschaden je 5 Ränge. Neue Sprüche ab 4 bis 65 bei Alrik. Wirksame Gruppenheilung für andere gibt 2. | Begleitend |
| Heilkunde | Begleitend | Intelligenz | 6 | Wunden heilen oder verbinden. Mehr Heilung. Einmal je wirksamer Heilung, auch bei Lebensstrom. | Begleitend |
| Magieresistenz | Begleitend | Stärke | 8 | Magische Treffer erleiden. −1 Schaden je 10 Ränge. Kämpfe gegen Zauberwirker. Je Angreifer höchstens einmal pro Sekunde. | Begleitend |
| Magiekunde | Begleitend | Intelligenz | 1,5 | Angriffszauber wirken. +1 direkter Schaden je 10 Ränge. Verstärkt auch anhaltende Felder. Einmal pro Trefferzauber oder wirksamer Fläche. | Begleitend |
| Meditation | Aktiv | Intelligenz | 6 | Stellt sofort 30–40 % deines maximalen Manas wieder her. 40 s Pause. Höhere Ränge verbessern auch die automatische Manaregeneration. Ab 10 Mana alle 40 s, sonst 1. | Meditieren |
| Geistkunde | Begleitend | Intelligenz | 12 | Mondschutz oder Lichtgebet wirken. Längerer Schutz und stärkere Gruppenheilung. Schutz oder Segen muss etwas bewirken. | Begleitend |
| Inschriftenkunde | Aktiv | Intelligenz | 7 | Unter C ab Rang 0 Pergament (1 Holz, 1 Sternkraut) und Eschenstäbe fertigen. Ab Rang 25 Reiserunen (3 Mondsplitter, 2 Sternkraut, 2 Glutharz) für entdeckte Städte (25 Min. Pause). Bessere Stäbe ab 10, 30 und 60. | Rune schreiben |

## Wildnis & Tiere

| Fertigkeit | Training | Grundwert | Punkte je Einsatz | Übung und Wirkung | Schaltfläche unter K |
| --- | --- | --- | --- | --- | --- |
| Feuermachen | Aktiv | Geschick | 120 | Entzünde im Freien mit 2 Holz ein Lagerfeuer. Übung hilft bei Wind, Regen und Sturm. Auch bei Fehlschlag. Alle 3 min, sonst 1. | Zum Lager |
| Reiten | Begleitend | Tempo | 6 | Alle 60 m im Sattel üben. Mehr Reittempo, weniger Ausdauer beim Galopp und Zugang zu anspruchsvollen Pferden. | Begleitend |
| Klettern | Begleitend | Stärke | 5 | Auf steilen Hängen alle 3 Höhenmeter üben. Mehr Tempo und weniger Ausdauerverbrauch beim Aufstieg. Gleicher Absatz innerhalb einer Minute gibt 1. | Begleitend |
| Schwimmen | Begleitend | Geschick + Tempo | 3 | Je 4 m im Wasser trainieren. Mehr Tempo und weniger Ausdauerverbrauch. Treibe im Wasser, um dich zu erholen. | Begleitend |
| Holzfällen | Aktiv | Stärke | 6 | Bäume fällen. 5 bis 2 Hiebe, +1 Holz je 20 Ränge und Chance auf Mehrertrag. | Am Ziel oder im Handwerk |
| Bergbau | Aktiv | Stärke | 6 | Eisenadern abbauen. 5 bis 2 Hiebe, +1 Erz je 20 Ränge und Chance auf Mehrertrag. | Am Ziel oder im Handwerk |
| Angeln | Aktiv | Geschick | 3 | Auswerfen und beim Biss einholen. Höhere Ränge verkürzen die Wartezeit und verlängern das Zeitfenster. +1 Fisch je 20 Ränge. | Am Ziel oder im Handwerk |
| Kräuterkunde | Aktiv | Intelligenz | 5 | Kräuterbuch öffnen und auf 20–120 m suchen. Prüfen und pflücken mit 60–100 % Erfolg. 7–9 Kräuter und Chance auf 2 weitere. | Am Ziel oder im Handwerk |
| Tierzähmung | Aktiv | Geschick | 20 | Biete einem Tier sein Lieblingsfutter an. Nach fünf Sekunden erhältst du 20 Punkte (2 beim selben Tier innerhalb einer Minute), auch bei einem Fehlschlag. Mit mehr Übung steigt die Chance und du musst wilde Tiere weniger schwächen. Pferde ab 10, 30, 55, 60 und 70. Dasselbe Tier innerhalb einer Minute gibt 2. | Am Ziel oder im Handwerk |
| Tierkunde | Begleitend | Intelligenz | 2 | Begleiter kämpfen lassen. +1 Tierschaden je 8 Ränge. | Begleitend |
| Tierpflege | Aktiv | Intelligenz | 3 | Begleiter mit 1 Forelle füttern. Du übst auch bei Treffern des satten Tiers. 6 bis 16 dauerhafte EP je Fütterung. Füttern gibt 12. | Tier füttern |
| Fährtenlesen | Aktiv | Intelligenz + Tempo | 15 | Wildtiere orten (30–130 m). Tierfährten lesen (50–200 m). Mit Übung erkennst du mehr und deutlichere Abdrücke. Wechsle die Spur oder bewege dich 30 m, sonst 1. | Spuren suchen |
| Kartografie | Aktiv | Intelligenz | 12 | Gebiete von 40 m vermessen. Nach 32 anderen Gebieten erneut möglich. Truhen bis 50–150 m. Aufgedeckte Orte verblassen erst nach 14–56 Tagen. Neues 40-m-Feld oder nach 32 anderen Feldern. | Vermessen |

## Handwerk & Handel

| Fertigkeit | Training | Grundwert | Punkte je Einsatz | Übung und Wirkung | Schaltfläche unter K |
| --- | --- | --- | --- | --- | --- |
| Schreinerei | Aktiv | Stärke | 7 | Bausätze, Flöten und Lauten herstellen. Ab Rang 10 mehr Bausätze. Häuser ab hohem Rang. | Am Ziel oder im Handwerk |
| Schmiedekunst | Aktiv | Stärke | 8 | Klingen, Rüstungen und Waffen schmieden. Mehr Schaden mit Metallwaffen. Bessere Stücke ab 10, 30 und 60. | Am Ziel oder im Handwerk |
| Alchemie | Aktiv | Intelligenz | 2 | Tränke brauen. Mehr Ausbeute, stärkere oder länger wirksame Tränke. | Am Ziel oder im Handwerk |
| Kochen | Aktiv | Intelligenz | 5 | Am Lagerfeuer oder Hausofen Brot backen. Höhere Ausbeute und bessere Heilung beim Essen. | Brot backen |
| Schneiderei | Aktiv | Geschick | 6 | Verbände nähen. Ab Rang 10 zusätzliche Verbände. Fertige Umhänge, Beinlinge und Schuhe. | Am Ziel oder im Handwerk |
| Bogenbau | Aktiv | Geschick | 3 | Bögen, Armbrüste und Pfeile bauen. Mehr Pfeile, stärkere Treffer und bessere Waffen ab 10, 30 und 60. | Am Ziel oder im Handwerk |
| Feinmechanik | Aktiv | Geschick | 6 | Dietriche bauen. Ab Rang 10 zusätzliche Dietriche. Stelle Ringe und Ketten her. | Am Ziel oder im Handwerk |
| Handel | Aktiv | Intelligenz | 4 | Waren an Händler und Marktstände verkaufen. Steigert den Ankaufspreis von 25 % auf bis zu 40 % des Kaufpreises. Eigene Ware, bis 5 Stück je Verkauf. Fremdware gibt 1. | Am Ziel oder im Handwerk |

## List & Musik

| Fertigkeit | Training | Grundwert | Punkte je Einsatz | Übung und Wirkung | Schaltfläche unter K |
| --- | --- | --- | --- | --- | --- |
| Diebeskunst | Aktiv | Geschick | 2 | Mit Taschenspielertricks überall außerhalb des Kampfs üben (ohne Beute, Karma- oder Kopfgeldverlust). In der Wildnis bei fremden Spielern bis 2,3 m stehlen: 3–8 Gold oder 1–2 Holz bzw. Erz (+10 Kopfgeld). Trick alle 4 s. Diebstahl gibt 6 je Opfer alle 10 min. | Taschenspielertrick |
| Schlösser öffnen | Aktiv | Geschick | 6 | Truhen mit Dietrich öffnen. Bis zu 60 Gold mehr. Am Markt kostet eine Übung einen Dietrich und bringt keine Beute. Übung am Markt. Truhen und Zellentore geben 36. | Am Ziel oder im Handwerk |
| Verbergen | Aktiv | Geschick | 8 | Verbirg dich 10 bis 35 Sekunden vor Monstern. Mit negativem Karma kannst du vor der Entdeckung im Ort zu Fuß schleichen. Halte mehr als 2 m Abstand zur Wache. 8 s verborgen oder 4 m geschlichen, sonst 1. | Verstecken |
| Schleichen | Begleitend | Geschick + Tempo | 2 | Gehe nach dem Verbergen ohne Sprint. Alle 2 m trainierst du. Mit mehr Übung steigert sich die Reichweite von 4 auf 27 m. | Begleitend |
| Musizieren | Aktiv | Geschick | 3 | Singe oder spiele Flöte oder Laute. Musik gibt dir und anderen in der Nähe höchstens alle 15 s Ausdauer zurück. Mit Ausdauergewinn alle 6 s, sonst 1. Je Zuhörer 15 s Pause. | Musik spielen |
| Besänftigen | Aktiv | Intelligenz | 10 | Gewöhnliche Gegner bis 9 m beruhigen, mit Flöte 13 m. 4–14 Sekunden Ruhe bis zum nächsten Treffer, mit Laute 2 s länger. Verspottete Gegner bleiben beim Krieger. Mindestens ein neues Ziel, sonst 1. | Besänftigen |
| Dissonanz | Aktiv | Intelligenz | 10 | Missklang gegen gewöhnliche Gegner. Für 11 s, mit Laute 14 s, +4 bis +20 Schaden je Treffer. Wirksamer Zusatzschaden zählt für deine Beute. Erst nach Ende der Schwächung, sonst 1. | Missklang |

## Bewegung und Arena

Mit **WASD** läufst du, mit **Umschalt** sprintest du. **← und →** drehen die Kamera, **↑ und ↓** heben und senken den Blick. Du kannst im Stand und beim Laufen in beiden Perspektiven die Kamera bewegen.

Im Kampf blickst du in Kamerarichtung. Drehe dich mit den Pfeiltasten oder wische rechts über die Spielfläche. Vorwärts läufst du mit vollem Tempo, seitwärts mit 85 % und rückwärts mit 70 %. Sprinten geht nur vorwärts. Du kannst direkt vor dir und bis genau zur Seite angreifen. Ein grauer Zielring warnt dich, wenn ein Gegner hinter dir oder die Sicht versperrt ist. Erst wenn kein gültiges Ziel gefunden wird, entsteht die Feuerwand vor dir. Wirbel, Supernova und bestehende Felder wirken weiterhin rundum.

Nutze Deckung gegen Fernangriffe. Hinter Kuppen, Häusern, Mauern, hohen Erzfelsen und Baumstämmen wird der Zielring grau. Du kannst noch während des Pfeilflugs in Deckung gehen. Tritt seitlich heraus, um selbst anzugreifen. Offene Tore, Baumkronen, abgebaute Vorkommen und andere Figuren lassen Schüsse durch. Bei Flächenzaubern zählt die Linie vom Mittelpunkt des Felds. Die große Schockwelle eines Weltbosses durchdringt Deckung.

Sobald die Arena deine Zusage braucht, hörst du einmal einen Doppelton. Die Teamabfrage und die gefundene Partie zählen getrennt. Der Regler **Effekte** bestimmt die Lautstärke. Auch im Hintergrund bleibt der Hinweis hörbar, solange der Browser die Spielseite und den Ton weiterlaufen lässt. Bei ausgeschaltetem Spielton bleibt er stumm.

**Arena der Krone** · Über die Krone im Spielmenü öffnest du Antreten, Rangliste und Belohnungen. Wähle 1 vs 1, 2 vs 2 oder 4 vs 4. Im Doppel kannst du dich auch allein anmelden. Wähle „Nur Menschen“ oder „Mit KI“. Freie KI-Figuren können nach der angezeigten Wartezeit einspringen, standardmäßig nach zehn Sekunden. Mit „Wer kommt zum 2 gegen 2?“ kannst du im Welt- oder Regionschat Interessenten suchen. Melde dich anschließend selbst an. Das Duo gilt nur für die Runde. Übungsduelle und Gilden findest du über das Gruppensymbol.

## Kampfakademie

Öffne die Krone und wähle Training. Starte im Freien zu Fuß und außerhalb eines Kampfes. Bei einer Sperre siehst du den Grund direkt beim Start. Während des Kampfes läuft die Restzeit mit. Lass die Ansicht offen, die Startmöglichkeiten erscheinen von selbst. Im Unterricht kannst du dir eine Aktion vorführen lassen und sie anschließend mit einer Leihfigur über das Buch oder die Leiste selbst auslösen. Reise und Tarnung werden nur vorgeführt.

Für einen Vergleich wählst du unter Frei üben zuerst Variante A, eine Waffe und ein Ziel. Beende die Übung, kopiere A nach B und ändere etwa die Spezialisierung. Bleibe für beide Versuche gleich lange am selben Ziel. Die Auswertung zeigt unter anderem die ersten fünf Sekunden, wirksame Heilung und Manaverbrauch. Beide Ergebnisse bleiben bis zum Neuladen im Spieltab.

Sparring bietet einen einstellbaren KI-Gegner. Im Übungsduell können zwei bis acht Figuren antreten. Für eine Herausforderung kannst du eine passende Leihfigur wählen. Die sieben Abzeichen bleiben erhalten. Training kostet keine Vorräte und hat keinen Einfluss auf Rang, Beute oder Erfahrung. Für das reguläre Waffentraining bleiben die öffentlichen Übungsbahnen bei Lichtfurt geöffnet.

Für eine Proberunde allein oder mit Freunden öffnest du Training → Übungsduell. Wähle den Kampfplatz, dann Zwei Seiten. Lade zuerst die gewünschten Mitspieler ein. Unter Gast-KI wählst du die Stärke und füllst für 1 vs 1, 2 vs 2 oder 4 vs 4 auf. Alternativ wählst du eine Spezialisierung und fügst sie gezielt bei Blau oder Rot hinzu. Die Stärke gilt jeweils für neu hinzugefügte Figuren. Entfernen gibt einen Platz wieder frei. Wähle Duell starten, sobald alle bereit sind.

Gast-KI gibt es auch bei Jeder gegen jeden. Sie existiert nur für die Runde. Die Revanche verwendet dieselben Rollen und Stärken. Die Gäste brauchen keinen Platz in der offenen Welt.

## Spezialisierung, Meisterschaft und Übungsplatz

Öffne **Stern → Spezialisierung** oder **Charakter → Spezialisierung**. Die goldene Zahl am Stern zeigt freie Punkte. Wähle eine Vorlage oder tippe auf eine Stufe. Die Symbole zeigen die Boni der einzelnen Aktionen. Erst nach Bestätigung gilt die neue Verteilung. Ab Rang 10 einer Kampffertigkeit kannst du bis zu drei Wege kombinieren. Ab Rang 10 zählt dein höchster erreichter Rang in Magie, Nahkampf oder Fernkampf. Wir runden ihn auf das nächste Vielfache von fünf auf. Magie 78 ergibt 80 Spezialisierungspunkte. Ab Rang 81 erhältst du 85, ab Rang 96 alle 100. Die Übersicht zeigt die nächste Schwelle. Jede Gruppe hat ein eigenes Limit. Die Punkte der Gruppen werden nicht addiert. Für jeden Weg brauchst du mindestens zehn Punkte. Die Boni bei 10, 25, 50, 75 und 100 setzen die passende Waffe voraus. Für die Boni wird der aktuelle Rang dieser Waffe genauso aufgerundet. Mit 100 Punkten auf einem Weg wirkt der letzte Bonus ab Rang 96. Die fünf Kernaktionen lernst du weiterhin einzeln. Alrik unterrichtet auch Funkenstoß, Aderstich, Lichtlanze, Blutmal, Eissplitter, Blutschleier, Sturmschritt und Bluternte.

Über **KI-Beratung** bei einem Lehrer erhältst du einen persönlichen Vorschlag. Er ändert nur den Entwurf. Probiere den Entwurf bei Alrik, Garrik oder Elara in Lichtfurt mit einer Kopie deiner Figur aus. Das kostet weder Vorräte noch Ligapunkte. Freie Punkte kannst du außerhalb von Kampf und Warteschlange ohne Lehrer kostenlos vergeben. Um Punkte zurückzunehmen, starte die Meisterprüfung in einer Schutzzone. Gewinnen musst du gegen ein ruhendes Ziel, ein bewegliches Ziel und einen Übungspartner. Setze dabei mindestens eine, zwei und zuletzt drei verschiedene Kernaktionen des Prüfungswegs ein. Bis du nach sechs Stunden bestätigst, gilt deine alte Wahl. Du zahlst dann 20 Gold pro freigeschaltetem Punkt. Innerhalb von 72 Stunden nach einem Wechsel verdoppelt sich der Preis. Abbrechen ist kostenlos.

## Kampf und Steuerung

Feuerwand, Eisfläche, Eisregen, Windwirbel und Meteoritenschauer breiten sich vom Zielpunkt nach außen aus. Der leuchtende Rand zeigt, wo der erste Impuls gerade ankommt. In der Mitte trifft er sofort, außen etwas später. Betrittst du das Feld erneut, löst du keinen weiteren Starttreffer aus. Die Tabellen nennen die Standardwerte. Maßgeblich sind die Einstellungen deiner Welt im Zauberbuch.

**Zauber unterbrechen** · Unter der Lebensleiste einer sichtbaren Figur erkennst du am Namen, am goldenen Balken und an der Restzeit, wie lange sie noch vorbereitet. Ein getarnter Schütze bleibt verborgen, bis du ihn entdeckst. Normale Treffer stoppen keine Vorbereitung. Schockschlag, Bodenbrecher und Störschuss können jede Vorbereitung abbrechen. Ansturm, Schildstoß, Schnellschuss, Erschütterungsschuss und Donnerkeil stören nur Aktionen mit ◆, etwa Heilung oder Meisterschuss. Die beiden Betäubungen wirken sofort. Beim Störschuss startet der Pfeil sofort, muss aber rechtzeitig treffen. ◆ gilt für Heilung, Lichtgebet, Chor des Lebens, Durchatmen, Blutrausch, Banner der Standhaftigkeit, Dauerbeschuss, Meisterschuss und Deckungsfeuer. Die übrigen Vorbereitungen tragen ✦. Für eine Störung der Konzentration muss der Treffer vor der Auslösung Leben kosten. Auch angekündigte Schockangriffe und Beben von Monstern können die Konzentration brechen. Willenskraft schützt zwei Sekunden vor diesen Störungen und Betäubung. Störschuss sperrt weiterhin zwei Sekunden lang Spezialfähigkeiten. Bewegung beendet den Meisterschuss. Ein normaler Treffer kann den Schattenmantel aufheben, ohne das Zielen abzubrechen. Heilung dauert 1,5 Sekunden, mit Licht ab 75 Punkten 1,42 Sekunden. Chor des Lebens braucht je nach Heilstärke 1,75 bis 2,50 Sekunden, Lichtgebet 1,85 bis 2,60 Sekunden. Frostlanze, Mondschutz und Sternenwall wirken sofort. Auch Lebensstrom startet sofort und heilt dann schrittweise.

**Waffenwahl in der Liga** · Wechsle deine Waffe während der 15 Sekunden in der Startbox. Sobald sich das Gitter öffnet, bleibst du bis zum Rundenende im Kampf. Auch hinter Deckung kannst du die Waffe dann nicht mehr wechseln.

**Seitlich ausweichen** · Lauf während des Flugs quer zur Schusslinie. Bei einem gezielten Geschoss können so bis zu 20 % der sonst sicheren Treffer vorbeigehen. Je größer der Abstand und je langsamer das Geschoss, desto mehr bringt dir der Querweg. Bis 2 m gibt es keinen Bonus. Geradeaus vor oder zurück zu laufen bringt diesen Vorteil nicht. Deckung kann den Treffer ganz verhindern. Verlasse bei Flächenangriffen den Wirkungsbereich. Das gilt in der Arena und in der freien Welt auch gegen Monster.

Der automatische Standardangriff hilft nur gegen Gegner, die dich angreifen oder mit denen du bereits kämpfst. Eine Auswahl allein startet keinen Angriff. Im Nahkampf hast du 160° Angriffswinkel, volle Reichweite und 90 % Tempo. Stab, Bogen und Armbrust nutzen 90°, drei Viertel der Reichweite und 75 % Tempo im Stand oder 50 % in Bewegung. Beim Wechsel auf einen anderen Gegner brauchen sie 0,7 Sekunden zum Zielen. Manuell kannst du mit vollem Tempo, 180° und voller Reichweite angreifen. Die Automatik kostet wie gewohnt Mana oder Ausdauer und pausiert beim Sprinten und in Tarnung. Unter Einstellungen → Spiel & Figur kannst du sie abschalten.

Auf dem Bildschirm liegt der große Standardangriff unten rechts. Links daneben liegt der Sprung. Darüber stehen die drei Spezialangriffe in einer Reihe. Tippe auf eine beliebige Stelle im jeweiligen Feld. Außerhalb des Kampfes kann die große Taste eine passende Aktion in der Nähe anbieten.

Mit **Sprung** links neben dem Angriff oder einem kurzen Druck auf **Shift** (auch **# / Bild ↑**) springst du zu Fuß für 7 Ausdauer. Nach einer Sekunde ist der Sprung wieder bereit. Halte die Richtung beim Absprung am Ufer. An steilen Hängen kletterst du automatisch. Beim Angriff von oben erhöht jeder halbe Meter Geländevorsprung die direkte Trefferchance um einen Prozentpunkt, bis zu fünf Punkte zusätzlich und höchstens 98 % insgesamt.

Kurzmeldungen und Ankündigungen erscheinen am Chat. Auch eingeklappt zeigt er neue Hinweise an. Im Reiter **System** kannst du Servermeldungen nachlesen.

Die Tasten entsprechen der Standardbelegung. Die Tasten **1, 2, 3** lösen die Spezialangriffe aus. Über **0** oder im Rucksack belegst du die acht Aktionsplätze für diese Figur. Drücke **Alt + 1** bis **Alt + 3** und **4** bis **8** für diese Plätze. **O → PC-Tastatur** bietet die klassische Belegung. Die Leertaste greift immer mit der gewählten Waffe an. Unter **B** zeigt das Zauberbuch, welche Zutaten fehlen. Mit der großen Aktionstaste erhältst du Glutharz am Baum, Mondsplitter an einer Eisenader und Flusstau beim Angeln. Sammle violettes Sternkraut mit **E**.

## Spezialangriffe

| Waffe | Taste | Angriff | Rang | Schaden gegen Monster | PvP-Angriffsbonus vor Begrenzung | Einsatz | Dauer | Pause | Effekt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Schwertkampf | 1 | Wuchthieb | 0 | 285 % | +18,525 % | 10 Ausdauer + 1 Verschleiß | 1,14 s | 5 s | Ausfallschritt bis 4,6 m auf das Ziel zu mit wuchtigem Einzeltreffer · 4,6 m · Einzelziel |
| Schwertkampf | 2 | Klingenwall | 10 | 210 % | – | 14 Ausdauer + 1 Verschleiß | 1,08 s | 12 s | 4 s lang 30 % Schutz gegen Monster, 18 % im PvP, löst Verlangsamung & halbiert neue Bremsen · 3,6 m · 120° · bis 3 Ziele |
| Schwertkampf | 3 | Wirbel | 25 | 295 % | +19,175 % | 18 Ausdauer + 1 Verschleiß | 1,46 s | 10 s | Rundumschlag · 4,3 m · Rundum · bis 7 Ziele |
| Axtkampf | 1 | Spalter | 0 | 220 % | +14,3 % | 12 Ausdauer + 1 Verschleiß | 1,36 s | 6 s | Breiter Hieb · 3,9 m · 115° · bis 5 Ziele |
| Axtkampf | 2 | Bluternte | 10 | 240 % | +15,6 % | 14 Ausdauer + 1 Verschleiß | 1,37 s | 12 s | Heilt um 20 % des Schadens, maximal 18 LP · 2,9 m · Einzelziel |
| Axtkampf | 3 | Richtbeil | 25 | 280 % | +18,2 % | 18 Ausdauer + 1 Verschleiß | 1,66 s | 11 s | Unter 35 % Leben bis zu 50 % mehr Schaden, im PvP bis zu 25 % · 2,9 m · Einzelziel |
| Keulenkampf | 1 | Brecher | 0 | 260 % | +16,9 % | 13 Ausdauer + 1 Verschleiß | 1,43 s | 7 s | Monster erleidet 6 s lang +6 Schaden je Treffer · 2,6 m · Einzelziel |
| Keulenkampf | 2 | Knieschlag | 10 | 230 % | +14,95 % | 12 Ausdauer + 1 Verschleiß | 1,21 s | 8 s | Bremst 4 s, im PvP 1,3 s · 3,6 m · Einzelziel |
| Keulenkampf | 3 | Erdbeben | 25 | 205 % | +13,325 % | 19 Ausdauer + 1 Verschleiß | 1,60 s | 14 s | Bodenwelle bremst 3 s · 5,3 m · Rundum · bis 8 Ziele |
| Fechten | 1 | Ausfall | 0 | 295 % | +19,175 % | 9 Ausdauer + 1 Verschleiß | 1,03 s | 4 s | Stich durch die Reihe · 5,2 m · Linie · bis 3 Ziele |
| Fechten | 2 | Riposte | 10 | 290 % | – | 12 Ausdauer + 1 Verschleiß | 1,05 s | 10 s | 4 s lang 30 % Schutz gegen Monster, 18 % im PvP und 9 Ausdauer zurück bei Treffer · 3 m · Einzelziel |
| Fechten | 3 | Herzstich | 25 | 365 % | +23,725 % | 16 Ausdauer + 1 Verschleiß | 1,29 s | 10 s | Unter 35 % Leben bis zu 50 % mehr Schaden, im PvP bis zu 25 % · 3,5 m · Einzelziel |
| Bogenschießen | 1 | Adlerauge | 0 | 395 % | +25,675 % | 13 Ausdauer + 1 Pfeil | 1,65 s | 8 s | Präzisionsschuss, +12 Punkte Trefferchance · 33 m · Einzelziel |
| Bogenschießen | 2 | Fesselpfeil | 10 | 215 % | +13,975 % | 11 Ausdauer + 1 Pfeil | 1,14 s | 7 s | Bremst 4 s, im PvP 1,3 s · 24 m · Einzelziel |
| Bogenschießen | 3 | Salve | 25 | 205 % | +13,325 % | 16 Ausdauer + 1 Pfeil | 1,32 s | 10 s | Fünf Pfeile im Fächer · 23 m · 72° · bis 5 Ziele |
| Armbrustschießen | 1 | Durchschuss | 0 | 220 % | +14,3 % | 11 Ausdauer + 1 Pfeil | 1,32 s | 6 s | Durchschlägt eine Reihe · 28 m · Linie · bis 4 Ziele |
| Armbrustschießen | 2 | Widerhaken | 10 | 245 % | +15,925 % | 14 Ausdauer + 1 Pfeil | 1,42 s | 10 s | Monster erleidet 6 s lang +6 Schaden je Treffer · 26 m · Einzelziel |
| Armbrustschießen | 3 | Splitterhagel | 25 | 225 % | +14,625 % | 17 Ausdauer + 1 Pfeil | 1,52 s | 13 s | Explodiert am Ziel · 25 m · Radius 4.5 m · bis 6 Ziele |
| Magie | 1 | Sternlanze | 0 | 355 % | +23,075 % | 16 Mana + 1 Sternkraut | 1,32 s | 6 s | Fokussierter Lichtstrahl, +8 Punkte Trefferchance · 26 m · Einzelziel |
| Magie | 2 | Eisblüte | 10 | 220 % | +14,3 % | 14 Mana + 1 Sternkraut | 1,44 s | 10 s | Bremst 3 s, gefriert Wasser und löscht Feuer · 50 % an weiteren Monstern · 21 m · Radius 4.8 m · bis 6 Ziele |
| Magie | 3 | Supernova | 25 | 285 % | +18,525 % | 20 Mana + 1 Sternkraut | 1,65 s | 14 s | Lichtwelle im ganzen Umkreis · 75 % an weiteren Monstern · 6,5 m · Rundum · bis 8 Ziele |
| Ringen | 1 | Haken | 0 | 300 % | +19,5 % | 8 Ausdauer | 1,02 s | 4 s | Wuchtiger Einzeltreffer · 2,1 m · Einzelziel |
| Ringen | 2 | Griff | 10 | 245 % | +15,925 % | 10 Ausdauer | 1,04 s | 8 s | Bremst 4 s, im PvP 1,3 s · 2,1 m · Einzelziel |
| Ringen | 3 | Donnerfaust | 25 | 300 % | +19,5 % | 15 Ausdauer | 1,24 s | 10 s | Druckwelle nach vorn · 3,8 m · 135° · bis 4 Ziele |

Im PvP zählt bei Waffen die gesamte Angriffsdauer. Offensive Spezialangriffe erhalten einen Schadensbonus. Ein Waffentreffer kostet vor der Abwehr höchstens 35 % des maximalen Lebens. Mit Bogen und Armbrust gegen Spieler triffst du härter, wenn du vor dem Schuss eine Viertelsekunde stillstehst. Beim Schießen bewegst du dich kurz langsamer.

Direkte Buchzauber profitieren gegen Monster von Magie, Magiekunde und der Qualität des Stabs. Flächentreffer aus dem Buch treffen weitere Monster mit 75 % des Schadens. Das gilt auch für Supernova. Bei Eisblüte sind es 50 %. Felder behalten ihren Schaden pro Impuls.

Im PvP verursacht jeder direkte Zauber höchstens 35 % des maximalen Lebens vor Abwehr. Direkte Magie einschließlich der Stabangriffe verliert zwischen 5 und 11 m bis zu 9 % Schaden. Nur direkte Buchzauber geben bei einem gültigen Spielertreffer die Hälfte der Manakosten oberhalb von 5 Mana zurück, aufgerundet. Nach einem Spielertreffer ist für 8 Sekunden die eigene Sofortheilung auf 21 plus 12 % des maximalen Lebens begrenzt. Wer in diesem Zeitraum **Heilung** auf sich wirkt, löst 9 statt 4 Sekunden Abklingzeit aus.

Grundreichweiten bei freier Sicht · Zauberstab 20 m, Bogen 22 m, Armbrust 24 m. Tippe den gewünschten Gegner direkt an. Weltbosse können allein oder im Team bekämpft werden.

Das erste Weltenbeben trifft frühestens 10 Sekunden nach Kampfbeginn. Zwischen zwei Einschlägen liegen 12 bis 16 Sekunden. Du hast jeweils 2,2 Sekunden Zeit, den markierten Bereich zu verlassen. Ein Nahkämpfer, der den Boss bindet, schwächt das Beben um 30 %.

Rufe im Weltchat zum Kampf auf, etwa mit „Wer kommt mit zum Wurzelkönig?“. Ein vorbereitetes KI-Team kann sich melden. Bietet eine einzelne KI Hilfe an, tippe auf ihren Namen im Chat und lade sie ein. Wenn keine KI helfen kann, siehst du einen persönlichen Hinweis.

Pfeile, Bolzen, Stabgeschosse und offensive Geschosszauber wirken beim Einschlag. Kosten und Abklingzeit beginnen beim Auslösen. Monster bleiben zunächst bei ihrem Ziel. Bei normalen Gegnern sind es drei Sekunden, bei Champions und Dungeonbossen fünf, bei Weltbossen sechs. Danach können Nahkämpfer eine Verfolgung abfangen oder wiederholt starke Treffer die Aufmerksamkeit umlenken. Brennen und Blutungen lenken ein Monster mit gültigem Ziel nicht ab. Hat sein Opfer höchstens 30 % Leben und ist in Schlagweite, bleibt es besonders hartnäckig. Mit Verspotten kannst du sofort eingreifen. Wer von einer Straße aus angreift, muss mit Verfolgung rechnen. Unsichtbarkeit, Schutzgebiete und versperrte Sicht unterbrechen die Verfolgung.

Die Werte beziehen sich auf den normalen Treffer gegen ein Monster. Gegen andere Figuren sind Schaden und Verlangsamung begrenzt. Ein Waffenwechsel behält die Pause auf dem jeweiligen Platz. Ein Grundangriff kostet mit Rapier oder Fäusten 3 Ausdauer, mit der Klinge 4,5, mit den übrigen Nahkampf- und Schusswaffen 5. Der Grundangriff mit dem Zauberstab kostet nur 5 Mana. Lege im Zauberbuch oder im Rucksack den Stab an, um gelernte Sprüche zu wirken. Du hast immer einen einfachen Stab dabei. Für jeden Spezialschuss reicht ein Pfeil, auch für die Salve. Die drei Stabtechniken kosten je ein Sternkraut. Waffen im Nahkampf halten 60 Spezialangriffe. Schmieden und Marktstände reparieren für 1 Gold pro angefangene 6 Punkte. Identische Exemplare teilen die Schärfe pro Figur. Standardangriffe und Ringen bleiben möglich.

## Kampfkünste in Lichtfurt

Das Sternsymbol öffnet ein Fenster mit den Reitern Magier, Krieger und Jäger. Schließe es mit × oder Esc. Tippe eine Fähigkeit rechts an, um sie auszuführen. Bei Jagdkünsten mit Bodenziel tippe anschließend in die Welt. Alt+K nutzt bei geschlossenem Buch die zuletzt gewählte erlernte Kampfkunst. Willenskraft liegt über Skills neben den Angriffstasten. Effekte und Warnungen erscheinen unter deinem Profil.

Außerhalb des Kampfes kannst du je Buch bis zu 16 erlernte Fähigkeiten als Favoriten ordnen. Magier haben drei Gruppen, Krieger und Jäger jeweils vier. Es gibt keine eigene Obergrenze pro Gruppe. Rechts findest du Buch und Ordnen. Zauber wirken direkt. Ohne Ziel wirken Angriffszauber in Blickrichtung. Die Plätze verteilen sich automatisch auf die Gruppen mit erlernten Fähigkeiten. ✓ bedeutet erlernt und ★ markiert einen Favoriten in der rechten Leiste. Tippe in einer leeren Gruppe auf +, um das Kapitel zu öffnen. Bei voller Leiste wählst du im Buch unter „Favorit ersetzen“ den bisherigen Favoriten aus. Die Seitenleiste folgt der Waffe. Die drei Spezialangriffe liegen über dem Standardangriff.

Geh durch das Nordtor von Lichtfurt. Links liegt Garriks Übungsplatz mit 12 m Anlauf. Folge dem Weg weiter nach Norden zu Elaras 30 m langer Schussbahn. Am Schießstand wählst du einen Bogen oder eine Armbrust. Tippe die Zielscheibe an und nutze den Standardangriff oder tippe sie erneut an. An Garriks Übungspuppe geht das mit einer Nahkampfwaffe. Die Trefferanzeige gehört dir allein.

Runenwerkstatt · Öffne die Werkstatt im Rucksack. Sivra in Lichtfurt (8, −21) bearbeitet Aufträge bis zur seltenen Güte. Tharion in Goldhain (−144, 206) beherrscht alle fünf regulären Stufen. Geh bis auf 2,45 m heran und beende zuerst den Kampf.

Tippe in der Nähe auf den Namen oder auf Runen. Wähle „Runen ausprobieren“ oder tippe die magische Übungspuppe an. Wähle ein Runenwort oder bestücke die fünf Plätze einzeln. Der Probekampf vergleicht Angriff, Heilung und Abwehr mit und ohne Runen. Alle 25 Arten, acht Bosskräfte und zwölf Wörter stehen kostenlos zur Verfügung. Am verwundeten Golem gelingen Zufallseffekte immer. Im Kampf gelten die angegebenen Chancen. Die Übung bringt keine Beute, Erfahrung oder Entdeckungen. Vom Rucksack aus kannst du den Weg zur Werkstatt markieren oder die Werkstatt direkt für eine ausgewählte Rune öffnen.

„Runenstaub gewinnen“ ergibt pro Rune 5, 15, 45, 135 oder 405 Staub. „Qualität verbessern“ macht aus drei identischen Runen eine der nächsthöheren Güte. Mit „Runenart wechseln“ erhältst du für drei Runen desselben Platzes und derselben Güte eine andere Runenart deiner Wahl in gleicher Güte. Prüfe den Preis und bestätige. „Vor Verarbeitung schützen“ verhindert das Einsetzen und Verarbeiten des ganzen Stapels. Lose Runen bleiben handelbar, lassen sich einlagern und können mit deinem Gepäck verloren gehen.

Runen fallen zusätzlich zur bisherigen Beute. Kleine, mittlere und große Monster haben 0,5 %, 2 % oder 4 % Chance. Für Elitegegner gelten 8 %, für Dungeonmonster 5 %, für Champions 25 %, für Dungeonwächter 50 % und für den Kronenschatz 35 %. Bei vollem Weltbossbeitrag erhältst du fünf Staub und eine persönliche Rune, zu 75 % selten, 23 % episch oder 2 % legendär. Bei geringerem Beitrag sinkt die Fundchance.

Waffenrunen und Ausrüstung · Alle 25 Runen glimmen ab Ungewöhnlich, pulsieren ab Selten und ziehen ab Episch Funken mit sich. Ab Legendär hat jede Rune ihre eigene Bewegung. Blut fließt zur Hand zurück, ein Schild zeichnet sich auf dem Brustschutz ab und Wind umspielt die Stiefel. „Ansicht zurücksetzen“ wiederholt den Effekt in 3D. Bei niedriger Grafik bleibt ein einfaches Leuchten. Das Licht zeigt keinen Treffer an.

Mythische Rituale · Jeder Weltboss kann ein persönliches Fragment hinterlassen. Bei vollem Beitrag beträgt die Chance 25 %. Nach acht vollen Fehlschlägen ist der nächste volle Sieg garantiert erfolgreich. Taron verkauft ein wählbares Fragment für 10 Bossmarken. Tharion benötigt fünf Fragmente desselben Bosses, die passende lose legendäre Rune, 2.500 Gold und 500 Staub. Unter „Mythische Rituale“ siehst du deinen Fortschritt.

Nutze legendäre Ausrüstung. Einsetzen kostet vor Rabatten 1.000 Gold und 200 Staub, Entnehmen 500 und 100. Mythische Runen lassen sich weder zerlegen noch umformen. Nur eine Bosskraft wirkt. Vorrang haben Waffe, Brustschutz, Armschienen, Stiefel und Amulett in dieser Reihenfolge. Weitere Steine behalten ihre legendären Boni. Mythischer Schutz, Heilung und Ausdauer sind im PvP halbiert. Unter Anzeige kannst du Runeneffekte unabhängig von der Grafikstufe einstellen. Ein Tipp überspringt die Verschmelzung.

Der Wurzelkönig · Herz der Eiche · Lebensrune · Unter 30 % Leben schützen Wurzeln 5 s lang vor 15 % Schaden und heilen insgesamt 10 % Leben. Alle 60 s.

Der Torbrecher · Eid des Unbeugsamen · Wächterrune · Nach einem Treffer ab 15 % deines maximalen Lebens erleidest du 4 s lang 20 % weniger Schaden. Alle 30 s.

Frostklaue · Ewiger Winter · Frostrune · Ein direkter Treffer erzeugt für 3 s ein Frostfeld von 3,6 m um ein Monster. Verlangsamt gewöhnliche Gegner. Alle 18 s.

Nachtzahn · Seele der Nacht · Schattenrune · Nach Ende der Tarnung erleidest du 4 s lang 18 % weniger Schaden. Alle 30 s.

Rauchnarbe · Atem der Asche · Glutrune · Eine Feuerwelle trifft bis zu drei weitere Monster in 3 m für je 20 % des direkten Schadens, höchstens 30. Alle 12 s.

Grimmfaust · Ruf der Horde · Gemeinschaftsrune · Kritische Treffer geben Teammitgliedern in 10 m je 6 Ausdauer. Alle 10 s.

Der Eisenschmied · Herz aus Stein · Eisenrune · Im Kampf steigt der Schutz im Stand pro Sekunde um 2 % bis auf 10 %. Bewegung setzt ihn zurück.

Graurücken · Zorn des Nordens · Berserkerrune · Unter 35 % Leben verursacht der nächste direkte Angriff auf ein Monster 25 % Zusatzschaden. Alle 20 s.

Beta 50 und 75 · Wähle in der Werkstatt eine Rune je Platz, selten auf 50 und episch auf 75. Jede bringt Gold und Staub für einmal Einsetzen und Entnehmen mit. Im Admin-Testprofil wählst du in der Werkstatt unter „Test-Runen“ außerhalb des Kampfes reguläre oder mythische Boni. Erneutes Antippen entfernt die Rune. Test-Runen verfallen mit dem Profil.

Wähle eine lose Rune, öffne „Rune einsetzen“ und tippe beim passenden Gegenstand auf „Einsetzen“. Prüfe Gold und Staub und bestätige den Auftrag. Unter „Rune entnehmen“ erhältst du beide Teile unversehrt zurück. Es wirken die aktive Waffe, Brustschutz, Armschienen, Stiefel und Amulett. Die Rune darf höchstens eine Güte über dem Stück liegen. Pro alter Gravur erhältst du 50 Staub. Über Tharions Brief in der Werkstatt wählst du einmal eine seltene Rune und lässt sie einmal gratis einsetzen. Reiserunen bleiben eigenständig.

Runenbuch · Wähle bei Tharion in Goldhain „Tharion, erklär mir die Runen“. In fünf kurzen Abschnitten zeigt er dir ein Beispiel und den Weg zur kostenlosen Übung. Mit eingeschalteten NPC-Stimmen kannst du ihm zuhören. Das Runenbuch öffnest du über die Figur oder die Werkstatt. Drei passende angelegte Runen ab Selten bilden ein Wort. Die schwächste bestimmt seine Güte. Entdeckte Wörter bleiben im Buch. Passen mehrere Wörter, wählst du außerhalb des Kampfes eines aus. Bis dahin wirkt das stärkste. Im Admin-Testprofil kannst du jedes Wort ohne dauerhafte Freischaltung ausprobieren.

Die Übungsfolgen für beide Plätze findest du in Kapitel 9 bei den Büchern. Nur deine ersten fünf Treffer je Ziel trainieren die Waffe und Taktik. Die Anzeige für Treffer und direkten Schaden bleibt erhalten.

Zum Lernen zählt dein höchster Waffenrang der Schule, zum Einsatz die aktive Waffe. Für Unterricht gegen Gold besuchst du den Lehrer. Ein Lehrbuch kannst du überall lesen. Der Startvorrat ist an deine Figur gebunden und wird zuerst verbraucht.

Ohne ausgewähltes Ziel greifst du in Blickrichtung an. Auch Schläge und Schüsse ins Leere kosten Material und Ausdauer und lösen die Abklingzeit aus. Ansturm und Rettungssprung bewegen dich nur zu einem gültigen Ziel. Für Jägerfallen wählst du einen Punkt. Willenskraft löst Betäubung, Fesselung und Verlangsamung.

Lebensstrom und beide Schilde wirken sofort. Heilung braucht 1500 ms. Lichtgebet und Chor des Lebens brauchen je nach Heilstärke 1750–2600 ms. Normale Treffer stoppen keine Vorbereitung. Schockschlag, Bodenbrecher und Störschuss können jede Vorbereitung abbrechen. Ansturm, Schildstoß, Schnellschuss, Erschütterungsschuss und Donnerkeil stören nur Aktionen mit ◆, etwa Heilung oder Meisterschuss. Mana und Material werden erst beim Auslösen verbraucht. Dann beginnt die Abklingzeit. Für den Meisterschuss musst du stillstehen. Der Schattenmantel verbirgt dich beim Zielen bis zum Schuss, sofern er noch wirkt. Späher können dich entdecken.

Schockschlag und Bodenbrecher betäuben im PvP bis zu 1,6 und 1,2 s. Beide verursachen 7 % mehr direkten PvP-Schaden als die Grundformel ergibt, Schnellschuss und Herzsucher 4 % mehr. Verteidigung verlängert beide Betäubungen ab 25 Punkten um 0,4 s, ab 75 um insgesamt 0,6 s. Ab 50 Punkten verringert eine Nahkampfwaffe den erlittenen Schaden um 8 % bis zur Schutzgrenze.

Lege Fangschlinge und Rauchfalle im Voraus. Späherblick erkennt verborgene Fallen bis 18 m. Ab 10 Punkten als Fallensteller warten auch Krähenfüße auf freiem Boden bis zu 45 s verborgen. Ab 50 trifft der erste Schritt zusätzlich mit 180 % Waffenschaden, im PvP höchstens 12 % des maximalen Lebens. Direkt unter einem Gegner entfällt der Zusatztreffer. Ab 25 betäubt die Schlinge für 4 s, im PvP 2 s und ab 75 Punkten 2,3 s. Im achtsekündigen Schutzfenster nach einer Betäubung kann sie nur fesseln.

In Übungsduellen und in der Liga zählen Nahkampftreffer aus dem Buch mit 94 % gegen Nahkampfwaffen, 69 % gegen Bogen oder Armbrust und 152 % gegen den Zauberstab. Jägerschüsse aus dem Buch zählen gegen Zauberstäbe mit 75 %, sonst mit 71 %. Schadensgrenzen gelten weiterhin. Auf dich selbst wirkt Lebensstrom mit 75 % der Heilstärke, auf Verbündete mit voller Stärke.

Im offenen PvP gehen Nahkampftreffer aus dem Buch mit 94 % ihres Grundschadens in die Berechnung ein, gegen Bogen oder Armbrust mit 72 %. Für Schüsse aus dem Jägerbuch gelten 112 %. Die Schadensgrenzen bleiben bestehen.

Ein goldener Rand zeigt die Restzeit für eine Folgeaktion. Bleibe bei gezielten Angriffen am selben Gegner. Mit Beginn der Folgeaktion verbrauchst du die Gelegenheit auch bei einem Fehlschlag. Beim Waffenwechsel verfallen offene Kombinationen.

Ansturm → Schockschlag (3 s) · Blutiger Schnitt → Lebensentzug (6 s) · Blutiger Schnitt → Hinrichtung (6 s) · Finte → Blutrausch (5 s) · Schildstoß → Ansturm (3 s) · Eiserne Haut → Leibwache (5 s)

Jägermal → Meisterschuss (8 s) · Festpinnen → Brandpfeil (3 s) · Giftpfeil → Dauerbeschuss (6 s) · Schattenmantel → Meisterschuss (in Tarnung) · Fangschlinge → Explosivpfeil (4 s) · Rauchfalle → Windlauf (5 s)

Bodenbrecher zersplittert die Eisfläche eines Teammitglieds nur dort, wo sich beide Flächen überschneiden. Gefrorenes Wasser bleibt stabil. Verwunden erhöht die Heilhemmung bei einem durch Giftpfeil eines Teammitglieds vergifteten Monster auf 50 %.

Nach wiederholten Distanztreffern schneiden stärkere Landgegner deinen Weg ab. Wechsle bei einer Warnung die Richtung. Champions kannst du unterbrechen. Weltbosse setzen ihre Flächenangriffe auch auf Distanz ein und wechseln bei 65 % und 30 % Leben die Taktik. Verlasse die Markierung und achte auf eine zweite Welle. Zum Fliehen stellst du die Angriffe ein und verlässt das Revier.

Mehrere Teams empfohlen. Letzter Treffer bringt dem Team bei voller Beteiligung je eine weitere Bossmarke und 100 Gold.

Jedes Team sollte seine Front und Heilung selbst organisieren. Regelmäßige Nahkampftreffer oder Verspotten binden den Boss und schwächen das Weltenbeben für alle ab. Nach 2,2 Sekunden Vorwarnung trifft es Kämpfende und ihre Teammitglieder im Umkreis von 32 m um die Markierung. Schützt euch vor dem Einschlag und heilt danach. Bei schnellen Lebensverlusten des Bosses folgen die Beben früher.

Im Umkreis von 50 m um den Erscheinungsort ruhen PvP und Diebstahl bis 15 Sekunden nach Sieg oder Rückzug des Bosses. Bei Grimmfaust gelten die normalen PvP-Regeln.

Bei Weltbossen zählt dein Beitrag 90 Sekunden. Für volle Beute brauchst du bei 4 Beteiligten 20 %, bei 8 nur 10 % und ab 16 nur 5 %. Schaden, erlittene Treffer und wirksame Heilung anderer zählen.

Bei vollem Beitrag erhältst du einen persönlichen Fund (60 % selten, 32 % episch, 7 % legendär, 1 % mythisch), eine gebundene Bossmarke und Übungspunkte. Darunter sinkt die Fundchance anteilig.

Für die Gruppengröße zählen nur aktive Überlebende mit mindestens 2 % Beitrag. Wer den letzten Treffer landet, braucht ebenfalls 2 %, um den Teambonus auszulösen. Für den Bonus musst du beim letzten eigenen Beitrag bereits im Siegerteam gewesen sein und die volle Beuteschwelle erreichen.

Die Hälfte der seltenen bis legendären Funde passt zum hauptsächlichen Kampfstil. Du erhältst 10 % eines Rangs für die Hauptfertigkeit, je 5 % für bis zu zwei weitere eingesetzte Fertigkeiten und 2 % für das Hauptattribut. Die Grenze bleibt Rang 100. Bei Taron am Brunnen vor dem Schloss in Goldhain wählst du ein episches Stück für 10 Marken, ein Lehrbuch II für 15, ein legendäres Stück für 40 oder einen mythischen Siegelring für 100.

## Runenwerkstatt · Grundpreise vor Fertigkeitsrabatten

| Güte | Runenstaub gewinnen | Qualität verbessern in Gold + Staub | Runenart wechseln in Gold + Staub | Einsetzen in Gold + Staub | Entnehmen in Gold + Staub |
| --- | --- | --- | --- | --- | --- |
| Gewöhnlich | 5 | 25 + 5 | 10 + 2 | 10 + 2 | 5 + 1 |
| Ungewöhnlich | 15 | 75 + 15 | 25 + 5 | 25 + 5 | 15 + 3 |
| Selten | 45 | 250 + 50 | 75 + 15 | 75 + 15 | 40 + 8 |
| Episch | 135 | 750 + 150 | 200 + 40 | 200 + 40 | 100 + 20 |
| Legendär | 405 | – | 500 + 100 | 500 + 100 | 250 + 50 |

Unter [Runen in 3D](https://eichenwacht.klue.de/#runen) kannst du alle 25 Runen und acht mythische Varianten ohne Anmeldung vergleichen. Wähle zuerst ein Ausrüstungsteil und dann eine passende Rune. Mit „Leuchten auslösen“ wiederholst du die Animation ab der Güte Selten.

## Runen auf legendärer Stufe

| Platz | Rune | Wirkung |
| --- | --- | --- |
| Waffe | Glutrune | +6 % Angriffsschaden · 20 % Brandchance |
| Waffe | Frostrune | +4 % Angriffsschaden · 20 % Chance auf Verlangsamung für 1,5 s |
| Waffe | Sturmrune | 12 % Blitzchance auf ein zweites Ziel |
| Waffe | Blutrune | 5 % Lebensentzug bei direktem Schaden |
| Waffe | Spaltrune | 10 % Rüstungsdurchdringung |
| Brustschutz | Eisenrune | −7 % körperlicher Schaden |
| Brustschutz | Spiegelrune | −7 % magischer Schaden |
| Brustschutz | Lebensrune | +8 % maximales Leben |
| Brustschutz | Dornenrune | 8 % Nahkampfschaden zurückwerfen |
| Brustschutz | Wächterrune | Schild über 12 % Leben unter 25 % LP · 90 s Pause |
| Armschienen | Präzisionsrune | +4 % kritische Trefferchance |
| Armschienen | Berserkerrune | +10 % Schaden unter 40 % Leben |
| Armschienen | Geschickrune | −7 % Abklingzeit für Waffenmanöver |
| Armschienen | Kraftrune | −10 % Ausdauerkosten für Kampfkünste |
| Armschienen | Jagdrune | +8 % Schaden gegen Monster unter 25 % Leben |
| Stiefel | Windrune | +5 % Lauftempo außerhalb des Kampfes |
| Stiefel | Freiheitsrune | −20 % Dauer von Verlangsamungen und Fesseln |
| Stiefel | Ausdauerrune | +10 % maximale Ausdauer |
| Stiefel | Wanderrune | −15 % Sprintkosten |
| Stiefel | Schattenrune | −12 % Entdeckungsweite für Monster |
| Amulett | Fokusrune | −8 % Manakosten |
| Amulett | Heilrune | +9 % Heilwirkung |
| Amulett | Geistrune | +10 % maximales Mana |
| Amulett | Erneuerungsrune | +12 % natürliche Regeneration |
| Amulett | Gemeinschaftsrune | +10 % Wirkungsdauer von Stärkungen für das Team |

### Legendäre Waffenrunen im Kampf

Der Effekt gilt für die aktive Waffe. Für eine legendäre Waffenrune brauchst du mindestens eine epische Waffe und die Werkstatt von Tharion in Goldhain. Zusatzeffekte lösen nur beim direkten Haupttreffer aus. Glut, Frost und Sturm teilen sich eine Auslösepause.

| Waffenrune | Gegen Monster | Gegen andere Spieler | Pause nach Auslösung |
| --- | --- | --- | --- |
| Glutrune | +6 % Schaden und 20 % Brandchance | +3 % Schaden und 10 % Chance auf einen zusätzlichen Treffer von höchstens 4 Schaden | 4 s |
| Frostrune | +4 % Schaden und 20 % Chance auf 1,5 s Verlangsamung. Bei Champions 0,75 s. Welt- und Dungeonbosse sind immun gegen diese Verlangsamung. | +2 % Schaden und 10 % Chance auf bis zu 0,75 s Verlangsamung | 3 s |
| Sturmrune | 12 % Chance auf einen Blitz mit 40 % des Treffers als Grundschaden. Das zweite Ziel muss innerhalb von 5 m um das erste liegen und freie Sicht erlauben. | Nur in der Arena, dort 6 % Chance | 2 s |
| Blutrune | 5 % Lebensentzug bei direktem Schaden | 2,5 % Lebensentzug bei direktem Schaden | – |
| Spaltrune | +5 % Schaden gegen Monster | 5 % Rüstungsdurchdringung nach der PvP-Halbierung des Nennwerts von 10 % | – |

Beim Wechsel der Runenart kosten legendäre Waffenrunen 500 Gold und 100 Runenstaub. Drei lose, ungeschützte legendäre Waffenrunen ergeben eine andere legendäre Waffenrune. Die Zielart darf unter den drei Zutaten nicht vorkommen. Inschriftenkunde ab Rang 25 senkt das Einsetzen auf 450 Gold und 100 Staub. Ab Rang 75 kostet das Entnehmen 200 Gold und 40 Staub.

Unter **Runenwerkstatt → Runenwörter** zählt **Vorhanden** auch passende Runen im Rucksack oder auf einem anderen Stück. **Ausgerüstet** zählt die angelegten Runen ab Selten und die Rune der gezogenen Waffe. Mit **Runenwechsel und Aktivierung prüfen** vergleichst du Boni und Gebühren. Erst **Wechseln und aktivieren** führt alle Entnahmen und Einsätze zusammen aus. Ersetzte Runen bleiben dir im Rucksack erhalten.

## Runenwörter ab seltener Güte

| Wort | Kombination | Wirkung für Selten / Episch / Legendär |
| --- | --- | --- |
| Unbeugsam | Eisenrune · Kraftrune · Freiheitsrune | Unter 35 % Leben löst du Fesseln und Verlangsamungen. Alle 45 / 36 / 27 s. |
| Blutmond | Blutrune · Berserkerrune · Lebensrune | Unter 40 % Leben erhältst du zusätzlich 2 / 3 / 4 % Lebensentzug. |
| Winterjäger | Frostrune · Präzisionsrune · Windrune | Ein kritischer Treffer gegen ein verlangsamtes Monster gibt 3 / 5 / 7 Ausdauer. Alle 3 s. |
| Sturmbringer | Sturmrune · Geschickrune · Ausdauerrune | Jedes fünfte erfolgreiche Waffenmanöver ruft einen Blitz mit 20 / 30 / 40 % des Treffers. |
| Licht der Hoffnung | Heilrune · Lebensrune · Freiheitsrune | Heile einen Verbündeten unter 35 % Leben. Ein Schild schützt ihn 5 s für 5 / 8 / 11 % seiner maximalen Lebenspunkte. Alle 18 s. |
| Asche und Glut | Glutrune · Jagdrune · Fokusrune | Fällt ein brennendes Monster, springt die Glut einmal bis 5 m weit. Vier Sekunden lang je 3 / 5 / 7 Schaden. Alle 4 s. |
| Nachtwanderer | Blutrune · Schattenrune · Präzisionsrune | Der erste Treffer aus der Tarnung gibt 5 / 8 / 11 Ausdauer. Alle 10 s. |
| Segen der Eiche | Gemeinschaftsrune · Ausdauerrune · Eisenrune | Hilfe für Verbündete senkt deinen erlittenen Schaden 5 s lang um 4 / 6 / 8 %. Alle 12 s. |
| Morgenwacht | Spiegelrune · Geistrune · Geschickrune | Wenn du magischen Schaden abmilderst, erhältst du 2 / 3 / 4 Mana. Alle 4 s. |
| Dornenpfad | Dornenrune · Wanderrune · Kraftrune | Nach 4 m Sprint zu Fuß erleidest du 4 s lang 5 / 8 / 11 % weniger Nahkampfschaden. Alle 10 s. |
| Letzte Bastion | Wächterrune · Erneuerungsrune · Ausdauerrune | Wenn der Wächter erlischt, regenerierst du über 5 s insgesamt 3 / 5 / 7 % deines maximalen Lebens. |
| Felsenbruch | Spaltrune · Präzisionsrune · Freiheitsrune | Nach einem kritischen Treffer gegen ein gepanzertes Monster trifft der nächste direkte Angriff auf dasselbe Ziel innerhalb von 6 s um 10 / 15 / 20 % stärker. |

**Tastenprofile** · Tab wechselt im freien Spiel zwischen Kampf und Abenteuer. In der Empfehlung sind Q, R, F, C, G, H, T, Y und Z in beiden Profilen gleich. Die Tabellen zeigen die empfohlene Kampfbelegung. Unter **0 → Tastenbelegung** kannst du je Profil Aktionen zuweisen, Tasten tauschen oder leeren und beide Leisten bestücken. [Alle Tasten und Profile](docs/TASTATUR.md)

## Kriegerbuch · Garrik · Übungsplatz am Nordtor · Übungspuppe

| Taste | Fähigkeit | Gruppe | Rang | Lernweg | Ausdauer | Kampfmittel | Pause (s) | Wirkung |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F | Blutiger Schnitt | Kampfkunst | 0 | Start | 9 | 1 × Waffenöl | 7 | 120 % Schaden und weitere 90 % als Blutung über 6 s. |
| Q | Eiserne Haut | Verteidigung | 0 | Start | 12 | 1 × Lederwickel | 22 | 6 s lang 30 % Schutz, mit Schild 35 %. |
| T | Ansturm | Beherrschung | 4 | Garrik · 12 Gold | 14 | 1 × Kraftsalbe | 14 | Stürme zum Gegner, triff für 130 % und bremse ihn 1 s. Im PvP bis 10 m. |
| R | Durchatmen | Verteidigung | 6 | Garrik · 16 Gold | 0 | 1 × Kraftsalbe | 40 | 2 s stillstehen und 30 % der maximalen Ausdauer zurückgewinnen. |
| K | Finte | Kampfkunst | 8 | Garrik · 20 Gold | 10 | 1 × Waffenöl | 14 | 100 % Schaden. Senkt die Verteidigung 6 s um 25 %. |
| N | Doppelschlag | Kampfkunst | 10 | Garrik · 32 Gold | 14 | 1 × Waffenöl | 8 | Nach 0,25 und 0,65 s je ein Hieb mit 125 % Schaden. |
| C | Schildstoß | Beherrschung | 12 | Garrik · 28 Gold | 12 | 1 × Lederwickel | 12 | 110 % Schaden und bis zu 4 m Rückstoß. Mit Schild 25 % mehr Schaden. |
| H | Leibwache | Verteidigung | 14 | Garrik · 45 Gold | 16 | 1 × Lederwickel | 30 | 8 s lang 35 % des Schadens eines Teammitglieds übernehmen, mit Schild 40 %. |
| B | Befreiung | Beherrschung | 14 | Garrik · 40 Gold | 14 | 1 × Kraftsalbe | 30 | Löst Verlangsamungen und Fesseln. 3 s Schutz vor Fesselung. |
| U | Schockschlag | Beherrschung | 16 | Buch I · Welttruhen und starke Gegner | 16 | 1 × Kampfpulver | 16 | 130 % Schaden und je nach Waffenrang 1–3 s Betäubung. |
| Ü | Verwunden | Kampfkunst | 18 | Garrik · 65 Gold | 15 | 1 × Blutessenz | 18 | 175 % Schaden. Das Ziel erhält 6 s lang 40 % weniger Heilung. |
| J | Blutrausch | Kampfkunst | 20 | Buch I · Welttruhen und starke Gegner | 18 | 1 × Blutessenz | 24 | Opfere 12 % des maximalen Lebens für 480 % Schaden. Erfordert mehr als 25 % Leben. |
| Ä | Schlachtruf | Kriegskunst | 20 | Garrik · 55 Gold | 16 | 1 × Kraftsalbe | 40 | Verbündete im Umkreis von 10 m verursachen 12 s lang 12 % mehr physischen Schaden. |
| + | Kampftanz | Verteidigung | 22 | Garrik · 70 Gold | 20 | 1 × Lederwickel | 32 | 5 s lang 70 % Chance, Geschossen auszuweichen, und 35 % im Nahkampf. |
| ß | Rettungssprung | Kriegskunst | 24 | Garrik · 75 Gold | 17 | 1 × Kraftsalbe | 25 | Springe zum Teammitglied und schütze es 4 s um 35 %, mit Schild um 40 %. |
| G | Klingensturm | Kampfkunst | 25 | Buch I · Welttruhen und starke Gegner | 26 | 1 × Kampfpulver | 22 | 3 s beweglicher Rundumangriff. Bis zu sechs Gegner in 3 m erleiden je bis zu 360 % Schaden. |
| < | Kriegskette | Beherrschung | 26 | Buch I · Welttruhen und starke Gegner | 20 | 1 × Lederwickel | 25 | Ziehe einen Gegner auf freier Strecke zu dir. Im PvP bis 6 m. |
| O | Schildfestung | Verteidigung | 28 | Garrik · 95 Gold | 22 | 1 × Lederwickel | 45 | 5 s lang 65 % Schutz, mit Schild 70 %. Du bist 60 % langsamer und kannst nicht angreifen. |
| M | Furchtgebrüll | Kriegskunst | 30 | Garrik · 85 Gold | 20 | 1 × Blutessenz | 35 | Bis zu fünf gewöhnliche Gegner in 8 m fliehen 3 s. Im PvP 2 s Verlangsamung. |
| Ö | Lebensentzug | Kampfkunst | 32 | Buch II · Dungeontruhen, Champions und Bosse | 20 | 1 × Blutessenz | 22 | 240 % Schaden. Heilt dich um 40 % des Lebensverlustes, höchstens 18 % deines Lebens. |
| I | Letzter Widerstand | Verteidigung | 38 | Buch II · Dungeontruhen, Champions und Bosse | 28 | 2 × Kraftsalbe | 120 | Überlebe innerhalb von 6 s einmal einen tödlichen Treffer mit 15 % Leben. |
| P | Bodenbrecher | Beherrschung | 40 | Buch II · Dungeontruhen, Champions und Bosse | 25 | 1 × Runenstahl | 32 | 215 % Schaden im Umkreis von 5 m. Wirft bis zu fünf Gegner für 2 s um. |
| Y | Hinrichtung | Kampfkunst | 50 | Buch II · Dungeontruhen, Champions und Bosse | 24 | 1 × Runenstahl | 25 | 300 % Schaden. Unter 25 % Zielleben sind es 550 % ohne kritischen Treffer. |
| L | Banner der Standhaftigkeit | Kriegskunst | 55 | Buch II · Dungeontruhen, Champions und Bosse | 30 | 1 × Runenstahl | 75 | 15 s lang 20 % Schutz und schnellere Ausdauerregeneration für Verbündete in 7 m. |
| Z | Avatar des Krieges | Kriegskunst | 65 | Meisterlehrbuch vom Kronenwächter | 38 | 2 × Runenstahl | 120 | 10 s lang 30 % mehr Waffenschaden, 25 % Schutz und 20 % mehr Lauftempo. |

**Übungsfolge** · Eiserne Haut → Blutiger Schnitt → Ansturm

## Jägerbuch · Elara · Schießstand am Nordtor · Zielscheibe

| Taste | Fähigkeit | Gruppe | Rang | Lernweg | Ausdauer | Kampfmittel | Pause (s) | Wirkung |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F | Schnellschuss | Schießkunst | 0 | Start | 8 | 1 × Pfeil | 4 | Nach 0,2 s ein schneller Schuss mit 150 % Schaden. |
| Q | Windlauf | Waldläufer | 0 | Start | 12 | 1 × Jagdschnur | 22 | 5 s lang 35 % schneller laufen, im PvP 22 %. |
| T | Brandpfeil | Spezialmunition | 4 | Elara · 12 Gold | 12 | 1 × Brandspitze | 10 | 145 % Schaden. 75 % Chance auf 120 % Brand über 6 s. Baumbrände kosten Karma. |
| K | Fangschlinge | Jagdtechnik | 6 | Elara · 16 Gold | 12 | 1 × Jagdschnur | 16 | Lege 45 s lang eine Schlinge an deinem Standort. Fesselt den ersten Gegner für 4 s. |
| I | Jägermal | Schießkunst | 8 | Elara · 20 Gold | 10 | 1 × Jagdschnur | 20 | 12 s lang 15 % mehr Schaden mit eigenen Fernkampftreffern gegen das markierte Ziel. |
| N | Doppelschuss | Schießkunst | 10 | Elara · 32 Gold | 13 | 2 × Pfeil | 8 | Zwei Pfeile mit je 125 % Schaden nach 0,25 und 0,65 s. |
| Ö | Giftpfeil | Spezialmunition | 12 | Elara · 28 Gold | 13 | 1 × Giftessenz | 15 | 100 % Schaden und 180 % Gift über 12 s. |
| C | Festpinnen | Jagdtechnik | 14 | Elara · 45 Gold | 15 | 1 × Jagdschnur | 18 | 100 % Schaden. Fesselt 3 s am Ort. Angriffe im Stand bleiben möglich. |
| R | Ausweichsprung | Waldläufer | 14 | Elara · 40 Gold | 14 | 1 × Jagdschnur | 18 | Springe bis zu 5 m zurück und löse Verlangsamungen. |
| J | Dauerbeschuss | Schießkunst | 16 | Buch I · Welttruhen und starke Gegner | 24 | 5 × Pfeil | 18 | Fünf Schüsse mit je 90 % Schaden in 2,5 s. Währenddessen halbes Lauftempo. |
| Ü | Rüstungsbrecher | Spezialmunition | 18 | Elara · 65 Gold | 16 | 1 × Meisterspitze | 18 | 180 % Schaden und 8 s lang 25 % weniger gegnerische Rüstung. |
| Y | Meisterschuss | Schießkunst | 20 | Buch I · Welttruhen und starke Gegner | 26 | 1 × Meisterspitze | 22 | 2,8 s unbeweglich zielen und für 600 % treffen. Bewegung oder ein gezielter Konter bricht mit 2 s Pause ab. Schattenmantel wirkt beim Zielen bis zum Ablauf weiter. |
| U | Erschütterungsschuss | Jagdtechnik | 20 | Elara · 55 Gold | 16 | 1 × Brandspitze | 20 | 130 % Schaden und bis zu 5 m Rückstoß. |
| B | Störschuss | Jagdtechnik | 22 | Elara · 70 Gold | 14 | 1 × Jagdschnur | 9 | 90 % Schaden. Bricht Vorbereitungen ab und sperrt Spezialfähigkeiten für 2 s. |
| Ä | Späherblick | Waldläufer | 24 | Elara · 75 Gold | 15 | 1 × Schattenpulver | 45 | 15 s lang Gegner bis 25 m und Fallen bis 18 m aufspüren. Tarnung verkürzt die Reichweite. |
| G | Explosivpfeil | Spezialmunition | 25 | Buch I · Welttruhen und starke Gegner | 21 | 1 × Brandspitze | 18 | 230 % Schaden am Ziel und 140 % an bis zu fünf weiteren Gegnern in 4 m. |
| + | Rauchfalle | Jagdtechnik | 26 | Buch I · Welttruhen und starke Gegner | 18 | 1 × Schattenpulver | 30 | Bei Auslösung 6 s Rauch. Feindliche Fernangriffe verlieren 40 Prozentpunkte Trefferchance. |
| H | Deckungsfeuer | Waldläufer | 28 | Elara · 95 Gold | 22 | 4 × Pfeil | 30 | Vier Pfeile über 5 s. Insgesamt 175 % Schaden. Betroffene verursachen 25 % weniger Schaden. |
| O | Schattenmantel | Waldläufer | 30 | Elara · 85 Gold | 23 | 2 × Schattenpulver | 75 | 15–25 s verborgen, im PvP 8–12 s. Der erste direkte Schuss erhält 25 % mehr Schaden, im PvP 12 %. |
| M | Herzsucher | Schießkunst | 32 | Buch II · Dungeontruhen, Champions und Bosse | 20 | 1 × Meisterspitze | 18 | 290 % Schaden und 35 Prozentpunkte mehr kritische Trefferchance. |
| ß | Seuchenschuss | Spezialmunition | 38 | Buch II · Dungeontruhen, Champions und Bosse | 25 | 1 × Giftessenz | 28 | 8 s Giftwolke mit insgesamt 240 % Schaden und 35 % weniger Heilung. |
| < | Krähenfüße | Jagdtechnik | 40 | Buch II · Dungeontruhen, Champions und Bosse | 22 | 1 × Jagdschnur | 28 | 10 s lang 50 % langsamer. Je selbst gelaufenem Meter 18 % Schaden, höchstens 180 %. |
| P | Tödliche Serie | Schießkunst | 50 | Buch II · Dungeontruhen, Champions und Bosse | 30 | 3 × Pfeil | 32 | Drei Schüsse in 2 s. Treffer verstärken den Folgeschuss, insgesamt bis zu 540 % Schaden. |
| Z | Feuerregen | Spezialmunition | 55 | Buch II · Dungeontruhen, Champions und Bosse | 32 | 2 × Brandspitze | 45 | 8 s lang brennende Pfeile im Radius von 5 m. Insgesamt 420 % Schaden pro Gegner. |
| L | Geist des Falken | Waldläufer | 65 | Meisterlehrbuch vom Kronenwächter | 36 | 2 × Schattenpulver | 120 | 10 s lang 30 % schneller angreifen, 15 Prozentpunkte mehr kritische Treffer und 15 % mehr Lauftempo. |

**Übungsfolge** · Windlauf → Schnellschuss → Brandpfeil

## Zauber

| Taste | Spruch | Magie ab | Erlernen | Mana | Abklingzeit | Verbrauch außerhalb der Liga | Grundwirkung im PvE | Gegen Spieler |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F | Feuerkugel | 0 | Bei Spielbeginn | 9 | 1.6 s | 1 × Glutsalz | Reichweite 18 m · 26 Schaden. | 17–27 vor Boni |
| R | Heilung | 0 | Bei Spielbeginn | 12 | 4 s | 1 × Sternkraut | Heilt dich oder ein gewähltes Teammitglied in Sichtweite bis 32 m um 28–88 Leben, abhängig von Magie, Intelligenz und maximalem Leben des Ziels. | – |
| C | Frostlanze | 4 | 12 Gold | 15 | 6 s | 1 × Frostsalz | Reichweite 20 m · 18 Schaden und 4,5 s Verlangsamung. Ab 25 Frost friert ein Treffer mit Lebensverlust das Ziel ein (1,6 s, im PvP 1 s). Bosse sind immun. | 12–19 vor Boni |
|  | Funkenstoß | 4 | 0 Gold | 9 | 3 s | 1 × Sternkraut | Reichweite 16 m · Ein schneller Blitz während der Bewegung. | 15–23 vor Boni |
|  | Aderstich | 4 | 0 Gold | 8 | 4 s | 1 × Sternkraut | Reichweite 16 m · Opfere 2 % Leben. Bei einem eigenen Blutmal holst du den Einsatz bei Schaden zurück. | 16–24 vor Boni |
|  | Lichtlanze | 4 | 0 Gold | 12 | 4 s | 1 × Sternkraut | Reichweite 18 m · Ein Treffer verstärkt deine nächste wirksame Heilung binnen 6 s um 5 %. | 20–29 vor Boni |
| < | Laternenlicht | 6 | 16 Gold | 14 | 20 s | 1 × Glutharz | Erhellt 3 Minuten lang deine Umgebung wie eine Laterne – kürzer als eine Fackel, aber jederzeit in Nacht und Dungeon wirkbar. | – |
| Q | Mondschutz | 8 | 20 Gold | 20 | 35 s | 1 × Mondsplitter | Schützt dich oder ein gewähltes Teammitglied in Sichtweite bis 32 m je nach Geistkunde 20–38 s lang um 8 Schaden weniger pro Monstertreffer. Im PvP erhöht sich die Abwehr um 8. | – |
| G | Feuerwand | 10 | 32 Gold | 24 | 16 s | 1 × Glutsalz | Reichweite 18 m · 12 × 3,2 m quer zur Zielrichtung. 10 s lang 9 Schaden pro Sekunde. | Siehe PvP-Felder |
| ß | Heimkehr | 12 | 28 Gold | 32 | 60 s | 1 × Sturmsalz | Nach 10 s ohne Treffer zurück nach Lichtfurt. | – |
|  | Blutmal | 12 | 24 Gold | 12 | 12 s | 1 × Sternkraut | Reichweite 18 m · Markiere ein feindliches Ziel für 6 s für Aderstich oder Bluternte. | – |
| K | Lebensstrom | 14 | 45 Gold | 10 | 3 s | 1 × Lebensessenz | Heilt dich oder ein gewähltes Teammitglied in Sichtweite bis 32 m für 20 s um 3–10 Leben pro Sekunde. Auch bei vollem Leben einsetzbar. Erneutes Wirken startet die Dauer neu, ohne die Heilung zu stapeln. | – |
| M | Eisfläche | 14 | 40 Gold | 20 | 18 s | 1 × Frostsalz | Reichweite 19 m · 10 s lang 4 Schaden pro Sekunde und −55 % Tempo im Umkreis von 5,4 m. | Siehe PvP-Felder |
| H | Lichtgebet | 16 | Rolle · Truhen oder starke Gegner | 20 | 120 s | 1 × Lebensessenz | Eine Lichtglocke folgt dir 10 s lang. Du, dein Team und deine Gilde erleiden darin 25 % weniger Schaden. Eine Welle heilt sofort und dann jede Sekunde alle im Umkreis von 14 m. Mehrere Glocken verstärken sich nicht. | – |
| L | Chor des Lebens | 18 | 65 Gold | 24 | 18 s | 2 × Lebensessenz | Heilt dich sowie Mitglieder deines Teams und deiner Gilde einmalig bis 36 m, auch hinter Deckung. Benötigt ein Team oder eine Gilde. | – |
| T | Donnerkeil | 20 | Rolle · Truhen oder starke Gegner | 18 | 4.5 s | 1 × Sturmsalz | Reichweite 16 m · 45 Schaden. | 34–44 vor Boni |
| Ä | Verkleidung | 20 | 55 Gold | 24 | 180 s | 1 × Lebensessenz | 90 Sekunden lang sehen Wachen und andere Spieler mindestens +10 Karma. Dein echter Wert bleibt bestehen. | – |
|  | Eissplitter | 20 | 0 Gold | 12 | 5 s | 1 × Frostsalz | Reichweite 18 m · 15 % mehr Schaden gegen verlangsamte Ziele. | 14–21 vor Boni |
| U | Windwirbel | 22 | 70 Gold | 24 | 14 s | 1 × Sturmsalz | Reichweite 18 m · 6 s lang 3 Schaden pro Sekunde und Rückstoß in 4,2 m. Entwurzelt Kräuter. | Siehe PvP-Felder |
|  | Blutschleier | 22 | 44 Gold | 16 | 20 s | 1 × Sternkraut | Tausche 4 % Leben gegen einen Schild von 10 % für 4 s. | – |
| + | Teamportal | 24 | 75 Gold | 40 | 90 s | 2 × Sturmsalz | Öffnet 90 Sekunden lang ein magisches Portal an deinem Standort, durch das Teammitglieder zu dir reisen können – auch in deine Dungeon-Instanz. | – |
| B | Feuerring | 25 | Rolle · Truhen oder starke Gegner | 24 | 7 s | 1 × Glutsalz | Reichweite 17 m · 33 Schaden und 75 % davon an weiteren Monstern in 3,5 m. | 28–42 vor Boni |
| Ü | Sprengfalle | 26 | Rolle · Truhen oder starke Gegner | 23 | 13 s | 1 × Glutsalz | Reichweite 17 m · Nach 0,55 s scharf. Bei Annäherung auf 1,15 m einmal 55 Schaden in 3,4 m. Hält 60 s, bis zu 3 Fallen gleichzeitig. | Siehe PvP-Felder |
| O | Sternenwall | 28 | 95 Gold | 38 | 32 s | 2 × Lebensessenz | 12 s lang 35 % weniger Schaden für dein Team und nahe Gildenmitglieder auch hinter Deckung bis 36 m. | – |
| I | Unsichtbarkeit | 30 | 85 Gold | 32 | 75 s | 1 × Lebensessenz | 12 Sekunden vor Spielern, Wachen und Monstern verborgen. Angriff oder Diebstahl beendet den Zauber. Flächen können dich treffen. | – |
| Ö | Blutpakt | 32 | Rolle · Dungeontruhen oder Kronenwächter | 23 | 10 s | 1 × Lebensessenz | Reichweite 18 m · 34 Grundschaden. Entzieht bis zur Hälfte des Schadens, je nach maximalem Leben höchstens 17–34 Punkte. | 29–33 vor Boni |
|  | Sturmschritt | 35 | 70 Gold | 18 | 16 s | 1 × Sternkraut | Für 2 s um 20 % schneller laufen. | – |
| J | Eisregen | 38 | Rolle · Dungeontruhen oder Kronenwächter | 34 | 21 s | 1 × Frostsalz | Reichweite 20 m · 8 s lang 8 Schaden pro Sekunde und kurze Kältestöße in 6 m. | Siehe PvP-Felder |
| N | Kettenblitz | 40 | Rolle · Dungeontruhen oder Kronenwächter | 28 | 12 s | 1 × Sturmsalz | Reichweite 20 m · 53 Schaden. Springt mit 75 % Schaden auf bis zu drei weitere Monster über. | 23–37 vor Boni |
| Z | Eissturm | 50 | Rolle · Dungeontruhen oder Kronenwächter | 30 | 16 s | 1 × Frostsalz | Reichweite 20 m · 46 Schaden und 75 % davon an weiteren Monstern in 6,5 m. Verlangsamt 6 Sekunden. | 17–26 vor Boni |
|  | Bluternte | 50 | 100 Gold | 26 | 14 s | 1 × Sternkraut | Reichweite 17 m · Verbraucht dein Blutmal und heilt 30 % des Schadens bis 6 % deines Lebens. | 24–34 vor Boni |
| P | Meteoritenschauer | 55 | Rolle · Dungeontruhen oder Kronenwächter | 52 | 28 s | 2 × Glutsalz | Reichweite 21 m · 6 s lang 19 Schaden pro Sekunde und Feuer im Umkreis von 4,6 m. | Siehe PvP-Felder |
| Y | Sternenfall | 65 | Rolle · Kronenwächter | 48 | 22 s | 2 × Glutsalz | Reichweite 21 m · 86 Schaden und 75 % davon an weiteren Monstern in 5 m. | 37–50 vor Boni |

## Magier im PvP · Arena und Duelle

PvP-Angriffe als Magier in der Arena bei 5 m (Rang 75 mit Sternenast, ohne Runen, mittlere Streuung, vor Abwehr und Lebensgrenze, kein kritischer Treffer). Supernova 51 · Sternenfall 47 · Eisblüte 43 · Sternlanze 42 · Donnerkeil 41 · Feuerring 38 · Blutpakt 32 · Kettenblitz 32 · Bluternte 30 · Lichtlanze 25 · Feuerkugel 23 · Eissturm 22 · Aderstich 21 · Funkenstoß 20 · Eissplitter 18 · Frostlanze 16. Das sind Trefferbeispiele. Für schnellen Schaden eignen sich Feuerring und Feuerkugel, für Abstand Frostlanze und Eissturm. Supernova trifft nur im Nahbereich.

## PvP-Arena · Magierangriffe im Vergleich

| Angriff | PvP-Regel | Beispielschaden vor Abwehr bei 5 / 11 m (Rang 75 mit Sternenast) | Mana | Pause | Kontrolle |
| --- | --- | --- | --- | --- | --- |
| Feuerkugel | Buch · 17–27 vor Boni · Vorbereitung 0 s | 23 / 21 | 9 (Treffer erstattet 2) | 1,6 s | – |
| Frostlanze | Buch · 12–19 vor Boni · Vorbereitung 0 s | 16 / 15 | 15 (Treffer erstattet 5) | 6 s | 1,9 s langsam |
| Donnerkeil | Buch · 34–44 vor Boni · Vorbereitung 0 s | 41 / 37 | 18 (Treffer erstattet 7) | 4,5 s | – |
| Feuerring | Buch · 28–42 vor Boni · Vorbereitung 0 s | 38 / 35 | 24 (Treffer erstattet 10) | 7 s | – |
| Blutpakt | Buch · 29–33 vor Boni · Vorbereitung 0,45 s | 32 / 29 | 23 (Treffer erstattet 9) | 10 s | – |
| Kettenblitz | Buch · 23–37 vor Boni · Vorbereitung 0,5 s | 32 / 29 | 28 (Treffer erstattet 12) | 12 s | – |
| Eissturm | Buch · 17–26 vor Boni · Vorbereitung 0,65 s | 22 / 20 | 30 (Treffer erstattet 13) | 16 s | 2,4 s langsam |
| Sternenfall | Buch · 37–50 vor Boni · Vorbereitung 0,95 s | 47 / 43 | 48 (Treffer erstattet 22) | 22 s | – |
| Funkenstoß | Buch · 15–23 vor Boni · Vorbereitung 0 s | 20 / 18 | 9 (Treffer erstattet 2) | 3 s | – |
| Aderstich | Buch · 16–24 vor Boni · Vorbereitung 0 s | 21 / 19 | 8 (Treffer erstattet 2) | 4 s | – |
| Lichtlanze | Buch · 20–29 vor Boni · Vorbereitung 0,35 s | 25 / 23 | 12 (Treffer erstattet 4) | 4 s | – |
| Eissplitter | Buch · 14–21 vor Boni · Vorbereitung 0 s | 18 / 16 | 12 (Treffer erstattet 4) | 5 s | – |
| Bluternte | Buch · 24–34 vor Boni · Vorbereitung 0,65 s | 30 / 27 | 26 (Treffer erstattet 11) | 14 s | – |
| Sternlanze | Zauberstab · +23,075 % auf zeitabhängigen Schaden vor Begrenzung | 42 / 38 | 16 | 6 s | – |
| Eisblüte | Zauberstab · +14,3 % auf zeitabhängigen Schaden vor Begrenzung | 43 / 39 | 14 | 10 s | 1,6 s langsam |
| Supernova | Zauberstab · +18,525 % auf zeitabhängigen Schaden vor Begrenzung | 51 / außer Reichweite | 20 | 14 s | – |

Im PvP steigt der Angriffswert vor Rundung und Schadensgrenzen für Waffen, Kampfkünste und Schadenszauber um 4 %. Für Bogenschüsse und Armbrustschüsse mit der Waffe sind es stattdessen 6 %, für Feuerring, Kettenblitz, Sternenfall und Meteoritenschauer 8 %. Heilung und Schaden gegen Monster bleiben gleich. Im PvP gelten für Feuerkugel, Frostlanze und andere Buchangriffe eigene Schadensspannen. Magie, Magiekunde, Intelligenz und Stabqualität bestimmen den Wert innerhalb der Spanne. Der Vergleich nutzt Grundwerte und relevante Fertigkeiten auf 75, Sternenast ohne Runen, mittlere Streuung und keinen kritischen Treffer. Er zeigt einen gelungenen Haupttreffer vor Abwehr und Lebensgrenze. Der tatsächliche Schaden hängt auch von Schutz und Magieresistenz ab.

Sternlanze, Eisblüte und Supernova haben im PvP keinen festen Faktor zum normalen Stabtreffer. Die Rate beträgt höchstens 35 und ergibt sich aus 20 plus 62,5 mal Waffenschaden geteilt durch die Grundpause in Millisekunden. Der Server multipliziert mit der tatsächlichen Aktionssperre in Sekunden und dem Angriffsbonus. Nach der Begrenzung auf 58 folgen Magierang, Entfernung, Streuung, Runen und kritische Treffer. Die Prozentwerte gegen Monster gelten hier nicht.

Feuerkugel und Feuerring brauchen keine Vorbereitung, Sternenfall braucht Vorbereitung. Ab 25 aktiven Frostpunkten friert die Frostlanze ein einzelnes Ziel bei Lebensverlust sichtbar ein. Sie stoppt Bewegungen und unterbricht Aktionen für bis zu 1 s im PvP oder 1,6 s gegen normale Monster. Bosse widerstehen. Willenskraft löst das Eis. Frostlanze, Eissturm und Eisblüte bremsen an Land auf 45 % Bewegungstempo. Willenskraft verhindert die Verlangsamung, Blocken halbiert die Dauer und die Freiheitsrune kann sie weiter kürzen. Mehrere Bremsen addieren sich nicht. Für Eissturm gilt dieselbe Dauer auf Haupt- und Nebenzielen.

## PvP-Felder · Magier in der Arena

| PvP-Feld | Erster Impuls vor Abwehr (Rang 75 mit Sternenast) | Weitere Impulse | Summe bei voller Dauer | Kontrolle je Treffer |
| --- | --- | --- | --- | --- |
| Feuerwand | 18 | 9 × 8 | 90 | – |
| Eisfläche | 4 | 9 × 4 | 40 | 0,95 s langsam |
| Windwirbel | 5 | 5 × 5 | 30 | Rückstoß |
| Meteoritenschauer | 23 | 5 × 17 | 108 | – |
| Eisregen | 6 | 7 × 6 | 48 | 0,7 s langsam |
| Sprengfalle | 34 | einmalig | 34 | – |

Bei Feuerwand und Meteoritenschauer trifft der erste Impuls der Fläche besonders hart. Späteres Betreten löst ihn nicht erneut aus. Die Summe setzt voraus, dass das Ziel bei jedem Impuls in der Fläche bleibt. Eisfläche und Eisregen bremsen bei jedem Treffer. Für die Sprengfalle zählt nur die Auslösung.

## Kräuter

| Name | Fundort |
| --- | --- |
| Sternkraut | Alle Regionen |
| Silbernessel | Wälder und Wiesen |
| Sonnenblatt | Obstwiesen und Steppe |
| Glockentau | Wälder und Flussufer |
| Glutdistel | Steppe |
| Totenmoos | Moor |
| Nachtlotus | Moor |
| Frostlilie | Schneefelder |
| Salzrose | Küste |
| Blutwurz | Obstwiesen und Schneefelder |

Unterricht gibt es bei Alrik südlich des Mondbrunnens in Lichtfurt. Gold oder Schriftrolle werden einmalig verbraucht. Zum Wirken brauchst du den angelegten Zauberstab, den Rang, Mana und die genannten Zutaten.

## Tränke

| Name | Alchemie ab | Wirkung |
| --- | --- | --- |
| Heiltrank | 0 | Heilt 45–120 Leben. Zehn Sekunden Abklingzeit. |
| Mondtrank | 0 | Stellt je nach Alchemie und Manavorrat 38–133 Mana wieder her. |
| Ausdauertrank | 0 | Stellt je nach Alchemie und Höchstwert 45–133 Ausdauer wieder her. |
| Windtrank | 5 | Je nach Tempo 20–25 % schneller an Land. |
| Steinhaut | 10 | Je nach Stärke 5–8 Punkte zusätzlicher Schutz. |
| Bärenkraft | 15 | Je nach Stärke 8–12 zusätzlicher Waffenschaden. |
| Lebensquell | 20 | Regeneriert auch im Kampf 2–4,5 Leben je Sekunde. |
| Sternenelixier | 30 | Je nach Intelligenz 12–18 zusätzlicher Zauberschaden, bei Feldern über die Dauer verteilt. |

Heilung, Mana und Ausdauer wirken sofort. Die übrigen Tränke wirken je nach Alchemie 45 bis 90 Sekunden. Mehrfaches Trinken derselben Sorte während der Wirkung ist gesperrt.

Öffne **Charakter** über das Porträt, **F1** oder **I → Charakter & Ausrüstung**. Tippe auf einen der 15 Plätze, um passende Stücke zu sehen. Ziehe ein Symbol aus dem Vorrat auf den Platz oder wähle **Anlegen**. Unter **Details** im Rucksack gelangst du direkt zum Stück.

Wähle deine Waffe vor dem Kampf über die ersten drei Plätze der unteren Leiste. Bei aktiver Kampfanzeige kannst du keine Waffe wechseln, anlegen oder ablegen. In der Wildnis endet der Kampf meist zwölf Sekunden nach der letzten Gefahr. **Alt + 1/2/3** zieht die vorbereitete Nahkampfwaffe, Fernwaffe oder den Stab. Auf dem Mac nutze **⌥**. Bei freiem Nahkampf- oder Stabplatz bleibt die Übungswaffe spielbar. Für den Fernkampf musst du einen Bogen oder eine Armbrust anlegen. Über **0** kannst du jeden Platz anders belegen.

Rüstungskunde steigt beim Einstecken von Treffern mit mindestens einem Rüstungsteil. Für höhere Güten zählt zusätzlich deine beste Waffenfertigkeit. Schild, Schmuck und Umhang haben eigene Voraussetzungen. Der Server prüft Besitz, Platz und Ränge beim Anlegen und für die Wirkung.

## Ausrüstung

| Name | Platz | Güte | Wirkung | Voraussetzung | Set |
| --- | --- | --- | --- | --- | --- |
| Streitaxt | Nahkampf | Gewöhnlich | 32 Grundschaden | Ab Rang 0 | – |
| Bartaxt | Nahkampf | Ungewöhnlich | 36 Grundschaden | Axtkampf 10 | – |
| Spalter | Nahkampf | Selten | 41 Grundschaden | Axtkampf 25 | – |
| Donnerbeil | Nahkampf | Episch | 47 Grundschaden | Axtkampf 45 | – |
| Weltenkeil | Nahkampf | Legendär | 55 Grundschaden | Axtkampf 70 | – |
| Armbrust | Fernkampf | Gewöhnlich | 31 Grundschaden | Ab Rang 0 | – |
| Stahlarmbrust | Fernkampf | Ungewöhnlich | 35 Grundschaden | Armbrustschießen 10 | – |
| Turmwache | Fernkampf | Selten | 40 Grundschaden | Armbrustschießen 25 | – |
| Schattensporn | Fernkampf | Episch | 46 Grundschaden | Armbrustschießen 45 | – |
| Zorn der Jagd | Fernkampf | Legendär | 54 Grundschaden | Armbrustschießen 70 | – |
| Eschenstab | Zauberstab | Gewöhnlich | 19 Grundschaden | Ab Rang 0 | – |
| Runenstab | Zauberstab | Ungewöhnlich | 23 Grundschaden | Magie 10 | – |
| Sternenast | Zauberstab | Selten | 28 Grundschaden | Magie 25 | – |
| Stab der Gezeiten | Zauberstab | Episch | 34 Grundschaden | Magie 45 | – |
| Erstes Licht | Zauberstab | Legendär | 42 Grundschaden | Magie 70 | – |
| Stahlklinge | Nahkampf | Gewöhnlich | 26 Grundschaden | Ab Rang 0 | – |
| Wachschwert | Nahkampf | Ungewöhnlich | 30 Grundschaden | Schwertkampf 10 | – |
| Falkenschneide | Nahkampf | Selten | 35 Grundschaden | Schwertkampf 25 | – |
| Mondstahl | Nahkampf | Episch | 41 Grundschaden | Schwertkampf 45 | – |
| Lichtbrecher | Nahkampf | Legendär | 49 Grundschaden | Schwertkampf 70 | – |
| Bogen | Fernkampf | Gewöhnlich | 22 Grundschaden | Ab Rang 0 | – |
| Eibenbogen | Fernkampf | Ungewöhnlich | 26 Grundschaden | Bogenschießen 10 | – |
| Regenläufer | Fernkampf | Selten | 31 Grundschaden | Bogenschießen 25 | – |
| Sternensehne | Fernkampf | Episch | 37 Grundschaden | Bogenschießen 45 | – |
| Flüstern des Nordens | Fernkampf | Legendär | 45 Grundschaden | Bogenschießen 70 | – |
| Rapier | Nahkampf | Gewöhnlich | 17 Grundschaden | Ab Rang 0 | – |
| Silberdegen | Nahkampf | Ungewöhnlich | 21 Grundschaden | Fechten 10 | – |
| Dorn von Goldhain | Nahkampf | Selten | 26 Grundschaden | Fechten 25 | – |
| Nebelnadel | Nahkampf | Episch | 32 Grundschaden | Fechten 45 | – |
| Letzter Tanz | Nahkampf | Legendär | 40 Grundschaden | Fechten 70 | – |
| Streitkolben | Nahkampf | Gewöhnlich | 31 Grundschaden | Ab Rang 0 | – |
| Eisenhammer | Nahkampf | Ungewöhnlich | 35 Grundschaden | Keulenkampf 10 | – |
| Sturmkolben | Nahkampf | Selten | 40 Grundschaden | Keulenkampf 25 | – |
| Basaltstern | Nahkampf | Episch | 46 Grundschaden | Keulenkampf 45 | – |
| Glockenschlag | Nahkampf | Legendär | 54 Grundschaden | Keulenkampf 70 | – |
| Kettenhemd | Oberkörper | Gewöhnlich | +2 Schutz | Ab Rang 0 | Eisenwacht |
| Schuppenpanzer | Oberkörper | Ungewöhnlich | +3 Schutz | Rüstungskunde 10 · Höchste Waffenfertigkeit 10 | Burgwache |
| Frostwacht-Harnisch | Oberkörper | Selten | +5 Schutz | Rüstungskunde 25 · Höchste Waffenfertigkeit 25 | Frostwacht |
| Gewand der Asche | Oberkörper | Episch | +7 Schutz | Rüstungskunde 45 · Höchste Waffenfertigkeit 45 | Aschenwache |
| Kronenpanzer | Oberkörper | Legendär | +9 Schutz | Rüstungskunde 70 · Höchste Waffenfertigkeit 70 | Kronenwacht |
| Rundschild | Schild | Gewöhnlich | +2 Schutz | Ab Rang 0 | – |
| Eichenwehr | Schild | Ungewöhnlich | +3 Schutz | Parieren 10 | – |
| Flutschild | Schild | Selten | +4 Schutz | Parieren 25 | – |
| Spiegelwall | Schild | Episch | +6 Schutz | Parieren 45 | – |
| Siegel des Fährbunds | Schild | Legendär | +8 Schutz | Parieren 70 | – |
| Eisenkappe | Helm | Gewöhnlich | +0,2 Schutz | Ab Rang 0 | Eisenwacht |
| Helm der Wache | Helm | Ungewöhnlich | +0,4 Schutz | Rüstungskunde 10 · Höchste Waffenfertigkeit 10 | Burgwache |
| Frostwacht-Helm | Helm | Selten | +0,5 Schutz | Rüstungskunde 25 · Höchste Waffenfertigkeit 25 | Frostwacht |
| Aschenvisier | Helm | Episch | +0,7 Schutz | Rüstungskunde 45 · Höchste Waffenfertigkeit 45 | Aschenwache |
| Kronenhelm | Helm | Legendär | +1 Schutz | Rüstungskunde 70 · Höchste Waffenfertigkeit 70 | Kronenwacht |
| Lederhose | Hose | Gewöhnlich | +0,2 Schutz | Ab Rang 0 | Eisenwacht |
| Schuppenhose | Hose | Ungewöhnlich | +0,4 Schutz | Rüstungskunde 10 · Höchste Waffenfertigkeit 10 | Burgwache |
| Frostwacht-Beinlinge | Hose | Selten | +0,5 Schutz | Rüstungskunde 25 · Höchste Waffenfertigkeit 25 | Frostwacht |
| Aschenbeinschutz | Hose | Episch | +0,7 Schutz | Rüstungskunde 45 · Höchste Waffenfertigkeit 45 | Aschenwache |
| Kronenbeinschutz | Hose | Legendär | +1 Schutz | Rüstungskunde 70 · Höchste Waffenfertigkeit 70 | Kronenwacht |
| Reisestiefel | Schuhe | Gewöhnlich | +0,2 Schutz | Ab Rang 0 | Wanderjäger |
| Jägerstiefel | Schuhe | Ungewöhnlich | +0,4 Schutz | Rüstungskunde 10 · Höchste Waffenfertigkeit 10 | Hainjäger |
| Stiefel der Klippen | Schuhe | Selten | +0,5 Schutz | Rüstungskunde 25 · Höchste Waffenfertigkeit 25 | Klippenjäger |
| Stiefel des Sturms | Schuhe | Episch | +0,7 Schutz | Rüstungskunde 45 · Höchste Waffenfertigkeit 45 | Sturmjäger |
| Windschritt | Schuhe | Legendär | +1 Schutz | Rüstungskunde 70 · Höchste Waffenfertigkeit 70 | Adlerbund |
| Lederkoller | Schulter | Gewöhnlich | +0,2 Schutz | Ab Rang 0 | Wanderjäger |
| Jägerschultern | Schulter | Ungewöhnlich | +0,4 Schutz | Rüstungskunde 10 · Höchste Waffenfertigkeit 10 | Hainjäger |
| Klippenplatten | Schulter | Selten | +0,5 Schutz | Rüstungskunde 25 · Höchste Waffenfertigkeit 25 | Klippenjäger |
| Sturmschultern | Schulter | Episch | +0,7 Schutz | Rüstungskunde 45 · Höchste Waffenfertigkeit 45 | Sturmjäger |
| Adlerflügel | Schulter | Legendär | +1 Schutz | Rüstungskunde 70 · Höchste Waffenfertigkeit 70 | Adlerbund |
| Lederkragen | Halsschutz | Gewöhnlich | +0,2 Schutz | Ab Rang 0 | Eisenwacht |
| Ringkragen | Halsschutz | Ungewöhnlich | +0,4 Schutz | Rüstungskunde 10 · Höchste Waffenfertigkeit 10 | Burgwache |
| Frostwacht-Kragen | Halsschutz | Selten | +0,5 Schutz | Rüstungskunde 25 · Höchste Waffenfertigkeit 25 | Frostwacht |
| Kehlwehr der Asche | Halsschutz | Episch | +0,7 Schutz | Rüstungskunde 45 · Höchste Waffenfertigkeit 45 | Aschenwache |
| Kronenkragen | Halsschutz | Legendär | +1 Schutz | Rüstungskunde 70 · Höchste Waffenfertigkeit 70 | Kronenwacht |
| Wollumhang | Umhang | Gewöhnlich | +1% Manaregeneration | Ab Rang 0 | Bernsteinlicht |
| Nebelumhang | Umhang | Ungewöhnlich | +2% Manaregeneration | Magieresistenz 10 | Nebellicht |
| Gezeitenmantel | Umhang | Selten | +3% Manaregeneration | Magieresistenz 25 | Gezeitenlicht |
| Mantel der Nacht | Umhang | Episch | +4% Manaregeneration | Magieresistenz 45 | Nachtlicht |
| Sternenschleier | Umhang | Legendär | +5% Manaregeneration | Magieresistenz 70 | Sternenlicht |
| Kupferring | Ring | Gewöhnlich | +1% Waffenschaden | Ab Rang 0 | Wanderjäger |
| Jagdring | Ring | Ungewöhnlich | +2% Waffenschaden | Magieresistenz 10 | Hainjäger |
| Klippenring | Ring | Selten | +3% Waffenschaden | Magieresistenz 25 | Klippenjäger |
| Sturmring | Ring | Episch | +4% Waffenschaden | Magieresistenz 45 | Sturmjäger |
| Falkenauge | Ring | Legendär | +5% Waffenschaden | Magieresistenz 70 | Adlerbund |
| Bernsteinkette | Kette | Gewöhnlich | +1% direkter Zauberschaden | Ab Rang 0 | Bernsteinlicht |
| Nebelkette | Kette | Ungewöhnlich | +2% direkter Zauberschaden | Magieresistenz 10 | Nebellicht |
| Gezeitenkette | Kette | Selten | +3% direkter Zauberschaden | Magieresistenz 25 | Gezeitenlicht |
| Kette der Nacht | Kette | Episch | +4% direkter Zauberschaden | Magieresistenz 45 | Nachtlicht |
| Sternenherz | Kette | Legendär | +5% direkter Zauberschaden | Magieresistenz 70 | Sternenlicht |
| Armschienen | Armschutz | Gewöhnlich | +0,2 Schutz | Ab Rang 0 | Wanderjäger |
| Jägerschienen | Armschutz | Ungewöhnlich | +0,4 Schutz | Rüstungskunde 10 · Höchste Waffenfertigkeit 10 | Hainjäger |
| Klippenschienen | Armschutz | Selten | +0,5 Schutz | Rüstungskunde 25 · Höchste Waffenfertigkeit 25 | Klippenjäger |
| Sturmschienen | Armschutz | Episch | +0,7 Schutz | Rüstungskunde 45 · Höchste Waffenfertigkeit 45 | Sturmjäger |
| Adlerklauen | Armschutz | Legendär | +1 Schutz | Rüstungskunde 70 · Höchste Waffenfertigkeit 70 | Adlerbund |
| Glutsiegel | Ring | Mythisch | +5% Waffenschaden · +4 Mana je Mondtrank | Magieresistenz 85 | – |
| Eisenpuls | Ring | Mythisch | +5% Waffenschaden · +0,4 Ausdauer pro Sekunde bei Erholung | Magieresistenz 85 | – |
| Torbrechers Eid | Ring | Mythisch | +5% Waffenschaden · +6 Ausdauer je Ausdauertrank | Magieresistenz 85 | – |
| Nachthauch | Ring | Mythisch | +5% Waffenschaden · +0,25 Mana pro Sekunde bei Erholung | Magieresistenz 85 | – |
| Blutschwur | Ring | Mythisch | +5% Waffenschaden · +5 Leben je Heiltrank | Magieresistenz 85 | – |
| Winterstern | Ring | Mythisch | +5% Waffenschaden · +2 Leben je Gruppenheilung und Ziel | Magieresistenz 85 | – |
| Herz des Nordens | Ring | Mythisch | +5% Waffenschaden · +0,25 Leben pro Sekunde in Ruhe | Magieresistenz 85 | – |
| Wurzelbund | Ring | Mythisch | +5% Waffenschaden · +3 Leben bei direkter Einzelheilung | Magieresistenz 85 | – |

## Setboni

| Set | Gemeinsam tragen | Bonus |
| --- | --- | --- |
| Eisenwacht | Eisenkappe, Kettenhemd, Lederkragen, Lederhose | +1 Schutz |
| Burgwache | Helm der Wache, Schuppenpanzer, Ringkragen, Schuppenhose | +1 Schutz |
| Frostwacht | Frostwacht-Helm, Frostwacht-Harnisch, Frostwacht-Kragen, Frostwacht-Beinlinge | +1 Schutz |
| Aschenwache | Aschenvisier, Gewand der Asche, Kehlwehr der Asche, Aschenbeinschutz | +1 Schutz |
| Kronenwacht | Kronenhelm, Kronenpanzer, Kronenkragen, Kronenbeinschutz | +1 Schutz |
| Wanderjäger | Lederkoller, Armschienen, Reisestiefel, Kupferring | +2% Waffenschaden |
| Hainjäger | Jägerschultern, Jägerschienen, Jägerstiefel, Jagdring | +2% Waffenschaden |
| Klippenjäger | Klippenplatten, Klippenschienen, Stiefel der Klippen, Klippenring | +2% Waffenschaden |
| Sturmjäger | Sturmschultern, Sturmschienen, Stiefel des Sturms, Sturmring | +2% Waffenschaden |
| Adlerbund | Adlerflügel, Adlerklauen, Windschritt, Falkenauge | +2% Waffenschaden |
| Bernsteinlicht | Wollumhang, Bernsteinkette | +2% direkter Zauberschaden |
| Nebellicht | Nebelumhang, Nebelkette | +2% direkter Zauberschaden |
| Gezeitenlicht | Gezeitenmantel, Gezeitenkette | +2% direkter Zauberschaden |
| Nachtlicht | Mantel der Nacht, Kette der Nacht | +2% direkter Zauberschaden |
| Sternenlicht | Sternenschleier, Sternenherz | +2% direkter Zauberschaden |

Jedes Set braucht genau die genannten Stücke am Körper. Verschiedene Sets können gleichzeitig wirken. Der gesamte Schutz wird auf ganze Punkte gerundet. Ein Schild addiert je 15 Ränge Parieren einen Punkt. Mit legendärer Ausrüstung und Parieren auf Rang 90 erreichst du ohne Zauber und Tränke 30 Schutz.

Der Bonus auf direkten Zauberschaden wirkt in Duellen zur Hälfte. Bei Fernwaffen im PvP wirkt der Waffenschadensbonus zusätzlich auf den Schuss. Nach einer Viertelsekunde im Stand ist dieser Zuschlag höher als beim Laufen. Das Limit von 35 % der maximalen Lebenspunkte pro Waffentreffer gilt weiterhin.

Der örtliche Handel führt gewöhnliche Ausrüstung. Höhere Güten stammen aus dem Handwerk bis einschließlich episch, aus Beute, aus Aufträgen oder dem Spielerhandel. Unter **I → Beutechancen** findest du die gleichen Tabellen im Spiel.

## Beutechancen

| Quelle | Mindestens ungewöhnlich | Ungewöhnlich | Selten | Episch | Legendär | Mythisch |
| --- | --- | --- | --- | --- | --- | --- |
| Wildnis · leicht | 0,5 % | 0,48 % | 0,02 % | – | – | – |
| Wildnis · mittel | 1,5 % | 1,35 % | 0,15 % | – | – | – |
| Wildnis · schwer | 2,3 % | 1,98 % | 0,31 % | 0,01 % | – | – |
| Wildnis · extrem | 3,5 % | 2,87 % | 0,6 % | 0,03 % | – | – |
| Starke Art · mittel | 5 % | 4 % | 0,94 % | 0,06 % | – | – |
| Starke Art · schwer | 7 % | 5,4 % | 1,48 % | 0,12 % | – | – |
| Starke Art · extrem | 9 % | 6,8 % | 2 % | 0,2 % | – | – |
| Aschengruft I | 4 % | 3,3 % | 0,66 % | 0,04 % | – | – |
| Aschengruft II | 5 % | 4 % | 0,93 % | 0,07 % | – | – |
| Eisenschlund I | 6 % | 4,7 % | 1,2 % | 0,1 % | – | – |
| Eisenschlund II | 7 % | 5,27 % | 1,58 % | 0,15 % | – | – |
| Eisenschlund III | 8 % | 6 % | 1,8 % | 0,2 % | – | – |
| Champion | 16 % | 11,5 % | 4 % | 0,5 % | – | – |
| Kronenwächter | 20 % | 14,5 % | 4,9 % | 0,5 % | 0,1 % | – |
| Kronenwächter am Kronenschatz | 30 % | 20 % | 8,8 % | 1 % | 0,2 % | – |
| Weltboss | 100 % | – | 60 % | 32 % | 7 % | 1 % |
| Truhe im Freien | 4 % | 3,5 % | 0,5 % | – | – | – |
| Dungeontruhe | 9 % | 7 % | 1,9 % | 0,1 % | – | – |
| Kronenschatz | 20 % | 13,5 % | 6,1 % | 0,4 % | – | – |
| Einzelauftrag | 5 % | 4,3 % | 0,68 % | 0,02 % | – | – |
| Etappe einer Nebenreihe | 12 % | 10,8 % | 1,1 % | 0,1 % | – | – |
| Finale einer Nebenreihe | 100 % | – | 98 % | 2 % | – | – |
| Hauptgeschichte vor dem Finale | 10 % | 8,4 % | 1,55 % | 0,05 % | – | – |

Die Tabellen zeigen die volle Chance pro Figur und Sieg, Öffnung oder Abschluss. Die Güten schließen einander aus. Die erste Zahl ist die Summe der fünf Güten. Gold, Materialien, Schriftrollen und feste Belohnungen wie das gewöhnliche Kettenhemd des Kronenwächters kommen getrennt dazu.

Wer in den letzten 60 Sekunden (Weltboss 90 Sekunden) Schaden verursacht, Schaden durch das Monster erlitten oder bei anderen den Schaden genau dieses Monsters geheilt hat, erhält einen persönlichen Wurf. Das gilt auch ohne gemeinsames Team. Beim Sieg muss die Figur leben, aktiv und in derselben Welt oder Dungeoninstanz sein. Für Ausrüstung zählt der Beitrag über den laufenden Kampf. Nach 60 Sekunden ohne weiteren Beitrag verfällt er, bei Weltbossen nach 90 Sekunden. Ein Champion oder Weltboss verwendet nur seine eigene Zeile.

Bei Weltbossen beträgt die Schwelle für die volle Tabellenchance 80 % geteilt durch die Anzahl aktiver Überlebender mit mindestens 2 % Beitrag. Für die Rechnung zählen mindestens vier und höchstens 16 Figuren. Bei allen anderen Gegnern gilt die volle Chance ab 20 % Beitrag. Die halbe Schwelle ergibt die halbe Chance für jede Güte. Der ausgeteilte Schaden zählt relativ zu den maximalen Lebenspunkten des Monsters. Hat das Monster sich regeneriert und dadurch insgesamt mehr Schaden erlitten, zählt diese größere Summe. Dazu kommen erlittener Schaden nach Rüstung und wirksame Heilung anderer, jeweils geteilt durch den gesamten von diesem Monster verursachten Schaden. Damit ein Kratzer allein keine volle Chance bringt, verwendet die Berechnung als Mindestwert die Lebenspunkte des Monsters, höchstens 100. Bei einem Gegner mit 1.000 Lebenspunkten, der insgesamt 200 Schaden verursacht, genügen 200 ausgeteilte, 40 erlittene oder 40 bei anderen geheilte Lebenspunkte für die volle Chance. Die Anteile addieren sich. Nach einem Serverneustart beginnt die Erfassung bei null.

Gold, Materialien, Schriftrollen und feste Gegenstände werden einmal erzeugt und nach denselben Gewichten aufgeteilt. Die volle Chance entspricht einem vollen Anteil. Der Zufall verteilt unteilbare Reste. Weder der letzte Treffer noch bloße Nähe sichern einen Fund.

Starke Arten sind Glutdrache, Eisengolem, Eiswyvern, Lindwurm, Orkhäuptling, Frostmammut, Moorhydra, Steppenmantikor, Obsidiankoloss, Erzlich. Im leichten Startgebiet gilt für alle gewöhnlichen Gegner die erste Zeile. Im Eisenschlund verwenden starke Arten die extreme Stufe. Bei Überfällen gilt mindestens die schwere Stufe. Auf der untersten Ebene jedes Dungeons gilt für den Kronenwächter die Zeile am Kronenschatz.

Für einen bezahlten Gildenbeitrag gilt die Chance eines Einzelauftrags. Jede abgeschlossene Nebenreihe gibt mindestens ein seltenes Stück. Das Finale der Hauptgeschichte gewährt einmalig eine freie Wahl (Episch) über **J → Die achte Glocke → Königsgabe wählen**. Beide Enden und ältere abgeschlossene Spielstände sind berechtigt.

Automatische Beute erscheint kurz über dem Chat. Epische, legendäre und mythische Funde werden mit Figur und Herkunft in der ganzen Welt angekündigt. Handwerk, Handel und zurückgegebenes Gepäck lösen keinen solchen Hinweis aus.

## Bevorzugte Ausrüstung

| Kreatur | Bevorzugte Waffenarten und Plätze |
| --- | --- |
| Wildkeiler | Helm · Schulter · Streitaxt |
| Zottelbär | Oberkörper · Streitkolben · Hose |
| Scherenkrabbe | Schild · Armschutz · Halsschutz |
| Dornskorpion | Rapier · Ring · Armschutz |
| Moorunke | Umhang · Zauberstab · Schuhe |
| Weidenwächter | Bogen · Zauberstab · Schild |
| Klippenharpyie | Bogen · Schulter · Schuhe |
| Korallenschlange | Rapier · Kette · Ring |
| Frosttroll | Streitkolben · Streitaxt · Schulter |
| Aschenschleim | Hose · Schuhe · Umhang |
| Truhenbeißer | Ring · Kette · Armbrust |
| Kristallkäfer | Oberkörper · Schild · Helm |
| Eiswyvern | Helm · Oberkörper · Halsschutz · Hose |
| Riffhai | Streitaxt · Klinge · Armschutz |
| Seeschlange | Zauberstab · Kette · Umhang |
| Moorkrokodil | Oberkörper · Schild · Schuhe |
| Kristallkoloss | Oberkörper · Helm · Streitkolben · Schild |
| Astralweber | Zauberstab · Kette · Ring · Umhang |
| Schattenritter | Klinge · Oberkörper · Helm · Schild |
| Dunkelelfen-Späher | Bogen · Armbrust · Schuhe |
| Dunkelelfen-Klinge | Rapier · Klinge · Armschutz |
| Dunkelelfen-Magierin | Zauberstab · Ring · Umhang |
| Aschenkultist | Zauberstab · Kette · Halsschutz |
| Frostmammut | Streitkolben · Oberkörper · Helm · Schulter |
| Moorhydra | Streitaxt · Umhang · Hose · Kette |
| Steppenmantikor | Bogen · Rapier · Schuhe · Armschutz |
| Obsidiankoloss | Schild · Oberkörper · Streitkolben · Halsschutz |
| Erzlich | Zauberstab · Ring · Kette · Umhang |
| Glutdrache | Zauberstab · Kette · Umhang |
| Orkkrieger | Klinge · Streitaxt · Schild |
| Orkhäuptling | Streitaxt · Streitkolben · Oberkörper · Helm |
| Waldwolf | Schuhe · Armschutz · Bogen |
| Lindwurm | Rapier · Ring · Kette |
| Glutspinne | Armbrust · Armschutz · Hose |
| Knochenknecht | Klinge · Schild · Halsschutz |
| Nebelgeist | Zauberstab · Umhang · Kette |
| Frostflatterer | Armbrust · Umhang · Schuhe |
| Eisengolem | Oberkörper · Schild · Streitkolben |
| Kronenwächter | Helm · Oberkörper · Halsschutz · Hose |

Nach 60 Sekunden ohne Treffer erholt sich ein Weltboss, solange er kein Ziel hat. Das grüne Kreuz zeigt die Heilung von 0,5 % des maximalen Lebens pro Sekunde an. Ein neuer Treffer startet die Wartezeit von vorn.

Bei Weltbossen richtet sich die Hälfte der seltenen bis legendären Funde nach deiner im Kampf genutzten Hauptwaffe. Jede der drei Arten hat dieselbe Chance. Magie bietet Stab, Umhang oder Amulett. Fernkampf bietet die verwendete Waffe, Ring oder Armschienen. Nahkampf bietet die verwendete Waffe, Schild oder Brustschutz. Bei Fäusten ersetzt ein Ring die Waffe. Für die andere Hälfte und Kämpfe ohne erkennbare Hauptwaffe gilt die normale Auswahl nach Kreatur.

Bei der normalen Auswahl nach Kreatur für ungewöhnliche bis legendäre Ausrüstung wählt der Server zu 60 % aus der passenden Zeile, sonst gleichverteilt aus allen 18 Arten. Für die Wahrscheinlichkeit eines bestimmten Stücks multiplizierst du die Chance seiner Güte mit dem Anteil seiner Art. Beim Eiswyvern in der höchsten Gefahrenstufe beträgt die Chance auf einen Frostwacht-Helm rund 0,344 % pro Sieg (2 % × (0,60 / 4 + 0,40 / 18)).

## Mythische Siegelringe

| Weltboss | Art | Ring | Zusätzliche Wirkung |
| --- | --- | --- | --- |
| Rauchnarbe | Glutdrache | Glutsiegel | +4 Mana je Mondtrank |
| Der Eisenschmied | Eisengolem | Eisenpuls | +0,4 Ausdauer pro Sekunde bei Erholung |
| Der Torbrecher | Frosttroll | Torbrechers Eid | +6 Ausdauer je Ausdauertrank |
| Nachtzahn | Lindwurm | Nachthauch | +0,25 Mana pro Sekunde bei Erholung |
| Grimmfaust | Orkhäuptling | Blutschwur | +5 Leben je Heiltrank |
| Frostklaue | Eiswyvern | Winterstern | +2 Leben je Gruppenheilung und Ziel |
| Graurücken | Zottelbär | Herz des Nordens | +0,25 Leben pro Sekunde in Ruhe |
| Der Wurzelkönig | Weidenwächter | Wurzelbund | +3 Leben bei direkter Einzelheilung |

Nur der genannte Weltboss kann den jeweiligen Ring fallen lassen. Bei Taron in Goldhain kannst du jeden Ring gezielt für 100 Bossmarken wählen. Ein Ring benötigt Magieresistenz 85, erhöht den Waffenschaden um 5 % und verleiht genau eine besondere Wirkung. Die Ringe gehören keinem Set an. Auf der Rangliste zählt ein Ring wie ein legendäres Stück.

## Reittiere

| Art | Gebiet | Zähmen ab | Reiten ab | Fährtenlesen ab | Futter | Tiere in freier Wildbahn | Tempo ohne Boni | Ausdauerverbrauch im Sprint |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Auenschecke | Obstwiesen | 10 | 0 | 0 | 6 × Sternkraut | 6 | 155 % | 100 % |
| Steppenfalbe | Steppe | 30 | 15 | 10 | 5 × Brot | 3 | 177 % | 100 % |
| Frostschimmel | Schneefelder | 55 | 35 | 25 | 2 × Feuerherz | 1 | 198 % | 100 % |
| Mondhorn | Wald | 60 | 40 | 55 | 18 × Sternkraut | 1 | 211 % | 75 % |
| Glutmähne | Steppe | 70 | 50 | 68 | 4 × Feuerherz | 1 | 221 % | 90 % |

**Himmelsdrache** · Um Mitternacht (Berliner Zeit) erhalten die führende Figur der Weltrangliste und die Figur mit der besten persönlichen Arena-Saisonwertung aus 1v1, 2v2 und 4v4 je eine Leihgabe für den Tag. KI und Admins sind ausgenommen. Ein Doppelsieg gibt einen Drachen für beide Erfolge. Dauerhafte Zuweisungen bleiben unabhängig davon erhalten. Wähle im Stall Aufsteigen. Die Sprungtaste wird zu Abheben. Du brauchst 2 Sekunden Ruhe auf freiem, trockenem Boden. Im Vorwärtsflug schaust du zum Steigen nach oben und zum Sinken nach unten. Beim Schweben kannst du dich frei umsehen. Hoch und Runter oder Bild auf und Bild ab steuern unabhängig vom Blick die Flughöhe bis 24 m. Flugtempo 17 m/s. Der Drache steigt vor Baumstämmen und Dächern bei Bedarf automatisch und kehrt danach auf die gewählte Höhe zurück. Die Dachform bestimmt die nötige Höhe. ↑ Dach kündigt den Überflug an. Landung gesperrt bezieht sich nur auf die Stelle direkt unter dir. Beim Sinken auf 65 cm über freiem, trockenem Boden landest du automatisch. Während des Fluges ist der Kampf gesperrt.

Im Moor ziehen Nebelbänke auf, im Norden schneit es und in der Kupfersteppe rollen Steppenläufer im Wind. Dichter Nebel begrenzt die Sicht am Tag auf 16 m. Auch Gegner und KI-Abenteurer sehen weniger. Der Pfeil zeigt, wohin der Wind weht. Mit Rückenwind näherst du dich unauffälliger. Bei Gegenwind entdecken dich Monster und Wachen früher.

**Skills → Tierfährte lesen** zeigt die Tierarten und nötigen Ränge. Die Tiere wechseln ihre Weide. Bei Erfolg führt der erste Hinweis zu einer älteren Spur. Gehe den Abdrücken nach und halte auf den letzten Metern selbst Ausschau. Mit Übung werden sie deutlicher und dichter. Du kannst jedes Tier auch ohne Fährte entdecken. Für die Begleiter Nebelschweif und Sternhirsch brauchst du zum Spurenlesen Rang 50 bzw. 60 und zum Zähmen Rang 60 bzw. 70. Der Nebelschweif verlangsamt bis zu drei Gegner für 3–4 Sekunden. Der Sternhirsch heilt je nach Stufe 10–20 Leben.

Unter Heim und Tiere wählst du für jedes gerufene Tier einen Modus. Defensiv schützt es dich bis 6 m, unterstützend folgt es deinem letzten Treffer bis 18 m. Friedlich greift es nie an. Die Pfote kennzeichnet seine Treffer. Jede Tierart hat eine eigene Spezialfähigkeit mit 10 Sekunden Wartezeit. [Alle neun Fähigkeiten und Kampfregeln](docs/BEGLEITER.md)

Nach einem Fehlschlag schonen dein Autoangriff und dein Begleiter das Tier zwölf Sekunden lang. Du kannst dich weiterhin manuell verteidigen. Andere Gegner bleiben Ziele für den automatischen Angriff.

Das erste Pferd setzt keine Reitpraxis voraus. Nähere dich mit dem Futter und wähle die Pfotentaste. Wähle dein Pferd unter **Heim & Tiere → Tiere** und steige danach mit **V** auf oder ab. **Umschalt** oder der äußere Rand des Steuerknüppels beschleunigt dich zu Fuß um 56 %, im Sattel um 32 %.

### Kampfvorrat auffüllen

Öffne **C → Kampfvorrat auffüllen**, wähle Schule und 10, 20 oder 30 Minuten. Prüfe Mengen, Ersatzpflanze und fehlende Zutaten. Die Empfehlung nutzt den bisherigen Verbrauch oder einen Startwert. Ein Ansatz dauert 0,6 Sekunden. Du siehst Bestand, Ziel, Fertigkeit und Übung. Bewegung, Kampf oder Abbruch beenden die Serie. Fertige Ansätze bleiben erhalten.

Die Zahl am Zauber oder an der Kunst zählt vollständige Anwendungen aus Beutel und Rucksack. Mana, Ausdauer und Abklingzeit gelten zusätzlich. Die vier neuen Alchemierezepte sind ab Rang 0 verfügbar. Vier Mengen stehen für die Ausbeute auf Rang 0 / 25 / 60 / 90, jeweils ab Freischaltung.

Champions teilen 363–1.182 Gold und ein gebundenes Versorgungspaket nach Beuteanteilen. Teilansprüche bleiben erhalten. Weltbosse teilen 4.063–6.563 Gold. Der gemeinsame Goldbetrag entspricht jeweils einem Viertel der maximalen Lebenspunkte, aufgerundet.

## Rezepte unter C

| Grundmenge | Herstellung | Fertigkeit | Rang ab | Material |
| --- | --- | --- | --- | --- |
| 1 | Heiltrank | Alchemie | 0 | 2 × Sternkraut |
| 1 | Stahlklinge | Schmiedekunst | 0 | 4 × Eisenerz, 2 × Holz |
| 1 | Kettenhemd | Schmiedekunst | 0 | 6 × Eisenerz |
| 1 | Bausatz | Schreinerei | 0 | 8 × Holz, 2 × Eisenerz |
| 1 | Landbrot | Kochen | 0 | 2 × Getreide |
| 1 | Braten | Kochen | 0 | 1 × Rohfleisch, 1 × Sternkraut |
| 1 | Brot | Kochen | 0 | 1 × Forelle, 1 × Sternkraut |
| 1 | Hirtenflöte | Schreinerei | 0 | 2 × Holz, 1 × Glutharz |
| 1 | Reiselaute | Schreinerei | 0 | 4 × Holz, 2 × Glutharz, 1 × Eisenerz |
| 2 | Fackel | Feinmechanik | 0 | 1 × Holz, 1 × Glutharz |
| 1 | Streitaxt | Schmiedekunst | 0 | 5 × Eisenerz, 3 × Holz |
| 1 | Armbrust | Bogenbau | 0 | 3 × Eisenerz, 4 × Holz, 1 × Glutharz |
| 1 | Eschenstab | Inschriftenkunde | 0 | 3 × Holz, 1 × Mondsplitter, 1 × Sternkraut |
| 1 | Bogen | Bogenbau | 0 | 4 × Holz, 2 × Glutharz |
| 12 / 15 / 15 / 20 | Pfeil | Bogenbau | 0 | 1 × Holz, 1 × Eisenerz |
| 1 | Rapier | Schmiedekunst | 0 | 5 × Eisenerz, 1 × Holz |
| 1 | Streitkolben | Schmiedekunst | 0 | 5 × Eisenerz, 3 × Holz |
| 1 | Rundschild | Schmiedekunst | 0 | 3 × Holz, 2 × Eisenerz |
| 2 | Dietrich | Feinmechanik | 0 | 1 × Eisenerz |
| 2 | Verband | Schneiderei | 0 | 2 × Sternkraut |
| 1 | Pergament | Inschriftenkunde | 0 | 1 × Holz, 1 × Sternkraut |
| 1 | Reiserune | Inschriftenkunde | 25 | 3 × Mondsplitter, 2 × Sternkraut, 2 × Glutharz |
| 1 | Bartaxt | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Spalter | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Donnerbeil | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Stahlarmbrust | Bogenbau | 10 | 6 × Holz, 2 × Glutharz, 2 × Mondsplitter |
| 1 | Turmwache | Bogenbau | 30 | 8 × Holz, 4 × Glutharz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Schattensporn | Bogenbau | 60 | 10 × Holz, 6 × Glutharz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Runenstab | Inschriftenkunde | 10 | 6 × Holz, 2 × Glutharz, 2 × Mondsplitter |
| 1 | Sternenast | Inschriftenkunde | 30 | 8 × Holz, 4 × Glutharz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Stab der Gezeiten | Inschriftenkunde | 60 | 10 × Holz, 6 × Glutharz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Wachschwert | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Falkenschneide | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Mondstahl | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Eibenbogen | Bogenbau | 10 | 6 × Holz, 2 × Glutharz, 2 × Mondsplitter |
| 1 | Regenläufer | Bogenbau | 30 | 8 × Holz, 4 × Glutharz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Sternensehne | Bogenbau | 60 | 10 × Holz, 6 × Glutharz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Silberdegen | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Dorn von Goldhain | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Nebelnadel | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Eisenhammer | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Sturmkolben | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Basaltstern | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Schuppenpanzer | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Frostwacht-Harnisch | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Gewand der Asche | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Eichenwehr | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Flutschild | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Spiegelwall | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Eisenkappe | Schmiedekunst | 0 | 3 × Eisenerz, 1 × Holz |
| 1 | Helm der Wache | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Frostwacht-Helm | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Aschenvisier | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Lederhose | Schneiderei | 0 | 3 × Sternkraut, 2 × Glutharz |
| 1 | Schuppenhose | Schneiderei | 10 | 6 × Sternkraut, 2 × Glutharz, 2 × Mondsplitter |
| 1 | Frostwacht-Beinlinge | Schneiderei | 30 | 8 × Sternkraut, 4 × Glutharz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Aschenbeinschutz | Schneiderei | 60 | 10 × Sternkraut, 6 × Glutharz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Reisestiefel | Schneiderei | 0 | 3 × Sternkraut, 2 × Glutharz |
| 1 | Jägerstiefel | Schneiderei | 10 | 6 × Sternkraut, 2 × Glutharz, 2 × Mondsplitter |
| 1 | Stiefel der Klippen | Schneiderei | 30 | 8 × Sternkraut, 4 × Glutharz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Stiefel des Sturms | Schneiderei | 60 | 10 × Sternkraut, 6 × Glutharz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Lederkoller | Schmiedekunst | 0 | 3 × Eisenerz, 1 × Holz |
| 1 | Jägerschultern | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Klippenplatten | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Sturmschultern | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Lederkragen | Schmiedekunst | 0 | 3 × Eisenerz, 1 × Holz |
| 1 | Ringkragen | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Frostwacht-Kragen | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Kehlwehr der Asche | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Wollumhang | Schneiderei | 0 | 3 × Sternkraut, 2 × Glutharz |
| 1 | Nebelumhang | Schneiderei | 10 | 6 × Sternkraut, 2 × Glutharz, 2 × Mondsplitter |
| 1 | Gezeitenmantel | Schneiderei | 30 | 8 × Sternkraut, 4 × Glutharz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Mantel der Nacht | Schneiderei | 60 | 10 × Sternkraut, 6 × Glutharz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Kupferring | Feinmechanik | 0 | 2 × Eisenerz, 3 × Mondsplitter |
| 1 | Jagdring | Feinmechanik | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Klippenring | Feinmechanik | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Sturmring | Feinmechanik | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Bernsteinkette | Feinmechanik | 0 | 2 × Eisenerz, 3 × Mondsplitter |
| 1 | Nebelkette | Feinmechanik | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Gezeitenkette | Feinmechanik | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Kette der Nacht | Feinmechanik | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 1 | Armschienen | Schmiedekunst | 0 | 3 × Eisenerz, 1 × Holz |
| 1 | Jägerschienen | Schmiedekunst | 10 | 6 × Eisenerz, 2 × Holz, 2 × Mondsplitter |
| 1 | Klippenschienen | Schmiedekunst | 30 | 8 × Eisenerz, 4 × Holz, 4 × Mondsplitter, 1 × Feuerherz |
| 1 | Sturmschienen | Schmiedekunst | 60 | 10 × Eisenerz, 6 × Holz, 6 × Mondsplitter, 2 × Feuerherz, 2 × Wächterkern |
| 5 / 6 / 7 / 8 | Glutsalz | Alchemie | 0 | 1 × Glutharz, 1 × Silbernessel |
| 8 / 10 / 12 / 14 | Sturmsalz | Alchemie | 0 | 1 × Mondsplitter, 1 × Blutwurz |
| 12 / 15 / 18 / 21 | Frostsalz | Alchemie | 0 | 1 × Flusstau, 1 × Glockentau |
| 5 / 6 / 7 / 8 | Lebensessenz | Alchemie | 0 | 1 × Sternkraut, 1 × Glockentau |
| 1 | Mondtrank | Alchemie | 0 | 1 × Silbernessel, 1 × Flusstau |
| 1 | Ausdauertrank | Alchemie | 0 | 1 × Sonnenblatt, 1 × Sternkraut |
| 1 | Windtrank | Alchemie | 5 | 2 × Glockentau, 1 × Silbernessel |
| 1 | Steinhaut | Alchemie | 10 | 1 × Totenmoos, 1 × Blutwurz, 1 × Eisenerz |
| 1 | Bärenkraft | Alchemie | 15 | 1 × Blutwurz, 1 × Glutdistel, 1 × Glutharz |
| 1 | Lebensquell | Alchemie | 20 | 1 × Frostlilie, 1 × Salzrose, 1 × Flusstau |
| 1 | Sternenelixier | Alchemie | 30 | 1 × Nachtlotus, 1 × Glockentau, 2 × Mondsplitter |
| 4 / 5 / 6 / 7 | Waffenöl | Alchemie | 0 | 1 × Glutharz, 1 × Eisenerz |
| 4 / 5 / 6 / 7 | Lederwickel | Schneiderei | 0 | 1 × Leder, 1 × Sternkraut |
| 4 / 4 / 4 / 5 | Blutessenz | Alchemie | 20 | 1 × Blutwurz, 1 × Sternkraut |
| 4 / 5 / 6 / 7 | Kraftsalbe | Alchemie | 0 | 1 × Silbernessel, 1 × Sternkraut |
| 4 / 4 / 5 / 6 | Kampfpulver | Alchemie | 15 | 1 × Silbernessel, 1 × Eisenerz |
| 4 / 4 / 4 / 5 | Runenstahl | Schmiedekunst | 40 | 1 × Mondsplitter, 1 × Eisenerz |
| 4 / 5 / 6 / 7 | Brandspitze | Bogenbau | 0 | 1 × Glutharz, 2 × Eisenerz |
| 4 / 4 / 5 / 6 | Giftessenz | Alchemie | 10 | 1 × Blutwurz, 1 × Silbernessel |
| 4 / 4 / 4 / 5 | Schattenpulver | Alchemie | 25 | 1 × Nachtlotus, 1 × Salzrose |
| 4 / 5 / 6 / 7 | Jagdschnur | Schneiderei | 0 | 1 × Leder, 1 × Silbernessel |
| 4 / 4 / 4 / 5 | Meisterspitze | Bogenbau | 20 | 1 × Mondsplitter, 1 × Eisenerz |

## Städte

| Ort | Art | X | Z | Geschützter Kern | Weitere Viertel |
| --- | --- | --- | --- | --- | --- |
| Lichtfurt | Marktflecken | 0 | 0 | 21 m | Brückenviertel, Mühlenweg |
| Frostwacht | Bergdorf | -64 | -263 | 25 m | Erzmarkt, Eisgärten |
| Dornhafen | Hafenstadt | 229 | 86 | 31 m | Segelmacher, Salzhöfe |
| Goldhain | Königsstadt | -122 | 212 | 40 m | Kronenfeld, Honigmarkt, Rosentor |
| Falkenfels | Dorf | -253 | -70 | 18 m | Falkenhorst, Passmarkt |
| Weidenbrück | Holzfällerdorf | -492 | -44 | 32 m | – |
| Hochquell | Passdorf | -315 | -508 | 29 m | – |

## Plätze und Marktstände

| Ort | Marktplatz | Marktstand | Rathausplatz |
| --- | --- | --- | --- |
| Lichtfurt | 0,0 / 0,0 | 5,6 / -4,5 | -10,0 / 12,0 |
| Frostwacht | -64,0 / -263,0 | -58,0 / -258,0 | -79,0 / -257,0 |
| Dornhafen | 229,0 / 86,0 | 236,0 / 82,0 | 241,0 / 101,0 |
| Goldhain | -122,0 / 212,0 | -128,0 / 208,0 | -119,0 / 232,0 |
| Falkenfels | -253,0 / -70,0 | -260,5 / -69,9 | -253,0 / -81,0 |
| Weidenbrück | -492,0 / -44,0 | -498,0 / -48,0 | -511,0 / -36,0 |
| Hochquell | -315,0 / -508,0 | -319,0 / -513,0 | -303,0 / -514,0 |

Auf der Karte (**M** oder Minikarte antippen) erkennst du Gassen an den hellen Wegen zwischen den Dächern. Dunkle Steinlinien mit hellem Kern zeigen die Stadtmauer. Die Lücken zwischen den Pfeilern sind offen. Schmale braune Linien markieren Gartenzäune. Zoome in der 3D-Ansicht für die Gartentore näher heran.

## Stadttore in Lichtfurt

| Seite | Kutschentor bei X / Z | Fußpforten bei X / Z |
| --- | --- | --- |
| Norden | -0,8 / -17,5 | -28,0 / -17,5 · 46,7 / -28,4 |
| Osten | 65,5 / 16,5 | 65,5 / -12,0 · 65,5 / 6,9 |
| Süden | -3,0 / 26,0 | -30,0 / 26,0 |
| Westen | -56,0 / -0,7 | -56,0 / -9,0 · -56,0 / 19,0 |

Die roten Zielpunkte auf der Karte markieren die Übungsbahnen. Vom Markt durch das breite Nordtor und dann links kommst du zu Garrik. Hinter seiner Übungsbahn führt der Weg weiter nach Norden zu Elara. Am Südtor führt die Straße westlich am Eingang der Aschengruft vorbei.

## Übungsplätze vor dem Nordtor

| Unterricht | Lehrkraft bei X / Z | Ziel bei X / Z | Bahnlänge |
| --- | --- | --- | --- |
| Waffenmeister | Garrik · -13,0 / -22,0 | Übungspuppe · -18,0 / -26,0 | 12 m |
| Waldläuferin | Elara · -18,5 / -54,0 | Zielscheibe · -14,5 / -65,0 | 30 m |

## Rathäuser und Ortsaufträge

| Ort | Rathaus bei X / Z | Am Ratstisch | Erster Auftrag | Zweiter Auftrag |
| --- | --- | --- | --- | --- |
| Lichtfurt | -10,0 / 19,0 | Adelheid | Das erste Brot | Ein Dach über dem Ofen |
| Frostwacht | -86,0 / -257,0 | Torben | Sprödes Eisen | Die nächste Frostnacht |
| Dornhafen | 248,0 / 101,0 | Jette | Die Flutmarke | Suppe für die Lotsen |
| Goldhain | -119,0 / 239,0 | Eckart | Die stumme Krone | Ein Siegel für den Rat |
| Falkenfels | -253,0 / -88,0 | Ragna | Der letzte Wagen | Haken für den Steig |
| Weidenbrück | -511,0 / -29,0 | Wilm | Mehlstaub im Sägemehl | Für die Holzflößer |
| Hochquell | -296,0 / -514,0 | Selma | Die kalte Quelle | Wundverband für den Pass |

Mit **E** oder per Antippen eintreten. Nimm den Auftrag am Ratstisch an. Gehe draußen in der angegebenen Reihenfolge an die markierten Ziele heran. Das Auftragsbuch zeigt, was noch fehlt. Bring die geforderten Waren zur Abgabe ins selbe Rathaus mit. Jeder Ortsauftrag bringt einmalig Gold und 3 Karma.

## Poststellen und Häfen

| Haltestelle | Schalter bei X / Z | Direkte Ziele |
| --- | --- | --- |
| Post · Lichtfurt | -10,0 / -11,2 | Frostwacht, Dornhafen, Goldhain, Falkenfels |
| Post · Frostwacht | -74,0 / -275,0 | Lichtfurt, Hochquell |
| Post · Dornhafen | 219,0 / 75,0 | Lichtfurt, Goldhain |
| Post · Goldhain | -144,0 / 233,0 | Lichtfurt, Dornhafen, Falkenfels |
| Post · Falkenfels | -265,0 / -80,0 | Lichtfurt, Goldhain, Weidenbrück |
| Post · Weidenbrück | -489,0 / -20,0 | Falkenfels, Hochquell |
| Post · Hochquell | -298,0 / -494,0 | Weidenbrück, Frostwacht |
| Hafen · Dornhafen | 241,0 / 122,0 | Eisbucht, Südkap |
| Hafen · Eisbucht | 242,0 / -203,0 | Nordlicht, Dornhafen |
| Hafen · Südkap | 291,0 / 237,0 | Dornhafen |
| Hafen · Nordlicht | 285,0 / -483,0 | Eisbucht |

## Reisezeiten in beiden Richtungen

| Linie | Zwischen | Und | Fahrpreis | Dauer | Takt |
| --- | --- | --- | --- | --- | --- |
| Postkutsche | Lichtfurt | Frostwacht | 5 Gold | 31 s | 72 s |
| Postkutsche | Lichtfurt | Dornhafen | 4 Gold | 28 s | 72 s |
| Postkutsche | Lichtfurt | Goldhain | 4 Gold | 30 s | 72 s |
| Postkutsche | Lichtfurt | Falkenfels | 4 Gold | 28 s | 72 s |
| Postkutsche | Dornhafen | Goldhain | 6 Gold | 44 s | 72 s |
| Postkutsche | Goldhain | Falkenfels | 5 Gold | 34 s | 72 s |
| Postkutsche | Falkenfels | Weidenbrück | 4 Gold | 27 s | 72 s |
| Postkutsche | Weidenbrück | Hochquell | 8 Gold | 56 s | 72 s |
| Postkutsche | Frostwacht | Hochquell | 7 Gold | 50 s | 72 s |
| Küstensegler | Eisbucht | Nordlicht | 7 Gold | 34 s | 96 s |
| Küstensegler | Dornhafen | Eisbucht | 7 Gold | 35 s | 96 s |
| Küstensegler | Dornhafen | Südkap | 4 Gold | 20 s | 96 s |

Am Schalter zeigt die Linienkarte deinen Standort in Türkis. Tippe auf ein direktes Ziel oder eine Zeile im Fahrplan. Die Strecke leuchtet golden. Prüfe Richtung, Länge, Fahrzeit, Preis und die verbleibende Zeit. Erst **Einsteigen** bucht die Fahrt. Deine Erkundungskarte bleibt beim Vergleichen unverändert. Der Einstieg ist in den letzten 24 Sekunden vor der Kutschfahrt oder 32 Sekunden vor der Schiffsreise möglich. Die Fahrtdauer zählt ab Abfahrt.

## Geschäfte in den Orten

| Ort | Bäckerei | Fischhandel | Schmiede | Wirtshaus |
| --- | --- | --- | --- | --- |
| Lichtfurt | 4,9 / -11,9 | -50,4 / 12,0 | 29,0 / -23,5 | -13,1 / 6,6 |
| Frostwacht | -59,0 / -283,0 | -80,0 / -285,0 | -79,0 / -243,0 | -46,0 / -269,0 |
| Dornhafen | 229,0 / 74,0 | 206,0 / 44,0 | 241,0 / 112,0 | 214,0 / 111,0 |
| Goldhain | -120,0 / 189,0 | -88,0 / 248,0 | -167,0 / 192,0 | -106,0 / 246,0 |
| Falkenfels | -241,0 / -59,0 | -293,0 / -45,0 | -242,0 / -82,0 | -262,0 / -55,0 |
| Weidenbrück | -503,0 / -62,0 | -483,0 / -69,0 | -493,0 / -70,0 | -469,0 / -52,0 |
| Hochquell | -339,0 / -501,0 | -316,0 / -488,0 | -346,0 / -511,0 | -336,0 / -520,0 |

## Sortiment der Fachgeschäfte

| Geschäft | Ankauf und Verkauf |
| --- | --- |
| Bäckerei | Brot |
| Fischhandel | Forelle |
| Schmiede | Stahlklinge, Streitaxt, Rapier, Streitkolben, Rundschild, Kettenhemd, Eisenerz |
| Apotheke | Sternkraut, Heiltrank, Flusstau, Verband |
| Zimmerei | Holz, Glutharz, Bogen, Pfeil, Armbrust |
| Edelsteinschleiferei | Feuerherz, Mondsplitter, Eschenstab, Reiserune |

## Gesprächspartner

| Stadt | Am Stadtplatz | Am Markt |
| --- | --- | --- |
| Lichtfurt | Mira · Müllerin, Tilda · Archivarin, Alrik · Zaubermeister | Hanne · Kornhändlerin |
| Frostwacht | Jorik · Torwächter, Arvo · Glockengießer | Oda · Erzhändlerin |
| Dornhafen | Nele · Leuchtfeuerhüterin, Senn · Fährmann | Tamo · Schiffsausrüster |
| Goldhain | Ida · Kräuterkundige, Lene · Papiermacherin | Pera · Gewürzhändlerin |
| Falkenfels | Brann · Schlosser, Kuno · Bote | Vale · Pfandleiher |
| Weidenbrück | Silja · Brückenbauerin | Ilka · Holzhändlerin |
| Hochquell | Levin · Quellhüter | Bent · Salzhändler |

Im Kronensaal von Schloss Abendrot im Nordwesten von Goldhain findest du König Aldren (König von Eichenwacht), Siva (Hofarchivarin), Ruen (Hauptmann der Wache). **E** öffnet das Kapitel und den Zugang zum freien Gespräch.

Wähle in der Nähe mit E oder am Stand „Mit … reden“. Freie Nachrichten und bis zu sechs Gesprächsrunden gehen mit Spielkontext an den KI-Dienst. Bei Alrik gehören der Magierang und die bekannten Sprüche dazu. Bitte gib keine privaten Daten ein. Über „Verlauf löschen“ entfernst du die Erinnerung für diese Figur und Person aus der aktuellen Welt.

## Die achte Glocke

| Kapitel | Nächstes Ziel | Material | Belohnung |
| --- | --- | --- | --- |
| 1 · Der versiegelte Brief | Betritt Schloss Abendrot im Nordwesten von Goldhain und sprich mit König Aldren. | – | 3 × Reiserune |
| 2 · Das achte Blatt | Frage Siva auf der Westseite des Kronensaals nach dem Siegel des Fährbundes. | – | – |
| 3 · Was das Rad bewahrt | Untersuche das Mühlrad westlich von Lichtfurt. | – | 45 × Gold |
| 4 · Licht für die Verlorenen | Bring die Bleiplatte zum Leuchtturm von Dornhafen. Entzünde das Signal mit zwei Glutharz. | 2 × Glutharz | 2 × Reiserune |
| 5 · Das stumme Geläut | Untersuche die Kerben am Frosttor in Frostwacht. | – | 5 × Mondsplitter |
| 6 · Der Preis der Rettung | Stelle Hauptmann Ruen im Schloss zur Rede. Bring sechs Eisenerz für eine Gussform mit. | 6 × Eisenerz | 3 × Heiltrank |
| 7 · Unter der Asche | Betritt die Aschengruft südlich von Lichtfurt. Besiege dort drei Feinde und aktiviere beide Siegel auf Ebene 1. Schließe vor Ort über J ab. | – | 1 × Wächterkern, 100 × Gold |
| 8 · Das verschwundene Kind | Zeige Siva im Schloss die acht Vögel. | – | – |
| 9 · Ein Fleck aus Mehl | Suche Lene in Goldhain. Zeige ihr den Abdruck der Vögel. | – | – |
| 10 · Das neunte Brot | Betritt die Bäckerei von Goldhain und sieh im Backbuch nach. | – | 3 × Brot |
| 11 · Eine Hand am Steuer | Frag Siva nach der Steuerfrau. | – | – |
| 12 · Eine verkehrte Meile | Lies den Wegweiser nördlich von Schloss Abendrot am Rosentor. | – | 35 × Gold |
| 13 · Der rote Ärmel | Finde Kuno in Falkenfels. | – | 2 × Heiltrank |
| 14 · Post im Wolfsbau | Vertreibe drei Waldwölfe im Rudel östlich von Falkenfels. | – | 65 × Gold, 3 × Verband |
| 15 · Eine Naht aus Kupfer | Bring Brann in Falkenfels zwei Eisenerz für seine feine Zange. | 2 × Eisenerz | 2 × Dietrich |
| 16 · Eine Melodie im Wind | Untersuche den Fundort „Die singende Esche“ und öffne die Hauptgeschichte. | – | – |
| 17 · Pferde ohne Reiter | Betritt die Poststation von Weidenbrück und vergleiche die Fahrpläne. | – | 3 × Heiltrank |
| 18 · Wurzeln über den Speichen | Bezwinge zwei Weidenwächter vor der versunkenen Kapelle im Westen. | – | 90 × Gold, 4 × Holz |
| 19 · Ein Gesicht für die Toten | Untersuche den Fundort „Versunkene Kapelle“ und öffne die Hauptgeschichte. | – | – |
| 20 · Die Wahl am Herd | Betritt das Wirtshaus „Zum Schilfboot“ in Weidenbrück. Wärme den Brief am Feuer. | – | – |
| 21 · Zwei Boten | Entscheide dich am Herd in Weidenbrück für eine der beiden Spuren. | – | 2 × Fackel |
| 22 A · Das Floß ohne Namen | Untersuche den Fundort „Haus der Flößer“ und öffne die Hauptgeschichte. | – | – |
| 22 B · Die neunte Lampe | Untersuche den Fundort „Furt der Laternen“ und öffne die Hauptgeschichte. | – | – |
| 23 A · Asche auf dem Floß | Besiege zwei Bären beim Haus der Flößer im Nordwesten. | – | 95 × Gold |
| 23 B · Das Licht im Schlamm | Besiege zwei Moorunken nordöstlich des Steinkreises. | – | 95 × Gold |
| 24 A · Was die Säge freilegt | Betritt die Zimmerei von Weidenbrück mit drei Holz zum Einspannen der Rolle. | 3 × Holz | 2 × Reiserune |
| 24 B · Ein Zoll für die Heimkehr | Untersuche den Fundort „Schwarzer Deich“ und öffne die Hauptgeschichte. | – | 2 × Reiserune |
| 25 · Ein Schatten zu viel | Untersuche den Fundort „Steinkreis“ und öffne die Hauptgeschichte. | – | – |
| 26 · Der Klang der Tiefe | Lege den Brief in das Wasserrad der Goldmühle östlich des Schlosses. | – | – |
| 27 · Die letzte Zeugin | Sieh am Sonnenhof nordöstlich von Goldhain nach. Bring zwei Brote für die Erntehelfer. | 2 × Brot | 90 × Gold |
| 28 · Zwei Klöppel | Durchsuche den Wachtturm an der Südwacht westlich des Südkaps. | – | – |
| 29 · Ein Schiff aus Salz | Betritt das Hafenamt am Südkap. | – | 45 × Gold |
| 30 · Der verschlossene Reusenweg | Beseitige drei Scherenkrabben südöstlich der Salzhöfe von Dornhafen. | – | 90 × Gold, 2 × Forelle |
| 31 · Ein Handel unter dem Tresen | Betritt den Fischhandel im Norden Dornhafens und bring zwei Fische. | 2 × Forelle | 5 × Verband |
| 32 · Eine Beerdigung ohne Leiche | Befrage Senn am Markt von Dornhafen. | – | – |
| 33 · Wovor das Licht warnt | Frag Nele in Dornhafen, wo Maera an Land ging. | – | 4 × Heiltrank |
| 34 · Keine Achse läuft umsonst | Untersuche den Fundort „Zöllnerstein“ und öffne die Hauptgeschichte. | – | – |
| 35 · Das Banner der Jäger | Bezwinge zwei Klippenharpyien nordwestlich von Dornhafen. | – | 120 × Gold, 2 × Reiserune |
| 36 · Das Rad der Sterne | Untersuche den Fundort „Sternwarte“ und öffne die Hauptgeschichte. | – | – |
| 37 · Eine Passagierin im Winter | Besuche das Hafenamt von Nordlicht. Von der Eisbucht fährt ein Schiff dorthin. | – | 2 × Fackel |
| 38 · Im Bauch des Riesen | Untersuche den Fundort „Walknochen“ und öffne die Hauptgeschichte. | – | 1 × Wächterkern |
| 39 · Die falsche Glocke | Bring den Klöppel zu Arvo in Frostwacht. Er braucht vier Eisenerz. | 4 × Eisenerz | 4 × Heiltrank |
| 40 · Die zweite Gussform | Steige in der Aschengruft ins Glutgewölbe hinab. Gewinne dort vier Kämpfe und aktiviere beide Siegel. | – | 160 × Gold, 1 × Wächterkern |
| 41 · Was ein Befehl verschweigt | Lass Tilda in Lichtfurt die Handschrift prüfen. | – | – |
| 42 · Unter den Krähen | Untersuche den Fundort „Krähenbrunnen“ und öffne die Hauptgeschichte. | – | – |
| 43 · Der Eid am Tor | Stelle Jorik in Frostwacht zur Rede. | – | 4 × Heiltrank |
| 44 · Feuer über dem Pass | Erlege zwei Lindwürmer nordwestlich von Frostwacht. | – | 160 × Gold, 2 × Feuerherz |
| 45 · Die Herberge im Spiegel | Untersuche den Fundort „Das gläserne Tor“ und öffne die Hauptgeschichte. | – | – |
| 46 · Eine Kette für zwei Hände | Betritt die Schmiede in Hochquell und bring drei Mondsplitter zum Löten. | 3 × Mondsplitter | 5 × Heiltrank |
| 47 · Die letzte Passwache | Schlage drei Frosttrolle am Pass nordwestlich von Hochquell. | – | 210 × Gold, 6 × Verband |
| 48 · Sieben Namen | Untersuche den Fundort „Die Glocke im Eis“ und öffne die Hauptgeschichte. | – | – |
| 49 · Die erste Kette | Betritt den Eisenschlund südlich von Frostwacht. Besiege drei Feinde auf Ebene eins und aktiviere beide Siegel. | – | 5 × Heiltrank, 140 × Gold |
| 50 · Der Preis eines Namens | Steige ins Kettenwerk. Besiege vier Feinde und aktiviere die drei Siegel. | – | 2 × Wächterkern, 6 × Heiltrank |
| 51 · Die neunte Stimme | Kämpfe dich bis ins Herz aus Eis vor. Besiege dort fünf Feinde und erwecke alle drei Siegel. | – | 320 × Gold, 2 × Wächterkern |
| 52 · Ein Platz an der Tafel | Berichte Ruen im Schloss von Maeras Befreiung. | – | – |
| 53 · Bis neun | Gib Siva das neunte Blatt und den Ring der Königin. | – | 5 × Reiserune |
| 54 · Zwei Hände, eine Krone | Entscheide bei König Aldren über das Schicksal des Siegels. | – | 500 × Gold, 5 × Reiserune, 2 × Wächterkern und Kronenornat mit Titel |

Die Einladung des Königs liegt automatisch bereit. In Lichtfurt führt die goldene Raute zur Post. Eine Freifahrt bringt dich nach Goldhain. Gehe zum Schloss im Nordwesten und im Saal zu Aldren. Die goldene Weganzeige öffnet das Kapitel, J das Auftragsbuch. Die Buchstaben A und B stehen für alternative Wege. Die vier kürzeren Auftragsreihen sind freiwillig.

Die Jagd zählt nur während des aktiven Kapitels. Bleibe mit dem richtigen Gegner im goldenen Kreis. Teammitglieder können dir bis 18 m Entfernung helfen. Bestätige den Abschluss im Jagdgebiet oder auf der jeweiligen Dungeon-Ebene. Läden musst du betreten.

## Schneidereien

| Laden | X / Z | Kleidung und Preis |
| --- | --- | --- |
| Nadel & Faden | 10 / 5 | Wanderwams · 25 Gold, Waldläufermantel · 90 Gold, Seidenrobe · 165 Gold |
| Zur Seidengilde | 234 / 76 | Wanderwams · 25 Gold, Seidenrobe · 165 Gold, Seegewand · 110 Gold |
| Goldene Spule | -129 / 201 | Waldläufermantel · 90 Gold, Festkleid · 210 Gold, Goldbrokat · 320 Gold |

## Hausbau

| Plan | Betten | Ränge | Gesamtkosten |
| --- | --- | --- | --- |
| Waldhütte | 1 | Schreinerei 70, Holzfällen 50, Schmiedekunst 45 | 12 × Bausatz, 220 × Holz, 95 × Eisenerz, 900 × Gold, 2 × Wächterkern |
| Landhaus | 3 | Schreinerei 82, Holzfällen 62, Schmiedekunst 55 | 24 × Bausatz, 420 × Holz, 180 × Eisenerz, 2100 × Gold, 5 × Wächterkern |
| Gutshaus | 5 | Schreinerei 95, Holzfällen 75, Schmiedekunst 70 | 42 × Bausatz, 800 × Holz, 340 × Eisenerz, 4500 × Gold, 10 × Wächterkern |

Jede Figur darf höchstens 2 Häuser besitzen und eigene Häuser mit leerer Truhe wieder entfernen. Der Zustand wird in Prozent angezeigt und sinkt unbesucht langsam um 25 % pro Woche.

## Private Boote

| Boot | Plätze | Tempo | Sprint | Haltbarkeit | Ränge | Material |
| --- | --- | --- | --- | --- | --- | --- |
| Segelkahn | 1 (Solo) | 6,4 m/s | 7,6 m/s | 100 | Schreinerei 20, Holzfällen 15 | 45 × Holz, 10 × Eisenerz, 120 × Gold |
| Flussjacht | 3 (Team) | 7,6 m/s | 9 m/s | 160 | Schreinerei 45, Holzfällen 35, Schmiedekunst 25 | 4 × Bausatz, 110 × Holz, 35 × Eisenerz, 420 × Gold |
| Hochseesegler | 5 (Team) | 8,8 m/s | 10,4 m/s | 240 | Schreinerei 70, Holzfällen 55, Schmiedekunst 45 | 10 × Bausatz, 220 × Holz, 75 × Eisenerz, 1100 × Gold, 1 × Wächterkern |

Unter **Heim & Tiere → Boote** kannst du Boote bauen und verwalten. Brücken öffnen sich bei der Anfahrt und schließen sich nach der Durchfahrt automatisch. Jede Figur darf höchstens 2 Boote besitzen, Segel in 8 Farben und 6 Mustern gestalten, Schäden mit Holz reparieren und Boote wieder entfernen. Ungenutzte Boote verrotten langsam um 10 % pro Woche und können nicht angegriffen werden. Vom Boot aus sind nur Fernkampf und Magie erlaubt. Feuerangriffe können ein bemanntes Boot entzünden; mit **E** oder Frostzaubern wird das Feuer gelöscht.

## Einrichtung

| Möbel | Verbrauch je Stück |
| --- | --- |
| Steinofen | 18 × Holz, 36 × Eisenerz, 8 × Mondsplitter |
| Bett | 26 × Holz, 10 × Sternkraut, 6 × Silbernessel |
| Esstisch mit Stühlen | 20 × Holz, 4 × Eisenerz |
| Gewebter Teppich | 12 × Silbernessel, 4 × Salzrose |
| Bücherregal | 15 × Holz, 70 × Gold |
| Blumenkübel | 6 × Holz, 3 × Sonnenblatt, 2 × Salzrose |

Über H verwaltest du Berechtigungen und Einrichtung. Unter „Möbel verschieben“ ziehst du einzelne Möbel mit Maus oder Finger an einen neuen Platz. „Drehen“ ändert die Ausrichtung um 90 Grad. Eine Erweiterung verbraucht nur die Differenz der Baukosten. Pro sieben Tagen ohne Besuch verfällt das Haus um eine Stufe. Die vierte sperrt den Zutritt. Die Reparatur einer Stufe am Haus kostet 32 Holz und 12 Eisenerz.

## Gilden unter F3

| Rangnummer | Rang | Zusätzliche Rechte |
| --- | --- | --- |
| 1 | Mitglied | Gildenchat, Hauszugang, Einzelheilung, Gepäckrettung und gegenseitiger PvP-Schutz |
| 2 | Herold | Anschlagbrett pflegen und Gildenhaus reparieren |
| 3 | Vogt | Einladen, über Bewerbungen entscheiden und Gildenaufträge starten |
| 4 | Gildenmeister | Aufträge abbrechen, Ränge vergeben, ausschließen, Stein versetzen, Leitung übertragen, Gilde auflösen |

Mitglieder haben über den Gildenstein automatisch Zutritt zum Gildenhaus. Für andere Privathäuser brauchen Gäste eine eigene Berechtigung, etwa einen Ersatzschlüssel. Bitte einen KI-Abenteurer über den Team- oder Gildenchat hinein oder sprich ihn mit @Name vor der Tür an. Beim Betreten gelten die normalen Regeln für Zutritt, Gebäudezustand und Kampf.

Gildenstein im eigenen Haus · 30 × Eisenerz, 8 × Mondsplitter, 200 × Gold. Für das Wappen stehen 6 Zeichen und 6 Farben zur Wahl. Nach Übergabe der Leitung wird der bisherige Meister Vogt. Unter **Meine Gilde** schlägt die Suche beim Tippen bis zu fünf Namen vor. Wähle einen Vorschlag und bestätige mit **Einladen**. Einladungen und Bewerbungen verfallen nach sieben Tagen.

## Gildenaufträge

| Stufe | Ruhm zur Freigabe | Auftrag | Teilziele | Ruhm allein / gemeinsam | Grundbetrag in Gold |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | Ein Steg für die Westmühle | 24 × Holz gewinnen · 12 × Eisenerz abbauen | 48 / 60 | 64 |
| 1 | 0 | Die Nacht der Laternen | 12 × Fackeln herstellen · 8 × Verbände herstellen | 48 / 60 | 60 |
| 1 | 0 | Ein Fest am Kai | 12 × Forellen angeln · 6 × Brot im Handwerk backen | 56 / 70 | 80 |
| 2 | 120 | Die Straßenwacht | 60 × Pfeile herstellen · 8 × Orkkrieger oder Orkhäuptlinge besiegen | 84 / 105 | 116 |
| 2 | 120 | Hilfe für die Dörfer | 4 × Einzelaufträge bei Einwohnern abgeben · 8 × Heiltränke brauen | 96 / 120 | 144 |
| 3 | 360 | Licht unter Tage | 16 × Fackeln herstellen · 16 × Monster im Verlies besiegen | 120 / 150 | 176 |
| 4 | 800 | Der gebrochene Ring | 12 × Orkkrieger oder Orkhäuptlinge besiegen · 18 × Monster im Verlies besiegen · 10 × Heiltränke brauen | 160 / 200 | 232 |
| 5 | 1600 | Aufgebot der Krone | 5 × Einzelaufträge bei Einwohnern abgeben · 16 × Orkkrieger oder Orkhäuptlinge besiegen · 24 × Monster im Verlies besiegen | 220 / 275 | 320 |

Unter **F3 → Aufträge** startet ein Vogt oder der Gildenmeister einen Auftrag für alle Mitglieder. Erst nach einem anderen Abschluss könnt ihr denselben Auftrag wiederholen. Die Gilde erhält ab zwei beteiligten Figuren 25 % mehr Ruhm. Pro Stufe über der ersten steigt der Goldbetrag um 5 %. Ihr teilt ihn nach dem Beitrag zu den einzelnen Zielen. Die Chronik zeigt dir deinen Anteil an den letzten acht Abschlüssen. [Gildenfortschritt](README.md#gildenaufträge-und-stufen).

## Aufträge unter J

| Kontakt | Stadt | Mögliche Lieferungen | Optionales Ziel |
| --- | --- | --- | --- |
| Mira · Müllerin | Lichtfurt | 4 × Holz, 2 × Sternkraut, 1 × Brot | Westmühle |
| Jorik · Torwächter | Frostwacht | 3 × Eisenerz, 1 × Heiltrank, 4 × Holz | Frosttor |
| Nele · Leuchtfeuerhüterin | Dornhafen | 2 × Forelle, 4 × Holz, 1 × Brot | Feuer von Dornhafen |
| Ida · Kräuterkundige | Goldhain | 1 × Heiltrank, 2 × Sternkraut, 2 × Forelle | Goldmühle |
| Brann · Schlosser | Falkenfels | 2 × Dietrich, 3 × Eisenerz, 4 × Holz | Adlertor |
| Tilda · Archivarin | Lichtfurt | 2 × Dietrich, 1 × Heiltrank, 4 × Holz | Steinkreis von Silberhang |
| Arvo · Glockengießer | Frostwacht | 3 × Eisenerz, 2 × Sternkraut, 1 × Brot | Eisstatue der Nordwacht |
| Senn · Fährmann | Dornhafen | 2 × Forelle, 1 × Heiltrank, 4 × Holz | Schiffswrack am Südkap |
| Lene · Papiermacherin | Goldhain | 2 × Sternkraut, 4 × Holz, 1 × Brot | Sonnenuhr der Steppe |
| Alrik · Zaubermeister | Lichtfurt | 2 × Sternkraut, 1 × Heiltrank, 1 × Brot | Schrein der alten Eiche |
| Kuno · Bote | Falkenfels | 1 × Brot, 2 × Forelle, 2 × Dietrich | Klippenmonolith |
| Silja · Brückenbauerin | Weidenbrück | 4 × Holz, 2 × Sternkraut, 1 × Brot | Die singende Esche |
| Levin · Quellhüter | Hochquell | 2 × Sternkraut, 1 × Heiltrank, 4 × Holz | Bärenpfad |
| Yrsa · Netzflickerin | Eisbucht | 2 × Forelle, 2 × Dietrich, 4 × Holz | Klippenmonolith |
| Samir · Hafenapotheker | Südkap | 1 × Heiltrank, 2 × Sternkraut, 2 × Forelle | Südwacht |
| Ivar · Feuerwart | Nordlicht | 4 × Holz, 3 × Eisenerz, 2 × Forelle | Walknochen |

Eine Lieferung kann auch eine Jagd oder einen Ortsbesuch umfassen. Beschaffe die Ware nach Annahme selbst. Gehe bei einer Erkundung bis auf sechs Meter an das Ziel heran. Gib die Ware persönlich ab. Der Goldbetrag entspricht dem Warenwert plus acht Gold mit Verband. Ein Besuch gibt stattdessen 20 Gold über Warenwert, einen Wegzuschlag ab 40 m und eine Reiserune. Eine Jagd gibt 12 Gold über Warenwert plus 16 je Ziel und zwei Verbände.

### Ortsruf und regionale Aufträge

Öffne nach dem Startpfad „Wer braucht Hilfe?“ im Auftragsbuch. Sprich mit der Person am goldenen Ausrufezeichen. „Etwas anderes?“ wechselt das Angebot. Bis zu fünf Aufträge sind gleichzeitig möglich, einer pro Person. Funde, Gefangene und Reisende siehst du erst nach der Annahme. Dein aktuelles Team kann mithelfen. Tippe auf das Ziel oder drücke E in seiner Nähe. Im Suchgebiet musst du dich selbst umsehen. Bring Reisende zu Fuß zurück und hilf ihnen bei Bedarf wieder auf. Bei einem grünen Haken übergibst du den Auftrag persönlich und erhältst Gold, Übung und Ortsruf. Ab 300 Ruf gibt es fünf Prozent Einkaufsrabatt, ab 750 die Ortsgeschichte und ab 1500 heroische Aufgaben bei ausreichender Erfahrung.

Je Ort gelten fünf Rufstufen bei 0, 100, 300, 750 und 1500. Ab 300 erhältst du fünf Prozent Einkaufsrabatt beim örtlichen Händler, abgerundet auf ganze Goldstücke. Die Auftragsstufen erfordern 0, 25, 50, 75 oder 90 in der zugehörigen Fertigkeit. Meisterhaft erfordert zusätzlich 750 Ruf, Heroisch 1500. Nach den ersten drei heroischen Abschlüssen am UTC-Tag gilt bis zum Tageswechsel die Meisterbelohnung. Häufige leichte Wiederholungen geben weniger Karma. [Zahlen und Chancen](docs/NEBENQUESTS.md).

Ab 750 Ruf findest du die Ortsgeschichte bei der zuständigen Person. Wähle im Gespräch einmalig zwischen Versorgung und Jagd. Besuche die beiden markierten Stationen und kehre zur selben Person zurück. Ein Abbruch lässt beide Wege offen. Dein Andenken erscheint im Buch, bei 1500 Ruf auch ein Ehrensiegel. Bei Handwerksaufträgen kannst du für schnelle Abgabe mehr Gold erhalten, bei Erkundungen für das Erreichen aller Ziele im Verborgenen. Der Bonus reicht bis zur Goldobergrenze der Stufe. Die Eilfrist läuft auch bei Abmeldung weiter. Du kannst den Auftrag danach regulär abgeben.

Bei Auftragsreihen zeigt **Zurück zu …** nach erfüllten Zielen die Kontaktperson an. Geh bis auf 2,6 m heran und wähle im Gespräch oder unter **J → Auftragsreihen** einen Weg oder schließe das Kapitel ab. Bei der Übergabe gibst du die geforderte Menge aus deinem Rucksack ab.

## Die versunkene Fracht · Beginn bei Mira

| Kapitel | Ziele | Abgabe | Belohnung |
| --- | --- | --- | --- |
| 1 · Ein Band im Schilf | Schwimmen in offenem Wasser · Meter × 4, Westmühle erkunden | Mira | 20 × Gold, 1 × Reiserune |
| 2 · Ein Floß für den Hafen | Bausatz herstellen, Feuer von Dornhafen erkunden | Nele | 80 × Gold, 3 × Verband |
| 2 · Lichter für die Vermissten | Brot herstellen, Heiltrank herstellen, Feuer von Dornhafen erkunden | Nele | 50 × Gold, 2 × Heiltrank |
| 3 · Das Schweigen der Hüterin | Einzelauftrag abgeben · Nele | Nele | 35 × Gold, 2 × Reiserune |
| 4 · Fässer unter der Asche | Westgewölbe erkunden | Mira | 105 × Gold, 1 × Kettenhemd, 2 × Reiserune · optional ein Feuerherz |

## Das gebrochene Siegel · Beginn bei Jorik

| Kapitel | Ziele | Abgabe | Belohnung |
| --- | --- | --- | --- |
| 1 · Das Schloss am Frosttor | Frosttor erkunden, Dietrich herstellen × 2 | Brann | 30 × Gold, 1 × Reiserune |
| 2 · Im Schatten des Adlertors | Adlertor erkunden, Einzelauftrag abgeben · Brann | Brann | 42 × Gold, 2 × Reiserune |
| 2 · Idas blasse Tinte | Goldmühle erkunden, Einzelauftrag abgeben · Ida | Ida | 52 × Gold, 2 × Reiserune |
| 3 · Eine zweite Prägung | Reiserune herstellen, Eisenerz sammeln × 3 | Jorik | 55 × Gold, 3 × Heiltrank, 2 × Verband |
| 4 · Zwei Hälften im Eis | Westhalle erkunden, Osthalle erkunden | Jorik | 150 × Gold, 1 × Stahlklinge, 3 × Reiserune · optional ein Feuerherz |

## Kristall und Sternenlicht · Beginn bei Tilda

| Kapitel | Ziele | Abgabe | Belohnung |
| --- | --- | --- | --- |
| 1 · Die alten Steine | Steinkreis von Silberhang erkunden, Schrein der alten Eiche erkunden | Tilda | 38 × Gold, 1 × Reiserune |
| 2 · Schatten auf der Sonnenuhr | Sonnenuhr der Steppe erkunden, Heiltrank herstellen | Lene | 56 × Gold, 2 × Reiserune |
| 2 · Treibgut am Südkap | Schiffswrack am Südkap erkunden, Forelle sammeln × 2 | Senn | 56 × Gold, 3 × Verband |
| 3 · Schlüssel für die Grotte | Einzelauftrag abgeben · Tilda, Dietrich herstellen × 2 | Tilda | 65 × Gold, 2 × Heiltrank, 2 × Reiserune |
| 4 · Das Herz der Smaragdkaverne | Westgrotte erkunden, Ostgrotte erkunden | Tilda | 185 × Gold, 1 × Kettenhemd, 3 × Reiserune · optional ein Feuerherz |

## Schatten über den Bastionen · Beginn bei Arvo

| Kapitel | Ziele | Abgabe | Belohnung |
| --- | --- | --- | --- |
| 1 · Wache im Nordfrost | Alte Wetterwarte erkunden, Eisstatue der Nordwacht erkunden | Arvo | 48 × Gold, 1 × Reiserune |
| 2 · Nebel über Schilfgrund | Sumpflaterne von Schilfgrund erkunden, Verband herstellen × 2 | Alrik | 64 × Gold, 2 × Reiserune |
| 2 · Echo am Klippenmonolith | Klippenmonolith erkunden, Eisenerz sammeln × 3 | Kuno | 68 × Gold, 2 × Heiltrank |
| 3 · Bann gegen den Riss | Einzelauftrag abgeben · Arvo, Reiserune herstellen | Arvo | 78 × Gold, 3 × Heiltrank, 2 × Reiserune |
| 4 · Jenseits des Sternenrisses | Westinsel erkunden, Ostinsel erkunden | Alrik | 220 × Gold, 1 × Stahlklinge, 4 × Reiserune · optional ein Feuerherz |

Nach Kapitel eins wählst du eine der beiden Varianten von Kapitel zwei. Helle Rauten zeigen im erkundeten Gelände den Weg zum Dungeon und dort zu den gesuchten Räumen. Für den Bonus reicht ein Sieg über ein Monster im jeweiligen Dungeon während des letzten Kapitels.

## Landmarken

| Ort | X | Z |
| --- | --- | --- |
| Westmühle | -22 | 20 |
| Goldmühle | -105 | 203 |
| Feuer von Dornhafen | 245 | 81 |
| Südwacht | 212 | 288 |
| Adlertor | -250.14555291002375 | -54.289107246976485 |
| Frosttor | -64.02322471008449 | -249.0006451308357 |
| Sonnenhof | -78 | 178 |
| Steinkreis von Silberhang | -120 | -132 |
| Sonnenuhr der Steppe | 132 | 18 |
| Alte Wetterwarte | 120 | -340 |
| Eisstatue der Nordwacht | -280 | -312 |
| Schiffswrack am Südkap | 100 | 330 |
| Schrein der alten Eiche | -132 | -19 |
| Klippenmonolith | 90 | -172 |
| Sumpflaterne von Schilfgrund | -360 | 94 |

Unter **M** zeigt die Karte deinen Standort und die Koordinaten unter dem Mauszeiger an. X nimmt nach Osten zu, Z nach Süden. Angeln ist am Fluss, an Seen, an der Küste und auf dem Steg von Dornhafen möglich.

## Dungeons in der Ausgangswelt

| Name | Portal X / Z | Empfehlung | Bewohner |
| --- | --- | --- | --- |
| Aschengruft | 0 / 30 | Südlich von Lichtfurt – Mittel bis schwer · 2 Ebenen | Glutspinne, Knochenknecht, Nebelgeist, Kronenwächter, Aschenschleim, Truhenbeißer |
| Eisenschlund | -64 / -236 | Südlich von Frostwacht – Schwer bis extrem · 3 Ebenen | Frostflatterer, Nebelgeist, Eisengolem, Glutspinne, Kronenwächter, Kristallkäfer, Eiswyvern, Frosttroll |
| Smaragdkaverne | 236 / -30 | Östlich der Kupfersteppe – Höhlenlandschaft · 2 Ebenen | Glutspinne, Aschenschleim, Kristallkäfer, Moorunke, Eisengolem, Truhenbeißer |
| Sternenriss | -480 / -308 | Tief im Nachtforst – Parallelwelt · 2 Ebenen | Nebelgeist, Frostflatterer, Aschenkultist, Eiswyvern, Kronenwächter, Schattenritter, Truhenbeißer |

Über **E** am Portal gelangst du in den geschützten Vorraum. Hinter den alten Hallen führen Brücken und Rampen zu einem weiteren Siegel und zwei zusätzlichen Truhen je Ebene. Der Ausgang liegt im Süden. Nimm Dietriche für die Truhen mit. Die Karte unter **M** zeigt bereits erkundete Gänge und den entdeckten Ausgang. Mit **L** vergrößerst du den Sichtradius für bis zu sechs Minuten pro Fackel. Die tatsächliche Belegung kann nach Änderungen durch Admins abweichen.

### Verlieszellen

Pro Ebene gibt es acht Zellen. Öffne ein Tor mit einem Dietrich für die ganze Gruppe. Dahinter findest du einen Schatz, gerätst in einen Hinterhalt oder kannst jemanden befreien. Lies dazu den Aushang am Eingang und sprich in der Zelle mit der vermissten Person. Jedes Gruppenmitglied mit aktivem Auftrag im Umkreis von acht Metern erhält einmal pro Ebene eine Belohnung.

Auf der Karte sind geschlossene Tore orange und offene grün. Benutze **E** oder die Aktionstaste. Eine Zellentruhe benötigt keinen zweiten Dietrich und lässt sich einmal je Instanz plündern. Sie enthält 32 bis 64 Gold, ein Feuerherz und eine Reiserune. Zusätzliche Funde sind möglich.

Ohne Auftrag kannst du direkt in der Zelle Hilfe anbieten. Sprich die Person anschließend erneut an. Du erhältst 50 bis 90 Gold, ein Feuerherz und zwei Dietriche. Öffnest du in einer neuen Instanz das Tor nach abgeschlossener Rettung, erwarten dich dort Wachen. Das Auftragsbuch (**J**) zeigt die Position des Tors.

## Dungeon-Ebenen und Siegel

| Ebene | Gefahr | Siegel bei X / Z | Ziel bei X / Z | Gegner |
| --- | --- | --- | --- | --- |
| Aschengruft 1 · Halle der Urnen | Mittel · 2 Fallen · 23 Gegner | Asche 477 / -19, Glut 479 / -62 | Abstieg 519 / -20 | Glutspinne, Knochenknecht, Nebelgeist, Kronenwächter, Aschenschleim, Truhenbeißer |
| Aschengruft 2 · Glutgewölbe | Schwer · 4 Fallen · 30 Gegner | Trauer 876 / -23, Flamme 900 / -67 | Kronenschatz 900 / -25 | Knochenknecht, Glutspinne, Nebelgeist, Aschenschleim, Truhenbeißer, Kronenwächter, Aschenkultist, Glutdrache |
| Eisenschlund 1 · Vorwerk | Schwer · 3 Fallen · 26 Gegner | Erz 687 / 14, Eis 700 / -51 | Abstieg 700 / -22 | Frostflatterer, Nebelgeist, Eisengolem, Glutspinne, Kronenwächter, Kristallkäfer, Eiswyvern, Frosttroll |
| Smaragdkaverne 1 · Leuchtende Grotte | Schwer · 3 Fallen · 27 Gegner | Moos 1479 / 12, Smaragd 1498 / -65 | Abstieg 1518 / -24 | Glutspinne, Aschenschleim, Kristallkäfer, Moorunke, Eisengolem, Truhenbeißer |
| Eisenschlund 2 · Kettenwerk | Sehr schwer · 5 Fallen · 35 Gegner | Amboss 1075 / -25, Kette 1125 / 14, Esse 1153 / -41 | Abstieg 1116 / -26 | Frostflatterer, Kristallkäfer, Nebelgeist, Eisengolem, Eiswyvern, Truhenbeißer, Kronenwächter, Frosttroll |
| Smaragdkaverne 2 · Kristalldom | Sehr schwer · 5 Fallen · 26 Gegner | Quarz 1679 / -15, Beryll 1666 / -62 | Kronenschatz 1700 / -25 | Kristallkäfer, Aschenschleim, Eisengolem, Glutspinne, Kristallkoloss, Moorunke, Truhenbeißer |
| Sternenriss 1 · Schwebende Brücken | Sehr schwer · 4 Fallen · 27 Gegner | Äther 1880 / 12, Spiegel 1848 / -14 | Abstieg 1900 / -20 | Nebelgeist, Frostflatterer, Aschenkultist, Eiswyvern, Kronenwächter, Schattenritter, Truhenbeißer |
| Eisenschlund 3 · Herz aus Eis | Extrem · 7 Fallen · 37 Gegner | Winter 1274 / 12, Silber 1277 / -18, Sturm 1300 / -66 | Kronenschatz 1300 / -26 | Kristallkäfer, Frostflatterer, Eisengolem, Nebelgeist, Eiswyvern, Truhenbeißer, Kronenwächter, Frosttroll |
| Sternenriss 2 · Sanktum der Sterne | Extrem · 5 Fallen · 27 Gegner | Zenit 2078 / 12, Nadir 2122 / 12, Horizont 2100 / -68 | Kronenschatz 2100 / -25 | Nebelgeist, Aschenkultist, Schattenritter, Astralweber, Frostflatterer, Truhenbeißer |

Aktiviere alle Siegel mit **E**. Sie gelten für dein Team auf dieser Ebene. Heilquellen stellen 50 % Leben, Mana und Ausdauer wieder her und gewähren 20 Sekunden Schutz. Inschriften erzählen Hintergründe und belohnen die erste Entdeckung. Meide leuchtende Kreise. Besiege am Ende den Kronenwächter oder Endboss und öffne den Kronenschatz mit einem Dietrich. Im Süden geht es wieder hinauf.

## Orklager

| Lager | X | Z | Gefahr | Besatzung |
| --- | --- | --- | --- | --- |
| Dornenwacht | 24 | 116 | Mittel | Häuptling und 3 Krieger |
| Aschenzähne | 214 | -156 | Schwer | Häuptling und 4 Krieger |
| Frostbrecher | -164 | -284 | Extrem | Häuptling und 5 Krieger |

## Feindliche Bastionen

| Bastion | Art | X | Z | Gefahr | Bewohner |
| --- | --- | --- | --- | --- | --- |
| Nebelfeste | Geisterschloss | -400 | -160 | Schwer | Schattenritter, Nebelgeist, Knochenknecht |
| Nachtschatten | Dunkelelfen-Dorf | -430 | 220 | Schwer | Dunkelelfen-Magierin, Dunkelelfen-Klinge, Dunkelelfen-Späher |
| Aschenzirkel | Kultistenfeste | -240 | 160 | Mittel | Aschenkultist, Nebelgeist, Moorunke |

Nimm einen Dietrich für die Truhe mit. Auf der Oberfläche beginnt mittlere Gefahr bei 85 m, schwere bei 210 m und extreme bei 300 m Abstand von Lichtfurt. Gefahrenstufen beziehen sich auf die regulären Gegner an ihrem Spawnpunkt. Stadtgrenzen, Dungeons und Weltereignisse haben eigene Regeln.

## Geländezauber

| Spruch | Fläche | Wirkung auf die Umgebung |
| --- | --- | --- |
| Feuerkugel | 1,9 m Radius | Entzündet Bäume und schmilzt Eis |
| Feuerring | 3,5 m Radius | Entzündet Bäume und schmilzt Eis |
| Sternenfall | 5 m Radius | Entzündet Bäume und schmilzt Eis |
| Frostlanze | 4,7 m Radius | Löscht Brände und bildet Eis für 60 Sekunden |
| Eissturm | 6,5 m Radius | Löscht Brände und bildet Eis für 90 Sekunden |
| Feuerwand | 12 × 3.2 m | Verbrennt Kräuter, entzündet Bäume und schmilzt Eis |
| Eisfläche | 5,4 m Radius | Löscht Brände und bildet Eis für 35 Sekunden ab dem letzten Impuls |
| Windwirbel | 4,2 m Radius | Wirbelt Blätter auf und reißt Kräuter aus |
| Meteoritenschauer | 4,6 m Radius | Verbrennt Kräuter, entzündet Bäume und schmilzt Eis |
| Eisregen | 6 m Radius | Löscht Brände und bildet Eis für 50 Sekunden ab dem letzten Impuls |
| Sprengfalle | 3,4 m Radius | Bei Auslösung · Verbrennt Kräuter, entzündet Bäume und schmilzt Eis |

Auf freiem Boden wirken Feuerwand, Eisfläche, Windwirbel, Sprengfalle, Eisregen und Meteoritenschauer. Die Felder bleiben am gewählten Punkt und prüfen jede Sekunde, welche Feinde im Bereich stehen. Die Sprengfalle reagiert bereits beim Betreten. Sie zerfällt nach 60 Sekunden ungenutzt. In der offenen Welt beginnt ein bloßer Blick in Richtung anderer Spieler keinen PvP-Kampf. Du kannst einen Gegner auswählen oder dich gegen Angriffe wehren. Der erste Treffer gibt pro Feld eine Übung. Für den Bonusschaden zählen Magie und die Hälfte der Magiekunde zusammen. Je 42 Punkte kommt ein Schaden pro Impuls hinzu, bei einer Falle ein Schaden je sechs Punkte.

**Zielwahl für Flächenzauber** · In Arena, Duell und Spielwelt hat deine Auswahl Vorrang. Ohne gültige Auswahl zählt zuerst der letzte erreichbare Angreifer, der dich in den vergangenen zwölf Sekunden verletzt hat. Danach folgen das Ziel des automatischen Angriffs und der nächste Gegner in der schmalen Blickrichtung. Eine ungültige Auswahl löst einen kurzen Hinweis aus. Verlierst du das Ziel während der Vorbereitung, bricht der Zauber ohne Verbrauch ab. Ein ausdrücklich gewählter Bodenpunkt bleibt erhalten. Bei Weltbossen zählt schon beim ersten Flächenzauber die Breite des großen Körpers. Reichweite und freie Sicht bleiben Voraussetzung. Erst ohne gültiges Ziel entsteht die Feuerwand bis zu 3,2 m vor dir. Eisfläche, Eisregen, Windwirbel, Sprengfalle und Meteoritenschauer entstehen bis zu 3,8 m vor dir. Auch Eissturm, Feuerring und Sternenfall schlagen dann bis zu 3,8 m vor dir ein und verursachen dort Flächenschaden. Ein vorbeilaufender Gegner lenkt einen begonnenen Zauber nicht um. Feuer und Frost wirken am Einschlagort. **E** kostet beim Löschen acht Ausdauer. Bäume brennen 45 Sekunden, bei Regen oder Sturm 25 Sekunden. Ungelöschte Bäume wachsen erst 15 Minuten danach nach.

## Weltereignisse

| Ereignis | Grad · Gruppe | Gemeinsames Ziel | Bonus pro beteiligter Figur |
| --- | --- | --- | --- |
| Orkbande | Leicht · 1–2 | Besiegt zwei Orkbanden mit je einem Häuptling und drei Kriegern. | 60 Gold und eine Reiserune |
| Drachenüberfall | Schwer · 3–4 | Besiegt in zwei Wellen je einen Glutdrachen und zwei Eiswyvern. | 145 Gold und eine Reiserune |
| Der eisige Marsch | Mittel · 2–3 | Zerschlagt zwei Wellen mit je zwei Eisengolems und drei Frostflatterern. | 95 Gold und eine Reiserune |
| Geisterzug | Leicht · 1–2 | Bannt in zwei Wellen die Nebelgeister und ihre Knochenwache. | 55 Gold und eine Reiserune |
| Sturm auf den Sonnenhof | Schwer · 3–4 | Schützt den Sonnenhof in drei Wellen. Repariert die Scheune mit zwei Holz. | 210 Gold und eine Reiserune |
| Brandstifter im Hain | Schwer · 3–4 | Besiegt drei Wellen. Wählt „Feuer löschen“ oder wirkt Frost. Wenn drei Bäume verbrennen, ist der Hain verloren. | 225 Gold und eine Reiserune |
| Sternenregen | Leicht · 1–2 | Sammelt gemeinsam alle sechs Sternensplitter ein. | 35 Gold und eine Reiserune |
| Die Nacht der Wölfe | Mittel · 2–3 | Rette mindestens zwei der vier Tiere und töte den Alphawolf vor dem nächsten Heulen. | 110 Gold und eine Reiserune |
| Der Schatz der Räuber | Mittel · 2–3 | Stoppe die Träger, öffne zwei Truhen und besiege den Hauptmann. Die dritte Truhe bringt 40 Gold extra. | 130 Gold und eine Reiserune |
| Die Brut der Spinnenkönigin | Schwer · 3–4 | Zerstöre die Kokons mit Feuer oder von Hand. Befreie Gefährten aus Netzen und töte die Königin. | 190 Gold und eine Reiserune |
| Die schwarzen Segel | Schwer · 3–4 | Feuere die Geschütze ab. Rette ein Lager und besiege den Kapitän. | 210 Gold und eine Reiserune |
| Die Seuche von Eichenwacht | Schwer · 3–4 | Reinige drei Herde und besiege den Seuchenmagier. Heilung oder Sternkraut lindert die Infektion. | 200 Gold und eine Reiserune |
| Der Riss zur Unterwelt | Sehr schwer · 4–5 | Halte beim Ritual vier Sekunden die Stellung. Schließe drei Siegel und töte den Dämonenfürsten. | 290 Gold und eine Reiserune |
| Der ewige Winter | Sehr schwer · 4–5 | Entzünde drei Feuer und erschlage den Eisriesen. Wärme dich an den Flammen. | 300 Gold und eine Reiserune |
| Die Belagerung | Sehr schwer · 4–5 | Halte das Tor vier Wellen lang. Stoppe den Rammbock und repariere mit zwei Holz. | 330 Gold und eine Reiserune |
| Die Blutmondnacht | Extrem · 5+ | Zerstöre drei Altäre und töte den Nekromanten. Reinige die Gebeine vor der Wiederkehr. | 400 Gold und eine Reiserune |
| Das Erwachen der drei Drachen | Extrem · 5+ | Trenne und töte die drei Drachen. Nahe Drachen heilen einander, Überlebende erben die Kräfte der Gefallenen. | 450 Gold und eine Reiserune |

Am **Sonnenhof** fängt beim Sturmangriff ein Ork die Verteidiger ab. Weitere Orks lösen sich bei Treffern vom Hof und verfolgen euch bis zu 30 m von ihrem Posten. Weicht den markierten Gegenschüssen aus. Die übrigen Orks schlagen alle 2,5 Sekunden auf die Scheune ein. Mehrere Hiebe zusammen kosten den Hof einen Prozentpunkt Schutz.

Die Meldung zeigt Richtung und Entfernung. In erkundeten Gebieten siehst du die Ringe unter **M**. Ihr habt bis zu 20 Minuten. Vor Angriffen auf Hof und Hain bleibt eine Minute zur Vorbereitung. Zwischen Wellen liegen je nach Grad 30 bis 60 Sekunden. Extreme Einsätze haben drei Minuten Vorlauf. Die Empfehlung ist keine Mindestbesetzung. Mit **E** oder per Berührung erledigt ihr die markierten Aufgaben. Elitevarianten der sieben klassischen Ereignisse bringen 40 % mehr Gold. Ab schwer ist ein Runenstein sicher, ab sehr schwer mindestens ungewöhnlich, ab extrem mindestens selten. Der Übungsbonus von 0, 10, 20, 35 oder 50 % gilt für tatsächlich geübte Kampffertigkeiten und zugehörige Hilfen bis höchstens einem Rang. Achtet bei Fernbeschuss auf die markierten Gegenangriffe. Jede weitere Welle hat mehr Leben und verursacht höheren Schaden. Treffer, Splitter, Reparaturen, Löschen der Ereignisbrände und Heilung beteiligter Kämpfer bei den Gegnern zählen. Der Bonus wird bei Erfolg einmal je Figur ausgezahlt.

## Kreaturen

| Art | Vorkommen | Basisleben | Grundschaden | Angriff | Futter je Versuch | Zähmchance beim Einstieg |
| --- | --- | --- | --- | --- | --- | --- |
| Auenschecke | Obstwiesen | 100 | 0 | Friedlich | 6 × Sternkraut | 33 % ab Rang 10 |
| Steppenfalbe | Steppe | 115 | 0 | Friedlich | 5 × Brot | 37 % ab Rang 30 |
| Frostschimmel | Schneefelder | 130 | 0 | Friedlich | 2 × Feuerherz | 39 % ab Rang 55 |
| Mondhorn | Wald | 145 | 0 | Friedlich | 18 × Sternkraut | 18 % ab Rang 60 |
| Glutmähne | Steppe | 155 | 0 | Friedlich | 4 × Feuerherz | 17 % ab Rang 70 |
| Nebelschweif | Schneefelder | 32 | 0 | Friedlich | 1 × Forelle | 21 % ab Rang 60 |
| Sternhirsch | Wald | 110 | 0 | Friedlich | 1 × Sternkraut | 21 % ab Rang 70 |
| Kronenhirsch | Wald | 40 | 0 | Friedlich | 1 × Sternkraut | 33 % ab Rang 0 |
| Wiesenhase | Obstwiesen | 16 | 0 | Friedlich | 1 × Sternkraut | 40 % ab Rang 0 |
| Schnee-Eule | Schneefelder | 28 | 0 | Friedlich | 1 × Forelle | 28 % ab Rang 0 |
| Wildkeiler | Obstwiesen | 62 | 9 | Physisch im Nahkampf | 1 × Brot | 25 % ab Rang 0 |
| Zottelbär | Wald | 132 | 16 | Physisch im Nahkampf | – | – |
| Scherenkrabbe | Küste | 41 | 7 | Physisch mit Verlangsamung | – | – |
| Dornskorpion | Steppe | 69 | 10 | Physisch mit Verlangsamung | – | – |
| Moorunke | Smaragdkaverne · Smaragdkaverne · Kristalldom | 58 | 8 | Physisch auf 4 m | – | – |
| Weidenwächter | Moor | 156 | 15 | Physisch mit Verlangsamung | – | – |
| Klippenharpyie | Steppe | 77 | 11 | Magisch auf 5 m | – | – |
| Korallenschlange | Küste | 48 | 8 | Physisch im Nahkampf | – | – |
| Frosttroll | Eisenschlund · Eisenschlund · Kettenwerk · Eisenschlund · Herz aus Eis | 169 | 18 | Physisch im Nahkampf | – | – |
| Aschenschleim | Aschengruft · Aschengruft · Glutgewölbe · Smaragdkaverne · Smaragdkaverne · Kristalldom | 38 | 5 | Physisch mit Verlangsamung | – | – |
| Truhenbeißer | Aschengruft · Aschengruft · Glutgewölbe · Eisenschlund · Kettenwerk · Eisenschlund · Herz aus Eis · Smaragdkaverne · Smaragdkaverne · Kristalldom · Sternenriss · Sternenriss · Sanktum der Sterne | 81 | 13 | Physisch im Nahkampf | – | – |
| Kristallkäfer | Eisenschlund · Eisenschlund · Kettenwerk · Eisenschlund · Herz aus Eis · Smaragdkaverne · Smaragdkaverne · Kristalldom | 95 | 12 | Physisch im Nahkampf | – | – |
| Eiswyvern | Eisenschlund · Eisenschlund · Kettenwerk · Eisenschlund · Herz aus Eis · Sternenriss | 118 | 14 | Magisch auf 6 m | – | – |
| Riffhai | Küste & Meer | 118 | 16 | Physisch im Nahkampf | – | – |
| Seeschlange | Tiefe Seen | 142 | 15 | Physisch auf 5.5 m | – | – |
| Moorkrokodil | Moor | 96 | 13 | Physisch mit Verlangsamung | – | – |
| Kristallkoloss | Smaragdkaverne · Kristalldom | 6200 | 34 | Physisch im Nahkampf | – | – |
| Astralweber | Sternenriss · Sanktum der Sterne | 7400 | 38 | Magisch auf 7 m | – | – |
| Schattenritter | Sternenriss · Sternenriss · Sanktum der Sterne | 195 | 19 | Physisch im Nahkampf | – | – |
| Dunkelelfen-Späher | Nachtschatten · Dunkelelfen-Dorf | 92 | 12 | Physisch auf 8 m | – | – |
| Dunkelelfen-Klinge | Nachtschatten · Dunkelelfen-Dorf | 136 | 15 | Physisch im Nahkampf | – | – |
| Dunkelelfen-Magierin | Nachtschatten · Dunkelelfen-Dorf | 168 | 17 | Magisch auf 7.5 m | – | – |
| Aschenkultist | Aschengruft · Glutgewölbe · Sternenriss · Sternenriss · Sanktum der Sterne | 118 | 14 | Magisch auf 6.5 m | – | – |
| Frostmammut | Schneefelder | 420 | 25 | Physisch im Nahkampf | – | – |
| Moorhydra | Moor | 380 | 23 | Physisch mit Verlangsamung | – | – |
| Steppenmantikor | Steppe | 360 | 24 | Physisch mit Verlangsamung | – | – |
| Obsidiankoloss | Obstwiesen | 460 | 27 | Physisch im Nahkampf | – | – |
| Erzlich | Wald | 340 | 22 | Magisch auf 8.5 m | – | – |
| Glutdrache | Drachenüberfall | 360 | 24 | Magisch auf 7.5 m | – | – |
| Orkkrieger | Orklager · Orkbande | 48 | 7 | Physisch im Nahkampf | – | – |
| Orkhäuptling | Orklager · Orkbande | 108 | 13 | Physisch im Nahkampf | – | – |
| Rotfuchs | Wildnis | 20 | 0 | Friedlich | 1 × Forelle | 38 % ab Rang 0 |
| Waldwolf | Wildnis | 56 | 10 | Physisch im Nahkampf | 1 × Forelle | 21 % ab Rang 0 |
| Lindwurm | Wildnis | 145 | 19 | Magisch im Nahkampf | 1 × Feuerherz | 6 % ab Rang 0 |
| Glutspinne | Aschengruft · Eisenschlund · Aschengruft · Glutgewölbe · Smaragdkaverne · Smaragdkaverne · Kristalldom | 34 | 6 | Physisch mit Verlangsamung | – | – |
| Knochenknecht | Aschengruft · Aschengruft · Glutgewölbe | 64 | 9 | Physisch im Nahkampf | – | – |
| Nebelgeist | Aschengruft · Eisenschlund · Aschengruft · Glutgewölbe · Eisenschlund · Kettenwerk · Eisenschlund · Herz aus Eis · Sternenriss · Sternenriss · Sanktum der Sterne | 53 | 11 | Magisch auf 6 m | – | – |
| Frostflatterer | Eisenschlund · Eisenschlund · Kettenwerk · Eisenschlund · Herz aus Eis · Sternenriss · Sternenriss · Sanktum der Sterne | 32 | 6 | Magisch im Nahkampf | – | – |
| Eisengolem | Eisenschlund · Eisenschlund · Kettenwerk · Eisenschlund · Herz aus Eis · Smaragdkaverne · Smaragdkaverne · Kristalldom | 126 | 17 | Physisch im Nahkampf | – | – |
| Kronenwächter | Aschengruft · Eisenschlund · Aschengruft · Glutgewölbe · Eisenschlund · Kettenwerk · Eisenschlund · Herz aus Eis · Sternenriss | 212 | 19 | Magisch im Nahkampf | – | – |

Schwäche kampfbereite Tiere vorher. Beim Start verbrauchst du das Lieblingsfutter. Bleib fünf Sekunden lang in Sichtweite und höchstens vier Meter entfernt. Jeder abgeschlossene Versuch gibt 20 Punkte, auch bei einem Fehlschlag. Am selben Tier gibt es innerhalb einer Minute nur 2 Punkte. Deine Chance steigt je nach Tierart auf bis zu 90 %. Nach einem Fehlschlag flieht das Tier oder greift in der Wildnis kurz an. Bei Erfolg bleibt es 20 Sekunden in deiner Nähe. Mit **Aufnehmen** behältst du es, mit **Freilassen** kannst du weiter üben.

## Adminbefehle

| Befehl | Wirkung |
| --- | --- |
| `/test 100` | Eigene Werte, Fertigkeiten und Sprüche vorübergehend maximieren |
| `/verbrauch an` | Im Test wieder Zutaten, Pfeile und Waffenschärfe verbrauchen |
| `/verbrauch aus` | Im Test ohne Zutaten, Pfeile und Verschleiß kämpfen (Voreinstellung) |
| `/test aus` | Ursprüngliche Werte und Zauber wiederherstellen |
| `/skill Magie 80` | Eine Fertigkeit setzen. „alle“ setzt alle Fertigkeiten. |
| `/wert Stärke 90` | Grundwert, Leben, Mana, Ausdauer, Gold, Karma oder Kopfgeld setzen |
| `/zauber Feuerwand an` | Einen Spruch oder „alle“ lernen bzw. mit „aus“ vergessen |
| `/heilen` | Leben, Mana und Ausdauer auffüllen |
| `/item Glutharz 20` | Bestand auf eine Menge setzen. Null entfernt den Gegenstand. |
| `/paket` | Legendäre Ausrüstung, Pfeile, Verbände und Zutaten dauerhaft ergänzen |
| `/ausrüsten Erstes Licht` | Eine vorhandene Waffe oder Rüstung anlegen |
| `/reparieren` | Alle Waffen reparieren |
| `/reittier Frostschimmel an` | Reittier hinzufügen oder mit „aus“ entfernen |
| `/tier Waldwolf 2` | Anzahl der Begleiter einer Art setzen |
| `/look Volk Waldelf` | Aussehen ändern, etwa /look Kleidung Seidenrobe |
| `/name Arin` | Figur umbenennen |
| `/tp arena 1` | Arenen 1–4 besichtigen · /tp arena aus |
| `/tp arena aus` | Besichtigung beenden |
| `/tp Dornhafen` | Zu einem Ort, einer Sehenswürdigkeit oder einem NPC |
| `/tp @Ada` | Zu einer aktiven Figur, auch mit Leerzeichen im Namen |
| `/tp 245 81` | Zu freien Koordinaten auf der Oberfläche |
| `/admin` | Figuren bearbeiten. Mit /admin Ada direkt auswählen. |
| `/für Ada /skill Magie 80` | Gezielt eine andere Figur ändern, auch offline |
| `/hilfe` | Diese Befehle anzeigen |

Mit **←/→** am Eingabeende oder **↑/↓** wählst du einen Vorschlag, **Tab** übernimmt ihn. Du kannst die Pfeile und Vorschläge auch antippen. Bei Runen trennt ein Leerzeichen Name und Güte. `/item Glutrune Legendär 1` setzt den Bestand der legendären Glutrune auf eins.

**Nur für Admins.** Öffne **Chat → / Befehle** oder drücke **/**. Im Chat kannst du bis zu 24 Befehle auf einmal einfügen, einen pro Zeile. Testprofile zeigen die Karte ohne Nebel und verzichten zunächst auf Materialkosten im Kampf. Nach dem Test gelten wieder die normale Erkundung und die bisherigen Grundwerte, Fertigkeiten und Sprüche. Inventar und Spielwelt bleiben verändert. [Hinweise zu Tests und Berechtigungen](README.md#figuren-bearbeiten-und-teleportieren)
