from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
import sys
U='file://'+__import__("os").path.abspath("game/index.html")+'';SV='()=>JSON.parse(localStorage["esports-empire-1"])';ov=lambda x:x['mek']*.3+x['mak']*.25+x['lan']*.2+x['tf']*.25
class Log(list):
    def append(self,x):super().append(x);print(x,flush=True)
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
        import os
        if os.environ.get('AWAL'):g.evaluate('js=>{const G=JSON.parse(localStorage["esports-empire-1"]);new Function("G",js)(G);localStorage["esports-empire-1"]=JSON.stringify(G)}',os.environ['AWAL']);g.reload();g.click('[data-a=cont]')
        log=Log();n=0;sp=0;tg=0;lk=[0,0,0];last=None
        def train():
            global_n=0
            if os.environ.get('MALAS'):return
            while True:
                G=g.evaluate(SV)
                if not G['ses'] or not any(G['line']):return
                st=min(x['sta']for x in G['pl']if x['id']in G['line']);k='ist'if st<60 else('mek','mak','scr')[(G['wk']*2|0 if 0 else int(G['wk']*2)+G['ses'])%3]
                ok();c('.rl [data-v=home]')
                if not g.is_enabled(f'[data-a=train][data-v={k}]'):k='ist'
                c(f'[data-a=train][data-v={k}]')
        for step in range(int(sys.argv[2])):
            ok();c('.rl [data-v=home]');G=g.evaluate(SV)
            if e:break
            tg=max(tg,G['nung'])
            if G.get('cup')and not G['cup'].get('end')and not G['free']:
                train();c('.rl [data-v=match]');c('[data-a=sim]');ok();continue
            if not G['free']:
                C=G['cup'];L=[x for x in G['pl']if x['id']in G['line']]
                if C.get('ev'):lk[0]+=1;lk[1]+=C['end']['me']=='juara';log.append(f"  lokal m{G['mus']} pkn{int(G['wk'])} {C['ev']['s']} {C['end']['me'][:3]} ovr{round(sum(map(ov,L))/5)} vs {C['ev']['lo']}-{C['ev']['hi']} tajam{round(sum(x.get('fr',60) for x in L)/5)} sta{round(sum(x['sta'] for x in L)/5)} kas{round(G['uang'],1)}") if os.environ.get('RINCI') else None
                else:log.append(f"m{G['mus']} pkn{int(G['wk'])} {C['id']} {C['end']['me'][:3]}({C['fin'][:14]}) ovr{round(sum(map(ov,L))/5)} tajam{round(sum(x.get("fr",60) for x in L)/5)} kas{round(G['uang'],1)} rep{G['rep']} fans{G['fans']} spon{[c['id'] for c in G['sps']]} tolak{len(G['stl'])} gear{len(G['inv'])} poin{G['poin']} umur {[x['age'] for x in L]} akademi {len(G['ak'])}")
                c('[data-a=season]');continue
            train()
            if None in G['line']:
                log.append(f"  kosong {[i for i,x in enumerate(G['line']) if x is None]} m{G['mus']} pkn{int(G['wk'])}")
                if g.locator('[data-a=mulai]').count():
                    c0('[data-a=mulai]');c0('#mo button:has-text("Mundur")');log.append('  MUNDUR');ok();continue
                if g.locator('[data-a=drt]').count():g.locator('[data-a=drt]').first.click();ok()
                c('.rl [data-v=home]');c('[data-a=pekan]');continue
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
            if G['rep']>=3 and (G['twr'] or G['wk']%6<1):
                c('.rl [data-v=menu]');c('[data-a=sub][data-v=sponsor]')
                if G['twr']:
                    if g.locator('[data-a=st1][data-v="0"]').count():c('[data-a=st1][data-v="0"]')
                    for i in range(g.locator('[data-a=twt]').count()):
                        if g.locator('[data-a=twt]').count()<=i:break
                        c0(f'[data-a=twt] >> nth={i}')
                        if g.locator('#mo .go:has-text("Terima")').count():c0('#mo .go');sp+=1;break
                        c0('#mo button >> nth=0')
                else:
                    for t in(1,2,3,4,5):
                        c(f'[data-a=st1][data-v="{t}"]')
                        if g.locator('[data-a=sponA]:not([disabled])').count():c('[data-a=sponA]')
                ok();c('.rl [data-v=home]')
            if G['uang']>[12,60,250][G['tier']] and G['wk']%4<1:
                c('.rl [data-v=menu]');c('[data-a=sub][data-v=gear]')
                for i in range(5):
                    c0(f'[data-a=gp] >> nth={i}')
                    for q in('hp','hs','cl'):
                        c0(f'[data-a=gs][data-v={q}]');now=[x for x in g.evaluate(SV)['inv'] if x['p']==g.evaluate(SV)['line'][i] and (x['n']<41 if q=='hp' else 40<x['n']<51 if q=='hs' else 50<x['n']<59)]
                        if not now:
                            L=g.locator('.gxl [data-a=beli]:not([disabled])')
                            if L.count():c0(f'.gxl [data-a=beli]:not([disabled]) >> nth={min(2,L.count()-1)}')
                if g.locator('.gxh [data-a=serv]:not([disabled])').count():c0('.gxh [data-a=serv]')
                c('.rl [data-v=home]')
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
                        c(f'[data-a=sel][data-v="{x["id"]}"]')
                        if not g.is_enabled('[data-a=buy]'):continue
                        c0('[data-a=buy]')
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
        print('lokal ikut, juara',lk[:2],'musim',G['mus'],'kas',round(G['uang'],1),'sponsor diterima',sp,'pekan gaji menunggak',tg);print('error',e[:2],'\n')
