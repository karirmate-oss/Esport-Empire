"""Simpanan lama ikut ganti nama, dan tidak ada nama lama yang tersisa di layar. pakai: python3 tes/nama_baru.py <folder game lama>"""
import sys,shutil,tempfile,re
sys.path.insert(0,'alat')
from nama_baru import GAME,TURNAMEN,SPONSOR,TIM
from playwright.sync_api import sync_playwright as P
def siap(src):
    d=tempfile.mkdtemp();shutil.copytree(src,d+'/g');s=open(d+'/g/app.js').read();i=s.rindex('\n}');open(d+'/g/app.js','w').write(s[:i]+'\nwindow.__E=x=>eval(x);'+s[i:]);return d
L=[a for x in(GAME,TURNAMEN,SPONSOR,TIM) for a,_ in x if a!='Niko'];R=re.compile(r'(?<![A-Za-z0-9])(?:'+'|'.join(map(re.escape,sorted(L,key=len,reverse=True)))+r')(?![A-Za-z0-9])')
A,B=siap(sys.argv[1]),siap('game')
with P() as p:
    b=p.chromium.launch();e=[]
    def buka(d):
        g=b.new_page(viewport={'width':915,'height':411});g.on('pageerror',lambda x:e.append(str(x)[:200]));g.goto('file://'+d+'/g/index.html');return g,lambda x:g.evaluate('x=>window.__E(x)',x)
    g,E=buka(A)
    for q in('new','rec','fill','begin'):g.click(f'[data-a={q}]')
    E('G.uang=900;G.rep=70;S.tab="pusat";draw()');g.click('.pkl.cb')
    for i in(0,3,6,9):g.click(f'[data-a=pbs][data-v="{i}"]')
    g.click('[data-a=pbo]')
    for _ in range(30):E('G.uang=300;G.ow.py=90;$("mo")?.remove();delete G.kj;while(G.pb?.ev&&G.pb.ev.m<mxE(G.pb.ev))simB();maju()')
    E('$("mo")?.remove();save()');S=g.evaluate('()=>({...localStorage})');raw=S['esports-empire-1'];lama=E('[G.mus,G.wk,G.uang,G.rk.length,G.pb.rk.length,G.pl.length]');print('nama lama di simpanan:',len(R.findall(raw)))
    g,E=buka(B);g.evaluate('S=>{for(const k in S)localStorage[k]=S[k]}',S);g.reload();g.click('[data-a=cont]');baru=E('[G.mus,G.wk,G.uang,G.rk.length,G.pb.rk.length,G.pl.length]');E('save()')
    raw=g.evaluate('()=>localStorage["esports-empire-1"]');print(lama,baru,'tersisa:',sorted(set(R.findall(raw))));print('klub ganda',E('(()=>{const n=G.rk.map(t=>t.n);return n.length-new Set(n).size})()'))
    print('logo berubah',E('G.rk.filter(t=>t.l>=100&&t.l!==lgT(t.n)&&LOGO.N.includes(t.n)).length'))
    for _ in range(26):E('G.uang=300;G.ow.py=90;$("mo")?.remove();delete G.kj;while(G.pb?.ev&&G.pb.ev.m<mxE(G.pb.ev))simB();maju()')
    raw=E('JSON.stringify(G)');print('setelah semusim, tersisa:',sorted(set(R.findall(raw))))
    # klub baru bernama sama dengan nama lama tidak diganti
    g,E=buka(B)
    g.click('[data-a=new]');g.fill('#nm','On'+'ik');
    for q in('rec','fill','begin'):g.click(f'[data-a={q}]')
    E('save()');g.reload();g.click('[data-a=cont]');print('klub buatan sendiri tetap:',E('G.name'),'error',e)
