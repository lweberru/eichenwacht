"""One resident CPU Whisper STT worker with an in-memory per-session acoustic command cache."""
import base64
from collections import OrderedDict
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

SR = 16000
N_FFT = 512
WIN = 400  # 25 ms
HOP = 160  # 10 ms
N_MELS = 20
FP_FRAMES = 28

PROMPT = (
    "Eichenwacht, Lichtfurt, Frostwacht, Dornhafen, Goldhain, Falkenfels. "
    "Bewohner: Mira, Jorik, Nele, Ida, Brann, Tilda, Arvo, Senn, Lene, Alrik, Kuno, Hanne, Oda, Tamo, Pera, Vale, Aldren, Siva, Ruen. "
    "Zauber: Feuerkugel, Heilung, Frostlanze, Mondschutz, Donnerkeil, Quellsegen, Heimkehr, Feuerring, Blutpakt, Kettenblitz, "
    "Eissturm, Sternenfall, Lebensstrom, Chor des Lebens, Sternenwall, Feuerwand, Eisfläche, Windwirbel, Meteoritenschauer, "
    "Eisregen, Sprengfalle, Unsichtbarkeit, Verkleidung, Laternenlicht, Teamportal. "
    "Handwerk & Tränke: Heiltrank brauen, Mondtrank, Ausdauertrank, Windtrank, Steinhaut, Bärenkraft, Lebensquell, Sternenelixier, "
    "Brot backen, Landbrot, Braten kochen, Dietrich herstellen, Bausatz, Fackel, Verband, Pfeile schnitzen, Stahlklinge schmieden, "
    "Reiserune, Hirtenflöte, Reiselaute. "
    "Fertigkeiten: Holz fällen, Erz abbauen, Kräuter sammeln, Angeln, Zähmen, Meditation, Spurensuche, Verbergen, Vermessen, "
    "Musizieren, Lagerfeuer, Aufsteigen, Absteigen, Schlafen, Rasten, Abmelden, Stopp, Hallo, Tschüss."
)

HALLUCINATIONS = re.compile(
    r"^(untertitel.*|vielen dank.*zuschauen.*|danke fürs zuschauen.*|copyright.*|"
    r"bis zum nächsten mal\.?|abonnier.*|www\..*|amara\.org.*|\.+|,+|!+|\?+)$",
    re.IGNORECASE,
)


def _mel_filterbank():
    def hz_to_mel(hz):
        return 2595.0 * np.log10(1.0 + hz / 700.0)

    def mel_to_hz(m):
        return 700.0 * (10.0 ** (m / 2595.0) - 1.0)

    mels = np.linspace(hz_to_mel(80.0), hz_to_mel(7600.0), N_MELS + 2)
    bins = np.floor((N_FFT + 1) * mel_to_hz(mels) / SR).astype(int)
    fb = np.zeros((N_MELS, N_FFT // 2 + 1), dtype=np.float32)
    for i in range(N_MELS):
        a, b, c = bins[i], bins[i + 1], bins[i + 2]
        if b > a:
            fb[i, a:b] = (np.arange(a, b) - a) / (b - a)
        if c > b:
            fb[i, b:c] = (c - np.arange(b, c)) / (c - b)
    return fb


MEL_FB = _mel_filterbank()
HANN = np.hanning(WIN).astype(np.float32)


def trim_silence(audio: np.ndarray) -> np.ndarray:
    if audio.size < WIN:
        return audio
    n = (audio.size - WIN) // HOP + 1
    idx = np.arange(WIN)[None, :] + np.arange(n)[:, None] * HOP
    energy = np.sqrt(np.mean(audio[idx] ** 2, axis=1))
    peak = float(np.max(energy))
    if peak < 0.008:
        return np.zeros(0, dtype=np.float32)
    active = np.where(energy >= max(0.007, peak * 0.14))[0]
    if active.size == 0:
        return np.zeros(0, dtype=np.float32)
    start = max(0, int(active[0]) * HOP - 1280)
    end = min(audio.size, int(active[-1]) * HOP + WIN + 1280)
    return audio[start:end]


def fingerprint(audio: np.ndarray):
    dur = audio.size / SR
    if dur < 0.22 or dur > 1.95:
        return None
    n = (audio.size - WIN) // HOP + 1
    if n < 8:
        return None
    idx = np.arange(WIN)[None, :] + np.arange(n)[:, None] * HOP
    frames = audio[idx] * HANN[None, :]
    power = np.abs(np.fft.rfft(frames, n=N_FFT, axis=1)) ** 2
    mel = np.log1p(power @ MEL_FB.T * 100.0)
    # Resample time axis to fixed FP_FRAMES steps and L2-normalize each frame after CMVN
    pos = np.linspace(0, n - 1, FP_FRAMES)
    lo = np.floor(pos).astype(int)
    hi = np.minimum(n - 1, lo + 1)
    frac = (pos - lo)[:, None]
    feat = mel[lo] * (1.0 - frac) + mel[hi] * frac
    feat -= np.mean(feat, axis=0, keepdims=True)
    norms = np.linalg.norm(feat, axis=1, keepdims=True) + 1e-6
    return (feat / norms).astype(np.float32), dur


def dtw_similarity(a: np.ndarray, b: np.ndarray, band: int = 4) -> float:
    # Cosine similarity matrix (T x T) and banded DTW over fixed 28 frames (~2 ms).
    sim = a @ b.T
    t = sim.shape[0]
    dp = np.full((t + 1, t + 1), -1e9, dtype=np.float32)
    dp[0, 0] = 0.0
    for i in range(1, t + 1):
        j0 = max(1, i - band)
        j1 = min(t, i + band)
        for j in range(j0, j1 + 1):
            dp[i, j] = sim[i - 1, j - 1] + max(dp[i - 1, j], dp[i, j - 1], dp[i - 1, j - 1])
    return float(dp[t, t] / t)


# Private in-memory per-session acoustic cache for repeated short commands (never saved to disk).
SESSION_CACHE: OrderedDict[str, list] = OrderedDict()
MAX_SESSIONS = 64
MAX_TEMPLATES = 40
MAX_PER_PHRASE = 3


def lookup_cache(sid: str, fp_info):
    if not sid or fp_info is None:
        return None
    entries = SESSION_CACHE.get(sid)
    if not entries:
        return None
    SESSION_CACHE.move_to_end(sid)
    fp, dur = fp_info
    best_by_text = {}
    for text, tpl_fp, tpl_dur in entries:
        ratio = dur / max(0.1, tpl_dur)
        if ratio < 0.68 or ratio > 1.48:
            continue
        score = dtw_similarity(fp, tpl_fp)
        if score > best_by_text.get(text, -1.0):
            best_by_text[text] = score
    if not best_by_text:
        return None
    ranked = sorted(best_by_text.items(), key=lambda kv: kv[1], reverse=True)
    top_text, top_score = ranked[0]
    second_score = ranked[1][1] if len(ranked) > 1 else 0.0
    if top_score >= 0.87 and (len(ranked) == 1 or top_score - second_score >= 0.045):
        return top_text
    return None


def remember_cache(sid: str, text: str, fp_info):
    if not sid or fp_info is None or not text:
        return
    words = text.strip().split()
    if len(words) < 1 or len(words) > 3 or len(text) > 36:
        return
    fp, dur = fp_info
    entries = SESSION_CACHE.get(sid)
    if entries is None:
        entries = []
        SESSION_CACHE[sid] = entries
        while len(SESSION_CACHE) > MAX_SESSIONS:
            SESSION_CACHE.popitem(last=False)
    else:
        SESSION_CACHE.move_to_end(sid)
    same = [i for i, e in enumerate(entries) if e[0] == text]
    if len(same) >= MAX_PER_PHRASE:
        entries.pop(same[0])
    entries.append((text, fp, dur))
    while len(entries) > MAX_TEMPLATES:
        entries.pop(0)


def transcribe_pcm(raw: bytes, sid: str = "", cacheable: bool = True):
    if len(raw) < 3200 or len(raw) % 2 != 0:
        return "", False
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    trimmed = trim_silence(audio)
    if trimmed.size < 2400:
        return "", False

    fp_info = fingerprint(trimmed) if cacheable else None
    if cacheable and fp_info is not None:
        hit = lookup_cache(sid, fp_info)
        if hit is not None:
            return hit, True

    short = trimmed.size < int(2.6 * SR)
    segments, _ = model.transcribe(
        trimmed,
        language="de",
        beam_size=1,
        best_of=1,
        temperature=0.0,
        condition_on_previous_text=False,
        without_timestamps=True,
        no_speech_threshold=0.65,
        max_new_tokens=24 if short else 80,
        initial_prompt=PROMPT,
    )
    text = " ".join(seg.text.strip() for seg in segments if seg.text).strip()
    text = re.sub(r"\s+", " ", text)
    if not text or HALLUCINATIONS.match(text):
        return "", False
    text = text[:160]
    if cacheable and fp_info is not None:
        remember_cache(sid, text, fp_info)
    return text, False


sys.stdout.write(json.dumps({"ready": True}) + "\n")
sys.stdout.flush()

for line in sys.stdin:
    try:
        req = json.loads(line)
        if req.get("clear"):
            SESSION_CACHE.pop(str(req["clear"]), None)
            out = {"cleared": True}
        else:
            raw = base64.b64decode(req["pcm"], validate=True)
            sid = str(req.get("sid") or "")
            cacheable = bool(req.get("cache", True))
            text, cached = transcribe_pcm(raw, sid, cacheable)
            out = {"text": text, "cached": cached}
    except Exception as exc:
        out = {"error": str(exc)[:120]}
    sys.stdout.write(json.dumps(out, ensure_ascii=False) + "\n")
    sys.stdout.flush()
