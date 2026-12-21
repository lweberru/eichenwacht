# Eichenwacht · Projektübergabe

Für einen neuen Chat reicht zum Einstieg dieser Auftrag, ergänzt um die gewünschte Änderung.

> Arbeite im Repository https://github.com/lweberru/eisenwacht auf Grundlage von main weiter. Lies zuerst AGENTS.md und docs/UEBERGABE.md. Prüfe den tatsächlichen Stand, die passenden Einträge in FEATURES.md und die zugehörigen Tests. Antworte auf Deutsch. Mein nächster Auftrag ist …

Ohne GitHub-Zugriff kann ein neuer Chat die Ausgabe von `node tools/kontext.mjs` als Briefing verwenden. Zum Bearbeiten braucht er zusätzlich Zugriff auf den Quellcode. Das Werkzeug liest die Übergabe, Paketversion und Featureliste. In einem Checkout vergleicht es die versionierten Spiel- und Betriebsdateien mit dem zuletzt bestätigten Commit. Es stellt keine Verbindung zur Spielwelt her.

## Letzter bestätigter Stand

Am **21. Dezember 2026** wurde **0.46.0** aus [f92f810](https://github.com/lweberru/eisenwacht/commit/f92f8105df1287510dc4d2b31fa57dc42434f1d4) auf [eisenwacht.klue.de](https://eisenwacht.klue.de/) eingespielt. Alle **470 Tests** bestanden. Vor dem Neustart wurde der Spielstand gesichert, per Prüfsumme verifiziert und probeweise mit dem neuen Code im Speicher geladen (14 Konten, 17 Figuren: 10 Einsteiger mit Startpfad, 7 erfahrene Figuren ausgeblendet). Danach wurden Version (`0.46.0`, Build `c41bed98…`) und ein änderungsfreier OpenTofu-Abschlussplan bestätigt.

**Übergabepunkt.** **Block 3 (`0.46.0`)** ist abgeschlossen und live. Als Nächstes folgt **Block 4 (`0.47.0`)**: signierte Meisterstücke, Elementar-Runen/Verzauberungen, verbesserte Gegner-Wegfindung & Boss-Phasenmechaniken sowie realer Lasttest auf der 2-vCPU-VM.

## Was zuletzt geändert wurde

- **0.46.0 (Block 3)** ergänzt den **5-Minuten-Startpfad** (`client/onboarding.js`, `#onboarding` im HUD – automatisch für neue und kaum fortgeschrittene Figuren, automatisch unsichtbar für erfahrene Spieler, jederzeit dauerhaft ausblendbar, mit 5 Schritten und einzeln abholbaren Startbelohnungen) sowie ein **sitzungsübergreifendes Erinnerungsgedächtnis** (`server/memories.js`, persistent in `world.json`, bis zu 5 kompakte Stichpunkte pro Spieler & Gegenüber) für alle 19 Bewohner und KI-Abenteurer (Aufträge, Gesprächsthemen, Begleitung, Team und Heilung fließen natürlich in künftige Gespräche und Begrüßungen ein).
- **0.45.0 (Block 2)** ergänzt direkten **Spielertausch** (`server/trading.js`, `client/tradePanel.js`, `client/tradeRules.js` – bis 6 m Sichtweite, Gold & handelbare Gegenstände, Schutz für Weltboss-Reliktringe, beidseitige Bestätigung mit automatischem Reset bei jeder Änderung, atomare Übergabe & Abbruch bei Kampf/Entfernung), **privates Flüstern** (`/w Name Nachricht`, `/f Name Nachricht`, `/r Antwort` und direkter Button an Spielerkarten, respektiert Mute/Spam-Schutz) sowie die **gemeinsame Gildentruhe & Gildenkasse** im Gildenhaus (`F3 → Gilden → Truhe & Kasse`, 40 Fächer + Gold, Einlagern ab Rang 1, Entnehmen ab Rang 2, Buchungsprotokoll der letzten 30 Bewegungen und sichere Rückerstattung bei Gildenauflösung).
- **0.44.0 (Block 1)** ergänzt Kontoschutz per einmaligem **Wiederherstellungscode** (`EW-XXXX-…`, 80 Bit, nur als `scrypt`-Hash gespeichert, bei Registrierung ausgegeben, in der Figurenauswahl erneuerbar und zum Zurücksetzen vergessener Passwörter ohne E-Mail-Zwang nutzbar), Registrierungs-Rate-Limit pro IP, serverseitigen Chat-Spam-/Duplikatschutz, **Admin-Stummschaltung (`mute`/`unmute`)** in Welt- und Gildenchat sowie tägliche **AES-256-GCM-verschlüsselte Offsite-Backups** in den per OpenTofu angelegten STACKIT Object Storage Bucket `eichenwacht-backups-eu01` (`server/backup-s3.mjs`, `infra/backup.tf`, `eichenwacht-backup.timer`, 14-Tage-Rotation).
- **0.43.2** ersetzt das Startseiten-Video durch einen bildgenau in **exakt 1,00× Echtzeit bei 24 FPS** aufgenommenen Action-Trailer (`client/art/vorschau.webm` 3,1 MB VP9 & `client/art/vorschau.mp4` 3,6 MB H.264, 960×540, 15 s, stumm) mit vier nahtlosen Spielszenen (Schwertkampf & Wirbel im Orklager Dornenwacht, Glutdrache & Eiswyvern im Elementarmagie-Feuerwerk mit Feuerwand/Eissturm/Windwirbel/Sternenfall, Galopp im Sattel durch Lichtfurt am Mondbrunnen vorbei sowie Dungeon-Kampf in der Smaragdkaverne mit Eisfläche & Feuerring) und ergänzt auf der Homepage die Highlight-Sektion **„Sprich mit der Welt – Stimme & KI in beide Richtungen“** aus Spielersicht (Zauber auf Zuruf, freie Gespräche mit allen 19 Bewohnern, KI-Abenteurer mit eigener Geschichte und Stimme).
- **0.43.1** bereinigte den öffentlichen Impressums-Fallback in `server/pages.js` (ohne interne Variablennamen oder Dateipfade).
- **0.43.0** gestaltet `https://eisenwacht.klue.de/` zu einer spielerorientierten offiziellen Homepage für **Eichenwacht** um (`client/home.html`, `home.css`, `home.js`, `server/pages.js`), verlegt Anmeldung und Spielclient auf die Unterseite `/spielen` (inkl. 308-Weiterleitung von `/spielen/`, PWA-`start_url: /spielen` und strenger Tonlosigkeit auf der Startseite – Musik und Sprache starten erst im Spiel), bettet ein tonloses 3D-Gameplay-Vorschauvideo (`client/art/vorschau.webm` + `vorschau.mp4` mit HTTP-`206`-Range-Streaming) samt kompakten Kernfunktionen ein, ergänzt ein eigenes Spieler-Benutzerhandbuch (`/handbuch`), deutsche Rechtsseiten (`/impressum` mit privater `IMPRESSUM_*`-Konfiguration über `/etc/eichenwacht/site.env`, `/datenschutz`), vollständiges SEO (`VideoGame`-JSON-LD, Open Graph, `/robots.txt`, `/sitemap.xml`) sowie das zentrale Spielserver-Verzeichnis (`server/directory.js`, `GET /api/servers`, `POST /api/servers/heartbeat` samt automatischem Heartbeat-Reporter für Community-Server).
- **0.42.1** ergänzt einen einmaligen Vorstellungsdialog für neue Nutzer zum Kennenlernen und direkten Aktivieren der Freihand-Spracheingabe (STT) sowie die Sprachbefehle *„Schlafen“*, *„Rasten“*, *„Ausloggen“* und *„Abmelden“* (im Ort sofort, in der Wildnis am brennenden Lagerfeuer innerhalb von 3 m).
- **0.42.0** lässt alle 19 normalen NPCs auf direkte Sprachansprache (*„Hallo Tilda“* bis 6 m) reagieren, führt einen privaten Gesprächsmodus mit Banner, KI-Erkennung für Auftragsannahme/-abgabe/-abbruch/Auftragsreihen/Markt und Abschied (*„Tschüss“*, Weglaufen) ein, behebt *„Absteigen“/„Abstieg“* im Sprachbefehls-Matcher und ergänzt im lokalen Whisper-Worker Stille-Trimming sowie einen privaten RAM-Kurzbefehl-Cache (Log-Mel + DTW) für wiederholte Zauberbefehle.
- **0.41.0** stellt die Spracheingabe (STT) von der instabilen Browser-Web-Speech-API auf browserunabhängige **Client-VAD**
- **0.40.0** baut die Zauberleiste in drei 2×3-Kategorien um (**Kampf**, **Heilung & Schutz**, **Rest**; max. 16 Sprüche gleichzeitig; Drag & Drop / Entfernen aus dem Zauberbuch nur außerhalb des Kampfes), ergänzt **Laternenlicht** (3 Min.) und **Teamportal** (90 s Teamreise inkl. Dungeon-Instanz), verdoppelt **Lebensstrom** auf 20 s bei 3 s Abklingzeit, vereinheitlicht Heil-/Schutzzauber in Gruppen- (Team + nahe Gilde) und Einzelzauber (Selbst oder sichtbar hervorgehobenes Teammitglied ohne `+`-Knopf, mit Auto-Deselektion bei Angriff/Selbstwahl), platziert freie Flächenzauber direkt vor der Figur, führt **instanziierte Team-Dungeons** ein und behebt die STT-Probleme auf Mac Safari (sichtbarer Status + Interim-Commit) und iPadOS (Single-Shot-Modus ohne Einfrieren durch Endlos-Restart).
- **0.39.0** überarbeitet Aschengruft und Eisenschlund mit verschlungeneren Nebenkammern, Heilquellen/Schreinen, lesbaren Inschriften, Säulen und neuen 3D-Portalen, führt zwei nicht-klassische Dungeons ein (**Smaragdkaverne** als Höhlenlandschaft mit **Kristallkoloss**, **Sternenriss** als Parallelwelt mit **Astralweber**), ergänzt acht neue Oberflächen-Landmarken, abwechslungsreichere Einzelauftrags-Rotation sowie zwei neue Auftragsreihen (**Kristall und Sternenlicht**, **Schatten über den Bastionen**), baut drei feindliche Bastionen (**Nebelfeste** Geisterschloss, **Nachtschatten** Dunkelelfen-Dorf ohne nutzbare Läden, **Aschenzirkel** Kultistenfeste) samt Bestiarium-Atlas (`wesen.webp`, 41 Arten), entfernt die feste Team-Sperre bei Weltbossen und gewichtet das Karma-System neu (langsamerer positiver Zuwachs, neue negative Handlungen wie friedliche Wildtiere töten, Waldbrand, Boot anzünden, fremdes Gepäck plündern und Stadtwache töten).
- **0.38.3** gibt KI-Abenteurern eigene deutsche Server-TTS-Stimmen, lässt sie lokalen Chat in 12 m Sichtweite auch ohne Anklicken oder `@Name` aufgreifen und anhand ihrer Geschichte und Lage frei über Bitten entscheiden, ergänzt optionale browserseitige Spracheingabe (STT) mit geringer Latenz, Echo-Schutz und direkter Ausführung erkannter Zauber und Fähigkeiten und halbiert Anzahl und Größe der animierten Fische.
- **0.38.2** verbindet Seen, Hauptfluss und Ost-/Südmeer über schiffbare Nebenflüsse, verbreiterte Flussmündungen und automatische Nebenflussbrücken, erzeugt die Weltkarte und Wassertexturen (`karte.webp`, `land.webp`, `outlands.webp`, `water.png`) neu und ergänzt anklickbare Boot-Symbole samt Navigationshilfe auf Welt- und Minikarte.
- **0.38.1** setzt Figuren im privaten Boot hin (ohne Laufanimation), macht die animierten Fische an der Wasseroberfläche in Flüssen, Seen und im Meer sichtbar und erweitert die Verbreitung von Seeschlangen, Riffhaien und Moorkrokodilen auf alle gefährlichen Seen sowie die Saphirküste.
- **0.38.0** erweitert Häuser auf höchstens zwei je Figur (mit Prozentanzeige, sichtbarem Verfall und Abriss samt sicherer Gildenstein-Einlagerung), führt bis zu zwei persistente private Boote in drei Größen mit Segelgestaltung, Team-Mitfahrt, Verfall, Holzreparatur, Brand und Löschung ein, ergänzt animierte Fische sowie Riffhai, Seeschlange und Moorkrokodil mit neuen Schwimm- und Boot-Kampfregeln, zeigt Lebensbalken über Spielern (inkl. PvP) und Monstern, verlängert die Sprengfalle auf 60 s (max. 3 aktiv) und versetzt Dornenwacht auf `24 / 116` weg von Bauer Tammes Hof Goldhalm.
- **0.37.2** ergänzt die Erinnerung an bis zu sechs Niederlagen. Die Figur behält normalerweise ihr Gepäck. In günstigen Fällen schützt sie ihre Fertigkeiten und holt den Beutel selbst zurück. Im Admin-Menü zeigt **Welt verwalten → KI-Abenteurer → Aktualisieren** die letzte Entscheidung.
- **0.37.1** ergänzte eine Vorschau für Biografien mit 47 editierbaren Neigungen, Teamsuche bei Weltgefahren, lokale Gespräche, Ausrüstungswahl und Nachschub.
- **0.37.0** führte KI-Abenteurer mit Spiel- und Schlafzeiten sowie bewirtschaftete Höfe ein. Grafikqualität und Touchsteuerung wurden überarbeitet.

**Konkreter nächster Test für die KI.** In einer lokalen Welt mit zwei Spielern die Bergung nahe einem bewachten Beutel ausprobieren. Einmal hilft ein Verbündeter, einmal nimmt ein Fremder den Beutel. Dann einen Neustart zwischen Tod und Rückkehr prüfen. In `tests/agents.test.js` gibt es dafür die Testfiguren `setup()` und `veteran()`. Die zusätzliche Wegsimulation erreichte 24 von 24 **unbewachten** Orten. Ein längerer Einsatz mit menschlichen Spielern unter Kampfbedingungen steht aus.

Weitere wichtige Prüfungen sind der seltene Zoomfehler auf einem physischen iPad, gemischte Teams auf dem Weg zum Weltboss, die Balance hoher Ränge und die aktuelle Serverkapazität. Die [ältere Lastmessung](../FEATURES.md#lasttest) stammt von der kleineren VM. Die Reihenfolge ergibt sich aus dem nächsten Auftrag.

## Leitlinien für das Spiel

- Eichenwacht ist ein eigenständiges, deutschsprachiges 3D-Sandboxrollenspiel. Freie Bewegung ohne Raster, natürliche Formen, warmes Licht und eine gut sichtbare Figur prägen die Welt. Die [Projektlizenz](../LICENSE.md) erlaubt nichtkommerzielle Nutzung. Beachte die [Rechte an Drittbestandteilen](../THIRD_PARTY.md).
- PC und iPad sind gleichwertige Ziele. Auch während des Laufens müssen Kampf und Karte funktionieren. WASD bewegt die Figur, die Pfeile drehen und neigen die Kamera. Tippe Shift kurz zum Springen oder halte die Taste zum Sprinten. Leertaste greift an, 1 bis 3 lösen Spezialangriffe aus, M öffnet die Karte und V dient zum Auf- und Absteigen. Auf Touch dreht und neigt ein Finger stufenlos, zwei Finger zoomen. Antippen des Bodens startet dort keinen Lauf.
- Fertigkeiten wachsen durch passende Tätigkeiten. Eine Fertigkeit braucht bis Rang 100 rund 100.000 Übungen, davon 5.500 für den letzten Rang. Vergleiche Änderungen über mehrere Ränge, Waffen, bewegte Ziele und Gruppengrößen. [BALANCING.md](../BALANCING.md) enthält reproduzierbare Versuche mit Versionsangaben.
- Charaktere eines Kontos haben eigene Fortschritte und Karten. Nach Verbindungsabbruch gilt die Figur als offline und verlässt nach 60 Sekunden das Team. In der Wildnis bleibt sie angreifbar. Beim Abmelden oder Figurenwechsel verlässt die Figur das Team sofort.
- Die Teamgrenze beträgt fünf. Team und Gilde schützen vor gegenseitigem PvP. Ortschaften sind Schutzzonen. Übungsduelle verwenden getrennte Kopien. Die erkundete Karte bleibt nach der erneuten Anmeldung erhalten. Lange unbesuchte Gebiete werden allmählich dunkler.
- Die erste Adminrolle ist einmalig. Nur der erste Admin kann weitere Admins ernennen oder abberufen. Die Rechte prüft der Server.
- Die Hauptgeschichte führt zum König. Nebenaufträge und NPC-Gespräche sind eigene Systeme. Das Modell liefert Text oder begrenzte Vorschläge. Der Server prüft Ziele, Kosten, Treffer, Freischaltungen und Belohnungen.
- KI-Abenteurer sind als KI erkennbar. Sie dürfen weder Häuser bauen noch Gilden gründen. Böse Figuren dürfen außerhalb von Schutzzonen unter den normalen PvP-Regeln angreifen. Die KI erhält bei direkter Ansprache mit `@Figurenname` die Frage. Andere Chatnachrichten bleiben aus ihrem Modellkontext heraus.

## Wo im Code anfangen

`server/main.js` startet HTTP und WebSocket unter `/welt`. Alle 50 ms aktualisiert `Game.tick` die Welt und der Server sendet Zustandsbilder. `server/game.js` enthält `Game.handle` für Aktionen. Mehrere Spieldatenmodule unter `client/` werden auch vom Server importiert. Halte diese Module im Node-Prozess ohne Browser-Umgebung nutzbar.

| Thema | Einstieg im Repository | Geeignete Tests unter `tests/` |
| --- | --- | --- |
| Verbindung, Konten, Admin, Updates | `server/main.js`, `server/accounts.js`, `server/gm.js`, `client/gate.js`, beidseitig `updates.js` | `network.test.js`, `gm.test.js` |
| Anzeige, Kamera, Eingabe, Animation | `client/client.js`, `ui.js`, `view.js`, `keyboard.js`, `touch.js`, `gestures.js`, `activityPose.js` | `controls.test.js`, `touchplay.test.js`, `activities.test.js` |
| Welt, Karte, Bewegung, Wohnen | `client/land.js`, `client/world.js`, `server/exploration.js`, `server/housing.js`, `server/terrain-upgrade.js` | `landscape.test.js`, `provinces.test.js`, `heights.test.js` |
| Fertigkeiten, Gegenstände, Kampf | `client/progression.js`, `client/gear.js`, `server/combat.js`, `server/projectiles.js`, `server/magic.js`, `server/rewards.js` | `progression.test.js`, `equipment.test.js`, `arsenal.test.js`, `loot.test.js` |
| Team, Gilde, Karma, Duell | `server/teams.js`, `guilds.js`, `karma.js`, `duels.js` | `company.test.js`, `guilds.test.js`, `justice.test.js` |
| KI-Spieler und Bergung | `client/agents.js`, `server/autonomy.js`, `decisions.js`, `navigation.js`, `agentGear.js`, `agentSocial.js`, `agentDefeat.js`, `defeat.js` | `agents.test.js`, `settlers.test.js`, `company.test.js` |
| NPCs, Aufgaben, Sprache | `server/model.js`, `biography.js`, `dialogue.js`, `story.js`, `quests.js`, `crown.js`, `voices.js` | `dialogue.test.js`, `quests.test.js`, `saga.test.js`, `voices.test.js` |
| Gegner und Weltgefahren | `server/events.js`, `assaults.js`, `hunts.js`, `pursuit.js`, `farms.js` | `events.test.js`, `raids.test.js`, `settlers.test.js` |

**Wichtig bei der KI.** `game.db.agents` speichert Profile und Erinnerungen, `game.agents.active` hält Laufzeitdaten. `server/decisions.js` führt reguläre Spielaktionen aus. `server/defeat.js` verwaltet den echten Verlust, `server/agentDefeat.js` entscheidet über die Wahl und sucht ausschließlich den zugehörigen Beutel. `server/teams.js` verwaltet für andere gerettetes Gepäck. Kopiere keine Gegenstände aus Erinnerungen zurück.

## Lokal weiterarbeiten

Node.js ab 22 genügt für Spiel und Tests. Die Laufzeitbibliotheken sind eingecheckt. Starte im Projektstamm. Der folgende Start legt auf Linux und macOS eine eigene temporäre Welt an und schaltet externe Modellaufrufe für diesen Prozess aus.

```sh
git status -sb
git log -5 --oneline
node --version
node --test tests/agents.test.js tests/company.test.js
npm test
```

```sh
testwelt="$(mktemp -d)" && HOST=127.0.0.1 PORT=8080 OPENAI_API_KEY='' SAVE_FILE="$testwelt/world.json" npm start
```

Öffne [die lokale Testwelt](http://127.0.0.1:8080/). Ein normales `npm start` verwendet dauerhaft `data/world.json`. Der Server speichert alle fünf Sekunden per temporärer Datei und Umbenennung sowie beim regulären Beenden. Prüfe Schemaänderungen beim Laden in `new Game(...)` und beim wiederholten Laden derselben Testwelt. Frühere Migrationen finden sich im Konstruktor von `server/game.js`.

Für Gelände und Grafikerzeugung siehe [CONTRIBUTING.md](../CONTRIBUTING.md). `npm run lasttest` startet eine eigene Testwelt. Browserprüfungen in Chromium und WebKit helfen bei Touchfehlern. Kennzeichne gesondert, was auf realer Hardware geprüft wurde.

## GitHub und laufende Welt

**Quellcode.** Das Repository ist öffentlich. Nutze `git diff --cached --check` und prüfe die Dateiliste vor dem Commit. Spieländerungen erhalten eine Version in `package.json`. Der Betreiber arbeitet auf `main` und wünscht zeitnahe Pushes. Für externe Mitwirkende gilt der [Beitragsweg](../CONTRIBUTING.md). Ein neuer Klon reicht für die lokale Entwicklung.

**Betrieb.** Der vorhandene STACKIT-Betrieb wird über [OpenTofu](../infra/README.md#bestehende-installation) verwaltet. Nur der eingerichtete Verwaltungs-Checkout besitzt den zugehörigen privaten Zustand. Verwende für die laufende Welt diesen Checkout und `infra/run`. Ein frischer Klon hat keinen Bezug zu den bestehenden Ressourcen. Die VM verwendet eine separate Datenplatte der Leistungsklasse 4. Der Modelldienst für Dialoge, Aufträge und KI-Spieler läuft über STACKIT Model Serving. Das voreingestellte Modell steht in [infra/release.tf](../infra/release.tf). Die lokale Konfiguration kann davon abweichen. Die Sprachsynthese mit Cache läuft auf der Spiel-VM.

Bei einem beauftragten Spielrelease hat sich diese Reihenfolge bewährt.

1. Tests, Dokumentation und Commit prüfen, auf GitHub veröffentlichen und die Revision auf `origin/main` vergleichen. `infra/deploy.sh` überträgt die von Git erfassten Dateien aus `client/`, `server/` und `package.json`. Halte den Stand von der Planung bis zur Anwendung unverändert.
2. Im eingerichteten `infra/` mit `./run fmt -check`, `./run validate` und `./run plan -out=.private/release.tfplan` prüfen. Bei 0.37.2 ersetzte der Plan nur `terraform_data.release` und `terraform_data.live[0]`. Änderungen an VM, Datenplatte oder Netzwerk separat bewerten.
3. Mount von `/var/lib/eichenwacht` prüfen. Die aktuelle `world.json` vor dem Neustart privat sichern, Prüfsumme und Lesbarkeit kontrollieren. Die Sicherung testweise mit dem neuen Code im Speicher laden. `.private/import.json` ist für eine erstmalige Übernahme vorgesehen. Sie gehört bei normalen Updates nicht in den Ablauf.
4. Den geprüften Plan im eingerichteten Checkout mit `./run apply .private/release.tfplan` anwenden. `infra/activate.sh` startet den Dienst neu. Prüfe Mount, `eichenwacht` und `nginx`, [HTTPS ohne IP-Umleitung](https://eisenwacht.klue.de/), [Version und Build](https://eisenwacht.klue.de/version.json) sowie die erste Nachricht über `wss://eisenwacht.klue.de/welt`. Der Build ist ein Inhaltswert und unterscheidet sich von der Git-Revision.
5. Prüfe die bestehenden Figuren, Rollen, Gegenstände, Fähigkeiten und erkundeten Karten sowie einen anschließenden OpenTofu-Plan. Bei Abweichungen beide Spielstände erhalten und die Ursache prüfen. Reine Änderungen an den hier verlinkten Dokumenten und am lokalen Kontextwerkzeug ändern das Spielrelease nicht.

**Vertraulichkeit.** Veröffentliche nur den Projektstand. Spielstände, Kennwörter, Konten, private Gesprächsverläufe, Schlüssel, Admin-Codes, interne Adressen, lokale Konfigurationen, Sicherungen und OpenTofu-Zustand samt Plänen bleiben privat. Das gilt auch für Logs, Screenshots und Chatübergaben.

## Übergabe fortführen

Nach einer bestätigten Veröffentlichung oben Datum, Version, Spielcommit und tatsächlich ausgeführte Prüfungen nachtragen. Für das Kurzbriefing die Überschrift `Letzter bestätigter Stand`, die fett gesetzte Versionsnummer und einen Link zum vollständigen GitHub-Commit beibehalten. Bei unterbrochener Arbeit den Übergabepunkt durch das offene Ziel, die bereits geänderten Dateien, den ersten reproduzierbaren Fehler und den nächsten Schritt ersetzen. Die vollständige Funktionsliste und die langfristigen Aufgaben bleiben in [FEATURES.md](../FEATURES.md). [AGENTS.md](../AGENTS.md) fasst die Arbeitsweise zusammen.
