# layar pusat dan perpindahan pusat-divisi. pakai: python3 tes/pusat_layar.py <folder>
from playwright.sync_api import sync_playwright as P
import sys,os
U='file://'+os.path.abspath('game/index.html');K='esports-empire-1';O=sys.argv[1]
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360),(1280,800)):
        g=b.new_page(viewport={'width':W,'height':H});e=[];g.set_default_timeout(3000);g.on('pageerror',lambda x:e.append((x.stack or str(x))[:300]));g.goto(U)
        s=lambda n:(g.wait_for_timeout(180),g.screenshot(path=f'{O}/ps_{W}_{n}.png'))
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        s('awal')
        ub=lambda js:(g.evaluate('([k,u])=>{const G=JSON.parse(localStorage[k]);new Function("G",u)(G);localStorage[k]=JSON.stringify(G)}',[K,'delete G.kj;'+js]),g.reload(),g.click('[data-a=cont]'))
        ub('G.tier=2;G.mus=4;G.wk=5;G.uang=640;G.rep=61;G.fans=71200;G.dn={mpl:1};G.free=1;G.lok=[];G.tix={m:1}');s('mpl')
        ub('G.tier=1;G.mus=2;G.wk=2;G.dn={};G.tix={}');s('mdl_mulai')
        g.click('.pkm');s('divisi');print('di divisi, ada tombol pekan:',g.locator('[data-a=pekan]').count());g.click('.rl [data-v=menu]');s('menu_divisi')
        g.evaluate('()=>kembali()');g.evaluate('()=>kembali()');print('back dua kali:',g.locator('.psw').count(),'back di pusat:',g.evaluate('()=>kembali()'))
        g.click('[data-a=tab][data-v=home]');g.click('[data-a=mulai]');g.click('.rl [data-v=pusat]');s('mdl_jalan')
        for v in('jadwal','kas','sponsor','klub'):g.click(f'.rl [data-v={v}]');s('klub_'+v)
        g.evaluate('()=>kembali()');print('back dari Klub ke pusat:',g.locator('.psw').count());g.click('.pkl');s('kunci')
        pot=g.evaluate("()=>[...document.querySelectorAll('.psw *,.rl *')].filter(x=>x.children.length===0&&x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).overflow!=='visible').map(x=>x.textContent)")
        print(W,'terpotong',pot,'error',e);g.close()
