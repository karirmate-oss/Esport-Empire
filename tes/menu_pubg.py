"""Semua halaman divisi Royale di dua ukuran layar: menu, liga, turnamen dunia, siaran, taktik. pakai: python3 tes/menu_pubg.py <folder>"""
from playwright.sync_api import sync_playwright as P
import sys,shutil,tempfile
O=sys.argv[1];d=tempfile.mkdtemp();shutil.copytree('game',d+'/g')
s=open(d+'/g/app.js').read();i=s.rindex('\n}');s=s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:];open(d+'/g/app.js','w').write(s)
CEK='()=>[...document.querySelectorAll(".sh *")].filter(x=>x.children.length===0&&x.clientWidth&&(x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+3&&getComputedStyle(x).overflowY!=="auto")&&getComputedStyle(x).textOverflow!=="ellipsis"&&getComputedStyle(x).display!=="inline"&&!x.classList.contains("kc")).map(x=>x.className+":"+x.textContent.slice(0,26)).slice(0,5)'
with P() as p:
    b=p.chromium.launch()
    for W,H in((915,411),(640,360)):
        g=b.new_page(viewport={'width':W,'height':H});g.set_default_timeout(8000);e=[];g.on('pageerror',lambda x:e.append((x.stack or str(x))[:500]));g.goto('file://'+d+'/g/index.html');E=lambda x:g.evaluate('x=>window.__E(x)',x);n=[0]
        def s(x):
            g.wait_for_timeout(150);n[0]+=1;g.screenshot(path=f'{O}/mp_{W}_{n[0]:02}_{x}.png');q=g.evaluate(CEK)
            if q:print('  terpotong',W,x,q)
        ok=lambda:E('$("mo")?.remove();delete G.kj;draw()')
        def ke(w):
            while E('wk()')<w:E('G.uang=Math.max(G.uang,20);G.ow.py=90;delete G.kj;G.pb.pl.forEach(p=>p.kt=3);while(G.pb.ev&&G.pb.ev.m<mxE(G.pb.ev))simB();maju()');ok()
        for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
        E('G.uang=900;S.tab="pusat";draw()');g.click('.pkl.cb')
        for i in(0,3,6,9):g.click(f'[data-a=pbs][data-v="{i}"]')
        g.click('[data-a=pbo]');g.wait_for_timeout(150);ok()
        E('diB(()=>{for(const p of G.pl){for(const a of ATR4)p[a]=88;p.kon=85;p.age=20;price(p)}})')
        # langsung ke KMPL supaya semua halaman terisi
        E('(()=>{const b=G.pb,q=b.rk.filter(t=>t.t===1&&t.lu!==2).sort((a,c)=>a.o-c.o)[0];for(const g of b.lq.K[1].g){const i=g.indexOf(q.n);if(i>=0)g[i]=G.name}b.rk=b.rk.filter(t=>t!==q);b.tg=1;b.lq.kl=2;b.tier=2})()')
        E('S.dv="b";S.tab="home";draw()');s('home')
        for v in('k','t','c','p','r','g','d'):g.click('.rl [data-v=liga]');g.click(f'[data-a=lqv][data-v={v}]');s('liga_'+v)
        g.click('.rl [data-v=menu]');s('menu')
        for v in('taktik','rumah','lawan','siar','harga','jalan'):
            E('S.tab="menu";S.sub="";draw()');g.click(f'.mg4 [data-v={v}]');s('m_'+v)
            if v=='taktik':g.click('[data-a=lqp][data-i="1"] >> nth=0');g.click('[data-a=bfm][data-v=frm2]')
            if v=='rumah':
                for m in('macet','sawit','tambang'):g.click(f'[data-a=lqm][data-v={m}]');g.click('[data-a=lqx].kc >> nth=6')
                s('rumah2')
            if v=='lawan':g.click('[data-a=lqj]:not([disabled]) >> nth=0');g.click('[data-a=lqk] >> nth=0');s('klub');ok()
            if v=='siar':g.click('[data-a=lqn] >> nth=0');g.wait_for_timeout(1500);g.click('#b_ak');g.wait_for_timeout(500);g.click('[data-b=tutup]');s('siar_usai');g.click('#mo button >> nth=1');ok()
        ke(5);E('S.dv="b";S.tab="home";draw()');s('home_pekan_liga');g.click('.rl [data-v=match]');g.click('[data-a=pbp]');s('siap');E('S.brp=0;S.brs=null;draw()')
        ke(9);g.click('.rl [data-v=liga]');g.click('[data-a=lqv][data-v=p]');s('statistik');g.click('[data-a=lqs][data-v="1"]')
        E('G.pb.lq.K[1].p[G.name]=[999,20,300,300,1,24]');ke(14);E('G.pb.lq.K[1].f.includes(G.name)');E('while(G.pb.ev&&G.pb.ev.m<mxE(G.pb.ev))simB();G.pb.lq.K[1].pf[G.name]=[999,20,300,300,1,18]');E('maju()');g.wait_for_timeout(200);s('umum_pmpl');ok();E('S.dv="b";S.tab="home";draw()');s('home_lolos')
        ke(17);E('S.dv="b";S.tab="match";draw()');s('pmgo');ke(19);E('S.tab="liga";S.lq="c";S.qt=4;draw()');s('kls_pmgo');E('S.lq="t";S.qr="4";draw()');s('tur_pmgo');E('S.lq="k";draw()');s('kalender2')
        ke(21);E('S.dv="b";S.tab="home";draw()');s('pmwc');ke(24);E('S.tab="liga";S.lq="p";S.qt=1;draw()');s('pemain_aw');E('S.tab="menu";S.sub="harga";draw()');s('harga2');E('S.tab="liga";S.lq="d";draw()');s('dunia2')
        print(W,'turnamen dunia',E('JSON.stringify(G.pb.jd)'),'riwayat',E('G.pb.hs.map(h=>h.n+" "+h.ps).join("; ")'),'KB',E('JSON.stringify(G).length>>10'));print(W,'per region',E('LIG.map((n,i)=>[LIS[i],...[1,2,3].map(t=>i===rgi()?G.pb.rk.filter(x=>x.lu!==2&&!x.lu&&x.t===t).length:kbR(i,t).length)].join(" ")).join("; ")'),'wakil KMWC',E('Object.entries(anQ(5).reduce((o,n)=>{const g=LIS[ngQ(n)];o[g]=(o[g]||0)+1;return o},{})).join("; ")'),'ms ganti pekan',E('(()=>{const t=performance.now();maju();return Math.round(performance.now()-t)})()'));E('$("mo")?.remove();save()');g.reload();g.click('[data-a=cont]');print(W,'muat ulang',E('G.pb.tg'),'error',e[:4]);g.close()
