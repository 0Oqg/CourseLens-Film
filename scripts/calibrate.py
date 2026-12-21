from pathlib import Path
import json
import shutil
import subprocess
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

file = sys.argv[1]
ff = shutil.which("ffmpeg")
if not ff:
    import imageio_ffmpeg
    ff = imageio_ffmpeg.get_ffmpeg_exe()

y = np.frombuffer(
    subprocess.check_output([ff, "-loglevel", "error", "-i", file, "-vn", "-f", "f32le", "-ar", "48000", "-ac", "1", "-"]),
    dtype="<f4",
)
print(file, len(y) / 48000)
timeline = json.load(open("src/timeline.json", encoding="utf8"))
meta = json.load(open("src/foley.json"))
rows = []
cues = [
    ("home_enter", "click", 150),
    ("page_thread", "keys", 15),
    ("joint_scope", "click2", 320),
    ("agent_loop", "click", 75),
    ("evidence_gate", "click2", 135),
    ("mcq_test", "hit", 290),
    ("error_return", "click2", 128),
    ("brand", "hit", 42),
]
for shot, kind, t in cues:
    goal = next(s["from"] for s in timeline if s["id"] == shot) + t
    if goal * 1600 >= len(y):
        continue
    sr, x = wavfile.read("public/audio/foley/" + kind + ".wav")
    x = x.astype(float)
    x = x.mean(axis=1) if x.ndim > 1 else x
    peak = meta[kind]["peak"]
    start = max(0, round((goal - peak - 3) * 1600))
    part = y[start : start + len(x) + 1600 * 8]
    c = signal.correlate(part, x, mode="valid", method="fft")
    k = c.argmax()
    err = (start + k) / 1600 + peak - goal
    corr = c[k] / np.sqrt((x * x).sum() * np.sum(part[k : k + len(x)] ** 2))
    print(shot, kind, "targetF", goal, "errorF", round(err, 4), "matches", round(corr, 4))
    rows.append(dict(shot=shot, kind=kind, frame=goal, offset=round(err, 4), correlation=round(corr, 4)))
if len(sys.argv) > 2:
    Path(sys.argv[2]).write_text(json.dumps(rows, indent=2))
