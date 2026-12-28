"""Periksa semua hero satu per satu: tiap jurus digambar tanpa skin dan dengan setiap skin Moba di katalog.js, lalu
1) dibandingkan dengan seluruh jurus lain di mode yang sama, 2) warnanya diukur, 3) versi standar dan skin harus berbeda, 4) recall harus identik di semua hero.
pakai: python3 tes/skin_hero.py <folder hasil> [berkas paket tambahan]
       python3 tes/skin_hero.py cari <id skin> [berkas paket tambahan]   mencari isian geser dan tukar yang lolos"""
from playwright.sync_api import sync_playwright as P
import sys,os,base64,json,cv2,numpy as np
CR=sys.argv[1]=='cari' and sys.argv.pop(1);O=sys.argv[1];G='file://'+os.path.abspath('game')+'/'
PK=open(sys.argv[2]).read() if len(sys.argv)>2 else ''
open('/tmp/ciri.html','w').write(f'<script>GB="{G}"</script>'+''.join(f'<script src="{G}{x}.js"></script>'+(f'<script>{PK}</script>' if x=='katalog' else '') for x in('data','sys','motif','katalog','jurus','ajian','ciri')))
JS='''()=>{const C=document.createElement('canvas');C.width=720;C.height=200;const x=C.getContext('2d',{willReadFrequently:true}),IMG=Array.from({length:10},(_,i)=>{const m=new Image;m.src=GB+'m/fx'+i+'.webp';return m});
const SP=(i,X,Y,w,al=1,r=0,z,k)=>{const c=k||x,m=IMG[i];if(!m?.naturalWidth||al<=0)return;c.save();c.globalAlpha*=Math.min(1,al);c.translate(X,Y);c.rotate(r||0);const h=w*m.naturalHeight/m.naturalWidth;c.drawImage(m,-w/2,-h/2,w,h);c.restore()};
const f=(h,i)=>({h,i,o:{s:0},x:60,y:120,X:165,Y:95,a:Math.atan2(-25,105),j:108,L:[[165,95],[190,120]],K:[[60,120],[45,95]],t:0,l:1,r:1,c:'#fff',u:''});
window.JR_=(h,i,gy,aura)=>{Ciri.UJI.aura=aura;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,720,200);[.25,.5,.75].forEach((q,n)=>{x.save();x.beginPath();x.rect(n*240,0,240,200);x.clip();x.translate(n*240,0);Ciri.lukis(x,f(h,i),q,gy,SP);x.restore()});return C.toDataURL('image/png')};
window.RC_=(h,v,p)=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,720,200);if(p<0)Ajian.tiba(x,h,120,160,13,-p,SP,v);else{Ajian.recall(x,h,v,120,160,13,p,3.1,0,SP);Ajian.recall(x,h,v,120,160,13,p,3.1,1,SP)}return C.toDataURL('image/png')}}'''
dc=lambda u:cv2.imdecode(np.frombuffer(base64.b64decode(u.split(',')[1]),np.uint8),-1)
BG=np.array([34,42,28],np.float32);atas=lambda I:I[...,:3]*(I[...,3:]/255.)+BG*(1-I[...,3:]/255.)
def fitur(I):
    D=cv2.resize(atas(I).astype(np.float32)-BG,(180,50),interpolation=cv2.INTER_AREA);D=cv2.GaussianBlur(D,(0,0),.7);s=np.abs(D).max(2);return D.ravel()/(np.linalg.norm(D)+1e-6),s.ravel()/(np.linalg.norm(s)+1e-6)
def rona(w):# rona warna sepanjang gradasi tema
    q=[np.array([int(c[i:i+2],16) for i in(5,3,1)],np.float32) for c in w];L=[q[0]+(q[1]-q[0])*k/8 for k in range(9)]+[q[1]+(q[2]-q[1])*k/8 for k in range(9)];return cv2.cvtColor(np.uint8([L]),cv2.COLOR_BGR2HSV)[0,:,0].astype(int)
def warna(I,R):# bagian warna utama sampai puncak, dan bagian di luar tema, dari piksel berwarna
    H=cv2.cvtColor(np.clip(I[...,:3],0,255).astype(np.uint8),cv2.COLOR_BGR2HSV);m=(I[...,3]>70)&(H[...,1]>70)&(H[...,2]>90);w=(I[...,3]/255.)[m];h=H[...,0][m].astype(int);t=w.sum()+1e-6;dk=lambda S,z:np.min([np.minimum(abs(h-v),180-abs(h-v)) for v in S],0)<=z;return w[dk(R[6:],12)].sum()/t*100,w[~dk(R,14)].sum()/t*100
with P() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);g=b.new_page();ER=[];g.on('pageerror',lambda e:ER.append(str(e)));g.goto('file:///tmp/ciri.html');g.evaluate(JS);g.wait_for_timeout(700)
    N,SK=g.evaluate("()=>[Object.keys(Jurus.T),Object.fromEntries(Object.keys(Sys.H).map(h=>[h,Sys.H[h].sk]))]");tanpa=[h for h in SK if h not in N]
    if CR:
        K=[(h,i) for h in N for i in range(3)];pk=set(g.evaluate("()=>KTE.SKIN.filter(s=>s.div==='m'&&s.efek).map(s=>s.geser||0)"));lm=[np.array([fitur(dc(g.evaluate('a=>JR_(...a)',[h,i,m,False])))[1] for h,i in K]) for m in(0,'moba')]
        import random;random.seed(4);nT,nU=g.evaluate('()=>[Ciri.TNH.length,Ciri.UDR.length]');n=next(x for x in(17,29,43,53,61,71,83,97) if x not in pk);g.evaluate("([id,n])=>KTE.SKIN.push({...KTE.skin(id),id:id+'_x',geser:n,tukar:{}})",[O,n])
        lh=lambda h,i:fitur(dc(g.evaluate('a=>JR_(...a)',[h,i,O+'_x',False])));f=[lh(*k) for k in K];C=np.array([t[0] for t in f]);S=np.array([t[1] for t in f]);TK={}
        def nl(k,c,s):
            z=np.minimum(C@c/.85,S@s/.88);z[k]=-1;return max(float(z.max()),max(float(l[k]@s) for l in lm)/.95)
        for k,(h,i) in enumerate(K):
            b0=nl(k,C[k],S[k])
            for _ in range(40):
                if b0<.97:break
                w=[random.randrange(nT),random.randrange(nU)];lama=g.evaluate("([d,h,i,w])=>{const q=Ciri.temaH(d).pb[h][i],l=[q.t,q.a];[q.t,q.a]=w;return l}",[O+'_x',h,i,w]);c,s_=lh(h,i);z=nl(k,c,s_)
                if z<b0:b0=z;C[k],S[k]=c,s_;TK[h+str(i)]=w
                else:g.evaluate("([d,h,i,w])=>{const q=Ciri.temaH(d).pb[h][i];[q.t,q.a]=w}",[O+'_x',h,i,lama])
        ak=max(nl(k,C[k],S[k]) for k in range(len(K)));print('LOLOS, tulis di paket:' if ak<1 else 'belum lolos',f"geser:{n},tukar:{json.dumps(TK,separators=(',',':'))}",'| paling mirip %.0f'%(ak*100))
        sys.exit()
    MD=[0]+g.evaluate("()=>KTE.SKIN.filter(s=>s.div==='m'&&s.efek).map(s=>s.id)");RN={m:rona(g.evaluate('m=>KTE.tema(m).warna',m)) for m in MD if m};nm=lambda m:m or 'standar'
    K=[(h,i) for h in N for i in range(3)];F={};IM={};WR={}
    for m in MD:
        F[m]=[];IM[m]={}
        for h,i in K:
            I=dc(g.evaluate('a=>JR_(...a)',[h,i,m,False]));F[m].append(fitur(I))
            if m:I=dc(g.evaluate('a=>JR_(...a)',[h,i,m,True]));WR[(m,h,i)]=warna(I,RN[m])
            IM[m][(h,i)]=I
    BR={}
    for m in MD:
        C=np.array([f[0] for f in F[m]]);S=np.array([f[1] for f in F[m]]);c=C@C.T;s=S@S.T;np.fill_diagonal(c,-1);np.fill_diagonal(s,-1);z=np.minimum(c/.85,s/.88);j=z.argmax(1);BR[m]=[(float(z[n,j[n]]),K[j[n]]) for n in range(len(K))]
    # jurus yang sama di mode lain: bentuknya juga harus beda, bukan cuma warnanya
    ln={m:[max(float(F[m][n][1]@F[o][n][1]) for o in MD if o!=m) for n in range(len(K))] for m in MD}
    q=g.evaluate('N=>{const o=[];for(const r of KTE.RECALL)for(const p of[.3,.6,.95,-.3]){const s=new Set(N.map(h=>RC_(h,r.id,p)));o.push([r.n,p,s.size,[...s][0]])}return o}',N)
    L=['hero,mode,skill 1,skill 2,ultimate,paling mirip (100 = batas dianggap sama),warna utama terendah,warna di luar tema tertinggi,mirip dengan mode lain,hasil'];gg=[]
    for a,h in enumerate(N):
        for m in MD:
            z=max((BR[m][a*3+i] for i in range(3)),key=lambda t:t[0]);u=min(WR[(m,h,i)][0] for i in range(3)) if m else 100;l=max(WR[(m,h,i)][1] for i in range(3)) if m else 0;x=max(ln[m][a*3+i] for i in range(3))
            ok=z[0]<1 and u>=30 and l<=8 and x<.95
            if not ok:gg.append((h,nm(m),'mirip %.0f %s'%(z[0]*100,z[1]),'utama %.0f'%u,'luar %.0f'%l,'mode lain %.2f'%x))
            L.append(','.join([h,nm(m),*[str(t).replace(',',' ') for t in SK[h]],f'{z[0]*100:.0f} ({z[1][0]} {z[1][1]+1})',f'{u:.0f}%' if m else '',f'{l:.0f}%' if m else '',f'{x*100:.0f}%','lolos' if ok else 'GAGAL']))
    open(O+'/cek_hero.csv','w').write('\n'.join(L));bd=[x[:3] for x in q if x[2]!=1];kb=[(a[0],b_[0]) for n,a in enumerate(q) for b_ in q[:n] if a[1]==b_[1] and a[3]==b_[3]]
    print('hero',len(N),'jurus',len(K),'mode',[nm(m) for m in MD],'| hero tanpa efek',tanpa,'| galat',ER[:3]);print('recall',len(q)//4,'| beda antar hero',bd or 'tidak ada','| kembar',kb or 'tidak ada');print('hero gagal',len({x[0] for x in gg}),'baris',len(gg))
    for m in MD:print('  ',nm(m),'paling mirip %.0f'%(max(t[0] for t in BR[m])*100),'| mirip mode lain tertinggi %.2f'%max(ln[m]),*(('| utama terendah %.0f luar tertinggi %.0f'%(min(WR[(m,*k)][0] for k in K),max(WR[(m,*k)][1] for k in K)),) if m else ()))
    for x in gg[:20]:print('    ',*x)
    # gambar bukti: tiap hero satu baris, kiri standar, kanan skin
    n=0
    for a in range(0,len(N),21):
        R=[]
        for h in N[a:a+21]:
            r=[]
            for gy in MD:
                for i in range(3):
                    I=atas(IM[gy][(h,i)][:,240:480]).astype(np.uint8);I=cv2.resize(I,(216,180),interpolation=cv2.INTER_AREA).copy();t=(h+': ' if i==0 and not gy else '')+SK[h][i];cv2.putText(I,t[:27],(5,15),0,.42,(255,255,255),1,cv2.LINE_AA);r.append(I)
                if gy!=MD[-1]:r.append(np.full((180,10,3),255,np.uint8))
            R.append(np.hstack(r));R.append(np.full((2,R[0].shape[1],3),90,np.uint8))
        n+=1;cv2.imwrite(f'{O}/cek_hero_{n}.jpg',np.vstack(R),[1,86])
sys.exit(1 if gg or bd or kb or ER else 0)
