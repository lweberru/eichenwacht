# Eichenwacht

Eigenständiges 3D-Sandboxrollenspiel für kleine Gruppen. Deutsch, Englisch, Französisch und Spanisch teilen sich eine Welt. [Sprachumfang und Prüfplan](docs/SPRACHEN.md). Der Browser stellt die Welt dar. Der Node.js-Server verwaltet die gemeinsame Welt, die Konten, Kämpfe, Handwerk und Handel.

[Featureliste und offene Punkte](FEATURES.md) · [Fertigkeiten, Zauber, Rezepte und Monster](HANDBUCH.md) · [Bilder und Prompts](client/art/Bildnachweis.md) · [System und Architektur](ARCHITEKTUR.md)

**[Kampfakademie](KAMPFAKADEMIE.md) · Krone → Training**

Starte zu Fuß und außerhalb eines Kampfes im Freien. Wenn das noch nicht geht, lass die Ansicht offen. Sie nennt den Grund, zählt die restliche Kampfzeit herunter und gibt den Start automatisch frei. Der gewählte Kampfplatz bleibt erhalten. Im Unterricht kannst du dir eine Aktion zeigen lassen und sie selbst mit einer Leihfigur ausprobieren. Vergleiche unter „Frei üben“ zwei Ausrüstungen, trainiere gegen eine KI oder lade andere zu einem Übungsduell ein. Sieben Herausforderungen vergeben bleibende Abzeichen. Das private Training verbraucht keine Vorräte. An den Holzpuppen bei Lichtfurt übst du weiterhin direkt mit deiner Figur.

**Arena allein ausprobieren** · Wähle unter Training → Übungsduell einen Kampfplatz und „Zwei Seiten“. Unter „Gast-KI“ kannst du 1 vs 1, 2 vs 2 oder 4 vs 4 auffüllen. Alternativ fügst du gezielt einzelne Verbündete und Gegner mit passender Spezialisierung hinzu. Nach der Runde verschwinden diese Figuren.

**Himmelsdrache · tägliche Leihgabe**

Um **0 Uhr deutscher Zeit** bekommen die beste berechtigte Figur der Weltrangliste und die Figur mit der höchsten persönlichen Arena-Saisonwertung aus 1v1, 2v2 und 4v4 den Drachen für einen Tag. Offline-Figuren zählen mit. KI, Admins und gesperrte Konten sind von der Vergabe ausgenommen. Bei einem Doppelsieg trägt ein Drache beide Auszeichnungen. Wer vorne bleibt, behält die Leihgabe. Wenn die Leihe im Flug endet, kehrst du an den letzten sicheren Bodenpunkt zurück.

In der Weltrangliste und in der Arena siehst du die Kennzeichnungen **Admin**, **KI** und **♛ Leihdrache**. Unter **Heim & Tiere → Tiere** steht, für welche Wertung du ihn erhalten hast.

**Dauerhafte Zuweisung** · Ein Admin kann das Reittier der ausgewählten Figur mit `/reittier Himmelsdrache an` zuweisen. Mit `/reittier Himmelsdrache aus` entfernt er es wieder. Die Sammelfreigabe vergibt nur die fünf zähmbaren Reittiere.

1. Wähle **Heim & Tiere → Tiere → Himmelsdrache → Aufsteigen**. Am Boden läuft der Drache langsamer als ein Pferd.
2. Drücke auf freiem, trockenem Boden außerhalb des Kampfes die Sprungtaste. Auf dem Drachen heißt sie **Abheben**. Der Start dauert zwei Sekunden. Ein Treffer unterbricht ihn.
3. Fliege vorwärts und blicke nach oben zum Steigen oder nach unten zum Sinken. Nutze **↑ / ↓**, die rechte Maustaste mit Ziehen oder wische auf einer freien Fläche. Ein fast waagerechter Blick hält die Höhe. Drache und Reiter neigen sich gemeinsam beim Steigen, Sinken und in Kurven. Beim Schweben kannst du dich frei umsehen. **Hoch** und **Runter** bzw. **Bild auf** und **Bild ab** haben Vorrang. Die Flughöhe beträgt maximal 24 m, das Tempo bis zu 17 m/s.
4. Vor Stämmen und Dächern steigt der Drache bei Bedarf und sinkt dahinter wieder auf deine gewählte Höhe. Er folgt der Dachform. Über der Traufe kannst du niedriger fliegen als über dem First. Über Wasser hält der Drache mindestens 2 m Höhe. Die Höhenanzeige nennt dir das Hindernis beim automatischen Steigen und bei gesperrter Landung. Laub kannst du durchfliegen. Sinke über freiem, trockenem Boden auf 65 cm oder tiefer. Der Drache landet dann automatisch und die vorherige Kameraneigung kehrt zurück. Erst nach der Landung kannst du kämpfen oder absteigen.

**Heim & Tiere → Tiere** · Beim Freilassen eines Begleiters zeigt das Spiel Tierart und Erfahrung. Erst ein zweiter Druck auf **Freilassen** bestätigt die Entscheidung. Mit **Abbrechen** oder Escape behältst du das Tier. Bei den Reittieren siehst du neben dem Tempo, wie viel Ausdauer Mondhorn und Glutmähne beim Sprinten sparen.

**Charakterprofile ab 1.3.153** · Öffne dein Porträt und dann **Profil & Freigaben**. Jede Figur startet mit einem Basisprofil aus Aussehen, Volk, Waffentyp und Karma. Du kannst Spezialisierung und danach zusätzlich getragene Ausrüstung für alle, dein Team oder deine Gilde freigeben. Die höchste passende Stufe gilt. Für eine Ausnahme öffne den Namen der anderen Figur und wähle, wie viel sie von dir sehen darf. Auch eine niedrigere persönliche Stufe hat Vorrang. Mit „Gruppenregeln verwenden“ entfernst du die Ausnahme. Fremde Rucksäcke, Fertigkeitslisten und Zauberbücher sind Admins vorbehalten.

**Unterwegs** · Bei der Arenasuche kannst du weiterlaufen und sammeln. Warte vor einer Zugbrücke am Ufer, wenn ein Boot kommt. Die Warnung gibt dir vier Sekunden zum Räumen. Danach klappt die Brücke hoch und wer noch über Wasser steht, muss schwimmen. Unter **Heim & Tiere → Tiere** zeigen die animierten Modelle die fünf Reittierarten und deine Begleiter.

**[Wirtshausmusik ab 1.3.152](docs/AUDIO.md)** · Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) kannst du nach Ort oder Stil auswählen, die 3D-Bühne einschalten und mitlesen. Für den Hardrock wähle Frostwacht und „Der Berg schlägt zurück“.

**[PvP-Magie ab 1.3.146](HANDBUCH.md#magier-im-pvp--arena-und-duelle)** · Verschaffe dir mit Frostlanze Abstand, bremse Gruppen mit Eissturm und nutze kurze Lücken mit Feuerring oder Feuerkugel. Feuerwand und Meteoritenschauer treffen beim ersten Impuls am härtesten. Im Handbuch kannst du die PvP-Wirkung von Stab und Buch bei 5 und 11 Metern vergleichen.

**[Neu in 1.3.145](ARENA.md#rundenende-ab-13145)** · Nach einem Ligakampf siehst du beide Teams, den Ausgang, deine Wertung und Kronenmarken. Nach drei Sekunden zählt die Arena von fünf herunter und bringt dich zurück. Auf „Arena 2v2?“ im Weltchat können sich jetzt mehrere interessierte KI-Figuren kurz mit dem Modus melden. Wer beschäftigt ist oder keine Lust hat, bleibt still.

**[Neu in 1.3.144](ARENA.md#eigenständige-ligaspiele-ab-13144)** · Ruf im Welt- oder Regionschat „Wer hat Lust auf 2 gegen 2?“ und melde dich unter **Krone → Antreten → 2 vs 2 → Mit KI → Partner suchen** an. Eine Antwort zeigt Interesse, die Paarung bestätigt erst die Arena. Unter **Admin → Arena** steuerst du eigene KI-Runden und die Hilfe bei der Spielersuche getrennt.

**[Neu in 1.3.143](ARENA.md#a04--suche)** · Über die Krone im Spielmenü öffnest du die Arena. Im 2 vs 2 kannst du ohne festes Team einen Partner für eine Runde suchen. Team und Gilden teilen sich das Gruppensymbol. Das [PvP-Kapitel](https://eichenwacht.klue.de/#pvp) erklärt die drei Spielformen und zeigt die vier Arenen und die Liga.

**[Neu in 1.3.142](ARENA.md#duelltaktik-und-ausweichen)** · In Übungsduellen und Ligakämpfen nutzen Magier gezielt Heilung, Verzögerung und Deckung. Auch in der freien Welt hilft es, quer zur Flugbahn eines gezielten Geschosses zu laufen. Die Wirkung steigt mit dem Abstand. In der Liga stehen für die Waffenwahl 15 Sekunden in der Startkammer zur Verfügung. Beim Öffnen der Gitter beginnt der durchgehende Kampfmodus. Die vier Plätze messen jeweils 64 × 64 m. Die Startkammern bleiben 8 × 8 m groß. Lebensstrom wirkt in Übungsduellen und Liga auf dich selbst mit 75 % Heilstärke und auf Verbündete mit voller Stärke. In der Frostfeste kannst du durch den Bach schwimmen, für Angriffe brauchst du festen Boden. Die vier Säulen an den Ecken der Sonnengrube bieten Deckung.

**Arena-Signal** · Sobald die Arena deine Zusage braucht, hörst du einmal einen Doppelton. Die Teamabfrage und die gefundene Partie zählen getrennt. Der Regler **Effekte** bestimmt die Lautstärke. Auch im Hintergrund bleibt der Hinweis hörbar, solange der Browser die Spielseite und den Ton weiterlaufen lässt. Bei ausgeschaltetem Spielton bleibt er stumm.

**[Arena der Krone ab 1.3.140](ARENA.md)** · Unter **Krone → Antreten** meldet ihr euch zu gewerteten Einzel-, Zweier- oder Viererkämpfen an. Im Kampf zählen Ausrüstung, Mana und Ausdauer. Kräuter und Munition stellt die Arena. Die Warteschlange lässt sich unter Admin → Arena pausieren.

**[Regionales Wetter ab 1.3.135](docs/REGIONALWETTER.md)** · Unter **Admin → Wetter** kannst du vor Ort ausprobieren, was Nebel, Gewitter, Schnee und Wind verändern. Alle sechs Landschaften haben eigene einstellbare Zeitanteile. KI-Abenteurer wählen jetzt den Modus ihres aktiven Begleiters situativ.

Ab 1.3.152 treiben einzelne Nebelschwaden über den Boden. Bei Starkregen folgen auf einen sichtbaren Blitz ein Donnerschlag und längeres Grollen. Gelegentlich trifft es einen Baum. Du kannst ihn direkt am Stamm oder mit Eismagie löschen. Nach neun Sekunden löscht der Regen das Feuer und der Baum bleibt stehen. Die Lautstärke stellst du unter **Zahnrad → Ton & Stimme → Wetter** ein.

**[Tierbegleiter ab 1.3.134](docs/BEGLEITER.md)** · Unter **Heim & Tiere → Tiere** wählst du pro Tier Defensiv, Unterstützend oder Friedlich. Alle neun Arten haben eigene Spezialfähigkeiten. Eine Pfote zeigt Schaden und Hilfe an.

**KI-Abenteurer ab 1.3.132** · In **Admin → KI-Abenteurer** kannst du bei laufendem Zeitplan eine Figur aufwecken oder schlafen legen. Für einen Besuch gehst du zuerst ins Gildenhaus, Privathaus oder Wirtshaus. Bitte die Figur im Team- oder Gildenchat hinein, etwa „Merle, kommst du mit rein?“. An der Tür geht das auch persönlich mit `@Merle Bach`. Gildenmitglieder haben über den Gildenstein Zutritt. In Privathäusern gelten Schlüssel und Besuchsrechte. [Mehr zu Besuchen und Spielwissen](docs/KI-SPIELER.md).

**[Erfahrungen der Spielwelt](docs/KAMPFMODELLE.md#wie-die-spielwelt-eigene-erfahrungen-sammelt)** · Ab 1.3.122 kann jede Welt aus Begegnungen in der Wildnis regionale Gewohnheiten entwickeln. Unter [Weltregeln](docs/SERVERBETRIEB.md#5-kampfmodelle-auswählen) startet die Funktion mit „Beobachten“. „Anwenden“ lässt die Erfahrungen in neue Entscheidungen einfließen. Ab 1.3.123 zeigt die Verwaltung den Verlauf über sieben Tage und die Folgen von Überfällen auf Versorgungswagen. Der [Dateibaum](docs/KAMPFMODELLE.md#wo-liegen-modelle-und-erfahrungen) erklärt die Trennung von Modellen, Spielstand und freiwilligen Beispielen.

**[Kampfmodelle verwalten](docs/SERVERBETRIEB.md#modellpakete-verwalten)** · Ab 1.3.124 kannst du vorbereitete Pakete in den Weltregeln freigeben, einfrieren und zurücknehmen. Der optionale [Paarvergleich](docs/KAMPFMODELLE.md#prüfung-und-rücknahme) prüft fünf Kampfgruppen mit identischen Ausgangslagen.

**[Eigener Server](docs/SERVERBETRIEB.md)** · [Kampfmodelle und Training](docs/KAMPFMODELLE.md) · Ab 1.3.121 enthält die Serverversion drei geprüfte Kampfmodelle für die CPU. Eine getrennte GPU ist nur eine Option für eigenes Training.

[Wie wir menschliche Entscheidungen prüfen](docs/KAMPFMODELLE.md#gemeinsames-lernen-im-privaten-labor) · In der privaten Lernarena vergleichen wir zwei Kopien desselben Modells. Nur zweimal in der Simulation bestätigte Vorschläge kommen für das zusätzliche Training infrage. Die öffentliche Grafik zeigt weiterhin die synthetischen Versuche.

**[Fortschritt der Lernarena](https://eichenwacht.klue.de/#lernarena)** · Die drei Linien zeigen die Ergebnisse verschiedener Modelle auf denselben 768 Prüfkämpfen. Tippe auf die Grafik oder nutze die Pfeiltasten, um eine ältere Serie anzusehen. Weitere Linien und die einzelnen Versuche lassen sich darunter aufklappen. Die Monster werden auf eigenen Fluchtwegen geprüft. Alle Werte stammen aus dem Labor.

**Monster ab 1.3.120** · Ein Wolf kann nach längerem Rückzug weiter vorauslaufen und nach Finten wieder vorsichtiger werden. Das Gedächtnis reicht bis zu 20 Sekunden zurück. Unter **Weltverwaltung → Weltregeln → Standardverfolgung nutzen** schaltest du nur das Artverhalten ab. **Artverhalten nutzen** aktiviert es wieder.

**Private Spielprobe** · Im Menü **Testwelt** wechselt „Standardverfolgung nutzen“ zu S13 und „Artverhalten nutzen“ zurück zu M2+. S7 bleibt dabei für die Abenteurer aktiv. Vergleiche Wolfsrudel, Frostschwarm, Dunkelelfen oder Spinne, Golem und Harpyie. [Modell und Prüfergebnisse](docs/MONSTER-KI.md).

**Lagerfeuer ab 1.3.120** · Draußen auf **Skills → Feuer machen** tippen. Pro Versuch brauchst du zwei Holz. Die erste Seite zeigt den gedeckten Bedarf bis 2/2 und den Grund für eine Sperre. Steig ab und warte nach dem Kampf zwölf Sekunden. Im Ort kannst du über **Schlafen & Figur wechseln** direkt rasten.

**Kampf-KI ab 1.3.118** · Im Monsterkampf wählen KI-Abenteurer mit einem trainierten Modell Bewegungen und Aktionen. Gewöhnliche Wölfe, Bären und Orks können im Sichtkontakt den Weg abschneiden. Unter **Weltverwaltung → Weltregeln → Kampf-KI** wechseln Administratoren sofort für die ganze Welt zur bisherigen Steuerung und zurück. Die Wahl bleibt nach einem Neustart erhalten. Ohne die freigegebenen [Modelldateien](docs/LERNARENA.md) greift die bisherige Steuerung.

**Lernarena ab 1.3.114** · Das einmalige Fenster in der Figurenauswahl erklärt die Teilnahme. Du kannst freiwillig für dein Konto zustimmen, wenn du mindestens 18 bist. Du kannst direkt weiterspielen oder ablehnen. Version 1.3.114 erfasst ausgewählte Entscheidungen am Zauberstab. Die Erweiterung in 1.3.115 berücksichtigt manuelle Monsterkämpfe aller drei Klassen, Teamhilfe, Meditation, Vorräte, freie Schussbahn und mögliche Seitenschritte. Der Zähler unterscheidet Solo- und Teambeispiele. Dafür ist eine neue Zustimmung nötig. Eine Ablehnung bleibt gültig. Unter **Lernarena** siehst du die Zahl der gespeicherten Beispiele und kannst sie mit dem Widerruf löschen. Ein Trainingslauf verändert die Spielwelt nicht automatisch. Unter [Server → Lernarena](https://eichenwacht.klue.de/#lernarena) zeigen wir ausschließlich zusammengefasste Laborversuche mit künstlichen Figuren. [Funktionsweise und Grenzen](docs/LERNARENA.md)

![Lichtfurt bei Tag](client/vergleich/tag-town0.jpg)

**Mühlbach · 1.3.87** · In [Lichtfurt](https://eichenwacht.klue.de/lichtfurt.html?lang=de) fließt ein kleiner Bach von der Nordmauer unter dem Rad der Zimmerei hindurch. Er verschwindet unter der Straße und tritt in der nächsten Gasse wieder hervor. Die Schutzzone erkennt ihr weiter an der Anzeige unter dem Ortsnamen. Die Kreise am Boden sind entfallen.

**Zehn Ortsbilder · 1.3.86** · In der [3D-Galerie](https://eichenwacht.klue.de/ortschaften.html?lang=de#ort-goldhain) führt „Im Spiel“ durch die zehn regionalen Gebäude. „Bauentwürfe“ zeigt die Vorlagen. In Goldhain kannst du vor der Tür des Juweliers unter den Arkaden hindurchlaufen. Die Säulen geben Deckung. Die Läden und Gasthäuser stehen weiterhin an den vertrauten Stellen.

**Regionale Architektur · 1.3.85** · Öffne [Goldhains Kronenarkaden](https://eichenwacht.klue.de/ortschaften.html?lang=de#stil-goldhain). Die Pfeile neben der Auswahl führen durch zehn Entwürfe. Ziehe das Modell zum Drehen und Neigen oder nutze bei ausgewählter Ansicht die Pfeiltasten. Vergleiche die Größe mit der Spielfigur und verschiebe die Uhrzeit für die Fensterbeleuchtung. Die Studien sind eine Vorschau auf die [zweite Ausbauphase](docs/ORTSCHAFTEN.md).

**Neu in 1.3.84** · Auf der Karte sind Stadtmauern, offene Tore und Gartenzäune eingezeichnet. Die Hausgrundrisse zeigen, welche Gassen durchgängig sind. Das Handbuch führt zu den [Toren in Lichtfurt](HANDBUCH.md#stadttore-in-lichtfurt) und zu beiden Übungsplätzen.

**Ortschaften und Wetter · 1.3.83** · Vergleiche die Bögen in [Südkap](https://eichenwacht.klue.de/ortschaften.html?lang=de#cape-house-tall) mit den geschnitzten Giebeln in [Nordlicht](https://eichenwacht.klue.de/ortschaften.html?lang=de#northern-house-small). Schilder und Waren zeigen dir, wo du zum Beispiel die [Bäckerei](https://eichenwacht.klue.de/ortschaften.html?lang=de#bakery) oder die Schmiede findest. Die Stadtmauern stehen nur am äußeren Rand. Im Norden liegt Schnee auf den Dächern und am Straßenrand.

**Sonderbauten · 1.3.82** · In der [3D-Galerie](https://eichenwacht.klue.de/ortschaften.html?lang=de#house1) kannst du mit **Größenvergleich** eine Spielfigur neben das Gebäude stellen oder wieder ausblenden. Die drei Spielerhäuser stehen weiter auf ihren bisherigen Grundstücken. Auch Höfe, Mühlen, Lager, Türme, Kapelle, Tore und Schloss haben neue Proportionen.

**Ortschaften · 1.3.81** · Die [Ortschaften](docs/ORTSCHAFTEN.md) haben neue Hausgrundrisse, Gassen und Gärten. Zum Üben gehst du vom Markt in Lichtfurt durch das Nordtor und hältst dich links. Bei Garrik kannst du aus 12 m anstürmen. Hinter seinem Platz führt der Weg zu Elaras 30 m langer Schussbahn. Die Markierungen helfen, die Reichweite der eigenen Waffe einzuschätzen. Auf der anderen Seite des Nordtors findest du Sivras Runenwerkstatt.

**Lichtfurt 3D · 1.3.80** · [Begehbare Vorschau](https://eichenwacht.klue.de/lichtfurt.html) unter Ortschaften. Wähle eine der sechs Stationen. Mit Steuerkreis, WASD oder Pfeiltasten laufen und zum Umsehen ziehen. Die Übersicht markiert die eigene Position. Tag und Abend lassen sich umschalten. [Entwurf und nächste Schritte](docs/ORTSCHAFTEN.md). Der Rundgang ist unabhängig vom Spielstand.

**Neu in 1.3.79** · Öffne nach der Anmeldung in der Figurenwahl **Gemeinschaft & Belohnungen**. Nach dem ersten [Feedback](https://eichenwacht.klue.de/feedback) mit Spielkonto einmal aktualisieren und bei einer sicher abgemeldeten Figur **Abholen** wählen. Jede Sternezahl zählt. Du erhältst 50 Gold, fünf Heiltränke, fünf Brot und den wählbaren Titel „Stimme des Reiches“. Noch vorhandene frühere Kontobewertungen zählen mit.

**Freunde werben** · Sobald du eine Figur hast, kannst du den persönlichen Link kopieren, als QR-Code zeigen oder auf unterstützten Geräten teilen. Der Code gilt nur bei der Registrierung neuer Konten. Die erste neu erstellte Figur erhält automatisch 25 Gold, drei Heiltränke und fünf Brot.

| Aktive Spielzeit des neuen Kontos | Für das neue Konto | Für die Einladung |
| --- | ---: | ---: |
| 30 Minuten | 50 Gold | 50 Gold |
| 2 Stunden | 100 Gold | 100 Gold |
| 5 Stunden an mindestens drei Tagen | 150 Gold | 200 Gold |

Die Stufen addieren sich. Ein Tag zählt ab fünf aktiven Minuten nach Berliner Zeit. Bewegung, Kampf und Fertigkeiten zählen, dauerhaftes Herumstehen bringt keinen Fortschritt. Nach zwei Stunden zählt eine Einladung für die Titel „Wegweiser“ (1), „Botschafter des Reiches“ (10) und „Legende der Eichenwacht“ (50). Wähle den Titel pro Figur in der Figurenwahl. Er erscheint auch in der Rangliste.

**Neu in 1.3.78** · An steilen Stellen rauschen die Bäche schneller durch schmale Rinnen. Hinter Wasserfällen breiten sie sich in ruhigeren Becken aus. Das Wasser teilt sich vor Steinen und fließt dahinter wieder zusammen.

**Neu in 1.3.76** · Die Weltkarte erklärt ihre Tasten beim Gedrückthalten. In 3D zeigt ein Regler den aktuellen Neigungswinkel in Grad. Am Ufer watest du zunächst und gehst dann fließend ins Schwimmen über. Tempo und Schwimmtraining gelten ab dem ersten Schritt ins Wasser.

**Neu in 1.3.75** · Weltkarte mit Relief und drehbarer 3D-Ansicht. Weizenfelder folgen dem Hang. Die Teleport-Eingabe erkennt auch kopierte Minuszeichen.

**Neu in 1.3.74** · Die Band singt in vier Sprachen. Du kannst im Wirtshaus eine andere Gesangssprache wünschen. Unter den Lebensbalken zeigen Monster ihre elementaren Schwächen und Widerstände. Runen ab Selten werden weltweit gemeldet. Zehn kleine Bäche führen aus dem Hochland zu den bestehenden Gewässern. Sie lassen sich zu Fuß überqueren.

**Neu in 1.3.70** · Der Autoangriff unterstützt dich gegen bereits beteiligte Gegner. Wer selbst angreift, nutzt die volle Waffenreichweite und das volle Tempo.

**Seit 1.3.67** · Taktische Deckung für direkte Angriffe und Flächenzauber.

**Seit 1.3.66** · 180° Angriffswinkel, animierte Seitenschritte und Rückwärtsgang für Menschen und KI sowie ein abschaltbarer automatischer Standardangriff.

**Neu in 1.3.65** · [Fortschritt in allen 47 Fertigkeiten](docs/FERTIGKEITEN.md) mit Übungspunkten und dauerhaft sicheren Rängen. Im Buch kannst du H von „Heim & Tiere“ auf „Heilung“ übertragen und später wieder freigeben. Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) findest du [22 neu arrangierte Wirtshauslieder](docs/AUDIO.md) auf Deutsch und Englisch.

**Neu in 1.3.64** · [Kampfvorrat und Alchemie](docs/KAMPFVORRAT.md) · Öffne **C → Kampfvorrat auffüllen** und wähle Schule und Dauer. Aus deinem bisherigen Verbrauch schätzt das Spiel die Mengen für 10, 20 oder 30 Minuten. Ohne Verlauf gibt es ein Startrezept. Bei eigenen Mengen hebt die Leiste die Zeitwahl auf. Eine neue Kampfzeit berechnet die Ziele neu. Die Kräuterwahl bestimmt die Zutat für die genannten Rezepte. Prüfe fehlende Zutaten und starte bei Bedarf nur die mögliche Teilmenge.

Bleib zu Fuß stehen. Pro Ansatz vergehen 0,6 Sekunden. Du siehst Bestand und Ziel, die verbleibende Zeit und deine Übung im jeweiligen Beruf. Nur abgeschlossene Ansätze kosten Zutaten und geben Übung. Du kannst abbrechen oder weggehen. Auch Kampf unterbricht die Serie. Die Anzeige an Zaubern und Kampfkünsten zählt ganze Anwendungen aus Beutel und Rucksack. Mana, Ausdauer und Abklingzeiten gelten zusätzlich. Fehlt Material, tippe außerhalb des Kampfes auf das Symbol.

**Neu in 1.3.63** · Unterhalte dich mit den Musikern und verhandle über Lieder aus allen sieben Wirtshäusern. Bitte auch um Gesang auf Deutsch oder Englisch.

**Neu in 1.3.62** · Im Wirtshaus kannst du dir für die ganze Gaststube [ein Lied wünschen](#musikwünsche). Alle fünf Bandmitglieder nehmen Wünsche an, auch per Sprache.

**Neu in 1.3.61** · „Wer mag mit zum Orklager?“ im Regionschat erreicht KI-Figuren im Umkreis von 40 Metern. Sie antworten dort und können dich begleiten. Ohne Ortsnamen gilt das nächste Lager. Mit „Region, wer kommt mit zur Dornenwacht?“ kannst du auch beim Diktieren ein bestimmtes Lager wählen.

**Neu in 1.3.60** · Im Teamchat genügt die normale Nachricht. „Merle, kommst du mit?“ spricht eine Figur direkt an. Bei „Wer kommt mit?“ entscheiden die KI-Gefährten einzeln, ob sie antworten. Das funktioniert auch beim Diktieren.

**Neu in 1.3.59** · Frag im Team „Was machen wir jetzt?“ oder „Sollen wir die Bären erlegen?“. Die KI-Gefährten können sich beraten und auch widersprechen. In jedem Buch findest du bei erlernten Fähigkeiten **Taste wählen**.

**Neu in 1.3.58** · Besiegte Monster fallen zu Boden und zerfallen nach wenigen Sekunden in Funken. Champions und Weltbosse hinterlassen letzte Worte. Die Beute erhältst du sofort. Die Geräusche steuerst du über die Lautstärke für Effekte.

Unter **Team** findest du freie Figuren und Teams im Umkreis des Regionschats. Bei Tharion und Sivra kannst du die **magische Übungspuppe** antippen oder **Runen ausprobieren** wählen. Wähle zum Beispiel **Winterjäger** und dann **Probekampf**. Neben den Grundwerten siehst du die Ausdauer, die ein kritischer Treffer auf das verlangsamte Ziel zurückgibt. Mit **Leeren** startest du deine eigene Kombination. Die Leihsteine bleiben in der Werkstatt.

**Neu in 1.3.57** · In allen sieben [Wirtshäusern](#musik) läuft das Programm auch bei leerer Gaststube weiter. Beim Eintreten hörst du die Band an der aktuellen Stelle. **Nächstes Stück** gilt nur für dich und diesen Besuch.

**Neu in 1.3.55** · Öffne unter [Server → Die Abenteurer von Eichenwacht](https://eichenwacht.klue.de/#abenteurer) **Profil & Chronik**. Ziehe die Figur zum Drehen oder nutze nach dem Fokussieren die Pfeiltasten. Die aufklappbaren Abschnitte zeigen Ausrüstung, Runen, Fertigkeiten und Beziehungen zu anderen KI-Figuren. Unter den Karten wechselt die [Abenteuerchronik](docs/KI-WEB.md) zwischen heute und sieben UTC-Tagen. Die Aufzeichnung läuft seit 1.3.54.

**Neu in 1.3.54** · Auf der [Homepage unter Server → Die Abenteurer von Eichenwacht](https://eichenwacht.klue.de/#abenteurer) siehst du die KI-Figuren dieser Welt. Tippe auf den Stern, um sie in diesem Browser vorzumerken. „Nur Favoriten“ grenzt auch die Zahlen auf deine Auswahl ein. Ränge zählen jeden neu erreichten vollen Fertigkeitsrang. Der Tag wechselt um 00:00 UTC.

**Neu in 1.3.53** · Beim [Vorlesen](#sprachausgabe) mehrteiliger Aufträge und Gespräche bereitet das Spiel den nächsten Abschnitt schon während der laufenden Stimme vor.

**Neu in 1.3.52** · KI-Figuren bitten bei [Teams in ihrer Nähe](#teams-und-heilung) um Aufnahme. Bei einem Weltboss oder Ereignis siehst du den Anlass. Sie verfolgen eigene Ziele für Weltbosse und Runenwörter. [Freies Geleit](#karma-und-stadtwachen) zeigt seine Restzeit an und endet bei einem neuen Vergehen.

**Neu in 1.3.51** · Unter **Team → Teams in der Nähe** kannst du bestehende Teams im Umkreis des Regionschats um Aufnahme bitten.

**Neu in 1.3.50** · Mit „Greift Graurücken nicht an!“ oder „Graurücken ist zu stark, zieht euch zurück!“ kannst du KI-Abenteurer im Regionschat warnen. Nach einem verlorenen Kampf starten sie von sich aus keinen neuen Versuch gegen dieselbe Erscheinung.

**Betrieb ab 1.3.49** · Die optionale [Turmwache](turmwache/README.md) beobachtet den Spielbetrieb. Der Diagnoseagent kann bei unbekannten Störungen und nach erfolglosen Reparaturen selbstständig Messwerte abfragen und Gegenprüfungen vorschlagen. Mit gesondert aktiviertem Helfer kann der zuständige Admin einen einzelnen Backup-Upload freigeben. Für Spieler ändern sich weder Rechte noch Bedienung.

**Neu in 1.3.48** · Unter **Welt verwalten → KI-Abenteurer → Aktualisieren** siehst du die aktuelle Aufgabe, die Bewaffnung als Kampfrolle und je nach Situation den Grund für die Entscheidung. Freie Abenteurer bringen Überschüsse auch gezielt zum nahen Markt.

**Neu in 1.3.47** · KI-Figuren können am Markt überschüssige Waren aus ihrem Beruf anbieten und fehlende Zutaten für die eigene Herstellung von Menschen kaufen. Jede Figur bezahlt mit ihrem eigenen Gold.

**Neu in 1.3.46** · Je nach Persönlichkeit wählen Geächtete ihre Ziele unterschiedlich. Nach einer Wiederbelebung meiden sie dich zwei Minuten. Gute KI-Gefährten helfen gegen einen beobachteten Überfall durch eine rote KI.

**Neu in 1.3.45** · Bekannte KI-Figuren treffen sich im Wirtshaus. Bitte im Team eine befreundete Figur mit „Merle, schreib mir“ um einen privaten Brief beim nächsten Login. Verwende den tatsächlichen Namen. „Merle, keine Post“ widerruft die Bitte.

**Dungeonteam ab 1.3.139** · In der Nähe eines Eingangs kann dir dein KI-Team in dieselbe Dungeoninstanz folgen. KI-Gefährten helfen bei Siegeln und öffnen mit eigenen Dietrichen Truhen und Zellentore, wenn du kurz dort wartest. Hinter einem Tor kann ein Hinterhalt lauern. Bei Dungeontruhen, Zellenschätzen und Kronenschätzen teilen sich lebende Teammitglieder im Umkreis von 18 m auf derselben Ebene und in derselben Instanz das Gold. Einzelne Funde gehen reihum. Die Person am Schloss übt Schlösserknacken. Nur sie verbraucht einen Dietrich. Fehlt der KI ein Dietrich, kann sie aus eigenem Eisenerz welche herstellen. Die Truhe hinter einem geöffneten Gitter braucht keinen weiteren Dietrich.

**Neu in 1.3.43** · Unter **KI-Abenteurer** siehst du das aktuelle Vorhaben einer Figur. Sie kann über mehrere Spielphasen auf ein Trainingsziel, Reittier oder einen Begleiter hinarbeiten.

**Neu in 1.3.42** · Im Teamchat verstehen KI-Spieler „Warte hier 2 Minuten“, „Treffpunkt hier“, „Heile mich bitte“, „Bereit?“ und „Abbrechen“. Bei einem Treffpunkt zählt deine Position beim Absenden. Vorangestellte Namen sprechen einzelne Mitglieder an.

**Neu in 1.3.41** · KI-Mitglieder schützen bedrängte Magier und Schützen, helfen bei der Heilung und ziehen sich bei Gefahr hinter die Front zurück.

**Neu in 1.3.40** · KI-Gruppen gehen auf freier Fläche versetzt und warten kurz auf Nachzügler. In allen sieben Wirtshäusern können dir reisende KI-Abenteurer auf einer Rast begegnen.

**Neu in 1.3.39** · KI-Spieler erinnern sich an Heilung im Kampf, gemeinsame Siege und Überfälle. Grüße nach einem Kampf dein KI-Teammitglied mit „Hallo“ im Teamchat. In der Weltverwaltung zeigt **KI-Abenteurer → Beziehungen** die letzten Erlebnisse und wie vertraut euch die Figur ist.

**Neu in 1.3.38** · [KI-Abenteurer](docs/KI-SPIELER.md) unterscheiden sich in zehn Charakterzügen. In der Weltverwaltung unter **KI-Abenteurer → Profil und Zeiten bearbeiten → Persönlichkeit** kannst du jeden Wert von 1 bis 5 wählen. Automatisch leitet ihn aus der Figur, Vorlage und Gesinnung ab. Bestehende Figuren erhalten feste Werte. Unter **Aktualisieren** siehst du die Schwellen für Tränke, Teamheilung und Teamsuche.

**Neu in 1.3.37** · [Ausrüstung an vier Völkern vergleichen](https://eichenwacht.klue.de/voelker.html?set=5). Wähle eine Rolle, ein Körpermodell und ein Set von I bis V. Umhang, Helm und Schmuck kannst du einzeln ändern. Beobachte den Sitz beim Sprint und beim Bogenschuss. Die Vorschau verändert deine Spielfigur nicht.

**Neu in 1.3.36** · [Acht mythische Runen ansehen](https://eichenwacht.klue.de/#runen). Wähle **Mythisch** und wechsle das Ausrüstungsteil. Im Spiel zeigt **Rucksack → Runenwerkstatt → Mythische Rituale** die passenden legendären Runen und deine Fragmente. Taron verkauft Fragmente für Bossmarken. Tharion führt das Ritual in Goldhain aus. Unter **Einstellungen → Anzeige → Runeneffekte** kannst du die Effekte gesondert regeln. Im Adminprofil unter **Test-Runen → Mythisch** lässt sich jede Kraft ohne Verbrauch testen.

**Neu in 1.3.34** · [Alle 25 Runen in 3D vergleichen](https://eichenwacht.klue.de/#runen). Wähle eine Waffe, Brustschutz, Armschienen, Stiefel oder ein Amulett. Pro Platz stehen fünf Runen zur Auswahl. Wähle **Legendär** und tippe auf **Leuchten auslösen**. Die Blutrune pulsiert zum Griff, die Wächterrune zeichnet einen Schild und die Windrune umspielt die Knöchel. Im Spiel bestimmt die Güte der eingesetzten Rune den Effekt. In der 3D-Ansicht wiederholt **Ansicht zurücksetzen** die Animation.

**Neu in 1.3.29** · Beim Runenmeister in Goldhain öffnet **„Tharion, erklär mir die Runen“** eine freiwillige Einführung mit fünf kurzen Abschnitten und Sprachausgabe. Unter **Figur → Runenbuch** oder **Rucksack → Runenwerkstatt → Runenbuch** siehst du alle zwölf [Runenwörter](HANDBUCH.md#runenwörter-ab-seltener-güte). Drei passende angelegte Runen ab Selten aktivieren ein Wort. Im Adminprofil kannst du die Kombinationen direkt im Buch testen.

**Runenwörter** · Unter **Rucksack → Runenwerkstatt → Runenwörter** siehst du für jede Kombination, wie viele passende Runen du besitzt und wie viele du trägst. Vergleiche die Boni vor und nach dem Wechsel und prüfe die Gesamtkosten. Beim Runenmeister kannst du alle nötigen Änderungen gemeinsam bestätigen.

**Runen einsetzen** · Bei Sivra und Tharion kannst du Runen einsetzen und unversehrt entnehmen. Wähle im Rucksack die **Runenwerkstatt**. Nur angelegte Stücke und die gezogene Waffe geben Boni. Für alte Gravuren gibt es je 50 Staub und pro betroffener Figur einmal eine seltene Wahlrune samt kostenlosem Einsetzen. Den Brief findest du in der Werkstatt.

**Runen testen** · Im eigenen Adminprofil öffnest du nach `/test 100` im Rucksack die **Runenwerkstatt → Test-Runen**. Die Auswahl ist vorübergehend. Mit dem dauerhaften Beta-Start 50 oder 75 erhältst du in der Werkstatt je Platz eine echte Rune deiner Wahl samt Gold und Staub für einmal Einsetzen und Entnehmen. Für die epische Auswahl auf 75 gehst du zu Tharion in Goldhain.

**Neu in 1.3.27** · Öffne die **Runenwerkstatt** im Rucksack und wähle den Weg zu Sivra oder Tharion. Vor Ort öffnet ein Tipp auf den Namen oder **Runen** die Werkstatt. Unter **Mit Leihsteinen üben** kannst du jede der 25 Runenarten kostenlos verschmelzen und in 3D ansehen.

**Neu in 1.3.26** · Vergleiche die Formen der Ausrüstung von I bis V und wähle in der 3D-Ansicht **Anprobieren**. Die Runenwerkstatt zeigt dir unter **Sockelvorschau** passende Stücke samt Kosten. Nach einem KI-Angriff kannst du zwölf Sekunden lang ohne Zielwahl zurückschlagen. Mit ausgewähltem Gegner heilst du dich selbst.

**Neu in 1.3.25** · Wähle im Rucksack oder Charakterfenster einen Gegenstand und öffne **3D**. Ziehen dreht ihn, + und − zoomen. Vergleiche I bis V ohne Umrüsten. Über **Rucksack → Runenwerkstatt** kannst du neue Runen prüfen und schützen. Sivra in Lichtfurt und Tharion in Goldhain zerlegen, verschmelzen und formen sie um. [Runen in 3D ausprobieren](https://eichenwacht.klue.de/#runen) · [Runenkunst](docs/RUNENKUNST.md) · [3D-Ausrüstung](docs/AUSRUESTUNG_3D.md)

**Neu in 1.3.12** · Alle acht Weltbosse haben ein eigenes Orchesterthema mit vier Stufen und einem eigenen Siegesstück. Wähle im [Hörraum](https://eichenwacht.klue.de/#hoerraum) unter **Weltboss** einen Gegner und wechsle beim Hören die Phase.

**Neu in 1.3.11** · Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) kannst du unter **Kampf** alle sechs neuen Orchesteraufnahmen hören. Im Spiel wechseln sich je zwei Stücke im offenen Land, im Norden und in den Verliesen ab.

**Neu in 1.3.10** · Unter **O → Ton & Stimme → Schritte & Hufe** kannst du deine Bewegungsgeräusche abschalten. Der Regler beginnt bei 25 % des bisherigen Pegels. Beim Einschalten kommt dein letzter Wert zurück. Der Effektregler bleibt übergeordnet. Die [Leistungsanzeige](#die-grafik-vergleichen) hält Details zu kurzen Aussetzern für 30 Sekunden fest.

**Neu in 1.3.9** · Sechs Themen begleiten dich durch Stadt und Wildnis. Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) kannst du unter **Orchester** alle Stücke einzeln abspielen.

**Neu in 1.3.8** · Über **O → Ton & Stimme → Raumklang** wechselst du zwischen dem bisherigen und dem räumlichen Spielton. Die Einstellung bleibt im Browser gespeichert. Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) kannst du jedes Geräusch mehrmals antippen, um verschiedene Varianten zu hören.

**Neu in 1.3.7** · Im [Hörraum](https://eichenwacht.klue.de/#hoerraum) kannst du Musik und Geräusche ohne Anmeldung ausprobieren. Beim Wurzelkönig wählst du selbst die Kampfphase. Im Spiel verändert sich die Musik mit dem Kampf.

**Neu in 1.3.6** · Sieben Wirtshäuser spielen jeweils vier eigene Lieder mit Gesang von CHiAKi (DiffSinger). Die Band singt in der gewählten Spielsprache. [Alle Titel und Spielzeiten](docs/AUDIO.md).

**Neu in 1.3.5** · Am Adlertor in Falkenfels und am Frosttor in Frostwacht führt die Poststraße zwischen den Pfeilern hindurch. In Falkenfels stehen Bäckerei und Wirtshaus auf gegenüberliegenden Straßenseiten.

Auf Tablets liegen die drei Spezialangriffe nebeneinander über Sprung und Hauptangriff. Rechts wirkt ein Tipp auf einen Zauber direkt. Tippe den gewünschten Gegner direkt an. Ohne Ziel wirken Angriffszauber in Blickrichtung. **Skills → Schlafen & Figur wechseln** erscheint, wenn du dort schlafen kannst.

**Seit 1.3.4** · Magier, Krieger und Jäger haben dieselbe Buchansicht. Die 16 Favoritenplätze je Buch verteilen sich in der Standardbelegung gleichmäßig auf die Gruppen mit erlernten Fähigkeiten. Magier haben drei Gruppen, Krieger und Jäger jeweils vier. Über **Ordnen** kannst du die Plätze frei auf die Gruppen verteilen. **✓** bedeutet erlernt. **★** kennzeichnet die Favoriten rechts. Tippe in einer leeren Gruppe auf **+**. Wähle im Buch eine erlernte Fähigkeit und tippe auf **☆ Favorit**. Bei voller Leiste wählst du unter **Favorit ersetzen** den bisherigen Favoriten aus. Ändere die Belegung außerhalb des Kampfes. **Ordnen → ↺** setzt die eigene Sortierung des aktiven Buchs zurück.

**Kampfleiste** · Rechts löst du deine Favoriten aus. Bei Jagdkünsten mit Bodenziel tippe anschließend in die Welt. Der Stern an der Minikarte öffnet das Buch deiner Kampfschule. Im Abenteuerprofil geht das auch mit **B**. Mit **×** oder **Esc** schließt du es. Unter **Zahnrad → Steuerung & Konto → Kampfsteuerung** wählst du zwischen **Tastenblock** (Standard, Sprung links vom Angriff) und **Daumenbogen** (Sprung über dem Angriff). Die Wahl gilt sofort und bleibt in diesem Browser gespeichert. Der größte Knopf bleibt für Angriff oder Interaktion reserviert. **Willenskraft** liegt bei den Skills und leuchtet bei Kontrolleffekten auf. Die verbleibende Wartezeit siehst du auf der Taste.

**Seit 1.3.1** · Auf jeder Ebene warten acht [Verlieszellen](HANDBUCH.md#verlieszellen). Lies den Aushang im Vorraum, öffne ein Gitter mit **E** oder der Aktionstaste und einem Dietrich und erkunde die Zelle. Schätze, Hinterhalte und neun persönliche Rettungsaufträge warten auf dich.

**Seit 1.3.0** · Die vier [Dungeons](#reisen-und-überleben) haben 83 neue Kammern. Such hinter den alten Hallen nach dem versetzten Siegel und zwei weiteren Truhen je Ebene. Bereits aktivierte Siegel bleiben erhalten.

**Seit 1.2.1** · Auch Krieger und Jäger können ins Leere schlagen oder schießen. Ohne Auswahl zielst du in Blickrichtung. Für eine Schutzgeste ohne Partner wählst du im Kriegerbuch **Ohne Ziel**. Ausdauer, Material und Abklingzeit fallen auch dann an, wenn du niemanden triffst.

**Seit 1.2.0** · Mit **B** oder dem Buchsymbol öffnest du das [Kampfbuch](HANDBUCH.md#kampfkünste-in-lichtfurt) deiner Waffe. Mit den Reitern wechselst du zwischen Magie, Krieger und Jäger. In Lichtfurt helfen dir Garrik und Elara mit Übungen und Unterricht. Beide neuen Bücher starten mit je zwei erlernten Fähigkeiten und einem persönlichen Startvorrat. Deine bisherige Figur bleibt erhalten.

## Wegweiser · Zwei Lesepfade

Diese Anleitung richtet sich an zwei Gruppen. Nach der gemeinsamen Einleitung oben kannst du direkt in den passenden Bereich springen:

### A · Für Spieler

Alles rund um den Einstieg, Bedienung am PC und iPad, Geschichte, Kampf, Magie, Gemeinschaft, Erkundung, Dungeons und Eigenheim (→ [direkt zu Lesepfad A](#lesepfad-a--für-spieler)):

- **Einstieg & Bedienung:** [Eine Runde beginnen](#eine-runde-beginnen) · [Die Grafik vergleichen](#die-grafik-vergleichen) · [Aussehen und Kleidung](#aussehen-und-kleidung) · [Steuerung](#steuerung) · [Auf dem Tablet spielen](#auf-dem-tablet-spielen) · [Sprachausgabe](#sprachausgabe) · [Musik](#musik) · [Rasten und Abmelden](#rasten-und-abmelden)
- **Geschichte & Aufträge:** [Die achte Glocke](#die-achte-glocke) · [Die zweite Hauptgeschichte](#die-zweite-hauptgeschichte) · [Hirschwurf](#hirschwurf) · [Gespräche am Stadtplatz und am Markt](#gespräche-am-stadtplatz-und-am-markt) · [Nebenaufträge in den fünf Orten](#nebenaufträge-in-den-fünf-orten)
- **Charakter, Kampf & Magie:** [Fertigkeiten und Rangliste](#fertigkeiten-und-rangliste) · [Schnelltasten und Ausrüstung](#schnelltasten-und-ausrüstung) · [Charakter und Ausrüstung](#charakter-und-ausrüstung) · [Spezialangriffe und Weltbosse](#spezialangriffe-und-weltbosse) · [Freie Angriffe und Treffsicherheit](#freie-angriffe-und-treffsicherheit) · [Mit dem Bogen kämpfen](#mit-dem-bogen-kämpfen) · [Bei Alrik zaubern lernen](#bei-alrik-zaubern-lernen) · [Anhaltende Flächenzauber](#anhaltende-flächenzauber) · [Feuer und Frost in der Landschaft](#feuer-und-frost-in-der-landschaft)
- **Gemeinschaft & Ruf:** [Karma und Stadtwachen](#karma-und-stadtwachen) · [Teams und Heilung](#teams-und-heilung) · [Gilden](#gilden)
- **Welt, Dungeons & Eigenheim:** [Tiere und Monster](#tiere-und-monster) · [Gefahrenstufen und Orklager](#gefahrenstufen-und-orklager) · [Bauernhöfe und Ernte](#bauernhöfe-und-ernte) · [Weltereignisse](#weltereignisse) · [Flüsse und Seen durchschwimmen](#flüsse-und-seen-durchschwimmen) · [Postkutsche und Küstensegler](#postkutsche-und-küstensegler) · [Marktviertel und Gaststuben](#marktviertel-und-gaststuben) · [Die neue Landschaft erkunden](#die-neue-landschaft-erkunden) · [Reisen und Überleben](#reisen-und-überleben) · [Ein Haus bauen](#ein-haus-bauen)

### B · Für Entwickler und Betreiber

Alles zur technischen Grundlage, Mitarbeit, Kampfbalance, eigenem Serverbetrieb, Spielständen und Administration (→ [direkt zu Lesepfad B](#lesepfad-b--für-entwickler-und-betreiber)):

- **Systemgrundlage:** [System und Architektur (ARCHITEKTUR.md)](ARCHITEKTUR.md) – Eigenentwickelter Node.js-Spieleserver, WebSockets, JSON-Persistenz, Three.js-Client ohne Build-Step und optionale Dienste.
- **Mitarbeit & Tests:** [Gemeinsam entwickeln](#gemeinsam-entwickeln) · [Kampfbalance prüfen](#kampfbalance-prüfen) · [Entwicklung](#entwicklung)
- **Eigener Betrieb & Spielstände:** [Eigener Server](#eigener-server) · [Transport und Spielstände](#transport-und-spielstände)
- **Administration & KI-Verwaltung:** [Ersten Admin einrichten](#ersten-admin-einrichten) · [KI-Abenteurer verwalten](#ki-abenteurer-verwalten) · [Figuren bearbeiten und teleportieren](#figuren-bearbeiten-und-teleportieren) · [Weltereignisse verwalten](#weltereignisse-verwalten) · [Spawnpunkte bearbeiten](#spawnpunkte-bearbeiten)

**Neu in der Entwicklung?** Die [Projektübergabe für Menschen und Agenten](docs/UEBERGABE.md) bündelt den letzten bestätigten Stand, wichtige Entscheidungen und den Einstieg in den Code. Mit `node tools/kontext.mjs` erhältst du ein kurzes Briefing für einen neuen Chat.

---

## Lesepfad A · Für Spieler

*Du suchst stattdessen Serverbetrieb, Architektur, Admin-Werkzeuge oder Entwicklung? Spring direkt zu [Lesepfad B · Für Entwickler und Betreiber](#lesepfad-b--für-entwickler-und-betreiber) oder in die [Architekturübersicht](ARCHITEKTUR.md).*

## Eine Runde beginnen

[Auf Deutsch spielen](https://eichenwacht.klue.de/spielen?lang=de) · [Play in English](https://eichenwacht.klue.de/spielen?lang=en) · [English guide](https://eichenwacht.klue.de/handbuch?lang=en)

**Sprache wechseln.** Wähle Deutsch oder English bei der Anmeldung, in der Figurenauswahl oder im Spiel unter **O → Spiel & Figur**. Beim ersten Besuch richtet sich das Spiel nach der Sprache deines Browsers. Deine Wahl wird im Konto gespeichert. Du behältst deine Figuren, Aufträge und Mitspieler.

**Zusammen spielen.** Die automatische Übersetzung ist für Welt, Region, Team, Gilde und Flüstern voreingestellt. Unter der Übersetzung öffnest du mit **Original** die ursprüngliche Nachricht. Für eine private Nachricht funktionieren etwa `/w Mirael Wo bist du?` oder `/whisper Mirael Where are you?`. Mit `/r` oder `/reply` antwortest du. Bei Namen mit Leerzeichen setzt du den Namen in Anführungszeichen.

Beide Seiten können die Übersetzung unter **O → Spiel & Figur → Chat automatisch übersetzen** ausschalten. Dann werden ihre aus- und eingehenden Nachrichten im Original zugestellt. Häufige Zurufe wie „Ich brauche Hilfe!“ erkennt der Server lokal. Für andere Nachrichten zwischen den Sprachen nutzt er den konfigurierten KI-Dienst. Bitte gib keine privaten Daten ein. Falls der Dienst ausfällt oder die Antwort unbrauchbar ist, kommt der Originaltext an. Weitere Hinweise stehen im [Datenschutz](https://eichenwacht.klue.de/datenschutz).

**Playing in English.** Choose **English** at sign-in or under **O → Game & character**. You can play, trade and join a guild with German-speaking players. Open **Original** under a translated message to check the wording. Turn off **Translate chat automatically** to send and receive only the original messages. Common calls for help work locally. Other cross-language messages may be sent to the configured AI service for translation.

Öffne die Adresse deines Spielservers in einem Browser mit WebGL 2. Falls du Eichenwacht noch in einer Version vor **0.26.0** geöffnet hast, lade das Spiel einmal neu.

**Bei Serverupdates** prüft das Spiel die Version beim Verbinden, beim Zurückkehren in den Tab und einmal pro Minute im Vordergrund. Bei einer neuen Version lädt es die Seite automatisch neu. Nach einem geplanten Neustart kannst du innerhalb von 90 Sekunden im selben Tab automatisch mit deiner aktiven Figur weiterspielen. Dafür dient eine einmalige Bestätigung ohne gespeichertes Passwort. Dauert der Wechsel länger oder ist der Sitzungsspeicher gesperrt, meldest du dich wieder an. Ein Neustart mit gleicher Version löst keinen Seitenwechsel aus.

Auf deinem eigenen Gerät kannst du beim Anmelden oder Registrieren **Auf diesem Gerät angemeldet bleiben** auswählen. Nach 30 Tagen ohne Anmeldung läuft die gespeicherte Anmeldung ab. Über **Abmelden** entfernst du sie für dieses Gerät. Lass das Häkchen auf gemeinsam genutzten Geräten frei.

1. Wähle **Registrieren**. Dein Kontoname braucht 3–24 Zeichen und beginnt mit einem Buchstaben oder einer Ziffer. Das Passwort braucht 12–128 Zeichen. Später verwendest du **Anmelden**. Verwahre den einmal angezeigten Wiederherstellungscode sicher. Über **Passwort vergessen?** setzt du damit das Passwort zurück und erhältst einen neuen Code. Unter **Figurenauswahl → Kontoschutz → Passwort ändern** gibst du dein aktuelles Passwort und zweimal das neue ein. Andere Sitzungen enden, gespeicherte Anmeldungen verfallen. Der Wiederherstellungscode bleibt gültig. Dort kannst du auch einen neuen Code erzeugen.
2. **Alte Figur behalten**. Benutze dasselbe Browserprofil und dieselbe Adresse einschließlich Protokoll und Port wie früher. Wähle nach der Anmeldung **Übernehmen** neben der alten Figur. Das funktioniert, solange der Browser ihren bisherigen Schlüssel noch besitzt. Eine übernommene Figur ist fest diesem Konto zugeordnet. Lösche die Websitedaten vorher nicht.
3. Über **Neue Figur** wählst du einen Namen, Geschlecht, Volk, Hautton, Haarfarbe, Frisur und Akzentfarbe in einer 3D-Vorschau. Jedes Konto hat sechs Plätze. **Spielen** öffnet die Welt. Wenn dieselbe Figur auf einem anderen Gerät online ist, wähle **Übernehmen** und bestätige. Das bisherige Gerät wird abgemeldet. Deine Figur bleibt im Spiel, behält ihr Team und alle laufenden Abklingzeiten. Die Bewegung stoppt beim Wechsel. Kämpfe laufen weiter. Über **O** wechselst du Figuren oder meldest dich ab. Nach einem gewöhnlichen Verbindungsabbruch meldest du dich erneut an.
4. Neue Figuren beginnen **Die verschwundene Lieferung** bei Mira. Folge dem türkisen Ziel zur Wache vor dem Nordtor. Nach dem ersten Gegner öffnest du die Kiste mit einem Dietrich oder dem Schlüssel am Wagen. Befreie den Händler, kehre zum Stillen Hirsch zurück und hole unter **J** offene Prämien ab. Für alle sieben erledigten Schritte bekommst du einmalig einen Nebelumhang (Magieresistenz 10). Mit **Startpfad beenden** werden die normalen Aufträge freigegeben. Unter **J** kannst du Schritte nachholen und freiwillige Übungen wählen. Bestehende Figuren behalten ihre bisherigen 18 Übungen. Unter **K** kannst du einen von neun [persönlichen Wegen](docs/ABENTEUER.md) wählen und jederzeit wechseln. Nach dem Startpfad findest du unter J → Meine Abenteuer deine Sammlungen und Ehrentitel. Tippe auf einen verdienten Titel, um ihn zu tragen oder abzulegen. Für ein Lied bleibe zehn Sekunden bei derselben Darbietung. Champions und Weltbosse zählen bei voller Beutechance. Beim Diebesauftrag holst du das Schmugglerbuch selbst, wenn die Wache wegschaut. Bleib bis zum Griff in die Truhe unentdeckt und gib das Buch ab. Unter J → Meine Abenteuer → Erinnerungsstücke wählst du Umhang, Rückenschmuck und Geschirr ohne Wertebonus. Rucksack und Charakter zeigen den Vergleich samt Setbonus. Unter Charakter → Vorlagen speicherst du drei Ausrüstungen mit Favoriten und Schnellplätzen. Wechsle außerhalb des Kampfs. Tastenkürzel bleiben auf dem jeweiligen Gerät.
   Unter Team → Kontakte kannst du Personen in der Nähe anfragen, annehmen, entfernen oder blockieren. KI-Figuren erinnern sich an Hilfe und Rivalität. Bei Vertrauen kannst du um einen Brief bitten. Nach einer Niederlage öffnet „Letzte 12 Sekunden“ den Rückblick. Unter Team → Kampfbericht kannst du deinen letzten Sieg im Verlies oder gegen einen Weltboss samt Beute freiwillig mit beteiligten Teammitgliedern teilen. Die Freigabe endet nach spätestens 30 Minuten oder mit der Sitzung.
   Beim Figurenwechsel oder Abmelden kannst du am Feuer oder im geeigneten Haus schlafen. Ohne Schlaf bleibst du draußen bis zum Ende von 60 gefahrlosen Sekunden angreifbar. Nach Kampf oder Verfolgung beginnt die Frist neu. Im sicheren Ort kannst du sofort gehen. Unter Aufträge → Deine Rückkehr siehst du die letzte Reise und offene Ziele.
   Unter Aufträge und auf der Karte siehst du die Folgen eines Weltereignisses für den nächsten Ort. Spende dort unter freiem Himmel einmal Material oder wähle nach dem Kampf am Versorgungswagen „Geleitschutz übernehmen“. Bleibe im Umkreis von 6 m. Bei einem Hinterhalt hält der Wagen an. Geh nach vorn und beschütze den Fuhrmann. Fällt er, scheitert die Eskorte. Unter Aufträge kannst du das Geleit beenden. Sieg, Lieferung und Eskorte zählen jeweils zwei Punkte. Bei vier Punkten beginnt nach dem Ereignis ein fünfminütiges Fest. Helfer erhalten 12 Gold, wenn sie gespendet oder ein Viertel des Weges begleitet haben. Die Preise einer Ware ändern sich um höchstens 10 Prozent. Ohne Hilfe kehren sie spätestens sechs Minuten nach dem Ereignis zum Normalwert zurück.
   Ein grünes ✓ über einer Person zeigt, dass du dort einen Auftrag oder ein Kapitel abgeben kannst. Die Markierung hat Vorrang vor neuen Angeboten. Im Auftragsbuch und auf der Karte steht beim Ortsziel das zugehörige Weltereignis. Beim Wintereinbruch bringt ein Sieg im Eisigen Marsch zwei Punkte. Auch eine zweite Figur kann mit einer eigenen Lieferung helfen.
   Im Regionschat kannst du schreiben oder sagen „Nehmt mich ins Team auf, bitte“. Eine KI-Teamleitung in der Nähe kann dich einladen oder ablehnen. Nimm die Einladung unter Team an. Dort kannst du auch selbst eine Beitrittsanfrage stellen.
   Eine violette Raute mit „Auftrag annehmen“ zeigt, dass du für ein Kapitel einen persönlichen Auftrag brauchst. Im Kapitel führt „Persönlichen Auftrag anzeigen“ zum passenden Angebot oder Auftrag. Sammelziele zählen ab der Annahme. Gib erst den persönlichen Auftrag und danach das Kapitel ab.
   Mit KI-Gefährten kannst du in Team, Region und Gilde frei sprechen oder schreiben. Bitte etwa „Haltet kurz inne, dann folgt mir“. Eine Figur kann zusagen, nachfragen oder ablehnen. Bestätige einen offenen Vorschlag innerhalb von 90 Sekunden im selben Kreis. Bei Gefahr oder einer neuen Welle können Pläne enden.
   Jede der neun Verliesebenen zeigt auf der Karte ihre eigene Gefahr. Platten werden nach sieben Sekunden wieder scharf. Verlasse die Warnfläche oder nutze das Gegenmittel. Im grünen Rettungskern des Kolosses genügt eine Person für alle im Ring. Nach dem Kronenschatz kannst du im sicheren Eingangsbereich über die Karte für dich die Meisterprobe starten. Fallen und markierte Bossangriffe treffen dich auf dieser Ebene 25 Prozent härter.
   Im Hausmenü (H) kannst du eingelagerte Waffen, Rüstung, Bücher und verdiente Trophäen ausstellen. Die Entnahme des letzten Stücks leert den Rahmen. Lade bis zu drei Kontakte für je 30 Minuten ein. Truhe und Betten bleiben geschützt. Vor der Tür kannst du den Garten nach 20 Minuten ernten und deinen ersten eingestallten Begleiter zeigen.
   Am Marktstand unter Gesuche kannst du Rohstoffe oder Ausrüstung einer bestimmten Güte bestellen. Lege für 1, 6 oder 24 Stunden den gesamten Lohn und beim Handwerk das Material zurück. Die erste passende Lieferung schließt den Auftrag ab. Bei Ablauf oder Rücknahme bekommst du die Hinterlegung zurück. Bis zu drei eigene Gesuche sind möglich. Der Lagerbestand verändert einige Rohstoffpreise um bis zu fünf Prozent.
   Im Auftragsbuch stehen abgeschlossene Geschichten unten im Verlauf. Solange du eine Gabe wählen kannst, bleibt die Geschichte oben. Beim Stadtfest ist das gemeinsame Ortsziel erreicht. Die genannte Ware ist vor Ort bis zum Ablauf der Anzeige beim Einkauf bis zu 10 % günstiger. Unter Meine Abenteuer zeigen Haken ohne Datum Nachweise aus älteren Spielständen.

   Spiele die ersten Minuten in Lichtfurt. Sammle violette Blüten, gewinne Erz und fälle Bäume mit mehreren Hieben. Gefällte Bäume hinterlassen einen Stumpf und wachsen nach 15 Minuten nach. Erzadern brauchen 25 Minuten, Kräuter sechs und Truhen zwölf. Alle teilen sich die Vorkommen. Der Mondbrunnen füllt Leben, Mana und Ausdauer auf. Am Markt bekommst du Material, Bögen, Pfeile und Dietriche. Für Klingen gehst du zur Schmiede, für Brot zur Bäckerei.
5. Öffne **K** für die Grundwerte und Fertigkeiten. Für jede Fertigkeit steht dort, wie du sie übst und was sich dadurch verbessert. Wähle zum Zaubern **B → Zauberstab anlegen**. Unter **B** zeigt das Zauberbuch die vorhandenen und benötigten Zutaten an. Eine neue Figur hat einen kleinen Vorrat für erste Zauber.
6. Sprich in Lichtfurt mit **Mira**, der Müllerin am Stadtplatz. Im Startpfad zeigt dir die türkise Markierung den Weg. Klicke sie an oder drücke in ihrer Nähe **E**. Wähle **Mit Mira reden** für ein freies Gespräch. **J** öffnet das Auftragsbuch.

7. Gehe für deinen ersten Dungeon vom Startpunkt **30 m nach Süden**. Die **Aschengruft** liegt bei **X 0 / Z 30**. Drücke am steinernen Tor **E**. **M** zeigt die Entfernung zu beiden Eingängen. Nimm eine Fackel und einen Dietrich mit. [Beide Wege](#reisen-und-überleben).

### Eigene Figur oder eigenes Konto löschen

Wechsle über **O → Spiel & Figur → Figur wechseln** zur Figurenauswahl. Öffne unten **Figur oder Konto löschen**. Wähle **Figur löschen** neben dem richtigen Namen, um einen Platz freizugeben. **Konto löschen** entfernt das ganze Konto mit allen angezeigten Figuren und meldet alle Geräte ab. Gib den angezeigten Namen exakt und dein aktuelles Passwort ein. Prüfe den Namen in der letzten Rückfrage. Bis dahin kannst du abbrechen.

Fortschritt, Inventar, Häuser samt Inhalt, Boote und Angebote gehen verloren. Der Wiederherstellungscode hilft nur bei vergessenen Passwörtern. Die betroffenen Figuren müssen auf allen Geräten das Spiel verlassen haben. Übergib vorab eine Gildenleitung oder löse die Gilde auf. Bei einer laufenden Würfelrunde oder einem besetzten Boot warte auf das Ende der Runde oder den Ausstieg der Gäste. Die Serverleitung kann ihr Konto erst nach Auswahl eines anderen aktiven Admins als Nachfolge löschen.

## Die Grafik vergleichen

[Spiel mit Leistungsanzeige öffnen](https://eichenwacht.klue.de/spielen?leistung=1) oder im Spiel unter **Porträt → Einstellungen → Grafik & Kamera → Leistungsanzeige einblenden** einschalten. Das geht auch in der installierten Web-App. Du kannst die Anzeige dort jederzeit wieder ausblenden. Die Wahl gilt für die laufende Seite. Nach einem Neuladen entscheidet wieder der Link.

**So prüfst du kurze Aussetzer.** Lass deine Grafikstufe unverändert und spiele nach der Anmeldung einige Sekunden. Wenn es ruckelt, mache innerhalb von 30 Sekunden einen Screenshot der Anzeige, bevor du die App wechselst. Bei den Millisekunden steht der letzte Wert links vom Schrägstrich und der höchste der letzten 30 Sekunden rechts. Beim Wechsel in den Hintergrund beginnt die Messung von vorn.

| Anzeige | Bedeutung |
|---|---|
| FPS · △ · Calls | Bilder pro Sekunde, durchschnittliche Dreiecke und Zeichenaufrufe pro Bild inklusive Schatten |
| Bild | Abstand zwischen zwei gezeichneten Bildern. Bei 60 FPS sind es rund 17 ms. |
| RTT | Zeit für eine kurze Rückfrage zum Spielserver und zurück, einschließlich Wartezeit im Browser |
| Pakete | Zeit zwischen empfangenen Weltupdates oder die laufende Wartezeit auf das nächste Update |
| Server | Rechenzeit für einen Spielschritt und die Weltupdates aller verbundenen Spieler |
| Takt | Zeit zwischen zwei Spielschritten auf dem Server. Normal sind rund 50 ms. |

Ein hoher Wert bei **Bild** und ein gleichmäßiger **Takt** sprechen für eine Pause auf dem Gerät. Wenn nur **RTT** und **Pakete** steigen, lohnt sich ein Blick auf die Verbindung. Auch ein blockierter Browser kann diese Werte erhöhen. Ein hoher **Takt** weist auf eine Pause auf dem Server hin. Die Spitzen können aus verschiedenen Momenten stammen.

Ab 75 ms erscheint der langsamste Bildwechsel der letzten 30 Sekunden mit seinem Alter. **Kampf** bedeutet, dass die Figur am Anfang dieses Bildes im Kampf war. Die Zusatzwerte gehören zu diesem Bildwechsel.

| Anzeige | Was in dieser Zeit gemessen wurde |
|---|---|
| Szene · GL | Bewegung, Spielwelt und Vorbereitung der Szene, dann Zeit in den WebGL-Aufrufen. Die Grafikkarte kann danach weiterarbeiten. „Schatten“ markiert eine angeforderte Aktualisierung der Schattenkarte. |
| HUD · Ton | Anzeigen nach dem Zeichnen sowie der synchrone Aufwand für die Klangumgebung und die regelmäßige Musikplanung. |
| WS · Rest | Verarbeitung der Weltupdates und übrige Zeit. Im Rest stecken etwa das Warten auf das nächste Bild, andere Browseraufgaben und Speicherbereinigung. |
| Timer · Pakete | Längster Abschnitt ohne Aufruf des 24-ms-Bewegungstimers und Zahl der verarbeiteten Weltupdates während genau dieses Bildwechsels. |

**Beispiel.** Vergehen 850 ms zwischen Bildern und läuft der Timer weiter mit rund 24 ms Abstand, konnte der Browser währenddessen noch Eingaben und Pakete bearbeiten. Bleibt auch der Timer fast die gesamte Zeit stehen, war die Verarbeitung im Spieltab unterbrochen. Der konkrete Auslöser kann in verschiedenen Bereichen liegen.

Die letzte Zeile hat eigene Höchstwerte über 30 Sekunden. **Empfang/Welt** vergleicht die längste Empfangspause mit dem Abstand derselben beiden Weltstände auf dem Server. **Korr** zeigt den größten einzelnen Positionsabgleich in Metern. Auch absichtliche Ortswechsel können den Wert beeinflussen. Die Zeile erscheint ebenfalls bei mindestens 100 ms Empfangspause oder 10 cm Korrektur.

Die Messung verwendet die bestehende Spielverbindung. Bei eingeschalteter Anzeige fragt der Browser etwa alle zwei Sekunden kurz nach den Serverzeiten. Die Gerätewerte bleiben im Browser. Das Spiel speichert keine Messprotokolle.

In der [Videogalerie](https://eichenwacht.klue.de/#filme) wählst du über die Pfeile oder das Menü zwischen Spielszenen, Kurzfilmen und Trailern. Nur die Vorschaubilder wechseln automatisch. Sobald du einen Film auswählst oder startest, bleibt er stehen, bis du selbst weiterblätterst. Unter dem Player findest du Instagram und YouTube.

Die [Medien- und Presseseite](https://eichenwacht.klue.de/medien) bietet Trailer, Kurzfilme, Bilder, Logo und Kurzbeschreibung. Die Filme behalten ihre bisherigen Tonspuren. Unter [Direkt aus dem Spiel](https://eichenwacht.klue.de/medien#spielvideos) findest du drei Spielszenen und weitere Kurzfilme zum Aufklappen. Dort kannst du jeden Film und sein Titelbild einzeln herunterladen. Die Dateien stehen auch auf GitHub unter [Presse](client/presse) und [Filme](client/filme).

Auf der [Homepage](https://eichenwacht.klue.de/#vorschau) kannst du die 3D-Ansichten ohne Anmeldung öffnen. Die 27 Sekunden lange Vorschau aus Version 1.1.0 zeigt einen Ritt durch Lichtfurt, die Band im Wirtshaus, König Aldren und einen Drachenkampf. Starte das Video und aktiviere den Lautsprecher im Videoplayer, um die Musik und Effekte zu hören.

In der [Gegnervorschau](https://eichenwacht.klue.de/gegner.html) kannst du die Angriffe der sieben Gegner einzeln oder in Folge ansehen. Wähle zum Beispiel den [Orkhäuptling](https://eichenwacht.klue.de/gegner.html?art=orcChief) und **Im Trupp**, um ihn zwischen zwei Kriegern zu sehen. Bei der [Dunkelelfen-Magierin](https://eichenwacht.klue.de/gegner.html?art=drowMage) lässt sich das Licht am Stab unter **Mondschein** besonders gut erkennen. Die Vorschau zeigt die Grundwerte der normalen Gegner und verändert deine Grafikeinstellung im Spiel nicht.

In der [Tierwelt](https://eichenwacht.klue.de/tiere.html) wählst du ein Tier und eine Bewegung. **Vergleichen** zeigt beide Modelle nebeneinander, **Kopf** folgt dem Gesicht. Mit Maus oder Finger drehst und neigst du die Ansicht. Zum Zoomen nimmst du das Mausrad oder zwei Finger. Bei den Pferden kannst du Sattel und Reiter wählen, beim [Steppenfalben](https://eichenwacht.klue.de/tiere.html?tier=dun) auch das Kutschgeschirr. Bei zähmbaren Wildtieren zeigt **Wild und zahm** das Verhalten im direkten Vergleich. Deine Grafikeinstellung im Spiel bleibt unverändert.

Unter [Die vier Völker](https://eichenwacht.klue.de/voelker.html) siehst du Mensch, Waldelf, Bergzwerg und Flussork im selben Maßstab. Wähle Ausrüstung und Körpermodell. Ziehe mit der Maus oder einem Finger über die Figuren, um sie zu drehen. Aktiviere **Porträt** für die Gesichter. **Gehen**, **Sprint**, **Springen** und **Umhang** zeigen die Bewegung im direkten Vergleich. Wähle unter den Figuren eine der sieben Waffen oder eines der drei Werkzeuge, dann eine Technik. **Zeigen** spielt die Bewegung ab, **Wiederholen** lässt sie in einer Schleife laufen.

Auf dem [Übungsplatz](https://eichenwacht.klue.de/angriffe.html) wählst du **Magier**, **Krieger**, **Jäger** oder **Waffen**. Die drei Kampfschulen zeigen 33 Zauber und 50 Kampfkünste. Wähle eine der neun Spezialisierungen oder **Allgemein**. Unter **Waffen** findest du acht Waffen mit je einem Standardangriff und drei Spezialangriffen sowie die Bewegungsbeispiele.

Mit dem Punkteregler vergleichst du die Boni des ausgewählten Weges und die sichtbaren Effekte bei 0 bis 100 Punkten. Die Adresse übernimmt deine Auswahl. Vergleiche zum Beispiel den [Meisterschuss ohne Spezialisierung](https://eichenwacht.klue.de/angriffe.html?kunst=F12&punkte=0) mit dem [Meisterschuss bei 100 Punkten](https://eichenwacht.klue.de/angriffe.html?kunst=F12&punkte=100). Das Beispiel verwendet Waffenrang 100 und die Grundregeln des Spiels. Auf deinem Server können Ausrüstung, Werte und angepasste Regeln das Ergebnis verändern. Für lange Hilfszauber zeigt die Vorschau den Auftakt. Die Wirkungsdauer steht bei der Aktion.

**Mit Ton** spielt eine Aktion mit Kampfgeräusch einmal in Echtzeit ab. Probiere das [Lichtgebet](https://eichenwacht.klue.de/angriffe.html?zauber=spring), den [Eisregen](https://eichenwacht.klue.de/angriffe.html?zauber=hail) oder die [Eisblüte](https://eichenwacht.klue.de/angriffe.html?waffe=magic&angriff=2). Zeitlupe und Zeitregler bleiben stumm. Die Vorschau verändert deine Toneinstellungen im Spiel nicht.

Im [Nachschlagewerk](https://eichenwacht.klue.de/handbuch#nachschlagen) kannst du nach Namen, Wirkung oder Material suchen. Die Einträge für Waffen, Zauber und Kampfkünste öffnen die zugehörige Übung. Die Werte kommen aus den Spielregeln.

Das Spiel lädt die neuen 3D-Modelle automatisch. Eine angelegte Körperrüstung wählt das Rittermodell, sonst wählen Stab oder Robe das Magiermodell. Alle übrigen Kombinationen zeigen das Waldläufermodell. „Divers“ verwendet für jedes Volk und jede Ausrüstung eigene Körperproportionen. Die neuen Modelle übernehmen Hautton, Haarfarbe, Kleidung und Akzent über getrennte Farbmasken. Unter **Frisur** wählst du die Grundfrisur des Modells (Kurz), Zopf, Mähne oder Bart. Ein sichtbarer Helm verdeckt Zopf und Mähne. Mit [Farben und Zubehör](https://eichenwacht.klue.de/voelker.html) kannst du die Völker vergleichen. In der [Ortsansicht](https://eichenwacht.klue.de/ortschaften.html) kannst du [die Postkutsche](https://eichenwacht.klue.de/ortschaften.html#coach) und die Gebäude drehen und das Licht zwischen Tag und Nacht ändern.

Unter **O → Spiel & Figur → Aussehen & Kleidung** wählst du einen der fünf Farbpunkte neben **Akzent**. Die Garderobe zeigt dir die Farbe auf der Kleidung. Trägst du Rüstung oder einen Umhang, erscheint sie auch auf der Brustverzierung und auf der Windrose am Rücken. Mit **Aussehen speichern** bestätigst du die Wahl in einem Ort oder im Haus. Bereits gespeicherte Farben gelten automatisch weiter.

![Türkis auf Kronenornat, Brustpanzer und Umhang einer Waldelfe vor und nach dem Update](docs/Akzente-1.0.4.png)

Unter **O → Grafik & Kamera → Aussehen der Figur** kannst du **Helm ausblenden** und **Schild mit Zauberstab ausblenden** einzeln einschalten. Beide Optionen sind anfangs aus und werden pro Figur gespeichert. Alle Spieler sehen die Änderung. Der Helm bleibt auch beim Waffenwechsel verborgen. Die Schildoption greift nur bei aktivem Zauberstab. Beim Wechsel zum Schwert siehst du den Schild wieder. Die Plätze in der Ausrüstung bleiben belegt, Schutz, Runen und Setboni wirken weiter.

Unter **Heim & Tiere → Tiere → Bestiarium** siehst du die 50 Arten der Spielwelt sowie Kuh und Schwein. Die sichtbaren Einträge zeigen die Bewegungen der Spielmodelle. Mit der Systemeinstellung für reduzierte Bewegung bleiben die Bilder ruhig. Über die Reiter kannst du unter anderem nach Pferden, Orks und zähmbaren Tieren filtern.

Die [Ortsgalerie](https://eichenwacht.klue.de/ortschaften.html#house0) enthält auch die Postkutsche. Wähle zum Beispiel den [Ortskern von Lichtfurt](https://eichenwacht.klue.de/ortschaften.html#town0), den [Schlosspark](https://eichenwacht.klue.de/ortschaften.html#gardens) oder das Rathaus [von außen](https://eichenwacht.klue.de/ortschaften.html#council) und [von innen](https://eichenwacht.klue.de/ortschaften.html#shop-council). Dazu kommen die [Sternwarte](https://eichenwacht.klue.de/ortschaften.html#observatory), 24 weitere Orte und das [Nachtlager](https://eichenwacht.klue.de/ortschaften.html#bivouac). Vergleiche die drei privaten Häuser von innen und außen, die Geschäfte mit ihrem Personal, den [Kronensaal](https://eichenwacht.klue.de/ortschaften.html#royal) und die [Boote](https://eichenwacht.klue.de/ortschaften.html#boat0). Die Baumenüs verlinken die passenden Modelle. Die Vorschau zeigt eine Beispieleinrichtung. Im Spiel baust und verschiebst du deine eigenen Möbel.

Im [Grafikvergleich](https://eichenwacht.klue.de/vergleich.html) kannst du die Beleuchtung bei Tag und Nacht an zehn Schauplätzen vergleichen. Wähle Lichtfurt, Schlosspark, Sternwarte oder eines der sieben Wirtshäuser. Ziehe die Trennlinie mit Maus, Finger oder Pfeiltasten. **Szene in 3D öffnen** führt dich direkt zum Ort.

Unter [Bewegung](https://eichenwacht.klue.de/angriffe.html?bewegung) kannst du Gehen und Sprinten sowie den Gang eines Orks und eines Wolfs ohne Anmeldung ansehen. Ziehe seitlich, um das Modell zu drehen. Wähle **Halbes Tempo** oder **Vierteltempo** oder halte die Bewegung mit dem Schieberegler an. Die Vorschau gehört zur optionalen Homepage. Wer eine reine Spielwelt betreibt, kann direkt auf den offiziellen Übungsplatz verlinken.

Wähle [Ich-Perspektive](https://eichenwacht.klue.de/angriffe.html?blick=ich), um die eigenen Hände und Waffen zu sehen. Über **Außenansicht** wechselst du zur ganzen Figur und kannst sie durch seitliches Ziehen drehen. **Nahansicht** zeigt die Haltung, **Übersicht** den Wirkungsbereich. Ork und Wolf sind nur von außen zu sehen.

Beim ersten Start ist **Hoch** voreingestellt, auch auf dem iPad. Die Wahl bleibt im lokalen Speicher des Browsers oder der installierten Web-App erhalten. Andere Geräte, getrennte Browserprofile und gelöschte Websitedaten beginnen mit der Voreinstellung. Der Link mit `?lite` startet bei noch fehlender Auswahl sparsam.

Unter **O → Grafik** oder über **Porträt → Einstellungen** schaltest du zwischen **Hoch** und **Sparsam** um. In beiden Stufen siehst du die neuen Figuren, bewegtes Laub, strukturierte Oberflächen und weiche Schatten am Boden. **Hoch** aktiviert zusätzlich gerichtete Schatten, Kantenglättung, mehr Bewuchs und bis zu zwei Gerätepixel pro CSS-Pixel. **Sparsam** begrenzt das 3D-Bild auf 1024 Pixel Breite und den Pixelfaktor auf eins. Die Menüs bleiben scharf. Einige Unterschiede wie Kantenglättung und Fischbesatz greifen erst beim nächsten Laden. Wenn auf dem Tablet das Bild beim Drehen ruckelt, wechsle wieder auf **Sparsam**.

**Detailstufen.** Im Umkreis von zehn Metern bleiben Bewuchs, Modelle und Animationen in der gewählten Qualität. Weiter entfernte Kreaturen werden mit weniger Dreiecken gezeichnet. Anvisierte Gegner behalten ihr vollständiges Modell. Bei einer Drehung oder nach einer Reise baut das Spiel die Umgebung in der Nähe zuerst auf. Die Auflösung wechselt im Kampf nicht automatisch.

## Aussehen und Kleidung

Neue Figuren tragen ein Leinenhemd und haben zehn Gold, einen Heiltrank, ein Brot, zwei Sternkräuter, zwei Glutharz und eine Fackel. In einem Ort oder im Haus lassen sich auch bestehende Figuren über **I oder O → Aussehen & Kleidung** anpassen. Kleidung bleibt beim Tod erhalten. Aussehen und Volk sind rein kosmetisch.

Besuche **Nadel & Faden** in Lichtfurt bei 10 / 5, **Zur Seidengilde** in Dornhafen bei 234 / 76 oder die **Goldene Spule** in Goldhain bei −129 / 201. Mit **E** kaufst du am jeweiligen Stand. Die Kleidung wird direkt angelegt. [Sortimente und Preise](HANDBUCH.md#schneidereien)

![Eine neue Figur mit Vorschau erstellen](docs/Figurenwahl.jpg)

## Steuerung

**Fenster und Vollbild.** Klicke schon bei der Anmeldung auf **Vollbild** oder nutze **Alt + Enter** (Mac **⌥ + Return**). Wenn du **Beim Spielen im Vollbild starten** aktivierst, wechselt der Klick auf **Spielen** ins Vollbild. Das gilt auch für eine installierte Desktop-App. Der Browser muss diesen Wechsel erlauben. Auf dem Mac kannst du auch den grünen Knopf des App-Fensters benutzen.

**Aufträge im Team.** Die Auftragsliste bleibt links unter deinen Teammitgliedern. Auf kleinen Bildschirmen kannst du innerhalb der Liste scrollen. Bei sehr wenig Platz scrollen Team und Aufträge gemeinsam. Über **Aufträge** öffnest du jederzeit das vollständige Buch.

**Auftragsbuch und Minimap.** Drücke **J**. Das Buch öffnet neben der runden Karte, bei wenig Platz darüber oder darunter. Ziehe Fenster an der Titelleiste und die Minimap direkt am Kartenbild. Ein kurzer Klick auf die Minimap öffnet die Weltkarte. Die Positionen werden pro Fenster auf dem Gerät gespeichert. Doppelklick auf den Titel setzt dieses Fenster zurück. Bei einer Überschneidung mit der Favoritenleiste weichen Karte und Kameratasten gemeinsam aus. **O → Grafik & Kamera → Fenster, Menü & Minimap zurücksetzen** stellt alle Ausgangspositionen wieder her.

**Weltkarte und Gelände.** Öffne die Karte mit **M** oder über die Minikarte. **Karte** zeigt die klassische Draufsicht. **Relief** ist beim ersten Öffnen aktiv. Die Schattierung macht Hänge sichtbar. **3D** zeigt die Höhen mit Gebäuden, Brücken und Baumgruppen. Die Karte merkt sich Ansicht, Neigung, Höhenlinien und Höhenbetonung auf dem Gerät. Die Erkundung gehört weiterhin zur jeweiligen Figur. Innenräume und Dungeons behalten ihre Grundrisse.

- Ziehe zum Verschieben. Zoome mit zwei Fingern, dem Mausrad, Doppelklick oder **+** und **−**. **◎** zentriert auf die Figur, **⟲** zeigt die ganze Welt. Tippe auf bekanntes Gelände, um unter der Karte die Koordinaten und die Höhe in Metern abzulesen.
- Halte eine Kartentaste kurz gedrückt, um ihre Erklärung zu lesen. Am Computer genügt es, mit der Maus darüberzufahren oder die Taste per Tab auszuwählen. Mit Escape lässt sich der Hinweis schließen.
- In **3D** zeigt der Regler **Neigung** unten den Winkel an. Ziehe ihn nach links für den Blick von oben (12°) oder nach rechts für den schrägen Blick über das Gelände (62°). Tippe auf die Beschriftung für Hilfe. Die Pfeiltasten ändern den ausgewählten Regler in Schritten von einem Grad.
- Drehe zwei Finger oder verschiebe beide gemeinsam nach oben und unten zum Neigen. Am PC ziehe mit gedrückter Umschalttaste oder rechter Maustaste. **↑** richtet nach Norden aus. Das **Bergsymbol** betont Höhenunterschiede bei gleichbleibendem Blickwinkel. Die Höhenangaben bleiben maßstabsgetreu.
- In Relief und 3D schaltet **≋** die Höhenlinien im Abstand von fünf Metern ein und aus. Beim Hineinzoomen sind Wasserfälle und Ortshöhen beschriftet. Tippe auf das Ortssymbol für die Reiseoptionen.

**Die sechs Menüsymbole** stehen zunächst links neben der Minimap. Ziehe den goldenen Griff oder eines der Symbole mit Finger oder Maus, um alle sechs gemeinsam zu verschieben. Ein kurzer Tipp öffnet das gewählte Fenster. Doppelklick auf den Griff setzt nur den Block zurück. Hoch- und Querformat werden auf deinem Gerät getrennt gespeichert. Auf schmalen Telefonen beginnt der Block unter den Kameratasten. Ortsname, Questziel und Meldungen weichen automatisch aus, wenn du das Menü oder die Minimap verschiebst. Bei wenig Platz rücken die Hinweise unter die Bedienelemente.

![Auftragsbuch und Minimap in der Ultrawide-Testwelt](docs/Auftragsbuch-Ultrawide.jpg)

Die Tabelle zeigt die Standardbelegung. Zum Sprinten halte beim Laufen **Umschalt ⇧** gedrückt. Das erhöht die Geschwindigkeit zu Fuß um 56 %, im Sattel um 32 %, bis die Ausdauer knapp wird. Zu Fuß kostet der Sprint 7 Ausdauer je Sekunde, im Sattel je nach Reitkunst 6 bis 3. Mit 100 Ausdauer sprintest du auf ebenem Boden rund 14 Sekunden am Stück zu Fuß. Im Wasser zählt die Fertigkeit Schwimmen.

| Eingabe | Aktion |
| --- | --- |
| WASD | Laufen, mit Umschalt sprinten, bergauf automatisch klettern |
| ← und → | Kamera nach links und rechts drehen. Halte gleichzeitig W, um eine Kurve zu laufen. |
| ↑ und ↓ | Blick heben und senken, auch in der Ich-Perspektive |
| Shift kurz antippen, # oder Bild ↑ | Zu Fuß springen, auch in Bewegung. Kostet 7 Ausdauer und ist nach einer Sekunde wieder bereit. |
| Linksklick auf den Boden | Zum gewählten Punkt laufen |
| Linke Maustaste auf dem Boden gedrückt halten | Dem Mauszeiger folgen, beim Loslassen anhalten |
| Linksklick auf ein Objekt oder Monster | Bei Bedarf herangehen und interagieren oder angreifen |
| Mausrad | Hinein- und herauszoomen |
| Rechte Maustaste halten und ziehen | Kamera drehen und neigen. Kompass unter der kleinen Karte setzt die Ansicht zurück. |
| Augensymbol oder F4 | Zwischen Außenansicht und Augenhöhe wechseln |
| Vollbildsymbol unter der kleinen Karte | Vollbild ein- und ausschalten, sofern der Browser es unterstützt |
| 9, F2, F3 | Team, serverweite Rangliste, Gilden |
| F1 oder Porträt | Charakter und Ausrüstung |
| O im Abenteuerprofil | Rasten, Sprachausgabe, Kamera und Einstellungen |
| E oder Objekt anklicken | Interagieren, plündern, Kräuter ernten, Portal benutzen |
| Umschalt + Klick auf Kreatur | Ziel aus der Entfernung wählen |
| Leertaste | Mit der gewählten Waffe angreifen |
| 1, 2, 3 (nur bei klassischer Belegung Komma, Punkt, Minus) | Drei Spezialangriffe der gewählten Waffe ab Rang 0, 10 und 25 |
| Tab | Im freien Spiel das Profil Kampf oder Abenteuer wählen. Die neun goldenen Plätze bleiben gleich. |
| Q, R, F, C, G, H, T, Y, Z | Beim Magier Mondschutz, Heilung, Feuerkugel, Frostlanze, Feuerwand, Lichtgebet, Donnerkeil, Sternenfall und Eissturm |
| U, N, P im Abenteuerprofil | Kräuter aufspüren, Feuer machen und schleichen |
| Alt + 1 bis Alt + 3, dann 4 bis 8 | Acht frei belegbare Plätze der Aktionsleiste. Auf dem Mac ist Alt die Taste ⌥ Option. |
| 0 | Schnelltasten 1–8 für die aktuelle Figur belegen |
| L im Abenteuerprofil, V in beiden | Fackel entzünden oder löschen, aufsteigen oder absteigen |
| Alt + 1, Alt + 2, Alt + 3 | Vorbereitete Nahkampfwaffe, Fernwaffe und Zauberstab ziehen |
| 4, 5, 6, 7, 8 | Anfangs Heiltrank, Mondtrank für Mana, Verband, Brot und Fackel |
| I, K, B, J, M, O im Abenteuerprofil | Rucksack, Fertigkeiten, Buch, Aufträge, Karte, Einstellungen. Handwerk und Heim über die Symbole öffnen. |
| Enter, Esc | Aktiven Chat öffnen oder senden, Fenster schließen oder Ziel lösen |
| Spieler anklicken, dann Leertaste oder Angriffszauber | Bei aktivem PvP außerhalb von Schutzzonen angreifen. Diebstahl über Skills. |

Umschalt ist die **Shift**-Taste. Bei kurzem Antippen bis 240 ms springst du beim Loslassen. Halten aktiviert den Sprint. Umschalt zusammen mit einem Mausklick oder einem Befehl löst keinen zusätzlichen Sprung aus. Mit **#** kannst du auch während des Sprints abspringen. Im Belegungsfenster **0** wählst du die Positionen weiterhin direkt mit **1–8**. Wenn du die bisherige Belegung bevorzugst, wähle **O → PC-Tastatur → Klassische Belegung verwenden**. Diese Einstellung gilt pro Gerät.

## Auf dem Tablet spielen

**Unten rechts** liegen Chat, Skills und die Kampftasten. Auf schmalen Geräten im Hochformat steht Chat über Skills. **Einstellungen → Steuerung & Konto → Alle Aktionen** zeigt auf Touchgeräten die vollständige Liste. Die acht Schnellplätze kannst du unabhängig davon belegen.

**Chat** öffnet auf Touchgeräten zuerst die Kanalauswahl. Tippe auf einen Kanal oder in das Textfeld, um zu schreiben. Die Eingabe rückt über die Bildschirmtastatur. Mit **Enter** auf einer Hardwaretastatur kannst du direkt schreiben. Welt- und Systemtexte erscheinen hell, Region hellblau, Team grün und Gilde violett. **Welt** erreicht alle, **Region** nur Figuren innerhalb von 40 Metern im selben Bereich, Raum oder derselben Verliesinstanz. **Team** und **Gilde** erreichen die jeweiligen Mitglieder. Persönliche Systemhinweise bleiben privat. Über den Verlauf unter den Aufträgen kannst du zurückscrollen.

| Das möchtest du tun | So geht es per Touch |
| --- | --- |
| Einladen | Figur oder Namen antippen und **Ins Team einladen** wählen. Über **Team → Freie Figuren** geht es auch ohne genaues Zielen. |
| Einladung beantworten | **Annehmen** oder **Ablehnen** direkt im Spiel. Ist ein Fenster offen, schließe es oder öffne **Team**. |
| Heilen und Gepäck zurückgeben | Teammitglied wählen. Bei einer Verletzung erscheint **Heilen**, bei geborgenem Gepäck in der Nähe **Zurückgeben**. Zum Heilen den Zauberstab anlegen. |
| Chat, Gilden, Rangliste und Teamverwaltung | **Chat** bei den Skills antippen. Gilden und Rangliste findest du unter **Team**. |
| Reiten und Begleiter | Beim linken Steuerkreis schaltet die Pferdetaste direkt zwischen Aufsteigen und Absteigen um. Mit der Pfote daneben rufst du deinen Begleiter oder stallst ihn ein. |
| Fackel, Sammeln, Angeln, Zähmen und Heiltrank | Nutze die passende Aktion in der Nähe, den Rucksack oder **Alle Aktionen → Unterwegs**. |
| Waffe, Zauber, Handwerk und aktive Fertigkeiten | Nutze **Skills** oder die sechs verschiebbaren Symbole an der Minimap. Im Zauberbuch bei einem gelernten Spruch **Wirken** wählen. |
| Aufträge, Karte, Einstellungen und Lager | **Aufträge**, Minikarte, Zahnrad oder das Haus an der Minikarte antippen. |
| Schnelltasten belegen | **Alle Aktionen → Schnelltasten** öffnen, Platz und Kategorie wählen. Oder direkt am Spruch, Gegenstand, Rezept oder der aktiven Fertigkeit **Belegen** antippen. |
| PvP und Diebstahl | Fremde Figur außerhalb der Schutzzone auswählen, **PvP** antippen und bewusst **Angriff** oder in direkter Nähe **Stehlen** wählen. Der Angriff ist auch über die Waffenleiste möglich. |
| Schließen oder abbrechen | **×** schließt Fenster, löst die Figurenauswahl oder beendet die Zielwahl einer Jagdkunst. |

**Bewegung.** Ziehe den Steuerknüppel links unten zum Gehen und bis zum Rand zum Sprinten. Lass ihn zum Anhalten los. Ein Fingertipp auf den Boden löst keinen Lauf aus. So kannst du die Kamera mit kurzen Wischbewegungen korrigieren, ohne dabei den Standort zu ändern.

**Die eigene Figur von vorne ansehen.** Bleib außerhalb des Kampfes stehen und drehe die Kamera mit der rechten Maustaste, den Pfeiltasten oder einem Wisch auf der freien Spielfläche. Deine Figur behält ihre Richtung. Beim Loslaufen folgt sie der Bewegung. Greifst du aus dem Stand an, dreht sie sich sofort in Blickrichtung. Du musst die Kamera vorher nicht zurückdrehen.

Im Kampf blickst du in Kamerarichtung. Drehe dich mit den Pfeiltasten oder wische rechts über die Spielfläche. Vorwärts läufst du mit vollem Tempo, seitwärts mit 85 % und rückwärts mit 70 %. Sprinten geht nur vorwärts. Du kannst direkt vor dir und bis genau zur Seite angreifen. Ein grauer Zielring warnt dich, wenn ein Gegner hinter dir oder die Sicht versperrt ist. Erst wenn kein gültiges Ziel gefunden wird, entsteht die Feuerwand vor dir. Wirbel, Supernova und bestehende Felder wirken weiterhin rundum.

Nutze Deckung gegen Fernangriffe. Hinter Kuppen, Häusern, Mauern, hohen Erzfelsen und Baumstämmen wird der Zielring grau. Du kannst noch während des Pfeilflugs in Deckung gehen. Tritt seitlich heraus, um selbst anzugreifen. Offene Tore, Baumkronen, abgebaute Vorkommen und andere Figuren lassen Schüsse durch. Bei Flächenzaubern zählt die Linie vom Mittelpunkt des Felds. Die große Schockwelle eines Weltbosses durchdringt Deckung.

Der automatische Standardangriff hilft nur gegen Gegner, die dich angreifen oder mit denen du bereits kämpfst. Eine Auswahl allein startet keinen Angriff. Nach einem gescheiterten Zähmversuch lässt die Automatik das betreffende Tier zwölf Sekunden in Ruhe. Im Nahkampf hast du 160° Angriffswinkel, volle Reichweite und 90 % Tempo. Stab, Bogen und Armbrust nutzen 90°, drei Viertel der Reichweite und 75 % Tempo im Stand oder 50 % in Bewegung. Beim Wechsel auf einen anderen Gegner brauchen sie 0,7 Sekunden zum Zielen. Manuell kannst du mit vollem Tempo, 180° und voller Reichweite angreifen. Die Automatik kostet wie gewohnt Mana oder Ausdauer und pausiert beim Sprinten und in Tarnung. Unter Einstellungen → Spiel & Figur kannst du sie abschalten.

**Steuerkreis anpassen.** Öffne auf dem Touchscreen das Zahnrad und tippe auf **Steuerkreis verschieben**. Ziehe den Kreis mit dem Finger an die gewünschte Stelle und bestätige mit **Fertig**. **Standard → Fertig** stellt die ursprüngliche Position wieder her. Dein Browser merkt sich Hoch- und Querformat getrennt.

**Ziele.** Tippe Personen, Gegenstände und Monster in Reichweite an, um mit ihnen zu sprechen, sie zu benutzen oder anzugreifen. Bei einem entfernten Ziel bleibt deine Figur stehen. Halte den Finger kurz auf einem Gegner, um ihn anzuvisieren. Reicht der normale Angriff zu kurz, nennt dir die Anzeige ein passendes Manöver, sofern du den nötigen Rang hast. Du kannst auch mit dem Steuerknüppel näher herangehen. Mausklicks behalten auf demselben Gerät ihre Funktion.

**Im Laufen kämpfen und nachsehen.** Halte den Steuerknüppel mit dem linken Daumen und tippe mit dem anderen auf Angriff, Spezialmanöver, Schnelltaste oder direkt auf ein Monster. Deine Laufrichtung bleibt erhalten. Tippe auf die Minikarte für die Weltkarte und auf **×** zum Schließen. Auch Rucksack und Zauberbuch lassen sich unterwegs öffnen. Die Spielwelt läuft währenddessen weiter. Die Karte lässt den Steuerknüppel und die Angriffstasten frei.

Mit **WASD** kannst du ebenfalls weiterlaufen, während du angreifst oder mit **M** die Karte öffnest. **Esc** schließt das Fenster. Beim Sprinten kannst du mit angelegtem Zauberstab rechts die Feuerkugel antippen.

**Blick und Laufrichtung.** Wische mit dem rechten Daumen waagerecht über die freie Spielfläche. Halte dabei den linken Steuerknüppel nach vorne, um eine Kurve zu laufen. Wische nach oben, um flacher zu schauen, und nach unten für mehr Draufsicht. Dasselbe gilt in der Ich-Perspektive. Die Minikarte dreht mit der Kamera. Oben ist vor dir, der helle Pfeil zeigt beim Laufen die Bewegungsrichtung. Das N wandert am Rand mit. Auf der großen Karte bleibt Norden oben.

Du kannst die Richtung wechseln, ohne den Finger abzuheben. Wische diagonal, um die Kamera gleichzeitig zu drehen und zu neigen. Zwei Finger auf der Spielfläche ändern ausschließlich den Zoom. Ein Finger am Steuerknüppel zählt dabei nicht mit. Unter **O → Kamera** gibt es dafür auch Regler. Die Blickrichtung wird auf dem Gerät gespeichert. WASD und Steuerknüppel folgen der Ansicht. Lass den Steuerknüppel los, um stehen zu bleiben.

**Hinweise im Spiel.** Links stehen Weltereignis und Weltboss. Darunter siehst du pro Auftrag den nächsten Schritt mit Ziel und Fortschritt. Der Pfeil daneben zeigt Richtung und Entfernung zum passenden Ziel. Nach Erfüllung siehst du direkt, wo du abgeben kannst. Türkis steht für den Einstieg, Gold für die Hauptgeschichte, Violett für Reihen und Hellblau für Einzelaufträge. Erledigte Aufträge werden grün. Tippe auf eine Zeile für den vollständigen Auftrag. Ein selbst gesetztes Ziel oder eine laufende Reise bleibt oben in der Mitte sichtbar.

**Flacher schauen.** Stelle unter **Kamera** die Neigung zwischen 3° und 80° ein. Unter 30° geht die Draufsicht in eine perspektivische Ansicht mit Horizont über. Baumkronen vor deiner Figur weichen aus dem Bild. Über das Auge unter der Karte oder **F4** wechselst du auf Augenhöhe. Du siehst deine Hände, Ärmel und die angelegte Waffe. Beim Schießen spannst du die Sehne, beim Zaubern öffnet sich die Hand und ein leuchtendes Zeichen erscheint. Beim Schwimmen bleiben die Hände frei. Ziehe jetzt mit einem Finger auf der Spielwelt oder mit der rechten Maustaste, um dich umzusehen. Tippe wieder aufs Auge, um zur bisherigen Ansicht zurückzukehren. Der Kompass setzt die Kamera zurück.

**Zoom am iPad.** Ziehe zwei Finger auf der freien Spielfläche auseinander oder zusammen. Mit dem Kompass setzt du Spielzoom, Neigung und Richtung zurück. Ist die ganze Seite bereits vergrößert und sind die Tasten abgeschnitten, ziehe zwei Finger zusammen, bis die Seite wieder ins Fenster passt. Danach steuern zwei Finger wieder die Kamera. Mit einem Finger kannst du weiter durch Listen und den Chat blättern.

**Vollbild am iPad.** Wische zum Umsehen auf der Spielfläche. Gesten vom Bildschirmrand kann iPadOS weiterhin abfangen. Beendet eine Systemgeste das Vollbild, bleibt **Zurück ins Vollbild** stehen, bis du es antippst oder den Hinweis mit **×** schließt. Für eine eigene Spielansicht ohne Browserleiste öffne die Spielseite in Safari und wähle **Teilen → Zum Home-Bildschirm → Als Web-App öffnen → Hinzufügen**. Starte Eichenwacht über das Wappen mit der goldenen Eiche. Zeigt ein alter Eintrag noch das vorige Bild, kannst du die Seite erneut zum Home-Bildschirm hinzufügen. Eine Internetverbindung und die Anmeldung beim selben Server bleiben nötig.

**Ton am iPad.** Tippe unter dem Anmeldefeld auf **Spielton starten**. Du hörst eine Dreitonfolge und dann die Musik. Auch das erste Tippen in ein Eingabefeld startet die Musik. Unter **O → Ton & Stimme** kannst du mit **Neu starten & testen** die Tonverbindung erneuern. **Standardpegel** stellt Musik auf 43 %, Effekte auf 62 %, Schritte und Hufe auf 25 % des Effektpegels und alle vier Umgebungsregler auf je 48 %.

**Umgebungsgeräusche** findest du unter **Zahnrad → Ton & Stimme**. „Natur“ regelt Vogelrufe, Frösche und die Rufe friedlicher Wild- und Hoftiere, „Wasser“ das Platschen, Bäche, Wasserfälle und Brandung, „Wetter“ den Wind, Regen und Donner. Mit „Schankraum“ stellst du die Gäste und Krüge im Wirtshaus leiser oder lauter. Die Band folgt „Musik“. Alle vier Regler übernehmen anfangs deine bisherige Umgebungslautstärke. Der Browser speichert jede Änderung einzeln. Bei stummen Effekten bleibt der Donner hörbar, solange „Wetter“ aufgedreht ist.

Die Sprachprobe prüft nur die Sprachausgabe. Für die Rufe der Monster ist der Regler **Effekte** zuständig. In einem Umkreis von 18 m hörst du Angriffe, das Ausholen für Spezialangriffe und Reaktionen auf Treffer.

**Springen und Klettern.** Halte die Laufrichtung und tippe kurz vor dem Ufer auf **Sprung**, links vom großen Angriffsknopf. Zu Fuß überquerst du so schmale Bäche. Mit Anlauf im Sprint springst du weiter. Bei einer Landung im Wasser schwimmst du weiter. Auch ein steiler Anstieg lässt sich mit einem Sprung abkürzen. Gebäude, Bäume und Dungeonwände bleiben feste Hindernisse.

Probiere den **Hirschrücken** nordwestlich von Lichtfurt bei **X −25, Z −37**. Gehe von Süden auf den Gipfel zu. An steilen Stellen wechselst du automatisch zum Klettern. Alle drei auf diese Weise gewonnenen Höhenmeter trainieren Klettern und Stärke. Höhere Ränge machen den Aufstieg schneller und sparen Ausdauer. Beim Springen und Reiten gibt es keine Kletterübung. Die Höhe steht beim Ortsnamen.

![Blick vom acht Meter hohen Hirschrücken in der Ich-Perspektive](docs/Hirschruecken.jpg)

**Die große Taste rechts unten** zeigt außerhalb des Kampfes die Aktion in deiner Nähe. Tippe auf die Sprechblase zum Reden, auf das Teamzeichen bei anderen Spielern, auf den Beutel zum Bergen oder auf das Werkzeug zum Arbeiten. Im Kampf erscheint wieder die Waffe. **E** bleibt zum Interagieren verfügbar und mit der **Leertaste** kannst du immer angreifen, wenn der Ort es erlaubt.

**Rohstoffe in Reichweite.** Ein heller Kreis markiert das gewählte Vorkommen. Auf der großen Taste steht **Fällen**, **Abbauen**, **Prüfen** oder am freien Ufer **Auswerfen**. Ein zuvor anvisiertes Monster blockiert diese Aktionen außerhalb des Kampfes nicht. Begonnene Arbeit behält Vorrang vor zufällig vorbeilaufenden Tieren.

**Holz und Erz.** Tippe mehrmals auf die Axt oder Spitzhacke. Am Rechner geht auch **E**. Ein Axthieb kostet 6 Ausdauer, ein Schlag mit der Spitzhacke 7. Während der 0,8 Sekunden pro Schlag pausiert die Erholung. Bei Erschöpfung kannst du direkt am Vorkommen verschnaufen. Die Anzeige zählt deine Treffer am selben Vorkommen. Nach 20 Sekunden Pause, einem Wechsel des Vorkommens oder einem erneuten Login beginnst du von vorn.

| Fertigkeitsrang | 0–24 | 25–49 | 50–74 | 75–100 |
| --- | --- | --- | --- | --- |
| Hiebe je Baum oder Ader | 5 | 4 | 3 | 2 |
| Ausdauer je Baum | 30 | 24 | 18 | 12 |
| Ausdauer je Ader | 35 | 28 | 21 | 14 |

Der letzte Hieb bringt Material, die Zauberzutat und Übung. Du beginnst mit vier Holz oder drei Erz. Alle 20 Ränge kommt ein Stück hinzu. Die Chance auf ein bis drei weitere Stücke steigt auf bis zu 80 % bei Rang 100. Wenn mehrere an einem Vorkommen arbeiten, erhält die erste Figur mit einer vollständigen Serie den Ertrag.

![Holzfällen im Bernsteinhain nach zwei von fünf Hieben. Unten rechts ist die Aktionstaste mit Axt zu sehen.](docs/Holzfaellen.jpg)

**Angeln.** Am Fluss, an Seen, an der Küste und auf dem Steg von Dornhafen hast du die Angel automatisch dabei. Tippe auf **Auswerfen**. Das kostet 5 Ausdauer. Die Pose beginnt zu wippen. Beim Biss hörst du ein Signal und die Taste leuchtet gold. Tippe auf **Einholen**, solange der Ring abläuft. Am freien Ufer bedient auch **E** beide Schritte.

| Angeln | Wartezeit bis zum Biss | Zeit zum Einholen | Forellen bei normalem Ertrag |
| --- | --- | --- | --- |
| Rang 0 | 3,5–5 s | 5 s | 1 |
| Rang 50 | 2,5–4 s | 6,5 s | 3 |
| Rang 100 | 1,5–3 s | 8 s | 6 |

Frühes Tippen kostet keine weitere Ausdauer. Entfernst du dich mehr als 1,5 m vom Angelplatz, verlässt das Ufer oder gerätst in einen Kampf, bricht der Versuch ab. Verpasst du den Biss, entwischt der Fisch. Nur ein erfolgreicher Fang bringt Forellen, vier bis sechs Flusstau (mit Glück zwei weitere), Übung und Auftragsfortschritt.

![Biss am Steg in Dornhafen mit goldener Taste zum Einholen](docs/Angeln.jpg)

**[Kräuterbuch und persönlicher Atlas](docs/KRAEUTERATLAS.md).** Über Skills → Kräuter aufspüren öffnest du das Kräuterbuch. Wähle alle Arten oder zum Beispiel die Salzrose an der Küste. Bleib zu Fuß drei Sekunden stehen. Die Suche kostet fünf Ausdauer und ist nach 30 Sekunden wieder bereit. Prüfe und pflücke mit E oder Antippen. Auf der Weltkarte zeigt Kräutervorkommen deine früheren Fundgebiete.

**Kräuter.** Tippe bei der Pflanze auf **Prüfen** und innerhalb von 20 Sekunden auf **Pflücken**. Am Rechner geht beides mit **E**. Jeder Schritt kostet eine Einheit Ausdauer. Die Anzeige nennt die erwartete Pflanze und deine Erfolgschance. Sie beginnt bei 60 %, steigt alle zwei Ränge Kräuterkunde um einen Prozentpunkt und erreicht bei Rang 80 volle 100 %.

Bei Erfolg erhältst du sieben Kräuter und ein weiteres je 40 Ränge, mit etwas Glück zwei weitere. Verwechselst du die Pflanze, bleibt nur unbrauchbares Kraut ohne Wert für Rucksack und Aufträge. Auch dann trainierst du Kräuterkunde. Das gepflückte Vorkommen wächst in sechs Minuten nach.

Unten rechts liegt die große Taste für Standardangriff und Interaktion. Auf Tablets stehen die drei Spezialangriffe in der oberen Reihe. Darunter liegen links **Sprung** und rechts der Hauptangriff. In der Viertelkreisansicht folgen die Spezialangriffe von **Sprung** aus nach oben. Das ganze Feld reagiert auf Berührung. Die acht Schnellplätze unten sind anfangs mit drei Waffenwechseln und fünf Gegenständen belegt. Mit dem Zauberstab klappt rechts die Spruchleiste auf. Über der Leiste erscheint eine passende Aktion wie **Mit Mira sprechen**. Öffne die Karte oben rechts und die Einstellungen über dein Porträt. Touchgeräte mit grobem Zeiger starten mit der sparsamen Grafikoption. In den Einstellungen kannst du die Qualität ändern.

![Angriffe und seltene Gegner in einer vorbereiteten Tablet-Testwelt](docs/Tablet.jpg)

## Sprachausgabe

**Im Team sprechen.** Sag „Team, was machen wir jetzt?“ für eine einzelne Nachricht oder „Kanal Team“ für die folgenden Sätze. Auch Region, Gilde und Welt sind möglich. Im gewählten Teamkanal genügt „Was meinst du, Merle?“. Ihre Antworten hörst du mit eingeschalteten NPC-Stimmen. Für private Nachrichten zuerst „Kanal Team“ oder „Kanal Gilde“ sagen und die eingeblendete Bestätigung prüfen. Die Spracherkennung kann sich beim Empfänger irren. Die Spielbefehle „Teamportal“ und „Gilde öffnen“ bleiben erhalten. Nach einem Wechsel des Teams oder Kanals während der Erkennung musst du den Satz wiederholen.

**NPCs und die eigene Figur sprechen standardmäßig.** Unter **O → Sprachausgabe** kannst du beide getrennt abschalten. Bereits gespeicherte Einstellungen bleiben erhalten. Bei ausgeschaltetem Spielton schweigen auch die Stimmen.

- **Aktuelles Ziel anhören.** Beim Öffnen von **Aufträge** hörst du das Ziel der Hauptgeschichte. Hatte dich eine Person losgeschickt, wiederholt sie ihren Auftrag. Sonst übernimmt der Erzähler. Auch unterwegs kannst du die goldene Weganzeige antippen und die Anweisung mit **Anhören** wiederholen. Vor Ort spricht die Figur selbst. Nach dem Treueschwur erklärt dir König Aldren den Weg zu Siva. Sobald du sie erreichst, spricht sie selbst. Während der Einladung liest Kuno den Brief vor.
- **Nebenaufträge.** Der Name vor dem Text zeigt, wem du zuhörst. Wenn Mira dich zu Nele schickt, hörst du Miras Stimme auch bei der Wiederholung im Buch. Nele reagiert vor Ort auf deine Lieferung. Bei einem abgeschlossenen Einzelauftrag bedankt sich die Person, die ihn dir gegeben hat.
- **Mehrere Sprecher und Abschnitte.** Während du zuhörst, lädt das Spiel bei Serverstimmen den nächsten vorgesehenen Abschnitt der Szene und bereitet ihn für die Wiedergabe vor. Ist er rechtzeitig fertig, schließt er direkt an. Bei einer langsamen Verbindung oder einer längeren Berechnung siehst du die Vorbereitung erst wieder, wenn du tatsächlich warten musst. Spätere Kapitel bleiben bis zur Freischaltung verborgen.
- **Stille bei Aufträgen.** Falls die NPC-Stimmen in deinem Browser ausgeschaltet sind, kannst du sie direkt im Auftragsbuch einschalten. Bei ausgeschaltetem Spielton schaltet die Taste auch den Ton wieder ein. Wenn du einen Einzelauftrag annimmst, bleibt das Fenster zum Zuhören geöffnet. Mit **Stopp** oder dem Schließen des Fensters beendest du die Wiedergabe.
- **König Aldren noch einmal hören.** Öffne **Aufträge → Die achte Glocke**. Klappe unten das abgeschlossene Kapitel **Der versiegelte Brief** auf und tippe auf **Anhören**. Stehst du vor Aldren und hast den Treueschwur noch vor dir, hörst du seine Rede direkt im aktuellen Kapitel.
- **Gespräche.** Du hörst die Begrüßungen, die neuen Antworten im freien Gespräch, die Szenen der Hauptgeschichte, Auftragsdialoge und die Begrüßung am Tresen. Die eigene Figur liest deine Beiträge im Gespräch und Weltchat. Vorherige Nachrichten kannst du über das Lautsprechersymbol hören. **Stopp** oder Schließen des Gesprächs beendet die Wiedergabe.
- **Stimmen anhören.** Wähle unter **Figur** etwa König Aldren oder Siva aus. Mit **Anhören** wiederholst du die Probe. **Tempo für alle** passt die Geschwindigkeit bei dir an. Auf dem Spielserver haben die 19 benannten Figuren je eine eigene feste deutsche Stimme. Auch der Erzähler, die eigene Figur und die Tresen verwenden Serverstimmen.

Während einer Serverstimme werden Musik, Wind und Wetter leiser. Nach dem letzten Wort oder bei **Stopp** kehren sie zur eingestellten Lautstärke zurück. Kurze Grüße erhalten bei der Berechnung zusätzlichen Sprachkontext, der selbst stumm bleibt. Die Stimmen von Mira und Siva wurden neu besetzt.

Auf Deutsch erzählen der Chronist und Runenmeister Tharion mit Thorsten High. Mira spricht mit einer neu abgestimmten MLS-Stimme. Eigene Figuren behalten ihre bisherige Auswahl. Der Spielserver spricht die Texte mit [Piper und den Sprachmodellen Thorsten High und MLS für Deutsch sowie LibriTTS-R für Englisch](THIRD_PARTY.md) und liefert MP3 über die angemeldete Spielverbindung. Die erste Wiedergabe kann einige Sekunden dauern. Öffentliche Sätze liegen nach der ersten Erzeugung im gemeinsamen Cache. Persönliche Texte und individuelle KI-Antworten bleiben als Ton nur im Arbeitsspeicher der Sitzung. Die [Erinnerung an das Gespräch](#was-eine-person-behält) wird getrennt davon als Text gespeichert. Für die Sprachausgabe geht kein Text an einen externen Sprachdienst.

**Eigener Server.** Das [private Deployment](infra/README.md) richtet Piper ein. Ohne `TTS_HOME` nutzt der Client die bisherigen Browserstimmen mit individueller Wahl. Sie können je nach Gerät abweichen. Stimmen mit dem Zusatz **Netz** können Texte an den Sprachdienst des Geräts senden.

![König Aldren mit der Vorlesefunktion im Kronensaal](docs/Koenig-Aldren.jpg)

## Musik

Tippe bei der Anmeldung auf **Spielton starten** oder ins Anmeldefeld. Das Programm beginnt mit „Der Eid unter der Eiche“. Über **Nächstes Stück** wechselst du zu „Lichtfurt“ und „Der Wurzelkönig“. Wenn du zur Figurenwahl wechselst, läuft der Titel weiter. Neben dem Notensymbol steht der aktuelle Titel. Im Spiel öffnest du über **Porträt → Einstellungen** oder **O** den Abschnitt **Lautstärke**. Dort wechselt **Nächstes Stück** innerhalb der Auswahl für deinen Aufenthaltsort. Mit dem Regler **Musik** kannst du die Begleitung unabhängig von Stimmen, Wetter und Effekten leiser stellen.

Beim Erkunden wechseln die sechs Aufnahmen mit dem bisherigen Orchesterprogramm. So beginnt nach dem letzten Ton in Dornhafen „Salz im Wind“. Die sechzehn arrangierten Stücke für Erkundung und Aufenthalt haben je 32 Takte. Melodie und Gegenstimme wechseln zwischen den Instrumenten. Im letzten Abschnitt kehrt das erste Motiv in einer anderen Besetzung zurück. Im Wirtshaus spielt eine fünfköpfige Band ihr eigenes Programm. Unter **O** regelt Musik die Band, **Schankraum** das Stimmengewirr und die klirrenden Krüge.

| Ort | Erstes Stück |
| --- | --- |
| Anmeldung | Der Eid unter der Eiche |
| Lichtfurt und Falkenfels | Lichtfurt |
| Zum stillen Hirsch in Lichtfurt | Laufendes Programm aus vier Liedern |
| Goldhain, Thronsaal und Haus mit Gildenstein | Die Tore von Goldhain |
| Weidenbrück, Wald, Kutsche und offenes Land | Unter den alten Eichen |
| Dornhafen, Küste, Hafen und Schiff | Segel vor Dornhafen |
| Frostwacht, Hochquell und Eisland | Die Wacht am Eispass |
| Moor, nachts auch Wald und offenes Land | Lichter im Moor |
| Verlies | Asche unter Stein, danach Ruf aus der Tiefe |

Erst nach 2,4 Sekunden im neuen Gebiet blendet die Musik zum nächsten Thema über. Bei Gefahr setzt die Kampfmusik schneller ein. Nach dem Kampf klingt sie noch rund zweieinhalb Sekunden weiter, damit das Stück bei kurzen Pausen zwischen Gegnern durchläuft. Im offenen Land hörst du „Die Dornengarde“ und „Überfall an der Furt“, im Eisland „Frostspeere“ und „Wolfsbanner“, im Verlies „Die Gruftwache“ und „Aschenschwur“. Beim nächsten Kampf der Region ist das andere Stück an der Reihe. Jedes merkt sich seine Stelle für die laufende Sitzung. Sind weniger als sechs Sekunden übrig, startet es beim nächsten Mal von vorn. Über **Nächstes Stück** wechselst du auch während eines Gefechts. Kehrst du in dieselbe Region zurück, läuft die Aufnahme an der unterbrochenen Stelle weiter. Bei einer schwachen Verbindung übernimmt das Orchester. Ein Neustart des Spieltons setzt die Stückfolge zurück.

Jeder Weltboss hat ein eigenes Erkennungsmotiv. Beim Eisenschmied hörst du schon von Weitem Glockenschläge, bei Nachtzahn eine Flöte über Harfenklängen. Im Nahbereich setzt mit dem ersten Schaden am Boss die rhythmische Begleitung ein. Bei 65 Prozent Leben kommt das Schlagwerk dazu, bei 30 Prozent spielt das volle Orchester. Die Musik wechselt zum nächsten Takt. Die drei Warntöne vor dem Weltenbeben hörst du sofort über den Effektregler. Auf den bestätigten Sieg folgt das Siegesstück des jeweiligen Gegners. Bei Ladeproblemen bleibt die regionale Musik verfügbar.

Die [Instrumentenaufnahmen](THIRD_PARTY.md#instrumente-und-musik) lädt der Browser in einer gemeinsamen Datei von rund 2,9 MB. Falls sie nicht verfügbar ist, spielt er die Stimmen mit einfacheren Klängen. **Spielton neu starten & testen** versucht erneut, die Instrumente zu laden.

### Musikwünsche

Wähle im Wirtshausmenü oder bei einem Bandmitglied **♫ Musikwunsch**. Mit eingeschalteter Spracheingabe und NPC-Stimmen kannst du den ganzen Dialog vom Tisch aus sprechen. Warte nach jedem Satz auf die Antwort.

1. „Hallo Band, was könnt ihr spielen?“ Die Band stellt ihre vier Lieder vor. Mit „Liste“ kannst du sie erneut hören.
2. Sag den Titel oder etwa „Nummer zwei“. Das laufende Lied ist gekennzeichnet.
3. „Gold“ für fünf Gold oder „Ein Bier für die Band“. Die Wirtin nimmt ein Getreide für den Krug.
4. Bestätige mit „Ja, spielt los“ oder brich mit „Nein danke“ ab. Erst bei der Bestätigung wird bezahlt.

Das Wunschlied beginnt für alle Gäste und ist bis zum Ende vor weiteren Wünschen geschützt. Anschließend folgt das nächste Stück im örtlichen Programm. Ohne besondere Absprache hört jede Figur die eigene Sprachfassung. „Nächstes Stück“ in den Einstellungen bleibt persönlich, bis die Band einen Wunsch spielt oder du das Haus verlässt.

**Mit der Band verhandeln.** Schreibe ins Gesprächsfeld oder sprich frei, etwa „Band, kennt ihr den Ruf der weißen Eule aus Frostwacht?“ und dann „Könnt ihr das auf Englisch singen?“ Ein ausgehandelter Sprachwunsch gilt für alle im Raum für genau ein Lied. Das Gespräch bleibt privat.

Ein Gastlied kostet gewöhnlich fünf Bier oder 25 Gold. Mach ein Gegenangebot, erzähle, wem du das Lied widmest, oder frag nach der Geschichte der Band. Die Musiker können ablehnen, nachfragen, auf zwei Bier oder zehn Gold heruntergehen oder ein Lied verschenken. Pro Gaststätte ist höchstens alle 15 Minuten eine Freirunde möglich. Maßgeblich ist das Angebot mit Titel und Preis. Es gilt 45 Sekunden. Die örtliche Liedliste bleibt bei einer Pause des KI-Dienstes verfügbar.

### Raumklang und Leistungsanzeige

Im Wald hörst du tagsüber gelegentlich einen Eichelhäher, einen Finken oder eine Meise. Mit Raumklang kommt der Ruf aus der Richtung des Vogels. Die Lautstärke folgt dem Regler **Natur**. Nachts und bei Gewitter suchen die Vögel Schutz.

Mit Raumklang hörst du Angriffe aus der Richtung, die du im Bild siehst. Wände und geschlossene Zellentore dämpfen den Klang. Schritte unterscheiden Stein, Holz, Gras, Schnee und Wasser. Die kurze Warnung vor dem Weltenbeben bleibt am Effektregler und behält ihre Lautstärke unabhängig von der Richtung.

In der Leistungsanzeige zeigt **Effekte 3/9 · 6,8 MiB** beispielsweise drei gerade aktive Geräuschgruppen, bisher höchstens neun und 6,8 MiB für die geladenen Effektdaten. Der Höchstwert beginnt nach einem Neustart des Raumklangs wieder bei null. Die Speicherzahl enthält weder Musik noch Grafik.

## Rasten und Abmelden

**Im Dorf** kannst du jederzeit die Figur wechseln, dich abmelden oder das Fenster schließen. Das Spiel speichert deine Figur. Außerhalb des Spiels pausieren alle Übungs- und Erholungszeiten.

**Betäubungen und Hinterhalte.** Im PvP hält Schockschlag bis zu 1,6 Sekunden und Bodenbrecher 1,2 Sekunden. Mit 75 Punkten in Verteidigung werden daraus bis zu 2,2 und 1,8 Sekunden. Ab 50 Punkten verringert eine aktive Nahkampfwaffe den erlittenen Schaden um 8 % bis zur Schutzgrenze. Nach einer Betäubung bist du acht Sekunden gegen weitere Betäubungen geschützt.

**Jäger gegen Zauberstäbe ab 1.3.163.** In Übungsduellen und in der Liga gehen direkte Jägerschüsse aus dem Buch mit 75 % ihres Grundwerts in die Schadensrechnung ein, gegen andere Waffen mit 71 %. Im offenen PvP bleibt es bei 112 %.

**Giftpfeil und Fallen.** Als Fallensteller kannst du auch bewegliche Ziele unter Druck halten. Vergifte sie mit deinem Giftpfeil und setze mit direkten Schüssen nach. Pro fünf aktiven Punkten erhältst du 1,5 Prozentpunkte auf den Schussfaktor, höchstens 30. Dieser Bonus zählt auch dann nur einmal, wenn das Ziel zusätzlich in einer Falle steht. Das Gift anderer Jäger löst ihn für dich nicht aus.

Als Fallensteller legst du Krähenfüße ab 10 Punkten am besten auf einen freien Weg und lockst Gegner hinein. Dort bleiben sie bis zu 45 Sekunden verborgen. Ab 50 Punkten trifft der erste Schritt zusätzlich für 180 % Waffenschaden, im PvP bis zu 12 % des maximalen Lebens. Legst du sie direkt unter einen Gegner, entfällt dieser Treffer. Die Fangschlinge betäubt ab 25 Punkten im PvP zwei Sekunden, ab 75 Punkten 2,3 Sekunden. Späherblick zeigt verborgene Fallen bis 18 m. [Alle Spezialisierungen](docs/SPEZIALISIERUNGEN.md)

**Vorbereitungen im Kampf.** Normale Treffer stoppen keine Vorbereitung. Schockschlag, Bodenbrecher und Störschuss können jede Vorbereitung abbrechen. Ansturm, Schildstoß, Schnellschuss, Erschütterungsschuss und Donnerkeil stören nur Aktionen mit ◆, etwa Heilung oder Meisterschuss. Die [Konterregeln](ARENA.md#vorbereitung-und-unterbrechung) gelten auch außerhalb der Arena.

**Im Kampf** zeigt die rote Anzeige, wie lange die Gefahr noch anhält. Angriffe, Treffer, Verfolgung und die Heilung eines kämpfenden Teammitglieds halten dich im Kampf. Erst nach zwölf ruhigen Sekunden kannst du draußen wieder ein Lager aufschlagen oder an deinem Feuer schlafen. Bist du auf Eis, siehst du auch dessen Restzeit.

Bei Gefahr wechselt die Musik. In der Wildnis wechseln sich „Jagd im Farn“ und „Hufschlag“ ab, im Norden „Zersplitterter See“ und „Nordwacht“, in Verliesen „Unter dem Stein“ und „Der letzte Riegel“. Die Lautstärke stellst du unter **O → Lautstärke → Musik** ein.

**Im Freien** steigst du auf trockenem Boden ab. Unter **Einstellungen (O) → Spiel & Figur** wählst du **Lagerfeuer entzünden**. Jeder Versuch kostet zwei Holz und übt Feuermachen. Fehlt Holz, zeigt dir der Startpfad einen Baum. Nach einem Fehlversuch siehst du die Meldung direkt am Knopf. Ist neben dem Feuer genug trockene, ebene Fläche frei, erscheint ein [Nachtlager](https://eichenwacht.klue.de/ortschaften.html#bivouac) mit Plane und Schlafplatz. Auf engem Gelände genügt das Feuer zum Rasten. Der Unterstand verschwindet mit dem Feuer. Ohne Übung beträgt die Erfolgschance bei Sonne 85 %, bei Wind 65 %, bei Regen 40 % und bei Sturm 15 %. Übung verbessert die Chance um bis zu 65 Prozentpunkte, höchstens auf 100 %.

Das Feuer brennt drei Minuten. Bleibe in einem Umkreis von drei Metern und wähle **Schlafen & Figur wechseln** neben **Feuer brennt** oder unter **Skills**. Zum Weiterspielen schließt du die Einstellungen mit ×. Die Aktion steht auch in Ortschaften, im Schloss, in Lokalen und in zugänglichen Häusern mit Ofen und freiem Bett auf der ersten Seite. Damit verlässt die Figur die Welt und du kommst zur Figurenwahl. Dort kannst du auch das Konto abmelden. Im Dungeon musst du zuerst zurück an die Oberfläche.

**Ohne Schlaf** bleibt deine Figur außerhalb des Dorfs nach Abmeldung, Figurenwechsel oder Verbindungsabbruch stehen. Sie kann angegriffen werden und verlässt nach 60 gefahrlosen Sekunden die Welt. Nach Kampf und Verfolgung beginnt die Frist neu. Übung und Erholung pausieren. Die Warnung erscheint beim Abmelden oder Wechseln der Figur. Beim Laufen bleibt die Sicht frei. Über **Zurückkehren** übernimmst du dieselbe Figur wieder. Falls sie gefallen ist, entscheidest du bei der Rückkehr über das Gepäck.

## Die achte Glocke

Die Grenzglocke schlägt, obwohl ihr Klöppel in der Truhe des Königs liegt. Ein gefälschtes Siegel öffnet den Toten den Weg nach Goldhain. Was haben acht Vögel auf einer Bleiplatte mit der verschwundenen Fähre zu tun?

1. **Einladung des Königs.** Alle Figuren ohne begonnenes erstes Kapitel erhalten sie automatisch. Tippe auf die goldene Weganzeige oder öffne **J → Die achte Glocke**. In Lichtfurt führt die goldene Raute zur Poststation nordwestlich des Brunnens. Der Fahrplan bietet eine kostenlose Fahrt nach Goldhain. Der einmalige Fahrschein wird beim Einsteigen eingelöst. Du kannst auch direkt zum König gehen.
2. Gehe vom Marktplatz der Königsstadt nach Nordwesten zum rot beflaggten **Schloss Abendrot bei X −140 / Z 194**. Stelle dich vor das Tor, etwa bei −140 / 202, und drücke **E**. Folge dem Teppich zu **König Aldren**. Mit **E** öffnest du das Kapitel. Bestätige den Auftrag mit **Dem König die Treue schwören**.
3. Im Saal findest du auch Hofarchivarin Siva und Hauptmann Ruen. **J** zeigt das nächste Ziel und die bisherige Geschichte. Drücke an den Hinweisen in der Welt **E** oder öffne das aktuelle Kapitel am Zielort. Die erste Prüfung in der Aschengruft bestätigst du direkt auf der ersten Ebene über **J**.
4. Folge der goldenen Raute und tippe am Ziel auf die Weganzeige. Betritt die geforderten Läden, untersuche Wegweiser und Fundorte und halte nach umhergehenden Personen Ausschau. Die Raute zeigt auch im Nebel die Richtung, ohne das Gelände aufzudecken. Eine aktiv gewählte Straßenroute hat in der Anzeige Vorrang.
5. Bei einer Jagd müssen du und das richtige Monster im goldenen Kreis sein. Siege von Teamkameraden helfen dir innerhalb von 18 m. Im Dungeon zählen die passende Ebene und ihre Siegel. Schließe diese Schritte direkt im Gebiet ab. Bei falschen Rätselantworten erhältst du Hinweise und darfst es nochmals versuchen.
6. In Weidenbrück wählst du einen von zwei Wegen. Nach 54 Kapiteln entscheidet deine Figur über das Siegel. Beide Enden bringen einen eigenen Titel, das Kronenornat und eine einmalige epische Königsgabe nach Wahl. Jede Figur behält ihren eigenen Verlauf. Die Belohnungen lassen sich nur einmal abholen.

Auf jeder Route liegen sieben regionale Jagden und fünf Dungeonprüfungen mit zusammen 36 Siegen. Zwischen den Zielen liegen rund 8,5 bis 8,6 km Luftlinie an der Oberfläche. Die vertonten Kapiteltexte dauern zusammen etwa 11½ Minuten bei normalem Tempo. Die Spielzeit hängt vor allem von Erkundung, Kampf, Transport und Ausrüstung ab. Bestehende Figuren behalten ihre erreichten Kapitel. Wer die frühere Fassung schon beendet hat, behält das Ende und den Titel.

Die Hauptgeschichte ist fest geschrieben und auch ohne KI-Dienst abschließbar. Mit **Freies Gespräch** kannst du zusätzlich mit den drei Personen am Hof reden. Die Lieferaufträge und beiden weiteren Geschichten sind freiwillige Nebenaufträge. Die [Kapitelübersicht im Handbuch](HANDBUCH.md#die-achte-glocke) enthält Hinweise auf spätere Ziele.

![Der Schlosshof von Goldhain](docs/Schloss.jpg)

![König Aldren, Siva und Ruen im Kronensaal](docs/Kronensaal.jpg)

## Die zweite Hauptgeschichte

Die Liste **Aufträge** links oben zeigt bereits ab dem Einstieg **Hauptgeschichte I**. Ein Klick oder Tipp öffnet das aktuelle Kapitel. Sobald du „Die achte Glocke“ abgeschlossen hast, erscheint dort **Neu · Hauptgeschichte II**. Unter **J** findest du die Reihe als **Der leere Stuhl**. Das gilt auch für bestehende Figuren. Du kannst die Königsgabe der ersten Geschichte weiterhin abholen. Der Einstieg hängt von deiner früheren Entscheidung ab.

Wähle die aktuelle Etappe im Buch. Die goldene Raute auf der Karte führt dich zum Ziel. Am Ziel öffnest du die Seite erneut und führst die Handlung aus. **Nachlesen** zeigt die bereits erlebten Abschnitte deiner Figur. Über **Anhören** kannst du eine Szene mit ihren verschiedenen Stimmen erneut hören.

Die 16 Kapitel haben mehrere Wege. Für die gefährlicheren Abschnitte lohnt sich ein Team. Siege werden in derselben Instanz bis 18 Meter Entfernung für passende Ziele mitgezählt. Alle treffen ihre eigenen Entscheidungen. Nach dem Abschluss erhält deine Figur 1.200 Gold, einen Titel, ein Andenken für den Spieltisch und ein legendäres Ausrüstungsteil deiner Wahl. Fürs Anlegen gelten die üblichen Voraussetzungen.

## Gassen und Plätze

Zoome auf der Karte in eine Ortschaft hinein. Helle Wege führen zwischen Hausdächern und durch die Öffnungen in der Stadtmauer. Schmale braune Linien markieren Gartenzäune. In der 3D-Ansicht erscheinen die Zäune ab zweifacher Vergrößerung. Die Gassen hinter den inneren Häuserreihen bleiben frei.

In Lichtfurt liegt das breite Nordtor direkt nördlich des Markts. Rote Zielpunkte markieren die beiden Übungsbahnen. Folge dem Weg links zu Garrik und hinter seinem Übungsplatz weiter nach Norden zu Elara. Die Koordinaten aller vier Kutschentore und sieben Fußpforten stehen im [Handbuch](HANDBUCH.md#stadttore-in-lichtfurt).

Am **Marktplatz** erkennst du die Ortsmitte an der Windrose im Pflaster. Am gestreiften Stand kannst du handeln. Die kleineren Sonnenmosaike markieren den **Rathausplatz**. Die Turmuhr zeigt die Spielzeit an. Mit **E** oder per Antippen betrittst du das Rathaus. Der Ratstisch öffnet die Ortsaufträge. Über **Mit … reden** kannst du auch ein freies Gespräch beginnen.

In jedem der sieben Orte gibt es **zwei Ortsaufträge** pro Figur. Nimm den ersten am Ratstisch an und besuche die Ziele draußen in der angezeigten Reihenfolge. Das Auftragsbuch (**J**) und die Karte zeigen das nächste Ziel. In Lichtfurt führt dich Adelheid beispielsweise von der Bäckerei zur Post. Kehre zur Abgabe ins selbe Rathaus zurück. Für den zweiten Auftrag musst du außerdem Waren mitbringen, die du bei der Abgabe übergibst. Jeder Abschluss bringt Gold und drei Karma. Im [Handbuch](HANDBUCH.md#rathäuser-und-ortsaufträge) stehen die Namen und Standorte der sieben Bürgermeister.

Von der Ortsmitte weisen dir gepflasterte Gassen und nachts die Laternen den Weg zu den Geschäften. Auf der Umgebungskarte stehen die Namen der Plätze. Im [Handbuch](HANDBUCH.md#plätze-und-marktstände) findest du die Koordinaten aller sieben Marktplätze, Händlerstände und Rathausplätze.

Auf dem Pflaster der Ortschaften und Häfen streifen **Katzen und Hunde** umher. Du kannst direkt an ihnen vorbeilaufen. Sie sind reine Dekoration.

In **Goldhain** geht es vom Markt westwärts zum Kronenbrunnen. Hier fließt das Wasser von der Krone über die obere Schale ins Becken. Folge einem der Wege zwischen den Rosenbeeten nach Norden zum Tor von Schloss Abendrot. Auf den beiden **Parkbänken** kannst du dich zu Fuß mit **E**, einem Klick oder per Antippen setzen. Jede Bank bietet einen Platz. Zum Aufstehen gehst du einfach los oder wählst die Bank erneut. Der Rathausplatz liegt südlich des Marktes. Die Post ist jetzt südwestlich des Parks.

## Gespräche am Stadtplatz und am Markt

Die 33 Gesprächspartner begrüßen dich, wenn du dich ihnen näherst. Die Reichweite beträgt 2,6 m, am Königshof 2,9 m und am Ratstisch 4,5 m. Sie erkennen frühere Begegnungen und weisen auf offene Aufträge oder abholbereite Belohnungen hin. Nur du siehst die Sprechblase und die Nachricht im Protokoll. Über **Porträt → Sprachausgabe → NPCs** kannst du sie auch hören. Für die kurzen, vorab geschriebenen Zurufe wird der KI-Dienst nicht aufgerufen. Das Gesprächsfenster bleibt geschlossen. Zwischen Zurufen liegen mindestens acht Sekunden. Dieselbe Person grüßt frühestens nach 90 Sekunden und erst, wenn du mehr als 4,5 m weg warst.

In der Nacht der zwei Glockenschläge verschwand ein Kahn. In Lichtfurt findest du drei Zeuginnen. Frag **Mira**, warum sie das Mühlrad angehalten hat. Sprich danach mit **Tilda** über die Vögel am Rand der Fährliste und frag **Hanne** am Markt nach dem Gewicht der Säcke. Du kannst einer Person erzählen, was du von einer anderen gehört hast. Ob sie dir glaubt, hängt von ihrer eigenen Geschichte ab.

- Gehe nahe heran und drücke **E**, tippe auf **Mit … sprechen** oder öffne den Marktstand. Personen und Marktstände haben an der Aktionstaste Vorrang vor vorbeilaufenden Tieren. Ein ausdrücklich anvisiertes Ziel behält den Vorrang. Wähle **Mit … reden**. Über **J → In den Städten → Reden** erreichst du auch direkt die Auftraggeber in Hörweite.
- Tippe eine eigene Nachricht mit bis zu 320 Zeichen ein. Der Fragevorschlag füllt das Eingabefeld aus. Erst **Senden** oder **Enter** im Feld schickt den Text an den KI-Dienst. Bleibe bis zur Antwort in der Nähe. Über **Aufträge** oder **Zum Handel** kommst du zurück.
- Die 28 [Bewohner](HANDBUCH.md#gesprächspartner) haben eigene Erinnerungen, Beziehungen und Sprechweisen. Frag ruhig auch nach Dingen abseits der Aufträge, etwa was sie in ihrer freien Zeit machen. Ihre Vorgeschichte, Begrüßung und Einstiegsfrage sind geschrieben. Die Antworten auf deine Nachrichten erzeugt das konfigurierte Modell im Gespräch. Bei einem Ausfall siehst du einen Hinweis und kannst später erneut senden.
- Das Modell kann sich irren. Für Ziele, Fortschritt, Handel und Belohnungen gelten die Angaben in den Spielmenüs. Ein Gespräch allein verändert keine Waren oder Aufträge.

![Mira erzählt von der Nacht am Mühlrad in einer Testwelt](docs/Gespraech.jpg)

### Was eine Person behält

Der Server speichert die letzten sechs Frage-Antwort-Paare pro Spielfigur und Person im Spielstand. Beim nächsten Senden erhält der KI-Dienst diesen Ausschnitt, deine neue Nachricht, die Rolle, das Wetter, ein aktives Weltereignis sowie den Stand deiner Aufträge bei dieser Person und deiner Auftragsreihen. Bei Alrik erhält der Dienst zusätzlich deinen Magierang und die Namen der bekannten Sprüche. Kontodaten, Figurenname, Position und Weltchat werden dabei nicht automatisch mitgeschickt. Gib keine persönlichen Daten ein. Andere Spielende sehen das Gespräch nicht im Weltchat.

**Verlauf löschen** entfernt diese Erinnerung aus der laufenden Welt und verwirft eine noch ausstehende Antwort. Frühere Sicherungen und bereits an den Modelldienst übermittelte Inhalte können davon unberührt bleiben.

## Nebenaufträge in den fünf Orten

In Lichtfurt gehen drei, in Frostwacht, Dornhafen, Goldhain und Falkenfels je zwei [Kontaktpersonen](HANDBUCH.md#aufträge-unter-j) am Stadtplatz entlang und bleiben stehen, wenn du dich näherst. Silja in Weidenbrück, Levin in Hochquell, Yrsa in Eisbucht, Samir in Südkap und Ivar in Nordlicht vergeben ebenfalls Aufgaben. Im Auftragsbuch findest du Beruf, Ort und Entfernung mit Richtung. Auf der Karte **M** und der Minikarte sind die Personen goldfarben markiert.

1. Wähle **Auftrag annehmen**. Pro Figur kann ein Auftrag je Person gleichzeitig laufen. Angebote ohne Zusage verfallen beim Abmelden.
2. Sammle die angegebene Ware oder stelle sie unter **C** her. Nur eigene Erfolge nach der Annahme zählen. Gekaufte Waren im Rucksack allein reichen nicht. Bei einem Erkundungsziel folgst du der türkisen Markierung und näherst dich dem Ort bis auf sechs Meter.
3. Bringe die Ware zur selben Person zurück. Ein Häkchen zeigt die mögliche Übergabe. Öffne das Gespräch oder **J** und klicke **Abgeben**. Du erhältst Gold und einen Verband oder bei Erkundungen eine Reiserune. Nach einem Verlust musst du die Ware für die Abgabe ersetzen. Der Fortschritt bleibt bestehen.
4. Über **Aufgeben** kannst du einen angenommenen Auftrag ohne Auszahlung beenden. Nach einem Abschluss gibt es wieder Arbeit. Die zuletzt gelieferte Ware einer Person ist beim nächsten Auftrag dort ausgeschlossen.

![Gespräch mit Mira in Lichtfurt mit einem Beispielauftrag aus der Testwelt](docs/Auftrag.jpg)

### Ortsruf und regionale Aufträge

Öffne nach dem Startpfad „Wer braucht Hilfe?“ im Auftragsbuch. Sprich mit der Person am goldenen Ausrufezeichen. „Etwas anderes?“ wechselt das Angebot. Bis zu fünf Aufträge sind gleichzeitig möglich, einer pro Person. Funde, Gefangene und Reisende siehst du erst nach der Annahme. Dein aktuelles Team kann mithelfen. Tippe auf das Ziel oder drücke E in seiner Nähe. Im Suchgebiet musst du dich selbst umsehen. Bring Reisende zu Fuß zurück und hilf ihnen bei Bedarf wieder auf. Bei einem grünen Haken übergibst du den Auftrag persönlich und erhältst Gold, Übung und Ortsruf. Ab 300 Ruf gibt es fünf Prozent Einkaufsrabatt, ab 750 die Ortsgeschichte und ab 1500 heroische Aufgaben bei ausreichender Erfahrung.

Mit 100 Ruf kommen Erkundungen hinzu. Ab 300 sparst du beim Einkauf bei örtlichen Händlern 5 % auf den Gesamtpreis, abgerundet auf ganze Goldstücke. Beim Handel zwischen Spielern ändern sich die Preise nicht. Ab 750 Ruf kannst du mit der passenden Fertigkeit auf 75 Meisteraufträge übernehmen. Ab 1500 und Fertigkeit 90 gibt es heroische Aufträge. Der Ruf gilt je Figur und Ort, unabhängig vom Karma. [Stufen und Belohnungen](docs/NEBENQUESTS.md).

Ab 750 Ruf findest du die Ortsgeschichte bei der zuständigen Person. Wähle im Gespräch einmalig zwischen Versorgung und Jagd. Besuche die beiden markierten Stationen und kehre zur selben Person zurück. Ein Abbruch lässt beide Wege offen. Dein Andenken erscheint im Buch, bei 1500 Ruf auch ein Ehrensiegel. Bei Handwerksaufträgen kannst du für schnelle Abgabe mehr Gold erhalten, bei Erkundungen für das Erreichen aller Ziele im Verborgenen. Der Bonus reicht bis zur Goldobergrenze der Stufe. Die Eilfrist läuft auch bei Abmeldung weiter. Du kannst den Auftrag danach regulär abgeben.

### Auftragsreihen

Unter **J → Auftragsreihen** findest du vier zusammenhängende Geschichten. Du kannst sie parallel zu deinen Einzelaufträgen spielen. Beginne vor Ort über **E → Reihe beginnen** oder über das Buch in der Nähe der jeweiligen Person.

- **Die versunkene Fracht** beginnt bei Mira in Lichtfurt. Schwimme vier Meter und suche an der Westmühle nach dem Zeichen der Fährleute. Entscheide anschließend zwischen der Bergung des Kahns und der Rettung der Besatzung. Die Spur führt über Dornhafen in die Aschengruft.
- **Das gebrochene Siegel** beginnt bei Jorik in Frostwacht. Untersuche das Frosttor, stelle Dietriche her und bringe sie Brann. Du kannst die Fährte am Adlertor verfolgen oder Ida die Tinte untersuchen lassen. Das Finale führt in beide Hallen des Eisenschlunds.

Die Zeile **Übergabe** benennt die nächste Person. Sind alle Ziele erfüllt, zeigt **Zurück zu …** den Weg dorthin. Geh bis auf 2,6 m an die Person heran. Im Gespräch oder unter **J → Auftragsreihen** kannst du jetzt **Kapitel abschließen** oder am Ende **Reihe abschließen** wählen. Nach dem ersten Kapitel entscheidest du dich direkt für einen der beiden Wege. Die Wahl bleibt für diese Figur bestehen.

Erledige die Aufgaben des aktuellen Kapitels und bringe geforderte Waren im Rucksack mit. Für eine Aufgabe mit dem Ziel **Einzelauftrag abgeben** musst du im laufenden Kapitel genau bei der genannten Person einen Einzelauftrag abschließen. Du kannst diesen im Gespräch unterhalb der Reihe annehmen.

In erkundeten Gebieten zeigen helle Rauten den Weg zu Orten und Portalen. Im Dungeon markieren sie die gesuchten Räume. Die Endkapitel verlangen keinen Sieg. Besiegst du dort ein Monster, erhältst du bei der Schlussabgabe zusätzlich ein Feuerherz. Jede Figur kann jede Reihe einmal abschließen. Alle Kapitel und Belohnungen stehen im [Handbuch](HANDBUCH.md).

![Kapitelübersicht im Auftragsbuch](docs/Auftragsreihen.jpg)

### Wie die Figuren Aufträge auswählen

In den Reihen triffst du auf dieselben Auftraggeber wie in den persönlichen Abenteuern. Ein abgeschlossener Auftrag für die gewünschte Person zählt auch für die passende Etappe. Die KI erhält dafür eine Auswahl zulässiger Aufgaben, den örtlichen Ruf und die letzten Aufgabentypen. Der Server prüft Ziele und Belohnungen. Ohne Sprachmodell erscheint das Angebot direkt aus den Spieldaten.

**KI** kennzeichnet Aufträge mit Modellantwort. Bei fehlender Konfiguration, ungültiger Antwort, Zeitüberschreitung oder ausgeschöpftem Kontingent erzeugt der Server einen **lokalen** Auftrag. Die Spieler können beide Varianten zu Ende führen. Der Server startet höchstens drei Anfragen gleichzeitig und 60 pro Stunde, mit 20 Sekunden Abstand je Figur und neun Sekunden Zeitlimit. Nach einem Verbindungsfehler pausiert er 30 Sekunden.

## Fertigkeiten und Rangliste

Unter **K** siehst du je Fertigkeit die Punkte pro Einsatz und wie viele Einsätze bis zum nächsten Rang ungefähr fehlen. Die Schätzung gilt für den beschriebenen Standardfall. Bei Sonderaktionen oder vorübergehenden Abschlägen kann sie abweichen. [Alle 47 Werte und Spielzeitmodelle](docs/FERTIGKEITEN.md) Jede Fertigkeit wächst von **0,0 bis 100,0**, jeder Grundwert von **25,0 bis 100,0**. Der gesamte Weg kostet pro Fertigkeit **100.000 Punkte**. Von 0 auf 1 brauchst du 21 Punkte, von 50 auf 51 schon 348 und von 99 auf 100 genau 5.500. Die Hauptwaffen erhalten ab 50 mehr Punkte. Ein Einsatz bringt höchstens die Kosten eines ganzen aktuellen Rangs. Bruchteile und Überschüsse bleiben erhalten. Die Grundwerte steigen weiterhin mit je einer Übung. Die Anzeige nennt auch die Übungen zwischen zwei Zehnteln. Für Ausrüstung, Zauber und Boni zählt der volle Rang. Ein Nahkampftreffer übt Waffe, Taktik und Anatomie. Für denselben Grundwert zählt er einmal. [Übungen pro Rang](HANDBUCH.md#übungen-pro-rang)

**Was bringt ein höherer Grundwert?** Bei Rang 25 startest du mit 100 Leben, 100 Ausdauer und 125 Mana. Mit Stärke 38 hast du 123 Leben, mit 75 schon 248 und mit 100 dann 380. Stärke erhöht auch den Waffenschaden. Geschick bringt bis zu 225 Ausdauer, verbessert die Trefferchance und verkürzt die Grundpause deiner Waffe um bis zu 20 %. Intelligenz bringt bis zu 313 Mana und verstärkt Stab, Zauber und Heilung. Mit Tempo 100 bist du an Land zu Fuß und auf dem Reittier 20 % schneller. [Vergleich der Grundwerte](HANDBUCH.md#wirkung-der-grundwerte)

**Mana und Ausdauer.** Mana regeneriert sich auch beim Zaubern. Hebe **Meditation** für mehrere teure Angriffe in kurzer Folge auf. Sie stellt sofort 30 bis 40 % deines maximalen Manas wieder her und belegt 2,4 Sekunden lang deine nächste Aktion. Die Abklingzeit beträgt 40 Sekunden. Das Skills-Menü und die Schnellleiste zeigen die Restzeit. **Durchatmen** gewinnt im Nahkampf nach zwei Sekunden Stillstand 30 % Ausdauer zurück. **Musizieren** gibt jeder Figur höchstens alle 15 Sekunden Ausdauer, auch wenn mehrere Personen spielen.

**Erholung und Heilung.** Unter **K** siehst du, wie schnell sich die drei Balken deiner Figur erholen. Acht Sekunden nach dem letzten Treffer beginnt die natürliche Heilung mit 1,6 bis 4,6 Leben pro Sekunde. **Lebensquell** wirkt auch im Kampf. Unter **I** siehst du die Wirkung deiner Tränke und unter **B** die deiner Zauber. Heilzauber berücksichtigen das maximale Leben jeder geheilten Figur einzeln. Bei voll ausgebildeten Figuren heilt **Heilung** bis zu 88 Leben, **Chor des Lebens** heilt einmalig die ganze Gruppe. **Lichtgebet** schützt und heilt wiederholt. Ein Heiltrank bringt bis zu 120 Leben. Bei voller Gesundheit bleibt er im Rucksack. [Heilung und Tränke im Vergleich](HANDBUCH.md#heilung-und-tränke-bei-voll-ausgebildeten-fertigkeiten)

![Grundwerte und Erholung pro Sekunde im Fertigkeitenfenster einer Testfigur](docs/Grundwerte.jpg)

**Umstellung auf 0.29.0** – Beim ersten Start übernimmt der Server den Füllstand jedes Balkens anteilig. Ein halb voller Balken bleibt halb voll. Gefallene Figuren bleiben gefallen. Übungen, Ränge und Trainingskosten bleiben gleich.

**Umstellung auf 0.18.0**. Der Server rekonstruiert aus den bisherigen Rängen und Restzählern die bis dahin belegbaren Übungen. Für ältere Figuren zählt jede davon einmalig doppelt. Aus einer Fertigkeit auf 100 wird so 28,5. Zusätzliche Übungen nach Erreichen des alten Maximums lassen sich bei Fertigkeiten nicht rekonstruieren. Jede Figur wird einmal umgestellt, auch wenn sie gerade schläft oder auf die Wiederbelebung wartet. Inventar, Stall, Zauberbuch, Aufträge, Erkundung und Karma bleiben erhalten. Manche Gegenstände, Pferde und Sprüche erfordern wieder Training. Leben, Ausdauer und Mana werden nur auf das neue Maximum begrenzt. Vor dem Update den Spielstand privat sichern und zum Zurückwechseln die alte Sicherung mit dem passenden Server verwenden.

**Wiedereinüben.** Nach 40 aktiven Stunden ohne gewerteten Einsatz erscheint bei Fertigkeiten auf Rang 25–99 die Markierung **Eingerostet**. Der erste Einsatz startet das Aufwärmen. Die ersten fünf Übungen einschließlich dieser ersten Aktion bringen halbe Fertigkeitspunkte. Nach spätestens fünf aktiven Minuten ist die Fertigkeit wieder warm. Der Kampf bleibt gleich stark, alle Ränge und Punkte bleiben erhalten. Unter **K** siehst du die verbleibenden Übungen und die Zeit. Grundwerte sind ausgenommen. Sonderbelohnungen von Weltbossen zählen voll und beenden das Aufwärmen der belohnten Fertigkeiten. Während der Erholung nach einem Tod gilt nur der stärkere der beiden Abzüge.

Abmeldung, eine zurückgelassene Figur, Schlaf, automatische Fahrt, Haft, ausstehende Wiederbelebung und Serverstillstand pausieren die Uhr. Der Stand bleibt beim Ausloggen gespeichert. Vorhandene Figuren beginnen mit frischen Fristen, weil die bisherigen Spielstände keine Gesamtspielzeit enthalten.

**F2** oder **Team → Rangliste** zeigt auch abgemeldete Figuren. **Mein Platz** springt zu deiner hervorgehobenen Zeile und hebt Filter auf. Suche nach Namen oder kombiniere **Alle**, **Ohne KI** oder **Nur KI** mit **Nur online**. Die Weltränge bleiben beim Filtern erhalten. Eine Seite enthält bis zu 20 Figuren. Mit den Pfeilen blätterst du oder springst zum Anfang und Ende. Du kannst die Seitenzahl direkt eingeben. Unter **Punkteberechnung** findest du die Wertung.

Jeder Fertigkeitsrang zählt einen Punkt, jedes Zehntel 0,1 Punkte und jeder bekannte Spruch zwölf Punkte. Pro Gütestufe zählt die gezogene Waffe 15 Punkte, Brustschutz und Schild je sechs und die neun übrigen Rüstungs- und Schmuckplätze je zwei. Gewöhnlich zählt als Stufe eins, legendär und mythisch zählen als fünf. Das Maximum für Ausrüstung bleibt bei 225 Punkten. Doppelte Gegenstände im Rucksack zählen nicht mit. Bei Gleichstand teilen sich Figuren den Platz. Grün kennzeichnet Figuren in der Welt.

## Schnelltasten und Ausrüstung

**Eine Leiste für alle Waffen.** Beim Wechsel bleiben die acht Schnellplätze unten gleich. Die zuletzt sichtbare Belegung wird beim Umstieg auf 1.3.108 übernommen. Für einen festen Platz ziehst du etwa dein Schwert aus dem Rucksack auf Platz 4 und deinen Stab auf Platz 3. Tippen zieht das gewählte Stück außerhalb des Kampfes. Ein erneuter Tipp auf die aktive Waffe hat keine Wirkung. Nur die Favoriten rechts und die drei Spezialangriffe folgen der gezogenen Waffe. Eine gespeicherte Ausrüstungsvorlage kann die gemeinsame Leiste weiterhin ersetzen.

**Waffen und Vorräte.** Die ersten drei Plätze der Standardbelegung folgen der vorbereiteten Nahkampfwaffe, Fernwaffe und dem Zauberstab. Tauschst du im Charakterfenster den Bogen gegen die Armbrust, ziehst du über denselben Platz die Armbrust. Danach folgen Heiltrank, Mondtrank, Verband, Brot und Fackel. Alle acht Plätze bleiben frei belegbar. Fehlende Gegenstände sind vorgemerkt. Gespeicherte Einzelbelegungen bleiben erhalten.

**Neue Beute** · Die Zahl am Rucksacksymbol zeigt, wie viele verschiedene Funde du noch nicht angesehen hast. Öffne **Rucksack → Neu**. Die jüngste Beute steht zuerst. Zeigt ein Stapel **Neu +3** und insgesamt **12**, hast du drei neue Exemplare und besitzt insgesamt zwölf. Tippe auf den Fund, um die Markierung zu entfernen. Die Details bleiben geöffnet, damit du das Stück gleich anlegen oder benutzen kannst. Auch Verbrauch und Abgabe entfernen den Hinweis. Ungesehene Beute bleibt nach dem Abmelden markiert.

**Rucksack (I).** Oben gelangst du zu **Charakter & Ausrüstung**. Darunter kannst du nach Namen oder Wirkung suchen, eine Kategorie auswählen und nach Name, Menge oder Seltenheit sortieren. Ein Häkchen kennzeichnet angelegte Stücke. Tippe auf einen Gegenstand, um seine Werte und Aktionen zu sehen. Bei Rohstoffen führt **Verwendung** zu passenden Rezepten und Sprüchen.

![Rucksack mit Zugang zur Ausrüstung, Suche, Filtern und Gegenstandsdetails](docs/Rucksack.jpg)

**[Tastenprofile auf PC und Mac](docs/TASTATUR.md).** Unter **0 → Tastenbelegung** oder über das Zahnrad lassen sich Tasten je Profil und Buch ändern, tauschen und leeren. Wähle zum Beispiel **Abenteuer → C → Fenster → Handwerk**. **Tab** wechselt im freien Spiel das Profil. **X** löst standardmäßig Willenskraft aus, wenn die Taste für Sprache frei ist. Ziehe erlernte Fähigkeiten auf die Favoritenleiste oder lege Aktionen auf die acht unteren Plätze. Antippen von Aktion und Ziel funktioniert ebenfalls.

**Runen an der Ausrüstung.** In Charakteransicht oder Rucksack das gewünschte Stück auswählen und **Rune einsetzen** oder **Rune entnehmen** drücken. Die Werkstatt öffnet sich für genau dieses Stück. Kosten und Bestätigung erscheinen vor dem Umbau beim Runenschmied.

**Eigene Belegung.** Im Buch über den Stern kannst du einzelne Tasten weiterhin auswählen und bewusst übernehmen. Die Empfehlung lässt sich je Buch mit Sicherung der vorherigen Belegung aktivieren. Vorhandene Belegungen bleiben pro Figur, Schule und Browser erhalten. Das Profil beeinflusst weder die acht Schnellplätze noch die Fertigkeitsprüfung. Bei aktivem Push-to-Talk ist X für Sprache reserviert.

**Ziehen und Ablegen.** Ziehe ein Symbol aus Rucksack, Zauberbuch, Zauberleiste oder Belegungsfenster auf einen Platz unten. Auf dem Touchscreen ziehst du am Bild, zum Scrollen wischst du über die Beschriftung. Zwei belegte Plätze kannst du durch Ziehen tauschen. Das Verschieben kostet nichts und führt keine Aktion aus.

**Zauberleiste.** Mit einem aktiven Stab öffnet sich die Leiste mit bis zu 16 Sprüchen. Der seitliche Pfeil klappt die Leiste ein oder aus, der Name einer Kategorie nur diese Gruppe. Ziehe die Leiste am Griff **⠿** frei über den Bildschirm. Die Position bleibt je Gerät für Hoch- und Querformat getrennt gespeichert. Doppelklick auf den Griff oder **Fenster, Menü & Minimap zurücksetzen** stellt die automatische Platzierung wieder her. Schiebe die Minikarte nach links, um den Platz darüber freizugeben. Die Leiste nutzt je nach Platz zwei bis vier Spalten. Auf kleinen Bildschirmen kannst du durch die Sprüche scrollen. Die Leiste zeigt nur erlernte Sprüche. Das Buch zeigt bei noch unbekannten Sprüchen den nötigen Rang, etwa **R25**. Über **Alrik** erreichst du die Unterrichtsauswahl, Hinweise zum Gelände und die Kräuterliste. Ein Ausrufezeichen weist auf fehlende Voraussetzungen hin. Ein Tipp erklärt den Grund. Die verbleibende Abklingzeit steht auf dem Symbol. Tippe auf einen bereiten Spruch zum Wirken.

Ein goldener Balken am Spruch zeigt die gemeinsame Aktionspause an. In der letzten Viertelsekunde merkt sich das Spiel den zuletzt gewählten bereiten Spruch. Wenn die Pause endet, prüft es Ziel, Reichweite, Mana und Zutaten erneut. Jeder Spruch hat weiterhin seine eigene Abklingzeit.

Ziehe einen Spruch auf seine neue Position. Alternativ wähle **Ordnen**, tippe zuerst den Spruch und dann den Zielplatz an und bestätige mit **Fertig**. Im Ordnungsmodus lässt sich die Reihenfolge mit **↺** zurücksetzen. Der Server speichert sie je Figur getrennt von deinen acht Schnellplätzen.

![Geöffnete Zauberleiste und die sechs Menüsymbole links neben der Minimap](docs/Zauberleiste.jpg)

Öffne **Rucksack → Belegung** oder drücke **0**. Wähle oben einen der acht Plätze und darunter eine Kategorie. Tippe beim gewünschten Eintrag auf **Belegen**. Noch schneller geht es im **Zauberbuch**, im **Rucksack**, bei aktiven **Fertigkeiten** und im **Handwerk**. Wähle direkt am Eintrag **Belegen** oder die bisherige Tastennummer und dann den Platz **1–8**. Die Auswahl ersetzt die bisherige Belegung, ohne etwas zu verbrauchen. Der Server speichert die Leiste je Figur. **Alle zurücksetzen** stellt die acht ursprünglichen Tasten wieder her.

- **Zauber** zeigt alle 25 Sprüche. Frühere Geländeplätze wirken den jeweiligen Spruch direkt. Du kannst einen Spruch vor dem Lernen vormerken. Zum Wirken brauchst du den angelegten Zauberstab, den gelernten Spruch, genügend Magie, Mana und Zutaten.
- **Kampf** enthält die Manöver aller Waffenarten. Wähle beispielsweise den Bogen aus **Ausrüstung** für Platz 5 und einen Spezialschuss für Platz 6. Die Waffentaste legt den Bogen an. Zum Schießen nutze anschließend die Manövertaste oder den normalen Angriff. Fehlende Ausrüstung bleibt vorgemerkt.
- **Gepäck** bietet unter anderem Tränke, Brot, Verbände und die Fackel. Eine Schriftrolle führt zum Spruch im Zauberbuch. **Material** zeigt Vorrat und Verwendung. Über **Handwerk** kannst du ein bestimmtes Rezept direkt ausführen. **Aktionen** und **Fenster** enthalten beispielsweise Aufsteigen, Springen und die Weltkarte.
- Farbige Ränder und römische Ziffern unterscheiden die höheren Güten einer Waffen- oder Rüstungsart. Eine Schriftrolle trägt das Bild ihres Spruchs. Ein rötlicher Punkt auf einem abgedunkelten Platz zeigt eine Sperre. Tippe darauf, um den Grund zu erfahren.

## Charakter und Ausrüstung

Öffne dein **Porträt**, drücke **F1** oder gehe über **I → Charakter & Ausrüstung**. Drehe die Figur mit den Pfeilen und tippe auf einen der 15 Plätze. Im Vorrat siehst du jetzt nur passende Stücke. Ziehe ein Symbol auf den Platz oder tippe auf das Stück und dann auf **Anlegen**. **Ablegen** macht den Platz wieder frei. Im Rucksack führt **Details** direkt zum Vergleich.

![Charakter mit Ausrüstungsplätzen, Vorrat und aktivem Frostwacht-Bonus](docs/Charakter.jpg)

**Waffen vorbereiten und ziehen.** Wähle je eine Nahkampfwaffe, eine Fernwaffe und einen Zauberstab. Deine aktive Waffenart bleibt beim Bestücken erhalten. Wechsle im Spiel mit den ersten drei Tasten der unteren Leiste oder **Alt + 1/2/3** (Mac **⌥ + 1/2/3**). Ohne Ausrüstung bleiben Übungsklinge und Übungsstab verfügbar. Der Fernkampf braucht einen Bogen oder eine Armbrust. Über **0 → Kampf** kannst du die drei wechselnden Plätze wieder einrichten. Über **0 → Ausrüstung** kannst du stattdessen ein bestimmtes Stück fest belegen.

**Was kann ich tragen?** Für gewöhnliche, ungewöhnliche, seltene, epische, legendäre und mythische Ausrüstung gelten die Ränge **0, 10, 25, 45, 70 und 85**. Bei einem gesperrten Stück siehst du deine aktuellen und die benötigten Ränge. Neu gefundene Stücke bleiben im Vorrat, bis du sie anlegst.

| Platz | Benötigte Fertigkeit | Wirkung |
| --- | --- | --- |
| Nahkampf, Fernkampf, Zauberstab | Passende Waffenfertigkeit | Grundschaden, höheres Angriffstempo ab der zweiten Güte |
| Helm, Oberkörper, Hose, Schuhe, Schulter, Halsschutz, Armschutz | Rüstungskunde **und** deine höchste Waffenfertigkeit | Schutz, nach dem Zusammenzählen auf ganze Punkte gerundet |
| Schild | Parieren | Schutz und je ein zusätzlicher Punkt pro 15 Ränge Parieren |
| Ring | Magieresistenz | 1–5 % mehr Waffenschaden |
| Kette | Magieresistenz | 1–5 % mehr direkter Zauberschaden, im PvP die Hälfte |
| Umhang | Magieresistenz | 1–5 % schnellere Manaregeneration |
| Kleidung | Keine | Aussehen, bleibt beim Tod erhalten |

**Rüstungskunde** übst du, indem du mit mindestens einem der sieben Rüstungsteile Treffer einsteckst. Dafür reicht schon ein gewöhnlicher Helm. Pro Treffer gibt es eine Übung, auch wenn du mehrere Teile trägst. Bei der Übernahme älterer Figuren zählt der nötige Rang für den besten vorhandenen Brustschutz als Startwert, begrenzt auf deine beste Waffenfertigkeit. Zu anspruchsvolle Stücke bleiben im Rucksack.

**Sets.** Trägst du Frostwacht-Helm, Frostwacht-Harnisch, Frostwacht-Kragen und Frostwacht-Beinlinge gemeinsam, erhältst du einen zusätzlichen Schutzpunkt. Im Detailfenster siehst du an Häkchen, welche Teile du trägst. Du kannst gleichzeitig ein zweites Set für Waffenschaden und ein drittes für direkten Zauberschaden aktivieren. Das Handbuch zeigt [alle 98 Stücke](HANDBUCH.md#ausrüstung) und [alle 15 Kombinationen](HANDBUCH.md#setboni).

Am Markt und in den Fachgeschäften gibt es gewöhnliche Stücke. Höhere Güten stammen aus Beute, dem Handel zwischen Spielern und dem Handwerk. Ungewöhnliche, seltene und epische Stücke erfordern beim Herstellen Rang 10, 30 und 60 in der passenden Fertigkeit. Dazu gehören Schmiedekunst, Bogenbau, Inschriftenkunde, Feinmechanik und Schneiderei. Epische Rezepte verbrauchen zwei Wächterkerne. Bei vollem Beitrag liegt die Chance auf ein legendäres Stück beim Kronenwächter bei 0,1 %, am Kronenschatz bei 0,2 % und beim Weltboss bei 7 %.

### Beute und Königsgabe

**Was habe ich erhalten?** Unter dem Chat erscheinen kurz die Bilder und Mengen deiner automatisch eingesammelten Beute. Im Verlauf kannst du die Funde nachlesen. Bei epischen, legendären und mythischen Funden sehen alle im Spiel ein laufendes Banner mit Figur, Gegenstand und Quelle. Bei einem Monster steht dort sein Name, bei einer Aufgabe der Auftrag. Deine übrige Beute bleibt privat.

![Ein epischer Fund mit Weltbanner und persönlicher Beute über dem Chat](docs/Beutefund.jpg)

**Wo finde ich ein bestimmtes Stück?** Öffne **I → Beutechancen** für die [vollständige Tabelle](HANDBUCH.md#beutechancen). Wie gut ein Fund ausfällt, hängt von Gegner, Region und Dungeon ab. Bei Weltbossen richtet sich die Hälfte der seltenen bis legendären Stücke nach der hauptsächlich eingesetzten Waffe. Wirksame Heilung anderer zählt für Magie. Bei den übrigen Funden wird die Art zu 60 % aus den [Vorlieben der Kreatur](HANDBUCH.md#bevorzugte-ausrüstung) bestimmt, sonst aus allen 18 Arten. Eine Ausnahme sind die [acht mythischen Siegelringe](HANDBUCH.md#mythische-siegelringe). Jeder Weltboss hat genau einen eigenen Ring mit besonderer Wirkung. Bei vollem Beitrag beträgt die Chance 1 % pro Figur und Sieg. Zum Tragen brauchst du Magieresistenz 85.

**Weltbossjagd.** Mehrere Teams empfohlen. Letzter Treffer bringt dem Team bei voller Beteiligung je eine weitere Bossmarke und 100 Gold. Im Umkreis von 50 m um den Erscheinungsort ruhen PvP und Diebstahl bis 15 Sekunden nach Sieg oder Rückzug des Bosses. Bei Grimmfaust gelten die normalen PvP-Regeln.

Nach 60 Sekunden ohne Treffer erholt sich ein Weltboss, solange er kein Ziel hat. Das grüne Kreuz zeigt die Heilung von 0,5 % des maximalen Lebens pro Sekunde an. Ein neuer Treffer startet die Wartezeit von vorn.

Bei Weltbossen zählt dein Beitrag 90 Sekunden. Für volle Beute brauchst du bei 4 Beteiligten 20 %, bei 8 nur 10 % und ab 16 nur 5 %. Schaden, erlittene Treffer und wirksame Heilung anderer zählen. Für die Gruppengröße zählen nur aktive Überlebende mit mindestens 2 % Beitrag. Wer den letzten Treffer landet, braucht ebenfalls 2 %, um den Teambonus auszulösen. Für den Bonus musst du beim letzten eigenen Beitrag bereits im Siegerteam gewesen sein und die volle Beuteschwelle erreichen.

**Weltbossbelohnungen.** Bei vollem Beitrag bekommst du persönlich genau einen Fund (60 % selten, 32 % episch, 7 % legendär, 1 % mythisch) und eine Bossmarke. Deine Hauptfertigkeit erhält zusätzlich 10 % eines Rangs, bis zu zwei weitere eingesetzte Fertigkeiten je 5 % und das zugehörige Hauptattribut 2 %. Der Server rundet auf ganze Übungspunkte. Die Obergrenze bleibt 100. Angefangene Ränge werden weitergezählt.

**Bossmarken einlösen.** Im Rucksack siehst du deinen persönlichen Stand. Besuche Taron zwischen Kronenbrunnen und Schloss Abendrot in Goldhain. Wähle die gewünschte Ware und bestätige den Preis. Für 10 Marken erhältst du ein episches Ausrüstungsstück, für 15 eines von zehn Kampfkunstlehrbüchern II, für 40 ein legendäres Stück und für 100 einen der acht mythischen Siegelringe. Marken bleiben bei der Figur, auch nach Tod und Abmeldung.

**Gemeinsam kämpfen.** Wer in den letzten 60 Sekunden (Weltboss 90 Sekunden) Schaden verursacht, Schaden durch das Monster erlitten oder bei anderen den Schaden genau dieses Monsters geheilt hat, erhält einen persönlichen Wurf. Das gilt auch ohne gemeinsames Team. Beim Sieg muss die Figur leben, aktiv und in derselben Welt oder Dungeoninstanz sein. Für Ausrüstung zählt der Beitrag über den laufenden Kampf. Nach 60 Sekunden ohne weiteren Beitrag verfällt er, bei Weltbossen nach 90 Sekunden. Das Systemprotokoll zeigt bei mehreren Beteiligten, welchen Anteil der Tabellenchance du erreicht hast.

Bei Weltbossen beträgt die Schwelle für die volle Tabellenchance 80 % geteilt durch die Anzahl aktiver Überlebender mit mindestens 2 % Beitrag. Für die Rechnung zählen mindestens vier und höchstens 16 Figuren. Bei allen anderen Gegnern gilt die volle Chance ab 20 % Beitrag. Die halbe Schwelle ergibt die halbe Chance für jede Güte. Der ausgeteilte Schaden zählt relativ zu den maximalen Lebenspunkten des Monsters. Hat das Monster sich regeneriert und dadurch insgesamt mehr Schaden erlitten, zählt diese größere Summe. Dazu kommen erlittener Schaden nach Rüstung und wirksame Heilung anderer, jeweils geteilt durch den gesamten von diesem Monster verursachten Schaden. Damit ein Kratzer allein keine volle Chance bringt, verwendet die Berechnung als Mindestwert die Lebenspunkte des Monsters, höchstens 100. Bei einem Gegner mit 1.000 Lebenspunkten, der insgesamt 200 Schaden verursacht, genügen 200 ausgeteilte, 40 erlittene oder 40 bei anderen geheilte Lebenspunkte für die volle Chance. Die Anteile addieren sich. Nach einem Serverneustart beginnt die Erfassung bei null.

Gold, Materialien, Schriftrollen und feste Gegenstände werden einmal erzeugt und nach denselben Gewichten aufgeteilt. Die volle Chance entspricht einem vollen Anteil. Der Zufall verteilt unteilbare Reste. Weder der letzte Treffer noch bloße Nähe sichern einen Fund. Bei mehreren Gegnern verteilt sich Heilung auf deren noch offene Wunden. Selbstheilung, Heilung bei voller Gesundheit und Schaden über die letzten Lebenspunkte hinaus zählen nicht.

**Was bringen Aufträge?** Einzelaufträge und vergütete Gildenbeiträge haben 5 % Chance auf zusätzliche Ausrüstung. Bei Etappen von Nebenreihen sind es 12 %, bei Kapiteln der Hauptgeschichte 10 %. Am Ende einer Nebenreihe bekommst du garantiert ein seltenes (98 %) oder episches (2 %) Stück.

**Wie hole ich die Königsgabe ab?** Nach dem Finale öffnest du **J → Die achte Glocke → Königsgabe wählen**. Entscheide dich für eines von 18 epischen Stücken und bestätige die Wahl. Du kannst dir Zeit lassen und später wiederkommen. Jede Figur kann die Gabe einmal abholen, auch wenn sie das Finale vor Version 0.34.0 abgeschlossen hat.

### Spezialisierung und Zauberwerte

Ab 25 Punkten erkennst du den stärksten Weg direkt an deiner Figur und an anderen Spielern, einschließlich KI. Bei 50, 75 und 100 Punkten wird das Zeichen deutlicher. Bei Gleichstand mischen sich die Zeichen. [Alle neun Erscheinungsbilder](docs/SPEZIALISIERUNGEN.md#sichtbare-spezialisierungen-ab-13164)

**Jeder vergebene Fünferschritt zählt.** Mit 60 aktiven Punkten in Frost und 40 in Licht bekommen Frostangriffe 18 % mehr Schaden, Lichtlanze 12 % mehr Schaden und deine Lichtzauber 12 % mehr Heilung. Feuer bleibt auf dem Grundwert. Die fünf Stufenboni kommen dazu. Vergleiche **Aktiv** und **Entwurf**, bevor du die Verteilung bestätigst. [Wirkung aller neun Wege](docs/SPEZIALISIERUNGEN.md#laufende-boni-ab-13163)

Im Zauberbuch und bei den Kampfkünsten siehst du die Spezialisierung unter dem Namen. **Universell** kennzeichnet Aktionen ohne festen Weg. Tippe in der Detailansicht auf den Weg, um die gewählte Aktion in der Spezialisierung zu prüfen. Deine Verteilung bleibt dabei unverändert.

Öffne **Stern → Spezialisierung** oder **Charakter → Spezialisierung**. Die Zahl am Stern zeigt freie Punkte. Wähle bis zu drei Wege oder passe eine der 16 Vorlagen an. Die erste Verteilung und zusätzliche Punkte kannst du außerhalb von Kampf und Warteschlange kostenlos ohne Lehrer übernehmen. Bei Alrik, Garrik oder Elara in Lichtfurt kannst du einen Entwurf zu Fuß ausprobieren oder dich über **KI-Beratung** beraten lassen. **Vorschlag übernehmen** füllt nur den Entwurf. Um bereits vergebene Punkte umzuschichten, öffne die Spezialisierung in einer beliebigen Schutzzone. Eine Umschulung kostet 20 Gold pro freigeschaltetem Punkt und verlangt drei persönliche Prüfungen sowie sechs Stunden Vorbereitung. Bei erneutem Wechsel binnen 72 Stunden fällt der doppelte Preis an. Du kannst bis zur letzten Bestätigung kostenlos abbrechen.

Ab Rang 10 zählt dein höchster erreichter Rang in Magie, Nahkampf oder Fernkampf. Wir runden ihn auf das nächste Vielfache von fünf auf. Magie 78 ergibt 80 Spezialisierungspunkte. Ab Rang 81 erhältst du 85, ab Rang 96 alle 100. Die Übersicht zeigt die nächste Schwelle. Jede Gruppe hat ein eigenes Limit. Die Punkte der Gruppen werden nicht addiert. Für die Wirkung zählt der ebenso aufgerundete Rang der verwendeten Waffe. Mit 100 Punkten auf einem Weg wirkt der letzte Bonus ab Rang 96.

**Admin → Weltregeln → Zauberwerte** bietet für jeden Buchzauber passende Eingabefelder und eine Rückkehr zu den Standardwerten. Speichere einen Zauber nach dem anderen. Bereits aktive Flächen und laufende Duelle behalten ihre Werte. Alle Details, Messreihen und die noch offenen Prüfungen stehen in [Spezialisierungen](docs/SPEZIALISIERUNGEN.md).

## Spezialangriffe und Weltbosse

Wähle vor dem Kampf über die untere Leiste Nahkampf, Fernkampf oder Magie. Solange die Kampfanzeige aktiv ist, bleiben alle drei Waffenplätze gesperrt. Du kannst in dieser Zeit weder eine andere Waffe ziehen noch eine anlegen oder ablegen. In der Wildnis endet die Sperre in der Regel zwölf Sekunden nach der letzten Kampfhandlung oder Verfolgung. Die drei kleinen Felder rechts unten zeigen die Manöver deiner Waffe. Mit **1**, **2** und **3** löst du sie ab Rang 0, 10 und 25 aus. Ein grüner Rand kennzeichnet Flächenangriffe. Über **I → Angriffe** siehst du Wirkung, Reichweite, Kosten und Pausen. Auch nach einem Waffenwechsel läuft die Pause des jeweiligen Platzes weiter. In der [Tabelle der Manöver](HANDBUCH.md#spezialangriffe) findest du alle 24 Angriffe.

| Stil | Standard | Spezialangriffe |
| --- | --- | --- |
| Nahkampf | 3 Ausdauer mit Rapier oder Fäusten, 4,5 mit Klinge, sonst 5 | Ausdauer und 1 Punkt Schärfe. Der Wirbel trifft bis zu sieben Gegner rundum. Die Streitaxt kann Leben zurückholen. Ein Erdbeben mit dem Streitkolben bremst ganze Gruppen. Ringen kostet nur Ausdauer. |
| Fernkampf | 5 Ausdauer und kein Pfeil | Ausdauer und genau ein Pfeil. Die Armbrust durchschlägt eine Reihe oder lässt einen Schuss am Ziel zersplittern. |
| Magie | 5 Mana und keine Zutat | Mana und ein Sternkraut je Stabmanöver. Sternlanze trifft ein Ziel, Eisblüte bremst am Einschlag und gefriert Wasser, Supernova trifft rundum bis zu acht Monster in 6,5 m. |

**Reichweite bei freier Sicht**

| Waffe | Grundangriff | Erstes Manöver | Zweites Manöver | Drittes Manöver |
| --- | --- | --- | --- | --- |
| Zauberstab | 20 m | Sternlanze 26 m | Eisblüte 21 m | Supernova 6,5 m um dich herum |
| Bogen | 22 m | Adlerauge 33 m | Fesselpfeil 24 m | Salve 23 m |
| Armbrust | 24 m | Durchschuss 28 m | Widerhaken 26 m | Splitterhagel 25 m |

Im **Zauberbuch** steht die Reichweite neben den Manakosten. Die 14 Angriffs- und Flächenzauber lassen sich je nach Spruch aus 16 bis 21 m Entfernung wirken. Bei einer Feuerwand kannst du beispielsweise die Mitte bis zu 18 m entfernt platzieren. Die Wand selbst ist standardmäßig 12 m lang und 3,2 m breit.

Senke den Kamerawinkel, um weiter nach vorne zu sehen. Hügel und Dungeonwände können den Schuss blockieren. Im Dunkeln hilft eine Fackel beim Anvisieren. Monster bleiben zunächst bei ihrem Ziel. Bei normalen Gegnern sind es drei Sekunden, bei Champions und Dungeonbossen fünf, bei Weltbossen sechs. Danach können Nahkämpfer eine Verfolgung abfangen oder wiederholt starke Treffer die Aufmerksamkeit umlenken. Brennen und Blutungen lenken ein Monster mit gültigem Ziel nicht ab. Hat sein Opfer höchstens 30 % Leben und ist in Schlagweite, bleibt es besonders hartnäckig. Mit Verspotten kannst du sofort eingreifen. Wer von einer Straße schießt, kann verfolgt werden. Verlierst du den Sichtkontakt, wirst unsichtbar oder erreichst eine Schutzzone, bricht das Monster die Verfolgung ab. Bei Weltereignissen können Gegner aus der Ferne zurückschlagen. Achte auf den Warnkreis.

**Übungsplatz in Lichtfurt.** Nimm bei Elara einen Bogen oder eine Armbrust und steig ab. Tippe die Zielscheibe an und drücke den großen Angriffsknopf oder die Leertaste. Ein weiterer Tipp auf die Scheibe löst ebenfalls einen Schuss aus. An Garriks Übungspuppe verwendest du eine Nahkampfwaffe. Nur die ersten fünf Treffer pro Ziel trainieren die Waffe und Taktik.

**Aktive Effekte.** Rechts neben deinem Porträt und neben jedem Teambalken siehst du Schilde, laufende Heilungen und weitere Kampfeffekte mit Restzeit. Ein roter Rand mit Minus kennzeichnet eine Schwächung.

**Als Krieger den Heiler schützen.** Wähle Nahkampf und rufe **Verspotten** über die Fähigkeiten neben dem Sprung auf. Unter **K → Taktik** kannst du den Ruf auch auf die Leiste legen. Für 15 Ausdauer bindest du die bis zu sechs nächsten sichtbaren Gegner im Umkreis von 8 m. Sie bleiben trotz fremder Treffer und Heilung 6 Sekunden bei dir, Champions und Bosse 4 Sekunden. Bleib sichtbar und höchstens 14 m entfernt. Der Ruf hat 24 Sekunden Abklingzeit. Jeder betroffene Gegner ist ab dem Ruf 12 Sekunden vor weiteren Rufen geschützt. Ohne gültiges Ziel zahlst du nichts. Der Ruf selbst bringt keinen Beuteanteil.

**Wenn der Ruf abklingt.** Triff den Gegner, der den Magier verfolgt. Solange du sein letztes erreichbares Angriffsziel bleibst, kann der Magier weiterheilen. Ein eigener Angriff des Magiers oder seine brennende Feuerwand kann den Gegner wieder zu ihm ziehen. Bei freier Zielwahl ziehen größere Heilungen mehr Aufmerksamkeit auf sich. Das gilt besonders für Nebelgeister und Jagdgruppen. Nach sechs Sekunden ohne weitere Heilung klingt dieser Einfluss ab. Flächenangriffe bleiben für alle gefährlich.

**Schmied.** Nach 60 Spezialhieben ist die Waffe stumpf. Standardangriffe bleiben möglich. Die Schmieden und der Reparaturdienst am Marktstand schärfen Waffen für 1 Gold pro angefangene 6 Hiebe, höchstens 10 Gold. Gleiche Waffen derselben Güte teilen die Schärfe pro Figur. Du kannst auch vorzeitig reparieren.

**Standardangriffe ansehen.** Auf dem Übungsplatz kannst du [Klingenschwung](https://eichenwacht.klue.de/angriffe.html?waffe=blade&angriff=0), [Bogen](https://eichenwacht.klue.de/angriffe.html?waffe=archery&angriff=0) und [Stabgeschoss](https://eichenwacht.klue.de/angriffe.html?waffe=magic&angriff=0) auch in Zeitlupe ansehen. Wechsle zwischen Außenansicht und Ich-Perspektive oder ziehe den Zeitregler.

**Treffer.** Manöver dauern gut eine bis knapp 1,7 Sekunden. Bei schnellen Waffen kannst du die nächste Aktion schon beim Ausschwingen beginnen. Bei Bogen, Armbrust, Stabangriffen und Geschosszaubern zahlst du beim Auslösen. Erst beim sichtbaren Einschlag entstehen Schaden, Verlangsamung, Geländewirkung und gegebenenfalls Beute. Der Durchschuss trifft nahe Gegner zuerst. Beim Kettenblitz fliegt jeder Folgeblitz vom ersten Ziel aus weiter. Ein inzwischen geschütztes PvP-Ziel bleibt unversehrt. Zusätzliche Flächentreffer erfassen nur Monster in Sichtweite. Gegen andere Spieler ist der Schaden begrenzt und du musst die Figur direkt auswählen.

**Duell gegen Spieler** – Die Schadensprozente im Handbuch gelten für Monster. Im PvP zählt bei Waffen die Zeit bis zur nächsten Aktion einschließlich des Ausholens. Offensive Manöver erhalten einen Schadensbonus. Ein Waffentreffer kostet vor der Abwehr höchstens 35 % des maximalen Lebens. Rüstung, Deckung und magischer Schutz reduzieren den Schaden. Wenn du mit Bogen oder Armbrust auf eine andere Figur schießt, bewegst du dich kurz mit 62 % Tempo. Stehst du vor dem Schuss eine Viertelsekunde still, triffst du härter. Gegen Monster kannst du weiter im Laufen mit voller Wirkung schießen.

**Magie im PvP** folgt eigenen Schadenswerten. Die Werte im Zauberbuch gelten vor Abwehr und auf kurze Entfernung. Ab 5 m sinkt die Wirkung direkter Magie und der Stabangriffe allmählich, ab 11 m um 9 %. Pro direktem Treffer gilt dieselbe 35-%-Grenze wie bei Waffen. Triffst du eine andere Figur mit einem direkten Buchzauber, bekommst du die Hälfte der Manakosten über 5 Mana aufgerundet zurück. Für Sternenfall brauchst du 48 Mana und erhältst beim Treffer 22 zurück. Bei Fehlschüssen und Feldern gibt es keine Erstattung.

Für acht Sekunden nach einem Treffer durch eine andere Figur heilt **Heilung** auf dich selbst höchstens 21 plus 12 % deines maximalen Lebens, gerundet. Bei 380 Leben sind das 67. Dann hat der Spruch 9 statt 4 Sekunden Abklingzeit. Beim Heilen von Verbündeten gelten die normalen Werte. Lebensstrom und Gruppenheilung bleiben unverändert.

Orks und einige Tiere brüllen und rauben Ausdauer. Frostangriffe verlangsamen, Feuerangriffe entzünden auch Bäume. Gehe vor Ablauf der Warnung aus dem Kreis. Champions und Weltbosse wechseln zusätzlich mit einem Beben ab. Unter 33 % Leben können Champions zwei Stellen gleichzeitig markieren, Weltbosse schon unter 60 % bis zu drei. Unter halber Gesundheit greift ein Weltboss zusätzlich schneller an.

- **Champions** haben 1.450 bis 4.725 Lebenspunkte, tragen einen goldenen Ring und sind rund ein Drittel größer. Bis zu drei können gleichzeitig unterwegs sein. Sie bleiben bis zu 32 Minuten und hinterlassen insgesamt 363 bis 1.182 Gold, ein Versorgungspaket nach Beuteanteilen, einen Wächterkern und weitere Beute.
- **Hilfe im Weltchat** bekommst du etwa mit „Wer kommt mit zum Wurzelkönig?“. Ein einsatzbereites KI-Team kann sich melden. Bietet dir eine einzelne KI Hilfe an, tippe ihren Namen im Chat an und lade sie ein. Ist niemand frei, erhältst du einen persönlichen Hinweis.
- **Kampfplätze** · Jeder neue Weltboss beginnt auf einer von zehn Lichtungen. Um den Startpunkt sind 24 m in alle Richtungen frei von Bäumen und Felsen. Sechs breite Wege führen bis 38 m hinaus. Achte beim Weltenbeben auf den Warnkreis. Sein Mittelpunkt liegt dort, wo der Boss die Welle auslöst. Während der Jagd bleibt das 42-m-Revier für neue Häuser gesperrt.

- **Weltbosse** sind 65 % größer, rötlich gefärbt und haben 16.250 bis 26.250 Lebenspunkte. Alle Spieler erhalten eine Meldung mit Ort. Der Weltboss bleibt bis zu 45 Minuten. Auf **M** findest du die Richtung. Empfohlen sind ein Nahkämpfer, zwei Angreifer und ein Heiler. Jede Besetzung darf antreten. Der erste Einschlag kommt frühestens nach 10 Sekunden, weitere folgen im Abstand von 12 bis 16 Sekunden. Das Weltenbeben trifft nach 2,2 Sekunden Warnung Beteiligte und ihre Teammitglieder im Umkreis von 32 m. Ein Beben kostet vor Abwehr 35 bis 50 % des maximalen Lebens. Alle Treffer desselben Weltbosses zusammen kosten innerhalb von 1,5 Sekunden höchstens 75 % des maximalen Lebens. Wer den Boss im Nahkampf bindet, schwächt das Beben um 30 % für alle. Nach dem Sieg gibt es insgesamt 4.063 bis 6.563 Gold, drei Wächterkerne und weitere Beute für die beteiligte Gruppe.
- Bei eingeschalteter Automatik und aktiven Spielern beginnt die erste Champion-Suche nach 3–6 Minuten, danach alle 7–12 Minuten. Für den ersten Weltboss sind es 45–90 Minuten, zwischen zwei Erscheinungen 3–5 Stunden. Die Zeitpunkte und noch lebenden Gegner überdauern einen Neustart. Ein Weltboss kann parallel zu einem normalen Weltereignis erscheinen.

## Freie Angriffe und Treffsicherheit

Drücke **Leertaste** oder den Angriffsknopf, auch wenn kein Gegner da ist. In der Außenansicht greifst du ohne gewähltes Ziel das nächste erreichbare Monster an. Auf Augenhöhe zählt bei der automatischen Auswahl nur der Bereich vor dir. Ist dort kein Gegner, schlägst oder schießt du in Blickrichtung. Dasselbe gilt für Spezialangriffe und offensive Sprüche.

Auch ein Angriff ins Leere oder ein Fehlschlag kostet den vollen Einsatz der jeweiligen Aktion. Die Abklingzeit läuft wie bei einem Treffer. Schläge ins Leere bringen keine Übung. Ein verfehlter Angriff verursacht keinen Schaden, entzieht kein Leben und verlangsamt niemanden. Die Schutzwirkung der eigenen Deckung bleibt erhalten.

Mit 25 Geschick und Rang 0 triffst du zu 80 %. Geschick gibt mit steigendem Rang bis zu 17 Prozentpunkte, die Waffenfertigkeit oder Magie bis zu fünf weitere. Das Spiel rundet auf ganze Prozent und begrenzt die Chance auf 98 %. Die Grundchance steht unter **I → Angriffe** und im Zauberbuch. Bei direkten Angriffen bringt jeder halbe Meter Geländevorsprung einen Prozentpunkt dazu, bis zu fünf zusätzliche Punkte. Die Obergrenze von 98 % bleibt bestehen. Reittier und Sprung zählen nicht zur Höhe. Ein Bergrücken kann die Sichtlinie versperren. Ein Flächenmanöver der Waffe würfelt einmal für den Haupttreffer. Heilung und Schutz benötigen keine Trefferprobe. Ihre übrigen Voraussetzungen gelten weiter.

## Mit dem Bogen kämpfen

1. Stelle unter **C** einen Bogen aus 4 Holz und 2 Glutharz her. Aus 1 Holz und 1 Eisenerz erhältst du mindestens 12 Pfeile. Alternativ verkauft der Markt Bögen für 34 Gold und Pfeile für je 2 Gold.
2. Öffne **I → Bogensymbol** oder klicke beim Bogen auf **Anlegen**. Ein Häkchen, der Köcher und die Pfeilzahl am Angriffsfeld zeigen die aktive Waffe.
3. Tippe auf einen Gegner in Schussweite, um einmal zu schießen. Mit einem Linksklick der Maus nähert sich die stehende Figur bei Bedarf bis auf Schussweite. Wenn du selbst mit Tasten oder Steuerknüppel läufst, schießt sie direkt. Oder visiere eine Kreatur mit **Umschalt + Klick** an und feuere mit der **Leertaste**. Der Standardschuss reicht 22 m und kostet nur fünf Ausdauer, auch bei leerem Köcher.
4. **Adlerauge** trifft auf 33 m mit 395 % Grundschaden. Der **Fesselpfeil** verlangsamt Verfolger auf bis zu 24 m. Für die **Salve** reicht ein Pfeil im Rucksack. Fünf Geschosse decken einen Fächer von 72° und 23 m ab. Bis zu fünf Monster erleiden je 205 % eines normalen Treffers. Die Prozentwerte beziehen sich auf Monster.

## Bei Alrik zaubern lernen

Lege unter **B → Zauberstab anlegen** oder **I → Stabsymbol** den Stab an. Jede Figur hat einen einfachen Grundstab. Ein besserer Stab erhöht den Schaden der Stabangriffe. Für die 23 Sprüche gelten eigene Kosten. Je genannter Zutat brauchst du nur eine Einheit.

Südlich des Mondbrunnens in **Lichtfurt** geht **Zaubermeister Alrik** auf und ab. Sprich ihn mit **E** an und wähle den Unterricht oder öffne **B** neben ihm. Eine neue Figur beherrscht Feuerkugel und Heilung. Jeder erfolgreiche Einsatz trainiert Magie. Bei Alrik lernst du Frostlanze ab Rang 4 für 12 Gold, Mondschutz ab 8 für 20 Gold und Heimkehr ab 12 für 28 Gold.

**Stab oder Buch?** Sternlanze trifft auf 26 m, Eisblüte bremst Gegner, Supernova trifft rund um dich. Eisblüte macht an weiteren Monstern 50 %, Supernova 75 % Schaden. Bei direkten Buchzaubern zählen jetzt auch Stabqualität, Magie und Magiekunde stärker. Feuerkugel kostet 9 Mana und lässt nach 0,6 Sekunden die nächste Aktion zu. Donnerkeil trifft ein Ziel, Sternenfall trifft auch weitere Monster mit 75 % Schaden. Die [Vergleichstabelle](docs/Zaubervergleich-0.32.0.md) zeigt den Schaden für sieben Ausrüstungs- und Rangstufen.

**Lichtgebet und Chor des Lebens.** Im Buch unter **B** steht zuerst, wen der Zauber trifft und wie er wirkt. Darunter siehst du die Werte deiner Figur. **Chor des Lebens** heilt nach der Vorbereitung einmalig bis 36 m. Das **Lichtgebet** ersetzt Quellsegen auf derselben Taste. Die Glocke folgt dir 10 s. Du, dein Team und deine Gildenmitglieder erhalten innerhalb von 14 m sofort 25 % Schutz und jede Sekunde Heilung, auch hinter Deckung. Die erste Welle kommt beim Auslösen. Du kannst dich bewegen und weiterzaubern. Wer hinausläuft, verliert den Schutz. Mehrere Gebete stapeln sich nicht. Die Abklingzeit beträgt 120 s. Das Gebet füllt keine Ausdauer auf.

**Heilzauber vor dem Kampf.** Du kannst Heilung, Lebensstrom, Lichtgebet und Chor des Lebens auch bei vollem Leben wirken. Die normalen Kosten und Abklingzeiten gelten. Direkte Heilung füllt höchstens den Lebensbalken. Verbände und Heiltränke brauchen weiterhin eine Verletzung.

**Lebensstrom** kostet 10 Mana und eine Lebensessenz. Wähle den Lebensbalken oder die Figur eines Teammitglieds in Sichtweite bis 32 m. Ohne gewähltes Teammitglied wirkt der Spruch auf dich. Du kannst ihn auch bei vollem Leben wirken. Die erste Heilung erfolgt nach einer Sekunde, danach jede Sekunde bis zum Ende der 20 Sekunden. Bei vollem Leben verfallen die jeweiligen Heilimpulse. Magie, Heilkunde, Intelligenz und das maximale Leben des Ziels bestimmen die Stärke.

Nach drei Sekunden kannst du den Spruch erneut wirken. Auf einem bereits versorgten Ziel beginnt die Laufzeit von 20 Sekunden neu. Es bleibt bei einem Heilimpuls pro Sekunde, auch wenn ein anderes Teammitglied den Spruch erneuert.

**Aktive Zauber** erkennst du an der Figur. Mondschutz schimmert je nach Geistkunde 20 bis 38 Sekunden violett. Sternenwall bildet für zwölf Sekunden eine blaue Hülle. Bei Lebensstrom steigen grüne Funken auf. Über deinem Porträt siehst du die verbleibenden Sekunden auch in der Ich-Perspektive. Bei einer ausgewählten Figur steht die Restzeit von Lebensstrom neben dem Kreuz.

Jeder Spruch hat eine eigene Abklingzeit. Ein im Uhrzeigersinn ablaufender Kreis zeigt im Zauberbuch **B**, an der Spruchleiste, bei den Schnelltasten und an den Angriffstasten, wann du den Spruch wieder wirken kannst. Zum schnellen Wirken kannst du über **0** auch die beiden Teamzauber auf eine Zahlentaste legen. Sie wirken auf dich und aktive Teammitglieder in Sichtweite bis 18 m.

| Spruch | Bei Alrik | Kosten | Wirkung | Abklingzeit |
| --- | --- | --- | --- | --- |
| Lebensstrom | Magie 14, 45 Gold | 10 Mana, 1 Lebensessenz | 20 Sekunden lang 3–10 Leben pro Sekunde für eine Figur | 3 s |
| Chor des Lebens | Magie 18, 65 Gold | 24 Mana, 2 Lebensessenzen | Heilt pro verletztem Teammitglied bis zu 87 Leben | 18 s |
| Sternenwall | Magie 28, 95 Gold | 38 Mana, 2 Lebensessenzen | Verringert Schaden für 12 Sekunden um 35 % | 32 s |
| Verkleidung | Magie 20, 55 Gold | 24 Mana, 1 Lebensessenz | Zeigt Wachen und Mitspielern 90 Sekunden lang mindestens +10 Karma, auch in der Rangliste | 180 s |
| Unsichtbarkeit | Magie 30, 85 Gold | 32 Mana, 1 Lebensessenz | Verbirgt dich und deinen Begleiter 12 Sekunden lang vor Spielern, Wachen und Monstern | 75 s |

Deinen eigenen Ruf siehst du auch verkleidet unverändert. Angreifen und Stehlen beenden die Unsichtbarkeit. Flächenangriffe können dich weiterhin treffen. Die Restzeiten stehen bei der Wetteranzeige.

Für zehn Sprüche brauchst du je eine passende Schriftrolle. Suche in Truhen und bei starken Gegnern. Für Blutpakt, Kettenblitz, Eissturm, Eisregen und Meteoritenschauer brauchst du eine Rolle aus einer Dungeontruhe oder vom Kronenwächter. Die Rolle für **Sternenfall** kann nur beim Kronenwächter fallen. Du brauchst Magie 65. Unterricht verbraucht eine Rolle oder Gold, jeder Einsatz verbraucht Mana und Zutaten. **B** zeigt deinen Lernstand und die Fundorte. [Alle Sprüche und Voraussetzungen](HANDBUCH.md#zauber).

Prüfe und pflücke farbige Pflanzen mit der Blumentaste oder zweimal **E**. Die zehn Kräuter wachsen je nach Region, etwa Totenmoos im Moor oder Frostlilien im Schnee. Unter **C** findest du die Zutaten der acht Tränke. Trinke sie unter **I**. Lebenspunkte, Mana und Ausdauer steigen sofort. Windtrank, Steinhaut, Bärenkraft, Lebensquell und Sternenelixier wirken je nach Alchemie 45–90 Sekunden. Die Restzeit steht oben im Spiel.

## Anhaltende Flächenzauber

Lege den Zauberstab an und wirke den Spruch über das Buch, die Favoriten oder einen Schnellplatz. **Zielwahl für Flächenzauber** · In Arena, Duell und Spielwelt hat deine Auswahl Vorrang. Ohne gültige Auswahl zählt zuerst der letzte erreichbare Angreifer, der dich in den vergangenen zwölf Sekunden verletzt hat. Danach folgen das Ziel des automatischen Angriffs und der nächste Gegner in der schmalen Blickrichtung. Eine ungültige Auswahl löst einen kurzen Hinweis aus. Verlierst du das Ziel während der Vorbereitung, bricht der Zauber ohne Verbrauch ab. Ein ausdrücklich gewählter Bodenpunkt bleibt erhalten. Bei Weltbossen zählt schon beim ersten Flächenzauber die Breite des großen Körpers. Reichweite und freie Sicht bleiben Voraussetzung. Erst ohne gültiges Ziel entsteht die Feuerwand bis zu 3,2 m vor dir. Eisfläche, Eisregen, Windwirbel, Sprengfalle und Meteoritenschauer entstehen bis zu 3,8 m vor dir. Auch Eissturm, Feuerring und Sternenfall schlagen dann bis zu 3,8 m vor dir ein und verursachen dort Flächenschaden. Ein vorbeilaufender Gegner lenkt einen begonnenen Zauber nicht um. Das Feld bleibt am Einschlagort. Wirke eine Feuerwand quer über einen Weg, lege eine Sprengfalle in einen Engpass oder schiebe eine Gruppe mit dem Windwirbel von einem verletzten Teammitglied weg.

| Zauber | Magie | Bei Alrik | Grundwirkung ohne Boni | Pause |
| --- | --- | --- | --- | --- |
| Feuerwand | 10 | 32 Gold | 12 × 3,2 m, 10 s lang 9 Schaden pro Sekunde | 16 s |
| Eisfläche | 14 | 40 Gold | 5,4 m Radius, 10 s lang 4 Schaden pro Sekunde und 55 % weniger Tempo | 18 s |
| Windwirbel | 22 | 70 Gold | 4,2 m Radius, 6 s lang 3 Schaden und Rückstoß pro Sekunde | 14 s |
| Sprengfalle | 26 | Schriftrolle aus einer Truhe oder von starken Gegnern | Nach 0,55 s scharf. Bei Annäherung auf 1,15 m einmal 55 Schaden in 3,4 m Radius. Erlischt nach 60 s ohne Auslösung. | 13 s |
| Eisregen | 38 | Schriftrolle aus Dungeontruhe oder vom Kronenwächter | 6 m Radius, 8 s lang 8 Schaden pro Sekunde und kurze Verlangsamung | 21 s |
| Meteoritenschauer | 55 | Schriftrolle aus Dungeontruhe oder vom Kronenwächter | 4,6 m Radius, 6 s lang 19 Schaden pro Sekunde | 28 s |

Der erste Impuls erfolgt beim Wirken, danach prüft der Server jede Sekunde die aktuelle Position der Gegner. Eine Falle löst auch zwischen den Sekunden aus. Mana und Zutaten zahlst du einmal. Der erste Treffer trainiert Magie und Magiekunde einmal pro Feld. Beide Fertigkeiten erhöhen den Schaden. Champions und Bosse widerstehen einem Teil des Rückstoßes und der Verlangsamung.

Flächenzauber treffen feindliche Kreaturen. In der offenen Welt beginnt ein bloßer Blick in Richtung anderer Spieler keinen PvP-Kampf. Du kannst einen Gegner auswählen oder dich gegen Angriffe wehren. Team, Gilde, Unsichtbarkeit und Schutzzonen werden bei jedem Impuls neu geprüft. Die Felder verschwinden beim Tod, Abmelden, Betreten eines Hauses, einer Fahrt, einem Ebenenwechsel oder bei mehr als 42 m Abstand.

Feuerwand, Meteoritenschauer und die Explosion der Falle verbrennen Kräuter, entzünden Bäume und schmelzen Eis. Wind reißt Kräuter aus. Sie wachsen nach sechs Minuten nach. Eisfläche und Eisregen löschen Brände und lassen Wasser nach dem letzten Kältestoß noch 35 bzw. 50 Sekunden gefroren. Die Effekte hörst du in bis zu 18 m Entfernung.

![Windwirbel, Feuerwand und Eisfläche am Hirschrücken in der Touchansicht](docs/Flaechenzauber.jpg)

## Feuer und Frost in der Landschaft

Tippe den gewünschten Gegner an oder richte deine Figur vor dem Zaubern aus. Ohne Gegner fliegt der normale Angriffszauber geradeaus. Auch bei einem freien Schuss oder einem Treffer prüft das Spiel die Geländewirkung am Einschlagort.

- **Feuerkugel, Feuerring und Sternenfall** setzen Bäume im Umkreis von 1,9, 3,5 bzw. 5 Metern in Brand. Wer einen Baum mit **E** für acht Ausdauer oder mit Frost löscht, rettet ihn. Nach 45 Sekunden, bei Regen und Sturm nach 25 Sekunden, bleibt ein Stumpf. Erst dann beginnen die 15 Minuten bis zum Nachwachsen.
- **Frostlanze** lässt Wasser für 60 Sekunden in einem Radius von 4,7 Metern gefrieren. **Eissturm** schafft 6,5 Meter für 90 Sekunden. Alle Figuren können das Eis überqueren, auch im Sattel. Das Eis bekommt kurz vor dem Tauen größere Risse. Ein Feuerzauber auf das Eis schmilzt die Fläche sofort. Wer dann im Wasser steht, schwimmt automatisch weiter.

![Ein brennender Baum mit verbleibender Löschzeit](docs/Baumbrand.jpg)

![Auf dem Eis in Lichtfurt](docs/Eisweg.jpg)

## Karma und Stadtwachen

Jede Figur beginnt mit **+10 Karma**. Das gilt auch für Figuren aus älteren Spielständen. Am Porträt siehst du deinen eigenen Wert. In der Rangliste unter **F2** oder **Team → Rangliste** steht das Karma neben dem Namen. Die Platzierung richtet sich weiterhin nach Fertigkeiten, Ausrüstung und Sprüchen.

| Handlung | Karma |
| --- | ---: |
| Geborgenes Team- oder Gildengepäck persönlich zurückgeben | +4 je Besitzer und 30 Minuten |
| Auftrag oder Etappe abschließen | +4 bzw. +5 |
| Letztes Kapitel einer Auftragsreihe oder der Königsgeschichte abschließen | +10 bzw. +15 |
| Zu einem gewonnenen Weltereignis beitragen | +12 |
| Stärkeres feindliches Monster besiegen | +1 bis +5 je nach Stärke (schwache Gegner 0) |
| Champion, Dungeon-Endboss oder Weltboss besiegen | +10, +15 bzw. +20 |
| Bäume mit Feuermagie entzünden | −4 |
| Friedliches, zähmbares Wildtier töten | −6 |
| Taschendiebstahl oder fremdes Getreide ernten | −12 |
| Fremdes Gepäck plündern | −15 |
| Fremdes bemanntes Boot in Brand setzen oder Hofschwein töten | −18 |
| Hofkuh töten | −24 |
| Bauern töten | −45 |
| Stadtwache töten | −60 |
| Im PvP eine Figur mit tatsächlich positivem Karma töten | −100 |

Bei einem Monster zählt der letzte Treffer. Friedliche zähmbare Tiere zu töten kostet Karma; leere Beutel und automatische Rückgaben ändern das Karma nicht. Bei null lassen dich Wachen passieren. Unter null erscheinst du für Außenstehende rot, solange dein Karma sichtbar ist. Dein eigenes Karma ändert die Farben anderer Figuren nicht. Ein angreifender KI-Spieler kann für dich vorübergehend auch mit positivem Karma rot erscheinen. Im Team hat die gemeinsame Zugehörigkeit Vorrang.

![Rangliste mit Karma und rot markierter Figur in Lichtfurt](docs/Karma.jpg)

**Schutz in Orten.** Für einen Angriff oder Diebstahl zwischen Spielern müssen beide außerhalb von Schutzzonen sein und PvP muss aktiviert sein. Das gilt auch bei negativem Karma und an unbesetzten Wachposten. An der Ortsgrenze kannst du weder hinein- noch hinausschießen.

**Patrouillen.** In jedem der sieben Orte gehen zwei Wachen Streife, in Goldhain kommt die Schlosswache hinzu. Bei negativem Karma erkennt dich eine Wache innerhalb von zwölf Metern im selben Ort einschließlich der zugehörigen Viertel und warnt dich vor dem ersten Schlag. Sie sprintet kurz auf dich zu. Du kannst dich wehren, auf mehr als 30 Meter Abstand kommen oder den Ort verlassen. Für KI-Figuren gelten dieselben Regeln. Jede Wache hat 3.600 Leben und 48 Grundschaden. Nach einem Sieg bleibt der Posten drei Minuten frei, dann kehrt die Wache mit vollem Leben zurück. Die Frist überdauert einen Serverneustart.

![Stadtwache von Lichtfurt mit vollen Lebenspunkten nach ihrer Rückkehr](docs/Stadtwache.jpg)

**Festnahme.** Besiegt dich eine Wache, kommst du mit deiner Ausrüstung und allen Fertigkeiten in den Kerker. Warte drei Minuten, auch offline, oder tippe auf **Freikaufen** für 60 Gold. Danach lassen dich die Wachen zwei Minuten in Ruhe. Dieses freie Geleit ändert deinen Ruf nicht und schützt ausschließlich vor Stadtwachen. In der Stadt siehst du die verbleibenden Sekunden unter dem Ortsnamen und beim Antippen einer Wache. Verlierst du erneut Karma, endet der Schutz sofort. Die Wache kann dich dann auch direkt neben dem Kerker wieder erkennen.

![Kerker von Lichtfurt mit Restzeit und Freikauf](docs/Kerker.jpg)

## Teams und Heilung

**Über den Chat einladen.** Tippe im Verlauf auf den Namen mit **＋** und wähle **Ins Team einladen**. Das funktioniert auch über größere Entfernungen bei empfangenen Nachrichten aus Welt, Region und Gilde sowie beim Flüstern und bei Antworten von KI-Figuren. Der Absender muss noch verfügbar sein. Im Team lädt die Leitung ein. Für ein festes Arena-Doppel warte auf den Beitritt und öffne dann **Krone → Antreten → 2 vs 2 → Mit KI → Suche starten**.

**Einem Team beitreten** · Bist du ohne Team, öffne **Team** (Taste **9**). Unter **Teams in der Nähe** findest du Gruppen mit freiem Platz und erreichbarer Leitung, sobald mindestens ein sichtbares Mitglied in deiner Region höchstens 40 m entfernt ist. Zu jedem Team siehst du die Gruppengröße und eine Person vor Ort. Wähle **Beitritt anfragen** und bleibe in der Nähe. Eine Anfrage bleibt bis zu 45 Sekunden offen. Mit **Zurückziehen** kannst du sie abbrechen.

**Rollen absprechen.** Frag im Teamchat „Wer übernimmt die Heilung?“ oder „Wer tankt?“. Auch „Merle, machst du bitte Schaden?“ und „Ich tanke“ funktionieren per Text und Sprache. Die KI kann ablehnen. Mit „Rollen?“ hörst oder liest du die Zusagen. Eine Person hält die Front, eine heilt, mehrere können Schaden machen. Bei mehreren Zusagen für dieselbe Einzelrolle entscheidet der Waffenrang. Du kannst gezielt um einen Wechsel bitten oder mit „Ich gebe meine Rolle ab“ selbst Platz machen. Die Absprachen gelten für die aktuelle Teamsitzung.

KI-Fernkämpfer suchen hinter dem Nahkämpfer seitlich versetzte Positionen. Die Heilfigur hält mehr Abstand und bleibt in Heilreichweite. Wenn du „Heile mich bitte“ sagst, bittest du weiterhin um eine einzelne Heilung.

**Anfragen von KI-Figuren** · Bei der Gruppensuche für einen Weltboss oder ein Weltereignis steht das Ziel unter dem Namen. Du kannst die Anfrage wie jede andere annehmen oder ablehnen. In einer gemischten Gruppe entscheidest du mit den anderen Spielern, wann ihr angreift. Einen gemeinsamen Aufbruch kannst du im Teamchat mit „Kommt zum Weltboss!“ anstoßen. Für dieselbe menschliche Leitung gilt in der laufenden Sitzung eine Pause von 90 Sekunden zwischen KI-Anfragen. Dieselbe KI fragt dort frühestens nach 15 Minuten wieder.

**Über Anfragen entscheiden** · Die Teamtaste zeigt der Leitung die Zahl offener Anfragen an. Unter **Team → Beitrittsanfragen** wählst du **Annehmen** oder **Ablehnen**. Bei KI-Leitung entscheidet die bisherige Beziehung. Bei Misstrauen oder Feindschaft lehnt die KI ab, sonst nimmt sie dich bei freiem Platz auf.

1. Wähle eine Figur oder ihren Namen und dann **Ins Team einladen**. Alternativ öffne **Team** (Taste **9**) und wähle **Einladen** neben dem Namen. Es gilt derselbe Umkreis von 40 m wie im Regionschat, auch ohne Sichtkontakt. Unter **Teams in der Nähe** findest du die Namen der lokalen Mitglieder und kannst den Beitritt anfragen. Die Teamleitung entscheidet. Verborgene und abwesende Figuren werden ausgeblendet. Die erste gültige Einladung gründet dein Team, auch wenn sie abgelehnt wird. Danach kann nur die Leitung einladen. Die andere Person hat 45 Sekunden zum Annehmen oder Ablehnen. Ein Team umfasst bis zu fünf Figuren. Bei Abmeldung, Schlafen oder Figurenwechsel verlässt du es sofort. Bricht die Verbindung ab, zeigt das Spiel dich als offline an und reserviert dir 60 Sekunden lang den Platz. Melde dich mit derselben Figur an, um weiterzuspielen. In der Wildnis bleibt die Figur wie bisher angreifbar.
2. Lege den Zauberstab an. Tippe auf einen Lebensbalken oder die Figur und wirke **Heilung** über die rechte Zauberleiste. Für **Heilung**, **Lebensstrom** und **Mondschutz** brauchst du freie Sicht bis 32 m. Die Zielkarte zeigt die Entfernung. **Lichtgebet** wirkt bis 14 m. **Chor des Lebens** und **Sternenwall** erreichen dein Team und Gildenmitglieder bis 36 m auch hinter Deckung. Raumgrenzen und Dungeoninstanzen bleiben getrennt. Erneutes Antippen des Balkens löst das Ziel.
3. Im Team kannst du andere Mitglieder weder verletzen noch bestehlen. Nach dem Ausscheiden gilt das zwischen den bisherigen Mitgliedern noch zehn Sekunden in beide Richtungen. In dieser Zeit erscheint ihr füreinander weiter nicht rot. Die Leitung kann Mitglieder entfernen und die Leitung übergeben. Jedes Mitglied kann austreten.
4. Monsterbeute wandert direkt in den Rucksack. Für die [persönliche Beutechance](#beute-und-königsgabe) zählen ausgeteilter und erlittener Schaden sowie wirksame Heilung anderer. Auch mehrere Teams und Einzelspieler können sich am selben Kampf beteiligen.
5. Spielerbeutel bleiben bis zu zehn Minuten am Todesort. Sammle sie bewusst mit der großen Taste, **E** oder per Klick auf. Dein eigenes Gepäck bekommst du zurück. Fremde dürfen wie bisher plündern. Bei einem Team- oder Gildenmitglied sicherst du den vollständigen Beutel getrennt von deinem Inventar. Du kannst seinen Inhalt weder verbrauchen noch verkaufen.
6. Gehe mit dem geborgenen Gepäck zur Person. Tippe auf die Hand mit dem Paket oder wähle **9 → Geborgenes Gepäck → Zurückgeben**. Dafür braucht ihr Sichtkontakt und höchstens drei Meter Abstand. Der Server stellt das Gepäck spätestens zehn Minuten nach der Bergung automatisch zu. Die Rückgabe erfolgt sofort, wenn ihr euch weder ein Team noch eine Gilde teilt. Ein Neustart oder der Tod der helfenden Figur hebt die Sicherung nicht auf.

**Teammitglieder wiederfinden.** Die Nummer am Lebensbalken entspricht der Markierung auf Weltkarte und Minikarte. Am Rand der Minikarte erkennst du, in welcher Richtung entfernte Mitglieder sind. Wähle **Team (9) → Finden** beim Namen oder tippe auf die Nummer auf der Weltkarte (**M**). Richtung und Entfernung folgen der Figur. In anderen Räumen und Dungeons siehst du zuerst den passenden Zugang oder Ausgang. Bei Ankunft oder mit **×** erscheint dein vorheriges Auftragsziel wieder.

Nur dein Team erhält diese Markierungen. Unsichtbare, versteckte, abwesende, inhaftierte oder gefallene Figuren verschwinden von der Karte. Entdeckte Gebiete bleiben für jede Figur getrennt.

![Hagen und die eigene Waldhütte auf der Weltkarte mit Entfernung und Richtung](docs/Teamkarte.jpg)

![Marlis wählt Fenja in Lichtfurt und kann sie direkt einladen](docs/Einladung.jpg)

![Zielauswahl, Lebenspunkte und gezielte Heilung in Lichtfurt](docs/Team.jpg)

### Übungsduelle

1. Trefft euch draußen zu Fuß und außerhalb eines Kampfes. Öffne **9 → Team → Übungsduell**. Wähle **Jeder gegen jeden** für zwei bis acht Personen oder **Zwei Seiten** für bis zu vier pro Seite.
2. Lade sichtbare Figuren im Umkreis von 18 m ein. Bei zwei Seiten ordnest du jede Einladung Blau oder Rot zu. Auch Freunde aus Team und Gilde können mitkämpfen. Die Runde hat 90 Sekunden für die Anmeldung. Bei geänderter Besetzung müssen menschliche Gäste erneut zustimmen. Freie KI-Figuren bestätigen direkt und warten am Ort der Einladung. Im Kampf, zu Pferd oder außerhalb der Reichweite sind sie nicht verfügbar. Bei „Zwei Seiten“ gehört die Leitung zu Blau. Lade mindestens einen Gegner für Rot ein.
3. Sobald alle angenommen haben, wählt die Leitung **Duell starten**. Nach drei Sekunden geht es im eigenen Kampfring los. Wähle dein Ziel und nutze die üblichen Angriffe. Wer zuletzt steht, gewinnt. Nach fünf Minuten endet das Duell spätestens.
4. Über **Team → Aufgeben** kehrst du zurück. Auch nach einer Niederlage oder Trennung bleibt die ursprüngliche Figur erhalten. Nur die Kopien im Ring kämpfen. Von außen sind Angriffe und Heilung ausgeschlossen. Ein Duell kostet weder Gegenstände noch Karma und bringt keine dauerhafte Übung oder Beute.

## Gilden

**Team → Gilden** oder **F3** öffnet das Gildenverzeichnis. Auch über **Rangliste → Gildenverzeichnis** kommst du dorthin. Die Liste zeigt alle Gilden nach Mitgliederzahl mit Wappen, Gildenstufe und Leitung. Jedes Mitglied ist eine Spielfigur. Verschiedene Figuren desselben Kontos können verschiedenen Gilden angehören.

- **Beitreten.** Wähle im Verzeichnis **Bewerben**. Ein Vogt oder der Gildenmeister entscheidet über die Aufnahme. Eine Bewerbung kannst du zurückziehen.
- **Einladen.** Als Vogt oder Gildenmeister kannst du eine Figur antippen oder unter **Meine Gilde → Einladen** einen Teil ihres Namens eingeben. Du siehst bis zu fünf passende Figuren, auch wenn sie offline sind. Für Jörg genügt beispielsweise `joer`. Tippe auf den Namen oder wähle ihn mit **↑ / ↓** und **Enter**. Erst **Einladen** sendet die Einladung ab. Die eingeladene Figur muss im Verzeichnis **Annehmen** wählen. Anfragen bleiben sieben Tage offen. Beim Beitritt enden alle anderen Anfragen dieser Figur.
- **Gründen.** Betritt [dein eigenes Haus](#ein-haus-bauen) und öffne **Gilden → Gründen**. Wähle einen freien Namen mit 3 bis 28 Zeichen, eine von sechs Farben und eines von sechs Zeichen. Der Einbau des Gildensteins verbraucht 30 Eisenerz, 8 Mondsplitter und 200 Gold. Damit bist du Gildenmeister.

![Wappen für den Gildenstein mit sechs Farben und sechs Zeichen wählen](docs/Gildenstein.jpg)

Unter **Meine Gilde** findest du das Anschlagbrett, die Mitglieder, ihre Ränge und ihren Online-Status. **Weg zeigen** zeigt draußen die Richtung und die Entfernung zum Gildenhaus. Die Weltkarte trägt euer Wappen auch im Nebel, ohne die Umgebung aufzudecken. **H** öffnet vor der Tür die Hausverwaltung.

| Rang | Zusätzliche Rechte |
| --- | --- |
| 1 · Mitglied | Gildenchat, Gildenhaus, Einzelheilung und Gepäckbergung |
| 2 · Herold | Anschlagbrett bearbeiten und Haus mit eigenem Material reparieren |
| 3 · Vogt | Einladen, über Bewerbungen entscheiden und Gildenaufträge starten |
| 4 · Gildenmeister | Gildenauftrag abbrechen, Ränge ändern, Mitglieder ausschließen, Stein versetzen, Leitung übertragen oder Gilde auflösen |

**Gildenchat.** Wähle den Reiter **Gilde** im Chat oder **Meine Gilde → Gildenchat**. Nur verbundene Mitglieder erhalten diese Nachrichten. Sie erscheinen weder über den Figuren noch im Weltchat und werden nicht vorgelesen. Der Server speichert keinen Chatverlauf. Der Browser trennt Entwürfe für jeden Kanal und entfernt den Gildenverlauf beim Austritt oder Figurenwechsel. Für langfristige Absprachen gibt es das gespeicherte Anschlagbrett.

**Unterwegs.** Mitglieder können sich weder angreifen noch bestehlen. Wähle ein Mitglied an und wirke **Heilung** oder **Lebensstrom** mit Sichtkontakt bis 32 m im selben Team. [Gepäck retten und zurückgeben](#teams-und-heilung) geht auch ohne gemeinsames Team. Gruppenzauber erreichen auch Gildenmitglieder bis 36 m hinter Deckung. Beute und Gold richten sich nach dem Kampfbeitrag. Weltbosse könnt ihr einzeln oder gemeinsam angreifen.

**Haus und Übergabe.** Alle Mitglieder dürfen eintreten, kochen und mit Ofen und freiem Bett übernachten. Die Truhe, Schlüsselvergabe und Einrichtung bleiben beim Eigentümer. Unter **Meine Gilde → Mitglied verwalten** kannst du die Leitung übertragen. Du wirst Vogt. Das Eigentum am Haus bleibt unverändert. Verlässt der Eigentümer die Gilde, wird der Stein eingelagert. Der Gildenmeister kann ihn im eigenen Haus kostenlos wieder aufstellen. Wer seinen letzten Zugang verliert, wird auch im Schlaf aus dem Haus nach Lichtfurt gebracht. Erst die bestätigte Auflösung der Gilde zerstört den Stein.

![Das Gildenhaus mit dem Wappen der Nordwacht auf dem Stein neben dem Ofen](docs/Gildenhaus.jpg)

### Gildenaufträge und Stufen

Ein Vogt oder der Gildenmeister wählt unter **Team → Gilden → Aufträge** oder **F3 → Aufträge** einen Auftrag für die ganze Gilde. Alle Mitglieder können dazu beitragen, auch zu unterschiedlichen Zeiten und ohne Team. Der Server zählt nur neu erarbeitete Fortschritte. Einkäufe und Vorräte im Rucksack zählen nicht. Ihr behaltet die Erzeugnisse.

**Die Nacht der Laternen** ist ein guter Einstieg. Stellt im Handwerk zwölf Fackeln und acht Verbände her. Wenn eine Figur alle Fackeln fertigt und eine andere die Verbände, erhält jede 30 Gold. Die Gilde bekommt 60 Ruhm. Schafft eine Figur alles alleine, erhält sie 60 Gold und die Gilde 48 Ruhm.

- **Ruhm und Stufen** gelten für die ganze Gilde. Sie startet auf Stufe 1. Mit 120, 360, 800 und 1.600 Ruhm erreicht sie die Stufen 2 bis 5. Jede Stufe schaltet neue Aufgaben frei und erhöht das Auftragsgold um fünf Prozentpunkte, bis zu 20 %. Die vier persönlichen Ränge und ihre Rechte bleiben unverändert.
- **Gemeinsame Arbeit** bringt ab zwei beteiligten Figuren 25 % mehr Ruhm. Die Gilde kann jeweils einen Auftrag ohne Frist bearbeiten. Nur der Gildenmeister kann ihn mit Bestätigung abbrechen. Dabei gehen Fortschritt und Anspruch auf Belohnung verloren. Nach einem Abschluss könnt ihr denselben Auftrag erst nach einem anderen Erfolg wiederholen.
- **Gold** wird automatisch verteilt. Jedes Teilziel ist gleich viel wert. Wer die Hälfte eines Teilziels erfüllt, bekommt die Hälfte seines Goldanteils. Bei einer Jagd zählt jeder Gegner einmal für die Figur, die ihn besiegt. Ein bereits verdienter Anteil bleibt auch nach Austritt oder Ausschluss erhalten, wenn die Gilde den Auftrag abschließt. Abgemeldete Figuren erhalten ihr Gold ebenfalls.
- **Chronik** zeigt die letzten acht Abschlüsse, den Ruhm, das verteilte Gold und deinen eigenen Anteil. Außerhalb der Gilde ist nur die Stufe im Verzeichnis zu sehen. [Alle acht Gildenaufträge und Belohnungen](HANDBUCH.md#gildenaufträge).

![Gildenmitglieder sehen im Auftragsfenster den gemeinsamen Fortschritt](docs/Gildenauftrag.jpg)

## Tiere und Monster

Unter **Heim & Tiere → Tiere → Bestiarium** findest du die Arten der Spielwelt mit ihrem üblichen Lebensraum, Kampfangaben und Futter für Begleiter und Reittiere. In der Wildnis gibt es unter anderem Kronenhirsche, Wildkeiler und Zottelbären, im Moor Weidenwächter und Moorunken. In der Aschengruft lauern Aschenschleime und Truhenbeißer, im Eisenschlund Kristallkäfer und Eiswyvern.

**Wenn dich ein Monster verfolgt.** Nach einem direkten Treffer können Landgegner kurz auf dich zurennen. Ein kleiner werdender orangefarbener Ring kündigt den Spurt an. Schnelle Jäger wie der Waldwolf halten dabei kurz auf deinen vorausberechneten Weg zu. Wechsle die Richtung, verlangsame den Gegner oder nutze deinen Sprint. Wenn du fliehen willst, stell den Beschuss ein. Nach spätestens 2,7 Sekunden ohne weiteren direkten Treffer fällt der Gegner auf sein normales Lauftempo zurück. Hinter einer Kuppe sucht er noch kurz an der letzten sichtbaren Position. An der Reviergrenze kehrt er zum Ausgangspunkt zurück.

In der öffentlichen [Kreaturengalerie](https://eichenwacht.klue.de/kreaturen.html?art=manticore) kannst du alle 48 Modelle drehen und in Ruhe, in Bewegung und im Kampf ansehen. Unter **Rang** wählst du bei passenden Arten einen Champion oder Weltboss. Mit **Vergleichen** siehst du die Grundart daneben. Beispiel für einen direkten Link ist [Rauchnarbe](https://eichenwacht.klue.de/kreaturen.html?art=dragon&rang=boss). Im Spiel tragen Champions einen goldenen Bodenring. Bei Weltbossen sind Bodenring, Name, Lebensbalken und Kartenmarkierung hellblau. Weiche den rötlichen Warnflächen ihrer Angriffe aus.

![Bestiarium mit den animierten 3D-Modellen im Hochformat](docs/Bestiarium.jpg)

### Fertigkeiten im Alltag

[Neun Bewegungsabläufe aus beiden Perspektiven ansehen](docs/Aktionen.mp4) · 19 Sekunden, ohne Ton

![Brot backen aus der Außenansicht und der Ich-Perspektive](docs/Brot-backen.jpg)

An den Bewegungen erkennst du, was jemand gerade tut. Beim Spurenlesen beugt sich die Figur zum Boden und schaut anschließend in die Ferne. Beim Vermessen wechselt der Blick zwischen Karte, Kompass und Umgebung. Zum Musizieren hält die Figur das gewählte Instrument. Beim Füttern reicht sie dem Tier eine Forelle. Im Freien dreht sich der Begleiter zu ihr und senkt den Kopf.

Die Bewegungen starten automatisch. In der Ich-Perspektive siehst du die eigenen Hände und Werkzeuge. Die angelegte Waffe bleibt ausgerüstet. Du kannst weiterlaufen und nach den üblichen Spielregeln angreifen. Die Bewegungen verlängern keine Wartezeit. Der tatsächliche Fortschritt und der Verbrauch richten sich weiterhin nach der Rückmeldung des Servers.

**Skills** links neben **Sprung** zeigt bis zu fünf passende Aktionen gleichzeitig. Über **Weitere** blätterst du, über **Alle Fertigkeiten** oder **K** öffnest du die Übersicht. **Aktiv** zeigt Handlungen, die du selbst startest. **Begleitend** zeigt, was du dabei übst. Die [Prüfung aller 47 Fertigkeiten](docs/Fertigkeiten.md) erläutert den Nutzen und Aufwand.

![Spur und verfügbare Aktionen im Gelände](docs/Fertigkeiten.jpg)

- **Spuren suchen** legt eine sichtbare Pfotenspur zum gefundenen Ziel. Die Spur folgt ihm je nach Rang 45 bis 90 Sekunden. **Vermessen** kann dich eine Minute zu einer Truhe führen. Die gepunktete Linie auf der Karte zeigt ebenfalls die Richtung. Um Felsen und Gebäude musst du selbst herumgehen.
- **Verbergen & schleichen** verbirgt dich in der Wildnis vor gewöhnlichen Monstern. Mit negativem Karma kannst du dich auch im Ort zu Fuß verbergen, solange dich keine Wache verfolgt. Halte mehr als zwei Meter Abstand zur Wache. Gehe ohne Sprint weiter. Alle zwei Meter übst du Schleichen. Sprinten bricht das Verbergen ab.
- **Runen schreiben** geht mit einem Mondsplitter aus dem Bergbau und einem Sternkraut über **Skills → Rune schreiben**, **K → Inschriftenkunde** oder **C → Reiserune**. In einer Schutzzone kannst du über **M** mit der Rune zu einem anderen geschützten Ort reisen.
- **Kochen** braucht ein brennendes Lagerfeuer in höchstens drei Metern Entfernung oder Zugang zu einem Hausofen. Am Markt kannst du für einen Dietrich ein **Übungsschloss** öffnen. Dafür erhältst du Übung, jedoch kein Gold.
- **Stehlen** erscheint bei aktivem PvP in der Wildnis neben einer sichtbaren fremden Onlinefigur in höchstens 2,3 m Abstand. Wähle **Skills → Stehlen** und Gold, Holz oder Eisenerz. Mit **T** versuchst du Gold zu nehmen. Je nach Rang sind es höchstens 3 bis 8 Gold oder ein bis zwei Rohstoffe. Ein Erfolg bringt 10 Kopfgeld und löst Kampf aus. Danach musst du 30 Sekunden warten. Das Opfer ist zwei Minuten vor weiterem Diebstahl geschützt. Team, Gilde, Ausrüstung und alle anderen Gegenstände sind ausgeschlossen.
- **Musizieren** geht sofort mit Gesang. Baue unter **C** eine **Hirtenflöte** aus zwei Holz und einem Glutharz oder eine **Reiselaute** aus vier Holz, zwei Glutharz und einem Eisenerz. Wähle den Klang unter **K**. Mit der Flöte reicht das Lied vier Meter weiter. Die Laute gibt fünf zusätzliche Ausdauer, verlängert Besänftigen um zwei und Missklang um drei Sekunden.
- **Besänftigen** beruhigt gewöhnliche Gegner bis zum nächsten Treffer oder bis das Lied ausläuft. Verspottete Gegner bleiben beim Krieger. **Missklang** erhöht den Schaden gegen gewöhnliche Gegner 11 Sekunden lang um 4 bis 20 Punkte pro Treffer. Für die Beute zählt der wirksame Zusatzschaden beim Musiker. Hat der Gegner noch 12 Leben und der Treffer verursacht 10 plus 4 Schaden, bekommt der Angreifer 10 und der Musiker 2 Punkte angerechnet. Beide Lieder kosten je 12 Ausdauer und wirken weder auf Champions noch auf Bosse.

### Tiere zähmen und üben

1. Gehe mit dem Lieblingsfutter dicht an ein Tier heran. Bei einem friedlichen Tier erscheint die **Pfotentaste**. Alternativ nutze **Alle Aktionen → Tier zähmen**. Bei mehreren Zielen kannst du das Tier direkt auswählen. Schwäche aggressive Tiere vor dem Versuch. Das Bestiarium zeigt deine Chance je Art.
2. Beim Start verbrauchst du eine Futterportion. Bleib **fünf Sekunden** in Sichtweite und höchstens **vier Meter** vom Tier entfernt. Ein Balken zeigt die verbleibende Zeit. Entfernst du dich, beginnst eine andere Tätigkeit oder wird das Tier verletzt, bricht der Versuch ab. Das Futter ist dann verbraucht.
3. Ein abgeschlossener Versuch bringt **20 Punkte in Tierzähmung** (2 beim selben Tier innerhalb einer Minute), auch bei einem Fehlschlag oder mit sechs Begleitern. Ein Rotfuchs braucht eine Forelle und vertraut dir auf Rang 0 in 38 % der Fälle, auf Rang 100 in 90 %. Nach einem Versuch vergehen 2,5 Sekunden bis zum nächsten. Fehlendes Futter oder ein zu niedriger Rang kosten dich nichts und geben keine Übung.
4. Scheitert der Versuch, flieht das Tier meistens. In der Wildnis greift es bei einem Fünftel der Fehlschläge bis zu acht Sekunden lang an. In Schutzzonen flieht es immer. Nach einem Fehlschlag schonen dein Autoangriff und dein Begleiter das Tier zwölf Sekunden lang. Du kannst dich weiterhin manuell verteidigen. Je höher deine Fertigkeit, desto seltener scheitert ein Versuch.
5. Bei Erfolg hast du **20 Sekunden** für **Aufnehmen** oder **Freilassen**. Bleib in Sichtweite und höchstens vier Meter entfernt. Erst das Aufnehmen belegt einen Platz. Ein neues Begleittier wird dein aktiver Gefährte, ein Pferd kommt in den Stall. Wenn du nur üben willst, lass das Tier frei oder gehe weiter.

![Ein Rotfuchs wartet auf die Entscheidung zwischen Aufnehmen und Freilassen](docs/Tierzaehmung.jpg)

Über das Haussymbol öffnest du **Heim & Tiere**. Unter **Haus** findest du Bau und Einrichtung, unter **Boote** Bootsbau und Verwaltung und unter **Tiere** deine Begleiter, Reittiere und das Bestiarium. Im Gebäude entfällt der Bootsreiter. An Bord öffnet sich direkt **Boote**.

Beim Anfahren einer Brücke heben sich beide Hälften automatisch. Fahre möglichst mittig hindurch. Nach der Durchfahrt schließt sich die Brücke wieder.

**Heim & Tiere → Tiere** zeigt für jedes deiner sechs möglichen Begleittiere Stufe, Erfahrung, nächsten Aufstieg und Schaden mit allen Boni. **Einstallen** behält das Tier und seine Erfahrung. **Rufen** macht es zum aktiven Gefährten. **Freilassen** entfernt es.

Eine Forelle sättigt das aktive Tier eine Minute und bringt je nach Tierpflege 6 bis 16 dauerhafte Erfahrungspunkte bis zum Höchstwert von 1.000. Treffer des Tiers bringen je einen weiteren Punkt. Dabei trainierst du Tierkunde und, solange das Tier satt ist, auch Tierpflege. Auf Stufe 3, 5, 7, 9 und 11 steigt der Schaden jeweils dauerhaft um eins. Der Bonus aus Tierkunde kommt separat dazu.

**Begleiter im Wasser** – Rotfuchs, Waldwolf, Kronenhirsch, Wiesenhase und Wildkeiler paddeln, sobald sie selbst ins Wasser kommen. Auf Eis und Brücken laufen sie weiter. Schnee-Eule und Lindwurm fliegen über das Wasser.

### Reittiere

Übe Tierzähmung mit gewöhnlichen Tieren wie Füchsen. Unter **Skills → Tierfährte lesen** oder **Fertigkeiten → Fährtenlesen → Tierfährte lesen** wählst du die gewünschte Art. Die allgemeine Aktion **Spuren suchen** bevorzugt weiterhin Ereignisträger und fehlende Pferde. Gehe mit dem passenden Futter dicht heran, tippe auf die Pfotentaste und bestätige bei Erfolg mit **Aufnehmen**. Unter **Heim & Tiere → Tiere → Reittiere** kannst du ein Pferd auswählen. Mit dem ersten Pferd erscheint die **Pferdetaste** beim linken Steuerkreis oder am Computer links neben der Schnellleiste. Antippen, klicken oder **V** drücken genügt. Die Taste zeigt **Aufsteigen** oder **Absteigen**. Der Wechsel dauert 1,2 Sekunden. Die Figur hält dafür kurz an. Zum Wechseln der Rasse erst absteigen. Im Sattel kannst du kämpfen und bekommst weiterhin automatisch Monsterbeute. Steige zum Holzfällen, Schürfen, Angeln, Kräutersammeln, Öffnen von Truhen und manuellen Aufheben von Beute ab. Aufsteigen beendet angefangene Arbeit. Du brauchst kein Haus. Je 60 m im Sattel trainierst du Reiten. Beim Schwimmen und am Dungeonportal steigst du automatisch ab.

Pferde und seltene Begleiter wechseln beim Wiedererscheinen ihre Weide. Suche in der passenden Landschaft. Mit Fährtenlesen steigt die Reichweite von 50 auf 200 m. Ein erfolgreicher Versuch gibt dir für 45 bis 90 Sekunden einen Hinweis zum Einstieg und lässt dich Abdrücke am Boden erkennen. Mit mehr Übung entdeckst du sie aus größerer Entfernung, dichter und deutlicher. Die letzten fünf bis zehn Meter suchst du mit den Augen. Eine verwischte Spur kannst du erneut lesen. Auch ohne den nötigen Rang kannst du einem Tier begegnen und es zähmen.

| Tier | Gebiet | Fährtenlesen | Tierzähmung | Reiten | Futter |
| --- | --- | --- | --- | --- | --- |
| Auenschecke | Obstwiesen | 0 | 10 | 0 | 6 Sternkraut |
| Steppenfalbe | Steppe | 10 | 30 | 15 | 5 Brot |
| Frostschimmel | Schneefelder | 25 | 55 | 35 | 2 Feuerherzen |
| Mondhorn | Wald | 55 | 60 | 40 | 18 Sternkraut |
| Glutmähne | Steppe | 68 | 70 | 50 | 4 Feuerherzen |

Die Glutmähne ist am schnellsten und spart beim Sprint 10 % Ausdauer. Das Mondhorn spart 25 % und hält am längsten durch. Beide überholen bei gleichem Reitwert den Frostschimmel. Bei Tierzähmung 100 gelingt ein Versuch beim Mondhorn mit 48 % und bei der Glutmähne mit 40 % Wahrscheinlichkeit.
| Nebelschweif | Schneefelder | 15 | 30 | Begleiter | 1 Forelle |
| Sternhirsch | Wald | 35 | 50 | Begleiter | 1 Sternkraut |

## Gefahrenstufen und Orklager

In Lichtfurt bist du vor PvP und Monstern geschützt. Bei negativem Karma musst du auf die Stadtwache achten. Außerhalb der Stadt sind reguläre Gegner bis 85 m vom Startpunkt leicht. Ab **85 m** ist die Gefahr mittel, ab **210 m** schwer, ab **300 m** extrem. Der Ortsname zeigt die aktuelle Stufe. Die Werte eines Monsters richten sich nach seinem Spawnpunkt. Ein Waldwolf hat in diesen Gebieten der Reihe nach 50, 79, 118 oder 166 Lebenspunkte. Gefährlichere Gegner aus der Umgebung verfolgen dich nicht in das Startgebiet. Dungeons und Weltereignisse haben eigene Gegnerstärken.

| Lager | X / Z | Gefahr | Standardbesatzung |
| --- | --- | --- | --- |
| Dornenwacht | 24 / 116 | Mittel | Häuptling und drei Krieger |
| Aschenzähne | 214 / −156 | Schwer | Häuptling und vier Krieger |
| Frostbrecher | −164 / −284 | Extrem | Häuptling und fünf Krieger |

Die Palisaden sind am südlichen Tor offen. Halte zwischen Haupthütte und Wachturm nach der Truhe Ausschau. Nimm einen Dietrich mit. Nach dem Erkunden erscheint das Lager auf der Karte.

![Kettenblitz trifft mehrere Gegner in der Dornenwacht](docs/Dornenwacht.jpg)

## Bauernhöfe und Ernte

Die goldenen Punkte auf der Karte markieren sechs Höfe. Lindenacker liegt bei **79 / −17** östlich von Lichtfurt. Auf dem Hof findest du eine Scheune, einen Acker und eine Weide mit einem offenen Tor.

| Hof | X | Z | Bauer |
| --- | ---: | ---: | --- |
| Lindenacker | 79 | −17 | Jost |
| Sonnenhof | −84 | 164 | Jakob |
| Möwenhof | 168 | 110 | Ole |
| Rotweide | −272 | −9 | Konrad |
| Distelgrund | −55 | −93 | Emil |
| Goldhalm | 76 | 157 | Tamme |

Admins können zum Beispiel mit `/tp Hof Lindenacker` in den Hof reisen. `/tp Sonnenhof` führt weiter zum alten Ereignisziel.

* **Ernte**. Steig ab und benutze zweimal nacheinander dasselbe Feldstück. Dafür gibt es **E**, die Aktionstaste oder **Alle Aktionen → Getreide ernten**. Jeder Griff kostet 4 Ausdauer. Der zweite bringt je nach Kräuterkunde 2 bis 4 Getreide und kostet **12 Karma**. Nach 15 Minuten ist das Stück wieder reif.
* **Weide**. Wähle eine Kuh oder ein Schwein gezielt an und bestätige mit einem zweiten Klick, einem zweiten Tippen oder der Angriffstaste. Eine Kuh bringt 3 Rohfleisch und kostet **24 Karma**, ein Schwein bringt 2 Rohfleisch und kostet **18 Karma**. Tiere kehren nach 10 Minuten zurück. Ohne Zielwahl treffen normale Angriffe und Flächenschaden das Vieh nicht.
* **Kochen**. Am brennenden Lagerfeuer oder Hausofen werden 2 Getreide zu Landbrot, 1 Rohfleisch und 1 Sternkraut zu Braten. Beide Gerichte füllen die Ausdauer und heilen 18 bzw. 24 Leben zuzüglich Kochbonus.
* **Erwischt**. Der Bauer bemerkt eine Ernte oder einen Treffer aus bis zu 16 m, wenn er freie Sicht hat. Er hat 1.000 Leben und verfolgt dich im Umkreis des Hofs. Bei einer Niederlage kommst du wie bei der Wache in Haft, behältst dein Gepäck und kannst warten oder dich freikaufen. Den Bauern zu töten kostet 45 Karma. Er kehrt nach 3 Minuten zurück. Den Rufverlust gibt es auch ohne Zeugen. Erfolgreicher Taschendiebstahl kostet ebenfalls 12 Karma.

## Weltereignisse

**Dein Anteil am Sieg.** Nach einem gewonnenen Weltereignis oder Weltbosskampf siehst du fünf Sekunden lang deinen Beitrag und deine Beute. Die Übersicht nennt verursachten und erlittenen Schaden, Heilung von Mitstreitern und gegebenenfalls erledigte Ziele. Deine Zeile steht oben, dann folgen vorrangig Teammitglieder. Bei mehr als fünf Beteiligten zeigt eine Zahl die übrigen an. Das Fenster lässt alle Eingaben durch und schließt von selbst.

Ein Hornsignal und eine Meldung erreichen alle Figuren in der Welt, auch im Dungeon und bei geschlossenem Chat. Links unter dem Auftragsbuch stehen das Ziel, die gemeinsame Fortschrittsanzeige, Richtung und Restzeit. Klicke darauf oder öffne **M**. Auf erkundetem Gelände markieren leuchtende Ringe die Gruppe und die kleine Karte zeigt die einzelnen Gegner. Unter Tage musst du zuerst zum Ausgang im Süden.

Ein Weltereignis dauert höchstens **20 Minuten**. Die Karte zeigt für alle **17 Ereignisse** die Aufgabe, empfohlene Gruppengröße, Beteiligung und Belohnung. Es gibt fünf Grade von leicht bis extrem. Die Gegner halten mit steigendem Grad und in späteren Wellen mehr aus. Ein Orkkrieger der gewöhnlichen Orkbande beginnt mit 212 Leben, sein Häuptling mit 611. Zwischen Wellen bleiben 30 bis 60 Sekunden. Extreme Einsätze kündigen sich drei Minuten vorher an. Alle können teilnehmen.

Mit **E** oder durch Antippen löst ihr die markierten Aufgaben aus. Schützt Tiere, zerstört Kokons, feuert Geschütze ab oder haltet vier Sekunden an einem Ritualstein die Stellung. Bei der Belagerung könnt ihr die vier anrückenden Wellen schon vor dem Stadttor von Lichtfurt abfangen. Der Rammbock ist langsam, aber gefährlich. Reparaturen am Tor kosten zwei Holz. Gegen die drei Drachen hilft es, sie zu trennen. Im Winter wärmt ein brennendes Feuer, bei der Seuche helfen Heilzauber. [Alle Ziele und Belohnungen](HANDBUCH.md#weltereignisse).

Die sieben klassischen Ereignisse können als **Elitevariante** mit zusätzlichen Gefahren auftreten. Beim gewöhnlichen Sternenregen sammelt ihr friedlich, in der Elitevariante müsst ihr zuerst zwei Wächter besiegen. Elite bringt 40 % mehr Abschlussgold.

Die regulären Angreifer haben in der ersten Welle das 3,4-Fache der üblichen Lebenspunkte ihrer Art, mindestens 150. Schwere Gegner und Anführer haben zusätzliche Reserven. Nahe Gruppenmitglieder reagieren zusammen und Nahkämpfer können kurz sprinten. Die zweite Welle hat 25 % mehr Leben und 12 % mehr Angriffsschaden als die erste. In der dritten Welle sind es 50 % und 24 %. Auch gegen starke Rüstung kommt mindestens 35 % des normalen Angriffsschadens nach Schutzzaubern durch. Straßenpatrouillen verfolgen euch bis 36 m von ihrer Position auf dem Weg. Nach 18 Sekunden ohne Treffer erholen sich Gegner ohne Ziel. Trefft ihr aus mehr als 12 m Entfernung, kann die Gruppe alle fünf Sekunden einen markierten Gegenangriff auslösen. Verlasst den Kreis innerhalb von 1,55 Sekunden oder besiegt den Angreifer.

- **Sturm auf den Sonnenhof** beginnt nordöstlich von Goldhain bei **X −78 / Z 178**. Ihr habt eine Minute Vorlauf. Verteidigt die Scheune gegen vier, fünf und sechs Angreifer. Mit **E** an der Scheune repariert ihr für zwei Holz zehn Prozentpunkte Schaden. Fällt der Schutz auf null, rauben die Orks die Ernte.
- **Brandstifter im Hain** bedrohen sechs Bäume in einem wechselnden Waldstück. Die erste von drei Wellen startet nach einer Minute. Das Zeichen **♨** markiert den Brand auf erkundetem Gelände. Löscht mit **E** oder Frost. Erst wenn die Gegner besiegt und alle Brände erloschen sind, geht es weiter. Verbrennen drei Bäume, verliert ihr den Hain.
- Auf der Straße begegnen euch in **zwei Wellen** eine Orkbande mit Häuptling und drei Kriegern, ein Drachenüberfall mit Glutdrache und zwei Eiswyvern, der eisige Marsch mit zwei Eisengolems und drei Frostflatterern oder ein Geisterzug mit zwei Nebelgeistern und zwei Knochenknechten.
- Beim **Sternenregen** sammelt ihr gemeinsam alle sechs schwebenden Kristalle mit **E** ein. Jeder Fund bringt zwei Mondsplitter.

Beim **Sturmangriff** am Sonnenhof fängt ein Ork die Verteidiger ab. Getroffene Orks können euch bis zu 30 m von ihrem Posten verfolgen. Bei Fernbeschuss schießen sie zurück. Verlasst den Warnkreis vor dem Einschlag. Die übrigen Orks schlagen alle 2,5 Sekunden auf die Scheune ein. Zehn Hiebe kosten einen Prozentpunkt Schutz, ein Hieb des Häuptlings zählt dreifach. Bei der **Zange** nähern sie sich den Verteidigern von zwei Seiten. Bei der **Jagd** verfolgen sie bevorzugt Heiler und Verletzte. Nach jeder abgewehrten Welle am Hof und im Hain ändern die Angreifer ihre Taktik. Auch abseits der Ereignisse können Monster Artgenossen alarmieren und kleinen Hindernissen ausweichen. Fernkämpfer halten zwischen den Schüssen Abstand.

Als Beitrag zählen Treffer gegen markierte Gegner, geborgene Splitter, Reparaturen, gelöschte Ereignisbrände und wirksame Heilung beteiligter Kämpfer in der Nähe der Gegner. Bei Erfolg erhält jede beteiligte Figur einmal eine Reiserune und je nach [Ereignis](HANDBUCH.md#weltereignisse) 35 bis 450 Gold vor Zusatzboni, dazu regionalen Ruf. Ab schwer ist ein Runenstein garantiert. Nach sieben Siegen winkt ein Titel, nach zwei verschiedenen extremen Siegen ein Umhang. Auch Beiträge vor dem Ausloggen zählen. Bei Niederlage oder Abbruch bleibt gesammelte Beute im Gepäck. Bei Niederlage oder Zeitablauf gibt es ab Welle drei oder zwei erreichten Teilzielen noch 15 % des Abschlussgolds. Bei Abbruch durch die Verwaltung gibt es keinen Bonus.

![Verteidigung des Sonnenhofs mit Kampfstatus und Reparaturaktion](docs/Sonnenhof.jpg)

Die erste automatische Begegnung beginnt 90–150 Sekunden nach dem ersten Betreten einer neuen Welt. Danach vergehen jeweils 8–15 Minuten bis zum nächsten Ereignis. Ein fälliger Start wartet bei leerer Welt auf Spieler. Die Automatik lässt die letzten vier Typen aus. Laufende Ereignisse behalten ihre ursprüngliche Frist bei einem Serverneustart.

![Drachenüberfall auf einer Handelsstraße](docs/Drachenueberfall.jpg)

![Spielerin mit Bogen und umherziehender Orkbande in den Honigauen](docs/Orkbande.jpg)

## Flüsse und Seen durchschwimmen

Gehe einfach am Ufer ins Wasser oder klicke ans andere Ufer. Deine Figur beginnt automatisch zu schwimmen. In Lichtfurt kannst du es ein paar Schritte nördlich der Ostbrücke ausprobieren. Brücken und der Steg in Dornhafen bleiben begehbar.

Alle vier geschwommenen Meter trainierst du **Schwimmen** unter **K → Wildnis & Tiere**. Die Strecke bleibt beim Abmelden erhalten. Die Fertigkeit steigert das Geschick und erhöht das Tempo von 2,35 auf bis zu 4,55 m/s. Gleichzeitig sinkt der Ausdauerverbrauch von 1,6 auf 0,7 Punkte pro Meter. Ohne Ausdauer schwimmst du mit 1,35 m/s weiter. Bleib kurz stehen, um durch Wassertreten wieder Kraft zu sammeln. Im Wasser gibt es keinen Sprint und kein Ertrinken. Geangelt wird vom Ufer, von Brücken und vom Steg aus.

![Schwimmen bei Lichtfurt](docs/Schwimmen.jpg)

## Postkutsche und Küstensegler

Die **Poststation in Lichtfurt** liegt nordwestlich vom Brunnen bei **X −11 / Z −9**. Achte auf die Uhr über dem Eingang. Klicke den Bau an oder gehe bis zur Tür und tippe auf **Eintreten**. Auf der Tastatur geht das mit **E**.

![Linienkarte und Fahrplan der Poststation in Lichtfurt](docs/Fahrplan.jpg)

1. Die Karte im Fahrplan zeigt Norden oben. **Türkis** markiert deinen Standort. Tippe auf einen hellen Zielpunkt, seinen Namen oder eine Zeile im Fahrplan. Die gewählte Strecke leuchtet **golden**. Vergleiche Himmelsrichtung, Streckenlänge, Fahrzeit, Preis und Abfahrtszeit. Blasse Orte sind von hier aus nur mit Umstieg erreichbar. Die Linienkarte zeigt öffentliche Verbindungen und verändert deinen Erkundungsnebel nicht. Aus Lichtfurt fährt die Post nach Dornhafen, Falkenfels, Goldhain und Frostwacht. Die vier Linien starten zeitversetzt. Ein grauer Knopf zählt bis zum nächsten Einstieg herunter.
2. Erst **Einsteigen** bucht die ausgewählte Fahrt zum angezeigten Preis. Die erste Fahrt mit der Einladung des Königs von Lichtfurt nach Goldhain ist kostenlos. Du sitzt bis zur Abfahrt im Wagen oder auf dem Schiff. Du siehst die Fahrt durch die Welt und erkundest unterwegs die Karte. Bewegung, Kampf und Sammeln sind währenddessen gesperrt. Beim Wiederanmelden setzt du die bezahlte Fahrt fort oder stehst bereits am Ziel.
3. Umsteigen kannst du beispielsweise in Falkenfels nach **Weidenbrück** oder in Frostwacht nach **Hochquell**. Für eine Seereise fahre zuerst nach **Dornhafen**. Die Häfen liegen von Nord nach Süd in **Nordlicht, Eisbucht, Dornhafen und Südkap**. Der Steg und das Hafenviertel sind geschützt.

[Alle Stationen mit Koordinaten, Preisen und Fahrzeiten](HANDBUCH.md#poststellen-und-häfen). Kutschen fahren je Richtung alle 72 Sekunden, Schiffe alle 96 Sekunden. Der Einstieg beginnt 24 bzw. 32 Sekunden vorher.

![Postkutsche auf der Straße nach Goldhain mit Wegweiser](docs/Postkutsche.jpg)

## Marktviertel und Gaststuben

In jedem der sieben Orte gibt es Post, Bäckerei, Fischhandel, Schmiede und ein Wirtshaus. Öffne **M → Umgebung vergrößern** für die Namen der bereits entdeckten Gebäude. **Umsehen** schließt den Verkauf. Am Tresen öffnet **E** das Angebot erneut. **Ins Freie** führt vor dieselbe Tür zurück.

- In Lichtfurt findest du den Bäcker nördlich des Brunnens bei **3 / −14**, den Fischhandel am Mühlenweg bei **−47 / 11** und die Schmiede jenseits der Brücke bei **32 / −5**. Der Fischhandel nimmt deinen Fang an. Die Schmiede verkauft und repariert Waffen.
- Im Wirtshaus **Zum stillen Hirsch** bei **−15 / 4** kostet ein Eintopf 4 Gold und füllt Leben und Ausdauer auf. Übernachten und zur Figurenauswahl wechseln ist kostenlos.
- Apotheken verkaufen Tränke, die Zimmerei führt Bögen und Pfeile. In der Edelsteinschleiferei bekommst du auch Zauberstäbe. Der Spielermarkt bleibt am Marktstand. [Alle Fachgeschäfte](HANDBUCH.md#geschäfte-in-den-orten)

### Rundgang durch die sieben Schänken

[Begehbare 3D-Vorschau mit Ortswahl](https://eichenwacht.klue.de/hirsch.html) · [Alle sieben Gaststätten im Bildvergleich](docs/wirtshaus/Rundgaenge.md) · [Konzept der sieben Schänken](docs/WIRTSHAEUSER.md)

Wähle oben links eine Gaststätte. In Dornhafen schwingt ein Anker über den Fässern, in Frostwacht fällt vor dem Fenster Schnee und in Hochquell fließt die Quelle hinter dem Tresen.

In Lichtfurt am **Tresen** siehst du die Maserung des Hirschzeichens und das gehämmerte Kupfer des Braukessels. An **Tisch 5** lassen sich die Gesichter bei Tageslicht und Kerzenschein vergleichen. Auf der **Bühne** tritt die Band vor bestickten Hirschwappen auf.

Laufe mit dem Steuerkreis links unten oder W A S D und ziehe im Bild zum Umsehen. Unten gelangst du direkt zu fünf Orten. Über **♫** spielt die Band ihre vier Lieder, über **☀** wird es Nacht. Die Vorschau läuft ohne Anmeldung und unabhängig vom Spiel. Im Spiel kannst du in denselben Räumen mit den Gästen reden, essen, würfeln und übernachten.

### Ein Abend im stillen Hirsch

![Blick aus der Gaststube auf die Schankwirtin, die Band und zwei Tische](docs/Gaststube.jpg)

[Sieh dich in der Gaststube um und hör der Band zu](https://eichenwacht.klue.de/ortschaften.html#shop-inn). Über **Musik an** hörst du in der Galerie die Stücke aus dem Spiel. Wähle **Tisch**, **Tresen** oder **Bühne**, um näher heranzurücken.

Die Band wechselt passend zum Lied ihre Instrumente. Im Stillen Hirsch hörst du „Der siebte Krug“, „Die Mühle lacht“, „Fünf Augen aus Holz“ und „Unter der Brücke“. Alle Gäste hören beim Eintreten die gerade gespielte Passage. Gehst du kurz nach draußen, spielt die Band weiter. Mit **Nächstes Stück** wechselst du für dich zum Anfang des nächsten Lieds. Beim erneuten Betreten hörst du wieder das gemeinsame Programm. Die anderen sechs Schänken haben jeweils vier andere Lieder. Wechselst du die Spielsprache, singt die Band ab derselben Stelle auf Deutsch oder Englisch.

Im Spiel findest du den **Stillen Hirsch** in Lichtfurt bei **−15 / 4**. Geh an einen freien Platz und drücke **E**, klicke den Stuhl an oder tippe ihn in Reichweite an. Vier Plätze am Tresen und elf an den fünf Tischen sind für Spieler frei. Zum Aufstehen tippst du erneut auf deinen Platz oder läufst los. Du stehst dann neben dem Stuhl im freien Gang. Bei der nächsten Anmeldung stehst du wieder am Eingang.

Für den Startpfad genügt es, das Wirtshaus in Lichtfurt zu betreten. Nach dem Startpfad kannst du an Tisch fünf die kurze Szene **Ein Teller mehr** mit **J** öffnen. Du kannst die gesamte Geschichte abschließen, ohne einmal um Gold zu spielen.

**Sprich die Gäste oder die Band an.** Ein ✦ zeigt, wer gerade einen Hinweis für dich hat. Unter **J → Wirtshausgeschichten → Weg zeigen** findest du die nächste Gaststube und drinnen den richtigen Platz. Bei der Person wählst du **Auftrag annehmen**, später **Nachfragen** und zum Schluss **Nachricht überbringen**. Der Fortschritt wird gespeichert.

| Geschichte | Erster Kontakt in Lichtfurt | Schauplätze | Einmalige Belohnung |
| --- | --- | --- | --- |
| Der verlorene Takt | Ylvi Wiesengrund, Schreiberin an Tisch 1 | Zum stillen Hirsch | 38 Gold |
| Ein Licht für die Heimkehr | Elva Sturm, Lautenistin links auf der Bühne | Lichtfurt, Dornhafen, Frostwacht und zurück | 132 Gold |

### Hirschwurf

Setz dich im Wirtshaus auf einen freien Stuhl und öffne **Hirschwurf**. Spiele gegen einen Gast oder lade eine andere Figur am selben Tisch ein. **Übung** kostet nichts. Bei 5, 15 oder 30 Spielgold pro Person sehen beide den Einsatz, bevor sie zustimmen. Jeder Wirt stellt pro Tag bis zu 150 Gold für Gewinne gegen Gäste bereit.

1. Ihr seht beide ersten Würfe. Tippe auf die Würfel, die du ein zweites Mal werfen möchtest. Du kannst auch alle drei behalten.
2. Bestätige deine Wahl innerhalb von 45 Sekunden. Sie bleibt bis zur Auswertung verdeckt. Wenn die Zeit abläuft, gelten die bestätigten Entscheidungen. Ohne Bestätigung bleibt der erste Wurf stehen, auch nach einem Verbindungsabbruch.
3. Ein Drilling schlägt ein Paar, ein Paar schlägt drei verschiedene Zahlen. Bei gleicher Gruppe entscheidet erst die Höhe der gleichen Würfel, danach die der übrigen, absteigend. Bei Gleichstand gibt es beide Einsätze zurück. Sonst erhält der Sieger den ganzen Topf.

## Die neue Landschaft erkunden

Die Oberfläche misst **1.080 × 1.080 m** und reicht auf beiden Achsen von −684 bis 396. Die alten Koordinaten bleiben erhalten. Die neuen Gebiete liegen hauptsächlich im Westen und im Norden.

Klicke an einer Kreuzung auf den **Wegweiser** oder tippe in Reichweite auf **Lesen**. Wähle **Weg zeigen** bei einem der Orte oder Häfen. Die goldene Linie erscheint in erkundeten Teilen der Karte. Die Richtungsangabe hilft an der Grenze des Nebels. Mit **×** beendest du die Wegführung.

Suche abseits der Straße nach 14 Denkmälern. Untersuche das erste beispielsweise beim Sonnenbogen nordöstlich von Lichtfurt. Jeder Erstfund gibt deiner Figur 12 Gold und eine Geschichte unter **M → Entdeckungen**.

Reguläre Gegner leben in Gruppen. Im Nachtforst streifen Wölfe und Bären, im Moor lauern Kröten und Baumwesen. Viele Landstriche sind ruhig. Wildtiere in den Revieren kehren nach drei bis sechs Minuten zurück. Auf Straßen sind weiterhin angekündigte Überfälle und außerhalb der Schutzzonen PvP möglich.

Öffne **M** für die Übersicht und wähle „Umgebung vergrößern“ für eine Nahansicht. Die Karte und die kleine Karte am Bildrand zeigen nur erkundete Flächen. Für jede Figur speichert der Server die Oberfläche und jede der fünf Dungeon-Ebenen getrennt. Einmal entdeckte Felder bleiben nach einem Wechsel, einer Abmeldung, einem Gerätewechsel und einem Neustart bekannt. Die Wegbeschreibung zu den Portalen und Meldungen zu Weltereignissen helfen auch im Nebel.

Der Browser merkt sich zusätzlich die aufgedeckten Felder der jeweiligen Figur und Ebene im lokalen Speicher. Beim Wiedereinstieg erscheint die bekannte Karte schon während des Abgleichs. Der Server liefert sie auch bei leerem oder gesperrtem Browserspeicher. Bis zum ersten Empfang steht dann „Karte wird geladen …“. Der Dunst am Horizont und die kürzere Sicht bei Nacht ändern den gespeicherten Erkundungsstand nicht.

Ein voller Tag dauert 24 Minuten. Von 03 bis 21 Uhr ist es hell, von 22 bis 02 Uhr dunkel. Morgen- und Abenddämmerung dauern je eine echte Minute. Im Moor ziehen Nebelbänke auf, im Norden schneit es und in der Kupfersteppe rollen Steppenläufer im Wind. Dichter Nebel begrenzt die Sicht am Tag auf 16 m. Auch Gegner und KI-Abenteurer sehen weniger. Der Pfeil zeigt, wohin der Wind weht. Mit Rückenwind näherst du dich unauffälliger. Bei Gegenwind entdecken dich Monster und Wachen früher.

**Wetter einstellen** · Öffne als Admin in der Figurenübersicht oder im Spiel **Wetter**. Wähle eine Landschaft und passe Wetterzeit, starken Anteil und die Gewichte der vier Wetterarten an. 20 % Wetterzeit und 3 % stark ergeben im Mittel 12 Minuten pro Stunde, davon 1,8 Minuten stark. Die Dauer und der Standardwert für die Kopplung gelten weltweit. **Speichern** übernimmt die Werte sofort.

**Wetter je Weltereignis** · Öffne unter **Admin → Wetter** die gleichnamige Liste. Zum Beispiel kannst du für den Geisterzug 70 % und dichten Nebel wählen und für den eisigen Marsch 90 % und Schneefall. Ein leeres Prozentfeld übernimmt den Weltstandard. Mit 0 % schaltest du den Wetterbeitrag für dieses Ereignis aus. **Wetterregeln speichern** sichert die markierten Zeilen. Die Stärke gilt ab dem nächsten Start. Regionale Sperren und Wetterpausen haben Vorrang. [Alle 17 Zuordnungen](docs/REGIONALWETTER.md#weltereignisse)

**Ausprobieren** · Wähle eine Region, die ganze Welt oder im Freien **Um mich herum · 55 m**. Stelle Stärke, Windrichtung und Sekunden ein und drücke **Jetzt auslösen**. **Wetter stoppen** sorgt für eine Wetterpause von einem Intervall am gewählten Ort. **Alle Eingriffe beenden** entfernt alle laufenden Tests und Pausen. Details und Vorrangregeln stehen in [REGIONALWETTER.md](docs/REGIONALWETTER.md).

Landest du nach einem Sprung über einen Bach am Ufer, bleibt die Fackel an. Beim Schwimmen erlischt sie. Die restliche Brenndauer bleibt erhalten. KI-Figuren springen gelegentlich über schmale Bäche und schwimmen über breitere Abschnitte.

Nachts sinkt der Erkundungsradius von 19 auf 9 m. Im Dungeon beträgt er 6 m. **L** oder **I → Fackel → Anzünden** gibt dir 10 m zusätzliche Reichweite an der Oberfläche, unter Tage 9 m. Kartografie erhöht den Radius weiter. Eine Fackel brennt sechs Minuten. Beim Löschen oder Schwimmen bleibt die Restzeit erhalten. Im Handwerk ergeben ein Holz und ein Glutharz mindestens zwei Fackeln. Am Markt kostet eine Fackel 7 Gold.

**Aufträge auf der Karte.** Dein türkisfarbener Pfeil mit Leuchtring hebt sich auf der [Auftragskarte](docs/Auftragskarte.jpg) ab. Die Hauptgeschichte ist goldfarben, die mintfarbene Raute steht für Auftragsreihen, das violette Ausrufezeichen für Einzelaufträge. Ein rotes Kreuz mit Umkreis zeigt Jagdgebiete, ein grüner Haken die Rückgabe. Markierungen können auch über unerkundetem Gelände liegen.

Bei Jagdaufträgen zeigt die Karte das Revier. Greife die angegebene Art im markierten Gebiet an. Die Jagd erfordert keine zusätzliche Warenlieferung. In einer Ortsgeschichte kann die vereinbarte Versorgung weiterhin Teil des Auftrags sein.

**Kartografie.** Lange unbesuchte Gebiete werden mit der Zeit dunkler. Das beginnt auf Rang 0 nach 14 echten Tagen, auf Rang 100 nach 56 Tagen. Die Schattierung steigt allmählich bis maximal 65 %. Bei einem erneuten Besuch wird der Bereich wieder hell. Erkundete Flächen bleiben gespeichert.

Oben liegt Norden. Der Mauszeiger zeigt die Koordinaten an. X wächst nach Osten, Z nach Süden.

- Von Lichtfurt aus liegt die **Westmühle** bei −19 / 19. Nordwestlich der Stadt liegt der Seerosenteich. Wirf am Ufer mit der großen Aktionstaste aus und hole beim Biss mit derselben Taste ein.
- **Dornhafen** erreicht man in der Stadt mit einer Reiserune oder zu Fuß über die östliche Brücke. Gehe vom Marktplatz aus Richtung Leuchtturm zum Steg bei 253 / 86. Im Hafenamt bei **238 / 90** buchst du die Weiterfahrt zur Eisbucht oder zum Südkap.
- **Frostwacht** liegt zwischen Blausee und Weißgrat. Die Wege führen durch verschneite Nadelwälder und zwischen Felsformationen hindurch.
- Von **Goldhain** geht es an Getreidefeldern entlang zum Spiegelsee. Im Westen warten das Irrlichtermoor, der Moorturm und die Rabenklamm bei **Falkenfels**.

![Kartenansicht mit Erkundungsnebel und Wegen zu den Dungeons](docs/Erkundung.jpg)

## Reisen und Überleben

Die **Aschengruft** führt von der Halle der Urnen ins Glutgewölbe. Der gefährlichere **Eisenschlund** hat drei Ebenen vom Vorwerk über das Kettenwerk bis ins Herz aus Eis. Hinzu kommen zwei völlig andersartige Verliese mit je zwei Ebenen und mächtigen Endbossen (stärker als Champions, deutlich unter einem Weltboss): die leuchtende Höhlenlandschaft **Smaragdkaverne** (X 236 / Z −30, Endboss **Kristallkoloss**) und die schwebende Parallelwelt **Sternenriss** tief im Nachtforst (X −480 / Z −308, Endboss **Astralweber**). In allen Dungeons warten neben Fallen auch **Heilquellen/Schreine** (50 % Erholung + 20 s Schutz), entdeckbare **Inschriften** und schützende **Säulen**. Das [Handbuch](HANDBUCH.md) enthält alle Ebenen, Siegel, Gegner und die drei neuen feindlichen **Bastionen** (**Nebelfeste** als Geisterschloss, **Nachtschatten** als ungeschütztes Dunkelelfen-Dorf und **Aschenzirkel** als Kultistenfeste).

| Dungeon | Was es zu entdecken gibt | Gegnerplätze über alle Ebenen |
| --- | --- | ---: |
| Aschengruft | Gitterzellen und Urnenhallen, dann Brücken über Lava, Gelege und ein Glutdrache auf dem Goldhort | 53 |
| Eisenschlund | Stollen mit Frosttrollen, Kettenwerk, Eiskerker und der Aufstieg zum Eisthron | 98 |
| Smaragdkaverne | Abstieg zwischen Leuchtpilzen und Kristallen, Moorunken und Käfern bis in den Kristalldom | 53 |
| Sternenriss | Schwebende Stege, goldene Himmelsringe und Schattenritter im Sanktum | 54 |

Die Tabelle zählt die Standardbelegung einer Instanz. Im **Kartenfenster (M)** kannst du die größere Ebene verschieben und zoomen. **L** hilft bei der Erkundung. Die farbigen Tiefen unter den Brücken sind Kulisse. Auf den Wegen kannst du ohne Sprünge alle Kammern erreichen.

Aktiviere auf jeder Ebene die zwei oder drei Kristallsiegel mit **E**. **M** zeigt Namen und Koordinaten. Alle Teammitglieder auf derselben Ebene erhalten die Aktivierung dauerhaft. Der Abstieg öffnet sich erst nach dem letzten Siegel. Auf der untersten Ebene musst du für den Kronenschatz zusätzlich den Kronenwächter besiegen und einen Dietrich mitbringen. Der Aufstieg im Süden bleibt immer offen.

Weiche den Kreisen der Druckplatten und der Kronenwächter rechtzeitig aus. Die Treffer durchdringen einen Teil der Rüstung, Frost bremst dich zusätzlich. Der Vorraum ist vor Angriffen geschützt.

![Glutgewölbe auf der zweiten Ebene der Aschengruft mit gedrehter Kamera auf dem Tablet](docs/Glutgewoelbe.jpg)

- **Aschengruft**. Gehe von Lichtfurt 30 Meter nach Süden zum Portal bei X 0 / Z 30. Drücke **E** und verlasse den geschützten Vorraum nach Norden. Auf dem Weg zum Kronenwächter im Nordosten lauern Glutspinnen, Knochenknechte und ein Nebelgeist.
- **Eisenschlund**. Stelle unter **C** aus einem Mondsplitter und einem Sternkraut eine Reiserune her und reise in der Stadt über **M** nach Frostwacht. Folge dem Weg nach Süden bis X −64 / Z −236. Die Gänge führen von zwei Seiten zum Thronsaal im Norden. Nimm Verbände, Tränke, einen Schild und Dietriche mit.
- **Orientierung**. Im Dungeon zeigt **M** die erkundeten Gänge, entdeckte Truhen und den südlichen Ausgang. Auf der Oberfläche sind die Portale violett. Die Startbesetzung beider Dungeons lässt sich durch Admins ändern.
- **Tod**. Das Fenster zeigt dir vor der Wahl, wo du wieder erwachst. An der Oberfläche ist das normalerweise der nächstgelegene Schutzpunkt in einem Ort, Stadtviertel oder Hafen, gemessen in Luftlinie vom Todesort. Im Dungeon erwachst du im geschützten Vorraum derselben Ebene. Wenn dich ein Weltboss oder ein Gegner des laufenden Weltereignisses besiegt hat, wähle unter **Wiederbelebung** den Ort für eine sofortige Rückkehr oder **Beim Weltboss** bzw. **Beim Weltereignis**. Am Kampfrand kannst du acht Sekunden nach dem Tod wieder einsteigen. Wähle dafür anschließend eine der beiden Gepäckoptionen. Die Folgen für dein Gepäck und deine Erholung sind an beiden Orten gleich. Ist kein Platz frei, kannst du nach drei Sekunden erneut versuchen, in der Nähe zu starten. Endet der Kampf, wähle den Ort. Alle Ränge und Übungspunkte, Karte, Grundwerte, gelernte Sprüche, Hauslager, Tiere und Angebote bleiben erhalten.
  - **Selbst bergen** lässt Gepäck, Ausrüstung und Gold zehn Minuten frei zugänglich am Todesort. Andere können sie plündern. Es entstehen keine neuen Kosten oder Abzüge. Eine laufende Erholung bleibt bestehen.
  - **Gepäck behalten** sichert den Besitz. Nur für die nächsten 20 aktiven Minuten erhältst du 25 % weniger normale Fertigkeitspunkte. Deine Kampfkraft bleibt gleich. Die Bergung kostet 2 % des beim Tod mitgeführten Goldes oberhalb von 250 Gold, abgerundet und begrenzt auf 150 Gold. Bei 1.000 Gold sind das 15 Gold. Eine weitere Bergung während der Erholung setzt diese nur auf 20 Minuten zurück und kostet kein Gold. In den ersten fünf aktiven Spielstunden entfällt beides. Beta- und Testprofile erneuern den Schutz nicht.
- **Wohnsitz und Handel**. [Für den Hausbau](#ein-haus-bauen) brauchst du hohe Handwerksränge und zahlreiche Bausätze. Halte Abstand zu Spawnpunkten. Am Haus kannst du Gegenstände einlagern, Waren anbieten, Vorplatz und Dach ändern und Tiere züchten. Angebote bleiben auch bei Abwesenheit aktiv.
- **Begleiter**. Zähme einen Fuchs mit Fisch. Schwäche einen Wolf oder Lindwurm vor dem Zähmen. Ein Lindwurm benötigt ein Feuerherz. Das unter **H** gerufene Tier hilft im Kampf. Am Runenstein bringt ein Feuerherz alternativ Gold und ein Kettenhemd.
- **Ton**. Musik startet nach der ersten Eingabe. Unter **O → Ton & Stimme** regelst du Musik, Natur, Wasser, Wetter, Schankraum und Effekte getrennt. Die Kreaturenlaute werden im Umkreis von 18 m mit der Entfernung leiser. Das Spiel erzeugt Musik und Klänge lokal über Web Audio.

## Ein Haus bauen

1. Stelle unter **C** aus acht Holz und zwei Eisenerz Bausätze her. Ab Schreinerei 10 erhöht sich die Ausbeute. Übe auch Holzfällen und Schmiedekunst. Der Markt verkauft keine fertigen Bausätze.
2. Suche außerhalb der Orte eine trockene, ebene Lichtung. Die Bauvorschau zeigt an, wenn ein Hang zu steil ist. Eine mögliche Wiese liegt bei X −70, Z −52 am Hirschrücken. Unter **H** erscheint der Baukreis 4,3 m nördlich deiner Figur. Bewege dich bis der Kreis grün wird. Halte Abstand zu Straßen, Häfen, Personen, Beute, Patrouillen und Spawnpunkten. Während eines Kampfes kannst du weder bauen noch eintreten.
3. Wähle den Bauplan und **Haus errichten**. Die Waldhütte setzt Schreinerei 70, Holzfällen 50 und Schmiedekunst 45 voraus. Sie kostet zwölf Bausätze, 220 Holz, 95 Eisenerz, 900 Gold und zwei Wächterkerne. Pro Figur ist ein Haus möglich. Später kannst du zur nächstgrößeren Stufe oder direkt zum Gutshaus ausbauen. Du zahlst die Differenz. [Alle Baupläne](HANDBUCH.md#hausbau)
4. Am Haus öffnet **E** das Hausmenü. Wähle **Aufschließen & eintreten**. Dein Schlüssel ist an die Figur gebunden. Unter **H** kannst du den Namen einer anderen Figur eingeben und ihr einen Gastschlüssel geben. Ziehst du ihn wieder ein, kehrt der Gast nach Lichtfurt zurück, sofern kein Gildenschlüssel mehr gilt. Nur der Eigentümer hat Zugriff auf das Lager und darf umbauen.
5. Öffne drinnen **H → Einrichtung**. Wähle **Bauen** neben **Bett** für 26 Holz, 10 Sternkraut und 6 Silbernesseln. Zum Schlafen brauchst du zusätzlich einen **Steinofen** für 18 Holz, 36 Eisenerz und 8 Mondsplitter. Waldhütte, Landhaus und Gutshaus haben Platz für ein, drei oder fünf Betten. Wer mit **Schlafen & Figur wechseln** rastet, belegt ein Bett bis zur Rückkehr. Gäste dürfen kochen und ein freies Bett benutzen. Ein Ofen genügt für alle. Zusätzlich kannst du Tisch, Teppich, Regal und Blumenkübel herstellen. Innen sind Kämpfe gesperrt. Mit **Ins Freie** verlässt du das Haus.
6. Über **H → Möbel verschieben** siehst du den ganzen Raum von oben. Ziehe das Möbelstück mit Maus oder Finger an einen freien Platz. Du kannst es auch oben auswählen und auf das Ziel tippen. Grün zeigt einen freien Platz, Rot erklärt das Hindernis. Loslassen speichert eine gültige Position. **Drehen** oder **R** dreht um 90 Grad. Für Feinarbeit nutze die Pfeiltasten und bestätige mit Enter. Der Teppich bleibt begehbar. Mit **Fertig** kehrst du zur bisherigen Kamera zurück.
7. Jede Woche ohne Besuch kostet eine Zustandsstufe. Nach vier Stufen ist das Haus unbewohnbar. Jede Stufe lässt sich am Haus mit 32 Holz und 12 Eisenerz beheben. Der Lagerinhalt bleibt erhalten.

**Beim Update auf 0.12.0** werden alte Spielerhäuser samt Lager beim ersten Start einmalig entfernt. Sichere vor einer eigenen Aktualisierung den Spielstand. Die neuen Häuser und Gastschlüssel bleiben bei weiteren Neustarts bestehen.

**Nach Hause finden.** Tippe auf das türkisfarbene Haus auf der Weltkarte (**M**) oder wähle **H → Heimweg anzeigen**. Die Minikarte weist dir die Richtung. Oben siehst du die verbleibende Luftlinie in Metern. Am Haus oder mit **×** endet die Führung und dein bisheriges Auftragsziel erscheint wieder.

![Die drei Hausgrößen im Baumenü](docs/Hausbau.jpg)

![Ein Landhaus mit zwei Betten, Ofen und Möbeln](docs/Landhaus.jpg)

![Möbel verschieben in der Waldhütte mit ausgewähltem Steinofen](docs/Einrichtung.jpg)

---

## Lesepfad B · Für Entwickler und Betreiber

*Technische Basisinformationen zu Spieleserver, Client, Persistenz und Zusatzdiensten stehen kompakt in [ARCHITEKTUR.md](ARCHITEKTUR.md). Für den Spieleinstieg siehe [Lesepfad A · Für Spieler](#lesepfad-a--für-spieler).*

## Gemeinsam entwickeln

[Fork erstellen](https://github.com/lweberru/eichenwacht/fork) · [Mitwirken](CONTRIBUTING.md) · [Probleme melden](https://github.com/lweberru/eichenwacht/issues)

Der Quellcode ist öffentlich. Die [nichtkommerzielle Projektlizenz](LICENSE.md) erlaubt das gemeinsame Entwickeln, Verändern, kostenlose Weitergeben und Betreiben kostenloser Spielserver. Kommerzielle Angebote wie bezahlter Zugang, Ingame-Verkäufe und Werbeeinnahmen sind ausgeschlossen. Für [Drittbestandteile](THIRD_PARTY.md) gelten die jeweils angegebenen Lizenzen.

### Kampfbalance prüfen

Mit `node tools/balance.mjs --case boss-dragon-3-50` tritt ein Dreierteam auf Rang 50 in 100 getrennten Versuchen gegen Rauchnarbe an. `node tools/balance.mjs --list` zeigt alle Begegnungen. Ohne Optionen simuliert das Werkzeug 17.100 Duelle, Wildniskämpfe und Jagden in eigenen Spielwelten. [Versuchsaufbau und Auswertung](BALANCING.md) · [171 Begegnungen vor und nach dem Update](docs/Kampfvergleich.md)

Mit `node tools/magic-balance.mjs` misst du Schaden, Kosten und Angriffszeiten von Stab und Zauberbuch. Mit `node tools/magic-fights.mjs` prüfst du 43 Begegnungen mit Magie in der Arena. [Schadenswerte](docs/Zaubervergleich-0.32.0.md) · [Duelle und Jagden vor und nach dem Update](docs/Magiekaempfe.md)

## Eigener Server

**Eine eigene Homepage ist optional.** Für eine reine Spielwelt starte im entpackten Projekt `node server/main.js --game-only`. Die Startadresse führt direkt zur Anmeldung. Die mitgelieferten Hilfeseiten bleiben erreichbar. Für einen Dienst kannst du stattdessen `GAME_ONLY=1` setzen. [Betriebsarten und kompaktes Spielpaket](docs/SERVERBETRIEB.md#welche-startseite-brauchen-meine-spieler).


Die [Betreiberanleitung](docs/SERVERBETRIEB.md) führt durch Einrichtung, Sicherung, optionale Sprachdienste, Modellwechsel und eigenes Training. Die [Modellübersicht](docs/KAMPFMODELLE.md) erklärt, wie Spiel und Labor zusammenhängen.

Für eine unabhängige Welt entpacke das ZIP vollständig. Mit Node.js ab 22 ist keine Paketinstallation nötig. Unter Windows startet `Start.cmd` den Server und öffnet den Browser. Unter macOS oder Linux geht das mit `sh Start.command`. Alternativ im Projektordner ausführen und [die lokale Welt](http://127.0.0.1:8080/) öffnen.

```sh
node server/main.js
```

Der Server liefert den Client einschließlich aller Grafiken und Schriften aus. Das Terminal bleibt während des Spiels offen. Strg+C speichert und beendet die Welt. Bei niedriger Bildrate kannst du unter **O** die Grafik reduzieren. Ohne gespeicherte Wahl kannst du auch mit `/?lite` starten.

| Umgebungsvariable | Standard | Wirkung |
| --- | --- | --- |
| GAME_ONLY | aus | Mit 1 direkt zu /spielen. Ohne Website-Vorlagen automatisch aktiv. |
| HOST | 127.0.0.1 | Bindeadresse. Für alle IPv4-Schnittstellen gilt 0.0.0.0. |
| PORT | 8080 | Gemeinsamer Port für Browser und WebSocket unter /welt |
| SAVE_FILE | data/world.json | Eine private Datei pro Welt |
| WORLD_LEARNING_INIT | observe | Einmalige Vorgabe für Welten ohne gespeicherte Wahl. Möglich sind off, observe und active. Eine Auswahl im Adminbereich hat Vorrang. |
| LEARNING | aus für neue Welten | Mit on freiwillige Beispiele ermöglichen, mit off pausieren. Fehlt die Variable, bleibt die Erfassung bei vorhandenem Lernverzeichnis verfügbar. |
| PVP | on | Mit off Spielerangriffe und Diebstahl deaktivieren |
| HARVEST | 1 | Anfangsertrag von 1 bis 5 |
| OPENAI_BASE_URL | leer | OpenAI-kompatible Basis-URL einschließlich /v1. Der Server ergänzt /chat/completions. |
| OPENAI_MODEL | leer | Modell-ID aus dem Katalog des Anbieters |
| OPENAI_API_KEY | leer | Geheimer Zugriffsschlüssel, ausschließlich im Serverprozess |
| TLS_CERT, TLS_KEY | leer | Beide PEM-Dateipfade zusammen aktivieren HTTPS und WSS |
| PUBLIC_URL | automatisch | Öffentliche HTTPS-Adresse des Servers für SEO-Links, Sitemap und Serververzeichnis |
| SERVER_NAME, SERVER_DESCRIPTION, SERVER_REGION | Lichtfurt / DE | Angezeigter Name, Beschreibung und Region im Spielserver-Verzeichnis |
| DIRECTORY_URL, DIRECTORY_TOKEN | leer | Optional: Ziel-Heartbeat-URL einer zentralen Eichenwacht-Homepage (z. B. `https://eichenwacht.klue.de/api/servers/heartbeat`), damit dieser Community-Server dort live gelistet wird |
| IMPRESSUM_NAME, IMPRESSUM_ADDRESS, IMPRESSUM_EMAIL, IMPRESSUM_PHONE | leer | Optionale Betreiberdaten für `/impressum` und `/datenschutz` (privat auf dem Server in `/etc/eichenwacht/site.env`, niemals in Git) |

Die lokalen Kampfmodelle laufen unabhängig von den Sprachdiensten. Für KI-Aufträge, freie Gespräche und die zusätzliche Taktikwahl bei Hof- und Hainangriffen müssen alle drei `OPENAI_*`-Variablen gesetzt sein. Für freie Gespräche mit KI-Abenteurern gibt es getrennte Kontingente je Serverprozess. Die Einordnung erlaubt vier gleichzeitige Anfragen und 180 pro Stunde bei vier Sekunden Zeitlimit. Team und Region einschließlich Gilde haben je vier gleichzeitige Anfragen und 120 pro Stunde bei fünf Sekunden Zeitlimit. Die direkte Gesprächsfunktion hat drei gleichzeitige Anfragen und 120 pro Stunde bei elf Sekunden Zeitlimit. Nach einem Verbindungsfehler pausiert dieser Zugang 30 Sekunden. Bei Angriffen auf Hof oder Hain kann das Modell vor jeder Welle eine von drei Taktiken wählen. Es erhält Ziel, Wellennummer, Anzahl naher Spieler, Wetter, verbleibenden Schutz und die bisherige und die erlaubten Taktiken. Für diesen Zweck gelten separat 24 Anfragen pro Stunde und 6,5 Sekunden Zeitlimit. Fehlt eine gültige Antwort, bleibt die lokal gewählte Taktik bestehen. Die [Betriebsanleitung](infra/README.md) beschreibt Konfiguration und Sicherungen. Halte die Schlüssel außerhalb des Browsers und von Git.

Gespeicherte Weltregeln haben Vorrang vor den Anfangswerten. Jede gleichzeitig laufende Welt braucht einen eigenen Port und eine eigene Datei. Für einen zweiten lokalen Test ist beispielsweise folgender Aufruf möglich.

```sh
PORT=8081 PVP=off SAVE_FILE=data/testwelt.json node server/main.js
```

### Spielstand ab 0.10

Die Kennungen der Oberflächenkarte und der beiden bisherigen Dungeon-Ebenen bleiben erhalten. Die Erweiterung ergänzt bei Standardwelten einmalig bis zu 50 Spawnpunkte auf drei neuen Ebenen. Ein bestehender Rang bleibt beim Update unverändert. Die Zeit bis zum Wiedereinüben beginnt für bisherige Figuren erst im Spiel.

### Spielstand ab 0.9

Der erste Start ergänzt bei Standardwelten einmalig bis zu zwölf Pferde, vier seltene Begleiter und 15 Orks. Geänderte und gelöschte Gruppen bleiben erhalten. Die drei Lager stehen an festen Orten. Admins können ihre Besatzung ändern. Bestehende Figuren behalten die sieben früher verfügbaren Sprüche als gelernt. Zum Wirken gelten die neuen Ranggrenzen. Jede Figur erhält einmalig zwei Fackeln. Die bisherige Kartografie bleibt erhalten. Da frühere Spielstände keine genauen Laufwege enthalten, beginnt die neue Erkundungskarte beim nächsten Einloggen am aktuellen Standort.

### Neue Arten ab 0.7

Die erste Aktualisierung einer Standardwelt ergänzt bis zu 220 neue Spawnpunkte an freien Stellen. Bestehende Punkte bleiben erhalten. Die Erweiterung läuft nur einmal. Welten ganz ohne Standardpunkte behalten ihre eigene Auswahl. Alle Arten stehen im Spawn-Editor zur Verfügung.

### Vor dem Wechsel von 0.2 auf 0.3

Beende den alten Server und sichere den Datenordner privat. Die neue Version übernimmt den vorhandenen Spielstand beim ersten Start. Figuren innerhalb einer verlegten Stadt reisen zur neuen Stadtmitte. Der Server sucht für blockierte Positionen freie Ersatzplätze und behält Inhalte, Eigentümer und bereits bearbeitete Spawnpunkte bei. Gelöschte Gruppen bleiben gelöscht. Eine ältere Serverversion braucht die alte Sicherung und einen eigenen Speicherpfad.

### Transport und Spielstände

Im [öffentlichen Betrieb](infra/README.md) stellt Nginx den Client über HTTPS und die Spielverbindung über WSS bereit. Die bisherigen HTTP-Adressen führen automatisch zur sicheren Adresse. Browser trennen Websitedaten nach Adresse und Protokoll. Bereits einem Konto zugeordnete Figuren bleiben nach dem Wechsel über die Anmeldung erreichbar.

Ein selbst betriebener, öffentlich erreichbarer HTTP-Zugang ohne TLS ist ein Testbetrieb. Benutze dort ein eigenes Testpasswort. Die Anmeldedaten werden vor dem Versand mit TweetNaCl verpackt. Per HTTP lässt sich der gelieferte Client samt Schlüsseln manipulieren. Schütze Anmeldungen und Administration mit HTTPS/WSS oder einem vertrauenswürdigen Tunnel. Im Projekt liegen keine Zertifikate. Für eine TLS-Konfiguration setze beide PEM-Pfade und nutze die passende HTTPS-Adresse. Siehe die [OWASP-Empfehlungen zum Transport von Passwörtern](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#transmit-passwords-only-over-tls-or-other-strong-transport).

Der Server speichert Passwörter als [scrypt-Ableitungen mit eigenem Salt](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#scrypt) pro Konto. Der Datenordner enthält auch alte Zugangsschlüssel bis zur Übernahme der Figuren. Halte alle Spielstände und Sicherungen privat und außerhalb von `client/`.

Der Server speichert alle fünf Sekunden und beim regulären Beenden. Er behält Konten, Rollen, Figuren, Gilden mit Anfragen und Aushängen, Karma, Haftzeiten, Rückkehrzeiten der Wachen, Inventar, Fortschritt, Schwimmstrecke, angenommene Aufträge, NPC-Gespräche, Kapitelstände, Entscheidungen und Abschlüsse, Häuser, Lager, Angebote, Kopfgeld, Haustiere, Beute mit Ablaufzeit, Weltregeln, Spawnpunkte und Weltereignisse einschließlich Patrouillen, Beteiligung und nächstem Termin. Weltchat, Verbindungen, reguläre Kämpfe, Positionen der übrigen Monster und die Wartezeiten regulärer Kreaturen werden zurückgesetzt. Erkundungskarten mit Besuchszeiten, Siegel, Tierstufen, Teamplätze mit kurzer Rückkehrfrist, offene Todesentscheidungen, zurückgelassene Figuren, Übungszeiten und die Fristen geernteter Ressourcen bleiben gespeichert. Die Schaltfläche **Sicherung erstellen** ersetzt die letzte Datei `world.json.backup`. Für eine Wiederherstellung den Server anhalten, den aktuellen Stand separat sichern, die gewünschte Kopie als Spielstand einsetzen und neu starten.

### Entwicklung

- `npm run kampfprobe` startet die [lokale Kampfprobe](docs/KAMPFKUENSTE.md#lokale-kampfprobe) mit beiden Büchern in einer eigenen temporären Welt. In Lichtfurt findest du Garrik links vor dem Nordtor und Elara noch etwas weiter nördlich am Schießstand. Mit **B** das Buch der Waffe öffnen, über Reiter die Schule auswählen, die Lehrerzeile antippen und die Übungen oder den Unterricht auswählen. Den Stern für Favoriten nutzen, mit **Belegen** Schnellplätze je Stil auswählen. Mit der unteren Schaltfläche lernen oder auslösen. **Alt+K** verwendet bei geschlossenem Buch die zuletzt gewählte erlernte Kampfkunst der aktiven Schule. Ein goldener Rand mit Restzeit zeigt eine mögliche Folgeaktion am gewählten Ziel. Den gebundenen Vorrat findest du im Rucksack. Weitere Kampfmittel gibt es im Handwerk und am Markt, Lehrbücher als Beute oder im Spielerhandel. Für volle Testausrüstung und Rang 65 in drei Waffenfertigkeiten gibt es `npm run kampfprobe -- --ausstattung`.
- Für die Kampfprobe liegen die Ergebnisse für [Weltenbeben und Vierergruppen](docs/KAMPFKUENSTE-P08C.md), [Verfolgung, Weltbosse und Ausweichen](docs/KAMPFKUENSTE-P08B.md), [Duelle](docs/KAMPFKUENSTE-PVP.md), [Monsterjagd und Kosten](docs/KAMPFKUENSTE-PVE.md) sowie [Mehrspielerlast und Grafik](docs/KAMPFKUENSTE-LEISTUNG.md) vor. Mit `node tools/kampfleistung.mjs --export=../grafikprobe` lässt sich die Grafikprobe für ein Tablet vorbereiten.
- `npm test` prüft das Handbuch, die Spiellogik sowie einen lokalen Server mit zwei WebSocket-Clients, isoliertem Spielstand und Neustart.
- `npm run lasttest` erzeugt eine leere Testwelt mit lokalen WebSocket-Spielern an fünf Orten. `npm run lasttest -- --platz` versammelt alle in Lichtfurt. Beide Durchläufe starten bei fünf Figuren und enden bei Überlast oder nach 120 Figuren. Mit gesetztem `TTS_HOME` kommen je Stufe zwei neue Sprachzeilen hinzu. [Messwerte und Grenzen](FEATURES.md#lasttest).
- `npm run handbuch` erzeugt die Tabellen im [Handbuch](HANDBUCH.md) aus den gemeinsamen Spieldaten. Pflege den Status in [FEATURES.md](FEATURES.md) bei Änderungen mit.
- Der Server simuliert mit 20 Schritten pro Sekunde. Bewegung, Kollisionen und die Darstellung nutzen gemeinsame Weltdaten. `client/depths.js` und `client/labyrinth.js` enthalten Raumpläne und Kreaturen, `client/progression.js` beschreibt die Fertigkeiten. Die Serverregeln liegen in `server/game.js`, `server/abilities.js`, `server/accounts.js` und `server/spawns.js`. Weltereignisse sind in `client/events.js` definiert, Planung und Belohnungen in `server/events.js`. Die Aufgaben stehen in `client/quests.js`, die Prüfungen und Vergabe in `server/quests.js` und der Modellzugriff in `server/story.js`. Die Reihen sind in `client/journeys.js` definiert. `server/journeys.js` prüft die Kapitelübergänge und bucht die Belohnungen.
- Die gemeinsame Geografie liegt in `client/land.js`. Alle Texturen sind im Paket enthalten. Die [Entwicklungsanleitung](CONTRIBUTING.md) erklärt die optionale Neuberechnung mit `npm run landschaft`.
- Three.js, die Schriften Cinzel und Inter, TweetNaCl und ws sind mit ihren Lizenzdateien unter `client/vendor` und `server/vendor` enthalten. Die [Bildherkunft](client/art/Bildnachweis.md) umfasst auch das Titelbild.

## KI verbinden

In der Figurenwahl unter **KI verbinden · MCP** kannst du deiner KI Lesezugriff auf Spielregeln, Rezepte und Gegenstände geben. [Verbindung und Widerruf](mcp/README.md) erklären auch, wie Admins auf der Statistikseite einen separaten Zugang für aggregierte Spielerzahlen, Homepage, Server und Welt einrichten.

## Spielerfeedback

Unter [Feedback](https://eichenwacht.klue.de/feedback) reicht eine Wertung. Du kannst einzelne Kategorien überspringen, Sterne mit × entfernen und die Schwierigkeit unabhängig davon einordnen. Kommentare sind freiwillig. Nenne keine Namen oder Kontaktdaten. Nur wenn du ausdrücklich zustimmst, können die freigegebenen KI-Assistenten der Administration auch deine Texte abrufen.

Als Gast erhältst du nach dem Absenden einen Löschcode. Bewahre ihn privat auf. Mit Spielkonto kannst du auf der Feedbackseite die Bewertung für die aktuelle Version ändern oder alle eigenen Bewertungen löschen. Diese Anmeldung öffnet keine Spielfigur.

Unter [Statistik](https://eichenwacht.klue.de/statistik) sehen Admins im Reiter **Spielerfeedback** neue Beiträge, die Verteilung und die Änderung gegenüber dem Vorzeitraum. Für den Tagesverlauf und Versionsvergleich eine Kategorie wählen. Ohne Auswahl gilt die Gesamtbewertung. Bei der Schwierigkeit entspricht die Mitte der Skala „Genau richtig“. Fehlende Antworten zählen nicht. Status und Filter gelten auch für den CSV-Export. Behandle die Datei vertraulich.

## Homepage-Statistik

Öffne unten auf der Homepage **Homepage-Statistik · Admins** oder direkt [/statistik](https://eichenwacht.klue.de/statistik). Melde dich mit Kontoname und Passwort deines Admin-Kontos an. Du kannst die Auswertung ohne Spielstart oder Figurenwahl nutzen. Die Anmeldung auf der Statistikseite ist von einer laufenden Spielpartie unabhängig. Über **Abmelden** schließt du die Statistik und löschst die Ansicht.

Ab 1.3.131 zeigt **Kämpfe in der Spielwelt** unter den Besucherzahlen die besiegten Monster, Champions und Weltbosse sowie die gewonnenen Weltereignisse. Jede Karte enthält den gewählten Zeitraum und den Gesamtstand seit Beginn der Erfassung. Klappe **Gewählter Zeitraum** oder **Gesamt** auf, um die Gegnerarten und die Schwierigkeit der Ereignisse zu vergleichen. Mit der Zeitraumtaste aktualisierst du auch einen laufenden Bosskampf.

Unter **Weltbosse** stehen der aktuelle Stand und die letzten 24 abgeschlossenen Auftritte. „Wenigste LP“ zeigt das niedrigste erreichte Restleben in Prozent. So bleibt der Fortschritt sichtbar, wenn sich der Boss wieder heilt. Die Spalten „Mensch“ und „KI“ zählen letzte Treffer. Die Spalte „Tode Mensch / KI“ zählt Figuren, die der Boss besiegt hat. Die [Zählweise und Grenzen](docs/WELTEREIGNISSE.md) erklären, welche Ergebnisse sich für einen Vergleich eignen.

Unter **Spielverlauf → Spielfiguren** zählt ab 1.3.104 die erste Auswahl einer neuen Figur am Tag nach ihrem ersten Spieleintritt und am siebten Tag danach. Beispiel für einen Start am Montag sind Dienstag und der folgende Montag. Maßgeblich sind Berliner Kalendertage. Serverneustarts bewahren die Zuordnung. Automatische Wiederverbindungen bei Updates und Übernahmen laufender Sitzungen zählen nicht. Die 1.3.103-Werte können unvollständig sein. Die Zahlen beziehen sich auf Figuren, auch wenn ein Konto mehrere Figuren hat.

Die Übersicht zeigt die Tageswerte für heute, sieben oder 30 Tage einschließlich heute. Eine Zeitraumtaste lädt die Werte neu. Die Vorperiode erscheint erst, wenn der vorherige Zeitraum vollständig vorliegt. Kalendertage richten sich nach Berlin.

Gezählt werden Aufrufe der aufgeführten Seiten, Klicks auf die Spielverweise der Startseite, erfolgreiche Registrierungen und Eintritte mit einer Figur. Wiederholte Aufrufe und Eintritte zählen erneut. Automatische Abrufe können die Zahlen beeinflussen. Die Kategorien für Herkunft und Kampagnen beziehen sich nur auf die Startseite. Sie liefern keine Zuordnung einzelner Konten. Fehlt der Herkunftshinweis, erscheint „Direkt / unbekannt“.

Für geteilte Links gibt es die Weiterleitungen `/insta`, `/youtube`, `/reddit` und `/insta/welt`. Beispiel für einen markierten Beitrag ist `/?utm_source=instagram&utm_medium=social&utm_campaign=vorstellung`. Nur die festen Quellen und Kampagnennamen in `server/traffic.js` werden als solche angezeigt. Die Statistik führt Tageswerte der letzten 60 Kalendertage in einer eigenen Datei neben dem Spielstand (`SAVE_FILE` mit Zusatz `.traffic.json`). Die Welt bleibt auch ohne diese Datei spielbar.

## Ersten Admin einrichten

Bei einer neuen Welt hat zunächst niemand Verwaltungsrechte. Die erste Registrierung erhält keine Sonderrechte. Der Server erzeugt einen einmaligen Code neben dem Spielstand. Auf dem Server kannst du ihn aus dem Projektordner lesen.

```sh
cat data/world.json.admin-code
```

Melde dich mit deinem eigenen Konto an. Öffne in der Figurenwahl **Serververwaltung einrichten**, gib den Code ein und bestätige **Admin aktivieren**. Der Server löscht den Code nach der Einrichtung. Nur dieses erste Konto kann über **Welt verwalten** weitere aktive Konten **zum Admin ernennen** und ihnen die Rolle entziehen. Die erste Adminrolle ist gegen Abberufung und Sperre geschützt. Der Code gehört weder in den Chat noch in ein Downloadpaket.

Alle Admins können Konten ohne Adminrechte trennen, sperren oder freigeben, Weltmeldungen senden, Registrierungen und PvP steuern, den Ertrag für Holz, Erz und Fisch ändern, Wetter setzen und eine Sicherung anlegen. Die gemeinsame Verwaltung öffnest du in der Figurenwahl über **Welt verwalten** und im Spiel über **Admin** im Spielmenü oder **O → Spiel & Figur → Welt verwalten**. Unter **Weltereignisse** kannst du zum Beispiel die Orkbande starten. Deine Figur bleibt in der laufenden Welt und kann weiterhin angegriffen werden.

### KI-Abenteurer verwalten

1. Öffne in der Weltverwaltung **KI-Abenteurer → KI-Figur anlegen**. Lege Volk, Geschlecht, Hautton, Haarfarbe, Frisur und Akzent fest. Mit **Zufallsfelder neu würfeln** ändern sich nur Merkmale auf **Zufällig**. Die Vorschau zeigt die Auswahl, die beim Speichern übernommen wird. Das geht auch nachträglich. **Figurenwerte** und **KI-Profil** wechseln zwischen beiden Bereichen für dieselbe Figur.
2. Wähle Namen, Gesinnung und eine der fünf Vorlagen. Gib auf Wunsch Stichworte wie „ehemalige Schmugglerin aus Dornhafen, baut heute Geigen“ mit. Ohne Stichworte erhält das Modell zwei zufällige Talente aus der Vorlage.
3. **KI-Entwurf erstellen** zeigt eine Geschichte mit persönlichen Zielen, Konflikten und den wichtigsten Neigungen. **Entwurf übernehmen** füllt die Geschichte und alle 47 Werte aus. **Verwerfen** lässt die bisherige Fassung stehen. Das geht auch bei bestehenden Figuren unter **Profil und Zeiten bearbeiten**. Die KI speichert nichts selbst.
4. Bearbeite die Geschichte und die einzelnen **Neigungen** oder fülle beides von Hand aus. 1 bedeutet selten, 5 besonders gerne. Die Zahlen steuern Interessen und verleihen keine Fertigkeitsränge. Der Wechsel der Vorlage setzt die Gewichte zurück.
5. Lege Spielzeit und Schlafzeit in Minuten fest, jeweils zwischen 1 und 1.440. Mit den Vorgaben spielt die Figur 45 Minuten und schläft 90 Minuten. **Schlafende Figur erstellen** speichert sie zunächst abgemeldet.
6. **Aktivieren** startet die erste Spielphase. **Aktualisieren** zeigt Tätigkeit, offene Restzeit und erledigte Aufträge. Nach Auswahl der KI-Figur kannst du den Plan ändern oder im Feld **Figurenname** einen freien Namen mit 3 bis 18 Zeichen eintragen und **Änderungen speichern**. Das funktioniert auch bei aktiven Figuren. Der Text der Hintergrundgeschichte bleibt erhalten und lässt sich separat bearbeiten. Zeiten zählen vom Beginn der aktuellen Phase. **Deaktivieren** beendet das Spiel sofort, auch in der Wildnis. Die Figur verlässt dabei das Team und bleibt bis zur Aktivierung abgemeldet. Schlafzeiten laufen bei einem Serverneustart weiter. Für Ausfallzeiten erhält sie keine Übung.

Bis zu zwölf Zeitpläne können gleichzeitig aktiv sein. Die Figuren tragen die Kennzeichnung **KI** in der Welt und Rangliste. Sie erhalten die übliche Startausrüstung und entwickeln sich durch echte Aktionen. Sie erledigen Nebenaufträge, sammeln, fertigen Gegenstände, handeln, kämpfen, zähmen Tiere, nehmen Einladungen an und laden andere zur Gruppe ein. Erst wenn du eine Einladung annimmst, trittst du dem Team bei. Eine eingeladene KI folgt der Teamleitung an der Oberfläche und kann am nahen Eingang mit in den Dungeon kommen. KI-Figuren bauen keine Häuser und gründen keine Gilden.

Gute und neutrale Figuren wehren sich gegen Angriffe. Gute Figuren heilen die Teamleitung schon bei leichteren Verletzungen. **Böse Figuren dürfen selbst angreifen** und fremdes Eigentum stehlen. Für Angriffe auf Spieler muss PvP aktiv sein. Beide Seiten müssen sich außerhalb von Schutzzonen befinden. Team- und Gildenschutz gelten weiterhin. Eine KI sucht sich keine abgemeldeten Figuren als Opfer. Nach einem begonnenen Überfall bleibt das Ziel zehn Minuten vor neuen KI-Überfällen geschützt, auch über eine Abmeldung oder einen Neustart hinweg.

### Mit KI-Abenteurern unterwegs

**Vertrauen und Absprachen.** Gemeinsam gewonnene Kämpfe und wirksame Heilung prägen die Beziehung. Probiere im Team „Bereit?“, „Warte hier 2 Minuten“, „Treffpunkt hier“, „Folge mir“ oder „Heile mich bitte“. Ein Name vor der Bitte spricht die einzelne Figur an. „Abbrechen“ hebt eine Absprache auf. Nach positiven Erlebnissen kannst du mit „Merle, schreib mir“ einmalig einen privaten Brief beim nächsten Login innerhalb von 24 Stunden erbitten. „Merle, keine Post“ widerruft die Bitte. Ersetze Merle durch den Namen deines Gegenübers.

**Dungeon.** Geht gemeinsam zum Eingang. Halte an einem Siegel, bevor du nach Freischaltung absteigst. Verliert die Gruppe den Anschluss, kann sie umkehren.

**Markt.** Abenteurer kaufen fehlende Zutaten bis zum Ladenpreis von Menschen außerhalb des eigenen Teams und der Gilde. Sie bieten überschüssige Rohstoffe oder selbst hergestellte Waren an. Unter **Welt verwalten → KI-Abenteurer → Aktualisieren** können Admins Vorhaben, Beziehungen und Entscheidungsgründe prüfen.

**Am Wasser.** KI-Figuren suchen einen Weg um Seen. Schwimmst du als Teamleitung hinaus, kann eine Begleitfigur am Ufer warten. Bei kurzen Querungen schwimmt sie weiter. Greift ein Seemonster im Wasser an, hat der Weg an Land Vorrang. Auch ein Heiltrank garantiert dabei kein Überleben.

**Teamsuche.** Bei einem passenden Weltereignis oder einer aussichtsreichen Weltbossjagd prüft eine freie KI oder Teamleitung gleich zu Beginn und dann alle neun Sekunden, wer im Umkreis des Regionschats von 40 m mitkommen kann. Menschliche Mitspieler haben Vorrang. Die Einladung nennt den Anlass. Nach einer Einladung erhält dieselbe Person 15 Minuten lang keine weitere von KI-Figuren, solange der Server läuft. Es gelten fünf Plätze pro Team. Bei Weltbossen können mehrere unabhängige Teams gemeinsam kämpfen. Auch Einzelspieler können sie angreifen. Führst du die Gruppe, folgt dir die KI und hilft am Ziel.

**Teampläne.** Frag „Was machen wir jetzt?“ oder „Wollen wir solange die Bären jagen?“. Wer mitjagt, entscheidet jede Figur selbst. In einer zweiten Runde kann sie auf andere reagieren. Innerhalb von 90 Sekunden kannst du nachhaken, etwa „Ich heile euch, kommt schon!“. Schweigen zählt bei einer Jagd weder als Zusage noch als Absage.

Die kurze Jagd beschränkt sich auf bereits sichtbare, gewöhnliche Gegner in höchstens 18 m Entfernung von euch beiden. Die KI beginnt sie nur bei mindestens 20 Sekunden bis zur nächsten Welle. Die Verfolgung als Teamauftrag endet nach 45 Sekunden oder zehn Sekunden vor der Welle. Selbstverteidigung hat weiter Vorrang. Mit „Abbrechen“ kannst du die Absprache beenden.

**Teamchat.** Beim Senden zeigt der Verlauf wieder die neueste Nachricht, auch nach dem Umbruch auf dem Tablet. Zum Nachlesen kannst du hochscrollen. Im Teamkanal entscheidet jede KI selbst, ob sie etwas beiträgt. Nenne für eine gezielte Frage den Vornamen oder bei Mehrdeutigkeit den vollständigen Namen. Die Antwort sieht das ganze Team. Bei einer erkannten Anrede an einen Menschen bleibt die KI aus dem Gespräch.

**KI im Chat.** Schreib im Team zum Beispiel „Kommt bitte mit zur Orkbande!“, „Folgt mir“ oder „Abbrechen“. Der Ruf gilt bis zu fünf Minuten und endet spätestens mit dem Ziel oder dem Verlassen des Teams. Die KI geht auch bei aktivem Weltboss zum genannten Ereignis und wartet vor dem Angriff auf die Gruppe. Selbstschutz geht vor. Ein Teammitglied antwortet für die Gruppe. In der Region (40 m im selben Bereich) und Gilde reagiert jeweils eine passende Figur. Mit „Merle, kennst du den Hafen?“ fragst du eine Figur direkt im gewählten Kanal. Alle dort Berechtigten sehen die Antwort. Für eigene Aufrufe nutzt die KI bevorzugt das Team, danach die Gilde und schließlich die Region mit menschlichen Zuhörern. Eine aktive KI kann eine neue Gildeneinladung eines berechtigten Teammitglieds als einfaches Mitglied annehmen.

**Teamportal.** Das violette Tor steht 90 Sekunden am Zauberort. Links zeigt die Taste das Ziel und die Restzeit. Im Kampf bleibt sie gesperrt. KI-Mitglieder nutzen ein offenes Tor automatisch einmal, wenn sie noch nicht vor Ort sind und keine Kampfsperre oder Bergung sie aufhält. Ein neues Tor ersetzt das bisherige.

**[Runenwerkstatt ab 1.3.127](docs/RUNENKUNST.md#runenwerkstatt--13127).** Wähle im Rucksack oder beim Runenmeister einen der fünf Plätze. Suche nach einer Wirkung, drehe die Rune in 3D und prüfe Kosten und Änderungen vor der Bestätigung. Das Runenbuch führt direkt zur kostenlosen Probe der Kombination. Unter „Mythische Rituale“ siehst du, was dir für jede Bosskraft noch fehlt.

**Persönliche Erinnerungen ab 1.3.126.** Wähle eine KI-Figur und **Ansprechen**. Wenn sie sich etwas merken möchte, hast du 90 Sekunden für **Chat → Erinnerungen → Merken**. Nur bestätigte Notizen bleiben bis zu 30 Tage für diese beiden Figuren erhalten. Du kannst sie dort einzeln vergessen lassen. [Ablauf und Datenschutz](docs/KI-SPIELER.md#k21--persönliches-gesprächsgedächtnis--13126).

**Orte ab 1.3.129.** An 19 Zufahrten begrüßen dich hölzerne Ortsschilder. In allen zehn Orten erkennst du Betriebe am Zunftzeichen und der Schrift auf dem Holz. Die sieben Wirtshäuser tragen ihren eigenen Namen.

**Orientierung ab 1.3.128.** Jedes Holzbrett zeigt entlang einer abzweigenden Straße. Auf seiner Vorderseite stehen das nächste Ziel und die Weglänge. Ein Anker kennzeichnet einen Hafen. Um die Schrift zu lesen, geh auf die beschriftete Seite. Durch Antippen öffnest du die vollständige Zielliste. Tippe auf der großen Karte auf Symbole, Namen oder erkundetes Gelände. Bei mehreren Treffern blätterst du mit dem Zähler weiter. Reiserunen und Wege zu Haus, Boot oder Team wählst du in der Ortsinfo. In der offenen Landschaft gibt es mehr kleine Gegnergruppen abseits der Wege.

**Freie Gespräche ab 1.3.125.** Frag etwa im Team „Merle, was würdest du mit einem freien Tag anfangen?“ und hake mit „Warum gerade das?“ nach. Solange dieselben Leute zuhören, musst du den Namen für eine direkte Nachfrage nicht wiederholen. Mit „Was meint ihr alle dazu?“ kannst du die anderen einbeziehen. Die Figuren antworten aus ihrer eigenen Geschichte heraus und dürfen sich uneinig sein. Eine Frage über einen möglichen Plan löst für sich genommen keine Aktion aus. [So funktionieren die Gespräche](docs/KI-SPIELER.md#k20--freie-gespräche-in-der-rolle--13125).

**Unterhaltung.** In ruhigen Momenten rasten die Figuren und sprechen gelegentlich sichtbare Mitspieler im Umkreis von 12 m an. Wähle die Figur und **Ansprechen**. Du kannst im Weltchat auch direkt `@Merle Bach Woher kommst du?` schreiben. Ersetze den Namen durch den vollständigen Figurennamen. Ein führendes `@` ist für KI-Gespräche reserviert. Deine Frage und die Antwort sieht nur dein Client. Bleib bis zur Antwort in der Nähe. Kämpfe, Arbeit und Gruppenreisen können das Gespräch unterbrechen.

**Ausrüstung.** Die Figur prüft tragbare Beute, besetzt Ausrüstungsplätze und wählt ihre Waffe nach Entfernung, Fertigkeit, Vorlieben, Mana und Ausdauer. Sie prüft auch Pfeile, Kräuter und Verschleiß. Fehlende Zutaten sammelt sie oder kauft sie bei einem nahen Markt, wenn Gold und Angebot reichen. Sie stellt unter anderem Waffen, Rüstung, Pfeile und Heiltränke her und bezahlt Reparaturen am Markt. Im Gefolge bleibt sie bei der Gruppe und verarbeitet vorhandene Vorräte.

**Tod und Wiederbelebung.** Nach etwa 4,5 Sekunden entscheidet die KI. Die KI wägt Gepäckwert und Rückweg gegen die Bergungsgebühr und die zusätzliche Erholungszeit ab. Während des Anfängerschutzes behält sie ihr Gepäck kostenlos. Bei PvP, Champions, Weltbossen, Ereignisgegnern, einem weiten Rückweg oder wertvoller Ausrüstung geht sie mit ihrem Besitz kein Risiko ein. Unter **Welt verwalten → KI-Abenteurer → Aktualisieren** siehst du die letzte Niederlage, ihre Entscheidung und die Folgen.

Bei einem gewöhnlichen Gegner und höchstens 100 m Luftlinie vom Wiederbelebungsort entfernt kann sie leicht ersetzbare Gegenstände zurücklassen. Der geschätzte Gepäckwert darf höchstens 120 Gold betragen. Bei laufender Erholung lohnt sich der Rückweg seltener. Ein leerer KI-Rucksack hinterlässt keinen Beutel.

**Bergung.** Die Figur geht zum eigenen Beutel, nimmt ihn in Reichweite auf und legt nutzbare Ausrüstung wieder an. Sie wartet bei sichtbaren feindlichen Monstern am Beutel auf eine Gelegenheit oder Hilfe. Fällt sie auf der Suche noch einmal, wartet sie mindestens eine Minute und wagt den nächsten Versuch nur mit einem nahen Teammitglied. Verbündete können den Beutel wie üblich sichern und zurückgeben. Andere dürfen ihn plündern. Nach zehn Minuten verfällt ein liegengelassener Beutel. Die Suche übersteht einen Neustart, die Frist läuft dabei weiter.

**Erfahrung.** Die KI speichert bis zu sechs Niederlagen. Allein meidet sie die Gegnerart und gefährliche Ziele in der Nähe des Todesorts für fünf Minuten. Bei einer erneuten Niederlage derselben Art oder am selben Ort innerhalb der Vorsichtszeit verlängert sich diese auf 15 Minuten. Die Figur verteidigt sich weiterhin.

**Weltbosse.** Eine reine KI-Gruppe plant einen Angriff erst mit mindestens vier kampfbereiten Figuren, einer Front und Heilung. Nach einer Niederlage meiden die Betroffenen dieselbe Erscheinung auch über den Neustart hinweg. Bei der nächsten Begegnung mit dieser Bossart wollen sie eine stärkere Gruppe oder einen fünften Kämpfer. Ein eigener erfolgreicher Beitrag zum Sieg baut die Vorsicht wieder ab. In einer gemischten Gruppe entscheidest du über den Angriff. „Kommt zum Weltboss!“ ist eine bewusste neue Bitte. Du kannst weiterhin allein kämpfen.

**Warnen statt mitkämpfen.** Im Regionschat hören dich anwesende KI-Figuren im selben Bereich bis 40 m. Schreibe „Greift Graurücken nicht an!“ oder „Lasst Graurücken in Ruhe!“. Ohne Namen der Abenteurer gilt die Warnung allen erreichbaren KI-Figuren. Mit „Merle und Kuno, Graurücken ist zu stark!“ sprichst du zwei gezielt an. Eine Figur antwortet für die Gruppe. Sie brechen den Bossanlauf ab und versuchen, Abstand zu gewinnen. Laufende Angriffe, Betäubung und Hindernisse können die Flucht verzögern. Auch Team und Gilde verstehen die Warnung. In einer Gruppe mit menschlichen Spielern entscheidet das eigene Team. Die Warnung gilt für den aktuellen Auftritt während der Wachphase, bis eine neue Bossbitte angenommen wird. Die Erkennung unterstützt typische deutsche und englische Formulierungen.

**Daten beim Modelldienst.** Verwende nur erfundene Angaben. Für Entwürfe werden Name, Vorlage, Gesinnung, Stichworte und Fertigkeitsliste übermittelt. Für Ziele und Gespräche erhält das Modell die eigene Geschichte, Vorlieben, Ränge, Zustand, Ausrüstung, Inventar, Materialbedarf, Zauber, Auftragsfortschritt, Tätigkeit und Angaben zu Ort, Wetter, Team, nahen Figuren und Weltgefahren. Auch die letzte Niederlage, aktuell gemiedene Gefahren und eine laufende Bergung fließen ein. Der Name eines siegreichen Spielers bleibt dabei privat. Direkte Fragen und gegebenenfalls die letzte eigene Antwort der Figur an denselben Spieler gehen an das Gesprächsmodell. In der Gilde gelangen direkte Anreden am Anfang und in der Region namentliche Anreden auch am Satzende zum Gesprächsmodell. Bei erkannten Regionsrufen erhält es die strukturierte Absicht, das Ziel und die Situation der Figur. Im Team mit aktiven KI-Mitgliedern kann auch die aktuelle freie Nachricht ohne Anrede zusammen mit der Spielsituation an den externen Dialogdienst gehen. Das gilt auch für diktierten Text. Bei erkannten offenen Planungsfragen genügt das Spielanliegen mit der Situation. Gruppenrufe wie „Kommt zur Orkbande“ wertet der Spielserver selbst aus. Im Weltchat können nahe KI-Figuren eine Äußerung mithören. Der kurze Verlauf umfasst höchstens drei eigene Beiträge mit Antworten für bis zu 90 Sekunden. Private Gespräche bleiben von öffentlichen Beiträgen getrennt.

Die KI kann alle vier Minuten und beim Beginn einer Weltgefahr ein Ziel vorschlagen. Der Server akzeptiert nur eine bekannte Fertigkeit, Aufträge oder die Vorbereitung der Ausrüstung. Er prüft Kämpfe, Kosten und Belohnungen selbst. Pro Stunde stehen serverweit 60 Entwürfe, 180 Zielanfragen und 120 Gesprächsanfragen zur Verfügung. Bei einem Ausfall des Modells spielen die Figuren nach lokalen Regeln weiter und greifen auf kurze vorgegebene Sätze zurück.

### Einen weiteren Admin ernennen

Öffne als **Erster Admin** die **Figurenwahl → Welt verwalten → Konten**. Wähle neben dem Anmeldenamen **Zum Admin ernennen** und bestätige. Das gilt sofort für alle Figuren des Kontos, auch wenn die Person gerade abgemeldet ist. Falls das Konto gesperrt ist, gib es vorher frei. An derselben Stelle kannst du **Rolle entziehen** wählen.

### Figuren bearbeiten und teleportieren

Als Admin öffnest du in der Weltverwaltung **Figuren bearbeiten**. Im Spiel führt auch `/admin` direkt zum Figureneditor. Wähle die Figur oben aus. Der Editor zeigt auch abgemeldete Figuren. Unter **Fertigkeiten**, **Zauber**, **Gepäck**, **Aussehen** und **Tiere** findest du die einzelnen Werte und Aktionen. **Aktualisieren** liest den aktuellen Stand. Die Spielwelt läuft weiter. Bei Tod, Haft und auf Reisen ist die Bearbeitung gesperrt.

![Figurenverwaltung mit Testprofil in der Testwelt](docs/Figurenverwaltung.jpg)

**Maximales Leben ändern.** Mit `/wert Leben` setzt du den aktuellen Füllstand bis zur Obergrenze. Für dauerhaft 380 maximale Lebenspunkte gib zuerst `/wert Stärke 100` und dann `/heilen` ein. Auch bei Ausdauer und Mana bestimmen die Grundwerte die Obergrenze.

**Dauerhafter Beta-Start.** Wähle in der Figurenverwaltung unter **Figur** die richtige Figur, auch offline. Bestätige **Beta 50** oder **Beta 75**. Alternativ funktioniert im privaten Adminbefehl etwa `/für Ada von See /beta 50`. Ohne Namenszusatz gilt `/beta 75` für die eigene Figur. Die Vergabe bleibt nach Abmeldung, Tod und Neustart erhalten. Vergib sie außerhalb eines Kampfes und beende vorher ein temporäres Testprofil.

| Stufe | Zauber | Kampfkünste | Ausrüstung | Je Zutat und Kampfmittel | Pfeile | Je Heil-, Mond-, Ausdauertränke und Verbände |
|---|---:|---:|---|---:|---:|---:|
| Beta 50 | 23 | 46 | Selten | 50 | 200 | 10 |
| Beta 75 | 25 | 50 | Episch | 75 | 300 | 15 |

Alle Fertigkeiten und Grundwerte steigen mindestens auf den Zielrang. Die Figur lernt alle Zauber und Kampfkünste bis einschließlich dieses Rangs. Sie behält bessere Ausrüstung, höhere Werte und schon Gelerntes. Die Vorräte werden auf die angegebene Menge aufgefüllt. Der Schritt von 50 auf 75 ist möglich. Dieselbe oder eine niedrigere Stufe spendiert keinen Nachschub. Die Figur spielt mit normalen Kosten, Verschleiß und Fortschritt. Der Beta-Start vergibt keine Adminrechte und keine Bossmarken.

**Vorübergehend testen.** Wähle im Spiel bei deiner eigenen Figur **Rang 100 testen** oder gib `/test 100` ein. Möglich sind Ränge von 25 bis 100. Alle Grundwerte und Fertigkeiten erhalten diesen Rang, alle Sprüche werden gelernt und die drei Balken aufgefüllt. Die Rangliste verwendet weiter die ursprünglichen Fertigkeiten und Sprüche. Mit `/test aus`, bei Abmeldung, Verbindungsabbruch, Serverneustart, Rollenentzug oder Tod kehren die ursprünglichen Grundwerte, Übungsstände und Sprüche zurück. Übung und neu gelernte Zauber aus dem Test werden verworfen. Todesfolgen gelten für die ursprüngliche Figur.

**Kampf und Karte im Test.** Die Admin-Taste zeigt **Test ∞**. Zauber und Stabtechniken verbrauchen keine Zutaten, Spezialschüsse keine Pfeile und Nahkampfmanöver keine Waffenschärfe. Die passende Waffe, Fertigkeiten, Mana, Ausdauer und Abklingzeiten gelten weiter. Mit `/verbrauch an` spielst du mit normalen Kampfkosten, mit `/verbrauch aus` wieder ohne Materialkosten. Du kannst das auch im Adminfenster umstellen. Karte und Minikarte zeigen die ganze jeweilige Ebene. Während des Tests trägt der Server keine Entdeckungen in deine gespeicherte Karte ein. Nach dem Test erkundest du an deiner aktuellen Position normal weiter.

**Die Welt bleibt aktiv.** Inventar, Handel, Karma, Quests und andere Auswirkungen im Spiel bleiben bestehen. `/paket` ergänzt dauerhaft drei legendäre Waffen, Rüstung, Schild, Pfeile, Verbände und Zutaten. Mit `/ausrüsten Erstes Licht` wählst du den Stab, sofern du den nötigen Magierang hast. Nutze zum Ausprobieren am besten eine eigene Testfigur.

**Befehle im Chat.** Öffne als Admin **Chat → / Befehle** oder drücke **/**. Beim Schreiben erscheinen Vorschläge für Befehle, Gegenstände, Figuren und Ziele. Mit **←/→** am Eingabeende, **↑/↓** oder den Pfeilschaltflächen wählst du einen Vorschlag. Die Zahl zeigt deine Position in der Liste. Mit **Tab** oder einem Tipp auf einen Vorschlag übernimmst du ihn. Bei Runen genügt ein Leerzeichen vor der Güte. Nach `/item Glutrune` springst du mit **←** von der ersten zur letzten Güte und bestätigst mit **Tab**. Ergänze die Menge und sende mit **Enter**. Beispielhaft setzt `/item Glutrune Legendär 1` den Bestand dieser Rune auf genau eins. Auch kopierte Namen mit Mittelpunkt bleiben gültig. In Welt- und Gildenchat bleiben Eingaben mit führendem Schrägstrich privat, auch bei Tippfehlern. `/hilfe` zeigt die [Befehlsliste](HANDBUCH.md#adminbefehle). Ohne Ziel bearbeitest du die eigene aktive Figur. Mit `/für Ada von See /skill Magie 80` setzt du gezielt den Magierang von Ada von See, auch offline. Rangänderungen beginnen jeweils bei null Teilfortschritt. Reguläre Änderungen speichert der Server sofort und führt die letzten 100 Verwaltungseingriffe im internen Protokoll. Onlinefiguren erhalten bei Eingriffen an ihrer Figur einen Hinweis.

**Mehrere Befehle einfügen.** Kopiere bis zu 24 Zeilen in den Chat, jeweils einen Befehl pro Zeile mit höchstens 160 Zeichen. Prüfe die Vorschau und drücke einmal **Enter** oder tippe auf **↵**. Mit **Umschalt + Enter** fügst du eine Zeile ein. Leere Zeilen werden übersprungen. Text zwischen Befehlen blockiert die ganze Liste. Scheitert ein Befehl, bleiben vorherige Änderungen wirksam. Die fehlerhafte Zeile und alle folgenden stehen zur Korrektur wieder im Chat.

**Waldhütte mit Gilde, Bett und Ofen testen.** Nutze eine eigene Figur ohne Haus und Gilde. Die Mengen sind Zielbestände. Die Befehle können auch vorhandene Vorräte verringern. Kopiere den ganzen Block.

```text
/test 100
/item Bausatz 12
/item Holz 264
/item Eisenerz 161
/item Wächterkern 2
/item Mondsplitter 16
/wert Gold 1100
/item Sternkraut 10
/item Silbernessel 6
/tp -70 -47.7
```

Der letzte Befehl führt zu einem möglichen Bauplatz. Ist er belegt, gehe bis zur grünen Vorschau weiter. Wähle **H → Waldhütte → Haus errichten** und **Aufschließen & eintreten**. Baue unter **H → Einrichtung** ein Bett und einen Steinofen. Wähle im eigenen Haus **Gilde gründen → Gründen**, gib den Namen ein und wähle das Wappen. Bestätige mit **Gildenstein einbauen & gründen**. Haus, Möbel, Gilde und Inventar bleiben nach `/test aus` bestehen.

**Arenen besichtigen.** Als Admin öffnest du über **Teleport** oder `/tp arena 1` bis `/tp arena 4` eine leere Arena mit offenen Gittern. Die Reihenfolge ist Königshof, Frostfeste, Sonnengrube und Gebrochenes Siegel. `/tp arena aus` oder **Team → Besichtigung beenden** bringt dich zurück. Siehe [Gelände und Deckung](ARENA.md).

**Teleport.** Mit `/tp Dornhafen`, `/tp Feuer von Dornhafen`, `/tp Nele`, `/tp 245 81` oder `/tp @Ada von See` reist du selbst. Im Reiter **Teleport** stehen Orte, Ziele und aktuell anwesende Figuren. Dungeonziele führen zum Eingang. Gebäude und Bäume werden bei der Landung berücksichtigt. Für private Häuser gelten weiter die Zutrittsrechte. Zum Wasserfall bei Falkenfels führt im Chat `/tp -255 13`. Im Koordinatenfeld reichen `-255 13` oder `-255 / 13`. Auch das typografische Minus (−), mehrere Leerzeichen, Dezimalpunkt und Dezimalkomma funktionieren.

### Bauernhöfe und Ernte

Die goldenen Punkte auf der Karte markieren sechs Höfe. Lindenacker liegt bei **79 / −17** östlich von Lichtfurt. Auf dem Hof findest du eine Scheune, einen Acker und eine Weide mit einem offenen Tor.

| Hof | X | Z | Bauer |
| --- | ---: | ---: | --- |
| Lindenacker | 79 | −17 | Jost |
| Sonnenhof | −84 | 164 | Jakob |
| Möwenhof | 168 | 110 | Ole |
| Rotweide | −272 | −9 | Konrad |
| Distelgrund | −55 | −93 | Emil |
| Goldhalm | 76 | 157 | Tamme |

Admins können zum Beispiel mit `/tp Hof Lindenacker` in den Hof reisen. `/tp Sonnenhof` führt weiter zum alten Ereignisziel.

* **Ernte**. Steig ab und benutze zweimal nacheinander dasselbe Feldstück. Dafür gibt es **E**, die Aktionstaste oder **Alle Aktionen → Getreide ernten**. Jeder Griff kostet 4 Ausdauer. Der zweite bringt je nach Kräuterkunde 2 bis 4 Getreide und kostet **12 Karma**. Nach 15 Minuten ist das Stück wieder reif.
* **Weide**. Wähle eine Kuh oder ein Schwein gezielt an und bestätige mit einem zweiten Klick, einem zweiten Tippen oder der Angriffstaste. Eine Kuh bringt 3 Rohfleisch und kostet **24 Karma**, ein Schwein bringt 2 Rohfleisch und kostet **18 Karma**. Tiere kehren nach 10 Minuten zurück. Ohne Zielwahl treffen normale Angriffe und Flächenschaden das Vieh nicht.
* **Kochen**. Am brennenden Lagerfeuer oder Hausofen werden 2 Getreide zu Landbrot, 1 Rohfleisch und 1 Sternkraut zu Braten. Beide Gerichte füllen die Ausdauer und heilen 18 bzw. 24 Leben zuzüglich Kochbonus.
* **Erwischt**. Der Bauer bemerkt eine Ernte oder einen Treffer aus bis zu 16 m, wenn er freie Sicht hat. Er hat 1.000 Leben und verfolgt dich im Umkreis des Hofs. Bei einer Niederlage kommst du wie bei der Wache in Haft, behältst dein Gepäck und kannst warten oder dich freikaufen. Den Bauern zu töten kostet 45 Karma. Er kehrt nach 3 Minuten zurück. Den Rufverlust gibt es auch ohne Zeugen. Erfolgreicher Taschendiebstahl kostet ebenfalls 12 Karma.

## Weltereignisse verwalten

Unter **Weltverwaltung → Weltereignisse & Weltbosse** können Admins ein Weltereignis starten und ein aktives Ereignis beenden. Im Abschnitt **Weltbosse** wählst du einen der acht Bosse und bestätigst den Ruf. Der Boss erscheint für bis zu 45 Minuten in einem geeigneten Revier. Ein Weltereignis darf gleichzeitig laufen. Ist bereits ein Boss unterwegs, siehst du seinen Namen, Lebenspunkte, Koordinaten und Restzeit. Die üblichen Beute- und PvP-Regeln gelten. Bei aktivem PvP bleibt Grimmfaust umkämpft.

**Automatik pausieren** verhindert weitere Zufallsstarts und lässt das laufende Ereignis ausspielen. Manuelle Starts bleiben möglich. Mit **Aktualisieren** rufst du den aktuellen Stand ab.

### Spawnpunkte bearbeiten

1. Gehe zu **Welt verwalten → Spawnpunkte bearbeiten** und wähle Oberfläche, Aschengruft oder Eisenschlund.
2. Wähle einen bestehenden Punkt in der Liste oder **Neu**. Setze seine Position per Kartenklick oder gib X und Z ein. Die Dungeonkarte verwendet eigene Koordinaten. Ein Klick in die Karte übernimmt sie automatisch.
3. Wähle Art, Anzahl von 1 bis 8 und Wartezeit von 5 bis 3600 Sekunden. Speichern ersetzt die zugehörigen Kreaturen sofort. **Löschen** entfernt nach Bestätigung den Punkt und seine Kreaturen. Die Änderungen bleiben nach einem Neustart erhalten.
4. Für Gegner sind Schutzgebiete gesperrt. Der Server prüft auch Mauern, Wasser, Hindernisse, Portale und die Obergrenze von 1200 Kreaturen. Hat ein anderer Admin denselben Punkt bearbeitet, öffne den Editor erneut, bevor du weiterarbeitest.
