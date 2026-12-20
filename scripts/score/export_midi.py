"""Export all nine tuneable parts to SMF-1 using the arrangement's tempo map.
The MIDI is an editing aid. The independent microphone samples and room are in score.py.
"""
import bisect
from pathlib import Path
from struct import pack
from arrangement import generate,CUES,END,ROWS
TICKS=960
PARTS=[('piano','Grand piano',0),('harp','Harp',46),('violin','Violins',48),('viola','Violas',49),('cello','Celli',42),('air','Air',89),('pulse','Arpeggio',80),('bass','Bass',38),('throb','Low pulse',39)]

def vlq(n):
    assert n>=0
    z=[n&127];n>>=7
    while n:z.insert(0,128|(n&127));n>>=7
    return bytes(z)

def meta(kind,txt):
    raw=txt.encode();return bytes((255,kind))+vlq(len(raw))+raw

def block(tag,data):return tag+pack('>I',len(data))+data

def track(events):
    buf=bytearray();pos=0
    for tick,priority,msg in sorted(events):
        buf.extend(vlq(tick-pos)+msg);pos=tick
    buf.extend(vlq(max(0,as_tick(END)-pos))+b'\xff\x2f\x00')
    return block(b'MTrk',buf)

segments=[(CUES[a],CUES[b],4*len(seq.split())) for a,b,style,v,seq,mel in ROWS]
segments.extend([(CUES['review'],CUES['loop'],24),(CUES['brand'],END,8)])
segments.sort();tempo=[];base=0
for a,b,beats in segments:
    tempo.append((a,base,round((b-a)*1000000/beats)));base+=beats*TICKS

def as_tick(t):
    t=max(0,min(END,t));a,k,micros=tempo[bisect.bisect_right([x[0] for x in tempo],t)-1]
    return k+round((t-a)*1e6*TICKS/micros)

conductor=[(0,0,meta(3,'Room for a Question / CourseLens')),(0,1,b'\xff\x58\x04\x04\x02\x18\x08'),(0,2,b'\xff\x59\x02\x02\x00')]
for a,k,micros in tempo:conductor.append((k,3,b'\xff\x51\x03'+micros.to_bytes(3,'big')))
for cue,t in CUES.items():conductor.append((as_tick(t),4,meta(6,cue)))
score=bytearray(block(b'MThd',pack('>HHH',1,len(PARTS)+1,TICKS))+track(conductor));events=generate()
for ch,(name,label,patch) in enumerate(PARTS):
    data=[(0,0,meta(3,label)),(0,1,bytes((192+ch,patch)))];lines={}
    for part,t,n,d,g,p in events:
        if name!=part:continue
        start=as_tick(t);stop=as_tick(t+d);vel=max(1,min(120,round(112*g)))
        lines.setdefault(n,[]).append((start,stop,vel))
    for n,notes in lines.items():
        for i,(start,stop,v) in enumerate(notes):
            if i+1<len(notes):stop=min(stop,notes[i+1][0]-1)
            if stop<=start:continue
            data.extend([(start,4,bytes((144+ch,n,v))),(stop,3,bytes((128+ch,n,0)))])
    score+=track(data)
out=Path(__file__).resolve().with_name('RoomForAQuestion.mid');out.write_bytes(score)
print('SMF type 1, 960 PPQN, 1 conductor +',len(PARTS),'instruments,',len(score),'bytes')
