"""Cari pembagian lapisan efek jurus (game/ciri.js) sampai tidak ada dua jurus yang nyaris sama di layar. Tiap jurus digambar di browser lalu dibandingkan.
pakai: python3 alat/ciri_optimal.py <detik>   (hasil ditulis ke tabel GT di game/ciri.js)   |   python3 alat/ciri_optimal.py cek"""
from playwright.sync_api import sync_playwright as P
import sys,os,re,time,random,base64,json,numpy as np,cv2
G='file://'+os.path.abspath('game')+'/';random.seed(5);CEK=sys.argv[1]=='cek';T0=time.time();LM=0 if CEK else float(sys.argv[1])
HT=''.join(f'<script src="{G}{x}.js"></script>' for x in('data','sys','motif','katalog','jurus','ajian','ciri'))
JS='''()=>{const C=document.createElement('canvas');C.width=720;C.height=200;const x=C.getContext('2d',{willReadFrequently:true}),k=document.createElement('canvas');k.width=180;k.height=50;const y=k.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';const IMG=Array.from({length:10},(_,i)=>{const m=new Image;m.src=GB+'m/fx'+i+'.webp';return m});
const SP=(i,X,Y,w,al=1,r=0)=>{const m=IMG[i];if(!m?.naturalWidth||al<=0)return;x.save();x.globalAlpha*=Math.min(1,al);x.translate(X,Y);x.rotate(r||0);const h=w*m.naturalHeight/m.naturalWidth;x.drawImage(m,-w/2,-h/2,w,h);x.restore()};
window.FT=(h,i,gy,ganti)=>{const p=Ciri.PB[gy][h][i];if(ganti){[p.t,p.a,p.k,p.ke]=ganti}x.globalAlpha=1;x.fillStyle='#1c2a22';x.fillRect(0,0,720,200);[.25,.5,.75].forEach((q,n)=>{x.save();x.beginPath();x.rect(n*240,0,240,200);x.clip();x.translate(n*240,0);Ciri.lukis(x,{h,i,o:{s:0},x:60,y:120,X:165,Y:95,a:Math.atan2(-25,105),j:108,L:[[165,95],[190,120]],K:[[60,120],[45,95]],t:0,l:1,r:1,c:'#fff',u:''},q,gy,SP);x.restore()});y.drawImage(C,0,0,180,50);const d=y.getImageData(0,0,180,50).data;let s='';for(let j=0;j<d.length;j+=4)s+=String.fromCharCode(d[j],d[j+1],d[j+2]);return btoa(s)};window.SM=gy=>Object.keys(Jurus.T).flatMap(h=>[0,1,2].map(i=>[h,i,FT(h,i,gy),Ciri.PB[gy][h][i].t,Ciri.PB[gy][h][i].a,Ciri.PB[gy][h][i].k,Ciri.PB[gy][h][i].ke,Ciri.PB[gy][h][i].d]))}'''
def fitur(b):
    D=np.frombuffer(base64.b64decode(b),np.uint8).reshape(50,180,3).astype(np.float32)-np.array([28,42,34],np.float32);D=cv2.GaussianBlur(D,(0,0),.7);s=np.abs(D).max(2);return D.ravel()/(np.linalg.norm(D)+1e-6),s.ravel()/(np.linalg.norm(s)+1e-6)
with P() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));open('/tmp/ciri.html','w').write(f'<script>GB="{G}"</script>'+HT);g.goto('file:///tmp/ciri.html');g.evaluate(JS.replace('getImageData','getImageData'));g.wait_for_timeout(700);nT,nU=g.evaluate('()=>[(Ciri.UJI.aura=false,Ciri.TNH.length),Ciri.UDR.length]');GT=[{},{}];lama=g.evaluate('()=>Ciri.GT');GT=[dict(lama[0]),dict(lama[1])]
    for gy in(0,1):
        L=g.evaluate('gy=>SM(gy)',gy);n=len(L);F=[fitur(x[2]) for x in L];C=np.array([f[0] for f in F]);S=np.array([f[1] for f in F]);ta=[(x[3],x[4]) for x in L];kk=[x[5] for x in L];ke=[x[6] for x in L];DS,SF=g.evaluate('()=>[Ciri.DSR.filter(x=>!Ciri.ISELF.includes(x)&&x!=="j_putar"),Ciri.ISELF]');sama=np.array([[a[0]==b_[0] for b_ in L] for a in L])
        def nilai(c,s,i):# seberapa mirip: 0 kalau di bawah batas
            v=np.minimum((C@c-.80)/.05,(S@s-.84)/.04);v[sama[i]]=-9;return v
        M=np.array([nilai(C[i],S[i],i) for i in range(n)]);aw=(M>1).sum()//2;it=0
        while not CEK and time.time()-T0<LM*(1 if gy else .4):
            i,j_=np.unravel_index(np.argmax(M),M.shape);i=int(random.choice((i,j_)))
            if M.max()<=0:break
            h,k=L[i][0],L[i][1];pk={ta[j] for j in range(n) if j!=i};sd=[ta[j] for j in range(n) if L[j][0]==h and j!=i];best=(M[i].max(),None)
            for _ in range(12 if M.max()<1.05 or CEK else 90):
                t=(random.randrange(nT),random.randrange(nU))
                K=kk[i] if random.random()<.4 else random.choice(SF if L[i][7] else DS);tm=[j for j in range(n) if j!=i and kk[j]==K];E=ke[i] if K==kk[i] else min(set(range(1,12))-{ke[j] for j in tm})
                if len(tm)>5 or any(kk[j]==K for j in range(n) if L[j][0]==h and j!=i) or t in pk or any((t[0]==ta[j][0] or t[1]==ta[j][1]) for j in tm) or any(t[0]==q[0] or t[1]==q[1] for q in sd):continue
                f=fitur(g.evaluate('a=>FT(...a)',[h,k,gy,[*t,K,E]]));v=nilai(*f,i);z=v.max()
                if z<best[0]:best=(z,(*t,K,E),f,v)
            if best[1]:
                t,f,v=best[1:];C[i],S[i]=f;ta[i]=t[:2];kk[i],ke[i]=t[2:];M[i]=v;M[:,i]=v;GT[gy][h+str(k)]=t
            else:M[i]*=.98;M[:,i]*=.98
            g.evaluate('a=>{const p=Ciri.PB[a[2]][a[0]][a[1]];[p.t,p.a,p.k,p.ke]=a[3]}',[h,k,gy,[*ta[i],kk[i],ke[i]]]);it+=1
        M=np.array([nilai(C[i],S[i],i) for i in range(n)]);iu=np.triu_indices(n,1);cc=(C@C.T)[iu]
        print('skin' if gy else 'standar','| nyaris sama awal',aw,'akhir',int((M>1).sum()//2),'pasang, jurus',int((M>1).any(1).sum()),'| di atas batas ketat',int((M>0).sum()//2),'| langkah',it,'| rata-rata kemiripan %.2f'%cc.mean(),flush=True)
        for i,j in np.argwhere(np.triu(M)>1)[:8]:print('  ',L[i][:2],L[j][:2])
if not CEK:
    s=open('game/ciri.js').read();j=lambda d:'{'+','.join(f'{k}:{json.dumps(list(v),separators=(",",":"))}' for k,v in d.items())+'}';s=re.sub(r'const GT=\[.*?\];\n',lambda _:f'const GT=[{j(GT[0])},{j(GT[1])}];\n',s,count=1);open('game/ciri.js','w').write(s)
