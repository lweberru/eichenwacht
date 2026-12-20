"""Smoke check for the installed local Whisper STT environment."""
from pathlib import Path
import sys
import numpy as np
from faster_whisper import WhisperModel

home = Path(sys.argv[1])
model = WhisperModel(
    str(home / "model"),
    device="cpu",
    compute_type="int8",
    cpu_threads=1,
    num_workers=1,
    local_files_only=True,
)
silence = np.zeros(8000, dtype=np.float32)
list(model.transcribe(silence, language="de", beam_size=1, without_timestamps=True)[0])
