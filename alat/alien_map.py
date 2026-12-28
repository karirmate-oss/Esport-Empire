"""Dunia Alien Invasion untuk tiga pulau Royale. Tanah, jalan, air, dan bangunan dibuat baru; letak benda, garis pantai, dan jalan sama persis dengan medan mesin (game/medan.js tidak disentuh).
pakai: python3 alat/alien_map.py <susun.pkl> <lukisan alien> [peta]   (susun.pkl: daftar benda dan masker dari alat/pulau.py; kit: aset/alien/*.webp dari alat/alien3d.py)"""
import cv2,numpy as np,sys,pickle,os
SU=pickle.load(open(sys.argv[1],'rb'));T=cv2.imread(sys.argv[2]);Z=1932;S=4.5;W,H,HG=4500,3444,3240;OY=H-HG;f=W/Z;fy=HG/Z
F32=np.float32;C=lambda r,g,b:np.array((b,g,r),F32)
def ss(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def der(s,seed,w=W,h=HG):# derau halus; petak dunia (bukan gambar) supaya ikut miring
    r=np.random.RandomState(seed).rand(int(h/.72/s)+4,int(w/s)+4).astype(F32);return cv2.resize(r,(int((r.shape[1])*s),int(r.shape[0]*s*.72)),interpolation=cv2.INTER_CUBIC)[:h,:w]
def fbm(s,seed,n=5,g=.5):
    o=np.zeros((HG,W),F32);a=1;t=0
    for i in range(n):o+=a*der(max(2.2,s/2**i),seed+i*17);t+=a;a*=g
    return o/t
def besar(m,b=0,i=cv2.INTER_LINEAR):
    m=m.astype(F32);m=cv2.GaussianBlur(m,(0,0),b) if b else m;return cv2.resize(m,(W,HG),interpolation=i)
def terang(h,k=1.):# cahaya dari kiri atas
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)*1.2;return np.clip(1+k*(gx*.75+gy*.66),.35,1.9)
def heks(u,sudut=0):# jarak ke tepi segi enam, ukuran u satuan gambar; kembalian (tepi 0..1, nomor acak sel)
    y,x=np.mgrid[0:HG,0:W].astype(F32);y=y/.72;c,s=np.cos(sudut),np.sin(sudut);x,y=(x*c-y*s)/u,(x*s+y*c)/u;r3=1.7320508
    ax=np.mod(x,1)-.5;ay=np.mod(y,r3)-r3/2;bx=np.mod(x-.5,1)-.5;by=np.mod(y-r3/2,r3)-r3/2;p=(ax*ax+ay*ay)<(bx*bx+by*by);gx=np.where(p,ax,bx);gy=np.where(p,ay,by);ix=np.round((x-gx)*2).astype(np.int64);iy=np.round((y-gy)/r3*2).astype(np.int64)
    gx,gy=np.abs(gx),np.abs(gy);d=.5-np.maximum(gx*.5+gy*r3/2,gx);return d.astype(F32),(((ix*73856093)^(iy*19349663))%997/997).astype(F32)
def tambah(O,g,c):O[:]=255-(255-O)*(1-np.clip(g,0,1)[...,None]*c/255)# cahaya
def campur(O,m,c):m=m[...,None];O[:]=O*(1-m)+c*m
kb=lambda a,s:cv2.resize(cv2.GaussianBlur(cv2.resize(a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),s/4),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR)
# tiga dunia berbeda: warna tanah a, b, tanah gundul, batu, pohon tambahan
DN={'sawit':dict(a=C(74,48,92),b=C(38,78,84),g=C(150,98,110),r=C(118,92,88),urat=C(60,235,190)),
    'tambang':dict(a=C(140,84,70),b=C(92,58,88),g=C(186,128,104),r=C(126,82,74),urat=C(255,70,190)),
    'macet':dict(a=C(34,74,82),b=C(66,50,96),g=C(120,96,116),r=C(96,88,104),urat=C(70,215,255))}
def jalur(k,s):# (jalan pelat, jalan tanah)
    P=s['P'];h=cv2.cvtColor(P,cv2.COLOR_BGR2HSV);Hh,Ss,V=[h[...,i].astype(int) for i in range(3)];dr=1-s['air']
    if k=='macet':a=(Ss<46)&(V<138)&(V>40);b=np.zeros_like(a);bk=7
    elif k=='sawit':a=(Ss<58)&(V>70)&(V<175);b=(Hh<13)&(Ss>70)&(V>95);bk=15
    else:a=(Ss<48)&(V>60)&(V<175)&(cv2.dilate(s['batu'],np.ones((3,3)))==0);b=(V>172)&(Ss<130);bk=15
    o=np.ones((3,3),np.uint8);R=[]
    for m,mn in((a,260),(b,200)):
        m=(m&(s['pl']==0 if k!='macet' else True)).astype(np.uint8)*dr;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,o);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,o)
        lb=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)));m=m&(1-cv2.dilate(lb,np.ones((7,7),np.uint8)))
        n,l,t,_=cv2.connectedComponentsWithStats(m);ok=np.zeros(n,np.uint8);ok[1:]=(t[1:,4]>mn)&(np.maximum(t[1:,2],t[1:,3])>45);R.append(ok[l])
    return R
def lantai(k,s):
    a8=(s['air']>0).astype(np.uint8);bk=cv2.morphologyEx(cv2.copyMakeBorder(a8,60,60,60,60,cv2.BORDER_CONSTANT,value=1),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(75,75)));_,l=cv2.connectedComponents(bk);lt=((l==l[0,0])[60:-60,60:-60]&(a8>0)).astype(np.uint8);lt=cv2.dilate(lt,np.ones((25,25)))&a8
    s['_laut']=lt;D=DN[k];sd=sum(map(ord,k));n0=fbm(60,sd+61,3);air=besar(s['air'],5.5);w=ss(air+(n0-.5)*.22,.42,.56);pl=ss(besar(s['pl'],1.6),.4,.6);bt=ss(besar(s['batu'],16)+(fbm(170,sd+63,4)-.5)*.9,.40,.62)*(1-pl) if k!='tambang' else ss(besar(s['batu'],5),.25,.8)*(1-pl)
    n1,n2,n3=fbm(900,sd),fbm(420,sd+3),fbm(130,sd+5);hal=fbm(34,sd+9,4,.65);O=np.zeros((HG,W,3),F32)
    m=ss(n1,.40,.60)[...,None];O=D['a']*(1-m)+D['b']*m;gd=(ss(n2,.53,.68)*(1-besar(s['hut'],8)*.7))[...,None];O=O*(1-gd*.8)+D['g']*gd*.8
    # relief tanah dan tebing berundak
    tb=np.abs(n3-.5)*2;hg=n1*260+n2*90+n3*34+hal*9;und=hg*0
    if k=='tambang':# kawah meteor: undakan melingkar ke danau energi
        kolam=(s['air']>0).astype(np.uint8);n,l,t,ce=cv2.connectedComponentsWithStats(kolam);mk=np.zeros((Z,Z),F32);dd=np.full((Z,Z),1e4,F32)
        for (cx,cy),(rx,ry) in(((540,500),(265,205)),((1420,560),(215,230)),((560,1390),(270,240))):
            i=l[cy-60:cy+60,cx-60:cx+60];i=np.bincount(i[i>0]).argmax() if (i>0).any() else 0;q=cv2.distanceTransform((l!=i).astype(np.uint8),cv2.DIST_L2,5);yy,xx=np.mgrid[0:Z,0:Z];e=np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2);v=e<1.02;mk=np.maximum(mk,ss(1.04-e,0,.1).astype(F32));dd=np.where(v,np.minimum(dd,q/(q+np.maximum(0,(1-e))*min(rx,ry)*.9+1e-3)),dd)
        mk=besar(mk,3);dq=besar(np.minimum(dd,1.),2)+(n3-.5)*.10+(hal-.5)*.03;lv=dq*7;fr=lv-np.floor(lv);st=np.floor(lv)+ss(fr,.62,.98);ks=(np.floor(lv)/7)
        cc=C(86,52,66)*(1-ks[...,None])+C(196,128,96)*ks[...,None];campur(O,mk*.92,cc);hg=hg*(1-mk)+mk*(st*30+hal*9);und=mk*np.exp(-((fr-.60)/.05)**2);bt=bt*(1-mk);s['_kw']=mk
    rg=1-np.abs(fbm(380,sd+21,4,.42)-.5)*2;q7=rg*6;hg=hg+bt*((np.floor(q7)+ss(q7-np.floor(q7),.35,.95))*30+rg*30+hal*8)
    campur(O,bt*.85,D['r']*(.55+.55*rg[...,None]));L=terang(hg,.055);O*=L[...,None]*(.80+.42*hal[...,None])
    # rumpun lumut: bintik berwarna beda, bukan satu warna
    bin_=ss(fbm(20,sd+31,2),.60,.72)*(1-pl)*(1-bt);campur(O,bin_*.42,D['b']*1.7*m+D['a']*1.8*(1-m))
    # urat cahaya di tanah liar
    v=np.abs(fbm(300,sd+41,4,.5)-.5);ur=np.exp(-(v/.0042)**2)*ss(der(420,sd+43),.52,.70)*(1-pl)*(1-w);campur(O,ur*.55,D['urat']);tambah(O,kb(ur,16)*.8,D['urat'])
    if k=='tambang':campur(O,und*.75,C(120,240,235));tambah(O,kb(und,14)*.55,C(40,200,210))
    # pelataran: pelat segi enam gelap, sebagian menyala
    J,TN=jalur(k,s);d,idn=heks(92 if k!='macet' else 74,.12);pg=ss(d,.0,.045);tint=.72+.5*idn;pc=(C(84,78,84) if k!='tambang' else C(104,84,78))*tint[...,None]*(.80+.4*hal[...,None]);pc=pc*(.45+.55*pg[...,None]);pc*=(1+.35*ss(d,.045,.09)*(1-ss(d,.09,.13)))[...,None]
    campur(O,pl*.96,pc);ny=pl*(idn>.93)*ss(d,.16,.2)*(1-ss(d,.24,.28));campur(O,ny*.8,C(80,225,240));tambah(O,kb(ny,12)*.7,C(40,190,220))
    e=cv2.Canny((pl>.5).astype(np.uint8)*255,50,150);e=cv2.dilate(e,np.ones((3,3)));
    if k!='macet':
        tp=cv2.dilate(e,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,15)));sh=np.roll(np.roll(tp,14,0),-10,1);O*=(1-.5*kb((sh>0).astype(F32),6))[...,None];campur(O,cv2.GaussianBlur((tp>0).astype(F32),(0,0),1),C(116,98,84)*(.75+.5*hal[...,None]));campur(O,cv2.GaussianBlur((e>0).astype(F32),(0,0),1.2),C(120,235,245));tambah(O,kb((e>0).astype(F32),14)*1.1,C(40,190,225))
    # jalan tanah: pasir merah muda
    tn=ss(besar(TN,1.8),.3,.6)*(1-pl)*(1-w);campur(O,tn*.72,C(206,138,146)*(.8+.4*hal[...,None]))
    # jalan pelat: lebar tetap, tepi gelap, inti energi di tengah
    J=pangkas(tulang(J),14 if k=='macet' else 22);el=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n));lk=cv2.dilate(J,el(9 if k=='macet' else 31));c,l,t,_=cv2.connectedComponentsWithStats((lk>0).astype(np.uint8));ok=np.zeros(c,np.uint8);ok[1:]=np.maximum(t[1:,2],t[1:,3])>(60 if k=='macet' else 330);J=J*ok[l]
    if k=='tambang':J=J.copy();J[:,:int(Z*.36)]=0;J[:int(Z*.24),:int(Z*.59)]=0
    rd=.62 if k=='macet' else 1.
    if k!='macet':J=J*(1-cv2.dilate((s['_laut']>0).astype(np.uint8),el(29)));J=np.maximum(J,sambung(J,34))
    g=cv2.GaussianBlur((cv2.dilate(J,el(7))>0).astype(F32),(0,0),2.4);g=(cv2.resize(g,(W,HG),interpolation=cv2.INTER_CUBIC)>.45).astype(np.uint8);g=(tulang(g)>0).astype(np.uint8)
    dj=cv2.distanceTransform(1-g,cv2.DIST_L2,5);lb=11 if k=='macet' else 17;dv=1-w;jm=(1-ss(dj,lb,lb+2))*dv;O*=(1-.45*(1-ss(dj,lb,lb+10))*dv)[...,None];campur(O,jm,C(48,46,58)*(.8+.4*hal[...,None]));tpj=np.exp(-((dj-lb+2)/1.4)**2)*dv;campur(O,tpj*.8,C(150,112,92));it=np.exp(-(dj/2.5)**2)*dv;campur(O,it*(rd*.5+.5),C(130*rd,240*rd,250*rd));tambah(O,kb(it,12)*1.25*rd,C(30,180,230))
    # air: laut nila dan sungai bercahaya
    a8=(s['air']>0).astype(np.uint8);lt=besar(s['_laut'],14);dp=besar(cv2.distanceTransform(a8,cv2.DIST_L2,5),2);dl=besar(cv2.distanceTransform(1-a8,cv2.DIST_L2,5),1)
    ri=fbm(70,sd+51,4,.6);omb=terang(ri*22+fbm(26,sd+53,2)*3,.055)
    pt=np.exp(-(dl/ (9+10*n2))**2)*(1-w)*ss(lt+kb(w*lt,60),.02,.3)*(1-pl)*(1-bt*.6);campur(O,pt*.8,C(226,164,170)*(.82+.36*hal[...,None]))# pantai
    q=np.exp(-dp/26);la=C(24,26,62)*(1-q[...,None])+C(30,92,124)*q[...,None];mg=(ss(n1,.5,.7)*np.exp(-((dp-46)/26)**2))[...,None];la=la*(1-.5*mg)+C(150,50,150)*.5*mg
    q2=np.exp(-dp/16);su=C(10,92,104)*(1-q2[...,None])+C(60,214,206)*q2[...,None];A=la*lt[...,None]+su*(1-lt[...,None]);A*=omb[...,None];kl=ss(ri,.66,.74)*.5;tambah(A,kl*(1-lt)*.9+kl*.25,C(120,255,235))
    bh=np.exp(-((dp-2.2-2*n3)/1.5)**2);campur(A,bh*(.42*lt+.62*(1-lt)),C(190,228,236));campur(O,w,A);tambah(O,kb(w*(1-lt),26)*.28*(1-w)*(1-pl),C(20,190,190))
    # jembatan: dek gelap, rusuk perunggu, rel cahaya
    jl_=np.zeros((HG,W),F32)
    for p,wd in s['JB']:
        p=np.array(p,float);v=p[1]-p[0];n=np.hypot(*v);v/=n;p=np.array([p[0]-v*10,p[1]+v*10]);u=np.array([-v[1],v[0]]);G=lambda z:(int(z[0]*f*8),int(z[1]*fy*8));P4=lambda a,b,c,d:np.array([G(a),G(b),G(c),G(d)],np.int32);hw=15
        poly=lambda c,h0,h1,dy=0,a=p[0],b=p[1]:cv2.fillConvexPoly(O,P4(a+u*h0,b+u*h0,b+u*h1,a+u*h1)+[0,int(dy*8)],tuple(map(float,c)),cv2.LINE_AA,3)
        M=O.copy();poly(C(8,10,20),-hw-3,hw+3,26);O[:]=M*.45+O*.55;poly(C(58,42,40),-hw-2,hw+2,8);poly(C(56,54,66),-hw,hw)
        N=int(np.hypot(*(p[1]-p[0]))//11)
        for i in range(N+1):
            c=p[0]+(p[1]-p[0])*i/N;cv2.line(O,G(c-u*(hw+3)),G(c+u*(hw+3)),tuple(map(float,C(142,92,68))),4,cv2.LINE_AA,3)
        g=np.zeros((HG,W),F32)
        for o in(-hw,0,hw):cv2.line(g,G(p[0]+u*o),G(p[1]+u*o),1.,5 if o else 7,cv2.LINE_AA,3)
        cv2.fillConvexPoly(jl_,P4(p[0]-u*hw,p[1]-u*hw,p[1]+u*hw,p[0]+u*hw),1.,8,3);campur(O,g*.95,C(130,240,250));tambah(O,kb(g,12)*1.2,C(30,180,230))
    s['_jl']=np.maximum(jl_,jm);s['_w'],s['_lt'],s['_dp']=w,lt,dp;return np.clip(O,0,255)
def tulang(m):
    from skimage.morphology import skeletonize;return skeletonize(m>0).astype(np.uint8)*255
def sambung(J,r):# sambung ujung jalan yang terputus dekat
    J=(J>0).astype(np.uint8);n,l=cv2.connectedComponents(J,connectivity=8);nb=cv2.filter2D(J.astype(F32),-1,np.ones((3,3),F32),borderType=cv2.BORDER_CONSTANT)*J;E=np.argwhere(nb==2);O=np.zeros_like(J);Y=np.argwhere(J>0);lb=l[Y[:,0],Y[:,1]]
    for y,x in E:
        d=np.hypot(Y[:,0]-y,Y[:,1]-x)+(lb==l[y,x])*1e4;i=int(d.argmin())
        if d[i]<r:cv2.line(O,(int(x),int(y)),(int(Y[i,1]),int(Y[i,0])),1,1)
    return O*255
def pangkas(J,n):# buang ranting pendek dan titik kecil
    J=(J>0).astype(np.uint8);K=np.ones((3,3),F32)
    for _ in range(4):
        nb=cv2.filter2D(J.astype(F32),-1,K,borderType=cv2.BORDER_CONSTANT)*J;J[nb<=2]=0
    c,l,t,_=cv2.connectedComponentsWithStats(J,connectivity=8);ok=np.zeros(c,np.uint8);ok[1:]=t[1:,4]>=n;return ok[l]*255
def potong(b,poly=None):# benda dari lukisan
    x0,y0,x1,y1=b;c=T[y0:y1,x0:x1];g=np.full(c.shape[:2],cv2.GC_BGD,np.uint8)
    q=np.array(poly,np.int32)-[x0,y0];m=np.zeros_like(g);cv2.fillPoly(m,[q],1);g[m>0]=cv2.GC_PR_FGD;g[cv2.erode(m,np.ones((13,13)))>0]=cv2.GC_FGD;cv2.grabCut(c,g,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK);a=((g==1)|(g==3)).astype(F32);n,l,t,_=cv2.connectedComponentsWithStats((a>0).astype(np.uint8));a=(l==1+np.argmax(t[1:,4])).astype(F32);ys,xs=np.where(a>0);s=slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1);return np.dstack([c[s].astype(F32),cv2.GaussianBlur(a,(0,0),.8)[s]*255])
def jadi(k):
    s=SU[k];O=lantai(k,s);G=np.vstack([np.repeat(cv2.GaussianBlur(O[:60],(0,0),40)[:1],OY,0),O]);del O
    def tempel(I,x,y,a=1.):
        h,w=I.shape[:2];x0,y0=max(0,x),max(0,y);x1,y1=min(W,x+w),min(H,y+h)
        if x1<=x0 or y1<=y0:return
        c=I[y0-y:y1-y,x0-x:x1-x];A=c[...,3:]/255*a;G[y0:y1,x0:x1]=G[y0:y1,x0:x1]*(1-A)+c[...,:3]*A
    ch={}
    def siap(n,w,fl):
        w=max(6,int(w*f)//3*3);q=(n,w,fl)
        if q not in ch:
            I=KIT[n];h=max(4,round(I.shape[0]*w/I.shape[1]));J=I.copy();J[...,:3]*=J[...,3:]/255;J=cv2.resize(J,(w,h),interpolation=cv2.INTER_AREA);J[...,:3]=np.clip(J[...,:3]*255/np.maximum(J[...,3:],1),0,255)
            if fl:J=J[:,::-1]
            sh=cv2.resize(J[...,3],(w,max(3,int(h*.42))));hh=len(sh);M=F32([[1,-.75,.75*hh+3],[0,1,3]]);sh=cv2.warpAffine(sh,M,(w+int(.75*hh)+6,hh+6));sh=cv2.GaussianBlur(sh,(0,0),1.8)
            # pantulan cahaya di tanah, dari bagian yang menyala
            mx,mn=J[...,:3].max(2),J[...,:3].min(2);ny=((mx>200)&(mx-mn>70)&(J[...,3]>128)).astype(F32);gl=None
            if w>34 and ny.sum()>14:
                p=int(w*.35);z=cv2.copyMakeBorder(ny,p,p,p,p,cv2.BORDER_CONSTANT);col=(J[...,:3]*ny[...,None]).sum((0,1))/ny.sum();gl=(cv2.GaussianBlur(z,(0,0),w*.11)*1.5,col.astype(F32),p)
            ch[q]=(J,np.dstack([np.full_like(sh,18)]*3+[sh]),gl)
        return ch[q]
    D=list(s['D']);R=np.random.RandomState(len(D))
    # hiasan di laut dekat pantai: kristal raksasa
    dp=s['_dp'];lt=s['_lt'];n=0
    for _ in range(4000):
        if n>=16:break
        x,y=R.uniform(60,Z-60),R.uniform(90,Z-60);i,j=int(y*fy),int(x*f)
        if lt[i,j]<.9 or not 34<dp[i,j]<120 or any(abs(x-d[2])+abs(y-d[0])<170 for d in D[-n:] if n):continue
        D.append((y,['al9','al10','al11'][R.randint(3)],x,R.uniform(46,92),R.randint(2)));n+=1
    D.sort(key=lambda d:d[0])
    for y,n,x,w,fl in D:
        if n in('al0','al1','al2','al3','al5','al6','al7','al8','al9','al10','al11') and s['_jl'][int(y*fy),int(x*f)]>.3 and n not in('al9','al10','al11'):continue
        if n=='al0' and RG[int(y//150)%16,int((x+y*.3)//170)%16]>.5:n='al0b'
        if n in GANTI.get(k,{}):n=GANTI[k][n]
        J,sh,gl=siap(n,w,fl);X,Y=int(x*f),int(y*fy)+OY;tempel(sh,X-J.shape[1]//2,Y-len(sh)+3,.5);tempel(J,X-J.shape[1]//2,Y-J.shape[0]+2)
        if gl:
            g,c,p=gl;h_,w_=g.shape;x0,y0=X-J.shape[1]//2-p,Y-J.shape[0]+2-p
            if x0>=0 and y0>=0 and x0+w_<=W and y0+h_<=H:r=G[y0:y0+h_,x0:x0+w_];r[:]=255-(255-r)*(1-np.clip(g*.55,0,.6)[...,None]*c/255)
    ex=np.clip(np.minimum(np.arange(W),W-1-np.arange(W))/(45*S),0,1);ey=np.clip(np.minimum(np.arange(H)-OY,H-1-np.arange(H))/(22*S),0,1);e=(ex[None]*ey[:,None])[...,None].astype(F32);e=e*e*(3-2*e);G=G*e+C(33,56,82)*0*(1-e)+LAUT*(1-e);G=np.clip(G,0,255).astype(np.uint8)
    o=f'game/b/{k}_x';os.makedirs(o,exist_ok=True);os.makedirs('/tmp/al',exist_ok=True)
    for j in range(4):
        for i in range(4):cv2.imwrite(f'{o}/{j}{i}.webp',G[j*H//4:(j+1)*H//4,i*W//4:(i+1)*W//4],[cv2.IMWRITE_WEBP_QUALITY,74])
    cv2.imwrite(f'{o}/a.webp',cv2.resize(G,(1500,round(1500*H/W)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,78]);cv2.imwrite(f'/tmp/al/p_{k}.jpg',cv2.resize(G,(1500,1148),interpolation=cv2.INTER_AREA));cv2.imwrite(f'/tmp/al/g_{k}.png',G)
LAUT=C(24,26,62);KIT={}
for g in('sb','tg','mc','al','ld'):
    for i in range(12):
        I=cv2.imread(f'aset/alien/{g}{i}.webp',-1).astype(F32);KIT[f'{g}{i}']=I
# menara melilit dari lukisan, jadi mercu di tiap pulau
KIT['menara']=potong((420,80,760,350),[(602,95),(612,98),(604,150),(622,160),(630,95),(648,110),(652,170),(668,220),(690,262),(735,310),(728,318),(690,300),(676,322),(600,322),(560,300),(528,300),(520,290),(556,262),(578,215),(592,160),(592,120)])
z=KIT['al0'].copy();hv=cv2.cvtColor(np.clip(z[...,:3],0,255).astype(np.uint8),cv2.COLOR_BGR2HSV);v=(hv[...,0]>120)&(hv[...,0]<152);hv[...,0][v]=92;hv[...,1][v]=np.clip(hv[...,1][v]*1.25,0,255);hv[...,2][v]=np.clip(hv[...,2][v]*1.15,0,255);z[...,:3]=cv2.cvtColor(hv,cv2.COLOR_HSV2BGR);KIT['al0b']=z;RG=np.random.RandomState(4).rand(16,16)
GANTI={'sawit':{'sb3':'menara'},'tambang':{'tg2':'menara'},'macet':{'mc3':'menara'}}
for k in(sys.argv[3:]or SU):jadi(k);print(k,sum(os.path.getsize(f'game/b/{k}_x/{x}') for x in os.listdir(f'game/b/{k}_x'))//1024,'KB',flush=True)
