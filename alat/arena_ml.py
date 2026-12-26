"""Arena Mobile Legends 2.5D: gambar latar (game/m/arena.webp) dan tabel posisi simulasi ke gambar (game/arena.js).
pakai: python3 alat/arena_ml.py /tmp/r/bersih.png"""
import cv2,numpy as np,sys,json
I=cv2.imread(sys.argv[1]);H,W=I.shape[:2]
L=[[[9,91],[9,24],[24,9],[91,9]],[[9,91],[91,9]],[[9,91],[76,91],[91,76],[91,9]]]
def pos(l,t):
    q=np.array(L[l],float);d=np.linalg.norm(np.diff(q,axis=0),axis=1);s=t*d.sum()
    for i,e in enumerate(d):
        if s<=e+1e-9:return tuple(q[i]+(q[i+1]-q[i])*s/e)
        s-=e
T={0:[(387,1200),(435,955),(400,575),(795,250),(1215,292),(1505,272)],1:[(690,1262),(858,1160),(975,1020),(1355,770),(1428,618),(1632,470)],2:[(752,1532),(1086,1532),(1561,1560),(1945,1216),(1873,820),(1878,574)]}
C=[((9,91),(499,1455)),((91,9),(1800,350)),((9,24),(405,490)),((16.5,16.5),(478,355)),((24,9),(630,268)),((76,91),(1680,1530)),((83.5,83.5),(1812,1440)),((91,76),(1925,1320)),((50,50),(1160,890)),((34,34),(852,590)),((66,66),(1465,1215)),
((24,62),(725,970)),((27,46),(545,750)),((40,74),(1080,1080)),((56,78),(1205,1240)),((76,38),(1590,800)),((73,54),(1790,1015)),((60,26),(1190,665)),((44,22),(1105,545)),
((28,41),(640,560)),((41,28),(800,440)),((48,40),(1060,790)),((61,52),(1405,1065)),((59,72),(1530,1330)),((72,59),(1705,1240)),((15,17),(455,345)),((17,15),(545,268)),((83,85),(1800,1480)),((85,83),(1885,1395)),
((2,98),(276,1592)),((98,2),(1937,212)),((0,100),(255,1615)),((100,0),(1960,190)),((0,0),(300,200)),((100,100),(2030,1640))]
for l in T:
    for t,p in zip((.13,.27,.4,.6,.73,.87),T[l]):C.append((pos(l,t),p))
A=np.array([c[0]for c in C],float);B=np.array([c[1]for c in C],float);n=len(A)
U=lambda r:np.where(r>0,r*r*np.log(r+1e-9),0)
K=U(np.linalg.norm(A[:,None]-A[None],axis=2))+np.eye(n)*float(sys.argv[2] if len(sys.argv)>2 else 12);P=np.c_[np.ones(n),A];M=np.block([[K,P],[P.T,np.zeros((3,3))]]);w=np.linalg.solve(M,np.r_[B,np.zeros((3,2))])
f=lambda q:np.c_[U(np.linalg.norm(q[:,None]-A[None],axis=2)),np.ones(len(q)),q]@w
N=41;g=np.linspace(0,100,N);X,Y=np.meshgrid(g,g);G=f(np.c_[X.ravel(),Y.ravel()]);J=G.reshape(N,N,2)
dt=np.gradient(J,axis=1)[...,0]*np.gradient(J,axis=0)[...,1]-np.gradient(J,axis=1)[...,1]*np.gradient(J,axis=0)[...,0];print('lipatan',(dt<=0).sum(),'galat maks',np.abs(f(A)-B).max().round(1))
# latar: tinggi 420, lebar 966 satuan layar; sisi luar dipantulkan lalu digelapkan
SY=.222;SX=.2553;CX=1175;Y0=150;ph=420/SY;pw=966/SX;x0=int(CX-pw/2);y0=int(Y0-58/SY);x1=int(x0+pw);y1=int(y0+ph)
l,t,r,b=-x0,-y0,x1-W,y1-H;E=cv2.copyMakeBorder(I,max(0,t),max(0,b),max(0,l),max(0,r),cv2.BORDER_REFLECT_101).astype(np.float32)
h,wd=E.shape[:2];x=np.arange(wd)-l;m=np.clip(np.minimum(x+60,W+60-x)/330,0,1);m=m*m*(3-2*m);E=E*m[None,:,None]+np.array([26,23,12],np.float32)*(1-m[None,:,None])
cv2.imwrite('game/m/arena.webp',cv2.resize(E,None,fx=.75*1.0,fy=.75,interpolation=cv2.INTER_AREA).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
D=[[round(float((p[0]-CX)*SX),1),round(float((p[1]-Y0)*SY+58),1)]for p in G]
open('game/arena.js','w').write('"use strict";/* dibuat alat/arena_ml.py: posisi simulasi 0..100 ke layar, x dari tengah, y dari atas, layar setinggi 420 */\nconst Arena=(()=>{const N=41,D='+json.dumps(D,separators=(',',':')).replace('],[',';').replace('[[','"').replace(']]','"')+'.split(";").map(p=>p.split(",").map(Number));return(x,y)=>{x=Math.max(0,Math.min(99.999,x))/2.5;y=Math.max(0,Math.min(99.999,y))/2.5;const i=x|0,j=y|0,u=x-i,v=y-j,k=j*N+i,a=D[k],b=D[k+1],c=D[k+N],d=D[k+N+1],f=q=>(a[q]*(1-u)+b[q]*u)*(1-v)+(c[q]*(1-u)+d[q]*u)*v;return[f(0),f(1)]}})();\n')
V=I.copy()
for i in range(0,N,2):
    cv2.polylines(V,[J[i].astype(int)],0,(200,200,200),1);cv2.polylines(V,[J[:,i].astype(int)],0,(200,200,200),1)
for k in range(3):cv2.polylines(V,[f(np.array([pos(k,z)for z in np.linspace(0,1,80)])).astype(int)],0,(255,255,255),5)
for a in f(A):cv2.circle(V,tuple(a.astype(int)),12,(0,220,255),-1)
cv2.imwrite('/tmp/r/peta_cek.jpg',cv2.resize(V,(1500,1125)))
