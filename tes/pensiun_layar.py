"""Layar pensiun: pengumuman, bujukan, perpisahan, peran baru, dan angkatan talenta. pakai: python3 tes/pensiun_layar.py <folder>"""
from playwright.sync_api import sync_playwright as P
import sys,os,shutil,tempfile
O=sys.argv[1];d=tempfile.mkdtemp();shutil.copytree('game',d+'/g')
s=open(d+'/g/app.js').read();i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360)):
        g=b.new_page(viewport={'width':W,'height':H});g.set_default_timeout(5000);e=[];g.on('pageerror',lambda x:e.append((x.stack or str(x))[:400]));g.on('console',lambda m:e.append(m.text[:300])if m.type=='error'else 0)
        g.goto('file://'+d+'/g/index.html');E=lambda x:g.evaluate('x=>window.__E(x)',x);n=[0]
        def s(x):g.wait_for_timeout(200);n[0]+=1;g.screenshot(path=f'{O}/pns_{W}_{n[0]:02}_{x}.png')
        def ok(i=-1):
            while g.locator('#mo').count():g.locator('#mo button').nth(i).click();g.wait_for_timeout(90)
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        # musim genap: pemain 29 tahun mengumumkan pensiun
        E('G.mus=1;G.wk=24;G.free=1;delete G.kj;G.uang=30;const a=G.pl[0],b=G.pl[1];for(const p of[a,b]){p.age=29;p.kt=3;p.mp=46;p.mv=9;p.mak=80;p.kt=4}a.mor=95;G.kpt=a.id;G.ow&&(G.ow.py=80);maju();draw()');g.wait_for_timeout(200);s('musim_genap')
        for _ in range(7):
            if not g.locator('#mo').count():break
            t=g.inner_text('#mo');s('langkah')
            print(W,t.replace('\n',' | ')[:230]);g.locator('#mo button').last.click() if 'Lihat scouting' not in t else g.locator('#mo button').last.click();g.wait_for_timeout(150)
        print(W,'pn',E('G.pl.map(p=>[p.n,p.age,p.pn,p.kt].join(" "))'),'kj',E('JSON.stringify(G.kj||0).slice(0,80)'));E('S.tab="roster";S.sub="";draw()');s('tim')
        E('S.tab="pusat";draw()')
        for k in range(3):
            E('if(!G.kj){G.wk++;pnTick()}draw()');g.wait_for_timeout(150)
            if g.locator('#mo').count():t=g.inner_text('#mo');print(W,t.replace('\n',' | ')[:200]);s('rencana');g.locator('#mo button').first.click();g.wait_for_timeout(150);s('jawab');ok();E('S.tab="pusat";S.sub="";draw()')
        E('G.pl.forEach(p=>{if(p.pn)p.pn=G.mus+1});G.wk=24;maju();draw()');g.wait_for_timeout(200)
        for _ in range(9):
            if not g.locator('#mo').count():break
            t=g.inner_text('#mo');print(W,t.replace('\n',' | ')[:420]);s('musim_baru');g.locator('#mo button').last.click();g.wait_for_timeout(150)
        E('S.tab="pusat";S.sub="";draw()')
        for k in range(4):E('if(!G.kj){G.wk++;pnTick();tfTick()}draw()');g.wait_for_timeout(200);t=g.locator('#mo').count() and g.inner_text('#mo');print(W,'pekan',str(t).replace('\n',' | ')[:250]);s('pekan');ok()
        E('S.tab="roster";S.sub="tr";S.fl="t";S.sel=G.mk.find(p=>p.agk)?.id;draw()');s('talenta');E('S.fl="b";S.sel=null;draw()');s('bebas');E('S.sub="co";S.sk="ana";draw()');s('staf')
        print(W,'coach',E('G.co.n'),'staf',E('Object.values(G.sf).map(x=>x.n+x.lv)'),'pemain',E('G.pl.length'),'error',e[:3]);g.close()
