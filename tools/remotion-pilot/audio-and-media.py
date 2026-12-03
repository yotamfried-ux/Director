from PIL import Image
import numpy as np
import math, wave, hashlib
from pathlib import Path
root=Path(__file__).resolve().parent
source = root.parent.parent / "public" / "shots"
pins = {
 'm-date': '2f7ff7eab8f4b636c204fa41d579f271f0f804ad3275ac6d1fd394df7c9ed178',
 'm-time': '90a9a878d62e3cd486397d2c11eada2e1918b3315f85cafd9d9c397b2b03d3e7',
 'm-confirm': '67ddf65fcaae1379f00f9398dedcae1b4ba20c45fc3cfc18775cbf56ea92ad4b',
}
for name,box in {'m-date':(0,270,1170,1285),'m-time':(0,300,1170,2120),'m-confirm':(0,90,1170,680)}.items():
 path=source/f'{name}.png'
 if hashlib.sha256(path.read_bytes()).hexdigest()!=pins[name]: raise ValueError('Unexpected media revision: '+name)
 im=Image.open(path).crop(box)
 im.resize((880,round(im.height*880/im.width)),Image.Resampling.LANCZOS).save(root/'public/media'/f'{name}.png',optimize=True)
rate=44100
length=13.333
time=np.arange(round(rate*length))/rate
mix=np.zeros((len(time),2),dtype='float32')
rng=np.random.default_rng(732)
beat=60/108
def tone(m):return 440*2**((m-69)/12)
def render(start,duration,amplitude,pan,fn):
 i=round(start*rate); count=min(round(duration*rate),len(time)-i)
 if count<=0:return
 q=np.arange(count)/rate
 sig=amplitude*fn(q)
 mix[i:i+count,0]+=sig*np.sqrt((1-pan)*.5)
 mix[i:i+count,1]+=sig*np.sqrt((1+pan)*.5)
def pluck(q,f):
 return (np.sin(2*np.pi*f*q)+.27*np.sin(2*np.pi*2.001*f*q)+.085*np.sin(2*np.pi*3.004*f*q))*np.minimum(q/.011,1)*np.exp(-4.35*q)
def shaker(q):
 n=rng.normal(size=len(q)); n=np.r_[n[0],np.diff(n)]*.4
 return n*np.minimum(1,q/.002)*np.exp(-q*31)
chords=[(52,55,59,64),(48,52,55,59),(43,50,55,59),(50,54,57,62)]
for bar in range(6):
 c=chords[bar%4]
 start=bar*4*beat
 for k,idx in enumerate([0,2,1,3,2,1,3,2]):
  n=c[idx]+(12 if idx>=2 else 0)
  render(start+k*beat*.5,.63,.056,(-.31 if k%2 else .16),lambda q,f=tone(n):pluck(q,f))
  render(start+k*beat*.5+.111,.46,.010,.6,lambda q,f=tone(n):pluck(q,f))
 for offset in [0,1.5,2.5]:
  render(start+offset*beat,.48,.086,0,lambda q,f=tone(c[0]-12):np.sin(2*np.pi*f*q)*np.minimum(1,q/.018)*np.exp(-6*q))
 for k in range(8):
  render(start+k*beat*.5,.12,.030 if k%2 else .012,(-.17 if k%2 else .19),shaker)
 for j in [0,2]:
  render(start+j*beat,.19,.105,0,lambda q:np.sin(2*np.pi*(49*q+1.4*(1-np.exp(-24*q))))*np.minimum(1,q/.004)*np.exp(-24*q))
fades=np.minimum(1,time/.15)*np.minimum(1,(length-time)/.8)
mix=np.tanh(mix*2.8)*fades[:,None]*.72*3.04
assert np.max(np.abs(mix)) < .89, "score gain staging exceeds the headroom limit"
with wave.open(str(root/'public/media/tori-original-score.wav'),'wb') as f:
 f.setparams((2,2,rate,0,'NONE','not compressed'));f.writeframes((mix*32767).astype('<i2').tobytes())
