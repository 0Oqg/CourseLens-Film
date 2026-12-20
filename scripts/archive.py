"""Package only editable assets, reports and the playback files. No raw course originals."""
from pathlib import Path
import json, zipfile, hashlib, os, sys
root=Path(__file__).resolve().parents[1];os.chdir(root)
def digest(file):
 with file.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
assets=[Path(p) for p in ('README.md','package.json','package-lock.json','remotion.config.ts','tsconfig.json','props-nobgm.json','layout.json','layout-h.json','layout-t.json','layout-l.json','打开工作台.cmd','out/放映.html','out/CourseLens-Cover.jpg')]
for folder in ('src','public','scripts','design','out/qa'):
 for item in Path(folder).rglob('*'):
  if not item.is_file() or item.is_symlink() or set(item.parts)&{'node_modules','.runtime','.env','__pycache__','.git','v1','v2','v3','tmp','capture-kit','provider-secrets'}:continue
  if item.suffix.lower() in ('.pyc','.env','.sqlite','.db','.sqlite3','.pdf','.ppt','.pptx','.pem','.key','.bak','.log'):raise RuntimeError(str(item))
  if item.name.startswith('search-') or item.name in ['survey.py','capture-template.mjs']:continue
  if not item.resolve().is_relative_to(root/folder):raise RuntimeError(str(item))
  assets.append(item)
assert len(set(assets))==len(assets) and all(p.is_file() for p in assets)
meta,smeta=[json.loads(Path('out/qa/metadata'+suffix+'.json').read_text()) for suffix in ('','-SFX')]
assert meta['picture']==smeta['picture'] and meta['sha256']!=smeta['sha256']
movies=[Path('out/CourseLens.mp4'),Path('out/CourseLens-SFX.mp4')]
assert [digest(f) for f in movies]==[meta['sha256'],smeta['sha256']]
assert len(list(Path('out/qa/final').glob('f*.jpg')))==93
assert len(json.loads(Path('out/qa/events.json').read_text()))==78
assert '复测中' not in Path('design/独立终检.md').read_text(encoding='utf-8-sig')
archive=Path('out/CourseLens-Project.zip');tmp=Path('tmp/CourseLens-Project.pending.zip');tmp.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
 for f in sorted(assets):
  z.write(f,'CourseLens-Film/'+f.as_posix(),compress_type=zipfile.ZIP_STORED if f.suffix in ('.mp4','.png','.jpg','.flac','.mp3','.woff2') else zipfile.ZIP_DEFLATED)
 z.writestr('CourseLens-Film/FILES.sha256',''.join(digest(p)+'  '+p.as_posix()+'\n' for p in sorted(assets)))
with zipfile.ZipFile(tmp) as z:
 assert z.testzip() is None
 index=set(z.namelist());print('ZIP checked',len(index),'entries',tmp.stat().st_size,'bytes')
 for f in ('src/index.ts','src/workbench.ts','public/audio/score.wav','public/textures/review.png','out/放映.html','scripts/score/RoomForAQuestion.mid','design/独立终检.md','scripts/render-pair.cjs'):
  assert 'CourseLens-Film/'+f in index
 for row in z.read('CourseLens-Film/FILES.sha256').decode().splitlines():
  sig,filename=row.split('  ',1);assert hashlib.sha256(z.read('CourseLens-Film/'+filename)).hexdigest()==sig
os.replace(tmp,archive)
Path('out/SHA256.txt').write_text(''.join(digest(p)+'  '+p.name+'\n' for p in movies+[archive,Path('out/放映.html'),Path('out/CourseLens-Cover.jpg')]),encoding='utf8')
print('OK',archive)

