# Eichenwacht · Funktionsstand

**Version 0.20.1 vom 17. Dezember 2026** · [Einstieg und Verwaltung](README.md) · [Alle Fertigkeiten und Spielwerte](HANDBUCH.md)

## Projekt und Mitarbeit

[GitHub](https://github.com/lweberru/eisenwacht) · [Beiträge einreichen](CONTRIBUTING.md) · [Nichtkommerzielle Lizenz](LICENSE.md) · [Drittbestandteile](THIRD_PARTY.md)

## Verfügbar und spielbar

| Bereich | Umgesetzt | Wo zu finden |
| --- | --- | --- |
| Browser und Server | 3D mit Zoom, Vollbild, Drehung und Neigung der Kamera, dynamischer Auflösung, sparsamer Grafikoption, flüssiger Bewegung ohne Raster, serverseitiger Simulation und Speicherung | WASD, Maus, O |
| Landschaft und Licht | Neun Varianten von Bäumen mit bewegten Zweigen und Blattwerk, Stauden, differenzierte Holz- und Steinoberflächen, wärmere Sonne, weiche Bodenschatten in beiden Grafikstufen und animiertes Wasser mit tageszeitabhängiger Helligkeit | O → Grafik |
| Orte und Figuren | Gewölbte Ziegel, beleuchtete Fenster, Blumentröge, Schlossportal und Brunnen. Abgerundete Gesichter, geschwungene Haarsträhnen, bestickte Kleidung, bewegte Umhänge, geschwungener Langbogen und aktualisierte Miniaturen im Bestiarium | Lichtfurt, Goldhain, Figurenerstellung |
| Grafikvergleich | Fünf Szenen aus der Spielwelt und zwei Nahaufnahmen von Figuren und Kreaturen. Mit Schieberegler, Touch und Tastatur vor und nach dem Update vergleichen. Die Bilder werden nur auf der Vergleichsseite geladen. | [Vergleich](client/vergleich.html) |
| Freie Sicht | Außenkamera von 3° bis 80°, Horizont, Dunst und Ansicht auf Augenhöhe mit freier Blickrichtung. Die eigene Figur bleibt in der Außenansicht vor Hindernissen sichtbar. Verdeckende Baumkronen blenden aus. | Auge, F4, O → Kamera |
| Ich-Perspektive | Bewegliche Hände mit Handschuhen, Ärmeln, Waffen und Schild. Eigene Haltungen für alle 32 Waffenangriffe, gespannte Bogensehne, Licht und Gesten beim Zaubern, Schwimmbewegungen. Zeitlupe und Wechsel der Perspektive in der Vorschau. | Auge, F4, /angriffe.html?blick=ich |
| Vollbild am Tablet | Zweifingergeste zum Spielzoom, Rückweg aus bereits vergrößerter Browseransicht, Wischschutz auf Spielwelt und Steuerknüppel, dauerhafte Rückkehrtaste nach unerwartetem Ausstieg und Start über den Home-Bildschirm als Web-App | Vollbildsymbol, Safari → Teilen |
| Touchbedienung | Gehen und Sprinten mit dem Steuerknüppel. Fingertipps starten keinen Lauf, auch bei entfernten Zielen. Mausklicks können weiterhin Laufziele setzen. Waagerechtes Wischen dreht Sicht und Laufrichtung, senkrechtes Wischen neigt die Kamera. Die Minikarte folgt der Ansicht, die Weltkarte bleibt nach Norden ausgerichtet. Tippen, langes Drücken, Zielwechsel und Stopp. Eine Achse je Wischbewegung, zwei Finger nur zum Zoomen | [Tablet](README.md#auf-dem-tablet-spielen) |
| Aktionsmenü | 21 beschriftete Felder mit Symbolen für alle elf Tastaturfenster, Weltchat und neun direkte Aktionen. Bleibt unabhängig von den acht Schnellplätzen nutzbar. | Touch → Aktionen neben Ziel und Stopp |
| Figurenauswahl | Figuren und sichtbare Namen antippen, direkte Einladung bis 18 m, Gründung bei erster gültiger Einladung, 45 Sekunden zum Antworten. Heilung und Gepäckrückgabe bei Teammitgliedern. Angriff und Diebstahl in eigener PvP-Auswahl. | Name oder Figur, Team → In der Nähe |
| Aktionen im Laufen | Mit Steuerknüppel oder Bewegungstasten weiterlaufen, angreifen, Zauber wirken, ein Teammitglied auswählen und Karte oder Menüs öffnen. Die Weltkarte lässt den Steuerknüppel und die Angriffstasten frei. | Zweiter Finger oder Tastatur, M |
| Teams | Bis zu fünf Figuren einschließlich Leitung, Einladung, Leitungswechsel, gemeinsame Siegel, Schutz vor Angriff und Diebstahl im Team, Lebensbalken, gezielte Heilung, automatische Goldteilung, versiegelte Bergung und Rückgabe von Teamgepäck | Team, 9, Kreuz am Lebensbalken |
| Rangliste | Alle Figuren, Karma, Online-Status, geteilte Plätze, Aufschlüsselung nach Fertigkeiten, aktiver Ausrüstung und bekannten Sprüchen | F2, Team, Porträt |
| Rasten | Im Dorf sofort, in der Wildnis nach wetterabhängigem Feuermachen. Ohne Rast bleibt eine getrennte Figur außerhalb der Dörfer in der Welt. | O, K |
| Todeswahl | Gepäck zehn Minuten fallen lassen oder je 5 % der drei höchsten Fertigkeiten verlieren. Vorschau und gespeicherte Entscheidung bis zur Wiederkehr | Fenster beim Tod |
| Ressourcen | Bäume kippen in Schlagrichtung, Stümpfe bleiben bis zum Nachwachsen. Gespeicherte Fristen für Bäume, Erz, Kräuter und Truhen | 4, 5, E |
| Sprachausgabe | Standardmäßig aktiv für NPCs und eigene Texte. Feste deutsche Serverstimmen für 19 Rollen, Erzähler und Tresen. MP3-Cache, Tempo und Wiederholung. Vorlesen am Hof, im freien Gespräch, bei Aufträgen, beim Öffnen des aktuellen Hauptziels und am Tresen. Frühere Kapitel und Gesprächszeilen erneut anhören | [Sprachausgabe](README.md#sprachausgabe), Porträt, O |
| Konten | Registrieren, Anmelden, Abmelden, bis zu sechs getrennte Figuren je Konto, fünf Akzentfarben, Figurenwechsel, Umbenennen, Übernahme alter Browserfiguren | Start, O |
| Karma | Start bei +10. Persönliche Rückgabe von Teamgepäck, Aufgaben, erfolgreiche Ereignisse und stärkere Gegner verbessern den Ruf. PvP-Tötung bei positivem Karma des Opfers kostet 100 Punkte. Unter null sind Figur, Name und Kartenmarkierung für andere rot. | [Karma und Stadtwachen](README.md#karma-und-stadtwachen), F2 |
| Stadtwachen | Acht Patrouillen in sieben Orten. Wachen verfolgen Geächtete und kehren drei Minuten nach ihrem Tod zurück. In allen Orten bleiben alle Figuren vor PvP und Diebstahl geschützt, auch über die Ortsgrenze und bei unbesetztem Posten. | Siedlungen |
| Haft | Festnahme ohne Tod und Verlust. Drei Minuten einschließlich Offlinezeit oder 60 Gold. Anschließend zwei Minuten Schutz vor Wachen. Haft und Rückkehrzeiten überdauern Neustarts. | Kerker, Freikaufen |
| Tarnzauber | Unsichtbarkeit für zwölf Sekunden gegenüber Spielern, Wachen und Monstern. Verkleidung täuscht Wachen und Mitspieler 90 Sekunden lang, auch in der Rangliste. | Alrik, B, 0 |
| Gemeinsames Spiel | Echtzeitbewegung, Weltchat, gemeinsame Ressourcen, Handel und Monster, gegenseitige Heilung, Schutzgebiete, optionales PvP, Diebstahl und Kopfgeld | Enter, E, T, B |
| Weltereignisse | Bis zu 20 Minuten. Stärkere Wellen mit Rüstungsdurchdringung, Gegenangriffen auf Fernkämpfer und Gruppenempfehlungen. Hofangriff und Brandstifter mit drei Wellen, vier Straßenpatrouillen mit zwei Wellen und Sternenregen. Serverweite Ankündigung mit Signal, Beitrittsmeldung, Minutenwarnung, Ausgang, Kartenmarkern, gemeinsamer Fortschrittsanzeige und automatischer Belohnung. | [Ereignisse](README.md#weltereignisse), M, E |
| Verteidigung | Sonnenhof reparieren, Waldbrände löschen, Sieg und Niederlage. Unterstützer erhalten den Abschlussbonus auch für wirksame Heilung in der Nähe beteiligter Kämpfer, Reparatur und Löschen. | M, E, B |
| Gegnerverhalten | Lokaler Alarm, Zielwahl, Ausweichen und Abstand im Fernkampf. Die KI kann für jede Welle am Hof und im Hain Sturmangriff, Zange oder Jagd wählen. Der Server übernimmt bei Ausfällen. | [Weltereignisse](README.md#weltereignisse) |
| Freie Angriffe | Standardangriffe, 24 Manöver und offensive Sprüche auch ohne Gegner mit Verbrauch und Abklingzeit. Trefferchance durch Geschick und Rang. Bei Fehlschlag keine Schadens- oder Kontrolleffekte. | I, B, Angriffsfeld |
| Kampfbewegungen | Waffenspezifische Haltungen und Bewegungen, Drehung beim Wirbel, Ausholen, Ausfallschritt, Bogenspannen und Zaubergesten. Gemeinsame Anzeige für umstehende Spieler. Drehbare Vorschau mit Zeitlupe auf dem Spielserver. | /angriffe.html |
| Kampfstatus | Warnung, Sperre für Lager und Schlaf bis zwölf Sekunden nach der Gefahr. Sechs regionale Kampfstücke, Wechsel während langer Kämpfe. | O |
| Feuer und Eis | Fünf Sprüche sowie das Stabmanöver Eisblüte wirken auf Gelände und bei Treffern. Bäume brennen abhängig vom Wetter und wachsen nach. Löschbare Brände, vorübergehend begehbares und schmelzbares Eis für alle Figuren | B → Gelände, im Stand Umschalt + Zaubertaste, E |
| Rollen | Einmalige Einrichtung genau eines ersten Admins. Nur dieses Konto kann weitere Admins ernennen und abberufen. Die Rechte gelten auf Kontoebene. | Figurenwahl |
| Verwaltung | Konten und Onlinefiguren, Trennen, Sperren, Freigeben, Weltmeldung, Ereignis starten und beenden, Automatik pausieren, PvP, Ertrag, Registrierung, Wetter, manuelle Sicherung und interne Liste der letzten 100 Verwaltungsänderungen | Welt verwalten |
| Weltgestaltung | Standardpunkte und eigene Spawnpunkte anlegen, bewegen, ändern und löschen. Auswahl von Kreatur, Anzahl und Wartezeit. Änderungen wirken sofort und werden gesichert. | Spawnpunkte bearbeiten |
| Oberfläche | 1.080 × 1.080 m, sieben geschützte Orte vom Dorf bis zur Königsstadt, elf Brücken, fünf Ruinenorte, Reiserunen und Truhen | M, E |
| Landschaft | 29 geschwungene Wege, zwölf Felsketten, Seen, Flussbiegungen, Küstenbuchten, Moor, schneebedeckte Nadelbäume, Kopfweiden, Getreidefelder und regionale Baumgruppen | M, Minikarte und Spawn-Editor |
| Schwimmen | Automatischer Wechsel in Flüssen, Seen und im Meer, eigener Brustschwimmstil, Wassertreten, Spritzer, Wellen und Geräusche. Training alle vier Meter, mehr Tempo und geringerer Ausdauerverbrauch. | Bewegung, K |
| Neue Viertel | Elf Viertel, zwei zusätzliche Dörfer und 62 begehbare Geschäfte, Poststellen, Hafenämter und Wirtshäuser. Eigene Sortimente, Ankauf, Reparaturen, Eintopf und Übernachtung | E, Eintreten, Tresen |
| Reisen | Neun Kutschlinien und drei Schiffsverbindungen jeweils in beiden Richtungen. Vier geschützte Häfen, versetzte Fahrpläne, bezahlter Einstieg, animierte Fahrt und Wiederaufnahme nach Verbindungsabbruch | Poststation, Hafenamt |
| Wegweiser und Fundorte | 29 Schilder mit Weglänge und Abzweigung. Wegführung auf der Karte, 14 Geschichten mit einmalig je 12 Gold pro Figur | E, Lesen, M |
| Reviere | Weniger Oberflächengegner, nach Lebensraum gruppiert. Gewöhnliche Wildnisgruppen kehren nach 180 bis 360 Sekunden zurück und meiden die Straße. Angekündigte Überfälle bleiben möglich | Wald, Küste, Moor, Steppe, Obstwiesen, Schneefelder |
| Orientierung und Fischfang | Größere Karte mit Zielkoordinaten, zwei Mühlen, Leuchttürme, Steinbögen, Seerosen und ein begehbarer Angelsteg in Dornhafen. Angeln am Fluss, an Seen und am Meer | M, 6 oder E |
| Angeln | Angelrute in beiden Perspektiven, Pose, Wartezeit, Biss mit Ton und goldenem Zeitring. Rang verkürzt die Wartezeit, verlängert das Zeitfenster und erhöht den Ertrag. Abbruch bei Kampf und Ortswechsel. | Auswerfen und Einholen, 6, E |
| Kräuterkunde | Alle zehn Kräuter in zwei Schritten prüfen und pflücken. Kräuterkunde erhöht die Erfolgschance von 60 auf 100 % und die Menge. Verwechslungen trainieren ebenfalls, bringen aber keine Ware oder Auftragsfortschritte. | Blumentaste, E |
| Dungeons | Aschengruft und Eisenschlund mit zwei bzw. drei verzweigten Ebenen, steigender Gefahr, Siegeln, Druckplatten, Bossangriffen mit Vorwarnung, Kronenschätzen und Aufstiegen | Portale bei 0 / 30 und −64 / −236 |
| Gefahr und Lager | Vier Gefahrenstufen, schwächere Gegner rund um Lichtfurt, Städte mit PvP-Schutz. Drei Orklager mit Wachturm, Hütten, Palisaden, Truhe, Häuptling und Wachen. | [Standorte](README.md#gefahrenstufen-und-orklager) |
| Erkundung und Licht | Gemeinsamer Erkundungsstand für Weltkarte und Minikarte. Server und Browser speichern ihn getrennt pro Figur und Ebene. Bei überlasteter Verbindung wiederholt der Server die Übertragung. Nahansicht, Wegbeschreibung zu den Portalen, Tag und Nacht, Fackel mit Restzeit | M, L, I |
| Bestiarium | 31 Arten mit Bildern, Lebensräumen, Schadenswerten und Futter. 16 neue Arten mit eigenen Lauten, Bewegungen und regionalen Gruppen, darunter vier Arten in Dungeons. | H → Bestiarium |
| Monster | Orkkrieger, Orkhäuptling, Glutspinne, Knochenknecht, Nebelgeist, Frostflatterer, Eisengolem und Kronenwächter mit unterschiedlich starken Angriffen, Bewegungen und Stimmen. Zusätzlich Fuchs, Wolf und Lindwurm. | Wildnis, Dungeons und Editor |
| Charakterentwicklung | 45 klassenlose Fertigkeiten mit konkreten Übungen und Vorteilen, vier Grundwerte bis 100 mit Tempo, Geschick, Intelligenz und Stärke, aktive Fertigkeiten, 100.000 Übungen je Wert mit 5.500 für den letzten Rang, einmalige Umrechnung älterer Figuren, Zehntel in der Anzeige und der Rangliste, Abbau nach acht wachen Stunden ohne Übung, sichtbarer Fortschritt | K |
| Kampf | Nahkampf mit Klinge, Rapier, Streitaxt, Streitkolben und Fäusten, Fernkampf mit Bogen und Armbrust, Magie mit Zauberstab, sichtbarer Waffenwechsel für Mitspieler, Rüstung, Schild, Verbände, Tränke, Tod und zeitlich begrenzte Beute | I, 1, 8 |
| Schnelltasten | Acht pro Figur speicherbare Plätze für Aktionen, Waffen und gelernte Sprüche. Belegung per Maus und Touch, Standard wiederherstellbar | 0 oder I, B, O |
| Ausrüstung | Je fünf Güten für sieben Waffen, Rüstung und Schild. Waffen erfordern Rang 0/10/25/45/70. Höhere Güten nur durch Herstellung, Beute und Spielerhandel. Legendäre Stücke nur als Bossbeute oder aus Spielerbesitz | I, C |
| Magie | 16 Zauber mit eigenen Abklingzeiten, 3D-Effekten, Rangprüfung, Flächenschaden, Kettenblitz und Lebensentzug. Zaubermeister Alrik in Lichtfurt mit sieben Goldlektionen und sieben Schriftrollenlektionen | B, E |
| Kräuter und Alchemie | Zehn Pflanzenarten mit eigenen Farben und regionalen Fundorten, acht Tränke, fünf zeitlich begrenzte Effekte und Verbrauchsanzeige | E, C, I |
| Königreich | Falkenfels, Lichtfurt, Frostwacht, Dornhafen und Goldhain mit unterschiedlichen Ortsgrößen und Plätzen. Schloss Abendrot mit begehbarem Kronensaal, König Aldren, Hofarchivarin Siva und Hauptmann Ruen | Goldhain −140 / 194, E |
| Hauptgeschichte | Die achte Glocke mit 54 Kapiteln, zwei Wegen ab Weidenbrück, 7 regionalen Jagden, 5 Dungeonprüfungen, 2 Rätseln und 2 Enden mit Titel und Kronenornat. Startauftrag mit Freifahrt und goldener Wegmarke. Eigenständiger Fortschritt je Figur | J, E |
| Erscheinungsbild | Geschlecht, vier Völker, Haut und Haare, Frisuren und Akzentfarben. 3D-Vorschau und Porträts, drei Schneidereien, acht Outfits inklusive Starthemd und Abschlussbelohnung | Neue Figur, I, O |
| Waffenangriffe | 24 Manöver für acht Waffenarten ab Rang 0, 10 und 25. Standardangriff und drei Spezialtasten im Viertelkreis. Schwungspuren, Fächer, Durchschüsse, Druckwellen, Klang, Schadenszahlen, Kosten und gesonderte PvP-Werte | Rechts unten, Leertaste, Komma, Punkt, Minus |
| Verbrauch | Standard nur 5 Ausdauer oder Mana. Pro Spezialschuss ein Pfeil, je Stabtechnik ein Sternkraut. Buchzauber setzen einen Stab voraus und kosten je eine Einheit ihrer Zutaten. Nahkampfwaffen haben 60 Punkte Schärfe. Reparatur in der Schmiede oder am Marktstand. | I, B, E |
| Aktionen in der Nähe | Die große Taste zeigt außerhalb des Kampfes passende Symbole für Gespräche, Teamaktionen, Handel, Beutel, Übergabe, Arbeiten und weitere Objekte. Beschriftete Werkzeuge und Bodenmarkierung für Rohstoffe. Im Kampf bleibt der Angriff verfügbar. | Rechts unten, E |
| Holz und Erz | 5, 4, 3 oder 2 Hiebe je nach Rang. Axt und Spitzhacke in beiden Ansichten, Zähler pro Figur und Quelle, ansteigender Grund- und Zufallsertrag, Übung beim Abschluss | 4, 5, E |
| Beute | Monsterbeute auch aus der Ferne direkt in den Rucksack. Gold wird mit nahen aktiven Teammitgliedern geteilt. Spielerbeutel und Ereigniskristalle bleiben manuell. Geborgenes Teamgepäck ist getrennt gespeichert. Übergabe bis 3 m, automatische Rückgabe nach zehn Minuten oder bei Teamtrennung. | Große Aktionstaste, 9 |
| Gruppenmagie | Chor des Lebens heilt verletzte Teammitglieder, Sternenwall schützt für zwölf Sekunden. Sichtkontakt bis 18 m, kein erneutes Auftragen eines aktiven Walls | B bei Alrik, 0 |
| Champions und Weltbosse | Bis zu drei Champions und ein seltener Weltboss mit Weltmeldung und Anwesenheitsprüfung für zwei Teammitglieder. Größere Modelle mit eigener Färbung, Beute, Warnkreise, Feuer, Frost, Brüllen, Erschütterungen und zweite Bossphase | Wildnis, M |
| Eigenheime | Drei ausbaubare Größen, private Innenräume, Schlüssel für bis zu 20 Gäste, ein bis fünf Betten, reservierter Schlafplatz, Ofen zum Kochen, Möbel, Verfall und Reparatur | H am Bauplatz und im Haus |
| Handwerk und Wirtschaft | 51 Rezepte, fünf Marktstände, An- und Verkauf, Spielerangebote, Hausläden, Lager und Hausbau mit farbiger Platzvorschau und Gründen für blockierte Plätze | C, H, E |
| Reiten | Drei seltene Pferdearten mit eigenen Plätzen und Anforderungen für Zähmung, Futter und Reitpraxis. Fährtenlesen, Galopp, automatisches Absteigen und Pferdetaste mit 1,2 Sekunden Auf- oder Absteigen. Kämpfen im Sattel und Sammeln zu Fuß | Pferdetaste, 7, H, K, V |
| Tierzähmung | Gültige Versuche üben auch bei vollem Stall und bei Misserfolg. Art und Fertigkeit bestimmen die Chance. Flucht oder kurzzeitiger Angriff außerhalb der Schutzzonen. Nach Erfolg 20 Sekunden für die Entscheidung über die Aufnahme | Pfote, 7, Aktionen, Bestiarium |
| Tiere | Sieben Arten von Begleitern, Stall für sechs Tiere je Figur, aktiver Kampfgefährte, Füttern, Freilassen und Zucht | 7, H, K |
| Klang und Wetter | Eigenes Musikthema, Schritte auf verschiedenen Böden, Wind, Wasser, Regen, Donner, Magie, Kampf, Handwerk und räumlich abgeschwächte Kreaturenlaute. Drei Lautstärkeregler, Tonprobe auf der Startseite, erneute Freigabe nach Unterbrechungen, manueller Neustart und Standardpegel. | Startseite, O → Lautstärke |
| Gespräche | 19 KI-Rollen rund um den Fährbund mit persönlichen Erinnerungen, Beziehungen und eigener Sprechweise. Wetter, laufendes Ereignis und Spielfortschritt fließen ein. Alle 19 reagieren mit Gesten und begrüßen nahe Figuren persönlich mit Sprechblase und optionaler Stimme. Hinweise zu Aufträgen und Belohnungen. Sechs Runden je Figur und Person mit Löschfunktion. | [Mit … reden](README.md#gespräche-am-stadtplatz-und-am-markt) |
| Aufträge | Elf umhergehende Auftraggeber in fünf Orten, darunter Tilda, Arvo, Senn, Lene und Kuno. Gespräch, Annahme, Sammeln, Angeln, Handwerk, optionale Erkundung, Rückkehr zur selben Person und Abgabe gegen Gold und Gegenstand. Fortschritt und Abschlusszahl pro Figur. | E, J, M, [Handbuch](HANDBUCH.md#aufträge-unter-j) |
| Auftragsreihen | Zwei Geschichten mit je vier Kapiteln, dauerhaft gespeicherter Wegentscheidung und wechselnden Kontaktpersonen. Schwimmstrecke, Erkundung, Lieferungen, Einzelaufträge, Dungeonziele, optionale Kampfauszahlung und Belohnungen je Kapitel. | E bei Mira oder Jorik, J → Auftragsreihen, M |
| KI-Aufträge | OpenAI-kompatibler Modellzugang auf dem Server. Auswahl aus überprüfbaren Aufgaben, deutsche Texte, Zeitlimit, Anfragelimit und lokale Ersatzaufträge. | Kennzeichnung KI oder Lokal im Auftragsbuch |
| HTTPS | Nginx mit HTTPS und WSS für eine eigene Domain und die öffentliche IP mit getrennten Zertifikaten, HTTP-Weiterleitung, Let’s-Encrypt-Zertifikat und automatischer Erneuerung über systemd. Der Spielprozess ist nur lokal erreichbar. | [HTTPS-Betrieb](infra/README.md#https-und-zertifikat) |
| STACKIT | OpenTofu verwaltet VM, Netz, IP, Firewall, Modelltoken, Installation, Dienststart und optionale Weiterleitung. Der Dienst ist für den automatischen Start eingerichtet. | [Betriebsanleitung](infra/README.md) |
| Speicherung | Automatisches Speichern alle fünf Sekunden, Speicherung beim Serverstopp, manuelle Sicherung und Übernahme früherer Spielstände | Datenordner |

## Teilweise umgesetzt und bekannte Grenzen

| Bereich | Grenze |
| --- | --- |
| Grafik | Stilisierte 3D-Modelle. Blattgruppen verwenden gebogene Flächen mit ausgeschnittenen Blättern. Manche Tiere, Bauwerke und Ausrüstungsstücke haben weiterhin markante Kanten. Im sparsamen Modus entfallen gerichtete Schatten. Die Bewegung des Wassers ist ein visueller Effekt. |
| iPad | Systemgesten am Rand können das native Vollbild beenden. Der Wiedereinstieg im Browser erfordert einen Fingertipp. Alternativ lässt sich Eichenwacht als Web-App vom Home-Bildschirm starten. |
| Anmeldung | Neue Anmeldung nach Verbindungsabbruch. Übernahme alter Figuren benötigt den bisherigen Browser-Schlüssel. Kontoname und Passwort lassen sich im Spiel noch nicht ändern. |
| Internetbetrieb | Die Domain braucht einen passenden DNS-Eintrag. Bei der alten HTTP-Adresse ist der erste Aufruf bis zur Umleitung unverschlüsselt. Bei direktem lokalem Start bleibt TLS optional. |
| Weltgestaltung | Der Admin-Editor bearbeitet Kreaturengruppen. Räume, Gelände, Häuser der Städte, Portale und Rohstoffvorkommen sind in den Weltdaten definiert. |
| Gelände | Brände springen nicht selbst auf andere Bäume oder Häuser über. Eis trägt Figuren, eignet sich aber nicht zum Bauen oder Lagern. Die Bewegungsebene bleibt eben. Die Gebirgszüge sind dreidimensionale Hindernisse mit Pässen. Das kleine Fischerboot am Steg bleibt dort. Der Küstensegler fährt nach Fahrplan. |
| Linienverkehr | Fahrten sind an den Fahrplan gebunden. Es gibt keine freie Steuerung, Sitzplatzwahl oder Zwischenstopps. Durchreisende sehen die Fahrzeuge der Mitspieler. Leerfahrten ohne Fahrgäste werden nicht simuliert. |
| Ortsleben | Wohnhäuser der Stadtviertel bleiben Kulisse. Der Verkauf am Tresen hat feste Dialoge und Waren. Die freien KI-Gespräche und Nebenaufträge bleiben bei den bisherigen 19 Rollen. |
| Erkundung | Die Städte teilen sich einige Modelle. Dungeons sind von allen Spielern gemeinsam genutzte Orte mit fünf getrennt gespeicherten Karten. Die genaue Erkundung beginnt mit Version 0.9. Ältere Spielstände enthalten keine vollständigen Laufwege. |
| Weltereignisse | Eine reguläre Begegnung gleichzeitig, dazu seltene Champions und ein Weltboss. Feste Gruppengrößen je Welle. Die KI bestimmt höchstens die Taktik der Gruppe. Es gibt keine freie Planung einzelner Monster oder dauerhafte Schäden an der Scheune. |
| Eigenheime | Feste Stellplätze für Möbel. Der Schlüssel ist ein Recht der Figur. Bestehende Häuser samt Lager aus Versionen vor 0.12.0 werden einmalig entfernt. Ab 0.12.0 bleiben unbewohnbare Häuser reparierbar. |
| Material und Gepäck | Identische Waffen gleicher Güte teilen die Schärfe je Figur. Beim Sammeln zählt nur der Abschluss, Teilarbeit läuft nach 20 Sekunden ab und wird beim Ausloggen verworfen. Bergung ist auf Teams beschränkt. Außerhalb des Teams können Spielerbeutel wie bisher geplündert werden. |
| Balance | Erste Werte für PvE und PvP, automatisiert auf Kosten, Reichweiten, Teamgrenzen und vergleichbaren Nahkampfschaden geprüft. Langzeiterfahrungen mit unterschiedlichen Teamzusammensetzungen fehlen noch. |
| Gegner | Kreaturen suchen Ziele in Sichtweite. Keine komplexe Wegsuche um mehrere Ecken. Nach Serverneustart werden reguläre Gruppen aus ihren gespeicherten Punkten neu erzeugt. |
| Fähigkeiten und Ausrüstung | Das Handbuch beschreibt den vollständigen aktuellen Umfang. Einige Vorteile steigen in Rangstufen, andere kontinuierlich. Keine Klassen, keine gemeinsame Obergrenze für die Summe aller Fertigkeiten. Eigenschaften hängen von der jeweiligen Qualitätsstufe ab. Es gibt keine zufällig gewürfelten Zusätze. |
| Fischfang und Kräuter | Ein erfolgreich eingezogener Fang besteht überall aus Forellen und Flusstau. Ein Fehlgriff bei Pflanzen gibt keinen verwertbaren Gegenstand. Begonnene Sammelversuche enden beim Abmelden. |
| Recht und Ruf | Die Patrouillen haben feste Strecken. Der Kerker ist ein Dialog mit Restzeit und Freikauf. Beim Monstertod zählt der letzte Treffer für Karma. Die Rangliste zeigt den Ruf zum Zeitpunkt der Abfrage. Unsichtbarkeit schützt nicht vor Flächenangriffen. |
| Gruppen und Rangliste | Pro Figur ein Team. Keine Teamkasse und keine Würfelverteilung. Die Rangliste zeigt den aktuellen Stand beim Öffnen und Aktualisieren. Keine Saisonhistorie. |
| Schlafen | Eigenes Feuer an Land, außerhalb von Dungeons. Kein gemeinsames Zelt und keine Wachen. Die Welt läuft für ungeschützte Figuren weiter. |
| iPad | Der Browser kann vor der ersten Eingabe stumm bleiben. Das Betriebssystem behält die Kontrolle über Systemgesten, Lautstärke und Ausgabegerät. Die Web-App benötigt eine Verbindung zum Server. |
| Kampfansicht | Die Kamera bestimmt die Blickrichtung. Die Trefferberechnung erfolgt auf dem Server beim Auslösen des Angriffs. Die sichtbare Flugbahn eines Pfeils ist keine physikalische Kollisionssimulation. In der Ich-Perspektive sind Hände und Unterarme sichtbar. Bei einem Wirbel schwingt die Klinge durchs Bild, die Kamera bleibt ruhig. |
| Optik und Ton | Gemeinsames Grundmodell der Figuren, farbige Umhänge, wiederverwendete Symbole. Musik und Kreaturenstimmen sind synthetisch erzeugt. Die Serverstimmen benötigen eine Verbindung. Ohne Piper weichen lokale Browserstimmen je nach Gerät ab. Vollbild und die Freigabe des Spieltons hängen vom Browser ab. |
| Aufträge und KI | Sieben Waren, fünf mögliche Erkundungsziele und eine aktive Aufgabe je Ansprechperson. Die KI wählt innerhalb der Spielregeln. Die Reihen haben je eine Verzweigung und ein gemeinsames Finale pro Reihe. Ein Editor für Auftragsreihen fehlt. Angebote ohne Annahme gelten für die Sitzung. |
| Freie Gespräche | Geschriebene Begrüßungen, generierte Antworten. Bei Ausfall des KI-Dienstes pausieren die Gespräche. Aussagen können falsch sein. Die Personen tauschen keine Gesprächsverläufe aus und verändern im Chat weder Gegenstände noch Aufträge. |
| Cloud | Einzelne VM, lokaler OpenTofu-Zustand und manuelle Schlüsselrotation per Apply. Der frühere Zugang hängt von der Weiterleitung auf dem Verwaltungsrechner ab. |
| Betrieb | Eine Welt in einer privaten JSON-Datei. Einzelner Server für kleine Gruppen. [Kurzer Lasttest](#lasttest) mit lokalen Testspielern. Keine garantierte Kapazitätsgrenze. |

## Offen

- [ ] Fahrpreise und Reisezeiten sowie die Dichte der neuen Reviere mit mehreren aktiven Gruppen über längere Zeit abstimmen.
- [ ] Weitere begehbare Wohnhäuser und eigene freie Gesprächsrollen in Weidenbrück und Hochquell.

- [ ] Lernzeiten seltener Berufe, Verlust bei Tod und Abbau bei hohen Rängen im Langzeitspiel prüfen. Weltereignisse mit echten Gruppen, Fernkämpfern und Heilern ausbalancieren.
Die folgenden Punkte sind mögliche Erweiterungen. Es gibt dafür noch keine festgelegte Reihenfolge oder Termine.

- [ ] Touchbedienung mit vollem Team, Spielton, Sprachwiedergabe über Lautsprecher mit den Serverstimmen, Rückkehr nach Hintergrundbetrieb, Vollbildgesten und Bildrate an einem echten iPad in Safari und Chrome prüfen. Langzeittest am Mac.
- [ ] Balance der Wartezeit beim Angeln und der Kräutererträge bei niedrigen Rängen mit Spielergruppen prüfen.
- [ ] Karmagewinne, Wachenstärke, Haftzeit und Kosten mit mehreren aktiven Spielergruppen über längere Zeit abstimmen.
- [ ] Weitere Details für Tiermodelle und Rüstungen. Trefferquoten mit realen Teams auswerten.
- [ ] Weitere Lagertypen, unterschiedliche Grundrisse und eroberbare oder ausbaubare Lager.
- [ ] Mehr als eine Aktionsleiste, frei wählbare Buchstabentasten und anpassbare Belegung für aktive Fertigkeiten und alle Tränke.
- [ ] Längerfristige Beziehungen zu Einwohnern und Reaktionen auf gemeinsam erlebte Ereignisse über das Gespräch hinaus.
- [ ] Passwortwiederherstellung, zusätzliche Anmeldebestätigung und Wiederherstellung der ersten Adminrolle.
- [ ] Automatischer Modellschlüsselwechsel, externe Sicherungshistorie und längere Lasttests mit Loginspitzen und großen Kämpfen.
- [ ] Weitere Bossmechaniken, individuelle Beutetabellen und zusätzliche Enden für Auftragsreihen.
- [ ] Bearbeiten von Gelände, Gebäuden, Rohstoffpunkten und Portalen im Spiel.
- [ ] Größe der Angriffswellen an die Zahl der Verteidiger anpassen und weitere Ereignistypen gestalten.
- [ ] Gilden, private Nachrichten und direkter Tausch zwischen Spielern.
- [ ] Freies Platzieren von Möbeln, zusätzliche Schlossräume und weitere ruhige Musik je Landschaft.
- [ ] Größere Serververbünde, Datenbankbetrieb und umfassendere Maßnahmen gegen Missbrauch.

## Lasttest

**Planungswert für die vorhandene STACKIT-VM mit einer vCPU** · 40 bis 60 gleichzeitig aktive Spieler bei gemischter Nutzung. Bei Veranstaltungen mit vielen Figuren am selben Ort zunächst 30 bis 40 vorsehen. Das Spiel erzwingt diese Schätzung nicht als Obergrenze.

Am 17. Dezember 2026 lief eine getrennte Welt mit niedriger Priorität auf der Spiel-VM. Jede Figur schickte fünf Bewegungen je Sekunde und alle zwei Sekunden einen Angriff. Pro Stufe kamen zwei neue Piper-Sprachzeilen für die gesamte Gruppe hinzu. Die Tabelle zeigt ausgewählte Stufen mit je zwölf Sekunden Messzeit nach 1,8 Sekunden Aufwärmzeit.

| Verteilung | Spieler | Updates je Sekunde und Spieler | Eingabe bis Antwort p95 | Node-CPU | Nutzdaten gesamt | Sprachzeilen im Messfenster |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 5 Orte | 40 | 19,7 | 62 ms | 18 % | 31 Mbit/s | 2 von 2 |
| 5 Orte | 60 | 19,8 | 64 ms | 33 % | 60 Mbit/s | 2 von 2 |
| 5 Orte | 80 | 19,7 | 68 ms | 44 % | 98 Mbit/s | 2 von 2 |
| 5 Orte | 100 | 19,6 | 80 ms | 63 % | 145 Mbit/s | 2 von 2 |
| 5 Orte | 120 | 18,6 | 98 ms | 83 % | 191 Mbit/s | 1 von 2 |
| Marktplatz | 30 | 19,8 | 62 ms | 20 % | 60 Mbit/s | 2 von 2 |
| Marktplatz | 40 | 19,9 | 68 ms | 30 % | 102 Mbit/s | 2 von 2 |
| Marktplatz | 60 | 19,9 | 82 ms | 59 % | 218 Mbit/s | 2 von 2 |
| Marktplatz | 80 | 15,4 | 157 ms | 86 % | 295 Mbit/s | 0 von 2 |

95 % der gemessenen Bewegungseingaben erhielten im lokalen Test spätestens nach dem angegebenen Wert ein Weltupdate. Server und Testclients liefen im selben Node-Prozess. Die CPU-Angabe enthält beide und lässt den separaten Piper-Prozess außen vor. Die Datenmenge ist die Summe der JSON-Nutzdaten. Auf dem Marktplatz sehen die Figuren einander, wodurch die Menge stark ansteigt. Große Kämpfe, gleichzeitig startende KI-Gespräche, Kontenanmeldungen, Spielstandspeicherung, TLS, reale Netzwege und die Bildrate auf Endgeräten wurden nicht gemessen. Die Kurztests liefern eine Größenordnung. Siehe [Testbefehle](infra/README.md#serverstimmen-auf-der-spiel-vm).

## Prüfstand und Pflege

- **0.20.1** hat 209 automatisierte Tests bestanden. Beide Wege der Hauptgeschichte sind auf die Ausgabe der Ziele vor der Begegnung und die Wiedergabe beim Eintreffen geprüft. Chromium und WebKit haben mit simulierten Touch-Eingaben das Signal der vom Testserver empfangenen MP3 am Audioausgang des Spiels gemessen. Getestet wurden das Auftragsbuch im Schloss, der Auftrag zu Siva, Wiederholung, Rückblick, Sivas Dialog, der Wechsel zur Westmühle und die Annahme eines Einzelauftrags. Lautsprecher und Geräteeinstellungen eines echten iPads bleiben offen.

- **0.20.0** hat 206 automatisierte Tests bestanden. Beide Wege der 54 Kapitel, erreichbare Ziele, Gegnerbestände, Teamfortschritt, Rätsel, bestehende Abschlüsse, Freifahrt und Wiedereinstieg wurden geprüft. Für die Sprachfunktion sind unter anderem die Rollenzuordnung, der gemeinsame und der private Cache, Fehlerfälle und Stopp abgedeckt.
- Chromium und WebKit mit simulierten Touch-Eingaben und deaktivierten Systemstimmen haben MP3 aus dem echten Piper-Prozess über Web Audio dekodiert und abgespielt. Beim König waren Original, Wiederholung und Rückblick bytegleich. Die tatsächliche Lautsprecherwiedergabe am iPad steht aus. Der Einstieg mit Kunos Brief, der Fahrplan, die Jagdanzeige und die Karte wurden in WebKit geprüft.

- **0.19.1** hat 196 automatisierte Tests bestanden. Sieben neue Tests prüfen die Voreinstellungen, Zuordnungen pro Figur, Geräte mit unterschiedlichem Stimmenangebot, Audienzen, beide Enden, Aufträge und zeitgesteuerte Anzeigen am Tresen.
- Chromium und WebKit mit simulierten Touch-Eingaben und Teststimmen prüften die Rede des Königs, Stopp, Wiederholung nach dem Treueschwur, das freie Gespräch, Siva, Miras Aufträge und die Poststation. Die hörbare Qualität auf echten Geräten bleibt offen.
- **0.19.0** hat 189 automatisierte Tests bestanden. Zehn neue Tests prüfen die Übernahme der alten Kartenfelder, die Gebäudezugänge, Wegweiser, 24 Fahrtrichtungen, Buchung und Neustart während der Fahrt, Handel, Entdeckungen, Reviere und Fahrzeugmodelle. Acht weitere prüfen Tiertraining, Flucht, Angriffe, Stallgrenzen, gleichzeitige Anfragen, Ablauf und die Freigabe der Browsergesten.
- In einer eigenen Testwelt in Chromium und WebKit mit simuliertem Touch wurden Einstieg, Fahrt, Ankunft, Brotkauf, Wirtshaus, Wegweiser und ein Fundort ausprobiert. Beide Browser prüften außerdem Zähmen, Freilassen, erneutes Zähmen und die freiwillige Aufnahme. Chromium prüfte die Trennung von Spiel- und Seitenzoom, das Zurückzoomen von 155 auf 100 Prozent, Wischen im Vollbild, den Rückkehrknopf und das bewusste Beenden. Ein physisches iPad und Lasttests mit vielen Fahrgästen stehen aus.

- **0.18.0** hat 171 automatisierte Tests bestanden. Darunter sind die vollständigen Trainingskurven, die einmalige Umrechnung mit Restfortschritt und offener Todeswahl, alle 19 Begrüßungen, Gegenangriffe, Reitanimationen und Sammelsperren. In einer kontrollierten ersten Orkwelle unterlag eine einzelne Figur auf Schwertkampfrang 28. Drei gleich ausgerüstete Figuren gewannen im selben Nahkampfszenario mit Standardangriffen.
- Chromium und WebKit mit simuliertem Touch prüften die Begrüßung am Marktplatz, Zehntel und Übungszähler, den Pferdewechsel zwischen Stall und Sattel, die Werkzeugtaste, die Ich-Ansicht und die Hochformatdarstellung. Auf- und Absteigen per Mausklick und V waren ebenfalls Teil des Tests. Ein Test auf einem echten iPad steht noch aus.

- **0.17.1** hat 157 automatisierte Tests bestanden. Geprüft sind Werkzeugwahl, Kampfwechsel, Ausdauer, Fangfenster, verfrühtes und verspätetes Einholen, Unterbrechungen, Fertigkeitsränge, Verwechslungen, gleichzeitiges Sammeln, Auftragsfortschritt und die Ernte aller zehn Kräuterarten.
- In Chromium und WebKit mit simuliertem Touch wurden die große Taste am Baum und am Erz, der Wechsel bei Kampfbeginn und nach Kampfende, eine absichtlich fehlgeschlagene Kräuterernte sowie der Fang am Steg geprüft. WebKit prüfte zusätzlich die Angel auf Augenhöhe und einen frühen Tipp. Ein echtes iPad steht noch aus.
- **0.17.0** hat 153 automatisierte Tests bestanden. Geprüft sind unter anderem Karma nach Quests, Weltereignissen, Gegnerstärke und Rückgaben, PvP mit und ohne Verkleidung, Unsichtbarkeit, Festnahme und Freikauf. Die Tests decken alle fünf Ortsgrenzen in beide Richtungen ab, auch bei besiegter Wache, und prüfen die Rückkehr nach Neustart.
- In einer lokalen Testwelt mit simuliertem Touch wurden in Chromium und WebKit beide Wischrichtungen, Zoomen, Rangliste, Verkleidung, Unsichtbarkeit, Kerker und Freikauf geprüft. Chromium prüfte auch den senkrechten Wisch bei gehaltenem Laufstick. In WebKit verschwand die besiegte Stadtwache, kehrte nach beschleunigter Wartezeit mit 560 Leben zurück und nahm die geächtete Figur fest. Ein echtes iPad und längere Gruppenpartien stehen noch aus.
- **0.16.1** hat 141 automatisierte Tests bestanden. Neue Tests prüfen Einladungen mit und ohne bestehendes Team, Ablehnung, Ablauf, Entfernung, Teamleitung, Gruppengröße, PvP-Schutz sowie den Zugriff auf die Tastaturfenster, Standardaktionen und alle 14 Sprüche.
- In einer lokalen Testwelt mit zwei Konten wurden unter anderem Auswahl per Namen, Ablehnen, erneutes Einladen aus der Liste und Annehmen in Chromium und WebKit mit simuliertem Touch geprüft. Dazu kamen Fackel, Aufsteigen, Weltchat und alle elf Fenster über das Aktionsmenü. Die Bedienelemente wurden in beiden Browsern mit einem vollen Testteam bei 360 × 720, 390 × 844, 844 × 390, 820 × 1180 und 1024 × 768 geprüft. Ein physisches iPad stand nicht zur Verfügung.

- **0.16.0** hat 136 automatisierte Tests bestanden. Sie prüfen alle 24 Manöver einschließlich Kosten, Trefferflächen, Abklingzeiten und Schaden mit legendären Waffen. Weitere Tests decken den Stabzwang, Reparatur, Erntegrenzen, Mehrertrag, Konkurrenz am Baum, automatische Verteilung und die genau einmalige Rückgabe nach einem Neustart ab.
- Die Waffenübungen liefen in Chromium und WebKit bis 390 Pixel Breite in beiden Ansichten. In einer isolierten Spielwelt mit Touchsimulation wurden unter anderem der Waffenwechsel, die zwei Blickachsen, die Minikarte, Angriffe während des Laufens sowie das Öffnen der Karte geprüft. In beiden Browsern wurden außerdem fünf Baumhiebe, zwei Schläge auf Erz, der Schmied, ein Gespräch und eine Übergabe über die Aktionstaste geprüft. Der Test auf echter iPad-Hardware und die langfristige Balance mit mehreren Teams sind offen.

- **0.15.2** hat 120 automatisierte Tests bestanden. In einer Testwelt blieben bei Fingertipps auf freien Boden und eine entfernte Erzader die Position und die Bewegungsbefehle unverändert. Ein Tipp auf die Schneiderei in Reichweite öffnete den Laden. In Chromium und WebKit mit simuliertem Touch drehte ein kurzer Wisch von neun Pixeln die Kamera. Chromium prüfte mit der Maus Linksklick, Folgen bis zum Loslassen und Drehen mit der rechten Taste. Ein physisches iPad wurde nicht geprüft.

- **0.15.1** hat 118 automatisierte Tests bestanden. Geprüft sind auch die Eingabe mit dem zweiten Finger, das Verhindern doppelter Aktionen und die gleichzeitige Bewegung beim Angriff und Zaubern. In Chromium ließ sich das zuvor fehlende Klickereignis mit zwei simulierten Berührungen reproduzieren. In WebKit blieb die Weltkarte in zehn Fenstergrößen frei von Überschneidungen mit Steuerknüppel, Aktionsleiste und Angriffstasten. In beiden Browsern kamen beim Sprinten mit simulierten Eingaben Standardangriff, Wuchthieb und Feuerkugel einzeln an. Karte und Rucksack ließen sich ohne Stopp öffnen.

- **0.15.0** hat 116 automatisierte Tests bestanden. Neue Prüfungen decken alle 20 Bewegungen aus der Ich-Perspektive, Zaubergesten, die Drehrichtung, die Wiederholung ausgelassener Karten und den getrennten Speicher für Figuren und Ebenen ab.
- In einer eigenen Testwelt blieben in WebKit nach zwei Neuanmeldungen alle erkundeten Felder, der Prozentwert und Stichproben auf der gezeichneten Karte gleich. Ein Durchlauf erfolgte mit geleertem Browserspeicher, einer mit unterdrückten Kartendaten. Ein dauerhafter Verlust war nicht reproduzierbar.
- Chromium mit simuliertem Touch prüfte das Drehen links, rechts, oberhalb und unterhalb der Figur, beim Sprinten und auf Augenhöhe sowie die Zweifingergeste. Bei 13 Fenstergrößen von 320 bis 1366 Pixel Breite wurden die Abstände der unteren Steuerelemente geprüft. WebKit mit simuliertem Touch prüfte im Spiel die Ich-Ansicht mit Schwert und Feuerkugel. Ein Gerätetest am iPad steht aus.

- **0.14.0** hat 111 automatisierte Tests einschließlich Handbuch und Netzwerkrunde bestanden. Geprüft sind unter anderem die Trefferprobe bei unterschiedlichem Geschick, leere Angriffe mit Kosten, alle 20 Waffenbewegungen, Projektion und Bodenauswahl sowie Wiederanlauf und Lautstärke der Klangausgabe.
- Chromium und WebKit mit Touchsimulation haben die sieben Bildpaare und die Waffenübungen bis 390 Pixel Breite durchlaufen. Der separate WebGL-Test `npm run sicht` vergleicht die sichtbaren Pixel der Figur vor und hinter einer Wand bei vier Kamerawinkeln.
- In beiden Browser-Engines wurde der Spielton vor der Ausgabe für Startseite, Spiel, Unterbrechen, Stummschalten und Wiederanlauf gemessen. Der Vollbildwechsel wurde mit simulierten Browserereignissen geprüft. Ein echter Lautsprecher und native iPad-Gesten sind dadurch nicht getestet.

- **0.13.0** hat 101 automatisierte Tests mit Handbuchprüfung und Netzwerkspiel bestanden. Die vier neuen Grafiktests prüfen die Baumvarianten, Texturkanäle, Figuren und Bodenvegetation. Der Netzwerktest ruft die Vergleichsseite und ein JPEG ab.
- Die Spielwelt wurde in Chromium mit hoher Grafik aufgenommen. WebKit mit simuliertem Touch hat in einer getrennten Testwelt Figurenerstellung, Kleiderkauf, Schloss, Hausbau und Kampf durchlaufen. Alle fünf Bildpaare und die Bedienung der Vergleichsseite wurden bei 1440, 1024 und 390 Pixeln Breite geprüft. Ein Test auf einem physischen iPad oder Mac steht aus.

- **0.12.0** besteht 97 automatisierte Tests mit Handbuchprüfung und Netzwerkspiel. Die elf neuen Tests decken unter anderem beide Enden inklusive Neustart, erreichbare Ortsziele, Kleidung, Schlüsselentzug, Betten, Verfall, die 15 Manöver, Teamzauber, Angriffsmuster und seltene Gegner ab.
- In einer eigenen Testwelt in Chromium und WebKit mit simuliertem Touch geprüft wurden Figurenerstellung, Kleiderkauf, Schloss, erste Kapitel, Hausbau und Einrichtung, Spezialangriff, Zauberbuch und Journal. Der Browsertest verwendet vorbereitete Figuren und Positionen. Ein physisches iPad und Langzeitsitzungen mit fünf Menschen wurden nicht getestet.
- Ein Probelauf mit einer Kopie der bestehenden Welt ergab sechs versetzte Spawnpunkte von 836. Konten, vier Figurenpositionen, Erkundungskarten, Beute und Handel blieben erhalten. Ein altes Haus mit leerem Lager entfällt.

- **0.11.0** hat 86 automatisierte Tests bestanden. Neu geprüft sind die fünfte und sechste Teamposition bei offenen Einladungen, die Lagersperre bei Verfolgung und Heilung, alle sechs Kampfstücke, Feuer, Eis, Nachwachsen, beide Verteidigungsziele, Wellen, Verlust, Hilfe und Auszahlung über einen Neustart sowie die Prüfung von Modellantworten.
- Chromium und WebKit mit simuliertem Touch haben in einer getrennten Testwelt einen Baum angezündet, mit Frost gelöscht, Wasser gefroren und am Sonnenhof die Scheune repariert. Während des Angriffs fehlte im Lagermenü wie vorgesehen die Aktion zum Feuermachen. Chromium prüfte auch Umschalt + 2, Abbrechen und den Lauf auf Eis. Der Browser hat alle sechs Stücke mit Web Audio gerendert. Ein physisches iPad und das Balancing mit großen Gruppen wurden nicht geprüft.

- **0.10.0** umfasst 74 bestandene automatisierte Tests. Zwei WebSocket-Konten prüfen unter anderem Einladungen, Figurenwechsel und gespeicherte Kartenausschnitte. Der Test trennt zudem die Verbindung im Freien, startet den Server neu und lässt die Figur nach der Rückkehr schlafen. Weitere Tests prüfen alle fünf Grundrisse, Siegel, Fallen, Beute, Heilung, Todeswahl, Rangliste, Fertigkeitsverlauf, Wetter, Rohstofffristen, Kamerageometrie und die Ansteuerung einer simulierten Sprachausgabe.
- Tests mit vorbereiteten Figuren in Chromium sowie in WebKit mit simuliertem Touch prüfen Teamgründung, Lebensbalken, Heilung, Rangliste, Kamera, Dungeonkarte, Feuer, Holzfällen und Wiederkehr. Der Vollbildwechsel wurde in Chromium geprüft. Beide Browser übergaben eigene Chattexte und NPC-Texte an die simulierte Sprachausgabe. Die hörbare Qualität auf echten Geräten und ein physisches iPad stehen aus.

- **0.9.0** umfasst 62 bestandene automatisierte Tests einschließlich Handbuchprüfung und Integrationstest mit zwei Konten. 15 neue Tests prüfen Qualitätsstufen, Handel, Beute, Pferde, Training, Kartennebel, Fackeln, Kräutersuche, Alchemie, Unterricht, Kampfzauber, Gefahrenstufen, Lager, Ereignisse und gespeicherte Schnelltasten.
- In lokalen Testwelten mit vorbereiteten Figuren wurden Waffenwahl, Reiten, Fackeln, Nebel, Dungeonkarte und die neue Aktionsleiste geprüft. In Chromium und WebKit wurden Bogen und Schwert über neu belegte Plätze gewechselt. Nach erneuter Figurenwahl funktionierten Mondschutz, Kettenblitz und Sternenfall im Orklager. Chromium zeigte den Drachenüberfall, WebKit die Benachrichtigung in Lichtfurt. In WebKit wurden Alriks Unterricht, der Windtrank und die Sperre eines zu starken Bogens geprüft. Touchtests verwenden simulierte Berührungen, ein Test auf einem physischen iPad steht aus.
- Die folgenden Einträge dokumentieren frühere Prüfungen und die weiterhin abgedeckten Bereiche.

- Chromium hat die Anmeldeaufforderung direkt und über die bisherige Adresse mit TLS 1.3 und WSS erreicht. Certbot hat die Erneuerung einschließlich Nginx-Reload erfolgreich simuliert. Der Spielstand stimmte beim Vergleich nach dem Update mit der vorherigen Sicherung überein. OpenTofu meldete keine Abweichungen.
- In 0.8.0 bestanden 47 automatisierte Tests. Sechs davon prüfen die Rollen, Spielkontext, getrennte Verläufe, Löschen, Neustart, Abstand, Sitzung, Anfragelimit, Modellausfälle und die Auswahl der Aktion bei vorbeilaufenden Tieren. Alle damals verfügbaren 15 Rollen beantworteten Testfragen mit dem echten STACKIT-Modell in einer isolierten Welt. In Chromium und mit simulierten Berührungen in WebKit wurden Gespräche mit Mira, Tilda und Hanne, Auftrags- und Handelsmenüs sowie das Löschen geprüft. Mira erinnerte sich nach der Figurenwahl an den erfundenen Namen einer Schwester.
- Drei Tests prüfen Lebensräume, einmalige Übernahme, Modellanimation, Lauteinstellungen, Futter, Begleiter und Beute. Tabletansichten und Menüs wurden in Chromium und WebKit mit simulierten Touch-Eingaben geprüft. Chromium prüfte auch Sprint, Abbruch und Zwei-Finger-Zoom. Kein Test auf physischer iPad-Hardware.
- Die vorherigen 38 Tests bleiben aktiv. Fünf Tests prüfen Ereignisplanung und Meldungen, Patrouillen, Beiträge, Beute, Ablauf und Spielstand. Zwei weitere prüfen Bogenwechsel, Schussweite, Munition und Bauplatzprüfung. Der Netzwerktest prüft auch Adminrechte und die gespeicherte Automatik.
- Eine lokale Chromium-Testwelt prüft die Bedienung mit Adminstart und Abbruch, Meldung bei eingeklapptem Chat, Karte, Bogenwahl, Schuss per Klick, Pfeilzähler, Einsammeln eines Sternensplitters, Herstellen des Bausatzes und Hausbau.
- Zwei Tests prüfen Wasser, Ausdauer, Brücken, Grenzen und den Wiedereinstieg im Wasser. Vier weitere spielen beide Entscheidungen beider Reihen durch, einschließlich Speichern nach jedem Kapitel, Abgabebedingungen und Schutz vor mehrfacher Auszahlung.
- Im isolierten Chromium-Test wurden der Beginn bei Mira, der Weg über den Fluss mit Wassertreten und der Fortschritt im Auftragsbuch geprüft. Die vorhandenen Einzelaufträge wurden erneut geprüft.
- Fünf Tests prüfen die Einzelaufträge einschließlich aller Waren, erreichbarer Ziele, Trennung der Spielerdaten, gefälschter Fortschrittsmeldungen, doppelter Abgabe, Neustart und Modellfehlern.
- In Chromium wurde der Weg von der Annahme über das Backen bis zur Belohnung mit kontrollierter Modellantwort geprüft. Eine isolierte Welt auf der STACKIT-VM erhielt über den echten Modellzugang einen Sternkrautauftrag mit Erkundung und zahlte die Belohnung aus.
- Bei der Übernahme wurden Konten, Rollen, Figuren, Einstellungen, Häuser, Handel, Beute und Spawnpunkte mit der Sicherung verglichen. Chromium lud direkt und über die Weiterleitung das Anmeldeformular und erhielt die WebSocket-Anmeldeaufforderung. OpenTofu meldete nach der Installation keine Änderungen.
- Weitere 19 Spielregel- und Landschaftstests sowie ein Integrationstest mit zwei Konten und Serverneustart prüfen unter anderem die Fertigkeiten und Zauber, Zugriffsrechte, Figurenübernahme, Rollenwechsel, Spawnpunkte, Dungeonwege, Monsterbeute und Respawns.
- Die Landschaftstests prüfen die begehbaren Mittellinien aller Wege, alle elf Brücken, das Angeln, trockene Bauplätze und die einmalige Übernahme gespeicherter Positionen.
- In Chromium geprüft wurden Registrierung, Ersteinrichtung, Figurenwahl, Spawn-Editor, Weltkarte, Landschaften, Reise nach Frostwacht, Eintritt in die Aschengruft, Kampf, Lautereignisse und messbare Web-Audio-Ausgabe. Diese Prüfung ersetzt keinen Hörtest auf dem Mac.
- Für jede Änderung Datum und betroffene Zeilen anpassen, abgeschlossene offene Punkte verschieben und die tatsächlich ausgeführten Prüfungen festhalten. `npm test` erkennt Abweichungen zwischen Spieldaten und Handbuch.

## Verlauf

- **0.20.1** vom 17. Dezember 2026 vertont die Zielanweisungen aller Kapitel auch unterwegs. Eine ausgeschaltete NPC-Stimme lässt sich im Auftragsbuch aktivieren. Bei Annahme eines Einzelauftrags bleibt das Fenster zum Zuhören geöffnet.
- **0.20.0** vom 17. Dezember 2026 führt deutsche Serverstimmen und einen MP3-Cache ein, erweitert die Hauptgeschichte von 9 auf 54 Kapitel und ergänzt eine Einladung mit kostenloser Kutschfahrt zum König sowie einen lokalen Lasttest.
- **0.19.1** vom 17. Dezember 2026 schaltet die Sprachausgabe für neue Browserprofile ein und beachtet gespeicherte Einstellungen. Auch die Hauptgeschichte spricht. „Ins Freie“ verdeckt die Gesprächstaste in Innenräumen nicht mehr.
- **0.19.0** vom 17. Dezember 2026 vergrößert die Oberfläche auf die 2,25-fache Fläche. Neue Viertel, Geschäfte, Kutschen, Küstenschiffe, Wegweiser und ruhige Landstriche ergänzen die Welt. Tierzähmung übt schon beim Versuch, die Aufnahme bleibt freiwillig. Touchgesten für Spielzoom und Vollbild wurden überarbeitet. Die gespeicherten Oberflächenkarten werden nach Weltkoordinaten übertragen. Die Umstellung der unveränderten Standardgruppen lässt bearbeitete und eigene Spawnpunkte bestehen.

- **0.18.0** führt die neue Lernkurve mit Übernahme der bestehenden Figuren, härtere Weltereignisse, persönliche Zurufe und animiertes Auf- und Absteigen per Pferdetaste ein.
- **0.17.1** vom 17. Dezember 2026 verbessert die Werkzeugwahl der großen Aktionstaste. Angeln erfordert einen rechtzeitig eingeholten Biss. Beim Pflücken entscheidet Kräuterkunde über Verwechslungen und Ertrag.
- **0.17.0** vom 17. Dezember 2026 führt Karma, Patrouillen, Haft und zwei Tarnzauber ein. Pro Wischbewegung wird nur eine Kameraachse bewegt. Zwei Finger auf der freien Spielfläche ändern ausschließlich den Zoom.
- **0.16.1** vom 17. Dezember 2026 ergänzt das beschriftete Touchmenü, direkte Spieleraktionen und Einladung mit Antwort im Spielfeld. Hinweise für Touch nennen die Aktionen und Menüs.
- **0.16.0** vom 17. Dezember 2026 führt drei Kampfstile, 24 Spezialangriffe, Stäbe, Armbrüste, Äxte und den Schmied ein. Minikarte und Touchsteuerung folgen dem Blick. Holz und Erz brauchen mehrere Hiebe. Monsterbeute wird sofort verteilt. Spieler können Teamgepäck bergen und über die große Aktionstaste zurückgeben.

- **0.15.2** vom 17. Dezember 2026 trennt Fingertipps und Mausklicks beim Laufen. Kurze Wischbewegungen drehen die Kamera. Ziele in Reichweite lassen sich mit einem Tipp benutzen oder angreifen.
- **0.15.1** vom 17. Dezember 2026 ermöglicht Angriffe, Zauber und Menüs bei gehaltenem Steuerknüppel und trennt Sprint von der Geländewahl.
- **0.15.0** vom 17. Dezember 2026 ergänzt animierte Hände und Waffen auf Augenhöhe, eine umschaltbare Vorschau mit Zaubern, die Einfinger-Drehung um die Figur, den größeren Steuerknüppel und die Absicherung des Kartenspeichers.
- **0.14.0** vom 17. Dezember 2026 ergänzt neue Figuren und Kreaturen, freie Sicht, flache Kamera und Ich-Perspektive, Spielton auf Touchgeräten, Start als Web-App, freie Angriffe, Trefferproben und waffenspezifische Animationen. Das Speicherformat bleibt gleich.

- **0.13.0** vom 17. Dezember 2026 überarbeitet Modelle, Vegetation, Materialien, Beleuchtung und Wasser und ergänzt einen interaktiven Bildvergleich. Spielregeln, Kollisionen und Speicherformat bleiben gleich.

- **0.12.0** erweitert die Orte bis zur Königsstadt Goldhain und führt die Hauptgeschichte, drei Hofrollen, private Wohnräume, Gastschlüssel, Kleidung, Manöver, Teamzauber, Champions und Weltbosse ein.

- **0.11.0** bringt Kampfstatus und regionale Kampfmusik, zwei Verteidigungsereignisse, längere Fristen, taktische Angreifer, brennende Bäume und überquerbares Eis.
- **0.10.0** ergänzt fünf Dungeon-Ebenen in zwei Verliesen, Teams, Todeswahl, Sprachausgabe, Rangliste, Feuermachen und Rasten. Der Stand erweitert die dauerhafte Erkundung und ändert Übung, Ressourcen, Baumfall, Vollbild und Kamera.
- **0.9.0** ergänzt Alrik, lernbare Sprüche, neue Zaubereffekte, Kräuter, Tränke, Ausrüstungsstufen, Reiten, Tempo, Fackeln, Erkundungsnebel, Schnelltasten, Gefahrenstufen, drei Orklager und die Ereignisse Drachenüberfall und eisiger Marsch.
- **0.8.0** ergänzt fünf umhergehende Personen, fünf benannte Händler, individuelle Kleidung und freie KI-Gespräche mit allen 15 Bewohnern. Die Aktionstaste zeigt den Namen und bevorzugt die Person vor vorbeilaufenden Tieren.
- **0.7.0 · Betrieb** ergänzt optionale Domains und ein separates Zertifikat für den DNS-Namen.
- **0.7.0** ergänzt Tabletsteuerung, ein bebildertes Bestiarium und 16 neue Arten.
- **0.6.0** ergänzt zufällige Weltereignisse mit wandernden Gegnern und Sammelzielen, sichtbare Waffen, Bogenkampf per Klick und Bauplatzvorschau.
- **0.5.0** führt Schwimmen als 41. Fertigkeit, zwei verzweigte Auftragsreihen und den automatisierten HTTPS-Betrieb ein.
- **0.4.0** ergänzt das Auftragsbuch und KI-gestützte Aufgaben in allen fünf Städten. Die Spielwelt läuft auf einer mit OpenTofu bereitgestellten STACKIT-VM.
- **0.3.0** ersetzt die symmetrische Verteilung durch regionale Landschaften und unterschiedliche Stadtgrundrisse. Weltkarte, Editor, Spielansicht und Server verwenden die gemeinsame Geografie. Die Projektlizenz und der Leitfaden für Beiträge sind auf GitHub verfügbar.
- **0.2.0** erweitert die Welt, führt Konten, Verwaltung und bearbeitbare Spawnpunkte ein und ergänzt Dungeons, Monster, Klänge, Magie und Fortschritt.
- **0.1** brachte die erste gemeinsame 136 × 136 m große Welt mit freier Bewegung, Kampf, Sammeln, Handel, Häusern und Tieren.
