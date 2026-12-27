"""Lemari piala dan foto manajer untuk layar profil. Tekstur kayu dan foto manajer diambil dari gambar rancangan milik pemilik proyek; susunan rak dibuat di sini.
pakai: python3 alat/lemari.py <gambar rancangan>"""
import sys,cv2,numpy as np
A=cv2.imread(sys.argv[1]).astype(np.float32);W,H=1240,680;rng=np.random.default_rng(4)
rata=lambda t,k:t/(cv2.GaussianBlur(t,(0,0),k)+1e-3)
tegak=rata(A[312:400,1440:2000],26)[:, :]            # serat tegak, bagian dinding belakang yang bersih
datar=rata(A[1296:1385,940:2110],22)                  # serat mendatar, papan bawah
def kayuT(w,h,g):# serat tegak ditarik memanjang, tiap petak memakai potongan berbeda
    x=int(rng.integers(0,max(1,tegak.shape[1]-min(w,540))));t=tegak[:,x:x+min(w,540)];t=cv2.resize(t,(w,h*2),interpolation=cv2.INTER_CUBIC)[int(rng.integers(0,h)):][:h]
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);xx+=5*np.sin(yy/h*3+g)+3*np.sin(yy/47+g*2);return np.clip(cv2.remap(t,xx,yy,1,borderMode=cv2.BORDER_REFLECT),.55,1.5)
def kayuD(w,h):t=cv2.resize(datar,(max(w,1170),max(h,89)));return np.clip(t[:h,:w],.6,1.45)
K=np.array([42,51,67],np.float32);O=np.zeros((H,W,3),np.float32)
O[:]=np.array([38,46,60])*.92*kayuD(W,H)             # rangka luar
def garis(x0,y0,x1,y1,c):O[y0:y1,x0:x1]=c
B=26;D=30;x0,y0,x1,y1=B,B,W-B,H-B-D
O[:B]*=np.linspace(1.25,.9,B)[:,None,None];O[y1:]*=np.linspace(.8,1.05,H-y1)[:,None,None]
g=np.linspace(0,1,x1-x0)[None,:,None];emas=np.array([74,128,164])*(.75+.5*np.exp(-((g-.3)/.25)**2)+.3*np.exp(-((g-.8)/.2)**2))
O[y0:y0+5,x0:x1]=emas;O[y1-5:y1,x0:x1]=emas*.8;v=np.linspace(1.15,.7,y1-y0)[:,None,None]*np.array([74,128,164]);O[y0:y1,x0:x0+5]=v;O[y0:y1,x1-5:x1]=v
x0+=5;y0+=5;x1-=5;y1-=5;T=14;L=x1-x0;c1=x0+int(L*.292);c2=x1-int(L*.292);tg=(y0+y1)//2
def petak(a,b,c,d):# satu ruang rak dilihat sedikit dari depan: dinding belakang, sisi, lantai, lampu di atas
    w,h=c-a,d-b;s=20;at=16;lt=26;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);R=K*kayuT(w,h,a*.01+b*.02)
    cx=(xx-w/2)/(w/2);lm=.34+1.75*np.exp(-np.maximum(yy-at,0)/(70+h*.12))*(1-.45*cx**4)+.34*np.exp(-((yy-h*.62)/(h*.3))**2)*(1-.6*cx**2)
    R=R*lm[...,None]*np.array([.9,1,1.08])
    ki=(xx<s)&(yy>at*xx/s)&(yy<h-lt*xx/s);ka=(xx>w-1-s)&(yy>at*(w-1-xx)/s)&(yy<h-lt*(w-1-xx)/s);la=(yy>=h-lt)&~ki&~ka;at_=(yy<at)&~ki&~ka
    dt=np.array([40,50,68],np.float32)*kayuD(w,h)
    for m,k in((ki,.62+.5*np.exp(-yy/90)),(ka,.62+.5*np.exp(-yy/90)),(la,.75+1.0*np.clip((yy-(h-lt))/lt,0,1)*.45+.4*(1-cx**2)),(at_,.4+.25*yy/at)):R=np.where(m[...,None],dt*k[...,None],R)
    R[h-lt:h-lt+2,s:w-s]*=.55;R[at:at+3,s+8:w-s-8]=np.array([196,232,255]);R=np.maximum(R,0)
    gl=np.zeros((h,w),np.float32);gl[at:at+3,s+8:w-s-8]=1;R+=cv2.GaussianBlur(gl,(0,0),9)[...,None]*np.array([120,170,215])*1.3;O[b:d,a:c]=R
def papan(a,b,c,d,dtg=0):
    O[b:d,a:c]=np.array([42,53,72])*(kayuT(c-a,d-b,3) if dtg else kayuD(c-a,d-b))
    if dtg:O[b:d,a:c]*=(.7+.5*np.linspace(1,0,c-a))[None,:,None]
    else:O[b:b+2,a:c]*=1.9;O[d-3:d,a:c]*=.5
for a,c in((x0,c1),(c2,x1)):petak(a,y0,c,tg-6);petak(a,tg+8,c,y1);papan(a,tg-6,c,tg+8)
petak(c1+T,y0,c2-T,y1);papan(c1,y0,c1+T,y1,1);papan(c2-T,y0,c2,y1,1)
O=np.clip(O,0,255).astype(np.uint8);cv2.imwrite('game/g/lemari.webp',O,[cv2.IMWRITE_WEBP_QUALITY,84])
m=A[212:744,70:516].astype(np.uint8);k=np.zeros(m.shape[:2],np.uint8);k[416:496,226:300]=255;k[366:404,118:142]=255# lambang di jas dibuang; lambang klub pemain ditaruh di situ oleh game
m=cv2.inpaint(m,k,7,cv2.INPAINT_TELEA);cv2.imwrite('game/g/manajer.webp',cv2.resize(m,(402,480),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,88])
