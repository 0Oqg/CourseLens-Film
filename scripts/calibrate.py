from scipy import signal
from scipy.io import wavfile
import numpy as np,sys,subprocess,json,imageio_ffmpeg
from pathlib import Path
file=sys.argv[1];ff=imageio_ffmpeg.get_ffmpeg_exe();
y=np.frombuffer(subprocess.check_output([ff,'-loglevel','error','-i',file,'-vn','-f','f32le','-ar','48000','-ac','1','-']),dtype='<f4')
print(file,len(y)/48000)
pilot='pilot' in file;timeline=json.load(open('src/timeline.json',encoding='utf8'));zero=180 if pilot else 0
meta=json.load(open('src/foley.json'))
rows=[]
for shot,kind,t in [('ask','keys',40),('ask','click',103),('switch','click',54),('switch','click2',178),('review','pencil',154),('edit','keys',54),('loop','air',42),('brand','hit',37),('brand','glass',97)]:
 goal=next(s['from'] for s in timeline if s['id']==shot)+t-zero
 if goal*1600>=len(y):continue
 sr,x=wavfile.read('public/audio/foley/'+kind+'.wav');x=x.astype(float);x=x.mean(axis=1) if x.ndim>1 else x;peak=meta[kind]['peak'];start=round((goal-peak-3)*1600);part=y[start:start+len(x)+1600*8];c=signal.correlate(part,x,mode='valid',method='fft');k=c.argmax();err=(start+k)/1600+peak-goal;corr=c[k]/np.sqrt((x*x).sum()*np.sum(part[k:k+len(x)]**2));print(shot,kind,'targetF',goal+zero,'errorF',round(err,4),'matches',round(corr,4));rows.append(dict(shot=shot,kind=kind,frame=goal+zero,offset=round(err,4),correlation=round(corr,4)))
if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps(rows,indent=2))
