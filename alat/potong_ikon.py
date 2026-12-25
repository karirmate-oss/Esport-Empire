"""Potong 3 lembar ikon (magenta, grid 4x4) dan 1 lembar kartu divisi. pakai: potong_ikon.py <menu.jpg> <latihan.jpg> <navigasi.jpg> <divisi.jpg>
Hasil: game/g/i_<nama>.webp dan game/g/dv<1-3>.webp. Prompt: alat/prompt_ikon.py"""
import sys,numpy as np,cv2
from PIL import Image,ImageOps
baca=lambda f:np.array(ImageOps.exif_transpose(Image.open(f)).convert('RGB')).astype(np.float32)
N=["latihan meta hero taktik fasilitas gear siaran timnas kas sponsor pemilik divisi panduan trofi riwayat klub".split(),"str met coa psi fis ist ind scr mek mak lan tf uang fans rep sta".split(),"home roster liga match menu r0 r1 r2 r3 r4 hp hs cl kr mj kunci".split()]
CAHAYA={"ind","scr","lan","tf"}# bercahaya dan tanpa warna ungu: sisa magenta dibuang di seluruh ikon
def kunci(a,n):
    m=np.minimum(a[...,0],a[...,2])-a[...,1];T=14 if n in CAHAYA else 70
    if n in CAHAYA:reg=m>T
    else:
        k,lb=cv2.connectedComponents((m>T).astype(np.uint8),connectivity=8);inti=np.unique(lb[m>215]);reg=np.isin(lb,inti[inti>0]);reg=cv2.dilate(reg.astype(np.uint8),np.ones((5,5),np.uint8))>0
    al=np.where(reg,np.clip(1-(m-10)/222,0,1),1);al=np.where(al<.06,0,al);q=al[...,None]
    rgb=np.where(q>.04,(a-(1-q)*np.array([255,0,255],np.float32))/np.maximum(q,.04),0)
    if n not in("ist","r2","match"):
        lb=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-14,0,None)*reg;rgb[...,0]-=lb*.9;rgb[...,2]-=lb*.9
    else:al=np.where(reg&(al<.45),al*al/.45,al)
    return np.dstack([np.clip(rgb,0,255),al*255]).astype(np.float32)
def kecil(q,n=112):
    f=q.copy();f[...,:3]*=f[...,3:]/255;f=cv2.resize(f,(n,n),interpolation=cv2.INTER_AREA);a=np.maximum(f[...,3:],1)/255;f[...,:3]/=a;return np.clip(f,0,255).astype(np.uint8)
for f,L in zip(sys.argv[1:4],N):
    A=baca(f);H,W=A.shape[:2]
    for i,n in enumerate(L):
        r,c=divmod(i,4);o=kunci(A[r*H//4:(r+1)*H//4,c*W//4:(c+1)*W//4],n);ys,xs=np.where(o[...,3]>60);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]
        if n=="met":# sasaran merah putih biru diganti hijau toska supaya tidak mirip perisai tokoh terkenal
            h=cv2.cvtColor(np.clip(o[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2HSV);u=((h[...,0]<11)|(h[...,0]>168)|((h[...,0]>95)&(h[...,0]<125)))&(h[...,1]>60);h[...,0][u]=np.where((h[...,0][u]>95)&(h[...,0][u]<125),84,88);o[...,:3]=cv2.cvtColor(h,cv2.COLOR_HSV2RGB)
        if n in('roster','ind','psi'):o[...,:3]=255*(np.clip(o[...,:3],0,255)/255)**.62# siluet gelap dicerahkan supaya terbaca di panel gelap
        if n in('hs','kr','mj','coa','r0','taktik','fasilitas'):o[...,:3]=255*(np.clip(o[...,:3],0,255)/255)**.78
        z=int(max(o.shape[:2])*1.02);q=np.zeros((z,z,4),np.float32);y,x=(z-o.shape[0])//2,(z-o.shape[1])//2;q[y:y+o.shape[0],x:x+o.shape[1]]=o;Image.fromarray(kecil(q)).save(f'game/g/i_{n}.webp',quality=90,method=6)
D=ImageOps.exif_transpose(Image.open(sys.argv[4])).convert('RGB');w,h=D.size
for i in range(3):
    x=int(w*i/3)+12;D.crop((x,int(h*.03),int(w*(i+1)/3)-12,h)).resize((400,int(400*h*.97/(w/3-24))),Image.LANCZOS).save(f'game/g/dv{i+1}.webp',quality=82,method=6)
