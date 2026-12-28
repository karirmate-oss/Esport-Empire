# layar match battle royale. pakai: python3 tes/br_layar.py <folder>
from playwright.sync_api import sync_playwright as P
import sys,os
U='file://'+os.path.abspath('game/index.html');O=sys.argv[1]
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360)):
        g=b.new_page(viewport={'width':W,'height':H});e=[];g.set_default_timeout(4000);g.on('pageerror',lambda x:e.append((x.stack or str(x))[:300]));g.on('console',lambda m:e.append(m.text)if m.type=='error'else 0);g.goto(U)
        s=lambda n:(g.wait_for_timeout(250),g.screenshot(path=f'{O}/br_{W}_{n}.png'))
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        g.click('.pkl.cb');g.click('[data-a=pbc]');s('siap');g.click('[data-a=btm][data-v="4"]');g.click('[data-a=bgy][data-v=agresif]');g.click('[data-a=brl] >> nth=0');s('siap2');g.click('[data-a=bmu]')
        g.click('[data-b=sp8]');g.wait_for_timeout(2500);s('pesawat');g.wait_for_timeout(9000);s('jarah')
        for i in range(40):
            g.wait_for_timeout(500)
            if "Lawan" in g.inner_text("#b_tm small"):g.wait_for_timeout(500);s("duel");break
        g.click('[data-b=ikut]');g.wait_for_timeout(1500);s('peta');g.click('[data-b=ikut]')
        g.evaluate('()=>BrUI._jd(true)');g.wait_for_timeout(400);t=g.inner_text('#b_w');g.wait_for_timeout(600);assert t==g.inner_text('#b_w'),'jeda tidak berhenti';g.click('[data-b=sp8]');g.click('#b_sq [data-p="0"]');g.click('#b_ls [data-t="5"]')
        g.wait_for_timeout(12000);s('tengah');g.click('#b_ak');s('hasil');g.click('[data-b=tutup]');s('kembali');print(W,'error',e[:3]);g.close()
