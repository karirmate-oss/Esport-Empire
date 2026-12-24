"""Potong logo judul dan empat tombol dari latar hijau. pakai: potong_judul.py <logo> <tombol>"""
import sys,numpy as np,cv2
from PIL import Image
def kunci(p):
    a=np.array(Image.open(p).convert('RGB')).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2];h=g-np.maximum(r,b);al=1-np.clip((h-12)/170,0,1)
    f=np.where(al[...,None]>.02,(a-(1-al[...,None])*np.array([0,255,0]))/np.maximum(al[...,None],.02),0);f[...,1]=np.minimum(f[...,1],np.maximum(f[...,0],f[...,2]));return np.dstack([np.clip(f,0,255),al*255]).astype(np.uint8)
def kotak(o):
    ys,xs=np.nonzero(o[...,3]>120);return o[ys.min():ys.max()+1,xs.min():xs.max()+1]
def simpan(o,n,w,q=88):
    i=Image.fromarray(o,'RGBA');i=i.resize((w,round(w*i.height/i.width)),3);i.save(f'game/g/{n}.webp',quality=q,method=6,exact=False);print(n,i.size)
simpan(kotak(kunci(sys.argv[1])),'logo',1000)
o=kunci(sys.argv[2]);n,lb,st,_=cv2.connectedComponentsWithStats((o[...,3]>120).astype(np.uint8));B=sorted((st[i] for i in range(1,n) if st[i,4]>50000),key=lambda s:s[1]);assert len(B)==4
for s,k in zip(B,('tb1','tb1b','tb2','tb2b')):x,y,w,h=s[:4];simpan(o[y:y+h,x:x+w],k,720)
