# daftar turnamen: semua kompetisi berjalan walau klub pemain tidak ikut. pakai: python3 tes/daftar_turnamen.py <folder>
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import sys,os
U='file://'+os.path.abspath('game/index.html');K='esports-empire-1';O=sys.argv[1]
with P() as p:
    b=p.chromium.launch()
    for W,H,tier in((915,411,0),(640,360,1)):
        g=b.new_page(viewport={'width':W,'height':H});e=[];g.set_default_timeout(1500);g.on('pageerror',lambda x:e.append((x.stack or str(x))[:300]));g.goto(U)
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        g.evaluate('([k,t])=>{const G=JSON.parse(localStorage[k]);G.uang=400;G.tier=t;G.mus=t?2:1;G.reg={micc:1};if(t)G.pl.forEach(p=>{for(const a of["mek","mak","lan","tf"])p[a]=80});localStorage[k]=JSON.stringify(G)}',[K,tier]);g.reload();g.click('[data-a=cont]')
        J=lambda js:g.evaluate('([k,u])=>new Function("G",u)(JSON.parse(localStorage[k]))',[K,js]);m0=J('return G.mus');shot=0
        for i in range(700):
            try:
                if g.locator('#mo').count():g.locator('#mo button').last.click();g.wait_for_timeout(30);continue
                if J('return G.mus')>m0+1:break
                w=J('return Math.floor(G.wk)')
                if J('return G.mus')==m0 and w in(11,20)and shot!=w:
                    shot=w;g.click('.rl [data-v=liga]');g.click('[data-a=lv][data-v=t]');g.wait_for_timeout(200);g.screenshot(path=f'{O}/trn_{W}_{w}.png')
                    for v in('mct','mpl','mdl','msc'):
                        if g.locator(f'[data-a=trp][data-v={v}]').count():g.click(f'[data-a=trp][data-v={v}]');g.wait_for_timeout(100);g.screenshot(path=f'{O}/trn_{W}_{w}_{v}.png')
                    print(W,'pekan',w,J('return Object.entries(G.trn||{}).map(([k,t])=>k+(t.me?" (ikut)":"")+" "+t.T.length+" tim, juara "+(t.c==null?"-":t.T[t.c]))'),'KB',len(g.evaluate('k=>localStorage[k]',K))//1024)
                if J('return !!(G.cup&&!G.cup.end&&!G.free)'):g.click('.rl [data-v=match]');g.click('[data-a=sim]')
                else:
                    g.click('.rl [data-v=home]')
                    for a in('daftar','mulai','pekan','season'):
                        if a=='pekan':alur.ke_pusat(g)
                        if g.locator(f'[data-a={a}]:not([disabled])').count():g.locator(f'[data-a={a}]:not([disabled])').first.click();break
            except Exception as x:
                if 'Timeout' not in str(x):raise
        print(W,'musim',J('return G.mus'),'kabar juara',J('return (G.wn||[]).filter(x=>/juara/.test(x.t)).slice(0,9).map(x=>x.w+": "+x.t)'),'klub',J('return[1,2,3].map(n=>G.rk.filter(x=>x.t===n&&x.ng==="ID").length)'),'error',e[:3])
        g.close()
