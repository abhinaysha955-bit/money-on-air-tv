"""Optional 60-second mix recipe. Supply your own cleared audio and run from a working copy. See CONTENTS.md."""
from pathlib import Path
from functools import lru_cache
import json
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.io.wavfile import write

ROOT=Path(__file__).resolve().parent
SR=48000
N=60*SR
FPS=30
VOICE=ROOT/'voice.wav'
MUSIC=ROOT.parent/'assets/vertical/score.wav'
UI=ROOT/'effects'
files={p.stem.split('-')[-1]:p for p in UI.glob('*.mp3')}
if not VOICE.is_file() or not MUSIC.is_file() or not files:
    raise SystemExit('Supply references/voice.wav, assets/vertical/score.wav and references/effects MP3s matching assets/engine/foley.json. See CONTENTS.md.')
if any((ROOT/n).exists() for n in ['mix.wav','levels.json','foley.json']):
    raise SystemExit('Keep existing outputs and use a new working copy.')
def idx(t):
    return round(SR*t)

@lru_cache(None)
def decode(path,channels=1):
    pcm=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(path),
        '-t','60','-ar',str(SR),'-ac',str(channels),'-f','f32le','-'])
    return np.frombuffer(pcm,dtype='<f4').reshape(-1,channels).squeeze()

def contour(pairs):
    ts,gs=zip(*pairs)
    return np.interp(np.arange(N),np.array(ts)*SR,gs).astype('f')

# The end of the nasal consonant falls below -80 dB at 59.18. After that, leave
# the musical button and car alone. Do not stretch or shift the voiceover.
voice=decode(VOICE).copy()
assert len(voice)==N
voice*=contour([(0,0),(.003,1),(59.17,1),(59.24,0)])
rms=np.sqrt(np.mean(voice.reshape(FPS*60,-1)**2,axis=1))
jaw=np.clip((rms-.005)/.183,0,1)**.69
jaw=gaussian_filter1d(jaw,.56)
jaw[jaw<.044]=0
(ROOT/'levels.json').write_text(json.dumps([round(float(x),3) for x in jaw]))
# Look ahead, soften the edges and recover gently in the pauses.
envelope=np.sqrt(np.mean(voice.reshape(-1,480)**2,axis=1))
speech=np.clip(maximum_filter1d(envelope,17,origin=2)/.085,0,1)
speech=gaussian_filter1d(speech,6)
speech=np.interp(np.arange(N),np.arange(len(speech))*480+240,speech).astype('f')

# Re-edit the original Two Tickets performance at bar lines. Keep the musical
# pickups with the incoming bar. The final driving section plays 4% brighter.
music=np.zeros((N,2),dtype='f')
score=decode(MUSIC,2)
def bar(at,start,end,accelerate=False):
    lead=min(.029,start,at)
    orig=score[idx(start-lead):idx(end)]
    if accelerate: orig=resample_poly(orig,25,26,axis=0)
    a=idx(at-lead*(25/26 if accelerate else 1))
    b=min(N,a+len(orig))
    if a:
        seam=idx(at)-a-96
        f=np.linspace(0,1,seam)[:,None]
        music[a:a+seam]=music[a:a+seam]*np.sqrt(1-f)+orig[:seam]*np.sqrt(f)
        a+=seam
        orig=orig[seam:]
    music[a:b]=orig[:b-a]
bar(0,0,10)
bar(10,36,44)
bar(18,10,32)
bar(40,34,36.86)
bar(42.86,44,46)
bar(44.86,32,len(score)/SR,True)
ride=contour([(0,.92),(2.5,.95),(3.7,.75),(4.82,1.06),(6.3,.91),
    (7.6,1.08),(10,1.0),(13.4,.85),(14,.89),(16.7,.94),(17.55,.65),
    (18,.91),(18.68,.70),(19.5,.95),(20.28,1.1),(20.68,.84),
    (22.3,.72),(23.1,.96),(26,.87),(28.17,.69),(28.32,.45),(29.11,.74),
    (29.8,.88),(31.7,.86),(32,.94),(34.3,.66),(35.46,.85),(36,.91),
    (39.23,.82),(40,.94),(41.35,.6),(41.7,.75),(42.75,.82),
    (42.86,.67),(43.12,.27),(44.44,.23),(44.86,.82),(45.5,.96),
    (47.25,1.13),(47.9,.95),(49.45,1),(53.43,.92),(54.16,.88),
    (56.55,.72),(57.45,.9),(58.7,.92),(59.19,1.03),(59.7,1),(59.995,0)])
music*=((.218-.091*speech)*ride)[:,None]

fx=np.zeros_like(music)
events=[]
def sound(at,key,peak,pan=0,speed=1,*,start=0,dur=12,contact=0,
          band=(80,15600),fade=.033,attack=.0015,label='',reverse=False):
    path=files.get(key,UI/(key+'.mp3'))
    clip=decode(path)[idx(start):idx(start+dur)].copy()
    assert len(clip)>100, (at,label)
    target=(contact-start)/speed
    if reverse:
        clip=clip[::-1]
        target=len(clip)/(speed*SR)-target
    if speed!=1: clip=resample_poly(clip,100,round(100*speed))
    clip=sosfilt(butter(2,band,'bandpass',fs=SR,output='sos'),clip)
    n1=min(idx(attack),len(clip)//3)
    n2=min(idx(fade),len(clip)//3)
    clip[:n1]*=np.linspace(0,1,n1)
    clip[-n2:]*=np.linspace(1,0,n2)
    clip/=np.max(abs(clip))
    if key in ('136778','397549','584168','455397','140461'):
        clip=np.tanh(clip*1.65)/np.tanh(1.65)
    i=idx(at-target)
    a=max(0,i)
    b=min(N,i+len(clip))
    assert b>a
    motion=pan if isinstance(pan,tuple) else (pan,pan)
    pos=np.linspace(*motion,len(clip))
    out=clip*peak
    fx[a:b,0]+=(out*(1-pos))[a-i:b-i]
    fx[a:b,1]+=(out*(1+pos))[a-i:b-i]
    events.append(dict(second=at,frame=round(at*FPS),description=label,file=path.name,
        peak=peak,pan=pan,speed=speed,source_in=start,duration=dur,contact=contact,
        low_high_hz=band,fade_in=attack,fade_out=fade,reverse=reverse,
        audible_from=round(a/SR,4),audible_to=round(b/SR,4)))

def pat(at,level,pan,speed=1,label='Counter contact'):
    sound(at,'584168',level,pan,speed,start=4.302,dur=.31,contact=4.371,
          band=(68,1410),label=label)
    sound(at+.014,'397549',level*.38,pan,speed*1.11,start=.005,dur=.23,contact=.071,
          band=(510,4200),label='Wrapper friction')

def flick(at,level,pan,speed=1,label='Paper movement'):
    sound(at,'136778',level,pan,speed,start=.565,dur=.754,contact=.935,
          band=(235,9130),label=label)

def swish(at,level,pan=0,speed=1,label='Camera move'):
    sound(at,'swipe',level*1.23,pan,speed,contact=.021,label=label)

def clink(at,level,pan=0,speed=1):
    sound(at,'343462',level,pan,speed,contact=.021,fade=.026,label='Dime contact')

def key(at,level,pan=0,speed=1,label='Till key'):
    sound(at,'584168',level,pan,speed,start=1.496,dur=.29,contact=1.551,
          band=(90,5400),label=label)

def coin(at,level,pan=0,speed=1,dur=1.18):
    sound(at,'324760',level,pan,speed,contact=.012,dur=dur,fade=.13,label='Coin tumble')

def drive(at,level,pan,speed,start=.15,dur=3.15):
    sound(at,'171447',level,pan,speed,start=start,dur=dur,contact=1.55,
          band=(62,4900),attack=.17,fade=.27,label='Passing engine')

# Counter and three orders
key(.061,.091,-.12,.96)
sound(.178,'316962',.081,-.14,1.08,start=.108,dur=.85,contact=.256,label='Receipt feed')
sound(.897,'140461',.070,-.14,1.13,start=.059,dur=.25,contact=.122,label='Slip released')
for i,x in enumerate([1.18,1.55,1.98]): pat(x,.117+i*.007,-.21+i*.21,.79+i*.13,'Burger delivered')
sound(2.60,'584168',.127,0,.89,start=10.56,dur=1.59,contact=10.802,label='Drawer')
clink(3.803,.097,-.15,1.06)
coin(3.906,.102,(-.15,.2),1.22,.55)
clink(4.226,.067,.08,.92)
clink(4.48,.124,.13,.88)
sound(5.689,'select',.054,0,.82,contact=.075,label='Reaction accent')
swish(6.942,.086,(.11,-.19),.87,'Change to newsprint')
flick(6.95,.086,-.12,1.13,'Newspaper opens')
pat(8.85,.136,.04,.86,'Date stamp')
sound(8.853,'snap',.072,.04,.84,label='Date accent')
swish(9.68,.108,(-.11,.1),.66,'Enter photo')
drive(11.87,.096,(-.36,.04),1.02,start=.16,dur=2.26)
sound(11.15,'397549',.093,.21,1.03,start=.06,dur=.442,contact=.27,label='Sign raised')
key(11.238,.053,.24,.91,'Sign catches')
sound(12.5,'450045',.065,-.06,.71,start=.025,dur=.465,contact=.206,band=(350,4200),label='Friction accent on stop')
swish(13.573,.096,(.16,-.13),.74,'Cut to tray')
# Build up the double burger in time with its ingredients
sound(14.45,'27741',.061,(.07,-.04),.97,start=.82,dur=4.28,contact=1.8,attack=.47,fade=.78,label='Grill')
pat(14.41,.147,-.044,.73,'Bottom patty lands')
pat(14.84,.155,.03,.86,'Second patty lands')
sound(15.89,'553454',.062,.15,.85,start=.32,dur=1.52,contact=.91,
      band=(295,11000),fade=.44,attack=.33,label='Cheese sizzle')
sound(15.906,'397549',.07,-.071,.74,start=.445,dur=.25,contact=.522,
      band=(175,2300),label='Cheese drapes over patty')
pat(17.04,.146,.02,.94,'Bun settles')
flick(18.676,.093,.17,1.65,'Paper price tag')
sound(18.75,'snap',.081,.15,.94,label='Price reveal')
coin(18.803,.093,.14,1.14,.73)
# Shift to the other side of the counter
swish(20.515,.129,(.32,-.28),.79,'Whip to counter')
sound(21.2,'476011',.144,-.04,.92,start=1.59,dur=1.04,contact=1.973,label='Printer motor')
sound(21.35,'316962',.071,-.04,1.22,start=.09,dur=.68,contact=.306,label='Paper drawn through till')
sound(21.916,'140461',.081,-.03,1.24,contact=.305,label='Slip pulled off')
sound(22.073,'focus',.06,.06,.91,label='Receipt noticed')
flick(23.63,.114,(-.16,.21),1.08,'Receipt to ledger')
sound(24.2,'136778',.076,(-.18,.09),.7,start=.085,dur=.41,contact=.115,
      band=(780,7200),label='Pencil on ledger')
sound(25.1,'swipe',.064,(-.19,.16),.69,contact=.026,label='Grow scale')
for i,x in enumerate([26.29,27.24]):
    key(x,.068,.06+i*.1,1+i*.09,'Price lands')
    sound(x,'progress-step',.058,.06+i*.1,1+i*.09,label='Amount')
flick(28.242,.117,-.12,1.48,'Question')
for i,x in enumerate([29.62,29.98,30.32]):
    sound(x,'397549',.11,(-.19+i*.19),1.17+i*.12,start=.048,dur=.385,contact=.266,label='Receipt fans open')
swish(31.879,.099,(.13,-.22),.82,'Return to scale')
key(33.25,.07,.09,1.32,'Pointer taps chart')
clink(34.41,.083,.024,1.16)
coin(35.05,.119,(.06,.24),.94,.83)
swish(35.94,.083,(-.046,.083),.66,'Pull back')
sound(37.937,'136778',.086,-.15,1.07,start=.569,dur=.264,contact=.734,label='Fry carton')
sound(38.109,'397549',.089,.19,1.27,start=.46,dur=.23,contact=.528,label='Cup')
# File, two impacts from gavel, then the hinge on black
flick(39.548,.141,(-.31,.23),1.19,'Turn page')
sound(40.15,'397549',.12,-.21,.91,start=.1,dur=.357,contact=.277,label='Photo pinned')
key(40.171,.053,-.21,1.16,'Binder clip')
flick(40.77,.076,.09,1.55,'File tab')
sound(40.777,'snap',.085,.09,.94,label='Tab fastens')
swish(41.31,.045,(.15,-.01),1.45,'Gavel descends')
for at,level,k in [(41.45,.191,.76),(41.61,.068,.92)]:
    sound(at,'584168',level,.036,k,start=10.757,dur=.135,contact=10.803,band=(85,3700),label='Gavel knock')
    sound(at+.005,'455397',level*.54,.016,k,start=6.46,dur=.145,contact=6.509,band=(88,2700),label='Wooden resonance')
sound(42.873,'snap',.072,0,.75,label='Chapter card')
sound(43.178,'136778',.039,(-.08,.092),.74,start=.137,dur=.589,contact=.18,
      band=(900,8400),label='Hand lettering')
# A new choice, followed by the drive
swish(44.873,.076,(.14,-.12),.84,'Re-enter scene')
for i,x in enumerate([46.1,46.45]):
    sound(x,'397549',.081,(-.156,.156)[i],1.14+i*.17,start=.062,dur=.37,contact=.267,label='Choice laid out')
swish(47.672,.113,(.22,-.21),.66,'Into memory')
for i in range(3):sound(48.769+i*.286,'double-click',.048,.066,.91+i*.061,label='Clock')
drive(51.06,.127,(-.28,.17),.8,start=.261,dur=3.14)
sound(51.2,'select',.08,.17,1.16,contact=.068,label='Thought bubble')
sound(52.32,'584168',.097,.216,.71,start=4.304,dur=.283,contact=4.371,band=(105,1650),label='Fridge closes')
swish(53.798,.116,(.27,-.21),.78,'Pan to offer')
sound(54.48,'397549',.085,.224,1.13,start=.08,dur=.36,contact=.27,label='Sign raised')
key(54.58,.061,.22,.88,'Sign catches')
pat(55.1,.096,.18,.94,'Burger on sign')
sound(56.62,'snap',.073,.15,1.13,label='Price')
coin(56.66,.092,.18,1.16,.69)
drive(58.57,.138,(-.29,.41),1.2,start=.19,dur=3.75)

# Gentle lift in speech gaps. Track peaks and use a short lookahead only for
# occasional excursions. All channels share the same attenuation.
fx*= (1.16+.035*speech)[:,None]
mix=voice[:,None]*.982+music+fx
mix[-idx(.142):]*=np.linspace(1,0,idx(.142))[:,None]
blocks=np.max(abs(mix.reshape(-1,240,2)),axis=(1,2))
needed=np.minimum(1,.804/np.maximum(1e-5,blocks))
gain=gaussian_filter1d(-maximum_filter1d(-needed,11),1.6)
mix*=np.interp(np.arange(N),np.arange(len(gain))*240+120,gain)[:,None]
for name,m in [('voice',voice),('music',music),('foley',fx),('mix',mix)]:
    print(name,'RMS %.1f dB, sample peak %.1f dB'%(10*np.log10(np.mean(m*m)),20*np.log10(abs(m).max())))
assert mix.shape==(2880000,2) and np.max(abs(mix))<.88
write(ROOT/'mix.wav',SR,np.round(mix*32767).astype('<i2'))
(ROOT/'foley.json').write_text(json.dumps(sorted(events,key=lambda x:x['second']),indent=2))
print(len(events),'foley cues')
