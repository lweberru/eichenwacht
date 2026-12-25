"""Private 48 kHz stereo mix. Small offline SFZ player for our generated regions only."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import wave

import miniaudio
import numpy as np
from vsco import register

rate = 48000
mix = json.loads(Path(__file__).with_name("mix.json").read_text())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build_bank(root, out, used):
    sources = {voice: [] for voice in used}

    def collect(voice, template, _, pitches):
        if voice in used:
            sources[voice].extend((pitch, template.replace("@", token)+".wav") for token, pitch in pitches.items())

    register(collect)
    bank, hashes = {}, {}
    for voice, files in sorted(sources.items()):
        volume, pan, attack, release = mix[voice]
        prev, regions = 0, []
        for i, (pitch, name) in enumerate(files):
            upper = math.floor((pitch+files[i+1][0])/2) if i+1 < len(files) else 127
            key = round(pitch)
            hashes[name] = digest(root/name)
            regions.append(f"<region> lokey={prev} hikey={upper} pitch_keycenter={key} "
                           f"tune={round(100*(key-pitch))} volume={volume} pan={round(100*pan)} "
                           f"ampeg_attack={attack} ampeg_release={release} sample={name}")
            prev = upper+1
        sfz = out/(voice+".sfz")
        sfz.write_text("<control> default_path="+root.as_posix()+"/\n"+"\n".join(regions)+"\n")
        # Sample names contain spaces. They must be the last opcode on each line.
        bank[voice] = []
        for line in sfz.read_text().splitlines()[1:]:
            params, sample = line.split(" sample=")
            region = {k:float(v) for k,v in (p.split("=") for p in params.split()[1:])}
            bank[voice].append((region, root/sample))
    (out/"sources.json").write_text(json.dumps(hashes, indent=2))
    return bank


def read(path):
    data = miniaudio.decode_file(str(path), miniaudio.SampleFormat.FLOAT32, 2, rate)
    return np.frombuffer(data.samples, dtype=np.float32).reshape(-1,2)


def sample(path):
    x = read(path)
    # Retain the natural attacks and the original stereo field.
    rms = np.sqrt(np.mean(x[:len(x)//240*240].reshape(-1,480)**2, axis=1))
    start = max(0, np.argmax(rms > rms.max()*.08)-1)
    return x[start*240:] * (.16/np.percentile(rms[rms > rms.max()*.1], 85))


def room(dry, decay):
    # Deterministic stereo early taps and diffuse stereo decay.
    rng = np.random.default_rng(20261225)
    t = np.arange(int(rate*decay))/rate
    result = dry.copy()
    for c in (0,1):
        ir = rng.normal(size=len(t))*np.exp(-5*t/decay)
        ir[t < .032] = 0
        ir = np.convolve(ir, [.12,.22,.32,.22,.12], mode="same")
        ir *= .23/np.linalg.norm(ir)
        for delay, gain in [(.016,.14),(.026,.11),(.044,.075)]:
            ir[round(rate*(delay+c*.003))] += gain
        n = 1 << (len(dry)+len(ir)-1).bit_length()
        signal = .8*dry[:,c]+.2*dry[:,1-c]
        result[:,c] += np.fft.irfft(np.fft.rfft(signal,n)*np.fft.rfft(ir,n),n)[:len(dry)]
    return result


def save(path, data):
    with wave.open(str(path), "wb") as w:
        w.setparams((2,2,rate,0,"NONE",""))
        w.writeframes((data*(.78*32767/np.max(np.abs(data)))).astype("<i2").tobytes())


def validate_take(take, score):
    """Check recording bounds and presence per line. Pitch and diction need a listener."""
    step = rate * 30/score["bpm"]
    expected = step * score["meter"] * score["bars"]
    if abs(len(take)-expected) > rate/100 or not np.isfinite(take).all():
        raise ValueError("Gesang ab Takt eins in voller Länge aufnehmen")
    peak = np.max(np.abs(take))
    if peak < .001:
        raise ValueError("Stumme Aufnahme")
    if peak >= .9999:
        raise ValueError("Spitzenpegel prüfen, Aufnahme möglicherweise übersteuert")
    vocals = [e for e in score["events"] if e["voice"] == "vocal"]
    intro = round(vocals[0]["start"]*step - .25*rate)
    if np.max(np.abs(take[:intro])) > .1*peak:
        raise ValueError("Vorspiel freihalten")
    for line in range(4, score["bars"], 2):
        start = round(step * line * score["meter"])
        end = round(step * (line+2) * score["meter"])
        if np.sqrt(np.mean(take[start:end]**2)) < .005*peak:
            raise ValueError(f"Gesangszeile ab Takt {line+1} fehlt")


def render(path, root, vocal):
    score = json.loads(path.read_text())
    out = path.with_suffix(".studio")
    out.mkdir(exist_ok=True)
    step = 30/score["bpm"]
    duration = step*score["meter"]*score["bars"]
    sung = any("text" in e for e in score["events"])
    if vocal and not sung:
        raise ValueError("Keine Gesangsspur in dieser Partitur")
    bank = build_bank(root, out, {e["voice"] for e in score["events"]}-{"vocal"})
    dry = np.zeros(((math.ceil(duration)+2)*rate,2))
    cache = {}
    for e in score["events"]:
        voice, key = e["voice"], e["midi"]
        if voice == "vocal":
            continue
        r, source = next(pair for pair in bank[voice] if pair[0]["lokey"] <= key <= pair[0]["hikey"])
        if source not in cache:
            cache[source] = sample(source)
        x = cache[source]
        ratio = 2**((key-r["pitch_keycenter"]+r["tune"]/100)/12)
        length = e["length"]*step
        release = r["ampeg_release"]
        t = np.arange(min(round((length+release)*rate),int((len(x)-1)/ratio)))/rate
        pos = t*rate*ratio
        i = pos.astype(int)
        y = x[i]+(x[i+1]-x[i])*(pos-i)[:,None]
        envelope = np.minimum(1,t/r["ampeg_attack"])*np.minimum(1,(t[-1]-t)/release)**2
        pan = r["pan"]/100
        level = e["velocity"]/127 * 10**(r["volume"]/20)
        start = round(e["start"]*step*rate)
        dry[start:start+len(t)] += y*envelope[:,None]*level*np.sqrt([1-pan,1+pan])
    if sung and vocal:
        # A dry performance aligned to beat one, including the silent introduction.
        take = read(vocal)
        validate_take(take, score)
        dry[:len(take)] += take*(.27/np.max(np.abs(take)))
        (out/"vocal.sha256").write_text(digest(vocal)+"\n")
    suffix = "song" if vocal else "backing" if sung else "master"
    save(out/(suffix+".wav"),room(dry, .87 if sung else 2.45))


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("score",type=Path)
    cli.add_argument("library",type=Path)
    cli.add_argument("--vocal",type=Path)
    args = cli.parse_args()
    render(args.score,args.library.resolve(),args.vocal)
