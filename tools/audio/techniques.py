"""Render original dry weapon gestures for the spatial mixer, without target hits.
Run from the repo root with Python, NumPy and FFmpeg. Release is at 440 ms.
"""
import json
from pathlib import Path
import subprocess

import numpy as np

rng = np.random.default_rng(2160)
rate = 32000
duration = 1.20
t = np.arange(round(rate * duration)) / rate - .44
hz = np.fft.rfftfreq(len(t), 1 / rate)


def env(start, rise, decay):
    x = np.maximum(0, t - start)
    return np.minimum(x / rise, 1) * np.exp(-np.maximum(x - rise, 0) / decay)


def tone(f):
    return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / rate)


def noise(f, width):
    spectrum = np.fft.rfft(rng.normal(size=len(t))) * np.exp(-.5 * ((hz - f) / width)**2)
    spectrum[hz < 45] = 0
    signal = np.fft.irfft(spectrum)
    return signal / signal.std()


def rush(at, size, speed, weight=1):
    # A moving air edge sweeps past the listener, from bass to open hiss.
    phase = (t - at) / speed
    y = np.zeros_like(t)
    for i, f in enumerate([150, 320, 680, 1300, 2700, 4900]):
        y += noise(f * size, f * size * .29) * np.exp(-((phase + .36 - .075*i) / .37)**2) * .81**i
    return weight * y


def body(at, f, length, bright=.4):
    x = np.maximum(0, t - at)
    return ((tone(f * (1 + 2.7*np.exp(-47*x))) + .6*noise(f*1.6, f*.58)) * env(at, .003, length)
            + bright * noise(2700, 1750) * env(at, .001, .018))


def resonance(at, f, length):
    metal = sum(tone(f*r) * env(at, .002, length/(1+i*.36)) / (1+i*.28)
                for i, r in enumerate([1, 1.59, 2.15, 3.18, 4.26, 6.41]))
    return .4 * metal + .6 * noise(2600, 1400) * env(at, .001, .018)


def grains(at, f, count, span):
    y = np.zeros_like(t)
    for delay in np.sort(rng.uniform(0, span, count)):
        freq = f * rng.uniform(.7, 1.8)
        y += (noise(freq, freq*.24) + tone(freq)) * env(at+delay, .0008, .014) * (1-.7*delay/span)
    return y


def string(at, f):
    return (sum(tone(f*i*(1+.48*np.exp(-60*np.maximum(0,t-at)))) / i for i in [1,2,3,5,8])
            * env(at, .001, .077) + .64*rush(at+.08, 3.6, .13))


def gestures():
    # Keep misses honest. These are weapon sounds, separate from a landed blow.
    yield 'blade', [
        rush(0, 1.2, .28) + .64*body(.01, 85, .13),
        .42*rush(-.21, 2, .14) + resonance(0, 421, .31) + .48*resonance(.077, 568, .21),
        sum(rush(at, size, .21) for at, size in [(-.22, 1.52), (0, 1.16), (.23, 1.83)]),
    ]
    yield 'axe', [
        rush(.01, .76, .35) + .63*resonance(-.04, 219, .1),
        rush(0, 1, .23) + .6*rush(.23, .55, .28) + .28*grains(.04, 710, 15, .29),
        .4*resonance(-.34, 391, .22) + rush(.02, .76, .43) + body(0, 67, .18),
    ]
    yield 'mace', [
        rush(0, .63, .28) + .6*resonance(0, 168, .17) + body(.005, 75, .12),
        rush(-.025, .86, .15) + .7*body(0, 123, .08) + .36*grains(-.14, 540, 6, .15),
        rush(0, .8, .27) + body(0, 62, .21) + .43*grains(.02, 250, 28, .47) + .65*body(.17, 74, .19),
    ]
    yield 'fencing', [
        rush(0, 3.1, .16) + .45*resonance(-.01, 1040, .22),
        .84*resonance(-.21, 784, .12) + rush(0, 2.2, .18) + .5*resonance(.01, 615, .22),
        .53*rush(-.26, 1, .14) + rush(0, 3.7, .12) + body(0, 104, .11) + .5*body(.17, 97, .09),
    ]
    yield 'wrestle', [
        rush(0, .87, .21) + body(-.01, 134, .066, .18),
        rush(-.14, 1.18, .16) + .39*grains(-.14, 570, 17, .23) + .68*rush(.04, .62, .27),
        rush(.02, .77, .23) + body(0, 81, .21) + noise(164, 83)*env(.08,.069,.17),
    ]
    yield 'archery', [
        .24*grains(-.41, 640, 12, .32) + string(0, 182) + .37*tone(2150-1320*t)*env(.04,.04,.18),
        string(0, 273) + .35*grains(.03, 1300, 18, .25) + .4*rush(.14, 1.7, .23),
        sum(string(.037*i, 189+27*i) for i in range(-2,3)),
    ]
    yield 'crossbow', [
        body(-.01, 217, .045) + string(0, 153) + rush(.1, 2.6, .27),
        .57*resonance(-.16, 392, .08) + body(0, 144, .077) + string(0, 195) + .42*resonance(.07, 726, .1),
        body(0, 196, .08) + string(0, 274) + .5*grains(.013, 2210, 19, .23) + .54*rush(.15, 1.4, .32),
    ]
    # A focused beam, a cluster of freezing crystals and a pressure wave.
    beam = sum(tone(f*(1.9+np.tanh(14*t))) for f in [229, 341, 463])
    crystals = sum(resonance(i*.023, rng.uniform(930, 2000), .22) for i in range(10))
    yield 'magic', [
        .32*beam*env(-.42,.4,.106) + rush(0, 2.3, .26) + body(0, 104, .16) + .41*resonance(.01, 766, .36),
        .68*rush(-.05, 2.85, .33) + .46*crystals + .4*grains(.01, 2950, 22, .39) + body(.01, 137, .11),
        .6*rush(-.13, .7, .42) + body(0, 66, .22) + .55*grains(.03, 710, 26, .46)
        + .67*noise(260, 145)*env(0,.01,.23) + .61*rush(.23, 1.64, .29),
    ]


pilot = np.zeros(rate//5)
pilot[rate//20:rate//20+48] = .8
chunks = [pilot]
index = {}
for weapon, clips in gestures():
    for slot, y in enumerate(clips):
        index[weapon + str(slot)] = round(sum(map(len, chunks))/rate - .05, 4)
        y *= np.clip((t+.44)*125,0,1)*np.clip((.76-t)*9,0,1)
        y = np.tanh(y*.65)
        y *= min(.78/np.abs(y).max(), .092/np.sqrt(np.mean(y**2)))
        chunks.extend([y, np.zeros(rate//20)])
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-',
                '-codec:a','libmp3lame','-b:a','112k','client/foley/techniques-v1.mp3'],
               input=np.hstack(chunks).astype('<f4').tobytes(),check=True)
Path('client/techniqueIndex.js').write_text('// Generated by tools/audio/techniques.py. Seconds from pilot.\n'
    + 'export const gestureDuration = ' + str(duration) + '\nexport const gestureOffset = ' + json.dumps(index, indent=2) + '\n')
