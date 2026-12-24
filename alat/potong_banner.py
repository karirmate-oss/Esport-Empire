"""Potong lembar notifikasi kill menjadi 12 banner berukuran sama; pusat slot diukur dari lubang transparan aslinya.  pakai: potong_banner.py lembar.png game/k"""
import cv2,sys,os,json,numpy as np
from PIL import Image
im=np.array(Image.open(sys.argv[1]).convert('RGBA'));os.makedirs(sys.argv[2],exist_ok=True)
N="slain first double triple maniac savage spree mega unstoppable shutdown turtle lord".split();H,W=im.shape[:2];S=W/1660
Y=[243,594,943,1292,1642,1991];X=[(130,700),(960,1529)];G=[]
for i,n in enumerate(N):
    c=[]
    for x in X[i%2]:
        m=(im[...,3]<128).astype(np.uint8);x0,y0=int(x*S),int(Y[i//2]*S);q=m[y0-90:y0+90,x0-90:x0+90].copy()
        _,lab,st,ce=cv2.connectedComponentsWithStats(q,connectivity=4);k=lab[90,90];assert k;w,h,a=st[k,2],st[k,3],st[k,4]
        assert w<150 and h<150,(n,w,h);c.append((x0-90+st[k,0]+w/2,y0-90+st[k,1]+h/2,w,h,a/(3.1416*w*h/4)))
    G.append((n,c))
hw,up,dn=412,168,150
for n,((ax,ay,aw,ah,af),(bx,by,bw,bh,bf)) in G:
    cx,cy=round((ax+bx)/2),round((ay+by)/2);x0=cx-hw;p=np.zeros((up+dn,hw*2,4),np.uint8);s0,s1=max(0,x0),min(W,cx+hw);p[:,s0-x0:s1-x0]=im[cy-up:cy+dn,s0:s1]
    p[p[...,3]<5]=0;t=[int(p[z,...,3].max()) if z is not None else 0 for z in(0,-1)];e=[int(p[:,0,3].max()),int(p[:,-1,3].max())]
    Image.fromarray(p).save(f'{sys.argv[2]}/{n}.webp',quality=92,method=6,exact=False)
    print(n,'slot kiri',round(ax-x0,1),round(ay-cy+up,1),aw,ah,round(af,2),'kanan',round(bx-x0,1),round(by-cy+up,1),bw,bh,'tepi',t,e)
