"""Render one adaptive boss score or a directory of such scores with the H02 sampler."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from render import read, rate, render

# Original Root King trims, channel count, reference RMS in dBFS.
parts = {'grove': (-9, 1, -30), 'pulse': (-10, 2, -28), 'drums': (-5, 1, -29),
         'crown': (-7, 2, -24), 'return': (-5, 2, -22.5)}


def export(scores, library, output, match=False):
    output.mkdir(exist_ok=True, parents=True)
    for name, (trim, channels, target) in parts.items():
        path = scores/(name+'.json')
        score = json.loads(path.read_text())
        cut = round(rate * score['bars'] * score['meter'] * 30 / score['bpm'])
        render(path, library.resolve(), None)
        audio = read(path.with_suffix('.studio')/'master.wav')
        if name != 'return':
            # Print the preceding hall tail into bar one, then extend the loop
            # on both sides to avoid MP3 boundary artefacts at the actual cut.
            tail = audio[cut:]
            audio[:len(tail)] += tail
            audio = np.vstack([audio[cut-rate//4:cut], audio[:cut], audio[:rate//4]])
        else:
            audio = np.vstack([np.zeros((rate//4,2)), audio])
        if channels == 1:
            audio = audio.mean(axis=1, keepdims=True)
        if match:
            # Match the existing boss mix over the musical section only.
            passage = audio[rate//4:rate//4+cut]
            trim = target - 20*np.log10(np.sqrt(np.mean(passage**2)))
        audio *= 10**(trim/20)
        # A short pilot gives the exact common origin even on decoders with padding.
        pilot = np.zeros((rate//10, channels))
        pilot[rate//20:rate//20+48] = .8
        pcm = np.vstack([pilot,audio])
        assert np.max(np.abs(pcm)) < 1
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac',str(channels),
                        '-i','-','-codec:a','libmp3lame','-b:a','96k' if channels==1 else '160k',
                        str(output/(name+'.mp3'))], input=pcm.astype('<f4').tobytes(),check=True)


if __name__ == '__main__':
    scores, library, output = map(Path, sys.argv[1:])
    if (scores/'grove.json').exists():
        export(scores, library, output)
    else:
        folders = sorted(scores.glob('*/grove.json'))
        if not folders:
            raise ValueError('Keine Partituren gefunden')
        for path in folders:
            export(path.parent, library, output/path.parent.name, match=True)
