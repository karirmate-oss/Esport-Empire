"""Tema map Royale: ketiga pulau diwarnai ulang dan diberi kristal serta jamur dari lukisan tema. Bentuk pulau, jalan, dan rumah tidak berubah.
pakai: python3 alat/skin_royale.py <lukisan tema> <medan.json> [peta]   (medan.json = isi MEDAN di game/medan.js)"""
import cv2,numpy as np,sys,json,os
T=cv2.imread(sys.argv[1]);MD=json.load(open(sys.argv[2]));W,H=4500,3444;K=4.5
def lut(*p):
    x=[a for a,_ in p];return np.stack([np.interp(np.arange(256),x,[c[2-k]for _,c in p])for k in range(3)],1).astype(np.float32)
RUMPUT=lut((0,(16,10,24)),(45,(54,36,68)),(90,(112,72,124)),(140,(176,118,172)),(200,(228,180,218)),(255,(250,232,250)))
VIO=lut((0,(14,10,30)),(45,(50,40,92)),(90,(100,78,160)),(140,(156,128,214)),(255,(235,225,255)))
MAG=lut((0,(28,8,28)),(45,(94,32,82)),(90,(172,64,142)),(140,(226,112,186)),(255,(255,225,245)))
TANAH=lut((0,(16,8,20)),(60,(66,42,72)),(110,(120,76,112)),(165,(182,122,152)),(220,(236,182,200)),(255,(255,235,240)))
LAUT=lut((0,(16,14,38)),(40,(40,34,84)),(80,(66,58,124)),(120,(80,112,164)),(170,(110,196,206)),(255,(225,245,250)))
SUNGAI=lut((0,(8,46,62)),(40,(16,88,106)),(90,(40,146,158)),(150,(98,200,204)),(255,(230,252,255)))
BETON=lut((0,(10,9,18)),(80,(58,54,74)),(150,(124,116,138)),(255,(232,228,246)))
ATAP=lut((0,(18,12,18)),(70,(84,56,62)),(130,(158,112,100)),(200,(216,176,150)),(255,(250,235,220)))
def pandu(I,p,r,e=4e-4):
    f=lambda a:cv2.blur(a,(2*r+1,2*r+1));mi,mp=f(I),f(p);a=(f(I*p)-mi*mp)/(f(I*I)-mi*mi+e);b=mp-a*mi;return np.clip(f(a)*I+f(b),0,1)
def ss(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def acak(s,seed):
    r=np.random.RandomState(seed).rand(H//s+3,W//s+3).astype(np.float32);return cv2.resize(cv2.GaussianBlur(r,(0,0),1),(W,H),interpolation=cv2.INTER_CUBIC)
def potong(b,seed):
    x0,y0,x1,y1=b;c=T[y0:y1,x0:x1];h=cv2.cvtColor(c,cv2.COLOR_BGR2HSV);H_,S_,V_=[h[...,k].astype(int)for k in range(3)]
    if seed=='c':m=(H_>78)&(H_<98)&(S_>85)&(V_>125)
    elif seed=='u':m=(H_>132)&(H_<160)&(S_>95)&(V_>135)
    else:m=(H_>160)|(H_<8);m&=(S_>70)&(V_>150)
    n,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5))));k=1+np.argmax(st[1:,4]);inti=(l==k)
    g=np.where(inti,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8);g[inti&m&(V_>165)]=cv2.GC_FGD;g[~(cv2.dilate(inti.astype(np.uint8),np.ones((7,7)))>0)]=cv2.GC_BGD
    cv2.grabCut(c,g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK);a=((g==1)|(g==3)).astype(np.float32)
    n,l,st,_=cv2.connectedComponentsWithStats((a>0).astype(np.uint8));a=(l==1+np.argmax(st[1:,4])).astype(np.float32);ys,xs=np.where(a>0);s=slice(max(0,ys.min()-2),ys.max()+3),slice(max(0,xs.min()-2),xs.max()+3)
    return c[s].astype(np.float32),cv2.GaussianBlur(a,(0,0),.7)[s],seed
KR=[potong(b,s)for b,s in[((690,125,760,190),'c'),((1770,105,1830,170),'c'),((1055,270,1115,335),'u'),((2235,310,2300,395),'c'),((2300,340,2365,410),'u'),((465,580,530,650),'c'),((530,635,580,695),'u'),((1785,460,1850,530),'c'),((215,875,300,970),'u'),((1405,1210,1460,1270),'c'),((2125,550,2180,610),'c'),((165,590,220,650),'u')]]
JM=[potong(b,'m')for b in[(1640,695,1700,742),(850,115,890,140)]]
def tempel(O,q,x,y,t):
    c,a,s=q;k=t/c.shape[0];c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);a=np.clip(cv2.resize(a,(c.shape[1],c.shape[0]),interpolation=cv2.INTER_CUBIC),0,1);h,w=a.shape
    g=int(h*.9);X0,X1,Y0,Y1=x-g,x+g,y-g-h//3,y+g//2
    if X0<0 or Y0<0 or X1>=W or Y1>=H:return
    v=np.zeros((Y1-Y0,X1-X0),np.float32);cv2.circle(v,(g,Y1-Y0-g//2-h//3),int(h*.34),1,-1);v=cv2.GaussianBlur(v,(0,0),h*.24)[...,None]*{'c':.42,'u':.42,'m':.16}[s]
    G=np.array({'c':(230,225,90),'u':(245,90,190),'m':(200,120,235)}[s],np.float32);R=O[Y0:Y1,X0:X1];R[:]=255-(255-R)*(1-v*G/255)
    sh=np.zeros((Y1-Y0,X1-X0),np.float32);cv2.ellipse(sh,(g,Y1-Y0-g//2),(int(w*.42),int(w*.14)),0,0,360,1,-1);R*=1-.55*cv2.GaussianBlur(sh,(0,0),4)[...,None]
    y0,x0=y-h,x-w//2;R=O[y0:y,x0:x0+w];a=a[...,None];R[:]=R*(1-a)+np.clip(c*1.08,0,255)*a
def jadi(n):
    I=np.vstack([np.hstack([cv2.imread(f'game/b/{n}/{j}{i}.webp')for i in range(4)])for j in range(4)])[:H,:W];I=cv2.resize(I,(W,H))if I.shape[:2]!=(H,W)else I
    m=MD[n];md=np.array([list(m['md'][k*128:k*128+128])for k in range(128)]);air=(md=='~').astype(np.uint8)
    # petak dunia 0..1000 -> gambar: y = (y*.72+46)*4.5
    def ke(a,sm=1):
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32);u=xx/K*128/1000-.5;v=(yy/K-46)/.72*128/1000-.5;return cv2.remap(a.astype(np.float32),u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=float(a[0,0]))
    lt=cv2.copyMakeBorder(air,14,14,14,14,cv2.BORDER_CONSTANT,value=1);bk=cv2.morphologyEx(lt,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)));_,lb=cv2.connectedComponents(bk);laut=cv2.dilate((lb==lb[0,0]).astype(np.uint8),np.ones((3,3)))[14:-14,14:-14]&air
    F=I.astype(np.float32);Y=cv2.cvtColor(I,cv2.COLOR_BGR2GRAY).astype(np.float32);hs=cv2.cvtColor(I,cv2.COLOR_BGR2HSV);h,s=hs[...,0].astype(np.float32),hs[...,1].astype(np.float32)
    g=Y/255;wa=ke(air);biru=ss(h,78,90)*(1-ss(h,118,128))*ss(s,50,95);w=pandu(g,wa,26);w=np.clip(np.maximum(w*ss(wa,.05,.5),biru*ss(wa,.02,.35)),0,1);
    # sungai di sekitar jembatan: warna air yang sama di antara dua ujung sungai ikut dihitung sebagai air
    La=cv2.cvtColor(I,cv2.COLOR_BGR2LAB).astype(np.float32);dl=(wa>.95)&(ke(laut)<.02)
    if dl.sum()>3e4:
        tt=ke(cv2.morphologyEx(air,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))-air)*(1-ke((md=='b').astype(np.uint8)));mu=np.median(La[dl],0);z=np.sqrt((((La-mu)/np.array((26,9,9)))**2).sum(2));w=np.maximum(w,ss(tt,.2,.6)*cv2.GaussianBlur(1-ss(z,.9,1.7),(0,0),2.5))
    w=ss(w,.3,.7);wl=cv2.GaussianBlur(ke(laut),(0,0),30)
    b=cv2.GaussianBlur(ke((md=='b').astype(np.uint8)),(0,0),6)
    ab=1-ss(s,38,70);hj=ss(h,19,30)*(1-ss(h,92,100));jg=1-ss(h,16,25)+ss(h,165,172)
    P=lambda L,k=1.:L[np.clip(Y*k,0,255).astype(np.uint8)]
    n1,n2=acak(170,3),acak(60,5);ph=hj*ss(s,85,130);mv=ss(n1,.44,.56)[...,None]*ss(n2,.35,.6)[...,None]
    veg=P(RUMPUT,.92);veg=veg*(1-.4*mv)+P(VIO,.95)*.4*mv;tr=P(VIO,1.05)*(1-mv)+P(MAG,1.05)*mv;veg=veg*(1-ph[...,None]*.75)+tr*ph[...,None]*.75
    tn=P(TANAH,.98);tn=tn*(1-.45*mv)+P(RUMPUT,.95)*.45*mv;jg=np.clip(jg,0,1)[...,None];O=veg*(1-jg)+tn*jg
    at=(jg[...,0]*ss(b,.25,.6)*ss(s,60,110))[...,None];O=O*(1-at)+P(ATAP,1.05)*at
    a3=ab[...,None];O=O*(1-a3)+P(BETON,1.02)*a3
    kc=(biru*(1-ss(wa,.2,.6)))[...,None];O=O*(1-kc)+P(SUNGAI,1.05)*kc
    # jalan: jalur abu-abu memanjang di luar rumah, garis tengahnya menyala
    J=((ab>.55)&(Y>70)&(Y<185)&(b<.12)&(w<.3)).astype(np.uint8);J=cv2.morphologyEx(J,cv2.MORPH_OPEN,np.ones((5,5)));lb2=cv2.morphologyEx(J,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)));J=J&(1-cv2.dilate(lb2,np.ones((9,9))))
    c,l,st,_=cv2.connectedComponentsWithStats(J);ok=np.zeros(c,np.uint8);ok[1:]=(st[1:,4]>900)&(np.maximum(st[1:,2],st[1:,3])>110);J=ok[l];ds=cv2.distanceTransform(J,cv2.DIST_L2,5);mx=cv2.dilate(ds,np.ones((25,25)));tg=((ds>mx*.62)&(ds>2)).astype(np.float32);tg=cv2.GaussianBlur(tg,(0,0),1.6)[...,None];gl=cv2.GaussianBlur(tg[...,0],(0,0),9)[...,None]
    O=O*(1-.62*tg)+np.array((238,214,104),np.float32)*.62*tg;O=255-(255-O)*(1-np.clip(gl*.5,0,1)*np.array((225,190,70),np.float32)/255)
    wt=P(LAUT)*wl[...,None]+P(SUNGAI,1.15)*(1-wl[...,None]);O=O*(1-w[...,None])+wt*w[...,None]
    # kilau ungu dan toska di dekat pantai
    tp=np.exp(-((cv2.GaussianBlur(ke(1-laut),(0,0),44)-.2)/.12)**2)*w*wl*ss(acak(90,9),.5,.66);k2=ss(acak(300,11),.45,.55)[...,None];O=255-(255-O)*(1-(tp*.42)[...,None]*(np.array((225,90,200),np.float32)*k2+np.array((190,185,60),np.float32)*(1-k2))/255)
    q=np.ones((H,W),np.float32);O=np.clip(O,0,255);O=(O-128)*1.07+126;O=O*.94+cv2.GaussianBlur(O,(0,0),14)*.06
    # hiasan: kristal dan jamur di tanah terbuka, jauh dari rumah, jalan, dan air
    R=np.random.RandomState(sum(map(ord,n)));L=[];jd=cv2.dilate(J,np.ones((31,31)));tl=cv2.dilate((md=='b').astype(np.uint8),np.ones((3,3)))|cv2.dilate(air,np.ones((3,3)))
    for _ in range(60000):
        if len(L)>=150:break
        x,y=R.uniform(60,940),R.uniform(70,940);i,j=int(x*.128),int(y*.128)
        if tl[j,i] or md[j,i]=='r':continue
        X,Yq=int(x*K),int((y*.72+46)*K);jn='k'if len(L)<58 else'j';d=46 if jn=='k'else 22
        if jd[Yq,X] or any(np.hypot(x-a,y-c)<(d if e==jn else 16)for a,c,e in L):continue
        L.append((x,y,jn))
    for x,y,jn in sorted(L,key=lambda q:q[1]):
        if jn=='k':tempel(O,KR[R.randint(len(KR))],int(x*K),int((y*.72+46)*K),int(R.uniform(62,118)))
        else:tempel(O,JM[R.randint(len(JM))],int(x*K),int((y*.72+46)*K),int(R.uniform(15,26)))
    O=O.astype(np.uint8);os.makedirs(f'game/b/{n}_x',exist_ok=True)
    cv2.imwrite(f'game/b/{n}_x/a.webp',cv2.resize(O,(1500,1149),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,82])
    for j in range(4):
        for i in range(4):cv2.imwrite(f'game/b/{n}_x/{j}{i}.webp',O[j*861:j*861+861,i*1125:i*1125+1125],[cv2.IMWRITE_WEBP_QUALITY,74])
    print(n,len(L));cv2.imwrite(f'/tmp/skm/r_{n}.jpg',cv2.resize(O,(1500,1149),interpolation=cv2.INTER_AREA));cv2.imwrite(f'/tmp/skm/z_{n}.jpg',O[1500:2300,1500:2700])
for n in(sys.argv[3:]or MD):jadi(n)
