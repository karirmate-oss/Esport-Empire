"""Siapa saja yang mau pindah ke klub di tiap kasta, dan seberapa sering tawaran awal berhasil. pakai: python3 tes/batas_transfer.py"""
from playwright.sync_api import sync_playwright as P
import shutil,tempfile
d=tempfile.mkdtemp();shutil.copytree('game',d+'/g')
s=open(d+'/g/app.js').read();i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
JS='''(([T,o,rep,u])=>{G.tier=T;G.rep=rep;G.uang=u;for(const p of G.pl)for(const a of["mek","mak","lan","tf"])p[a]=o;const O={};S.fl="";const J=[];
for(let r=0;r<25;r++){G.mus=1+r%4;fresh();const L=asal();S.fl="n";const Z=[...L,...asal()];S.fl="";for(const p of Z){const t=p.kb&&klub(p.kb),k=t?"kasta "+["","MPL","MDL","amatir"][t.t]:"bebas",x=O[k]??={n:0,mau:0,maks:0};x.n++;if(!tolk(p)){x.mau++;x.maks=Math.max(x.maks,ovr(p));if(t&&J.length<900)J.push([p,t])}}}
let deal=0,pk1=0,jt1=0,n1=0,al={};for(const[p,t]of J){const n=mlN("b",p);if(!klub(n.kb))continue;isiC(t);let f=1;n1++;n.o=bul(p.val);let g=0;for(let i=0;i<4;i++){n.st="k";jwbK(n);g++;if(n.st==="m"){break}if(n.st!=="kj")break;n.o=n.c}pk1+=g===1&&n.st==="m";if(n.st!=="m"){G.nt={};continue}n.d=2;n.b=1;n.pr=0;n.cf=1;for(let i=0;i<4;i++){n.st="p";if(!i)delete n.yk;n.g=p.gaji*n.cf;n.bn=bul(bnsN(n));jwbP(n);if(n.st!=="pj")break}if(n.st==="ok"){deal++;jt1+=biaN(n)/p.val}G.nt={}}
return[O,{dicoba:n1,harga_pasar_langsung_diterima:Math.round(pk1/n1*100),akhirnya_deal:Math.round(deal/n1*100),biaya_dibanding_pasar:Math.round(jt1/deal*100)},JSON.stringify(G).length>>10]})'''
with P() as p:
    b=p.chromium.launch()
    for c in(('amatir baru',0,44,1,3),('amatir kuat',0,62,20,100),('MDL baru',1,62,22,50),('MDL mapan',1,68,41,150),('MPL',2,74,60,300)):
        g=b.new_page(viewport={'width':915,'height':411});g.goto('file://'+d+'/g/index.html')
        for a in('new','rec','fill','begin'):g.click(f'[data-a={a}]')
        g.wait_for_timeout(120);o,n,k=g.evaluate('([f,a])=>window.__E(f)(a)',[JS,c[1:]]);g.close()
        print(c[0],{x:f"mau {v['mau']/v['n']:.0%}, OVR maks {v['maks']}" for x,v in sorted(o.items())},n,'simpanan',k,'KB')
