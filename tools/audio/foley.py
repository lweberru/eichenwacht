"""H04 preview and dry in-game sounds. Deterministic noise bands, resonant bodies and room tails."""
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

def sound(key, dry=False):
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
    elif key=='charge':
        clip = (tone((173+316*t)*k)+.48*tone((352+654*t)*k)+wind*.48)*env(.005,.26,.085)
        clip += .32*air*env(.14,.14,.12)
    elif key=='ice':
        clip = (.3*wind+.4*air)*env(.005,.055,.17)
        for i in range(13):
            clip += tone(rng.uniform(1260,6100))*env(.045+.017*i,.001,.108)*rng.uniform(.09,.34)
    elif key=='storm':
        clip = (.45*air+wind)*env(.003,.005,.085)
        clip += (rumble+tone(230*k*np.exp(-6*t)))*env(.03,.012,.16)
        for _ in range(9):
            clip += air*env(rng.uniform(.012,.19),.0004,.006)*.74
    elif key=='armor':
        clip = (.55*wind+.11*air)*env(.01,.06,.098)
        for f in [387,695,1370,2186]:
            clip += tone(f*k)*env(rng.uniform(.01,.09),.001,.055)*.34
    elif key=='grass':
        clip = (.5*wind+.22*air+rumble)*env(.005,.024,.044)
        for _ in range(24):
            clip += band(2100*k,1320)*env(rng.uniform(.02,.13),.002,.013)*.34
    elif key=='snow':
        clip = (.37*wind+rumble)*env(.01,.049,.052)
        grains = band(1570*k,770) * (.63+.28*tone(52*k)+.21*wind)
        clip += grains*(env(.008,.028,.027)+env(.086,.045,.043))
    elif key=='wood':
        clip = (.3*air+.41*wind)*env(.007,.002,.023)
        for f,level in [(129,.84),(236,.62),(438,.46),(784,.22)]:
            clip += tone(f*k)*level*(env(.01,.002,.063)+.34*env(.095,.003,.055))
    elif key=='water':
        clip = (rumble+.64*wind+.31*air)*env(.004,.042,.092)
        for _ in range(28):
            at = rng.uniform(.03,.29)
            clip += tone(rng.uniform(360,2700)*(1+6*(t-at)))*env(at,.002,.017)*.32
    else:
        clip = np.zeros_like(t)
        for at in [.03,rng.uniform(.39,.47)]:
            clip += (.69*wind+.38*air)*env(at,.025,.052)
            clip += (.62*rumble+band(276*k,81)+air*.47)*env(at+.055,.003,.046)
            clip += band(1220*k,220)*.89*env(at+.12,.003,.034)
    if dry:
        return clip * min(.76/np.abs(clip).max(),.051/np.sqrt(np.mean(clip**2)))
    stereo = room(np.column_stack([clip,clip]),1.62)
    stereo *= np.clip((2-t[:,None])*4,0,1)
    return stereo * min(.76/np.abs(stereo).max(),.065/np.sqrt(np.mean(stereo**2)))

def encode(path,data,channels):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac',str(channels),
                    '-i','-','-codec:a','libmp3lame','-b:a','128k' if channels==2 else '96k',str(path)],
                   input=data.astype('<f4').tobytes(),check=True)


# The public takes include room tails. Never bake them into the game bank.
out.mkdir(exist_ok=True,parents=True)
for name in ['breath','wing','roar','fire','blade','arrow','hit','stone',
             'grass','snow','wood','water','charge','ice','storm','armor']:
    encode(out/(name+'.mp3'), np.vstack([sound(name) for _ in range(5)]),2)

# A short pilot precedes each bank. Trim encoder delay in the browser.
# Cut the arrow before the target sound and stone before the second step.
import json
index = {}
for group, durations in {
    'field': dict(grass=.29,snow=.33,wood=.34,water=.45,stone=.35),
    'combat': dict(blade=.79,arrow=.42,hit=.35,armor=.36,charge=.51,ice=.61,storm=.63,fire=1.28),
    'dragon': dict(breath=1.54,wing=1.64,roar=1.9),
}.items():
    pilot = np.zeros(rate//5)
    pilot[rate//20:rate//20+48] = .8
    chunks = [pilot]
    for key, duration in durations.items():
        index[key] = [group, round((sum(map(len,chunks))/rate)-.05,4),duration]
        for _ in range(5):
            take = sound(key,True)[:round(duration*rate)]
            take[-1440:] *= np.linspace(1,0,1440)
            chunks.extend([take,np.zeros(rate//20)])
    encode(out/(group+'-v1.mp3'),np.hstack(chunks),1)
(out.parent/'foleyIndex.js').write_text('// Generated by tools/audio/foley.py. Bank, offset from pilot, seconds per take.\nexport const foleyIndex = '+json.dumps(index,indent=2)+'\n')
