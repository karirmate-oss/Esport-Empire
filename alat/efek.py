"""Efek suara match dari rekaman CC0 (daftar dan sumber: LISENSI-ASET.md). Bunyi tombol dan menu tetap dari alat/suara.py.
pakai: python3 alat/efek.py <folder berisi salinan sumber>"""
import sys,os,glob,json,base64,subprocess,tempfile,numpy as np
from scipy.signal import butter,sosfilt,resample,fftconvolve
A=sys.argv[1];SR=44100;W=tempfile.mkdtemp();_c={}
def f1(p):
    q=[x for x in glob.glob(f'{A}/'+p,recursive=True)];assert q,p;return sorted(q)[0]
def baca(p):
    if p not in _c:
        r=subprocess.run(['ffmpeg','-v','error','-i',f1(p),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True);y=np.frombuffer(r.stdout,np.float32).astype(float);_c[p]=y/np.abs(y).max()
    return _c[p]
sr=lambda x,c,k:sosfilt(butter(2,c,k,fs=SR,output='sos'),x)
def lap(p,v=1.,t=0.,d=1.,pra=.02,a=None,hp=0,lp=0,sp=1.,pudar=.5):# satu lapisan. pra: mulai sekian detik sebelum puncak; a: mulai di detik tertentu
    y=baca(p);e=np.convolve(y*y,np.ones(441)/441,'same');i=int(a*SR) if a is not None else max(0,int(e.argmax()-pra*SR))
    n=int(d*SR*sp);x=y[i:i+n].copy()
    if sp!=1:x=resample(x,int(len(x)/sp))
    if hp:x=sr(x,hp,'high')
    if lp:x=sr(x,lp,'low')
    m=min(len(x),int(.003*SR));x[:m]*=np.linspace(0,1,m);k=int(len(x)*pudar);x[-k:]*=np.linspace(1,0,k)**1.5;return x/np.abs(x).max()*v,t
pita=butter(4,[350,9000],'band',fs=SR,output='sos')# kira-kira yang benar-benar keluar dari speaker HP
def rakit(*L,cepat=0,gerus=1.6):
    n=max(int(t*SR)+len(x) for x,t in L);o=np.zeros(n)
    for x,t in L:i=int(t*SR);o[i:i+len(x)]+=x
    o=sr(o,45,'high');o=o-(.25 if cepat==1 else .7)*sosfilt(butter(1,140,'low',fs=SR,output='sos'),o)
    if cepat==1:# jurus: lebih terang dan diberi ekor ruang, supaya bunyi saat war menyambung dan tidak putus-putus
        o=o+.7*sosfilt(butter(1,3500,'high',fs=SR,output='sos'),o);m=int(.9*SR);e=np.random.default_rng(5).normal(size=m)*np.exp(-np.arange(m)/SR/.22);e=sosfilt(butter(2,[90,5200],'band',fs=SR,output='sos'),e);e/=np.sqrt((e**2).sum());b=fftconvolve(o,e);o=np.r_[o,np.zeros(m-1)]*1.;k=int(.02*SR);o[k:]+=.32*b[:-k];q=int(.3*SR);o[-q:]*=np.linspace(1,0,q)
    o/=np.abs(o).max()
    o=np.tanh(o*gerus)# sedikit digerus: nada tengahnya muncul, jadi ledakan tetap terdengar di speaker kecil
    if cepat:# buang ancang-ancang supaya bunyi jatuh pas dengan gerakannya
        f=np.sqrt(np.convolve(sosfilt(pita,o)**2,np.ones(441)/441,'same'));k=max(0,int(np.argmax(f>f.max()*.5)-.03*SR));o=o[k:].copy();m=int(.012*SR);o[:m]*=np.linspace(0,1,m)
    w=int(.12*SR);R=lambda y:np.sqrt(np.convolve(y*y,np.ones(w)/w,'same').max());o=o*min(.12/R(sosfilt(pita,o)),(.42 if cepat==1 else .3)/R(o))
    return np.where(np.abs(o)>.6,np.sign(o)*(.6+.34*np.tanh((np.abs(o)-.6)/.34)),o)
C='s1/150-combat*/150*/';M=C+'01_combat_melee/';R=C+'02_combat_ranged/';X=C+'03_exp*/';S=C+'04_magic*/';G='side/gun/';N='s10/75-cc0*/*/bfh1_';H='s12/37-hits*/**/hit%02d.mp3.flac';Q='s11/impact/**/qubodupImpact%s.flac';B='s8/medieval-sound-effects-weapon-textures/**/';Z='s12/swishes*/**/swish-%d.wav'
def senjata(dekat,jauh,d,g):# rekaman dekat diberi ekor dari rekaman jauh, seperti di lapangan terbuka
    a=[rakit(lap(G+x+'.flac',1,0,.45,.012),lap(G+jauh[i%len(jauh)]+'.flac',g,.012,d,.012,pudar=.8)) for i,x in enumerate(dekat)]
    return a,[rakit(lap(G+x+'.flac',1,0,d*1.1,.012,lp=3800,pudar=.8)) for x in jauh]
def efek():
    E={}
    for k,n,j,d,g in(('ar',['automatic/ak-47-near-shot1','automatic/ak-47-near-shot3','rifle/ar-15-near-shot1','rifle/ar-15-near-shot2'],['automatic/ak-47-mid-shot1','automatic/ak-47-mid-shot2','rifle/ar-15-mid-shot1'],.9,.42),
      ('smg',[f'automatic/ppsh-near-shot{i}' for i in(1,2,3,5)],['automatic/ppsh-mid-shot1','automatic/ppsh-mid-shot2','automatic/ppsh-mid-shot3'],.6,.36),
      ('dmr',['rifle/sks-near-shot1','rifle/sks-near-shot2','rifle/sks-near-shot4'],['rifle/sks-mid-shot1','rifle/sks-mid-shot2'],1.,.5),
      ('snp',['rifle/springfield-1917-3006-near-shot1','rifle/springfield-1917-3006-near-shot2','rifle/mosin-nagant-near-shot3'],['rifle/springfield-1917-3006-mid-shot1','rifle/springfield-1917-3006-mid-shot2'],1.6,.7),
      ('sg',['shotgun/mossberg-near-shot1','shotgun/mossberg-near-shot2','shotgun/model-12-near-shot2'],['shotgun/mossberg-mid-shot1','shotgun/mossberg-mid-shot2'],1.2,.5),
      ('pistol',['pistol/walther-ppq-near-shot1','pistol/walther-ppq-near-shot2','pistol/1911-45-near-shot1'],['pistol/walther-ppq-mid-shot1','pistol/bersa-mid-shot1'],.55,.34)):E[k],E[k+'_j']=senjata(n,j,d,g)
    E['granat']=[rakit(lap('s11/chunky*/*.mp3',1,0,3.,.03,pudar=.8),lap(X+'explosion_crunch_003*',.5,0,1.5)),rakit(lap('s9/explosions-4/explosion1_0.ogg',1,0,2.8,.03,pudar=.8),lap(X+'low_frequency_explosion_000*',.8,0,1.4,.1))]
    E['granat_j']=[rakit(lap('s11/explosion-somewhere-far/*.mp3',1,0,2.4,.12),lap('s9/explosions-4/explosion1_0.ogg',.35,0,1.6,.03,lp=1600,pudar=.8),gerus=3)]
    E['kilat']=[rakit(lap('s1/flash-bang*/*.wav',1,0,3.2,a=0.,pudar=.6))]
    E['molotov']=[rakit(lap(N+f'glass_breaking_0{i}.ogg',.8,0,.75),lap(S+f'Fire Spell Impact {j}*',1,.1,1.4,.15,pudar=.6),lap('s11/fire-crackling/fire-1.wav',.75,.3,2.3,a=.4,sp=1.05,pudar=.5)) for i,j in((3,3),(1,5))]
    E['asap']=[rakit(lap(Q%'Metal',.7,0,.2),lap('s3/compressed*/*0.ogg',1,.08,1.9,a=0.,lp=6500,pudar=.6))]
    E['lempar']=[rakit(lap(Z%i,1,0,.4,.12),lap(S+f'Wind Spell Impact {j}_*',.35,.03,.35,.05,hp=400),cepat=2) for i,j in((3,3),(8,5))]
    E['knock']=[rakit(lap(M+'impact_punch_heavy_002*',1,0,.4),lap(Q%'Meat02',.6,.03,.4),lap(N+'falling_06.ogg',.22,.22,.4)),rakit(lap(M+'impact_punch_heavy_003*',1,0,.4),lap(Q%'Meat01',.6,.0,.45),lap(N+'falling_03.ogg',.2,.25,.4))]
    E['bangkit']=[rakit(lap('ken/50-rpg*/**/cloth1.ogg',1,0,.5,a=0.),lap('ken/50-rpg*/**/beltHandle1.ogg',.5,.25,.5,a=0.))]
    E['zona']=[rakit(lap('s11/their-coming*/theircoming_0.ogg',1,0,2.8,a=9.,hp=180,lp=3500,pudar=.6),cepat=2,gerus=5)]
    # ---- jurus Moba Phone menurut bendanya: potongan dimulai tepat sebelum hantamannya
    el=lambda n,ii,d=1.2,pra=.14,**k:[rakit(lap(S+f'{n} Spell Impact {i}_*',1,0,d,pra,pudar=.75,**k),cepat=1) for i in ii]
    E['j_api']=el('Fire',(1,3,5));E['j_es']=el('Ice',(2,4,5));E['j_air']=el('Water',(2,3,5));E['j_angin']=el('Wind',(1,3,5));E['j_batu']=el('Earth',(1,3,4));E['j_alam']=el('Plant',(1,2,5))
    E['j_petir']=[rakit(lap(S+'HeavyZap*',.7,0,.7),lap(S+f'Lightning Spell Impact {i}_*',1,0,1.3,.1,pudar=.75),cepat=1) for i in(1,4,5)]
    E['j_cahaya']=[rakit(lap(S+f'Healing Spell Impact {i}_*',.55,0,1.1,.12,lp=7000,pudar=.7),lap(S+f'EMP_0{j}*',1,.02,1.,.02,pudar=.8),cepat=1) for i,j in((15,2),(7,3))]
    E['j_gelap']=[rakit(lap(f's12/3-dark*/**/fout-0{i}.flac',.6,0,1.2,.12,lp=5000,pudar=.75),lap(X+f'GravityBomb_0{i}*',1,.02,.8,.02),cepat=1) for i in(1,2)]
    E['j_bilah']=[rakit(lap(M+a,.55,0,.4,.05),lap(Q%'Meat02',.8,.07,.35),lap(M+b,.8,.06,.35),lap('side/sword/clash/'+c,.3,.05,.5,lp=9000),cepat=1) for a,b,c in(('knife_slice_4*','Impact_01*','seax-katana*1.flac'),('knife_slice2*','impact_punch_medium_003*','sabre-katana*1.flac'),('knife_slice_4*','impact_punch_medium_000*','seax-norse*1.flac'))]
    E['j_tumpul']=[rakit(lap(M+f'impact_punch_heavy_00{i}*',1,.05,.5),lap(X+f'BlastImpact_0{j}*',.7,.05,.6),lap(Z%k,.25,0,.3,.06),cepat=1) for i,j,k in((0,1,2),(1,3,5),(4,2,9))]
    E['j_panah']=[rakit(lap(B+a,1,0,.35),lap(B+b,.5,.06,.5,.12),lap(Q%'Wood',.45,.2,.3),cepat=1) for a,b in(('Crossbow Shoot.wav','Crossbow Bolt Passby.wav'),('English Longbow Shoot.wav','Scythian Recurve Heavy Arrow Pass.wav'))]
    E['j_dorong']=[rakit(lap(Z%i,.8,0,.45,.12),lap(S+f'Wind Spell Impact {j}_*',.7,.02,.7,.08,pudar=.8),lap(M+'impact_punch_medium_002*',.5,.16,.35),cepat=1) for i,j in((6,5),(11,3))]
    E['j_logam']=[rakit(lap(Q%'Metal',1,0,.4),lap('side/sword/clash/axe-katana*%d.flac'%i,.5,0,.7,lp=8000),lap(M+'impact_punch_medium_001*',.8,0,.35),cepat=1) for i in(1,2)]
    E['perisai']=[rakit(lap(N+f'metal_hit_0{i}.ogg',.7,0,.45),lap(S+f'Healing Spell Impact {j}_*',.5,.02,.9,.1,lp=5000,pudar=.8),lap(M+'Impact_02*',.7,0,.25),cepat=1) for i,j in((2,13),(5,7))]
    E['pulih']=[rakit(lap(S+f'Healing Spell Impact {i}_*',1,0,1.3,.16,lp=8000,pudar=.75),cepat=1) for i in(1,9)]
    E['pamungkas']=[rakit(lap(X+f'explosion_crunch_00{i}*',1,0,1.6,pudar=.8),lap(X+'low_frequency_explosion_001*',.6,0,1.,.05),lap('s9/25-cc0*/*/cannon_0%d.ogg'%(i+1),.7,0,.8,.02,pudar=.8),cepat=1) for i in(3,4)]
    E['pukul']=[rakit(lap(M+f'impact_punch_medium_00{i}*',1,0,.3),lap('side/sword/clash/'+c,.22,0,.25),cepat=1) for i,c in((0,'seax-katana*2.flac'),(1,'sabre-katana*2.flac'),(3,'spear-katana*1.flac'),(4,'seax-norse*2.flac'))]
    E['menara']=[rakit(lap(R+f'HeavyShot_0{i}*',1,0,.6),lap(R+f'ZapLauncher_0{i}*',.45,0,.8),cepat=1) for i in(1,2)]
    E['kill']=[rakit(lap(M+'Impact_01*',1,0,.24),lap(X+'BlastImpact_02*',.9,0,.7),lap('side/sword/clash/norse-sword-katana*1.flac',.45,0,1.,pudar=.8),cepat=1)]
    E['naga']=[rakit(lap('s9/cc0-deep*/*.wav',1,0,3.4,.35,pudar=.6))];E['kura']=[rakit(lap('s9/cc0-deep*/*.wav',.7,0,2.2,.3,sp=1.3,pudar=.6),lap(S+'Earth Spell Impact 5_*',.9,0,1.4,.4))]
    E['runtuh']=[rakit(lap('s11/chunky*/*.mp3',.9,0,2.6,pudar=.8),lap(N+'rock_breaking_01.ogg',.5,.1,1.1),lap(N+'rock_falling_01.ogg',.4,.5,.9),lap(N+'rock_falling_03.ogg',.35,.95,.85))]
    E['sasaran']=[rakit(lap('s11/their-coming*/theircoming3_0.ogg',1,0,2.,a=0.,pudar=.7),lap(X+'low_frequency_explosion_001*',.6,0,1.,.05))]
    E['mulai']=[rakit(lap('s11/their-coming*/theircoming3_0.ogg',1,0,2.8,a=0.,pudar=.5),lap(X+'explosion_crunch_004*',.5,0,1.5))]
    ap='s10/applause-in*/*.wav';E['sorak']=[rakit(lap('s8/cheers-0/*.ogg',1,0,1.7,a=.2,pudar=.6),lap(ap,.45,0,2.2,a=20.,pudar=.8))];E['gempar']=[rakit(lap('s8/cheers-0/*.ogg',1,0,1.7,a=.2),lap('s8/cheers-0/*.ogg',.8,.5,1.9,a=.2,sp=.92),lap(ap,.8,0,3.6,a=32.,pudar=.7))]
    return E
def putar(p,a,d,s=.8,lp=0,rata=0):# suasana yang berulang mulus
    y=baca(p);i=int(a*SR);n=int(d*SR);x=int(s*SR);z=y[i:i+n+x].copy()
    if lp:z=sr(z,lp,'low')
    if rata:w=int(.4*SR);z/=np.sqrt(np.convolve(z*z,np.ones(w)/w,'same'))+1e-3
    r=np.linspace(0,1,x);z[:x]=z[:x]*np.sqrt(r)+z[n:n+x]*np.sqrt(1-r);z=z[:n];return z/np.abs(z).max()*.7
def simpan(nm,o,br,**k):
    L=len(o)/SR
    if k.get('putar'):e=int(.2*SR);o=np.r_[o[-e:],o,o[:e]]
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,f'{W}/x.mp3'],input=o.astype(np.float32).tobytes(),check=True);b=open(f'{W}/x.mp3','rb').read()
    open(f'game/suara/{nm}.js','w').write(f'Suara.isi({json.dumps(nm)},{json.dumps(dict(k,L=round(L,5)))},"{base64.b64encode(b).decode()}")\n');print(nm,round(L,1),'dtk',len(b)>>10,'KB')
if __name__=='__main__':
    sys.path.insert(0,'alat');v=sys.argv[:];sys.argv[1:]=[W];import suara as U;sys.argv[:]=v
    E=efek();T=U.efek()
    for k in('klik','pilih','ban','detik','koin','putus'):x=np.asarray(T[k],float);E[k]=[x/np.abs(x).max()*.8]
    P={};L=[];t=0.
    for k,V in E.items():
        P[k]=[]
        for x in V:m=int(.004*SR);x[-m:]*=np.linspace(1,0,m);g=np.zeros(int(.06*SR));P[k].append([round(t,4),round(len(x)/SR,4)]);L+=[x,g];t+=(len(x)+len(g))/SR
    simpan('efek',np.concatenate(L),'96k',peta=P)
    simpan('l_arena',putar('s9/crowd-shouting*/*.ogg',3,12,1.5,lp=3000),'56k',putar=1);simpan('l_pesawat',putar('s9/joes*/plane.wav',.5,4.8,.9,rata=1),'56k',putar=1);simpan('l_angin',putar('s10/wind-whoosh*/*.ogg',0.,5.1,.8,rata=1),'56k',putar=1)
    if len(sys.argv)>2:# contoh bunyi satu per satu untuk didengar
        import pickle;pickle.dump({k:v for k,v in E.items()},open(sys.argv[2],'wb'))
