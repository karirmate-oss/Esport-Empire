"""Uji besar: apakah pembinaan menentukan hasil pemain muda? 15 ke 20 tahun, ratusan pemain per kelompok."""
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import os
D=os.path.abspath('game')
J='''()=>{const {G0,mkT,mingguMuda,nilaiMuda,ovr,pot,tua,COK}=window.__uji;const G=G0();const out={};
const jalan=(baik,bk)=>{const H=[];while(H.length<250){G.uang=1e9;G.ak=[];G.line=[];G.akl=baik===2?2:baik?4:1;G.co.lat=baik===2?50:baik?70:38;const p=mkT(H.length%5,new Set());if(bk==='bakat'?pot(p)<78:pot(p)>66)continue;p.age=15;const a=pot(p);G.pl=G.pl.filter(x=>!x._u);G.pl.forEach(x=>{x.age=25;x.tr='tenang'});
const ok=Object.keys(COK).filter(k=>COK[k].includes(p.tr)),no=Object.keys(COK).filter(k=>!COK[k].includes(p.tr));G.ak=[p];
for(let s=0;s<10;s++){p.bim=baik===2?'s':baik?ok[0]:no[s%no.length];if(p.age>=17&&G.ak.includes(p)){G.ak=[];p._u=1;G.pl.push(p);if(baik===1||baik&&s%2)G.line=[p.id];}
for(let w=0;w<24;w++){p.mor=baik===2?62:baik?78:42;p.sta=baik===2?65:baik?80:40;mingguMuda();G.pl.length>12&&0}nilaiMuda();if(s%2)tua(p)}H.push([a,pot(p),ovr(p)])}
const m=i=>Math.round(H.reduce((n,x)=>n+x[i],0)/H.length),f=t=>Math.round(H.filter(t).length/H.length*100);return{potAwal:m(0),potAkhir:m(1),ovr20:m(2),'ovr>=75 %':f(x=>x[2]>=75),'ovr<60 %':f(x=>x[2]<60)}};
for(const b of['bakat','biasa'])for(const k of[1,2,0])out[b+[', ditelantarkan',', dibina baik',', seadanya'][k]]=jalan(k,b);return out}'''
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':806,'height':420});e=[];g.on('pageerror',lambda x:e.append(str(x)))
    src=open(D+'/app.js').read().replace('// Tombol back Android','window.__uji={G0:()=>G,mkT,mingguMuda,nilaiMuda,ovr,pot,tua,COK};\n// Tombol back Android')
    g.route('**/app.js',lambda r:r.fulfill(body=src,content_type='text/javascript'));g.route('http://uji/**',lambda r:r.fulfill(path=D+'/'+r.request.url.split('uji/')[1]) if not r.request.url.endswith('app.js') else r.fulfill(body=src,content_type='text/javascript'))
    g.goto('http://uji/index.html',wait_until='domcontentloaded')
    for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
    for k,v in g.evaluate(J).items():print(k,v)
    print('error',e)
