"""Room for a Question / 留一个问题 (Phase 8 Narrative Cut). Original score, 30 fps.

Mapped cleanly to the 13 narrative scenes (165.0 seconds = 4950 frames).
"""
from pathlib import Path
import json
from random import Random

CUT = json.loads((Path(__file__).resolve().parents[2] / 'src/timeline.json').read_text(encoding='utf-8-sig'))
CUES = {s['id']: s['from'] / 30 for s in CUT}
END = (CUT[-1]['from'] + CUT[-1]['duration']) / 30
assert abs(END - 165.0) < 1e-6 and CUES['brand'] == 157.0, (END, CUES)

# Bass, cello, two middle voices, high string, upper resonance.
VOICING = {
    'D': (38, 45, 54, 61, 64, 69), 'D2': (38, 45, 54, 62, 64, 69), 'D6': (38, 47, 54, 57, 62, 66),
    'F': (42, 50, 57, 62, 66, 69), 'Fm': (42, 49, 57, 61, 64, 69), 'G': (31, 43, 54, 59, 62, 69),
    'G2': (31, 50, 55, 59, 62, 69), 'G6': (31, 43, 52, 59, 62, 67), 'Gm': (31, 43, 52, 58, 62, 67),
    'E': (40, 47, 55, 62, 66, 71), 'E7': (40, 47, 55, 59, 62, 67), 'Bm': (35, 47, 54, 57, 62, 66),
    'B9': (35, 42, 50, 57, 61, 66), 'A': (33, 45, 52, 57, 61, 66), 'As': (33, 45, 52, 59, 62, 69),
    'C': (37, 45, 52, 57, 61, 64), 'Am': (33, 45, 55, 60, 64, 69), 'D/A': (33, 45, 54, 57, 62, 64),
    'A7': (33, 45, 55, 59, 61, 64), 'Bs': (35, 47, 54, 61, 64, 69), 'Bb': (34, 46, 53, 57, 62, 65),
}

# phrase, end marker, mode, strength, chords, expressive upper piano line
ROWS = [
    ('friction', 'home_enter', 0, .78, 'Bm Em' if False else 'Bm F E',
     '0.2/66 2.1/64/.76 | .5/62/.72 2.4/61/.65 | .6/59/.7 2.5/64/.74'),
    ('home_enter', 'page_thread', 4, .92, 'D2 Bm G',
     '0.16/66 1.08/69/.86 2.56/76 3.61/74/.78 | 1.5/69/.8 2.5/66/.66 | .6/67/.8 2.0/71/.84 3.4/69/.7'),
    ('page_thread', 'multi_plane', 2, .94, 'G F E Bm',
     '0/71 2/69/.74 2.9/66/.78 | .4/64/.8 1.5/62 | .52/66/.87 2.5/64/.8 3.49/69/.72 | 0/66 1.6/69/.82 2.8/74/.86'),
    ('multi_plane', 'joint_scope', 3, .98, 'G6 As D2',
     '0/71 1/74/.76 1.55/81/.93 3.22/78/.82 | 0/76 1.98/74/.8 3/73/.76 | .4/74/.82 1.8/71/.74 3.1/69/.7'),
    ('joint_scope', 'agent_loop', 2, 1.02, 'Bm D/A G2 E',
     '0/66 1/69/.81 2.47/76 3.56/74/.83 | 1/69/.72 2.5/64/.88 | .6/67/.77 1.5/71 3/74/.75 | .5/71/.82 2.2/69/.75 3.4/67/.7'),
    ('agent_loop', 'evidence_gate', 3, 1.06, 'D B9 G A D',
     '0/76 1/78/.8 1.52/81 3/78/.83 | 0/76 2.5/73/.76 | 0/74 1.5/71/.77 2.5/69/.7 | .52/64/.9 2/66/.79 3.55/69/.64 | 0/74 1.6/76/.78 2.8/73/.7'),
    ('evidence_gate', 'formula_note', 1, .90, 'Bm G C D6 As',
     '0/69 1.5/66/.82 3.0/64/.7 | .4/62/.85 2.0/67/.8 3.2/69/.76 | 0/64/.82 1.8/69/.84 | .5/66/.84 2.1/71/.78 | 0/69/.8 1.9/66/.68'),
    ('formula_note', 'review_plan', 4, .95, 'D2 G F A',
     '0/66 1/69/.88 2/76 3.2/74/.85 | .6/71/.81 2.2/69/.79 | 0/64/.9 1.6/62/.84 3.1/61/.72 | .2/64/.84 1.8/69/.82 3.2/73/.72'),
    ('review_plan', 'mcq_test', 5, .98, 'Bm D/A G6',
     '0/66 1.02/62/.75 2.56/59/.71 | 1/57/.82 2.04/62/.7 | 0/64/.92 2/67/.9 3.58/66/.78'),
    ('mcq_test', 'error_return', 6, .88, 'Em' if False else 'Bm C G F',
     '0/62 1.52/66/.86 2.48/71/.85 | 0/69/.87 2.62/64/.77 | 0/62 1/59/.78 2.52/62/.78 | 1/57/.93 2.52/66/.85'),
    ('error_return', 'architecture_proof', 4, 1.04, 'D2 G A D',
     '0/66 1.08/69/.87 2.51/76/.94 3.64/74/.77 | .47/71/.93 1.49/69/.83 2.52/66/.76 | 0/69/.86 1.6/73/.88 3.0/76/.84 | 0/74/.9 1.8/78/.86 3.1/74/.75'),
    ('architecture_proof', 'brand', 7, 1.05, 'G As D/A',
     '0/71 1.5/74/.86 2.37/78/.91 3.08/81/.82 | 0/76/.87 1.51/74/.77 2.3/73/.66 | .2/74/.92 1.8/76/.86 3.1/74/.74'),
]

FIGURES = [
    [(.54, 1), (1.52, 2), (2.47, 3), (3.52, 2)],
    [(.47, 2), (1.05, 3), (2.09, 1), (3.52, 3)],
    [(.5, 1), (1.49, 3), (2.48, 2), (3.05, 3), (3.52, 4)],
    [(.54, 2), (1.51, 1), (2.02, 2), (2.54, 3), (3.47, 2)],
    [(.5, 1), (1.5, 2), (2.03, 3), (3.02, 1)],
    [(.57, 2), (1.02, 3), (1.53, 4), (2.5, 3), (3.51, 2)],
]


def generate():
    rng = Random(312198)
    events = []

    def put(kind, t, n, h, g, p=0):
        events.append((kind, round(t, 5), n, round(h, 5), round(g, 5), round(p, 4)))

    def piano(t, n, h, v):
        put('piano', t + rng.uniform(-.012, .012), n, h, v * rng.uniform(.96, 1.04), max(-.26, min(.27, (n - 63) / 90)))

    bar = 0
    for mark, nxt, style, v, seq, mel in ROWS:
        start = CUES[mark]
        dur = (CUES[nxt] - start) / len(seq.split())
        beat = dur / 4
        assert len(mel.split('|')) == len(seq.split()), (mark, mel, seq)
        for j, (name, line) in enumerate(zip(seq.split(), mel.split('|'))):
            t = start + j * dur
            ch = VOICING[name]
            bar += 1
            weight = v * (1.0 if not j else rng.uniform(.89, .98))
            if mark == 'friction' and j == 0:
                weight *= .82
            if mark == 'evidence_gate' and j >= 3:
                weight *= .84
            for token in line.split():
                data = list(map(float, token.split('/')))
                b = data[0]
                note = int(data[1])
                strength = data[2] if len(data) > 2 else 1
                piano(t + b * beat, note, min(2.95, (4.17 - b) * beat + .12), strength * weight)
            piano(t + .044, ch[0] + 12, dur * .92, weight * (.66 if style in (4, 5) else .46))
            if style in (0, 4, 5, 7) or not j:
                piano(t + .099, ch[2], dur * .83, .36 * weight)
            if style in (4, 5, 7) or mark == 'home_enter':
                piano(t + .149, ch[3], dur * .79, .27 * weight)
            if style in (4, 5):
                fig = FIGURES[(bar + 2 * j) % len(FIGURES)]
                for k, (b, idx) in enumerate(fig):
                    if j % 2 == 1 and k == 2:
                        continue
                    piano(t + b * beat, ch[idx], min(dur - b * beat + .1, 1.44), weight * (.29 if k % 2 == 0 else .37))
            if style in (1, 2, 3, 5, 6, 7):
                fig = FIGURES[(bar * 5 + j + 2) % len(FIGURES)]
                for k, (b, idx) in enumerate(fig):
                    if style in (1, 5) and k % 2 == 1:
                        continue
                    if style == 7 and j and b > 2.6:
                        continue
                    put('pulse', t + b * beat + rng.uniform(-.009, .009), ch[idx] + (12 if style in (1, 2, 3) and k % 3 == 0 else 0),
                        beat * 1.4, weight * (.19 if style == 5 else .32) * rng.uniform(.66, 1.1), (-1) ** k * .3)
                if style in (3, 5, 7) or (style == 2 and j % 2 == 0):
                    steps = [(.45, 2), (1.5, 4), (2.92, 3), (3.5, 5)] if bar % 2 else [(.65, 1), (1.47, 3), (2.51, 4), (3.54, 3)]
                    for k, (b, idx) in enumerate(steps):
                        if style == 7 and j and b > 2:
                            continue
                        put('harp', t + b * beat + rng.uniform(-.01, .01), ch[idx], 1.36, weight * rng.uniform(.20, .31), -.16)
            arc = {0: .49, 1: .7, 2: .79, 3: .96, 4: .69, 5: .91, 6: .59, 7: 1.1}[style] * weight
            if mark == 'mcq_test' and j == 0:
                pass
            if mark != 'mcq_test' or j > 0:
                put('bass', t + .015, ch[0], dur * .92, .72 * weight * (.77 if style == 4 else 1))
            if style in (2, 3, 6, 7):
                for b in ([.01, 1.51, 2.5] if bar % 2 else [.02, 1.5, 3.02]):
                    if style == 7 and j and b > 1.75:
                        continue
                    put('throb', t + b * beat, ch[0] + 12, beat * .96, (.42 if b < .5 else .25) * weight)
            if style != 0 or j % 2 == 0:
                put('cello', t - .21, ch[1], dur + .46, .58 * arc, .24)
            put('viola', t - .23 + rng.uniform(-.06, .06), ch[2], dur + .49, .47 * arc, .09)
            if style not in (0, 6) or not j:
                put('violin', t - .27, ch[4], dur + .52, .39 * arc, -.29)
            if style in (3, 5, 7):
                n = ch[5] if j % 2 == 0 else ch[3] + 12
                put('violin', t + .31, n, dur - .04, .27 * arc, -.06)
            for k in (2, 3, 4):
                put('air', t - .33, ch[k] + (12 if k == 4 else 0), dur + 1.0, .21 * weight, [-.47, .45, -.1][k - 2])

    # Brand cadence: final glowing D2 harmonic lockup over 8s
    t = CUES['brand']
    for dt, n, dyn in [(0, 50, .73), (.053, 57, .48), (.11, 62, .39), (.18, 66, 1), (.84, 69, .86), (1.58, 76, .91), (2.54, 74, .84)]:
        piano(t + dt, n, 4.9 - dt * .5, dyn)
    put('bass', t, 38, 4.3, .85)
    for i, (part, n, g, p) in enumerate([('cello', 45, .53, .27), ('viola', 54, .38, .11), ('violin', 62, .29, -.3), ('violin', 69, .21, -.19)]):
        put(part, t - .27 + i * .058, n, 4.4 - i * .18, g, p)
    for i, n in enumerate([54, 62, 64, 69, 78]):
        put('air', t - .18 + .09 * i, n, 5.4, .15, (-1) ** i * .31)
    return sorted(events, key=lambda ev: ev[1])
