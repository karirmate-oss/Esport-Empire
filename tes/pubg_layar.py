"""Divisi Royale: buka divisi, home, tim, scouting, nego, latihan, turnamen, dan ganti musim. pakai: python3 tes/pubg_layar.py <folder>"""
from playwright.sync_api import sync_playwright as P
import sys,os,shutil,tempfile
O=sys.argv[1];d=tempfile.mkdtemp();shutil.copytree('game',d+'/g')
s=open(d+'/g/app.js').read();i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
CEK='()=>{const b=document.querySelector(".sh");return[...document.querySelectorAll(".sh *")].filter(x=>x.children.length===0&&x.clientWidth&&x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).textOverflow!=="ellipsis"&&getComputedStyle(x).display!=="inline"&&!x.closest(".sc2")).map(x=>x.className+":"+x.textContent.slice(0,26)).slice(0,5)}'
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360)):
        g=b.new_page(viewport={'width':W,'height':H});g.set_default_timeout(5000);e=[];g.on('pageerror',lambda x:e.append((x.stack or str(x))[:500]));g.on('console',lambda m:e.append(m.text[:500])if m.type=='error'else 0)
        g.goto('file://'+d+'/g/index.html');E=lambda x:g.evaluate('x=>window.__E(x)',x);n=[0]
        def s(x):
            g.wait_for_timeout(180);n[0]+=1;g.screenshot(path=f'{O}/pb_{W}_{n[0]:02}_{x}.png');q=g.evaluate(CEK)
            if q:print('  terpotong',W,x,q)
            if e:print('  ERROR',x,e[:2]);e.clear()
        def ok():
            for _ in range(8):
                if not g.locator('#mo').count():break
                g.locator('#mo button').last.click();g.wait_for_timeout(90)
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        E('G.uang=9;S.tab="pusat";draw()');s('pusat');g.click('.pkl.cb');s('buka')
        for i in(0,4,7,9):g.click(f'[data-a=pbs][data-v="{i}"]')
        s('pilih');g.click('[data-a=pbo]');g.wait_for_timeout(120);s('dibuka');ok();s('home')
        g.click('.rl [data-v=roster]');s('tim')
        for v in('f','s','r'):g.click(f'[data-a=dt][data-v={v}]');s('tim_'+v)
        g.click('[data-a=sub][data-v=lt]');s('latihan');g.click('[data-a=trb][data-v=aim]');g.click('[data-a=trb][data-v=ist]');s('latihan2')
        g.click('[data-a=sub][data-v=tr]');g.click('[data-a=dt][data-v=s]');s('scouting');E('diB(()=>{S.sel=asal().find(x=>!x.kb&&!tolk(x)&&x.age>17).id});draw()');g.click('[data-a=buy]');s('nego');g.click('[data-ok]');s('nego2')
        g.click('[data-a=sub][data-v=co]');s('coach');g.click('[data-a=hire]:not([disabled]) >> nth=0');g.click('#mo .go');g.wait_for_timeout(100);s('coach2');ok()
        g.click('.rl [data-v=match]');s('turnamen');g.click('[data-a=pbd]:not([disabled]) >> nth=0');s('klasemen');g.click('[data-a=pbp]');s('siap');g.click('[data-a=brl] >> nth=0');g.click('[data-a=bmu]');g.wait_for_timeout(700);g.click('#b_ak');g.wait_for_timeout(500);s('hasil');g.click('[data-b=tutup]');s('setelah1');g.click('[data-a=pbz]');g.click('[data-a=pbz]');s('selesai')
        g.click('.rl [data-v=home]');s('home2');g.click('.rl [data-v=pusat]');s('pusat2')
        print(W,'ML utuh',E('[G.pl.length,G.pl.every(p=>!p.b),RL.join(),AT.mek,G.tier,G.rk.length]'),'PB',E('[G.pb.pl.length,G.pb.pl.every(p=>p.b),G.pb.chem,G.pb.rk.length]'))
        for k in range(5):E('delete G.kj;maju();draw()');g.wait_for_timeout(130);ok()
        print(W,'setelah 5 pekan',E('[G.pb.pl.map(p=>p.n+ovr(p)),G.pb.co.n,G.tf.length,G.uang,G.pb.hs.length]'));E('S.dv="b";S.tab="roster";S.sub="ng";draw()');s('nego3')
        E('G.wk=24;G.pb.pl[0].age=29;delete G.kj;maju();S.tab="pusat";S.dv="";draw()');g.wait_for_timeout(200);s('musim');ok()
        E('G.pb.pl[1].pn=G.mus+1;G.pb.pl[1].mp=33;delete G.kj;pnTick();draw()');g.wait_for_timeout(150);s('pensiun');ok();E('G.wk=24;delete G.kj;maju();S.tab="pusat";S.dv="";draw()');g.wait_for_timeout(200)
        for _ in range(5):
            if not g.locator('#mo').count():break
            print(W,g.inner_text('#mo').replace('\n',' | ')[:330]);s('musim3');g.locator('#mo button').last.click();g.wait_for_timeout(120)
        E('save()');g.reload();g.click('[data-a=cont]');g.wait_for_timeout(200);ok();g.click('.pkl.cb');s('muat_ulang');print(W,'error',e[:3],'simpanan KB',E('JSON.stringify(G).length>>10'));g.close()
