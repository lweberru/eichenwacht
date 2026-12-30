# Weltereignisse in Eichenwacht

Konzept vom 28. Dezember 2026. Die Erweiterung geht als ein gemeinsames Update live. Die Spielwelt bleibt offen, auch für Einzelspieler und für Helfer außerhalb des eigenen Fünferteams.

## Erholung der Weltbosse · 1.3.132

Ein Weltboss erholt sich frühestens 60 Sekunden nach dem letzten Treffer und nur, solange er kein Ziel hat. Ein neuer Treffer unterbricht die Erholung und startet die Minute neu. Auch Schaden über Zeit zählt. Der Verlust eines Ziels allein startet keine neue Wartezeit. Die Regel gilt für alle Weltbosse. Champions und Gegner in Ereigniswellen behalten ihre bisherige Erholung.

Die Grundrate beträgt 0,5 % des maximalen Lebens pro Sekunde. Der Wurzelkönig gewinnt bei 26.250 maximalen Lebenspunkten in vier Sekunden 525 Punkte zurück. Von 21.991 auf 26.250 benötigt er ohne weitere Störung rund 33 Sekunden Heilung, also frühestens rund 93 Sekunden ab dem letzten Treffer. Bei voller Gesundheit setzt der Server die Kampfphase und Beiträge zurück. Die 90 Sekunden für den persönlichen Beutebeitrag und das Ende des Weltenbebens sind getrennte Regeln.

`server/worldboss.js` prüft die Bedingungen für die Simulation und die Übertragung an den Client. Bruchteile von Lebenspunkten bleiben zwischen den Berechnungen erhalten. Ein grünes Kreuz erscheint in der Weltbosskarte und über dem Boss. Die 3D-Ansicht zeichnet die aufsteigenden Kreuze nur für den sichtbaren, heilenden Boss in einem Durchgang. Auf niedriger Grafikstufe sind es vier, sonst neun. Eine aktive Warnung vor dem Beben hat Vorrang.

## Weltbosse manuell rufen ab 1.3.131

In der Weltverwaltung teilen sich Weltereignisse und Weltbosse eine Seite. Die Adminrolle wird beim Aufruf auf dem Server geprüft. Nach der Bestätigung startet der gewünschte Boss über dieselbe Reviersuche wie bei der Automatik. Der Server wählt die Position, sendet die Weltmeldung und übernimmt den Boss in die Statistik. Die Wahl der Ereignisschwierigkeit betrifft nur das Weltereignis.

Es kann einen Weltboss parallel zu einem Weltereignis geben. Ist der Platz besetzt oder kein geeignetes Revier frei, bleibt der Zeitplan unverändert. Ein erfolgreicher Ruf plant den nächsten automatischen Boss wie gewohnt in drei bis fünf Stunden. Eine pausierte Automatik bleibt pausiert. Das Adminprotokoll enthält den Aufruf und die gewählte Art. Manuelle und automatische Kämpfe zählen gleichermaßen.

## Dauerhafte Kampfstatistik ab 1.3.131

Im [Adminbereich für Statistik](https://eichenwacht.klue.de/statistik) steht der Bereich **Kämpfe in der Spielwelt**. Der Spielserver zählt ab dem ersten Start der Version. Bereits laufende Begegnungen erscheinen einmal unter „Übernommen“. Frühere Abschlüsse bleiben unbekannt. Die regelmäßigen Sicherungen reichen für eine lückenlose Rekonstruktion früherer Kämpfe nicht aus.

| Gruppe | Was gezählt wird |
| --- | --- |
| Monster | Besiegte kampffähige Gegner pro Art, einschließlich Verliesen und Ereignissen. Die Ereignisgegner sind eine Teilmenge. Zähmen, Flucht, harmlose Tiere, Wachen, Bauern, Übungsziele und PvP geben keinen Punkt. |
| Champions | Auftritte, übernommene Begegnungen, erste Angriffe, Siege und Zeitabläufe pro Art. |
| Weltbosse | Dieselben Werte, dazu die durch den Boss verursachten Tode und der niedrigste Restlebensanteil bei einem Rückzug nach Angriffen. |
| Weltereignisse | Beginn, Übernahme, Sieg, Niederlage, Zeitablauf und manueller Stopp nach Ereignisart, Schwierigkeitsgrad und Elitevariante. |

Der letzte Treffer ordnet jeden besiegten Gegner höchstens einmal einem Menschen oder einer KI zu. Fehlt bei nachwirkendem Schaden die verursachende Figur dauerhaft, zählt nur der Gesamtsieg. Beuteaufteilung, Teamgröße und Zahl der Helfer vervielfachen keinen Sieg. In der Bosschronik nennt „Schaden durch“ die beteiligten Gruppen, auch wenn am Ende nur eine Seite den letzten Treffer hatte. Ein Strich bedeutet, dass es dafür keinen Nachweis gibt. Eine Heilung des Bosses setzt seine bisher niedrigsten Lebenspunkte und den ersten Angriff nicht zurück.

Die letzten 24 abgeschlossenen Weltbossauftritte und der aktive Boss zeigen den Stand zur letzten Abfrage. Diese Liste gilt unabhängig von der Zeitraumwahl. Wer die Schwierigkeit bewerten möchte, kann damit unberührte Auftritte von erfolglosen Kämpfen trennen. Bei Weltereignissen zählen „Mit Beitrag“ und „Ø Beteiligte“ nur abgeschlossene Ereignisse ohne manuellen Stopp. Der Durchschnitt enthält auch Durchgänge ganz ohne Hilfe. Maßgeblich sind die vom Ereignis anerkannten Beiträge einschließlich Unterstützung. Eine einzelne Figur zählt in einem Ereignis höchstens einmal.

Starts, erste Angriffe und Ausgänge zählen jeweils am tatsächlichen Berliner Kalendertag. Dadurch kann heute ein Sieg ohne zugehörigen heutigen Start stehen. Endet die Frist während eines Serverneustarts, bleibt der Tag des Fristendes maßgeblich. Eine Erfolgsquote aus heutigen Siegen geteilt durch heutige Starts wäre daher irreführend.

### Speicherung

`server/combatStats.js` führt die Gesamtwerte in `world.json` unter `combatStats.totals`. Die Tageswerte in `days` dienen den Fenstern von 1, 7 und 30 Tagen. Ältere Tage werden beim Fortschreiben entfernt, die Gesamtwerte bleiben erhalten. `recent` enthält höchstens 24 Bossabschlüsse. Die laufende Jagd speichert `huntStats` am Gegner, das Ereignis `observedAt` an seinem Zustand. Beim Wechsel der Weltversion werden die laufenden Daten und Zähler gemeinsam gesichert und geladen. Die normale Speicherung erfolgt alle fünf Sekunden und beim regulären Herunterfahren. Bei einem harten Ausfall kann die Zeit seit der letzten Sicherung fehlen.

Die Kampfstatistik speichert keine Spielernamen, Konten, Positionsverläufe oder Teilnehmerlisten. Bei einem Treffer ändert sich nur der Zustand im Speicher. Erst die Statistikabfrage eines angemeldeten Admins berechnet das gewählte Zeitfenster. Eine Wiederherstellung aus einer älteren Sicherung setzt auch die Statistik auf deren Stand zurück.

## Kampfdauer und Reaktionszeit in 1.3.129

Die Schwierigkeit steuert, wie lange eine gegnerische Gruppe standhält. Neue Ereignisgegner bekommen in Grad I und II 30 % mehr Leben, in Grad III 35 % und in Grad IV und V 40 %. Die Erhöhung gilt einmal zusätzlich zu Welle, Rolle und Elite. Schaden je Treffer, Zeitlimit und Missionsobjekte bleiben gleich. Bereits gespeicherte Kämpfer einer laufenden Welle behalten ihre Werte. Beim nächsten Erscheinen gelten die neuen Werte.

Ein Orkkrieger der ersten Welle hat jetzt 212 statt 163 Leben, sein Häuptling 611 statt 470. Beim eisigen Marsch hat der Golem 713 statt 548 Leben. Auch außerhalb der Ereignisse halten gewöhnliche Gegner auf der Oberfläche ab Gefahr Mittel rund 8 % mehr aus. Im Startgebiet, in Dungeons und bei Champions und Weltbossen bleiben die bisherigen Lebenspunkte der Gegner erhalten.

Für Spieler und KI-Figuren steigt das maximale Leben um zusätzliche 0,4 Punkte je Stärkepunkt über 25. Der Zuschlag wird auf ganze Punkte gerundet, dann zählen die Lebensrunen. Beim ersten Laden bleibt der Füllstand anteilig erhalten. Ein halber Balken bleibt halb voll. Tote bleiben tot. Das gilt auch für alte Figuren und nach der Rückkehr aus einem Admin-Test.

| Stärke | Bisher | Jetzt | Erstes Beben ohne Bindung¹ | Höchstes Beben ohne Bindung¹ |
|---|---:|---:|---:|---:|
| 25 | 100 | 100 | 35 | 50 |
| 50 | 144 | 154 | 54 | 77 |
| 75 | 228 | 248 | 87 | 124 |
| 100 | 350 | 380 | 133 | 190 |

¹ Ohne Lebensrunen, vor Abwehr. Die erste Spalte zum Beben gilt für Phase eins ohne Zeitdruck. Die 2,2 Sekunden Warnzeit, der Radius von 32 Metern und die Entlastung durch die Front um 30 % bleiben erhalten.

Das Beben kostete früher 60 bis 82 % des maximalen Lebens. Jetzt beginnt es bei 35 % und steigt um 2,5 Prozentpunkte je weiterer Phase sowie um 3,5 Prozentpunkte je zwölf Sekunden bis zur vierten Zeitstufe. Es erreicht höchstens 50 %. Innerhalb von 1,5 Sekunden kann derselbe Weltboss insgesamt höchstens 75 % des maximalen Lebens abziehen. Es zählen tatsächliche Verluste nach Schutz und Umleitung. Das Zeitfenster läuft pro Figur und Treffer. Andere Gegner können weiter Schaden anrichten. Ein angeschlagener Spieler kann weiterhin sterben. Die Regel gilt mit dem erweiterten Kampfsystem.

### Lokale Vergleichsprobe

Je zwölf Einzelkämpfe mit denselben Zufallsfolgen pro Waffe, Rang und Version. Die Kampfarena verwendet einen einzelnen Gegner mit Leben und Schlagkraft des Orkhäuptlings der ersten Welle. Die Tabelle zeigt den Median in Sekunden. Laufwege der Gruppe und weitere Ereignisgegner sind hier ausgeklammert.

| Rang | Schwert vorher → jetzt | Bogen vorher → jetzt | Magie vorher → jetzt |
|---|---:|---:|---:|
| 50 | 2,95 → 5,68 | 4,38 → 7,07 | 2,85 → 5,00 |
| 75 | 2,75 → 2,75 | 2,98 → 4,38 | 2,80 → 2,80 |
| 100 | 1,60 → 2,50 | 2,98 → 2,98 | 1,73 → 2,70 |

Starke Eröffnungen reichen teilweise weiterhin für dieselbe Anzahl Angriffe. Bei einem zweiten Vergleich im Szenario `pvp-100-bow-retreat` mit Startwert 290 gewann das Schwert vorher und mit 380 Leben jeweils 15 von 20 Duellen. Bei 425 Leben waren es 19. Diese kleine Stichprobe dient als Warnsignal für Verschiebungen. Offen bleiben die tatsächliche Dauer vollständiger Wellen und die Überlebenschancen mehrerer Teams am Weltboss.

## Phasen

- [x] W01 Bestand und Entwurf
- [x] W02 Schwierigkeitsgrade, Auswahl, Vorwarnung, Verwaltung und Wiederanlauf
- [x] W03 Die Nacht der Wölfe, Der Schatz der Räuber, Die Brut der Spinnenkönigin
- [x] W04 Die schwarzen Segel und Die Seuche von Eichenwacht
- [x] W05 Der Riss zur Unterwelt, Der ewige Winter und Die Belagerung
- [x] W06 Die Blutmondnacht und Das Erwachen der drei Drachen
- [x] W07 Elitevarianten der sieben bisherigen Ereignisse und zusätzliche Gegner bei hoher Beteiligung
- [x] W08 Beiträge, Belohnungen, regionaler Ruf, Folgen am Ort und Erfolge
- [x] W09 KI-Abenteurer, Rollen, Absprachen und Lernen
- [x] W10 Spielanzeige, Karte, Aufgaben, 3D, Klang, vier Sprachen und Handbuch
- [x] W11 Isolierte Tests, Abgleich mit bestehenden Speicherformaten und Vorbereitung des gemeinsamen Releases. Die Live-Prüfung steht in der [Projektübergabe](UEBERGABE.md).

## Die zehn neuen Ereignisse

| Ereignis | Grad | Gold | Aufgabe und Gefahr |
|---|---|---:|---|
| Die Nacht der Wölfe | Mittel | 110 | Am Hof aus mehreren Richtungen angreifende Wölfe abfangen. Der Alpha ruft Verstärkung. Stirbt er, flieht das Rudel. Mindestens die Hälfte der Tiere muss überleben. |
| Der Schatz der Räuber | Mittel | 130 | Drei Träger zum Lager verfolgen, mindestens zwei Truhen sichern und den Hauptmann schlagen. Spurenlesen und Festhalten helfen. Die dritte Truhe bringt einen Bonus. |
| Die Brut der Spinnenkönigin | Schwer | 190 | Kokons zerstören, bevor weitere Giftspinnen schlüpfen. Feuer hilft gegen Netze und Brut. Eingesponnene befreien und die Königin besiegen. |
| Die schwarzen Segel | Schwer | 210 | Südkap oder Nordlicht gegen Landungsboote, Plünderer und Fernbeschuss halten. Geschütze gegen Schiffe einsetzen. Mindestens ein Lager retten und den Kapitän besiegen. |
| Die Seuche von Eichenwacht | Schwer | 200 | Drei Herde im grünen Nebel reinigen. Die Seuche behindert Heilung. Heilmittel und Heilzauber helfen. Der Seuchenmagier kann gereinigte Stellen erneut infizieren. |
| Der Riss zur Unterwelt | Sehr schwer | 290 | Unter Dämonenangriff drei Steine nacheinander durch mehrsekündige Rituale deaktivieren. Die Angriffe nehmen zu. Den Dämonenfürsten besiegen. |
| Der ewige Winter | Sehr schwer | 300 | Im Schneesturm drei Feuer entzünden und vor Frostwesen bewahren. Kälte bremst. Wärme suchen, Felsen und Eis ausweichen und den Riesen besiegen. |
| Die Belagerung | Sehr schwer | 330 | Vier Wellen mit Schildträgern, Schützen, Schamanen, Rammbock und Kriegsherrn. Tor reparieren, Wachen unterstützen. Schutzregeln der Stadt bleiben auch bei Niederlage erhalten. |
| Die Blutmondnacht | Extrem | 400 | Altäre zerstören, Tote vor ihrer Wiederkehr reinigen und den lebensraubenden Nekromanten mit wechselnder Elementarschwäche bezwingen. Geisterritter bedrohen Heiler. |
| Das Erwachen der drei Drachen | Extrem | 450 | Glutflügel, Frostzahn und Sturmkrone auseinanderlocken. Feuer, Eis und Kettenblitzen ausweichen. Überlebende übernehmen Kräfte der gefallenen Drachen. |

## Die Belagerung am Stadttor · 1.3.133

Die Verteidigung steht direkt vor einem breiten Tor Lichtfurts. Die beiden Palisadenflügel folgen der Torbreite und lassen die Straße frei. Zwei Wachen decken den Zugang. Verteidiger können Angreifer auf dem Weg abfangen und für zwei Holz das Tor reparieren.

Vor dem Start prüft `server/eventSites.js` für alle vier Wellen einschließlich Verstärkungen zehn Anmarschwege. Die Truppen sammeln sich 30 bis 44 m vor der Verteidigungslinie. Die Schildträger laufen voraus, die Schützen beziehen von dort aus ihre Stellung und der Rammbock rückt langsamer vor. Nahkämpfer müssen bis ans Tor gelangen, bevor sie es beschädigen können. Wenn keine freie Front vorhanden ist, entfällt dieser Standort. Bereits gespeicherte Belagerungen ohne diese Marschziele behalten ihren bisherigen Ablauf bis zum Ende.

## Auswahl und Anspruch

| Grad | Gewicht | Empfehlung | Übungsbonus bei Sieg | Runen |
|---|---:|---|---:|---|
| Leicht | 20 % | 1–2 | 0 % | kleine Chance |
| Mittel | 30 % | 2–3 | 10 % | erhöhte Chance |
| Schwer | 25 % | 3–4 | 20 % | gewöhnlich oder besser |
| Sehr schwer | 18 % | 4–5 | 35 % | ungewöhnlich oder besser |
| Extrem | 7 % | 5+ | 50 % | selten oder besser |

Die letzten vier Typen nach Möglichkeit auslassen. Drei Minuten Vorlauf bei extremen Ereignissen, Wellenpausen von 30 bis 60 Sekunden. Zusätzliche Angriffe hängen von der tatsächlichen Beteiligung ab. Die Verwaltung kann Typ und Schwierigkeit gezielt starten.

## Elitevarianten

Bei automatischen Starts der bisherigen Typen mit 20 % Wahrscheinlichkeit und 40 % mehr Abschlussgold. Orkbande mit Heiler, Geisterzug mit Hinterhalt, eisiger Marsch mit Eis und Felsen, Drachenüberfall mit Luftangriff, Sonnenhof mit Angriff von hinten, Brandstifter mit Funkenflug und Sternenregen mit bewachten Splittern. Vor dem Start kenntlich machen.

## Spielregeln und Rückmeldung

Wirksame Hilfe und Ziele zählen ebenso wie Kampf und Heilung. Übungsboni betreffen nur tatsächlich eingesetzte Fertigkeiten. Regionaler Ruf, Titel und kosmetische Auszeichnungen ergänzen das Gold. Teilbelohnungen nur bei erreichter Zwischenleistung. Bossmarken und exklusive Weltbossbeute bleiben den Weltbossen vorbehalten. Die anschließende Ortsaufgabe nutzt das bestehende Versorgungssystem.

Die Spielanzeige nennt Grad, nächsten Schritt, Fortschritt, Richtung und Zeit. Details ergänzen Gruppengröße, Teilnehmer und Belohnungen. KI-Figuren sollen Rollen nach Lage, Ausrüstung und Erfahrung übernehmen, sich absprechen und nach Fehlschlägen umplanen. Vorhandene Musik und Geräusche passend einsetzen, animierte 3D-Objekte nur vor Ort aufbauen und die Zahl gleichzeitig aktiver Gegner begrenzen.

## Zusammenhalt und Flucht

Ein direkter Treffer alarmiert Verbündete desselben Ereignisses in bis zu 22 Metern Entfernung bei freier Sicht. Der Hilferuf wirkt 12,5 Sekunden. Auf der Straße kann die ganze Patrouille eingreifen. Beim Objektangriff antworten höchstens zwei zusätzliche Helfer pro Angreifer. Träger und Angriffstrupps halten an ihrem Auftrag fest, bis man sie selbst angreift oder direkt abfängt.

- Orkhäuptlinge, Drachen, Wyvern und Golems haben bei den bisherigen Ereignissen 28 % mehr Grundausdauer in Form zusätzlicher Lebenspunkte. Die Elitevariante legt bei allen Gegnern nochmals 18 % Leben darauf. Die normalen Wildtiere behalten ihre Werte.
- Alarmierte Nahkämpfer können bei mehr als fünf Metern Abstand 1,6 Sekunden lang mit 6,6 m/s aufschließen. Zwischen zwei Antritten liegen mindestens 6,5 Sekunden. Verlangsamungen und Wurzeln bleiben wirksam.
- Auf der Straße liegt die Grenze bei 36 Metern vom jeweiligen Posten, beim Objektangriff bei 30 Metern. Schutzgebiete, Verbergen und Unsichtbarkeit ermöglichen den Rückzug. Gegner folgen beim Zurücklaufen ihrem bisherigen Weg um Hindernisse. Eine Obergrenze für die gespeicherten Schritte verhindert endlose Verfolgungen.
- Bei sechs, acht und zehn aktiven Beteiligten kann jeweils ein weiterer Gegner dazukommen. Zuschauer zählen nicht. Höchstens zehn Gegner leben gleichzeitig. Der übliche Sternenregen bleibt friedlich.

## Aufgabenteilung und Test

Die KI wählt in Reichweite nach Rolle, Gesundheit, Bedrohung und Nähe. Sie kündigt Aufgaben im Team an, stimmt bei Laufwegen kurz ab und benutzt dieselbe Interaktion wie die Spieler. Heilung und Abfangen haben Vorrang bei akutem Bedarf. Nach einem gescheiterten Einsatz sucht eine beteiligte KI einen Tag lang bei diesem Typ eher Verstärkung. Ein Sieg löscht diese Erfahrung. Eine direkte Teamabsprache hat Vorrang.

Über die Weltverwaltung lassen sich alle 17 Typen starten. ✦ markiert die sieben mit eigener Elitevariante. Für die Vergleichsprobe zuerst die Orkbande mit einem Bogen aus der Distanz angreifen. Die nahen Orks sollten nachsetzen, sich aber nach einer echten Flucht wieder sammeln. Danach beim Sonnenhof einen Ork von der Scheune weglocken und prüfen, ob der Hof weiter Schaden nimmt. Beim Sternenregen die friedliche Variante mit den zwei Elitewächtern vergleichen.

Für die Abstimmung bleiben echte Gruppenrunden wichtig. Insbesondere Dauer bis zum ersten Opfer, Zeit bis zur Hilfe, verbleibende Torstärke und Erreichbarkeit der Ziele bei Nacht beobachten. Das Spiel hat keine neue Zugangssperre.


## Prüfprotokoll vom 28. Dezember 2026

- Alle 17 Typen mit Sieg über serverseitige Aktionen und kontrollierte Testtreffer durchgespielt, die sieben klassischen Typen dabei mit Elite. Unbewachte Tiere, verlorene Lager, abgebrochene und wiederholte Rituale, Wellenpausen, fernes Anklicken, Neustart und Abbruch separat geprüft.
- Zusätzliche Stichprobe auf zufälligen Straßenabschnitten. Je acht Testangriffe aus etwa 15 m mit anschließendem Rückzug entlang der Straße. Mindestens zwei Angreifer bei sieben von acht Orkbanden, acht von acht Geisterzügen, sieben von acht eisigen Märschen und acht von acht Drachenüberfällen. Nach Wechsel in die Unsichtbarkeit haben alle 32 Gruppen ihren Rückweg abgeschlossen. Die Stichprobe ist keine garantierte Erfolgsquote.
- Spielanzeige für die zehn neuen Typen im lokalen Browser mit eingespeisten Testzuständen und simuliertem Touch geprüft. Zwölf neue Objekte separat in WebGL gerendert. Die Hörkulisse verwendet die vorhandenen Hörner, Kreaturenrufe, Einschläge und Aktionsgeräusche.
