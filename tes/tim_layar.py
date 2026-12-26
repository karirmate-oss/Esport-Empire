# layar Tim, Keuangan, Klub, dan Pusat. pakai: python3 tes/tim_layar.py <folder>
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import sys,os
U='file://'+os.path.abspath('game/index.html');K='esports-empire-1';O=sys.argv[1]
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360)):
        g=b.new_page(viewport={'width':W,'height':H});e=[];g.set_default_timeout(3000);g.on('pageerror',lambda x:e.append((x.stack or str(x))[:300]));g.goto(U)
        s=lambda n:(g.wait_for_timeout(180),g.screenshot(path=f'{O}/tm_{W}_{n}.png'))
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        g.evaluate('([k])=>{const G=JSON.parse(localStorage[k]);delete G.kj;G.tier=1;G.mus=2;G.wk=1;G.uang=148;G.rep=41;G.fans=14552;G.st={ana:2,psi:0,fis:1,med:0,pan:1};G.sf={};G.fin={m:2,k:{"Tiket dan jersey":69,"Hadiah turnamen":36,"Pemilik dan warga":27.6,"Sponsor":17.9,"Merchandise dan konten":1.3,"Gaji":-64.2,"Fasilitas":-20.7,"Rekrut pemain dan staf":-15.2}};G.dn={mdl:1};G.lok=[];G.pl.forEach((p,i)=>{p.fo=["mek","tf","","bhs","met"][i];p.pot=80});localStorage[k]=JSON.stringify(G)}',[K]);g.reload();g.click('[data-a=cont]')
        for i in range(4):
            g.click('[data-a=pekan]')
            while g.locator('#mo').count():g.locator('#mo button').first.click();g.wait_for_timeout(40)
        s('pusat');g.click('.rl [data-v=kas]');s('kas');g.click('[data-a=kul][data-v=t]');s('kas_t');g.click('.rl [data-v=sponsor]');s('sponsor');g.click('.rl [data-v=klub]');s('klub')
        g.click('.rl [data-v=roster]');s('pemain');g.click('[data-a=dt][data-v=f]');s('fokus');g.click('[data-a=dt][data-v=s]');s('profil')
        g.click('[data-a=sub][data-v=lt]');s('latihan');g.click('[data-a=ltb][data-v=scr]');s('scrim');g.click('[data-a=ltb][data-v=tim]');g.click('[data-a=fokA]');s('fokA');g.locator('#mo button').last.click()
        g.click('[data-a=sub][data-v=tr]');g.click('[data-a=urt][data-v=ovr]');s('scout');g.click('.qd >> nth=0');s('scout_umur');g.click('.qd button >> nth=1');g.click('[data-a=pnt]') if g.locator('[data-a=pnt]:not([disabled])').count() else 0;s('scout2')
        g.click('[data-a=sub][data-v=co]');s('coach');g.click('[data-a=skp][data-v=psi]');s('staf');g.click('.qsl .go');g.wait_for_timeout(60);s('staf2');g.click('#mo .go');g.wait_for_timeout(120);g.click('#mo .go');g.click('.rl [data-v=menu]');s('menu')
        print(W,'error',e);g.close()
