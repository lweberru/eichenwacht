"""Build the Eichenwacht listening room with local WAVs, Python 3 and FFmpeg."""
import argparse
import base64
import hashlib
import json
import math
import shutil
import subprocess
from array import array
from pathlib import Path
from tempfile import TemporaryDirectory

names = ['Der-Eid-unter-der-Eiche', 'Lichtfurt', 'Der-Wurzelkoenig', 'Drachenhort']
starts = [46, 14, 58, 28]
durations = [90, 60, 90, 60]


def ff(*args, report=False):
    result = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-n',
                             *map(str, args)], check=True, stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE if report else None)
    return result.stderr.decode() if report else result.stdout


def measure(path):
    log = ff('-i', path, '-af', 'loudnorm=print_format=json', '-f', 'null', '-', report=True)
    data, _ = json.JSONDecoder().raw_decode(log[log.rindex('{'):])
    level, peak = float(data['input_i']), float(data['input_tp'])
    if not math.isfinite(level + peak):
        raise ValueError(f'Kein gültiges Signal in {path.name}')
    return level, peak


def encode(src, dest, gain=0):
    ff('-loglevel', 'error', '-i', src, '-map_metadata', '-1', '-af', f'volume={gain}dB',
       '-codec:a', 'libmp3lame', '-q:a', '2', dest)


def envelope(path, duration):
    pcm = array('h')
    pcm.frombytes(ff('-v', 'error', '-xerror', '-i', path, '-ac', 1, '-ar', 8000, '-f', 's16le', '-'))
    if abs(len(pcm) / 8000 - duration) > 0.05:
        raise ValueError(f'Falsche Länge für {path.name}')
    # Downmix for drawing only. The listening tracks stay in stereo.
    return [round(100 * (max(map(abs, pcm[i:i+800])) / 32768) ** 0.55)
            for i in range(0, len(pcm), 800)]


def report(path):
    loudness, peak = measure(path)
    return dict(file=path.name, sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                lufs=loudness, dBTP=peak)


def build(src, refs, out, tmp):
    pairs, logs, excerpts = [], [], []
    for i, name in enumerate(names):
        duration = durations[i]
        a, b = refs / f'ref{i+1}.wav', src / f'take{i+1}.wav'
        wav, mp3 = out / (name + '.wav'), out / (name + '.mp3')
        shutil.copyfile(b, wav)
        encode(wav, mp3)
        envelope(mp3, duration)
        logs.append(report(wav))
        logs.append(report(mp3))
        data = [measure(a), (logs[-2]['lufs'], logs[-2]['dBTP'])]
        # One constant gain per file. Keep the dynamics of both recordings.
        target = min(-20 if i != 3 else -23.5, *(level - peak - 2 for level, peak in data))
        pair, levels = [], []
        for j, path in enumerate([a, b]):
            gain = target - data[j][0]
            clip = tmp / f'{i+1}{"AB"[j]}.mp3'
            encode(path, clip, gain)
            metrics = report(clip)
            logs.append(metrics)
            levels.append(metrics['lufs'])
            if metrics['dBTP'] > -1:
                raise ValueError(f'Zu hoher Spitzenpegel bei {clip.name}')
            pair.append(dict(wave=envelope(clip, duration),
                             audio=base64.b64encode(clip.read_bytes()).decode('ascii')))
            excerpt = tmp / (clip.stem + '.wav')
            ff('-v', 'error', '-ss', starts[i], '-i', path, '-t', 10, '-ar', 48000, '-ac', 2,
               '-af', f'volume={gain}dB,afade=t=in:d=0.16,afade=t=out:st=9.55:d=0.45', excerpt)
            # The boss climax is much louder than its intro. Measure each
            # cut again, so the 10-second A/B pairs are fair in isolation.
            level, peak = measure(excerpt)
            adjusted = tmp / ('short-' + excerpt.name)
            delta = (-22 if i == 3 else -20) - level
            if peak + delta > -1.5:
                raise ValueError(f'Zu wenig Aussteuerungsreserve im Ausschnitt {clip.name}')
            ff('-v', 'error', '-i', excerpt, '-af', f'volume={delta}dB', adjusted)
            logs.append(report(adjusted))
            excerpts.append(adjusted)
        if abs(levels[0] - levels[1]) > 0.5:
            raise ValueError('Lautheitsabweichung zu groß')
        print(name, levels, flush=True)
        pairs.append(pair)
    template = Path(__file__).with_name('audio-preview.html').read_text(encoding='utf-8')
    if template.count('/*PAIRS*/[]') != 1:
        raise ValueError('Vorlage unvollständig')
    (out / 'Hoerraum.html').write_text(template.replace('/*PAIRS*/[]', json.dumps(pairs)), encoding='utf-8')
    # A portable A then B excerpt of each pair, in the order shown in the player.
    demo = out / 'Direktvergleich.wav'
    inputs = [arg for path in excerpts for arg in ['-i', path]]
    ff('-v', 'error', *inputs, '-filter_complex', 'concat=n=8:v=0:a=1', demo)
    encode(demo, demo.with_suffix('.mp3'))
    for media in [demo, demo.with_suffix('.mp3')]:
        envelope(media, 80)
        logs.append(report(media))
    (out / 'Messwerte.json').write_text(json.dumps(logs, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ['originals', 'references', 'output']:
        parser.add_argument(key, type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    if any(args.output.iterdir()):
        parser.error('Bitte einen leeren Ausgabeordner verwenden.')
    with TemporaryDirectory() as folder:
        build(args.originals, args.references, args.output, Path(folder))
