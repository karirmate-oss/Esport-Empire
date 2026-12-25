# layar liga dan jadwal satu musim. pakai: python3 tes/liga_layar.py <folder>
from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import sys,os
U='file://'+os.path.abspath('game/index.html');K='esports-empire-1';O=sys.argv[1]
with P() as p:
    b=p.chromium.launch()
    for W,H,t,mus in((915,411,1,2),(915,411,0,2),(915,411,1,3),(640,360,0,1),(915,411,2,3)):
        g=b.new_page(viewport={'width':W,'height':H});e=[];g.set_default_timeout(1500);g.on('pageerror',lambda x:e.append((x.stack or str(x))[:300]));g.goto(U)
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        g.evaluate('([k,t,m])=>{const G=JSON.parse(localStorage[k]);G.uang=2000;G.tier=t;G.mus=m;G.wk=1;G.reg={micc:1};delete G.kj;const v=[62,72,88][t];G.pl.forEach(p=>{for(const a of["mek","mak","lan","tf"])p[a]=v});G.tix={mct:1,msc:1};localStorage[k]=JSON.stringify(G)}',[K,t,mus]);g.reload();g.click('[data-a=cont]')
        J=lambda js:g.evaluate('([k,u])=>new Function("G",u)(JSON.parse(localStorage[k]))',[K,js]);log={};shot=set();sta=[]
        for i in range(900):
            try:
                if g.locator('#mo').count():g.locator('#mo button').last.click();g.wait_for_timeout(15);continue
                if J('return G.mus')>mus:break
                c=J('return G.cup&&!G.cup.ev&&!G.free?[G.cup.id,G.cup.st,G.wk,G.cup.sg.rd,!!G.cup.end,Math.round(G.pl.slice(0,5).reduce((a,p)=>a+p.sta,0)/5)]:null')
                if c:
                    L=log.setdefault(c[0],[c[2],c[2],0]);L[1]=c[2];sta.append(c[5])
                    key=(c[0],c[1],'akhir' if c[4] else 'awal' if c[3]<2 else 'tengah')
                    if key not in shot and c[3]!=1:
                        shot.add(key);g.click('.rl [data-v=liga]');g.click('[data-a=lv][data-v=c]');g.wait_for_timeout(120);g.screenshot(path=f'{O}/lig_{W}_{t}{mus}_{"_".join(map(str,key))}.png')
                    if not c[4]:L[2]+=1;g.click('.rl [data-v=match]');g.click('[data-a=sim]');continue
                g.click('.rl [data-v=home]')
                for a in('daftar','mulai','pekan','season'):
                    if a=='pekan':alur.ke_pusat(g)
                    if g.locator(f'[data-a={a}]:not([disabled])').count():g.locator(f'[data-a={a}]:not([disabled])').first.click();break
            except Exception as x:
                if 'Timeout' not in str(x):raise
        print('tier',t,'musim',mus,{k:f'pekan {round(v[0],1)}-{round(v[1],1)}, {v[2]} match' for k,v in log.items()},'stamina min/rata',min(sta or[0]),sum(sta)//max(1,len(sta)),'KB',len(g.evaluate('k=>localStorage[k]',K))//1024,'jadi musim',J('return G.mus'),'error',e[:2]);g.close()
