"""Memotong dua lembar efek skin match. pakai: python3 alat/skin_efek.py <lembar moba.png> <lembar royale.webp>"""
import cv2,numpy as np,sys
def simpan(I,b,f,t):
    x0,y0,x1,y1=b;c=I[y0:y1,x0:x1].astype(np.float32);a=c[...,3];ys,xs=np.where(a>14);s=slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1);c=c[s]
    k=t/max(c.shape[:2]);q=c[...,3:]/255;p=cv2.resize(c[...,:3]*q,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);A=cv2.resize(c[...,3],None,fx=k,fy=k,interpolation=cv2.INTER_AREA)[...,None]
    h,w=A.shape[:2];y,x=np.mgrid[0:h,0:w];e=np.clip(np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/22.,0,1)[...,None];A=np.where(A<150,A*e,A*np.clip(e*3,0,1));o=np.concatenate([p/np.maximum(A/255,1e-3),A],2);cv2.imwrite(f,np.clip(o,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86]);print(f,o.shape)
I=cv2.imread(sys.argv[1],-1);k=I.shape[1]/2576
for i,(a,b)in enumerate([(0,527),(530,1019),(1019,1571),(1572,2050),(2070,2576)]*2):simpan(I,(int(a*k),0 if i<5 else int(715*k),int(b*k),int(700*k)if i<5 else I.shape[0]),f'game/m/fx{i}.webp',300)
I=cv2.imread(sys.argv[2],-1);n=I.shape[0]/1932
R=[(0,60,655,600),(700,60,1300,600),(1310,60,1932,600),(0,640,640,1250),(645,640,1295,1250),(1320,680,1932,1290),(0,1320,660,1932),(665,1320,1290,1932),(1300,1320,1932,1932)]
for i,b in enumerate(R):simpan(I,[int(v*n)for v in b],f'game/b/fx{i}.webp',300)
