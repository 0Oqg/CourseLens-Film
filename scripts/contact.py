from PIL import Image, ImageDraw
from pathlib import Path
import sys,math
folder=Path(sys.argv[1]);dest=sys.argv[2];cols=int(sys.argv[3]);w=int(sys.argv[4]);items=sys.argv[5:] or [f.stem for f in folder.glob('*.png')];h=round(w*9/16);s=Image.new('RGB',(w*cols,(h+21)*math.ceil(len(items)/cols)),'#122239');d=ImageDraw.Draw(s)
for k,name in enumerate(items):
 a=next(folder.glob(name+'.*'),None)
 if not a:continue
 i=Image.open(a);i.thumbnail((w-4,h),Image.Resampling.LANCZOS);x,y=(k%cols)*w,(k//cols)*(h+21);s.paste(i,(x,y));d.text((x+4,y+h+2),name,fill='white')
s.save(dest,quality=92)
