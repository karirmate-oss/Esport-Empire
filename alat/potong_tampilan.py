"""Potong gambar tampilan: layar masuk, 8 latar turnamen, staf, pemain pria dan wanita, 3 latar menu, 11 trofi.
pakai: potong_tampilan.py <judul> <latar> <staf> <pria> <wanita> <menu> <trofiB> <trofiA>
Kaus abu-abu pemain diwarnai sesuai 7 warna klub."""
import sys,os,numpy as np,cv2
from PIL import Image
A=sys.argv[1:];O='game/g';os.makedirs(O,exist_ok=True)
sv=lambda i,n,q=82:i.save(f'{O}/{n}.webp',quality=q,method=6)
buka=lambda f:Image.open(f).convert('RGB')
i=buka(A[0]);sv(i.resize((1720,round(1720*i.height/i.width)),3),'judul',80)
i=buka(A[1]);W=i.width//2;H=i.height//4
for k in range(8):x,y=k%2*W,k//2*H;sv(i.crop((x+7,y+7,x+W-7,y+H-7)).resize((800,396),3),f'lt{k+1}',76)
i=buka(A[5]);w,h=i.size
for n,(x,y) in{'klub':(0,0),'kantor':(1,0),'trofi':(0,1)}.items():
    X=int(w*(.5075 if x else 0));Y=int(h*(.511 if y else 0));sv(i.crop((X+3,Y+3,X+int(w*.4925),Y+int(h*.488))).resize((1000,558),3),'m_'+n,74)
COL=["4264c8","2f7d6c","7d62b5","b0623f","4a5672","a8485c","8a7434"]
def sel(f):
    i=buka(f);w,h=i.width/4,i.height/3
    for k in range(12):
        x,y=k%4*w,k//3*0+k//4*h
        yield i.crop((int(x+8),int(y+8),int(x+w-8),int(y+h-8))).resize((560,560),3)
kotak=lambda q:q.crop((50,24,510,484)).resize((160,160),3)
for k,q in enumerate(sel(A[2])):sv(kotak(q),f's{k+1}')
cek=[]
for f,g in((A[3],'p'),(A[4],'w')):
    for k,q in enumerate(sel(f)):
        hj=g=='w' and k in(0,5,10);a=np.array(q).astype(np.float32);hsv=cv2.cvtColor(np.array(q),cv2.COLOR_RGB2HSV);L=a.mean(2);Y,X=np.mgrid[:560,:560]
        # benih: kaus abu-abu tua di bagian bawah; rambut lebih gelap, latar lebih terang
        m=((hsv[...,1]<52)&(L>(38 if hj else 50))&(L<112)&(Y>(30 if hj else 330 if g=='p' else 340))).astype(np.uint8)
        m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7))),cv2.MORPH_OPEN,np.ones((11,11)));n,lb,st,_=cv2.connectedComponentsWithStats(m)
        z=np.zeros_like(m)
        for j in range(1,n):
            if st[j,4]>1500 and st[j,1]+st[j,3]>545:z[lb==j]=1
        z=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.6)[...,None]
        for c,x in enumerate(COL):
            T=np.array([int(x[u:u+2],16) for u in(0,2,4)],np.float32);b=T*(L[...,None]/78)**1.15;r=np.clip(a*(1-z)+b*z,0,255).astype(np.uint8);o=kotak(Image.fromarray(r));sv(o,f'{g}{k+1}_{c}',80)
            if c in(0,5):cek.append(o)
for f,N in((A[7],['lok','micc','ni','mdl','mct','ai']),(A[6],['wc','mpl','msc','we','m'])):
    i=Image.open(f).convert('RGBA');w,h=i.width/3,i.height/2
    for k,n in enumerate(N):
        x,y=k%3*w,k//3*h;q=i.crop((int(x),int(y),int(x+w),int(y+h)));a=np.array(q)[...,3];ys,xs=np.nonzero(a>20);assert xs.min()>3 and ys.min()>3 and xs.max()<q.width-4,n
        q=q.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1));z=420/max(q.width,q.height);q=q.resize((round(q.width*z),round(q.height*z)),3);o=Image.new('RGBA',(420,420));o.paste(q,((420-q.width)//2,420-q.height));sv(o,'tr_'+n,86)
s=Image.new('RGB',(12*110,4*110))
for k,o in enumerate(cek):s.paste(o.resize((110,110)),(k//2%12*110,(k//24*2+k%2)*110))
s.save('/tmp/muka.png');print(len(os.listdir(O)),'berkas',sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O))//1024,'KB')
