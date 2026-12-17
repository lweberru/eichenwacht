# Drittbestandteile

Die Lizenz von Eichenwacht lässt die folgenden Bedingungen unberührt.

| Bestandteil | Dateien | Lizenz |
| --- | --- | --- |
| [Three.js](https://threejs.org/) | client/vendor/three.*.js | [MIT](client/vendor/THREE-LICENSE.txt) |
| [ws](https://github.com/websockets/ws) | server/vendor/ws/ | [MIT](server/vendor/ws/LICENSE) |
| [TweetNaCl.js](https://github.com/dchest/tweetnacl-js) | client/vendor/nacl.js und server/vendor/nacl.cjs | [Unlicense](client/vendor/nacl-LICENSE.txt) |
| [Cinzel](https://fonts.google.com/specimen/Cinzel) | client/vendor/cinzel.woff2 | [SIL Open Font License](client/vendor/cinzel-LICENSE.txt) |
| [Inter](https://fonts.google.com/specimen/Inter) | client/vendor/inter.woff2 und body.woff2 | [SIL Open Font License](client/vendor/inter-LICENSE.txt) |

Der [Bildnachweis](client/art/Bildnachweis.md) dokumentiert die Erzeugung der Titelgrafik und Symbole. Die Landschaft, Modelle, Musik und Geräusche werden mit Projektcode erzeugt.

## Deutsche Serverstimmen

Das Deployment installiert [Piper](https://github.com/OHF-Voice/piper1-gpl) als separaten Python-Prozess (GPL-3.0) und das Sprachmodell [de_DE-mls-medium von Michael Hansen](https://huggingface.co/rhasspy/piper-voices/blob/890beba2eedb4aa016bdea94cd4f8b0b47dfd359/de/de_DE/mls/medium/MODEL_CARD). Der Modellbestand ist auf Hugging Face mit MIT gekennzeichnet. Die Modellkarte nennt [Multilingual LibriSpeech, Pratap et al.](https://www.openslr.org/94/) als Trainingsdatensatz unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Das [ONNX-Paket](https://github.com/onnx/onnx) ergänzt im lokalen Modell eine Steuerung für die Dauer der Laute. Die synthetische Sprache wird für Spieltexte neu erzeugt und mit [lameenc](https://pypi.org/project/lameenc/) als MP3 kodiert. Bibliotheken und Gewichte werden separat heruntergeladen. Die Versionen und Prüfsummen stehen unter [server/voice](server/voice).
