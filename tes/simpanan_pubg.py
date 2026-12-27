"""Simpanan Royale dari versi 0.1.53 dibuka di versi sekarang. pakai: python3 tes/simpanan_pubg.py <folder game lama>"""
from playwright.sync_api import sync_playwright as P
import sys,shutil,tempfile
def siap(src):
    d=tempfile.mkdtemp();shutil.copytree(src,d+'/g');s=open(d+'/g/app.js').read();i=s.rindex('\n}');open(d+'/g/app.js','w').write(s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:]);return d
A,B=siap(sys.argv[1]),siap('game')
with P() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':915,'height':411});e=[]
    g=c.new_page();g.goto('file://'+A+'/g/index.html');E=lambda x:g.evaluate('x=>window.__E(x)',x)
    for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
    E('G.uang=500;S.tab="pusat";draw()');g.click('.pkl.cb')
    for i in(0,3,6,9):g.click(f'[data-a=pbs][data-v="{i}"]')
    g.click('[data-a=pbo]');g.wait_for_timeout(200)
    for _ in range(5):E('G.uang=90;delete G.kj;maju();$("mo")?.remove()')
    E('X.pbd({v:0});simB();save()');S={k:g.evaluate('k=>localStorage[k]',k) for k in g.evaluate('()=>Object.keys(localStorage)')};lama=E('[G.pb.ev?.m,G.pb.ev?.n,wk(),G.pb.rk.length,G.pb.pl.map(p=>p.n).join()]');print('lama',lama)
    g=c.new_page();g.on('pageerror',lambda x:e.append((x.stack or str(x))[:400]));g.goto('file://'+B+'/g/index.html');g.evaluate('S=>{for(const k in S)localStorage[k]=S[k]}',S);g.reload();g.click('[data-a=cont]');print('baru',E('[G.pb.ev?.m,G.pb.ev?.n,wk(),G.pb.rk.length,G.pb.pl.map(p=>p.n).join()]'))
    g.wait_for_timeout(500);E('$("mo")?.remove();delete G.kj;S.dv="b";S.tab="home";draw()')
    g.wait_for_timeout(400);E('$("mo")?.remove()')
    for t in('home','roster','match','liga','menu'):g.click(f'.rl [data-v={t}]')
    g.click('.rl [data-v=match]');g.click('[data-a=pbp]');g.click('[data-a=bmu]');g.wait_for_timeout(600);g.click('#b_ak');g.click('[data-b=tutup]')
    for _ in range(26):E('G.uang=90;G.ow.py=90;delete G.kj;diB(()=>G.pl.forEach(p=>p.kt=3));G.pl.forEach(p=>p.kt=3);maju();const l=G.pb.lok.findIndex(x=>x.kl);if(l>=0&&!G.pb.ev)X.pbd({v:l});$("mo")?.remove();draw()')
    print('setelah 26 pekan',E('[G.mus,wk(),G.pb.tg,G.pb.rk.length,[1,2,3].map(t=>anQ(t).length).join()]'),'error',e[:3])
