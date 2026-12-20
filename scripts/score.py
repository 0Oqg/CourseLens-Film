"""Render the original 247-second CourseLens score from the bundled, offline parts.

Run python -B scripts/score.py with numpy, scipy, soundfile and imageio-ffmpeg.
If ffmpeg is on PATH or FFMPEG is set, imageio-ffmpeg is optional. No download.
"""
from pathlib import Path
import os, sys, hashlib, subprocess, shutil, json, math, re, time
from functools import lru_cache
import numpy as np
from scipy import signal,ndimage
try: import soundfile as sf
except ImportError: sf=None
PARTS=Path(__file__).resolve().with_suffix(''); HOME=PARTS.parents[1]
sys.path.insert(0,str(PARTS));from arrangement import generate, END, CUES
FF=os.environ.get('FFMPEG') or shutil.which('ffmpeg')
if not FF:
    from imageio_ffmpeg import get_ffmpeg_exe
    FF=get_ffmpeg_exe()
SR=48000;N=int(SR*END);SEED=786504
OUT=HOME/'public/audio/score.wav'; TMP=HOME/'tmp/score'; TMP.mkdir(parents=True,exist_ok=True)
LIB=PARTS/'instruments'; SOURCE=json.loads((LIB/'sources.json').read_text())
random=np.random.default_rng(SEED)

def ramp(x):
    a=np.clip(x,0,1);return a*a*(3-2*a)

def rms(x):return float(np.sqrt(np.mean(np.square(x,dtype=np.float64))))
def db(x):return 20*np.log10(np.maximum(x,1e-10))
def hz(n):return 440*2**((n-69)/12)

def filt(x,freq,mode='lowpass',order=2):
    return signal.sosfilt(signal.butter(order,freq,mode,fs=SR,output='sos').astype(np.float32),x,axis=0)

def oscillator(n,t,v=0):
    return np.sin(np.float32(2*np.pi)*hz(n)*t+v)

@lru_cache(maxsize=72)
def load(rec):
    f=LIB/rec
    if sf is not None:
        a,fs=sf.read(f,dtype='float32',always_2d=True);assert fs==SR and a.shape[1]==2
    else:
        a=np.frombuffer(subprocess.check_output([FF,'-loglevel','error','-i',str(f),'-f','f32le','-ac','2','-']),dtype='<f4').reshape(-1,2)
    return a

@lru_cache(maxsize=128)
def sampled(part,n,vel):
    lib=[r for r in SOURCE if r.get('instrument')==part and r['velocity']==vel]
    rec=min(lib,key=lambda x:abs(x['midi']-n));delta=n-rec['midi']
    # Western concert pitch. Account for the harp's independent file convention
    # and the grand's slight stretch at the bottom of the keyboard.
    cents={'piano':np.interp(n,[39,50,67,84],[8,7,4,0]),'harp':6}.get(part,0)
    rate=2**((delta+cents/100)/12);a=load(rec['packed'])
    maxlen=5.5 if part=='piano' else (2.3 if part=='harp' else 5.8)
    nout=min(round(len(a)/rate)-4,int(SR*maxlen));u=np.arange(nout,dtype='float64')*rate
    i=u.astype(np.int32); frac=(u-i).astype('float32')[:,None]
    y=a[i]+frac*(a[i+1]-a[i]);del u,i,frac
    # Stereo perspective with warmer treble for the lower velocity layer.
    lp={'piano':8200 if vel>=2 else 3950,'harp':8250,'cello':7600,'viola':8700,'violin':9400}[part]
    y=filt(y,lp);c=y.mean(axis=1,keepdims=True);y=c+(y-c)*(.78 if part=='piano' else .82)
    bowed=part not in ('piano','harp')
    ref=y[int(SR*.36):int(SR*2.6)] if bowed else y[:int(SR*.47)]
    level={'piano':.075,'harp':.063,'cello':.061,'viola':.054,'violin':.052}[part]
    height=np.interp(n,[36,50,62,74,82],[1.05,1.03,1,.86,.77]);y*=level*height/max(.000001,rms(ref))
    return y

def instrument(kind,n,length,g):
    keys=kind in ('piano','harp');vel=1
    if kind=='piano' and n>=47 and g>.275:vel=2
    if kind=='piano' and n>=59 and g>.615:vel=3
    release=.73 if kind=='piano' else (.44 if kind=='harp' else .06)
    a=sampled(kind,n,vel);count=min(len(a),round(SR*(length+release)))
    t=np.arange(count,dtype=np.float32)/SR
    if keys:
        env=ramp(t/.0021)*np.exp(-.19*t-np.maximum(0,t-length)*(4.25 if kind=='piano' else 5.1))
        env*=ramp((t[-1]-t)/.26)
        if kind=='piano' and g<.47:
            # Soft hand, same soundboard, less hammer.
            a=filt(a[:count],1700+g*3500,order=1)
    else:
        attack=random.uniform(.49,.86);tail=random.uniform(.70,1.13)
        env=ramp(t/attack)*ramp((t[-1]-t)/tail)
        env*=.78+.24*np.sin(np.pi*t/t[-1])+random.uniform(-.11,.11)*np.sin(2*np.pi*t/t[-1])
    return a[:count]*(env*g)[:,None]

def synth(kind,n,length,g):
    count=int(SR*length);t=np.arange(count,dtype='float32')/SR
    if kind=='air':
        # Independent phase and slow pitch movement on each side of the orchestra.
        env=ramp(t/min(1.28,length*.42))*ramp((t[-1]-t)/min(1.48,length*.45));phase=random.uniform(-3,3,4)
        layers=[]
        for j in (0,1):
            u=t+(.00022 if j else -.00022)*np.sin((.68+.11*j)*t+phase[j])
            z=oscillator(n+(.032 if j else -.029),u,phase[0])
            z+=.31*oscillator(n+12+(.039 if j else -.033),u,phase[1]);z+=.13*oscillator(n+19,u,phase[2]);z+=.051*oscillator(n+24,u,phase[3]);
            layers.append(z*env*(g*.075))
        return np.stack(layers,axis=-1)
    if kind=='bass':
        env=ramp(t/.117)*ramp((t[-1]-t)/min(.55,length*.24))*(.73+.28*np.exp(-1.09*t))
        u=t+.00018*np.sin(1.41*t)
        y=oscillator(n,u)+.38*oscillator(n+12,t,.34)+.12*oscillator(n+19.019,t,.55)+.054*oscillator(n+24.025,t,.84)
        y=filt(y,275);z=np.tanh(.96*y)*(.135*g)*env
    elif kind=='throb':
        env=ramp(t/.029)*np.exp(-5.66*t)*ramp((t[-1]-t)/.085)
        z=(oscillator(n,t)+.29*oscillator(n+12,t)+.087*oscillator(n+19,t))*env*(g*.129)
    else:
        # A low-key, velocity-sensitive analog pluck. No click, drum or UI tones.
        env=ramp(t/.018)*np.exp(-5.22*t)*ramp((t[-1]-t)/.14)
        damp=np.exp(-9.1*t);u=t+.000027*np.sin(6.3*t)
        y=.64*oscillator(n-.034,u)+.46*oscillator(n+.042,t,.21)
        y+=damp*(.48*oscillator(n+12,t)+.28*oscillator(n+19.02,t,.41)+.13*oscillator(n+24.04,t))
        z=y*env*(g*.12)
    return np.repeat(z[:,None],2,axis=1)

def room(dry,send):
    # Room, then a filtered diffuse tail. Stereo returns use different delay
    # patterns with modest crossfeed. The low end does not enter the long tail.
    t=np.arange(int(SR*4.22),dtype=np.float32)/SR
    for c in range(2):
        src=send[:,c]+.24*send[:,1-c];src=filt(src,156,'highpass')
        def diffuse(rt,lo):
            ir=random.standard_normal(len(t),dtype='float32')*np.exp(-6.908*t/rt)*ramp((t-.029)/.077)
            ir/=np.sqrt((ir*ir).sum());return filt(ir,lo)
        ir=.94*diffuse(3.97,3200)+.42*diffuse(2.09,6600)+.45*diffuse(4.9,910)
        for d,a in zip([.019,.033,.058,.081,.093,.131,.176,.21,.264],[.23,.19,.15,.12,.118,.11,.084,.066,.043]):
            ir[int((d+random.uniform(-.005,.005))*SR)]+=a*random.choice([-1,1])
        return_channel=signal.oaconvolve(src,ir,'full')[:N]
        dry[:,c]+=filt(return_channel,7300)*.87
    return dry

def compose():
    for r in SOURCE:
        if 'packed' in r:assert hashlib.sha256((LIB/r['packed']).read_bytes()).hexdigest()==r['packed_sha256']
    events=generate(); (TMP/'events.json').write_text(json.dumps(events,indent=1))
    dry=np.zeros((N,2),dtype='float32');send=np.zeros_like(dry)
    send_gain={'piano':.294,'harp':.397,'violin':.35,'viola':.351,'cello':.31,'air':.29,'pulse':.3,'throb':.08,'bass':.045}
    for i,(kind,t,n,h,g,p) in enumerate(events):
        if i%240==0:print('voices',i,len(events),round(t,1),'s',flush=True)
        if kind in ('piano','violin','cello','viola','harp'):x=instrument(kind,n,h,g)
        else:x=synth(kind,n,h,g)
        start=round(t*SR);a=max(0,start);b=min(N,start+len(x));x=x[a-start:b-start]
        pan=np.sqrt([1-p,1+p]).astype(np.float32);x*=pan
        dry[a:b]+=x;send[a:b]+=x*send_gain[kind]
    # The room is shared. Per-instrument send levels keep the bass focused.
    load.cache_clear();sampled.cache_clear();print('hall',flush=True);room(dry,send)
    del send
    return dry

def energy(y):
    # ITU-R BS.1770-4 stereo K-weighting coefficients at 48kHz, 400 ms windows.
    b1=[1.53512485958697,-2.69169618940638,1.19839281085285];a1=[1.,-1.69065929318241,.73248077421585]
    b2=[1.,-2.,1.];a2=[1.,-1.99004745483398,.99007225036621]
    es=0
    for c in range(2):
        u=signal.lfilter(b2,a2,signal.lfilter(b1,a1,y[:,c]));es=es+(u*u).reshape(-1,4800).mean(axis=1)
    return np.convolve(es,[.25]*4,'valid')

def integrated(es):
    dbs=-.691+10*np.log10(np.maximum(1e-20,es));ok=es[dbs>-70]
    return -.691+10*np.log10(np.mean(ok[ok>ok.mean()*.1]))

def master(y):
    y=filt(y,29,'highpass')
    # Two broad shelves restore the attack of the hammers and fine bow noise.
    for corner,amount in ((1850,.33),(5250,.48)):
        y+=amount*filt(y,corner,'highpass',order=1)
    y[:,0]*=1.032;y[:,1]*=.971
    # High-pass the difference signal to keep the centered bass phase-stable.
    side=(y[:,0]-y[:,1])*.5;mid=(y[:,0]+y[:,1])*.5;side=filt(side,123,'highpass')*1.08
    y[:,0]=mid+side;y[:,1]=mid-side;del side,mid
    y[:int(SR*.18)]*=ramp(np.linspace(0.,1.,int(SR*.18)))[:,None]
    y[-int(SR*2.98):]*=ramp(np.linspace(1.,0.,int(SR*2.98)))[:,None]
    # Slow bus compression controls orchestral crescendi, without raising rests.
    el=energy(y);L=integrated(el);y*=10**((-18.06-L)/20)
    lm=-.691+10*np.log10(np.maximum(el,1e-20))+(-18.06-L)
    att=ndimage.gaussian_filter1d(np.maximum(lm+16.5,0)*.47,4)
    for i in range(0,len(y),SR*12):
        q=y[i:i+SR*12];u=np.arange(len(q))+i
        q*=(10**(-np.interp(u,(np.arange(len(att))+2)*4800,att)/20))[:,None]
    y*=10**((-18.0-integrated(energy(y)))/20)
    # A linked stereo lookahead limiter works only near the ceiling.
    for _ in range(2):
        envelope=np.abs(y).reshape(-1,48,2).max(axis=(1,2));mx=ndimage.maximum_filter1d(envelope,67)
        reduction=np.maximum(0,db(mx)+3.52);gr=ndimage.gaussian_filter1d(reduction,8)
        print('limiter',round(float(gr.max()),2),'dB max,',round(float(np.mean(gr>.1))*100,2),'% active',flush=True)
        for i in range(0,len(y),SR*12):
            q=y[i:i+SR*12];u=(np.arange(len(q))+i)/48
            q*=(10**(-np.interp(u,np.arange(len(gr)),gr)/20))[:,None]
        if _==0:y*=10**((-18.0-integrated(energy(y)))/20)
    return y

def report(y):
    el=energy(y); print('integrated LUFS / sample dBFS',integrated(el),db(abs(y).max()))
    for name,t in CUES.items():
        i=list(CUES).index(name);b=list(CUES.values())[i+1] if i+1<len(CUES) else END;z=y[int(t*SR):int(b*SR)]
        print('%10s %3.0f  %5.1f LUFS  %5.1f dBFS  corr=%4.2f'%(name,t,integrated(el[int(t*10):int(b*10)-3]),db(abs(z).max()),np.corrcoef(z.T)[0,1]))
    p=subprocess.run([FF,'-hide_banner','-v','info','-i',str(OUT),'-af','loudnorm=I=-18:TP=-3:LRA=14:print_format=json','-f','null','-'],stderr=subprocess.PIPE)
    s=p.stderr.decode('utf-8','replace'); stats=json.loads(s[s.rindex('{'):s.rindex('}')+1]);print(stats)
    assert float(stats['input_tp'])<=-3 and abs(float(stats['input_i'])+18)<.35

if __name__=='__main__':
    t0=time.monotonic();OUT.parent.mkdir(parents=True,exist_ok=True)
    raw=TMP/'raw.npy'
    if '--remaster' in sys.argv:y=np.load(raw)
    else:
        y=compose();np.save(raw,y)
    y=master(y);print('mix',round(time.monotonic()-t0,2),'s',flush=True)
    temp=TMP/'score.wav'
    if sf is not None:sf.write(temp,y,SR,subtype='PCM_24')
    else:subprocess.run([FF,'-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',str(temp)],input=y.astype('<f4').tobytes(),check=True)
    temp.replace(OUT);report(y);print('elapsed',round(time.monotonic()-t0,2),'s',flush=True)
