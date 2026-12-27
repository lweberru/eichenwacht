# Drittbestandteile

Die Lizenz von Eichenwacht lässt die folgenden Bedingungen unberührt.

| Bestandteil | Dateien | Lizenz |
| --- | --- | --- |
| [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) | client/vendor/qrcode.js | [MIT](client/vendor/qrcode-LICENSE.txt) |
| [Three.js](https://threejs.org/) | client/vendor/three.*.js | [MIT](client/vendor/THREE-LICENSE.txt) |
| [ws](https://github.com/websockets/ws) | server/vendor/ws/ | [MIT](server/vendor/ws/LICENSE) |
| [TweetNaCl.js](https://github.com/dchest/tweetnacl-js) | client/vendor/nacl.js und server/vendor/nacl.cjs | [Unlicense](client/vendor/nacl-LICENSE.txt) |
| [Cinzel](https://fonts.google.com/specimen/Cinzel) | client/vendor/cinzel.woff2 | [SIL Open Font License](client/vendor/cinzel-LICENSE.txt) |
| [Inter](https://fonts.google.com/specimen/Inter) | client/vendor/inter.woff2 und body.woff2 | [SIL Open Font License](client/vendor/inter-LICENSE.txt) |

Der [Bildnachweis](client/art/Bildnachweis.md) dokumentiert die Erzeugung der Titelgrafik und Symbole. Die Landschaft, Modelle und Geräusche werden mit Projektcode erzeugt.

## Instrumente und Musik

Die Stücke in [songbook.js](client/songbook.js) und [battle.js](client/battle.js) sind eigene Kompositionen für Eichenwacht. Die einzelnen Instrumententöne in `client/orchestra.mp3` stammen aus der [VS Chamber Orchestra Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) unter [CC0 1.0](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE). Sam Gossner und Simon Dalzell haben die Töne aufgenommen, Elan Hickler von Soundemote hat sie geschnitten. Die freien Aufnahmen bleiben von der Projektlizenz unberührt.

[tools/orchestra.py](tools/orchestra.py) enthält die Auswahl und die Originalpfade. Das Skript kürzt die Töne, gleicht Pegel und Stimmung an und erstellt aus dem lokalen Quellbestand die MP3 mit dem zugehörigen Verzeichnis `client/samples.js`. Zum Spielen ist kein Download bei einem Dritten nötig. Für eine neue Instrumentenbank die Versionsnummer in der Adresse der MP3 in [orchestra.js](client/orchestra.js) erhöhen.

### Hörraum und Weltbosse

Die fünfzehn Aufnahmen in `client/recordings/` sind für Eichenwacht KI-generiert. Zu den ersten vier Aufnahmen kamen mit 1.3.9 fünf instrumentale Stücke für die Landschaften und Städte hinzu. Mit 1.3.11 kamen sechs instrumentale Kampfstücke hinzu. Sie wurden mit Sound für Eichenwacht erzeugt, geschnitten und im Pegel angepasst. Die Titel stehen in [recordings.js](client/recordings.js). Die interaktive Musik in `client/rootKing/` und `client/bossMusic/` besteht aus acht eigenen Kompositionen mit den oben aufgeführten freien Instrumenten. [Wurzelkönig](tools/audio/roots.mjs), [sieben weitere Weltbosse](tools/audio/bosses.mjs) und [Mischung](tools/audio/root_mix.py) enthalten auch die jeweiligen Siegesstücke. Die [Geräusche](tools/audio/foley.py) in `client/foley/` sind synthetisch erzeugte Originaleffekte. Die dreiteilige Monobibliothek für den Spielclient und die 16 Stereovorschauen entstehen im gleichen Skript. Der Hall im Spiel wird lokal berechnet.

### Wirtshauslieder

**Gesang mit CHiAKi (DiffSinger)**, Stimme von Suzukaze Chiaki. Die 28 eigenen Lieder in [client/innSongs](client/innSongs/) liegen als deutsche und englische Stereomischungen mit Begleitung aus den oben genannten Instrumenten vor. Bei Weitergabe die Nennung der Singstimme beibehalten, etwa im Abspann, in der Beschreibung oder auf einer zugehörigen Seite. Es gelten die [Bedingungen für CHiAKi](https://chiaki.ch/en/character/chiaki) der verwendeten Version 1.8.3. Die Stimmbibliothek ist nicht Bestandteil des Spiels.

## Serverstimmen

Das Deployment installiert [Piper](https://github.com/OHF-Voice/piper1-gpl) als separaten Python-Prozess (GPL-3.0) und das Sprachmodell [de_DE-mls-medium von Michael Hansen](https://huggingface.co/rhasspy/piper-voices/blob/890beba2eedb4aa016bdea94cd4f8b0b47dfd359/de/de_DE/mls/medium/MODEL_CARD). Der Modellbestand ist auf Hugging Face mit MIT gekennzeichnet. Die Modellkarte nennt [Multilingual LibriSpeech, Pratap et al.](https://www.openslr.org/94/) als Trainingsdatensatz unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Das [ONNX-Paket](https://github.com/onnx/onnx) ergänzt im lokalen Modell eine Steuerung für die Dauer der Laute. Die synthetische Sprache wird für Spieltexte neu erzeugt und mit [lameenc](https://pypi.org/project/lameenc/) als MP3 kodiert. Bibliotheken und Gewichte werden separat heruntergeladen. Die Versionen und Prüfsummen stehen unter [server/voice](server/voice).

Für die deutschen Rollen des Chronisten und Tharions kommt außerdem [Piper de_DE-thorsten-high](https://huggingface.co/rhasspy/piper-voices/blob/890beba2eedb4aa016bdea94cd4f8b0b47dfd359/de/de_DE/thorsten/high/MODEL_CARD) zum Einsatz. Die Modellkarte nennt als Datensatz [Thorsten-Voice von Thorsten Müller](https://github.com/thorstenMueller/Thorsten-Voice) unter [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Die Modellgewichte werden beim Einrichten des Servers mit den in `server/voice/install.sh` hinterlegten Prüfsummen abgeglichen.

Für Englisch lädt das Deployment zusätzlich [en_US-libritts_r-medium](https://huggingface.co/rhasspy/piper-voices/blob/890beba2eedb4aa016bdea94cd4f8b0b47dfd359/en/en_US/libritts_r/medium/MODEL_CARD) aus demselben Piper-Modellbestand. Laut Modellkarte wurde es mit [LibriTTS-R von Yuma Koizumi und weiteren Mitwirkenden](https://www.openslr.org/141/) trainiert. Der Datensatz steht unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Eichenwacht nutzt das englische Modell unverändert und ordnet den Rollen feste Stimmen zu.

Für französische Rollen verwendet der Server [Piper fr_FR-mls-medium](https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/mls/medium/MODEL_CARD) mit [Multilingual LibriSpeech, Pratap et al.](https://www.openslr.org/94/) unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Die spanischen Stimmen stammen aus [Piper es_ES-sharvard-medium](https://huggingface.co/rhasspy/piper-voices/blob/main/es/es_ES/sharvard/medium/MODEL_CARD) mit [SHARVARD, Universität Edinburgh](https://datashare.ed.ac.uk/handle/10283/574) unter [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Wir nutzen die unveränderten Modelle lokal zur Synthese eigener Texte, passen Sprechtempo und Pausen an und kodieren das Ergebnis als MP3.

## Lokale Spracherkennung (STT)

Für die browserunabhängige Freihand-Spracheingabe installiert das Deployment [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (MIT) mit [CTranslate2](https://github.com/OpenNMT/CTranslate2) (MIT) als separaten lokalen Python-Prozess sowie das quantisierte Modell [Systran/faster-whisper-small](https://huggingface.co/Systran/faster-whisper-small) (basierend auf OpenAI Whisper, MIT). Sprachclips werden ausschließlich im Arbeitsspeicher verarbeitet und nicht auf der Festplatte gespeichert. Installationsskript und Prüfsummen liegen unter [server/stt](server/stt).
