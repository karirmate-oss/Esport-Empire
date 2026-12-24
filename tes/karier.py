from playwright.sync_api import sync_playwright as P
import sys
U='file://'+__import__("os").path.abspath("game/index.html")+'';SV='()=>JSON.parse(localStorage["esports-empire-1"])';ov=lambda x:x['mek']*.3+x['mak']*.25+x['lan']*.2+x['tf']*.25
with P() as p:
    b=p.chromium.launch()
    for run in range(int(sys.argv[1])):
        e=[];g=b.new_page(viewport={'width':806,'height':420});g.on('pageerror',lambda x:e.append(x.stack[:300]));g.goto(U,wait_until='domcontentloaded');g.wait_for_timeout(100);c0=lambda q:g.click(q,timeout=4000)
        def c(q):
            if '#mo' not in q and g.locator('#mo').count():ok()
            try:g.click(q,timeout=700)
            except Exception:
                ok();c0(q)
        def ok():
            for _ in range(4):
                if g.locator('#mo').count():c0('#mo .go')
                else:break
        for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):c(q)
        log=[];n=0;lk=[0,0,0];last=None
        def train():
            global_n=0
            while True:
                G=g.evaluate(SV)
                if not G['ses']:return
                st=min(x['sta']for x in G['pl']if x['id']in G['line']);k='ist'if st<60 else('mek','mak','scr')[(G['wk']*2|0 if 0 else int(G['wk']*2)+G['ses'])%3]
                if not g.is_enabled(f'[data-a=train][data-v={k}]'):k='ist'
                c(f'[data-a=train][data-v={k}]')
        for step in range(int(sys.argv[2])):
            ok();c('.rl [data-v=home]');G=g.evaluate(SV)
            if e:break
            if G.get('cup')and not G['cup'].get('end')and not G['free']:
                train();c('.rl [data-v=match]');c('[data-a=sim]');ok();continue
            if not G['free']:
                C=G['cup'];L=[x for x in G['pl']if x['id']in G['line']]
                if C.get('ev'):lk[0]+=1;lk[1]+=C['end']['me']=='juara'
                else:log.append(f"m{G['mus']} pkn{int(G['wk'])} {C['id']} {C['end']['me'][:3]}({C['fin'][:14]}) ovr{round(sum(map(ov,L))/5)} kas{round(G['uang'],1)} rep{G['rep']} fans{G['fans']} poin{G['poin']} umur {[x['age'] for x in L]} akademi {len(G['ak'])}")
                c('[data-a=season]');continue
            train()
            hb=[x for x in G['pl'] if x['kt']==1 and x['id'] in G['line'] and x.get('nb',0)<=(G['mus']-1)*24+int(G['wk'])]
            if hb and G['wk']>=12:
                c('.rl [data-v=roster]');c(f'[data-a=sel][data-v="{hb[0]["id"]}"]')
                if g.is_enabled('[data-a=knt]'):
                    c0('[data-a=knt]')
                    for _ in range(4):
                        if g.locator('.ng .go:not([disabled])').count():c0('.ng .go')
                    if g.locator('.ng').count():c0('.ng [data-batal]')
                    ok()
                ok();c('.rl [data-v=home]')
            if G['wk'] in(2,9,17):
                c('.rl [data-v=roster]');c('[data-a=sub][data-v=ak]')
                for x in g.evaluate(SV)['ak']:
                    if x['age']>=17 and len(G['pl'])<8:
                        c(f'[data-a=sel][data-v="{x["id"]}"]')
                        if g.is_enabled('[data-a=promo]'):c0('[data-a=promo]');ok();c('[data-a=sub][data-v=ak]')
                G=g.evaluate(SV)
                if not G['akl'] and G['uang']>[22,120,300][G['tier']]:c('[data-a=akl]:visible');ok();log.append('  bangun akademi')
                if g.evaluate(SV)['akl']:
                    c('[data-a=sub][data-v=tr]');c('[data-a=fl][data-v=t]')
                    for x in sorted(g.evaluate(SV)['mk'],key=lambda x:-x['pot']):
                        if x['age']<=17 and len(g.evaluate(SV)['ak'])<4:
                            c(f'[data-a=sel][data-v="{x["id"]}"]')
                            if g.locator('[data-a=tampung]:not([disabled])').count():c0('[data-a=tampung]');ok();c('[data-a=sub][data-v=tr]')
                    c('[data-a=sub][data-v=tr]');c('[data-a=fl][data-v=""]')
                c('.rl [data-v=roster]');P=g.evaluate(SV)['pl'];L=g.evaluate(SV)['line']
                for x in P:
                    y=next(z for z in P if z['id']==L[x['role']])
                    if ov(x)>ov(y)+1:c(f'[data-a=sel][data-v="{x["id"]}"]');c('[data-a=line]');log.append(f"  {x['n']} ({x['age']}) ovr{round(ov(x))} gantikan {y['n']} ({y['age']})");L[x['role']]=x['id']
                c('.rl [data-v=home]')
            if G['uang']>[14,60,300][G['tier']] and min(G['st'].values())<2:
                c('.rl [data-v=roster]');c('[data-a=sub][data-v=sf]')
                if g.locator('[data-a=stf].go').count():g.locator('[data-a=stf].go').first.click()
                c('.rl [data-v=home]')
            if g.locator('[data-a=daftar]:not([disabled])').count():c('[data-a=daftar]');log.append(f"  daftar m{G['mus']} pkn{int(G['wk'])}");ok()
            if G['rep']>=5 and G['sp']<0:c('.rl [data-v=menu]');c('[data-a=sub][data-v=sponsor]');c('[data-a=spon][data-v="1"]');c('.rl [data-v=home]')
            if G['tier']==1:
                c('.rl [data-v=liga]')
                if g.locator('[data-a=lv][data-v=c]:not([disabled])').count():
                    c('[data-a=lv][data-v=c]')
                    if g.locator('[data-a=slot]:not([disabled])').count():c('[data-a=slot]');ok();log.append('BELI SLOT')
                    if g.locator('[data-a=lv][data-v=k]').count():c('[data-a=lv][data-v=k]')
                c('.rl [data-v=home]')
            if G['tier']>0 and G['uang']>60:
                c('.rl [data-v=roster]');c('[data-a=sub][data-v=tr]')
                for x in sorted(G['mk'],key=lambda x:-ov(x)):
                    L=next(y for y in G['pl']if y['id']==G['line'][x['role']])
                    if x['age']>17 and ov(x)>ov(L)+4 and G['uang']-x['val']>(200 if G['tier']==2 else 40) and len(G['pl'])<7 and not(G['tier']==1 and G['uang']>350):
                        c(f'[data-a=sel][data-v="{x["id"]}"]');c0('[data-a=buy]')
                        for _ in range(4):
                            if g.locator('.ng .go:not([disabled])').count():c0('.ng .go')
                        if g.locator('.ng').count():c0('.ng [data-batal]')
                        ok()
                        if not any(y['id']==x['id'] for y in g.evaluate(SV)['pl']):break
                        c('.rl [data-v=roster]');c(f'[data-a=sel][data-v="{x["id"]}"]');c('[data-a=line]');c(f'[data-a=sel][data-v="{L["id"]}"]');c('[data-a=sell]');ok();break
                c('.rl [data-v=home]')
            if g.locator('[data-a=mulai]').count():c('[data-a=mulai]');continue
            q=g.locator('[data-a=lokal]:not([disabled])')
            if q.count() and G['tier']==0 and min(x['sta']for x in G['pl']if x['id']in G['line'])>45:
                need=not G['reg'].get('micc')and G['uang']<10.5
                q.last.click();ok()
                if g.evaluate(SV)['free']:lk[2]+=1
                continue
            c('[data-a=pekan]')
        print('\n'.join(log));print('error',e[:2],'\n')
