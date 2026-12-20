"""One resident CPU Whisper STT worker. Read a line of JSON with base64 16kHz PCM16, return text."""
import base64
import json
import os
from pathlib import Path
import re
import sys

import numpy as np
from faster_whisper import WhisperModel

os.nice(10)
home = Path(sys.argv[1])
model = WhisperModel(
    str(home / "model"),
    device="cpu",
    compute_type="int8",
    cpu_threads=2,
    num_workers=1,
    local_files_only=True,
)

PROMPT = (
    "Eichenwacht, Lichtfurt, Frostwacht, Dornhafen, Goldhain, Falkenfels. "
    "Zauber: Feuerkugel, Heilung, Frostlanze, Mondschutz, Donnerkeil, Quellsegen, Heimkehr, "
    "Feuerring, Blutpakt, Kettenblitz, Eissturm, Sternenfall, Lebensstrom, Chor des Lebens, "
    "Sternenwall, Feuerwand, Eisfläche, Windwirbel, Meteoritenschauer, Eisregen, Sprengfalle, "
    "Unsichtbarkeit, Verkleidung, Laternenlicht, Teamportal. "
    "Fähigkeiten: Meditation, Spurensuche, Kartografie, Verbergen, Musizieren, Fährtenlesen, "
    "Sprung, Fackel, Reittier, Stopp, Hallo, komm mit, folge mir."
)

HALLUCINATIONS = re.compile(
    r"^(untertitel.*|vielen dank.*zuschauen.*|danke fürs zuschauen.*|copyright.*|"
    r"bis zum nächsten mal\.?|abonnier.*|www\..*|amara\.org.*|\.+|,+|!+|\?+)$",
    re.IGNORECASE,
)


def transcribe_pcm(raw: bytes) -> str:
    if len(raw) < 3200 or len(raw) % 2 != 0:
        return ""
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    rms = float(np.sqrt(np.mean(audio * audio)))
    if not np.isfinite(rms) or rms < 0.004:
        return ""
    segments, _ = model.transcribe(
        audio,
        language="de",
        beam_size=1,
        best_of=1,
        temperature=0.0,
        condition_on_previous_text=False,
        without_timestamps=True,
        no_speech_threshold=0.65,
        initial_prompt=PROMPT,
    )
    text = " ".join(seg.text.strip() for seg in segments if seg.text).strip()
    text = re.sub(r"\s+", " ", text)
    if not text or HALLUCINATIONS.match(text):
        return ""
    return text[:160]


sys.stdout.write(json.dumps({"ready": True}) + "\n")
sys.stdout.flush()

for line in sys.stdin:
    try:
        req = json.loads(line)
        raw = base64.b64decode(req["pcm"], validate=True)
        out = {"text": transcribe_pcm(raw)}
    except Exception as exc:
        out = {"error": str(exc)[:120]}
    sys.stdout.write(json.dumps(out, ensure_ascii=False) + "\n")
    sys.stdout.flush()
