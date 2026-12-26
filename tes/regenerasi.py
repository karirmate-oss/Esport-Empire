"""Dunia pemain selama beberapa musim: umur, bintang, pensiun, pemain hilang tanpa sebab, dan kekuatan tiap kasta. pakai: python3 tes/regenerasi.py [musim]"""
from playwright.sync_api import sync_playwright as P
import shutil,tempfile,sys
d=tempfile.mkdtemp();shutil.copytree('game',d+'/g');M=int(sys.argv[1])if len(sys.argv)>1 else 12
s=open(d+'/g/app.js').read().replace('let galat=0;const draw=()=>{','let galat=0,draw=()=>{');i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
JS='''(M=>{draw=()=>{};save=0;const H=[],SM=()=>G.rk.flatMap(t=>[...isiC(t).pl,...(t.cd||[])].map(p=>[p,t])),ids=()=>new Map([...SM().map(([p,t])=>[p.id,{u:p.age,o:ovr(p),k:t.n,t:t.t}]),...(G.bs||[]).map(p=>[p.id,{u:p.age,o:ovr(p),k:"",t:0}])]);
let L=ids();const f=x=>Math.round(x*10)/10,av=A=>A.length?f(A.reduce((a,b)=>a+b,0)/A.length):0,jj=new Map;
for(let i=0;i<M;i++){G.mus++;G.wk=1;const t0=performance.now();duniaMusim();const ms=Math.round(performance.now()-t0),N=ids(),h={musim:G.mus,ms};const A=SM().filter(x=>x[1].t<3),o=A.map(x=>ovr(x[0])).sort((a,b)=>b-a),hil=[...L].filter(([k])=>!N.has(k)).map(x=>x[1]);
h.umur=av(A.map(x=>x[0].age));h.muda=Math.round(A.filter(x=>x[0].age<20).length/A.length*100)+"%";h.tua28=A.filter(x=>x[0].age>=28).length;h.top20=av(o.slice(0,20));h.o85=o.filter(x=>x>=85).length;h.kasta=[1,2,3].map(k=>{const Z=G.rk.filter(t=>t.t===k&&t.ng==="ID").map(t=>t.o).sort((a,b)=>b-a);return Z[0]+"/"+av(Z)+"/"+Z.at(-1)}).join(" ");h.selisih=av(G.rk.map(t=>Math.abs(t.o-avg(t.pl))));
h.pensiun=hil.filter(x=>x.u>=26).length;h.hilang=hil.filter(x=>x.u<26).length;h.hilangBagus=hil.filter(x=>x.u<26&&x.o>=62).length;h.bebas=G.bs.length;h.pindah=[...N].filter(([k,v])=>L.has(k)&&L.get(k).k!==v.k).length;const T=[...N].filter(([k,v])=>L.has(k)&&L.get(k).u<=19);h.naikMuda=av(T.map(([k,v])=>v.o-L.get(k).o));const U=[...N].filter(([k,v])=>L.has(k)&&v.u>=27);h.naikTua=av(U.map(([k,v])=>v.o-L.get(k).o));h.lompat=Math.max(...[...N].filter(([k])=>L.has(k)).map(([k,v])=>Math.abs(v.o-L.get(k).o)));H.push(h);L=N}
return[H,G.rg,(G.wn||[]).slice(0,14).map(x=>x.t),JSON.stringify(G).length>>10,G.rk.some(t=>t.pl&&(t.pl.length!==5||t.pl.some((p,r)=>p.role!==r)))]})'''
with P() as p:
    b=p.chromium.launch();g=b.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)));g.goto('file://'+d+'/g/index.html')
    for a in('new','rec','fill','begin'):g.click(f'[data-a={a}]')
    H,rg,wn,kb,rusak=g.evaluate('([f,m])=>window.__E(f)(m)',[JS.replace('save=0;',''),M])
    for h in H:print(h)
    print(rg);print(*wn,sep='\n');print('simpanan',kb,'KB, posisi rusak',rusak,'error',e)
