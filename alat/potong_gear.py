"""Potong lembar perlengkapan jadi game/aset/gear_001.png .. gear_079.png dan training_room_lv1.png .. lv5.png.
pakai: potong_gear.py ruang hp1_20 hp21_40 headset cooler kursi meja internet hp_revisi"""
import cv2,sys,os,imagequant,numpy as np
from PIL import Image
A=sys.argv[1:];O='game/aset';os.makedirs(O,exist_ok=True)
for f in os.listdir(O):os.remove(f'{O}/{f}')
def belah(m,n,ax):   # batas n bagian: jalur paling kosong di sekitar pembagian rata
    s=m.sum(ax).astype(float);L=len(s);o=[0]
    for i in range(1,n):
        c=L*i//n;w=L//(n*3);z=np.flatnonzero(s[c-w:c+w]==s[c-w:c+w].min());o.append(c-w+int(z[np.argmin(abs(z-w))]))
    return o+[L]
def simpan(im,p):
    imagequant.quantize_pil_image(im,dithering_level=1.0,max_colors=256,min_quality=0,max_quality=100).save(p,optimize=True)
S=360
def lembar(p,kol,bar,no,n,ids=None):
    im=np.array(Image.open(p).convert('RGBA'))
    if im[...,3].min()>250:raise SystemExit(p+' tidak transparan')
    a=im[...,3]>20;Y=belah(a,bar,1);k=0
    for r in range(bar):
        X=belah(a[Y[r]:Y[r+1]],kol,0)
        for c in range(kol):
            if k>=n:return
            cel=im[Y[r]:Y[r+1],X[c]:X[c+1]].copy();m=(cel[...,3]>20).astype(np.uint8);q,lab,st,_=cv2.connectedComponentsWithStats(m)
            for i in range(1,q):   # buang serpihan kecil
                if st[i,4]<60:cel[lab==i]=0
            ys,xs=np.nonzero(cel[...,3]>20);assert len(ys)>4000,(p,k)
            assert xs.min()>0 or c==0,(p,k,'terpotong');g=Image.fromarray(cel[ys.min():ys.max()+1,xs.min():xs.max()+1]);z=min(1.0,(S-16)/max(g.size))
            if z<1:g=g.resize((round(g.width*z),round(g.height*z)),Image.LANCZOS)
            f=Image.new('RGBA',(S,S),(0,0,0,0));f.paste(g,((S-g.width)//2,(S-g.height)//2));simpan(f,f'{O}/gear_{ids[k] if ids else no+k:03}.png');k+=1
for p,(k,b,no,n) in zip(A[1:],[(5,4,1,20),(5,4,21,20),(5,2,41,10),(4,2,51,8),(4,2,59,7),(3,2,66,6),(4,2,72,8)]):lembar(p,k,b,no,n)
# revisi HP: gear 38, 23, 24, 29 sampai 33, 26
lembar(A[8],3,3,0,9,[38,23,24,29,30,31,32,33,26])
# ruang latihan: 5 segi enam di latar polos
im=cv2.imread(A[0]);H,W=im.shape[:2]
for i in range(5):
    x0,x1=W*i//5+6,W*(i+1)//5-6;c=im[:,x0:x1];bg=c[20:120,40:-40].reshape(-1,3).mean(0);d=np.abs(c.astype(float)-bg).max(2);m=(d>22).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)));_,lab,st,_=cv2.connectedComponentsWithStats(m);j=1+st[1:,4].argmax();x,y,w,h=st[j,:4]
    cn,_=cv2.findContours((lab==j).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);hu=cv2.convexHull(max(cn,key=cv2.contourArea));al=np.zeros(c.shape[:2],np.uint8);cv2.fillPoly(al,[hu],255);al=cv2.GaussianBlur(cv2.erode(al,np.ones((3,3))),(3,3),0)
    r=np.dstack([cv2.cvtColor(c,cv2.COLOR_BGR2RGB),al])[y:y+h,x:x+w];r[r[...,3]==0]=0;Image.fromarray(r).save(f'{O}/training_room_lv{i+1}.png',optimize=True);print('ruang',i+1,w,h)
F=sorted(os.listdir(O));print(len(F),sum(os.path.getsize(f'{O}/{f}') for f in F)//1024,'KB')
