"""H04 listening set. Deterministic noise bands, resonant bodies and room tails."""
import sys
import subprocess
from pathlib import Path
import numpy as np
from render import room, rate

out = Path(sys.argv[1])
rng = np.random.default_rng(247)
t = np.arange(2*rate)/rate
hz = np.fft.rfftfreq(len(t), 1/rate)

def band(center, width):
    spectrum = np.fft.rfft(rng.normal(size=len(t))) * np.exp(-.5*((hz-center)/width)**2)
    spectrum[hz < 38] = 0
    signal = np.fft.irfft(spectrum)
    return signal/signal.std()

def env(at, attack, decay):
    x = np.maximum(0,t-at)
    return np.minimum(x/attack,1)*np.exp(-np.maximum(x-attack,0)/decay)

def tone(f):
    return np.sin(2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/rate)

def sound(key):
    k = rng.uniform(.92,1.08)
    air, wind, rumble = band(3600,1100), band(520,260), band(105,50)
    if key=='breath':
        clip = (wind + air*.27)*env(.02,.52,.18)
        clip += (rumble+band(230,70))*(1+.25*tone(23*k))*env(.20,.46,.32)
    elif key=='wing':
        clip = np.zeros_like(t)
        for hit in [.07,.84]:
            clip += (.27*air+wind)*env(hit,.14,.08)
            clip += (rumble+tone(96*k-28*t))*env(hit+.09,.08,.19)
            for i in range(9):
                clip += band(1050+i*125, 530)*env(hit+.03*i,.003,.018)*.35
    elif key=='roar':
        f = k*np.interp(t,[0,.24,.46,.70,1.35],[61,82,123,97,46])
        f *= 1+.08*tone(24*k)+.027*band(40,25)
        # Two rattling vocal folds excite a throat with moving resonances.
        phase = np.cumsum(f)/rate
        growl = np.maximum(0,np.cos(2*np.pi*phase))**8
        growl *= .73+.26*tone(f*.51)+.14*tone(29*k)
        rings = np.zeros_like(t)
        for freq,width,level in [(360,95,1),(760,140,.67),(1680,180,.32),(2650,250,.17)]:
            formant = np.exp(-.5*((hz-freq*k)/width)**2)
            rings += level*np.fft.irfft(np.fft.rfft(growl)*formant)
        clip = (rings*7 + .28*wind + .19*rumble + .065*air)*env(.045,.23,.68)
        clip += .21*band(1250,220)*env(.25,.16,.29)
    elif key=='fire':
        clip = (.3*air+wind)*env(.01,.18,.19)
        clip += (1.35*rumble+wind*.7+band(225,85))*env(.19,.035,.43)
        for _ in range(55):
            clip += air*env(.21+rng.exponential(.31),.0004,.007)*rng.uniform(.24,.75)
    elif key=='blade':
        clip = (wind*.47+air*.22)*env(.01,.14,.056)
        clip += (wind+air)*env(.21,.001,.024)
        for f, vol in [(535,.45),(1190,.57),(1912,.42),(3061,.31),(4779,.21)]:
            clip += tone(f*k)*vol*env(.21,.001,.20)
    elif key=='arrow':
        clip = (wind+.27*air)*env(.01,.14,.036)
        clip += (tone(255*k+130*np.exp(-25*t))+.3*air)*env(.15,.001,.052)
        clip += band(1940,425)*.48*env(.16,.075,.05)
        clip += (.75*wind+rumble)*env(.48,.002,.048)
    elif key=='hit':
        clip = (tone(63+186*k*np.exp(-32*t))+rumble*.8+wind*.43)*env(.01,.002,.081)
        clip += air*.7*env(.012,.002,.012)
    else:
        clip = np.zeros_like(t)
        for at in [.03,rng.uniform(.39,.47)]:
            clip += (.69*wind+.38*air)*env(at,.025,.052)
            clip += (.62*rumble+band(276*k,81)+air*.47)*env(at+.055,.003,.046)
            clip += band(1220*k,220)*.89*env(at+.12,.003,.034)
    stereo = room(np.column_stack([clip,clip]),1.62)
    stereo *= np.clip((2-t[:,None])*4,0,1)
    return stereo * min(.76/np.abs(stereo).max(),.065/np.sqrt(np.mean(stereo**2)))

for name in ['breath','wing','roar','fire','blade','arrow','hit','stone']:
    data = np.vstack([sound(name) for _ in range(5)])
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2',
                    '-i','-','-codec:a','libmp3lame','-b:a','128k',str(out/(name+'.mp3'))],
                   input=data.astype('<f4').tobytes(), check=True)
