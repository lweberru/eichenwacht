"""Build the adaptive Root King recording with the same SFZ player as H02."""
import sys
import subprocess
from pathlib import Path
import numpy as np
from render import read, rate, render

scores, library, output = map(Path, sys.argv[1:])
output.mkdir(exist_ok=True, parents=True)
for name, trim, channels in [('grove', -9, 1), ('pulse', -10, 2), ('drums', -5, 1),
                             ('crown', -7, 2), ('return', -5, 2)]:
    path = scores/(name+'.json')
    render(path, library.resolve(), None)
    audio = read(path.with_suffix('.studio')/'master.wav')
    if name != 'return':
        # Print the preceding hall tail into bar one, then extend the loop
        # on both sides to avoid MP3 boundary artefacts at the actual cut.
        cut = 48*rate
        tail = audio[cut:]
        audio[:len(tail)] += tail
        audio = np.vstack([audio[cut-rate//4:cut], audio[:cut], audio[:rate//4]])
    else:
        audio = np.vstack([np.zeros((rate//4,2)), audio])
    audio *= 10**(trim/20)
    if channels == 1:
        audio = audio.mean(axis=1,keepdims=True)
    # A short pilot gives the exact common origin even on decoders with padding.
    pilot = np.zeros((rate//10, channels))
    pilot[rate//20:rate//20+48] = .8
    pcm = np.vstack([pilot,audio])
    assert np.max(np.abs(pcm)) < 1
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac',str(channels),
                    '-i','-','-codec:a','libmp3lame','-b:a','96k' if channels==1 else '160k',
                    str(output/(name+'.mp3'))], input=pcm.astype('<f4').tobytes(),check=True)
