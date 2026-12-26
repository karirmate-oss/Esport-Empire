"""Potong aset battle royale: peta, medan (air, jenis tempat), senjata, barang, ikon. pakai: aset_br.py <peta> <senjata> <barang> <ikon>"""
import sys,cv2,json,numpy as np
from PIL import Image
P=cv2.imread(sys.argv[1]);S=2048/1932
Image.fromarray(cv2.cvtColor(cv2.resize(P,(1536,1536),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)).save('game/b/peta.webp',quality=66)
N=128;big=cv2.resize(P,(1024,1024),interpolation=cv2.INTER_AREA);h=cv2.cvtColor(big,cv2.COLOR_BGR2HSV);air=((h[...,0]>84)&(h[...,0]<120)&(h[...,1]>95)).astype(np.uint8)
air=cv2.morphologyEx(air,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));air=cv2.morphologyEx(air,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(air);air=np.isin(lab,[i for i in range(1,n) if st[i][4]>900]).astype(np.uint8)
cv2.rectangle(air,(330,330),(700,700),0,-1)
f=1024/1932;R=[(0,640),(150,625),(250,680),(330,700),(410,705),(475,745),(530,805),(590,865),(618,950),(605,1040),(585,1120),(625,1200),(700,1258),(745,1330),(820,1395),(868,1450),(885,1540),(868,1640),(868,1740),(868,1860)]
cv2.polylines(air,[np.array([(int(x*f),int(y*f)) for x,y in R])],False,1,int(46*f))
BR=[((410,765),(505,650)),((560,968),(665,968)),((670,1345),(795,1240)),((800,1450),(895,1385)),((810,1645),(950,1645))]
for a,b in BR:cv2.line(air,tuple(int(v*f) for v in a),tuple(int(v*f) for v in b),0,int(44*f))
g=cv2.resize(air.astype(np.float32),(N,N),interpolation=cv2.INTER_AREA)>.5
k=np.full((N,N),'.',dtype='<U1')
def kot(x0,y0,x1,y1,c):k[int(y0/1932*N):int(y1/1932*N)+1,int(x0/1932*N):int(x1/1932*N)+1]=c
# r = batu/gunung, h = hutan, b = bangunan
sm=cv2.resize(P,(N,N),interpolation=cv2.INTER_AREA);hs=cv2.cvtColor(sm,cv2.COLOR_BGR2HSV)
k[(hs[...,0]>32)&(hs[...,0]<75)&(hs[...,2]<78)]='h';k[(hs[...,1]<62)&(hs[...,2]>95)]='r'
k[int(620/1932*N):,:][k[int(620/1932*N):,:]=='r']='.';k[:,int(870/1932*N):][k[:,int(870/1932*N):]=='r']='.'
for q in[(665,625,1310,1318),(505,470,725,660),(1290,180,1580,560),(1330,420,1745,600),(320,1395,595,1625),(240,860,400,1080),(1350,1350,1590,1590),(915,1490,1245,1740),(1430,740,1560,820),(1480,930,1620,1040),(1470,1150,1570,1230),(200,1620,290,1710),(1085,410,1175,500),(1160,1400,1230,1450),(680,1530,740,1600)]:kot(*q,'b')
k[g]='~'
open('game/medan.js','w').write('// dibuat alat/aset_br.py dari peta: ~ air, b bangunan, h hutan, r batu, . terbuka\nconst MEDAN="'+''.join(''.join(r) for r in k)+'";\nif(typeof module!=="undefined")module.exports=MEDAN;\n')
c=cv2.resize(P,(768,768));
for y in range(N):
    for x in range(N):
        q=k[y,x]
        if q!='.':
            col={'~':(255,0,0),'b':(0,0,255),'h':(0,160,0),'r':(200,200,200)}[q];x0,y0=x*6,y*6;c[y0:y0+6,x0:x0+6]=c[y0:y0+6,x0:x0+6]*.5+np.array(col)*.5
cv2.imwrite('/tmp/r/medan.png',c)
# lembar magenta
def lembar(f,nama,sz,ub=None):
    a=cv2.imread(f).astype(np.float32);bg=np.median(a[:20].reshape(-1,3),0);b,gg,r=a[...,0],a[...,1],a[...,2]
    al=1-np.clip((np.minimum(r,b)-gg)/(min(bg[2],bg[0])-bg[1]),0,1);al[al<.1]=0;al[al>.9]=1;H,W=al.shape
    for i,nm in enumerate(nama):
        if not nm:continue
        y,x=i//4*H//4,i%4*W//4;q=al[y:y+H//4,x:x+W//4];z=a[y:y+H//4,x:x+W//4]
        z=np.clip((z-(1-q[...,None])*bg)/np.maximum(q[...,None],.05),0,255);sp=np.maximum(np.minimum(z[...,2],z[...,0])-z[...,1],0)*(q<.95);z[...,2]-=sp;z[...,0]-=sp
        if ub and nm in ub:z=ub[nm](z,q)
        ys,xs=np.where(q>.3);o=np.dstack([z[...,::-1],q*255])[ys.min():ys.max()+1,xs.min():xs.max()+1].clip(0,255).astype(np.uint8)
        im=Image.fromarray(o,'RGBA');im.thumbnail((sz,sz),Image.LANCZOS);im.save(f'game/b/{nm}.webp',quality=86)
def hue(z,fn):
    h=cv2.cvtColor(z.astype(np.uint8),cv2.COLOR_BGR2HSV);h=fn(h);return cv2.cvtColor(h,cv2.COLOR_HSV2BGR).astype(np.float32)
def peti(z,q):
    def f(h):
        m=(h[...,1]>70);bl=m&(h[...,0]>90)&(h[...,0]<130);rd=m&((h[...,0]<12)|(h[...,0]>168));h[...,0][bl]=22;h[...,0][rd]=78;h[...,1][rd]=(h[...,1][rd]*.65).astype(np.uint8);return h
    return hue(z,f)
def kaleng(z,q):
    def f(h):h[...,0][:]=62;h[...,1]=np.maximum(h[...,1],150);return h
    H,W=q.shape;y=slice(int(H*.17),int(H*.83));o=z.copy();o[y]=hue(z,f)[y];return o
def motor(z,q):
    H,W=q.shape;cy,cx=int(.425*H),int(.5*W);r=int(.027*W);m=np.zeros((H,W),np.uint8);cv2.circle(m,(cx,cy),r,255,-1);return cv2.inpaint(z.astype(np.uint8),m,5,cv2.INPAINT_TELEA).astype(np.float32)
lembar(sys.argv[2],[f'w{i}' for i in range(16)],150)
lembar(sys.argv[3],['v_jip','v_sedan','v_motor','v_perahu','pesawat','parasut','peti','jarah','helm','rompi','ransel','medkit','perban','minum','granat','asap'],110,{'peti':peti,'minum':kaleng,'v_motor':motor})
lembar(sys.argv[4],['r_igl','r_frag','r_sup','r_sct','c_rot','c_tahan','c_serang','c_mundur','g_cepat','g_pinggir','g_agresif','turun','duel','revive','gugur','juara'],96)
