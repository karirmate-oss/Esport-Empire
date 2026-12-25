import json
# promosi dan degradasi: python3 tes/promosi.py, tiap baris memainkan satu musim penuh
src=open('tes/kill_layar.py').read().split('with P() as '+'p:')[0].replace('O=sys.argv[1]','O="/tmp"');exec(src)
def jalan(g,S,wk,tier,kuat,lb,mus=1):
    g.evaluate('([k,wk,t,q,mu])=>{const G=JSON.parse(localStorage[k]);G.wk=wk;G.mus=mu;G.tier=t;G.reg={micc:1,mdl:1,mpl:1};G.dn={};G.cup=null;G.free=1;delete G.kj;G.lok=[];G.uang=9000;G.rep=60;G.ow&&(G.ow.pc=0);G.pl.forEach(p=>{for(const a of["mek","mak","lan","tf"])p[a]=q;p.sta=100;p.age=19;p.kt=9});G.wk=wk;localStorage[k]=JSON.stringify(G)}',[K,wk,tier,kuat,mus]);g.reload();g.click('[data-a=cont]')
    J=lambda js:g.evaluate('([k,u])=>new Function("G",u)(JSON.parse(localStorage[k]))',[K,js])
    tx=[];snap=0;m0=mus;kal=0
    for i in range(500):
        if J('return G.mus')>m0:
            g.wait_for_timeout(200)
            if g.locator('#mo').count():tx.append('AWAL MUSIM: '+g.inner_text('#mo').replace('\n',' | ')[:300]);g.screenshot(path=f'/tmp/pr_{lb}_musim.png')
            break
        if g.locator('#mo').count():
            t=g.inner_text('#mo').replace('\n',' | ')
            if any(w in t for w in('promosi','terbawah','Finalis')):tx.append(t[-260:]);g.screenshot(path=f'/tmp/pr_{lb}_hasil.png')
            g.locator('#mo button').last.click();g.wait_for_timeout(40);continue
        if g.locator('[data-a=sim]').count():g.click('[data-a=sim]')
        elif J('return !!(G.cup&&!G.cup.end&&!G.free)'):
            if not snap and J('return G.cup.st')==0 and J('return (G.cup.sg.rd||0)')>1:
                g.click('.rl [data-v=liga]');g.wait_for_timeout(80);g.screenshot(path=f'/tmp/pr_{lb}_liga.png');snap=1
            g.click('.rl [data-v=match]')
            if not g.locator('[data-a=sim]').count():
                if g.locator('[data-a=season]').count():g.click('[data-a=season]')
        else:
            g.click('.rl [data-v=home]')
            for a in('mulai','lanjutkan','pekan','season'):
                if g.locator(f'[data-a={a}]').count():g.locator(f'[data-a={a}]').first.click();break
        g.wait_for_timeout(25)
    print(lb,'->',J('return{mus:G.mus,tier:G.tier,wk:G.wk}'),J('const r=[0,1,2,3,4,5].map(()=>0);return G.rk.filter(t=>t.t==1).length+"/"+G.rk.filter(t=>t.t==2).length'),J('return (G.wn||[]).filter(x=>/Naik ke|Turun dari/.test(x.t)).slice(0,2).map(x=>x.t)'));[print('   ',t)for t in tx]
with P() as p:
    b=p.chromium.launch();e=[]
    for lb,wk,t,q,mu in(('micc_juara',7,0,97,1),('mdl_juara',2,1,97,2),('mdl_jelek',2,1,15,2),('mpl_jelek',2,2,15,2),('mpl_juara',2,2,98,2)):
        g=b.new_page(viewport={'width':915,'height':411});g.on('pageerror',lambda x:e.append(x.stack[:300]));g.set_default_timeout(4000);g.goto(U)
        for s in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(s)
        try:jalan(g,None,wk,t,q,lb,mu)
        except Exception as x:print(lb,'GAGAL',str(x)[:300]);g.screenshot(path=f'/tmp/pr_{lb}_gagal.png')
        g.close()
    print(e[:5])
