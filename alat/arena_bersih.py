'''Menghapus tower dan kristal dari lukisan arena, hasil dipakai alat/arena_ml.py'''
import cv2,numpy as np
I=cv2.imread('/mnt/user-data/uploads/5d96b133-image.jpg');H,W=I.shape[:2]
B=[(355,1130,420,1213),(355,1218,416,1296),(660,1200,720,1282),(602,1262,666,1340),(497,1322,549,1372),(414,1368,584,1494),(580,1370,644,1445),(622,1484,690,1550),(722,1456,784,1552),(812,1060,908,1180),
(1474,196,1534,290),(1566,218,1632,298),(1736,242,1772,280),(1728,252,1870,386),(1598,400,1666,490),(1568,462,1620,518),(1696,490,1768,554),(1846,446,1910,592),(1400,542,1456,632),
(750,176,832,266),(1182,218,1250,308),(362,498,440,594),(402,880,470,976),(904,892,1018,1014),(1308,705,1374,806),(1840,744,1908,840),(1920,1134,1982,1235),(1054,1452,1120,1548),(1528,1484,1594,1586)]
al=np.zeros((H,W),np.uint8)
def msk(b):
    x0,y0,x1,y1=b;m=np.zeros((H,W),np.uint8);cv2.rectangle(m,(x0+14,y0),(x1-14,y1-20),255,-1);cv2.ellipse(m,((x0+x1)//2,y1-27),((x1-x0)//2,28),0,0,360,255,-1)
    if x1-x0>110:cv2.ellipse(m,((x0+x1)//2,(y0+y1)//2+8),((x1-x0)//2,(y1-y0)//2),0,0,360,255,-1)
    return cv2.dilate(m,np.ones((7,7)))
M=[msk(b)for b in B]
for m in M:al|=m
O=I.copy();sisa=al.copy()
for b,m in sorted(zip(B,M),key=lambda z:(z[0][2]-z[0][0])*(z[0][3]-z[0][1])):
    y,x=np.where(m);p=26;x0,x1,y0,y1=max(0,x.min()-p),min(W,x.max()+p),max(0,y.min()-p),min(H,y.max()+p)
    t=O[y0:y1,x0:x1];mm=m[y0:y1,x0:x1];ring=(cv2.dilate(mm,np.ones((41,41)))>0)&(sisa[y0:y1,x0:x1]==0)
    best=(1e18,)
    R=330;X0,X1,Y0,Y1=max(0,x0-R),min(W,x1+R),max(0,y0-R),min(H,y1+R)
    for fl in(0,1):
        S=O[Y0:Y1,X0:X1];Z=(sisa[Y0:Y1,X0:X1]>0).astype(np.float32);
        if fl:S=S[:,::-1].copy();Z=Z[:,::-1].copy()
        w=ring.astype(np.float32);
        D=cv2.matchTemplate(S.astype(np.float32),t.astype(np.float32),cv2.TM_SQDIFF,mask=cv2.merge([w]*3))
        bad=cv2.matchTemplate(Z,np.ones_like(w),cv2.TM_CCORR)>2
        # isi donor harus lantai: hindari donor yang jauh lebih gelap atau penuh benda
        G=cv2.GaussianBlur(cv2.absdiff(cv2.cvtColor(S,6),cv2.GaussianBlur(cv2.cvtColor(S,6),(0,0),14)),(0,0),12).astype(np.float32)
        q=cv2.matchTemplate(G,(mm>0).astype(np.float32),cv2.TM_CCORR)/max(1,(mm>0).sum())
        C=D/max(1,w.sum()*3)+q*18+bad*1e9;_=cv2.minMaxLoc(C);
        if _[0]<best[0]:best=(_[0],fl,_[2],S)
    c,fl,(dx,dy),S=best;d=S[dy:dy+t.shape[0],dx:dx+t.shape[1]].copy()
    # samakan warna di pinggir lalu campur halus
    dl=cv2.GaussianBlur((t.astype(np.float32)-d)*ring[...,None],(0,0),18)/np.maximum(cv2.GaussianBlur(ring.astype(np.float32),(0,0),18)[...,None],1e-3)
    e=np.clip(d+dl,0,255);a=cv2.GaussianBlur(cv2.dilate(mm,np.ones((9,9))),(0,0),4)[...,None]/255.;a=np.maximum(a,(mm[...,None]>0)*1.)
    O[y0:y1,x0:x1]=(e*a+t*(1-a)).astype(np.uint8);sisa[m>0]=0;print(b,round(c),fl)
cv2.imwrite('/tmp/r/bersih.png',O)
cv2.imwrite('/tmp/r/bl.jpg',O[1050:1650,250:1000]);cv2.imwrite('/tmp/r/bm.jpg',O[180:680,1380:2100]);cv2.imwrite('/tmp/r/all.jpg',cv2.resize(O,(1500,1125),interpolation=3))
