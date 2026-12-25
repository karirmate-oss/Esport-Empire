"""Potong lembar logo turnamen berlatar magenta. pakai: potong_logo_turnamen.py <resmi.jpg> <lokal.jpg>  -> game/g/t_<kode>.webp"""
import sys,numpy as np,cv2
from PIL import Image,ImageOps
R=['micc','mdl','mct','wc','mpl','msc','ni','ai','we','m'];L=[f'l{i}' for i in range(15)]
def potong(f,N,kol,baris):
    a=np.array(ImageOps.exif_transpose(Image.open(f)).convert('RGB')).astype(np.float32);H,W=a.shape[:2]
    m=np.minimum(a[...,0],a[...,2])-a[...,1];k=(m>205).astype(np.uint8);n,lb,st,_=cv2.connectedComponentsWithStats(k,connectivity=8);bg=np.isin(lb,[i for i in range(1,n) if st[i,4]>60])
    d=cv2.distanceTransform((~bg).astype(np.uint8),cv2.DIST_L2,5);al=np.where(bg,0,np.where(d<6,np.clip((225-m)/120,0,1),1))
    al=np.maximum(al,np.where(d>=6,1,0));q=al[...,None];rgb=np.where((q>.05)&(q<.999),(a-(1-q)*np.array([255,0,255]))/np.maximum(q,.05),a)
    e=(d<7)&(al>0);sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-70,0,None)*e;rgb[...,0]-=sp*.6;rgb[...,2]-=sp*.6
    o=np.dstack([np.clip(rgb,0,255),al*255]).astype(np.uint8)
    for i,nm in enumerate(N):
        x,y=i%kol,i//kol;s=o[H*y//baris:H*(y+1)//baris,W*x//kol:W*(x+1)//kol];M=(s[...,3]>90).astype(np.uint8);n2,l2,s2,_=cv2.connectedComponentsWithStats(M);kp=np.isin(l2,[j for j in range(1,n2) if s2[j,4]>250]);ys,xs=np.where(kp);s=s[max(0,ys.min()-3):ys.max()+4,max(0,xs.min()-3):xs.max()+4]
        c=Image.fromarray(s);z=max(c.size);k2=Image.new('RGBA',(z,z));k2.paste(c,((z-c.width)//2,(z-c.height)//2));k2.resize((160,160),Image.LANCZOS).save(f'game/g/t_{nm}.webp',quality=90,method=6)
if sys.argv[1]=='negara':potong(sys.argv[2],['sea','asg','enc','iesf'],2,2)
else:potong(sys.argv[1],R,5,2);potong(sys.argv[2],L,5,3)
