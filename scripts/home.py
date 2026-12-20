# Playwright port of capture-template with a local-only route and frozen clock.
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,datetime,mimetypes,urllib.parse,subprocess,os
repo=Path(os.getenv('FILM_COURSELENS_REPO','E:/大三上/系统设计/CourseLens'))
subprocess.run(['node','scripts/home-build.mjs'],check=True)
root=Path('tmp/home/site').resolve();out=Path('public/textures');layout={}
subprocess.run([str(repo/'.venv/Scripts/python.exe'),'-c',"import pypdfium2 as p,sys; d=p.PdfDocument(sys.argv[1]);d[27].render(scale=1).to_pil().save('tmp/home/site/page.png')",str(repo.parent/'5. Moving into Design.pdf')],check=True)
def local(r):
 u=urllib.parse.urlparse(r.request.url)
 if u.netloc!='localhost':return r.abort()
 if u.path=='/api/ready':return r.fulfill(json={'status':'ready','service':'courselens-api'})
 path=(root/(u.path.strip('/') or 'index.html')).resolve()
 if not path.is_relative_to(root) or not path.is_file():return r.abort()
 return r.fulfill(path=path,content_type='application/javascript' if path.suffix=='.js' else mimetypes.guess_type(str(path))[0])
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome',args=['--disable-background-networking']);p=b.new_page(viewport={'width':1920,'height':1080},device_scale_factor=2,locale='zh-CN',timezone_id='Asia/Shanghai',color_scheme='light');p.route('**/*',local);p.clock.set_fixed_time(datetime.datetime.fromisoformat('2026-12-21T10:00:00+08:00'));p.on('pageerror',lambda e:print(e.stack));p.set_default_timeout(5500);p.goto('http://localhost/');p.locator('.course-tile').first.wait_for();p.add_style_tag(content='*{transition:none!important;animation:none!important;caret-color:transparent!important}')
 def cap(key,cut=None):
  key='h-'+key;p.mouse.move(0,0);p.evaluate('document.fonts.ready');p.wait_for_timeout(650);p.screenshot(path=out/(key+'.png'));layout[key]=p.evaluate("""()=>Object.fromEntries(Array.from(document.querySelectorAll('button,summary,.settings-group,.model-row,.theme-option,.provider-editor,.provider-models,.home-activity,.settings-content,.course-grid,.home-heading,.resume-document,.settings-panel,.settings-nav,section,h2')).filter(n=>n.offsetWidth).map(n=>{const {x,y,width,height}=n.getBoundingClientRect();return [(n.ariaLabel||n.innerText||n.className).slice(0,42),[x,y,width,height].map(Math.round)]}))""")
  if cut:p.locator(cut).first.screenshot(path=out/(key+'-piece.png'))
  print(key,flush=True);Path('layout-h.json').write_text(json.dumps(layout,ensure_ascii=False,indent=1),encoding='utf8')
 cap('home','.resume-document');p.locator('.app-rail [aria-label="设置"]').click();cap('theme');p.locator('#settings-model').click();p.locator('.provider-models summary').first.click();cap('model');p.locator('#settings-search').click();cap('web');p.locator('#settings-data').click();cap('backup');p.locator('#settings-general').click();p.get_by_text('深色模式',exact=True).click();cap('dark');b.close()
