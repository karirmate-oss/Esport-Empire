"""Mengubah hasil render alat/profil3d.py menjadi aset game, dan membuat latar pecahan warna tiap skin profil.
pakai: python3 alat/profil_aset.py <folder hasil render>"""
import sys,cv2,numpy as np
D=sys.argv[1];G='game/g/';rng=np.random.default_rng(11);w=lambda n,i,q=82:cv2.imwrite(G+n+'.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q])
b=lambda n:cv2.imread(f'{D}/{n}.png',-1)
def pangkas(i,p=4):y,x=np.where(i[...,3]>12);return i[max(0,y.min()-p):y.max()+p,max(0,x.min()-p):x.max()+p]
w('lemari',b('lemari')[...,:3],80);w('panggung',pangkas(b('panggung')));w('tiang',pangkas(b('tiang')))
for k in'meu':i=pangkas(b('panji_'+k));w('panji_'+k,cv2.resize(i,None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA))
for k in('kmgc','kmwc','kmgo','kmpl','kmnc'):
    i=pangkas(b('tr_'+k),2);n=max(i.shape[:2]);o=np.zeros((n,n,4),np.uint8);x=(n-i.shape[1])//2;o[n-i.shape[0]:,x:x+i.shape[1]]=i;w('tr_'+k,cv2.resize(o,(420,420),interpolation=cv2.INTER_CUBIC),86)
def latar(W,H,dasar,terang,emas,letak,vig=1):# letak: pecahan (x,y,panjang,tebal,emas?)
    y,x=np.mgrid[0:H,0:W].astype(np.float32);B=np.array(dasar,np.float32)*(1.15-.5*np.hypot(x/W-.55,y/H-.35))[...,None];nz=cv2.GaussianBlur(rng.normal(size=(H,W)).astype(np.float32),(0,0),.8)
    for px,py,L,t,g in letak:
        a=np.radians(-47);d=np.array([np.cos(a),np.sin(a)]);n=np.array([-d[1],d[0]]);p=np.array([px*W,py*H]);L*=W;t*=W
        P=[p-n*t*.5,p+d*L*.72-n*t*.42,p+d*L+n*t*rng.uniform(-.1,.3),p+d*L*.55+n*t*.5,p+d*L*.1+n*t*.62,p-d*L*.06+n*t*.2];m=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(m,[(np.array(P)*2).astype(np.int32)],255);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
        gr=((x-p[0])*d[0]+(y-p[1])*d[1])/L;c=np.array(emas if g else terang,np.float32)[None,None]*(.72+.42*gr+(.16 if g else .05)*nz)[...,None];sh=cv2.GaussianBlur(m,(0,0),W*.006);B*=(1-.35*sh)[...,None];B=B*(1-m[...,None])+c*m[...,None]
    return np.clip(B,0,255).astype(np.uint8)
E_=(92,166,206)
for k,d,t in(('lemari',(24,12,58),(44,26,122)),('arsip',(38,44,14),(70,84,30)),('sorot',(50,28,12),(104,62,24)),('dinding',(48,18,28),(104,34,72))):
    w('pfh_'+k,latar(480,170,d,t,E_,[(-.02,.75,.5,.12,0),(.02,.35,.36,.07,1),(.1,1.05,.42,.06,0),(-.05,1.2,.4,.05,1),(.72,1.1,.5,.13,1),(.8,.6,.4,.06,0),(.9,1.25,.4,.09,0)]),80)
w('pfb_lemari',latar(1100,494,(20,10,48),(34,18,84),E_,[(.86,1.1,.3,.05,0)]),70)
w('pfb_arsip',latar(1100,494,(34,38,12),(58,70,24),E_,[(-.02,.4,.35,.06,0),(.86,1.15,.42,.08,0),(.94,1.2,.4,.02,0)]),70)
w('pfb_sorot',latar(1100,494,(44,24,10),(78,46,18),E_,[(.2,.75,.62,.17,0),(.27,.42,.36,.07,1),(.86,1.2,.4,.13,1),(.79,1.16,.34,.018,1),(.72,1.25,.5,.09,0)]),70)
w('pfb_dinding',latar(1100,494,(40,14,24),(88,28,62),E_,[(.56,.98,.52,.07,0),(.63,.9,.42,.05,1),(.74,.98,.48,.09,0),(.86,.86,.36,.045,1),(.9,1.05,.4,.08,0)]),70)
