"""Playwright adaptation of video-shotcraft's assets/scripts/capture-template.mjs.

Requires the local CourseLens frontend with dependencies and its Python environment,
Python Playwright + Chrome, and the original two PDFs. Runs without network access.
Run 'python scripts/tutor-capture.py' to rebuild. For incremental capture append
one or more group names (pages, dark, joint, agent, notes). Set FILM_COURSELENS_REPO,
FILM_TUTOR_SLIDES, FILM_TUTOR_BOOK to override the original source paths.
"""
import datetime, json, mimetypes, os, sys, subprocess, threading, functools
from pathlib import Path
from urllib.parse import urlsplit
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
REPO=Path(os.getenv('FILM_COURSELENS_REPO','E:/大三上/系统设计/CourseLens'))
TMP=ROOT/'tmp/tutor'
SITE=TMP/'site'
OUT=ROOT/'public/textures'
LAYOUT=ROOT/'layout-t.json'
FILES={'/local/slides.pdf':Path(os.getenv('FILM_TUTOR_SLIDES',str(REPO.parent/'5. Moving into Design.pdf'))),
       '/local/book.pdf':Path(os.getenv('FILM_TUTOR_BOOK',str(REPO.parent/'作业二/6648465.pdf'))),
       '/local/evidence.json':TMP/'evidence.json'}
TMP.mkdir(parents=True,exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)
groups={a for a in sys.argv[1:] if not a.startswith('-')}
if '--reuse' not in sys.argv:
    subprocess.run([os.getenv('FILM_TUTOR_PYTHON',str(REPO/'.venv/Scripts/python.exe')),'-B',str(HERE/'tutor-evidence.py')],cwd=TMP,check=True)
    subprocess.run(['node',str(HERE/'tutor-build.mjs')],cwd=TMP,check=True)
for f in FILES.values(): assert f.is_file(),f
class QuietHTTP(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.mjs':'application/javascript','.js':'application/javascript','.css':'text/css'}
    def log_message(self,*args): pass
httpd=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHTTP,directory=str(SITE)))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
server='127.0.0.1:'+str(httpd.server_port)
layout=json.loads(LAYOUT.read_text(encoding='utf8')) if LAYOUT.exists() else {}
violations=[]
def intercept(route):
    u=urlsplit(route.request.url)
    if u.netloc!=server or u.scheme!='http' or route.request.method!='GET':
        violations.append(str(u.path));return route.abort()
    if u.path=='/api/ready': return route.fulfill(json={'status':'ready','service':'courselens-api'})
    if u.path in FILES:
        return route.fulfill(path=FILES[u.path],content_type='application/pdf' if u.path.endswith('pdf') else 'application/json')
    if u.path=='/' or u.path.startswith('/assets/'):return route.continue_()
    violations.append(u.path);return route.abort()

def click(sel): L(sel).first.click()
def txt(s): p.get_by_text(s,exact=True).first.click()
def wait(sel): L(sel).first.wait_for(state='visible')
def open_scene(scene='main',page='p27',joint=False,theme='light'):
    p.goto('http://'+server+'/?page='+page+'&scene='+scene+'&theme='+theme+('&discussion=joint' if joint else ''))
    wait('.paper canvas');wait('.context-ring-button')
    p.add_style_tag(content='*{transition:none!important;animation:none!important;caret-color:transparent!important;scroll-behavior:auto!important}')
    handle=L('[aria-label="调整聊天栏宽度"]')
    for _ in range(6):handle.press('ArrowLeft')
    assert handle.get_attribute('aria-valuenow')=='520'
    handle.evaluate('e=>e.blur()')
    p.wait_for_timeout(400)
    return p.evaluate('window.filmPrompts')

BOXES=['.app-rail','.app-header','.breadcrumb','.study-layout','.library-pane','.library-course-name','.document-open','.reading','.reading-title h1','.reading-title h2','.reading-toolbar','.reading-grid','.reading-pane','.reader-footer','.page-control','.page-number','.page-scroll','.paper canvas','.paper','.comparison-footer','.assistant-pane','.assistant-tabs','.chat-heading','.discussion-trigger','.discussion-trigger-text','.discussion-menu','.discussion-section','.discussion-section li','.chat-scroll','.chat-transcript','.chat-turn','.chat-empty','.chat-welcome','.user-bubble','.assistant-reply','.reply-text','.reply-text strong','.reply-text p','.reply-toolbar','.composer-scope','.composer-sources','.composer-source','.chat-compose','.chat-compose textarea','.send-question','.context-ring-button','.context-popover','.context-breakdown','.compacted-banner','.thumbnail-scroll','.joint-selection','.joint-selection .primary','.selection-range','.modal','.dialog','.modal-panel','[role=dialog]','dialog','.turn-scope','.scope-anchor','.scope-tabs','.access-grid','.access-option','.scope-context','.scope-footer','.agent-trace','.trace-toggle','.trace-steps','.trace-step','.trace-source-chip','.trace-source-chip button','.trace-step-name','.inline-citation','.inline-citation a','.source-dialog','#verify-claim','#verify-claim textarea','.source-verdict','.source-fields','.source-fields blockquote','.note-confirm','.note-draft-list','.note-card','.note-card h4','.note-form-actions','.chat-progress']
GETBOXES=r"""sels=>{const out={};const bb=e=>{let {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height].map(n=>Math.round(n*100)/100)};const ok=e=>{const [x,y,w,h]=bb(e);return w>1&&h>1&&x+w>0&&y+h>0&&x<innerWidth&&y<innerHeight&&getComputedStyle(e).visibility!='hidden'};
 for(const s of sels){const hits=Array.from(document.querySelectorAll(s)).filter(ok);if(hits.length){out[s]=bb(hits[0]);if(hits.length>1){hits.forEach((e,i)=>out[s+'@'+(i+1)]=bb(e));out[s+'@last']=bb(hits[hits.length-1]);}}}
 for (const e of document.querySelectorAll('button,a,input,select,summary,textarea,[aria-label]')){if(!ok(e))continue;const label=e.getAttribute('aria-label');const text=e.innerText?.trim();if(label){out[label]=bb(e);out['[aria-label="'+label+'"]']=bb(e)}if(text&&text.length<=50){out[text]=bb(e);if(text.includes('\n'))out[text.split('\n')[0]]=bb(e)}}
 out.page=[0,0,innerWidth,innerHeight];return out;}"""

def shot(key,cuts=None,plate=False):
    p.mouse.move(0,0)
    p.evaluate("()=>{const e=document.activeElement;if(e?.matches('dialog [aria-label=关闭]'))e.blur()}")
    p.evaluate('document.fonts.ready');p.wait_for_timeout(640)
    p.wait_for_function("()=>!document.querySelector('.reader-status,.reader-page-pending,.reader-error,.chat-error,.chat-pending')")
    if violations: raise RuntimeError(violations)
    prefix='t-'+key
    boxes=p.evaluate(GETBOXES,BOXES)
    assert '.paper canvas' in boxes and boxes['page']==[0,0,1920,1080],key
    layout[prefix]=boxes
    p.screenshot(path=OUT/(prefix+'.png'),full_page=True,animations='disabled')
    for tag,selector in (cuts or {}).items():
        target=L(selector).first
        if not target.is_visible():raise RuntimeError((tag,selector))
        name=prefix+'-'+tag
        if tag=='paper':
            target.screenshot(path=OUT/(name+'.png'),animations='disabled')
        else:
            target.evaluate("e=>{e.setAttribute('data-film-cut','yes');for(let a=e.parentElement;a;a=a.parentElement)a.setAttribute('data-film-parent','yes')}")
            style=p.add_style_tag(content='html,body,[data-film-parent]{background:transparent!important;box-shadow:none!important}[data-film-parent] > :not([data-film-parent],[data-film-cut]){visibility:hidden!important}')
            try:target.screenshot(path=OUT/(name+'.png'),omit_background=True,animations='disabled')
            finally:
                style.evaluate('e=>e.remove()');p.evaluate("document.querySelectorAll('[data-film-cut],[data-film-parent]').forEach(e=>{e.removeAttribute('data-film-cut');e.removeAttribute('data-film-parent')})")
        layout[name]={selector:boxes[selector],'target':boxes[selector]}
    if plate:
        style=p.add_style_tag(content='.paper,.chat-transcript{visibility:hidden!important}')
        p.screenshot(path=OUT/(prefix+'-plate.png'),full_page=True,animations='disabled');style.evaluate('e=>e.remove()')
        layout[prefix+'-plate']=boxes
    (TMP/(prefix+'.txt')).write_text(L('body').inner_text(),encoding='utf8')
    temp_layout=TMP/'layout-new.json'
    temp_layout.write_text(json.dumps(layout,ensure_ascii=False,indent=1),encoding='utf8')
    temp_layout.replace(LAYOUT)
    print(prefix,'OK',flush=True)

def ask(prompt,frame=None):
    L('.chat-compose textarea').fill(prompt)
    if frame:shot(frame)
    click('.send-question')

CUTS={'paper':'.paper canvas','bubble':'.user-bubble','reply':'.reply-text','turn':'.chat-turn'}
def pages():
    q=open_scene('empty');shot('empty');ask(q['initialQuestion'],'ask');wait('.reply-markdown');shot('p27',CUTS,True)
    click('[aria-label="下一页"]');wait('.reply-text:has-text("编号")');shot('p28',CUTS)
    click('[aria-label="上一页"]');wait('.reply-text:has-text("职责")');shot('back')
    ask(q['followQuestion'],'follow-ask');wait('.reply-text:has-text("数据库")');shot('follow')
    click('.discussion-trigger');wait('.discussion-section li:nth-child(2)');shot('threads')
    click('.discussion-section li:nth-child(2) button');wait('.reply-text:has-text("外部系统")');shot('branch')
    click('.discussion-trigger');click('.discussion-section li:first-child button');wait('.reply-text:has-text("数据库")')
    click('.context-ring-button');wait('.context-popover');shot('context',{'popover':'.context-popover'})
    txt('压缩较早上下文');wait('.compacted-banner');shot('compact')

def dark():
    open_scene(theme='dark');wait('.reply-markdown');shot('p27dark')


def run(actions):
    global p,L
    failed=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=['--disable-background-networking','--disable-sync','--no-first-run','--disable-component-update'])
        ctx=b.new_context(viewport={'width':1920,'height':1080},device_scale_factor=2,locale='zh-CN',timezone_id='Asia/Shanghai',service_workers='block')
        ctx.route('**/*',intercept);p=ctx.new_page();L=p.locator
        p.clock.set_fixed_time(datetime.datetime.fromisoformat('2026-12-21T10:00:00+08:00'))
        p.set_default_timeout(9500);p.on('pageerror',lambda e:print('Browser error',e,flush=True))
        for act in actions:
            if groups and act.__name__ not in groups:continue
            try:act()
            except Exception as error:
                failed.append(act.__name__);print('Capture error',act.__name__,str(error)[:700],L('body').inner_text()[-650:],flush=True)
                p.screenshot(path=TMP/('error-'+act.__name__+'.png'))
        b.close()
    httpd.shutdown()
    if failed or violations:raise RuntimeError((failed,violations))


def joint():
    q=open_scene();txt('缩略图');wait('[aria-label="第 27 页缩略图"] canvas');p.wait_for_timeout(650);shot('thumb');txt('多页选择');shot('select-mode')
    click('[aria-label="第 27 页缩略图"]');shot('select-one')
    click('[aria-label="第 28 页缩略图"]');shot('select')
    txt('创建联合讨论');wait('.chat-empty');shot('joint-empty')
    ask(q['compareQuestion'],'joint-ask');wait('.reply-text:has-text("第 28 页看顺序")');shot('joint',{'turn':'.chat-turn'})

def agent():
    q=open_scene('agent','p28',True);wait('.reply-markdown');txt('调整范围');wait('.access-option');shot('scope')
    click('[aria-label="课程教材"]');shot('allow');click('.scope-footer .primary')
    ask(q['agentQuestion'],'agent-ask');wait('.trace-step:has-text("放大查看图表")');shot('trace-view')
    p.evaluate('window.advanceFilm()');wait('.trace-step:has-text("检索教材")');shot('trace-search')
    p.evaluate('window.advanceFilm()');wait('.inline-citation');click('.trace-toggle');wait('.trace-step:has-text("预核对依据")')
    L('.chat-scroll').evaluate('e=>e.scrollTop=e.scrollHeight');shot('trace',{'steps':'.agent-trace'})
    click('.trace-toggle');shot('answer')
    click('.trace-toggle');click('.trace-source-chip button:has-text("教材第 33 页")');L('.paired .paper canvas').nth(1).wait_for()
    click('[aria-controls="study-library"]');p.wait_for_timeout(350);shot('pair')
    click('.trace-source-chip button:has-text("教材第 73 页")');p.wait_for_timeout(550);shot('pair73')
    # The app opens textbook citations in the main reader and keeps the selected source for manual verification.
    click('.inline-citation a[aria-label*="第 73 页"]');wait('.reply-text:has-text("内部结构")');wait('.paper canvas');shot('book73')
    click('[aria-label="核对来源与搜索"]');wait('#verify-claim')
    L('#verify-claim textarea').first.fill(q['claim']);L('#verify-claim textarea').last.fill(q['quote']);shot('quote')
    click('[form="verify-claim"]');wait('.source-verdict:has-text("原文已定位")');shot('verified',{'verdict':'.source-verdict'})

def notes():
    q=open_scene('notes','p27',True);wait('.reply-markdown');shot('note-before')
    ask(q['instruction'],'note-ask');wait('.note-confirm');shot('note-confirm')
    txt('开始生成');wait('.chat-progress');shot('note-working');p.evaluate('window.advanceFilm()')
    wait('[aria-label="助教笔记草稿"]');wait('.note-card .reply-markdown');L('.chat-scroll').evaluate('e=>e.scrollTop=e.scrollHeight');shot('draft',{'card':'.note-card'})

if __name__=='__main__':run([pages,dark,joint,agent,notes])
