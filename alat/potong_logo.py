"""Potong 5 lembar logo sponsor (5 kolom x 4 baris, urut nomor) jadi simbol tanpa tulisan.  pakai: potong_logo.py lembar1 .. lembar5
Argumen ke-6 dan ke-7: lembar revisi (10 dan 9 logo) pengganti simbol yang terlalu mirip merek aslinya."""
import cv2,sys,os,numpy as np
from PIL import Image
TAHAN=[27,39,57,60,63,66,79,81,84,85,86,89,90,91,92,94,95,96,98]
os.makedirs('game/s',exist_ok=True);T=[]
for f in os.listdir('game/s'):os.remove('game/s/'+f)
for k,p in enumerate(sys.argv[1:6]):
    im=np.array(Image.open(p).convert('RGBA'));H,W=im.shape[:2]
    if im[...,3].min()>250:
        bg=(im[...,:3].min(2)>248).astype(np.uint8);_,lab=cv2.connectedComponents(bg);im[...,3]=np.where(lab==lab[2,2],0,255)
    A=im[...,3]>24;r=A.any(1)
    # batas baris dan kolom: garis kosong terdekat dari pembagian rata
    def bts(n,L,ax):
        s=A.sum(ax);o=[0]
        for i in range(1,n):
            c=L*i//n;w=L//(n*3);seg=s[c-w:c+w];z=np.flatnonzero(seg==seg.min());o.append(c-w+int(z[np.argmin(abs(z-w))]))
        return o+[L]
    Y=bts(4,H,1)
    for i in range(20):
        no=k*20+i+1;y0,y1=Y[i//5],Y[i//5+1];B=A[y0:y1];s=B.sum(0);c=i%5;X=[0]
        for j in range(1,5):
            q=W*j//5;w=W//14;seg=s[q-w:q+w];z=np.flatnonzero(seg==seg.min());X.append(q-w+int(z[np.argmin(abs(z-w))]))
        X.append(W);cel=im[y0:y1,X[c]:X[c+1]].copy();a=cel[...,3]>24;ys=np.flatnonzero(a.sum(1)>1);t,b=ys[0],ys[-1]+1
        row=a.sum(1)>1;gap=[];g=None
        for y in range(t+(b-t)*45//100,b):
            if not row[y]:g=y if g is None else g
            elif g is not None:gap.append((g,y));g=None
        if gap:b=gap[1 if no==1 and len(gap)>1 else 0][0]  # keranjang Indomart punya roda terpisah
        a=a[t:b];xs=np.flatnonzero(a.any(0));m=Image.fromarray(cel[t:b,xs[0]:xs[-1]+1]);z=132/max(m.size);m=m.resize((max(1,round(m.width*z)),max(1,round(m.height*z))),3)
        o=Image.new('RGBA',(144,144),(0,0,0,0));o.paste(m,((144-m.width)//2,(144-m.height)//2));T.append(o)
        if no not in TAHAN:o.save(f'game/s/{no}.webp',quality=86,method=6)
def potong2(p,kol,bar,no):
    A=np.array(Image.open(p).convert('RGBA'));H,W=A.shape[:2]
    for i,n in enumerate(no):
        r,c=divmod(i,kol);q=A[H*r//bar:H*(r+1)//bar,W*c//kol:W*(c+1)//kol].copy();ys,xs=np.nonzero(q[...,3]>24);assert xs.min()>2 and xs.max()<q.shape[1]-3 and ys.min()>2
        m=Image.fromarray(q[ys.min():ys.max()+1,xs.min():xs.max()+1]);z=132/max(m.size);m=m.resize((round(m.width*z),round(m.height*z)),3);o=Image.new('RGBA',(144,144),(0,0,0,0));o.paste(m,((144-m.width)//2,(144-m.height)//2));T[n-1]=o;o.save(f'game/s/{n}.webp',quality=86,method=6)
potong2(sys.argv[6],5,2,TAHAN[:10]);potong2(sys.argv[7],5,2,TAHAN[10:])
S=Image.new('RGB',(20*100,5*100),'white')
for i,o in enumerate(T):q=o.resize((92,92));S.paste(q,((i%20)*100+4,(i//20)*100+4),q)
S.save('/tmp/lg.png');print(len(os.listdir('game/s')),'logo',sum(os.path.getsize('game/s/'+f) for f in os.listdir('game/s'))//1024,'KB')
