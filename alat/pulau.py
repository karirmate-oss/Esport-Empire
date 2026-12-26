"""Tiga pulau PUBG 2.5D: gambar miring lengkap dengan bangunan dan pohon (dipotong petak), gambar kecil, dan data medan untuk mesin.
pakai: python3 alat/pulau.py <folder unggahan> [nama pulau]   (butuh potongan di aset/potongan dari alat/aset_25d.py)"""
import cv2,numpy as np,sys,glob,json,os
U=sys.argv[1];F={'sawit':'6f3ca86f','tambang':'145d060c','macet':'dc096b2a'};Z=1932;N=128;K=.72;S=4.5;TOP=46;q=lambda *a:np.array(a,np.int32)
TX=cv2.imread(glob.glob(U+'/3a476761*')[0]);th,tw=TX.shape[0]//2,TX.shape[1]//3
def tek(i):
    t=TX[i//3*th+24:(i//3+1)*th-24,i%3*tw+24:(i%3+1)*tw-24];g=cv2.resize(cv2.cvtColor(t,6),(420,300),interpolation=3).astype(np.float32);g-=cv2.GaussianBlur(g,(0,0),18,borderType=2);return np.tile(np.block([[g,g[:,::-1]],[g[::-1],g[::-1,::-1]]]),(7,6))
IM={}
def im(n):
    if n not in IM:IM[n]=cv2.imread(f'aset/potongan/{n}.webp',-1).astype(np.float32)
    return IM[n]
LB={'sb':[11,12,24,34,24,11,24,20,28,18,12,7],'tg':[16,19,26,34,34,26,9,22,13,14,9,30],'mc':[15,14,16,30,19,36,28,24,17,9,12,34],'al':[9,7.5,9,8,13,10,8,12,6,8,12,17],'ld':[11,11,11,5,8,7,7,6,8,11,5,6]}
def lebar(n):return LB[n[:2]][int(n[2:])]
R=np.random.default_rng(7)
class Pulau:
    def __init__(s,k):
        s.k=k;s.P=cv2.resize(cv2.imread(glob.glob(f'{U}/{F[k]}*')[0]),(Z,Z),interpolation=3);P=s.P;h=cv2.cvtColor(P,cv2.COLOR_BGR2HSV);b,r=P[...,0].astype(int),P[...,2].astype(int)
        a=((b>r*1.12)&(h[...,1]>60)).astype(np.uint8);a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((9,9)));n,l,t,_=cv2.connectedComponentsWithStats(a);s.air=np.isin(l,[i for i in range(1,n)if t[i,4]>2500]).astype(np.uint8);s.hsv=h;s.D=[];s.pl=np.zeros((Z,Z),np.uint8);s.hut=np.zeros((Z,Z),np.float32);s.batu=np.zeros((Z,Z),np.uint8)
    def jalan(s):# aspal: kelabu gelap
        h=s.hsv;return((h[...,1]<62)&(h[...,2]>45)&(h[...,2]<135)).astype(np.uint8)
    def taruh(s,n,x,y,k=1.,f=None):s.D.append((y,n,x,lebar(n)*k*(Z/1000),int(R.random()<.5)if f is None else f))
    def lapak(s,cx,cy,w,h,ang,isi,step=27,jl=None,k=1.,acak=3):
        a=np.radians(ang);c,d=np.cos(a),np.sin(a);bx=cv2.boxPoints(((cx,cy),(w,h),ang)).astype(np.int32);cv2.fillConvexPoly(s.pl,bx,1);i=0;step*=.76;k*=1.08;nx=max(1,int((w-10)//step));ny=max(1,int((h-10)//step))
        for j in range(ny):
            for m in range(nx):
                u=(m-(nx-1)/2)*((w-10)/nx);v=(j-(ny-1)/2)*((h-10)/ny)
                if jl=='x'and abs(v)<9 or jl=='y'and abs(u)<9:continue
                n=isi[i%len(isi)];i+=1
                if n:s.taruh(n,cx+u*c-v*d+R.uniform(-acak,acak),cy+u*d+v*c+8+R.uniform(-acak,acak),k)
    def lahan(s,p):cv2.fillPoly(s.pl,[q(*p)],1)
    def pohon(s,mask,step,isi,jit=.45,k=(.85,1.15),pel=1.):
        for y in np.arange(step/2,Z,step*.92):
            for x in np.arange(step/2,Z,step):
                X=x+R.uniform(-jit,jit)*step;Y=y+R.uniform(-jit,jit)*step
                if 0<=X<Z and 0<=Y<Z and R.random()<mask[int(Y),int(X)]*pel:s.taruh(isi[R.integers(len(isi))],X,Y,R.uniform(*k))
    def derau(s,sk):m=cv2.resize(R.random((sk,sk)).astype(np.float32),(Z,Z),interpolation=cv2.INTER_CUBIC);return np.clip(m,0,1)
    def garisair(s,p,w,v=1):cv2.polylines(s.air,[q(*p)],0,v,w)
    def bebas(s,g=9):return 1-cv2.dilate(np.maximum(s.air,s.pl),np.ones((g,g)))
    def selesai(s,TPT,tex):
        # daratan terbesar saja yang bisa diinjak
        n,l,t,_=cv2.connectedComponentsWithStats(1-s.air);b=1+int(np.argmax(t[1:,4]));s.air=(l!=b).astype(np.uint8)
        s.D=[d for d in s.D if 0<=int(d[0])<Z and 0<=int(d[2])<Z and not s.air[int(d[0]),int(d[2])]];s.D.sort(key=lambda d:d[0])
        W,H=int(1000*S),int((1000*K+TOP)*S);G=cv2.resize(s.P,(W,int(1000*K*S)),interpolation=cv2.INTER_CUBIC).astype(np.float32);G=np.vstack([np.repeat(cv2.GaussianBlur(G[:60],(0,0),40)[:1],H-len(G),0),G]);oy=H-int(1000*K*S)
        dt=cv2.resize(cv2.GaussianBlur((1-s.air).astype(np.float32),(0,0),3),(W,H-oy));T=np.zeros((H-oy,W),np.float32)
        kb=cv2.GaussianBlur((s.hsv[...,1]<64).astype(np.float32),(0,0),2)
        T+=tek(3)[:H-oy,:W]*cv2.resize(kb*(1-s.pl),(W,H-oy))*.7
        for i,m in tex(s):
            if i<3:m=m*(1-kb)
            T+=tek(i)[:H-oy,:W]*cv2.resize(m.astype(np.float32),(W,H-oy))
        G[oy:]+=(T*dt)[...,None]*.75;G=np.clip(G,0,255);f=W/Z;fy=(H-oy)/Z
        def tempel(I,x,y,a=1.):
            h,w=I.shape[:2];x0,y0=max(0,x),max(0,y);x1,y1=min(W,x+w),min(H,y+h)
            if x1<=x0 or y1<=y0:return
            c=I[y0-y:y1-y,x0-x:x1-x];A=c[...,3:]/255*a;G[y0:y1,x0:x1]=G[y0:y1,x0:x1]*(1-A)+c[...,:3]*A
        ch={}
        def siap(n,w,fl):
            w=max(6,int(w*f)//3*3);k=(n,w,fl)
            if k not in ch:
                I=im(n);h=max(4,round(I.shape[0]*w/I.shape[1]));J=I.copy();J[...,:3]*=J[...,3:]/255;J=cv2.resize(J,(w,h),interpolation=cv2.INTER_AREA);J[...,:3]=J[...,:3]*255/np.maximum(J[...,3:],1)
                if fl:J=J[:,::-1]
                sh=cv2.resize(J[...,3],(w,max(3,int(h*.42))));hh=len(sh);M=np.float32([[1,-.75,.75*hh+3],[0,1,3]]);sh=cv2.warpAffine(sh,M,(w+int(.75*hh)+6,hh+6));sh=cv2.GaussianBlur(sh,(0,0),1.6);ch[k]=(J,np.dstack([np.full_like(sh,18)]*3+[sh]))
            return ch[k]
        for y,n,x,w,fl in s.D:
            J,sh=siap(n,w,fl);X,Y=int(x*f),int(y*fy)+oy;tempel(sh,X-J.shape[1]//2,Y-len(sh)+3,.42);
            J_=J;tempel(J_,X-J.shape[1]//2,Y-J.shape[0]+2)
        # tepi laut dibuat satu warna supaya sambung dengan latar layar
        ex=np.clip(np.minimum(np.arange(W),W-1-np.arange(W))/(45*S),0,1);ey=np.clip(np.minimum(np.arange(H),H-1-np.arange(H))/(30*S),0,1);e=(ex[None]*ey[:,None])[...,None];e=e*e*(3-2*e);G=G*e+np.array([82,56,33],np.float32)*(1-e)
        O=f'game/b/{s.k}';os.makedirs(O,exist_ok=True);G=np.clip(G,0,255).astype(np.uint8)
        for j in range(4):
            for i in range(4):cv2.imwrite(f'{O}/{j}{i}.webp',G[j*H//4:(j+1)*H//4,i*W//4:(i+1)*W//4],[cv2.IMWRITE_WEBP_QUALITY,70])
        cv2.imwrite(f'{O}/a.webp',cv2.resize(G,(1500,round(1500*H/W)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,74]);cv2.imwrite(f'/tmp/r/pl_{s.k}.png',G)
        # medan 128x128 untuk mesin
        kc=lambda m:cv2.resize(m.astype(np.float32),(N,N),interpolation=cv2.INTER_AREA);g=np.full((N,N),'.',dtype='<U1');g[kc(s.batu)>.45]='r';g[kc(s.hut)>.4]='h';g[kc(s.pl)>.45]='b';g[kc(s.air)>.5]='~'
        # benda nyata untuk mesin: x, y kaki, jari-jari, jenis (0 rumah, 1 gedung beratap datar, 2 menara, 3 batu, 4 pohon besar, 5 kontainer dan karung), tinggi gambar
        J={**{k:0 for k in('sb0','sb1','sb2','sb7','sb8','sb9','tg0','tg1','tg8','tg9','mc9','mc10')},**{k:1 for k in('sb3','sb4','sb6','sb10','tg2','tg4','tg5','tg7','mc0','mc1','mc2','mc3','mc4','mc5','mc6','mc7','mc8','mc11')},**{k:2 for k in('sb11','sb5','tg6','tg10','tg11')},**{k:3 for k in('al9','al10','al11')},**{k:4 for k in('al4',)},**{k:5 for k in('ld0','ld1','ld2','ld4','ld5','ld6','ld8','ld9')}}
        ob=[]
        for y,n_,x,w,fl in s.D:
            if n_ in J:I=im(n_);wu=w/1.932;ob.append([round(x/1.932),round(y/1.932),round(wu/2),J[n_],round(wu*I.shape[0]/I.shape[1])])
        return{'n':s.nm,'o':ob,'md':''.join(''.join(r)for r in g),'t':[[a,round(x/1.932),round(y/1.932),r,v]for a,x,y,r,v in TPT]}
def sawit():
    s=Pulau('sawit');s.nm='Sawitland'
    cv2.rectangle(s.air,(0,590),(118,870),1,-1);cv2.fillPoly(s.air,[q((60,1560),(330,1560),(450,1500),(480,1640),(420,1700),(60,1900))],1)
    s.garisair([(100,770),(250,785),(340,830),(430,850),(530,838),(620,812),(690,825),(738,880),(742,950),(712,1020),(735,1090),(790,1150)],52);s.garisair([(330,1650),(400,1560),(470,1480),(520,1370),(560,1300),(680,1290),(760,1250),(790,1170),(860,1140),(940,1110),(1040,1118),(1130,1110),(1240,1065),(1310,1090),(1380,1160),(1440,1215),(1540,1230),(1640,1215),(1850,1175)],52)
    for a,b in[((532,770),(532,895)),((720,1155),(850,1095)),((1072,1060),(1095,1190)),((1612,1160),(1628,1270)),((440,1405),(550,1500))]:s.garisair([a,b],44,0)
    r=['sb0','sb1','sb10','sb1','sb0'];s.lapak(410,455,95,84,45,r,jl='x');s.lapak(653,583,92,84,-45,['sb1','sb0','sb1','sb2'],30,jl='x');s.lapak(893,412,62,104,-12,['sb9','sb1','sb10','sb1'],30);s.lapak(1322,384,55,66,0,['sb0','sb11','sb1'],27);s.lapak(1610,278,72,56,38,['sb6','sb0'],34);s.lapak(1548,600,84,100,-8,['sb1','sb7','sb0','sb10'],31,jl='y');s.lapak(1215,712,90,72,-32,['sb1','sb0','sb11','sb1'],29);s.lapak(1600,935,80,76,0,['sb1','sb10','sb0'],28,jl='y');s.lapak(360,1258,84,92,-15,['sb0','sb1','sb1'],29,jl='y');s.lapak(555,1493,74,56,-45,['sb0','sb1'],28,jl='x');s.lapak(980,1525,98,76,0,['sb1','sb8','sb0','sb1'],31,jl='x');s.lapak(1540,1558,78,84,-45,['sb1','sb0','sb10'],29,jl='x')
    s.lahan([(495,978),(618,962),(638,1125),(512,1138)]);s.lahan([(585,1145),(745,1160),(768,1215),(700,1270),(605,1255)]);s.lahan([(875,890),(945,820),(1100,890),(1100,975),(1050,1035),(980,1025),(912,965)])
    for n,x,y in[('sb3',545,1040),('sb4',602,1022),('sb5',586,1072),('sb6',535,1108),('sb6',600,1118),('ld10',565,1068),('ld10',578,1080),('ld9',515,1062),('ld7',612,1065),('sb6',630,1190),('sb6',690,1185),('ld0',640,1222),('ld1',664,1224),('ld2',688,1230),('ld6',715,1205),('ld0',735,1200),('sb11',610,1240),
      ('sb7',1010,955),('sb10',905,898),('sb10',930,876),('sb10',955,852),('sb8',1075,905),('sb2',935,925),('sb2',1068,945),('sb10',985,885),('sb10',1012,905),('sb1',960,990),('sb1',990,1008),('sb9',1040,985),('sb10',1035,1015),('sb10',1070,985),('sb1',1040,925),('ld8',975,940),('ld3',930,962),('ld5',1000,972),('sb1',928,955)]:s.taruh(n,x,y,1.05,0)
    L=np.zeros((Z,Z),np.uint8)
    for p in[[(165,300),(290,250),(330,205),(490,205),(575,270),(640,330),(650,400),(740,345),(850,440),(930,560),(830,650),(740,770),(560,690),(430,520),(345,600),(270,600),(180,540)],[(930,290),(1060,200),(1180,145),(1240,200),(1460,235),(1480,340),(1400,420),(1230,390),(960,380)],[(1470,320),(1580,350),(1700,370),(1760,500),(1720,590),(1590,580),(1500,500),(1430,420)],[(1480,880),(1610,780),(1740,740),(1810,870),(1700,980),(1700,1130),(1600,1180),(1470,1190),(1370,1130),(1285,1030),(1290,980),(1480,980)],[(850,1400),(960,1330),(1140,1360),(1100,1500),(1100,1650),(960,1680),(820,1720),(740,1650),(620,1620),(620,1530),(740,1430)],[(1340,1620),(1440,1480),(1620,1340),(1780,1370),(1780,1460),(1740,1660),(1660,1740),(1580,1740),(1340,1760)]]:cv2.fillPoly(L,[q(*p)],1)
    h=s.hsv;jl=cv2.dilate(cv2.morphologyEx(((h[...,1]<55)&(h[...,2]>60)|(h[...,0]<11)&(h[...,1]>95)&(h[...,2]>120)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))),np.ones((9,9)));b=s.bebas()*(1-jl);s.hut=L.astype(np.float32)*s.bebas()
    s.pohon(L*b,17.5,['al0','al0','al0','al1'],.1,(.9,1.12),.93);m=(1-L)*b;d=s.derau(26);s.pohon(m*np.clip((d-.45)*2.2,0,1),19,['al5','al4','al6','al2','al3','al8','al8'],.5,(.8,1.15),.85);s.pohon(m,40,['al9','al8','al11'],.5,(.5,.85),.2)
    s.hut=np.maximum(s.hut*.9,(1-L)*b*np.clip((cv2.GaussianBlur(d,(0,0),12)-.5)*5,0,1));cv2.fillPoly(s.batu,[q((960,400),(1230,400),(1380,470),(1360,620),(1100,690),(1010,560))],1);cv2.fillPoly(s.batu,[q((1120,1110),(1240,1080),(1340,1180),(1300,1290),(1150,1200))],1)
    return s.selesai([['Kota Tandan',990,925,72,1.25],['Pabrik Sawit',565,1050,52,1.15],['Dermaga Lori',672,1205,38,1.02],['Kampung Hulu',410,455,40,.95],['Simpang Kebun',653,583,40,.98],['Kantor Kebun',893,412,36,.95],['Kampung Timur',1600,935,36,.9],['Bukit Teras',1215,712,34,.85],['Simpang Laut',1548,600,38,.9],['Kampung Lada',360,1258,38,.85],['Afdeling Selatan',980,1525,42,.95],['Kampung Tenggara',1540,1558,38,.9],['Muara Batin',555,1493,28,.7],['Pos Utara',1322,384,26,.7],['Tanjung Karang',1610,278,28,.72]],lambda s:[(1,(1-s.pl)*(s.hut>.3)),(0,(1-s.pl)*(s.hut<=.3)),(4,s.pl)])
def tambang():
    s=Pulau('tambang');s.nm='Tambangland';s.garisair([(1500,1330),(1490,1420),(1440,1450)],1,1)
    L=lambda *a,**k:s.lapak(*a,**k);A=['tg0','tg8','tg1']
    L(866,302,104,70,38,['tg5','tg0','tg6','tg8'],42);L(790,672,104,72,-32,['tg5','tg7','tg9'],44);L(632,755,108,72,-18,['tg1','tg1','tg8','tg0'],38);L(295,802,68,108,0,['tg0','tg8','tg9','tg6'],33);L(1268,290,112,72,-18,['tg0','tg1','tg8','tg0'],38);L(1602,338,108,66,38,['tg10','tg0','tg8','tg5'],36);L(1145,605,52,66,-12,['tg9','tg8'],30);L(1708,620,62,50,0,['tg8','tg9'],30);L(1686,1035,72,112,2,['tg8','tg8','tg9','tg1'],33);L(295,1185,86,86,32,['tg0','tg5','tg8'],38);L(337,1632,104,66,38,['tg0','tg6','tg8','tg9'],36);L(922,1632,104,70,-38,['tg4','tg5'],58);L(1290,1208,98,72,-38,['tg5','tg0','tg7'],40);L(1187,1298,100,72,-38,['tg0','tg1','tg8'],36);L(1255,1365,80,50,-38,['tg8','tg0'],32);L(1340,1292,50,40,-38,['tg6','tg8'],26);L(395,1215,60,60,-40,['tg8','tg9'],30)
    s.lahan([(890,815),(1045,815),(1135,900),(1135,1040),(1050,1118),(885,1118),(800,1040),(800,895)]);s.lahan([(1200,1470),(1440,1312),(1550,1312),(1640,1320),(1715,1420),(1650,1610),(1560,1500),(1450,1400),(1310,1490),(1270,1580),(1400,1680),(1480,1720),(1280,1720),(1200,1600)])
    for n,x,y in[('tg2',905,910),('tg3',985,900),('tg4',1065,960),('tg2',870,1015),('tg5',960,995),('tg5',1035,1055),('tg0',920,1080),('tg6',850,950),('tg10',1090,900),('tg1',985,1085),('ld9',945,945),('ld9',1010,1010),('ld0',880,1065),('ld1',905,1050),('ld2',1060,1010),('ld7',935,1030),('ld6',1000,950),('ld3',965,870),('ld3',990,868),
      ('tg11',1290,1480),('tg11',1530,1360),('tg5',1390,1372),('ld0',1240,1510),('ld1',1262,1505),('ld2',1238,1540),('ld0',1252,1568),('ld1',1350,1420),('ld0',1372,1415),('ld2',1330,1445),('ld1',1430,1345),('ld0',1452,1350),('ld2',1600,1350),('ld0',1640,1385),('ld1',1680,1420),('ld2',1672,1475),('ld0',1655,1530),('ld1',1290,1660),('ld0',1330,1698),('ld2',1390,1702),('ld1',1440,1700),('ld6',1260,1600),('tg10',1235,1470),
      ('ld9',700,390),('ld9',350,600),('ld9',610,640),('ld9',1300,700),('ld9',1590,600),('ld9',430,1560),('ld9',740,1350),('tg3',745,310),('tg3',1420,745),('tg2',800,1240),('tg6',1000,1210),('tg9',1440,900),('tg9',1510,880),('tg8',1475,930),('ld8',1420,950),('ld4',1495,905),('ld4',680,1090),('ld4',980,1300),('ld6',970,1270),('ld7',1010,1330),('ld4',1010,1260),('ld8',960,1330),('ld9',1040,1230)]:s.taruh(n,x,y,1.05,0)
    h=s.hsv;b=s.bebas(15).astype(np.float32);G=((h[...,0]>18)&(h[...,0]<34)).astype(np.float32);G=np.clip(cv2.GaussianBlur(G,(0,0),16)*1.6-.3,0,1);d=s.derau(24);L2=np.zeros((Z,Z),np.uint8)
    for c,a in[((540,500),(265,205)),((1420,560),(215,230)),((560,1390),(270,240))]:cv2.ellipse(L2,c,a,0,0,360,1,-1)
    jl=cv2.dilate(((h[...,1]<100)&(h[...,2]>150)).astype(np.uint8),np.ones((9,9)));bb=b*(1-L2)*(1-jl);s.pohon(bb*G*np.clip((d-.3)*2,0,1),21,['al7','al7','al8','al8','al5'],.5,(.7,1.05),.85);s.pohon(bb,30,['al10','al11','al10','al9'],.5,(.45,.95),.26)
    s.hut=bb*np.clip(G*1.6,0,1)*np.clip((cv2.GaussianBlur(d,(0,0),14)-.45)*7,0,1);E=cv2.GaussianBlur(np.abs(cv2.Laplacian(cv2.cvtColor(s.P,6).astype(np.float32),cv2.CV_32F)),(0,0),9);s.batu=((E>25)|(L2>0)).astype(np.uint8)*(1-s.pl)
    return s.selesai([['Terminal Induk',968,965,82,1.25],['Pelabuhan Bijih',1330,1420,66,1.15],['Kantor Tambang',1268,290,40,.98],['Menara Radio',1602,338,40,.9],['Mes Pekerja',632,755,42,.98],['Bengkel Barat',790,672,40,.98],['Gudang Utara',866,302,40,.92],['Pos Barat',295,802,38,.85],['Kampung Batu',1686,1035,40,.88],['Kampung Lama',1475,905,38,.8],['Simpang Bijih',1235,1255,46,1],['Pabrik Lebur',922,1632,38,.95],['Pos Selatan',337,1632,36,.8],['Pos Kawah',330,1200,40,.85],['Dermaga Timur',1650,1430,30,.78]],lambda s:[(2,(1-s.pl)*(1-s.hut)),(0,(1-s.pl)*s.hut),(4,s.pl)])
def macet():
    s=Pulau('macet');s.nm='Macetland';cv2.rectangle(s.air,(0,800),(105,880),1,-1)
    cv2.fillPoly(s.air,[q((1040,730),(1110,705),(1170,770),(1235,780),(1235,715),(1290,740),(1275,840),(1325,890),(1290,955),(1200,975),(1150,965),(1170,880),(1130,830),(1060,800))],1)
    for a,b in[((620,450),(770,410)),((680,710),(805,600)),((800,810),(895,715)),((885,910),(1005,810)),((1060,1075),(1155,990)),((1150,1175),(1245,1080)),((1235,1245),(1325,1160)),((1310,1385),(1440,1285)),((1460,1610),(1590,1490))]:s.garisair([a,b],44,0)
    h=s.hsv;jl=((h[...,1]<46)&(h[...,2]<138)&(h[...,2]>40)).astype(np.uint8);jl=cv2.morphologyEx(jl,cv2.MORPH_CLOSE,np.ones((5,5)));jl=cv2.dilate(jl,np.ones((3,3)));lt=1-np.maximum(jl,cv2.dilate(s.air,np.ones((9,9))));lt=cv2.morphologyEx(lt,cv2.MORPH_OPEN,np.ones((9,9)));n,l,t,ce=cv2.connectedComponentsWithStats(lt);cnt=0;kota=np.zeros((Z,Z),np.uint8)
    for i in range(1,n):
        x,y,w,hh,a=t[i]
        if a<330 or a>9000 or w>170 or hh>170:continue
        cx,cy=ce[i];m=l[y:y+hh,x:x+w]==i;col=s.P[y:y+hh,x:x+w][m].mean(0);sat=h[y:y+hh,x:x+w,1][m].mean();hj=col[1]>col[2]*1.02;kota[y:y+hh,x:x+w][m]=1
        ps=580<cx<1240 and 690<cy<1290 and cx-430<cy*1.02+90;pl=850<cx<1620 and cy>1440
        if hj and not ps:isi=['mc10'];st=21
        elif pl:isi=['sb6','tg5','ld0','ld1','ld2','sb6'];st=27
        elif ps:isi=['mc0','mc1','mc0','mc2','mc8','mc4','mc7','mc1','mc0'];st=38
        else:isi=['mc4','mc2','mc4','mc10','mc2','mc9','mc1'];st=31
        nx=max(1,round(w/st*.8));ny=max(1,round(hh/st*.8))
        for j in range(ny):
            for u in range(nx):
                X=x+w*(u+.5)/nx;Y=y+hh*(j+.5)/ny
                if l[min(Z-1,int(Y)),min(Z-1,int(X))]!=i:continue
                if hj and R.random()<.22:s.taruh(['al5','al8','al4'][R.integers(3)],X,Y+4,.8);continue
                s.taruh(isi[R.integers(len(isi))],X,Y+min(9,hh/ny*.32),.9 if hj else .95);cnt+=1
    s.lahan([(690,975),(835,975),(835,1115),(690,1115)]);s.pl=np.maximum(s.pl,cv2.morphologyEx(kota,cv2.MORPH_CLOSE,np.ones((15,15))));s.lahan([(1000,1280),(1100,1280),(1110,1395),(1000,1395)]);s.lahan([(1320,1020),(1440,1020),(1440,1190),(1320,1190)])
    for n_,x,y,k in[('mc3',730,1035,1.15),('mc6',800,1045,1.1),('mc3',765,1100,1.15),('mc7',705,1098,1),('mc5',1050,1335,1.2),('mc5',1050,1385,1.1),('mc11',1382,1048,1.15),('ld0',925,1750,1),('ld1',950,1745,1),('ld2',1010,1720,1),('ld0',1015,1760,1),('ld1',1060,1800,1),('ld2',1090,1802,1),('tg11',1080,1665,1),('tg11',1310,1720,1),('tg11',1200,1650,1),('sb6',1370,1545,1.2),('sb6',1420,1590,1.2),('sb6',1500,1650,1.4),('ld0',1280,1750,1),('ld2',1340,1700,1),('ld1',1380,1650,1),('ld8',620,860,1),('ld8',1080,1010,1),('ld3',1470,830,1),('ld3',1468,860,1),('ld8',1462,900,1),('tg7',470,900,1),('tg7',1250,1085,1),('mc6',1520,960,1)]:s.taruh(n_,x,y,k,0)
    d=s.derau(24);b=s.bebas(11).astype(np.float32)*(1-cv2.dilate(np.maximum(jl,kota),np.ones((9,9))));G=((h[...,0]>28)&(h[...,0]<60)&(h[...,1]>70)).astype(np.float32);s.pohon(b*G*np.clip((d-.36)*2.2,0,1),19,['al4','al5','al5','al8'],.5,(.75,1.1),.85);s.pohon(b*G,50,['al9','al11','al8'],.5,(.45,.85),.16)
    s.hut=b*G*np.clip((cv2.GaussianBlur(d,(0,0),14)-.48)*6,0,1);cv2.fillPoly(s.batu,[q((1200,300),(1560,320),(1750,250),(1740,650),(1620,700),(1540,420),(1330,380))],1);s.batu*=1-s.pl
    print('gedung',cnt);return s.selesai([['Pusat Kota',762,1045,62,1.25],['Distrik Bisnis',990,1060,50,1.15],['Kota Tua',600,640,52,1.05],['Stasiun Raya',1050,1340,40,1],['Stadion',1382,1107,38,1.05],['Dermaga Barat',990,1690,46,1.02],['Dermaga Timur',1420,1610,42,.95],['Kota Pantai',400,960,44,.98],['Griya Utara',940,440,56,.95],['Griya Bukit',1300,510,42,.88],['Griya Timur',1530,680,42,.82],['Blok Timur',1540,1080,36,.85],['Griya Tenggara',1510,1360,42,.82],['Griya Barat',540,1330,52,.9],['Griya Selatan',680,1610,46,.82],['Taman Danau',920,680,32,.62]],lambda s:[(0,(s.hsv[...,0]>27)&(s.hsv[...,0]<62)&(s.pl==0)),(4,s.pl*(1-kota)*.7),(5,kota*.5)])
A={}
if os.path.exists('/tmp/r/pulau.json'):A=json.load(open('/tmp/r/pulau.json'))
for k in(sys.argv[2:]or['sawit','tambang','macet']):A[k]=globals()[k]();print(k,{c:A[k]['md'].count(c)for c in'~bhr.'},sum(os.path.getsize(f)for f in glob.glob(f'game/b/{k}/*'))//1024,'KB')
json.dump(A,open('/tmp/r/pulau.json','w'))
if len(A)==3:open('game/medan.js','w').write('// dibuat alat/pulau.py: ~ air, b bangunan, h pohon, r batu, . terbuka. t = tempat turun: nama, x, y, jari-jari, nilai jarahan\nconst MEDAN='+json.dumps({k:A[k]for k in('macet','sawit','tambang')},ensure_ascii=False,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports=MEDAN;\n')
