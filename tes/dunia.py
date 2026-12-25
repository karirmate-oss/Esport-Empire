"""Simulasi 40 musim dunia klub: jumlah klub, tier, bubar, berdiri, juara, dan ukuran simpanan harus wajar."""
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import os
D=os.path.abspath('game')
J='''()=>{const {G0,duniaPekan,duniaMusim,idT,lawan}=window.__uji,G=G0();const out=[];const jr={};let bub=0,ber=0,slot=0,naik=0;const awal=new Set(G.rk.map(t=>t.n));
for(let s=1;s<=40;s++){G.wn=[];for(let w=0;w<24;w++){duniaPekan();for(const x of G.wn){if(x.c)continue;x.c=1;if(/ bubar/.test(x.t))bub++;if(/didirikan|dibentuk/.test(x.t))ber++}}G.mus++;const L0=G.wn.length;G.wn=[];const lim=G.wn;duniaMusim();for(const x of G.wn){if(/ bubar/.test(x.t))bub++;if(/didirikan|dibentuk/.test(x.t))ber++;if(/slot MPL/.test(x.t))slot++;if(/tier 1/.test(x.t))naik++;const m=x.t.match(/^(.*) \\((.*)\\) juara (MSC|M-Series)/);if(m)jr[m[2]]=(jr[m[2]]||0)+1}
if([1,5,10,20,40].includes(s)){const T=n=>G.rk.filter(t=>t.t===n),a=A=>Math.round(A.reduce((n,t)=>n+t.o,0)/A.length);out.push([s,'klub',G.rk.length,'t1/t2/t3',T(1).length,T(2).length,T(3).length,'ID',idT(1).length,idT(2).length,idT(3).length,'ovr',a(T(1)),a(T(2)),a(T(3)),'poin#1/#12/#28/#55',...[0,11,27,54].map(i=>[...G.rk].sort((x,y)=>y.p-x.p)[i]?.p),'simpanan KB',Math.round(JSON.stringify(G).length/1024)].join(' '))}
for(const id of['mpl','mdl','micc','mct','msc','m','ni','ai','we','wc']){const d=Cup.DEF[id],n=lawan(id,d.N-1,d);if(n.length!==d.N-1||new Set(n.map(x=>x.n)).size!==n.length)throw id+' lawan '+n.length}}
return{out,bub,ber,slot,naik,juaraDunia:jr,klubAwalBertahan:G.rk.filter(t=>awal.has(t.n)).length+'/'+awal.size}}'''
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':806,'height':420});e=[];g.on('pageerror',lambda x:e.append(str(x)))
    src=open(D+'/app.js').read().replace('// Tombol back Android','window.__uji={G0:()=>G,duniaPekan,duniaMusim,idT,lawan};\n// Tombol back Android')
    g.route('http://uji/**',lambda r:r.fulfill(path=D+'/'+r.request.url.split('uji/')[1]) if not r.request.url.endswith('app.js') else r.fulfill(body=src,content_type='text/javascript'))
    g.goto('http://uji/index.html',wait_until='domcontentloaded')
    for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
    r=g.evaluate(J)
    for x in r.pop('out'):print(x)
    print(r,'error',e)
