"""Offline PCM inspection for the score. Use FFmpeg loudnorm for true peak/LRA."""
from pathlib import Path
import sys,wave,hashlib
from scipy import signal
import numpy as np
root=Path(__file__).resolve().parents[2]
f=Path(sys.argv[1]) if len(sys.argv)>1 else root/'public/audio/score.wav'
with wave.open(str(f),'rb') as w:
    fs=w.getframerate();n=w.getnframes();bytes_per_channel=w.getsampwidth();channels=w.getnchannels()
    assert (fs,n,channels,bytes_per_channel)==(48000,247*48000,2,3)
    audio=np.empty((n,2),np.float32)
    for start in range(0,n,fs):
        a=np.frombuffer(w.readframes(fs),dtype=np.uint8).reshape(-1,2,3).astype(np.int32)
        audio[start:start+fs]=((a[:,:,0]<<8)|(a[:,:,1]<<16)|(a[:,:,2]<<24))/2147483648.
print('SHA-256',hashlib.sha256(f.read_bytes()).hexdigest());print('48 kHz, PCM 24-bit stereo, samples/channel',n)
print('last 100 ms peak dBFS',20*np.log10(abs(audio[-4800:]).max()+1e-20))
print('per-channel dB RMS',20*np.log10(audio.std(axis=0,dtype='float64')))
print('channel corr.',np.corrcoef(audio.T)[0,1]);print('mono fold-down RMS change, dB',20*np.log10(audio.mean(axis=1).std()/audio.std()))
for a,b in [(0,79),(79,90),(90,103),(103,169),(169,206),(206,240),(240,247)]:
    z=audio[fs*a:fs*b];print('segment',a,b,'Peak / RMS dBFS / corr.',round(float(20*np.log10(abs(z).max())),2),round(float(20*np.log10(z.std())),2),round(np.corrcoef(z.T)[0,1],3))
    assert np.isfinite(z).all() and np.corrcoef(z.T)[0,1]>.12
freq,P=signal.welch(audio.mean(1),fs,nperseg=8192)
edges=[0,40,80,160,320,640,1280,2560,5120,10240,20000]
print('Power share (dB), by band')
for lo,hi in zip(edges,edges[1:]):print(lo,hi,round(10*np.log10(P[(freq>lo)&(freq<=hi)].sum()/P.sum()),2))
