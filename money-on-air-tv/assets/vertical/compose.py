"""TWO TICKETS / original 120 bpm underscore, for the 1433-frame cut.
Acoustic models, struck tones, harmon mute, upright, mallets and sticks.
No inputs other than the note events. Run with Python, numpy and scipy.
"""
from pathlib import Path
import numpy as np
import scipy.signal as sig
from scipy.io.wavfile import write
from functools import lru_cache
import os
os.chdir(Path(__file__).resolve().parent)
r=np.random.default_rng(298343)
sr=48000
n=1433*(sr//30)
buf=np.zeros((n,2),np.float32)
room=np.zeros_like(buf)
tape=np.zeros_like(buf)
s=np.sin
c=np.cos
pi=np.pi
tau=2*pi
def hz(note): return 440*2**((note-69)/12)
def time(d): return np.arange(round(sr*d))/sr
def noise(t): return r.standard_normal(len(t))
def filt(y,freq,kind='lowpass',poles=2):
    fil=sig.butter(poles,freq,kind,fs=sr,output='sos')
    return sig.sosfilt(fil,y)
def win(t,att=.003,rel=.014):
    return np.minimum(t/att,1).clip(0)**1.3*np.minimum((t[-1]-t)/rel,1).clip(0)**1.3
def gate(t,d,a=.002,r=.017):
    return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-d)/r)
def amp(x): return x/max(abs(x).max(),1e-6)
def put(secs,y,gain,pan=.0,depth=.13,echo=0.):
    j=round(secs*sr)
    if j>=n:return
    if j<0:y=y[-j:];j=0
    k=min(n,j+len(y))
    L,R=np.sqrt(1-np.clip(pan,-1,1)),np.sqrt(1+np.clip(pan,-1,1))
    a=(gain*y[:k-j,None]*np.array([L,R])).astype('f')
    buf[j:k]+=a
    if depth:room[j:k]+=a*depth
    if echo:tape[j:k]+=a*echo
def bt(b): # beat to seconds, swung 16ths
    return b*.5+max(0,.5-.5*np.cos(4*pi*b))*.016
def at(b):return bt(b)+r.uniform(-.005,.005)
def band(t,lo,hi):
    return filt(noise(t),[lo,hi],'bandpass')
def note(b,m,d,g=.12,inst='bass',p=0,echo=0,slide=None):
    # note duration in quarter notes
    sustain=d*.5
    t=time(sustain+(.27 if inst=='bass' else .38))
    pitch=hz(m)
    y=np.zeros(len(t))
    if slide is not None:
        u=np.clip((t-sustain*.5)/(.5*sustain),0,1)
        ph=np.cumsum(tau*pitch/sr*2**((slide-m)*u**2/12))
    else:
        ph=tau*pitch*t
    ph+=tau*pitch*r.uniform(.0004,.0008)*(1-np.exp(-62*t))
    verb=.16
    if inst in ('bass','chuck','pizz','jazz'):
        bass=inst=='bass'
        acoustic=inst=='pizz'
        chuck=inst=='chuck'
        hard=acoustic or chuck
        spot=r.uniform(.139,.191) if hard else r.uniform(.186,.23)
        kmax=min(28,int(13000/pitch))
        values=np.arange(1,kmax+1)
        B=.000022 if bass else .000105
        for k in values:
            stretch=k*np.sqrt(1+k*k*B)
            rate=1.67+(.24 if bass else .48)*k+.039*k*k
            harmonic=np.sin(spot*pi*k)*k**(-1.03 if hard else -1.25)
            if not bass:
                harmonic*=1+.13*np.sin(k*1.947)
            y+=harmonic*s(ph*stretch+.02*k)*np.exp(-rate*t)
        y+=.081*band(t,1000,4800)*np.exp(-58*t)
        if bass:
            y+=.16*s(ph*2+.16)*np.exp(-5*t)
            y+=.06*band(t,170,520)*np.exp(-16*t)
            y=np.tanh(2.1*y)*gate(t,sustain,.0032,.042)
            y+=.025*band(t,560,1850)*np.exp(-132*abs(t-sustain))
            verb=.047
        elif acoustic:
            y+=.081*s(tau*(478*t+.04))*np.exp(-39*t)
            y+=.011*noise(t)*np.exp(-15*t)
            y=np.tanh(y*1.55)*gate(t,sustain,.0015,.06)
            verb=.38
        elif chuck:
            y+=.08*band(t,1590,6600)*np.exp(-23*t)
            y=filt(np.tanh(1.91*y),180,'highpass')*gate(t,sustain,.0015,.014)
        else:
            y=np.tanh(1.91*y)*gate(t,sustain,.003,.048)
            verb=.28
    elif inst=='bell':
        y=s(ph)*np.exp(-4.1*t)+.51*s(3.993*ph)*np.exp(-11.5*t)+.34*s(9.84*ph)*np.exp(-42*t)
        y+=.21*band(t,950,2300)*np.exp(-60*t)
        y*=gate(t,sustain,.0011,.07)
        verb=.37
    elif inst=='key':
        y=s(ph+.86*s(1.997*ph)*np.exp(-3.1*t))+.44*s(ph*.998)
        y+=.28*s(ph*5.006)*np.exp(-14*t)
        y*=gate(t,sustain,.008,.062)*np.exp(-1.13*t)*(.85+.13*s(4*tau*t+p))
        verb=.34
    elif inst=='brass':
        # A pair of harmon-muted parts, one scoop and a short breath
        for cent in [-.008,.007]:
            pp=ph*(1+cent)
            pp+=.083*s(tau*5.2*t)*np.clip(t*4,0,1)+.0015*pitch*(np.exp(-51*t)-1)
            for k,vol in enumerate([.32,.64,.81,.62,.45,.37,.41,.29,.14,.11,.09,.07],1):
                f=k*pitch
                color=np.exp(-((f-930)/565)**2)+.51*np.exp(-((f-2330)/1200)**2)
                y+=vol*color*s(k*pp+.15*k)*np.exp(-t*(.88+k*.58))
        y+=.085*band(t,920,4100)
        y=np.tanh(y*.63)*gate(t,sustain,.014,.021)
        verb=.36
    elif inst=='pad':
        # Tremolo string bed
        for dtn in [-.012,-.006,.001,.004,.009]:
            p0=r.uniform(0,6)
            u=ph*(1+dtn)+.14*s(t*32+p0)+p0+.01*band(t,900,2800)
            for k in range(1,8):
                y+=s(k*u)*k**(-1.15)*(.75+.24*s(t*52+5*p0))
        y*=gate(t,sustain,.087,.083)
        verb=.55
    y*=win(t,.00045,.027)
    put(at(b),amp(y),g*r.uniform(.95,1.04),p,verb,echo)
def kick(b,g=.22):
    t=time(.28)
    ph=tau*(51*t+1.53*(1-np.exp(-52*t))+.17*(1-np.exp(-390*t)))
    y=s(ph)*np.exp(-15*t)+.27*s(ph*2.2)*np.exp(-41*t)+.21*band(t,450,4710)*np.exp(-115*t)
    put(bt(b),amp(np.tanh(1.7*y)*win(t,.00045)),g,0,.055)
def hit(b,kind='stick',g=.12,p=0,mod=1):
    t=time(.4 if kind not in ['brush','hat','wash'] else {'brush':.42,'hat':.14,'wash':1.09}[kind])
    u=t*mod
    y=np.zeros(len(t))
    v=.23
    att=.00045
    if kind=='stick':
        for freq,dec,lev in [(478,42,.61),(961,98,.6),(1808,53,.52),(2963,94,.36),(4403,247,.16)]:
            y+=lev*s(tau*freq*u+.04)*np.exp(-dec*u)
        y+=1.74*band(t,860,4900)*np.exp(-128*t)
    elif kind in ['snare','ghost']:
        y=(s(tau*(174*u+.33*(1-np.exp(-92*u))))+.4*s(tau*316*u))*np.exp(-21*u)
        y+=1.41*band(t,1400,12700)*np.exp(-19*u)
        y+=1.4*band(t,580,3800)*np.exp(-66*u)
        if kind=='ghost':y*=np.exp(-26*t)
    elif kind=='clap':
        for dt in [.0,.009,.014,.025]:
            y+=band(t,800,3940)*np.where(t<dt,0,np.exp(-121*(t-dt)))
        y+=.41*band(t,750,6900)*np.exp(-15*t)
        v=.42
    elif kind in ['hat','open','wash']:
        y=band(t,6100,14500)
        k=np.zeros(len(t))
        for freq in [3643,4928,5621,6139,7067,7547,8912,10921,12145]:
            k+=np.sign(s(tau*freq*u))*.134
        y+=filt(k,6800,'highpass')
        y*=np.exp(-{'hat':76,'open':12,'wash':4.4}[kind]*u)
        v=.15
    elif kind in ['brush','maraca']:
        y=band(t,3440,14000)*np.exp(-u*(15 if kind=='brush' else 42))
        y*=np.clip(1+.6*noise(t),.1,2.3)
        att=.029 if kind=='brush' else .008
        v=.12
    elif kind=='bongo':
        y=s(tau*(289*u+.42*(1-np.exp(-72*u))))*np.exp(-21*t)
        y+=.49*s(481*tau*u)*np.exp(-26*t)+1.11*band(t,1300,4400)*np.exp(-101*t)
    elif kind=='tom':
        y=s(tau*(129*u+.51*(1-np.exp(-58*u))))*np.exp(-14*t)+.37*s(tau*216*u)*np.exp(-32*t)
        y+=.81*band(t,631,3620)*np.exp(-91*t)
    put(at(b),amp(y*win(t,att)),g,p,v)

# Pianist's voicings leave the voice register open. Dorian then chromatic descent.
C={
 'Cm':(36,[51,55,58,62]),'Ab':(32,[51,55,60,63]),'Fm':(41,[51,56,60,67]),
 'D':(38,[53,56,60,65]),'G':(31,[53,56,59,62]),'Bb':(34,[50,53,56,60]),
 'Eb':(39,[50,55,58,65]),'F':(41,[51,57,60,62]),'A':(33,[52,55,61,65]),
 'Db':(37,[53,56,59,63]),'Cm6':(36,[51,55,57,62]),'E':(40,[50,55,59,64])}
bars=['Cm','G','Cm','F','Cm','Ab','D','G','Cm','G','Cm6','Db','Cm','Bb','Eb','G','Ab','G','Cm','F','Fm','D','G','Cm6']
def chord(b,key,length,vol=.07,tone='key',pan=-.22,raise_by=0):
    for j,m in enumerate(C[key][1]):
        note(b+j*.008,m+raise_by,length,vol,tone,pan+.042*j,.12)
def bass(b,key,items,vol=.23):
    for it in items:
        off,dur,dn=it[:3]
        level=it[3] if len(it)>3 else 1.
        to=C[key][0]+it[4] if len(it)>4 else None
        note(b+off,C[key][0]+dn,dur,vol*level,'bass',.01,0,to)
def riff(start,seq,kind,vol,pan=.02,delay=.16):
    for j,ev in enumerate(seq):
        off,nn,d=ev[:3]
        lev=ev[3] if len(ev)>3 else 1.
        nt=ev[4] if len(ev)>4 else None
        note(start+off,nn,d,lev*vol,kind,pan+j%2*.043,delay,nt)
def kit(i,weight,skips=(),sparse=False):
    b=i*4
    for j in range(16):
        off=j/4
        if off>=skips[0] if skips else False: break
        if j in ([0,6,10] if i%2==0 else [0,7,10,14]) and (not sparse or j in [0,10]):
            kick(b+off+(0 if j==0 else .009),weight*(.263 if j==0 else .194))
        if j in (4,12):
            hit(b+off+.018,'stick',.17*weight,.13,.98+r.random()*.06)
            if not sparse:
                hit(b+off+.027,'snare',.171*weight,.07)
                if i in [4,5,13,14,15,19,20]: hit(b+off,'clap',.116*weight,-.1)
        if j%2==0:
            hit(b+off,'hat' if j!=14 or i%3!=0 else 'open',weight*(.063 if j%4 else .09),-.32,1+r.uniform(-.07,.09))
        if (j in [3,6,7,9,11,13,14,15] and not sparse) or (j%4==2 and sparse):
            hit(b+off-.018,'maraca',weight*r.uniform(.037,.064),.44,1+r.uniform(-.11,.08))
        if j in [3,9] and not sparse:
            hit(b+off,'ghost',weight*.055,.07,.98)
        if j in [3,7,11,14] and i%3!=1 and not sparse:
            hit(b+off+.022,'bongo',(.066 if j==14 else .05)*weight,.41,[1.05,.766,.89,1.14][[3,7,11,14].index(j)])
def pickup(b,notes=(1.23,1,.84,.72)):
    for j,m in enumerate(notes): hit(b+j*.25,'tom',.14+.016*j,.25-j*.17,m)
a=[(0,.66,0),(1,.24,12,.59),(1.5,.55,7,.82),(2.25,.18,10,.5),(2.5,.61,12,.9),(3.25,.26,7,.75),(3.75,.21,-1,.62)]
b=[(0,.37,0),(1,.31,7,.7),(1.75,.24,12,.64),(2.5,.54,0),(3.5,.27,7,.89)]
walk=[(0,.72,0),(1,.75,3,.81),(2,.41,7),(2.75,.27,12,.68),(3.5,.36,7,.73)]
for i,key in enumerate(bars):
    k=i*4
    if i in (2,3,4,5,12,13,14,18,19,20):
        kit(i,.93 if i!=2 else .77,skips=(1,) if i==5 else ())
        bass(k,key,[(0,.33,0)] if i==5 else (walk if i in (2,14,20) else a if i%2==0 else b))
        chord(k,key,.58,.046)
        for off in ([.75,1.5,2.75,3.5] if i%2==0 else [.5,1.75,2.5,3.25]):
            if i==5 and off>.78:break
            chord(k+off,key,.112 if off<2 else .16,.044,'chuck',-.41)
        if i%2==0:
            chord(k+2.5,key,.54,.046,'key',.13)
        if i in [4,12,18]:
            hit(k,'wash',.116,.33)
    elif i in [6,8,9,10,11,15,16,17,21,22]:
        limit={6:4,8:3.62,9:4,10:3.49,11:4,15:2.9,16:4,17:4,21:2.68,22:4}[i]
        if i not in (11,22,16):kit(i,.8,(limit,),True)
        if i in (16,22):
            hit(k,'brush',.094,-.2)
            kick(k,.16)
            chord(k,key,2.81,.054,'pad',.23)
        if i==11:
            hit(k+1,'brush',.09,.26)
        if i==21:
            pickup(k+1.75,(1.17,.97,.71))
        if i!=11:
            chord(k,key,min(2.2,limit-.2),.054,'key',-.35)
            bass(k,key,[item for item in [(0,1,0),(1.5,.48,7,.82),(2.5,.44,12,.71),(3,.43,7,.76),(3.5,.28,10,.66)] if item[0]+item[1]<limit],.2)
        if i in [6,10,15,17]:
            for off,m in enumerate(C[key][1]):
                note(k+.25+off*.47,m+12,.45,.057,'pizz',-.24+off*.12,.19)
# Introduction, receipt 1 and receipt 2, doubled by mallets.
kick(0,.267)
hit(.0,'clap',.126,.13)
hit(.5,'brush',.089,.46)
for ix,k in enumerate([0,1.5,3,4,5.5]):
    key='Cm' if k<4 else 'G'
    note(k,C[key][0]+(7 if ix==1 else 0),.38,.24,'bass')
    chord(k,key,.2,.05,'chuck',-.24)
    if ix>0:hit(k,'stick',.117,.23)
for k in [2.25,2.75,4.75,5.5,6.5,7.5]:
    hit(k,'maraca',.069,.28)
riff(0,[(0,67,.23),(1.5,70,.35),(2.5,72,.31),(3,75,.42),(4,74,.42),(5.5,68,.29),(6,67,1.07)],'bell',.083,.18,.18)
riff(0,[(0,55,.26),(1.5,58,.33),(3,63,.31),(4,62,.28),(5.5,56,.29),(6,55,1.04)],'brass',.057,-.19)
pickup(7,(1.14,.79,.71))
# Short answers after the sign and price
riff(10.75,[(0,63,.13),(.25,65,.23),(.75,67,.58),(1.75,69,.18),(2.5,72,.31)],'jazz',.091,.21,.27)
riff(15,[(0,72,.17),(.5,75,.33),(1,79,.26),(1.75,75,.58)],'pizz',.086,.21)
riff(18,[(0,63,.22),(.5,62,.21),(.75,60,.17),(1.5,58,.27),(2,56,.33)],'brass',.054,.19)
note(21,80,.42,.084,'bell',.23,.281)
riff(22.75,[(0,55,.23),(.5,56,.19),(.75,58,.13),(1,60,.3)],'bass',.174,.01,0)
hit(23,'snare',.091,.11)
hit(23.5,'ghost',.083,-.19)
# Empty till: landing on a hollow low G, then two muted mallets.
bass(28,'G',[(0,.48,0),(.5,.33,12,.62)])
chord(28,'G',.39,.055,'pizz')
hit(28,'stick',.129,.1)
note(28.95,55,.16,.107,'bell',-.12,.0)
note(30.52,71,.21,.074,'bell',.13,.37)
hit(31.5,'brush',.1,.24)
riff(32,[(0,67,.31),(.75,63,.38),(1.5,60,.55),(2.75,63,.19)],'bell',.074,.18)
riff(35.84,[(0,62,.15),(.5,59,.32),(1,56,.19),(1.5,55,.48)],'pizz',.063,.13)
pickup(39.25,(1.14,.97,.79))
riff(40.5,[(0,63,.19),(.75,67,.23),(1.5,69,.15),(2,72,.23)],'jazz',.085,.25)
# Tape-like rewind through upper pizzicatos
for j,m in enumerate([77,76,73,71,70,68,65,64,61,59,58,56]):
    note(44+j*.246,m,.19,.05+j*.003,'pizz',.46-j*.082,.11)
pickup(47)
# Second run, tune in retrograde and a new register
riff(48.25,[(0,60,.25),(.5,63,.32),(1.25,65,.53),(2.75,67,.22),(3.25,70,.43),(4.25,68,.56),(5.5,65,.41),(6,62,.19),(6.5,58,.3)],'brass',.055,.15,.18)
for k in [51,53.75,55.5]:hit(k,'bongo',.101,-.34,1 if k!=55.5 else .77)
riff(56.5,[(0,63,.28),(1,67,.19),(2,70,.34),(2.75,74,.17),(3.5,77,.24)],'bell',.081,-.34,.24)
riff(60.5,[(0,62,.23),(.5,59,.17),(1.25,55,.51)],'brass',.051,.29)
# Pivot on sign, bridge to conclusion
riff(63,[(0,68,.48),(1,67,.42),(2.5,63,.46),(4,60,.28)],'bell',.061,.16,.27)
for j in range(6):
    hit(65+j*.5,'maraca',.055+.009*j,-.31)
pickup(70.75)
riff(72,[(0,67,.22),(1.5,70,.24),(2.5,72,.21),(3,75,.37),(4,74,.29),(5.5,69,.22),(6,67,.45)],'jazz',.092,.26,.28)
riff(73.5,[(0,58,.28),(1.5,63,.31),(2.5,62,.36),(4,57,.29)],'brass',.048,-.15)
riff(79,[(0,72,.33),(1.25,68,.37),(2.5,67,.21),(3.5,65,.23),(4.25,60,.29),(4.75,56,.24)],'pizz',.077,.27)
# Final comma and positive landing on Cm6/9
hit(86.8,'stick',.108,.1)
riff(87.25,[(0,68,.32),(.75,67,.28),(1.5,62,.23),(2,59,.36),(3,55,.49)],'bell',.073,.2,.18)
riff(91.26,[(0,43,.23),(.25,44,.17),(.5,47,.15)],'bass',.136)
bass(92,'Cm',[(0,.33,0),(.75,.28,7,.75),(1.5,.45,0)],.225)
for k in [92,92.75,93.5]:
    hit(k,'stick',.098,.15)
    chord(k,'Cm6',.21,.052,'chuck',-.24)
riff(92,[(0,63,.23),(.75,67,.22),(1.5,72,.47)],'brass',.06,.18)
note(93.5,84,.54,.068,'bell',.23,.11)
kick(93.5,.216)
hit(93.5,'wash',.11,-.16)
chord(93.5,'Cm6',1.03,.079,'key')

# Dry center with stereo early reflections and a short studio tail
for i in range(2):
    t=time(.96)
    ir=band(t,180,6900)*np.exp(-7.7*t)*np.clip((t-.028)*35,0,1)
    ir*=.62/np.sqrt(np.sum(ir**2))
    for det,power in [(.017,.32),(.026,.19),(.059,.15),(.113,.08)]:
        ir[int(sr*(det+r.uniform(-.003,.003)))]+=power
    buf[:,i]+=sig.oaconvolve(room[:,i]*.69+room[:,1-i]*.31,ir,mode='full')[:n]
    for j in range(1,4):
        shift=round(sr*(.375*j+i*.012))
        buf[shift:,i]+=filt(tape[:-shift,1-i if j%2 else i], [320,3300],'bandpass')*.52**j
# Light bus compression and end tail
from scipy.ndimage import gaussian_filter1d,maximum_filter1d
master=filt(buf.T,31,'highpass').T
db=20*np.log10(1e-5+abs(master.reshape(-1,160,2)).max(axis=(1,2)))
comp=(np.maximum(0,gaussian_filter1d(maximum_filter1d(db,size=18),4)+10))*.52
master*=np.repeat(10**(-comp/20),160)[:,None]
master=.9*np.tanh(master*1.58)
master[-int(.28*sr):]*=np.linspace(1,0,int(.28*sr))[:,None]
master[:120]*=np.linspace(0,1,120)[:,None]
master*=.88/abs(master).max()
print('rms',np.sqrt(np.mean(master**2)),'peak',abs(master).max(),len(master))
write('score.wav',sr,np.int16(master*32767))
