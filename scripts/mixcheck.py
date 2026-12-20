"""Compare the two delivered AAC tracks in the 10 ms around each source transient."""
import numpy as np,json,subprocess,imageio_ffmpeg as ff,sys
from pathlib import Path
from scipy import signal
from scipy.io import wavfile
tracks=json.load(open('design/tracks.json',encoding='utf8'));peaks=json.load(open('src/foley.json'));shots={k['id']:k['from'] for k in tracks['shots']}
def load(path):return np.frombuffer(subprocess.check_output([ff.get_ffmpeg_exe(),'-loglevel','error','-i',str(path),'-vn','-ar','48000','-ac','1','-f','f32le','-']),dtype='<f4')
def db(x):return float(10*np.log10((x*x).mean()+1e-15))
main,foley=[load(p) for p in (sys.argv[1:3] or ['out/CourseLens.mp4','out/CourseLens-SFX.mp4'])];stats=[]
for a in sorted(tracks['sfx'],key=lambda a:a['from']):
 target=shots[a['shot']]+a['at'];kind=Path(a['src']).stem;sr,x=wavfile.read('public/'+a['src']);x=x.astype(float);x=x.mean(axis=1) if x.ndim>1 else x;peak=peaks[kind]['peak'];start=round((target-peak-3)*1600);seg=foley[start:start+len(x)+1600*7];c=signal.correlate(seg,x,mode='valid',method='fft');k=c.argmax();h=start+k+round(peak*1600);part=slice(h-240,h+240);err=h/1600-target;rho=c[k]/np.sqrt((x*x).sum()*np.sum(seg[k:k+len(x)]**2));direct=main[start+k:start+k+len(x)];gain=(direct@x)/(seg[k:k+len(x)]@x);sfx=db(foley[part]);bed=db(main[part]-foley[part]);stats.append(dict(frame=target,kind=kind,shot=a['shot'],offsetF=round(float(err),4),correlation=round(float(rho),4),transient_dBFS=round(sfx,2),bed_dBFS=round(bed,2),relative_dB=round(sfx-bed,2),mixReferenceRatio=round(float(gain),3)))
for kind in peaks:
 items=[s for s in stats if s['kind']==kind];print(kind,len(items),'dB vs bed',np.round(np.percentile([s['relative_dB'] for s in items],[0,50,100]),1),'max err',max(abs(s['offsetF']) for s in items),'min corr',min(s['correlation'] for s in items))
Path('out/qa/events.json').write_text(json.dumps(stats,indent=2));print('lowest',[(s['frame'],s['relative_dB']) for s in sorted(stats,key=lambda s:s['relative_dB'])[:12]])

