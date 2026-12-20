"""Extract exact source spans and run the real deterministic verifier entirely offline."""
from pathlib import Path
import os, sys, json
import pdfplumber
PROJECT=Path(__file__).resolve().parents[1]
REPO=Path(os.getenv('FILM_COURSELENS_REPO','E:/大三上/系统设计/CourseLens'))
sys.path.insert(0,str(REPO))
from courselens.tutor.context import resolve
from courselens.tutor.evidence import EvidenceValidator, ResultGate

book=Path(os.getenv('FILM_TUTOR_BOOK',str(REPO.parent/'作业二/6648465.pdf')))
slides=Path(os.getenv('FILM_TUTOR_SLIDES',str(REPO.parent/'5. Moving into Design.pdf')))
with pdfplumber.open(book) as doc:
    assert len(doc.pages)==81
    text33=doc.pages[32].extract_text()
    text73=doc.pages[72].extract_text()
with pdfplumber.open(slides) as doc:
    assert len(doc.pages)==59
    text27=doc.pages[26].extract_text()
    text28=doc.pages[27].extract_text()
assert 'Show data exchanged\nbetween objects' in text33
assert 'Component Diagram' in text27 and 'Dynamic View' in text28
quote=text73.split('accomplished.',1)[0]+'accomplished.'
claim=' '.join(quote.split())
assert claim=='The interfaces describe what a class must do; its internal structure describes how the work is accomplished.'
anchor={'id':'b73','courseId':'sad','versionId':'book','number':73,'name':'OOAD, UP and UML','role':'textbook','text':text73}
manifest,_,sent=resolve(anchor,[],[],claim,'verify','manual',0,'local-verifier',False,[])
result=EvidenceValidator(manifest,sent,{'b73':anchor}).check({'text':claim,'citations':[{'sourceId':'P1','quote':quote}]})
answer,report=ResultGate().publish([result])
assert result['status']=='supported' and report['gate']=='published' and result['evidence'][0]['status']=='located'
proof={**result,'gate':report['gate'],'assessment':answer,'policy':manifest['policy']}
out=PROJECT/'tmp/tutor/evidence.json'
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(json.dumps({'claim':claim,'quote':quote,'proof':proof,'texts':{'p27':text27,'p28':text28,'b33':text33,'b73':text73}},ensure_ascii=False,indent=2),encoding='utf8')
print('Verified OOAD, UP and UML p. 73 |', result['status'],report['gate'])
