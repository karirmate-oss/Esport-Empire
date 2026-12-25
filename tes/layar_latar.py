"""Foto layar masuk, rekrut, dan kartu match untuk tiap jenis turnamen. pakai: layar_latar.py <folder>"""
import sys,os
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
O=sys.argv[1];os.makedirs(O,exist_ok=True);K='esports-empire-1'
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':895,'height':420});e=[];x=[];g.on('pageerror',lambda y:e.append(y.stack[:300]));g.on('requestfailed',lambda r:x.append(r.url));g.goto('file://'+os.path.abspath('game/index.html'));g.wait_for_timeout(400);g.screenshot(path=f'{O}/judul.png')
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]'):g.click(q)
    g.wait_for_timeout(200);g.screenshot(path=f'{O}/rekrut.png');g.click('[data-a=begin]');awal=g.evaluate(f'localStorage["{K}"]')
    def muat(js):
        g.evaluate('([k,s,js])=>{const G=JSON.parse(s);G.ow.tg={k:"lok",t:"x",h:1,u:1,d:1,m:G.mus,ok:0};delete G.kj;new Function("G",js)(G);localStorage[k]=JSON.stringify(G)}',[K,awal,js]);g.reload();g.click('[data-a=cont]');g.wait_for_timeout(120)
    for n,js,q in(('warkop','G.lok=[{n:"Warkop Bang Jali Cup",s:"Warkop",N:4,fee:0,p1:1,p2:.2,lo:33,hi:41,ic:"cup",xt:"kopi"},{n:"Festival Mal Kota",s:"Festival Mal",N:8,fee:0,p1:7,p2:2,lo:44,hi:51,ic:"tas",xt:"x"}]','lokal'),('micc','G.wk=7;G.reg.micc=1;G.lok=[]','mulai'),('mpl','G.tier=2;G.mus=1;G.wk=8;G.poin=700;G.lok=[]','mulai'),('msc','G.tier=2;G.mus=1;G.wk=23;G.dn.mpl=1;G.tix.msc=1;G.lok=[]','mulai')):
        muat(js);g.screenshot(path=f'{O}/{n}0.png');g.click(f'.ar [data-a={q}] >> nth=0')
        for _ in range(6):
            if g.locator('#mo .go').count():g.click('#mo .go');g.wait_for_timeout(50)
        if not g.locator('.nxb').count():print(n,'kartu tidak muncul (turnamen batal acak)');continue
        g.click('.rl [data-v=home]');g.wait_for_timeout(150);g.screenshot(path=f'{O}/{n}1.png');g.click('.rl [data-v=match]');g.wait_for_timeout(150);g.screenshot(path=f'{O}/{n}2.png')
    print('error',e,'gambar gagal',x)
