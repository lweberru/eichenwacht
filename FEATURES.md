# Eichenwacht · Funktionsstand

**Version 0.8.0 vom 17. Dezember 2026** · [Einstieg und Verwaltung](README.md) · [Alle Fertigkeiten und Spielwerte](HANDBUCH.md)

## Projekt und Mitarbeit

[GitHub](https://github.com/lweberru/eisenwacht) · [Beiträge einreichen](CONTRIBUTING.md) · [Nichtkommerzielle Lizenz](LICENSE.md) · [Drittbestandteile](THIRD_PARTY.md)

## Verfügbar und spielbar

| Bereich | Umgesetzt | Wo zu finden |
| --- | --- | --- |
| Browser und Server | 3D mit Zoom, dynamischer Auflösung, sparsamer Grafikoption, flüssiger Bewegung ohne Raster, serverseitiger Simulation und Speicherung | WASD, Maus, O |
| Touchbedienung | Steuerknüppel und Sprint, Tippen, langes Drücken, Zielwechsel, Stopp, Zwei-Finger-Zoom und größere Bedienelemente | [Tablet](README.md#auf-dem-tablet-spielen) |
| Konten | Registrieren, Anmelden, Abmelden, bis zu sechs getrennte Figuren je Konto, fünf Umhangfarben, Figurenwechsel, Umbenennen, Übernahme alter Browserfiguren | Start, O |
| Gemeinsames Spiel | Echtzeitbewegung, Weltchat, gemeinsame Ressourcen, Handel und Monster, gegenseitige Heilung, Schutzgebiete, optionales PvP, Diebstahl und Kopfgeld | Enter, E, T, B |
| Weltereignisse | Zufällige Orkbande, Geisterzug und Sternenregen. Serverweite Ankündigung mit Signal, Beitrittsmeldung, Minutenwarnung, Ausgang, Kartenmarkern, gemeinsamer Fortschrittsanzeige und automatischer Belohnung. | [Ereignisse](README.md#weltereignisse), M, E |
| Rollen | Einmalige Einrichtung genau eines ersten Admins. Nur dieses Konto kann weitere Admins ernennen und abberufen. Die Rechte gelten auf Kontoebene. | Figurenwahl |
| Verwaltung | Konten und Onlinefiguren, Trennen, Sperren, Freigeben, Weltmeldung, Ereignis starten und beenden, Automatik pausieren, PvP, Ertrag, Registrierung, Wetter, manuelle Sicherung und interne Liste der letzten 100 Verwaltungsänderungen | Welt verwalten |
| Weltgestaltung | Standardpunkte und eigene Spawnpunkte anlegen, bewegen, ändern und löschen. Auswahl von Kreatur, Anzahl und Wartezeit. Änderungen wirken sofort und werden gesichert. | Spawnpunkte bearbeiten |
| Oberfläche | 720 × 720 m, rund 28-mal so viel Fläche wie in 0.1, fünf geschützte Städte mit Markt und Brunnen, elf Brücken, fünf Ruinenorte, Reiserunen und Truhen | M, E |
| Landschaft | 20 geschwungene Wege, acht Felsketten, Seen, Flussbiegungen, Küstenbuchten, Moor, schneebedeckte Nadelbäume, Kopfweiden, Getreidefelder und regionale Baumgruppen | M, Minikarte und Spawn-Editor |
| Schwimmen | Automatischer Wechsel in Flüssen, Seen und im Meer, eigener Brustschwimmstil, Wassertreten, Spritzer, Wellen und Geräusche. Training alle vier Meter, mehr Tempo und geringerer Ausdauerverbrauch. | Bewegung, K |
| Orientierung und Fischfang | Größere Karte mit Zielkoordinaten, zwei Mühlen, Leuchttürme, Steinbögen, Seerosen und ein begehbarer Angelsteg in Dornhafen. Angeln am Fluss, an Seen und am Meer | M, 6 oder E |
| Dungeons | Aschengruft und Eisenschlund mit unterschiedlichen Grundrissen, gemeinsamem Spiel, Mauern, geschütztem Vorraum, sechs Truhen insgesamt, Bossen, Beute und Rückweg | Portale bei 0 / 30 und −64 / −236 |
| Bestiarium | 27 Arten mit Bildern, Lebensräumen, Schadenswerten und Futter. 16 neue Arten mit eigenen Lauten, Bewegungen und regionalen Gruppen, darunter vier Arten in Dungeons. | H → Bestiarium |
| Monster | Orkkrieger, Orkhäuptling, Glutspinne, Knochenknecht, Nebelgeist, Frostflatterer, Eisengolem und Kronenwächter mit unterschiedlich starken Angriffen, Bewegungen und Stimmen. Zusätzlich Fuchs, Wolf und Lindwurm. | Wildnis, Dungeons und Editor |
| Charakterentwicklung | 41 klassenlose Fertigkeiten mit konkreten Übungen und Vorteilen, drei Grundwerte bis 100, aktive Fertigkeiten, automatische Steigerungen und sichtbarer Fortschritt | K |
| Kampf | Klinge, Rapier, Streitkolben, Bogen mit Pfeilzähler und direktem Schuss per Klick, Fäuste, sichtbarer Waffenwechsel für Mitspieler, Rüstung, Schild, Verbände, Tränke, Tod und zeitlich begrenzte Beute | I, 1, 8 |
| Magie | Sieben Zauber, Mana und vier sammelbare Zutaten. Angriff, Verlangsamung, Heilung, Schutz, Gruppenheilung und Heimkehr. | B, 4–6, E |
| Handwerk und Wirtschaft | 13 Rezepte, fünf Marktstände, An- und Verkauf, Spielerangebote, Hausläden, Lager und Hausbau mit farbiger Platzvorschau und Gründen für blockierte Plätze | C, H, E |
| Tiere | Sieben zähmbare Arten, Stall für sechs Tiere je Figur, aktiver Kampfgefährte, Füttern, Freilassen und Zucht | 7, H, K |
| Klang und Wetter | Eigenes Musikthema, Schritte auf verschiedenen Böden, Wind, Wasser, Regen, Donner, Magie, Kampf, Handwerk und räumlich abgeschwächte Kreaturenlaute. Drei Lautstärkeregler. | O |
| Gespräche | 15 KI-Rollen rund um den Fährbund mit persönlichen Erinnerungen, Beziehungen und eigener Sprechweise. Wetter, laufendes Ereignis und Spielfortschritt fließen ein. Alle 15 reagieren mit Gesten. Sechs Runden je Figur und Person mit Löschfunktion. | [Mit … reden](README.md#gespräche-am-stadtplatz-und-am-markt) |
| Aufträge | Zehn umhergehende Auftraggeber in fünf Städten, darunter Tilda, Arvo, Senn, Lene und Kuno. Gespräch, Annahme, Sammeln, Angeln, Handwerk, optionale Erkundung, Rückkehr zur selben Person und Abgabe gegen Gold und Gegenstand. Fortschritt und Abschlusszahl pro Figur. | E, J, M, [Handbuch](HANDBUCH.md#aufträge-unter-j) |
| Auftragsreihen | Zwei Geschichten mit je vier Kapiteln, dauerhaft gespeicherter Wegentscheidung und wechselnden Kontaktpersonen. Schwimmstrecke, Erkundung, Lieferungen, Einzelaufträge, Dungeonziele, optionale Kampfauszahlung und Belohnungen je Kapitel. | E bei Mira oder Jorik, J → Auftragsreihen, M |
| KI-Aufträge | OpenAI-kompatibler Modellzugang auf dem Server. Auswahl aus überprüfbaren Aufgaben, deutsche Texte, Zeitlimit, Anfragelimit und lokale Ersatzaufträge. | Kennzeichnung KI oder Lokal im Auftragsbuch |
| HTTPS | Nginx mit HTTPS und WSS für eine eigene Domain und die öffentliche IP mit getrennten Zertifikaten, HTTP-Weiterleitung, Let’s-Encrypt-Zertifikat und automatischer Erneuerung über systemd. Der Spielprozess ist nur lokal erreichbar. | [HTTPS-Betrieb](infra/README.md#https-und-zertifikat) |
| STACKIT | OpenTofu verwaltet VM, Netz, IP, Firewall, Modelltoken, Installation, Dienststart und optionale Weiterleitung. Der Dienst ist für den automatischen Start eingerichtet. | [Betriebsanleitung](infra/README.md) |
| Speicherung | Automatisches Speichern alle fünf Sekunden, Speicherung beim Serverstopp, manuelle Sicherung und Übernahme früherer Spielstände | Datenordner |

## Teilweise umgesetzt und bekannte Grenzen

| Bereich | Grenze |
| --- | --- |
| Anmeldung | Neue Anmeldung nach Verbindungsabbruch. Übernahme alter Figuren benötigt den bisherigen Browser-Schlüssel. Kontoname und Passwort lassen sich im Spiel noch nicht ändern. |
| Internetbetrieb | Die Domain braucht einen passenden DNS-Eintrag. Bei der alten HTTP-Adresse ist der erste Aufruf bis zur Umleitung unverschlüsselt. Bei direktem lokalem Start bleibt TLS optional. |
| Weltgestaltung | Der Admin-Editor bearbeitet Kreaturengruppen. Räume, Gelände, Häuser der Städte, Portale und Rohstoffvorkommen sind in den Weltdaten definiert. |
| Gelände | Die Bewegungsebene bleibt eben. Die Gebirgszüge sind dreidimensionale Hindernisse mit Pässen. Das Fischerboot ist am Steg festgemacht und lässt sich nicht steuern. |
| Erkundung | Die Städte teilen sich viele Modelle. Dungeons sind von allen Spielern gemeinsam genutzte Orte mit jeweils einer Ebene. Die Karte zeigt die Räume sofort. |
| Weltereignisse | Eine Begegnung gleichzeitig. Feste Gruppengrößen und Landstraßen. Nur Treffer einschließlich Begleiter und geborgene Splitter zählen für den Bonus. Keine separate Belohnung für reine Heilung. |
| Gegner | Kreaturen suchen Ziele in Sichtweite. Keine komplexe Wegsuche um mehrere Ecken. Nach Serverneustart werden reguläre Gruppen aus ihren gespeicherten Punkten neu erzeugt. |
| Fähigkeiten und Ausrüstung | Das Handbuch beschreibt den vollständigen aktuellen Umfang. Einige Vorteile steigen in Rangstufen, andere kontinuierlich. Keine Klassen, keine gemeinsame Obergrenze für die Summe aller Fertigkeiten. |
| Optik und Ton | Gemeinsames Grundmodell der Figuren, farbige Umhänge, wiederverwendete Symbole. Musik und Kreaturenstimmen sind synthetisch erzeugt. |
| Aufträge und KI | Sieben Waren, fünf mögliche Erkundungsziele und eine aktive Aufgabe je Ansprechperson. Die KI wählt innerhalb der Spielregeln. Die Reihen haben je eine Verzweigung und ein gemeinsames Finale pro Reihe. Ein Editor für Auftragsreihen fehlt. Angebote ohne Annahme gelten für die Sitzung. |
| Freie Gespräche | Geschriebene Begrüßungen, generierte Antworten. Bei Ausfall des KI-Dienstes pausieren die Gespräche. Aussagen können falsch sein. Die Personen tauschen keine Gesprächsverläufe aus und verändern im Chat weder Gegenstände noch Aufträge. |
| Cloud | Einzelne VM, lokaler OpenTofu-Zustand und manuelle Schlüsselrotation per Apply. Der frühere Zugang hängt von der Weiterleitung auf dem Verwaltungsrechner ab. |
| Betrieb | Eine Welt in einer privaten JSON-Datei. Einzelner Server für kleine Gruppen. Keine geprüfte Kapazitätsgrenze für gleichzeitige Spieler. |

## Offen

Die folgenden Punkte sind mögliche Erweiterungen. Es gibt dafür noch keine festgelegte Reihenfolge oder Termine.

- [ ] Längerfristige Beziehungen zu Einwohnern und Reaktionen auf gemeinsam erlebte Ereignisse über das Gespräch hinaus.
- [ ] Passwortwiederherstellung, zusätzliche Anmeldebestätigung und Wiederherstellung der ersten Adminrolle.
- [ ] Automatischer Modellschlüsselwechsel, externe Sicherungshistorie und Lasttests.
- [ ] Mehrstufige Dungeons, weitere Bossmechaniken, individuelle Beutetabellen und zusätzliche Enden für Auftragsreihen.
- [ ] Bearbeiten von Gelände, Gebäuden, Rohstoffpunkten und Portalen im Spiel.
- [ ] Ereignisse für größere Gruppen skalieren, Unterstützer berücksichtigen und weitere Ereignistypen gestalten.
- [ ] Gruppenverwaltung, Gilden, private Nachrichten und direkter Tausch zwischen Spielern.
- [ ] Begehbare Spielerhäuser, mehr Charakteranpassung und zusätzliche Musiktitel.
- [ ] Größere Serververbünde, Datenbankbetrieb und umfassendere Maßnahmen gegen Missbrauch.

## Prüfstand und Pflege

- Chromium hat die Anmeldeaufforderung direkt und über die bisherige Adresse mit TLS 1.3 und WSS erreicht. Certbot hat die Erneuerung einschließlich Nginx-Reload erfolgreich simuliert. Der Spielstand stimmte beim Vergleich nach dem Update mit der vorherigen Sicherung überein. OpenTofu meldete keine Abweichungen.
- 47 automatisierte Tests bestanden. Sechs davon prüfen die 15 Rollen, Spielkontext, getrennte Verläufe, Löschen, Neustart, Abstand, Sitzung, Anfragelimit, Modellausfälle und die Auswahl der Aktion bei vorbeilaufenden Tieren. Alle 15 Rollen beantworteten Testfragen mit dem echten STACKIT-Modell in einer isolierten Welt. In Chromium und mit simulierten Berührungen in WebKit wurden Gespräche mit Mira, Tilda und Hanne, Auftrags- und Handelsmenüs sowie das Löschen geprüft. Mira erinnerte sich nach der Figurenwahl an den erfundenen Namen einer Schwester.
- Drei Tests prüfen Lebensräume, einmalige Übernahme, Modellanimation, Lauteinstellungen, Futter, Begleiter und Beute. Tabletansichten und Menüs wurden in Chromium und WebKit mit simulierten Touch-Eingaben geprüft. Chromium prüfte auch Sprint, Abbruch und Zwei-Finger-Zoom. Kein Test auf physischer iPad-Hardware.
- Die vorherigen 38 Tests bleiben aktiv. Fünf Tests prüfen Ereignisplanung und Meldungen, Patrouillen, Beiträge, Beute, Ablauf und Spielstand. Zwei weitere prüfen Bogenwechsel, Schussweite, Munition und Bauplatzprüfung. Der Netzwerktest prüft auch Adminrechte und die gespeicherte Automatik.
- Eine lokale Chromium-Testwelt prüft die Bedienung mit Adminstart und Abbruch, Meldung bei eingeklapptem Chat, Karte, Bogenwahl, Schuss per Klick, Pfeilzähler, Einsammeln eines Sternensplitters, Herstellen des Bausatzes und Hausbau.
- Zwei Tests prüfen Wasser, Ausdauer, Brücken, Grenzen und den Wiedereinstieg im Wasser. Vier weitere spielen beide Entscheidungen beider Reihen durch, einschließlich Speichern nach jedem Kapitel, Abgabebedingungen und Schutz vor mehrfacher Auszahlung.
- Im isolierten Chromium-Test wurden der Beginn bei Mira, der Weg über den Fluss mit Wassertreten und der Fortschritt im Auftragsbuch geprüft. Die vorhandenen Einzelaufträge wurden erneut geprüft.
- Fünf Tests prüfen die Einzelaufträge einschließlich aller Waren, erreichbarer Ziele, Trennung der Spielerdaten, gefälschter Fortschrittsmeldungen, doppelter Abgabe, Neustart und Modellfehlern.
- In Chromium wurde der Weg von der Annahme über das Backen bis zur Belohnung mit kontrollierter Modellantwort geprüft. Eine isolierte Welt auf der STACKIT-VM erhielt über den echten Modellzugang einen Sternkrautauftrag mit Erkundung und zahlte die Belohnung aus.
- Bei der Übernahme wurden Konten, Rollen, Figuren, Einstellungen, Häuser, Handel, Beute und Spawnpunkte mit der Sicherung verglichen. Chromium lud direkt und über die Weiterleitung das Anmeldeformular und erhielt die WebSocket-Anmeldeaufforderung. OpenTofu meldete nach der Installation keine Änderungen.
- Weitere 19 Spielregel- und Landschaftstests sowie ein Integrationstest mit zwei Konten und Serverneustart prüfen unter anderem alle 41 Fertigkeiten und sieben Zauber, Zugriffsrechte, Figurenübernahme, Rollenwechsel, Spawnpunkte, Dungeonwege, Monsterbeute und Respawns.
- Die Landschaftstests prüfen die begehbaren Mittellinien aller Wege, alle elf Brücken, das Angeln, trockene Bauplätze und die einmalige Übernahme gespeicherter Positionen.
- In Chromium geprüft wurden Registrierung, Ersteinrichtung, Figurenwahl, Spawn-Editor, Weltkarte, Landschaften, Reise nach Frostwacht, Eintritt in die Aschengruft, Kampf, Lautereignisse und messbare Web-Audio-Ausgabe. Diese Prüfung ersetzt keinen Hörtest auf dem Mac.
- Für jede Änderung Datum und betroffene Zeilen anpassen, abgeschlossene offene Punkte verschieben und die tatsächlich ausgeführten Prüfungen festhalten. `npm test` erkennt Abweichungen zwischen Spieldaten und Handbuch.

## Verlauf

- **0.8.0** ergänzt fünf umhergehende Personen, fünf benannte Händler, individuelle Kleidung und freie KI-Gespräche mit allen 15 Bewohnern. Die Aktionstaste zeigt den Namen und bevorzugt die Person vor vorbeilaufenden Tieren.
- **0.7.0 · Betrieb** ergänzt optionale Domains und ein separates Zertifikat für den DNS-Namen.
- **0.7.0** ergänzt Tabletsteuerung, ein bebildertes Bestiarium und 16 neue Arten.
- **0.6.0** ergänzt zufällige Weltereignisse mit wandernden Gegnern und Sammelzielen, sichtbare Waffen, Bogenkampf per Klick und Bauplatzvorschau.
- **0.5.0** führt Schwimmen als 41. Fertigkeit, zwei verzweigte Auftragsreihen und den automatisierten HTTPS-Betrieb ein.
- **0.4.0** ergänzt das Auftragsbuch und KI-gestützte Aufgaben in allen fünf Städten. Die Spielwelt läuft auf einer mit OpenTofu bereitgestellten STACKIT-VM.
- **0.3.0** ersetzt die symmetrische Verteilung durch regionale Landschaften und unterschiedliche Stadtgrundrisse. Weltkarte, Editor, Spielansicht und Server verwenden die gemeinsame Geografie. Die Projektlizenz und der Leitfaden für Beiträge sind auf GitHub verfügbar.
- **0.2.0** erweitert die Welt, führt Konten, Verwaltung und bearbeitbare Spawnpunkte ein und ergänzt Dungeons, Monster, Klänge, Magie und Fortschritt.
- **0.1** brachte die erste gemeinsame 136 × 136 m große Welt mit freier Bewegung, Kampf, Sammeln, Handel, Häusern und Tieren.
