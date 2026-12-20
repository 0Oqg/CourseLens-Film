"""Reproduce the original UI textures in an isolated, new capture-kit/takes folder.
Requires the adjacent capture-kit/ and the film's scripts/. No film textures are changed.
"""
from pathlib import Path
import argparse, datetime, hashlib, json, os, shutil, subprocess, sys, tempfile

SCRIPTS = Path(__file__).resolve().parent
KIT = SCRIPTS.parent / 'capture-kit'
SOURCE = KIT / 'source'
SNAPSHOT = SOURCE / 'CourseLens'
ORIGINAL = Path(os.environ.get('FILM_COURSELENS_REPO', 'E:/大三上/系统设计/CourseLens')).resolve()
RUNTIME = KIT / '.runtime'
FILES = ['tutor-evidence.py','tutor-capture.py','home.py','learner-capture.py'] + [
    f'{name}-{suffix}' for name in ['tutor','home','learner'] for suffix in ['build.mjs','fixture.ts']]

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def verify():
    manifest = json.loads((KIT/'checksums.json').read_text(encoding='utf-8'))
    for rel, digest in manifest.items():
        path = KIT / rel
        if not path.resolve().is_relative_to(SOURCE.resolve()) or not path.is_file() or sha(path) != digest:
            raise RuntimeError(f'Capture source changed or missing: {rel}')
    missing = [name for name in FILES if not (SCRIPTS/name).is_file()]
    if missing: raise RuntimeError('Missing film scripts: '+', '.join(missing))
    print('Verified',len(manifest),'source files and',len(FILES),'capture scripts.',flush=True)
    return manifest

def native_ok(manifest):
    # Use local files only if the original app, books and verifier are the filmed revision.
    if not (ORIGINAL/'frontend/node_modules/vite/dist/node/index.js').is_file(): return False
    for rel,expected in manifest.items():
        f=(KIT/rel).relative_to(SOURCE)
        if f.name in ('review.png','evidence.json'): continue
        path = ORIGINAL.joinpath(*f.parts[1:]) if f.parts[0]=='CourseLens' else ORIGINAL.parent/f
        if not path.is_file() or sha(path)!=expected: return False
    return True

def run(cmd, *,cwd, env):
    subprocess.run([str(a) for a in cmd],cwd=cwd,env=env,check=True)

def has_modules(exe, packages):
    if not exe.is_file(): return False
    return subprocess.run([str(exe),'-I','-B','-c','import '+packages],stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,cwd=KIT).returncode==0

def interpreters(offline, env):
    # On the production machine playback and PDF parsing use separate environments.
    python=Path(sys.executable)
    win=os.name=='nt'
    embedded=RUNTIME/'python'/('Scripts/python.exe' if win else 'bin/python')
    ui=next((p for p in (ORIGINAL/'docs/deliverables/launch/.venv/Scripts/python.exe',embedded,python)
        if has_modules(p,'playwright.sync_api,PIL')),None)
    pdf=next((p for p in (ORIGINAL/'.venv/Scripts/python.exe',embedded,python)
        if has_modules(p,'pdfplumber,pypdfium2,PIL')),None)
    if ui and pdf: return ui,pdf
    if offline: raise RuntimeError('Python dependencies missing. Install capture-kit/requirements.txt into a local environment.')
    RUNTIME.mkdir(exist_ok=True)
    if not embedded.exists(): run([python,'-m','venv',RUNTIME/'python'],cwd=KIT,env=env)
    run([embedded,'-m','pip','install','--disable-pip-version-check','--no-input','-r',KIT/'requirements.txt'],cwd=RUNTIME,env=env)
    return embedded,embedded

def stage(take, chrome_override):
    # Only temporary copies of the original film scripts are adapted for the chosen
    # Python interpreter and browser. No script in the production folder is changed.
    target=take/'scripts';target.mkdir()
    for name in FILES:
        src=SCRIPTS/name
        if name not in ['home.py','tutor-capture.py']: shutil.copyfile(src,target/name);continue
        data=src.read_text(encoding='utf-8')
        if name=='home.py':
            paths={"str(repo/'.venv/Scripts/python.exe')":"os.environ['COURSELENS_PDF_PYTHON']",
                   "str(repo.parent/'5. Moving into Design.pdf')":"os.environ['COURSELENS_DECK']"}
            for old,new in paths.items():
                if data.count(old)!=1: raise RuntimeError('Review the updated home.py paths before recapture.')
                data=data.replace(old,new)
        if chrome_override: data=data.replace("channel='chrome'","executable_path=os.environ['COURSELENS_CHROME']")
        (target/name).write_text(data,encoding='utf-8')

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='verify the source hashes and script inventory only')
    parser.add_argument('--portable',action='store_true',help='force use of the bundled source and two PDFs')
    parser.add_argument('--smoke',action='store_true',help='capture a small sample into capture-kit/tmp')
    parser.add_argument('--offline',action='store_true',help='never install dependencies')
    opts=parser.parse_args();manifest=verify()
    if opts.check:return
    if sys.version_info < (3,10):raise RuntimeError('Run with Python 3.12 or 3.13.')
    repo = ORIGINAL if not opts.portable and native_ok(manifest) else SNAPSHOT
    print('Using',repo,flush=True)
    env={k:v for k,v in os.environ.items() if not k.upper().startswith(('COURSELENS_','FILM_TUTOR_','OPENAI_','DEEPSEEK_','PYTHONPATH','PYTHONHOME'))}
    env.update(PYTHONUTF8='1',PYTHONDONTWRITEBYTECODE='1',NO_PROXY='localhost,127.0.0.1')
    node=shutil.which('node');npm=shutil.which('npm.cmd' if os.name=='nt' else 'npm')
    if not node:raise RuntimeError('Install Node.js 22.13 or newer with npm.')
    run([node,'-e',"const [M,m]=process.versions.node.split('.').map(Number);if(M<22||M===22&&m<13)throw Error('Node.js 22.13+ required')"],cwd=KIT,env=env)
    if not (repo/'frontend/node_modules/vite/dist/node/index.js').is_file():
        if opts.offline or not npm:raise RuntimeError('Missing Vite. Run npm ci in capture-kit/source/CourseLens/frontend.')
        run([npm,'ci','--no-fund','--no-audit'],cwd=repo/'frontend',env=env)
    ui,pdf=interpreters(opts.offline,env)
    chrome=os.getenv('COURSELENS_CHROME')
    if chrome:
        if not Path(chrome).is_file():raise RuntimeError('Invalid COURSELENS_CHROME path')
        env['COURSELENS_CHROME']=str(Path(chrome).resolve())
    slides=repo.parent/'5. Moving into Design.pdf';book=repo.parent/'作业二/6648465.pdf'
    env.update(FILM_COURSELENS_REPO=str(repo),COURSELENS_SOURCE=str(repo),
        FILM_TUTOR_SLIDES=str(slides),COURSELENS_DECK=str(slides),FILM_TUTOR_BOOK=str(book),
        FILM_TUTOR_PYTHON=str(pdf),COURSELENS_PDF_PYTHON=str(pdf))
    out=KIT/('tmp' if opts.smoke else 'takes');out.mkdir(exist_ok=True)
    take=Path(tempfile.mkdtemp(prefix=datetime.datetime.now().strftime('%Y%m%d-%H%M%S-'),dir=out))
    print('Isolated output',take,flush=True)
    stage(take,chrome)
    textures=take/'public/textures';textures.mkdir(parents=True)
    shutil.copyfile(SOURCE/'review.png',textures/'review.png')
    # The three scripts resolve tmp, public and layout files relative to the copy.
    # Verify the actual text spans before staging the tutor UI.
    run([pdf,'-B','scripts/tutor-evidence.py'],cwd=take,env=env)
    load=lambda f:json.loads(f.read_text(encoding='utf-8'))
    if load(take/'tmp/tutor/evidence.json')!=load(SOURCE/'evidence.json'):
        raise RuntimeError('Original evidence, quote or exact source span has changed.')
    run([node,'scripts/tutor-build.mjs'],cwd=take,env=env)
    run([ui,'-B','scripts/tutor-capture.py','--reuse',*(['dark'] if opts.smoke else [])],cwd=take,env=env)
    run([ui,'-B','scripts/learner-capture.py',*(['--only','edit'] if opts.smoke else [])],cwd=take,env=env)
    run([ui,'-B','scripts/home.py'],cwd=take,env=env)
    pages=set()
    for key in ('h','t','l'):pages.update(load(take/('layout-'+key+'.json')))
    missing=[key for key in pages if not (textures/(key+'.png')).is_file()]
    if missing:raise RuntimeError('Image files missing for layouts: '+', '.join(missing))
    print('Done.',len(list(textures.glob('*.png'))),'PNGs, three layouts and verified page 73 evidence.')
    print('New images:',textures)

if __name__=='__main__': main()

