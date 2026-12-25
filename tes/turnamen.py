"""Setiap turnamen harus memakai logo dan warna sendiri di Home, Match, Liga, draft, pertandingan, dan hasil. pakai: turnamen.py <folder>"""
import sys,os,json,subprocess
O=sys.argv[1];os.makedirs(O,exist_ok=True)
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0];exec(src)
RESMI=['micc','mdl','mct','wc','mpl','msc','ni','ai','we','m']
W="()=>{const s=getComputedStyle(document.getElementById('st'));return['--ta','--tp','--td','--tb'].map(k=>s.getPropertyValue(k).trim()).join()}"
IMG="q=>{const i=[...document.querySelectorAll(q)];return i.length?[...new Set(i.map(x=>(x.complete&&x.naturalWidth?'':'RUSAK ')+x.getAttribute('src').slice(4,-5)))].join('+'):'TIDAK ADA'}"
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':915,'height':411});e=[];g.on('pageerror',lambda x:e.append(x.stack[:300]));g.goto(U)
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    awal=g.evaluate(f'()=>localStorage["{K}"]');SB=g.evaluate("()=>(document.documentElement.innerHTML,1)")
    import re
    lok=re.findall(r'\["([^"]+)","([^"]+)",(4|8|16),([\d.]+),([\d.]+),([\d.]+),(\d+),(\d+),"(\w+)","([^"]+)"',open('game/app.js').read().split('const LOK=')[1].split('];')[0]);assert len(lok)==15
    H=[]
    def coba(kode,ubah,klik,nama):
        g.evaluate('([k,a,u])=>{const G=JSON.parse(a);G.ow.tg={k:"lok",t:"x",h:1,u:1,d:1,m:1,ok:0};delete G.kj;G.free=1;G.uang=900;G.rmr=[];new Function("G",u)(G);localStorage[k]=JSON.stringify(G)}',[K,awal,ubah]);g.reload();g.click('[data-a=cont]');g.wait_for_timeout(120)
        r=[nama,g.evaluate(IMG,'.als .ar:first-child .lgt')];klik()
        g.click('.rl [data-v=liga]');r.append(g.evaluate(IMG,'.seg .lgt'));g.click('.rl [data-v=match]');r.append(g.evaluate(IMG,'.pre .lgt'))
        g.wait_for_timeout(80);t=g.evaluate("()=>{const a=document.querySelector('.cmp').getBoundingClientRect(),m=document.querySelector('#st').getBoundingClientRect();return a.height/m.height}");assert t>.75,'halaman Match rusak';g.screenshot(path=f'{O}/{kode}_match.png');g.click('.rl [data-v=liga]');g.wait_for_timeout(60);g.screenshot(path=f'{O}/{kode}_liga.png');g.click('.rl [data-v=match]');g.click('[data-a=play]')
        if g.locator('#mo').count():g.click('#mo .go');g.wait_for_timeout(50)
        if g.locator('#draft[hidden]').count():g.click('[data-a=play]')
        r.append(g.evaluate(IMG,'#h0 .lgt'));draft(g);g.wait_for_timeout(250);r+=[g.evaluate(IMG,'#h1 .lgt'),g.evaluate(W)];g.screenshot(path=f'{O}/{kode}_live.png');g.click('#sp [data-x]');g.wait_for_selector('#end:not([hidden])',timeout=20000);g.wait_for_timeout(120);g.screenshot(path=f'{O}/{kode}_hasil.png');r.append(g.evaluate(IMG,'#end .rh .lgt'));H.append((kode,r))
        ok=all(x==kode for x in r[1:5]+[r[5]] + [r[7]]);print('OK ' if ok else 'SALAH',kode,r)
    SCH=json.loads(subprocess.check_output(['node','-e',"const s=require('fs').readFileSync('game/app.js','utf8').match(/const SCH=(\\[.*?\\]),BLN/)[1];console.log(JSON.stringify(eval(s)))"]))
    for k in ([] if "lokal" in sys.argv else RESMI):
        mus=1 if k in SCH[1] else 2;w=SCH[mus%2][k];t={'micc':0,'mdl':1,'mct':1,'mpl':2}.get(k,2)
        coba(k,f'G.mus={mus};G.wk={w};G.tier={t};G.lok=[];G.dn={{}};G.reg={{}};G.reg.{k}=1;G.tix={{}};G.tix.{k}=1;G.main=0;G.poin=900;for(const x of{json.dumps([x for x in SCH[mus%2] if x!=k])})G.dn[x]=1',lambda:g.click('[data-a=mulai]'),k)
    def ikut():
        g.click('[data-a=lokal]');g.click('#mo .go');g.wait_for_timeout(120)
    for i,x in (enumerate(lok) if "resmi" not in sys.argv else []):
        ev=dict(n=x[0],s=x[1],N=int(x[2]),fee=float(x[3]),p1=float(x[4]),p2=float(x[5]),lo=int(x[6]),hi=int(x[7]),ic=x[8],xt=x[9])
        for _ in range(4):
            try:coba(f'l{i}',f'G.wk=4;G.main=0;G.lok=[{json.dumps(ev)}]',ikut,x[1]);break
            except Exception as z:print('ulang',x[1],str(z).split('\n')[0][:80])
    C=[r[6] for _,r in H];print('jumlah',len(H),'warna berbeda',len(set(C)),'logo berbeda',len({r[5] for _,r in H}),'error',e)
