"""One resident multilingual Whisper worker, with the session language per clip."""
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

SR = 16000
WIN = 400  # 25 ms
HOP = 160  # 10 ms

PROMPT = (
    "Eichenwacht, Lichtfurt, Frostwacht, Dornhafen, Goldhain, Falkenfels. "
    "Bewohner: Mira, Jorik, Nele, Ida, Brann, Tilda, Arvo, Senn, Lene, Alrik, Kuno, Hanne, Oda, Tamo, Pera, Vale, Aldren, Siva, Ruen. "
    "Zauber: Feuerkugel, Heilung, Frostlanze, Mondschutz, Donnerkeil, Lichtgebet, Heimkehr, Feuerring, Blutpakt, Kettenblitz, "
    "Eissturm, Sternenfall, Lebensstrom, Chor des Lebens, Sternenwall, Feuerwand, Eisfläche, Windwirbel, Meteoritenschauer, "
    "Eisregen, Sprengfalle, Unsichtbarkeit, Verkleidung, Laternenlicht, Teamportal. "
    "Handwerk & Gegenstände: Heiltrank brauen, Mondtrank, Ausdauertrank, Windtrank, Steinhaut, Bärenkraft, Lebensquell, Sternenelixier, "
    "Brot backen, Landbrot, Braten kochen, Dietrich herstellen, Bausatz, Fackel an, Fackel aus, Fackel anzünden, Verband, Pfeile schnitzen, "
    "Stahlklinge schmieden, Pergament, Reiserune, Hirtenflöte, Reiselaute. "
    "Fertigkeiten: Holz fällen, Erz abbauen, Kräuter sammeln, Angeln, Zähmen, Meditation, Spurensuche, Verbergen, Vermessen, "
    "Musizieren, Taschenspielertrick, Lagerfeuer, Aufsteigen, Absteigen, Schlafen, Rasten, Abmelden, Stopp. "
    "Kanal Team, Kanal Region, Kanal Gilde, Kanal Welt. Teamchat, Regionschat, Gildenchat, Weltchat. Team, KI-Team."
)

PROMPT_EN = (
    "Eichenwacht, Lichtfurt, Frostwacht, Dornhafen, Goldhain, Falkenfels. Hello Mira! "
    "Jorik, Nele, Ida, Brann, Tilda, Arvo, Senn, Lene, Alrik, Kuno, Hanne, Oda, Tamo, Pera, Vale, Aldren, Siva, Ruen. "
    "Fireball, Heal, Frost Lance, Moon Ward, Thunderbolt, Recall, Ring of Fire, Blood Pact, Chain Lightning, "
    "Ice Storm, Starfall, Life Stream, Chorus of Life, Star Wall, Fire Wall, Ice Field, Whirlwind, Meteor Shower, "
    "Hail, Explosive Trap, Invisibility, Disguise, Lantern Light, Team Portal. "
    "Brew a healing potion, drink a mana potion, bake bread, craft a lockpick, make arrows, "
    "chop wood, mine ore, gather herbs, fish, tame, meditate, track, sneak, survey, play music, "
    "mount, dismount, campfire, torch, sleep, log out, stop. I accept. Goodbye. "
    "Channel team, region, guild, world. Team chat, region chat, guild chat, world chat, AI team."
)

HALLUCINATIONS = re.compile(
    r"^(untertitel.*|vielen dank.*zuschauen.*|danke fürs zuschauen.*|copyright.*|"
    r"bis zum nächsten mal\.?|abonnier.*|www\..*|amara\.org.*|"
    r"bye\s+and[\s.!?]*|thanks for watching[\s.!?]*|\.+|,+|!+|\?+)$",
    re.IGNORECASE,
)


def trim_silence(audio: np.ndarray) -> np.ndarray:
    if audio.size < WIN:
        return audio
    n = (audio.size - WIN) // HOP + 1
    idx = np.arange(WIN)[None, :] + np.arange(n)[:, None] * HOP
    energy = np.sqrt(np.mean(audio[idx] ** 2, axis=1))
    peak = float(np.max(energy))
    if peak < 0.008:
        return np.zeros(0, dtype=np.float32)
    # Keep soft German initial fricatives (F, S, Sch, H, P, T) intact before loud vowels.
    active = np.where(energy >= max(0.005, peak * 0.08))[0]
    if active.size == 0:
        return np.zeros(0, dtype=np.float32)
    start = max(0, int(active[0]) * HOP - 2400)
    end = min(audio.size, int(active[-1]) * HOP + WIN + 2400)
    return audio[start:end]


def transcribe_pcm(raw: bytes, lang: str = "de", songs=None):
    if len(raw) < 3200 or len(raw) % 2 != 0:
        return "", False
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    trimmed = trim_silence(audio)
    if trimmed.size < 2400:
        return "", False

    short = trimmed.size < int(2.6 * SR)
    prompt = PROMPT_EN if lang == "en" else PROMPT
    if songs:
        prompt = ("Lichtfurt, Frostwacht, Dornhafen, Goldhain, Falkenfels, Weidenbrück, Hochquell. "
                  + ("Band, what songs can you play? Sing in German or English? Number two. A beer for the band. Gold. "
                     if lang == "en" else "Hallo Band, was könnt ihr spielen? Kennt ihr ein Lied aus Frostwacht? "
                     "Auf Deutsch oder auf Englisch singen. Das zweite Lied bitte. Ein Bier für die Band. Gold. "
                     "Zwei Bier, ich singe mit. Mitsingen, vorsingen, verhandeln. ")
                  + ", ".join(songs) + ". "
                  + ("Team chat, region chat, world chat, guild chat." if lang == "en" else
                     "Teamchat, Regionschat, Weltchat, Gildenchat."))
    if lang in ("fr", "es"):
        prompt = "Eichenwacht, Lichtfurt, Mira, Aldren. " + {
            "fr": "Discussion de groupe, de guilde, de région et du monde. Soin, boule de feu, ouvre le sac à dos. ",
            "es": "Chat de grupo, de gremio, regional y mundial. Curación, bola de fuego, abre la mochila. ",
        }[lang]
        if songs:
            prompt += ("Jouez une chanson en français. " if lang == "fr" else "Tocad una canción en español. ") + ", ".join(songs)
    segments, _ = model.transcribe(
        trimmed,
        language=lang,
        beam_size=2 if short else 1,
        best_of=1,
        temperature=0.0,
        condition_on_previous_text=False,
        without_timestamps=True,
        no_speech_threshold=0.65,
        max_new_tokens=24 if short else 80,
        initial_prompt=prompt,
    )
    text = " ".join(seg.text.strip() for seg in segments if seg.text).strip()
    text = re.sub(r"\s+", " ", text)
    if not text or HALLUCINATIONS.match(text) or (
        lang == "de" and re.fullmatch(r"(bye|thank you)[\s.!?]*", text, re.IGNORECASE)
    ):
        return "", False
    return text[:160], False


sys.stdout.write(json.dumps({"ready": True}) + "\n")
sys.stdout.flush()

for line in sys.stdin:
    try:
        req = json.loads(line)
        if req.get("clear"):
            out = {"cleared": True}
        else:
            raw = base64.b64decode(req["pcm"], validate=True)
            lang = req.get("lang") if req.get("lang") in ("fr", "es", "en") else "de"
            text, cached = transcribe_pcm(raw, lang, req.get("songs"))
            out = {"text": text, "cached": cached}
    except Exception as exc:
        out = {"error": str(exc)[:120]}
    sys.stdout.write(json.dumps(out, ensure_ascii=False) + "\n")
    sys.stdout.flush()
