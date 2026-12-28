"""Periksa semua hero satu per satu: tiap jurus digambar tanpa skin dan dengan skin Rimba Neon, lalu
1) dibandingkan dengan seluruh jurus lain di mode yang sama, 2) warnanya diukur, 3) versi standar dan skin harus berbeda, 4) recall harus identik di semua hero.
pakai: python3 tes/skin_hero.py <folder hasil>"""
from playwright.sync_api import sync_playwright as P
import sys,os,base64,json,cv2,numpy as np
O=sys.argv[1];G='file://'+os.path.abspath('game')+'/'
open('/tmp/ciri.html','w').write(f'<script>GB="{G}"</script>'+''.join(f'<script src="{G}{x}.js"></script>' for x in('data','sys','motif','jurus','ajian','ciri')))
JS='''()=>{const C=document.createElement('canvas');C.width=720;C.height=200;const x=C.getContext('2d',{willReadFrequently:true}),IMG=Array.from({length:10},(_,i)=>{const m=new Image;m.src=GB+'m/fx'+i+'.webp';return m});
const SP=(i,X,Y,w,al=1,r=0,z,k)=>{const c=k||x,m=IMG[i];if(!m?.naturalWidth||al<=0)return;c.save();c.globalAlpha*=Math.min(1,al);c.translate(X,Y);c.rotate(r||0);const h=w*m.naturalHeight/m.naturalWidth;c.drawImage(m,-w/2,-h/2,w,h);c.restore()};
const f=(h,i)=>({h,i,o:{s:0},x:60,y:120,X:165,Y:95,a:Math.atan2(-25,105),j:108,L:[[165,95],[190,120]],K:[[60,120],[45,95]],t:0,l:1,r:1,c:'#fff',u:''});
window.JR_=(h,i,gy,aura)=>{Ciri.UJI.aura=aura;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,720,200);[.25,.5,.75].forEach((q,n)=>{x.save();x.beginPath();x.rect(n*240,0,240,200);x.clip();x.translate(n*240,0);Ciri.lukis(x,f(h,i),q,gy,SP);x.restore()});return C.toDataURL('image/png')};
window.RC_=(h,v,p)=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,720,200);if(p<0)Ajian.tiba(x,h,120,160,13,-p,SP);else{Ajian.recall(x,h,v,120,160,13,p,3.1,0,SP);Ajian.recall(x,h,v,120,160,13,p,3.1,1,SP)}return C.toDataURL('image/png')}}'''
dc=lambda u:cv2.imdecode(np.frombuffer(base64.b64decode(u.split(',')[1]),np.uint8),-1)
BG=np.array([34,42,28],np.float32);atas=lambda I:I[...,:3]*(I[...,3:]/255.)+BG*(1-I[...,3:]/255.)
def fitur(I):
    D=cv2.resize(atas(I).astype(np.float32)-BG,(180,50),interpolation=cv2.INTER_AREA);D=cv2.GaussianBlur(D,(0,0),.7);s=np.abs(D).max(2);return D.ravel()/(np.linalg.norm(D)+1e-6),s.ravel()/(np.linalg.norm(s)+1e-6)
def warna(I):# bagian ungu-magenta, toska-biru, dan warna lain dari piksel berwarna
    H=cv2.cvtColor(np.clip(I[...,:3],0,255).astype(np.uint8),cv2.COLOR_BGR2HSV);m=(I[...,3]>70)&(H[...,1]>70)&(H[...,2]>90);w=(I[...,3]/255.)[m];h=H[...,0][m];t=w.sum()+1e-6;u=w[(h>120)&(h<172)].sum()/t;b=w[(h>=78)&(h<=120)].sum()/t;return u*100,b*100,(1-u-b)*100
with P() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);g=b.new_page();ER=[];g.on('pageerror',lambda e:ER.append(str(e)));g.goto('file:///tmp/ciri.html');g.evaluate(JS);g.wait_for_timeout(700)
    N,SK=g.evaluate("()=>[Object.keys(Jurus.T),Object.fromEntries(Object.keys(Sys.H).map(h=>[h,Sys.H[h].sk]))]");tanpa=[h for h in SK if h not in N]
    K=[(h,i) for h in N for i in range(3)];F=[[],[]];IM=[{},{}];WR=[{},{}]
    for gy in(0,1):
        for h,i in K:
            I=dc(g.evaluate('a=>JR_(...a)',[h,i,gy,False]));F[gy].append(fitur(I))
            if gy:I=dc(g.evaluate('a=>JR_(...a)',[h,i,gy,True]))
            IM[gy][(h,i)]=I;WR[gy][(h,i)]=warna(I)
    sm=np.array([[a[0]==c[0] and a!=c for c in K] for a in K]);BR=[];dp=[]
    for gy in(0,1):
        C=np.array([f[0] for f in F[gy]]);S=np.array([f[1] for f in F[gy]]);c=C@C.T;s=S@S.T;np.fill_diagonal(c,-1);np.fill_diagonal(s,-1);z=np.minimum(c/.85,s/.88);j=z.argmax(1);BR.append([(float(z[n,j[n]]),K[j[n]],float(c[n,j[n]]),float(s[n,j[n]])) for n in range(len(K))])
    sil=[(float(F[0][n][0]@F[1][n][0]),K[n]) for n in range(len(K))]
    q=g.evaluate('N=>{const o=[];for(let v=0;v<7;v++)for(const p of[.3,.6,.95,-.3]){const s=new Set(N.map(h=>RC_(h,v,p)));o.push([v,p,s.size])}return o}',N)
    # laporan per hero
    L=['hero,mode,skill 1,skill 2,ultimate,paling mirip (100 = batas dianggap sama),warna ungu terendah,warna di luar tema tertinggi,hasil'];gg=[]
    for a,h in enumerate(N):
        for gy in(0,1):
            z=[BR[gy][a*3+i] for i in range(3)];m=max(z,key=lambda t:t[0]);u=min(WR[gy][(h,i)][0] for i in range(3));l=max(WR[gy][(h,i)][2] for i in range(3));ok=m[0]<1 and(not gy or u>=40 and l<=6) and max(sil[a*3+i][0] for i in range(3))<.85
            if not ok:gg.append((h,'skin' if gy else 'standar','mirip %.0f %s'%(m[0]*100,m[1]),'ungu %.0f'%u,'luar %.0f'%l,'std-skin %.2f'%max(sil[a*3+i][0] for i in range(3))))
            L.append(','.join([h,'skin' if gy else 'standar',*[str(x).replace(',',' ') for x in SK[h]],f'{m[0]*100:.0f} ({m[1][0]} {m[1][1]+1})',f'{u:.0f}%' if gy else '',f'{l:.0f}%' if gy else '','lolos' if ok else 'GAGAL']))
    open(O+'/cek_hero.csv','w').write('\n'.join(L))
    print('hero',len(N),'jurus',len(K),'x 2 mode | hero tanpa efek',tanpa,'| galat',ER[:3]);print('recall: tampilan berbeda antar hero',[x for x in q if x[2]!=1] or 'tidak ada, 7 desain x 4 saat sama di semua hero');print('hero gagal',len({x[0] for x in gg}),'baris',len(gg))
    for x in gg[:40]:print('  ',*x)
    # gambar bukti: tiap hero satu baris, kiri standar, kanan skin
    n=0
    for a in range(0,len(N),21):
        R=[]
        for h in N[a:a+21]:
            r=[]
            for gy in(0,1):
                for i in range(3):
                    I=atas(IM[gy][(h,i)][:,240:480]).astype(np.uint8);I=cv2.resize(I,(216,180),interpolation=cv2.INTER_AREA).copy();t=(h+': ' if i==0 and not gy else '')+SK[h][i];cv2.putText(I,t[:27],(5,15),0,.42,(255,255,255),1,cv2.LINE_AA);r.append(I)
                if not gy:r.append(np.full((180,10,3),255,np.uint8))
            R.append(np.hstack(r));R.append(np.full((2,R[0].shape[1],3),90,np.uint8))
        n+=1;cv2.imwrite(f'{O}/cek_hero_{n}.jpg',np.vstack(R),[1,86])
