"""Potong lembar logo tim (magenta) dan banner menang/kalah (hijau). pakai: potong_logo_tim.py <folder berisi g1..g11.jpg, ganti.jpg, banner.jpg>
Hasil: game/l/<100+n>.webp (200 tim dan cadangan), game/l/a<n>_<warna>.webp (20 pilihan awal x 7 warna), game/g/menang.webp, kalah.webp, game/logo.js"""
import sys,os,re,json,numpy as np,cv2;sys.path.insert(0,os.path.dirname(__file__))
from PIL import Image,ImageOps
from logo_tim_data import GB,GANTI,C0,C1,C2
D=sys.argv[1];os.makedirs('game/l',exist_ok=True)
baca=lambda f:np.array(ImageOps.exif_transpose(Image.open(f'{D}/{f}.jpg')).convert('RGB')).astype(np.float32)
def kunci(a):
    m=np.minimum(a[...,0],a[...,2])-a[...,1];k=(m>200).astype(np.uint8);n,lb,st,_=cv2.connectedComponentsWithStats(k,connectivity=8);besar=np.zeros(n,bool);besar[1:]=st[1:,4]>90;bg=besar[lb]
    d=cv2.distanceTransform((~bg).astype(np.uint8),cv2.DIST_L2,5);al=np.where(bg,0,np.where(d<7,np.clip((232-m)/130,0,1),1)).astype(np.float32);q=al[...,None]
    rgb=np.where((q>.05)&(q<.999),(a-(1-q)*np.array([255,0,255],np.float32))/np.maximum(q,.05),a);e=(d<9)&(al>0);sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-55,0,None)*e*np.clip((9-d)/5,0,1);rgb[...,0]-=sp*.75;rgb[...,2]-=sp*.75
    return np.dstack([np.clip(rgb,0,255),al*255]).astype(np.uint8)
# logo tanpa warna ungu atau merah muda: sisa magenta tembus pandang dibuang di seluruh bagian, bukan hanya di tepi
BERSIH={'Taal Embers','Riyadh Comets','Davao Titans','Laba-laba','Sinar RW 03','Ajman Five','Napi','Selat Dragons','Samudra','Penang Rush','Izmir Gulls','Harbin Frost','Topan Borneo','Tornado','Jeddah Reef','Sharjah Sands','Meteor','Manila Storm','Paus','Lijiang Mist','Anak Kos FC','Bakul Bubur','Bahia Drums','Pasukan Sahur','Singa Laut','Shenzhen Tide'}
def bersih(s,a):
    m=np.minimum(a[...,0],a[...,2])-a[...,1];al=np.clip(1-(m-12)/222,0,1);q=al[...,None];rgb=np.where(q>.04,(a-(1-q)*np.array([255,0,255],np.float32))/np.maximum(q,.04),0);lb=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-14,0,None);rgb[...,0]-=lb*.9;rgb[...,2]-=lb*.9
    return np.dstack([np.clip(rgb,0,255),np.minimum(np.where(al<.05,0,al)*255,255)]).astype(np.uint8)
def tepi(s,w,lebar=3.2):
    a=s[...,3].astype(np.float32)/255;p=cv2.copyMakeBorder(s,5,5,5,5,cv2.BORDER_CONSTANT,value=(0,0,0,0));a=p[...,3:].astype(np.float32)/255;d=cv2.distanceTransform((p[...,3]<128).astype(np.uint8),cv2.DIST_L2,5);g=np.clip(lebar+.5-d,0,1)[...,None]*.92;al=a+g*(1-a);rgb=(p[...,:3]*a+np.array(w,np.float32)*g*(1-a))/np.maximum(al,1e-3);return cv2.resize(np.clip(np.dstack([rgb,al*255]),0,255).astype(np.uint8),s.shape[1::-1],interpolation=cv2.INTER_AREA)
def gelap(s):
    d=cv2.distanceTransform((s[...,3]>128).astype(np.uint8),cv2.DIST_L2,5);k=(d>0)&(d<4);return float((s[...,:3][k]@np.array([.3,.59,.11])).mean())<78
def lembar(f,N,kol,bar):
    A=baca(f);o=kunci(A);H,W=o.shape[:2];M=(o[...,3]>90).astype(np.uint8);G=cv2.dilate(M,np.ones((7,7),np.uint8));n,lb,st,c=cv2.connectedComponentsWithStats(G);R={}
    sel=np.array([-1]+[min(bar-1,int(c[j][1]*bar/H))*kol+min(kol-1,int(c[j][0]*kol/W)) if st[j,4]>260 else -1 for j in range(1,n)]);Z=sel[lb]
    for i,nm in enumerate(N):
        k=Z==i;ys,xs=np.where(k&(M>0));y0,y1,x0,x1=max(0,ys.min()-2),ys.max()+3,max(0,xs.min()-2),xs.max()+3;s=(bersih(None,A[y0:y1,x0:x1]) if nm in BERSIH else o[y0:y1,x0:x1].copy());s[~k[y0:y1,x0:x1]]=0;z=max(s.shape[:2]);q=np.zeros((z,z,4),np.uint8);yy,xx=(z-s.shape[0])//2,(z-s.shape[1])//2;q[yy:yy+s.shape[0],xx:xx+s.shape[1]]=s;R[nm]=q
    return R
def kecil(q,n=168):
    f=q.astype(np.float32);f[...,:3]*=f[...,3:]/255;f=cv2.resize(f,(n,n),interpolation=cv2.INTER_AREA);a=np.maximum(f[...,3:],1)/255;f[...,:3]/=a;return np.clip(f,0,255).astype(np.uint8)
S={}
for g,(_,L) in enumerate(GB,1):S.update(lembar(f'g{g}',[x[0] for x in L],5,4))
S.update(lembar('ganti',GANTI,3,3))
# topi Alumni SMP 4: lambang yang mirip lambang resmi dihapus
q=S['Alumni SMP 4'];h=cv2.cvtColor(q[...,:3],cv2.COLOR_RGB2HSV);z=len(q);R0=np.zeros((z,z),np.uint8);cv2.ellipse(R0,(int(z*.37),int(z*.452)),(int(z*.125),int(z*.15)),0,0,360,255,-1);kot=((h[...,1]>45)|(h[...,2]<215)).astype(np.uint8)*255&R0;kot=cv2.dilate(kot,np.ones((9,9),np.uint8));q[...,:3]=cv2.inpaint(q[...,:3],kot,7,cv2.INPAINT_TELEA)
hexa=lambda x:np.array([int(x[i:i+2],16) for i in(1,3,5)],np.float32)
kod=lambda c:'#'+''.join(f'{int(round(v)):02x}' for v in c)
def lum(c):
    c=np.array(c)/255;c=np.where(c<=.03928,c/12.92,((c+.055)/1.055)**2.4);return float(c@[.2126,.7152,.0722])
def dominan(s):
    p=s[s[...,3]>200][:,:3].astype(np.uint8);hsv=cv2.cvtColor(p[None],cv2.COLOR_RGB2HSV)[0].astype(float);w=(hsv[:,1]/255)**1.4*(hsv[:,2]/255);w[(hsv[:,1]<55)|(hsv[:,2]<45)]=0
    if w.sum()<len(p)*.03:c=np.median(p[(hsv[:,2]>60)&(hsv[:,2]<225)],0)
    else:
        b=np.bincount((hsv[:,0]//6).astype(int)%30,w,30);b=b+.6*np.roll(b,1)+.6*np.roll(b,-1);i=int(b.argmax());dk=np.minimum((hsv[:,0]//6-i)%30,(i-hsv[:,0]//6)%30)<=1;ww=w*dk;c=(p*ww[:,None]).sum(0)/ww.sum()
    c=c.astype(float)
    while 1.05/(lum(c)+.05)<4.6:c*=.95
    while lum(c)<.035:c=c*1.06+3
    return c
COL=[hexa(x) for x in re.findall(r'\["(#\w{6})","#\w{6}"\]',re.search(r'const COL=.*',open('game/app.js').read()).group(0))]
urut=[n for _,L in GB for n,_ in L if not n.startswith('Awal')];cad=[x[0] for x in C0+C1+C2];W=[];K=[]
for i,n in enumerate(urut):
    s=kecil(S[n]);t=tepi(s,(205,216,226)) if gelap(s) else s;Image.fromarray(t).save(f'game/l/{100+i}.webp',quality=86,method=6);c=dominan(s);W.append(kod(c));hs=lambda c:np.array(cv2.cvtColor(np.uint8([[c]]),cv2.COLOR_RGB2LAB)[0,0],float)[1:];K.append(int(np.argmin([np.linalg.norm(hs(c)-hs(x)) for x in COL])))
# pilihan awal: biru dipetakan ke tujuh warna klub lewat terang gelapnya
for i in range(20):
    s=kecil(S[f'Awal {i+1}']);r=s[...,:3].astype(np.float32);g=(r@np.array([.3,.55,.15],np.float32))/255;sat=(r.max(2)-r.min(2));mid=float(np.median(g[(sat>95)&(s[...,3]>200)&(g>.25)]))
    for c,x in enumerate(COL):
        v=cv2.cvtColor(np.uint8([[x]]),cv2.COLOR_RGB2HSV)[0,0].astype(float);v[1]=min(255,v[1]*1.12+(0 if c==4 else 12));v[2]=min(255,v[2]*1.17+6);b=cv2.cvtColor(np.uint8([[v]]),cv2.COLOR_HSV2RGB)[0,0].astype(np.float32);gl=b*.17+np.array([4,6,12],np.float32)
        t=g[...,None];u=np.where(t<mid,gl+(b-gl)*np.clip(t/mid,0,1)**1.15,b+(255-b)*np.clip((t-mid)/(.97-mid),0,1));v=np.dstack([np.clip(u,0,255),s[...,3]]).astype(np.uint8);v=tepi(v,b+(255-b)*.72) if f'Awal {i+1}' in GANTI else v;Image.fromarray(v).save(f'game/l/a{i}_{c}.webp',quality=84,method=6)
# banner latar hijau, cahaya tembus pandang tetap halus
a=baca('banner');H=a.shape[0]
for n,y0,y1 in(('menang',0,H//2),('kalah',H//2,H)):
    s=a[y0:y1];hj=s[...,1]-np.maximum(s[...,0],s[...,2]);al=np.clip((1-(hj-6)/225-.05)/.95,0,1);q=al[...,None];rgb=np.where(q>.02,(s-(1-q)*np.array([8,245,2],np.float32))/np.maximum(q,.02),0);k=np.clip((.985-al)/.12,0,1)[...,None];rgb=rgb*(1-k)+k*np.array([255,208,112] if n=='menang' else [214,46,36],np.float32);rgb[...,1]=np.minimum(rgb[...,1],np.maximum(rgb[...,0],rgb[...,2])*.93);yy=np.arange(len(al));tp=np.clip(np.minimum(yy,len(al)-1-yy)/70,0,1)[:,None];al=np.where(al<.97,al*tp,al);o=np.dstack([np.clip(rgb,0,255),al*255]).astype(np.uint8)
    kuat=cv2.morphologyEx((al>.9).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));ys,xs=np.where(kuat);x0,x1=xs.min()-10,xs.max()+10;p=(max(0,ys.min()-95),ys.max()+95);vv=np.arange(p[0],min(len(al),p[1]));fd=np.clip(np.minimum(vv-p[0],p[1]-vv)/80,0,1)[:,None];b2=o[p[0]:p[1],:,3];b2[:]=np.where(b2<246,b2*fd[:len(b2)],b2);o=o[max(0,p[0]):p[1],max(0,x0):x1];im=Image.fromarray(o);w=1100;im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(f'game/g/{n}.webp',quality=86,method=6)
open('game/logo.js','w').write('// Dibuat oleh alat/potong_logo_tim.py. Nomor logo = 100 + urutan. W = warna utama logo, K = warna klub terdekat, C = nomor pertama cadangan menurut nama.\nconst LOGO={N:'+json.dumps(urut,ensure_ascii=False,separators=(',',':'))+',W:'+json.dumps(W,separators=(',',':'))+',K:'+json.dumps(K,separators=(',',':'))+',C:'+json.dumps([urut.index(n) for n in cad],separators=(',',':'))+'};\nif(typeof module!=="undefined")module.exports=LOGO;\n')
print(len(urut),'logo tim,',len(cad),'cadangan')
