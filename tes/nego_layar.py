"""Layar scouting, staf klub lain, dan negosiasi bertahap. pakai: python3 tes/nego_layar.py <folder>"""
from playwright.sync_api import sync_playwright as P
import sys,os,shutil,tempfile
O=sys.argv[1];d=tempfile.mkdtemp();shutil.copytree('game',d+'/g')
s=open(d+'/g/app.js').read();i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360)):
        g=b.new_page(viewport={'width':W,'height':H});g.set_default_timeout(5000);e=[];g.on('pageerror',lambda x:e.append((x.stack or str(x))[:400]));g.on('console',lambda m:e.append(m.text[:300])if m.type=='error'else 0)
        g.goto('file://'+d+'/g/index.html');E=lambda x:g.evaluate('x=>window.__E(x)',x);n=[0]
        def s(x):
            g.wait_for_timeout(200);n[0]+=1;g.screenshot(path=f'{O}/nego_{W}_{n[0]:02}_{x}.png')
            q=g.evaluate('()=>[...document.querySelectorAll(".nvr *,.nfr *,.qf .sm,.tabs button,.qsl *,.ac button")].filter(x=>x.children.length===0&&x.scrollWidth>x.clientWidth+1&&x.clientWidth).map(x=>x.textContent.slice(0,30)).slice(0,6)')
            if q:print('  terpotong',W,x,q)
        def ok():
            while g.locator('#mo').count():g.locator('#mo button').first.click();g.wait_for_timeout(40)
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        E('G.tier=1;G.rep=41;G.uang=160;for(const p of G.pl)for(const a of["mek","mak","lan","tf"])p[a]=65;fresh();S.tab="roster";S.sub="tr";S.div=1;draw()');s('scouting')
        for f in'mdynb':E(f'S.fl="{f}";S.sel=null;draw()');print(W,f,g.inner_text('.qf .sm'));s('saring_'+f)
        E('S.fl="m";let q=asal().find(x=>klub(x.kb)?.t===1&&satu(klub(x.kb).ng)&&!tolk(x)&&x.age>17);if(!q){S.fl="d";q=asal().find(x=>klub(x.kb)?.t===2&&!tolk(x)&&x.age>17)}S.sel=q.id;draw()');s('mpl')
        g.click('[data-a=buy]');s('tawar');g.click('[data-ok]');s('menunggu')
        E('S.sub="tr";S.fl="b";S.sel=asal().find(x=>!x.kb&&!tolk(x)&&x.age>17).id;draw()');g.click('[data-a=buy]');s('kontrak');g.click('[data-y^="f,0"]');g.click('[data-ok]')
        E('S.sub="co";S.sk="fis";S.skl="k";draw()');s('staf_klub');g.locator('[data-a=tws]:not([disabled])').first.click();s('tawar_staf');g.click('[data-ok]')
        E('S.sub="co";S.sk="coach";S.skl="k";draw()');s('coach_klub');E('S.skl="";draw()');s('coach_pelamar');g.click('[data-a=hire]:not([disabled]) >> nth=0');g.click('#mo .go');s('deal_coach');ok()
        for k in range(9):
            E('delete G.kj;G.wk++;tfTick();draw()');g.wait_for_timeout(120)
            if g.locator('#mo').count():s('kabar');ok()
            E('S.tab="roster";S.sub="ng";draw()')
            if k<3:s('nego')
            for _ in range(4):
                B=g.locator('[data-a=ngj]:not([disabled])')
                if not B.count():break
                B.first.click();g.wait_for_timeout(60)
                if g.locator('[data-ok]:not([disabled])').count():g.click('[data-ok]:not([disabled])')
                g.wait_for_timeout(60);ok()
            print(W,'pekan',k+1,E('G.tf.map(n=>[n.p.n,n.j,n.st,n.tx,n.rv||""].join(" | "))'))
        print(W,'roster',E('G.pl.length'),'coach',E('G.co.n'),'staf',E('Object.keys(G.sf)'),'error',e[:3]);E('S.sub="tr";draw()');s('akhir');g.close()
