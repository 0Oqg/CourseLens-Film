from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 p=b.new_page(viewport={'width':1440,'height':900});bad=[];p.on('pageerror',lambda e:bad.append(str(e)));p.on('request',lambda req: bad.append(req.url) if not req.url.startswith('file:') else None)
 def waitfor(condition):
  for i in range(240):
   if p.evaluate(condition):return
   p.wait_for_timeout(100)
  raise TimeoutError(condition)
 p.goto(Path('out/放映.html').resolve().as_uri());v=p.locator('video');waitfor('vid.readyState>=1');p.screenshot(path='tmp/screening.png')
 for secs in [79,103,206,0]:
  p.locator(f'[data-t="{secs}"]').click();waitfor('vid.readyState>=2 && !vid.seeking');v.evaluate('x=>x.pause()');t=v.evaluate('x=>x.currentTime');print(secs,t);assert abs(t-secs)<1
  p.get_by_text('纯音效版',exact=True).click();waitfor('vid.readyState>=1&&!vid.seeking && vid.src.includes("SFX")');assert abs(v.evaluate('x=>x.currentTime')-t)<.12
  p.get_by_text('配乐版',exact=True).click();waitfor('vid.readyState>=1&&!vid.seeking && !vid.src.includes("SFX")');assert abs(v.evaluate('x=>x.currentTime')-t)<.12
 assert not bad,bad
 p.set_viewport_size({'width':390,'height':800});assert p.evaluate('document.body.scrollWidth')<=390;b.close();print('Chapter, mix switch, network and width checks passed')
