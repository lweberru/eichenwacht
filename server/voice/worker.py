"""One serial CPU worker for the four languages. No dialogue on disk."""
import base64
from functools import cache
import json
import os
from pathlib import Path
import sys

import lameenc
import numpy as np
import onnxruntime as ort
from piper import PiperVoice
from piper.config import PiperConfig, SynthesisConfig

os.nice(8)
home = Path(sys.argv[1])
opt = ort.SessionOptions()
opt.intra_op_num_threads = opt.inter_op_num_threads = 1
with (home / "de_DE-mls-medium.onnx.json").open(encoding="utf-8") as f:
    config = PiperConfig.from_dict(json.load(f))
voice = PiperVoice(config=config, session=ort.InferenceSession(
    str(home / "speech.onnx"), sess_options=opt, providers=["CPUExecutionProvider"]))

# German MLS can turn a short utterance into unrelated sounds. Give its text
# encoder a fluent lead-in, with zero duration for every token before the space.
context = voice.phonemize(
    "Auf dem Weg in die Stadt sah ich viele Menschen, die sich dort versammelt hatten."
)[0]
# phonemes_to_ids includes BOS and trailing EOS. The joint input has only one EOS.
context_ids = len(voice.phonemes_to_ids(context)) - 1


@cache
def english_voice():
    # Load only once, on demand. A missing English model must not disable German voices.
    model = home / "en_US-libritts_r-medium.onnx"
    with model.with_suffix(".onnx.json").open(encoding="utf-8") as f:
        cfg = PiperConfig.from_dict(json.load(f))
    if cfg.sample_rate != config.sample_rate or cfg.num_speakers != 904:
        raise ValueError("Unexpected LibriTTS-R model")
    return PiperVoice(config=cfg, session=ort.InferenceSession(
        str(model), sess_options=opt, providers=["CPUExecutionProvider"]))


@cache
def thorsten_voice():
    model = home / "de_DE-thorsten-high.onnx"
    with model.with_suffix(".onnx.json").open(encoding="utf-8") as f:
        cfg = PiperConfig.from_dict(json.load(f))
    if cfg.sample_rate != config.sample_rate or cfg.num_speakers != 1:
        raise ValueError("Unexpected Thorsten High model")
    return PiperVoice(config=cfg, session=ort.InferenceSession(
        str(model), sess_options=opt, providers=["CPUExecutionProvider"]))


@cache
def extra_voice(lang):
    filename, speakers = {
        "fr": ("fr_FR-mls-medium.onnx", 125),
        "es": ("es_ES-sharvard-medium.onnx", 2),
    }[lang]
    model = home / filename
    with model.with_suffix(".onnx.json").open(encoding="utf-8") as f:
        cfg = PiperConfig.from_dict(json.load(f))
    if cfg.sample_rate != config.sample_rate or cfg.num_speakers != speakers:
        raise ValueError("Unexpected voice model")
    return PiperVoice(config=cfg, session=ort.InferenceSession(
        str(model), sess_options=opt, providers=["CPUExecutionProvider"]))


def sentences(text, model=voice):
    # Brackets in chat are literal text, never Piper raw phoneme instructions.
    for phrase in model.phonemize(text.replace("[", " ").replace("]", " ")):
        if not any(p.isalpha() for p in phrase):
            continue
        # Bound attention cost for long, unpunctuated replies. Prefer clause breaks.
        while len(phrase) > 200:
            cuts = [i for i in range(90, 181) if phrase[i] == " "]
            if not cuts:
                break
            cut = max(cuts, key=lambda i: (phrase[i-1] in ",:;", i))
            yield phrase[:cut]
            phrase = phrase[cut+1:]
        yield phrase


def render(speaker, phrase, model=voice, profile=None):
    if profile == "thorsten":
        # Single speaker without the MLS context mask. Keep the same bounded
        # sentence processing and sample normalization as in the audition.
        audio = model.phoneme_ids_to_audio(model.phonemes_to_ids(phrase), SynthesisConfig(
            length_scale=1.03, noise_scale=0.55, noise_w_scale=0.56))
        return audio / max(float(np.max(np.abs(audio))), 1e-8)
    if model is not voice:
        # Vary pace and intonation within the two Spanish base voices.
        if isinstance(profile, int):
            pace = (0.96, 1.01, 1.05, 0.99, 1.08)[profile % 5]
            return model.phoneme_ids_to_audio(model.phonemes_to_ids(phrase), SynthesisConfig(
                speaker_id=speaker, length_scale=pace, noise_scale=0.49, noise_w_scale=0.333))
        ids = model.phonemes_to_ids(phrase)
        return model.session.run(None, {
            "input": np.array([ids], dtype=np.int64),
            "input_lengths": np.array([len(ids)], dtype=np.int64),
            "scales": np.array([0.333, 1.12, 0.333], dtype=np.float32),
            "sid": np.array([speaker], dtype=np.int64),
        })[0].reshape(-1)
    short = len(phrase) < 75
    ids = voice.phonemes_to_ids(context + [" "] + phrase if short else phrase)
    spoken = np.ones((1, 1, len(ids)), dtype=np.float32)
    if short:
        spoken[:, :, :context_ids] = 0

    # Lower timing noise, with a little more time for the faster voices.
    length = 1.26 if speaker in (5, 12, 17, 34, 39) else 1.17
    scales = [0.38, length, 0.27]
    if profile == "mira":
        speaker, scales = 26, [0.49, 1.08, 0.4]
    signal, frames = voice.session.run(None, {
        "input": np.array([ids], dtype=np.int64),
        "input_lengths": np.array([len(ids)], dtype=np.int64),
        "scales": np.array(scales, dtype=np.float32),
        "sid": np.array([speaker], dtype=np.int64),
        "spoken": spoken,
    })
    if short and frames[:, :, :context_ids].any():
        raise ValueError("Unexpected audio for muted context")
    return signal.reshape(-1)


def pcm(signal):
    # Normalize voiced audio, keeping headroom for MP3 transients. Fade only the
    # outer few milliseconds so adjacent sentences do not click.
    peak = float(np.max(np.abs(signal)))
    if not np.isfinite(peak) or peak < 1e-8:
        raise ValueError("Empty speech")
    active = signal[np.abs(signal) > peak * 0.02]
    rms = float(np.sqrt(np.mean(active * active)))
    signal = signal * min(0.19 / rms, 1.25 / peak)
    signal = 0.94 * np.tanh(signal)
    n = min(config.sample_rate // 250, len(signal) // 2)
    if n:
        fade = np.linspace(0, 1, n)
        signal[:n] *= fade
        signal[-n:] *= fade[::-1]
    return (signal * 32767).astype(np.int16).tobytes()


def speak(speaker, text, lang="de", profile=None):
    model, pause = voice, 0.145
    if lang == "en":
        model, profile = english_voice(), None
    elif lang in ("fr", "es"):
        model = extra_voice(lang)
    elif profile == "thorsten":
        model, pause = thorsten_voice(), 0.255
    elif profile == "mira":
        pause = 0.275
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(80)
    encoder.set_in_sample_rate(config.sample_rate)
    encoder.set_channels(1)
    encoder.set_quality(3)
    result = bytearray()
    for i, phrase in enumerate(sentences(text, model)):
        if i:
            result.extend(encoder.encode(bytes(2 * int(config.sample_rate * pause))))
        result.extend(encoder.encode(pcm(render(speaker, phrase, model, profile))))
    if not result:
        raise ValueError("No speech")
    result.extend(encoder.flush())
    return result


if __name__ == "__main__":
    for line in sys.stdin:
        try:
            print(base64.b64encode(speak(**json.loads(line))).decode("ascii"), flush=True)
        except Exception:
            print("-", flush=True)
