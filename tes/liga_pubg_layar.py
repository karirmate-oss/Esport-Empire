"""Tampilan liga PUBG: home, kualifikasi, pekan liga, simulasi, klasemen, kalender, grand final. pakai: python3 tes/liga_pubg_layar.py <folder>"""
from playwright.sync_api import sync_playwright as P
import sys,shutil,tempfile
O=sys.argv[1];d=tempfile.mkdtemp();shutil.copytree('game',d+'/g')
s=open(d+'/g/app.js').read();i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
CEK='()=>[...document.querySelectorAll(".sh *")].filter(x=>x.children.length===0&&x.clientWidth&&(x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+3&&getComputedStyle(x).overflowY!=="auto")&&getComputedStyle(x).textOverflow!=="ellipsis"&&getComputedStyle(x).display!=="inline").map(x=>x.className+":"+x.textContent.slice(0,26)).slice(0,5)'
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360)):
        g=b.new_page(viewport={'width':W,'height':H});g.set_default_timeout(6000);e=[];g.on('pageerror',lambda x:e.append((x.stack or str(x))[:500]));g.goto('file://'+d+'/g/index.html');E=lambda x:g.evaluate('x=>window.__E(x)',x);n=[0]
        def s(x):
            g.wait_for_timeout(200);n[0]+=1;g.screenshot(path=f'{O}/lq_{W}_{n[0]:02}_{x}.png');q=g.evaluate(CEK)
            if q:print('  terpotong',W,x,q)
        ok=lambda:E('$("mo")?.remove();delete G.kj;draw()')
        def ke(w):
            while E('wk()')<w:E('G.uang=Math.max(G.uang,20);G.ow.py=90;delete G.kj;while(G.pb.ev&&G.pb.ev.m<mxE(G.pb.ev))simB();maju()');ok()
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        E('G.uang=500;S.tab="pusat";draw()');g.click('.pkl.cb')
        for i in(0,3,6,9):g.click(f'[data-a=pbs][data-v="{i}"]')
        g.click('[data-a=pbo]');g.wait_for_timeout(150);ok();s('home_awal');E('diB(()=>{for(const p of G.pl){for(const a of ATR4)p[a]+=22;price(p)}})')
        ke(3);E('S.dv="b";S.tab="home";draw()');s('kualifikasi');g.click('[data-a=pbd] >> nth=0');s('kual_match');g.click('[data-a=pbz]');g.wait_for_timeout(900);g.click('[data-a=pbz]');g.wait_for_timeout(900);g.click('[data-a=pbz]');g.wait_for_timeout(1200);s('kual_hasil');print(W,'kasta',E('G.pb.tg'));ok()
        if not E('G.pb.tg'):E('msQ()')
        ke(5);E('S.dv="b";S.tab="home";draw()');s('home_liga');g.click('.rl [data-v=match]');s('match_liga');g.click('[data-a=pbp]');s('siap');E('S.brp=0;S.brs=null;S.tab="match";draw()');g.click('[data-a=pbz]');g.wait_for_timeout(1000);s('match_1');E('S.tab="pusat";S.dv="";draw()');g.click('[data-a=pekan]');s('belum_selesai');g.click('#mo button >> nth=2');g.wait_for_timeout(250);s('simulasi');g.wait_for_timeout(3500);print(W,'pekan sekarang',E('wk()'));ok()
        E('S.dv="b";S.tab="liga";draw()');s('liga_3');g.click('[data-a=lqt][data-v="1"]');s('liga_1');E('S.dv="";S.tab="jadwal";draw()');s('kalender')
        ke(14);E('if(G.pb.ev?.lq!==3){const k=G.pb.lq.K[3];if(!k.f.includes(G.name)){k.f[15]=G.name;k.pf={};G.pb.ev=null;bkQ(14)}}S.dv="b";S.tab="match";S.qt=0;S.qf=undefined;draw()');s('final');g.click('[data-a=pbza]');g.wait_for_timeout(5000);s('final2');E('G.pb.lq.K[3].f.length');E('maju()');g.wait_for_timeout(300);s('umum');ok();E('S.dv="b";S.tab="home";draw()');s('home_akhir');E('S.tab="liga";draw()');s('liga_akhir');E('save()');g.reload();g.click('[data-a=cont]');print(W,'setelah muat ulang',E('G.pb.tg+" "+G.pb.lq.ps'),'error',e[:3]);g.close()
