"""Membuat semua musik dan efek suara game dari nol (sintesis, tanpa rekaman atau sampel orang lain).
pakai: suara.py [folder_wav_cek]   hasil: game/suara/*.js"""
import numpy as np,sys,os,subprocess,base64,json
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;rng=np.random.default_rng(7);TAU=2*np.pi
W=sys.argv[1] if len(sys.argv)>1 else '/tmp/suara';os.makedirs(W,exist_ok=True);os.makedirs('game/suara',exist_ok=True)
hz=lambda m:440*2**((m-69)/12)
NT={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
nt=lambda s:NT[s[:-1]]+12*(int(s[-1])+1)
T=lambda d:np.arange(int(d*SR))/SR
def lp(x,f,o=2):return sosfilt(butter(o,min(f,SR*.45),'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,min(b,SR*.45)],'band',fs=SR,output='sos'),x)
def ds(n):return rng.standard_normal(int(n))
def saw(f,n,ph=0.):# gelombang gergaji tanpa alias (polyblep)
    dt=f/SR;p=(ph+np.arange(n)*dt)%1;y=2*p-1;a=p<dt;u=p[a]/dt;y[a]-=u+u-u*u-1;b=p>1-dt;u=(p[b]-1)/dt;y[b]-=u*u+u+u+1;return y
def env(n,a,d,s,r,h=None):
    a,d,r=[max(1,int(x*SR)) for x in(a,d,r)];h=n-r if h is None else int(h*SR);t=np.arange(n);e=np.where(t<a,t/a,s+(1-s)*np.exp(-(t-a)/d*3));k=t>=h;e[k]=e[min(h,n-1)]*np.exp(-(t[k]-h)/r*5);return e
def pan(x,p):p=(p+1)*np.pi/4;return np.stack([x*np.cos(p),x*np.sin(p)])*1.2
# ---- alat musik ----
def pad(f,d,c=1400,w=7):
    n=int((d+.9)*SR);o=[sum(saw(f*2**(k*w/1200/2),n,rng.random()) for k in(-2,-1,0,1,2)) for _ in(0,1)];e=env(n,.35,.8,.8,.8,d);return np.stack([lp(x,c)*e for x in o])*.16
def tuts(f,d):# piano listrik lembut
    n=int((d+.7)*SR);t=np.arange(n)/SR;e=np.exp(-t*2.1)*env(n,.004,3,.9,.5,d);m=np.sin(TAU*f*14*t)*np.exp(-t*22)*.35+np.sin(TAU*f*t)*np.exp(-t*3)*.9;return np.sin(TAU*f*t+m)*e*(1+.12*np.sin(TAU*4.6*t))
def petik(f,d=.5,b=3200):
    n=int(max(d,.45)*SR);t=np.arange(n)/SR;x=saw(f,n)*.6+saw(f*1.005,n,.3)*.6;return (lp(x,b)*np.exp(-t*16)+lp(x,700)*np.exp(-t*5.5))*np.minimum(1,t*600)*.6
def senar(f,d):# senar petik (Karplus)
    n=int(max(d,.9)*SR);N=int(SR/f);b=lp(ds(N),5200);y=np.empty(n);p=b.copy();i=0
    while i<n:
        m=min(N,n-i);y[i:i+m]=p[:m];p=.5*(p+np.roll(p,1))*.994;i+=N
    return y*.5*np.exp(-np.arange(n)/SR*1.6)
def bas(f,d,g=1.4,c=520):
    n=int((d+.05)*SR);t=np.arange(n)/SR;x=lp(saw(f,n)+.5*saw(f*1.006,n,.4),c)+.8*np.sin(TAU*f*t);return np.tanh(x*g)*env(n,.005,.4,.75,.05,d)*.62
def super(f,d,c=5200):
    n=int((d+.25)*SR);e=env(n,.006,.5,.7,.2,d);return np.stack([lp(sum(saw(f*2**(k/1200),n,rng.random()) for k in(-16,-9,-3,3,9,16)),c)*e for _ in(0,1)])*.13
def lonceng(f,d=1.2):
    t=T(d);return sum(a*np.sin(TAU*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,3),(2.76,.45,6),(5.4,.22,10),(8.9,.1,16)))*np.minimum(1,t*900)*.5
def tiup(f,d,c=2400):# terompet sintetis
    n=int((d+.15)*SR);t=np.arange(n)/SR;v=1+.004*np.sin(TAU*5.4*t)*np.minimum(1,t*3);ph=np.cumsum(f*v)/SR;x=sum(np.sin(TAU*k*ph)/k**(1.05) for k in range(1,14));e=env(n,.03,.3,.8,.12,d);return (lp(x,c)*.7+lp(x,900)*.4)*e*.5
# ---- drum ----
def kick(p=52,d=.34,k=1.):
    t=T(d);ph=np.cumsum(p+150*np.exp(-t*42))/SR;return np.tanh((np.sin(TAU*ph)*np.exp(-t*9.5)+.35*k*hp(ds(len(t)),2500)*np.exp(-t*260))*1.6)*.9
def snare(d=.24,f=195):
    t=T(d);return (np.sin(TAU*f*t)*np.exp(-t*26)*.6+bp(ds(len(t)),900,8500)*np.exp(-t*19)*.75)*.85
def jentik():
    t=T(.14);x=bp(ds(len(t)),1500,4200);return x*(np.exp(-t*60)+.6*np.exp(-np.abs(t-.012)*260))*.9
def hat(d=.05,k=70):
    t=T(max(d,.05)+.02);return hp(ds(len(t)),7200)*np.exp(-t*k)*.42
def buka():return hat(.3,12)*.8
def tom(f=90,d=.6):
    t=T(d);ph=np.cumsum(f*(1+.55*np.exp(-t*26)))/SR;return (np.sin(TAU*ph)*np.exp(-t*6.5)+.22*lp(ds(len(t)),1500)*np.exp(-t*40))*.95
def pecah(d=2.4):
    t=T(d);return hp(ds(len(t)),3600)*np.exp(-t*2.3)*.45
def naikan(d):
    t=T(d);x=ds(len(t));u=t/d;return (bp(x,500,2200)*(1-u)+hp(x,3500)*u)*u**2.2*.45
def geram(f,d=2.2):# braam rendah
    n=int(d*SR);t=np.arange(n)/SR;x=sum(saw(f*r,n,rng.random()) for r in(1,1.007,.5,2.01));return np.tanh(lp(x,500+900)*np.exp(-t*1.5)*np.minimum(1,t*22)*1.3)*.6
# ---- meja campur berputar: ekor nada masuk lagi ke awal, jadi sambungannya mulus ----
class Meja:
    def __init__(s,L):s.n=int(round(L*SR));s.k=np.zeros((2,s.n));s.g=np.zeros((2,s.n))
    def taruh(s,x,t,v=1.,p=0.,g=.2):
        if x.ndim==1:x=pan(x,p)
        i=(int(round(t*SR))+np.arange(x.shape[1]))%s.n
        for c in(0,1):np.add.at(s.k[c],i,x[c]*v);np.add.at(s.g[c],i,x[c]*v*g)
    def tekan(s,W,a=.55,r=.2):# musik mengalah sedikit tiap ketukan kick
        e=np.ones(s.n);m=int(r*SR);u=1-a*np.exp(-np.arange(m)/SR*16)
        for w in W:i=(int(w*SR)+np.arange(m))%s.n;e[i]=np.minimum(e[i],u)
        s.k*=e;s.g*=e
    def gema(s,d=2.,c=4200,v=1.):
        n=int(d*SR);t=np.arange(n)/SR;F=np.fft.rfft;o=s.k.copy()
        for ch in(0,1):
            ir=lp(ds(n),c)*np.exp(-t*4.6/d);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum());h=np.zeros(s.n)
            np.add.at(h,np.arange(n)%s.n,ir);o[ch]+=np.fft.irfft(F(s.g[ch])*F(h),s.n)*v
        return o
def jadi(o,puncak=.86,rms=None):
    o=o-o.mean(1,keepdims=True)
    if rms:o=o*rms/np.sqrt((o**2).mean())
    m=np.abs(o).max();
    if m>puncak:o=np.where(np.abs(o)>puncak*.7,np.sign(o)*(puncak*.7+puncak*.3*np.tanh((np.abs(o)-puncak*.7)/(puncak*.3))),o)
    return o
def tulis(nm,o):
    import wave
    x=(np.clip(o,-1,1)*32767).astype('<i2');x=x.T.reshape(-1) if x.ndim==2 else x;f=wave.open(f'{W}/{nm}.wav','wb');f.setnchannels(2 if o.ndim==2 else 1);f.setsampwidth(2);f.setframerate(SR);f.writeframes(x.tobytes());f.close()
UK={}
def simpan(nm,o,br='96k',**k):# musik: tambah 0,2 detik di dua ujung supaya titik putar bebas dari jeda mp3
    L=o.shape[-1]/SR
    if k.get('putar'):e=int(.2*SR);o=np.concatenate([o[...,-e:],o,o[...,:e]],-1)
    tulis(nm,o);subprocess.run(['ffmpeg','-y','-v','error','-i',f'{W}/{nm}.wav','-b:a',br,f'{W}/{nm}.mp3'],check=True);b=open(f'{W}/{nm}.mp3','rb').read()
    open(f'game/suara/{nm}.js','w').write(f'Suara.isi({json.dumps(nm)},{json.dumps(dict(k,L=round(L,5)))},"{base64.b64encode(b).decode()}")\n');UK[nm]=len(b)>>10
AK={'':(0,4,7),'m':(0,3,7),'maj7':(0,4,7,11),'m7':(0,3,7,10),'sus':(0,5,7),'add9':(0,4,7,14),'m9':(0,3,7,14)}
def ak(s,o):r=s.split(':');b=nt(r[0]+str(o));return [b+i for i in AK[r[1] if len(r)>1 else '']]
# ================= MUSIK =================
def campur(*L):
    n=max(int(t*SR)+len(x) for x,t,_ in L);o=np.zeros(n)
    for x,t,v in L:i=int(t*SR);o[i:i+len(x)]+=x*v
    return o
def ruang(x,d=.5,v=.25,c=3500):
    n=int(d*SR);ir=lp(ds(n),c)*np.exp(-np.arange(n)/SR*7/d);ir/=np.sqrt((ir**2).sum());y=fftconvolve(x,ir)*v;y[:len(x)]+=x;return y
def desir(d,a,b,k=1.):# sapuan angin: nada saringan bergerak a ke b
    t=T(d);x=ds(len(t));m=6;o=np.zeros(len(t));u=t/d
    for i in range(m):f=a*(b/a)**(i/(m-1));o+=bp(x,f*.75,f*1.35,1)*np.exp(-((u-i/(m-1))*m*.62)**2)
    return o*np.sin(np.pi*u)**.6*k
def nada(f0,f1,d,k=6,w='s'):
    t=T(d);ph=np.cumsum(f0*(f1/f0)**(t/d))/SR;x=np.sin(TAU*ph) if w=='s' else np.sign(np.sin(TAU*ph))*.5;return x*np.exp(-t*k)*np.minimum(1,t*400)
def tembak(b,d,tj,k=1.):# b badan rendah, tj ketajaman
    t=T(d);x=ds(len(t));y=hp(x,tj)*np.exp(-t*90)*1.1+bp(x,300,2600)*np.exp(-t*(34/d*.3+14))*.9+np.sin(TAU*np.cumsum(b*(1+2.2*np.exp(-t*60)))/SR)*np.exp(-t*24)*1.1;return np.tanh(ruang(y*1.7*k,.55,.32,2200))
def ledak(d=1.7,b=46):
    t=T(d);x=ds(len(t));y=lp(x,2600)*np.exp(-t*7)*1.2+lp(x,420)*np.exp(-t*3.2)*2.4+np.sin(TAU*np.cumsum(b*(1+2.6*np.exp(-t*20)))/SR)*np.exp(-t*4)*1.2;c=np.zeros(len(t))
    for _ in range(26):i=int(rng.random()**1.6*(len(t)-900)*.8)+2000;c[i:i+500]+=ds(len(c[i:i+500]))*rng.random()*np.exp(-np.arange(len(c[i:i+500]))/90)*.35
    return np.tanh(ruang(y*1.4+hp(c,900),.9,.35,1500))
def raung(f,d):
    t=T(d);v=f*(1+.5*np.sin(np.pi*np.minimum(1,t/d*1.2)))*(1+.05*np.sin(TAU*23*t)+.03*lp(ds(len(t)),30)*8);p=np.cumsum(v)/SR;x=2*(p%1)-1+.6*(2*((p*.505)%1)-1);x=sum(bp(x,a,b,1)*g for a,b,g in((90,380,1.4),(500,950,.9),(1500,2500,.35)))+bp(ds(len(t)),300,1800)*.28*np.abs(np.sin(TAU*31*t));return np.tanh(ruang(x*np.sin(np.pi*(t/d)**.6)**.8*1.6,1.1,.4,1800))
def riuh(d,n=60):# penonton: banyak suara vokal acak
    t=T(d);o=np.zeros(len(t))
    for _ in range(n):
        f=rng.uniform(130,420);v=f*(1+.05*np.sin(TAU*rng.uniform(.4,2)*t+rng.random()*6));p=np.cumsum(v)/SR+rng.random();s=2*(p%1)-1;a,b=((650,1150),(480,1900),(330,2300),(420,800))[rng.integers(4)];s=bp(s,a*.8,a*1.25,1)+.6*bp(s,b*.85,b*1.2,1);o+=s*(.5+.5*np.sin(TAU*rng.uniform(.15,.8)*t+rng.random()*6))**2
    return (o/n**.5*.9+bp(ds(len(t)),500,2600)*.16)
def efek():
    t1=lambda *a:a;E={}
    E['klik']=campur((nada(1500,900,.05,70),0,.5),(hp(ds(900),3000)*np.exp(-np.arange(900)/120),0,.18))
    E['pilih']=campur((lonceng(660,.5),0,.4),(lonceng(990,.6),.07,.42))
    E['ban']=campur((nada(300,90,.3,9,'k'),0,.5),(tom(80,.4),.02,.7),(bp(ds(6000),700,3000)*np.exp(-np.arange(6000)/900),0,.35))
    E['detik']=campur((nada(1250,1150,.06,60),0,.6),(nada(620,600,.05,60),0,.35))
    E['mulai']=ruang(campur(*[(tiup(hz(nt(x)),d,3200),t,.45) for x,t,d in(('G4',0,.13),('C5',.15,.13),('G5',.3,.5))],(tom(70,.6),.3,.7)),.9,.3)
    E['kill']=ruang(campur((nada(900,300,.16,14,'k'),0,.35),(tom(105,.35),0,.8),(lonceng(1180,.5),.03,.22),(hp(ds(5000),2500)*np.exp(-np.arange(5000)/600),0,.3)),.5,.25)
    E['sasaran']=ruang(campur(*[(tiup(hz(nt(x)),.55,2400),t,.4) for x,t in(('D4',0),('A4',0),('D5',.16),('F5',.16))],(tom(62,.9),0,.9)),1.2,.35)
    E['runtuh']=campur((ledak(2.1,38),0,.9),(ledak(1.6,55),.28,.5),(lp(ds(int(1.8*SR)),900)*np.exp(-T(1.8)*2)*(rng.random(int(1.8*SR))**6*3),.2,.5))
    E['koin']=campur((lonceng(1976,.35),0,.32),(lonceng(2637,.6),.07,.36))
    E['putus']=ruang(campur((lonceng(784,.4),0,.4),(lonceng(988,.4),.12,.4),(lonceng(1175,.7),.24,.45)),.6,.2)
    # skill Moba Phone menurut jenisnya
    E['tebas']=campur((desir(.26,1400,6500,2.2),0,1),(nada(2600,1500,.18,16),.05,.12))
    E['ledakan']=ruang(campur((desir(.2,300,1800,1.6),0,.6),(tom(60,.6),.12,1),(bp(ds(16000),200,2600)*np.exp(-np.arange(16000)/2600),.12,.9)),.7,.3)
    E['sihir']=ruang(campur((nada(320,1700,.24,2.5),0,.35),(nada(480,2550,.24,2.5),0,.2),(lonceng(1480,.7),.2,.3),(bp(ds(9000),1500,7000)*np.exp(-np.arange(9000)/1500),.2,.5)),.8,.35)
    E['terjang']=campur((desir(.34,350,4200,2.4),0,1),(tom(95,.25),.26,.6))
    E['setrum']=campur((bp(ds(int(.42*SR)),900,8000)*(np.sin(TAU*57*T(.42))>.2)*np.exp(-T(.42)*5),0,.8),(nada(1900,240,.3,8,'k'),0,.3))
    E['pulih']=ruang(campur(*[(lonceng(f,.9),i*.055,.28) for i,f in enumerate((784,988,1175,1568,1976))]),1.,.4)
    E['perisai']=ruang(campur((nada(420,840,.4,4),0,.4),(lonceng(630,1.),.05,.4),(desir(.4,2000,6000,1.),0,.25)),.8,.35)
    E['amuk']=campur((raung(95,.7),0,.75),(desir(.4,300,1500,1.4),0,.5))
    E['pamungkas']=ruang(campur((nada(180,1250,.32,1.2),0,.3),(desir(.34,400,5000,1.8),0,.6),(ledak(1.2,52),.3,.85),(lonceng(1100,.9),.3,.2)),1.1,.35)
    E['pukul']=campur((tom(150,.12),0,.6),(bp(ds(2600),600,3600)*np.exp(-np.arange(2600)/330),0,.6))
    E['menara']=campur((nada(1500,260,.24,9),0,.5),(bp(ds(5000),1200,6000)*np.exp(-np.arange(5000)/800),0,.3))
    E['naga']=raung(58,2.1);E['kura']=raung(82,1.4)
    # Royale Phone
    E['ar']=tembak(120,.34,2600);E['smg']=tembak(170,.24,3200,.85);E['dmr']=tembak(98,.46,2400);E['snp']=np.tanh(campur((tembak(70,.7,2200,1.25),0,1),(ruang(lp(ds(9000),900)*np.exp(-np.arange(9000)/2500),1.6,.8,1200),.08,.5)));E['sg']=tembak(78,.5,1700,1.2);E['pistol']=tembak(190,.24,3000,.8)
    E['granat']=ledak(1.9,44);E['kilat']=campur((tembak(140,.3,3500,1.1),0,.9),(nada(3900,3700,1.5,2.2),.03,.16))
    E['molotov']=campur((hp(ds(6000),2600)*np.exp(-np.arange(6000)/700),0,.8),(lonceng(2900,.3),0,.25),(bp(ds(int(1.6*SR)),180,2000)*np.exp(-T(1.6)*1.7)*(1+.7*lp(ds(int(1.6*SR)),14)*18),.06,.75))
    E['asap']=campur((tom(140,.15),0,.4),(bp(ds(int(1.5*SR)),1800,8000)*np.minimum(1,T(1.5)*9)*np.exp(-T(1.5)*2.2),.05,.45))
    E['lempar']=desir(.28,700,2600,1.5)
    E['knock']=campur((nada(420,140,.34,6),0,.4),(tom(68,.4),0,.9),(tom(60,.4),.2,.6));E['bangkit']=ruang(campur((lonceng(523,.5),0,.35),(lonceng(784,.6),.12,.4)),.6,.25)
    s=T(2.2);E['zona']=ruang(np.sin(TAU*np.cumsum(420+150*np.sin(TAU*.9*s-1.57))/SR)*np.sin(np.pi*s/2.2)**.5*.5+.2*np.sin(TAU*np.cumsum(840+300*np.sin(TAU*.9*s-1.57))/SR)*np.sin(np.pi*s/2.2),1.2,.4,2400)
    E['sorak']=riuh(2.4,70)*np.interp(T(2.4),(0,.12,.7,2.4),(0,1,.75,0));E['gempar']=campur((riuh(3.6,110)*np.interp(T(3.6),(0,.1,1.4,3.6),(0,1.2,.9,0)),0,1),(hp(ds(int(3.2*SR)),2200)*np.interp(T(3.2),(0,.3,1.6,3.2),(0,.16,.12,0)),.1,1))
    return E
# suara latar berputar: penonton arena, mesin pesawat, angin pulau
def latar(k):
    d=6.;n=int(d*SR);x=int(.8*SR);t=np.arange(n+x)/SR
    if k=='arena':y=riuh(d+.8,90)*.5
    elif k=='pesawat':y=np.tanh(sum(np.sin(TAU*f*t+i)*a for i,(f,a) in enumerate(((58,.7),(116,.45),(174,.22),(87,.3))))*(1+.18*np.sin(TAU*14.5*t))+lp(ds(n+x),700)*1.2)*.6
    else:y=bp(ds(n+x),160,900,1)*(1+.5*np.sin(TAU*t/d)+.3*np.sin(TAU*2*t/d+1))*.6
    r=np.linspace(0,1,x);y[:x]=y[:x]*np.sqrt(r)+y[n:]*np.sqrt(1-r);return y[:n]
if __name__=='__main__':
    # semua efek dijadikan satu berkas, dipotong menurut waktu
    P={};L=[];t=0.
    for k,x in efek().items():
        x=np.asarray(x,float);x=x/np.abs(x).max()*.86;m=int(.004*SR);x[-m:]*=np.linspace(1,0,m);P[k]=[round(t,4),round(len(x)/SR,4)];g=np.zeros(int(.09*SR));L+=[x,g];t+=(len(x)+len(g))/SR
    simpan('efek',np.concatenate(L),'88k',peta=P)
    for k in('arena','pesawat','angin'):x=latar(k);simpan('l_'+k,x/np.abs(x).max()*.7,'56k',putar=1)
    print(UK,sum(UK.values()),'KB')
