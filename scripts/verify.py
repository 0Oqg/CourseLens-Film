"""Run from the project root with the movie basename, e.g. python scripts/verify.py CourseLens"""
import json, hashlib, re, sys, subprocess, shutil, os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg
ff=imageio_ffmpeg.get_ffmpeg_exe()
probe=shutil.which('ffprobe') or str(next(Path('node_modules/@remotion').glob('compositor-*/ffprobe*')))
q=Path('out/qa');q.mkdir(parents=True,exist_ok=True)
name=sys.argv[1] if len(sys.argv)>1 else 'CourseLens'
mp=Path('out',name+'.mp4');suffix='' if name=='CourseLens' else '-SFX'
def run(cmd):return subprocess.check_output([str(s) for s in cmd]).decode('utf-8',errors='replace')
info=json.loads(run([probe,'-v','error','-show_streams','-show_format','-of','json',mp]))
print(name,[(s['codec_name'],s.get('duration'),s.get('nb_frames')) for s in info['streams']],flush=True)
info['picture']=run([ff,'-v','error','-i',mp,'-map','0:v:0','-c','copy','-f','hash','-hash','sha256','-']).strip()
with mp.open('rb') as f:
 info['sha256']=hashlib.file_digest(f,'sha256').hexdigest();f.seek(0);info['faststart']=b'moov' in f.read(1024)
assert int(info['streams'][0]['nb_frames'])==7410
(q/('metadata'+suffix+'.json')).write_text(json.dumps(info,indent=2))
subprocess.run([sys.executable,'scripts/calibrate.py',mp,q/('sync'+suffix+'.json')],check=True)
met=subprocess.run([ff,'-hide_banner','-nostats','-i',mp,'-vn','-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,check=True).stderr.decode(errors='replace').split('Summary:')[-1].strip()
print(met,flush=True);(q/('loudness'+suffix+'.txt')).write_text(met)
if suffix:sys.exit(0)
scenes=json.load(open('src/timeline.json',encoding='utf8'))
key={'switch':[44,139,246],'review':[60,164,284],'extract':[70,121,248],'save':[62,130,250],'grade':[27,121,209],'brand':[22,86,166],'joint':[52,136,232],'quiz':[66,144,266],'calendar':[77,168,273],'memory':[29,80,149],'return':[33,91,182],'think2':[33,99,182],'gather':[33,84,155]}
frames=[s['from']+at for s in scenes for at in key.get(s['id'],[32,round(s['duration']*.43),s['duration']-25])]
fdir=q/'final';fdir.mkdir(exist_ok=True)
exp='+'.join('eq(n,'+str(k)+')' for k in frames)
run([ff,'-nostdin','-v','error','-y','-threads','4','-i',mp,'-an','-vf',"select='"+exp+"'",'-fps_mode','passthrough','-q:v','2',fdir/'seq%03d.jpg'])
for i,k in enumerate(frames,1):(fdir/f'seq{i:03d}.jpg').replace(fdir/f'f{k}.jpg')
try:font=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',15)
except:font=ImageFont.load_default()
for a in range(0,len(scenes),5):
 shots=scenes[a:a+5]; sheet=Image.new('RGB',(1440,len(shots)*294),'#13171c');d=ImageDraw.Draw(sheet)
 for i,s in enumerate(shots):
  for j in range(3):
   k=frames[3*(a+i)+j];x=480*j;y=i*294
   d.text((x+8,y+3),f"{a+i+1:02d}  {s['id']}    f{k}   {k/30:06.2f} s",fill='#c9d8ea',font=font)
   with Image.open(fdir/f'f{k}.jpg') as im:sheet.paste(im.resize((480,270),Image.Resampling.LANCZOS),(x,y+23))
 sheet.save(q/f'sheet-{a//5+1}.jpg',quality=94,subsampling=0)
print(len(frames),'frames saved')

