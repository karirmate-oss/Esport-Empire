"""Tema map Moba: lukisan tema dilekukkan ke bentuk arena yang sudah ada (game/m/arena.webp), jadi lane, sungai, hutan, dan turret tidak bergeser.
pakai: python3 alat/skin_moba.py <lukisan tema> <hasil.webp>"""
import cv2,numpy as np,sys
I=cv2.imread(sys.argv[1]);H,W=I.shape[:2];OW,OH=2837,1418
# titik arena sekarang (piksel arena.webp) -> titik yang sama di lukisan tema
C='''905,1176 410,1240|1891,342 2140,215|834,981 300,1017|859,795 305,790|848,514 312,445|911,330 440,265|1127,274 810,158|1449,295 1375,158|1664,290 1790,158
1052,1032 650,1097|1185,939 888,957|1273,844 1075,847|1407,756 1287,725|1545,670 1497,604|1615,560 1685,500|1761,436 1920,360
1105,1230 768,1322|1351,1232 1212,1322|1707,1240 1790,1328|1906,1159 2165,1230|1975,998 2293,1007|1955,702 2272,660|1942,515 2258,440
790,600 210,560|770,1000 165,1030|1050,1290 750,1400|1590,1275 1480,1395|2015,650 2380,560|2030,950 2400,1000|1280,215 1060,95|1720,215 1780,80|900,270 410,165|1945,1195 2200,1300|753,1274 200,1350|1987,246 2330,110
895,690 395,690|895,600 395,590|1200,310 1000,205|1540,310 1480,210|1400,1200 1300,1275|1700,1200 1700,1275|1910,640 2190,640|1915,900 2205,880
905,920 395,935|1045,950 655,985|1128,1030 808,1080|1165,1160 880,1240|1615,320 1685,190|1655,440 1755,350|1745,505 1912,440|1890,540 2165,475
1005,405 655,330|985,415 560,390|1180,515 912,462|1095,500 775,450|1260,500 1055,450|1175,440 910,355|1190,580 920,540|1400,680 1280,620|1310,745 1140,715|1180,680 860,625
1495,755 1435,720|1410,815 1300,800|1625,995 1685,1040|1555,1000 1540,1035|1700,1010 1825,1040|1620,915 1685,935|1650,1070 1685,1125|1810,1080 1990,1140|1625,810 1700,820|1780,960 1915,960|1870,1000 2130,1040
1068,808 722,800|945,640 460,590|1075,690 700,668|1350,900 1190,940|1430,1010 1355,1060|1725,680 1865,650|1720,790 1885,785|1870,850 2110,870|1439,573 1384,490|1350,480 1225,405
1230,385 1060,320|1560,1095 1540,1165|1050,370 690,290|1770,1130 1890,1200|1560,400 1545,270|1250,1100 1050,1180|1580,510 1600,440|1230,990 980,1010|1230,800 960,780|1590,680 1620,670|910,820 430,810|1890,660 2140,650|1080,890 790,910|1720,590 1780,545|1465,440 1400,350|1310,1050 1180,1090|1310,1180 1200,1250|1640,1185 1730,1255'''
P=np.array([[list(map(float,q.split(',')))for q in p.split()]for l in C.split('\n')for p in l.split('|')]);A,B=P[:,0],P[:,1];n=len(A)
S=100.
U=lambda r:np.where(r>0,r*r*np.log(r+1e-9),0)
a=A/S;K=U(np.linalg.norm(a[:,None]-a[None],axis=2))+np.eye(n)*float(sys.argv[3] if len(sys.argv)>3 else .6);Q=np.c_[np.ones(n),a];M=np.block([[K,Q],[Q.T,np.zeros((3,3))]]);w=np.linalg.solve(M,np.r_[B,np.zeros((3,2))])
f=lambda q:np.c_[U(np.linalg.norm(q[:,None]/S-a[None],axis=2)),np.ones(len(q)),q/S]@w
g=8;x=np.arange(0,OW+g,g);y=np.arange(0,OH+g,g);X,Y=np.meshgrid(x,y);G=f(np.c_[X.ravel(),Y.ravel()].astype(float)).reshape(len(y),len(x),2)
in_=(X>800)&(X<1990)&(Y>230)&(Y<1270);J=np.gradient(G[...,0],axis=1)*np.gradient(G[...,1],axis=0)-np.gradient(G[...,0],axis=0)*np.gradient(G[...,1],axis=1)
print('lipatan',int(((J<=0)&in_).sum()),'galat rata',np.linalg.norm(f(A)-B,axis=1).mean().round(1),'maks',np.linalg.norm(f(A)-B,axis=1).max().round(1))
mx,my=[cv2.resize(G[...,k].astype(np.float32),None,fx=g,fy=g,interpolation=cv2.INTER_CUBIC)for k in(0,1)]
# resize menggeser setengah petak: hitung ulang lewat remap supaya tepat
yy,xx=np.mgrid[0:OH,0:OW].astype(np.float32);mx=cv2.remap(G[...,0].astype(np.float32),xx/g,yy/g,cv2.INTER_LINEAR);my=cv2.remap(G[...,1].astype(np.float32),xx/g,yy/g,cv2.INTER_LINEAR)
O=cv2.remap(I,mx,my,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT_101).astype(np.float32)
d=np.minimum(np.minimum(mx,W-1-mx),np.minimum(my,H-1-my));e=np.clip((d+90)/170,0,1);sx=np.clip(np.minimum(xx-420,2417-xx)/300,0,1)
e=e*sx;e=cv2.GaussianBlur(e*e*(3-2*e),(0,0),10)[...,None]
O=O*1.12*e+np.array([34,24,16],np.float32)*(1-e)
O=np.clip(O,0,255).astype(np.uint8);b=cv2.GaussianBlur(O,(0,0),1.6);O=cv2.addWeighted(O,1.35,b,-.35,0)
cv2.imwrite(sys.argv[2],O,[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite('/tmp/skm/skin.png',O)
o=cv2.imread('game/m/arena.webp');cv2.imwrite('/tmp/skm/campur.jpg',np.vstack([cv2.resize(O,(1419*1,709*1)),cv2.resize(cv2.addWeighted(O,.55,o,.45,0),(1419,709))])[:, 250:1180])
