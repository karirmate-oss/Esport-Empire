"""Uji pemilik, target, rival, psywar, perayaan juara, dan pemecatan. pakai: perayaan.py folder"""
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import os,sys
O=sys.argv[1];os.makedirs(O,exist_ok=True);U='file://'+os.path.abspath('game/index.html');K='esports-empire-1'
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':806,'height':420},device_scale_factor=2);e=[];g.on('pageerror',lambda x:e.append(x.stack[:300]));g.goto(U);SV=lambda:g.evaluate(f'()=>JSON.parse(localStorage["{K}"])');f=lambda n:(g.wait_for_timeout(250),g.screenshot(path=f'{O}/{n}.png'))
    def ubah(js):g.evaluate(f'()=>{{const G=JSON.parse(localStorage["{K}"]);{js};localStorage["{K}"]=JSON.stringify(G)}}');g.reload();g.click('[data-a=cont]')
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    g.click('[data-a=pekan]');f('target');print('target ditawarkan',g.inner_text('#mo h2'));g.click('#mo button:not(.go)');G=SV();print('dipilih',G['ow']['tg']['t'],G['ow']['py'])
    g.click('.rl [data-v=menu]');g.click('[data-a=sub][data-v=pemilik]');f('pemilik')
    # juara lokal sungguhan lewat coach dengan pemain kuat
    ubah('G.pl.forEach(p=>["mek","mak","lan","tf"].forEach(k=>p[k]=92));G.uang=30;G.wk=3;G.main=0;delete G.kj;G.lok=[{n:"Piala RT 05",s:"Piala RT",N:4,fee:.05,p1:.5,p2:.1,lo:30,hi:38,ic:"rumah",xt:"mi instan"}]')
    for t in range(6):
        if g.locator('[data-a=lokal]').count()==0:break
        g.click('[data-a=lokal]');g.click('#mo .go')
        if g.locator('#mo').count():g.click('#mo .go')
        for _ in range(4):
            if g.locator('.jua').count():break
            if g.locator('#mo').count():g.click('#mo .go');continue
            g.click('.rl [data-v=match]')
            if g.locator('[data-a=sim]').count():g.click('[data-a=sim]')
        if g.locator('.jua').count():break
    print('perayaan muncul',g.locator('.jua').count());f('juara1');g.click('.jua .go');g.wait_for_timeout(1200);f('juara2');g.click('.jua .go');f('sesudah');G=SV();print('target tercapai',G['ow']['tg'],'kepercayaan',G['ow']['py'],'trofi',G['tro'])
    while g.locator('#mo').count():g.click('#mo .go')
    # rival
    ubah('const t=G.rk.find(t=>t.ng==="ID"&&t.t===3);G.rv=t.n;G.h2={[t.n]:[1,4,1,0]};G.wk=7;G.reg.micc=1;G.dn={};delete G.kj;G.free=1;G.lok=[];G.main=0;t.o=50')
    g.click('.rl [data-v=home]');g.click('[data-a=mulai]');G=SV();i=next(k for k,t in enumerate(G['cup']['teams']) if t['n']==G['rv']);print('rival ikut turnamen',True)
    ubah(f'const m=G.cup.sg.ms.find(m=>m.r===0&&(m.a.t===0||m.b.t===0)),o=m.a.t===0?m.b:m.a,x=G.cup.sg.ms.find(m=>m.r===0&&(m.a.t==={i}||m.b.t==={i})),y=x.a.t==={i}?x.a:x.b,z=o.t;y.t=z;o.t={i}')
    g.click('.rl [data-v=match]');f('lawan_rival');g.click('[data-a=play]');f('psywar');g.click('.psb [data-k=janji]');g.wait_for_timeout(300);print('draft dibuka',g.locator('#draft:not([hidden])').count(),SV()['psy'])
    # pemecatan
    ubah('delete G.lv;G.cup=null;G.free=1;G.wk=24;delete G.kj;G.ow.py=20;G.ow.tg={k:"fin",t:"Masuk final MDL",h:1,u:1,d:24,m:1,ok:0}')
    g.click('.rl [data-v=home]');g.click('[data-a=pekan]');g.wait_for_timeout(300);f('dipecat');print('dipecat',g.inner_text('#mo h2'));g.click('#mo .go');f('klub_baru');g.reload();g.click('[data-a=cont]');g.locator('[data-a=ambil]').first.click();g.wait_for_timeout(200);G=SV();print('klub baru',G['name'],G['lalu'],G['ow'])
    print('error',e);b.close()
