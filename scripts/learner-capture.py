"""Offline, replayable hero UI capture for the CourseLens learner story.

Run with an interpreter containing Playwright, Pillow and Chrome installed. Needs
COURSELENS_SOURCE (production repository) and COURSELENS_DECK (original PDF).
Build uses the repository frontend/node_modules. No backend is launched. All HTTP
requests are served from the compiled UI or the explicitly selected local files.
The paper is shown by CourseLens’ original PDF.js renderer. Crops used by the
extraction dialog come from the very same source, rasterized by PDFium.

Examples from the film project:
  python scripts/learner-capture.py
  python scripts/learner-capture.py --only saved calendar score
  python scripts/learner-capture.py --only text0 text formula0 formula
"""
from pathlib import Path
import argparse, datetime, json, mimetypes, os, subprocess, sys
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT=Path(__file__).resolve().parent.parent
TMP=ROOT/'tmp'/'learner'
SITE=TMP/'site'
TEX=ROOT/'public'/'textures'
LAYOUT=ROOT/'layout-l.json'
REPO=Path(os.environ.get('COURSELENS_SOURCE','E:/大三上/系统设计/CourseLens')).resolve()
DECK=Path(os.environ.get('COURSELENS_DECK',str(REPO.parent/'5. Moving into Design.pdf'))).resolve()
BASE='http://127.0.0.1:18529'
W,H=1920,1080
DPR=2
REGIONS={'text':(1093,277,1529,317), 'formula':(42,275,1030,466)}
EXTRACTION={'text0','text','text-result','formula0','formula','formula-result'}
TITLE='一次登录，两张图'
NOTE_ADDON='\n\n**我的记法 · 先找请求的去向**\n\n'+r'$$\mathrm{UI}\xrightarrow{1}\mathrm{API}\xrightarrow{2}\mathrm{Security}\xrightarrow{3}\mathrm{DB}$$'
PARSE=argparse.ArgumentParser(description=__doc__)
PARSE.add_argument('--only',nargs='*',default=[])
PARSE.add_argument('--no-build',action='store_true')
PARSE.add_argument('--dry',action='store_true',help='exercise controls, with no production files written')
ARGS=PARSE.parse_args()
TARGETS={x.removeprefix('l-').removesuffix('.png') for x in ARGS.only}
for path in [TMP,TEX]:path.mkdir(exist_ok=True,parents=True)
assert DECK.is_file(),DECK
if not ARGS.no_build:
    subprocess.run(['node',str(ROOT/'scripts'/'learner-build.mjs')],cwd=TMP,check=True)
assert (SITE/'index.html').is_file()

# Source-only rasterization; retain original page content and white margins.
if not TARGETS or not TARGETS.isdisjoint(EXTRACTION):
    pdf_python=os.environ.get('COURSELENS_PDF_PYTHON') or str(REPO/'.venv'/'Scripts'/'python.exe')
    if not Path(pdf_python).exists():pdf_python=sys.executable
    subprocess.run([pdf_python,'-B','-c',
        'import pypdfium2 as pdf,sys; d=pdf.PdfDocument(sys.argv[1]); assert len(d)==59; p=d[21]; '
        'im=p.render(scale=3200/p.get_width()).to_pil();im.save(sys.argv[2])',str(DECK),str(TMP/'p22.png')],check=True,cwd=TMP)
    with Image.open(TMP/'p22.png') as img:
        for mode,box in REGIONS.items():
            region=img.crop(tuple(round(x*img.width/1600) for x in box))
            region.thumbnail((530,116),Image.Resampling.LANCZOS)
            region.save(TMP/('region-'+mode+'.png'))

layout=json.loads(LAYOUT.read_text(encoding='utf-8')) if LAYOUT.exists() else {}
written=set();errors=[]

def respond(route):
    url=urlsplit(route.request.url)
    if url.scheme!='http' or url.netloc!='127.0.0.1:18529':
        errors.append('Blocked non-local request');return route.abort()
    path=unquote(url.path)
    if path=='/api/ready':return route.fulfill(json={'service':'courselens-api','status':'ready'})
    if path=='/lecture.pdf':return route.fulfill(path=DECK,content_type='application/pdf')
    if path in ('/p22.png','/region-text.png','/region-formula.png'):
        return route.fulfill(path=TMP/path[1:],content_type='image/png')
    if path=='/favicon.ico':return route.fulfill(status=204)
    f=(SITE/(path.strip('/') or 'index.html')).resolve()
    if not f.is_relative_to(SITE) or not f.is_file():
        errors.append('Blocked unhandled resource '+path);return route.abort()
    mime={'.mjs':'application/javascript','.js':'application/javascript','.woff2':'font/woff2'}.get(f.suffix,mimetypes.guess_type(f.name)[0])
    return route.fulfill(path=f,content_type=mime)

BOXES=r"""()=>{
 const out={};
 function add(key, el, indexed=false){
   if(!el || !el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))return;
   const {x,y,width:w,height:h}=el.getBoundingClientRect();
   if(!w||!h||x+w<=0||y+h<=0||x>=innerWidth||y>=innerHeight)return;
   const rect=[x,y,w,h].map(v=>Math.round(v*100)/100);
   if(!out[key])out[key]=rect;
   if(indexed){const index=Array.from(document.querySelectorAll(key)).indexOf(el);out[key+'['+index+']']=rect;}
 }
 const selectors=['.paper canvas','.paper','#study-library','#study-assistant','.assistant-tabs','.reading','.reader-footer',
   '.notes-workspace','.notes-list','.notes-content','.notes-toolbar','.notes-feedback','.note-editor','.note-editor input[required]',
   '#note-body','.note-content-editor','.note-editor-tools','.note-preview','.note-page-options','.note-source-fields',
   '.note-check','.note-card[open]','.note-card-summary','.note-card-content','.note-files','.note-sources','.note-form-actions',
   '.note-card-content .reply-markdown','.note-card-content .katex-display','.note-source-fields .row','.note-card-actions',
   'dialog[open]','.app-modal','.modal-content','.formula-select-image img','.formula-select-box','.formula-actions',
   '.formula-card','.extraction-results','.formula-card img','.selection-mode select','.formula-selection','.katex-display',
   '.review-time-field','.note-join-review','.review-calendar','.review-calendar-title','.review-calendar-layout','.review-sidebar',
   '.review-course','.review-library','.review-entry','.calendar-panel','.calendar-grid','.calendar-agenda','.calendar-event',
   '.calendar-day[aria-pressed=true]','.calendar-reviewed','.review-preview','.review-feedback','.review-times','.review-next',
   '.review-note-title','.calendar-form','.quiz-setup','.quiz-count','.quiz-difficulty','.quiz-related','.quiz-note-list',
   '.quiz-note-list label','.quiz-note-list input','.quiz-excerpts','.practice-shell','.practice-topbar','.practice-card',
   'article.practice-card','.practice-card h1','.practice-card details','.quiz-submit','.quiz-summary','.quiz-analysis',
   '.quiz-options','.quiz-option','.quiz-option.picked','.quiz-option.right','.quiz-option.wrong','.quiz-summary strong',
   '.practice-card .reply-markdown','.quiz-submit button','.chat-turn','.user-bubble','.reply-text','.reply-markdown'];
 for(const k of selectors){const els=document.querySelectorAll(k); for (const el of els)add(k,el,els.length>1);}
 for(const el of document.querySelectorAll('button,summary,input,textarea,select,.quiz-option,.note-page-options label:has(input:checked),.note-editor>.row,.note-form-actions>.primary')){
    const name=el.getAttribute('aria-label');
    if(name){add(name,el);add('[aria-label="'+name+'"]',el);}
    if(el.innerText?.trim())add(el.innerText.trim().replace(/\s+/g,' ').slice(0,65),el);
    if(el.getAttribute('name'))add('[name="'+el.name+'"]',el);
    if(el.type==='radio')add('input[name='+el.name+'][value='+el.value+']',el.closest('label'));
 }
 return out;
}"""

def entry(key):return TEX/('l-'+key+'.png')

def save_layout():
    if not ARGS.dry:LAYOUT.write_text(json.dumps(layout,ensure_ascii=False,indent=1),encoding='utf-8')

def selected(key):return not TARGETS or key in TARGETS

def capture(key,parts=None):
    if not selected(key):return
    if key!='calendar-tip':p.mouse.move(1,1)
    p.evaluate('''()=>{const el=document.activeElement;if(el && el.closest('.tooltip-trigger'))el.blur()}''')
    p.evaluate('document.fonts.ready')
    wait(90 if ARGS.dry else 620)
    p.evaluate('document.fonts.ready')
    problems=L('[role=alert]:visible').all_inner_texts()
    if problems or errors: raise RuntimeError((key,problems,errors))
    if not L('body').inner_text().strip():raise RuntimeError('Blank application')
    meta=p.evaluate(BOXES)
    layout['l-'+key]=meta
    written.add(key)
    if not ARGS.dry:
        p.screenshot(path=entry(key),full_page=True,animations='disabled',caret='hide')
        with Image.open(entry(key)) as im:assert im.size==(W*DPR,H*DPR),(key,im.size)
    if parts and not ARGS.dry:
        for suffix,selector in parts.items():
            part=L(selector).first
            assert part.is_visible(),(key,suffix)
            coords=part.bounding_box()
            meta['cutout:'+suffix]=[round(coords[f],2) for f in ('x','y','width','height')]
            part.evaluate("e=>e.setAttribute('data-film-part','selected')")
            part=L('[data-film-part=selected]')
            css=p.add_style_tag(content='html,body{background:transparent!important} body,body *{visibility:hidden!important} [data-film-part=selected],[data-film-part=selected] *{visibility:visible!important}')
            part.screenshot(path=entry(key+'-'+suffix),omit_background=True,animations='disabled',caret='hide')
            css.evaluate('e=>e.remove()')
            part.evaluate("e=>e.setAttribute('data-film-part','plate')")
        css=p.add_style_tag(content='[data-film-part=plate]{visibility:hidden!important}')
        p.screenshot(path=entry(key+'-empty'),full_page=True,animations='disabled',caret='hide')
        css.evaluate('e=>e.remove()');p.evaluate("document.querySelectorAll('[data-film-part]').forEach(e=>e.removeAttribute('data-film-part'))")
    save_layout();print(key,flush=True)

def click(s):L(s).first.click()
def text_button(t):p.get_by_text(t,exact=True).first.click()
def note_tab():click('.assistant-tabs button:has-text("笔记")')
def fixed(hour):p.clock.set_fixed_time(datetime.datetime.fromisoformat('2026-12-21T'+hour+':00+08:00'))

def start(number,joint=False):
    p.goto(BASE+'/?page=p'+str(number)+('&discussion=joint' if joint else ''),wait_until='domcontentloaded')
    L('.paper canvas[aria-label="第 '+str(number)+' 页"]').wait_for(timeout=22000)
    p.add_style_tag(content='*{transition:none!important;animation:none!important;caret-color:transparent!important}')
    p.evaluate('document.documentElement.spellcheck=false')
    handle=L('[aria-label="调整聊天栏宽度"]')
    for _ in range(6):handle.press('ArrowLeft')
    assert handle.get_attribute('aria-valuenow')=='520'
    handle.evaluate('e=>e.blur()');wait(500)

def extraction():
    start(22);note_tab();text_button('新建笔记');click('[aria-label="识别本页内容"]')
    picture=L('.formula-select-image img');picture.wait_for();picture.evaluate('im=>im.decode()')
    for mode,(a,b,c,d) in REGIONS.items():
        if mode=='formula':
            p.keyboard.press('Escape');L('dialog').wait_for(state='detached');click('[aria-label="识别本页内容"]')
            picture.wait_for();picture.evaluate('im=>im.decode()')
        L('.selection-mode select').select_option(mode)
        click('.modal-content h2');p.mouse.move(1,1)
        L('.selection-mode select').evaluate('e=>e.blur()')
        capture(mode+'0')
        r=picture.bounding_box()
        def move(x,y):p.mouse.move(r['x']+x*r['width']/1600,r['y']+y*r['height']/1131,steps=9)
        move(a,b);p.mouse.down();move(c,d);p.mouse.up();L('.formula-select-box').wait_for();capture(mode)
        click('.formula-actions .primary');L('.formula-card').wait_for()
        L('.formula-card img').first.evaluate('im=>im.decode()')
        if mode=='formula':L('.formula-card .katex').first.wait_for()
        L('dialog').evaluate('e=>e.scrollTo(0,e.scrollHeight)');capture(mode+'-result')

def learner():
    start(27,True)
    L('[aria-label="助教笔记草稿"]').wait_for();text_button('编辑');body=L('#note-body');body.wait_for()
    body.evaluate('e=>e.spellcheck=false')
    capture('edit')
    body.fill(body.input_value()+NOTE_ADDON);body.evaluate('e=>{e.scrollTop=e.scrollHeight;e.blur()}');capture('write')
    text_button('预览');L('.note-preview .katex').wait_for();capture('preview')
    text_button('收起预览')
    L('input[aria-label="选择笔记附件"]').set_input_files([{'name':'登录流程复盘.md','mimeType':'text/markdown',
      'buffer':'# 登录流程复盘\n\n提交凭据 → 校验 → 签发令牌 → 返回页面。'.encode('utf-8')}])
    capture('attach')
    picker=L('.note-source-fields select');picker.select_option('slides')
    selected_page=L('.note-page-options').get_by_text('第 28 页',exact=True)
    selected_page.scroll_into_view_if_needed();capture('link-open');selected_page.click()
    L('.note-page-options input:checked').evaluate("e=>e.scrollIntoView({block:'nearest'})")
    capture('link')
    text_button('添加所选页');picker.select_option('');picker.evaluate('e=>e.blur()')
    L('.note-editor button[type=submit]').scroll_into_view_if_needed();capture('save')
    text_button('保存笔记');L('.notes-workspace:visible .note-card-summary').first.wait_for();capture('listed');click('.notes-workspace:visible .note-card-summary');L('.notes-workspace:visible .note-card .katex').wait_for()
    capture('saved',{'card':'.notes-workspace:visible .note-card[open]'})
    L('.note-card[open] [aria-label="加入复习中心"]').hover();wait(650);capture('calendar-tip')
    click('.note-card[open] [aria-label="加入复习中心"]');capture('join')
    L('input[name=reviewAt]').fill('2026-12-21T20:00');L('input[name=reviewAt]').evaluate('e=>e.blur()');capture('plan')
    text_button('确认加入');L('.notes-review-time:visible').wait_for();capture('joined')
    click('.assistant-tabs button:has-text("复习")');wait(540);capture('sidebar')
    L('#study-assistant .note-card-summary:visible').first.click();wait(350);capture('sidebar-open');print(L('#study-assistant').inner_text()[:600],flush=True)
    fixed('20:02');text_button('查看复习中心 →');L('.calendar-event').first.wait_for();capture('calendar',{'card':'.review-sidebar'})
    click('.review-note-title');L('.review-preview .katex').first.wait_for();capture('read')
    fixed('20:08');text_button('完成本次复习');L('.review-feedback').wait_for();capture('done')
    click('.calendar-reviewed summary');capture('completed')
    text_button('安排下次复习');L('input[name=reviewAt]').fill('2026-12-25T20:00');L('input[name=reviewAt]').evaluate('e=>e.blur()');capture('next')
    text_button('保存安排');L('.calendar-day[aria-pressed=true]').filter(has_text='25').wait_for();capture('replan')
    L('.review-feedback').wait_for(state='detached')
    click('.review-entry [aria-label="自测 · '+TITLE+'"]');L('.quiz-setup form').wait_for();capture('setup')
    L('[aria-label="题目数量"]').fill('2');capture('count');text_button('基础');capture('difficulty')
    click('.quiz-related summary');capture('related');click('.quiz-note-list input');capture('config')
    text_button('下一步');L('.quiz-setup .target').wait_for();capture('confirm')
    text_button('确认生成');capture('generating');L('.practice-card').first.wait_for();capture('test')
    click('input[name=q0][value=A]');capture('pick1')
    screen=L('.practice-screen');screen.evaluate('e=>e.scrollTo(0,e.scrollHeight)');wait(220);capture('second')
    click('input[name=q1][value=C]');capture('pick2')
    text_button('交卷并查看解析');L('.quiz-summary').wait_for()
    assert '答对 1 / 2 题' in L('.quiz-summary').inner_text()
    capture('score',{'card':'div.practice-card','answer':'article.practice-card'})
    screen.evaluate('e=>e.scrollTo(0, Math.max(0,document.querySelector("article.practice-card").offsetTop-100))');wait(220);capture('analysis')
    screen.evaluate('e=>e.scrollTo(0,0)');click('.practice-card details summary');capture('sources')
    click('.practice-card details button:has-text("第 28 页")')
    L('.paper canvas[aria-label="第 28 页"]').wait_for(timeout=20000);L('.chat-turn .reply-markdown').first.wait_for();capture('back')
    note_tab();click('.notes-workspace:visible .note-card-summary');L('.notes-workspace:visible .note-card .katex').first.wait_for();capture('return')

with sync_playwright() as playwright:
    chrome=os.environ.get('COURSELENS_CHROME')
    browser=playwright.chromium.launch(headless=True,args=['--disable-background-networking','--disable-component-update'],**({'executable_path':chrome} if chrome else {'channel':'chrome'}))
    try:
        context=browser.new_context(viewport={'width':W,'height':H},device_scale_factor=DPR,locale='zh-CN',timezone_id='Asia/Shanghai',color_scheme='light',service_workers='block')
        context.route('**/*',respond)
        p=context.new_page();p.set_default_timeout(7000);L=p.locator;wait=p.wait_for_timeout
        p.add_init_script("localStorage.setItem('courselens.theme','light')")
        p.on('pageerror',lambda e:errors.append(str(e)))
        fixed('10:00')
        try:
            if not TARGETS or TARGETS.intersection(EXTRACTION):extraction()
            if not TARGETS or TARGETS-EXTRACTION:learner()
            assert TARGETS.issubset(written),('Requested captures missing',TARGETS-written)
            print('Verified',len(written),'states. Blocked or unexpected requests:',len(errors))
        except Exception:
            print('Unexpected state',errors,L('body').inner_text()[-850:]);p.screenshot(path=TMP/'debug.png');raise
    finally:browser.close()

