"""Prepare the film's local foley stems. Usage: python scripts/tutor-foley.py

Dependencies: Python 3.10+, numpy, ffmpeg on PATH (or the bundled Remotion ffmpeg).
Inputs are Freesound's downloaded HQ previews. All original files are read-only.
"""
from __future__ import annotations
from pathlib import Path
import hashlib, json, math, os, shutil, subprocess, wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / 'public/audio/sfx'
OUTPUT = ROOT / 'public/audio/foley'
FPS = 30
RATE = 48000
W = RATE // 100
TARGET = -2.0
SOUNDS = {'click':687107, 'click2':596879, 'air':878248, 'keys':786019,
          'paper':840192, 'page':885858, 'pencil':428338, 'rise':859482,
          'hit':812750, 'glass':878247}
# Times are in the decoded preview. Raised-cosine edges are applied only to cuts.
# The keyboard phrase ends in the gap preceding the next key at 1.590 s.
# The first pencil stroke decays naturally by 0.480 s. A separate tap starts at 0.530 s.
CUTS = {'keys':(.080,1.585,.012,.072), 'pencil':(.200,.510,.009,.018)}

def locate_ffmpeg():
    options=[os.getenv('FFMPEG_BINARY'),ROOT/'tmp/tools/ffmpeg.exe',shutil.which('ffmpeg')]
    options.extend(sorted((ROOT/'node_modules/@remotion').glob('compositor-*/ffmpeg*')))
    for p in options:
        if p and Path(p).is_file() and Path(p).name in ('ffmpeg','ffmpeg.exe'):
            return str(p)
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError as e:
        raise RuntimeError('Set FFMPEG_BINARY to a local ffmpeg binary.') from e

FFMPEG=locate_ffmpeg()
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def decode(path,channels):
    raw=subprocess.check_output([FFMPEG,'-nostdin','-v','error','-i',str(path),'-map','0:a:0','-vn','-ar',str(RATE),'-ac',str(channels),'-c:a','pcm_f32le','-f','f32le','pipe:1'])
    return np.frombuffer(raw,dtype='<f4').reshape(-1,channels).astype(np.float64)
def db(x):return 20*math.log10(max(1e-12,float(x)))
def save24(path,x):
    quantized=np.rint(x*8388608).astype('<i4')
    assert int(abs(quantized).max())<8388608
    raw=quantized.view(np.uint8).reshape(-1,4)[:,:3].copy().tobytes()
    with wave.open(str(path),'wb') as stream:
        stream.setnchannels(x.shape[1]);stream.setsampwidth(3);stream.setframerate(RATE);stream.writeframes(raw)
def envelope(x,w):
    return np.array([np.mean(x[i:i+w]**2)**.5 for i in range(0,len(x),w)])
def measure(x):
    e=envelope(x,W); i=int(e.argmax());active=np.flatnonzero(e>=.01*e.max())
    center=(i*W+min(len(x),(i+1)*W))/2
    return dict(codec='pcm_s24le',sample_rate=RATE,channels=x.shape[1],samples_per_channel=len(x),
                duration_seconds=round(len(x)/RATE,9),duration_frames=math.ceil(len(x)*FPS/RATE),
                sample_peak_dbfs=round(db(np.max(abs(x))),6),rms_dbfs=round(db(np.mean(x**2)**.5),6),
                energy_window_seconds=.010,energy_peak_seconds=round(center/RATE,9),
                energy_peak_frames=round(center*FPS/RATE,6),peak_window_rms_dbfs=round(db(e[i]),6),
                activity_threshold_db_below_peak_rms=-40,active_start_seconds=round(int(active[0])*W/RATE,9),
                active_end_seconds=round(min(len(x),(int(active[-1])+1)*W)/RATE,9))

def process():
    originals=json.loads((INPUT/'audio-manifest.json').read_text(encoding='utf8'))['assets']
    sources={int(item['id'].split(':')[1]):item for item in originals}
    out={};assets=[];OUTPUT.mkdir(parents=True,exist_ok=True)
    for name,n in SOUNDS.items():
        src=sources[n];path=INPUT/src['file'];dest=OUTPUT/(name+'.wav')
        assert src['license']=='CC0-1.0' and src['is_preview'] and sha(path)==src['sha256']
        channels=int(src['analysis']['channels']);assert channels in (1,2)
        x=decode(path,channels);changes=[dict(action='decode_and_resample',input=src['download_kind'],sample_rate=RATE,channels=channels)]
        if name in CUTS:
            a,b,attack,tail=CUTS[name];x=x[round(a*RATE):round(b*RATE)].copy()
            for view,d in [(x,attack),(x[::-1],tail)]:
                k=round(d*RATE);view[:k]*=np.sin(np.linspace(0,math.pi/2,k))[:,None]**2
            changes.append(dict(action='extract',start_seconds=a,end_seconds=b,fade_in_seconds=attack,fade_out_seconds=tail,fade_curve='sine squared'))
        gain=10**(TARGET/20)/np.max(np.abs(x));x*=gain
        changes.append(dict(action='sample_peak_normalize',target_dbfs=TARGET,gain_db=round(db(gain),6)))
        save24(dest,x);changes.append(dict(action='quantize_and_write',codec='pcm_s24le',container='wav'))
        # Measure the final WAV independently of the unquantized signal.
        y=decode(dest,channels);assert y.shape==x.shape and np.max(abs(y-x))<1.5e-7
        analysis=measure(y);assert abs(analysis['sample_peak_dbfs']-TARGET)<.00001
        sync=analysis['energy_peak_frames'];method='10 ms RMS maximum, center of the strongest window'
        if name=='keys':
            e=envelope(y,RATE//1000)
            # The first keystroke rises sharply above the low-level pre-roll at 45 ms.
            # Confirm that two adjacent 1 ms windows exceed -16 dB relative to the loudest window.
            loud=e>=e.max()*10**(-16/20)
            start=int(np.flatnonzero(loud[:-1]&loud[1:])[0]);assert 40<=start<=55,start
            sync=round(start*FPS/1000,6);method='first keystroke onset, two adjacent 1 ms RMS windows above -16 dB relative to maximum 1 ms RMS'
        analysis.update(sync_reference=method,sync_seconds=round(sync/FPS,9),sync_frames=sync)
        out[name]=dict(peak=sync,duration=analysis['duration_frames'])
        assets.append(dict(id=name,file=dest.name,sha256=sha(dest),source={k:src[k] for k in ('id','title','author','page_url','license','license_url','license_checked_at','download_url','download_kind','is_preview','file','sha256','analysis')},changes=changes,analysis=analysis))
        assert sha(path)==src['sha256']
        print(f"{name:<9} {analysis['duration_seconds']:9.6f}s {analysis['sample_peak_dbfs']:9.6f}dBFS  energy {analysis['energy_peak_frames']:6.2f}f  sync {sync:6.2f}f  window {analysis['duration_frames']:3}f")
    assert len(set(a['sha256'] for a in assets))==len(SOUNDS)
    def save_json(path,obj):path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    save_json(OUTPUT/'audio-manifest.json',dict(version=1,fps=FPS,source_manifest='../sfx/audio-manifest.json',
        ffmpeg=subprocess.check_output([FFMPEG,'-version'],text=True,errors='replace').splitlines()[0],
        measurement='Offline PCM measurements. Sample peak is distinct from true peak. RMS is distinct from LUFS. Output container delay is accounted for during mastering.',assets=assets))
    save_json(ROOT/'src/foley.json',out)
    md=['# CourseLens 拟音来源与剪辑记录','',
        '10 条声音均来自 Freesound 的 CC0 1.0 高质量 MP3 预览。原始下载文件与许可核验记录保存在同级的 sfx 目录。此处的 WAV 为加工后的工作文件。','',
        '所有工作文件保留原声道布局，统一为 48 kHz、24 位 PCM，样本峰值为 −2 dBFS。键盘取 0.080 至 1.585 秒的连续敲击，划线取 0.200 至 0.510 秒的第一笔，两处均作短淡入淡出。其余声音完整保留。','',
        '每 10 毫秒计算一次所有声道的均方根。峰位取最大能量窗的中心，打字声单独用首次按键的起音对齐。下列帧数按每秒 30 帧换算，输出编码的延时另行测量。','',
        '|工作文件|Freesound 来源|作者|时长（秒）|能量峰（帧）|对齐点（帧）|播放窗口（帧）|','|---|---|---|---:|---:|---:|---:|']
    for a in assets:
        s=a['source'];m=a['analysis'];md.append(f"|{a['file']}|[{s['title']}]({s['page_url']})|{s['author']}|{m['duration_seconds']:.6f}|{m['energy_peak_frames']:.3f}|{m['sync_frames']:.3f}|{m['duration_frames']}|")
    md.extend(['','每项的授权链接、处理区间、增益、处理前后 SHA-256 及重新解码的测量值见 audio-manifest.json。离线重建请运行 `python scripts/tutor-foley.py`。',''])
    (OUTPUT/'CREDITS.md').write_text('\n'.join(md),encoding='utf8')

if __name__=='__main__':process()
