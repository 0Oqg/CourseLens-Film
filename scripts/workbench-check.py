from playwright.sync_api import sync_playwright
from pathlib import Path
import os
from urllib.parse import urlsplit
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('REMOTION_BROWSER_EXECUTABLE'),headless=True)
 p=b.new_page(viewport={'width':1632,'height':986}); errors=[]
 p.route('**/*',lambda r: r.continue_() if urlsplit(r.request.url).hostname in ('localhost','127.0.0.1',None) else r.abort())
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 p.goto('http://localhost:5198/?import=project',wait_until='domcontentloaded');p.wait_for_timeout(3600)
 print(p.locator('body').inner_text()[:420]);print(errors[:10]);p.screenshot(path='tmp/bench.png');b.close()

