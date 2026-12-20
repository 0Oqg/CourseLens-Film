"""Read primary app, migrations, tools, tests, and current design text to link decisions to a revision.
No private stores, dependency trees, coursework PDFs or remote readers.
"""
from pathlib import Path
import ast,hashlib,json,sys,re
home=Path(sys.argv[1]);paths=[]
for f in ['AGENTS.md','README.md','ARCHITECTURE.md','pyproject.toml','Makefile','frontend/package.json','docs/README.md']:paths.append(home/f)
for folder in ['frontend/src','courselens','scripts','tests','docs/decisions','docs/development','docs/implementation','docs/design-models']:
 paths.extend(p for p in (home/folder).rglob('*') if p.is_file() and p.suffix.lower() in {'.py','.ts','.tsx','.css','.sql','.md','.dot','.js','.cjs','.mjs','.ps1'} and not any(k in p.parts for k in ('node_modules','.venv','.local','__pycache__','private')))
index={};categories={'讨论与工具':'thread|discussion|agent|tutor|讨论|助教','授权与查证':'scope|permission|evidence|grant|citation|引文|核验|权限','阅读与课件':'DocumentViewer|PDF|reader|slide|pageId|文档|材料','笔记与识别':'formula|attachment|note|extract|笔记|公式','复习与自测':'practice|quiz|review|复习|自测|题组','工作区':'backup|theme|course|setting|工作区|备份|主题'}
for p in sorted(set(paths)):
 b=p.read_bytes();doc=b.decode('utf-8-sig');name=p.relative_to(home).as_posix(); lines=doc.splitlines();record={'sha256':hashlib.sha256(b).hexdigest(),'lines':len(lines),'domains':{}}
 for key,pattern in categories.items():
  rx=re.compile(pattern,re.I);hits=[i for i,line in enumerate(lines,1) if rx.search(line)]
  if hits:record['domains'][key]=[len(hits),hits[0]]
 if p.suffix=='.py':record['definitions']={n.name:n.lineno for n in ast.parse(doc).body if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef,ast.ClassDef))}
 if p.suffix in ['.tsx','.ts','.mjs','.cjs']:record['definitions']={m[1]:i for i,s in enumerate(lines,1) if (m:=re.search(r'^(?:export )?(?:async )?(?:function|class|const|interface|type) (\w+)',s))}
 if p.suffix=='.md':record['sections']={s.lstrip('# '):i for i,s in enumerate(lines,1) if s.startswith(('## ','# '))}
 index[name]=record
Path('design/source-map.json').write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding='utf8')
for prefix in ('frontend/src/','courselens/','tests/','scripts/','docs/',''):
 rows=[d for k,d in index.items() if k.startswith(prefix)];print(prefix,len(rows),sum(r['lines'] for r in rows))
for area in categories:print(area,sorted([(d['domains'][area][0],k) for k,d in index.items() if area in d['domains'] and k.startswith(('frontend','courselens'))],reverse=True)[:5])

