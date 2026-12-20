from PIL import Image,ImageDraw
import pypdfium2 as pdf,sys
from pathlib import Path
p=pdf.PdfDocument(sys.argv[1]);print(len(p))
s=Image.new('RGB',(1560,4*248),'#ddd');d=ImageDraw.Draw(s)
for i,n in enumerate([4,5,7,10,25,26,27,28,33,36,37,44,15,17,24,46]):
 page=p[n-1];img=page.render(scale=380/page.get_width()).to_pil();img.thumbnail((380,218));x,y=i%4*390,i//4*248;s.paste(img,(x,y));d.text((x+10,y+220),str(n),fill='black')
s.save('tmp/sheet.jpg',quality=95)
