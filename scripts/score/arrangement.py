"""Room for a Question / 留一个问题.  Original score for CourseLens, 30 fps cut.

Each row spans two visual landmarks. The number of chords in a row determines
its local tempo. Beat one starts at zero. A token 2.5/76 plays E5 on the last
eighth of beat 3. An optional third field specifies a dynamic multiplier.
"""
from pathlib import Path
import json
from random import Random

CUT = json.loads((Path(__file__).resolve().parents[2]/'src/timeline.json').read_text(encoding='utf-8-sig'))
CUES = {s['id']:s['from']/30 for s in CUT}
END = (CUT[-1]['from']+CUT[-1]['duration'])/30
assert CUES['review']==79 and CUES['loop']==103 and CUES['brand']+7==END

# Bass, cello, two middle voices, high string, upper resonance. The top line
# moves independently from the piano tune and regularly crosses under it.
VOICING = {
'D': (38,45,54,61,64,69), 'D2': (38,45,54,62,64,69), 'D6':(38,47,54,57,62,66),
'F': (42,50,57,62,66,69), 'Fm':(42,49,57,61,64,69), 'G':(31,43,54,59,62,69),
'G2':(31,50,55,59,62,69), 'G6':(31,43,52,59,62,67), 'Gm':(31,43,52,58,62,67),
'E':(40,47,55,62,66,71), 'E7':(40,47,55,59,62,67), 'Bm':(35,47,54,57,62,66),
'B9':(35,42,50,57,61,66), 'A':(33,45,52,57,61,66), 'As':(33,45,52,59,62,69),
'C':(37,45,52,57,61,64), 'Am':(33,45,55,60,64,69), 'D/A':(33,45,54,57,62,64),
'A7':(33,45,55,59,61,64), 'Bs':(35,47,54,61,64,69), 'Bb':(34,46,53,57,62,65),
}
# phrase, end marker, mode, strength, chords, expressive upper piano line
ROWS = [
('open','ask',0,.93,'D2 Bm','0.16/66 1.08/69/.86 2.56/76 3.61/74/.78 | 1.5/69/.8 2.5/66/.66'),
('ask','switch',1,.84,'G F E','0/71 2/69/.7 2.9/66/.78 | .4/64/.8 1.5/62 | .52/66/.87 2.5/64/.8 3.49/69/.72'),
('switch','memory',2,.91,'Bm C D G','0/66 1.48/69 2.55/76/.92 | .5/73 2.52/69/.68 | .08/74 1.45/76/.76 2.5/78/.87 | .98/76/.82 2/74/.74'),
('memory','branch',3,1.05,'G6 As','0/71 1/74/.76 1.55/81/.93 3.22/78/.82 | 0/76 1.98/74/.8 3/73/.76'),
('branch','joint',1,.92,'F G','0/69 1.92/66/.8 3.51/64/.62 | .05/62 1.08/59/.8 3/66/.7'),
('joint','range',2,1.02,'Bm D/A G2','0/66 1/69/.81 2.47/76 3.56/74/.83 | 1/69/.72 2.5/64/.88 | .6/67/.77 1.5/71 3/74/.75'),
('range','agent',2,.91,'E F As','0/71 2/69/.8 3/67/.75 | 1/66/.87 2/64/.72 | .56/62 2.52/69/.83 3.5/73/.68'),
('agent','evidence',3,1.06,'D B9 G A','0/76 1/78/.8 1.52/81 3/78/.83 | 0/76 2.5/73/.76 | 0/74 1.5/71/.77 2.5/69/.7 | .52/64/.9 2/66/.79 3.55/69/.64'),
('evidence','context',1,.88,'D C Bm','0/74 1.6/76/.7 2.68/78/.82 | .48/76/.78 2.55/73/.62 | 0/69/.8 1.49/66/.6'),
('context','review',0,.58,'G As','0/62/.82 1.7/59/.66 | 0/57/.68 .95/64/.47'),
('loop','extract',4,.93,'D2 G','0/66 1/69/.88 2/76 3/74/.87 | .6/71/.81 2/69/.79 3.5/66/.7'),
('extract','read',4,.89,'B9 C D2','0/62 1.47/66/.89 2.47/71/.83 | 1/69/.92 2.54/64/.74 | 0/66 1.47/69/.81 2.5/76 3.5/74/.75'),
('read','request',4,.94,'F E','0/64/.94 1.52/62/.93 3.49/61/.68 | .04/59 1.56/62/.77 2.6/66/.88'),
('request','edit',4,.98,'Bm A G','0/69 1.5/66/.87 2.52/62/.7 | .49/64 1.58/69/.82 3.5/73/.71 | 0/74 2.08/71/.82 3/69/.71'),
('edit','save',5,.95,'F G As','0/66 2.5/64/.7 | 0/62/.92 1/59/.7 2.48/66/.83 | 0/64 1.48/62/.76 3.04/61/.73'),
('save','saved',5,1.03,'G F As','0/71 1.54/74/.88 2.52/78/.93 | .05/76 1.01/74/.81 2.55/69/.75 | 0/64 1/62/.8 2.54/69/.91'),
('saved','plan',4,.84,'D2 F','0/66 1.5/69/.82 2.5/74/.77 | .5/73/.86 2/69/.75 3.45/66/.64'),
('plan','sidebar',4,.9,'Bm D/A G6','0/66 1.02/62/.75 2.56/59/.71 | 1/57/.82 2.04/62/.7 | 0/64/.92 2/67/.9 3.58/66/.78'),
('sidebar','calendar',4,.94,'G2 A D2','0/67 .96/71/.76 2.6/74/.84 | .5/76/.9 1.5/73/.8 2.5/69/.73 | .1/66 2/62/.71'),
('calendar','again',5,1.03,'D6 Fm E A7','0/62 1.45/66/.85 2.54/69/.95 | 1/73/.84 2.56/76/.78 | 0/74 1.48/71/.75 3/67/.69 | 0/69 1.55/64/.78 3.5/61/.59'),
('again','quiz',5,.92,'D2 G F','0/66 1/69/.81 2.6/74/.86 | 0/71 1.5/67/.8 2.48/64/.74 | 0/66 1.5/61/.67 3/66/.84'),
('quiz','answer',6,.88,'Bm C G F','0/62 1.52/66/.86 2.48/71/.85 | 0/69/.87 2.62/64/.77 | 0/62 1/59/.78 2.52/62/.78 | 1/57/.93 2.52/66/.85'),
('answer','grade',6,.9,'E G B9 As','0/64 1.48/67/.8 3.54/66/.68 | 0/62 2.1/59/.68 | .59/61/.86 1.53/66/.78 3/69/.82 | 0/64/.9 2.46/62/.73'),
('grade','return',0,.76,'Gm F E7 A7','0/58 1.75/62/.78 | 1.06/57/.7 | 0/55/.85 2/59/.8 | 1.04/61/.9 3.42/64/.71'),
('return','home',4,1.02,'D2 G','0/66 1.08/69/.87 2.51/76/.94 3.64/74/.77 | .47/71/.93 1.49/69/.83 2.52/66/.76'),
('home','models',5,1.05,'D A','0/74 1.47/76/.83 2.53/78/.9 | 0/76 1.52/73/.82 3.55/69/.66'),
('models','backup',2,.96,'Bm G As','0/66 2.5/62/.73 | .59/59/.8 1.47/62/.77 2.54/66/.89 | 0/69 1.5/71/.8 3/73/.73'),
('backup','theme',5,1.01,'F E','0/74 1.5/69/.8 2.5/66/.77 | .06/67 1/71/.85 2.55/74/.95'),
('theme','gather',3,1.04,'D/A A','0/76 1.47/78/.84 2.5/81/.95 | .06/76/.95 1.5/73/.82 3.48/69/.73'),
('gather','brand',7,1.05,'G As','0/71 1.5/74/.86 2.37/78/.91 3.08/81/.82 | 0/76/.87 1.51/74/.77 2.3/73/.66'),
]
# inner keys are shapes, transferred through each chord's independent voicing.
# u means the upper octave, d the lower one.
FIGURES = [
[(.54,1),(1.52,2),(2.47,3),(3.52,2)],
[(.47,2),(1.05,3),(2.09,1),(3.52,3)],
[(.5,1),(1.49,3),(2.48,2),(3.05,3),(3.52,4)],
[(.54,2),(1.51,1),(2.02,2),(2.54,3),(3.47,2)],
[(.5,1),(1.5,2),(2.03,3),(3.02,1)],
[(.57,2),(1.02,3),(1.53,4),(2.5,3),(3.51,2)],
]

def generate():
    rng=Random(312198);events=[]
    def put(kind,t,n,h,g,p=0):
        events.append((kind,round(t,5),n,round(h,5),round(g,5),round(p,4)))
    def piano(t,n,h,v):
        put('piano',t+rng.uniform(-.012,.012),n,h,v*rng.uniform(.96,1.04),max(-.26,min(.27,(n-63)/90)))
    bar=0
    for mark,nxt,style,v,seq,mel in ROWS:
        start=CUES[mark];dur=(CUES[nxt]-start)/len(seq.split());beat=dur/4
        assert len(mel.split('|'))==len(seq.split())
        for j,(name,line) in enumerate(zip(seq.split(),mel.split('|'))):
            t=start+j*dur;ch=VOICING[name];end=t+dur;bar+=1
            weight=v*(1.0 if not j else rng.uniform(.89,.98))
            if mark=='context':weight*=.94 if not j else .56
            if mark=='evidence' and j==2:weight*=.75
            if mark=='gather' and j==1:weight*=.78
            # spare, tenuto, overlapping pedal on the melody
            for token in line.split():
                data=list(map(float,token.split('/')));b=data[0];note=int(data[1]);strength=data[2] if len(data)>2 else 1
                piano(t+b*beat,note,min(2.95,(4.17-b)*beat+.12),strength*weight)
            piano(t+.044,ch[0]+12,dur*.92,weight*(.66 if style in (4,5) else .46))
            if style in (0,4,5,7) or not j:
                piano(t+.099,ch[2],dur*.83,.36*weight)
            if style in (4,5,7) or mark=='open':piano(t+.149,ch[3],dur*.79,.27*weight)
            if style in (4,5):
                fig=FIGURES[(bar+2*j)%len(FIGURES)]
                for k,(b,idx) in enumerate(fig):
                    if j%2==1 and k==2:continue
                    piano(t+b*beat,ch[idx],min(dur-b*beat+.1,1.44),weight*(.29 if k%2==0 else .37))
            if style in (1,2,3,5,6,7):
                fig=FIGURES[(bar*5+j+2)%len(FIGURES)]
                for k,(b,idx) in enumerate(fig):
                    if style in (1,5) and k%2==1:continue
                    if style==7 and j and b>2.6:continue
                    put('pulse',t+b*beat+rng.uniform(-.009,.009),ch[idx]+(12 if style in (1,2,3) and k%3==0 else 0),beat*1.4,weight*(.19 if style==5 else .32)*rng.uniform(.66,1.1),(-1)**k*.3)
                if style in (3,5,7) or (style==2 and j%2==0):
                    steps=[(.45,2),(1.5,4),(2.92,3),(3.5,5)] if bar%2 else [(.65,1),(1.47,3),(2.51,4),(3.54,3)]
                    for k,(b,idx) in enumerate(steps):
                        if style==7 and j and b>2:continue
                        put('harp',t+b*beat+rng.uniform(-.01,.01),ch[idx],1.36,weight*rng.uniform(.20,.31),-.16)
            # Bow changes breathe across the bar line, with counterpoint in the upper voice.
            arc={0:.49,1:.7,2:.79,3:.96,4:.69,5:.91,6:.59,7:1.1}[style]*weight
            if mark=='context' and j:continue
            if mark!='grade' or j>0:put('bass',t+.015,ch[0],dur*.92,.72*weight*(.77 if style==4 else 1))
            if style in (2,3,6,7):
                for b in ([.01,1.51,2.5] if bar%2 else [.02,1.5,3.02]):
                    if style==7 and j and b>1.75:continue
                    put('throb',t+b*beat,ch[0]+12,beat*.96,(.42 if b<.5 else .25)*weight)
            if style!=0 or j%2==0:
                put('cello',t-.21,ch[1],dur+.46,.58*arc,.24)
            put('viola',t-.23+rng.uniform(-.06,.06),ch[2],dur+.49,.47*arc,.09)
            if style not in (0,6) or not j:
                put('violin',t-.27,ch[4],dur+.52,.39*arc,-.29)
            if style in (3,5,7):
                n=ch[5] if j%2==0 else ch[3]+12
                put('violin',t+.31,n,dur-.04,.27*arc,-.06)
            for k in (2,3,4):
                put('air',t-.33,ch[k]+(12 if k==4 else 0),dur+1.0,.21*weight,[-.47,.45,-.1][k-2])
    # Untimed two-part invention across the review. No ostinato or low bed.
    for t,n,h,g in [(80.36,62,4,.236),(80.48,69,4.2,.17),(85.21,64,3.55,.17),(87.08,66,2.8,.148),
                    (90.32,54,3.51,.19),(90.43,61,3.29,.173),(90.61,69,3.41,.33),(93.15,66,2.16,.26),
                    (95.96,52,3.3,.24),(96.08,59,3.55,.24),(96.22,67,3.32,.43),(97.71,66,2.34,.3),
                    (99.24,64,1.82,.33),(100.22,57,2.49,.27),(100.31,61,2.4,.24),(100.54,69,2.21,.45),
                    (101.78,64,1.51,.3),(102.54,61,.83,.31)]:piano(t,n,h,g)
    for n,pan in [(52,.19),(61,-.24),(69,.34)]:put('air',99.57,n,3.98,.089,pan)
    # Brand cadence retains the same interval pattern at half the opening's duration.
    t=CUES['brand']
    for dt,n,dyn in [(0,50,.73),(.053,57,.48),(.11,62,.39),(.18,66,1),(.84,69,.86),(1.58,76,.91),(2.54,74,.84)]:
        piano(t+dt,n,4.67-dt*.56,dyn)
    put('bass',t,38,3.9,.85)
    for i,(part,n,g,p) in enumerate([('cello',45,.53,.27),('viola',54,.38,.11),('violin',62,.29,-.3),('violin',69,.21,-.19)]):
        put(part,t-.27+i*.058,n,4.04-i*.18,g,p)
    for i,n in enumerate([54,62,64,69,78]):put('air',t-.18+.09*i,n,4.97,.15,(-1)**i*.31)
    return sorted(events,key=lambda ev:ev[1])
