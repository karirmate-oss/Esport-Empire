from playwright.sync_api import sync_playwright as P
import os as _o,sys as _s;_s.path.insert(0,_o.path.abspath("tes"));import alur
with P() as p:
    b=p.chromium.launch();e=[];g=b.new_page(viewport={'width':806,'height':420});g.on('pageerror',lambda x:e.append(x.stack[:400]));g.goto('file://'+__import__("os").path.abspath("game/index.html")+'',wait_until='domcontentloaded')
    for q in('[data-a=new]','[data-a=rec]','[data-a=fill]','[data-a=begin]'):g.click(q)
    for mdl in(0,1):
        g.evaluate('''m=>{const k="esports-empire-1",G=JSON.parse(localStorage[k]);G.teams=Array.from({length:16},(_,i)=>i?{n:'T'+i,o:50,l:0,c:1}:{n:G.name,me:1});G.br=[[...Array(16).keys()]];G.sc=[];G.rd=0;G.st="main";if(m)G.mdl=1;G.pl.forEach(p=>delete p.pot);for(const x of["cup","tier","tro","gl","nung","lv","wk","free","reg","dn","tix","lok","rmr"])delete G[x];localStorage[k]=JSON.stringify(G)}''',mdl)
        g.reload(wait_until='domcontentloaded');g.click('[data-a=cont]')
        for t in('roster','liga','menu','match','home'):g.click(f'.rl [data-v={t}]')
        print('format lama',mdl,'->',g.inner_text('.nm1').replace('\n',' | '),e)
    g.evaluate('''()=>{const k="esports-empire-1",G=JSON.parse(localStorage[k]);G.cup=Cup.make('micc',Array.from({length:16},(_,i)=>i?{n:'T'+i,o:50,l:0,c:1}:{n:G.name,me:1,o:50}));G.tier=0;for(const x of['wk','free','reg','dn','tix','lok','rmr'])delete G[x];localStorage[k]=JSON.stringify(G)}''')
    g.reload(wait_until='domcontentloaded');g.click('[data-a=cont]');g.click('.rl [data-v=liga]');g.click('.rl [data-v=match]');print('format kemarin ->',g.inner_text('.nm1').replace('\n',' | '),g.locator('[data-a=play]').count(),e)
