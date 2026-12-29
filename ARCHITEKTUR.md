# Eichenwacht · System und Architektur

Diese Übersicht beantwortet die häufigste technische Grundfrage zum Projekt: **Auf welchem Spieleserver oder Standard-System basiert Eichenwacht?**

**Kurzfassung:** Eichenwacht basiert auf **keinem fertigen Spieleserver-Framework und keiner Standard-Game-Engine** (wie Unity, Unreal, Godot, Colyseus, Nakama, Photon oder einem bestehenden MMO-Emulator). Das Spiel ist eine **vollständige Eigenentwicklung in reinem JavaScript (ES-Module)** mit bewusst minimalen, direkt im Repository eingecheckten Bibliotheken.

[CPU und GPU im Überblick](docs/lernarena-infrastruktur.svg) · [Kampf-KI und neuronales Netz](docs/LERNARENA-TECHNIK.md) · [Zielarchitektur für Eichenwacht](docs/LERNARENA-TECHNIK.md#5-meine-bevorzugte-architektur-für-eichenwacht) · [Betrieb der Lernarena](docs/LERNARENA.md#technische-architektur) · [Datenfluss als Bild](docs/lernarena-architektur.svg)

[Zur Spiel- und Entwickleranleitung](README.md) · [Funktionsstand](FEATURES.md) · [Projektübergabe](docs/UEBERGABE.md) · [Drittbestandteile & Lizenzen](THIRD_PARTY.md)

## Überblick auf einen Blick

| Schicht | Umsetzung in Eichenwacht |
| --- | --- |
| Spieleserver | Einzelner **Node.js-Prozess (≥ 22)** ohne externe npm-Laufzeitabhängigkeiten (`package.json` hat keine `dependencies`). |
| Simulationsmodell | **Server-autoritäre Echtzeit-Simulation** mit festem **20-Hz-Takt** (50 ms je Schritt in `Game.tick`). |
| Netzwerk & Protokoll | Eingebautes `node:http` liefert den Client aus; Echtzeit-Kommunikation läuft über WebSockets (`/welt`) mit eingechecktem [`ws`](server/vendor/ws/). |
| Kryptografie & Konten | Eingechecktes [`TweetNaCl.js`](THIRD_PARTY.md) für verschlüsselten Login-Transport sowie Node.js `scrypt` mit eigenem Salt je Konto. |
| Speicherung / Persistenz | Keine externe Datenbank (kein SQL/Redis). Der Weltzustand liegt im Arbeitsspeicher und wird alle 5 Sekunden atomar (über temporäre Datei + Umbenennung) in eine einzelne Datei **`world.json`** geschrieben. |
| 3D-Client | Direkt geladene Browser-ES-Module **ohne Build-Step, Bundler oder UI-Framework** (kein React, Vite, Webpack). Einzige 3D-Bibliothek ist eingechecktes **[Three.js](client/vendor/)**. |
| 3D-Modelle, Welt & Audio | Figuren, Kreaturen, Gebäude, Boote, Dungeons, Gelände und Effekte werden prozedural im eigenen Code erzeugt; Musik und Effekte laufen über die Web Audio API. |
| Gemeinsame Spiellogik | Zentrale Regel- und Weltdatenmodule unter `client/` werden sowohl vom Browser als auch direkt vom Node.js-Server importiert. |

## Der Spieleserver (`server/`)

- **Einstieg (`server/main.js`):** Startet HTTP/HTTPS für die Auslieferung von `client/` und hängt den WebSocket-Server unter `/welt` an denselben Port.
- **Autoritative Regeln (`server/game.js` und Fachmodule):** Alle spielrelevanten Entscheidungen – Bewegung, Kollision, Sichtlinien, Kampf, Flugzeit von Geschossen, Zauber, Beute, Handel, Hausbau, Boote, Teams, Gilden, Karma, Quests und KI-Aktionen – prüft und berechnet der Server. Menschliche Spieler und KI-Abenteurer nutzen dieselben Aktionen, Kosten und Berechtigungen.
- **Simulationsschleife:** Alle 50 ms aktualisiert der Server Spieler, Monster, Wachen, Geschosse, Flächenzauber, Wetter, Tageszeit und Ereignisse und sendet kompakte Zustandsbilder an die verbundenen Clients.
- **Flache JSON-Persistenz:** Konten, Figuren, Inventare, Häuser, Boote, Gilden, Erkundungskarten, Spawnpunkte und KI-Profile liegen in einer einzigen `world.json`. Schema-Erweiterungen werden beim Laden über einmalige, versionsgesicherte Migrationen in `new Game(...)` nachgezogen.

## Der Client (`client/`)

- **Null-Build-Ansatz:** Der Browser lädt `client/index.html` und die ES-Module direkt vom Spieleserver. Änderungen sind ohne Kompilier- oder Bundler-Pipeline sofort testbar.
- **Darstellung & Bedienung:** Three.js übernimmt das WebGL-2-Rendering. Außenansicht, Ich-Perspektive, Kamera, Tastatur, Maus und gleichzeitige Touchgesten für Tablets/iPads sind direkt im Clientcode umgesetzt.
- **Geteilte Module:** Dateien wie `client/land.js`, `client/world.js`, `client/depths.js`, `client/labyrinth.js`, `client/progression.js`, `client/gear.js`, `client/boats.js` und `client/frontier.js` dürfen keine Browser-spezifischen APIs auf Top-Level voraussetzen, damit der Node.js-Server exakt dieselben Koordinaten, Höhen, Kollisionen und Werte verwendet wie der Client.

## Optionale Zusatzdienste im Live-Betrieb

Im lokalen Einzelbetrieb genügt ein einfacher Aufruf von `node server/main.js` (ohne weitere Dienste). Für den öffentlichen Betrieb (z. B. unter [eichenwacht.klue.de](https://eichenwacht.klue.de/), siehe [infra/README.md](infra/README.md)) laufen ergänzend:

- **nginx** als Reverse Proxy mit HTTPS/TLS (Let’s Encrypt) und WebSocket-Weiterleitung (`wss://…/welt`) vor dem lokal gebundenen Node.js-Prozess mit privat verwalteter Bereitstellung. [Hinweise für Betreiber](infra/README.md).
- **Piper** (separater lokaler Python-/ONNX-Prozess) für die deutschen Server-Stimmen (TTS) mit Cache auf der VM.
- **OpenAI-kompatible Modell-API** für freie NPC-Gespräche, optionale Einzelauftrags-Vorschläge, Wellentaktik und Zielplanung/Gespräche der KI-Abenteurer. Fällt das Modell aus, läuft das Spiel mit lokalen Regeln und Standardtexten weiter.
- **faster-whisper (STT):** Separater lokaler Python-/CTranslate2-Prozess (`whisper-small`, `int8`, Deutsch) auf der VM. Der Browser misst lokal den Mikrofonpegel (VAD mit einstellbarer Sprachschwelle und Mute-Button) und sendet nur kurze 16-kHz-Sprachclips im Arbeitsspeicher per WebSocket – browserunabhängig auf Mac, PC und iPad.

## Bewusste Stärken und Grenzen dieser Bauweise

- **Stärken:** Sehr geringe Einstiegshürde (nur Node.js ≥ 22 nötig, keine Datenbank, kein Build-System, keine externen Paketketten), volle Kontrolle über Spielgefühl, Latenz und jede einzelne Regel, sowie schnelle automatisierte Tests (`npm test`) in wenigen Sekunden.
- **Grenzen:** Der monolithische Einzelprozess mit einer `world.json`-Datei ist bewusst auf **kleine bis mittlere Spielergruppen** auf einer einzelnen Maschine ausgelegt. Eine automatische horizontale Skalierung über mehrere Serverknoten oder Shards ist nicht Bestandteil dieser Architektur. Orientierungswerte zur Last finden sich im [Lasttest-Abschnitt von FEATURES.md](FEATURES.md#lasttest).
