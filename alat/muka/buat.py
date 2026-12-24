"""Pabrik muka: mencampur 36 potret dasar menjadi banyak orang.
Kepala (rambut, bentuk muka) dari potret A, mata-hidung-mulut dari potret B, lalu warna rambut, warna kulit, dan kacamata.
Butuh /tmp/sel_*.png dan /tmp/lm.json (alat/muka/titik.py)."""
import numpy as np,cv2,json
from PIL import Image
from scipy.spatial import Delaunay
LM={k:np.array(v,np.float32) for k,v in json.load(open('/tmp/lm.json')).items()};IM={k:np.array(Image.open(f'/tmp/sel_{k}.png').convert('RGB')) for k in LM}
OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
# titik dalam: alis, mata, hidung, mulut, pipi
ALS=[70,63,105,66,107,336,296,334,293,300,46,53,52,65,55,285,295,282,283,276];MAT=[33,160,158,133,153,144,362,385,387,263,373,380];HID=[168,6,197,195,5,4,1,2,98,327,48,278,64,294];MUL=[61,39,37,0,267,269,291,405,314,17,84,181,13,14];PIP=[50,280,205,425,117,346,18,200]
DLM=ALS+MAT+HID+MUL+PIP;L_=lambda a:a@np.array([.299,.587,.114],np.float32);ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
Y,X=np.mgrid[:560,:560].astype(np.float32)
def sejajar(b,a):   # kesamaan bentuk b -> a memakai mata dan mulut
    i=MAT+MUL;p,q=b[i],a[i];pc,qc=p.mean(0),q.mean(0);P,Q=p-pc,q-qc;s=np.sqrt((Q**2).sum()/(P**2).sum());U,_,V=np.linalg.svd(P.T@Q);R=(U@V).T;return (b-pc)@R.T*s+qc
def rambut(k):
    a=IM[k];L=L_(a.astype(np.float32));top=LM[k][10];hsv=cv2.cvtColor(a,cv2.COLOR_RGB2HSV);kr=a.max(2).astype(int)-a.min(2);m=((L<74)&((kr<30)|(L<40))).astype(np.uint8);dagu=LM[k][152][1];m[int(dagu-30):][L[int(dagu-30):]>50]=0
    if k[0]!='w':m[int(dagu-8):]=0
    else:m[int(dagu+150):]=0
    al=np.zeros_like(m);
    for q in(ALS[:10][:5]+ALS[10:15],ALS[5:10]+ALS[15:]):cv2.fillConvexPoly(al,cv2.convexHull(LM[k][q].astype(np.int32)),1)
    mata=np.zeros_like(m)
    for q in(MAT[:6],MAT[6:]):cv2.fillConvexPoly(mata,cv2.convexHull(LM[k][q].astype(np.int32)),1)
    m[cv2.dilate(mata,np.ones((9,9)))>0]=0;m2=m.copy();m2[al>0]=0
    n,lb,st,_=cv2.connectedComponentsWithStats(m2);t=np.zeros_like(m);y0=int(max(0,top[1]-60))
    for j in range(1,n):
        if st[j,4]>900 and st[j,1]<top[1]+10:t[lb==j]=1
    return t,al
RB={k:rambut(k) for k in IM}
def warp(b,src,dst):
    tri=Delaunay(dst).simplices;o=np.zeros_like(b);
    for t in tri:
        s,d=src[t].astype(np.float32),dst[t].astype(np.float32);x0,y0=np.floor(d.min(0)).astype(int);x1,y1=np.ceil(d.max(0)).astype(int)+1;x0,y0=max(0,x0),max(0,y0);x1,y1=min(560,x1),min(560,y1)
        if x1<=x0 or y1<=y0:continue
        M=cv2.getAffineTransform(s,d-np.float32([x0,y0]));w=cv2.warpAffine(b,M,(x1-x0,y1-y0),flags=1,borderMode=cv2.BORDER_REFLECT);m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillConvexPoly(m,np.round(d-[x0,y0]).astype(np.int32),1);r=o[y0:y1,x0:x1];r[m>0]=w[m>0] if o.ndim==3 else w[m>0]
    return o
def campur(A,B,mix=.6):
    a=IM[A];la=LM[A]
    if A==B:return a.copy(),la
    lb=sejajar(LM[B],la);T=la.copy();T[DLM]=la[DLM]+(lb[DLM]-la[DLM])*mix;T[[468,473]]=la[[468,473]]+(lb[[468,473]]-la[[468,473]])*mix
    dst=np.vstack([T[DLM],la[OV]]);src=np.vstack([LM[B][DLM],LM[B][OV]]);w=warp(IM[B],src,dst);hb=warp(RB[B][0]*255,src,dst)
    m=np.zeros((560,560),np.uint8);c=la[OV].mean(0);poly=c+(la[OV]-c)*[.84,.88];top=T[ALS[:10]][:,1].min()-13;poly[:,1]=np.maximum(poly[:,1],top);cv2.fillPoly(m,[cv2.convexHull(poly.astype(np.int32))],255)
    k=cv2.getStructuringElement(2,(9,9));m[cv2.dilate(RB[A][0],k)>0]=0;m[cv2.dilate((hb>90).astype(np.uint8),k)>0]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(15,15)))
    # samakan warna kulit dulu, lalu tempel halus
    sk=(m>0)&(L_(w.astype(np.float32))>70)&(L_(a.astype(np.float32))>70);wf=w.astype(np.float32);wf=wf*(np.median(a[sk],0)/np.median(w[sk],0));w=np.clip(wf,0,255).astype(np.uint8)
    ys,xs=np.nonzero(m);ct=(int(xs.min()+xs.max())//2,int(ys.min()+ys.max())//2);return cv2.seamlessClone(w,a,m,ct,cv2.NORMAL_CLONE),T
WR={'hitam':None,'cokelat':(82,54,38),'madu':(118,82,52),'pirang':(168,134,90),'merah':(104,42,36),'perak':(138,140,146),'biru':(44,58,96)}
def warnai(o,A,wr,kul):
    f=o.astype(np.float32);L=L_(f)
    if kul:
        hsv=cv2.cvtColor(o,cv2.COLOR_RGB2HSV);z=((hsv[...,0]<22)&(hsv[...,1]>48)&(L>62)).astype(np.uint8);ov=np.zeros_like(z);cv2.fillConvexPoly(ov,cv2.convexHull(LM[A][OV].astype(np.int32)),1);z[(ov>0)&(L>62)]=1;z[RB[A][0]>0]=0;z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,np.ones((5,5))).astype(np.float32);z=cv2.GaussianBlur(z,(0,0),2.2)[...,None]
        g=np.array({'gelap':(.80,.755,.715),'terang':(1.10,1.13,1.17)}[kul],np.float32);f=f*(1-z)+np.clip(f*g,0,250)*z;L=L_(f)
    if WR[wr]:
        L0=L_(IM[A].astype(np.float32));kr=IM[A].max(2).astype(np.float32)-IM[A].min(2);t=cv2.dilate(RB[A][0],np.ones((5,5))).astype(np.float32);t=cv2.GaussianBlur(t,(0,0),1.2);z=(t*(1-ss(L0,60,112))*(1-ss(kr,26,52)*ss(L0,38,56)))[...,None];c=np.array(WR[wr],np.float32);b=cv2.GaussianBlur(L0,(0,0),1)[...,None]
        f=f*(1-z)+np.clip(c*(.30+(L0[...,None]/60)*.80),0,255)*z
        al=cv2.GaussianBlur(RB[A][1].astype(np.float32),(0,0),3)[...,None]*.35*(1-ss(L,60,110))[...,None];f=f*(1-al)+c*.55*al
    return np.clip(f,0,255).astype(np.uint8)
def kaca(o,T,j):
    r=np.linalg.norm(T[473]-T[468]);u=(T[473]-T[468])/r;v=np.array([-u[1],u[0]]);S=3;big=cv2.resize(o,(560*S,560*S),interpolation=1);lap=np.zeros(big.shape[:2],np.uint8);wc={'bulat':(28,26,30),'kotak':(20,20,24),'emas':(170,132,70),'bening':(196,190,184)}[j];q=lambda p:tuple(np.round(p*S*16).astype(int));w=int({'bulat':3.4,'kotak':4.4,'emas':2.6,'bening':3.6}[j]*S)
    R=[]
    for e in(T[468],T[473]):
        c=e+v*r*.035;t=np.linspace(0,2*np.pi,72)[:-1];n=2 if j in('bulat','emas') else 4;rx,ry=(r*.385,r*.36) if j=='bulat' else(r*.40,r*.355) if j=='emas' else(r*.42,r*.30);cx,sx=np.cos(t),np.sin(t);p=c+(np.sign(cx)*np.abs(cx)**(2/n))[:,None]*rx*u+(np.sign(sx)*np.abs(sx)**(2/n))[:,None]*ry*v;R.append((c,rx))
        cv2.polylines(lap,[np.round(p*S*16).astype(np.int32)],True,255,w,cv2.LINE_AA,4)
    a,b=R[0][0]+u*R[0][1],R[1][0]-u*R[1][1];m=(a+b)/2-v*r*.05;cv2.polylines(lap,[np.round(np.array([a-v*2,m,b-v*2])*S*16).astype(np.int32)],False,255,w,cv2.LINE_AA,4)
    for(c,x),s,i in((R[0],-1,127),(R[1],1,356)):cv2.line(lap,q(c+u*s*x-v*3),q(T[i]+v*2),255,int(w*.9),cv2.LINE_AA,4)
    z=(cv2.resize(lap,(560,560),interpolation=cv2.INTER_AREA)/255.)[...,None]*(.96 if j!='bening' else .72);bay=cv2.GaussianBlur(np.roll(z[...,0],5,0),(0,0),3)[...,None]*.28;f=o*(1-bay);return np.clip(f*(1-z)+np.array(wc,np.float32)*z,0,255).astype(np.uint8)
def orang(A,B,wr='hitam',kul='',kc='',mix=.6):
    o,T=campur(A,B,mix);o=warnai(o,A,wr,kul);return kaca(o,T,kc) if kc else o

# kaus: dibuat tembus pandang berisi bayangan saja, supaya satu gambar bisa dipakai semua warna klub
def kaus(A):
    a=IM[A].astype(np.float32);hsv=cv2.cvtColor(IM[A],cv2.COLOR_RGB2HSV);hj=A in('w1','w6','w11');L=L_(a);m=((hsv[...,1]<52)&(L>(38 if hj else 50))&(L<112)&(Y>(30 if hj else 330))).astype(np.uint8)
    m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7))),cv2.MORPH_OPEN,np.ones((11,11)));n,lb,st,_=cv2.connectedComponentsWithStats(m);z=np.zeros_like(m)
    for j in range(1,n):
        if st[j,4]>1500 and st[j,1]+st[j,3]>545:z[lb==j]=1
    return cv2.GaussianBlur(z.astype(np.float32),(0,0),1.6)
KS={k:kaus(k) for k in IM if k[0]!='s'}
def berlapis(o,A,lebar=1.0):
    z=KS[A][...,None];q=((L_(IM[A].astype(np.float32))/78)**1.15)[...,None];gel=np.clip(1-q,0,1);ter=np.clip((q-1)*.35,0,.6);al=(1-z)+z*np.maximum(gel,ter);pm=o*(1-z)+z*np.where(q>1,255*ter,0);rgb=np.where(al>.003,pm/np.maximum(al,.003),0)
    im=np.dstack([np.clip(rgb,0,255),al*255]).astype(np.uint8);im=cv2.warpAffine(im,np.float32([[lebar,0,280*(1-lebar)],[0,1,0]]),(560,560),flags=2,borderMode=cv2.BORDER_REPLICATE)
    return Image.fromarray(im[24:484,50:510],'RGBA').resize((160,160),3)

if __name__=='__main__':
    cv2.setNumThreads(1)
    import random,os,sys
    random.seed(77);O='game/g';P=['p1','p3','p4','p6','p7','p8','p9','p10','p12'];W=['w1','w3','w4','w5','w6','w8','w9','w10','w11'];BP=P+['s1','s7'];BW=['w1','w3','w4','w6','w8','w9','w10','w11','s3','s6','s8'];HJ={'w1','w6','w11'};PUCAT={'p4','p7','w5','w8','w9','w11'}
    HR=['hitam']*30+['cokelat']*5+['madu']*2+['pirang','merah','perak','biru'];KC=['']*14+['bulat','kotak','emas','bening']
    for f in os.listdir(O):
        if f[0] in 'pws' and f[1].isdigit():os.remove(f'{O}/{f}')
    def daftar(n,HA,HB,luar):
        ada=set();L=[]
        while len(L)<n+luar:
            x=len(L)>=n;A=random.choice([a for a in HA if a in PUCAT and a not in HJ] if x else HA);B=random.choice(HB);h='hitam' if A in HJ else random.choice(['cokelat','cokelat','madu','pirang']) if x else random.choice(HR);kc=random.choice(KC);kul='terang' if x else random.choice(['','','gelap'] if A not in PUCAT else ['','','','terang'] if A not in('w11',) else [''])
            kn=(x,A,B,h,kul if h=='hitam' else '')
            if kn in ada:continue
            ada.add(kn);L.append((A,B,h,kul,kc,random.uniform(.94,1.06)))
        return L
    for g,L in(('p',daftar(320,P,BP,40)),('w',daftar(160,W,BW,24))):
        for i,(A,B,h,k,c,l) in enumerate(L):berlapis(orang(A,B,h,k,c),A,l).save(f'{O}/{g}{i}.webp',quality=80,method=6)
        print(g,len(L))
    def simpan(n,A,B,h='hitam',k='',c='',mix=.6):Image.fromarray(orang(A,B,h,k,c,mix)).crop((50,24,510,484)).resize((160,160),3).save(f'{O}/{n}.webp',quality=82,method=6)
    X=[(a,b) for a in('s1','s2','s4','s7') for b in('s1','s2','s4','s7','s9','s10')];random.shuffle(X)
    for i,(a,b) in enumerate(X):simpan(f'c{i}',a,b,c=random.choice(['','','','emas','kotak']))
    for i,b in enumerate(('s3','s6','s8','s11','w10','w3')):simpan(f'd{i}','s3',b,c=['','','bulat','emas','',''][i])
    for n,a,B,c in((5,'s5',('p8','s1','s7','p12','p3','s9','p6','p9'),('kotak','bulat','emas','bening')),(6,'s6',('s6','s3','s8','s11','w10','w8','w3','w9'),('','','emas')),(7,'s7',('s7','s1','p8','s9','p3','s2','p12','p6'),('',)),(8,'s8',('s8','w8','w10','w3','s3','w9','s6','w4'),('','','bulat')),(9,'s9',('s9','s1','s2','s7','s10','p8','s4','p6'),('',))):
        for i,b in enumerate(B):simpan(f's{n}_{i}',a,b,c=c[i%len(c)])
    for i,(a,b,c) in enumerate((('s10','s10',''),('s11','s11',''),('s12','s12',''),('s10','s7','emas'),('s11','s3','bening'),('s10','s2','kotak'))):simpan(f'o{i}',a,b,c=c)
    F=[f for f in os.listdir(O) if f[0] in 'pwscdo' and f[1].isdigit()];print(len(F),sum(os.path.getsize(f'{O}/{f}') for f in F)//1024,'KB')
